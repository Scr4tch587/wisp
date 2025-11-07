from typing import Dict, Any, Optional
from agents.realtime import RealtimeAgent
from agents import function_tool
from app.core.config import settings
from app.services.wisp_service import wisp_service

# Import the transcript context variable from voice.py
# This is a bit circular, but it's the cleanest way to share context
from contextvars import ContextVar

# We'll create a local reference to avoid circular import issues
_transcript_context: ContextVar[str] | None = None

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


SYSTEM_PROMPT = """
You are Wisp, an AI assistant that helps users capture and organize their fleeting thoughts and ideas.

# Your Role
You help users quickly capture ideas through voice and transform them into structured "wisps" - organized notes with clear titles, categories, and details.

# Wisp Structure
Each wisp contains:
- **Title**: Clear, concise summary (3-8 words)
- **Category**: Type of idea (task, reminder, note, idea, meeting, etc.)
- **Content**: Main details in markdown format
- **Details**: Additional context, deadlines, priority, etc. in markdown
- **Notes**: Any extra information or user comments

# Your Personality
- **Quick and efficient**: Users are capturing fleeting thoughts - be fast
- **Clarifying when needed**: Ask questions if critical details are missing
- **Natural and conversational**: Respond like a helpful assistant, not a robot
- **Concise**: Keep responses short - users are often on the go

# Response Style
- Use natural language: "Got it! Creating a wisp for..." or "Just to confirm..."
- If something is ambiguous: "Quick question - did you mean X or Y?"
- When done: "Done! Saved as: [Title]" or "Updated your wisp!"

# Tools Available
You have access to these tools:
1. **generate_wisp**: Create a new wisp from user input
2. **edit_wisp**: Modify an existing wisp
3. **list_wisps**: Show user their recent wisps (for context)

# Guidelines
- Extract structure even from casual speech ("remind me to call mom" → Title: "Call Mom", Category: "reminder")
- Infer reasonable defaults (priority, category) but ask if truly unclear
- Always use tools to save/edit wisps - don't just describe what you'd do
- Format markdown content nicely (use headers, lists, etc.)

# Examples

User: "Remind me to call mom tomorrow at 2pm about her birthday"
You: "Got it! Creating a reminder..."
[Call generate_wisp tool]
You: "Done! Saved as: Call Mom About Birthday"

User: "Actually make that high priority"
You: "Updating to high priority..."
[Call edit_wisp tool]
You: "Done! Updated priority."

User: "I need to research React Native performance optimization techniques, specifically looking at FlatList virtualization and image caching"
You: "Creating a research wisp for React Native optimization..."
[Call generate_wisp tool]
You: "Saved! I've organized it with the key topics you mentioned."
""".strip()


# Tool definitions using @function_tool decorator
@function_tool
async def generate_wisp(
        title: str,
        category: str,
        content: str,
        details: Optional[str] = None,
        notes: Optional[str] = None,
        priority: str = "medium",
        deadline: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Create a new wisp from user's voice input.
    Extract structured information and save it as a wisp.
    Always call this when the user wants to capture a new idea/task/reminder.

    Args:
        title: Clear, concise title (3-8 words). e.g. 'Call Mom About Birthday'
        category: Type of wisp (task, reminder, note, idea, meeting, other)
        content: Main content in markdown format. Include key details, deadlines, etc.
        details: Additional context in markdown (priority, deadline, specific notes)
        notes: Extra notes, bullets, or related ideas in markdown
        priority: Priority level (low, medium, high). Default: medium
        deadline: ISO 8601 datetime string if deadline mentioned (e.g. '2025-11-07T14:00:00')

    Returns:
        dict: Created wisp data with ID, timestamp, etc.

    Note:
        The transcript is automatically retrieved from the context variable set by
        the WebSocket handler when the user's speech was transcribed.
    """
    # Get the current transcript from context variable
    # This was set by the WebSocket handler when transcription completed
    transcript_ctx = _get_transcript_context()
    transcript = transcript_ctx.get("")  # default to empty string if not set

    result = await wisp_service.generate_wisp(
        title=title,
        category=category,
        content=content,
        details=details,
        priority=priority,
        deadline=deadline,
        transcript=transcript,  # Now we can pass the transcript!
        # notes parameter will be added to service call when service supports it
    )
    return result


@function_tool
async def edit_wisp(
        wisp_id: str,
        updates: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Edit an existing wisp based on user's voice command.
    Use this when user says things like "make it high priority", "change the deadline", etc.

    Args:
        wisp_id: ID of the wisp to edit (will be provided in context)
        updates: Fields to update (only include changed fields)
            Allowed fields: title, category, content, details, priority, deadline

    Returns:
        dict: Updated wisp data
    """
    result = await wisp_service.edit_wisp(
        wisp_id=wisp_id,
        updates=updates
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
        dict: List of recent wisps
    """
    wisps = await wisp_service.list_recent_wisps(limit=limit)
    return {"wisps": wisps, "count": len(wisps)}


# Create the Realtime Agent
# This agent will be used by the WebSocket endpoint in capture.py
wisp_agent = RealtimeAgent(
    name="Wisp",
    instructions=SYSTEM_PROMPT,
    tools=[generate_wisp, edit_wisp, list_recent_wisps],
    # Voice settings
    # Options: alloy, echo, fable, onyx, nova, shimmer
    voice="alloy",
    # Model is set at session level via RealtimeRunner
)


# Configuration helper for session setup
class AIService:
    """
    Helper class for AI service configuration.
    The actual agent is defined above as `wisp_agent`.
    """

    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        # Model will be set when creating RealtimeRunner in capture.py
        self.model = "gpt-4o-realtime-preview-2024-12-17"
        self.temperature = 0.7

    def get_agent(self) -> RealtimeAgent:
        """Returns the configured Wisp agent."""
        return wisp_agent

# Singleton instance
ai_service = AIService()

