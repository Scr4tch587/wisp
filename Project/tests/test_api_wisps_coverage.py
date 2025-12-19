
import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock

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
def other_user_headers(token_factory):
    token = token_factory(user_id="user-456")
    return {"Authorization": f"Bearer {token}"}

class TestWispAPIEdgeCases:
    
    def test_get_wisp_forbidden(self, other_user_headers, mock_wisp_service):
        """Test 403 when accessing another user's wisp."""
        # Mock service returning a wisp belonging to user-123
        mock_wisp_service.get_wisp_by_id.return_value = {
            "id": "w1", 
            "user_id": "user-123", # Different from other_user_headers (user-456)
            "parsed_versions": []
        }
        
        response = client.get("/api/v1/wisps/w1", headers=other_user_headers)
        assert response.status_code == 403
        assert "Forbidden" in response.json()["detail"]

    def test_update_wisp_forbidden(self, other_user_headers, mock_wisp_service):
        """Test 403 when updating another user's wisp."""
        mock_wisp_service.get_wisp_by_id.return_value = {
            "id": "w1", "user_id": "user-123"
        }
        
        response = client.put(
            "/api/v1/wisps/w1", 
            json={"status": "reviewed"},
            headers=other_user_headers
        )
        assert response.status_code == 403

    def test_update_wisp_not_found(self, auth_headers, mock_wisp_service):
        """Test 404 when updating non-existent wisp."""
        mock_wisp_service.get_wisp_by_id.return_value = None
        
        response = client.put(
            "/api/v1/wisps/nonexistent", 
            json={"status": "reviewed"},
            headers=auth_headers
        )
        assert response.status_code == 404

    def test_update_parsed_version_forbidden(self, other_user_headers, mock_wisp_service):
        """Test 403 when updating parsed version of another user's wisp."""
        mock_wisp_service.get_wisp_by_id.return_value = {
            "id": "w1", "user_id": "user-123"
        }
        
        response = client.put(
            "/api/v1/wisps/w1/parsed-versions/pv1",
            json={"title": "New"},
            headers=other_user_headers
        )
        assert response.status_code == 403

    def test_update_parsed_version_wisp_not_found(self, auth_headers, mock_wisp_service):
        """Test 404 when updating parsed version for non-existent wisp."""
        mock_wisp_service.get_wisp_by_id.return_value = None
        
        response = client.put(
            "/api/v1/wisps/w1/parsed-versions/pv1",
            json={"title": "New"},
            headers=auth_headers
        )
        assert response.status_code == 404

    def test_update_parsed_version_id_not_found(self, auth_headers, mock_wisp_service):
        """Test 404 when parsed version ID does not exist in the wisp."""
        mock_wisp_service.get_wisp_by_id.return_value = {
            "id": "w1", 
            "user_id": "user-123",
            "parsed_versions": [{"id": "other-pv"}] # Does not contain 'pv1'
        }
        
        response = client.put(
            "/api/v1/wisps/w1/parsed-versions/pv1",
            json={"title": "New"},
            headers=auth_headers
        )
        assert response.status_code == 404
        assert "Parsed version not found" in response.json()["detail"]

    def test_delete_wisp_forbidden(self, other_user_headers, mock_wisp_service):
        """Test 403 when deleting another user's wisp."""
        mock_wisp_service.get_wisp_by_id.return_value = {
            "id": "w1", "user_id": "user-123"
        }
        
        response = client.delete("/api/v1/wisps/w1", headers=other_user_headers)
        assert response.status_code == 403

    def test_delete_wisp_not_found(self, auth_headers, mock_wisp_service):
        """Test 404 when deleting non-existent wisp."""
        mock_wisp_service.get_wisp_by_id.return_value = None
        
        response = client.delete("/api/v1/wisps/w1", headers=auth_headers)
        assert response.status_code == 404
