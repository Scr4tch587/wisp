from fastapi import APIRouter, HTTPException
from app.models.wisp import WispResponse, WispUpdate
from typing import List

router = APIRouter()


@router.get("/", response_model=List[WispResponse])
async def get_all_wisps():
    """
    Get all wisps for the current user.

    TODO: Implement database query
    """
    return []



@router.get("/{wisp_id}", response_model=WispResponse)
async def get_wisp(wisp_id: str):
    """
    Get a specific wisp by ID.

    TODO: Implement database query
    """
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.put("/{wisp_id}", response_model=WispResponse)
async def update_wisp(wisp_id: str, update: WispUpdate):
    """
    Update a wisp (e.g., change status, select interpretation).

    TODO: Implement database update
    """
    raise HTTPException(status_code=501, detail="Not implemented yet")


@router.delete("/{wisp_id}")
async def delete_wisp(wisp_id: str):
    """
    Delete a wisp.

    TODO: Implement database deletion
    """
    raise HTTPException(status_code=501, detail="Not implemented yet")
