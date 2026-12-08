import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView, type BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import type { RefObject } from 'react';
import { useBackToDismiss } from '../hooks/useBackToDismiss';
import { StyleSheet, Text, View } from 'react-native';
import type { NoteState } from '../hooks/useMechanicNote';
import { useI18n } from '../i18n';
import { fontFamily, fontSize, space, stroke, tracking, useColors } from '../theme';
import type { ChartView } from '../types/garage';
import { KmChart } from './KmChart';

interface MechanicNoteSheetProps {
  sheetRef: RefObject<BottomSheetModal | null>;
  note: NoteState;
  chart: ChartView;
  onDismiss: () => void;
}

function Backdrop(props: BottomSheetBackdropProps) {
  return <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />;
}

export function MechanicNoteSheet({ sheetRef, note, chart, onDismiss }: MechanicNoteSheetProps) {
  const c = useColors();
  const onChange = useBackToDismiss(sheetRef);
  const { lang, t } = useI18n();
  return (
    <BottomSheetModal
      ref={sheetRef}
      onChange={onChange}
      onDismiss={onDismiss}
      backdropComponent={Backdrop}
      backgroundStyle={[styles.sheet, { backgroundColor: c.surfaceRaised, borderTopColor: c.accent }]}
      handleIndicatorStyle={[styles.handle, { backgroundColor: c.line }]}
      enablePanDownToClose
    >
      <BottomSheetView style={styles.content}>
        <Text style={[styles.label, { color: c.accentText }]}>{t.noteTitle}</Text>
        {note.kind === 'open' && <Text style={[styles.tip, { color: c.textPrimary }]}>{note.tip.text[lang]}</Text>}
        <View style={[styles.rule, { backgroundColor: c.line }]} />
        <KmChart chart={chart} />
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  // Square sheet; a 4 pt brand bar on top instead of rounded corners and shadow.
  sheet: { borderRadius: 0, borderTopWidth: stroke.bar },
  handle: { borderRadius: 0, width: space.xxl, height: stroke.bar },
  content: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.xxl, gap: space.lg },
  label: { fontFamily: fontFamily.black, fontSize: fontSize.caption, letterSpacing: tracking.label },
  tip: { fontFamily: fontFamily.medium, fontSize: fontSize.title, lineHeight: fontSize.title * 1.45 },
  rule: { height: StyleSheet.hairlineWidth },
});
