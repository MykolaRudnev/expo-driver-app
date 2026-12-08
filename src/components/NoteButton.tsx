import { StyleSheet, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useI18n } from '../i18n';
import { fontFamily, fontSize, size, space, useColors } from '../theme';
import { Tappable } from './Tappable';

interface NoteButtonProps {
  /** drawer raised: chevron points down and the bar sends it back to peek */
  expanded: boolean;
  onPress: () => void;
}

const CHEVRON_UP = 'M4 13l6-6 6 6';
const CHEVRON_DOWN = 'M4 7l6 6 6-6';

export function NoteButton({ expanded, onPress }: NoteButtonProps) {
  const c = useColors();
  const { t } = useI18n();
  return (
    <Tappable
      role="button"
      aria-expanded={expanded}
      aria-label={t.noteButton}
      onPress={onPress}
      style={[styles.button, { backgroundColor: c.actionBg }]}
    >
      <Text style={[styles.label, { color: c.actionFg }]}>{t.noteButton}</Text>
      <Svg width={20} height={20} viewBox="0 0 20 20" aria-hidden>
        <Path d={expanded ? CHEVRON_DOWN : CHEVRON_UP} stroke={c.actionFg} strokeWidth={2} fill="none" strokeLinecap="square" />
      </Svg>
    </Tappable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: size.cta,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // 20px bold = WCAG large text, so white on brand orange (3.6:1) passes AA.
  label: { fontFamily: fontFamily.bold, fontSize: fontSize.title },
});
