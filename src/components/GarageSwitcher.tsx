import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { fontFamily, fontSize, space, spring, stroke, useColors } from '../theme';
import type { Car } from '../types/garage';

interface GarageSwitcherProps {
  cars: readonly Car[];
  selectedId: string;
  onSelect: (id: string) => void;
}

interface TabLayout {
  x: number;
  width: number;
}

// The indicator is drawn at this width and scaled, so only transforms animate.
const BASE_WIDTH = 100;

/** Tabs inside the navy header, like the site's category nav. The orange underline slides between tabs. */
export function GarageSwitcher({ cars, selectedId, onSelect }: GarageSwitcherProps) {
  const c = useColors();
  const reducedMotion = useReducedMotion();
  const [layouts, setLayouts] = useState<Record<string, TabLayout>>({});
  const x = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    const target = layouts[selectedId];
    if (target === undefined) return;
    const toScale = target.width / BASE_WIDTH;
    const first = scale.value === 0;
    if (reducedMotion || first) {
      x.value = target.x;
      scale.value = toScale;
    } else {
      x.value = withSpring(target.x, spring.digit);
      scale.value = withSpring(toScale, spring.digit);
    }
  }, [selectedId, layouts, reducedMotion, x, scale]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { scaleX: scale.value }],
  }));

  const onTabLayout = (id: string) => (e: LayoutChangeEvent) => {
    const { x: tabX, width } = e.nativeEvent.layout;
    setLayouts((prev) => ({ ...prev, [id]: { x: tabX, width } }));
  };

  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {cars.map((car) => {
        const selected = car.id === selectedId;
        return (
          <Pressable
            key={car.id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={car.model}
            onPress={() => onSelect(car.id)}
            onLayout={onTabLayout(car.id)}
            style={styles.tab}
          >
            <Text style={[styles.label, { color: selected ? c.onHeader : c.onHeaderMuted }]}>{car.name}</Text>
          </Pressable>
        );
      })}
      <Animated.View pointerEvents="none" style={[styles.indicator, { backgroundColor: c.accent }, indicatorStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.xl },
  tab: { minHeight: 44, justifyContent: 'center', paddingBottom: stroke.indicator },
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
