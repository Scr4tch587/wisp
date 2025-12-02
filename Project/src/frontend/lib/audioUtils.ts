/**
 * Audio Utilities for Voice Capture
 * 
 * Handles PCM16LE audio conversion, chunking, and encoding for WebSocket streaming.
 * Supports reading WAV files and extracting raw PCM data.
 */

import * as FileSystem from 'expo-file-system/legacy';
import { Audio } from 'expo-av';

/**
 * Read WAV file and extract PCM16LE audio data
 * 
 * WAV file structure:
 * - RIFF header (12 bytes)
 * - fmt chunk (24+ bytes)
 * - data chunk header (8 bytes)
 * - PCM data (rest of file)
 * 
 * @param fileUri - URI of the WAV file
 * @returns Base64-encoded PCM16LE data (without WAV headers)
 */
export async function extractPCMFromWAV(fileUri: string): Promise<string> {
  try {
    // Read the entire file as base64
    const base64Audio = await FileSystem.readAsStringAsync(fileUri, {
      encoding: 'base64',
    });
    
    // Convert base64 to array buffer for header parsing
    const audioData = base64ToArrayBuffer(base64Audio);
    const view = new DataView(audioData);
    
    // Verify RIFF header
    const riffHeader = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
    if (riffHeader !== 'RIFF') {
      throw new Error('Invalid WAV file: Missing RIFF header');
    }
    
    // Verify WAVE format
    const waveHeader = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
    if (waveHeader !== 'WAVE') {
      throw new Error('Invalid WAV file: Missing WAVE header');
    }
    
    // Find data chunk (skip fmt and other chunks)
    let offset = 12; // After RIFF header
    let dataChunkOffset = -1;
    let dataChunkSize = 0;
    
    while (offset < audioData.byteLength - 8) {
      const chunkId = String.fromCharCode(
        view.getUint8(offset),
        view.getUint8(offset + 1),
        view.getUint8(offset + 2),
        view.getUint8(offset + 3)
      );
      const chunkSize = view.getUint32(offset + 4, true); // Little-endian
      
      if (chunkId === 'data') {
        dataChunkOffset = offset + 8;
        dataChunkSize = chunkSize;
        break;
      }
      
      offset += 8 + chunkSize;
    }
    
    if (dataChunkOffset === -1) {
      throw new Error('Invalid WAV file: No data chunk found');
    }
    
    // Extract PCM data (skip WAV headers)
    const pcmData = audioData.slice(dataChunkOffset, dataChunkOffset + dataChunkSize);
    
    // Convert back to base64
    return arrayBufferToBase64(pcmData);
  } catch (error) {
    console.error('Error extracting PCM from WAV:', error);
    throw error;
  }
}

/**
 * Chunk base64-encoded PCM data into smaller pieces
 * 
 * At 16kHz, 16-bit mono:
 * - 300ms = 4800 samples × 2 bytes/sample = 9600 bytes
 * 
 * @param base64PCM - Base64-encoded PCM16LE data
 * @param chunkSizeBytes - Size of each chunk in bytes (default: 9600 for 300ms at 16kHz)
 * @returns Array of base64-encoded chunks
 */
export function chunkPCMData(base64PCM: string, chunkSizeBytes: number = 9600): string[] {
  // Decode base64 to get actual byte size
  const binaryData = atob(base64PCM);
  const totalBytes = binaryData.length;
  
  const chunks: string[] = [];
  let offset = 0;
  
  while (offset < totalBytes) {
    const chunkSize = Math.min(chunkSizeBytes, totalBytes - offset);
    const chunkData = binaryData.slice(offset, offset + chunkSize);
    
    // Re-encode chunk to base64
    chunks.push(btoa(chunkData));
    
    offset += chunkSize;
  }
  
  return chunks;
}

/**
 * Calculate number of bytes for a given duration at specified sample rate (16-bit mono)
 * 
 * @param durationMs - Duration in milliseconds
 * @param sampleRate - Sample rate in Hz (default: 16000)
 * @returns Number of bytes
 */
export function calculateChunkSize(durationMs: number, sampleRate: number = 16000): number {
  const bytesPerSample = 2; // 16-bit = 2 bytes
  const samples = (sampleRate * durationMs) / 1000;
  return Math.floor(samples * bytesPerSample);
}

/**
 * Validate if base64 string is valid PCM16LE data
 * 
 * @param base64Data - Base64-encoded data
 * @returns True if valid
 */
export function isValidPCMData(base64Data: string): boolean {
  try {
    if (!base64Data || base64Data.length === 0) {
      return false;
    }
    
    // Try to decode
    const decoded = atob(base64Data);
    
    // PCM16LE data should be even number of bytes (2 bytes per sample)
    if (decoded.length % 2 !== 0) {
      return false;
    }
    
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Generate silent PCM16LE chunk (zeros)
 * Useful for testing or padding
 * 
 * @param durationMs - Duration in milliseconds
 * @returns Base64-encoded silent PCM data
 */
export function generateSilentChunk(durationMs: number): string {
  const byteCount = calculateChunkSize(durationMs);
  const silentData = new Uint8Array(byteCount).fill(0);
  return arrayBufferToBase64(silentData.buffer);
}

/**
 * Create a WAV header for PCM data
 * 
 * @param dataLength - Length of the PCM data in bytes
 * @param sampleRate - Sample rate in Hz (default: 24000)
 * @param numChannels - Number of channels (default: 1)
 * @param bitsPerSample - Bits per sample (default: 16)
 * @returns Base64-encoded WAV header
 */
export function createWavHeader(
  dataLength: number,
  sampleRate: number = 24000,
  numChannels: number = 1,
  bitsPerSample: number = 16
): string {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  // RIFF chunk descriptor
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true); // ChunkSize
  writeString(view, 8, 'WAVE');

  // fmt sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // SubChunk1Size (16 for PCM)
  view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
  view.setUint16(22, numChannels, true); // NumChannels
  view.setUint32(24, sampleRate, true); // SampleRate
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true); // ByteRate
  view.setUint16(32, numChannels * (bitsPerSample / 8), true); // BlockAlign
  view.setUint16(34, bitsPerSample, true); // BitsPerSample

  // data sub-chunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true); // SubChunk2Size

  return arrayBufferToBase64(header);
}

/**
 * Play PCM16LE audio data by wrapping it in a WAV container
 * Returns a promise that resolves when playback finishes
 * 
 * @param pcmBase64 - Base64-encoded PCM16LE data
 * @param sampleRate - Sample rate in Hz (default: 24000)
 */
export async function playPCM16(pcmBase64: string, sampleRate: number = 24000): Promise<void> {
  return new Promise(async (resolve, reject) => {
    try {
      const binaryData = atob(pcmBase64);
      const dataLength = binaryData.length;
      
      const headerBase64 = createWavHeader(dataLength, sampleRate);
      const headerBinary = atob(headerBase64);
      const wavBase64 = btoa(headerBinary + binaryData);
      
      const fileUri = FileSystem.cacheDirectory + `temp_audio_${Date.now()}_${Math.random().toString(36).substring(7)}.wav`;
      
      await FileSystem.writeAsStringAsync(fileUri, wavBase64, {
        encoding: 'base64',
      });
      
      const { sound } = await Audio.Sound.createAsync(
        { uri: fileUri },
        { shouldPlay: true }
      );
      
      sound.setOnPlaybackStatusUpdate(async (status) => {
        if (status.isLoaded && status.didJustFinish) {
          await sound.unloadAsync();
          await FileSystem.deleteAsync(fileUri, { idempotent: true });
          resolve();
        }
      });
    } catch (error) {
      console.error('Error playing PCM audio:', error);
      reject(error);
    }
  });
}

/**
 * Save PCM16LE audio data to a WAV file
 * Returns the file URI
 * 
 * @param pcmBase64 - Base64-encoded PCM16LE data
 * @param sampleRate - Sample rate in Hz (default: 24000)
 */
export async function savePcmToWav(pcmBase64: string, sampleRate: number = 24000): Promise<string> {
  const binaryData = atob(pcmBase64);
  const dataLength = binaryData.length;
  
  const headerBase64 = createWavHeader(dataLength, sampleRate);
  const headerBinary = atob(headerBase64);
  const wavBase64 = btoa(headerBinary + binaryData);
  
  const fileUri = FileSystem.cacheDirectory + `temp_audio_${Date.now()}_${Math.random().toString(36).substring(7)}.wav`;
  
  await FileSystem.writeAsStringAsync(fileUri, wavBase64, {
    encoding: 'base64',
  });
  
  return fileUri;
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Convert base64 string to ArrayBuffer
 */
function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Convert ArrayBuffer to base64 string
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Get file size in bytes
 */
export async function getFileSize(fileUri: string): Promise<number> {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    return fileInfo.exists && 'size' in fileInfo ? fileInfo.size : 0;
  } catch (error) {
    console.error('Error getting file size:', error);
    return 0;
  }
}

/**
 * Calculate expected number of chunks for a given duration
 * Useful for testing
 * 
 * @param durationMs - Total duration in milliseconds
 * @param chunkDurationMs - Duration of each chunk in milliseconds
 * @returns Expected number of chunks
 */
export function calculateExpectedChunks(durationMs: number, chunkDurationMs: number = 300): number {
  return Math.ceil(durationMs / chunkDurationMs);
}
