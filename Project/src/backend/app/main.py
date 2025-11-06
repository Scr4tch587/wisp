from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import capture, wisps, notion
from app.core.config import settings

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
app.include_router(capture.router, prefix="/api/v1/capture", tags=["capture"])
app.include_router(wisps.router, prefix="/api/v1/wisps", tags=["wisps"])
app.include_router(notion.router, prefix="/api/v1/notion", tags=["notion"])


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
