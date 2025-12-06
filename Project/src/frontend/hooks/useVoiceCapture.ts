/**
 * useVoiceCapture Hook
 * 
 * React hook for recording audio and streaming PCM16LE chunks via WebSocket.
 * Uses Expo AV to record WAV files, then reads and chunks them for streaming.
 * 
 * Features:
 * - Records in PCM16LE format (16kHz, mono)
 * - Chunks audio into ~300ms segments
 * - Base64 encodes each chunk
 * - Supports start/stop/pause/resume
 * - Emits chunks via callback for WebSocket sending
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import {
  extractPCMFromWAV,
  calculateChunkSize,
  getFileSize,
  calculateExpectedChunks,
} from '@/lib/audioUtils';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Audio chunk ready to be sent via WebSocket
 */
export interface AudioChunk {
  type: 'audio';
  seq: number;
  timestamp_ms: number;
  sample_rate: number;
  format: 'pcm16le';
  data: string; // base64-encoded PCM16LE
}

/**
 * Hook configuration options
 */
export interface UseVoiceCaptureOptions {
  /** Sample rate in Hz (default: 16000) */
  sampleRate?: number;
  /** Chunk duration in milliseconds (default: 300) */
  chunkDurationMs?: number;
  /** Callback fired when a new audio chunk is ready */
  onChunk?: (chunk: AudioChunk) => void;
  /** Callback fired when an error occurs */
  onError?: (error: Error) => void;
  /** Enable/disable the hook (default: true) */
  enabled?: boolean;
  /** Enable debug logging (default: false) */
  debug?: boolean;
}

/**
 * Hook return value
 */
export interface UseVoiceCaptureReturn {
  // State
  isRecording: boolean;
  isPaused: boolean;
  duration: number; // milliseconds
  chunkCount: number;
  error: Error | null;
  
  // Controls
  start: () => Promise<void>;
  stop: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  
  // Utilities
  getLastChunk: () => AudioChunk | null;
  reset: () => void;
}

// ============================================================================
// Hook Implementation
// ============================================================================

export function useVoiceCapture(options: UseVoiceCaptureOptions = {}): UseVoiceCaptureReturn {
  const {
    sampleRate = 16000,
    chunkDurationMs = 300,
    onChunk,
    onError,
    enabled = true,
    debug = false,
  } = options;

  // State
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [chunkCount, setChunkCount] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  // Refs
  const recordingRef = useRef<Audio.Recording | null>(null);
  const chunkIntervalRef = useRef<number | null>(null);
  const lastReadPositionRef = useRef(0);
  const sequenceNumberRef = useRef(0);
  const recordingStartTimeRef = useRef(0);
  const lastChunkRef = useRef<AudioChunk | null>(null);
  const recordingUriRef = useRef<string | null>(null);

  /**
   * Debug logging
   */
  const log = useCallback((...args: any[]) => {
    if (debug) {
      console.log('[useVoiceCapture]', ...args);
    }
  }, [debug]);

  /**
   * Handle errors
   */
  const handleError = useCallback((err: Error) => {
    log('Error:', err.message);
    setError(err);
    if (onError) {
      onError(err);
    }
  }, [log, onError]);

  /**
   * Request microphone permissions
   */
  const requestPermissions = useCallback(async (): Promise<boolean> => {
    try {
      log('Requesting microphone permissions...');
      const { status } = await Audio.requestPermissionsAsync();
      
      if (status !== 'granted') {
        throw new Error('Microphone permission denied');
      }
      
      log('✓ Microphone permission granted');
      return true;
    } catch (err) {
      handleError(err as Error);
      return false;
    }
  }, [log, handleError]);

  /**
   * Setup audio mode for recording
   */
  const setupAudioMode = useCallback(async () => {
    try {
      log('Setting up audio mode...');
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        // PlayAndRecord is required for simultaneous recording and playback
        staysActiveInBackground: true,
        interruptionModeIOS: InterruptionModeIOS.DoNotMix,
        shouldDuckAndroid: true,
        interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
        playThroughEarpieceAndroid: false
      });
      log('✓ Audio mode configured');
    } catch (err) {
      handleError(err as Error);
    }
  }, [log, handleError]);

  /**
   * Process audio file and emit chunks
   */
  const processAudioChunks = useCallback(async (force: boolean = false) => {
    if (!recordingUriRef.current || (isPaused && !force)) {
      return;
    }

    try {
      const fileUri = recordingUriRef.current;
      
      // Get current file size
      const fileSize = await getFileSize(fileUri);
      if (!fileSize) {
        log('File not ready yet, skipping chunk');
        return;
      }

      // Calculate how many bytes we've already read
      const lastPosition = lastReadPositionRef.current;
      
      // WAV header is 44 bytes, skip it on first read
      const wavHeaderSize = 44;
      const startPosition = lastPosition === 0 ? wavHeaderSize : lastPosition;
      
      // Only process if there's new data
      if (startPosition >= fileSize) {
        return;
      }

      // Calculate chunk size in bytes (300ms of PCM16LE mono at 16kHz)
      const chunkSizeBytes = calculateChunkSize(chunkDurationMs, sampleRate);
      
      // Read available bytes (up to one chunk)
      const bytesToRead = Math.min(chunkSizeBytes, fileSize - startPosition);
      
      if (!force && bytesToRead < chunkSizeBytes / 2) {
        // Wait for more data (at least half a chunk)
        return;
      }

      // Read chunk from file
      const chunkBase64 = await FileSystem.readAsStringAsync(fileUri, {
        encoding: 'base64',
        position: startPosition,
        length: bytesToRead,
      });

      if (!chunkBase64 || chunkBase64.length === 0) {
        return;
      }

      // Update read position
      lastReadPositionRef.current = startPosition + bytesToRead;

      // Create audio chunk
      const chunk: AudioChunk = {
        type: 'audio',
        seq: sequenceNumberRef.current++,
        timestamp_ms: Date.now(),
        sample_rate: sampleRate,
        format: 'pcm16le',
        data: chunkBase64,
      };

      lastChunkRef.current = chunk;
      setChunkCount(prev => prev + 1);

      log(`✓ Chunk ${chunk.seq}: ${chunk.data.length} bytes (base64), position ${startPosition}-${startPosition + bytesToRead}`);

      // Emit chunk via callback
      if (onChunk) {
        onChunk(chunk);
      }
    } catch (err) {
      log('Error processing chunk:', err);
      // Don't stop recording on individual chunk errors
    }
  }, [isPaused, chunkDurationMs, sampleRate, onChunk, log]);

  /**
   * Start recording
   */
  const start = useCallback(async () => {
    if (!enabled) {
      log('Hook is disabled');
      return;
    }

    // Ensure any previous recording is fully unloaded
    if (recordingRef.current) {
      log('Unloading previous recording before starting new one...');
      try {
        await recordingRef.current.stopAndUnloadAsync();
      } catch (e) {
        // Ignore error if already unloaded
      }
      recordingRef.current = null;
    }

    try {
      log('Starting recording...');
      setError(null);

      // Request permissions
      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        throw new Error('Cannot start recording without microphone permission');
      }

      // Configure recording options
      const recordingOptions: Audio.RecordingOptions = {
        android: {
          extension: '.wav',
          outputFormat: Audio.AndroidOutputFormat.DEFAULT,
          audioEncoder: Audio.AndroidAudioEncoder.DEFAULT,
          sampleRate,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          audioQuality: Audio.IOSAudioQuality.HIGH,
          sampleRate,
          numberOfChannels: 1,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/wav',
          bitsPerSecond: 128000,
        },
      };

      // Create and start recording
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(recordingOptions);
      await recording.startAsync();

      recordingRef.current = recording;
      recordingUriRef.current = recording.getURI();
      recordingStartTimeRef.current = Date.now();
      lastReadPositionRef.current = 0;
      sequenceNumberRef.current = 0;

      setIsRecording(true);
      setIsPaused(false);
      setChunkCount(0);
      setDuration(0);

      log('✓ Recording started, URI:', recordingUriRef.current);

      // Start chunking interval
      chunkIntervalRef.current = setInterval(() => {
        if (!isPaused) {
          processAudioChunks();
          setDuration(Date.now() - recordingStartTimeRef.current);
        }
      }, chunkDurationMs);

    } catch (err) {
      log('Error starting recording:', err);
      handleError(err as Error);
      setIsRecording(false);
    }
  }, [enabled, isPaused, sampleRate, chunkDurationMs, requestPermissions, setupAudioMode, processAudioChunks, log, handleError]);

  /**
   * Stop recording
   */
  const stop = useCallback(async () => {
    try {
      log('Stopping recording...');

      // Clear chunk interval
      if (chunkIntervalRef.current) {
        clearInterval(chunkIntervalRef.current);
        chunkIntervalRef.current = null;
      }

      // Stop recording
      if (recordingRef.current) {
        await recordingRef.current.stopAndUnloadAsync();
        
        // Process any remaining data (force flush)
        await processAudioChunks(true);
        
        recordingRef.current = null; // Clear ref
        
        const finalDuration = Date.now() - recordingStartTimeRef.current;
        log('✓ Recording stopped');
        log(`Total chunks: ${sequenceNumberRef.current}, Duration: ${finalDuration}ms`);
      } else {
        log('No active recording to stop');
      }

      setIsRecording(false);
      setIsPaused(false);

    } catch (err) {
      log('Error stopping recording:', err);
      handleError(err as Error);
    }
  }, [processAudioChunks, log, handleError]);

  /**
   * Pause recording (stops sending chunks but keeps recording)
   */
  const pause = useCallback(() => {
    if (!isRecording || isPaused) {
      return;
    }

    log('Pausing recording...');
    setIsPaused(true);
    log('✓ Recording paused (no chunks will be sent)');
  }, [isRecording, isPaused, log]);

  /**
   * Resume recording (resumes sending chunks)
   */
  const resume = useCallback(() => {
    if (!isRecording || !isPaused) {
      return;
    }

    log('Resuming recording...');
    setIsPaused(false);
    log('✓ Recording resumed');
  }, [isRecording, isPaused, log]);

  /**
   * Get the last emitted chunk
   */
  const getLastChunk = useCallback(() => {
    return lastChunkRef.current;
  }, []);

  /**
   * Reset hook state
   */
  const reset = useCallback(() => {
    log('Resetting hook state...');
    setError(null);
    setChunkCount(0);
    setDuration(0);
    lastChunkRef.current = null;
    sequenceNumberRef.current = 0;
    lastReadPositionRef.current = 0;
    log('✓ Hook state reset');
  }, [log]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (chunkIntervalRef.current) {
        clearInterval(chunkIntervalRef.current);
      }
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(() => {});
      }
    };
  }, []);

  return {
    // State
    isRecording,
    isPaused,
    duration,
    chunkCount,
    error,
    
    // Controls
    start,
    stop,
    pause,
    resume,
    
    // Utilities
    getLastChunk,
    reset,
  };
}
