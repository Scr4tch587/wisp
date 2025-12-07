"""
Unit tests for wisp_service.py
"""

import pytest
from datetime import datetime
from unittest.mock import MagicMock
from app.services.wisp_service import wisp_service, WispService

@pytest.mark.asyncio
async def test_generate_wisp_basic(mock_supabase_client):
    """Test basic wisp generation."""
    # Setup mock return for insert calls
    # Mock for the 'wisps' table insert
    mock_supabase_client.table("wisps").insert().execute.return_value = MagicMock(
        data=[{"id": "wisp-id", "user_id": "u1", "status": "pending_review", "created_at": "2023-01-01"}]
    )
    # Mock for the 'wisp_parsed_versions' table insert
    mock_supabase_client.table("wisp_parsed_versions").insert().execute.return_value = MagicMock(
        data=[{"id": "pv-id", "wisp_id": "wisp-id"}]
    )
    
    from app.models.wisp import WispParsedVersionCreate, Priority
    
    result = await wisp_service.generate_wisp(
        transcript="Test content",
        user_id="u1",
        parsed_versions=[
            WispParsedVersionCreate(title="Test Task", category="task", priority=Priority.MEDIUM)
        ]
    )

    assert result["id"] == "wisp-id"
    assert result["user_id"] == "u1"
    # Verify calls
    mock_supabase_client.table("wisps").insert().execute.assert_called_once()
    mock_supabase_client.table("wisp_parsed_versions").insert().execute.assert_called_once()

@pytest.mark.asyncio
async def test_update_wisp(mock_supabase_client):
    """Test editing an existing wisp."""
    # Setup mock
    mock_supabase_client.table("wisps").update().eq().execute.return_value = MagicMock(
        data=[{"id": "wisp-id", "status": "reviewed"}]
    )
    
    result = await wisp_service.update_wisp(
        wisp_id="wisp-id",
        updates={"status": "reviewed"}
    )
    
    assert result["id"] == "wisp-id"
    assert result["status"] == "reviewed"

@pytest.mark.asyncio
async def test_list_recent_wisps(mock_supabase_client):
    """Test listing recent wisps."""
    # Setup mock to return 2 wisps
    mock_supabase_client.table("wisps").select().order().limit().execute.return_value = MagicMock(
        data=[
            {"id": "w1", "title": "Wisp 1"},
            {"id": "w2", "title": "Wisp 2"}
        ]
    )
    # Mock parsed versions fetch for each wisp
    mock_supabase_client.table("wisp_parsed_versions").select().eq().order().execute.return_value = MagicMock(data=[])

    result = await wisp_service.list_recent_wisps(limit=5)

    assert len(result) == 2
    assert result[0]["id"] == "w1"
    assert result[1]["id"] == "w2"

@pytest.mark.asyncio
async def test_get_wisp_by_id(mock_supabase_client):
    """Test retrieving a specific wisp by ID."""
    mock_supabase_client.table("wisps").select().eq().execute.return_value = MagicMock(
        data=[{"id": "wisp-id", "title": "Find Me"}]
    )
    
    result = await wisp_service.get_wisp_by_id("wisp-id")

    assert result is not None
    assert result["id"] == "wisp-id"
    assert result["title"] == "Find Me"

@pytest.mark.asyncio
async def test_get_wisp_by_id_not_found(mock_supabase_client):
    """Test that getting a non-existent wisp returns None."""
    mock_supabase_client.table("wisps").select().eq().execute.return_value = MagicMock(data=[])
    
    result = await wisp_service.get_wisp_by_id("non-existent-id")

    assert result is None
