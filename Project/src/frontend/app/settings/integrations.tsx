import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, CheckIcon } from 'lucide-react-native';

type Integration = {
  id: string;
  name: string;
  description: string;
  badge: string;
  connected: boolean;
};

const INTEGRATIONS: Integration[] = [
  {
    id: 'notion',
    name: 'Notion',
    description: 'Send wisps to your Notion workspace',
    badge: 'N',
    connected: false,
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Share wisps in Slack channels',
    badge: 'S',
    connected: false,
  },
  {
    id: 'google-docs',
    name: 'Google Docs',
    description: 'Export wisps to Google Docs',
    badge: 'G',
    connected: false,
  },
  {
    id: 'linear',
    name: 'Linear',
    description: 'Create Linear issues from wisps',
    badge: 'L',
    connected: false,
  },
  {
    id: 'atlassian',
    name: 'Atlassian (Jira)',
    description: 'Sync tasks with Jira and Confluence projects',
    badge: 'A',
    connected: false,
  },
  {
    id: 'google-suite',
    name: 'Google Workspace',
    description: 'Push notes to Calendar, Drive, and Reminders',
    badge: 'G',
    connected: false,
  },
  {
    id: 'apple-suite',
    name: 'Apple Reminders & Calendar',
    description: 'Send captures to Reminders and Calendar',
    badge: 'AP',
    connected: false,
  },
];

export default function IntegrationsScreen() {
  const router = useRouter();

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
            Integrations
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}>
        {INTEGRATIONS.map((integration) => (
          <View key={integration.id} className="mb-3 bg-card rounded-2xl border border-border p-4">
            <View className="flex-row items-center gap-3 mb-3">
              <View
                className="items-center justify-center rounded-full"
                style={{ width: 48, height: 48, backgroundColor: '#EEF2FF' }}>
                <Text
                  className="text-base font-semibold"
                  style={{ fontFamily: 'Manrope_700Bold', color: '#4B4ACF' }}>
                  {integration.badge}
                </Text>
              </View>
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                  {integration.name}
                </Text>
                <Text
                  className="text-xs"
                  style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                  {integration.description}
                </Text>
              </View>
              {integration.connected && (
                <View className="rounded-full p-1" style={{ backgroundColor: '#D1FAE5' }}>
                  <CheckIcon size={16} color="#059669" />
                </View>
              )}
            </View>
            <Button
              className={`rounded-xl h-10 ${integration.connected ? 'bg-secondary' : 'bg-primary'}`}
              onPress={() => {
                // TODO: Handle connection
              }}>
              <Text
                className="text-sm font-semibold"
                style={{
                  fontFamily: 'Manrope_600SemiBold',
                  color: integration.connected ? '#000000' : '#FFFFFF',
                }}>
                {integration.connected ? 'Disconnect' : 'Connect'}
              </Text>
            </Button>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
