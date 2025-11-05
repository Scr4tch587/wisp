from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from enum import Enum


class Priority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class WispStatus(str, Enum):
    PENDING_REVIEW = "pending_review"
    REVIEWED = "reviewed"
    SENT_TO_NOTION = "sent_to_notion"
    FAILED = "failed"


class ParsedVersion(BaseModel):
    """A single interpretation of the voice input"""

    title: str
    description: Optional[str] = None
    priority: Priority = Priority.MEDIUM
    deadline: Optional[str] = None
    category: Optional[str] = None
    confidence: float = Field(ge=0.0, le=1.0)


class WispCreate(BaseModel):
    """Request model for creating a new wisp"""

    audio_base64: Optional[str] = None
    transcript: Optional[str] = None


class WispResponse(BaseModel):
    """Response model for a wisp"""

    id: str
    transcript: str
    parsed_versions: List[ParsedVersion]
    status: WispStatus
    timestamp: datetime
    audio_url: Optional[str] = None

    class Config:
        from_attributes = True


class WispUpdate(BaseModel):
    """Request model for updating a wisp"""

    status: Optional[WispStatus] = None
    selected_version_index: Optional[int] = None
