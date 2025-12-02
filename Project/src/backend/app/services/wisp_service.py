from typing import Dict, Any, Optional, List
import datetime
import uuid
from app.models.wisp import WispParsedVersionCreate, WispResponse, WispStatus
from fastapi import HTTPException
from supabase import create_client, Client
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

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

    def __init__(self) -> None:
        # Initialize Supabase client from config
        # FIXME: Add proper test mocking instead of this workaround
        # TODO: Set up CI environment variables or use dependency injection for tests
        supabase_url = settings.SUPABASE_URL or ""
        supabase_key = settings.SUPABASE_KEY or ""
        
        # Check if we have valid (non-placeholder) Supabase credentials
        is_placeholder = (
            not supabase_url or 
            supabase_url == "" or
            "your-project" in supabase_url or
            not supabase_key or
            supabase_key == "" or
            "your-supabase" in supabase_key
        )
        
        if not is_placeholder:
            self.supabase: Client = create_client(supabase_url, supabase_key)
        else:
            # In test/CI environment without proper config, create a placeholder
            self.supabase = None  # type: ignore

    def _get_supabase_client(self, access_token: Optional[str] = None) -> Client:
        """
        Get a Supabase client, optionally authenticated with user's JWT token.

        When access_token is provided, the client will run queries with RLS (Row-Level Security)
        using the user's authentication context. This is required for tables with RLS enabled.

        Args:
            access_token: Optional JWT token from the authenticated user

        Returns:
            Client: Supabase client instance
        """
        if access_token:
            # Create a user-authenticated client for RLS-enabled operations
            client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
            # Set the user's access token to respect RLS policies
            client.postgrest.auth(access_token)
            return client
        return self.supabase


    async def generate_wisp(
        self,
        transcript: Optional[str],
        user_id: str,
        parsed_versions: List[WispParsedVersionCreate],
        audio_url: Optional[str] = None,
        access_token: Optional[str] = None,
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
            access_token: Optional JWT access token for RLS-enabled operations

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
        logger.info(f"Generating wisp for user {user_id}")
        try:
            # 1. Create the Wisp record
            wisp_data = {
                "user_id": user_id,
                "transcript": transcript,
                "status": "pending_review",  # Initial status
                "audio_url": audio_url,
                "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "updated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            }
            
            client = self._get_supabase_client(access_token)
            
            logger.debug(f"Inserting wisp data: {wisp_data}")
            wisp_result = client.table("wisps").insert(wisp_data).execute()
            
            if not wisp_result.data:
                logger.error("Failed to create wisp: No data returned from Supabase")
                raise HTTPException(status_code=500, detail="Failed to create wisp record")
                
            wisp_id = wisp_result.data[0]["id"]
            logger.info(f"Created wisp record: {wisp_id}")

            # 2. Create Parsed Versions
            pv_data_list = []
            for idx, pv in enumerate(parsed_versions):
                pv_dict = pv.model_dump()
                pv_dict["wisp_id"] = wisp_id
                pv_dict["idx"] = idx
                pv_dict["created_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
                # Convert enum to string for DB
                if "priority" in pv_dict and pv_dict["priority"]:
                    pv_dict["priority"] = pv_dict["priority"].value
                
                # Convert datetime objects to ISO strings for JSON serialization
                if "deadline" in pv_dict and pv_dict["deadline"]:
                    if isinstance(pv_dict["deadline"], datetime.datetime):
                        pv_dict["deadline"] = pv_dict["deadline"].isoformat()

                pv_data_list.append(pv_dict)

            if pv_data_list:
                logger.debug(f"Inserting {len(pv_data_list)} parsed versions")
                pv_result = client.table("wisp_parsed_versions").insert(pv_data_list).execute()
                if not pv_result.data:
                    logger.warning("Wisp created but failed to save parsed versions")
            
            # 3. Return complete object
            # Fetch fresh to get everything joined properly if needed, or just construct response
            # For now, constructing response to save a round trip
            response = wisp_result.data[0]
            response["parsed_versions"] = pv_result.data if pv_data_list else []
            
            return response

        except Exception as e:
            logger.error(f"Error in wisp_service.generate_wisp: {e}", exc_info=True)
            raise e

    async def update_wisp(
        self,
        wisp_id: str,
        updates: Dict[str, Any],
        access_token: Optional[str] = None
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
            access_token: User's JWT token for RLS-enabled queries (optional)

        Returns:
            dict: Updated wisp data with all parsed versions
        """
        logger.info(f"Updating wisp {wisp_id} with updates: {updates}")
        client = self._get_supabase_client(access_token)

        # Add timestamp to updates
        updates["updated_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()

        # If selected_parsed_version_id is provided, ensure it belongs to this wisp
        sel_pv = updates.get("selected_parsed_version_id")
        try:
            if sel_pv:
                pv_check = client.table("wisp_parsed_versions").select("id").eq("id", sel_pv).eq("wisp_id", wisp_id).execute()
                if getattr(pv_check, "data", None) is None or len(pv_check.data) == 0:
                    logger.error(f"Invalid selected_parsed_version_id {sel_pv} for wisp {wisp_id}")
                    raise HTTPException(status_code=400, detail="selected_parsed_version_id does not belong to this wisp")

            result = client.table("wisps").update(updates).eq("id", wisp_id).execute()
            if getattr(result, "data", None) is None or len(result.data) == 0:
                logger.error(f"Wisp {wisp_id} not found during update")
                raise HTTPException(status_code=404, detail="Wisp not found")
            
            logger.info(f"Successfully updated wisp {wisp_id}")
            return result.data[0]
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error updating wisp {wisp_id}: {e}", exc_info=True)
            raise HTTPException(status_code=503, detail=f"Database error updating wisp: {e}")

    async def update_parsed_version(
        self,
        parsed_version_id: str,
        updates: Dict[str, Any],
        access_token: Optional[str] = None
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
            access_token: User's JWT token for RLS-enabled queries (optional)

        Returns:
            dict: Updated parsed version data
        """
        logger.info(f"Updating parsed version {parsed_version_id} with updates: {updates}")
        client = self._get_supabase_client(access_token)

        try:
            result = client.table("wisp_parsed_versions").update(updates).eq("id", parsed_version_id).execute()
            if getattr(result, "data", None) is None or len(result.data) == 0:
                logger.error(f"Parsed version {parsed_version_id} not found during update")
                raise HTTPException(status_code=404, detail="Parsed version not found")

            # Also update the parent wisp's updated_at timestamp
            parsed_version = result.data[0]
            wisp_id = parsed_version.get("wisp_id")
            if wisp_id:
                from datetime import datetime
                client.table("wisps").update({"updated_at": datetime.utcnow().isoformat()}).eq("id", wisp_id).execute()

            logger.info(f"Successfully updated parsed version {parsed_version_id}")
            return parsed_version
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error updating parsed version {parsed_version_id}: {e}", exc_info=True)
            raise HTTPException(status_code=503, detail=f"Database error updating parsed version: {e}")

    async def list_recent_wisps(
        self,
        limit: int = 5,
        user_id: Optional[str] = None,
        access_token: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Get recent wisps for user.

        Called by:
        - OpenAI Realtime API agent (when user asks "what did I save?")
        - REST API GET endpoint (mobile app wisp list)

        Args:
            limit: Number of wisps to return (default: 5)
            user_id: User ID to filter by (optional)
            access_token: User's JWT token for RLS-enabled queries (optional)

        Returns:
            list: List of wisp dictionaries, sorted by created_at descending
        """
        # Get authenticated client for RLS-enabled operations
        client = self._get_supabase_client(access_token)

        if client is None:
            raise HTTPException(status_code=503, detail="Database not configured")

        try:
            query = client.table("wisps").select("*").order("updated_at", desc=True)
            if limit:
                query = query.limit(limit)
            if user_id:
                query = query.eq("user_id", user_id)
            result = query.execute()
            rows = result.data if getattr(result, "data", None) is not None else []

            # Attach parsed versions for each wisp
            for r in rows:
                try:
                    pv_res = client.table("wisp_parsed_versions").select("*").eq("wisp_id", r.get("id")).order("idx", desc=False).execute()
                    r["parsed_versions"] = pv_res.data if getattr(pv_res, "data", None) is not None else []
                except Exception:
                    r["parsed_versions"] = []

            return rows
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Database error listing wisps: {e}")

    async def get_wisp_by_id(self, wisp_id: str, access_token: Optional[str] = None) -> Optional[Dict[str, Any]]:
        """
        Get a specific wisp by ID.

        Args:
            wisp_id: Wisp ID
            access_token: User's JWT token for RLS-enabled queries (optional)

        Returns:
            dict: Wisp data or None if not found
        """
        client = self._get_supabase_client(access_token)

        try:
            res = client.table("wisps").select("*").eq("id", wisp_id).execute()
            rows = res.data if getattr(res, "data", None) is not None else []
            if not rows:
                return None
            wisp = rows[0]
            pv_res = client.table("wisp_parsed_versions").select("*").eq("wisp_id", wisp_id).order("idx", desc=False).execute()
            wisp["parsed_versions"] = pv_res.data if getattr(pv_res, "data", None) is not None else []
            return wisp
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Database error fetching wisp: {e}")


    async def delete_wisp(self, wisp_id: str, access_token: Optional[str] = None) -> None:
        """Delete a wisp and its parsed versions."""
        client = self._get_supabase_client(access_token)

        try:
            # Delete parsed versions first
            client.table("wisp_parsed_versions").delete().eq("wisp_id", wisp_id).execute()
            # Delete the wisp
            res = client.table("wisps").delete().eq("id", wisp_id).execute()
            if getattr(res, "data", None) is None or len(res.data) == 0:
                raise HTTPException(status_code=404, detail="Wisp not found")
            return None
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Database error deleting wisp: {e}")


# Singleton instance
wisp_service = WispService()