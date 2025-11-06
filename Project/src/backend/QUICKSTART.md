# Wisp Backend - Quick Start Guide

## Prerequisites

- Python 3.11+
- pip installed

## Setup (5 minutes)

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure Environment (Optional)

Create a `.env` file (copy from `.env.example`):

```bash
cp .env.example .env
```

**Note:** The basic server will run without environment variables. You only need to configure them when implementing the actual features:

- `OPENAI_API_KEY` - For AI parsing (when you implement capture endpoint)
- `SUPABASE_URL` and `SUPABASE_KEY` - For database (when you implement wisps CRUD)
- `NOTION_API_KEY` and `NOTION_DATABASE_ID` - For Notion integration (when you implement notion endpoint)

### 3. Start the Server

**Option A: Using the run script**
```bash
./run.sh
```

**Option B: Using uvicorn directly**
```bash
python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The server will start at: **http://localhost:8000**

### 4. Test the API

**Option A: Using the test script**
```bash
# In a new terminal
./test_api.sh
```

**Option B: Manual testing**
```bash
# Health check
curl http://localhost:8000/health

# Root endpoint
curl http://localhost:8000/

# API docs (open in browser)
open http://localhost:8000/docs
```

## API Endpoints

### Working Endpoints (Implemented)

- `GET /` - Root endpoint (returns API info)
- `GET /health` - Health check
- `GET /api/v1/wisps/` - List wisps (returns empty array)

### Skeleton Endpoints (Not Implemented - Status 501)

These endpoints have the route defined but return `501 Not Implemented`:

**Capture:**
- `POST /api/v1/capture/` - Capture wisp from text
- `POST /api/v1/capture/audio` - Capture wisp from audio
- `POST /api/v1/capture/refine` - Refine a wisp

**Wisps:**
- `GET /api/v1/wisps/{wisp_id}` - Get single wisp
- `PUT /api/v1/wisps/{wisp_id}` - Update wisp
- `DELETE /api/v1/wisps/{wisp_id}` - Delete wisp

**Notion:**
- `POST /api/v1/notion/send` - Send to Notion
- `GET /api/v1/notion/databases` - List Notion databases

## Interactive API Documentation

FastAPI automatically generates interactive documentation:

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **OpenAPI JSON:** http://localhost:8000/openapi.json

You can test all endpoints directly from the Swagger UI!

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app entry point ✅
│   ├── api/                 # Route handlers
│   │   ├── capture.py       # Skeleton routes (501)
│   │   ├── wisps.py         # Skeleton routes (501)
│   │   └── notion.py        # Skeleton routes (501)
│   ├── services/            # Service layer (examples for reference)
│   │   ├── ai_service.py    # AI/LangChain service example
│   │   └── mcp_service.py   # MCP/Notion service example
│   ├── models/              # Data models
│   │   └── wisp.py          # Pydantic models ✅
│   └── core/                # Core config
│       └── config.py        # Settings ✅
├── run.sh                   # Startup script
├── test_api.sh              # API test script
└── requirements.txt         # Dependencies ✅
```

## Next Steps: Implementing Features

### 1. Implement Voice Capture

Edit `app/api/capture.py`:

```python
@router.post("/", response_model=WispResponse)
async def capture_wisp(wisp: WispCreate):
    # Your implementation here
    # 1. Get transcript from request
    # 2. Call AI service to parse it
    # 3. Save to database
    # 4. Return WispResponse
    pass
```

You can use the example in `app/services/ai_service.py` as a reference for AI parsing.

### 2. Implement Database Operations

Edit `app/api/wisps.py`:

```python
@router.get("/{wisp_id}", response_model=WispResponse)
async def get_wisp(wisp_id: str):
    # Your implementation here
    # 1. Query Supabase for wisp by ID
    # 2. Return WispResponse or 404
    pass
```

### 3. Implement Notion Integration

Edit `app/api/notion.py`:

```python
@router.post("/send")
async def send_to_notion(wisp_id: str, parsed_task: dict):
    # Your implementation here
    # 1. Get wisp from database
    # 2. Format for Notion API
    # 3. Send via MCP/Notion API
    # 4. Return success response
    pass
```

You can use the example in `app/services/mcp_service.py` as a reference.

## Troubleshooting

### Port already in use

```bash
# Kill existing uvicorn processes
pkill -f uvicorn

# Or use a different port
python3 -m uvicorn app.main:app --reload --port 8001
```

### Import errors

Make sure you're in the backend directory:
```bash
cd Project/src/backend
python3 -m uvicorn app.main:app --reload
```

### Module not found

Reinstall dependencies:
```bash
pip install -r requirements.txt
```

## Development Tips

1. **Auto-reload:** The `--reload` flag makes the server restart automatically when you change files
2. **Interactive docs:** Use http://localhost:8000/docs to test your implementations
3. **Logging:** Add print statements or use Python's logging module for debugging
4. **Type hints:** FastAPI uses type hints for validation - keep them accurate!

## Resources

- [FastAPI Docs](https://fastapi.tiangolo.com)
- [Pydantic Docs](https://docs.pydantic.dev)
- [Full Documentation](./README.md)

---

**Happy coding! 🚀**
