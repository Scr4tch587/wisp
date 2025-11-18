import { SignUpForm } from '@/components/blocks/auth/sign-up-form';
import { Text } from '@/components/ui/text';
import { Link, Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { View, Image, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshGradientView } from 'expo-mesh-gradient';

export default function SignUpScreen() {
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
          [0, 0],     // Top-left
          [0.5, 0],   // Top-center
          [1, 0],     // Top-right
          [0, 0.5],   // Middle-left
          [0.5, 0.5], // Center
          [1, 0.5],   // Middle-right
          [0, 1],     // Bottom-left
          [0.5, 1],   // Bottom-center
          [1, 1],     // Bottom-right
        ]}
        colors={['#E2EEFF', '#D6E4FF', '#E0DFFF', '#ECE6FF', '#E4DEFF', '#F6E8F9', '#D8EAFF', '#E2F0FF', '#F6E9F6']}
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
                      10x your productivity
                  </Text>
                </View>

                {/* Auth Form Card */}
                <View className="w-full max-w-md">
                  <SignUpForm
                    onSubmit={() => router.push('/dashboard')}
                    onContinueWithGoogle={() => router.push('/dashboard')}
                  />
                </View>

                {/* Footer Links */}
                <View className="mt-6 mb-6 items-center gap-3">
                  <Text className="text-sm" style={{ fontFamily: 'Manrope_400Regular', color: '#1a1a1a' }}>
                    Already have an account?{' '}
                    <Link href="/sign-in">
                      <Text className="text-sm font-semibold" style={{ fontFamily: 'Manrope_600SemiBold', color: '#4B4ACF' }}>
                        Sign in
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
