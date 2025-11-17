/**
 * WebSocket Client Usage Example
 * 
 * This file demonstrates how to use the WebSocketClient for voice streaming.
 * For manual testing with backend running locally.
 */

import { WebSocketClient } from './websocket';

// ============================================================================
// Basic Usage Example
// ============================================================================

export function basicUsageExample() {
  // Create a new WebSocket client
  const client = new WebSocketClient({
    maxRetries: 10,
    enableLogging: true,
    reconnectOnClose: true,
  });

  // Register event handlers
  client.onConnected((sessionId) => {
    console.log('🎉 Connected! Session ID:', sessionId);
  });

  client.onTranscript((transcript) => {
    console.log('📝 Transcript:', transcript.text, `(final: ${transcript.is_final})`);
  });

  client.onWispCreated((wisp) => {
    console.log('✨ Wisp created:', wisp);
    console.log('  Title:', wisp.title);
    console.log('  Priority:', wisp.priority);
    console.log('  Deadline:', wisp.deadline);
  });

  client.onError((error) => {
    console.error('❌ Error:', error);
  });

  client.onDisconnected(() => {
    console.log('👋 Disconnected');
  });

  // Connect to backend (with optional auth token)
  // In React Native/Expo, use: import Constants from 'expo-constants';
  // const wsUrl = Constants.expoConfig?.extra?.EXPO_PUBLIC_WS_URL || 'ws://localhost:8000/api/v1/ws/voice';
  const wsUrl = 'ws://localhost:8000/api/v1/ws/voice';
  const token = 'your-auth-token-here'; // Optional

  client.connect(wsUrl, token)
    .then(() => {
      console.log('Connected successfully!');
      
      // Now you can send messages
      // Example: send a test audio chunk
      client.sendJSON({
        type: 'audio',
        seq: 1,
        timestamp_ms: Date.now(),
        sample_rate: 16000,
        format: 'pcm16le',
        data: 'BASE64_ENCODED_AUDIO_DATA_HERE',
      });
    })
    .catch((error) => {
      console.error('Connection failed:', error);
    });

  // Later, when done:
  // client.close();
}

// ============================================================================
// Manual Testing Example (for DevTools/Console)
// ============================================================================

export async function manualTest() {
  console.log('🧪 Starting WebSocket manual test...');
  
  const client = new WebSocketClient();
  
  // Setup handlers
  client.onConnected((sessionId) => {
    console.log('✓ Connected with session:', sessionId);
    
    // Send a test ping
    setTimeout(() => {
      console.log('→ Sending ping...');
      client.sendJSON({ type: 'ping' });
    }, 1000);
  });

  client.onMessage((data) => {
    console.log('← Received message:', data);
  });

  client.onError((error) => {
    console.error('✗ Error:', error);
  });

  // Connect
  const url = 'ws://localhost:8000/api/v1/ws/voice';
  console.log('→ Connecting to', url);
  
  try {
    await client.connect(url);
    console.log('✓ Connection established');
    
    // Get metrics after a few seconds
    setTimeout(() => {
      const metrics = client.getMetrics();
      console.log('📊 Metrics:', metrics);
    }, 3000);
    
  } catch (error) {
    console.error('✗ Connection failed:', error);
  }
  
  return client;
}

// ============================================================================
// Simulated Audio Streaming Example
// ============================================================================

export async function simulateAudioStreaming() {
  const client = new WebSocketClient();
  
  client.onConnected(() => {
    console.log('Connected! Starting simulated audio stream...');
    
    let seq = 0;
    const intervalId = setInterval(() => {
      if (!client.isConnected()) {
        clearInterval(intervalId);
        return;
      }
      
      seq++;
      
      // Send simulated audio chunk
      client.sendJSON({
        type: 'audio',
        seq,
        timestamp_ms: Date.now(),
        sample_rate: 16000,
        format: 'pcm16le',
        data: 'SIMULATED_BASE64_AUDIO_DATA',
      });
      
      console.log(`→ Sent audio chunk ${seq}`);
      
      // Stop after 10 chunks
      if (seq >= 10) {
        clearInterval(intervalId);
        
        // Send stop message
        client.sendJSON({
          type: 'stop',
          final_seq: seq,
        });
        
        console.log('→ Sent stop message');
      }
    }, 500); // Send chunk every 500ms
  });
  
  client.onTranscript((transcript) => {
    console.log(`📝 ${transcript.is_final ? 'FINAL' : 'Partial'} transcript:`, transcript.text);
  });
  
  client.onWispCreated((wisp) => {
    console.log('✨ Wisp created!');
    console.log(JSON.stringify(wisp, null, 2));
  });
  
  await client.connect('ws://localhost:8000/api/v1/ws/voice');
  
  return client;
}

// ============================================================================
// Reconnection Test
// ============================================================================

export async function testReconnection() {
  console.log('🔄 Testing reconnection logic...');
  
  const client = new WebSocketClient({
    maxRetries: 5,
    enableLogging: true,
  });
  
  let connectionCount = 0;
  
  client.onConnected(() => {
    connectionCount++;
    console.log(`✓ Connected (attempt ${connectionCount})`);
  });
  
  client.onDisconnected(() => {
    console.log('👋 Disconnected - will attempt reconnection...');
  });
  
  client.onError((error) => {
    if (error.type === 'max_retries_reached') {
      console.log('✗ Max retries reached - giving up');
    }
  });
  
  await client.connect('ws://localhost:8000/api/v1/ws/voice');
  
  console.log('💡 Now try stopping the backend to test reconnection');
  console.log('   The client should attempt to reconnect with exponential backoff');
  
  return client;
}

// ============================================================================
// Export for browser console usage
// ============================================================================

if (typeof window !== 'undefined') {
  (window as any).wsTest = {
    basicUsageExample,
    manualTest,
    simulateAudioStreaming,
    testReconnection,
  };
  
  console.log('💡 WebSocket test functions available:');
  console.log('   window.wsTest.manualTest()');
  console.log('   window.wsTest.simulateAudioStreaming()');
  console.log('   window.wsTest.testReconnection()');
}
