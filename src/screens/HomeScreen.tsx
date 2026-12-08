import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { CarHero } from '../components/CarHero';
import { ComingUpList } from '../components/ComingUpList';
import { GarageSwitcher } from '../components/GarageSwitcher';
import { MechanicDrawer } from '../components/MechanicDrawer';
import { ServiceSticker } from '../components/ServiceSticker';
import { SettingsSheet } from '../components/SettingsSheet';
import { StatusLine } from '../components/StatusLine';
import { useCarSwipe } from '../hooks/useCarSwipe';
import { useGarage, type SwitchDirection } from '../hooks/useGarage';
import { useMechanicNote } from '../hooks/useMechanicNote';
import { useI18n } from '../i18n';
import { carSwitch, drawerPeek, fontFamily, fontSize, size, space, useColors } from '../theme';
import { Tappable } from '../components/Tappable';

/** New car's content slides in from the side of the tab you tapped (or swiped toward). */
function enteringFor(direction: SwitchDirection) {
  if (direction === 0) return undefined;
  return (direction > 0 ? FadeInRight : FadeInLeft).duration(carSwitch.enter).easing(Easing.out(Easing.cubic));
}

export function HomeScreen() {
  const c = useColors();
  const { t } = useI18n();
  const garage = useGarage();
  const mechanic = useMechanicNote();
  const swipe = useCarSwipe(garage.index, garage.cars.length, garage.selectIndex);
  const settingsRef = useRef<BottomSheetModal>(null);

  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { backgroundColor: c.surface }]}>
      <SafeAreaView edges={['top']} style={[styles.header, { backgroundColor: c.header }]}>
        <View style={styles.brandRow}>
          <Text role="heading" style={[styles.wordmark, { color: c.onHeader }]}>
            <Text style={{ color: c.accent }}>Auto</Text>Fixer
          </Text>
          <Tappable
            role="button"
            aria-label={t.settings}
            hitSlop={space.sm}
            onPress={() => settingsRef.current?.present()}
            style={styles.iconButton}
          >
            <Svg width={24} height={24} viewBox="0 0 24 24">
              {/* three sliders: a plain "settings" glyph that keeps the square language */}
              <Path d="M3 6h10M17 6h4M3 12h4M11 12h10M3 18h12M19 18h2" stroke={c.onHeader} strokeWidth={2} />
              <Path d="M13 3v6M7 9v6M15 15v6" stroke={c.accent} strokeWidth={2} />
            </Svg>
          </Tappable>
        </View>
        <GarageSwitcher cars={garage.cars} selectedId={garage.car.id} onSelect={garage.select} position={swipe.position} />
      </SafeAreaView>

      {/* swipe left/right anywhere on the car content (not the screen edges) to change car */}
      <GestureDetector gesture={swipe.gesture}>
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: drawerPeek + insets.bottom + space.xl }]}>
          <Animated.View style={swipe.contentStyle}>
            <Animated.View key={garage.car.id} entering={enteringFor(garage.direction)} style={styles.carContent}>
              <CarHero car={garage.car} />
              <StatusLine attention={garage.view.attention} />
              <ServiceSticker sticker={garage.view.sticker} />
              <ComingUpList items={garage.view.items} />
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </GestureDetector>

      <MechanicDrawer
        note={mechanic.note}
        car={garage.car}
        chart={garage.view.chart}
        onRise={mechanic.onRise}
        onRest={mechanic.onRest}
      />
      <SettingsSheet sheetRef={settingsRef} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: space.xl, paddingTop: space.sm, gap: space.sm },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wordmark: { fontFamily: fontFamily.black, fontSize: fontSize.heading },
  iconButton: { width: size.tapTarget, height: size.tapTarget, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: space.xl, paddingTop: space.xl },
  carContent: { gap: space.xl },
});
