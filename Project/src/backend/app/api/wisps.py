from fastapi import APIRouter, HTTPException, Depends, status, Response
from pydantic import BaseModel
from typing import List, Optional

from app.models.wisp import (
    WispResponse,
    WispUpdate,
    WispParsedVersionCreate,
    WispParsedVersion,
    WispParsedVersionUpdate,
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
async def get_all_wisps(auth: tuple[str, str] = Depends(get_current_user_with_token)):
    """
    List all wisps for the current user. Returns parsed_versions inline.
    """
    user_id, access_token = auth
    rows = await wisp_service.list_recent_wisps(limit=None, user_id=user_id, access_token=access_token)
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
async def update_wisp(wisp_id: str, update: WispUpdate, auth: tuple[str, str] = Depends(get_current_user_with_token)):
    """
    Update top-level wisp fields (status, selected_parsed_version_id, audio_url, notion_page_id).
    """
    user_id, access_token = auth

    # Verify ownership first
    existing = await wisp_service.get_wisp_by_id(wisp_id, access_token=access_token)
    if existing is None:
        raise HTTPException(status_code=404, detail="Wisp not found")
    if existing.get("user_id") != user_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    updated = await wisp_service.update_wisp(wisp_id, update.dict(exclude_unset=True), access_token=access_token)
    return updated


@router.put("/{wisp_id}/parsed-versions/{version_id}")
async def update_parsed_version(
    wisp_id: str,
    version_id: str,
    update: WispParsedVersionUpdate,
    auth: tuple[str, str] = Depends(get_current_user_with_token)
):
    """
    Update a specific parsed version (title, description, priority, deadline, category).

    This is used when the user edits a wisp's details in the mobile app.
    """
    user_id, access_token = auth

    # Verify wisp ownership first
    existing = await wisp_service.get_wisp_by_id(wisp_id, access_token=access_token)
    if existing is None:
        raise HTTPException(status_code=404, detail="Wisp not found")
    if existing.get("user_id") != user_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    # Verify the parsed version belongs to this wisp
    version_belongs_to_wisp = any(
        pv.get("id") == version_id for pv in existing.get("parsed_versions", [])
    )
    if not version_belongs_to_wisp:
        raise HTTPException(status_code=404, detail="Parsed version not found for this wisp")

    updated = await wisp_service.update_parsed_version(version_id, update.dict(exclude_unset=True), access_token=access_token)
    return updated


@router.delete("/{wisp_id}")
async def delete_wisp(wisp_id: str, auth: tuple[str, str] = Depends(get_current_user_with_token)):
    """
    Delete a wisp and its parsed versions.
    """
    user_id, access_token = auth

    existing = await wisp_service.get_wisp_by_id(wisp_id, access_token=access_token)
    if existing is None:
        raise HTTPException(status_code=404, detail="Wisp not found")
    if existing.get("user_id") != user_id:
        raise HTTPException(status_code=403, detail="Forbidden")

    await wisp_service.delete_wisp(wisp_id, access_token=access_token)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
