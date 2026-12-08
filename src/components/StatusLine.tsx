import { StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import { fontFamily, fontSize, space, useColors } from '../theme';
import type { CarView } from '../types/garage';
import { StatusIcon } from './StatusIcon';

interface StatusLineProps {
  attention: CarView['attention'];
}

/** Answers the driver's first question in one line: is anything wrong, and what. */
export function StatusLine({ attention }: StatusLineProps) {
  const c = useColors();
  const { lang, t } = useI18n();
  return (
    <View accessible role="heading" style={styles.row}>
      {attention !== null && <StatusIcon status={attention.status} />}
      <Text textBreakStrategy="balanced" style={[styles.text, { color: c.textPrimary }]}>
        {t.headline(attention?.name[lang] ?? null, attention?.status ?? null)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  text: { flex: 1, fontFamily: fontFamily.bold, fontSize: fontSize.body },
});
