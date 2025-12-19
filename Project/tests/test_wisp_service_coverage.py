
import pytest
from unittest.mock import MagicMock, patch
from fastapi import HTTPException
from app.services.wisp_service import wisp_service
from app.models.wisp import WispParsedVersionCreate, Priority
import datetime

@pytest.mark.asyncio
async def test_generate_wisp_db_failure(mock_supabase_client):
    """Test 500 error when DB insert fails."""
    # Mock insert to return no data
    mock_supabase_client.table("wisps").insert().execute.return_value = MagicMock(data=[])
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.generate_wisp(
            transcript="test", 
            user_id="u1", 
            parsed_versions=[]
        )
    assert exc.value.status_code == 500

@pytest.mark.asyncio
async def test_generate_wisp_parsed_version_insert_failure(mock_supabase_client):
    """Test warning log when parsed version insert fails (does not raise exception)."""
    # Mock wisp insert success
    mock_supabase_client.table("wisps").insert().execute.return_value = MagicMock(
        data=[{"id": "w1", "user_id": "u1"}]
    )
    # Mock parsed version insert failure (empty data)
    mock_supabase_client.table("wisp_parsed_versions").insert().execute.return_value = MagicMock(data=[])
    
    # Should not raise exception
    result = await wisp_service.generate_wisp(
        transcript="test",
        user_id="u1",
        parsed_versions=[WispParsedVersionCreate(title="t", priority=Priority.MEDIUM)]
    )
    assert result["id"] == "w1"
    # Parsed versions list should be empty in response because the insert failed
    assert result["parsed_versions"] == []

@pytest.mark.asyncio
async def test_update_wisp_invalid_selected_pv(mock_supabase_client):
    """Test 400 error when selecting invalid parsed version ID."""
    # Mock validation query returning empty list
    mock_supabase_client.table("wisp_parsed_versions").select().eq().eq().execute.return_value = MagicMock(data=[])
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.update_wisp(
            wisp_id="w1",
            updates={"selected_parsed_version_id": "invalid-pv"}
        )
    assert exc.value.status_code == 400
    assert "belong to this wisp" in exc.value.detail

@pytest.mark.asyncio
async def test_update_wisp_not_found(mock_supabase_client):
    """Test 404 error when updating non-existent wisp."""
    # Mock update returning empty list
    mock_supabase_client.table("wisps").update().eq().execute.return_value = MagicMock(data=[])
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.update_wisp(
            wisp_id="nonexistent",
            updates={"status": "reviewed"}
        )
    assert exc.value.status_code == 404

@pytest.mark.asyncio
async def test_update_wisp_db_error(mock_supabase_client):
    """Test 503 error on general DB exception during update."""
    mock_supabase_client.table("wisps").update().eq().execute.side_effect = Exception("DB Boom")
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.update_wisp("w1", {"status": "reviewed"})
    assert exc.value.status_code == 503

@pytest.mark.asyncio
async def test_update_parsed_version_success(mock_supabase_client):
    """Test successful parsed version update."""
    # Mock update success
    mock_supabase_client.table("wisp_parsed_versions").update().eq().execute.return_value = MagicMock(
        data=[{"id": "pv1", "wisp_id": "w1", "title": "New Title"}]
    )
    # Mock parent wisp timestamp update
    mock_supabase_client.table("wisps").update().eq().execute.return_value = MagicMock()
    
    result = await wisp_service.update_parsed_version("pv1", {"title": "New Title"})
    assert result["title"] == "New Title"

@pytest.mark.asyncio
async def test_update_parsed_version_not_found(mock_supabase_client):
    """Test 404 when updating non-existent parsed version."""
    mock_supabase_client.table("wisp_parsed_versions").update().eq().execute.return_value = MagicMock(data=[])
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.update_parsed_version("pv1", {"title": "New Title"})
    assert exc.value.status_code == 404

@pytest.mark.asyncio
async def test_update_parsed_version_db_error(mock_supabase_client):
    """Test 503 on DB error during parsed version update."""
    mock_supabase_client.table("wisp_parsed_versions").update().eq().execute.side_effect = Exception("DB Boom")
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.update_parsed_version("pv1", {"title": "New"})
    assert exc.value.status_code == 503

@pytest.mark.asyncio
async def test_list_recent_wisps_db_error(mock_supabase_client):
    """Test 503 on DB error during listing."""
    mock_supabase_client.table("wisps").select().order().limit().execute.side_effect = Exception("DB Boom")
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.list_recent_wisps(user_id="u1")
    assert exc.value.status_code == 503

@pytest.mark.asyncio
async def test_list_recent_wisps_no_client(monkeypatch):
    """Test 503 when client is None (e.g. config error)."""
    # Force _get_supabase_client to return None
    monkeypatch.setattr(wisp_service, "_get_supabase_client", lambda x: None)
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.list_recent_wisps(user_id="u1")
    assert exc.value.status_code == 503

@pytest.mark.asyncio
async def test_delete_wisp_success(mock_supabase_client):
    """Test successful deletion."""
    # Mock delete success
    mock_supabase_client.table("wisps").delete().eq().execute.return_value = MagicMock(data=[{"id": "w1"}])
    
    await wisp_service.delete_wisp("w1")
    # Should not raise

@pytest.mark.asyncio
async def test_delete_wisp_not_found(mock_supabase_client):
    """Test 404 when deleting non-existent wisp."""
    mock_supabase_client.table("wisps").delete().eq().execute.return_value = MagicMock(data=[])
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.delete_wisp("w1")
    assert exc.value.status_code == 404

@pytest.mark.asyncio
async def test_delete_wisp_db_error(mock_supabase_client):
    """Test 503 on DB error during deletion."""
    mock_supabase_client.table("wisps").delete().eq().execute.side_effect = Exception("DB Boom")
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.delete_wisp("w1")
    assert exc.value.status_code == 503

@pytest.mark.asyncio
async def test_get_wisp_by_id_db_error(mock_supabase_client):
    """Test 503 on DB error during fetch."""
    mock_supabase_client.table("wisps").select().eq().execute.side_effect = Exception("DB Boom")
    
    with pytest.raises(HTTPException) as exc:
        await wisp_service.get_wisp_by_id("w1")
    assert exc.value.status_code == 503
