import { SignInForm } from '@/components/blocks/auth/sign-in-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { useRouter, Link, Stack } from 'expo-router';
import { ArrowRightIcon, MicIcon, ShieldCheckIcon } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const EXAMPLE_TRUST = [
  { label: 'Voice-native capture' },
  { label: 'Realtime tool calls' },
  { label: 'MCP-ready' },
];

export default function SignInScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 48 }}
        className="flex-1"
        showsVerticalScrollIndicator={false}>
        <View className="gap-8 px-5 pt-10">
          <View className="gap-4">
            <Badge className="w-max border-primary/40 bg-primary/10">
              <Text className="text-xs font-semibold uppercase tracking-wider text-primary">
                Now with voice automations
              </Text>
            </Badge>
            <Text variant="h1" className="text-left text-foreground">
              Welcome back to Wisp
            </Text>
            <Text variant="lead" className="text-left text-muted-foreground">
              Capture a thought, let the agent orchestrate Notion, Jira, and reminders instantly.
              Your previous wisps sync here the second you sign in.
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {EXAMPLE_TRUST.map((item) => (
                <View
                  key={item.label}
                  className="flex-row items-center gap-2 rounded-full border border-border/70 px-3 py-1.5">
                  <Icon as={ShieldCheckIcon} className="text-primary" size={16} />
                  <Text className="text-xs font-semibold text-muted-foreground">{item.label}</Text>
                </View>
              ))}
            </View>
          </View>

          <SignInForm
            onSubmit={() => router.push('/dashboard')}
            onContinueWithGoogle={() => router.push('/dashboard')}
          />

          <Card className="border border-primary/15 bg-accent/30">
            <CardContent className="gap-5">
              <Text className="text-base font-semibold text-foreground">Why voice-first?</Text>
              <Text className="text-sm text-muted-foreground">
                A single tap captures your intent, transcripts stream in realtime, and the agent
                exposes every tool call as it happens. Wisp feels like ChatGPT with a command center.
              </Text>
              <View className="flex-row items-center gap-3 rounded-2xl bg-background/90 p-3">
                <View className="rounded-2xl bg-primary/10 p-3">
                  <Icon as={MicIcon} className="text-primary" size={24} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-foreground">
                    “Set up a reminder for tomorrow’s sync with John.”
                  </Text>
                  <Text className="text-xs text-muted-foreground">Wisp drafts and schedules it.</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          <View className="items-center gap-3">
            <Separator className="w-16" />
            <Text className="text-sm text-muted-foreground">
              Need an account?{' '}
              <Link href="/sign-up" asChild>
                <Text className="text-sm font-semibold text-primary">Create one</Text>
              </Link>
            </Text>
            <Button
              variant="ghost"
              className="flex-row items-center gap-2"
              onPress={() => router.push('/dashboard')}>
              <Text className="text-base font-semibold text-primary">Skip to demo</Text>
              <Icon as={ArrowRightIcon} className="text-primary" size={18} />
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
