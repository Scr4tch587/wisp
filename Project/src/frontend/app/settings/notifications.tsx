import { Text } from '@/components/ui/text';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView, Pressable, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon } from 'lucide-react-native';

type ChannelKey = 'push' | 'email' | 'sms';

const CHANNEL_CONFIG: Record<ChannelKey, { label: string; description: string }> = {
  push: {
    label: 'Push Notifications',
    description: 'Product updates, reminders, and mention alerts.',
  },
  email: {
    label: 'Email',
    description: 'Daily summaries and activity reports.',
  },
  sms: {
    label: 'SMS',
    description: 'Urgent reminders sent to your phone number.',
  },
};

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const [channels, setChannels] = React.useState<Record<ChannelKey, boolean>>({
    push: true,
    email: true,
    sms: false,
  });

  return (
    <View className="flex-1" style={{ backgroundColor: '#FFFFFF' }}>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView edges={['top']} style={{ backgroundColor: '#FFFFFF' }}>
        <View className="flex-row items-center border-b border-border px-4 py-3">
          <Pressable
            onPress={() => router.back()}
            className="rounded-lg p-1.5 active:bg-secondary">
            <ArrowLeftIcon size={22} color="#000000" />
          </Pressable>
          <Text
            className="flex-1 text-center text-lg font-semibold"
            style={{ fontFamily: 'Manrope_600SemiBold', marginRight: 40 }}>
            Notifications
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}>
        {Object.entries(CHANNEL_CONFIG).map(([key, config]) => (
          <View key={key} className="mb-3 rounded-2xl border border-border bg-card p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text
                  className="text-base font-semibold"
                  style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                  {config.label}
                </Text>
                <Text
                  className="mt-1 text-xs"
                  style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                  {config.description}
                </Text>
              </View>
              <Switch
                value={channels[key as ChannelKey]}
                onValueChange={(value) =>
                  setChannels((prev) => ({
                    ...prev,
                    [key]: value,
                  }))
                }
              />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
