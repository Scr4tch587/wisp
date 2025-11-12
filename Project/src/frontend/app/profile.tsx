import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, CameraIcon } from 'lucide-react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const [name, setName] = React.useState('William Yang');
  const [email, setEmail] = React.useState('william@wisp.ai');

  return (
    <View className="flex-1" style={{ backgroundColor: '#FFFFFF' }}>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView edges={['top']} style={{ backgroundColor: '#FFFFFF' }}>
        <View className="flex-row items-center justify-between border-b border-border px-4 py-3">
          <Pressable
            onPress={() => router.back()}
            className="rounded-lg p-1.5 active:bg-secondary">
            <ArrowLeftIcon size={22} color="#000000" />
          </Pressable>
          <Text
            className="text-lg font-semibold"
            style={{ fontFamily: 'Manrope_600SemiBold' }}>
            Profile
          </Text>
          <Pressable className="rounded-lg p-1.5 active:bg-secondary">
            <Text className="text-sm font-semibold" style={{ fontFamily: 'Manrope_600SemiBold', color: '#4B4ACF' }}>
              Save
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Avatar Section */}
        <View className="items-center py-6">
          <View className="relative">
            <Avatar label="WY" size={96} />
            <Pressable
              className="absolute bottom-0 right-0 rounded-full p-2"
              style={{ backgroundColor: '#4B4ACF' }}>
              <CameraIcon size={18} color="#FFFFFF" />
            </Pressable>
          </View>
          <Text
            className="mt-3 text-sm"
            style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
            Tap to change photo
          </Text>
        </View>

        <Separator />

        {/* Basic Info */}
        <View className="px-4 py-4">
          <Text
            className="mb-4 text-xs font-semibold uppercase tracking-wide"
            style={{ fontFamily: 'Manrope_600SemiBold', color: '#737373' }}>
            Basic Information
          </Text>

          <View className="mb-4">
            <Text
              className="mb-2 text-sm font-semibold"
              style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
              Full Name
            </Text>
            <Input
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              className="rounded-xl"
              style={{ fontFamily: 'Manrope_400Regular' }}
            />
          </View>

          <View className="mb-4">
            <Text
              className="mb-2 text-sm font-semibold"
              style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
              Email
            </Text>
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              className="rounded-xl"
              style={{ fontFamily: 'Manrope_400Regular' }}
            />
          </View>
        </View>

        <Separator />

        {/* Account Actions */}
        <View className="px-4 py-4 gap-3">
          <Button variant="outline" className="rounded-xl h-12">
            <Text
              className="text-sm font-semibold"
              style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
              Change Password
            </Text>
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
