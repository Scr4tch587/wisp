import { Text } from '@/components/ui/text';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, CheckIcon } from 'lucide-react-native';

const LANGUAGES = [
  { id: 'en', label: 'English (US)' },
  { id: 'en-gb', label: 'English (UK)' },
  { id: 'es', label: 'Spanish' },
  { id: 'fr', label: 'French' },
];

const REGION_FORMATS = [
  { id: 'us', label: 'United States' },
  { id: 'eu', label: 'European Union' },
  { id: 'jp', label: 'Japan' },
];

export default function LanguageSettingsScreen() {
  const router = useRouter();
  const [language, setLanguage] = React.useState('en');
  const [region, setRegion] = React.useState('us');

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
            Language & Region
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}>
        <View className="mb-4">
          <Text
            className="mb-2 text-xs font-semibold uppercase tracking-wide"
            style={{ fontFamily: 'Manrope_600SemiBold', color: '#737373' }}>
            App Language
          </Text>
          <View className="rounded-2xl border border-border bg-card">
            {LANGUAGES.map((item, index) => (
              <Pressable
                key={item.id}
                onPress={() => setLanguage(item.id)}
                className="flex-row items-center justify-between px-4 py-3 active:bg-secondary"
                style={{
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderTopColor: '#F5F5F5',
                }}>
                <Text
                  className="text-sm font-semibold"
                  style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                  {item.label}
                </Text>
                {language === item.id ? <CheckIcon size={16} color="#4B4ACF" /> : null}
              </Pressable>
            ))}
          </View>
        </View>

        <View>
          <Text
            className="mb-2 text-xs font-semibold uppercase tracking-wide"
            style={{ fontFamily: 'Manrope_600SemiBold', color: '#737373' }}>
            Region Format
          </Text>
          <View className="rounded-2xl border border-border bg-card">
            {REGION_FORMATS.map((item, index) => (
              <Pressable
                key={item.id}
                onPress={() => setRegion(item.id)}
                className="flex-row items-center justify-between px-4 py-3 active:bg-secondary"
                style={{
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderTopColor: '#F5F5F5',
                }}>
                <Text
                  className="text-sm font-semibold"
                  style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                  {item.label}
                </Text>
                {region === item.id ? <CheckIcon size={16} color="#4B4ACF" /> : null}
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
