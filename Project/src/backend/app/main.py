from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables from .env file
load_dotenv()

# Initialize OpenTelemetry Tracing
# This is required by the openai-agents library to avoid "No active trace" errors
try:
    from opentelemetry import trace
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor, ConsoleSpanExporter
    
    # Set up the tracer provider
    provider = TracerProvider()
    
    # We use a ConsoleSpanExporter for now to see traces in logs. 
    # In production, this would likely go to OTLP/Jaeger.
    # Note: We can mute this by removing the processor if logs get too noisy.
    processor = BatchSpanProcessor(ConsoleSpanExporter())
    provider.add_span_processor(processor)
    
    # Sets the global default tracer provider
    trace.set_tracer_provider(provider)
    logger.info("OpenTelemetry tracing initialized")
except ImportError as e:
    logger.warning(f"Failed to initialize OpenTelemetry tracing: {e}")
except Exception as e:
    logger.warning(f"Error configuring OpenTelemetry: {e}")

from app.api import voice, wisps, notion
from app.core.config import settings

# Ensure OpenAI API key is set in environment for the SDK
if settings.OPENAI_API_KEY and not os.getenv("OPENAI_API_KEY"):
    os.environ["OPENAI_API_KEY"] = settings.OPENAI_API_KEY

app = FastAPI(
    title="Wisp Backend API",
    description="AI-powered voice-first idea capture system",
    version="1.0.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(voice.router, prefix="/api/v1", tags=["voice"])
app.include_router(wisps.router, prefix="/api/v1", tags=["wisps"])
app.include_router(notion.router, prefix="/api/v1", tags=["notion"])


@app.get("/")
async def root():
    return {
        "message": "Wisp Backend API",
        "version": "1.0.0",
        "status": "running",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
