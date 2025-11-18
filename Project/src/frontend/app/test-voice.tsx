/**
 * Voice Capture Test Screen
 * 
 * Test component for useVoiceCapture hook.
 * Verifies chunk emission, timing, and integration with WebSocket.
 */

import { View, Text, Pressable, ScrollView, Platform } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { useVoiceCapture, type AudioChunk } from '../hooks/useVoiceCapture';
import { WebSocketClient } from '../lib/websocket';
import { calculateExpectedChunks } from '../lib/audioUtils';

export default function VoiceCaptureTestScreen() {
  const [chunks, setChunks] = useState<AudioChunk[]>([]);
  const [wsConnected, setWsConnected] = useState(false);
  
  // Initialize WebSocket client inside component with useRef
  const wsClient = useRef(new WebSocketClient({
    enableLogging: true,
  })).current;
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsClient.isConnected()) {
        wsClient.close();
      }
    };
  }, []);
  const [transcript, setTranscript] = useState('');
  const [logs, setLogs] = useState<string[]>([]);

  // Add log message
  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev].slice(0, 50));
    console.log('[VoiceCaptureTest]', message);
  };

  // Voice capture hook
  const voice = useVoiceCapture({
    sampleRate: 16000,
    chunkDurationMs: 300,
    debug: true,
    onChunk: (chunk) => {
      addLog(`Chunk ${chunk.seq}: ${chunk.data.length} bytes (base64)`);
      setChunks(prev => [...prev, chunk]);
      
      // Send to WebSocket if connected
      if (wsConnected && wsClient.isConnected()) {
        wsClient.sendJSON(chunk);
        addLog(`→ Sent chunk ${chunk.seq} to WebSocket`);
      }
    },
    onError: (error) => {
      addLog(`❌ Error: ${error.message}`);
    },
  });

  // WebSocket connection
  const connectWebSocket = async () => {
    try {
      addLog('Connecting to WebSocket...');
      
      wsClient.onConnected((sessionId) => {
        addLog(`✓ WebSocket connected: ${sessionId}`);
        setWsConnected(true);
        
        // Send a test message to verify bidirectional communication
        setTimeout(() => {
          addLog('→ Sending test ping message...');
          wsClient.sendJSON({ type: 'ping', test: true });
        }, 1000);
      });

      wsClient.onDisconnected(() => {
        addLog('✗ WebSocket disconnected');
        setWsConnected(false);
      });

      wsClient.onTranscript((msg) => {
        addLog(`📝 Transcript: "${msg.text}" (final: ${msg.is_final})`);
        setTranscript(msg.text);
      });

      wsClient.onError((error) => {
        addLog(`❌ WS Error: ${error.message || JSON.stringify(error)}`);
      });

      // Using ngrok tunnel for eduroam network (device isolation)
      await wsClient.connect('wss://rodrigo-clerklike-shudderingly.ngrok-free.dev/api/v1/ws/voice');
    } catch (error) {
      addLog(`❌ Connection failed: ${error}`);
    }
  };

  const disconnectWebSocket = () => {
    wsClient.close();
    setWsConnected(false);
    addLog('WebSocket closed');
  };

  // Recording controls
  const handleStart = async () => {
    setChunks([]);
    setTranscript('');
    addLog('🎤 Starting recording...');
    await voice.start();
    addLog('✓ Recording started');
  };

  const handleStop = async () => {
    addLog('⏹️ Stopping recording...');
    await voice.stop();
    
    // Send stop message to WebSocket
    if (wsConnected && wsClient.isConnected()) {
      wsClient.sendJSON({
        type: 'stop',
        final_seq: voice.chunkCount,
      });
      addLog(`→ Sent stop message (final_seq: ${voice.chunkCount})`);
    }
    
    const expected = calculateExpectedChunks(voice.duration, 300);
    addLog(`✓ Recording stopped: ${voice.chunkCount} chunks, ${voice.duration}ms`);
    addLog(`  Expected: ~${expected} chunks`);
  };

  const handleReset = () => {
    voice.reset();
    setChunks([]);
    setTranscript('');
    setLogs([]);
    addLog('Reset complete');
  };

  // Calculate stats
  const avgChunkSize = chunks.length > 0 
    ? Math.round(chunks.reduce((sum, c) => sum + c.data.length, 0) / chunks.length)
    : 0;

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-4">
        {/* Header */}
        <Text className="text-2xl font-bold text-gray-900 mb-2">
          Voice Capture Test
        </Text>
        <Text className="text-sm text-gray-600 mb-6">
          Test the useVoiceCapture hook with WebSocket streaming
        </Text>

        {/* Web Platform Warning */}
        {Platform.OS === 'web' && (
          <View className="bg-orange-50 p-4 rounded-lg mb-4 border border-orange-200">
            <Text className="font-semibold text-orange-900 mb-2">⚠️ Web Platform Limitation</Text>
            <Text className="text-sm text-orange-800">
              Voice recording requires native mobile APIs. Please use Expo Go on your phone to test this feature.
            </Text>
          </View>
        )}

        {/* WebSocket Connection */}
        <View className="bg-gray-100 p-4 rounded-lg mb-4">
          <Text className="font-semibold text-gray-900 mb-2">WebSocket</Text>
          <View className="flex-row gap-2 mb-2">
            {!wsConnected ? (
              <Pressable
                onPress={connectWebSocket}
                className="bg-blue-600 px-4 py-2 rounded active:opacity-80"
              >
                <Text className="text-white font-medium">Connect</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={disconnectWebSocket}
                className="bg-red-600 px-4 py-2 rounded active:opacity-80"
              >
                <Text className="text-white font-medium">Disconnect</Text>
              </Pressable>
            )}
          </View>
          <View className="flex-row items-center">
            <View className={`w-3 h-3 rounded-full mr-2 ${wsConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
            <Text className="text-sm text-gray-700">
              {wsConnected ? 'Connected' : 'Disconnected'}
            </Text>
          </View>
        </View>

        {/* Recording Controls */}
        <View className="bg-gray-100 p-4 rounded-lg mb-4">
          <Text className="font-semibold text-gray-900 mb-2">Recording</Text>
          
          <View className="flex-row gap-2 mb-3">
            {!voice.isRecording ? (
              <Pressable
                onPress={handleStart}
                disabled={voice.isRecording}
                className="bg-green-600 px-4 py-2 rounded active:opacity-80 disabled:opacity-50"
              >
                <Text className="text-white font-medium">Start</Text>
              </Pressable>
            ) : (
              <>
                <Pressable
                  onPress={handleStop}
                  className="bg-red-600 px-4 py-2 rounded active:opacity-80"
                >
                  <Text className="text-white font-medium">Stop</Text>
                </Pressable>
                
                {!voice.isPaused ? (
                  <Pressable
                    onPress={voice.pause}
                    className="bg-yellow-600 px-4 py-2 rounded active:opacity-80"
                  >
                    <Text className="text-white font-medium">Pause</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={voice.resume}
                    className="bg-blue-600 px-4 py-2 rounded active:opacity-80"
                  >
                    <Text className="text-white font-medium">Resume</Text>
                  </Pressable>
                )}
              </>
            )}
            
            <Pressable
              onPress={handleReset}
              disabled={voice.isRecording}
              className="bg-gray-600 px-4 py-2 rounded active:opacity-80 disabled:opacity-50"
            >
              <Text className="text-white font-medium">Reset</Text>
            </Pressable>
          </View>

          <View className="flex-row items-center">
            <View className={`w-3 h-3 rounded-full mr-2 ${voice.isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`} />
            <Text className="text-sm text-gray-700">
              {voice.isRecording ? (voice.isPaused ? 'Paused' : 'Recording...') : 'Ready'}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View className="bg-gray-100 p-4 rounded-lg mb-4">
          <Text className="font-semibold text-gray-900 mb-2">Stats</Text>
          <View className="space-y-1">
            <Text className="text-sm text-gray-700">
              Duration: <Text className="font-mono">{(voice.duration / 1000).toFixed(1)}s</Text>
            </Text>
            <Text className="text-sm text-gray-700">
              Chunks: <Text className="font-mono">{voice.chunkCount}</Text>
            </Text>
            <Text className="text-sm text-gray-700">
              Avg Size: <Text className="font-mono">{avgChunkSize} bytes</Text>
            </Text>
            <Text className="text-sm text-gray-700">
              Expected: <Text className="font-mono">~{calculateExpectedChunks(voice.duration, 300)} chunks</Text>
            </Text>
          </View>
        </View>

        {/* Transcript */}
        {transcript && (
          <View className="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200">
            <Text className="font-semibold text-blue-900 mb-2">Transcript</Text>
            <Text className="text-sm text-blue-800">{transcript}</Text>
          </View>
        )}

        {/* Error */}
        {voice.error && (
          <View className="bg-red-50 p-4 rounded-lg mb-4 border border-red-200">
            <Text className="font-semibold text-red-900 mb-2">Error</Text>
            <Text className="text-sm text-red-800">{voice.error.message}</Text>
          </View>
        )}

        {/* Logs */}
        <View className="bg-gray-50 p-4 rounded-lg">
          <Text className="font-semibold text-gray-900 mb-2">Logs</Text>
          <ScrollView className="h-64">
            {logs.map((log, index) => (
              <Text key={index} className="text-xs text-gray-700 font-mono mb-1">
                {log}
              </Text>
            ))}
            {logs.length === 0 && (
              <Text className="text-sm text-gray-500 italic">No logs yet...</Text>
            )}
          </ScrollView>
        </View>

        {/* Instructions */}
        <View className="mt-4 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <Text className="font-semibold text-yellow-900 mb-2">Test Instructions</Text>
          <Text className="text-sm text-yellow-800 mb-2">
            1. Connect to WebSocket (backend must be running)
          </Text>
          <Text className="text-sm text-yellow-800 mb-2">
            2. Start recording and speak for 3-5 seconds
          </Text>
          <Text className="text-sm text-yellow-800 mb-2">
            3. Stop recording
          </Text>
          <Text className="text-sm text-yellow-800">
            4. Verify: ~10-16 chunks for 3-5s recording at 300ms/chunk
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
