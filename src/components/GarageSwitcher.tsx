import { useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { fontFamily, fontSize, size, space, stroke, useColors } from '../theme';
import type { Car } from '../types/garage';
import { Tappable } from './Tappable';

interface GarageSwitcherProps {
  cars: readonly Car[];
  selectedId: string;
  onSelect: (id: string) => void;
  /**
   * Fractional tab index driving the underline: springs to the selected tab on tap, and follows
   * the finger (index ± drag progress) during a content swipe. Owned by the screen.
   */
  position: SharedValue<number>;
}

interface TabLayout {
  x: number;
  width: number;
}

// The indicator is drawn at this width and scaled, so only transforms animate.
const BASE_WIDTH = 100;

/** Tabs inside the navy header, like the site's category nav. The orange underline slides between tabs. */
export function GarageSwitcher({ cars, selectedId, onSelect, position }: GarageSwitcherProps) {
  const c = useColors();
  const [layouts, setLayouts] = useState<readonly TabLayout[]>([]);
  // filter() (unlike every()) counts holes, so the underline waits until every tab has measured
  const ready = layouts.filter(Boolean).length === cars.length;

  const indicatorStyle = useAnimatedStyle(() => {
    if (!ready) return { opacity: 0 };
    const [first] = layouts;
    if (layouts.length === 1 && first !== undefined) {
      return { opacity: 1, transform: [{ translateX: first.x }, { scaleX: first.width / BASE_WIDTH }] };
    }
    const indices = layouts.map((_, i) => i);
    const x = interpolate(position.value, indices, layouts.map((l) => l.x), 'clamp');
    const w = interpolate(position.value, indices, layouts.map((l) => l.width), 'clamp');
    return { opacity: 1, transform: [{ translateX: x }, { scaleX: w / BASE_WIDTH }] };
  });

  const onTabLayout = (i: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setLayouts((prev) => {
      const next = [...prev];
      next[i] = { x, width };
      return next;
    });
  };

  return (
    <View role="radiogroup" style={styles.row}>
      {cars.map((car, i) => {
        const selected = car.id === selectedId;
        return (
          <Tappable
            key={car.id}
            role="radio"
            aria-checked={selected}
            aria-label={car.model}
            onPress={() => onSelect(car.id)}
            onLayout={onTabLayout(i)}
            style={styles.tab}
          >
            <Text style={[styles.label, { color: selected ? c.onHeader : c.onHeaderMuted }]}>{car.name}</Text>
          </Tappable>
        );
      })}
      <Animated.View pointerEvents="none" style={[styles.indicator, { backgroundColor: c.accent }, indicatorStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.xl },
  tab: { minHeight: size.tapTarget, justifyContent: 'center', paddingBottom: stroke.indicator },
  label: { fontFamily: fontFamily.bold, fontSize: fontSize.body },
  indicator: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: BASE_WIDTH,
    height: stroke.indicator,
    transformOrigin: 'left',
  },
});
