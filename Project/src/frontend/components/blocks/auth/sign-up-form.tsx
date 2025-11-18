import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { supabase } from '@/lib/supabase';
import * as React from 'react';
import { View, Image, Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

type SignUpFormProps = {
  onSubmit?: () => void;
  onContinueWithGoogle?: () => void;
  className?: string;
};

export function SignUpForm({ onSubmit, onContinueWithGoogle, className }: SignUpFormProps) {
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleEmailSignUp = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert(
        'Check your email',
        'We sent you a confirmation link. Please check your email to verify your account.',
        [{ text: 'OK', onPress: () => onSubmit?.() }]
      );
    }
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);

    const redirectUri = 'wisp://auth/callback';

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUri,
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      setLoading(false);
      Alert.alert('Error', error.message);
      return;
    }

    if (data?.url) {
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);

      if (result.type === 'success' && result.url) {
        const url = new URL(result.url);
        const params = new URLSearchParams(url.hash.substring(1));
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');

        if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          onContinueWithGoogle?.();
        }
      }
    }

    setLoading(false);
  };

  return (
    <Card className={className}>
      <CardHeader className="gap-2">
        <CardTitle className="text-left text-2xl text-foreground">Create account</CardTitle>
      </CardHeader>
      <CardContent className="gap-4">
        <Button
          variant="outline"
          className="flex-row items-center justify-center gap-2 rounded-xl border border-border"
          onPress={handleGoogleSignUp}
          disabled={loading}>
          <Image
            source={require('@/assets/images/google_icon.png')}
            style={{ width: 20, height: 20 }}
            resizeMode="contain"
          />
          <Text className="text-sm font-medium text-foreground">
            {loading ? 'Signing up...' : 'Continue with Google'}
          </Text>
        </Button>

        <View className="flex-row items-center gap-3">
          <Separator className="flex-1" />
          <Text className="text-xs uppercase tracking-wider text-muted-foreground">OR</Text>
          <Separator className="flex-1" />
        </View>

        <View className="gap-3">
          <View className="gap-1.5">
            <Label>Name</Label>
            <Input placeholder="Alex Kim" value={fullName} onChangeText={setFullName} />
          </View>
          <View className="gap-1.5">
            <Label>Email</Label>
            <Input
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
            />
          </View>
          <View className="gap-1.5">
            <Label>Password</Label>
            <Input
              secureTextEntry
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
            />
          </View>
        </View>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        <Button className="w-full rounded-xl bg-primary" onPress={handleEmailSignUp} disabled={loading}>
          <Text className="text-sm font-semibold" style={{ color: '#FFFFFF' }}>
            {loading ? 'Creating account...' : 'Continue'}
          </Text>
        </Button>
      </CardFooter>
    </Card>
  );
}
