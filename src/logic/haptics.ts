import * as Haptics from 'expo-haptics';

export type HapticEvent = 'carSelect' | 'carSelectOverdue' | 'noteOpen' | 'noteClose';

/** The whole haptic vocabulary of the app. Nothing else triggers haptics. */
export const hapticMap = {
  carSelect: () => Haptics.selectionAsync(),
  carSelectOverdue: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  noteOpen: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  noteClose: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft),
} satisfies Record<HapticEvent, () => Promise<void>>;

export function haptic(event: HapticEvent): void {
  // Haptics are best-effort feedback: unsupported platforms (web) must not break the UI.
  hapticMap[event]().catch(() => undefined);
}
