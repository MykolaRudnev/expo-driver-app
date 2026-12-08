import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useI18n } from '../i18n';
import { formatKm } from '../logic/service';
import { duration, fontFamily, fontSize, size, space, useColors } from '../theme';
import type { ChartView } from '../types/garage';

interface KmChartProps {
  chart: ChartView;
}

// headroom above the tallest bar so it never touches the top edge
const SCALE_HEADROOM = 1.1;

/** One bar; grows from the baseline with scaleY (transform only, UI thread). */
function Bar({ ratio, index, highlight }: { ratio: number; index: number; highlight: boolean }) {
  const c = useColors();
  const reducedMotion = useReducedMotion();
  const grow = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) return;
    grow.value = withDelay(
      index * duration.stagger,
      withTiming(1, { duration: duration.enter, easing: Easing.out(Easing.cubic) }),
    );
  }, [grow, index, reducedMotion]);

  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: grow.value }] }));
  return (
    <Animated.View
      style={[
        styles.bar,
        { height: `${ratio * 100}%`, backgroundColor: highlight ? c.accent : c.textPrimary },
        style,
      ]}
    />
  );
}

/**
 * One message: how much you drive, and what that means for the next service.
 * Six months of bars (current month in brand orange), a dashed average line, month labels.
 */
export function KmChart({ chart }: KmChartProps) {
  const c = useColors();
  const { t } = useI18n();

  if (chart.kind === 'empty') {
    return <Text style={[styles.muted, { color: c.textMuted }]}>{t.notEnoughData}</Text>;
  }

  const max = Math.max(...chart.bars.map((b) => b.km), chart.avgKm) * SCALE_HEADROOM;
  const last = chart.bars.length - 1;

  return (
    <View style={styles.block}>
      <Text style={[styles.headline, { color: c.textPrimary }]}>{t.avgPerMonth(chart.avgKm)}</Text>

      <View role="img" aria-label={t.chartSummary(chart.avgKm, chart.bars)}>
        <View style={styles.plot}>
          {chart.bars.map((b, i) => (
            <View key={b.month} style={styles.column}>
              <Bar ratio={b.km / max} index={i} highlight={i === last} />
            </View>
          ))}
          {/* dashed average: a row of dashes, so no layout animation and no Android dashed-border quirks */}
          <View pointerEvents="none" style={[styles.avgLine, { bottom: `${(chart.avgKm / max) * 100}%` }]}>
            {Array.from({ length: 24 }, (_, i) => (
              <View key={i} style={[styles.dash, { backgroundColor: c.textMuted }]} />
            ))}
          </View>
        </View>
        <View style={[styles.axis, { borderTopColor: c.line }]}>
          {chart.bars.map((b, i) => (
            <Text
              key={b.month}
              style={[styles.month, { color: i === last ? c.textPrimary : c.textMuted }]}
            >
              {t.month(b.month)}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.legend}>
        <View style={styles.legendDash}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dash, { backgroundColor: c.textMuted }]} />
          ))}
        </View>
        <Text style={[styles.muted, { color: c.textMuted }]}>
          {t.average} {formatKm(chart.avgKm)} km
        </Text>
      </View>

      {chart.forecast.kind !== 'none' && (
        <Text style={[styles.conclusion, { color: c.textPrimary }]}>{t.serviceIn(chart.forecast)}</Text>
      )}
    </View>
  );
}

const DASH = 6;
const LINE = 1.5;

const styles = StyleSheet.create({
  block: { gap: space.md },
  headline: { fontFamily: fontFamily.bold, fontSize: fontSize.title },
  plot: { height: size.chart, flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  column: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'stretch' },
  bar: { width: '100%', transformOrigin: 'bottom' },
  avgLine: { position: 'absolute', left: 0, right: 0, height: LINE, flexDirection: 'row', justifyContent: 'space-between' },
  dash: { width: DASH, height: LINE },
  axis: { flexDirection: 'row', gap: space.sm, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space.xs },
  month: { flex: 1, textAlign: 'center', fontFamily: fontFamily.medium, fontSize: fontSize.caption },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  legendDash: { flexDirection: 'row', gap: LINE * 2 },
  muted: { fontFamily: fontFamily.medium, fontSize: fontSize.caption, fontVariant: ['tabular-nums'] },
  conclusion: { fontFamily: fontFamily.bold, fontSize: fontSize.body },
});
