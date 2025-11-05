import { useState, useRef } from 'react';
import { Audio } from 'expo-av';

/**
 * Hook for voice recording and capture
 *
 * TODO: Implement audio recording with expo-av
 * TODO: Connect to WebSocket for real-time streaming
 * TODO: Handle transcript updates
 */
export function useVoiceCapture() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recordingRef = useRef<Audio.Recording | null>(null);

  const startRecording = async () => {
    try {
      // TODO: Request permissions
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        console.error('Permission denied');
        return;
      }

      // TODO: Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // TODO: Start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = recording;
      setIsRecording(true);

      // TODO: Connect to WebSocket
      // TODO: Stream audio chunks to backend
    } catch (error) {
      console.error('Failed to start recording', error);
    }
  };

  const stopRecording = async () => {
    try {
      if (!recordingRef.current) return;

      // TODO: Stop recording
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();

      setIsRecording(false);
      recordingRef.current = null;

      // TODO: Send final audio to backend
      // TODO: Close WebSocket
      return uri;
    } catch (error) {
      console.error('Failed to stop recording', error);
    }
  };

  return {
    isRecording,
    transcript,
    startRecording,
    stopRecording,
  };
}
