import { palette } from './primitives';

export interface ColorTokens {
  surface: string;
  surfaceRaised: string;
  surfaceMuted: string;
  line: string;
  textPrimary: string;
  textMuted: string;
  /** navy brand bar at the top, like the site header */
  header: string;
  onHeader: string;
  onHeaderMuted: string;
  /** brand orange: fills, bars and large/bold text only (3.6:1 on white) */
  accent: string;
  /** orange for small text (labels) — passes 4.5:1 */
  accentText: string;
  onAccent: string;
  sticker: string;
  onSticker: string;
  actionBg: string;
  actionFg: string;
  success: string;
  warning: string;
  danger: string;
  /** danger for small text (labels) — red-600 is 4.46:1 on the sticker tint, just under AA */
  dangerText: string;
  scrim: string;
}

export const light: ColorTokens = {
  surface: palette.white,
  surfaceRaised: palette.white,
  surfaceMuted: palette.slate50,
  line: palette.line200,
  textPrimary: palette.navy900,
  textMuted: palette.grey600,
  header: palette.navy900,
  onHeader: palette.white,
  onHeaderMuted: palette.grey400,
  accent: palette.orange600,
  accentText: palette.orange700,
  onAccent: palette.white,
  sticker: palette.orange50,
  onSticker: palette.navy900,
  actionBg: palette.orange600,
  actionFg: palette.white,
  success: palette.green700,
  warning: palette.amber700,
  danger: palette.red600,
  dangerText: palette.red700,
  scrim: palette.navy900,
};

export const dark: ColorTokens = {
  surface: palette.navy950,
  surfaceRaised: palette.navy900,
  surfaceMuted: palette.navy800,
  line: palette.navy700,
  textPrimary: palette.white,
  textMuted: palette.grey400,
  header: palette.navy900,
  onHeader: palette.white,
  onHeaderMuted: palette.grey400,
  accent: palette.orange600,
  accentText: palette.orange400,
  onAccent: palette.white,
  sticker: palette.navy800,
  onSticker: palette.white,
  actionBg: palette.orange600,
  actionFg: palette.white,
  success: palette.green400,
  warning: palette.amber400,
  danger: palette.red400,
  dangerText: palette.red400,
  scrim: palette.navy950,
};
