import { UserMenu } from '@/components/wisp/user-menu';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { Link, Stack } from 'expo-router';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as React from 'react';
import {
  ActivityIcon,
  ArrowUpRightIcon,
  BotIcon,
  CheckCircle2Icon,
  ClockIcon,
  MicIcon,
  PencilIcon,
  SparklesIcon,
} from 'lucide-react-native';

const EXAMPLE_PROMPTS = [
  'Set up a reminder for tomorrow with John',
  'Draft a Notion doc about the launch plan',
  'Summarize my last three meetings',
];

const WISP_HISTORY = [
  {
    id: '1',
    title: 'Prep deck for Wisp AMA',
    preview: 'Summarize the community questions and plan schedule.',
    status: 'Synced to Notion',
    state: 'success',
    timestamp: '2m ago',
  },
  {
    id: '2',
    title: 'Standup follow-ups',
    preview: 'Remind me to check with Jay on MCP rollout.',
    status: 'Needs review',
    state: 'warning',
    timestamp: '25m ago',
  },
  {
    id: '3',
    title: 'Auto-send customer summary',
    preview: 'Email the highlight reel to leadership.',
    status: 'Running automations',
    state: 'default',
    timestamp: '1h ago',
  },
];

export default function DashboardScreen() {
  const [isRecording, setIsRecording] = React.useState(false);
  const [chatDraft, setChatDraft] = React.useState('');
  const pulse = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isRecording) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.15, duration: 900, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }
    pulse.stopAnimation();
  }, [isRecording, pulse]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1 gap-4 px-4 pb-6 pt-4">
        <View className="flex-row items-center justify-between gap-3">
          <View>
            <Text className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Workspace
            </Text>
            <Text variant="h3" className="text-left text-3xl text-foreground">
              Wisp Command
            </Text>
          </View>
          <UserMenu />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          className="flex-1">
          <Card className="mb-4 border border-primary/20 bg-primary/5">
            <CardHeader className="gap-3">
              <Badge variant="outline" className="w-max border-transparent bg-primary/10">
                <Text className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Realtime voice
                </Text>
              </Badge>
              <CardTitle className="text-left text-3xl text-foreground">
                Start a new wisp
              </CardTitle>
              <CardDescription className="text-left text-base text-muted-foreground">
                Tap the mic or pick an example. Watch transcripts, tool calls, and automations stream
                in like ChatGPT—but voice-native.
              </CardDescription>
            </CardHeader>
            <CardContent className="gap-6">
              <View className="items-center justify-center">
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setIsRecording((prev) => !prev)}
                  className="items-center justify-center rounded-full bg-primary/10 p-6">
                  <Animated.View
                    style={{
                      transform: [{ scale: pulse }],
                    }}>
                    <View className="items-center justify-center rounded-full bg-primary p-10">
                      <Icon as={MicIcon} className="text-primary-foreground" size={32} />
                    </View>
                  </Animated.View>
                </Pressable>
                <Text className="mt-4 text-sm font-semibold text-muted-foreground">
                  {isRecording ? 'Listening...' : 'Tap to capture a wisp'}
                </Text>
              </View>

              <View className="gap-2">
                <Text className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Jump back in
                </Text>
                <View className="gap-2">
                  {EXAMPLE_PROMPTS.map((prompt) => (
                    <Pressable
                      key={prompt}
                      className="flex-row items-center justify-between rounded-2xl border border-border/70 bg-background/90 px-4 py-3 active:bg-accent/70">
                      <View className="flex-1 pr-4">
                        <Text className="text-sm font-semibold text-foreground">{prompt}</Text>
                        <Text className="text-xs text-muted-foreground">One tap to use this</Text>
                      </View>
                      <Icon as={ArrowUpRightIcon} className="text-primary" size={18} />
                    </Pressable>
                  ))}
                </View>
              </View>

              <View className="gap-2">
                <Text className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Prefer to type?
                </Text>
                <View className="flex-row items-center gap-3 rounded-2xl border border-border/70 bg-background/95 px-3 py-2">
                  <Input
                    value={chatDraft}
                    onChangeText={setChatDraft}
                    placeholder="Type a wisp like you would in chat..."
                    className="flex-1 border-none bg-transparent px-0 py-0 text-base"
                  />
                  <Button
                    size="icon"
                    className="rounded-2xl bg-primary"
                    onPress={() => setChatDraft('')}>
                    <Icon as={ArrowUpRightIcon} className="text-primary-foreground" size={18} />
                  </Button>
                </View>
              </View>
            </CardContent>
          </Card>

          <Card className="mb-4 border border-border/70">
            <CardHeader className="gap-1">
              <CardTitle className="text-left text-2xl text-foreground">Active automations</CardTitle>
              <CardDescription className="text-left text-sm text-muted-foreground">
                Tool calls stream here in real time. Tap for the transcript view.
              </CardDescription>
            </CardHeader>
            <CardContent className="gap-4">
              <View className="flex-row items-center justify-between rounded-2xl bg-secondary/70 p-4">
                <View className="flex-row items-center gap-3">
                  <View className="rounded-2xl bg-primary/10 p-3">
                    <Icon as={BotIcon} className="text-primary" size={22} />
                  </View>
                  <View>
                    <Text className="text-sm font-semibold text-foreground">Voice agent</Text>
                    <Text className="text-xs text-muted-foreground">Connected to MCP hub</Text>
                  </View>
                </View>
                <Badge variant="success">Online</Badge>
              </View>
              <Separator />
              <View className="gap-3">
                {['Notion sync', 'Jira updates', 'Calendar actions'].map((item) => (
                  <View key={item} className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3">
                      <Icon as={ActivityIcon} className="text-primary" size={16} />
                      <Text className="text-sm text-foreground">{item}</Text>
                    </View>
                    <Text className="text-xs text-muted-foreground">Live</Text>
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>

          <Card className="border border-border/70">
            <CardHeader className="gap-1">
              <CardTitle className="text-left text-2xl text-foreground">Recent wisps</CardTitle>
              <CardDescription className="text-left text-sm text-muted-foreground">
                Swipe open any wisp to see the AI transcript, decisions, and tool traces.
              </CardDescription>
            </CardHeader>
            <CardContent className="gap-3">
              {WISP_HISTORY.map((item, index) => (
                <View key={item.id}>
                  <Pressable className="flex-row items-center gap-3 rounded-2xl px-2 py-3 active:bg-accent/60">
                    <View className="h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
                      <Icon as={SparklesIcon} className="text-primary" size={20} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-foreground">{item.title}</Text>
                      <Text className="text-sm text-muted-foreground" numberOfLines={2}>
                        {item.preview}
                      </Text>
                      <View className="mt-2 flex-row items-center gap-2">
                        <Icon
                          as={
                            item.state === 'success'
                              ? CheckCircle2Icon
                              : item.state === 'warning'
                                ? PencilIcon
                                : ClockIcon
                          }
                          className={cn(
                            item.state === 'success'
                              ? 'text-emerald-500'
                              : item.state === 'warning'
                                ? 'text-amber-500'
                                : 'text-primary'
                          )}
                          size={16}
                        />
                        <Text className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {item.status}
                        </Text>
                        <Badge
                          variant={item.state === 'success' ? 'success' : item.state === 'warning' ? 'warning' : 'default'}>
                          {item.timestamp}
                        </Badge>
                      </View>
                    </View>
                  </Pressable>
                  {index < WISP_HISTORY.length - 1 ? <Separator className="mt-2 opacity-60" /> : null}
                </View>
              ))}
            </CardContent>
            <CardContent className="pt-0">
              <Link href="/sign-in" asChild>
                <Button variant="ghost" className="flex-row items-center justify-center gap-2 rounded-2xl">
                  <Text className="text-sm font-semibold text-primary">View all history</Text>
                  <Icon as={ArrowUpRightIcon} className="text-primary" size={16} />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
