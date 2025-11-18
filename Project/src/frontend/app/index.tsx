import { useAuth } from '@/lib/auth-context';
import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#4B4ACF" />
      </View>
    );
  }

  // Auth context handles routing, but if somehow we get here:
  if (session) {
    return <Redirect href="/dashboard" />;
  }

  return <Redirect href="/sign-in" />;
}
