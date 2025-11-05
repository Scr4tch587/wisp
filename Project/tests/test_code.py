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

    def test_get_wisps_empty(self):
        """Test getting wisps when none exist"""
        response = client.get("/api/v1/wisps")
        assert response.status_code == 200
        # Should return empty list or paginated response
        assert isinstance(response.json(), (list, dict))

    def test_get_wisp_not_found(self):
        """Test getting a non-existent wisp returns 404"""
        response = client.get("/api/v1/wisps/nonexistent-id")
        assert response.status_code == 404


class TestNotionAPI:
    """Test Notion integration endpoints"""

    def test_sync_endpoint_exists(self):
        """Test that sync endpoint exists (even if not implemented)"""
        response = client.post("/api/v1/notion/sync")
        # Should return 200, 501 (not implemented), or 422 (validation error)
        assert response.status_code in [200, 422, 501]


class TestWebSocketEndpoints:
    """Test WebSocket endpoints (basic connectivity)"""

    def test_capture_websocket_endpoint(self):
        """Test that WebSocket capture endpoint exists"""
        # Note: Full WebSocket testing requires more setup
        # This just verifies the endpoint exists
        with client.websocket_connect("/api/v1/ws/capture") as websocket:
            # If we get here, connection was successful
            assert websocket is not None


if __name__ == "__main__":
    pytest.main([__file__, "-v"])