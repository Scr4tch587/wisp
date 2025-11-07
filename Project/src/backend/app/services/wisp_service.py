from typing import Dict, Any, Optional, List
import datetime, uuid

class WispService:
    """
    Service layer for wisp operations.

    This service is called by:
    1. OpenAI Realtime API tool handlers (when agent calls generate_wisp, edit_wisp, etc.)
    2. REST API endpoints in wisps.py (for direct CRUD operations from mobile)

    Architecture:
    - AI agent calls tool → capture.py WebSocket handler → wisp_service → Database
    - Mobile app calls REST API → wisps.py router → wisp_service → Database

    This keeps business logic centralized and reusable.
    """

    async def generate_wisp(
        self,
        title: str,
        category: str,
        content: str,
        details: Optional[str] = None,
        priority: str = "medium",
        deadline: Optional[str] = None,
        transcript: Optional[str] = None,
        user_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Create a new wisp and save to database.

        Called by:
        - OpenAI Realtime API agent (via tool call)
        - REST API endpoint (fallback text creation)

        Args:
            title: Wisp title (3-8 words, concise)
            category: Type of wisp (task, reminder, note, idea, meeting, other)
            content: Main content in markdown format
            details: Additional context/notes in markdown (optional)
            priority: Priority level (low, medium, high)
            deadline: ISO 8601 datetime string (optional)
            transcript: Original voice transcript (optional)
            user_id: User ID (optional, for multi-user support later)

        Returns:
            dict: Created wisp data with ID, timestamp, etc.
            {
                "id": "uuid",
                "title": "...",
                "category": "...",
                "content": "...",
                "details": "...",
                "priority": "...",
                "deadline": "...",
                "transcript": "...",
                "status": "pending_review",
                "created_at": "ISO timestamp",
                "updated_at": "ISO timestamp"
            }
        """
        wisp_id = str(uuid.uuid4())
        now = datetime.datetime.now(datetime.UTC).isoformat()

        wisp_data = {
            "id": wisp_id,
            "title": title,
            "category": category,
            "content": content,
            "details": details,
            "priority": priority,
            "deadline": deadline,
            "transcript": transcript,
            "status": "pending_review",
            "created_at": now,
            "updated_at": now,
            "user_id": user_id,
        }

        # FIXME: Replace with actual database insert
        # result = await supabase.table('wisps').insert(wisp_data).execute()
        # return result.data[0]

        return wisp_data

    async def edit_wisp(
        self,
        wisp_id: str,
        updates: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Update an existing wisp.

        Called by:
        - OpenAI Realtime API agent (via tool call when user says "make it high priority")
        - REST API PUT endpoint (direct mobile app updates)

        Args:
            wisp_id: ID of wisp to update
            updates: Dictionary of fields to update
                Allowed fields: title, category, content, details, priority, deadline

        Returns:
            dict: Updated wisp data
        """
        # FIXME: Database implementation needed
        # TODO: Send this implementation to the API branch
        # TODO: Fetch existing wisp from database
        # TODO: Validate wisp exists
        # TODO: Update only provided fields
        # TODO: Set updated_at timestamp
        # TODO: Handle database errors

        # Add timestamp to updates
        updates["updated_at"] = datetime.datetime.now(datetime.UTC).isoformat()

        # FIXME: Replace with actual database update
        # eg: supabase
        # result = await supabase.table('wisps').update(updates).eq('id', wisp_id).execute()
        # if not result.data:
        #     raise HTTPException(status_code=404, detail="Wisp not found")
        # return result.data[0]

        return {"id": wisp_id, **updates}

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