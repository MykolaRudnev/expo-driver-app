import { StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import { fontFamily, fontSize, space, useColors } from '../theme';
import type { Car } from '../types/garage';
import { CarIllustration } from './CarIllustration';

const ILLUSTRATION_WIDTH = 160;

interface CarHeroProps {
  car: Car;
}

/** Which car am I looking at: drawing + model + odometer. */
export function CarHero({ car }: CarHeroProps) {
  const c = useColors();
  const { t } = useI18n();
  return (
    <View accessible aria-label={`${car.model}, ${t.odometer(car.odometerKm)}`} style={styles.row}>
      <CarIllustration shape={car.shape} width={ILLUSTRATION_WIDTH} />
      <View style={styles.text}>
        <Text textBreakStrategy="balanced" style={[styles.model, { color: c.textPrimary }]}>{car.model}</Text>
        <Text style={[styles.meta, { color: c.textMuted }]}>{t.odometer(car.odometerKm)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  text: { flex: 1, gap: space.xs },
  model: { fontFamily: fontFamily.bold, fontSize: fontSize.body },
  meta: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, fontVariant: ['tabular-nums'] },
});
