# Subagent agent-aef4f443fb360c367

### 🧑 Mikki · 2026-12-08 16:48:55

Review the TypeScript of /home/miki/Projects/AI/recrutment-projects/autofixer (Expo SDK 58 app). Read CLAUDE.md (code rules: typed data model, discriminated unions for UI state, no `any`, no lying `as` casts, data separated from views, tokens only in components) and docs/ARCHITECTURE.md first. Scope: src/types, src/data/index.ts, src/logic, src/i18n, src/hooks, src/theme, src/components, src/screens, playwright.config.ts, e2e/*.ts. Skip src/assets/cars/*.ts (generated SVG strings). Read-only: do not edit files. Run `npx tsc --noEmit` to confirm it's clean.

Focus, ranked: type holes (any, unsafe casts, non-null assertions, implicit widening), discriminated unions that aren't exhaustively handled, places where invalid states are representable, boundary typing of the JSON import, magic numbers / raw colors in components that bypass tokens, dead code or unused exports, error handling that swallows real failures. For each finding: file:line, problem, why it matters, minimal fix. Skip nits and documented decisions. Say explicitly if a category is clean. Keep it under ~600 words.

### 🧑 Mikki · 2026-12-08 16:48:55

<system-reminder>
Your final report is delivered through SubagentHandback: when your work is complete, call SubagentHandback({message: <your full report>}). The call ends your run, so make it your last step. Only a SubagentHandback call reaches your caller as your result; plain text you write at the end is not delivered.
</system-reminder>

### 🤖 Claude · 2026-12-08 16:48:57

**🔧 Bash**
```json
{"command": "cd /home/miki/Projects/AI/recrutment-projects/autofixer; cat CLAUDE.md | head -60; wc -l docs/ARCHITECTURE.md; find src e2e playwright.config.ts -name '*.ts*' -not -path 'src/assets/cars/*' | xargs wc -l; (npx tsc --noEmit 2>&1 | tail -5)"}
```

### ↩️ · 2026-12-08 16:48:58

<details><summary>wynik narzędzia</summary>

```
# autofixer — driver home screen (recruitment task)

AI-native pair session. The user directs and reviews; Claude proposes and builds.
Budget: **2 hours total**. Less but polished beats more but raw. Anything that doesn't fit goes
into the README "What I'd do next", not into rushed code.

## 1. The task

- React Native + **Expo + TypeScript**, starts with `npx expo start`.
  Target: Android emulator, AVD `Pixel_8_API_35` (dev machine is Ubuntu).
- No backend, no login. Data is local JSON in `src/data/*.json`.
- **Main screen**: what a DRIVER sees on opening the autofixer car-service app.
  Not a static picture: content depends on state, cards/list generated from data,
  one simple interaction that visibly changes something on screen.
- **Button → bottom drawer** containing: random text (different on every open, never the
  previous one), an image, a chart (line / bar / gauge).
- **Motion**: spring open/close, gesture dismiss, animated appearance of elements.
- **Haptics**: on open, on close, and where it adds to the feel.
- Allowed libs: react-native-reanimated (+ react-native-worklets), react-native-gesture-handler,
  @gorhom/bottom-sheet, expo-haptics, react-native-svg, @shopify/react-native-skia, victory-native.
  Install with `npx expo install`.
- Evaluated on: taste & details (type, spacing, color, hierarchy), motion & haptics,
  the main-screen idea, code (structure, types, data separated from views), AI workflow.
- Deliverables: repo link, README (how to run + why), 3–5 key decisions, 30–60 s screen
  recording, full session export, short AI-workflow note.

## 2. Process rules

- Order: **design → logic → skeleton → UI/motion**. Never jump straight to code.
- Small steps. After each stage **stop and wait for the user's OK**; the user checks the emulator.
- Simplest solution that works. No abstractions "for later".
- Conventional commits, one per meaningful piece (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).

## 3. Design rules

- Art direction before lib
… [skrócono, 5193 znaków]
```
</details>

### 🤖 Claude · 2026-12-08 16:49:00

**🔧 Bash**
```json
{"command": "cd /home/miki/Projects/AI/recrutment-projects/autofixer; sed -n 60,200p CLAUDE.md | head -50; for f in src/types/garage.ts src/data/index.ts src/logic/service.ts src/logic/swipe.ts src/logic/pickTip.ts src/logic/haptics.ts src/i18n/index.tsx src/hooks/*[a-z].ts src/theme/semantic.ts src/theme/index.ts; do echo \"=== $f\"; cat -n $f; done"}
```

### ↩️ · 2026-12-08 16:49:00

<details><summary>wynik narzędzia</summary>

```
<persisted-output>
Output too large (36KB). Full output saved to: /home/miki/.claude/projects/-home-miki-Projects-AI-recrutment-projects-autofixer/829be530-73cd-48c3-9164-667109ad6cc8/tool-results/bjds2mtkj.txt

Preview (first 2KB):
  light impact = drawer open, soft = close, selection = main interaction,
  success notification = one meaningful moment. Never on every tap.
- Note: global rules mention GSAP/Lenis/R3F — those are web-only. Here Reanimated replaces
  GSAP, and there is no 3D.

## 5. UX rules

- The main screen answers the driver's first question on open; main thing visible,
  secondary behind the drawer.
- Design filled / empty / warning states on purpose.
- Feedback through state change + haptic, not toasts.
- Chart tells one clear message, with units.
- Accessibility labels on icon buttons.

## 6. Code rules

- Typed data model first (`src/types`); one typed module imports the JSON; no data in views.
- Discriminated unions for UI state. No `any`, no lying `as` casts.
- Thin screens: hooks + small presentational components. `StyleSheet.create` at module scope.
- Structure: `src/theme`, `src/types`, `src/data`, `src/components`, `src/screens`.

## 7. Model delegation

- Opus (main session) is the orchestrator: architecture, design decisions, motion/haptics,
  code review, final say.
- Light work goes to Sonnet subagents in `.claude/agents/` (`model: sonnet`):
  - `test-writer` — unit and component tests
  - `e2e-runner` — Playwright E2E tests, runs them, reports failures
  - `quick-fixer` — small, clearly scoped edits, lint/type errors, boilerplate
- Opus always reviews subagent output before committing.

## 8. Testing (mandatory)

- **Unit**: jest-expo + @testing-library/react-native. Cover pure logic (random content and
  chart data generation, haptic map, tokens) and key components (drawer states, content rendering).
  Mock reanimated, gesture-handler and expo-haptics properly.
- **E2E**: Playwright against the Expo web build, main flow only: screen 
… [skrócono, 2189 znaków]
```
</details>

### 🤖 Claude · 2026-12-08 16:49:02

**🔧 Bash**
```json
{"command": "cd /home/miki/Projects/AI/recrutment-projects/autofixer; for f in src/types/garage.ts src/data/index.ts src/logic/service.ts src/logic/swipe.ts src/logic/pickTip.ts src/logic/haptics.ts src/i18n/index.tsx src/hooks/useBackHandler.ts src/hooks/useGarage.ts src/hooks/useMechanicNote.ts src/hooks/useCarSwipe.ts src/theme/semantic.ts src/theme/index.ts; do echo \"=== $f\"; cat -n $f; done"}
```

### ↩️ · 2026-12-08 16:49:02

<details><summary>wynik narzędzia</summary>

```
=== src/types/garage.ts
     1	/** Raw data as stored in src/data/*.json. Status is never stored — see logic/service.ts. */
     2	
     3	export type Lang = 'pl' | 'en';
     4	
     5	/** User-facing text from data, in every supported language. */
     6	export type Localized = Record<Lang, string>;
     7	
     8	export interface Due {
     9	  km: number | null;
    10	  /** ISO date, e.g. "2027-02-14" */
    11	  date: string | null;
    12	}
    13	
    14	export interface ServiceItem {
    15	  id: string;
    16	  name: Localized;
    17	  due: Due;
    18	}
    19	
    20	export interface NextService extends Due {
    21	  label: Localized;
    22	}
    23	
    24	export interface MonthlyKm {
    25	  /** "2026-07" */
    26	  month: string;
    27	  km: number;
    28	}
    29	
    30	export interface Car {
    31	  id: string;
    32	  name: string;
    33	  model: string;
    34	  /** body style for the illustration, e.g. "estate"; unknown shapes fall back to a generic car */
    35	  shape: string;
    36	  odometerKm: number;
    37	  /** null = no service on record (empty state) */
    38	  nextService: NextService | null;
    39	  items: ServiceItem[];
    40	  /** oldest → newest */
    41	  monthlyKm: MonthlyKm[];
    42	}
    43	
    44	export interface Tip {
    45	  id: string;
    46	  text: Localized;
    47	}
    48	
    49	// ---- Derived view models (built by logic/service.ts) ----
    50	
    51	export type ServiceStatus = 'ok' | 'soon' | 'overdue';
    52	
    53	export type StickerView =
    54	  | {
    55	      kind: 'scheduled';
    56	      label: Localized;
    57	      lead: 'km' | 'date';
    58	      kmLeft: number | null;
    59	      dueDate: string | null;
    60	      atKm: number | null;
    61	      status: ServiceStatus;
    62	    }
    63	  | { kind: 'empty' };
    64	
    65	/** Language-agnostic description of a deadline; views turn it into text. */
    66	export type When =
    67	  | { kind: 'inKm'; km: number }
    
… [skrócono, 24587 znaków]
```
</details>

### 🤖 Claude · 2026-12-08 16:49:05

**🔧 Bash**
```json
{"command": "cd /home/miki/Projects/AI/recrutment-projects/autofixer; cat -n src/theme/primitives.ts src/i18n/strings.ts | sed -n 1,230p; for f in src/components/{ComingUpList,StatusIcon,CarHero,KmChart,ServiceSticker,CarIllustration,StatusLine}.tsx; do echo \"=== $f\"; cat -n $f; done"}
```

### ↩️ · 2026-12-08 16:49:05

<details><summary>wynik narzędzia</summary>

```
     1	// Raw values. Components never import this file — only semantic.ts does.
     2	
     3	// Brand values taken from pl.autofixer.com computed styles (Tailwind orange-600, navy header).
     4	export const palette = {
     5	  white: '#FFFFFF',
     6	  slate50: '#F0F4F8',
     7	  line200: '#E4E4E8',
     8	  grey600: '#5D5E75',
     9	  grey400: '#AEAFBA',
    10	  navy900: '#1B2431',
    11	  navy950: '#121923',
    12	  navy800: '#243042',
    13	  navy700: '#2F3D52',
    14	  orange600: '#EA580C',
    15	  orange700: '#C2410C',
    16	  orange400: '#FB923C',
    17	  orange50: '#FFF4EB',
    18	  green700: '#15803D',
    19	  green400: '#4ADE80',
    20	  amber700: '#B45309',
    21	  amber400: '#FBBF24',
    22	  red600: '#DC2626',
    23	  red700: '#B91C1C',
    24	  red400: '#F87171',
    25	} as const;
    26	
    27	export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 40, xxxl: 64 } as const;
    28	
    29	// No border radius anywhere: square, minimal UI (brand decision).
    30	
    31	// ×1.25 from 16, trimmed for Montserrat's width. Max 5 per screen.
    32	export const fontSize = { caption: 13, body: 16, title: 20, heading: 25, display: 39 } as const;
    33	
    34	// Montserrat only — the autofixer brand face (pl.autofixer.com). Hierarchy via weight.
    35	export const fontFamily = {
    36	  regular: 'Montserrat_400Regular',
    37	  medium: 'Montserrat_500Medium',
    38	  bold: 'Montserrat_700Bold',
    39	  black: 'Montserrat_900Black',
    40	} as const;
    41	
    42	// Brand kicker labels: uppercase, black weight, tracked.
    43	export const tracking = { label: 1 } as const;
    44	
    45	// Lines and bars are part of the square language: hairline separators, 4 pt accent bars.
    46	export const stroke = { bar: 4, indicator: 3 } as const;
    47	
    48	// Fixed control sizes. drawerPeek = what the drawer shows at rest (handle + CTA + gap), before safe area.
    49	export const size = { tapTarget: 44, cta: 56, drawerHa
… [skrócono, 26659 znaków]
```
</details>

### 🤖 Claude · 2026-12-08 16:49:11

**🔧 Bash**
```json
{"command": "cd /home/miki/Projects/AI/recrutment-projects/autofixer; for f in src/screens/HomeScreen.tsx src/components/{NoteButton,SettingsSheet,GarageSwitcher,MechanicDrawer,Tappable}.tsx playwright.config.ts e2e/*.ts; do echo \"=== $f\"; cat -n $f; done; cat tsconfig.json; ls; cat App.tsx 2>/dev/null | head -5"}
```

### ↩️ · 2026-12-08 16:49:11

<details><summary>wynik narzędzia</summary>

```
<persisted-output>
Output too large (32KB). Full output saved to: /home/miki/.claude/projects/-home-miki-Projects-AI-recrutment-projects-autofixer/829be530-73cd-48c3-9164-667109ad6cc8/tool-results/bk8mrk9ur.txt

Preview (first 2KB):
=== src/screens/HomeScreen.tsx
     1	import type { BottomSheetModal } from '@gorhom/bottom-sheet';
     2	import { useRef } from 'react';
     3	import { ScrollView, StyleSheet, Text, View } from 'react-native';
     4	import { GestureDetector } from 'react-native-gesture-handler';
     5	import Animated, { Easing, FadeInLeft, FadeInRight } from 'react-native-reanimated';
     6	import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
     7	import Svg, { Path } from 'react-native-svg';
     8	import { CarHero } from '../components/CarHero';
     9	import { ComingUpList } from '../components/ComingUpList';
    10	import { GarageSwitcher } from '../components/GarageSwitcher';
    11	import { MechanicDrawer } from '../components/MechanicDrawer';
    12	import { ServiceSticker } from '../components/ServiceSticker';
    13	import { SettingsSheet } from '../components/SettingsSheet';
    14	import { StatusLine } from '../components/StatusLine';
    15	import { useCarSwipe } from '../hooks/useCarSwipe';
    16	import { useGarage, type SwitchDirection } from '../hooks/useGarage';
    17	import { useMechanicNote } from '../hooks/useMechanicNote';
    18	import { useI18n } from '../i18n';
    19	import { carSwitch, drawerPeek, fontFamily, fontSize, size, space, useColors } from '../theme';
    20	import { Tappable } from '../components/Tappable';
    21	
    22	/** New car's content slides in from the side of the tab you tapped (or swiped toward). */
    23	function enteringFor(direction: SwitchDirection) {
    24	  if (direction === 0) return undefined;
    25	  return (direction > 0 ? FadeInRight : FadeInLeft).duration(carSwitch.enter).easing(Easing.out(Easing.cubic));
    26	}
    27	
    28	export function HomeScreen
… [skrócono, 2176 znaków]
```
</details>

### 🤖 Claude · 2026-12-08 16:49:13

**🔧 Bash**
```json
{"command": "cd /home/miki/Projects/AI/recrutment-projects/autofixer; for f in src/screens/HomeScreen.tsx src/components/{NoteButton,SettingsSheet,GarageSwitcher,MechanicDrawer,Tappable}.tsx; do echo \"=== $f\"; cat -n $f | cut -c1-200; done"}
```

### 🤖 Claude · 2026-12-08 16:49:13

**🔧 Bash**
```json
{"command": "cd /home/miki/Projects/AI/recrutment-projects/autofixer; for f in playwright.config.ts e2e/*.ts; do echo \"=== $f\"; cat -n $f | cut -c1-180; done; cat tsconfig.json; cat src/data/garage.json | head -30"}
```

### ↩️ · 2026-12-08 16:49:13

<details><summary>wynik narzędzia</summary>

```
=== src/screens/HomeScreen.tsx
     1	import type { BottomSheetModal } from '@gorhom/bottom-sheet';
     2	import { useRef } from 'react';
     3	import { ScrollView, StyleSheet, Text, View } from 'react-native';
     4	import { GestureDetector } from 'react-native-gesture-handler';
     5	import Animated, { Easing, FadeInLeft, FadeInRight } from 'react-native-reanimated';
     6	import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
     7	import Svg, { Path } from 'react-native-svg';
     8	import { CarHero } from '../components/CarHero';
     9	import { ComingUpList } from '../components/ComingUpList';
    10	import { GarageSwitcher } from '../components/GarageSwitcher';
    11	import { MechanicDrawer } from '../components/MechanicDrawer';
    12	import { ServiceSticker } from '../components/ServiceSticker';
    13	import { SettingsSheet } from '../components/SettingsSheet';
    14	import { StatusLine } from '../components/StatusLine';
    15	import { useCarSwipe } from '../hooks/useCarSwipe';
    16	import { useGarage, type SwitchDirection } from '../hooks/useGarage';
    17	import { useMechanicNote } from '../hooks/useMechanicNote';
    18	import { useI18n } from '../i18n';
    19	import { carSwitch, drawerPeek, fontFamily, fontSize, size, space, useColors } from '../theme';
    20	import { Tappable } from '../components/Tappable';
    21	
    22	/** New car's content slides in from the side of the tab you tapped (or swiped toward). */
    23	function enteringFor(direction: SwitchDirection) {
    24	  if (direction === 0) return undefined;
    25	  return (direction > 0 ? FadeInRight : FadeInLeft).duration(carSwitch.enter).easing(Easing.out(Easing.cubic));
    26	}
    27	
    28	export function HomeScreen() {
    29	  const c = useColors();
    30	  const { t } = useI18n();
    31	  const garage = useGarage();
    32	  const mechanic = useMechanicNote();
    33	  const swipe = useCarSwipe(garage.index, garage.cars.length, garage.sele
… [skrócono, 24199 znaków]
```
</details>

### ↩️ · 2026-12-08 16:49:14

<details><summary>wynik narzędzia</summary>

```
=== playwright.config.ts
     1	import { defineConfig, devices } from '@playwright/test';
     2	
     3	// Main flow against the Expo web build. Native gestures and haptics are checked by hand on Android.
     4	export default defineConfig({
     5	  testDir: './e2e',
     6	  reporter: [['list'], ['html', { open: 'never' }]],
     7	  use: {
     8	    ...devices['Desktop Chrome'],
     9	    // shortcut: uses the installed Google Chrome so no browser download is needed; on CI run
    10	    // `npx playwright install chromium` and drop `channel`.
    11	    channel: 'chrome',
    12	    viewport: { width: 412, height: 915 },
    13	    colorScheme: 'light',
    14	    reducedMotion: 'no-preference',
    15	    baseURL: 'http://localhost:8090',
    16	    trace: 'retain-on-failure',
    17	    screenshot: 'only-on-failure',
    18	  },
    19	  webServer: {
    20	    command: 'CI=1 npx expo start --web --port 8090',
    21	    url: 'http://localhost:8090',
    22	    reuseExistingServer: !process.env.CI,
    23	    timeout: 180_000,
    24	  },
    25	});
=== e2e/main-flow.spec.ts
     1	import { expect, test, type Page } from '@playwright/test';
     2	import tips from '../src/data/tips.json';
     3	
     4	const plTips = tips.tips.map((t) => t.text.pl);
     5	const noteButton = (page: Page) => page.getByRole('button', { name: 'Notatka mechanika' });
     6	
     7	// The sheet ignores toggles mid-animation, so wait until the button stops moving.
     8	async function settled(page: Page) {
     9	  let prev = NaN;
    10	  await expect
    11	    .poll(async () => {
    12	      const y = (await noteButton(page).boundingBox())?.y ?? NaN;
    13	      const still = y === prev;
    14	      prev = y;
    15	      return still;
    16	    })
    17	    .toBe(true);
    18	}
    19	
    20	// The visible tip is the one tip text that appears on the page.
    21	async function visibleTip(page: Page): Promise<string> {
    22	  for (const tip of plTips) {
    23	    
… [skrócono, 8866 znaków]
```
</details>

### 🤖 Claude · 2026-12-08 16:49:19

**🔧 Bash**
```json
{"command": "cd /home/miki/Projects/AI/recrutment-projects/autofixer; for s in duration.exit exit: xxxl regular Lang ServiceItem Due MonthlyKm NextService Localized When ItemView SWIPE_DISTANCE DRAG_FOLLOW hapticMap averageKmPerMonth \"remaining\" languageNames \"export type { Strings\" HapticEvent; do echo \"## $s: $(grep -rlw -- \"$s\" src App.tsx index.ts app 2>/dev/null | grep -v assets/cars | tr '\\n' ' ')\"; done; grep -rn \"as \\|!\\.\\|any\\b\\|eslint-disable\\|@ts-\" src e2e --include=*.ts --include=*.tsx | grep -v \"assets/cars\\|test\\.\" | grep -v \"^\\S*:\\s*[0-9]*:\\s*//\" | head -20; grep -n \"Montserrat\\|useFonts\" -r App.tsx src/app 2>/dev/null | head"}
```

### ↩️ · 2026-12-08 16:49:19

<details><summary>wynik narzędzia</summary>

```
## duration.exit: 
## exit:: src/theme/primitives.ts 
## xxxl: src/theme/primitives.ts 
## regular: src/theme/primitives.ts 
## Lang: src/i18n/strings.ts src/i18n/index.tsx src/components/SettingsSheet.tsx src/types/garage.ts 
## ServiceItem: src/types/garage.ts 
## Due: src/logic/service.test.ts src/logic/service.ts src/types/garage.ts 
## MonthlyKm: src/logic/service.test.ts src/types/garage.ts 
## NextService: src/types/garage.ts 
## Localized: src/logic/service.ts src/logic/service.test.ts src/types/garage.ts 
## When: src/logic/service.ts src/i18n/strings.ts src/types/garage.ts 
## ItemView: src/logic/service.ts src/components/ComingUpList.tsx src/types/garage.ts 
## SWIPE_DISTANCE: src/logic/swipe.test.ts src/logic/swipe.ts 
## DRAG_FOLLOW: src/logic/swipe.test.ts src/logic/swipe.ts 
## hapticMap: src/logic/haptics.test.ts src/logic/haptics.ts 
## averageKmPerMonth: src/logic/service.ts src/logic/service.test.ts 
## remaining: src/logic/service.test.ts src/logic/service.ts 
## languageNames: src/i18n/strings.ts src/i18n/index.tsx src/components/SettingsSheet.tsx 
## export type { Strings: src/i18n/index.tsx 
## HapticEvent: src/logic/haptics.ts 
src/logic/swipe.ts:1:/** Horizontal distance (pt) or fling speed (pt/s) that counts as "go to the next car". */
src/logic/swipe.ts:10: * swipe right → previous. Stays put if the gesture was too small or there is no neighbour.
src/logic/swipe.ts:26: * How far (−1…1) the tab indicator has travelled toward the neighbour while dragging.
src/hooks/useCarSwipe.ts:29: * UI thread; the switch itself goes through `selectIndex` — the same path as tapping a tab
src/theme/primitives.ts:25:} as const;
src/theme/primitives.ts:27:export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 40, xxxl: 64 } as const;
src/theme/primitives.ts:32:export const fontSize = { caption: 13, body: 16, title: 20, heading: 25, display: 39 } as const;
src/theme/primitives.ts:40:} as const;
src/theme/primitives.ts:43:export const tracking = { la
… [skrócono, 3339 znaków]
```
</details>

### 🤖 Claude · 2026-12-08 16:49:37

**🔧 SubagentHandback**
```json
{"message": "`npx tsc --noEmit` is clean (strict and noUncheckedIndexedAccess are on). I found no HIGH issues and nothing in the CRITICAL (security) category. No files were edited.\n\n**Clean categories**\n- `any`, non-null `!`, `@ts-*`, eslint-disable and lying `as` casts: none in scope. The only `as` is `as const`.\n- Exhaustiveness: `strings.ts` `when()` switches on `When` with no default and an explicit return type, so a new variant fails `tsc`. `hapticMap` uses `satisfies Record<HapticEvent, …>`.\n- `NoteState`, `StickerView` and `ChartView` are narrowed on `kind` everywhere they are consumed.\n- Error handling: the `.catch(() => undefined)` in `haptics.ts:15` is commented and deliberate. `pickTip` and `useGarage` throw on an empty pool rather than hide it.\n- e2e and Playwright config: fine, with documented shortcuts.\n\n**Findings, ranked**\n\n1. `src/types/garage.ts:53-62`, `StickerView.scheduled`. `lead: 'km'` with `kmLeft: null`, or `lead: 'date'` with `dueDate: null`, can be built. `ServiceSticker.tsx:14-15` then needs fallback branches (`'—'`) for states the logic never produces. Fix: make `scheduled` a union on `lead`, e.g. `{lead:'km'; kmLeft:number; …} | {lead:'date'; dueDate:string; …}`. Or pass a pre-built `primary` and `secondary` in the view model.\n\n2. `src/logic/service.ts:40`, unvalidated date. `Date.parse` on a malformed date gives `NaN`, so `daysLeft` is `NaN`. Every comparison is false, so the status silently becomes `'ok'`. A bad date in the JSON then reports \"all good\". Fix: at line 40, `Number.isNaN(parsed) ? null : …`. Better, add a dev-time assertion or test that every date in `garage.json` matches `^\\d{4}-\\d{2}-\\d{2}$`. The \"no runtime parser\" decision is documented, but the JSON compiles as `string`, so a typo like `\"2027-2-14\"` gets through.\n\n3. `src/i18n/strings.ts:102-104`, `formatDate`. `iso.split('-').map(Number)` can leave `d` undefined, or the month out of range, so the template prints `\"undefined undefined NaN\"`. `formatMonth` has a `?? yyyyMm` fallback; `formatDate` has none. Fix: add `?? iso` on the month lookup and return `iso` if the parse fails.\n\n4. `src/logic/service.ts:106-114` with `KmChart.tsx:61,72,76`, division by zero. If all months are 0 km, `avg` is 0. Then `monthsToService = kmLeft/0 = Infinity` and `max = 0`, so `ratio = 0/0 = NaN` and the bar height becomes `\"NaN%\"`. `remaining()` guards `kmPerDay === 0`, but the chart path does not. Fix: use `avg === null || avg === 0 → empty`, or `max || 1`.\n\n5. `src/components/StatusIcon.tsx:17-35`. Three independent `status === … &&` blocks are not exhaustive. A new `ServiceStatus` renders an empty SVG and `tsc` stays silent. Fix: use a `switch` with an explicit return type, or a `Record<ServiceStatus, ReactNode>`.\n\n6. `src/types/garage.ts:35` and `CarIllustration.tsx:9`. `shape: string` and `Record<string,string>` mean a typo'd shape silently falls back to the hatchback (documented as intentional). The cost is that the type does n
```

### ↩️ · 2026-12-08 16:49:37

<details><summary>wynik narzędzia</summary>

```
{"success":true,"message":"Report delivered to your caller."}
```
</details>
