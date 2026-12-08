import Svg, { Path } from 'react-native-svg';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useI18n } from '../i18n';
import { fontFamily, fontSize, space, useColors } from '../theme';

interface NoteButtonProps {
  onPress: () => void;
}

export function NoteButton({ onPress }: NoteButtonProps) {
  const c = useColors();
  const { t } = useI18n();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.button, { backgroundColor: c.actionBg }]}>
      <Text style={[styles.label, { color: c.actionFg }]}>{t.noteButton}</Text>
      <Svg width={20} height={20} viewBox="0 0 20 20" accessibilityElementsHidden importantForAccessibility="no">
        <Path d="M4 13l6-6 6 6" stroke={c.actionFg} strokeWidth={2} fill="none" strokeLinecap="square" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // 20px bold = WCAG large text, so white on brand orange (3.6:1) passes AA.
  label: { fontFamily: fontFamily.bold, fontSize: fontSize.title },
});
