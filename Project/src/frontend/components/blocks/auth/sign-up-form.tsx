import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { MailIcon, LockIcon, UserRoundIcon, Building2Icon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

type SignUpFormProps = {
  onSubmit?: () => void;
  onContinueWithGoogle?: () => void;
  className?: string;
};

export function SignUpForm({ onSubmit, onContinueWithGoogle, className }: SignUpFormProps) {
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [company, setCompany] = React.useState('');
  const [password, setPassword] = React.useState('');

  return (
    <Card className={className}>
      <CardHeader className="gap-2">
        <CardTitle className="text-left text-2xl text-foreground">Create account</CardTitle>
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
        <Button className="w-full rounded-xl bg-primary" onPress={onSubmit}>
          Continue
        </Button>
      </CardFooter>
    </Card>
  );
}
