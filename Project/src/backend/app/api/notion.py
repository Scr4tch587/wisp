from fastapi import APIRouter, HTTPException

router = APIRouter()


@router.post("/send")
async def send_to_notion(wisp_id: str, parsed_task: dict):
    """
    Send a parsed task to Notion via MCP.

    TODO: Implement Notion integration via MCP
    """
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.get("/databases")
async def list_notion_databases():
    """
    List available Notion databases for the user.

    TODO: Implement Notion database listing
    """
    raise HTTPException(status_code=501, detail="Not implemented yet")
