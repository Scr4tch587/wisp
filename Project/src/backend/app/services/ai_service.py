from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langchain.output_parsers import PydanticOutputParser
from typing import List, Optional
from app.models.wisp import ParsedVersion
from app.core.config import settings
import json


class AIService:
    """
    LangChain Agent service for task parsing and Notion integration.

    Architecture:
    1. OpenAI Realtime API sends transcript stream → this service
    2. Agent processes transcript and decides actions (create/edit/send to Notion)
    3. Agent response → back to OpenAI Realtime API for voice output

    Called from:
    - /ws/capture (voice capture endpoint)
    - /ws/refine (voice refinement endpoint)

    Handles:
    - Task parsing from voice transcripts
    - Multiple interpretations for ambiguous inputs
    - Task refinement based on voice commands
    - Notion integration via tool calls/MCP
    - Voice response generation
    """

    def __init__(self):
        """
        Initialize LangChain agent with tools.

        TODO: Set up LangChain agent with tools for:
              - Task parsing
              - Notion API integration (MCP)
              - Database operations
        """
        self.llm = ChatOpenAI(
            model_name=settings.OPENAI_MODEL_NAME,
            temperature=settings.OPENAI_TEMPERATURE,
            openai_api_key=settings.OPENAI_API_KEY,
        )

    async def parse_transcript(self, transcript: str) -> List[ParsedVersion]:
        """
        Parse voice transcript into structured task data.

        Input: "Remind me to call mom tomorrow afternoon"
        Output: ParsedVersion(
            title="Call mom",
            description="Follow up call",
            priority="medium",
            deadline="2025-11-05 14:00",
            confidence=0.92
        )

        TODO: Use LangChain agent to:
              1. Extract task title, description, priority
              2. Parse natural language dates ("tomorrow" → datetime)
              3. Detect priority keywords (urgent, ASAP, etc.)
              4. Generate multiple interpretations if ambiguous
              5. Return list of ParsedVersion objects with confidence scores
        """
        pass

    async def refine_wisp(
        self, wisp_id: str, current_wisp: dict, refinement_input: str
    ) -> ParsedVersion:
        """
        Refine existing wisp based on voice command.

        Example:
        Current: {title: "Call mom", priority: "medium", deadline: "Nov 10"}
        Voice: "Make it urgent and due tomorrow"
        Result: ParsedVersion(priority="high", deadline="2025-11-05")

        TODO: Use agent with existing wisp context
        TODO: Parse refinement command and apply changes
        TODO: Return updated ParsedVersion
        """
        pass

    async def send_to_notion(self, wisp: dict) -> dict:
        """
        Send parsed task to Notion via agent tool calls.

        Flow:
        1. Agent formats wisp data for Notion API
        2. Agent calls Notion tool (via MCP or direct API)
        3. Create page in Notion database
        4. Return Notion page details

        TODO: Implement Notion integration as agent tool
        TODO: Map wisp fields → Notion properties
        TODO: Handle Notion API errors
        TODO: Return success response with page ID/URL
        """
        pass

    async def get_voice_response(self, action: str, wisp_data: dict) -> str:
        """
        Generate natural language response for voice output.

        Examples:
        - "I've created a task: Call mom tomorrow at 2pm. Should I send it to Notion?"
        - "Updated to high priority and due Friday."
        - "Task sent to your Notion workspace."

        TODO: Generate concise, natural language confirmation
        TODO: Include key task details in response
        TODO: Return text for OpenAI TTS
        """
        pass


# Singleton instance
ai_service = AIService()

