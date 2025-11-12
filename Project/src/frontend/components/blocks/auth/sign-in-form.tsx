import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { MailIcon, LockIcon, SparklesIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

type SignInFormProps = {
  onSubmit?: () => void;
  onContinueWithGoogle?: () => void;
  className?: string;
};

export function SignInForm({ onSubmit, onContinueWithGoogle, className }: SignInFormProps) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  return (
    <Card className={cn('w-full border-border bg-card', className)}>
      <CardHeader className="gap-2">
        <CardTitle className="text-left text-2xl text-foreground">Sign in</CardTitle>
      </CardHeader>
      <CardContent className="gap-4">
        <Button
          variant="outline"
          className="flex-row items-center justify-center gap-2 rounded-xl border border-border"
          onPress={onContinueWithGoogle}>
          <View className="h-5 w-5 items-center justify-center rounded-full bg-primary/10">
            <Text className="text-sm font-semibold text-primary">G</Text>
          </View>
          <Text className="text-sm font-medium text-foreground">Continue with Google</Text>
        </Button>

        <View className="flex-row items-center gap-3">
          <Separator className="flex-1" />
          <Text className="text-xs uppercase tracking-wider text-muted-foreground">OR</Text>
          <Separator className="flex-1" />
        </View>

        <View className="gap-3">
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
            <View className="flex-row items-center justify-between">
              <Label>Password</Label>
              <Pressable>
                <Text className="text-xs font-medium" style={{ color: '#4B4ACF' }}>Forgot?</Text>
              </Pressable>
            </View>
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
        <Button className="w-full rounded-xl bg-primary" onPress={onSubmit}>
          <Text className="text-sm font-semibold" style={{ color: '#FFFFFF' }}>Continue</Text>
        </Button>
      </CardFooter>
    </Card>
  );
}
