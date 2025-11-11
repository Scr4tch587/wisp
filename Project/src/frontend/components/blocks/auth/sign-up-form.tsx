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
  className?: string;
};

export function SignUpForm({ onSubmit, className }: SignUpFormProps) {
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [company, setCompany] = React.useState('');
  const [password, setPassword] = React.useState('');

  return (
    <Card className={className}>
      <CardHeader className="gap-3">
        <CardTitle className="text-left text-3xl text-foreground">Create your workspace</CardTitle>
        <CardDescription className="text-left text-base text-muted-foreground">
          Spin up Wisp for your team in less than a minute. Unlimited voice captures, realtime
          transcripts, and seamless tool calls.
        </CardDescription>
      </CardHeader>
      <CardContent className="gap-4">
        <View className="gap-1.5">
          <Label>Full name</Label>
          <View className="relative">
            <Icon as={UserRoundIcon} className="absolute left-4 top-3.5 text-muted-foreground" size={18} />
            <Input className="pl-11" placeholder="Marin Ellis" value={fullName} onChangeText={setFullName} />
          </View>
        </View>
        <View className="gap-1.5">
          <Label>Work email</Label>
          <View className="relative">
            <Icon as={MailIcon} className="absolute left-4 top-3.5 text-muted-foreground" size={18} />
            <Input
              keyboardType="email-address"
              autoCapitalize="none"
              className="pl-11"
              placeholder="you@company.com"
              value={email}
              onChangeText={setEmail}
            />
          </View>
        </View>
        <View className="gap-1.5">
          <Label>Company</Label>
          <View className="relative">
            <Icon as={Building2Icon} className="absolute left-4 top-3.5 text-muted-foreground" size={18} />
            <Input className="pl-11" placeholder="Wisp Labs" value={company} onChangeText={setCompany} />
          </View>
        </View>
        <View className="gap-1.5">
          <Label>Create password</Label>
          <View className="relative">
            <Icon as={LockIcon} className="absolute left-4 top-3.5 text-muted-foreground" size={18} />
            <Input
              className="pl-11"
              secureTextEntry
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
            />
          </View>
        </View>

        <Separator className="my-2" />

        <View className="rounded-2xl bg-secondary/60 p-3">
          <Text className="text-sm text-muted-foreground">
            Invite teammates after signup to share previous wisps, keep tool credentials in sync, and
            review decisions together.
          </Text>
        </View>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Button className="w-full rounded-2xl bg-primary py-3" onPress={onSubmit}>
          <Text className="text-base font-semibold text-primary-foreground">Create workspace</Text>
        </Button>
        <Text className="text-center text-xs text-muted-foreground">
          We’ll email a verification link and guide you through connecting Wisp to Notion, Jira, or
          custom MCP tools later.
        </Text>
      </CardFooter>
    </Card>
  );
}
