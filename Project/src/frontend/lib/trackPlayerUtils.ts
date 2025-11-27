import TrackPlayer, { AppKilledPlaybackBehavior, Capability, RepeatMode } from 'react-native-track-player';
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';

let isSetup = false;

export async function setupPlayer() {
  if (isSetup) return;

  try {
    // Configure Expo AV first to set internal flags
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      shouldDuckAndroid: true,
      interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
      playThroughEarpieceAndroid: false,
    });

    // Configure TrackPlayer to enforce speaker output
    await TrackPlayer.setupPlayer({
      iosCategory: 'playAndRecord',
      iosCategoryMode: 'default',
      iosCategoryOptions: [
        'allowBluetooth',
        'allowBluetoothA2DP',
        'allowAirPlay',
        'defaultToSpeaker',
      ],
    });
    await TrackPlayer.updateOptions({
      android: {
        appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
      },
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.Stop,
      ],
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
      ],
    });
    isSetup = true;
    console.log('TrackPlayer setup complete');
  } catch (error) {
    console.error('Error setting up TrackPlayer:', error);
  }
}

export async function addTrack(url: string, title: string = 'Voice Response') {
  await TrackPlayer.add({
    id: Math.random().toString(36).substring(7),
    url: url,
    title: title,
    artist: 'Wisp AI',
  });
}

export async function play() {
  await TrackPlayer.play();
}

export async function pause() {
  await TrackPlayer.pause();
}

export async function resetPlayer() {
  await TrackPlayer.reset();
}

export async function getQueue() {
  return await TrackPlayer.getQueue();
}
