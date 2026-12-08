// Raw values. Components never import this file — only semantic.ts does.

// Brand values taken from pl.autofixer.com computed styles (Tailwind orange-600, navy header).
export const palette = {
  white: '#FFFFFF',
  slate50: '#F0F4F8',
  line200: '#E4E4E8',
  grey600: '#5D5E75',
  grey400: '#AEAFBA',
  navy900: '#1B2431',
  navy950: '#121923',
  navy800: '#243042',
  navy700: '#2F3D52',
  orange600: '#EA580C',
  orange700: '#C2410C',
  orange400: '#FB923C',
  orange50: '#FFF4EB',
  green700: '#15803D',
  green400: '#4ADE80',
  amber700: '#B45309',
  amber400: '#FBBF24',
  red600: '#DC2626',
  red700: '#B91C1C',
  red400: '#F87171',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 40, xxxl: 64 } as const;

// No border radius anywhere: square, minimal UI (brand decision).

// ×1.25 from 16, trimmed for Montserrat's width. Max 5 per screen.
export const fontSize = { caption: 13, body: 16, title: 20, heading: 25, display: 39 } as const;

// Montserrat only — the autofixer brand face (pl.autofixer.com). Hierarchy via weight.
export const fontFamily = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  bold: 'Montserrat_700Bold',
  black: 'Montserrat_900Black',
} as const;

// Brand kicker labels: uppercase, black weight, tracked.
export const tracking = { label: 1 } as const;

// Lines and bars are part of the square language: hairline separators, 4 pt accent bars.
export const stroke = { bar: 4, indicator: 3 } as const;

// Fixed control sizes. drawerPeek = what the drawer shows at rest (handle + CTA + gap), before safe area.
export const size = { tapTarget: 44, cta: 56, drawerHandle: 24, chart: 120, icon: 20, iconLarge: 24 } as const;
export const drawerPeek = size.drawerHandle + size.cta + space.md;
/** drawer stops above peek: half, and nearly full (the navy header edge stays visible) */
export const drawerStops = ['50%', '90%'] as const;
export const scrimOpacity = 0.4;

export const duration = { press: 120, enter: 240, stagger: 60, reducedFade: 200 } as const;

// Car switch is the screen's one orchestrated moment: half the speed of a normal entry so it
// reads as a calm slide, not a flash (user decision; overrides the ≤ 500 ms stagger budget).
export const carSwitch = { enter: 480, stagger: 120 } as const;

export const spring = {
  // half the natural frequency of `digit` (stiffness ÷ 4) with the same damping ratio (~0.67)
  tab: { damping: 9, stiffness: 45, mass: 1 },
  drawer: { damping: 22, stiffness: 220, mass: 1 },
  digit: { damping: 18, stiffness: 180, mass: 1 },
} as const;
