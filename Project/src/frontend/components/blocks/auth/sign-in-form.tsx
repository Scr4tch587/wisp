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
    <Card className={cn('w-full border-primary/10 bg-card/95', className)}>
      <CardHeader className="gap-3">
        <Badge className="self-start" variant="default">
          <Text className="text-xs font-semibold uppercase tracking-wide text-primary">New</Text>
        </Badge>
        <CardTitle className="text-left text-3xl text-foreground">Sign in to Wisp</CardTitle>
        <CardDescription className="text-left text-base text-muted-foreground">
          Voice-first access to your personal AI agent. Continue where you left off in seconds.
        </CardDescription>
      </CardHeader>
      <CardContent className="gap-5">
        <Button
          variant="outline"
          className="flex-row items-center gap-3 rounded-2xl border border-primary/20 bg-background/60 py-3"
          onPress={onContinueWithGoogle}>
          <View className="h-8 w-8 items-center justify-center rounded-full bg-primary/10">
            <Text className="text-base font-semibold text-primary">G</Text>
          </View>
          <Text className="text-base font-semibold text-foreground">Continue with Google</Text>
        </Button>

        <View className="flex-row items-center gap-3">
          <Separator className="flex-1" />
          <Text className="text-xs uppercase tracking-wider text-muted-foreground">OR</Text>
          <Separator className="flex-1" />
        </View>

        <View className="gap-3">
          <View className="gap-1.5">
            <Label>Email address</Label>
            <View className="relative">
              <Icon
                as={MailIcon}
                className="absolute left-4 top-3.5 text-muted-foreground"
                size={18}
              />
              <Input
                keyboardType="email-address"
                autoCapitalize="none"
                className="pl-11"
                placeholder="you@wisp.ai"
                value={email}
                onChangeText={setEmail}
              />
            </View>
          </View>
          <View className="gap-1.5">
            <View className="flex-row items-center justify-between">
              <Label>Password</Label>
              <Pressable>
                <Text className="text-xs font-semibold text-primary">Forgot?</Text>
              </Pressable>
            </View>
            <View className="relative">
              <Icon
                as={LockIcon}
                className="absolute left-4 top-3.5 text-muted-foreground"
                size={18}
              />
              <Input
                secureTextEntry
                className="pl-11"
                placeholder="••••••••"
                value={password}
                onChangeText={setPassword}
              />
            </View>
          </View>
        </View>

        <View className="flex-row items-start gap-3 rounded-2xl bg-primary/5 p-3">
          <View className="rounded-full bg-primary/10 p-2">
            <Icon as={SparklesIcon} className="text-primary" size={16} />
          </View>
          <Text className="flex-1 text-sm text-muted-foreground">
            Your workspace stays synced across mobile and desktop. Continue a wisp anywhere without
            losing the context or tool calls.
          </Text>
        </View>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Button className="w-full rounded-2xl bg-primary py-3" onPress={onSubmit}>
          <Text className="text-base font-semibold text-primary-foreground">Continue</Text>
        </Button>
        <Text className="text-center text-sm text-muted-foreground">
          By continuing you agree to Wisp’s{' '}
          <Text className="text-primary">Terms of Service</Text> and{' '}
          <Text className="text-primary">Privacy Policy</Text>.
        </Text>
      </CardFooter>
    </Card>
  );
}
