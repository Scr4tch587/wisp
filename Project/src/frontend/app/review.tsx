import { View, Text, ScrollView, Pressable } from 'react-native';

export default function ReviewScreen() {
  // TODO: Get wisp data from store or route params
  const mockWisp = {
    id: '1',
    transcript: 'Remind me to call mom tomorrow afternoon',
    parsedVersions: [
      {
        title: 'Call mom',
        description: 'Follow up call',
        priority: 'medium',
        deadline: 'Tomorrow 2:00 PM',
        confidence: 0.92,
      },
    ],
  };

  return (
    <ScrollView className="flex-1 bg-white p-4">
      <View className="space-y-4">
        <View className="bg-gray-100 p-4 rounded-lg">
          <Text className="text-gray-600 text-sm mb-2">
            Original Transcript
          </Text>
          <Text className="text-gray-900">
            {mockWisp.transcript}
          </Text>
        </View>

        <View className="bg-white border border-gray-200 p-4 rounded-lg">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-gray-900 font-semibold">
              Parsed Task
            </Text>
            <View className="bg-blue-100 px-3 py-1 rounded-full">
              <Text className="text-blue-600 text-xs">
                {Math.round(mockWisp.parsedVersions[0].confidence * 100)}% confident
              </Text>
            </View>
          </View>

          <View className="space-y-2">
            <View>
              <Text className="text-gray-500 text-xs">Title</Text>
              <Text className="text-gray-900 text-lg font-semibold">
                {mockWisp.parsedVersions[0].title}
              </Text>
            </View>

            <View>
              <Text className="text-gray-500 text-xs">Description</Text>
              <Text className="text-gray-900">
                {mockWisp.parsedVersions[0].description}
              </Text>
            </View>

            <View className="flex-row justify-between">
              <View>
                <Text className="text-gray-500 text-xs">Priority</Text>
                <Text className="text-gray-900 capitalize">
                  {mockWisp.parsedVersions[0].priority}
                </Text>
              </View>
              <View>
                <Text className="text-gray-500 text-xs">Deadline</Text>
                <Text className="text-gray-900">
                  {mockWisp.parsedVersions[0].deadline}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View className="flex-row space-x-3">
          <Pressable className="flex-1 bg-blue-600 p-4 rounded-lg items-center active:opacity-80">
            <Text className="text-white font-semibold">
              Send to Notion
            </Text>
          </Pressable>

          <Pressable className="bg-gray-200 p-4 rounded-lg items-center active:opacity-80">
            <Text>✏️</Text>
          </Pressable>

          <Pressable className="bg-red-100 p-4 rounded-lg items-center active:opacity-80">
            <Text>🗑️</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
