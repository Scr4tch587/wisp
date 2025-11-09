from jose import JWTError, jwt
from fastapi import HTTPException
from app.core.config import settings


class AuthService:
    def verify_token(self, token: str) -> dict:
        """
        Verify the JWT token and return the payload.

        """
        try:
            payload = jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,  # Your Supabase project's JWT secret
                algorithms=["HS256"],  # Supabase uses HS256
                audience="authenticated",  # Validate intended audience
                issuer=f"{settings.SUPABASE_URL}/auth/v1",  # Validate issuer
            )
            # Extra checks:
            # Check 1: user ID exists
            user_id = payload.get("sub")
            if not user_id:
                raise HTTPException(401, "Invalid token: missing user ID")

            return payload
        
        except JWTError:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired token",
                headers={"WWW-Authenticate": "Bearer"},
            )

    def get_user_id_from_token(self, token: str) -> str:
        """
        Extract and return the user ID from the JWT token.

        Args:
        token (str): The JWT token.
        """
        payload = self.verify_token(token)
        user_id: str = payload.get("sub")
        return user_id


# singleton instance
auth_service = AuthService()