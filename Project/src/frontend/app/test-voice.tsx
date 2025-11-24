/**
 * Voice Capture Test Screen
 * 
 * Test component for useVoiceCapture hook.
 * Verifies chunk emission, timing, and integration with WebSocket.
 */

import { View, Text, Pressable, ScrollView, Platform } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { Audio } from 'expo-av';
import { useVoiceCapture, type AudioChunk } from '../hooks/useVoiceCapture';
import { WebSocketClient } from '../lib/websocket';
import { calculateExpectedChunks } from '../lib/audioUtils';
import { GaplessPlayer } from '../lib/GaplessPlayer';

export default function VoiceCaptureTestScreen() {
  // Configure Audio Mode for playback
  useEffect(() => {
    async function configureAudio() {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
        console.log('✅ Audio mode configured for playback');
      } catch (e) {
        console.warn('❌ Failed to configure audio mode:', e);
      }
    }
    configureAudio();
  }, []);

  const [chunks, setChunks] = useState<AudioChunk[]>([]);
  const [wsConnected, setWsConnected] = useState(false);
  
  // Initialize WebSocket client inside component with useRef
  const wsClientRef = useRef<WebSocketClient | null>(null);
  if (!wsClientRef.current) {
    wsClientRef.current = new WebSocketClient({
      enableLogging: false,
    });
  }
  const wsClient = wsClientRef.current;

  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);

  // Initialize GaplessPlayer
  const playerRef = useRef<GaplessPlayer | null>(null);
  if (!playerRef.current) {
    // Use batch size 10 (~3 seconds) to minimize gaps between chunks
    playerRef.current = new GaplessPlayer(24000, 10, (msg) => {
        // if (typeof addLog === 'function') {
        //     addLog(msg);
        // } else {
        //     console.log(`[GaplessPlayer Pre-Init] ${msg}`);
        // }
    });
    
    // Track when agent is speaking to prevent echo
    playerRef.current.onIsPlayingChange = (isPlaying) => {
        console.log(`🔊 Agent speaking status changed: ${isPlaying}`);
        setIsAgentSpeaking(isPlaying);
    };
  }
  const player = playerRef.current;
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsClient.isConnected()) {
        wsClient.close();
      }
      player.reset();
    };
  }, []);
  const [transcript, setTranscript] = useState<Array<{role: 'user' | 'agent', text: string, isFinal?: boolean}>>([]);
  const [wisp, setWisp] = useState<any>(null);
  const [logs, setLogs] = useState<string[]>([]);
  
  // Add log message
  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev].slice(0, 50));
    
    // Log to terminal (using warn for visibility), but filter out high-frequency audio chunk logs
    if (!message.includes('Chunk') && !message.includes('Received audio chunk')) {
        console.warn(`📱 [APP] ${message}`);
    }
  };

  // Debug transcript state
  useEffect(() => {
    if (transcript.length > 0) {
        const lastMsg = transcript[transcript.length - 1];
        console.warn(`📜 [TRANSCRIPT] ${lastMsg.role}: ${lastMsg.text.substring(0, 100)}${lastMsg.text.length > 100 ? '...' : ''} (Final: ${lastMsg.isFinal})`);
    }
  }, [transcript]);

  // Voice capture hook
  const voice = useVoiceCapture({
    sampleRate: 24000, // OpenAI Realtime API expects 24kHz
    chunkDurationMs: 300,
    debug: true,
    onChunk: (chunk) => {
      // addLog(`Chunk ${chunk.seq}: ${chunk.data.length} bytes (base64)`);
      setChunks(prev => [...prev, chunk]);
      
      // Send to WebSocket if connected
      // IMPORTANT: Don't send audio while agent is speaking to prevent echo/interruption
      if (wsConnected && wsClient.isConnected()) {
        if (playerRef.current && (playerRef.current as any).isPlaying) {
             // Check internal state directly if possible, or use the state we tracked
             // Using ref to avoid closure staleness
             // addLog(`🔇 Ignored chunk ${chunk.seq} (Agent speaking)`);
        } else {
             wsClient.sendJSON(chunk);
             // addLog(`→ Sent chunk ${chunk.seq} to WebSocket`);
        }
      }
    },
    onError: (error) => {
      addLog(`❌ Error: ${error.message}`);
    },
  });

  // WebSocket connection
  const connectWebSocket = async () => {
    try {
      // addLog('Connecting to WebSocket...');
      
      wsClient.onConnected((sessionId) => {
        // addLog(`✓ WebSocket connected: ${sessionId}`);
        setWsConnected(true);
        
        // Send a test message to verify bidirectional communication
        setTimeout(() => {
          // addLog('→ Sending test ping message...');
          wsClient.sendJSON({ type: 'ping', test: true });
        }, 1000);
      });

      wsClient.onDisconnected(() => {
        // addLog('✗ WebSocket disconnected');
        setWsConnected(false);
      });

      // Handle streaming transcripts
      wsClient.onMessage((msg) => {
        if (msg.type === 'transcript' || msg.type === 'transcript_delta') {
             console.log('📨 [APP] Transcript msg:', JSON.stringify(msg));
        }

        if (msg.type === 'transcript_delta') {
            // Log agent deltas to see if they are arriving
            if (msg.role === 'agent') {
                console.log('🤖 Agent delta:', msg.text);
            }
            
            setTranscript(prev => {
                const last = prev[prev.length - 1];
                const role = msg.role || 'user';
                
                // If last message is from same role and not final, append
                if (last && last.role === role && !last.isFinal) {
                    return [...prev.slice(0, -1), { ...last, text: last.text + msg.text }];
                }
                // Otherwise add new
                return [...prev, { role: role, text: msg.text, isFinal: false }];
            });
        }
      });

      wsClient.onTranscript((msg) => {
        // addLog(`📝 Transcript (${msg.role}): "${msg.text}" (final: ${msg.is_final})`);
        setTranscript(prev => {
            const last = prev[prev.length - 1];
            const role = msg.role || 'user';
            
            // If we have a pending message from this role, replace it with the final one
            if (last && last.role === role && !last.isFinal) {
                    return [...prev.slice(0, -1), { role: role, text: msg.text, isFinal: true }];
            }
            return [...prev, { role: role, text: msg.text, isFinal: true }];
        });
      });

      // Debug: Log transcript state changes
      // useEffect(() => {
      //   console.log('Transcript State Updated:', transcript);
      // }, [transcript]);
      
      wsClient.onWispCreated((newWisp) => {
        const title = newWisp.parsed_versions?.[0]?.title || 'Untitled';
        // addLog(`✨ Wisp Created: ${title}`);
        setWisp(newWisp);
      });

      wsClient.onParsedVersionUpdated((updatedPv) => {
        // addLog(`✨ Wisp Updated: ${updatedPv.title || 'Details changed'}`);
        setWisp((prevWisp: any) => {
            if (!prevWisp) return null;
            
            // Create a deep copy of the previous wisp
            const newWisp = { ...prevWisp };
            
            // Update the matching parsed version in the list
            if (newWisp.parsed_versions) {
                newWisp.parsed_versions = newWisp.parsed_versions.map((pv: any) => {
                    // If IDs match (or if we just assume the first one for this single-wisp flow)
                    if (pv.id === updatedPv.id || newWisp.parsed_versions.length === 1) {
                        return { ...pv, ...updatedPv };
                    }
                    return pv;
                });
            }
            return newWisp;
        });
      });

      wsClient.onAudio((msg) => {
        // addLog(`🔊 Received audio chunk: ${msg.data.length} bytes`);
        player.addChunk(msg.data);
      });

      // Check if method exists (handles Fast Refresh edge cases where instance is stale)
      if (typeof wsClient.onAudioEnd === 'function') {
        wsClient.onAudioEnd(() => {
          // addLog('🔊 Audio stream ended, flushing player');
          player.flush();
        });
      } else {
        console.warn('wsClient.onAudioEnd is undefined. A full app reload may be required.');
      }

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
    // addLog('WebSocket closed');
  };

  // Recording controls
  const handleStart = async () => {
    // addLog('🎤 Starting Recording...');
    
    // Only reset state if we're starting a fresh session (not connected)
    if (!wsClient.isConnected()) {
        setChunks([]);
        setTranscript([]);
        setWisp(null);
        player.reset();
        await connectWebSocket();
    } else {
        // If already connected, just clear the chunks for the new utterance
        setChunks([]);
    }

    await voice.start();
  };

  const handleStop = async () => {
    // addLog('🛑 Stopping Recording...');
    
    if (voice.isRecording) {
        await voice.stop();
    }
    
    // In VAD mode, "Stop" means "Stop Listening" (mute mic)
    // We do NOT disconnect, so the agent can finish speaking.
    // The user can manually "End Session" if they want to disconnect.
    // addLog('✓ Recording Stopped (Session Active)');
  };

  const handleReset = () => {
    // addLog('🔄 Resetting local state...');
    voice.reset();
    setChunks([]);
    setTranscript([]);
    setWisp(null);
    setLogs([]);
    player.reset();
  };

  const handleResetContext = () => {
    // addLog('🔄 Resetting context...');
    if (wsConnected && wsClient.isConnected()) {
      wsClient.sendReset();
    }
    handleReset();
  };

  const handleEndSession = async () => {
    // addLog('🛑 Ending session...');
    if (voice.isRecording) {
      await voice.stop();
    }
    disconnectWebSocket();
    handleReset();
    // addLog('✓ Session ended');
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

        {/* PTT Controls */}
        <View className="bg-gray-100 p-4 rounded-lg mb-4">
          <Text className="font-semibold text-gray-900 mb-2">Session Control</Text>
          
          <View className="items-center justify-center py-4">
            <Pressable
              onPress={voice.isRecording ? handleStop : handleStart}
              disabled={!wsConnected}
              className={`w-32 h-32 rounded-full items-center justify-center border-4 ${
                voice.isRecording 
                  ? 'bg-red-500 border-red-600' 
                  : wsConnected 
                    ? 'bg-blue-500 border-blue-600' 
                    : 'bg-gray-400 border-gray-500'
              }`}
              style={({ pressed }) => ({
                transform: [{ scale: pressed ? 0.95 : 1 }]
              })}
            >
              <Text className="text-white font-bold text-lg text-center">
                {voice.isRecording ? 'STOP\nSESSION' : 'START\nSESSION'}
              </Text>
            </Pressable>
          </View>

          <View className="flex-row justify-between mt-4">
             <Pressable
              onPress={handleResetContext}
              className="bg-gray-600 px-4 py-2 rounded active:opacity-80 flex-1 mr-2"
            >
              <Text className="text-white font-medium text-center">Reset Context</Text>
            </Pressable>
            
            <Pressable
              onPress={handleEndSession}
              className="bg-red-800 px-4 py-2 rounded active:opacity-80 flex-1 ml-2"
            >
              <Text className="text-white font-medium text-center">End Session</Text>
            </Pressable>
          </View>

          <View className="flex-row items-center mt-4 justify-center">
            <View className={`w-3 h-3 rounded-full mr-2 ${voice.isRecording ? 'bg-red-500' : 'bg-gray-400'}`} />
            <Text className="text-sm text-gray-700">
              {voice.isRecording ? 'Listening (Auto-Detect)...' : 'Ready'}
            </Text>
          </View>
        </View>

        {/* Wisp Preview */}
        {wisp && (
            <View className="bg-purple-50 p-4 rounded-lg mb-4 border border-purple-200">
                <Text className="font-semibold text-purple-900 mb-2">Live Wisp Preview</Text>
                <View className="bg-white p-3 rounded border border-purple-100">
                    {(() => {
                        // Extract primary version (first one)
                        const primaryVersion = wisp.parsed_versions?.[0] || {};
                        return (
                            <>
                                <Text className="font-bold text-lg text-gray-900">{primaryVersion.title || 'Untitled Wisp'}</Text>
                                <Text className="text-sm text-gray-600 mt-1">{primaryVersion.description || 'No description'}</Text>
                                <View className="flex-row mt-2 gap-2 flex-wrap">
                                    <View className="bg-gray-100 px-2 py-1 rounded">
                                        <Text className="text-xs text-gray-600">Priority: {primaryVersion.priority || 'medium'}</Text>
                                    </View>
                                    <View className="bg-gray-100 px-2 py-1 rounded">
                                        <Text className="text-xs text-gray-600">
                                            Deadline: {primaryVersion.deadline ? (() => {
                                                // Parse ISO string manually to avoid timezone issues
                                                // Expected format: YYYY-MM-DDTHH:mm:ss
                                                const date = new Date(primaryVersion.deadline);
                                                // If the date is valid, format it nicely
                                                if (!isNaN(date.getTime())) {
                                                    return date.toLocaleString(undefined, {
                                                        weekday: 'short',
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: 'numeric',
                                                        minute: '2-digit'
                                                    });
                                                }
                                                return primaryVersion.deadline;
                                            })() : 'None'}
                                        </Text>
                                    </View>
                                    <View className="bg-gray-100 px-2 py-1 rounded">
                                        <Text className="text-xs text-gray-600">Confidence: {primaryVersion.confidence ? Math.round(primaryVersion.confidence * 100) : 0}%</Text>
                                    </View>
                                </View>
                            </>
                        );
                    })()}
                </View>
            </View>
        )}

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
        <View className="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200 h-96">
            <Text className="font-semibold text-blue-900 mb-2">Transcript ({transcript.length} items)</Text>
            {transcript.length > 0 ? (
                <ScrollView className="flex-1">
                    {transcript.map((msg, idx) => (
                        <View key={idx} className={`mb-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <View className={`p-3 rounded-lg max-w-[85%] ${msg.role === 'user' ? 'bg-blue-200' : 'bg-white border border-gray-200'}`}>
                                <Text className="text-xs font-bold text-gray-600 mb-1">{msg.role === 'user' ? 'You' : 'Wisp'}</Text>
                                <Text className="text-base text-gray-800 leading-5">{msg.text}</Text>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            ) : (
                <Text className="text-sm text-gray-500 italic">Waiting for speech...</Text>
            )}
        </View>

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
