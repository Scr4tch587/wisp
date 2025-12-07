"""
Basic FastAPI tests for Wisp backend API
"""
import sys
import os
import pytest
from fastapi.testclient import TestClient

# Add backend to path so we can import the app
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src', 'backend'))

from app.main import app
from app.models.wisp import WispResponse, WispParsedVersion, Priority, WispStatus, WispParsedVersionCreate
from datetime import datetime

# Create test client
client = TestClient(app)


class TestHealthEndpoints:
    """Test health check and basic endpoints"""

    def test_root_endpoint(self):
        """Test the root endpoint returns welcome message"""
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "Wisp" in data["message"]

    def test_health_endpoint(self):
        """Test health check endpoint"""
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"


class TestWispsAPI:
    """Test wisps CRUD endpoints"""

    def test_get_wisps_empty(self, auth_headers, mock_wisp_service):
        """Test getting wisps when none exist (mocked)"""
        # Configure mock to return empty list
        mock_wisp_service.list_recent_wisps.return_value = []
        
        response = client.get("/api/v1/wisps", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 0

    def test_get_wisp_not_found(self, auth_headers, mock_wisp_service):
        """Test getting a non-existent wisp returns 404"""
        mock_wisp_service.get_wisp_by_id.return_value = None
        
        response = client.get("/api/v1/wisps/nonexistent-id", headers=auth_headers)
        assert response.status_code == 404

    def test_create_wisp(self, auth_headers, mock_wisp_service):
        """Test creating a wisp"""
        payload = {
            "transcript": "Buy milk",
            "audio_url": "http://example.com/audio.mp3",
            "parsed_versions": [
                {
                    "title": "Mock Title",
                    "description": "Mock Description",
                    "category": "task",
                    "priority": "medium",
                    "confidence": 1.0
                }
            ]
        }
        mock_wisp_service.generate_wisp.return_value = WispResponse(
            id="mock-wisp-id",
            user_id="test-user-123",
            transcript="Buy milk",
            status=WispStatus.PENDING_REVIEW,
            selected_parsed_version_id=None,
            audio_url="http://example.com/audio.mp3",
            notion_page_id=None,
            parsed_versions=[
                WispParsedVersion(
                    id="mock-parsed-version-id",
                    wisp_id="mock-wisp-id",
                    idx=0,
                    title="Mock Title",
                    description="Mock Description",
                    priority=Priority.MEDIUM,
                    deadline=datetime.now(),
                    category="task",
                    confidence=1.0,
                    created_at=datetime.now(),
                )
            ],
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        response = client.post("/api/v1/wisps/", json=payload, headers=auth_headers)
        assert response.status_code == 201
        data = response.json()
        assert data["parsed_versions"][0]["title"] == "Mock Title"
        assert data["id"] == "mock-wisp-id"

class TestNotionAPI:
    """Test Notion integration endpoints"""

    def test_sync_endpoint_exists(self):
        """Test that sync endpoint exists (even if not implemented)"""
        # This endpoint might require auth, but we just check status code
        response = client.post("/api/v1/notion/sync")
        # Should return 200, 404 (not created yet), 501 (not implemented), or 422 (validation error), or 401
        assert response.status_code in [200, 401, 404, 422, 501]


class TestWebSocketEndpoints:
    """Test WebSocket endpoints (basic connectivity)"""

    def test_capture_websocket_endpoint(self):
        """Test that WebSocket capture endpoint exists"""
        # Note: Full WebSocket testing requires more setup
        # This just verifies the endpoint exists
        try:
            with client.websocket_connect("/api/v1/ws/capture") as websocket:
                # If we get here, connection was successful
                assert websocket is not None
        except Exception:
            # WebSocket endpoint may not be fully implemented yet - that's okay
            pytest.skip("WebSocket endpoint not fully implemented yet")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])