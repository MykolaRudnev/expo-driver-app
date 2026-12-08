import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView, type BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { useCallback, useState, type RefObject } from 'react';
import { useBackHandler } from '../hooks/useBackHandler';
import { StyleSheet, Text, View } from 'react-native';
import { languageNames, useI18n } from '../i18n';
import { fontFamily, fontSize, size, space, stroke, tracking, useColors } from '../theme';
import type { Lang } from '../types/garage';
import { Tappable } from './Tappable';

const LANGS: readonly Lang[] = ['pl', 'en'];

interface SettingsSheetProps {
  sheetRef: RefObject<BottomSheetModal | null>;
}

function Backdrop(props: BottomSheetBackdropProps) {
  return <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />;
}

export function SettingsSheet({ sheetRef }: SettingsSheetProps) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const dismiss = useCallback(() => sheetRef.current?.dismiss(), [sheetRef]);
  useBackHandler(open, dismiss);
  const { lang, t, setLang } = useI18n();
  return (
    <BottomSheetModal
      ref={sheetRef}
      onChange={(index: number) => setOpen(index >= 0)}
      backdropComponent={Backdrop}
      backgroundStyle={[styles.sheet, { backgroundColor: c.surfaceRaised, borderTopColor: c.textPrimary }]}
      handleIndicatorStyle={[styles.handle, { backgroundColor: c.line }]}
      enablePanDownToClose
    >
      <BottomSheetView style={styles.content}>
        <Text style={[styles.title, { color: c.textPrimary }]}>{t.settings}</Text>
        <Text style={[styles.label, { color: c.textMuted }]}>{t.language}</Text>
        <View role="radiogroup">
          {LANGS.map((l) => {
            const selected = l === lang;
            return (
              <Tappable
                key={l}
                role="radio"
                aria-checked={selected}
                onPress={() => setLang(l)}
                style={[styles.option, { borderBottomColor: c.line }]}
              >
                <Text style={[styles.optionText, { color: c.textPrimary }]}>{languageNames[l]}</Text>
                <View style={[styles.radio, { borderColor: selected ? c.accent : c.line }]}>
                  {selected && <View style={[styles.radioDot, { backgroundColor: c.accent }]} />}
                </View>
              </Tappable>
            );
          })}
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const RADIO = size.icon;

const styles = StyleSheet.create({
  sheet: { borderRadius: 0, borderTopWidth: stroke.bar },
  handle: { borderRadius: 0, width: space.xxl, height: stroke.bar },
  content: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.xxl, gap: space.md },
  title: { fontFamily: fontFamily.bold, fontSize: fontSize.title },
  label: { fontFamily: fontFamily.black, fontSize: fontSize.caption, letterSpacing: tracking.label, marginTop: space.sm },
  option: {
    minHeight: size.cta,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionText: { fontFamily: fontFamily.medium, fontSize: fontSize.body },
  // square radio: matches the no-radius language
  radio: { width: RADIO, height: RADIO, borderWidth: RADIO / 10, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: RADIO / 2, height: RADIO / 2 },
});
