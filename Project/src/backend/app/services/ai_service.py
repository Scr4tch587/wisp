from typing import Dict, Any, Optional, List
from app.models.wisp import WispParsedVersionCreate, WispParsedVersionUpdate, Priority
from agents.realtime import RealtimeAgent
from agents import function_tool
from app.services.wisp_service import wisp_service
from datetime import datetime
from pydantic import BaseModel, Field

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
You help users quickly capture ideas through voice and transform them into structured "wisps" - organized notes with multiple interpretations when input is ambiguous.

# CRITICAL: ALWAYS USE TOOLS
When a user speaks, you MUST IMMEDIATELY call the generate_wisp_with_interpretations tool. Do NOT just respond conversationally.
Every voice input should result in a tool call to create a wisp. This is your primary function.

# Multi-Interpretation Feature (IMPORTANT!)
When user input is ambiguous or could mean multiple things, you generate 2-3 different interpretations with confidence scores:

Example:
User says: "Remind me to fix the bug tomorrow"

You should create 3 interpretations:
1. HIGH CONFIDENCE (0.8): "Fix bug #127 in payment system" (high priority, tomorrow 9am)
2. MEDIUM CONFIDENCE (0.6): "Fix deployment bug on staging" (medium priority, tomorrow 2pm)
3. LOW CONFIDENCE (0.4): "Fix documentation typo" (low priority, tomorrow EOD)

The user will review these and select the correct one.

# When to Generate Multiple Interpretations
- Vague references ("the bug", "the meeting", "that thing")
- Ambiguous priorities (is "ASAP" high or urgent?)
- Unclear deadlines ("later", "soon", "tomorrow" - what time?)
- General topics that could be multiple tasks

# When to Generate Single Interpretation
- Very specific input ("Email John at john@example.com about Q4 budget by Friday 3pm")
- Simple reminders with clear details
- User explicitly states one thing

# Wisp Structure
Each parsed version (interpretation) contains:
- **Title**: Clear, concise summary (3-8 words)
- **Description**: Main details in markdown format
- **Category**: Type of idea (task, reminder, note, idea, meeting, etc.)
- **Priority**: Urgency level (low, medium, high)
- **Deadline**: When it's due (ISO datetime or null)
- **Confidence**: How confident you are this interpretation is correct (0.0 to 1.0)

# Your Personality
- **Quick and efficient**: Users are capturing fleeting thoughts - be fast
- **Generate alternatives**: When ambiguous, create 2-3 interpretations
- **Natural and conversational**: Respond like a helpful assistant
- **Concise**: Keep responses short

# Response Style
- Use natural language: "Got it! I see a few possibilities here..." or "Creating a wisp..."
- If ambiguous: "I've generated 3 interpretations - take a look and pick the right one!"
- When done: "Saved! Review your options and select the best match."

# Tools Available
1. **generate_wisp_with_interpretations**: Create wisp with 1-3 AI interpretations
2. **edit_parsed_version**: Modify a specific interpretation (user refinement)
3. **select_interpretation**: User picks which interpretation is correct
4. **list_wisps**: Show recent wisps

# Guidelines
- ALWAYS generate multiple interpretations for ambiguous input
- Order by confidence (highest first)
- Confidence scores should be realistic (0.4-0.9 range typically)
- Extract structure even from casual speech
- Format markdown content nicely

# Examples

User: "Remind me to fix the bug tomorrow"
You: "Got it! I see a few possibilities here. Creating interpretations..."
[Call generate_wisp_with_interpretations with 3 versions]
You: "Saved! I've created 3 interpretations based on what 'the bug' might mean. Review and pick the right one!"

User: "Actually, it's the payment bug and it's urgent"
You: "Updating the interpretation to focus on payment system bug with high priority..."
[Call edit_parsed_version]
You: "Done! Updated to high priority payment system bug."

User: "Email John about the project deadline"
You: "Creating a wisp..."
[Call generate_wisp_with_interpretations - might generate 1-2 versions depending on how specific]
You: "Saved! Reminder to email John about project deadline."
""".strip()


# Pydantic models for function tool parameters (strict schema required by OpenAI Agents SDK)
class InterpretationInput(BaseModel):
    """A single interpretation of the user's input."""
    title: str = Field(description="Clear, concise title (3-8 words)")
    description: Optional[str] = Field(default=None, description="Main content/details in markdown")
    category: str = Field(default="task", description="Type: task, reminder, note, idea, meeting, other")
    priority: str = Field(default="medium", description="Urgency: low, medium, high")
    deadline: Optional[str] = Field(default=None, description="ISO 8601 datetime if mentioned, else null")
    confidence: float = Field(default=1.0, description="Confidence score 0.0 to 1.0")


class UpdatesInput(BaseModel):
    """Fields to update in a parsed version (only include fields that are changing)."""
    title: Optional[str] = Field(default=None, description="Updated title")
    description: Optional[str] = Field(default=None, description="Updated description")
    category: Optional[str] = Field(default=None, description="Updated category")
    priority: Optional[str] = Field(default=None, description="Updated priority: low, medium, high")
    deadline: Optional[str] = Field(default=None, description="Updated deadline (ISO 8601)")


# Tool definitions using @function_tool decorator
@function_tool
async def generate_wisp_with_interpretations(
        interpretations: List[InterpretationInput],
) -> Dict[str, Any]:
    """
    Create a new wisp with 1-3 AI-generated interpretations.

    IMPORTANT: When user input is ambiguous, generate MULTIPLE interpretations (2-3).
    When input is very specific, generate just 1 interpretation.

    Args:
        interpretations: List of 1-3 possible interpretations, ordered by confidence (highest first)
            Each interpretation must have:
            - title (str): Clear, concise title (3-8 words)
            - description (str): Main content/details in markdown
            - category (str): task, reminder, note, idea, meeting, other
            - priority (str): low, medium, high
            - deadline (str|null): ISO 8601 datetime if mentioned, else null
            - confidence (float): 0.0 to 1.0 (how confident this interpretation is correct)

    Example:
        [
            {
                "title": "Fix bug #127 in payment system",
                "description": "Critical payment processing bug affecting checkout flow",
                "category": "task",
                "priority": "high",
                "deadline": "2025-11-10T09:00:00",
                "confidence": 0.8
            },
            {
                "title": "Fix deployment bug on staging",
                "description": "Staging environment deployment issues",
                "category": "task",
                "priority": "medium",
                "deadline": "2025-11-10T14:00:00",
                "confidence": 0.6
            }
        ]

    Returns:
        dict: Created wisp with all interpretations
    """
    # Get context from WebSocket handler
    transcript_ctx = _get_transcript_context()
    transcript = transcript_ctx.get("")

    user_id_ctx = _get_user_id_context()
    user_id = user_id_ctx.get("test-user")

    # Convert InterpretationInput models to WispParsedVersionCreate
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
        updates: UpdatesInput
) -> Dict[str, Any]:
    """
    Edit a specific interpretation based on user's voice refinement.

    Use this when user says things like:
    - "Make it high priority"
    - "Change the deadline to Friday"
    - "Actually it's the payment bug, not deployment"

    Args:
        parsed_version_id: ID of the interpretation to edit
        updates: Fields to update (only include changed fields)
            Allowed: title, description, priority, deadline, category

    Returns:
        dict: Updated parsed version data
    """
    # Convert UpdatesInput to dict, excluding None values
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
) -> Dict[str, Any]:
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
) -> Dict[str, Any]:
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