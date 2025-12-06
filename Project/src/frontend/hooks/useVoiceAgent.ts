import { useState, useRef, useEffect, useCallback } from 'react';
import { Audio } from 'expo-av';
import { useVoiceCapture } from './useVoiceCapture';
import { WebSocketClient } from '@/lib/websocket';
import { API_BASE_URL } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { savePcmToWav } from '@/lib/audioUtils';
import { initializeAudioSession, setAudioModeForSpeaking, setAudioModeForListening } from '@/lib/audioConfig';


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

  // Queue for playback
  const audioQueueRef = useRef<string[]>([]);
  const isPlayingRef = useRef(false);
  const preloadedSoundRef = useRef<Audio.Sound | null>(null);

  // Initialize WebSocket Client
  if (!wsClientRef.current) {
    wsClientRef.current = new WebSocketClient({
      enableLogging: false, // Set to true for debugging
    });
  }
  const wsClient = wsClientRef.current;

  // Memoized callbacks for voice capture
  const handleOnChunk = useCallback((chunk: any) => {
    if (wsClientRef.current?.isConnected()) {
      if (isAgentSpeaking) {
        // Agent is speaking, ignore user audio to prevent echo
      } else {
        console.log('[useVoiceAgent] Sending chunk seq:', chunk.seq, 'size:', chunk.data.length); // Added log
        wsClientRef.current.sendJSON(chunk);
      }
    } else {
      console.log('[useVoiceAgent] WebSocket not connected, skipping chunk seq:', chunk.seq); // Added log
    }
  }, [isAgentSpeaking]);

  const handleOnError = useCallback((error: Error) => {
    console.error('Voice capture error:', error);
  }, []);

  // Voice Capture Hook
  const voice = useVoiceCapture({
    sampleRate: 24000,
    chunkDurationMs: 300,
    debug: true, // Enable debug logging to trace chunk generation
    onChunk: handleOnChunk,
    onError: handleOnError,
  });

  // Effect to manage audio mode and recording based on speaking/connection status
  useEffect(() => {
    const { isRecording: voiceIsRecording, start: voiceStart, stop: voiceStop } = voice;

    async function updateAudioModeAndRecording() {
      // If agent is speaking, stop recording and set mode for speaking
      if (isAgentSpeaking) {
        if (voiceIsRecording) {
          await voiceStop();
        }
        await setAudioModeForSpeaking();
      } 
      // If agent is not speaking, and we are connected, enable recording and set mode for listening
      else if (isConnected) { // isConnected implies a session is active
        await setAudioModeForListening();
        if (!voiceIsRecording) {
          await voiceStart();
        }
      }
      // If not connected and not speaking, ensure recording is off and mode is listening (or default)
      else {
          if (voiceIsRecording) {
              await voiceStop();
          }
          await setAudioModeForListening(); // Default to listening mode when idle/disconnected
      }
    }
    updateAudioModeAndRecording();
  }, [isAgentSpeaking, isConnected, voice.isRecording, voice.start, voice.stop]);

  // Function to play the next item in the queue
  const playNextInQueue = useCallback(async () => {
    if (audioQueueRef.current.length === 0 && !preloadedSoundRef.current) {
      isPlayingRef.current = false;
      setIsAgentSpeaking(false);
      return;
    }

    isPlayingRef.current = true;
    setIsAgentSpeaking(true);
    
    let sound: Audio.Sound;
    let fileUri: string | null = null;

    try {
      // Audio mode is now handled by useEffect watching isAgentSpeaking
      // if (voice.isRecording) { await voice.stop(); } // Removed
      // await setAudioModeForSpeaking(); // Removed

      // Use preloaded sound if available
      if (preloadedSoundRef.current) {
        sound = preloadedSoundRef.current;
        preloadedSoundRef.current = null;
        fileUri = audioQueueRef.current.shift()!;
      } else {
        fileUri = audioQueueRef.current.shift()!;
        const result = await Audio.Sound.createAsync({ uri: fileUri });
        sound = result.sound;
      }

      await sound.playAsync();
      
      // Start preloading the NEXT item immediately
      if (audioQueueRef.current.length > 0 && !preloadedSoundRef.current) {
        const nextUri = audioQueueRef.current[0];
        Audio.Sound.createAsync({ uri: nextUri })
          .then(({ sound: nextSound }) => {
            preloadedSoundRef.current = nextSound;
          })
          .catch(e => console.warn('Failed to preload next audio:', e));
      }
      
      sound.setOnPlaybackStatusUpdate(async (status) => {
        if (status.isLoaded && status.didJustFinish) {
          await sound.unloadAsync();
          playNextInQueue();
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      // If error, ensure we clear the preloaded ref if it matches this failure (unlikely but safe)
      preloadedSoundRef.current = null;
      playNextInQueue(); // Try next one even if this fails
    }
  }, [voice]);

  // Function to process the audio chunk buffer and queue it for playback
  const processAudioBuffer = useCallback(async (force: boolean = false) => {
    // Target ~3s of audio at 24kHz 16-bit mono to reduce gaps
    // 24000 Hz * 2 bytes/sample * 3s = 144000 bytes
    // Base64 overhead is ~1.33x, so target ~192000 characters
    const MIN_BUFFER_CHARS = 192000;

    if (isProcessingBufferRef.current) return;
    
    const currentBuffer = audioChunkBufferRef.current;
    if (currentBuffer.length === 0) return;

    // Calculate total size of current buffer
    const currentTotalChars = currentBuffer.reduce((acc, chunk) => acc + chunk.length, 0);

    if (currentTotalChars < MIN_BUFFER_CHARS && !force) return;

    isProcessingBufferRef.current = true;
    
    const chunksToProcess = [...audioChunkBufferRef.current];
    audioChunkBufferRef.current = [];

    try {
      // Concatenate binary data to ensure seamless PCM stream
      let combinedBinary = chunksToProcess.map(c => atob(c)).join('');

      // Ignore very small chunks (< 1000 bytes) as they are likely just noise/overhead
      // and cause player errors
      if (combinedBinary.length < 1000) {
        console.log('Skipping tiny audio chunk:', combinedBinary.length, 'bytes');
        return;
      }

      // Ensure length is even (word-aligned for 16-bit PCM)
      if (combinedBinary.length % 2 !== 0) {
        combinedBinary = combinedBinary.slice(0, -1);
      }

      const combinedBase64 = btoa(combinedBinary);
      
      const fileUri = await savePcmToWav(combinedBase64, 24000);

      // Small delay to allow file system to flush
      await new Promise(resolve => setTimeout(resolve, 50));

      // Verify file integrity before queuing
      const fileInfo = await require('expo-file-system/legacy').getInfoAsync(fileUri);
      if (fileInfo.exists && fileInfo.size > 44) {
        audioQueueRef.current.push(fileUri);
        if (!isPlayingRef.current) {
          playNextInQueue();
        }
      } else {
        console.warn('Skipping empty or invalid audio file:', fileUri);
      }
    } catch (error) {
      console.error('Error processing audio buffer:', error);
      // If we aren't playing anything, ensure we reset state
      if (!isPlayingRef.current) {
        setIsAgentSpeaking(false);
      }
    } finally {
      isProcessingBufferRef.current = false;
      
      // If more data arrived while we were processing, check if we should process again immediately
      if (audioChunkBufferRef.current.length > 0) {
         const newTotalChars = audioChunkBufferRef.current.reduce((acc, chunk) => acc + chunk.length, 0);
         if (newTotalChars >= MIN_BUFFER_CHARS) {
             processAudioBuffer();
         }
      }
    }
  }, [playNextInQueue]); // playNextInQueue is now defined before this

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
    // Ensure we don't have lingering listeners from previous sessions
    wsClient.removeAllListeners();
    
    if (!wsClient.isConnected()) {
      setTranscript([]);
      setLatestWisp(null);
      audioQueueRef.current = [];
      isPlayingRef.current = false;
      audioChunkBufferRef.current = [];
      await connectWebSocket();
    }
    // voice.start() is now managed by the useEffect listening to isAgentSpeaking/isConnected
  }, [wsClient, connectWebSocket]);

  // Stop Session (End Interaction)
  const stopSession = useCallback(async () => {
    if (voice.isRecording) {
      await voice.stop();
    }
    wsClient.close();
    wsClient.removeAllListeners(); // Clear listeners on stop
    audioQueueRef.current = [];
    isPlayingRef.current = false;
    setIsAgentSpeaking(false);
    setIsConnected(false);
  }, [voice, wsClient]);

  // Reset Session (Full Disconnect)
  const resetSession = useCallback(() => {
    voice.reset();
    wsClient.close();
    wsClient.removeAllListeners(); // Clear listeners on reset
    audioQueueRef.current = [];
    isPlayingRef.current = false;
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