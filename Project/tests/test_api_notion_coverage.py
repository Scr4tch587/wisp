
import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock, AsyncMock, patch
from datetime import datetime
from app.models.wisp import WispStatus, Priority

# Import app to create client
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src', 'backend'))
from app.main import app

client = TestClient(app)

@pytest.fixture
def auth_headers(token_factory):
    token = token_factory(user_id="user-123")
    return {"Authorization": f"Bearer {token}"}

@pytest.fixture
def mock_wisp_service():
    with patch("app.api.notion.wisp_service") as mock:
        yield mock

@pytest.fixture
def mock_notion_service_class():
    with patch("app.api.notion.NotionService") as mock_cls:
        yield mock_cls

@pytest.fixture
def sample_wisp():
    return {
        "id": "w1",
        "user_id": "user-123",
        "transcript": "Test",
        "status": WispStatus.PENDING_REVIEW,
        "created_at": datetime.now(),
        "updated_at": datetime.now(),
        "parsed_versions": [
            {
                "id": "pv1", "wisp_id": "w1", "idx": 0, "title": "Test", 
                "priority": Priority.MEDIUM, "created_at": datetime.now(), 
                "confidence": 1.0
            }
        ],
        "selected_parsed_version_id": "pv1"
    }

class TestNotionAPI:

    def test_send_to_notion_success(self, auth_headers, mock_wisp_service, mock_notion_service_class, sample_wisp):
        """Test successful send to Notion."""
        # Setup mocks
        mock_wisp_service.get_wisp_by_id = AsyncMock(return_value=sample_wisp)
        mock_wisp_service.update_wisp = AsyncMock()
        
        mock_instance = mock_notion_service_class.return_value
        mock_instance.send_wisp_to_notion = AsyncMock(return_value={
            "success": True, 
            "notion_page_id": "page-1"
        })
        
        response = client.post("/api/v1/notion/send?wisp_id=w1", headers=auth_headers)
        
        assert response.status_code == 200
        assert response.json()["success"] is True
        mock_wisp_service.update_wisp.assert_called_once()
        assert mock_wisp_service.update_wisp.call_args[0][0] == "w1"
        assert mock_wisp_service.update_wisp.call_args[0][1]["notion_page_id"] == "page-1"

    def test_send_to_notion_wisp_not_found(self, auth_headers, mock_wisp_service):
        """Test 404 when wisp not found."""
        mock_wisp_service.get_wisp_by_id = AsyncMock(return_value=None)
        
        response = client.post("/api/v1/notion/send?wisp_id=w1", headers=auth_headers)
        assert response.status_code == 404
        assert "Wisp not found" in response.json()["detail"]

    def test_send_to_notion_forbidden(self, auth_headers, mock_wisp_service, sample_wisp):
        """Test 403 when wisp belongs to another user."""
        sample_wisp["user_id"] = "other-user"
        mock_wisp_service.get_wisp_by_id = AsyncMock(return_value=sample_wisp)
        
        response = client.post("/api/v1/notion/send?wisp_id=w1", headers=auth_headers)
        assert response.status_code == 403
        assert "Not authorized" in response.json()["detail"]

    def test_send_to_notion_service_init_error(self, auth_headers, mock_wisp_service, mock_notion_service_class, sample_wisp):
        """Test 503 when NotionService fails to init (e.g. missing API key)."""
        mock_wisp_service.get_wisp_by_id = AsyncMock(return_value=sample_wisp)
        mock_notion_service_class.side_effect = ValueError("Missing config")
        
        response = client.post("/api/v1/notion/send?wisp_id=w1", headers=auth_headers)
        assert response.status_code == 503
        assert "Missing config" in response.json()["detail"]

    def test_send_to_notion_send_error(self, auth_headers, mock_wisp_service, mock_notion_service_class, sample_wisp):
        """Test 500 when sending to Notion fails."""
        mock_wisp_service.get_wisp_by_id = AsyncMock(return_value=sample_wisp)
        
        mock_instance = mock_notion_service_class.return_value
        mock_instance.send_wisp_to_notion = AsyncMock(side_effect=Exception("API Error"))
        
        response = client.post("/api/v1/notion/send?wisp_id=w1", headers=auth_headers)
        assert response.status_code == 500
        assert "API Error" in response.json()["detail"]

    def test_list_databases_success(self, auth_headers, mock_notion_service_class):
        """Test successful database listing."""
        mock_instance = mock_notion_service_class.return_value
        mock_instance.list_databases = AsyncMock(return_value=[{"id": "db1"}])
        
        response = client.get("/api/v1/notion/databases", headers=auth_headers)
        assert response.status_code == 200
        assert response.json()["databases"][0]["id"] == "db1"

    def test_list_databases_init_error(self, auth_headers, mock_notion_service_class):
        """Test 503 when NotionService fails to init during listing."""
        mock_notion_service_class.side_effect = ValueError("Missing config")
        
        response = client.get("/api/v1/notion/databases", headers=auth_headers)
        assert response.status_code == 503

    def test_list_databases_error(self, auth_headers, mock_notion_service_class):
        """Test 500 when listing fails."""
        mock_instance = mock_notion_service_class.return_value
        mock_instance.list_databases = AsyncMock(side_effect=Exception("API Error"))
        
        response = client.get("/api/v1/notion/databases", headers=auth_headers)
        assert response.status_code == 500
