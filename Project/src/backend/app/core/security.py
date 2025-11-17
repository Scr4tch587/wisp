"""
Security dependencies for FastAPI routes.

Provides dependency functions for extracting and validating authentication tokens.
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.services.auth_service import auth_service

# HTTPBearer automatically extracts the token from "Authorization: Bearer <token>" header
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> str:
    """
    FastAPI dependency that validates the JWT token and returns the user ID.

    Use this in any route that requires authentication:
        @router.get("/protected")
        async def protected_route(user_id: str = Depends(get_current_user)):
            # user_id is now available, representing the authenticated user
            return {"user_id": user_id}

    Args:
        credentials: Automatically extracted from Authorization header by HTTPBearer

    Returns:
        str: The authenticated user's UUID

    Raises:
        HTTPException 401: If token is missing, invalid, or expired
    """
    token = credentials.credentials
    user_id = auth_service.get_user_id_from_token(token)
    return user_id


async def get_current_user_optional(
    credentials: HTTPAuthorizationCredentials = Depends(HTTPBearer(auto_error=False))
) -> str | None:
    """
    Optional authentication dependency.

    Returns the user ID if a valid token is provided, otherwise returns None.
    Useful for endpoints that behave differently for authenticated vs anonymous users.

    Args:
        credentials: Optionally extracted from Authorization header

    Returns:
        str | None: The user's UUID if authenticated, None otherwise
    """
    if credentials is None:
        return None

    try:
        token = credentials.credentials
        user_id = auth_service.get_user_id_from_token(token)
        return user_id
    except HTTPException:
        return None


async def get_current_user_with_token(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> tuple[str, str]:
    """
    FastAPI dependency that validates the JWT token and returns both user ID and token.

    Use this in routes that need to pass the token to services (e.g., for RLS operations):
        @router.post("/protected")
        async def protected_route(auth: tuple[str, str] = Depends(get_current_user_with_token)):
            user_id, token = auth
            # Both user_id and token are now available

    Args:
        credentials: Automatically extracted from Authorization header by HTTPBearer

    Returns:
        tuple[str, str]: (user_id, access_token)

    Raises:
        HTTPException 401: If token is missing, invalid, or expired
    """
    token = credentials.credentials
    user_id = auth_service.get_user_id_from_token(token)
    return (user_id, token)