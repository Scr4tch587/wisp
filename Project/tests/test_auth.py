"""
Authentication tests for Supabase JWT token validation

Tests the auth service and security dependencies that protect endpoints.
"""
import sys
import os
import pytest
from fastapi.testclient import TestClient
from jose import jwt
from datetime import datetime, timedelta

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src', 'backend'))

from app.main import app
from app.core.config import settings

client = TestClient(app)


def create_test_token(
    user_id: str = "test-user-123",
    exp_minutes: int = 60,
    audience: str = "authenticated",
    issuer: str = None,
    include_sub: bool = True
) -> str:
    """
    Helper function to create test JWT tokens.

    Args:
        user_id: User ID to include in sub claim
        exp_minutes: Minutes until token expires (negative = already expired)
        audience: Audience claim value
        issuer: Issuer claim value
        include_sub: Whether to include sub claim

    Returns:
        Encoded JWT token string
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

    # Use settings.SUPABASE_JWT_SECRET for real tokens
    return jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")


class TestAuthService:
    """Test the auth service token validation"""

    def test_verify_valid_token(self):
        """Test that a valid token is accepted"""
        from app.services.auth_service import auth_service

        token = create_test_token()
        payload = auth_service.verify_token(token)

        assert payload is not None
        assert payload["sub"] == "test-user-123"
        assert payload["aud"] == "authenticated"

    def test_verify_token_missing_user_id(self):
        """Test that token without user ID is rejected"""
        from app.services.auth_service import auth_service
        from fastapi import HTTPException

        token = create_test_token(include_sub=False)

        with pytest.raises(HTTPException) as exc_info:
            auth_service.verify_token(token)

        assert exc_info.value.status_code == 401
        assert "missing user ID" in str(exc_info.value.detail)

    def test_verify_expired_token(self):
        """Test that expired token is rejected"""
        from app.services.auth_service import auth_service
        from fastapi import HTTPException

        # Create token that expired 1 hour ago
        token = create_test_token(exp_minutes=-60)

        with pytest.raises(HTTPException) as exc_info:
            auth_service.verify_token(token)

        assert exc_info.value.status_code == 401

    def test_verify_invalid_signature(self):
        """Test that token with invalid signature is rejected"""
        from app.services.auth_service import auth_service
        from fastapi import HTTPException

        # Create token with wrong secret
        payload = {
            "sub": "test-user-123",
            "aud": "authenticated",
            "exp": datetime.utcnow() + timedelta(hours=1),
            "iss": f"{settings.SUPABASE_URL}/auth/v1",
            "role": "authenticated"
        }
        token = jwt.encode(payload, "wrong-secret", algorithm="HS256")

        with pytest.raises(HTTPException) as exc_info:
            auth_service.verify_token(token)

        assert exc_info.value.status_code == 401

    def test_verify_wrong_audience(self):
        """Test that token with wrong audience is rejected"""
        from app.services.auth_service import auth_service
        from fastapi import HTTPException

        token = create_test_token(audience="service_role")

        with pytest.raises(HTTPException) as exc_info:
            auth_service.verify_token(token)

        assert exc_info.value.status_code == 401

    def test_verify_wrong_issuer(self):
        """Test that token from wrong issuer is rejected"""
        from app.services.auth_service import auth_service
        from fastapi import HTTPException

        token = create_test_token(issuer="https://evil.com/auth/v1")

        with pytest.raises(HTTPException) as exc_info:
            auth_service.verify_token(token)

        assert exc_info.value.status_code == 401

    def test_get_user_id_from_token(self):
        """Test extracting user ID from valid token"""
        from app.services.auth_service import auth_service

        token = create_test_token(user_id="my-user-uuid-123")
        user_id = auth_service.get_user_id_from_token(token)

        assert user_id == "my-user-uuid-123"


class TestProtectedEndpoints:
    """Test that endpoints are properly protected with auth"""

    def test_wisps_endpoint_without_token(self):
        """Test that wisps endpoint requires authentication"""
        response = client.get("/api/v1/wisps/")

        # Should return 401 or 403 (unauthorized)
        assert response.status_code in [401, 403]

    def test_wisps_endpoint_with_invalid_token(self):
        """Test that wisps endpoint rejects invalid token"""
        response = client.get(
            "/api/v1/wisps/",
            headers={"Authorization": "Bearer invalid-token-123"}
        )

        assert response.status_code == 401

    @pytest.mark.skip(reason="TODO: Mock Supabase client for tests - currently fails because DB not configured in CI")
    def test_wisps_endpoint_with_valid_token(self):
        """Test that wisps endpoint accepts valid token"""
        token = create_test_token()

        response = client.get(
            "/api/v1/wisps/",
            headers={"Authorization": f"Bearer {token}"}
        )

        # Should return 200 (even if empty list)
        assert response.status_code == 200

    def test_wisps_endpoint_with_expired_token(self):
        """Test that wisps endpoint rejects expired token"""
        token = create_test_token(exp_minutes=-60)

        response = client.get(
            "/api/v1/wisps/",
            headers={"Authorization": f"Bearer {token}"}
        )

        assert response.status_code == 401

    def test_wisps_endpoint_with_malformed_auth_header(self):
        """Test that malformed Authorization header is rejected"""
        # Missing "Bearer" prefix
        response = client.get(
            "/api/v1/wisps/",
            headers={"Authorization": "invalid-format"}
        )

        assert response.status_code in [401, 403]


class TestTokenClaims:
    """Test specific JWT claim validation"""

    def test_token_with_different_user_ids(self):
        """Test that different user IDs are properly extracted"""
        from app.services.auth_service import auth_service

        user_ids = [
            "user-1",
            "12345678-1234-5678-1234-567812345678",  # UUID format
            "google-oauth-user-abc123"
        ]

        for user_id in user_ids:
            token = create_test_token(user_id=user_id)
            extracted_id = auth_service.get_user_id_from_token(token)
            assert extracted_id == user_id

    def test_authenticated_audience_accepted(self):
        """Test that 'authenticated' audience is accepted"""
        from app.services.auth_service import auth_service

        token = create_test_token(audience="authenticated")
        payload = auth_service.verify_token(token)

        assert payload["aud"] == "authenticated"


class TestSecurityDependency:
    """Test the FastAPI security dependency"""

    @pytest.mark.skip(reason="TODO: Mock Supabase client for tests - currently fails because DB not configured in CI")
    def test_get_current_user_with_valid_token(self):
        """Test that get_current_user returns user_id for valid token"""
        token = create_test_token(user_id="test-user-xyz")

        response = client.get(
            "/api/v1/wisps/",
            headers={"Authorization": f"Bearer {token}"}
        )

        # If successful, the endpoint received the user_id
        assert response.status_code == 200

    def test_missing_authorization_header(self):
        """Test request without Authorization header is rejected"""
        response = client.get("/api/v1/wisps/")
        assert response.status_code in [401, 403]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])