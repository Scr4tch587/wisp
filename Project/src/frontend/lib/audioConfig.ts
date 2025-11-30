import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';

/**
 * Configures the audio session for playback through the speaker, disabling recording.
 * This is typically used when the agent is speaking.
 */
export async function setAudioModeForSpeaking() {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false, // Disable recording to force speaker output on iOS
      playsInSilentModeIOS: true,
      interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      shouldDuckAndroid: true,
      interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
      playThroughEarpieceAndroid: false, // Ensure speaker for Android
      staysActiveInBackground: true, // Keep audio active even if app is in background
    });
    console.log('Audio mode set for speaking (playback via speaker)');
  } catch (error) {
    console.error('Failed to set audio mode for speaking:', error);
  }
}

/**
 * Configures the audio session for recording, which on iOS typically routes to the earpiece.
 * This is used when the user is expected to speak.
 */
export async function setAudioModeForListening() {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true, // Enable recording
      playsInSilentModeIOS: true,
      interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      shouldDuckAndroid: true,
      interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
      playThroughEarpieceAndroid: false, // Still prefer speaker for playback on Android if any, but recording takes precedence.
      staysActiveInBackground: true,
    });
    console.log('Audio mode set for listening (recording enabled)');
  } catch (error) {
    console.error('Failed to set audio mode for listening:', error);
  }
}

/**
 * Initializes the audio session to a default listening state at app startup.
 */
export async function initializeAudioSession() {
  await setAudioModeForListening();
}
