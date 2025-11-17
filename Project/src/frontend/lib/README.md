# WebSocket Client Library

This directory contains the WebSocket client implementation for real-time voice streaming to the backend.

## Files

### `websocket.ts` (560 lines)
Main WebSocket client implementation with:
- ✅ TypeScript interfaces for all message types (client ↔ server)
- ✅ `WebSocketClient` class with full functionality
- ✅ Automatic authentication (sends auth message on connect if token provided)
- ✅ Exponential backoff reconnection (500ms → 1s → 2s → 4s → 8s → 10s max)
- ✅ Message queuing during disconnection
- ✅ Comprehensive event handlers (onConnected, onMessage, onTranscript, onWispCreated, onError, onDisconnected)
- ✅ Metrics tracking (connect attempts, messages sent/received, reconnections)
- ✅ Configurable logging

### `websocket.example.ts` (237 lines)
Usage examples and test functions:
- `basicUsageExample()` - Basic client setup and usage
- `manualTest()` - Quick connection test with ping
- `simulateAudioStreaming()` - Simulates sending audio chunks
- `testReconnection()` - Tests reconnection logic

### `WEBSOCKET_TESTING.md` (342 lines)
Comprehensive testing guide covering:
- Prerequisites and setup
- 8 different test scenarios
- Manual testing with wscat
- Browser/React Native DevTools testing
- Acceptance checklist
- Troubleshooting guide

## Quick Start

### Basic Usage

```typescript
import { WebSocketClient } from './websocket';

const client = new WebSocketClient();

// Register event handlers
client.onConnected((sessionId) => {
  console.log('Connected with session:', sessionId);
});

client.onTranscript((transcript) => {
  console.log('Transcript:', transcript.text);
});

client.onWispCreated((wisp) => {
  console.log('Wisp created:', wisp);
});

// Connect (with optional auth token)
await client.connect('ws://localhost:8000/api/v1/ws/voice', 'your-token');

// Send messages
client.sendJSON({
  type: 'audio',
  seq: 1,
  timestamp_ms: Date.now(),
  sample_rate: 16000,
  format: 'pcm16le',
  data: 'BASE64_AUDIO_DATA',
});

// Close when done
client.close();
```

### Configuration Options

```typescript
const client = new WebSocketClient({
  maxRetries: 10,           // Max reconnection attempts (default: 10)
  enableLogging: true,      // Enable console logging (default: true)
  reconnectOnClose: true,   // Auto-reconnect on disconnect (default: true)
  initialBackoff: 500,      // Initial backoff delay in ms (default: 500)
  maxBackoff: 10000,        // Max backoff delay in ms (default: 10000)
});
```

## Features

### ✅ Connection Management
- Connects to WebSocket endpoint
- Automatic authentication with token
- Promise-based connect() method
- Connection state tracking

### ✅ Reconnection Logic
- Exponential backoff: 500ms → 1s → 2s → 4s → 8s → 10s (capped)
- Configurable max retries (default: 10)
- Stops after max retries with error event
- Automatic reconnection after disconnect (unless manually closed)

### ✅ Message Handling
- Type-safe message interfaces
- JSON parsing and validation
- Message queuing during disconnection
- Automatic queue flush on reconnection
- Routing to specific event handlers

### ✅ Event Handlers
- `onConnected(sessionId)` - Connection established
- `onMessage(data)` - All incoming messages
- `onTranscript(transcript)` - Transcript updates
- `onWispCreated(wisp)` - Wisp creation events
- `onError(error)` - Error events
- `onDisconnected()` - Disconnection events

### ✅ Logging & Metrics
- Comprehensive debug logging (can be disabled)
- Metrics tracking:
  - `connectAttempts` - Total connection attempts
  - `successfulConnections` - Successful connections
  - `failedConnections` - Failed connection attempts
  - `messagesSent` - Total messages sent
  - `messagesReceived` - Total messages received
  - `reconnectAttempts` - Reconnection attempts

## Protocol Compliance

Implements the WebSocket protocol defined in `Project/docs/ws_protocol.md`:

### Client → Server Messages
- ✅ `auth` - Authentication
- ✅ `audio` - Audio chunks (PCM16LE, base64)
- ✅ `stop` - End of utterance
- ✅ `refine` - Multi-turn refinement
- ✅ `ping` - Keepalive

### Server → Client Messages
- ✅ `connected` - Handshake acknowledgment
- ✅ `transcript` - Transcript updates (partial/final)
- ✅ `wisp_created` - Final parsed wisp object
- ✅ `error` - Error reporting
- ✅ `ack` - Message acknowledgment

## Testing

See `WEBSOCKET_TESTING.md` for comprehensive testing instructions.

### Quick Manual Test

1. Start backend:
   ```bash
   cd Project/src/backend
   docker-compose up
   ```

2. Test with wscat:
   ```bash
   wscat -c "ws://localhost:8000/api/v1/ws/voice"
   ```

3. Test frontend client (in DevTools console):
   ```javascript
   import { manualTest } from './lib/websocket.example';
   await manualTest();
   ```

## Integration Example

See `websocket.example.ts` for complete examples of:
- Basic usage
- Audio streaming simulation
- Reconnection testing
- Error handling

## Environment Variables

Set in `.env`:
```env
EXPO_PUBLIC_WS_URL=ws://localhost:8000/api/v1/ws/voice
```

For physical devices, use your computer's IP:
```env
EXPO_PUBLIC_WS_URL=ws://192.168.1.X:8000/api/v1/ws/voice
```

## TypeScript Support

Fully typed with comprehensive interfaces:
- Message types (client and server)
- Configuration options
- Event handler signatures
- Metrics object

## Browser & React Native Compatible

Uses the global `WebSocket` API which is available in:
- ✅ Modern browsers
- ✅ React Native
- ✅ Expo
- ✅ Electron

No additional dependencies required.

## Next Steps

After implementing the WebSocket client:
1. Implement `useVoiceCapture` hook to record audio
2. Connect capture screen to WebSocket client
3. Integrate with Zustand store for state management
4. Add UI feedback for connection status
5. Implement audio visualization

## License

Part of the Wisp project - SE 101 Sprint 2
