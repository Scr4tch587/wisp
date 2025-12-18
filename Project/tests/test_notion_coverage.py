
import pytest
from unittest.mock import MagicMock, AsyncMock, patch
from app.services.notion_service import NotionService
from app.models.wisp import WispResponse, WispParsedVersion, Priority, WispStatus
from datetime import datetime

@pytest.fixture
def mock_notion_client():
    with patch("app.services.notion_service.Client") as mock:
        yield mock

@pytest.fixture
def mock_settings():
    with patch("app.services.notion_service.settings") as mock:
        mock.NOTION_API_KEY = "test-key"
        mock.NOTION_DATABASE_ID = "test-db-id"
        yield mock

@pytest.mark.asyncio
async def test_init_no_api_key():
    """Test initialization fails without API key."""
    with patch("app.services.notion_service.settings") as mock:
        mock.NOTION_API_KEY = None
        with pytest.raises(ValueError):
            NotionService()

@pytest.mark.asyncio
async def test_send_wisp_to_notion_success(mock_notion_client, mock_settings):
    """Test sending wisp to Notion successfully."""
    # Setup mock return
    mock_instance = mock_notion_client.return_value
    mock_instance.pages.create.return_value = {"id": "page-123", "url": "http://notion.so/page-123"}
    
    service = NotionService()
    
    # Create test data
    pv = WispParsedVersion(
        id="pv1", wisp_id="w1", idx=0, title="Test Task", 
        description="Desc", priority=Priority.HIGH, 
        deadline="2023-01-01", category="task", confidence=1.0, 
        created_at=datetime.now()
    )
    wisp = WispResponse(
        id="w1", user_id="u1", transcript="Test transcript", 
        status=WispStatus.PENDING_REVIEW, parsed_versions=[pv], 
        created_at=datetime.now(), updated_at=datetime.now(),
        selected_parsed_version_id="pv1"
    )
    
    result = await service.send_wisp_to_notion(wisp)
    
    assert result["success"] is True
    assert result["notion_page_id"] == "page-123"
    
    # Verify call structure
    mock_instance.pages.create.assert_called_once()
    call_args = mock_instance.pages.create.call_args.kwargs
    assert call_args["parent"]["database_id"] == "test-db-id"
    assert call_args["properties"]["Name"]["title"][0]["text"]["content"] == "Test Task"
    assert call_args["properties"]["Priority"]["select"]["name"] == "High"
    
@pytest.mark.asyncio
async def test_send_wisp_no_parsed_versions(mock_notion_client, mock_settings):
    """Test error when wisp has no parsed versions."""
    service = NotionService()
    wisp = WispResponse(
        id="w1", user_id="u1", parsed_versions=[], 
        created_at=datetime.now(), updated_at=datetime.now(), 
        status=WispStatus.PENDING_REVIEW
    )
    
    with pytest.raises(ValueError) as exc:
        await service.send_wisp_to_notion(wisp)
    assert "no parsed versions" in str(exc.value)

@pytest.mark.asyncio
async def test_send_wisp_no_database_id(mock_notion_client, mock_settings):
    """Test error when database ID is missing."""
    mock_settings.NOTION_DATABASE_ID = None
    service = NotionService() # Init works because API key is present
    # But self.database_id will be None
    
    pv = WispParsedVersion(
        id="pv1", wisp_id="w1", idx=0, title="T", priority=Priority.MEDIUM, 
        created_at=datetime.now(), confidence=1.0
    )
    wisp = WispResponse(
        id="w1", user_id="u1", parsed_versions=[pv], 
        created_at=datetime.now(), updated_at=datetime.now(),
        status=WispStatus.PENDING_REVIEW
    )
    
    with pytest.raises(ValueError) as exc:
        await service.send_wisp_to_notion(wisp)
    assert "NOTION_DATABASE_ID not configured" in str(exc.value)

@pytest.mark.asyncio
async def test_list_databases_success(mock_notion_client, mock_settings):
    """Test listing databases."""
    mock_instance = mock_notion_client.return_value
    mock_instance.search.return_value = {
        "results": [
            {
                "id": "db1", 
                "url": "url1", 
                "title": [{"plain_text": "My DB"}],
                "created_time": "2023-01-01",
                "last_edited_time": "2023-01-02"
            }
        ]
    }
    
    service = NotionService()
    dbs = await service.list_databases()
    
    assert len(dbs) == 1
    assert dbs[0]["title"] == "My DB"
    mock_instance.search.assert_called_once()

@pytest.mark.asyncio
async def test_list_databases_error(mock_notion_client, mock_settings):
    """Test error handling when listing databases."""
    mock_instance = mock_notion_client.return_value
    mock_instance.search.side_effect = Exception("API Error")
    
    service = NotionService()
    
    with pytest.raises(Exception) as exc:
        await service.list_databases()
    assert "API Error" in str(exc.value)
