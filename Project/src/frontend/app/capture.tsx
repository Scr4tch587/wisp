import { View, Text, Pressable } from 'react-native';
import { useState } from 'react';

export default function CaptureScreen() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');

  const handleToggleRecording = () => {
    setIsRecording(!isRecording);
    // TODO: Implement WebSocket connection to backend
    // TODO: Stream audio to backend
    // TODO: Receive real-time transcript
  };

  return (
    <View className="flex-1 bg-white p-4">
      <View className="flex-1 items-center justify-center">
        {isRecording ? (
          <View className="items-center">
            <View className="bg-red-100 p-8 rounded-full mb-4">
              <View className="bg-red-600 w-16 h-16 rounded-lg" />
            </View>
            <Text className="text-red-600 text-lg font-semibold">
              Recording...
            </Text>
          </View>
        ) : (
          <Pressable
            onPress={handleToggleRecording}
            className="bg-blue-600 w-32 h-32 rounded-full items-center justify-center active:opacity-80"
          >
            <Text className="text-white text-5xl">🎤</Text>
          </Pressable>
        )}

        {transcript && (
          <View className="mt-8 p-4 bg-gray-100 rounded-lg w-full">
            <Text className="text-gray-700">{transcript}</Text>
          </View>
        )}
      </View>

      {isRecording && (
        <Pressable
          onPress={handleToggleRecording}
          className="bg-red-600 p-4 rounded-lg items-center active:opacity-80"
        >
          <Text className="text-white font-semibold">
            Stop Recording
          </Text>
        </Pressable>
      )}
    </View>
  );
}
