import { Text } from '@/components/ui/text';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronRightIcon,
  BellIcon,
  GlobeIcon,
  ZapIcon,
  MicIcon,
  ShieldIcon,
  InfoIcon,
  ArrowLeftIcon,
} from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

type SettingItem = {
  id: string;
  icon: any;
  label: string;
  description: string;
  screen?: string;
};

type SettingSection = {
  title: string;
  items: SettingItem[];
};

const SETTINGS_SECTIONS: SettingSection[] = [
  {
    title: 'General',
    items: [
      {
        id: 'notifications',
        icon: BellIcon,
        label: 'Notifications',
        description: 'Manage notification preferences',
      },
      {
        id: 'language',
        icon: GlobeIcon,
        label: 'Language & Region',
        description: 'App language and regional settings',
      },
    ],
  },
  {
    title: 'Connections',
    items: [
      {
        id: 'integrations',
        icon: ZapIcon,
        label: 'Integrations',
        description: 'Connect Notion, Slack, Google Docs, and more',
      },
    ],
  },
  {
    title: 'Experience',
    items: [
      {
        id: 'voice',
        icon: MicIcon,
        label: 'Voice & Recording',
        description: 'Voice settings and transcription preferences',
      },
    ],
  },
  {
    title: 'Privacy & Legal',
    items: [
      {
        id: 'privacy',
        icon: ShieldIcon,
        label: 'Privacy & Data',
        description: 'Export data, privacy settings, delete account',
      },
      {
        id: 'about',
        icon: InfoIcon,
        label: 'About',
        description: 'App version, help, feedback, terms of service',
      },
    ],
  },
];

export default function SettingsScreen() {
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
            Settings
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        {SETTINGS_SECTIONS.map((section, sectionIndex) => (
          <View key={section.title} className="pt-4">
            <Text
              className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide"
              style={{ fontFamily: 'Manrope_600SemiBold', color: '#737373' }}>
              {section.title}
            </Text>
            <View className="bg-card rounded-2xl border border-border overflow-hidden">
              {section.items.map((item, itemIndex) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    router.push(`/settings/${item.id}`);
                  }}
                  className="active:bg-secondary"
                  style={{
                    borderTopWidth: itemIndex === 0 ? 0 : 1,
                    borderTopColor: '#F5F5F5',
                  }}>
                  <View className="flex-row items-center gap-3 px-4 py-3.5">
                    <View className="rounded-full p-2" style={{ backgroundColor: '#F5F5F5' }}>
                      <Icon as={item.icon} className="text-foreground" size={18} />
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-sm font-semibold"
                        style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                        {item.label}
                      </Text>
                      <Text
                        className="text-xs"
                        style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                        {item.description}
                      </Text>
                    </View>
                    <ChevronRightIcon size={18} color="#C7C7C7" />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
