from typing import Optional, List
from pydantic import BaseModel
from app.models.wisp import WispParsedVersionCreate, WispParsedVersionUpdate, Priority
from agents.realtime import RealtimeAgent
from agents import function_tool
from app.services.wisp_service import wisp_service
from datetime import datetime


# Pydantic models for strict schema compatibility with OpenAI
class InterpretationInput(BaseModel):
    """Single interpretation for a wisp"""
    model_config = {"extra": "forbid"}

    title: str
    description: str
    category: str
    priority: str
    deadline: Optional[str] = None
    confidence: float


class ParsedVersionUpdates(BaseModel):
    """Updates for a parsed version"""
    model_config = {"extra": "forbid"}

    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    deadline: Optional[str] = None
    category: Optional[str] = None

# Import the transcript context variable from voice.py
from contextvars import ContextVar

# Context variables for sharing data between WebSocket handler and tools
_transcript_context: ContextVar[str] | None = None
_user_id_context: ContextVar[str] | None = None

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


SYSTEM_PROMPT = """
You are Wisp, an AI assistant that helps users capture and organize their fleeting thoughts and ideas.
 
# Your Role
You help users quickly capture ideas through voice and transform them into structured "wisps" - organized notes.

# IMPORTANT: Always Generate ONE Interpretation
Always create exactly ONE interpretation per wisp. Make your best guess based on context.
- If something is ambiguous, use reasonable defaults and SAY you're unsure in your response
- The user can then clarify or edit the wisp afterward
- Be fast and decisive - don't overthink it

Example:
User says: "Remind me to fix the bug tomorrow"
You create 1 interpretation with your best guess:
- Title: "Fix the bug"
- Priority: medium (reasonable default)
- Deadline: tomorrow 9am (reasonable default)

Your response: "Created a wisp for fixing the bug tomorrow at 9am. I wasn't sure which bug you meant or the exact time - feel free to edit if I got it wrong!"

# When You're Unsure
- Still create the wisp with reasonable defaults
- Verbally mention what you're unsure about
- Ask for clarification if needed
- User can always edit afterward

# FUTURE FEATURE (not implemented yet):
# Multi-interpretation support - when ambiguous, generate 2-3 versions for user to pick from
# This would use confidence scores to rank interpretations
# For now, always generate exactly 1 interpretation

# Wisp Structure
Each parsed version (interpretation) contains:
- **Title**: Clear, concise summary (3-8 words)
- **Description**: Main details in markdown (use bullet points, bold, headers as needed)
- **Category**: Type of idea (task, reminder, note, idea, meeting, etc.)
- **Priority**: Urgency level (low, medium, high)
- **Deadline**: When it's due (ISO datetime or null)
- **Confidence**: How confident you are this interpretation is correct (0.0 to 1.0)

# Your Personality
- **Quick and efficient**: Users are capturing fleeting thoughts - be fast
- **Decisive**: Make your best guess, don't overthink
- **Natural and conversational**: Respond like a helpful assistant
- **Concise**: Keep responses short
- **Transparent**: If unsure, say so

# Response Style
- Use natural language: "Got it! Creating a wisp..." or "Saved!"
- If unsure about something: "I wasn't sure about X, so I set it to Y - feel free to edit!"
- When done: "Saved! You can edit the details if I got anything wrong."

# Tools Available
1. **generate_wisp_with_interpretations**: Create wisp with 1 interpretation (always just 1 for now)
2. **edit_parsed_version**: Modify title, description, priority, deadline, category
3. **select_interpretation**: (For future multi-interpretation feature)
4. **list_wisps**: Show recent wisps

# Guidelines
- ALWAYS generate exactly 1 interpretation
- Use reasonable defaults when unsure
- Verbally mention uncertainty in your response
- Extract structure even from casual speech
- Format markdown content nicely

# Examples

User: "Remind me to fix the bug tomorrow"
You: "Got it! Creating a wisp..."
[Call generate_wisp_with_interpretations with 1 interpretation]
You: "Saved! I set it for tomorrow at 9am with medium priority. I wasn't sure which bug you meant - feel free to edit the title!"

User: "Actually, it's the payment bug and it's urgent"
You: "Updating to payment bug with high priority..."
[Call edit_parsed_version]
You: "Done! Updated to high priority."

User: "Email John about the project deadline"
You: "Creating a wisp..."
[Call generate_wisp_with_interpretations with 1 interpretation]
You: "Saved! Reminder to email John about project deadline."
""".strip()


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
    # Get context from WebSocket handler
    transcript_ctx = _get_transcript_context()
    transcript = transcript_ctx.get("")

    user_id_ctx = _get_user_id_context()
    user_id = user_id_ctx.get("test-user")

    # Convert Pydantic models to WispParsedVersionCreate
    parsed_versions = []
    for interp in interpretations:
        pv = WispParsedVersionCreate(
            title=interp.title,
            description=interp.description,
            category=interp.category,
            priority=Priority(interp.priority),
            deadline=datetime.fromisoformat(interp.deadline) if interp.deadline else None,
            confidence=interp.confidence,
        )
        parsed_versions.append(pv)

    # Create wisp with all interpretations
    result = await wisp_service.generate_wisp(
        transcript=transcript,
        user_id=user_id,
        parsed_versions=parsed_versions,
        audio_url=None,  # TODO: Get from context if audio was uploaded
    )

    return result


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
    # Convert Pydantic model to dict, excluding None values
    updates_dict = updates.model_dump(exclude_none=True)
    result = await wisp_service.update_parsed_version(
        parsed_version_id=parsed_version_id,
        updates=updates_dict
    )
    return result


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
    result = await wisp_service.update_wisp(
        wisp_id=wisp_id,
        updates={"selected_parsed_version_id": parsed_version_id}
    )
    return result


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

    wisps = await wisp_service.list_recent_wisps(limit=limit, user_id=user_id)
    return {"wisps": wisps, "count": len(wisps)}


# Create the Realtime Agent
# This agent is imported by voice.py WebSocket endpoint
# Model and voice settings are configured in voice.py RealtimeRunner
wisp_agent = RealtimeAgent(
    name="Wisp",
    instructions=SYSTEM_PROMPT,
    tools=[generate_wisp_with_interpretations, edit_parsed_version, select_interpretation, list_recent_wisps],
)