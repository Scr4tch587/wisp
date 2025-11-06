# BACKEND ARCHITECTURE - WISP
## Overview

Wisp is a **voice-first** application using **real-time WebSocket connections** for streaming audio, transcription, and AI agent responses.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    Mobile App (React Native)                    │
│                                                                 │
│  User speaks → Record audio → Stream via WebSocket             │
└─────────────────────┬───────────────────────────────────────────┘
                      │ WebSocket: Audio chunks
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│               FastAPI Backend (WebSocket Server)                │
│                                                                 │
│  /ws/capture      → Voice capture endpoint                     │
│  /ws/refine/{id}  → Voice refinement endpoint                  │
└─────┬───────────────────────────────────┬─────────────────────┘
      │                                   │
      │ Forward audio                     │ Send transcript
      ▼                                   ▼
┌──────────────────────┐         ┌─────────────────────────┐
│  OpenAI Realtime API │         │  LangChain AI Agent     │
│                      │         │                         │
│  • Transcription     │         │  • Parse task           │
│  • TTS (voice out)   │         │  • Generate responses   │
│  • Streaming         │         │  • Notion integration   │
└──────────────────────┘         └─────────────────────────┘
      │                                   │
      │ Stream transcript                 │ Save/update
      ▼                                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Mobile App (React Native)                    │
│                                                                 │
│  Display live transcript → Show parsed task → Confirm/Refine   │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow: Voice Capture

### Step-by-Step Flow

1. **User Action**
   - User taps microphone button in mobile app
   - Mobile opens WebSocket connection to `/ws/capture`

2. **Audio Streaming**
   ```
   Mobile → FastAPI: Audio chunks (base64/binary)
   FastAPI → OpenAI Realtime API: Audio chunks
   OpenAI → FastAPI: Partial transcriptions
   FastAPI → Mobile: Live transcript (user sees words as they speak)
   ```

3. **User Stops Speaking**
   - User taps "Stop" or silence detected
   - Mobile sends `{"action": "stop"}` signal
   - FastAPI gets complete transcript from OpenAI

4. **AI Agent Processing**
   ```
   FastAPI → AI Agent: Complete transcript
   AI Agent:
     1. Parse transcript into structured task
     2. Extract: title, description, priority, deadline
     3. Generate multiple interpretations if ambiguous
     4. Return ParsedVersion objects with confidence scores
   ```

5. **Response to Mobile**
   ```
   FastAPI → Mobile: {
     "type": "parsed",
     "data": {
       "id": "uuid",
       "transcript": "original text",
       "parsed_versions": [
         {title: "...", confidence: 0.92, ...},
         {title: "...", confidence: 0.75, ...}
       ]
     }
   }
   ```

6. **Optional: Voice Confirmation**
   ```
   AI Agent → Text: "I've created a task: Call mom tomorrow at 2pm"
   Text → OpenAI TTS: Convert to speech
   Speech → Mobile: Play voice confirmation
   ```

## File Structure

```
backend/
├── app/
│   ├── main.py                    # FastAPI app with WebSocket support
│   │
│   ├── api/                       # API endpoints
│   │   ├── __init__.py
│   │   ├── capture.py             # ✅ Voice capture WebSocket endpoints
│   │   │   ├── /ws/capture        # Real-time voice → task creation
│   │   │   ├── /ws/refine/{id}    # Real-time voice → task refinement
│   │   │   └── POST /             # Fallback: text-based capture
│   │   │
│   │   ├── wisps.py               # CRUD operations for wisps
│   │   │   ├── GET /              # List all wisps
│   │   │   ├── GET /{id}          # Get single wisp
│   │   │   ├── PUT /{id}          # Update wisp
│   │   │   └── DELETE /{id}       # Delete wisp
│   │   │
│   │   └── notion.py              # Notion integration
│   │       ├── POST /send         # Send wisp to Notion
│   │       └── GET /databases     # List Notion databases
│   │
│   ├── services/                  # Business logic
│   │   ├── __init__.py
│   │   │
│   │   ├── ai_service.py          # ✅ LangChain AI Agent
│   │   │   └── AIService class:
│   │   │       ├── parse_transcript()      # Voice → structured task
│   │   │       ├── refine_wisp()          # Update task via voice
│   │   │       ├── send_to_notion()       # Notion integration
│   │   │       └── get_voice_response()   # Generate TTS text
│   │   │
│   │   └── openai_service.py      # ✅ OpenAI Realtime API integration
│   │       └── OpenAIRealtimeService class:
│   │           ├── connect()              # WebSocket to OpenAI
│   │           ├── stream_audio_to_text() # Audio → transcript stream
│   │           ├── text_to_speech()       # Text → audio
│   │           └── close()                # Cleanup
│   │
│   ├── models/                    # Data models
│   │   ├── __init__.py
│   │   └── wisp.py                # Pydantic models
│   │       ├── WispCreate         # Request model
│   │       ├── WispResponse       # Response model
│   │       ├── ParsedVersion      # Parsed task data
│   │       └── WispUpdate         # Update model
│   │
│   └── core/                      # Core configuration
│       ├── __init__.py
│       └── config.py              # Settings (env vars, API keys)
│
├── Dockerfile                     # Docker container for AWS EC2
├── docker-compose.yml             # Local development
├── requirements.txt               # Python dependencies
├── run.sh                         # Startup script
└── ARCHITECTURE.md                # This file
```

## Key Components

### 1. WebSocket Endpoints (`api/capture.py`)

**Purpose:** Real-time bidirectional communication between mobile and backend

```python
@router.websocket("/ws/capture")
async def websocket_capture(websocket: WebSocket):
    """
    Real-time voice capture flow:
    1. Accept WebSocket connection
    2. Connect to OpenAI Realtime API
    3. Stream audio: Mobile → OpenAI
    4. Stream transcript: OpenAI → Mobile (live feedback)
    5. On stop: Get final transcript
    6. Send to AI agent for parsing
    7. Return parsed wisp to mobile
    """
```

### 2. OpenAI Realtime Service (`services/openai_service.py`)

**Purpose:** Handle OpenAI Realtime API WebSocket connection

```python
class OpenAIRealtimeService:
    """
    Manages WebSocket connection to OpenAI Realtime API

    Features:
    - Real-time speech-to-text transcription
    - Text-to-speech for voice responses
    - Streaming audio processing
    """
```

### 3. AI Agent Service (`services/ai_service.py`)

**Purpose:** LangChain agent that handles all AI logic

```python
class AIService:
    """
    Central LangChain agent with tools for:

    1. Task parsing (voice → structured data)
    2. Multiple interpretations (ambiguity handling)
    3. Task refinement (voice commands)
    4. Notion integration (MCP/direct API)
    5. Voice response generation
    """
```

## Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| WebSocket Server | FastAPI | Real-time bidirectional communication |
| Voice Transcription | OpenAI Realtime API | Speech-to-text streaming |
| AI Agent | LangChain | Task parsing, decision making |
| LLM | GPT-4o | Natural language understanding |
| Text-to-Speech | OpenAI TTS | Voice responses |
| Notion Integration | Notion API (via agent tools) | Task export |
| Database | Supabase PostgreSQL | Wisp storage |

## WebSocket Message Protocol

### Mobile → Backend

```json
// Audio chunk
{
  "type": "audio",
  "data": "base64_encoded_audio_chunk"
}

// Stop signal
{
  "type": "stop"
}

// Refinement (for /ws/refine endpoint)
{
  "type": "refinement",
  "audio": "base64_audio"
}
```

### Backend → Mobile

```json
// Live transcript update
{
  "type": "transcript",
  "text": "Call mom tomorrow",
  "is_final": false
}

// Parsed wisp result
{
  "type": "parsed",
  "data": {
    "id": "uuid",
    "transcript": "Call mom tomorrow afternoon",
    "parsed_versions": [
      {
        "title": "Call mom",
        "description": "Follow up call",
        "priority": "medium",
        "deadline": "2025-11-05 14:00",
        "confidence": 0.92
      }
    ]
  }
}

// Voice response (optional)
{
  "type": "voice_response",
  "text": "I've created a task: Call mom tomorrow at 2pm",
  "audio": "base64_tts_audio"
}

// Error
{
  "type": "error",
  "message": "Failed to connect to OpenAI"
}
```

## Implementation Order

### Phase 1: Basic Voice Capture
1. WebSocket endpoint `/ws/capture`
2. OpenAI Realtime API integration
3. Live transcript streaming to mobile

### Phase 2: AI Agent Integration
1. LangChain agent setup
2. Task parsing from transcript
3. Return parsed data to mobile

### Phase 3: Voice Refinement
1. WebSocket endpoint `/ws/refine/{id}`
2. Load existing wisp context
3. Voice-based updates

### Phase 4: Notion Integration
1. Notion API integration in AI agent
2. Agent tool for sending to Notion
3. Voice confirmation flow

## Development Notes

- **All endpoints have skeleton implementations** with logical comments
- **No full implementations** - just structure and TODOs
- **Services are properly separated** by concern
- **WebSocket architecture** replaces HTTP POST for voice interactions
- **Single AI agent** handles all parsing and integration logic
- **OpenAI Realtime API** handles all transcription and TTS

## Next Steps

1. Implement OpenAI Realtime API WebSocket connection
2. Set up LangChain agent with task parsing capabilities
3. Connect WebSocket endpoints to services
4. Add Notion API integration as agent tool
5. Implement voice response generation

---

**Architecture Status:** ✅ Complete structure, ready for implementation
