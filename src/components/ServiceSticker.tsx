import { StyleSheet, Text, View } from 'react-native';
import { useI18n, type Strings } from '../i18n';
import { formatKm } from '../logic/service';
import { fontFamily, fontSize, space, stroke, tracking, useColors } from '../theme';
import type { StickerView } from '../types/garage';

interface ServiceStickerProps {
  sticker: StickerView;
}

type Scheduled = Extract<StickerView, { kind: 'scheduled' }>;

function primary(s: Scheduled, t: Strings): string {
  if (s.lead === 'km' && s.kmLeft !== null) return `${formatKm(Math.max(s.kmLeft, 0))} km`;
  return s.dueDate === null ? '—' : t.date(s.dueDate);
}

/** The other limit, so the driver sees both. */
function secondary(s: Scheduled, t: Strings): string | null {
  if (s.lead === 'km') return s.dueDate === null ? null : t.orBy(s.dueDate);
  return s.atKm === null ? null : t.orAt(s.atKm);
}

export function ServiceSticker({ sticker }: ServiceStickerProps) {
  const c = useColors();
  const { lang, t } = useI18n();

  if (sticker.kind === 'empty') {
    return (
      <View style={[styles.sticker, styles.empty, { borderColor: c.line }]}>
        <Text style={[styles.label, { color: c.textMuted }]}>{t.nextService}</Text>
        <Text style={[styles.body, { color: c.textPrimary }]}>{t.emptySticker}</Text>
      </View>
    );
  }

  const overdue = sticker.status === 'overdue';
  const title = overdue ? t.serviceOverdue : t.nextService;
  const big = primary(sticker, t);
  const sub = secondary(sticker, t);
  return (
    <View
      accessible
      accessibilityLabel={[title, sticker.label[lang], big, sub].filter(Boolean).join(', ')}
      style={[styles.sticker, styles.bar, { backgroundColor: c.sticker, borderLeftColor: overdue ? c.danger : c.accent }]}
    >
      <Text style={[styles.label, { color: overdue ? c.danger : c.accentText }]}>{title}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.display, { color: c.onSticker }]}>
        {big}
      </Text>
      <Text style={[styles.body, { color: c.onSticker }]}>
        <Text style={styles.service}>{sticker.label[lang]}</Text>
        {sub !== null && ` · ${sub}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sticker: { paddingVertical: space.md, paddingHorizontal: space.lg, gap: space.xs },
  // explicit 'solid': Android keeps a previous 'dashed' borderStyle when the view is reused
  bar: { borderLeftWidth: stroke.bar, borderStyle: 'solid' },
  empty: { borderWidth: StyleSheet.hairlineWidth, borderStyle: 'dashed' },
  label: { fontFamily: fontFamily.black, fontSize: fontSize.caption, letterSpacing: tracking.label },
  service: { fontFamily: fontFamily.bold },
  display: { fontFamily: fontFamily.bold, fontSize: fontSize.display, lineHeight: fontSize.display * 1.15, fontVariant: ['tabular-nums'] },
  body: { fontFamily: fontFamily.medium, fontSize: fontSize.caption },
});
