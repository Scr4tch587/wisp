# WebSocket Client Testing Guide

This guide provides instructions for manually testing the WebSocket client implementation.

## Prerequisites

1. **Backend must be running**:
   ```bash
   cd Project/src/backend
   docker-compose up
   # or
   python3 -m uvicorn app.main:app --reload
   ```
   Backend should be accessible at `ws://localhost:8000/api/v1/ws/voice`

2. **Frontend dependencies installed**:
   ```bash
   cd Project/src/frontend
   npm install
   # or
   bun install
   ```

## Test 1: Basic Connection Test (wscat)

Test the backend WebSocket endpoint directly before testing the client.

### Install wscat
```bash
npm install -g wscat
# or
brew install websocat  # alternative
```

### Connect to backend
```bash
wscat -c "ws://localhost:8000/api/v1/ws/voice"
```

### Expected response
You should see the connection established. The server should send a `connected` message:
```json
{
  "type": "connected",
  "message": "ready",
  "session_id": "abc123..."
}
```

### Send test messages
```json
{"type":"ping"}
```

```json
{"type":"audio","seq":1,"timestamp_ms":1700000000000,"sample_rate":16000,"format":"pcm16le","data":"AAAAAAAAAA=="}
```

```json
{"type":"stop","final_seq":1}
```

### Exit
Press `Ctrl+C` or type `.exit`

## Test 2: Frontend Client Connection Test

### Option A: Browser DevTools (Web)

1. Start the frontend:
   ```bash
   cd Project/src/frontend
   npm start -- --web
   ```

2. Open browser DevTools Console (F12)

3. Import and test the client:
   ```javascript
   // In the browser console
   import { WebSocketClient } from './lib/websocket';
   
   const client = new WebSocketClient();
   
   client.onConnected((sessionId) => {
     console.log('Connected! Session:', sessionId);
   });
   
   client.onMessage((data) => {
     console.log('Message:', data);
   });
   
   await client.connect('ws://localhost:8000/api/v1/ws/voice');
   ```

4. **Acceptance Criteria**:
   - ✅ Connection established without errors
   - ✅ `onConnected` callback fires with session_id
   - ✅ Console shows connection logs
   - ✅ Backend logs show WebSocket connection

### Option B: React Native Debugger

1. Start the frontend:
   ```bash
   npm start
   ```

2. Open on simulator/device (press `i` for iOS, `a` for Android)

3. Open React Native Debugger or Chrome DevTools (shake device → Debug)

4. Test in debugger console (same code as Option A)

### Option C: Using Example Functions

The `lib/websocket.example.ts` file provides ready-to-use test functions.

1. Import in any component or run in console:
   ```typescript
   import { manualTest } from './lib/websocket.example';
   
   // Run the test
   const client = await manualTest();
   ```

2. Available test functions:
   - `manualTest()` - Basic connection and ping test
   - `simulateAudioStreaming()` - Simulates sending 10 audio chunks
   - `testReconnection()` - Tests reconnection logic

## Test 3: Message Sending and Receiving

### Setup
```typescript
import { WebSocketClient } from './lib/websocket';

const client = new WebSocketClient();

// Register all handlers
client.onConnected((sessionId) => {
  console.log('✓ Connected:', sessionId);
});

client.onTranscript((transcript) => {
  console.log('📝 Transcript:', transcript.text, `(final: ${transcript.is_final})`);
});

client.onWispCreated((wisp) => {
  console.log('✨ Wisp created:', wisp);
});

client.onError((error) => {
  console.error('❌ Error:', error);
});

await client.connect('ws://localhost:8000/api/v1/ws/voice');
```

### Send messages
```typescript
// Send audio chunk
client.sendJSON({
  type: 'audio',
  seq: 1,
  timestamp_ms: Date.now(),
  sample_rate: 16000,
  format: 'pcm16le',
  data: 'BASE64_AUDIO_DATA',
});

// Send stop
client.sendJSON({
  type: 'stop',
  final_seq: 1,
});
```

### Expected behavior
- ✅ Messages are sent successfully
- ✅ Backend processes audio chunks
- ✅ Transcript messages are received (if backend implements STT)
- ✅ Final wisp_created message is received

## Test 4: Reconnection Logic

### Test automatic reconnection

1. Connect to backend:
   ```typescript
   const client = new WebSocketClient({
     maxRetries: 5,
     enableLogging: true,
   });
   
   client.onConnected(() => console.log('Connected'));
   client.onDisconnected(() => console.log('Disconnected'));
   
   await client.connect('ws://localhost:8000/api/v1/ws/voice');
   ```

2. **Stop the backend** (Ctrl+C in backend terminal)

3. **Expected behavior**:
   - ✅ Client logs disconnection
   - ✅ Client attempts reconnection with backoff: 500ms, 1s, 2s, 4s, 8s, 10s
   - ✅ Console shows retry attempts with timing

4. **Restart the backend**

5. **Expected behavior**:
   - ✅ Client successfully reconnects
   - ✅ `onConnected` fires again
   - ✅ Auth message is automatically sent (if token provided)

### Test max retries

1. Keep backend stopped
2. Wait for all retry attempts
3. **Expected behavior**:
   - ✅ After 10 attempts, client stops trying
   - ✅ Error event fires with type `max_retries_reached`
   - ✅ Console logs max retries message

## Test 5: Message Queuing

### Test queuing during disconnection

1. Connect to backend
2. Send a message while connected (should send immediately)
3. **Disconnect** (stop backend or call `client.close()`)
4. Send messages while disconnected
5. **Reconnect** (restart backend or call `client.connect()` again)
6. **Expected behavior**:
   - ✅ Messages sent while disconnected are queued
   - ✅ Upon reconnection, queued messages are sent automatically
   - ✅ Messages are sent in order

## Test 6: Metrics

### Check metrics
```typescript
const metrics = client.getMetrics();
console.log(metrics);
```

### Expected output
```javascript
{
  connectAttempts: 2,
  successfulConnections: 2,
  failedConnections: 0,
  messagesSent: 15,
  messagesReceived: 8,
  reconnectAttempts: 1
}
```

## Test 7: Authentication

### Test with token
```typescript
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';

await client.connect('ws://localhost:8000/api/v1/ws/voice', token);
```

### Expected behavior
- ✅ After connection opens, auth message is automatically sent
- ✅ Backend receives and validates token
- ✅ Backend responds with `connected` or `error` message
- ✅ If auth fails, error event fires with code `auth.invalid`

## Test 8: Error Handling

### Test invalid URL
```typescript
try {
  await client.connect('ws://invalid-url:9999/ws/voice');
} catch (error) {
  console.log('Expected error:', error);
}
```

### Test malformed messages
```typescript
// Backend should send error message
client.sendJSON({ type: 'invalid_type' });
```

### Expected behavior
- ✅ Connection errors are caught and logged
- ✅ Error callback fires
- ✅ Client attempts reconnection (if enabled)

## Acceptance Checklist

- [ ] Can connect to backend WS at `ws://localhost:8000/api/v1/ws/voice`
- [ ] Receives `connected` event with session_id
- [ ] `onMessage` handler receives and parses JSON
- [ ] Can send JSON messages via `sendJSON()`
- [ ] Auth message sent automatically when token provided
- [ ] Reconnects with exponential backoff (500ms → 10s)
- [ ] Stops after max retries and emits error
- [ ] Messages queued during disconnection
- [ ] Queued messages sent on reconnection
- [ ] All event handlers work correctly
- [ ] Metrics tracked accurately
- [ ] Logging can be enabled/disabled
- [ ] Manual close prevents reconnection

## Troubleshooting

### "Connection failed"
- Check backend is running: `curl http://localhost:8000/health`
- Check WebSocket endpoint: `wscat -c ws://localhost:8000/api/v1/ws/voice`
- Check firewall/network settings

### "Cannot find name 'WebSocket'"
- Ensure `tsconfig.json` includes `"lib": ["DOM"]`
- For React Native, WebSocket is globally available

### "Max retries reached"
- Expected if backend is down
- Check backend logs for errors
- Verify WebSocket endpoint URL is correct

### Backend not receiving messages
- Check message format matches ws_protocol.md
- Verify JSON is valid
- Check backend logs for parsing errors

## QA Sign-off

**Tester**: _______________  
**Date**: _______________  
**Backend Version**: _______________  
**Frontend Version**: _______________  

**Result**: ✅ PASS / ❌ FAIL  

**Notes**:
