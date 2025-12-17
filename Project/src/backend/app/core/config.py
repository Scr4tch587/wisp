from pydantic_settings import BaseSettings
from typing import List, Dict, Optional


class Settings(BaseSettings):
    # API Configuration
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Wisp Backend"

    # NOTE: Using ["*"] for CORS because this is internal/fake-prod testing.
    # Supabase authentication protects all sensitive endpoints. In real production,
    # we would restrict this to your frontend domain(s).
    ALLOWED_ORIGINS: List[str] = ["*"]  # Dev / Fake prod only

    # Database
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    SUPABASE_JWT_SECRET: str = ""  # For validating auth tokens

    # AI Services - OpenAI
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL_NAME: str = "gpt-4o"  # For LangChain agent
    OPENAI_TEMPERATURE: float = 0.3  # Lower = more consistent

    # MCP Configuration
    NOTION_API_KEY: str = ""
    NOTION_DATABASE_ID: str = ""
    
    # MCP Server Configuration for Notion
    # Use the fast wrapper script we created in Dockerfile
    # This avoids npx lookup/install time and fixes the 5s timeout
    MCP_NOTION_COMMAND: str = "start-notion-mcp"
    MCP_NOTION_ARGS: List[str] = []
    MCP_NOTION_TOKEN: Optional[str] = None  # Falls back to NOTION_API_KEY if not set

    # Audio Processing
    MAX_AUDIO_SIZE_MB: int = 25
    AUDIO_FORMAT: str = "wav"

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignore extra fields in .env


settings = Settings()
