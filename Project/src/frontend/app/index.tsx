import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

/*
 * ============================================================================
 * TODO: ADD AUTHENTICATED API CALLS + SIGN OUT BUTTON
 * ============================================================================
 *
 * Once auth is set up in _layout.tsx, you can:
 *
 * 1. Make authenticated requests to backend:
 *
 *    import { supabase } from '../lib/supabase'
 *    import { useEffect, useState } from 'react'
 *
 *    export default function HomeScreen() {
 *      const [wisps, setWisps] = useState([])
 *
 *      useEffect(() => {
 *        fetchWisps()
 *      }, [])
 *
 *      const fetchWisps = async () => {
 *        // Get current session
 *        const { data: { session } } = await supabase.auth.getSession()
 *
 *        if (!session) {
 *          console.log('Not logged in')
 *          return
 *        }
 *
 *        // Call backend with auth token
 *        const response = await fetch('http://localhost:8000/api/v1/wisps/', {
 *          headers: {
 *            'Authorization': `Bearer ${session.access_token}`
 *          }
 *        })
 *
 *        const data = await response.json()
 *        setWisps(data)
 *      }
 *
 *      return (
 *        <View>
 *          <Text>Your wisps: {wisps.length}</Text>
 *        </View>
 *      )
 *    }
 *
 * 2. Add sign out button:
 *
 *    import { supabase } from '../lib/supabase'
 *
 *    const signOut = async () => {
 *      await supabase.auth.signOut()
 *      // User will automatically be redirected to sign in screen
 *    }
 *
 *    <Button title="Sign Out" onPress={signOut} />
 *
 * 3. Get current user info:
 *
 *    const { data: { user } } = await supabase.auth.getUser()
 *    console.log(user.email)  // User's email
 *    console.log(user.id)     // User's UUID
 *
 * ============================================================================
 */

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-slate-50">
      <View className="flex-1 items-center justify-center px-6">
        <View className="items-center mb-12">
          <Text className="text-6xl font-bold text-slate-900 mb-3">
            Wisp
          </Text>
          <Text className="text-lg text-slate-600 text-center">
            Capture fleeting thoughts before they vanish
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/capture')}
          className="bg-blue-500 w-36 h-36 rounded-full items-center justify-center shadow-lg active:bg-blue-600 mb-4"
        >
          <Text className="text-6xl">🎤</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/test-voice')}
          className="bg-green-500 px-6 py-3 rounded-lg active:bg-green-600"
        >
          <Text className="text-white font-semibold">🧪 Test Voice Capture</Text>
        </Pressable>

        <Text className="text-slate-400 mt-8 text-base">
          Tap to start capturing
        </Text>
      </View>

      <View className="pb-8 px-6">
        <Text className="text-center text-slate-400 text-sm">
          Voice-first idea capture powered by AI
        </Text>
      </View>
    </View>
  );
}
