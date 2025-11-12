import { Text } from '@/components/ui/text';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, ChevronRightIcon } from 'lucide-react-native';

export default function AboutScreen() {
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
            About
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}>
        {/* App Info */}
        <View className="items-center py-6">
          <Image
            source={require('@/assets/images/wisp_logo.png')}
            style={{ width: 72, height: 72 }}
            resizeMode="contain"
          />
          <Text
            className="mt-3 text-2xl font-bold"
            style={{ fontFamily: 'Manrope_700Bold', color: '#000000' }}>
            Wisp
          </Text>
          <Text
            className="mt-1 text-sm"
            style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
            Version 1.0.0
          </Text>
        </View>

        {/* Links */}
        <View className="bg-card rounded-2xl border border-border overflow-hidden mb-4">
          <Pressable className="flex-row items-center justify-between px-4 py-4 active:bg-secondary border-b border-border">
            <Text className="text-sm font-semibold" style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
              Help & Support
            </Text>
            <ChevronRightIcon size={18} color="#C7C7C7" />
          </Pressable>
          <Pressable className="flex-row items-center justify-between px-4 py-4 active:bg-secondary border-b border-border">
            <Text className="text-sm font-semibold" style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
              Privacy Policy
            </Text>
            <ChevronRightIcon size={18} color="#C7C7C7" />
          </Pressable>
          <Pressable className="flex-row items-center justify-between px-4 py-4 active:bg-secondary border-b border-border">
            <Text className="text-sm font-semibold" style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
              Terms of Service
            </Text>
            <ChevronRightIcon size={18} color="#C7C7C7" />
          </Pressable>
          <Pressable className="flex-row items-center justify-between px-4 py-4 active:bg-secondary">
            <Text className="text-sm font-semibold" style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
              Send Feedback
            </Text>
            <ChevronRightIcon size={18} color="#C7C7C7" />
          </Pressable>
        </View>

        {/* Credits */}
        <Text
          className="text-center text-xs mt-8"
          style={{ fontFamily: 'Manrope_400Regular', color: '#A0A0A0' }}>
          Made with ❤️ from Waterloo
        </Text>
      </ScrollView>
    </View>
  );
}
