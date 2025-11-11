import '@/global.css';

import { NAV_THEME } from '@/lib/theme';
import { ThemeProvider } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

/*
 * ============================================================================
 * TODO: IMPLEMENT SUPABASE AUTH WRAPPER HERE
 * ============================================================================
 *
 * This is the perfect place to add authentication check!
 *
 * SETUP STEPS:
 *
 * 1. Install Supabase:
 *    npm install @supabase/supabase-js
 *
 * 2. Create lib/supabase.ts:
 *
 *    import { createClient } from '@supabase/supabase-js'
 *
 *    const supabaseUrl = 'https://cpqmvdgvwytrtioqudya.supabase.co'
 *    const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwcW12ZGd2d3l0cnRpb3F1ZHlhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNzEwNzQsImV4cCI6MjA3Nzg0NzA3NH0.HyuRMiHK_8c4bRMFBPhs3mbIns7ilGTfKUk70laRVgw'
 *
 *    export const supabase = createClient(supabaseUrl, supabaseAnonKey)
 *
 * 3. Wrap this component with auth check:
 *
 *    import { useEffect, useState } from 'react'
 *    import { View, Text } from 'react-native'
 *    import { supabase } from '../lib/supabase'
 *    import SignInScreen from './SignInScreen'  // Create this!
 *
 *    export default function RootLayout() {
 *      const [session, setSession] = useState(null)
 *      const [loading, setLoading] = useState(true)
 *
 *      useEffect(() => {
 *        // Check if user is logged in
 *        supabase.auth.getSession().then(({ data: { session } }) => {
 *          setSession(session)
 *          setLoading(false)
 *        })
 *
 *        // Listen for auth changes
 *        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
 *          setSession(session)
 *        })
 *
 *        return () => subscription.unsubscribe()
 *      }, [])
 *
 *      if (loading) {
 *        return <View><Text>Loading...</Text></View>
 *      }
 *
 *      // If no session, show sign in screen
 *      if (!session) {
 *        return <SignInScreen />
 *      }
 *
 *      // User is logged in, show app
 *      return (
 *        <Stack>
 *          <Stack.Screen name="index" options={{ title: 'Wisp' }} />
 *          <Stack.Screen name="capture" options={{ title: 'Capture' }} />
 *          <Stack.Screen name="review" options={{ title: 'Review' }} />
 *        </Stack>
 *      )
 *    }
 *
 * 4. Create app/SignInScreen.tsx:
 *
 *    import { View, Text, Button } from 'react-native'
 *    import { supabase } from '../lib/supabase'
 *
 *    export default function SignInScreen() {
 *      const signInWithGoogle = async () => {
 *        const { error } = await supabase.auth.signInWithOAuth({
 *          provider: 'google',
 *        })
 *        if (error) alert(error.message)
 *      }
 *
 *      return (
 *        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
 *          <Text style={{ fontSize: 24, marginBottom: 20 }}>Welcome to Wisp</Text>
 *          <Button title="Sign in with Google" onPress={signInWithGoogle} />
 *        </View>
 *      )
 *    }
 *
 * 5. Making authenticated requests to backend:
 *
 *    const { data: { session } } = await supabase.auth.getSession()
 *
 *    fetch('http://your-backend/api/v1/wisps/', {
 *      headers: {
 *        'Authorization': `Bearer ${session.access_token}`
 *      }
 *    })
 *
 * GOOGLE OAUTH CREDENTIALS (already configured in Supabase):
 * Client ID: 342546357589-20ne5b7pvijaip84io5bv2bfu3kb76s2.apps.googleusercontent.com
 * Client Secret: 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
 *
 * ============================================================================
 */

export default function RootLayout() {
  const { colorScheme } = useColorScheme();

  return (
    <SafeAreaProvider>
      <ThemeProvider value={NAV_THEME[colorScheme ?? 'light']}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Stack initialRouteName="sign-in" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="sign-up" />
          <Stack.Screen name="dashboard" />
        </Stack>
        <PortalHost />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
