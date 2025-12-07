import sys
import os
import pytest
from datetime import datetime, timedelta
from jose import jwt
from unittest.mock import MagicMock, AsyncMock
import uuid

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src', 'backend'))

from app.core.config import settings
from app.main import app
from fastapi.testclient import TestClient

@pytest.fixture
def test_client():
    return TestClient(app)



@pytest.fixture
def mock_supabase_client(monkeypatch):
    from app.services.wisp_service import wisp_service
    mock_client = MagicMock()

    # Pre-create specific mock table objects
    mock_wisps_table = MagicMock()
    mock_parsed_versions_table = MagicMock()
    mock_default_table = MagicMock() # For any other tables

    # Configure select chains for the specific tables
    # For each table, ensure the select chain methods (eq, order, limit) return the same select mock
    for table_mock in [mock_wisps_table, mock_parsed_versions_table, mock_default_table]:
        select_mock = MagicMock()
        table_mock.select.return_value = select_mock
        select_mock.eq.return_value = select_mock
        select_mock.order.return_value = select_mock
        select_mock.limit.return_value = select_mock
        
        # Default execute return values for select, insert, update, delete
        select_mock.execute.return_value = MagicMock(data=[]) # Default for select
        table_mock.insert.return_value = MagicMock()
        table_mock.insert.return_value.execute.return_value = MagicMock() # Test will set data
        table_mock.update.return_value = MagicMock()
        table_mock.update.return_value.eq.return_value = table_mock.update.return_value
        table_mock.update.return_value.execute.return_value = MagicMock() # Test will set data
        table_mock.delete.return_value = MagicMock()
        table_mock.delete.return_value.eq.return_value = table_mock.delete.return_value
        table_mock.delete.return_value.execute.return_value = MagicMock() # Test will set data

    # Function to return the correct mock table based on name
    def get_mock_table(table_name):
        if table_name == "wisps":
            return mock_wisps_table
        elif table_name == "wisp_parsed_versions":
            return mock_parsed_versions_table
        return mock_default_table # For any other tables

    mock_client.table.side_effect = get_mock_table
    monkeypatch.setattr(wisp_service, "_get_supabase_client", lambda token=None: mock_client)
    return mock_client

@pytest.fixture(autouse=True)
def mock_supabase_create_client(monkeypatch):
    """
    Mocks supabase.create_client to prevent SupabaseException and ensure wisp_service.supabase is not None.
    """
    mock_supabase_instance = MagicMock()
    # Configure the mock instance to have attributes/methods that might be accessed during WispService init
    mock_supabase_instance.table.return_value.insert.return_value.execute.return_value = MagicMock(data=[])
    mock_supabase_instance.table.return_value.select.return_value.execute.return_value = MagicMock(data=[])
    mock_supabase_instance.postgrest.auth.return_value = None # Ensure auth method doesn't raise error

    monkeypatch.setattr("supabase.create_client", MagicMock(return_value=mock_supabase_instance))

@pytest.fixture
def mock_wisp_service(monkeypatch):
    """
    Mock the singleton wisp_service by patching the instance with an AsyncMock.
    Individual tests should configure this mock.
    """
    from app.services.wisp_service import wisp_service # Get the real singleton instance
    
    mock_service_instance = AsyncMock()
    monkeypatch.setattr(wisp_service, "generate_wisp", mock_service_instance.generate_wisp)
    monkeypatch.setattr(wisp_service, "list_recent_wisps", mock_service_instance.list_recent_wisps)
    monkeypatch.setattr(wisp_service, "get_wisp_by_id", mock_service_instance.get_wisp_by_id)
    monkeypatch.setattr(wisp_service, "update_wisp", mock_service_instance.update_wisp)
    monkeypatch.setattr(wisp_service, "update_parsed_version", mock_service_instance.update_parsed_version)
    monkeypatch.setattr(wisp_service, "delete_wisp", mock_service_instance.delete_wisp)
    
    return mock_service_instance # Return the mock service instance


@pytest.fixture
def token_factory():
    def create_test_token(
        user_id: str = "test-user-123",
        exp_minutes: int = 60,
        audience: str = "authenticated",
        issuer: str = None,
        include_sub: bool = True
    ) -> str:
        """
        Helper function to create test JWT tokens.
        """
        if issuer is None:
            issuer = f"{settings.SUPABASE_URL}/auth/v1"

        payload = {
            "aud": audience,
            "exp": datetime.utcnow() + timedelta(minutes=exp_minutes),
            "iat": datetime.utcnow(),
            "iss": issuer,
            "role": audience,
        }

        if include_sub:
            payload["sub"] = user_id

        return jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")
    return create_test_token

@pytest.fixture
def auth_headers(token_factory):
    token = token_factory()
    return {"Authorization": f"Bearer {token}"}
