## WebSocket Protocol for Voice Streaming

This document specifies the JSON-over-WebSocket protocol used to stream audio from the frontend (Expo / React Native) to the backend (FastAPI) and receive streaming transcripts and final "wisp" objects. It is intended to be the single source of truth for Sprint 2 coordination: frontend and backend developers should follow the formats, handshake, and test steps below.

Keep this document up-to-date and link it from `ARCHITECTURE.md` and the frontend README.

## Goals (Sprint 2)
- Define and publish a stable WS JSON protocol for voice streaming and events.
- Implement client-side WS client and recording hook that stream PCM16LE/base64 audio chunks.
- Ensure backend emits partial transcripts and a final `wisp_created` event containing a validated wisp object.
- Provide testing steps and examples for quick integration (wscat + emulator/device).

## Connection URL
- Recommended WS endpoint (backend):

  ws://<HOST>:<PORT>/api/v1/ws/voice

- For secure production deployments use `wss://`.
- Frontend must read the URL from environment: `EXPO_PUBLIC_WS_URL`.

## Transport & Encoding
- Audio format: PCM 16-bit signed integer (PCM16), little-endian, mono.
- Recommended sample rate: 16000 Hz (server may accept other rates but conversion may be required).
- Chunking: send short chunks of raw PCM bytes encoded in base64. Aim for chunk duration ~200–500 ms (e.g., 3200–8000 samples at 16kHz -> ~6.4KB–16KB raw, base64 larger).
- Message envelope: JSON messages. Every WS frame should be a valid UTF-8 JSON string.

## Overview: message directions
- Frontend → Backend (client messages)
  - `auth` (optional)
  - `audio` (base64 chunk)
  - `stop` (end of utterance)
  - `refine` (optional multi-turn refinement payload)
  - `ping` (keepalive)

- Backend → Frontend (server events)
  - `connected` (handshake ack)
  - `transcript` (partial or final transcript update)
  - `wisp_created` (final parsed object)
  - `error` (error reporting)
  - `ack` (optional message ack)

## JSON message schemas (examples)

Frontend -> Backend

1) Auth (optional)
```json
{ "type": "auth", "token": "ey..." }
```

2) Audio chunk
```json
{
  "type": "audio",
  "seq": 12,
  "timestamp_ms": 1700000000000,
  "sample_rate": 16000,
  "format": "pcm16le",
  "data": "<base64_pcm16_chunk>"
}
```

Fields:
- `seq` — monotonically increasing integer for the session (optional but recommended).
- `timestamp_ms` — client timestamp (ms) when the chunk was captured.
- `sample_rate` — sample rate of the chunk (helpful if not 16kHz).
- `format` — currently only `pcm16le` supported.
- `data` — base64-encoded raw PCM16 bytes.

3) Stop (end of utterance)
```json
{ "type": "stop", "final_seq": 17 }
```

4) Refine (optional multi-turn refinement)
```json
{
  "type": "refine",
  "wisp_id": "<id>",
  "payload": { "text": "Make deadline tomorrow morning" }
}
```

5) Interrupt (cancel response)
```json
{ "type": "interrupt" }
```

Backend -> Frontend

1) Connected
```json
{ "type": "connected", "message": "ready", "session_id": "abc123" }
```

2) Transcript (partial or final)
```json
{
  "type": "transcript",
  "text": "Take out the trash",
  "is_final": false,
  "confidence": 0.87,
  "seq": 14
}
```

Notes:
- `is_final` false = intermediate partial transcript; true = final for that utterance.
- `confidence` is optional and implementation-dependent.

3) Wisp created (final parsed object)
```json
{
  "type": "wisp_created",
  "wisp": {
    "id": "w_123",
    "title": "Take out the trash",
    "description": "Take out the trash before 8am tomorrow",
    "priority": "low",
    "deadline": "2025-11-16T08:00:00+00:00",
    "created_at": "2025-11-15T12:00:00+00:00",
    "confidence": 0.92,
    "parsed_versions": [
      { "title": "Take out the trash", "confidence": 0.92 },
      { "title": "Empty kitchen bins", "confidence": 0.4 }
    ]
  }
}
```

4) Error
```json
{ "type": "error", "code": "ai.timeout", "message": "AI service timed out" }
```

## Wisp JSON contract (server-side model)
- Backend must ensure the `wisp` object matches the Pydantic model in `src/backend/app/models/wisp.py`. At minimum include:
  - `id` (string)
  - `title` (string)
  - `description` (string or null)
  - `priority` ("low"|"medium"|"high")
  - `deadline` (ISO 8601 string or null)
  - `created_at` (ISO 8601)
  - `confidence` (0.0-1.0)
  - `parsed_versions` (array of interpretations)

If backend cannot produce a fully-validated wisp, it must return an `error` message with a clear `code` and `message`.

## Handshake & Authentication
- Option A (recommended for simplicity): Send an initial `auth` message containing a bearer token (JWT / Supabase token). Backend validates token and responds with `connected` or `error`.
- Option B: use a `Sec-WebSocket-Protocol` subprotocol or query param `?token=`. If using query param be mindful of URL leakage in logs.
- If no auth is required for local dev, the client may skip `auth`, but the backend must still send `connected` with `session_id`.

## Reconnection & Resume
- Clients should implement exponential backoff on reconnect attempts (e.g., 500ms, 1s, 2s, 4s, capped at 10s), and attempt up to N times (configurable, default 10) before alerting the user.
- If connection is interrupted mid-utterance, client may re-open a session and either:
  - re-stream the last few seconds of audio (idempotency via `seq`); or
  - treat as a new utterance and send a new recording session.
- Server SHOULD support duplicate chunk detection using `seq` and `session_id`.

## Server behavior (recommended)
1. Accept connection and (if provided) validate `auth` token. Reply with `connected` and `session_id`.
2. For each `audio` message:
   - base64-decode `data` and append to an in-memory or streaming buffer for the session.
   - optionally forward chunks in real time to the speech-to-text / AI pipeline to produce partial transcripts.
   - emit `transcript` messages as partial results are available.
3. On `stop`, finalize transcription and call `ai_service.generate_wisp_with_interpretations` (or pipeline) to parse and create a `wisp` object.
4. Emit `wisp_created` with the validated `wisp` payload. Optionally persist or forward to the wisp service.
5. On errors (AI timeout, invalid audio, auth failure), emit `error` and include `code` and human-friendly `message`.

## Error codes (examples)
- `auth.invalid` — token missing/invalid
- `audio.format` — unsupported audio format
- `ai.timeout` — AI provider timed out
- `server.busy` — temporary overload

## Testing & debugging
- Use `wscat` for quick manual checks (example):

```bash
# connect
wscat -c "ws://localhost:8000/api/v1/ws/voice"

# send auth
> {"type":"auth","token":"<token>"}

# send an audio message (base64 placeholder)
> {"type":"audio","seq":1,"sample_rate":16000,"format":"pcm16le","data":"<BASE64>"}

# send stop
> {"type":"stop"}
```

- Unit test ideas:
  - Mock a websocket connection and verify the server accepts `auth`, `audio` chunks, and emits `transcript` and `wisp_created`.
  - Test malformed JSON, missing fields, and unsupported `format` return `error` codes.

## Acceptance criteria (Sprint 2)
1. Client can connect to `EXPO_PUBLIC_WS_URL` and receive `connected` with `session_id`.
2. Client streams PCM16/base64 `audio` chunks and sends a `stop` message when complete.
3. Backend emits `transcript` messages (partial updates) and a final `wisp_created` event with validated `wisp` JSON matching the Pydantic model.
4. Optional: client sends `auth` and server validates it; documented in `ws_protocol.md` and frontend `.env.example`.
5. Developer docs include a manual test checklist and `wscat` examples.

## Developer notes & implementation tips
- Chunk sizing: avoid extremely small chunks (many small messages), and avoid extremely large chunks (memory pressure). Target 200–500ms per chunk.
- Use a short-lived in-memory buffer and stream directly to the STT/AI pipeline to reduce latency.
- Emit partial transcripts often (every ~200–500ms) when partial results change.
- Ensure the backend has a retry/backoff when calling third-party AI services and return `error` events with clear codes on persistent failure.

## Where to update this document
- After any protocol change, update this file and reference the change in the commit/PR description.
- Link this file from `Project/src/backend/ARCHITECTURE.md` and `Project/src/frontend/README.md`.

---
_Last updated: Sprint 2 planning — Kai Zhang, 16/11/2025._
