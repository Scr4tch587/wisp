import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon } from 'lucide-react-native';

export default function PrivacySettingsScreen() {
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
            Privacy & Data
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}>
        <View className="mb-4 rounded-2xl border border-border bg-card p-4">
          <Text
            className="text-base font-semibold"
            style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
            Data Controls
          </Text>
          <Text
            className="mt-1 text-xs"
            style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
            Export or remove your content from Wisp at any time.
          </Text>
          <View className="mt-4 gap-3">
            <Button variant="outline" className="rounded-xl h-11">
              <Text
                className="text-sm font-semibold"
                style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                Export Data
              </Text>
            </Button>
            <Pressable
              className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-3 active:bg-[#FEE2E2] items-center"
              onPress={() => {}}>
              <Text
                className="text-sm font-semibold"
                style={{ fontFamily: 'Manrope_600SemiBold', color: '#DC2626' }}>
                Clear History
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="rounded-2xl border border-border bg-card p-4">
          <Text
            className="text-base font-semibold"
            style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
            Delete Account
          </Text>
          <Text
            className="mt-1 text-xs"
            style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
            Permanently remove your account, data, and integrations.
          </Text>
          <Pressable
            className="mt-4 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-3 active:bg-[#FEE2E2] items-center"
            onPress={() => {
              // TODO: Hook up delete account flow
            }}>
            <Text
              className="text-sm font-semibold"
              style={{ fontFamily: 'Manrope_600SemiBold', color: '#DC2626' }}>
              Delete Account
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
