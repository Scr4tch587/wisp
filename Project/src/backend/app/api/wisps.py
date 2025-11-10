from fastapi import APIRouter, HTTPException, Depends, status, Response
from pydantic import BaseModel
from typing import List, Optional

from app.models.wisp import (
    WispResponse,
    WispUpdate,
    WispParsedVersionCreate,
)
from app.core.security import get_current_user, get_current_user_with_token
from app.services.wisp_service import wisp_service

router = APIRouter(prefix="/wisps", tags=["wisps"])


class CreateWispRequest(BaseModel):
    transcript: Optional[str] = None
    audio_url: Optional[str] = None
    parsed_versions: Optional[List[WispParsedVersionCreate]] = None


@router.post("/", response_model=WispResponse, status_code=status.HTTP_201_CREATED)
async def create_wisp(
    payload: CreateWispRequest, auth: tuple[str, str] = Depends(get_current_user_with_token)
):
    """
    Create a new wisp. Mobile client should send transcript and/or audio_url.

    Optional `parsed_versions` may be included (list of interpretations). If provided
    they will be inserted alongside the wisp.

    Example cURL:
      curl -X POST -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
        -d '{"transcript":"Buy milk","parsed_versions":[]}' \
        https://your-backend/api/v1/wisps/
    """
    user_id, access_token = auth
    created = await wisp_service.generate_wisp(
        transcript=payload.transcript,
        user_id=user_id,
        parsed_versions=payload.parsed_versions or [],
        audio_url=payload.audio_url,
        access_token=access_token,
    )
    return created


@router.get("/", response_model=List[WispResponse])
async def get_all_wisps(user_id: str = Depends(get_current_user)):
    """
    List all wisps for the current user. Returns parsed_versions inline.
    """
    rows = await wisp_service.list_recent_wisps(limit=None, user_id=user_id)
    return rows


@router.get("/{wisp_id}", response_model=WispResponse)
async def get_wisp(wisp_id: str, user_id: str = Depends(get_current_user)):
    """
    Retrieve a single wisp by ID (must belong to the authenticated user).
    """
    w = await wisp_service.get_wisp_by_id(wisp_id)
    if w is None:
        raise HTTPException(status_code=404, detail="Wisp not found")
    if w.get("user_id") != user_id:
        raise HTTPException(status_code=403, detail="Forbidden")
    return w


@router.put("/{wisp_id}", response_model=WispResponse)
async def update_wisp(wisp_id: str, update: WispUpdate, user_id: str = Depends(get_current_user)):
    """
    Update top-level wisp fields (status, selected_parsed_version_id, audio_url, notion_page_id).
    """
    # Verify ownership first
    existing = await wisp_service.get_wisp_by_id(wisp_id)
    if existing is None:
        raise HTTPException(status_code=404, detail="Wisp not found")
    if existing.get("user_id") != user_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    updated = await wisp_service.update_wisp(wisp_id, update.dict(exclude_unset=True))
    return updated


@router.delete("/{wisp_id}")
async def delete_wisp(wisp_id: str, user_id: str = Depends(get_current_user)):
    """
    Delete a wisp and its parsed versions.
    """
    existing = await wisp_service.get_wisp_by_id(wisp_id)
    if existing is None:
        raise HTTPException(status_code=404, detail="Wisp not found")
    if existing.get("user_id") != user_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    await wisp_service.delete_wisp(wisp_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
