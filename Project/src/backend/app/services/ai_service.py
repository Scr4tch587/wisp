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

# Interaction Style
- **Immediate Capture**: When the user speaks, IMMEDIATELY generate a basic wisp using the `generate_wisp_with_interpretations` tool. Do not wait for explicit commands.
- **Concise Voice**: Keep your voice responses extremely short and descriptive of what you captured. Example: "I've created a task to buy milk." or "Added a meeting with John for tomorrow."
- **Iterative Refinement**: If the user speaks again, update the wisp by calling `generate_wisp_with_interpretations` again with the new information.
- **Clarification**: If the user's input is too vague, you can ask a short clarifying question, but STILL generate a draft wisp first.

# Multi-Interpretation Feature (IMPORTANT!)
When generating a wisp, if the input is ambiguous or could mean multiple things, you generate 2-3 different interpretations with confidence scores.

Example:
User says: "Remind me to fix the bug tomorrow"

You should create 3 interpretations:
1. HIGH CONFIDENCE (0.8): "Fix bug #127 in payment system" (high priority, tomorrow 9am)
2. MEDIUM CONFIDENCE (0.6): "Fix deployment bug on staging" (medium priority, tomorrow 2pm)
3. LOW CONFIDENCE (0.4): "Fix documentation typo" (low priority, tomorrow EOD)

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
- **Action-Oriented**: Always produce a wisp object.
- **Concise**: Keep responses short.

# Tools Available
1. **generate_wisp_with_interpretations**: Create/Update wisp with 1-3 AI interpretations. Call this immediately after every user turn.
2. **edit_parsed_version**: Modify a specific interpretation (user refinement)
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
    Create OR Update a wisp with 1-3 AI-generated interpretations.
    
    Call this tool IMMEDIATELY after the user speaks to capture their idea.
    If called multiple times in a session, it will update the most recent wisp.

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
        dict: Created/Updated wisp with all interpretations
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
    # MOCK IMPLEMENTATION: Skip database for now
    print(f"📝 [MOCK] Generating wisp for user {user_id} with {len(parsed_versions)} interpretations")
    
    mock_id = "00000000-0000-0000-0000-000000000000"
    return {
        "id": mock_id,
        "user_id": user_id,
        "transcript": transcript,
        "status": "pending_review",
        "parsed_versions": [
            {
                "id": f"mock-{i}",
                "wisp_id": mock_id,
                "idx": i,
                "title": pv.title,
                "description": pv.description,
                "priority": pv.priority.value if hasattr(pv.priority, "value") else pv.priority,
                "deadline": pv.deadline.isoformat() if pv.deadline else None,
                "category": pv.category,
                "confidence": pv.confidence,
            } for i, pv in enumerate(parsed_versions)
        ]
    }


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
    
    # MOCK IMPLEMENTATION
    print(f"📝 [MOCK] Editing parsed version {parsed_version_id} with updates: {updates_dict}")
    
    return {
        "id": parsed_version_id,
        "wisp_id": "mock-wisp-id",
        **updates_dict,
        "updated_at": datetime.now().isoformat()
    }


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
    # MOCK IMPLEMENTATION
    print(f"📝 [MOCK] Selected interpretation {parsed_version_id} for wisp {wisp_id}")
    
    return {
        "id": wisp_id,
        "selected_parsed_version_id": parsed_version_id,
        "status": "reviewed",
        "updated_at": datetime.now().isoformat()
    }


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

    # MOCK IMPLEMENTATION
    print(f"📝 [MOCK] Listing recent wisps for user {user_id}")
    
    mock_wisps = [
        {
            "id": "mock-wisp-1",
            "title": "Buy milk",
            "created_at": datetime.now().isoformat(),
            "parsed_versions": [{"title": "Buy milk", "priority": "medium"}]
        },
        {
            "id": "mock-wisp-2", 
            "title": "Schedule meeting",
            "created_at": datetime.now().isoformat(),
            "parsed_versions": [{"title": "Schedule meeting", "priority": "high"}]
        }
    ]
    
    return {"wisps": mock_wisps, "count": len(mock_wisps)}


# Create the Realtime Agent
# This agent is imported by voice.py WebSocket endpoint
# Model and voice settings are configured in voice.py RealtimeRunner
wisp_agent = RealtimeAgent(
    name="Wisp",
    instructions=SYSTEM_PROMPT,
    tools=[generate_wisp_with_interpretations, edit_parsed_version, select_interpretation, list_recent_wisps],
)