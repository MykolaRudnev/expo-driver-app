import { StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import { fontFamily, fontSize, useColors } from '../theme';
import type { ChartView } from '../types/garage';

interface KmChartProps {
  chart: ChartView;
}

// Stage 4: svg bars + dashed average line.
export function KmChart({ chart }: KmChartProps) {
  const c = useColors();
  const { t } = useI18n();
  return (
    <View accessibilityLabel={t.chartLabel}>
      <Text style={[styles.text, { color: c.textPrimary }]}>
        {chart.kind === 'empty' ? t.notEnoughData : t.avgPerMonth(chart.avgKm)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fontFamily.bold, fontSize: fontSize.title },
});
