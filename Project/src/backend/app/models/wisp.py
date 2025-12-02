"""
============================================================================
WISP DATA MODELS - READ THIS BEFORE MAKING CHANGES
============================================================================

KNOWN ISSUES / TECH DEBT:

1. DEADLINE IS IN THE WRONG PLACE
   - Currently: `deadline` lives in `wisp_parsed_versions` table
   - Should be: `deadline` should be in the `wisps` table

   Why it's like this: Originally designed for multi-interpretation support where
   each AI interpretation could have a different deadline guess. But we simplified
   to always generate 1 interpretation, so now the deadline is awkwardly buried
   in parsed_versions[0].deadline instead of being a top-level wisp field.

   Workaround: Frontend reads deadline from wisp.parsed_versions[0].deadline

   TODO: Add deadline column to wisps table and migrate data

2. PARSED VERSIONS TABLE MIGHT BE OVERKILL
   - We always generate exactly 1 interpretation now
   - The whole parsed_versions table could potentially be flattened into wisps
   - But keeping it allows us to add multi-interpretation support later

3. NOTION_PAGE_ID IS PREMATURE
   - Added for future Notion integration
   - Not implemented yet, just a placeholder field

============================================================================
"""

from pydantic import BaseModel, Field
from typing import Optional, List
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


# ============================================================================
# PARSED VERSIONS (Multi-Interpretation Support)
# ============================================================================
# Each wisp can have multiple AI-generated interpretations with confidence scores.
# User reviews these and selects the best one.

class WispParsedVersion(BaseModel):
    """
    One AI interpretation of a voice transcript.

    A single wisp can have multiple parsed versions when the AI detects ambiguity.
    Each version has a confidence score indicating how likely it is to be correct.

    Example:
        Voice: "Remind me to fix the bug tomorrow"

        Parsed Version 1 (80% confidence):
            title: "Fix bug #127 in payment system"
            priority: high
            deadline: 2025-11-10 09:00

        Parsed Version 2 (60% confidence):
            title: "Fix deployment bug on staging"
            priority: medium
            deadline: 2025-11-10 14:00
    """
    id: str
    wisp_id: str
    idx: int  # 0-based ordering (0 = highest confidence)
    title: str  # Clear, concise title (3-8 words)
    description: Optional[str] = None  # Main content/details in markdown
    priority: Priority = Priority.MEDIUM
    deadline: Optional[datetime] = None  # When is this due?
    category: Optional[str] = None  # task, reminder, note, idea, meeting, other
    confidence: float = Field(ge=0.0, le=1.0)  # 0.0 to 1.0 (how confident AI is)
    created_at: datetime

    class Config:
        from_attributes = True


class WispParsedVersionCreate(BaseModel):
    """Request model for creating a parsed version (usually AI-generated)"""
    title: str
    description: Optional[str] = None
    priority: Priority = Priority.MEDIUM
    deadline: Optional[datetime] = None
    category: Optional[str] = None
    confidence: float = Field(ge=0.0, le=1.0, default=1.0)


# ============================================================================
# WISP MODELS (Main Voice Capture)
# ============================================================================

class WispCreate(BaseModel):
    """Request model for creating a new wisp (for REST API)"""
    audio_base64: Optional[str] = None
    transcript: Optional[str] = None


class WispResponse(BaseModel):
    """
    Response model for a wisp with all its parsed versions.

    Structure:
    - Base wisp contains: transcript, audio, status, metadata
    - parsed_versions: List of AI interpretations (1-3 typically)
    - selected_parsed_version_id: Which interpretation user chose (null until reviewed)
    """
    id: str
    user_id: str
    transcript: Optional[str] = None  # Original voice transcript
    status: WispStatus = WispStatus.PENDING_REVIEW
    selected_parsed_version_id: Optional[str] = None  # ID of chosen interpretation
    audio_url: Optional[str] = None  # Link to audio file (S3/Supabase storage)
    notion_page_id: Optional[str] = None  # If sent to Notion, the page ID

    # All AI-generated interpretations for this wisp
    parsed_versions: List[WispParsedVersion] = []

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class WispUpdate(BaseModel):
    """
    Request model for updating a wisp.

    Note: To update a specific parsed version, use WispParsedVersionUpdate instead.
    This model is for updating wisp-level fields (status, selected version, etc.)
    """
    status: Optional[WispStatus] = None
    selected_parsed_version_id: Optional[str] = None  # User selects an interpretation
    audio_url: Optional[str] = None
    notion_page_id: Optional[str] = None


class WispParsedVersionUpdate(BaseModel):
    """Request model for updating a specific parsed version (user refinement)"""
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[Priority] = None
    deadline: Optional[datetime] = None
    category: Optional[str] = None
