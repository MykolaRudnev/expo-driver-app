# Architecture

Stage 2 design, updated for revisions 3–4 (i18n, car illustrations, persistent drawer).

## Folders

```
src/
  theme/      primitives.ts (ramps, sizes) · semantic.ts (light/dark) · index.ts (useColors)
  types/      garage.ts (raw data, Localized, view models)
  data/       garage.json · tips.json · index.ts (the only importer of JSON)
  assets/     cars/*.ts — CC0 SVG strings + README (sources, licence)
  i18n/       strings.ts (pl, en) · index.tsx (I18nProvider, useI18n)
  logic/      service.ts (pure derivations) · pickTip.ts · swipe.ts (worklet maths) · haptics.ts
  hooks/      useGarage.ts · useCarSwipe.ts · useMechanicNote.ts · useBackHandler.ts
  components/ GarageSwitcher · CarHero → CarIllustration · StatusLine · ServiceSticker
              · ComingUpList · StatusIcon · MechanicDrawer → KmChart · SettingsSheet
  screens/    HomeScreen.tsx
App.tsx       fonts + providers (GestureHandlerRootView, SafeAreaProvider, I18nProvider,
              BottomSheetModalProvider — the modal provider only serves SettingsSheet)
```

## Component tree

```
App
└─ HomeScreen                    useGarage() · useMechanicNote()
   ├─ header (navy)              wordmark · settings button → SettingsSheet
   │   └─ GarageSwitcher         cars, selectedId, onSelect   (radio group, sliding underline)
   ├─ ScrollView                 paddingBottom = DRAWER_PEEK + safe area
   │   └─ Animated.View key=carId  entering = FadeInLeft/Right by switch direction
   │       ├─ CarHero → CarIllustration(shape)
   │       ├─ StatusLine          attention
   │       ├─ ServiceSticker      sticker: StickerView
   │       └─ ComingUpList        items: ItemView[]  (rows stagger in)
   ├─ MechanicDrawer             note: NoteState, car, chart, onRise, onRest   ← persistent BottomSheet
   │   ├─ peek row: handle + orange "Notatka mechanika ↑" (tap → half)
   │   └─ BottomSheetScrollView: kicker · tip · CarIllustration (large) · KmChart
   └─ SettingsSheet              BottomSheetModal (language radio)
```

Presentational components get ready-made view models; no component imports data or logic.

## Data (raw, JSON) — `src/types/garage.ts`

Status is **not** stored; it is derived from odometer + due values + today.

```ts
export type Lang = 'pl' | 'en'
export type Localized = Record<Lang, string>                       // user-facing text from data

export interface Due { km: number | null; date: string | null }   // ISO date; at least one set
export interface ServiceItem { id: string; name: Localized; due: Due }

export interface Car {
  id: string
  name: string               // "Octavia" (tab label, not translated)
  model: string              // "Škoda Octavia Combi 2019"
  shape: string              // body style for the drawing; unknown → generic car
  odometerKm: number
  nextService: (Due & { label: Localized }) | null   // null = no service on record (empty state)
  items: ServiceItem[]
  monthlyKm: { month: string; km: number }[]         // "2026-07", oldest → newest
}

export interface Tip { id: string; text: Localized }
```

```json
// garage.json (excerpt)
{ "cars": [{
  "id": "octavia", "name": "Octavia", "model": "Škoda Octavia Combi 2019", "shape": "estate",
  "odometerKm": 125660,
  "nextService": { "label": { "pl": "Wymiana oleju i filtra", "en": "Oil + filter" },
                   "km": 128000, "date": "2027-02-14" },
  "items": [{ "id": "brake-pads", "name": { "pl": "Klocki hamulcowe (przód)", "en": "Front brake pads" },
              "due": { "km": 126060, "date": null } }],
  "monthlyKm": [{ "month": "2026-07", "km": 1420 }]
}]}
```

`src/data/index.ts`: `export const cars: readonly Car[] = garageJson.cars` — TypeScript checks the JSON
against the interface at compile time; no `as`, no runtime parser needed (bundled, trusted data).
Logic never formats text: deadlines come out as a `When` union (`inKm | overKm | by | since | none`)
and `src/i18n/strings.ts` turns them into Polish or English.

## Derived (pure, `src/logic/service.ts`, all take `now: Date`)

```ts
type ServiceStatus = 'ok' | 'soon' | 'overdue'
// overdue: km left ≤ 0 or days left ≤ 0 · soon: ≤ 1 000 km or ≤ 30 days · else ok

type StickerView =
  | { kind: 'scheduled'; label: string; lead: 'km' | 'date'; kmLeft: number | null;
      dueDate: string | null; atKm: number | null; status: ServiceStatus }
  | { kind: 'empty' }

interface ItemView { id: string; name: string; status: ServiceStatus; when: string }  // "in 400 km" / "Nov 2026"

type ChartView =
  | { kind: 'data'; bars: { month: string; km: number }[]; avgKm: number; forecast: { kind: 'none' } | { kind: 'overdue' } | { kind: 'inMonths'; months: number } }
  | { kind: 'empty' }                                            // < 2 months of history

carView(car, now) → { sticker, items (sorted overdue → soon → ok, then by nearness), worst: ServiceStatus }
```

`lead`: whichever comes first — days left vs km left ÷ average km/day from `monthlyKm`.

## State — where it lives

| State | Owner | Shape |
|---|---|---|
| selected car + switch direction | `useGarage` | `{ carId: string; direction: -1 \| 0 \| 1 }` |
| drawer content | `useMechanicNote` | `{ kind: 'resting' } \| { kind: 'raised'; tip: Tip }` |
| drawer position (peek/half/full) | gorhom `BottomSheet` (UI thread) | snap index 0 / 1 / 2 — **not** React state |
| previous tip | `useMechanicNote` (ref) | `string \| null` |
| language | `I18nProvider` | `'pl' \| 'en'` (default `pl`, not persisted yet) |
| theme | `useColorScheme()` → `useColors()` | `ColorTokens` |
| reduced motion | Reanimated `useReducedMotion()` | `boolean` |

The snap index stays on the UI thread; React only learns the one fact it renders from —
*resting at peek* vs *raised* (half or full). Everything else (status, sticker, list, chart)
is derived during render — no effects, no duplicated state.

## Drawer — persistent sheet (revision 4)

- `@gorhom/bottom-sheet` **`BottomSheet`** (not `BottomSheetModal`), `index={0}`,
  `snapPoints={[DRAWER_PEEK + insets.bottom, '50%', '90%']}`, `enablePanDownToClose={false}`,
  `animationConfigs` = drawer spring, backdrop `appearsOnIndex={1}` / `disappearsOnIndex={0}`
  with `pressBehavior` → `snapToIndex(0)`.
- `DRAWER_PEEK` = handle (24) + CTA row (56) + 12 — a token, not a magic number in the screen.
- One handler decides everything: **`onAnimate(from, to)`** (fires when motion *starts*, so the
  haptic and the new tip land with the visual change):
  - `from === 0 && to > 0` → `onRise()`: pick tip (≠ previous), `raised`, haptic `noteOpen`.
  - `from > 0 && to === 0` → `onRest()`: `resting`, haptic `noteClose` (exactly once).
  - `1 ↔ 2` → nothing.
- Orange bar `onPress` → `snapToIndex(1)` at rest, `snapToIndex(0)` when raised (chevron flips,
  `aria-expanded`); the same `onAnimate` path runs, so tap and drag can't diverge.
- Android back: `useBackHandler(active, onBack)` — while raised, back → `snapToIndex(0)`
  (SettingsSheet uses the same hook to dismiss).
- `resting` keeps `lastTip`, so the content doesn't vanish while the sheet slides down; a new
  tip re-keys the block and re-runs the staggered entry.
- `enableDynamicSizing={false}` + `animateOnMount={false}`: with fixed stops, dynamic sizing
  re-snapped on every content change and the spring's overshoot above peek made the backdrop
  briefly touchable (it swallowed swipes for ~500 ms after load and after each car change —
  found by the E2E agent).
- Safe-area bottom inset is padding of the peek row (part of the peek snap point), so nothing
  below the bar peeks out at rest.

## Swipe between cars (revision 5)

- `useCarSwipe(index, count, selectIndex)` owns two shared values: `position` (fractional tab
  index, drives the GarageSwitcher underline) and `dragX` (content offset).
- RNGH 3 `usePanGesture` on a `GestureDetector` around the content ScrollView:
  `activeOffsetX [-16, 16]`, `failOffsetY [-12, 12]`, `hitSlop { left: -24, right: -24 }`.
- `onUpdate` (UI thread): `dragX = dragOffset(...)`, `position = index + dragProgress(...)`.
- `onDeactivate` (UI thread): `swipeTarget(...)`; same index → spring both back; new index →
  `dragX = 0` and `scheduleOnRN(selectIndex, target)`.
- `selectIndex` → `select(id)`: the tab path, so state, direction (enter side) and haptic are identical.
- `useEffect([index])`: `position` springs to the selected index — from wherever the finger left it,
  so tap and swipe end in the same motion.
- The maths (`swipeTarget`, `dragProgress`, `dragOffset`) are pure worklets in `logic/swipe.ts`,
  unit-tested without a gesture runtime.

## Interactions

1. **Switch car** — tap a tab or swipe the content; both end in `select(id)`: set id + direction; haptic `selection`, or `warning` if the new
   car has something overdue. Underline slides, content enters from the tapped side, rows stagger.
   Same car tapped again → nothing.
2. **Raise the drawer** — drag the bar up or tap it. `onAnimate(0 → n)` → new tip, haptic light,
   content staggers in while the sheet rises.
3. **Resize** — drag between half and full; no state change, no haptic.
4. **Rest the drawer** — drag down, tap the scrim, or Android back. `onAnimate(n → 0)` → haptic
   soft, once.
5. **Change language** — settings button → modal sheet → radio; every string re-renders.

`logic/haptics.ts`: `hapticMap = { carSelect, carSelectOverdue, noteOpen, noteClose } satisfies Record<HapticEvent, …>` — one typed table.

## States designed on purpose

| Where | States |
|---|---|
| Sticker | scheduled · ok / soon / overdue (icon + word + color) · lead km or date · empty (no service on record) |
| Status line | worst item status; empty car → "No service history yet" |
| Coming up | sorted list · empty → section hidden |
| Chart | data · empty (< 2 months) → "Not enough driving data yet" |
| Car drawing | known shape → its CC0 drawing · unknown shape → generic car (no empty hole) |
| Drawer | resting (peek bar only) · raised half · raised full (scrollable) |
| App | fonts loading → splash stays up |

## Accessibility props

RN's cross-platform `role` / `aria-*` props (not `accessibilityRole/State/Label`): they map to
TalkBack/VoiceOver natively *and* to real ARIA on react-native-web, so Playwright can find
`button "Notatka mechanika"`, `radio "Toyota Yaris Hybrid 2017"` etc. by role and name.

## Styling

`StyleSheet.create` at module scope for layout and type; theme colors applied as
`[styles.x, { color: c.textPrimary }]` from `useColors()` so dark mode is a value swap.

## Tests this enables (Stage 3–4)

- `service.test.ts`: status thresholds, lead km vs date, sorting, empty car, chart avg / empty.
- Drawer (Stage 4): `onAnimate` mapping — 0→1 raises once with a new tip and light haptic;
  1→2 does nothing; 2→0 rests with one soft haptic; bar tap goes through the same path.
- `pickTip.test.ts`: never returns previous (seeded RNG), single-tip pool.
- `haptics.test.ts`: each event calls the right expo-haptics API.
- `theme.test.ts`: light/dark expose the same semantic keys; key contrast pairs ≥ 4.5 / 3.
- Components: HomeScreen switch car → sticker + list change; sheet open → tip, photo, chart rendered.
