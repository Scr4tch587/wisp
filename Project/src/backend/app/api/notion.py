from fastapi import APIRouter, HTTPException, Depends
from app.services.notion_service import NotionService
from app.services.wisp_service import wisp_service
from app.core.security import get_current_user_with_token
from app.models.wisp import WispResponse

router = APIRouter(prefix="/notion")

@router.post("/send")
async def send_to_notion(
    wisp_id: str, 
    auth: tuple[str, str] = Depends(get_current_user_with_token)
):
    """
    Send a wisp to Notion.
    """
    user_id, access_token = auth

    # 1. Fetch the Wisp
    wisp_dict = await wisp_service.get_wisp_by_id(wisp_id, access_token=access_token)
    if not wisp_dict:
        raise HTTPException(status_code=404, detail="Wisp not found")
    
    if wisp_dict.get("user_id") != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to access this wisp")

    # Convert dict to WispResponse model because NotionService expects it
    wisp = WispResponse(**wisp_dict)

    # 2. Initialize Service (lazy init to avoid startup errors if env vars missing)
    try:
        notion_service = NotionService()
    except ValueError as e:
        raise HTTPException(status_code=503, detail=str(e))

    # 3. Send to Notion
    try:
        result = await notion_service.send_wisp_to_notion(wisp)
        
        # 4. Update Wisp with Notion Page ID
        if result.get("success") and result.get("notion_page_id"):
             await wisp_service.update_wisp(
                wisp_id, 
                {"notion_page_id": result["notion_page_id"], "status": "sent_to_notion"}, 
                access_token=access_token
            )
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/databases")
async def list_notion_databases(
    auth: tuple[str, str] = Depends(get_current_user_with_token)
):
    """
    List available Notion databases for the user.
    """
    user_id, access_token = auth # Currently not used for listing databases but kept for consistency

    # 1. Initialize Service (lazy init to avoid startup errors if env vars missing)
    try:
        notion_service = NotionService()
    except ValueError as e:
        raise HTTPException(status_code=503, detail=str(e))

    # 2. List databases
    try:
        databases = await notion_service.list_notion_databases()
        return {"databases": databases}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing Notion databases: {str(e)}")
