import { useEffect } from 'react';
import { usePanGesture, type PanGesture } from 'react-native-gesture-handler';
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { dragOffset, dragProgress, EDGE_GUARD, swipeTarget } from '../logic/swipe';
import { spring } from '../theme';

interface CarSwipe {
  gesture: PanGesture;
  /** fractional tab index for the underline (GarageSwitcher) */
  position: SharedValue<number>;
  /** transform for the car content while dragging */
  contentStyle: ReturnType<typeof useAnimatedStyle>;
}

// Horizontal only: activates after 16 pt sideways, fails after 12 pt vertical,
// so vertical scrolling and the drawer's vertical drag keep working.
const ACTIVE_X: [number, number] = [-16, 16];
const FAIL_Y: [number, number] = [-12, 12];

/**
 * Swipe left/right on the car content to change car. Decision and follow-the-finger run on the
 * UI thread; the switch itself goes through `selectIndex` — the same path as tapping a tab
 * (state, direction, selection/warning haptic).
 */
export function useCarSwipe(index: number, count: number, selectIndex: (i: number) => void): CarSwipe {
  const reducedMotion = useReducedMotion();
  const position = useSharedValue(index);
  const dragX = useSharedValue(0);

  // Tap or swipe: the underline settles on the selected tab from wherever it is now.
  useEffect(() => {
    position.value = reducedMotion ? index : withSpring(index, spring.tab);
    // reset the drag here, when the new car's content is already mounting — resetting at release
    // made the old content jump back to centre for a few frames before it unmounted
    dragX.value = 0;
  }, [index, reducedMotion, position, dragX]);

  const gesture = usePanGesture({
    activeOffsetX: ACTIVE_X,
    failOffsetY: FAIL_Y,
    // never start on the outer 24 pt: that's Android's system back gesture
    hitSlop: { left: -EDGE_GUARD, right: -EDGE_GUARD },
    onUpdate: (e) => {
      'worklet';
      dragX.value = reducedMotion ? 0 : dragOffset(index, count, e.translationX);
      position.value = index + dragProgress(index, count, e.translationX);
    },
    onDeactivate: (e) => {
      'worklet';
      const target = swipeTarget(index, count, e.translationX, e.velocityX);
      if (target === index) {
        dragX.value = withSpring(0, spring.tab);
        position.value = withSpring(index, spring.tab);
        return;
      }
      // new content enters from the swipe side; dragX resets when the index changes
      scheduleOnRN(selectIndex, target);
    },
  });

  const contentStyle = useAnimatedStyle(() => ({ transform: [{ translateX: dragX.value }] }));

  return { gesture, position, contentStyle };
}
