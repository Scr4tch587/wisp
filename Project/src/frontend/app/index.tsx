import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-slate-50">
      <View className="flex-1 items-center justify-center px-6">
        <View className="items-center mb-12">
          <Text className="text-6xl font-bold text-slate-900 mb-3">
            Wisp
          </Text>
          <Text className="text-lg text-slate-600 text-center">
            Capture fleeting thoughts before they vanish
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/capture')}
          className="bg-blue-500 w-36 h-36 rounded-full items-center justify-center shadow-lg active:bg-blue-600"
        >
          <Text className="text-6xl">🎤</Text>
        </Pressable>

        <Text className="text-slate-400 mt-8 text-base">
          Tap to start capturing
        </Text>
      </View>

      <View className="pb-8 px-6">
        <Text className="text-center text-slate-400 text-sm">
          Voice-first idea capture powered by AI
        </Text>
      </View>
    </View>
  );
}
