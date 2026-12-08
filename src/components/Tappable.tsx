import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { duration } from '../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Physical "give" on press; reduced motion gets a dim instead of movement.
const PRESSED_SCALE = 0.97;
const PRESSED_OPACITY = 0.7;

interface TappableProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Pressable with a 120 ms scale-down on the UI thread. Feedback is visual only — haptics stay in the haptic map. */
export function Tappable({ style, children, onPressIn, onPressOut, ...rest }: TappableProps) {
  const reducedMotion = useReducedMotion();
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() =>
    reducedMotion
      ? { opacity: 1 - pressed.value * (1 - PRESSED_OPACITY) }
      : { transform: [{ scale: 1 - pressed.value * (1 - PRESSED_SCALE) }] },
  );

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        pressed.value = withTiming(1, { duration: duration.press });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pressed.value = withTiming(0, { duration: duration.press });
        onPressOut?.(e);
      }}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
