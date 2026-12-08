import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { CarHero } from '../components/CarHero';
import { ComingUpList } from '../components/ComingUpList';
import { GarageSwitcher } from '../components/GarageSwitcher';
import { MechanicNoteSheet } from '../components/MechanicNoteSheet';
import { NoteButton } from '../components/NoteButton';
import { ServiceSticker } from '../components/ServiceSticker';
import { SettingsSheet } from '../components/SettingsSheet';
import { StatusLine } from '../components/StatusLine';
import { useGarage, type SwitchDirection } from '../hooks/useGarage';
import { useMechanicNote } from '../hooks/useMechanicNote';
import { useI18n } from '../i18n';
import { duration, fontFamily, fontSize, space, useColors } from '../theme';

/** New car's content slides in from the side of the tab you tapped. */
function enteringFor(direction: SwitchDirection) {
  if (direction === 0) return undefined;
  return (direction > 0 ? FadeInRight : FadeInLeft).duration(duration.enter);
}

export function HomeScreen() {
  const c = useColors();
  const { t } = useI18n();
  const garage = useGarage();
  const mechanic = useMechanicNote();
  const noteRef = useRef<BottomSheetModal>(null);
  const settingsRef = useRef<BottomSheetModal>(null);

  const openNote = (): void => {
    mechanic.open();
    noteRef.current?.present();
  };

  return (
    <View style={[styles.screen, { backgroundColor: c.surface }]}>
      <SafeAreaView edges={['top']} style={[styles.header, { backgroundColor: c.header }]}>
        <View style={styles.brandRow}>
          <Text accessibilityRole="header" style={[styles.wordmark, { color: c.onHeader }]}>
            <Text style={{ color: c.accent }}>Auto</Text>Fixer
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.settings}
            hitSlop={space.sm}
            onPress={() => settingsRef.current?.present()}
            style={styles.iconButton}
          >
            <Svg width={24} height={24} viewBox="0 0 24 24">
              {/* three sliders: a plain "settings" glyph that keeps the square language */}
              <Path d="M3 6h10M17 6h4M3 12h4M11 12h10M3 18h12M19 18h2" stroke={c.onHeader} strokeWidth={2} />
              <Path d="M13 3v6M7 9v6M15 15v6" stroke={c.accent} strokeWidth={2} />
            </Svg>
          </Pressable>
        </View>
        <GarageSwitcher cars={garage.cars} selectedId={garage.car.id} onSelect={garage.select} />
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View key={garage.car.id} entering={enteringFor(garage.direction)} style={styles.carContent}>
          <CarHero car={garage.car} />
          <StatusLine attention={garage.view.attention} />
          <ServiceSticker sticker={garage.view.sticker} />
          <ComingUpList items={garage.view.items} />
        </Animated.View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={[styles.footer, { borderTopColor: c.line }]}>
        <NoteButton onPress={openNote} />
      </SafeAreaView>

      <MechanicNoteSheet sheetRef={noteRef} note={mechanic.note} chart={garage.view.chart} onDismiss={mechanic.onClosed} />
      <SettingsSheet sheetRef={settingsRef} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: space.xl, paddingTop: space.sm, gap: space.sm },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wordmark: { fontFamily: fontFamily.black, fontSize: fontSize.heading },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: space.xxl },
  carContent: { gap: space.xl },
  footer: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.md, borderTopWidth: StyleSheet.hairlineWidth },
});
