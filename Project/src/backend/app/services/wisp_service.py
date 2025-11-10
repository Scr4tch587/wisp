from typing import Dict, Any, Optional, List
import datetime, uuid
from app.models.wisp import WispParsedVersionCreate

class WispService:
    """
    Service layer for wisp operations.

    This service is called by:
    1. OpenAI Realtime API tool handlers (when agent calls generate_wisp, edit_wisp, etc.)
    2. REST API endpoints in wisps.py (for direct CRUD operations from mobile)

    Architecture:
    - AI agent calls tool → voice.py WebSocket handler → wisp_service → Database
    - Mobile app calls REST API → wisps.py router → wisp_service → Database

    This keeps business logic centralized and reusable.
    """

    async def generate_wisp(
        self,
        transcript: str,
        user_id: str,
        parsed_versions: List[WispParsedVersionCreate],
        audio_url: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Create a new wisp with multiple AI-generated interpretations.

        Called by:
        - OpenAI Realtime API agent (via tool call)
        - REST API endpoint (fallback text creation)

        Args:
            transcript: Original voice transcript
            user_id: User ID (from JWT token)
            parsed_versions: List of AI interpretations with confidence scores
                Each contains: title, description, priority, deadline, category, confidence
            audio_url: Optional link to audio file

        Returns:
            dict: Created wisp data with all parsed versions
            {
                "id": "uuid",
                "user_id": "uuid",
                "transcript": "...",
                "status": "pending_review",
                "selected_parsed_version_id": null,
                "audio_url": "...",
                "notion_page_id": null,
                "parsed_versions": [
                    {
                        "id": "uuid",
                        "wisp_id": "uuid",
                        "idx": 0,
                        "title": "...",
                        "description": "...",
                        "priority": "high",
                        "deadline": "2025-11-10T09:00:00Z",
                        "category": "task",
                        "confidence": 0.8,
                        "created_at": "..."
                    },
                    ...
                ],
                "created_at": "ISO timestamp",
                "updated_at": "ISO timestamp"
            }
        """
        wisp_id = str(uuid.uuid4())
        now = datetime.datetime.now(datetime.UTC).isoformat()

        # Create base wisp
        wisp_data = {
            "id": wisp_id,
            "user_id": user_id,
            "transcript": transcript,
            "status": "pending_review",
            "selected_parsed_version_id": None,
            "audio_url": audio_url,
            "notion_page_id": None,
            "created_at": now,
            "updated_at": now,
        }

        # Create parsed versions (AI interpretations)
        parsed_versions_data = []
        for idx, pv in enumerate(parsed_versions):
            pv_id = str(uuid.uuid4())
            parsed_version_data = {
                "id": pv_id,
                "wisp_id": wisp_id,
                "idx": idx,
                "title": pv.title,
                "description": pv.description,
                "priority": pv.priority.value if hasattr(pv.priority, 'value') else pv.priority,
                "deadline": pv.deadline.isoformat() if pv.deadline else None,
                "category": pv.category,
                "confidence": pv.confidence,
                "created_at": now,
            }
            parsed_versions_data.append(parsed_version_data)

        # FIXME: Replace with actual database insert
        # async with supabase.transaction():
        #     # Insert wisp
        #     wisp_result = await supabase.table('wisps').insert(wisp_data).execute()
        #
        #     # Insert all parsed versions
        #     pv_result = await supabase.table('wisp_parsed_versions').insert(parsed_versions_data).execute()
        #
        # return {**wisp_result.data[0], "parsed_versions": pv_result.data}

        return {**wisp_data, "parsed_versions": parsed_versions_data}

    async def update_wisp(
        self,
        wisp_id: str,
        updates: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Update wisp-level fields (status, selected_parsed_version_id, etc.)

        Use this for:
        - User selects an interpretation: set selected_parsed_version_id
        - Status changes: pending_review → reviewed → sent_to_notion
        - Adding Notion page ID after integration

        Args:
            wisp_id: ID of wisp to update
            updates: Dictionary of wisp-level fields to update
                Allowed: status, selected_parsed_version_id, audio_url, notion_page_id

        Returns:
            dict: Updated wisp data with all parsed versions
        """
        # Add timestamp to updates
        updates["updated_at"] = datetime.datetime.now(datetime.UTC).isoformat()

        # FIXME: Replace with actual database update
        # result = await supabase.table('wisps').update(updates).eq('id', wisp_id).execute()
        # if not result.data:
        #     raise HTTPException(status_code=404, detail="Wisp not found")
        # return result.data[0]

        return {"id": wisp_id, **updates}

    async def update_parsed_version(
        self,
        parsed_version_id: str,
        updates: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Update a specific parsed version (user refines an interpretation).

        Called by:
        - OpenAI Realtime API agent (user says "make it high priority", "change deadline to Friday")
        - REST API PUT endpoint (mobile app edits)

        Args:
            parsed_version_id: ID of parsed version to update
            updates: Dictionary of fields to update
                Allowed: title, description, priority, deadline, category

        Returns:
            dict: Updated parsed version data
        """
        # FIXME: Replace with actual database update
        # result = await supabase.table('wisp_parsed_versions').update(updates).eq('id', parsed_version_id).execute()
        # if not result.data:
        #     raise HTTPException(status_code=404, detail="Parsed version not found")
        # return result.data[0]

        return {"id": parsed_version_id, **updates}

    async def list_recent_wisps(
        self,
        limit: int = 5,
        user_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Get recent wisps for user.

        Called by:
        - OpenAI Realtime API agent (when user asks "what did I save?")
        - REST API GET endpoint (mobile app wisp list)

        Args:
            limit: Number of wisps to return (default: 5)
            user_id: User ID to filter by (optional)

        Returns:
            list: List of wisp dictionaries, sorted by created_at descending
        """
        # FIXME: Database implementation needed
        # TODO: Send this implementation to the API branch
        # TODO: Query database for recent wisps
        # TODO: Filter by user_id if provided
        # TODO: Order by created_at DESC
        # TODO: Limit results

        # FIXME: Replace with actual database query
        # Example with Supabase:
        # query = supabase.table('wisps').select('*').order('created_at', desc=True).limit(limit)
        # if user_id:
        #     query = query.eq('user_id', user_id)
        # result = await query.execute()
        # return result.data

        return []  # Empty list for now

    async def get_wisp_by_id(self, wisp_id: str) -> Optional[Dict[str, Any]]:
        """
        Get a specific wisp by ID.

        Args:
            wisp_id: Wisp ID

        Returns:
            dict: Wisp data or None if not found
        """
        # FIXME: Database implementation needed
        # TODO: Send this implementation to the API branch
        # TODO: Query database for wisp by ID
        # TODO: Return None if not found

        # FIXME: Replace with actual database query
        # Example with Supabase:
        # result = await supabase.table('wisps').select('*').eq('id', wisp_id).execute()
        # return result.data[0] if result.data else None

        return None


# Singleton instance
wisp_service = WispService()