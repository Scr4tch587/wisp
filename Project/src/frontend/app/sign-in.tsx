import { SignInForm } from '@/components/blocks/auth/sign-in-form';
import { Text } from '@/components/ui/text';
import { useRouter, Link, Stack } from 'expo-router';
import * as React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshGradientView } from 'expo-mesh-gradient';

export default function SignInScreen() {
  const router = useRouter();

  return (
    <View className="flex-1">
      <Stack.Screen options={{ headerShown: false }} />

      {/* Subtle mesh gradient background */}
      <View className="absolute inset-0" style={{ opacity: 0.3 }}>
        <MeshGradientView
          points={[
            [0, 0],   // Top-left
            [1, 0],   // Top-right
            [0, 1],   // Bottom-left
            [1, 1],   // Bottom-right
          ]}
          colors={['#EEF2FF', '#F8FAFC', '#FEF3E2', '#F8FAFC']}
          style={{ flex: 1 }}
        />
      </View>

      <SafeAreaView className="flex-1">
        <View className="flex-1 items-center justify-center px-6">
          {/* Logo/Brand */}
          <View className="mb-8 items-center">
            <Text className="font-bold text-5xl text-foreground" style={{ fontFamily: 'Manrope_700Bold' }}>
              Wisp
            </Text>
            <Text className="mt-2 text-base text-muted-foreground" style={{ fontFamily: 'Manrope_400Regular' }}>
              Capture fleeting thoughts instantly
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
          <View className="mt-6 items-center gap-3">
            <Text className="text-sm text-muted-foreground" style={{ fontFamily: 'Manrope_400Regular' }}>
              Don't have an account?{' '}
              <Link href="/sign-up">
                <Text className="text-sm font-semibold text-primary" style={{ fontFamily: 'Manrope_600SemiBold' }}>
                  Sign up
                </Text>
              </Link>
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
