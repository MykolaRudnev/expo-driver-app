import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useCallback, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBackHandler } from '../hooks/useBackHandler';
import type { NoteState } from '../hooks/useMechanicNote';
import { useI18n } from '../i18n';
import {
  drawerPeek,
  drawerStops,
  duration,
  fontFamily,
  fontSize,
  scrimOpacity,
  space,
  spring,
  stroke,
  tracking,
  useColors,
} from '../theme';
import type { Car, ChartView } from '../types/garage';
import { CarIllustration } from './CarIllustration';
import { KmChart } from './KmChart';
import { NoteButton } from './NoteButton';

const PEEK = 0;
const HALF = 1;
// Drawing width inside the sheet: full content width on a typical phone, capped for tablets.
const DRAWING_WIDTH = 280;

interface MechanicDrawerProps {
  note: NoteState;
  car: Car;
  chart: ChartView;
  onRise: () => void;
  onRest: () => void;
}

function Backdrop(props: BottomSheetBackdropProps) {
  // Invisible at peek, fades in above it; tapping it sends the drawer back to peek.
  return (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={HALF}
      disappearsOnIndex={PEEK}
      opacity={scrimOpacity}
      pressBehavior="collapse"
    />
  );
}

/** Persistent "Mechanic's note" drawer: peek bar → half → nearly full. Never dismissed. */
export function MechanicDrawer({ note, car, chart, onRise, onRest }: MechanicDrawerProps) {
  const c = useColors();
  const { lang, t } = useI18n();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const ref = useRef<BottomSheet>(null);
  // Where the sheet is heading (updated at animation start), so a fast second tap toggles correctly.
  const target = useRef(PEEK);

  const snapPoints = useMemo(() => [drawerPeek + insets.bottom, ...drawerStops], [insets.bottom]);
  const animationConfigs = useMemo(() => (reducedMotion ? { duration: duration.reducedFade } : spring.drawer), [reducedMotion]);

  // Fires when motion starts, so the haptic and the new tip land with the visual change.
  // Bar tap and drag both end up here; half <-> full changes nothing.
  const onAnimate = useCallback(
    (from: number, to: number) => {
      target.current = to;
      if (from <= PEEK && to > PEEK) onRise();
      else if (from > PEEK && to === PEEK) onRest();
    },
    [onRise, onRest],
  );

  // Safety net once the sheet settles: React state follows the real stop, so no path (fast taps,
  // remounts) can leave the chevron/tip out of sync with where the sheet actually is.
  const onChange = useCallback(
    (index: number) => {
      target.current = index;
      if (index === PEEK) onRest();
      else if (index > PEEK) onRise();
    },
    [onRise, onRest],
  );

  // Collapsing while a rise is still animating reports onAnimate(0, 0), so rest explicitly (idempotent).
  // Every command records its own target: collapsing mid-rise fires neither onAnimate nor onChange
  // (the settled index never changed), and a stale target made the next taps do nothing.
  const toPeek = useCallback(() => {
    target.current = PEEK;
    onRest();
    ref.current?.snapToIndex(PEEK);
  }, [onRest]);

  const toHalf = useCallback(() => {
    target.current = HALF;
    ref.current?.snapToIndex(HALF);
  }, []);
  useBackHandler(note.kind === 'raised', toPeek);

  const tip = note.kind === 'raised' ? note.tip : note.lastTip;
  const enter = (i: number) => FadeIn.delay(i * duration.stagger).duration(duration.enter);

  return (
    <BottomSheet
      ref={ref}
      index={PEEK}
      snapPoints={snapPoints}
      // fixed stops only: dynamic sizing re-snaps on every content change (new car/tip), and the
      // spring's overshoot above peek briefly made the backdrop touchable, swallowing swipes
      enableDynamicSizing={false}
      // the bar is part of the layout: no entrance (its overshoot above peek had the same effect on load)
      animateOnMount={false}
      enablePanDownToClose={false}
      animationConfigs={animationConfigs}
      onAnimate={onAnimate}
      onChange={onChange}
      backdropComponent={Backdrop}
      backgroundStyle={[styles.sheet, { backgroundColor: c.surfaceRaised, borderTopColor: c.accent }]}
      handleIndicatorStyle={[styles.handle, { backgroundColor: c.line }]}
    >
      {/* safe-area inset belongs to the peek row, so nothing below the bar shows at rest */}
      <View style={[styles.peekRow, { paddingBottom: space.md + insets.bottom }]}>
        <NoteButton
          expanded={note.kind === 'raised'}
          onPress={() => (target.current > PEEK ? toPeek() : toHalf())}
        />
      </View>
      <BottomSheetScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}>
        {tip !== null && (
          // at rest the content is only slid off-screen, so hide it from screen readers too
          <View style={styles.stack} aria-hidden={note.kind === 'resting'}>
            {/* key = tip: a new tip re-runs the staggered entry; resting keeps it visible as it slides away */}
            <View key={`text-${tip.id}`} style={styles.stack}>
              <Animated.Text entering={enter(0)} style={[styles.label, { color: c.accentText }]}>
                {t.noteTitle}
              </Animated.Text>
              <Animated.Text entering={enter(1)} style={[styles.tip, { color: c.textPrimary }]}>
                {tip.text[lang]}
              </Animated.Text>
            </View>
            {/* not keyed: the large drawing stays mounted, so a rise doesn't re-parse its SVG */}
            <View accessible role="img" aria-label={car.model} style={[styles.drawing, { backgroundColor: c.surfaceMuted }]}>
              <CarIllustration shape={car.shape} width={DRAWING_WIDTH} />
            </View>
            <View style={[styles.rule, { backgroundColor: c.line }]} />
            <Animated.View key={`chart-${tip.id}`} entering={enter(2)}>
              <KmChart chart={chart} />
            </Animated.View>
          </View>
        )}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  // Square sheet; a 4 pt brand bar on top instead of rounded corners and shadow.
  sheet: { borderRadius: 0, borderTopWidth: stroke.bar },
  handle: { borderRadius: 0, width: space.xxl, height: stroke.bar },
  peekRow: { paddingHorizontal: space.xl },
  content: { paddingHorizontal: space.xl, paddingTop: space.md },
  stack: { gap: space.lg },
  label: { fontFamily: fontFamily.black, fontSize: fontSize.caption, letterSpacing: tracking.label },
  tip: { fontFamily: fontFamily.medium, fontSize: fontSize.title, lineHeight: fontSize.title * 1.45 },
  drawing: { alignItems: 'center', paddingVertical: space.lg },
  rule: { height: StyleSheet.hairlineWidth },
});
