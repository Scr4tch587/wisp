import { useState, useRef, useEffect, useCallback } from 'react';
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';
import TrackPlayer, { Event, State } from 'react-native-track-player';
import { useVoiceCapture } from './useVoiceCapture';
import { WebSocketClient } from '@/lib/websocket';
import { API_BASE_URL } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { setupPlayer, addTrack, resetPlayer } from '@/lib/trackPlayerUtils';
import { savePcmToWav } from '@/lib/audioUtils';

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
  const audioChunkBufferRef = useRef<string[]>([]);
  const isProcessingBufferRef = useRef(false);

  // Initialize WebSocket Client
  if (!wsClientRef.current) {
    wsClientRef.current = new WebSocketClient({
      enableLogging: false, // Set to true for debugging
    });
  }
  const wsClient = wsClientRef.current;

  // Function to process the audio chunk buffer and queue it for playback
  const processAudioBuffer = useCallback(async (force: boolean = false) => {
    const MIN_BATCH_SIZE = 3; // Batch ~1 second of audio before creating a track
    if (isProcessingBufferRef.current) return;
    if (audioChunkBufferRef.current.length === 0) return;
    if (audioChunkBufferRef.current.length < MIN_BATCH_SIZE && !force) return;

    isProcessingBufferRef.current = true;
    
    const chunksToProcess = [...audioChunkBufferRef.current];
    audioChunkBufferRef.current = [];

    try {
      const combinedBinary = chunksToProcess.map(c => atob(c)).join('');
      const combinedBase64 = btoa(combinedBinary);
      const fileUri = await savePcmToWav(combinedBase64, 24000);

      await addTrack(fileUri); // Add the new file to the track player queue
      const state = await TrackPlayer.getPlaybackState();
      if (state.state !== State.Playing) {
        await TrackPlayer.play();
      }
    } catch (error) {
      console.error('Error processing audio buffer for TrackPlayer:', error);
    } finally {
      isProcessingBufferRef.current = false;
    }
  }, []);

  // Setup TrackPlayer and its event listeners
  useEffect(() => {
    setupPlayer();

    const playbackStateListener = TrackPlayer.addEventListener(
      Event.PlaybackState,
      ({ state }) => {
        const speaking = state === State.Playing || state === State.Buffering;
        if (isAgentSpeaking !== speaking) {
          setIsAgentSpeaking(speaking);
        }
      }
    );

    const queueEndedListener = TrackPlayer.addEventListener(
      Event.PlaybackQueueEnded,
      () => {
        setIsAgentSpeaking(false);
      }
    );

    return () => {
      playbackStateListener.remove();
      queueEndedListener.remove();
    };
  }, [isAgentSpeaking]);

  // Configure global Audio Mode for recording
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
      resetPlayer();
    };
  }, []);

  // Voice Capture Hook
  const voice = useVoiceCapture({
    sampleRate: 24000,
    chunkDurationMs: 300,
    debug: false,
    onChunk: (chunk) => {
      if (wsClient.isConnected()) {
        if (isAgentSpeaking) {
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
        setTimeout(() => wsClient.sendJSON({ type: 'ping' }), 1000);
      });

      wsClient.onDisconnected(() => {
        console.log('✗ WebSocket disconnected');
        setIsConnected(false);
      });

      wsClient.onMessage((msg: any) => {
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
        audioChunkBufferRef.current.push(msg.data);
        processAudioBuffer();
      });

      if (typeof wsClient.onAudioEnd === 'function') {
        wsClient.onAudioEnd(() => {
          processAudioBuffer(true);
        });
      }

      wsClient.onError((error: any) => {
        console.error('WebSocket error:', error);
      });

      const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + '/ws/voice';
      
      if (!session?.access_token) {
        console.error('No access token available');
        return;
      }

      await wsClient.connect(wsUrl, session.access_token);
    } catch (error) {
      console.error('Connection failed:', error);
    }
  }, [wsClient, session, processAudioBuffer]);

  // Start Session
  const startSession = useCallback(async () => {
    if (!wsClient.isConnected()) {
      setTranscript([]);
      setLatestWisp(null);
      await resetPlayer();
      audioChunkBufferRef.current = [];
      await connectWebSocket();
    }
    
    await voice.start();
  }, [wsClient, connectWebSocket, voice]);

  // Stop Session (End Interaction)
  const stopSession = useCallback(async () => {
    if (voice.isRecording) {
      await voice.stop();
    }
    wsClient.close();
    await resetPlayer();
    setIsAgentSpeaking(false);
    setIsConnected(false);
  }, [voice, wsClient]);

  // Reset Session (Full Disconnect)
  const resetSession = useCallback(() => {
    voice.reset();
    wsClient.close();
    resetPlayer();
    setTranscript([]);
    setLatestWisp(null);
    setIsConnected(false);
    setIsAgentSpeaking(false);
    audioChunkBufferRef.current = [];
  }, [voice, wsClient]);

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