from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class Priority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Category(str, Enum):
    TASK = "task"
    REMINDER = "reminder"
    NOTE = "note"
    IDEA = "idea"
    MEETING = "meeting"
    OTHER = "other"


class WispStatus(str, Enum):
    PENDING_REVIEW = "pending_review"
    REVIEWED = "reviewed"
    SENT_TO_NOTION = "sent_to_notion"
    FAILED = "failed"


class WispCreate(BaseModel):
    """Request model for creating a new wisp (for REST API)"""

    audio_base64: Optional[str] = None
    transcript: Optional[str] = None


class WispResponse(BaseModel):
    """Response model for a wisp"""

    id: str
    title: str
    category: Category
    content: str  # Main content in markdown
    details: Optional[str] = None  # Additional context in markdown
    priority: Priority = Priority.MEDIUM
    deadline: Optional[str] = None  # ISO 8601 datetime string
    notes: Optional[str] = None  # Extra user notes in markdown
    transcript: Optional[str] = None  # Original voice transcript
    status: WispStatus = WispStatus.PENDING_REVIEW
    created_at: datetime
    updated_at: datetime
    user_id: Optional[str] = None

    class Config:
        from_attributes = True


class WispUpdate(BaseModel):
    """Request model for updating a wisp"""

    title: Optional[str] = None
    category: Optional[Category] = None
    content: Optional[str] = None
    details: Optional[str] = None
    priority: Optional[Priority] = None
    deadline: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[WispStatus] = None
