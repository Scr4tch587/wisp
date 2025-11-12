import * as React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type SiriOrbProps = {
  size?: number;
  isRecording?: boolean;
  colors?: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
};

export function SiriOrb({
  size = 160,
  isRecording = false,
  colors = {
    primary: '#4B4ACF',   // Indigo
    secondary: '#7C3AED', // Purple
    tertiary: '#A78BFA',  // Light Purple
  }
}: SiriOrbProps) {
  const centerX = size / 2;
  const centerY = size / 2;
  const baseRadius = size * 0.4;

  // Shared values for smooth looping animations
  const rotation = useSharedValue(0);
  const containerScale = useSharedValue(1);
  const blob1Scale = useSharedValue(1);
  const blob2Scale = useSharedValue(1);
  const blob3Scale = useSharedValue(1);

  // Start rotation once on mount
  React.useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 20000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  // Handle recording state changes
  React.useEffect(() => {
    if (isRecording) {
      // When listening: expand the entire container to 1.25x
      containerScale.value = withTiming(1.25, { duration: 300, easing: Easing.out(Easing.ease) });

      // Keep blobs at normal scale relative to container
      blob1Scale.value = withTiming(1.05, { duration: 300 });
      blob2Scale.value = withTiming(1.03, { duration: 300 });
      blob3Scale.value = withTiming(1.04, { duration: 300 });
    } else {
      // When idle: return to normal size and start gentle breathing
      containerScale.value = withTiming(1, { duration: 300, easing: Easing.inOut(Easing.ease) });

      blob1Scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );

      blob2Scale.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );

      blob3Scale.value = withRepeat(
        withSequence(
          withTiming(1.04, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    }
  }, [isRecording]);

  // Animated props for rotating blobs
  const blob1AnimatedProps = useAnimatedProps(() => {
    const angle = (rotation.value * Math.PI) / 180;
    const offsetX = Math.cos(angle) * (size * 0.15);
    const offsetY = Math.sin(angle) * (size * 0.15);
    return {
      cx: centerX + offsetX,
      cy: centerY + offsetY,
      r: baseRadius * blob1Scale.value,
    };
  });

  const blob2AnimatedProps = useAnimatedProps(() => {
    const angle = ((rotation.value + 120) * Math.PI) / 180;
    const offsetX = Math.cos(angle) * (size * 0.12);
    const offsetY = Math.sin(angle) * (size * 0.12);
    return {
      cx: centerX + offsetX,
      cy: centerY + offsetY,
      r: baseRadius * 0.9 * blob2Scale.value,
    };
  });

  const blob3AnimatedProps = useAnimatedProps(() => {
    const angle = ((rotation.value + 240) * Math.PI) / 180;
    const offsetX = Math.cos(angle) * (size * 0.1);
    const offsetY = Math.sin(angle) * (size * 0.1);
    return {
      cx: centerX + offsetX,
      cy: centerY + offsetY,
      r: baseRadius * 0.8 * blob3Scale.value,
    };
  });

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: containerScale.value }],
  }));

  return (
    <Animated.View style={[{ width: size, height: size }, containerAnimatedStyle]}>
      <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: '#F2F0FF' }}>
        <Svg width={size} height={size}>
        <Defs>
          {/* Gradient for blob 1 */}
          <RadialGradient id="gradient1" cx="50%" cy="50%">
            <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.8" />
            <Stop offset="50%" stopColor={colors.secondary} stopOpacity="0.5" />
            <Stop offset="100%" stopColor={colors.tertiary} stopOpacity="0" />
          </RadialGradient>

          {/* Gradient for blob 2 */}
          <RadialGradient id="gradient2" cx="50%" cy="50%">
            <Stop offset="0%" stopColor={colors.secondary} stopOpacity="0.7" />
            <Stop offset="60%" stopColor={colors.tertiary} stopOpacity="0.4" />
            <Stop offset="100%" stopColor={colors.primary} stopOpacity="0" />
          </RadialGradient>

          {/* Gradient for blob 3 */}
          <RadialGradient id="gradient3" cx="50%" cy="50%">
            <Stop offset="0%" stopColor={colors.tertiary} stopOpacity="0.6" />
            <Stop offset="50%" stopColor={colors.secondary} stopOpacity="0.3" />
            <Stop offset="100%" stopColor={colors.primary} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {/* Blob 1 */}
        <AnimatedCircle
          fill="url(#gradient1)"
          animatedProps={blob1AnimatedProps}
        />

        {/* Blob 2 */}
        <AnimatedCircle
          fill="url(#gradient2)"
          animatedProps={blob2AnimatedProps}
        />

        {/* Blob 3 */}
        <AnimatedCircle
          fill="url(#gradient3)"
          animatedProps={blob3AnimatedProps}
        />
      </Svg>
    </View>
  );
}
