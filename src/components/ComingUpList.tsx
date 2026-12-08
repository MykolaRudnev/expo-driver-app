import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn } from 'react-native-reanimated';
import { useI18n } from '../i18n';
import { carSwitch, fontFamily, fontSize, space, tracking, useColors } from '../theme';
import type { ItemView } from '../types/garage';
import { StatusIcon } from './StatusIcon';

interface ComingUpListProps {
  items: ItemView[];
}

export function ComingUpList({ items }: ComingUpListProps) {
  const c = useColors();
  const { lang, t } = useI18n();
  if (items.length === 0) return null;
  return (
    <View>
      <Text style={[styles.label, { color: c.textMuted }]}>{t.comingUp}</Text>
      {items.map((item, i) => (
        <Animated.View
          key={item.id}
          entering={FadeIn.delay(i * carSwitch.stagger).duration(carSwitch.enter).easing(Easing.out(Easing.cubic))}
          accessible
          aria-label={`${item.name[lang]}, ${t.statusWord[item.status]}, ${t.when(item.when)}`}
          style={[styles.row, { borderBottomColor: c.line }]}
        >
          <StatusIcon status={item.status} />
          <View style={styles.text}>
            <Text style={[styles.name, { color: c.textPrimary }]}>{item.name[lang]}</Text>
            <Text style={[styles.status, { color: c.textMuted }]}>{t.statusWord[item.status]}</Text>
          </View>
          <Text style={[styles.when, { color: c.textPrimary }]}>{t.when(item.when)}</Text>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: fontFamily.black, fontSize: fontSize.caption, letterSpacing: tracking.label, marginBottom: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: space.xs },
  name: { fontFamily: fontFamily.bold, fontSize: fontSize.body },
  status: { fontFamily: fontFamily.medium, fontSize: fontSize.caption },
  when: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, fontVariant: ['tabular-nums'] },
});
