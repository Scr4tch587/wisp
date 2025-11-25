import { useState, useRef, useEffect, useCallback } from 'react';
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';
import { useVoiceCapture } from './useVoiceCapture';
import { WebSocketClient } from '@/lib/websocket';
import { GaplessPlayer } from '@/lib/GaplessPlayer';
import { API_BASE_URL } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export interface TranscriptItem {
  role: 'user' | 'agent';
  text: string;
  isFinal?: boolean;
}

export interface UseVoiceAgentReturn {
  isListening: boolean;
  isAgentSpeaking: boolean;
  isConnected: boolean;
  transcript: TranscriptItem[];
  latestWisp: any | null;
  startSession: () => Promise<void>;
  stopSession: () => Promise<void>;
  resetSession: () => void;
}

export function useVoiceAgent(): UseVoiceAgentReturn {
  // State
  const { session } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [latestWisp, setLatestWisp] = useState<any>(null);

  // Refs
  const wsClientRef = useRef<WebSocketClient | null>(null);
  const playerRef = useRef<GaplessPlayer | null>(null);

  // Initialize WebSocket Client
  if (!wsClientRef.current) {
    wsClientRef.current = new WebSocketClient({
      enableLogging: false, // Set to true for debugging
    });
  }
  const wsClient = wsClientRef.current;

  // Initialize GaplessPlayer
  if (!playerRef.current) {
    // Use batch size 10 (~3 seconds) to minimize gaps between chunks
    playerRef.current = new GaplessPlayer(24000, 10, (msg: string) => {
      // console.log(`[GaplessPlayer] ${msg}`);
    });
    
    playerRef.current.onIsPlayingChange = (isPlaying: boolean) => {
      console.log(`🔊 Agent speaking status changed: ${isPlaying}`);
      setIsAgentSpeaking(isPlaying);
    };
  }
  const player = playerRef.current;

  // Configure Audio Mode
  useEffect(() => {
    async function configureAudio() {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          interruptionModeIOS: InterruptionModeIOS.DoNotMix,
          shouldDuckAndroid: true,
          interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
          playThroughEarpieceAndroid: false,
        });
      } catch (e) {
        console.warn('❌ Failed to configure audio mode:', e);
      }
    }
    configureAudio();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsClient.isConnected()) {
        wsClient.close();
      }
      player.reset();
    };
  }, []);

  // Voice Capture Hook
  const voice = useVoiceCapture({
    sampleRate: 24000,
    chunkDurationMs: 300,
    debug: false,
    onChunk: (chunk) => {
      // Only send audio if connected and agent is NOT speaking
      if (wsClient.isConnected()) {
        if (player.isPlaying) {
          // Agent is speaking, ignore user audio to prevent echo
        } else {
          wsClient.sendJSON(chunk);
        }
      }
    },
    onError: (error) => {
      console.error('Voice capture error:', error);
    },
  });

  // Connect WebSocket
  const connectWebSocket = useCallback(async () => {
    try {
      // Setup Event Handlers
      wsClient.onConnected((sessionId: string) => {
        console.log(`✓ WebSocket connected: ${sessionId}`);
        setIsConnected(true);
        // Send ping to verify
        setTimeout(() => wsClient.sendJSON({ type: 'ping' }), 1000);
      });

      wsClient.onDisconnected(() => {
        console.log('✗ WebSocket disconnected');
        setIsConnected(false);
      });

      wsClient.onMessage((msg: any) => {
        // Handle transcript deltas
        if (msg.type === 'transcript_delta') {
          setTranscript(prev => {
            const last = prev[prev.length - 1];
            const role = msg.role || 'user';
            
            if (last && last.role === role && !last.isFinal) {
              return [...prev.slice(0, -1), { ...last, text: last.text + msg.text }];
            }
            return [...prev, { role: role, text: msg.text, isFinal: false }];
          });
        }
      });

      wsClient.onTranscript((msg: any) => {
        setTranscript(prev => {
          const last = prev[prev.length - 1];
          const role = msg.role || 'user';
          
          if (last && last.role === role && !last.isFinal) {
            return [...prev.slice(0, -1), { role: role, text: msg.text, isFinal: true }];
          }
          return [...prev, { role: role, text: msg.text, isFinal: true }];
        });
      });

      wsClient.onWispCreated((newWisp: any) => {
        console.log('✨ Wisp Created:', newWisp.id);
        setLatestWisp(newWisp);
      });

      wsClient.onParsedVersionUpdated((updatedPv: any) => {
        setLatestWisp((prevWisp: any) => {
          if (!prevWisp) return null;
          const newWisp = { ...prevWisp };
          if (newWisp.parsed_versions) {
            newWisp.parsed_versions = newWisp.parsed_versions.map((pv: any) => {
              if (pv.id === updatedPv.id || newWisp.parsed_versions.length === 1) {
                return { ...pv, ...updatedPv };
              }
              return pv;
            });
          }
          return newWisp;
        });
      });

      wsClient.onAudio((msg: any) => {
        player.addChunk(msg.data);
      });

      if (typeof wsClient.onAudioEnd === 'function') {
        wsClient.onAudioEnd(() => {
          player.flush();
        });
      }

      wsClient.onError((error: any) => {
        console.error('WebSocket error:', error);
      });

      // Determine WebSocket URL from API_BASE_URL
      // Replace http/https with ws/wss
      const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + '/ws/voice';
      
      if (!session?.access_token) {
        console.error('No access token available');
        return;
      }

      await wsClient.connect(wsUrl, session.access_token);
    } catch (error) {
      console.error('Connection failed:', error);
    }
  }, [wsClient, player, session]);

  // Start Session
  const startSession = useCallback(async () => {
    // If not connected, connect first
    if (!wsClient.isConnected()) {
      setTranscript([]);
      setLatestWisp(null);
      player.reset();
      await connectWebSocket();
    }
    
    // Start recording
    await voice.start();
  }, [wsClient, connectWebSocket, voice, player]);

  // Stop Session (End Interaction)
  const stopSession = useCallback(async () => {
    if (voice.isRecording) {
      await voice.stop();
    }
    // Fully disconnect to end the interaction
    wsClient.close();
    player.reset();
    setIsConnected(false);
    setIsAgentSpeaking(false);
  }, [voice, wsClient, player]);

  // Reset Session (Full Disconnect)
  const resetSession = useCallback(() => {
    voice.reset();
    wsClient.close();
    player.reset();
    setTranscript([]);
    setLatestWisp(null);
    setIsConnected(false);
  }, [voice, wsClient, player]);

  return {
    isListening: voice.isRecording,
    isAgentSpeaking,
    isConnected,
    transcript,
    latestWisp,
    startSession,
    stopSession,
    resetSession,
  };
}
