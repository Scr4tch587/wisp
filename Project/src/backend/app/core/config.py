from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # API Configuration
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Wisp Backend"

    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:8081",
        "http://localhost:19000",
        "http://localhost:19006",
        "exp://localhost:8081",
    ]

    # Database
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""

    # AI Services - OpenAI
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL_NAME: str = "gpt-4o"  # For LangChain agent
    OPENAI_TEMPERATURE: float = 0.3  # Lower = more consistent

    # MCP Configuration
    NOTION_API_KEY: str = ""
    NOTION_DATABASE_ID: str = ""

    # Audio Processing
    MAX_AUDIO_SIZE_MB: int = 25
    AUDIO_FORMAT: str = "wav"

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignore extra fields in .env


settings = Settings()
