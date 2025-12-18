import { UserMenu } from '@/components/wisp/user-menu';
import { SiriOrb } from '@/components/wisp/siri-orb';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/lib/auth-context';
import { fetchWisps, updateWisp, updateParsedVersion, deleteWisp, sendWispToNotion, formatRelativeTime, formatExactDate, type Wisp } from '@/lib/api';
import { Animated, Pressable, View, Modal, ScrollView, Dimensions, Platform, Keyboard, KeyboardEvent, TouchableWithoutFeedback, Easing, TextInput, KeyboardAvoidingView, StyleSheet, Alert } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import ReanimatedAnimated, { FadeIn, FadeOut, SlideInUp, SlideOutUp } from 'react-native-reanimated';
import * as React from 'react';
import {
  ArrowUpRightIcon,
  MenuIcon,
  PlusIcon,
  SettingsIcon,
  XIcon,
  MoreVerticalIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  Trash,
  FileText,
  Eye,
  MessageSquareText,
} from 'lucide-react-native';
import { useVoiceAgent } from '@/hooks/useVoiceAgent';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const KEYBOARD_INPUT_SPACING = 0;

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
    description: 'Need to compile all the Q4 metrics including revenue growth, user acquisition, and product launches. Create a comprehensive deck for the board meeting next week. Include competitor analysis and market trends.\n\nKey sections:\n- Executive summary\n- Financial performance\n- Product roadmap\n- Team updates',
    transcript: 'You: Can you help me prepare the Q4 planning deck?\n\nWisp: Of course! I can help you gather the key metrics and structure your presentation. Let me start by pulling together your Q4 data...',
    timestamp: '2m ago',
    exactTimestamp: '2025-12-05', // Placeholder
    priority: 'high',
    status: 'in-progress',
  },
  {
    id: '2',
    title: 'Standup follow-ups with Jay',
    preview: 'Check in about MCP rollout timeline',
    description: 'Schedule a follow-up meeting with Jay to discuss the MCP rollout timeline and address any blockers.',
    transcript: 'You: Remind me to follow up with Jay about MCP.\n\nWisp: Got it! I\'ll help you track this follow-up...',
    timestamp: '25m ago',
    exactTimestamp: '2025-12-05', // Placeholder
    priority: 'medium',
    status: 'pending',
  },
  {
    id: '3',
    title: 'Customer feedback summary',
    preview: 'Compile notes from support tickets and user interviews',
    description: 'Summarize all customer feedback from the past month, including support tickets and user interview notes.',
    transcript: 'You: I need to compile customer feedback.\n\nWisp: I can help organize that for you...',
    timestamp: '1h ago',
    exactTimestamp: '2025-12-05', // Placeholder
    priority: 'high',
    status: 'done',
  },
  {
    id: '4',
    title: 'Review hiring pipeline',
    preview: 'Check candidate status for engineering roles',
    description: 'Review current candidates in the hiring pipeline for senior engineering positions.',
    transcript: 'You: What\'s the status of our engineering hires?\n\nWisp: Let me pull up the hiring pipeline...',
    timestamp: '3h ago',
    exactTimestamp: '2025-12-05', // Placeholder
    priority: 'low',
    status: 'pending',
  },
  {
    id: '5',
    title: 'Schedule team offsite',
    preview: 'Find dates and venues for Q1 team gathering',
    description: 'Research and book venue for Q1 2024 team offsite. Consider locations within 2 hours of SF.',
    transcript: 'You: Help me plan the team offsite.\n\nWisp: I\'d be happy to help with that...',
    timestamp: '5h ago',
    exactTimestamp: '2025-12-05', // Placeholder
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
    case 'in_progress': return { bg: '#E0E7FF', text: '#4F46E5' }; // Indigo
    case 'pending': return { bg: '#F3F4F6', text: '#6B7280' }; // Gray
    default: return { bg: '#F3F4F6', text: '#6B7280' };
  }
};

// Helper to format status for display (in_progress -> In Progress)
const formatStatus = (status: string) => {
  return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

// Markdown styles for rendering descriptions
const markdownStyles = StyleSheet.create({
  body: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 16,
    color: '#000000',
    lineHeight: 24,
  },
  heading1: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    marginTop: 16,
    marginBottom: 8,
  },
  heading2: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 20,
    marginTop: 12,
    marginBottom: 6,
  },
  heading3: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 18,
    marginTop: 8,
    marginBottom: 4,
  },
  bullet_list: {
    marginVertical: 8,
  },
  ordered_list: {
    marginVertical: 8,
  },
  list_item: {
    marginVertical: 4,
  },
  strong: {
    fontFamily: 'Manrope_700Bold',
  },
  em: {
    fontStyle: 'italic',
  },
  code_inline: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 14,
  },
  code_block: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
    marginVertical: 8,
  },
  blockquote: {
    borderLeftWidth: 4,
    borderLeftColor: '#E5E5E5',
    paddingLeft: 12,
    marginVertical: 8,
    opacity: 0.8,
  },
  link: {
    color: '#4B4ACF',
  },
});

// Helper type for UI display
type DisplayWisp = {
  id: string;
  parsedVersionId: string | null; // ID of the first parsed version for updates
  title: string;
  description: string;
  transcript: string;
  timestamp: string; // Formatted relative time (e.g., "2m ago", "1h ago")
  exactTimestamp: string; // Formatted exact date (e.g., "YYYY-MM-DD")
  priority: 'low' | 'medium' | 'high';
  status: string;
  confidence: number | null;
};

export default function DashboardScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { session } = useAuth();
  
  const {
    isListening: isRecording,
    isAgentSpeaking,
    isConnected,
    startSession,
    stopSession,
    latestWisp,
    transcript
  } = useVoiceAgent();

  // Handle deep link action for recording
  React.useEffect(() => {
    if (params.action === 'record' && !isRecording) {
      // Clear param to prevent loop (although router.push handles history)
      router.setParams({ action: '' });
      startSession();
    }
  }, [params.action]);

  // Effect to handle new wisps from voice agent
  React.useEffect(() => {
    if (latestWisp) {
      const pv = latestWisp.parsed_versions?.[0];
      const newDisplayWisp: DisplayWisp = {
        id: latestWisp.id,
        parsedVersionId: pv?.id || null,
        title: pv?.title || 'Untitled Wisp',
        description: pv?.description || '',
        transcript: latestWisp.transcript || '',
        timestamp: 'just now',
        exactTimestamp: formatExactDate(latestWisp.updated_at), // Assuming updated_at is the relevant date
        priority: (pv?.priority as any) || 'medium',
        status: latestWisp.status,
        confidence: pv?.confidence ?? null,
      };

      setWisps(prev => {
        // Check if already exists to avoid duplicates
        const exists = prev.find(w => w.id === newDisplayWisp.id);
        if (exists) {
            return prev.map(w => w.id === newDisplayWisp.id ? newDisplayWisp : w);
        }
        return [newDisplayWisp, ...prev];
      });
    }
  }, [latestWisp]);

  const [chatInput, setChatInput] = React.useState('');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedWisp, setSelectedWisp] = React.useState<DisplayWisp | null>(null);
  const [wispTitle, setWispTitle] = React.useState('');
  const [wispDescription, setWispDescription] = React.useState('');
  const [transcriptModalVisible, setTranscriptModalVisible] = React.useState(false);
  const [wispPreviewVisible, setWispPreviewVisible] = React.useState(false);
  const [detailScrollY, setDetailScrollY] = React.useState(0);
  const [priorityDropdownOpen, setPriorityDropdownOpen] = React.useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = React.useState(false);

  // Real data state
  const [wisps, setWisps] = React.useState<DisplayWisp[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const slideAnim = React.useRef(new Animated.Value(-SCREEN_WIDTH * 0.8)).current;
  const backdropOpacity = React.useRef(new Animated.Value(0)).current;
  const cardsTranslateY = React.useRef(new Animated.Value(0)).current;
  const inputTranslateY = React.useRef(new Animated.Value(0)).current;
  const longPressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const isIOS = Platform.OS === 'ios';
  const showFloatingChrome = detailScrollY > 12;

  // Delete wisp
  const handleDeleteWisp = async () => {
    if (!selectedWisp || !session?.access_token) return;

    try {
      await deleteWisp(selectedWisp.id, session.access_token);
      setWisps(prev => prev.filter(w => w.id !== selectedWisp.id));
      setModalVisible(false);
      setSelectedWisp(null);
    } catch (err) {
      console.error('Failed to delete wisp:', err);
    }
  };

  // Save current wisp changes to backend
  const saveCurrentWisp = React.useCallback(async () => {
    if (!selectedWisp || !selectedWisp.parsedVersionId || !session?.access_token) {
      return;
    }

    // Check if anything changed
    const titleChanged = wispTitle !== selectedWisp.title;
    const descriptionChanged = wispDescription !== selectedWisp.description;

    if (!titleChanged && !descriptionChanged) {
      return;
    }

    try {
      const updates: { title?: string; description?: string } = {};
      if (titleChanged) updates.title = wispTitle;
      if (descriptionChanged) updates.description = wispDescription;

      await updateParsedVersion(
        selectedWisp.id,
        selectedWisp.parsedVersionId,
        updates,
        session.access_token
      );

      // Update local state - move to top and update timestamp
      const updatedWisp = {
        ...selectedWisp,
        title: wispTitle,
        description: wispDescription,
        timestamp: 'just now',
        exactTimestamp: formatExactDate(new Date().toISOString()), // Updated to now
      };
      setSelectedWisp(updatedWisp);
      setWisps(prev => {
        const filtered = prev.filter(w => w.id !== selectedWisp.id);
        return [updatedWisp, ...filtered];
      });

      console.log('Wisp saved successfully');
    } catch (err) {
      console.error('Failed to save wisp:', err);
      // Could show a toast here
    }
  }, [selectedWisp, wispTitle, wispDescription, session?.access_token]);

  // Auto-save after 2 seconds of no typing
  React.useEffect(() => {
    if (!selectedWisp) return;

    const timer = setTimeout(() => {
      saveCurrentWisp();
    }, 2000);

    return () => clearTimeout(timer);
  }, [wispTitle, wispDescription, saveCurrentWisp, selectedWisp]);

  // Fetch wisps on mount
  React.useEffect(() => {
    async function loadWisps() {
      if (!session?.access_token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await fetchWisps(session.access_token);

        // Transform API data to display format
        const displayWisps: DisplayWisp[] = data.map((wisp) => {
          const firstParsed = wisp.parsed_versions[0];
          return {
            id: wisp.id,
            parsedVersionId: firstParsed?.id ?? null,
            title: firstParsed?.title ?? 'Untitled Wisp',
            description: firstParsed?.description ?? '',
            transcript: wisp.transcript ?? '',
            timestamp: formatRelativeTime(wisp.updated_at),
            exactTimestamp: formatExactDate(wisp.updated_at), // Add exact timestamp
            priority: firstParsed?.priority ?? 'medium',
            status: wisp.status, // Now directly uses pending, in_progress, done
            confidence: firstParsed?.confidence ?? null,
          };
        });

        setWisps(displayWisps);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch wisps:', err);
        setError('Failed to load wisps');
      } finally {
        setLoading(false);
      }
    }

    loadWisps();
  }, [session?.access_token]);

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
            {selectedWisp ? wispTitle : 'Wisp'}
          </Text>

          {/* User Menu - Just Avatar */}
          <UserMenu />
        </View>
      </SafeAreaView>

      {/* Main Content */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View className="flex-1">
          {!selectedWisp ? (
            <>
              {/* Siri Orb - remains centered */}
              <View className="flex-1 items-center justify-center px-4" style={{ paddingTop: 40, paddingBottom: 20 }}>
                {isConnected && (
                  <ReanimatedAnimated.View 
                    entering={FadeIn.duration(500)}
                    exiting={FadeOut.duration(300)}
                    className="absolute top-0 left-4 right-4 flex-row justify-between z-10"
                    style={{ marginTop: 10 }}
                  >
                     {/* Preview Button */}
                     <Button
                       className="h-12 w-12 rounded-full items-center justify-center"
                       style={{ backgroundColor: 'rgba(92, 100, 246, 0.15)' }}
                       onPress={() => setWispPreviewVisible(true)}
                     >
                       <Eye size={24} color="#5c64f6" />
                     </Button>

                     {/* Transcript Button */}
                     <Button
                       className="h-12 w-12 rounded-full items-center justify-center"
                       style={{ backgroundColor: 'rgba(92, 100, 246, 0.15)' }}
                       onPress={() => setTranscriptModalVisible(true)}
                     >
                       <MessageSquareText size={24} color="#5c64f6" />
                     </Button>
                  </ReanimatedAnimated.View>
                )}

                <Pressable
                  accessibilityRole="button"
                  onPress={() => isRecording ? stopSession() : startSession()}
                  onPressIn={() => {
                    longPressTimer.current = setTimeout(() => {
                      setTranscriptModalVisible(true);
                    }, 500);
                  }}
                  onPressOut={() => {
                    if (longPressTimer.current) {
                      clearTimeout(longPressTimer.current);
                      longPressTimer.current = null;
                    }
                  }}
                  className="items-center justify-center"
                  style={{ marginBottom: 32 }}>
                  <SiriOrb
                    size={180}
                    isRecording={isRecording}
                    isSpeaking={isAgentSpeaking}
                  />
                </Pressable>

                <Text
                  className="text-sm"
                  style={{ fontFamily: 'Manrope_500Medium', color: '#737373' }}>
                  {isAgentSpeaking ? 'Speaking...' : isRecording ? 'Listening...' : 'Tap to capture a wisp'}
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
            </>
          ) : (
            /* Wisp Detail View */
            <KeyboardAvoidingView
              style={{ flex: 1 }}
              behavior={isIOS ? 'padding' : undefined}
              keyboardVerticalOffset={insets.top + 140}>
              <View className="flex-1">
              {/* Top Left - Orb */}
              <View
                style={{
                  position: 'absolute',
                  top: 16,
                  left: 12,
                  zIndex: 20,
                  width: 64,
                  height: 64,
                }}>
                {showFloatingChrome ? (
                  <ReanimatedAnimated.View
                    entering={FadeIn}
                    exiting={FadeOut}
                    style={{ position: 'absolute', top: 0, left: 0 }}>
                    <Card className="rounded-full" style={{ width: 64, height: 64 }} />
                  </ReanimatedAnimated.View>
                ) : null}
                <Pressable
                  onPress={async () => {
                    await saveCurrentWisp();
                    setSelectedWisp(null);
                    if (!isRecording) {
                      startSession();
                    }
                  }}
                  className="items-center justify-center"
                  style={{ position: 'absolute', top: 7, left: 7 }}>
                  <SiriOrb
                    size={50}
                    isRecording={isRecording}
                    isSpeaking={isAgentSpeaking}
                  />
                </Pressable>
              </View>

              {/* Top Right - Integrations 3-dot menu */}
              <View
                style={{
                  position: 'absolute',
                  top: 22,
                  right: 12,
                  zIndex: 20,
                  width: 48,
                  height: 48,
                }}>
                {showFloatingChrome ? (
                  <ReanimatedAnimated.View
                    entering={FadeIn}
                    exiting={FadeOut}
                    style={{ position: 'absolute', top: 0, right: 0 }}>
                    <Card className="rounded-full" style={{ width: 48, height: 48 }} />
                  </ReanimatedAnimated.View>
                ) : null}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Pressable
                      className="rounded-full active:bg-secondary"
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: 48,
                        height: 48,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                      <MoreVerticalIcon size={20} color="#000000" />
                    </Pressable>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent insets={{ top: insets.top, bottom: insets.bottom, left: 4, right: 4 }} className="w-56">
                    <DropdownMenuItem onPress={handleDeleteWisp}>
                      <Text style={{ color: '#DC2626' }}>Delete Wisp</Text>
                      <Trash size={16} color="#DC2626" style={{ marginLeft: 'auto' }} />
                    </DropdownMenuItem>
                    <DropdownMenuItem onPress={() => setTranscriptModalVisible(true)}>
                      <Text>View Transcript</Text>
                      <FileText size={16} color="#000000" style={{ marginLeft: 'auto' }} />
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>
                      <Text>Send to...</Text>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onPress={async () => {
                      if (!selectedWisp || !session?.access_token) return;
                      try {
                        console.log('Sending wisp to Notion:', selectedWisp.id);
                        await sendWispToNotion(selectedWisp.id, session.access_token);
                        console.log('Successfully sent to Notion');
                        Alert.alert('Success', 'Wisp sent to Notion successfully.');
                      } catch (err) {
                        console.error('Failed to send to Notion:', err);
                        Alert.alert('Error', 'Failed to send to Notion. Please check your configuration.');
                      }
                    }}>
                      <Text>Notion</Text>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Text>Google Docs</Text>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Text>Slack</Text>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </View>

              <ScrollView
                className="flex-1 px-6 py-4"
                contentContainerStyle={{ paddingTop: 90, paddingBottom: insets.bottom + 260 }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                onScroll={(event) => {
                  setDetailScrollY(event.nativeEvent.contentOffset.y);
                }}
                scrollEventThrottle={16}>
                  {/* Content area */}
                  <View className="flex-1">
                    {/* Editable Title - multiline allowed in detail view */}
                    <TextInput
                      value={wispTitle}
                      onChangeText={setWispTitle}
                      placeholder="Wisp title..."
                      className="text-2xl font-bold mb-3"
                      style={{
                        fontFamily: 'Manrope_700Bold',
                        color: '#000000',
                        padding: 0,
                        minHeight: 40,
                      }}
                      placeholderTextColor="#A0A0A0"
                      multiline
                      scrollEnabled={false}
                    />

                    {selectedWisp && (
                      <Text className="text-sm text-gray-500 mb-4" style={{ fontFamily: 'Manrope_400Regular' }}>
                        {selectedWisp.timestamp} ({selectedWisp.exactTimestamp})
                      </Text>
                    )}

                    {/* Priority and Status Dropdowns */}
                    {selectedWisp && (
                      <View className="flex-row gap-2 mb-4">
                        {/* Priority Dropdown */}
                        <DropdownMenu onOpenChange={setPriorityDropdownOpen}>
                          <DropdownMenuTrigger asChild>
                            <Pressable style={{ backgroundColor: getPriorityColor(selectedWisp.priority).bg }} className="flex-row items-center rounded-full px-3 py-1 gap-1">
                              <Text className="text-xs font-semibold" style={{ color: getPriorityColor(selectedWisp.priority).text, fontFamily: 'Manrope_600SemiBold' }}>
                                Priority: {selectedWisp.priority.charAt(0).toUpperCase() + selectedWisp.priority.slice(1)}
                              </Text>
                              {priorityDropdownOpen ? (
                                <ChevronUpIcon size={12} color={getPriorityColor(selectedWisp.priority).text} />
                              ) : (
                                <ChevronDownIcon size={12} color={getPriorityColor(selectedWisp.priority).text} />
                              )}
                            </Pressable>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent insets={{ top: insets.top, bottom: insets.bottom, left: 4, right: 4 }} className="w-40">
                            <DropdownMenuLabel>
                              <Text>Set Priority</Text>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onPress={async () => {
                              if (!selectedWisp.parsedVersionId || !session?.access_token) return;
                              try {
                                await updateParsedVersion(selectedWisp.id, selectedWisp.parsedVersionId, { priority: 'low' }, session.access_token);
                                const updatedWisp = { ...selectedWisp, priority: 'low' as const, timestamp: 'just now' };
                                setSelectedWisp(updatedWisp);
                                setWisps(prev => {
                                  const updated = prev.map(w => w.id === selectedWisp.id ? updatedWisp : w);
                                  return [updatedWisp, ...updated.filter(w => w.id !== selectedWisp.id)];
                                });
                              } catch (err) { console.error('Failed to update priority:', err); }
                            }}>
                              <Text style={{ color: '#2563EB' }}>Low</Text>
                            </DropdownMenuItem>
                            <DropdownMenuItem onPress={async () => {
                              if (!selectedWisp.parsedVersionId || !session?.access_token) return;
                              try {
                                await updateParsedVersion(selectedWisp.id, selectedWisp.parsedVersionId, { priority: 'medium' }, session.access_token);
                                const updatedWisp = { ...selectedWisp, priority: 'medium' as const, timestamp: 'just now' };
                                setSelectedWisp(updatedWisp);
                                setWisps(prev => {
                                  const updated = prev.map(w => w.id === selectedWisp.id ? updatedWisp : w);
                                  return [updatedWisp, ...updated.filter(w => w.id !== selectedWisp.id)];
                                });
                              } catch (err) { console.error('Failed to update priority:', err); }
                            }}>
                              <Text style={{ color: '#D97706' }}>Medium</Text>
                            </DropdownMenuItem>
                            <DropdownMenuItem onPress={async () => {
                              if (!selectedWisp.parsedVersionId || !session?.access_token) return;
                              try {
                                await updateParsedVersion(selectedWisp.id, selectedWisp.parsedVersionId, { priority: 'high' }, session.access_token);
                                const updatedWisp = { ...selectedWisp, priority: 'high' as const, timestamp: 'just now' };
                                setSelectedWisp(updatedWisp);
                                setWisps(prev => {
                                  const updated = prev.map(w => w.id === selectedWisp.id ? updatedWisp : w);
                                  return [updatedWisp, ...updated.filter(w => w.id !== selectedWisp.id)];
                                });
                              } catch (err) { console.error('Failed to update priority:', err); }
                            }}>
                              <Text style={{ color: '#DC2626' }}>High</Text>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Status Dropdown */}
                        <DropdownMenu onOpenChange={setStatusDropdownOpen}>
                          <DropdownMenuTrigger asChild>
                            <Pressable style={{ backgroundColor: getStatusColor(selectedWisp.status).bg }} className="flex-row items-center rounded-full px-3 py-1 gap-1">
                              <Text className="text-xs font-semibold" style={{ color: getStatusColor(selectedWisp.status).text, fontFamily: 'Manrope_600SemiBold' }}>
                                Status: {formatStatus(selectedWisp.status)}
                              </Text>
                              {statusDropdownOpen ? (
                                <ChevronUpIcon size={12} color={getStatusColor(selectedWisp.status).text} />
                              ) : (
                                <ChevronDownIcon size={12} color={getStatusColor(selectedWisp.status).text} />
                              )}
                            </Pressable>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent insets={{ top: insets.top, bottom: insets.bottom, left: 4, right: 4 }} className="w-40">
                            <DropdownMenuLabel>
                              <Text>Set Status</Text>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onPress={async () => {
                              if (!session?.access_token) return;
                              try {
                                await updateWisp(selectedWisp.id, { status: 'pending' }, session.access_token);
                                const updatedWisp = { ...selectedWisp, status: 'pending', timestamp: 'just now' };
                                setSelectedWisp(updatedWisp);
                                setWisps(prev => {
                                  const updated = prev.map(w => w.id === selectedWisp.id ? updatedWisp : w);
                                  return [updatedWisp, ...updated.filter(w => w.id !== selectedWisp.id)];
                                });
                              } catch (err) { console.error('Failed to update status:', err); }
                            }}>
                              <Text style={{ color: '#6B7280' }}>Pending</Text>
                            </DropdownMenuItem>
                            <DropdownMenuItem onPress={async () => {
                              if (!session?.access_token) return;
                              try {
                                await updateWisp(selectedWisp.id, { status: 'in_progress' }, session.access_token);
                                const updatedWisp = { ...selectedWisp, status: 'in_progress', timestamp: 'just now' };
                                setSelectedWisp(updatedWisp);
                                setWisps(prev => {
                                  const updated = prev.map(w => w.id === selectedWisp.id ? updatedWisp : w);
                                  return [updatedWisp, ...updated.filter(w => w.id !== selectedWisp.id)];
                                });
                              } catch (err) { console.error('Failed to update status:', err); }
                            }}>
                              <Text style={{ color: '#4F46E5' }}>In Progress</Text>
                            </DropdownMenuItem>
                            <DropdownMenuItem onPress={async () => {
                              if (!session?.access_token) return;
                              try {
                                await updateWisp(selectedWisp.id, { status: 'done' }, session.access_token);
                                const updatedWisp = { ...selectedWisp, status: 'done', timestamp: 'just now' };
                                setSelectedWisp(updatedWisp);
                                setWisps(prev => {
                                  const updated = prev.map(w => w.id === selectedWisp.id ? updatedWisp : w);
                                  return [updatedWisp, ...updated.filter(w => w.id !== selectedWisp.id)];
                                });
                              } catch (err) { console.error('Failed to update status:', err); }
                            }}>
                              <Text style={{ color: '#059669' }}>Done</Text>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </View>
                    )}

                    {/* Editable Description with Markdown Rendering

                        TODO: Add rich text editor for users who don't know markdown
                        For now: users edit raw markdown, it renders nicely
                        The AI agent generates markdown formatting automatically
                    */}
                    <TextInput
                      value={wispDescription}
                      onChangeText={setWispDescription}
                      placeholder="Start typing your wisp details..."
                      className="text-base"
                      style={{
                        fontFamily: 'Manrope_400Regular',
                        color: '#000000',
                        padding: 0,
                        minHeight: 200,
                        textAlignVertical: 'top',
                      }}
                      placeholderTextColor="#A0A0A0"
                      multiline
                      scrollEnabled={false}
                    />

                    {/* Markdown Preview - shows rendered version below the editor */}
                    {wispDescription.trim() !== '' && (
                      <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#E5E5E5' }}>
                        <Text style={{ fontFamily: 'Manrope_500Medium', fontSize: 12, color: '#737373', marginBottom: 8 }}>
                          Preview
                        </Text>
                        <Markdown style={markdownStyles}>
                          {wispDescription}
                        </Markdown>
                      </View>
                    )}
                  </View>
              </ScrollView>
              </View>
            </KeyboardAvoidingView>
          )}
        </View>
      </TouchableWithoutFeedback>

      {/*
        ============================================================================
        CHAT INPUT - NOT YET IMPLEMENTED
        ============================================================================

        This chatbar is meant to send text messages to the Wisp AI agent.
        The same OpenAI Realtime API agent that handles voice can also handle text!

        Implementation needed:
        1. Connect to WebSocket at /api/v1/voice/ws (same endpoint as voice)
        2. Send text messages through the websocket instead of audio
        3. Receive text responses back from the agent
        4. The agent will call the same tools (generate_wisp, edit_parsed_version, etc.)

        The OpenAI Realtime API supports both audio AND text input/output.
        So users can either:
        - Tap the orb to speak (voice mode)
        - Type in this chatbar (text mode)

        Both use the same agent, tools, and wisp_service.

        For now this is just a placeholder UI.
        ============================================================================
      */}
      <Animated.View
        style={{
          backgroundColor: '#FFFFFF',
          paddingBottom: insets.bottom,
          transform: [{ translateY: inputTranslateY }],
        }}>
        <View className="border-t border-border px-4 py-3" style={{ backgroundColor: '#FFFFFF' }}>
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
                // TODO: Send chatInput to WebSocket agent
                if (chatInput.trim()) {
                  console.log('TODO: Send to agent:', chatInput);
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
                <View className="px-4 py-3">
                  <Button
                    onPress={async () => {
                      await saveCurrentWisp();
                      setSelectedWisp(null);
                      setWispTitle('');
                      setWispDescription('');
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
                <ScrollView className="flex-1 px-2 py-1 border-t border-border">
                  {loading ? (
                    <View className="items-center justify-center py-8">
                      <Text style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                        Loading wisps...
                      </Text>
                    </View>
                  ) : error ? (
                    <View className="items-center justify-center py-8">
                      <Text style={{ fontFamily: 'Manrope_400Regular', color: '#DC2626' }}>
                        {error}
                      </Text>
                    </View>
                  ) : wisps.length === 0 ? (
                    <View className="items-center justify-center py-8">
                      <Text style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                        No wisps yet
                      </Text>
                    </View>
                  ) : (
                    wisps.map((wisp) => {
                      const priorityColor = getPriorityColor(wisp.priority);
                      const statusColor = getStatusColor(wisp.status);

                      return (
                        <Pressable
                          key={wisp.id}
                          onPress={async () => {
                            await saveCurrentWisp();
                            setSelectedWisp(wisp);
                            setWispTitle(wisp.title);
                            setWispDescription(wisp.description);
                            setDrawerOpen(false);
                          }}
                          className="rounded-lg px-3 py-2 active:bg-secondary">
                          <View className="flex-1">
                            <Text
                              className="text-sm"
                              numberOfLines={1}
                              style={{ fontFamily: 'Manrope_500Medium', color: '#000000' }}>
                              {wisp.title}
                            </Text>

                            {/* Priority, Status, and Confidence Pills */}
                            <View className="flex-row gap-2 mt-1.5 flex-wrap">
                              <View style={{ backgroundColor: priorityColor.bg }} className="rounded-full px-2 py-0.5">
                                <Text className="text-[10px] font-semibold" style={{ color: priorityColor.text }}>
                                  Priority: {wisp.priority.charAt(0).toUpperCase() + wisp.priority.slice(1)}
                                </Text>
                              </View>
                              <View style={{ backgroundColor: statusColor.bg }} className="rounded-full px-2 py-0.5">
                                <Text className="text-[10px] font-semibold" style={{ color: statusColor.text }}>
                                  Status: {formatStatus(wisp.status)}
                                </Text>
                              </View>
                              {wisp.confidence !== null && wisp.confidence !== undefined && (
                                <View style={{ backgroundColor: '#E0F2FE' }} className="rounded-full px-2 py-0.5">
                                  <Text className="text-[10px] font-semibold" style={{ color: '#0369A1' }}>
                                    {Math.round(wisp.confidence * 100)}%
                                  </Text>
                                </View>
                              )}
                            </View>

                            {wisp.description && (
                              <Text
                                className="mt-1.5 text-xs"
                                numberOfLines={2}
                                style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                                {wisp.description}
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
                    })
                  )}
                </ScrollView>

                {/* Settings Footer */}
                <View
                  className="border-t border-border px-2 pt-2"
                  style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
                  <Pressable
                    onPress={() => {
                      setDrawerOpen(false);
                      router.push('/settings');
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

      {/* Wisp Preview Modal */}
      {wispPreviewVisible && (
        <Modal
          animationType="none"
          transparent
          visible={wispPreviewVisible}
          onRequestClose={() => setWispPreviewVisible(false)}>
          <View className="flex-1">
            <ReanimatedAnimated.View
              entering={FadeIn.duration(200)}
              exiting={FadeOut.duration(150)}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
              }}>
              <Pressable
                style={{ flex: 1 }}
                onPress={() => setWispPreviewVisible(false)}
              />
            </ReanimatedAnimated.View>
            <ReanimatedAnimated.View
              entering={SlideInUp.duration(300)}
              exiting={SlideOutUp.duration(200)}
              style={{
                position: 'absolute',
                left: 16,
                right: 16,
                top: insets.top + 70,
                bottom: insets.bottom + 80,
              }}
            >
              <View className="flex-1 rounded-3xl border border-border shadow-2xl overflow-hidden" style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
                <View className="flex-row items-center justify-between border-b border-border px-6 py-4">
                  <Text className="text-lg font-semibold" style={{ fontFamily: 'Manrope_600SemiBold' }}>
                    Wisp Preview
                  </Text>
                  <Pressable onPress={() => setWispPreviewVisible(false)} className="rounded-lg p-1.5 active:bg-secondary">
                    <XIcon size={22} color="#000000" />
                  </Pressable>
                </View>

                <ScrollView className="flex-1 px-6 py-4">
                  {latestWisp ? (
                    <View>
                        {(() => {
                            const pv = latestWisp.parsed_versions?.[0];
                            const tempDisplayWisp = {
                                id: latestWisp.id,
                                parsedVersionId: pv?.id || null,
                                title: pv?.title || 'Untitled Wisp',
                                description: pv?.description || '',
                                transcript: latestWisp.transcript || '',
                                timestamp: formatRelativeTime(latestWisp.updated_at),
                                exactTimestamp: formatExactDate(latestWisp.updated_at),
                                priority: (pv?.priority as any) || 'medium',
                                status: latestWisp.status,
                                confidence: pv?.confidence ?? null,
                            };
                            const priorityColor = getPriorityColor(tempDisplayWisp.priority);
                            const statusColor = getStatusColor(tempDisplayWisp.status);

                            return (
                                <>
                                    <Text className="text-xl font-bold mb-2" style={{ fontFamily: 'Manrope_700Bold' }}>
                                      {tempDisplayWisp.title}
                                    </Text>

                                    <Text className="text-sm text-gray-500 mb-4" style={{ fontFamily: 'Manrope_400Regular' }}>
                                        {tempDisplayWisp.timestamp} ({tempDisplayWisp.exactTimestamp})
                                    </Text>

                                    {/* Priority, Status, and Confidence Pills */}
                                    <View className="flex-row gap-2 mb-4 flex-wrap">
                                        <View style={{ backgroundColor: priorityColor.bg }} className="rounded-full px-3 py-1">
                                            <Text className="text-xs font-semibold" style={{ color: priorityColor.text, fontFamily: 'Manrope_600SemiBold' }}>
                                                Priority: {tempDisplayWisp.priority.charAt(0).toUpperCase() + tempDisplayWisp.priority.slice(1)}
                                            </Text>
                                        </View>
                                        <View style={{ backgroundColor: statusColor.bg }} className="rounded-full px-3 py-1">
                                            <Text className="text-xs font-semibold" style={{ color: statusColor.text, fontFamily: 'Manrope_600SemiBold' }}>
                                                Status: {formatStatus(tempDisplayWisp.status)}
                                            </Text>
                                        </View>
                                        {tempDisplayWisp.confidence !== null && tempDisplayWisp.confidence !== undefined && (
                                            <View style={{ backgroundColor: '#E0F2FE' }} className="rounded-full px-3 py-1">
                                                <Text className="text-xs font-semibold" style={{ color: '#0369A1', fontFamily: 'Manrope_600SemiBold' }}>
                                                    Confidence: {Math.round(tempDisplayWisp.confidence * 100)}%
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    {tempDisplayWisp.description ? (
                                         <Markdown style={markdownStyles}>
                                            {tempDisplayWisp.description}
                                         </Markdown>
                                    ) : (
                                        <Text className="text-gray-500 italic" style={{ fontFamily: 'Manrope_400Regular' }}>
                                            Listening for details...
                                        </Text>
                                    )}
                                </>
                            );
                        })()}
                    </View>
                  ) : (
                    <View className="flex-1 items-center justify-center">
                      <Text className="text-base text-center" style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                        Start speaking to create a wisp...
                      </Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            </ReanimatedAnimated.View>
          </View>
        </Modal>
      )}

      {/* Transcript Modal */}
      {transcriptModalVisible && (
        <Modal
          animationType="none"
          transparent
          visible={transcriptModalVisible}
          onRequestClose={() => setTranscriptModalVisible(false)}>
          <View className="flex-1">
            {/* Backdrop fades in/out */}
            <ReanimatedAnimated.View
              entering={FadeIn.duration(200)}
              exiting={FadeOut.duration(150)}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
              }}>
              <Pressable
                style={{ flex: 1 }}
                onPress={() => setTranscriptModalVisible(false)}
              />
            </ReanimatedAnimated.View>
            {/* Card slides up */}
            <ReanimatedAnimated.View
              entering={SlideInUp.duration(300)}
              exiting={SlideOutUp.duration(200)}
              style={{
                position: 'absolute',
                left: 16,
                right: 16,
                top: insets.top + 70,
                bottom: insets.bottom + 80,
              }}
            >
              <View className="flex-1 rounded-3xl border border-border shadow-2xl overflow-hidden" style={{ backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
                {/* Header */}
                <View className="flex-row items-center justify-between border-b border-border px-6 py-4">
                  <Text className="text-lg font-semibold" style={{ fontFamily: 'Manrope_600SemiBold' }}>
                    Conversation Transcript
                  </Text>
                  <Pressable onPress={() => setTranscriptModalVisible(false)} className="rounded-lg p-1.5 active:bg-secondary">
                    <XIcon size={22} color="#000000" />
                  </Pressable>
                </View>

                {/* Transcript Content */}
                <ScrollView className="flex-1 px-6 py-4">
                  {selectedWisp ? (
                    <Text className="text-base leading-relaxed" style={{ fontFamily: 'Manrope_400Regular', color: '#000000' }}>
                      {selectedWisp.transcript}
                    </Text>
                  ) : transcript && transcript.length > 0 ? (
                    <View>
                        {transcript.map((item, index) => (
                            <View key={index} className="mb-4">
                                <Text className={`text-xs font-bold mb-1 ${item.role === 'user' ? 'text-blue-600' : 'text-green-600'}`} style={{ fontFamily: 'Manrope_700Bold' }}>
                                    {item.role === 'user' ? 'You' : 'Wisp'}
                                </Text>
                                <Text className="text-base leading-relaxed" style={{ fontFamily: 'Manrope_400Regular', color: '#000000' }}>
                                    {item.text}
                                </Text>
                            </View>
                        ))}
                    </View>
                  ) : (
                    <View className="flex-1 items-center justify-center">
                      <Text className="text-base text-center" style={{ fontFamily: 'Manrope_400Regular', color: '#737373' }}>
                        No transcript available. Start a conversation to see the transcript here.
                      </Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            </ReanimatedAnimated.View>
          </View>
        </Modal>
      )}
    </View>
  );
}
