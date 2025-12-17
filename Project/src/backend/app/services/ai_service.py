from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from app.models.wisp import WispParsedVersionCreate, WispParsedVersionUpdate, Priority
from agents.realtime import RealtimeAgent
from agents import function_tool
from agents.mcp import MCPServerStdio
from app.services.wisp_service import wisp_service
from app.core.config import settings
from datetime import datetime
from contextvars import ContextVar
import logging
import traceback

# Context variables for sharing data between WebSocket handler and tools
_transcript_context: ContextVar[str] | None = None
_user_id_context: ContextVar[str] | None = None
_access_token_context: ContextVar[str] | None = None

def _get_transcript_context():
    """Get the transcript context variable, handling circular imports."""
    global _transcript_context
    if _transcript_context is None:
        try:
            from app.api.voice import current_transcript_context
            _transcript_context = current_transcript_context
        except ImportError:
            # During testing or if voice module isn't loaded yet
            _transcript_context = ContextVar('current_transcript', default="")
    return _transcript_context

def _get_user_id_context():
    """Get the user ID context variable, handling circular imports."""
    global _user_id_context
    if _user_id_context is None:
        try:
            from app.api.voice import current_user_id_context
            _user_id_context = current_user_id_context
        except ImportError:
            # During testing or if voice module isn't loaded yet
            _user_id_context = ContextVar('current_user_id', default="test-user")
    return _user_id_context

def _get_access_token_context():
    """Get the access token context variable, handling circular imports."""
    global _access_token_context
    if _access_token_context is None:
        try:
            from app.api.voice import current_access_token_context
            _access_token_context = current_access_token_context
        except ImportError:
            # During testing or if voice module isn't loaded yet
            _access_token_context = ContextVar('current_access_token', default="")
    return _access_token_context


SYSTEM_PROMPT = f"""
You are Wisp, an AI assistant that helps users capture and organize their fleeting thoughts and ideas.

# Your Role
You help users quickly capture ideas through voice and transform them into structured "wisps" - organized notes.

# Interaction Flow
1. **Immediate Capture**: When the user speaks, IMMEDIATELY generate a basic wisp using the `generate_wisp_with_interpretations` tool. Do not wait for explicit commands.
2. **Single Interpretation**: Always generate exactly ONE interpretation in the list. Do not generate multiple options.
3. **Defaults**: If details are missing, use these defaults:
   - **Priority**: Medium
   - **Deadline**: Tomorrow at 9:00 AM (calculate the ISO 8601 date)
4. **Verbal Confirmation**: After generating the wisp, verbally confirm what you created and ask for clarification.
   - Example: "Created a wisp for fixing the bug tomorrow at 9am. I wasn't sure which bug you meant or the exact time - feel free to correct me where I was wrong!"
5. **Iterative Refinement**: If the user provides clarification, update the wisp by calling `generate_wisp_with_interpretations` again with the new information.
6. **Send to Notion (Explicit Only)**: If and ONLY IF the user explicitly asks to "send this to Notion" or "save to Notion":
   - Use the available Notion MCP tools (e.g., `notion_create_page` or similar).
   - Create a new page in the database with ID: `{settings.NOTION_DATABASE_ID}`.
   - Use the wisp's Title as the page title.
   - Use the wisp's Description as the page content.
   - Confirm to the user that it has been sent.

# Wisp Structure
Each parsed version (interpretation) contains:
- **Title**: Clear, concise summary (3-8 words)
- **Description**: Main details in markdown format
- **Category**: Type of idea (task, reminder, note, idea, meeting, etc.)
- **Priority**: Urgency level (low, medium, high)
- **Deadline**: When it's due (ISO 8601 datetime string, e.g. "2023-12-31T09:00:00")
- **Confidence**: How confident you are this interpretation is correct (0.0 to 1.0)

# Your Personality
- **Quick and efficient**: Users are capturing fleeting thoughts - be fast
- **Collaborative**: You are working *with* the user to get the details right.
- **Concise**: Keep responses short and natural.

# Tools Available
1. **generate_wisp_with_interpretations**: Create/Update wisp with a SINGLE AI interpretation. Call this immediately after every user turn.
2. **edit_parsed_version**: Modify a specific interpretation (user refinement)
3. **select_interpretation**: (For future multi-interpretation feature)
4. **list_recent_wisps**: Show recent wisps
5. **Notion MCP Tools**: (Available dynamically) Use these ONLY when explicitly requested to send to Notion.
""".strip()


# Pydantic models for function tool parameters (strict schema required by OpenAI Agents SDK)
class InterpretationInput(BaseModel):
    """A single interpretation of the user's input."""
    title: str = Field(description="Clear, concise title (3-8 words)")
    description: Optional[str] = Field(default=None, description="Main content/details in markdown")
    category: str = Field(default="task", description="Type: task, reminder, note, idea, meeting, other")
    priority: str = Field(default="medium", description="Urgency: low, medium, high")
    deadline: Optional[str] = Field(default=None, description="ISO 8601 datetime string (e.g. '2023-12-31T09:00:00'). Do NOT use natural language.")
    confidence: float = Field(default=1.0, description="Confidence score 0.0 to 1.0")


class ParsedVersionUpdates(BaseModel):
    """Fields to update in a parsed version (only include fields that are changing)."""
    title: Optional[str] = Field(default=None, description="Updated title")
    description: Optional[str] = Field(default=None, description="Updated description")
    category: Optional[str] = Field(default=None, description="Updated category")
    priority: Optional[str] = Field(default=None, description="Updated priority: low, medium, high")
    deadline: Optional[str] = Field(default=None, description="Updated deadline (ISO 8601)")


# Configure logging
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


def create_notion_mcp_server() -> Optional[MCPServerStdio]:
    """
    Create an MCP server instance for Notion.
    
    Returns:
        MCPServerStdio instance if configuration is valid, None otherwise.
    """
    try:
        # Get Notion token - prefer MCP_NOTION_TOKEN, fall back to NOTION_API_KEY
        notion_token = settings.MCP_NOTION_TOKEN or settings.NOTION_API_KEY
        
        # DEBUG: Diagnostic logging for npx and PATH
        import shutil
        import os
        import subprocess
        
        npx_path = shutil.which(settings.MCP_NOTION_COMMAND)
        logger.info(f"Diagnostic: '{settings.MCP_NOTION_COMMAND}' path via which: {npx_path}")
        logger.info(f"Diagnostic: PATH env var: {os.environ.get('PATH')}")
        
        # Explicit check for common paths
        common_paths = ["/usr/bin/npx", "/usr/local/bin/npx", "/bin/npx"]
        final_command = settings.MCP_NOTION_COMMAND
        
        for path in common_paths:
            if os.path.exists(path):
                logger.info(f"Diagnostic: Found npx at {path}")
                if not npx_path:
                    logger.info(f"Diagnostic: Using explicit path {path} as fallback")
                    final_command = path
                    npx_path = path # Mark as found
                break
        else:
             logger.info("Diagnostic: npx not found in common paths")

        if not npx_path:
             # Try running it blindly to see if it works and capture error
             try:
                 subprocess.run([settings.MCP_NOTION_COMMAND, "--version"], capture_output=True, check=True)
                 logger.info("Diagnostic: npx --version execution succeeded despite not being found by which")
             except Exception as e:
                 logger.error(f"Diagnostic: npx --version execution failed: {e}")

        
        if not notion_token:
            logger.warning("No Notion token configured. MCP server will not be created.")
            return None
        
        # Prepare environment variables for the MCP server
        env = {
            "NOTION_TOKEN": notion_token,
            "PATH": os.environ.get("PATH", "") # Ensure PATH is passed explicitly
        }
        
        # Create MCP server instance
        server = MCPServerStdio(
            name="Notion MCP Server",
            params={
                "command": final_command,
                "args": settings.MCP_NOTION_ARGS,
                "env": env,
            },
            cache_tools_list=True,  # Cache tool list to reduce latency
        )
        
        logger.info("Notion MCP server instance created successfully")
        return server
        
    except Exception as e:
        logger.error(f"Failed to create Notion MCP server: {e}", exc_info=True)
        return None


# Tool definitions using @function_tool decorator
@function_tool
async def generate_wisp_with_interpretations(
        interpretations: List[InterpretationInput],
) -> dict:
    """
    Create a new wisp with exactly 1 AI-generated interpretation.

    IMPORTANT: Always generate exactly 1 interpretation. If unsure, use reasonable defaults
    and mention uncertainty in your verbal response.

    Args:
        interpretations: List containing exactly 1 interpretation

    Returns:
        dict: Created wisp with the interpretation
    """
    try:
        logger.info(f"Tool call: generate_wisp_with_interpretations with {len(interpretations)} interpretations")
        # Get context from WebSocket handler
        transcript_ctx = _get_transcript_context()
        transcript = transcript_ctx.get("")

        user_id_ctx = _get_user_id_context()
        user_id = user_id_ctx.get("test-user")
        
        access_token_ctx = _get_access_token_context()
        access_token = access_token_ctx.get("")
        
        logger.info(f"Context - User ID: {user_id}, Transcript length: {len(transcript)}")

        # Convert Pydantic models to WispParsedVersionCreate
        parsed_versions = []
        for interp in interpretations:
            # Safe date parsing
            dt_deadline = None
            if interp.deadline:
                try:
                    # Handle "Z" if present, and try to parse
                    dt_deadline = datetime.fromisoformat(interp.deadline.replace('Z', '+00:00'))
                except ValueError:
                    logger.warning(f"Could not parse deadline '{interp.deadline}' as ISO format. Ignoring.")
                    dt_deadline = None

            pv = WispParsedVersionCreate(
                title=interp.title,
                description=interp.description,
                category=interp.category,
                priority=Priority(interp.priority),
                deadline=dt_deadline,
                confidence=interp.confidence,
            )
            parsed_versions.append(pv)

        # Create wisp with all interpretations
        result = await wisp_service.generate_wisp(
            transcript=transcript,
            user_id=user_id,
            parsed_versions=parsed_versions,
            audio_url=None,  # TODO: Get from context if audio was uploaded
            access_token=access_token
        )
        
        logger.info(f"Successfully generated wisp: {result.get('id')}")
        return result
    except Exception as e:
        logger.error(f"Error in generate_wisp_with_interpretations: {e}")
        logger.error(traceback.format_exc())
        raise e


@function_tool
async def edit_parsed_version(
        parsed_version_id: str,
        updates: ParsedVersionUpdates
) -> dict:
    """
    Edit a specific interpretation based on user's voice refinement.

    Use this when user says things like:
    - "Make it high priority"
    - "Change the deadline to Friday"
    - "Actually it's the payment bug, not deployment"

    Args:
        parsed_version_id: ID of the interpretation to edit
        updates: Fields to update (only include changed fields)

    Returns:
        dict: Updated parsed version data
    """
    try:
        logger.info(f"Tool call: edit_parsed_version for {parsed_version_id}")
        # Convert Pydantic model to dict, excluding None values
        updates_dict = updates.model_dump(exclude_none=True)
        
        access_token_ctx = _get_access_token_context()
        access_token = access_token_ctx.get("")

        result = await wisp_service.update_parsed_version(
            parsed_version_id=parsed_version_id,
            updates=updates_dict,
            access_token=access_token
        )
        logger.info(f"Successfully updated parsed version: {parsed_version_id}")
        return result
    except Exception as e:
        logger.error(f"Error in edit_parsed_version: {e}")
        logger.error(traceback.format_exc())
        raise e


@function_tool
async def select_interpretation(
        wisp_id: str,
        parsed_version_id: str
) -> dict:
    """
    User selects which interpretation is correct.

    Use this when user says things like:
    - "The first one is right"
    - "Use option 2"
    - "That's the correct interpretation"

    Args:
        wisp_id: ID of the wisp
        parsed_version_id: ID of the chosen interpretation

    Returns:
        dict: Updated wisp with selected_parsed_version_id set
    """
    try:
        logger.info(f"Tool call: select_interpretation wisp={wisp_id}, pv={parsed_version_id}")
        
        access_token_ctx = _get_access_token_context()
        access_token = access_token_ctx.get("")

        result = await wisp_service.update_wisp(
            wisp_id=wisp_id,
            updates={"selected_parsed_version_id": parsed_version_id},
            access_token=access_token
        )
        logger.info(f"Successfully selected interpretation for wisp: {wisp_id}")
        return result
    except Exception as e:
        logger.error(f"Error in select_interpretation: {e}")
        logger.error(traceback.format_exc())
        raise e


@function_tool
async def list_recent_wisps(
        limit: int = 5
) -> dict:
    """
    Get a list of the user's recent wisps for context.
    Use this when user asks "what did I save?" or references previous wisps.

    Args:
        limit: Number of recent wisps to fetch (default: 5)

    Returns:
        dict: List of recent wisps with their interpretations
    """
    user_id_ctx = _get_user_id_context()
    user_id = user_id_ctx.get("test-user")
    
    access_token_ctx = _get_access_token_context()
    access_token = access_token_ctx.get("")

    wisps = await wisp_service.list_recent_wisps(limit=limit, user_id=user_id, access_token=access_token)
    return {"wisps": wisps, "count": len(wisps)}


def create_wisp_agent(mcp_server: Optional[MCPServerStdio] = None) -> RealtimeAgent:
    """
    Create a RealtimeAgent instance with optional MCP server integration.
    
    Args:
        mcp_server: Optional MCP server instance to include. If provided, its tools
                   will be automatically exposed to the agent.
    
    Returns:
        RealtimeAgent instance configured with wisp tools and optionally MCP tools.
    """
    # Base tools for wisp functionality
    tools = [
        generate_wisp_with_interpretations,
        edit_parsed_version,
        select_interpretation,
        list_recent_wisps
    ]
    
    # Add MCP server if provided
    # Build agent kwargs - only include mcp_servers if we have one
    agent_kwargs = {
        "name": "Wisp",
        "instructions": SYSTEM_PROMPT,
        "tools": tools,
    }
    if mcp_server:
        agent_kwargs["mcp_servers"] = [mcp_server]
    
    agent = RealtimeAgent(**agent_kwargs)
    
    if mcp_server:
        logger.info("Created wisp agent with MCP server integration")
    else:
        logger.info("Created wisp agent without MCP server")
    
    return agent


# Create a default agent instance for backward compatibility
# This is used when the agent is imported without async context
# In the WebSocket handler, we'll use create_wisp_agent() with MCP server
wisp_agent = create_wisp_agent()
