import { UserMenu } from '@/components/wisp/user-menu';
import { SiriOrb } from '@/components/wisp/siri-orb';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { Stack } from 'expo-router';
import { Animated, Pressable, View, Modal, ScrollView, Dimensions, Platform, Keyboard, KeyboardEvent, TouchableWithoutFeedback, Easing } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const KEYBOARD_INPUT_SPACING = 6;

const EXAMPLE_PROMPTS = [
  { title: 'Schedule Reminder', description: 'Set up a reminder for tomorrow\'s sync with the team' },
  { title: 'Draft Document', description: 'Draft a Notion doc about Q1 launch strategy' },
  { title: 'Summarize Meetings', description: 'Summarize my last 3 meetings into action items' },
  { title: 'Create Task List', description: 'Create a task list for the product roadmap' },
  { title: 'Follow-up Email', description: 'Schedule a follow-up email to the client' },
];

const RECENT_WISPS = [
  {
    id: '1',
    title: 'Q4 planning deck prep',
    preview: 'Gather metrics from last quarter and draft slides',
    timestamp: '2m ago',
    priority: 'high',
    status: 'in-progress',
  },
  {
    id: '2',
    title: 'Standup follow-ups with Jay',
    preview: 'Check in about MCP rollout timeline',
    timestamp: '25m ago',
    priority: 'medium',
    status: 'pending',
  },
  {
    id: '3',
    title: 'Customer feedback summary',
    preview: 'Compile notes from support tickets and user interviews',
    timestamp: '1h ago',
    priority: 'high',
    status: 'done',
  },
  {
    id: '4',
    title: 'Review hiring pipeline',
    preview: 'Check candidate status for engineering roles',
    timestamp: '3h ago',
    priority: 'low',
    status: 'pending',
  },
  {
    id: '5',
    title: 'Schedule team offsite',
    preview: 'Find dates and venues for Q1 team gathering',
    timestamp: '5h ago',
    priority: 'medium',
    status: 'in-progress',
  },
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high': return { bg: '#FEE2E2', text: '#DC2626' }; // Red
    case 'medium': return { bg: '#FEF3C7', text: '#D97706' }; // Yellow
    case 'low': return { bg: '#DBEAFE', text: '#2563EB' }; // Blue
    default: return { bg: '#F3F4F6', text: '#6B7280' };
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'done': return { bg: '#D1FAE5', text: '#059669' }; // Green
    case 'in-progress': return { bg: '#E0E7FF', text: '#4F46E5' }; // Indigo
    case 'pending': return { bg: '#F3F4F6', text: '#6B7280' }; // Gray
    default: return { bg: '#F3F4F6', text: '#6B7280' };
  }
};

export default function DashboardScreen() {
  const [isRecording, setIsRecording] = React.useState(false);
  const [chatInput, setChatInput] = React.useState('');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [currentWisp] = React.useState('Q4 planning deck prep');
  const slideAnim = React.useRef(new Animated.Value(-SCREEN_WIDTH * 0.8)).current;
  const backdropOpacity = React.useRef(new Animated.Value(0)).current;
  const cardsTranslateY = React.useRef(new Animated.Value(0)).current;
  const inputTranslateY = React.useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  const isIOS = Platform.OS === 'ios';

  const animateKeyboard = React.useCallback(
    (offset: number, duration = 220) => {
      Animated.parallel([
        Animated.timing(cardsTranslateY, {
          toValue: -offset,
          duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(inputTranslateY, {
          toValue: -offset,
          duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    },
    [cardsTranslateY, inputTranslateY]
  );

  // Keyboard listeners to drive card/input transitions
  React.useEffect(() => {
    const showEvent = isIOS ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = isIOS ? 'keyboardWillHide' : 'keyboardDidHide';

    const handleShow = (event: KeyboardEvent) => {
      const keyboardHeight = event?.endCoordinates?.height ?? 0;
      const duration = event?.duration ? Math.max(event.duration * 0.9, 120) : isIOS ? 200 : 100;
      const lift = Math.max(keyboardHeight - insets.bottom - KEYBOARD_INPUT_SPACING, 0);
      animateKeyboard(lift, duration);
    };

    const handleHide = (event: KeyboardEvent) => {
      const duration = event?.duration ? Math.max(event.duration * 0.9, 120) : isIOS ? 200 : 100;
      animateKeyboard(0, duration);
    };

    const keyboardShow = Keyboard.addListener(showEvent, handleShow);
    const keyboardHide = Keyboard.addListener(hideEvent, handleHide);

    return () => {
      keyboardShow.remove();
      keyboardHide.remove();
    };
  }, [animateKeyboard, insets.bottom, isIOS]);

  // Pan gesture for swipe to open/close
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (!drawerOpen && event.translationX > 0) {
        // Swipe right to open (from left edge)
        const newValue = Math.min(0, -SCREEN_WIDTH * 0.8 + event.translationX);
        slideAnim.setValue(newValue);
      } else if (drawerOpen && event.translationX < 0) {
        // Swipe left to close
        const newValue = Math.max(-SCREEN_WIDTH * 0.8, event.translationX);
        slideAnim.setValue(newValue);
      }
    })
    .onEnd((event) => {
      if (!drawerOpen && event.translationX > SCREEN_WIDTH * 0.3) {
        // Open drawer if swiped more than 30% of screen
        setDrawerOpen(true);
      } else if (drawerOpen && event.translationX < -SCREEN_WIDTH * 0.2) {
        // Close drawer if swiped left more than 20% of screen
        setDrawerOpen(false);
      } else {
        // Snap back to current state
        Animated.timing(slideAnim, {
          toValue: drawerOpen ? 0 : -SCREEN_WIDTH * 0.8,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }
    });

  React.useEffect(() => {
    if (drawerOpen) {
      // Show modal and backdrop INSTANTLY
      setModalVisible(true);
      backdropOpacity.setValue(1);
      // Animate drawer in
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      // Hide backdrop INSTANTLY before drawer closes
      backdropOpacity.setValue(0);
      // Animate drawer out
      Animated.timing(slideAnim, {
        toValue: -SCREEN_WIDTH * 0.8,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        // Hide modal after animation completes
        setModalVisible(false);
        // Ensure backdrop is definitely hidden
        backdropOpacity.setValue(0);
      });
    }
  }, [drawerOpen]);

  const edgeSwipeGesture = React.useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX(10)
        .onEnd((event) => {
          if (!drawerOpen && event.translationX > 80 && Math.abs(event.translationY) < 100) {
            setDrawerOpen(true);
          }
        }),
    [drawerOpen]
  );

  return (
    <View className="flex-1" style={{ backgroundColor: '#FFFFFF' }}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Edge swipe zone for opening drawer */}
      <GestureDetector gesture={edgeSwipeGesture}>
        <View
          pointerEvents={drawerOpen ? 'none' : 'auto'}
          style={{
            position: 'absolute',
            left: 0,
            top: insets.top + 56,
            bottom: 0,
            width: 28,
            zIndex: 20,
            opacity: 0,
          }}
        />
      </GestureDetector>

        {/* Top Navigation Bar */}
      <SafeAreaView edges={['top']} style={{ backgroundColor: '#FFFFFF' }}>
        <View className="flex-row items-center justify-between border-b border-border px-4 py-3" style={{ backgroundColor: '#FFFFFF' }}>
          {/* Hamburger Menu */}
          <Pressable
            onPress={() => setDrawerOpen(true)}
            className="rounded-lg p-1.5 active:bg-secondary">
            <MenuIcon size={22} color="#000000" />
          </Pressable>

          {/* Current Wisp Title */}
          <Text
            className="flex-1 text-center text-base"
            numberOfLines={1}
            style={{ fontFamily: 'Manrope_600SemiBold', marginHorizontal: 12, color: '#000000' }}>
            {currentWisp}
          </Text>

          {/* User Menu - Just Avatar */}
          <UserMenu />
        </View>
      </SafeAreaView>

      {/* Main Content */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View className="flex-1">
          {/* Siri Orb - remains centered */}
          <View className="flex-1 items-center justify-center px-4" style={{ paddingTop: 40, paddingBottom: 20 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsRecording((prev) => !prev)}
              className="mb-6 items-center justify-center">
              <SiriOrb
                size={180}
                isRecording={isRecording}
              />
            </Pressable>

            <Text
              className="text-sm"
              style={{ fontFamily: 'Manrope_500Medium', color: '#737373' }}>
              {isRecording ? 'Listening...' : 'Tap to capture a wisp'}
            </Text>
          </View>

          {/* Prompt Cards - slide above orb when keyboard opens */}
          <Animated.View
            className="pb-3"
            style={{ transform: [{ translateY: cardsTranslateY }] }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              style={{ maxHeight: 110 }}>
              {EXAMPLE_PROMPTS.map((prompt, index) => (
                <Pressable
                  key={index}
                  className="rounded-2xl border px-4 py-3 active:bg-secondary"
                  style={{ width: SCREEN_WIDTH * 0.7, backgroundColor: '#FAFAFA', borderColor: '#E5E5E5' }}>
                  <Text
                    className="text-xs font-semibold mb-1"
                    style={{ fontFamily: 'Manrope_600SemiBold', color: '#4B4ACF' }}>
                    {prompt.title}
                  </Text>
                  <Text
                    className="text-sm leading-relaxed"
                    numberOfLines={2}
                    style={{ fontFamily: 'Manrope_400Regular', color: '#000000' }}>
                    {prompt.description}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>

      {/* Bottom Chat Input - translates with keyboard */}
      <Animated.View
        style={{
          backgroundColor: '#FFFFFF',
          paddingBottom: insets.bottom + 6,
          transform: [{ translateY: inputTranslateY }],
        }}>
        <View className="border-t border-border px-4 py-1.5" style={{ backgroundColor: '#FFFFFF' }}>
          <View className="flex-row items-center gap-2 rounded-xl border border-border px-3 py-1.5" style={{ backgroundColor: '#FAFAFA', borderColor: '#E5E5E5' }}>
            <Input
              value={chatInput}
              onChangeText={setChatInput}
              placeholder="Message Wisp..."
              className="flex-1 bg-transparent px-0 py-1 text-sm"
              style={{ fontFamily: 'Manrope_400Regular', height: 32, borderWidth: 0, borderRadius: 0, textAlignVertical: 'center', paddingTop: 0, paddingBottom: 0 }}
            />
            <Button
              size="icon"
              className="h-8 w-8 rounded-lg bg-primary"
              onPress={() => {
                if (chatInput.trim()) {
                  setChatInput('');
                }
              }}>
              <ArrowUpRightIcon size={16} color="#FFFFFF" />
            </Button>
          </View>
        </View>
      </Animated.View>

      {/* Slide-in Drawer from LEFT */}
      {modalVisible && (
        <Modal
          animationType="none"
          transparent
          visible={modalVisible}
          onRequestClose={() => setDrawerOpen(false)}>
          <View className="flex-1">
            {/* Backdrop */}
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                opacity: backdropOpacity,
              }}>
              <Pressable
                style={{ flex: 1 }}
                onPress={() => setDrawerOpen(false)}
              />
            </Animated.View>

            {/* Drawer sliding from left */}
            <GestureDetector gesture={panGesture}>
              <Animated.View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: SCREEN_WIDTH * 0.8,
                  maxWidth: 320,
                  transform: [{ translateX: slideAnim }],
                  backgroundColor: '#FFFFFF',
                }}>
                <View className="flex-1" style={{ backgroundColor: '#FFFFFF' }}>
                {/* Drawer Header */}
                <View
                  className="flex-row items-center justify-between border-b border-border px-4"
                  style={{ backgroundColor: '#FFFFFF', paddingTop: insets.top + 12, paddingBottom: 12 }}>
                  <Text
                    className="text-lg"
                    style={{ fontFamily: 'Manrope_600SemiBold', color: '#000000' }}>
                    Recent Wisps
                  </Text>
                  <Pressable onPress={() => setDrawerOpen(false)} className="rounded-lg p-1.5 active:bg-secondary">
                    <XIcon size={22} color="#000000" />
                  </Pressable>
                </View>

                {/* New Wisp Button */}
                <View className="border-b border-border px-4 py-3">
                  <Button
                    onPress={() => {
                      setDrawerOpen(false);
                    }}
                    className="flex-row items-center justify-center gap-2 rounded-xl bg-primary">
                    <PlusIcon size={18} color="#FFFFFF" />
                    <Text
                      className="text-sm"
                      style={{ fontFamily: 'Manrope_600SemiBold', color: '#FFFFFF' }}>
                      New Wisp
                    </Text>
                  </Button>
                </View>

                {/* Recent Wisps List */}
                <ScrollView className="flex-1 px-2 py-1">
                  {RECENT_WISPS.map((wisp) => {
                    const priorityColor = getPriorityColor(wisp.priority);
                    const statusColor = getStatusColor(wisp.status);

                    return (
                      <Pressable
                        key={wisp.id}
                        onPress={() => {
                          setDrawerOpen(false);
                        }}
                        className="rounded-lg px-3 py-2 active:bg-secondary">
                        <View className="flex-1">
                          <Text
                            className="text-sm"
                            style={{ fontFamily: 'Manrope_500Medium', color: '#000000' }}>
                            {wisp.title}
                          </Text>

                          {/* Priority and Status Pills */}
                          <View className="flex-row gap-2 mt-1.5">
                            <View style={{ backgroundColor: priorityColor.bg }} className="rounded-full px-2 py-0.5">
                              <Text className="text-[10px] font-semibold uppercase" style={{ color: priorityColor.text }}>
                                {wisp.priority}
                              </Text>
                            </View>
                            <View style={{ backgroundColor: statusColor.bg }} className="rounded-full px-2 py-0.5">
                              <Text className="text-[10px] font-semibold" style={{ color: statusColor.text }}>
                                {wisp.status}
                              </Text>
                            </View>
                          </View>

                          {wisp.preview && (
                            <Text
                              className="mt-1.5 text-xs"
                              numberOfLines={2}
                              style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                              {wisp.preview}
                            </Text>
                          )}
                          <Text
                            className="mt-1 text-xs"
                            style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                            {wisp.timestamp}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {/* Settings Footer */}
                <View className="border-t border-border px-2 py-2">
                  <Pressable
                    onPress={() => {
                      setDrawerOpen(false);
                    }}
                    className="flex-row items-center gap-3 rounded-lg px-3 py-3 active:bg-secondary">
                    <SettingsIcon size={18} color="#737373" />
                    <Text
                      className="text-sm"
                      style={{ fontFamily: 'Manrope_500Medium', color: '#000000' }}>
                      Settings
                    </Text>
                  </Pressable>
                </View>
              </View>
              </Animated.View>
            </GestureDetector>
          </View>
        </Modal>
      )}
    </View>
  );
}
