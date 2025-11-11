import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { Stack, useRouter } from 'expo-router';
import { Animated, Pressable, View, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as React from 'react';
import {
  ArrowUpRightIcon,
  MenuIcon,
  MicIcon,
  PlusIcon,
  SettingsIcon,
  SparklesIcon,
  XIcon,
} from 'lucide-react-native';

const EXAMPLE_PROMPTS = [
  'Set up a reminder for tomorrow',
  'Draft a Notion doc about the launch',
  'Summarize my last meeting',
];

const RECENT_WISPS = [
  {
    id: '1',
    title: 'Prep deck for AMA',
    timestamp: '2m ago',
  },
  {
    id: '2',
    title: 'Standup follow-ups',
    timestamp: '25m ago',
  },
  {
    id: '3',
    title: 'Customer summary email',
    timestamp: '1h ago',
  },
  {
    id: '4',
    title: 'Review Q4 roadmap',
    timestamp: '3h ago',
  },
];

export default function DashboardScreen() {
  const router = useRouter();
  const [isRecording, setIsRecording] = React.useState(false);
  const [chatInput, setChatInput] = React.useState('');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const pulse = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isRecording) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.12, duration: 800, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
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

      {/* Top Navigation Bar */}
      <View className="flex-row items-center justify-between border-b border-border px-4 py-3">
        {/* Hamburger Menu */}
        <Pressable
          onPress={() => setDrawerOpen(true)}
          className="rounded-lg p-2 active:bg-secondary">
          <Icon as={MenuIcon} size={24} className="text-foreground" />
        </Pressable>

        {/* Wisp Title */}
        <Text className="text-xl text-foreground" style={{ fontFamily: 'Manrope_600SemiBold' }}>
          Wisp
        </Text>

        {/* User Avatar */}
        <Pressable className="rounded-full active:opacity-70">
          <Avatar label="WY" size={36} />
        </Pressable>
      </View>

      {/* Main Content */}
      <View className="flex-1 items-center justify-center px-6">
        {/* Voice Circle */}
        <Pressable
          accessibilityRole="button"
          onPress={() => setIsRecording((prev) => !prev)}
          className="mb-8 items-center justify-center rounded-full bg-primary/10 p-6">
          <Animated.View
            style={{
              transform: [{ scale: pulse }],
            }}>
            <View className="items-center justify-center rounded-full bg-primary p-12">
              <Icon as={MicIcon} className="text-primary-foreground" size={40} />
            </View>
          </Animated.View>
        </Pressable>

        <Text
          className="mb-8 text-base text-muted-foreground"
          style={{ fontFamily: 'Manrope_500Medium' }}>
          {isRecording ? 'Listening...' : 'Tap to capture a wisp'}
        </Text>

        {/* Example Prompts */}
        <View className="w-full max-w-md gap-3">
          {EXAMPLE_PROMPTS.map((prompt, index) => (
            <Pressable
              key={index}
              className="flex-row items-center justify-between rounded-2xl border border-border bg-card px-5 py-4 active:bg-secondary">
              <Text className="flex-1 text-base text-foreground" style={{ fontFamily: 'Manrope_400Regular' }}>
                {prompt}
              </Text>
              <Icon as={ArrowUpRightIcon} className="text-primary" size={18} />
            </Pressable>
          ))}
        </View>
      </View>

      {/* Bottom Chat Input */}
      <View className="border-t border-border bg-background px-4 py-3">
        <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
          <Input
            value={chatInput}
            onChangeText={setChatInput}
            placeholder="Message Wisp..."
            className="flex-1 border-none bg-transparent px-0 py-0 text-base"
            style={{ fontFamily: 'Manrope_400Regular' }}
          />
          <Button
            size="icon"
            className="h-10 w-10 rounded-full bg-primary"
            onPress={() => {
              if (chatInput.trim()) {
                setChatInput('');
                // TODO: Handle send message
              }
            }}>
            <Icon as={ArrowUpRightIcon} className="text-primary-foreground" size={20} />
          </Button>
        </View>
      </View>

      {/* Slide-in Drawer (ChatGPT style) */}
      <Modal
        animationType="slide"
        transparent
        visible={drawerOpen}
        onRequestClose={() => setDrawerOpen(false)}>
        <Pressable
          className="flex-1 flex-row bg-black/40"
          onPress={() => setDrawerOpen(false)}>
          <Pressable
            className="h-full w-4/5 max-w-sm bg-card"
            onPress={(e) => e.stopPropagation()}>
            <SafeAreaView className="flex-1">
              {/* Drawer Header */}
              <View className="flex-row items-center justify-between px-4 py-3">
                <Text className="text-xl text-foreground" style={{ fontFamily: 'Manrope_600SemiBold' }}>
                  Recent Wisps
                </Text>
                <Pressable onPress={() => setDrawerOpen(false)} className="rounded-lg p-2 active:bg-secondary">
                  <Icon as={XIcon} size={24} className="text-foreground" />
                </Pressable>
              </View>

              <Separator />

              {/* New Wisp Button */}
              <View className="px-4 py-3">
                <Button
                  onPress={() => {
                    setDrawerOpen(false);
                    // TODO: Start new wisp
                  }}
                  className="flex-row items-center gap-2 rounded-2xl bg-primary">
                  <Icon as={PlusIcon} className="text-primary-foreground" size={20} />
                  <Text className="text-base text-primary-foreground" style={{ fontFamily: 'Manrope_600SemiBold' }}>
                    New Wisp
                  </Text>
                </Button>
              </View>

              <Separator />

              {/* Recent Wisps List */}
              <ScrollView className="flex-1 px-2 py-2">
                {RECENT_WISPS.map((wisp) => (
                  <Pressable
                    key={wisp.id}
                    onPress={() => {
                      setDrawerOpen(false);
                      // TODO: Open wisp detail
                    }}
                    className="flex-row items-center gap-3 rounded-xl px-3 py-3 active:bg-secondary">
                    <Icon as={SparklesIcon} className="text-primary" size={20} />
                    <View className="flex-1">
                      <Text className="text-base text-foreground" style={{ fontFamily: 'Manrope_500Medium' }}>
                        {wisp.title}
                      </Text>
                      <Text className="text-xs text-muted-foreground" style={{ fontFamily: 'Manrope_400Regular' }}>
                        {wisp.timestamp}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>

              <Separator />

              {/* Settings Footer */}
              <View className="px-2 py-3">
                <Pressable
                  onPress={() => {
                    setDrawerOpen(false);
                    // TODO: Navigate to settings
                  }}
                  className="flex-row items-center gap-3 rounded-xl px-3 py-3 active:bg-secondary">
                  <Icon as={SettingsIcon} className="text-muted-foreground" size={20} />
                  <Text className="text-base text-foreground" style={{ fontFamily: 'Manrope_500Medium' }}>
                    Settings
                  </Text>
                </Pressable>
              </View>
            </SafeAreaView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
