from notion_client import Client
from app.core.config import settings
from app.models.wisp import WispResponse
from typing import Dict, Any, List
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class NotionService:
    """Service for interacting with Notion API"""
    
    def __init__(self):
        """Initialize Notion client with API key from settings"""
        if not settings.NOTION_API_KEY:
            raise ValueError("NOTION_API_KEY not configured in environment")
        
        self.client = Client(auth=settings.NOTION_API_KEY)
        self.database_id = settings.NOTION_DATABASE_ID
    
    async def send_wisp_to_notion(self, wisp: WispResponse) -> Dict[str, Any]:
        """
        Send a wisp to Notion database.
        
        Maps wisp fields to Notion properties:
        - title → Name (title property)
        - content → Page content (paragraph blocks)
        - priority → Priority (select: Low, Medium, High)
        - deadline → Due Date (date property)
        - category → Category (select property)
        - transcript → Callout block with original transcript
        
        Args:
            wisp: WispResponse object with wisp data
            
        Returns:
            dict with success status, Notion page ID, and URL
        """
        try:
            # Determine which parsed version to use
            selected_version = None
            if wisp.selected_parsed_version_id:
                for pv in wisp.parsed_versions:
                    if pv.id == wisp.selected_parsed_version_id:
                        selected_version = pv
                        break
            
            # Fallback to the first version (highest confidence) if no selection or not found
            if not selected_version and wisp.parsed_versions:
                selected_version = wisp.parsed_versions[0]
            
            if not selected_version:
                raise ValueError("Wisp has no parsed versions to send to Notion")

            # Map priority from wisp format to Notion format
            priority_mapping = {
                "low": "Low",
                "medium": "Medium",
                "high": "High"
            }
            notion_priority = priority_mapping.get(selected_version.priority.value, "Medium")
            
            # Prepare Notion properties
            properties = {
                "Name": {
                    "title": [{"text": {"content": selected_version.title}}]
                },
                "Priority": {
                    "select": {"name": notion_priority}
                }
            }

            # Add Category if present
            if selected_version.category:
                 # Ensure category matches Notion select options or use a default if needed
                 # For now, passing the raw value
                 properties["Category"] = {
                    "select": {"name": selected_version.category} # category is a string in the model due to Optional[str] or Enum value
                 }
            
            # Add Due Date if deadline exists
            if selected_version.deadline:
                # Parse ISO datetime string to date
                deadline_date = selected_version.deadline
                if isinstance(selected_version.deadline, str):
                    # Extract date part if it's a datetime string
                    if "T" in selected_version.deadline:
                        deadline_date = selected_version.deadline.split("T")[0]
                elif isinstance(selected_version.deadline, datetime):
                     deadline_date = selected_version.deadline.date().isoformat()
                
                properties["Due Date"] = {
                    "date": {"start": str(deadline_date)}
                }
            
            # Prepare page content blocks
            children = []
            
            # Add description as paragraph
            if selected_version.description:
                children.append({
                    "object": "block",
                    "type": "paragraph",
                    "paragraph": {
                        "rich_text": [{"type": "text", "text": {"content": selected_version.description}}]
                    }
                })
            
            # Add transcript as callout block
            if wisp.transcript:
                children.append({
                    "object": "block",
                    "type": "callout",
                    "callout": {
                        "rich_text": [{"type": "text", "text": {"content": f"Original transcript: {wisp.transcript}"}}],
                        "icon": {"emoji": "🎤"}
                    }
                })
            
            # Create page in Notion database
            if not self.database_id:
                raise ValueError("NOTION_DATABASE_ID not configured")
            
            response = self.client.pages.create(
                parent={"database_id": self.database_id},
                properties=properties,
                children=children if children else None
            )
            
            # Extract page URL
            notion_url = response.get("url", "")
            notion_page_id = response.get("id", "")
            
            logger.info(f"Successfully created Notion page: {notion_page_id}")
            
            return {
                "success": True,
                "notion_page_id": notion_page_id,
                "notion_url": notion_url,
                "page": response
            }
            
        except Exception as e:
            logger.error(f"Error sending wisp to Notion: {str(e)}", exc_info=True)
            raise
    
    async def list_databases(self) -> List[Dict[str, Any]]:
        """
        List all Notion databases accessible by the integration.
        
        Returns:
            List of database info dicts with id, title, and url
        """
        try:
            # Search for databases
            response = self.client.search(
                filter={"property": "object", "value": "database"},
                sort={"direction": "descending", "timestamp": "last_edited_time"}
            )
            
            databases = []
            for result in response.get("results", []):
                # Extract title from database properties
                title = "Untitled Database"
                if "title" in result and result["title"]:
                    title_parts = result["title"]
                    if title_parts:
                        title = title_parts[0].get("plain_text", "Untitled Database")
                
                databases.append({
                    "id": result.get("id", ""),
                    "title": title,
                    "url": result.get("url", ""),
                    "created_time": result.get("created_time", ""),
                    "last_edited_time": result.get("last_edited_time", "")
                })
            
            logger.info(f"Found {len(databases)} accessible databases")
            return databases
            
        except Exception as e:
            logger.error(f"Error listing Notion databases: {str(e)}", exc_info=True)
            raise


