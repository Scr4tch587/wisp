import { SignInForm } from '@/components/blocks/auth/sign-in-form';
import { Text } from '@/components/ui/text';
import { useRouter, Link, Stack } from 'expo-router';
import * as React from 'react';
import { View, Image, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshGradientView } from 'expo-mesh-gradient';

export default function SignInScreen() {
  const router = useRouter();

  return (
    <View className="flex-1" style={{ backgroundColor: '#F5F3FF' }}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Mesh gradient background */}
      <MeshGradientView
        columns={3}
        rows={3}
        smoothsColors
        resolution={{ x: 3, y: 3 }}
              points={[
  [0.0, 0.0],
  [0.5, 0.0],
  [1.0, 0.0],
  [0.0, 0.5],
  [0.5, 0.5],
  [1.0, 0.5],
  [0.0, 1.0],
  [0.5, 1.0],
  [1.0, 1.0],
]}

        colors={[
  '#E7EDFB', // soft sky blue
  '#DEE9FD', // periwinkle (kept)
  '#EDEBFB', // lavender-neutral
  '#E4F0FA', // bluish-gray
  '#e4e6ff', // lilac tint (kept tone)
  '#F2E8F7', // faint purple-pink
  '#DCEEFF', // cool cyan
  '#E2F2FF', // light ice blue
  '#F4ECF8', // soft neutral fade
]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />

      <SafeAreaView className="flex-1" edges={['top', 'bottom']} style={{ backgroundColor: 'transparent' }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View className="flex-1 items-center justify-start px-6 pt-6">
                {/* Logo/Brand */}
                <View className="mb-10 items-center">
                  <Image
                    source={require('@/assets/images/wisp_logo.png')}
                    style={{ width: 80, height: 80, marginBottom: 10 }}
                    resizeMode="contain"
                  />
                  <Text className="font-bold text-3xl" style={{ fontFamily: 'Manrope_700Bold', color: '#1a1a1a' }}>
                    Wisp
                  </Text>
                  <Text className="mt-2 text-sm" style={{ fontFamily: 'Manrope_400Regular', color: '#525252' }}>
                    Capture fleeting thoughts
                  </Text>
                </View>

                {/* Auth Form Card */}
                <View className="w-full max-w-md">
                  <SignInForm
                    onSubmit={() => router.push('/dashboard')}
                    onContinueWithGoogle={() => router.push('/dashboard')}
                  />
                </View>

                {/* Footer Links */}
                <View className="mt-6 mb-6 items-center gap-3">
                  <Text className="text-sm" style={{ fontFamily: 'Manrope_400Regular', color: '#1a1a1a' }}>
                    Don't have an account?{' '}
                    <Link href="/sign-up">
                      <Text className="text-sm font-semibold" style={{ fontFamily: 'Manrope_600SemiBold', color: '#4B4ACF' }}>
                        Sign up
                      </Text>
                    </Link>
                  </Text>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
