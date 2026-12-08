# Architecture — Stage 2 (logic)

## Folders

```
src/
  theme/      primitives.ts (ramps, sizes) · semantic.ts (light/dark) · useTheme.ts
  types/      garage.ts · note.ts
  data/       garage.json · tips.json · index.ts (the only importer of JSON) · photos.ts
  logic/      service.ts (pure derivations) · pickTip.ts · haptics.ts (event → expo-haptics)
  hooks/      useGarage.ts · useMechanicNote.ts
  components/ GarageSwitcher · StatusLine · ServiceSticker · RollingNumber · ComingUpList
              · ItemRow · StatusIcon · NoteButton · MechanicNoteSheet · KmChart
  screens/    HomeScreen.tsx
App.tsx       providers (GestureHandlerRootView, SafeAreaProvider, BottomSheetModalProvider) + fonts
```

## Component tree

```
App
└─ HomeScreen                    useGarage() · useMechanicNote()
   ├─ GarageSwitcher             cars, selectedId, onSelect        (radio group)
   ├─ StatusLine                 status: ServiceStatus, text
   ├─ ServiceSticker             sticker: StickerView
   │   └─ RollingNumber          value (digit roll, crossfade if reduced motion)
   ├─ ComingUpList               items: ItemView[]
   │   └─ ItemRow → StatusIcon
   ├─ NoteButton                 onPress
   └─ MechanicNoteSheet          note: NoteState, car view, onClose
       ├─ tip text · car photo
       └─ KmChart                chart: ChartView (svg bars + avg line)
```

Presentational components get ready-made view models; no component imports data or logic.

## Data (raw, JSON) — `src/types/garage.ts`

Status is **not** stored; it is derived from odometer + due values + today.

```ts
export interface Due { km: number | null; date: string | null }   // ISO date; at least one set

export interface ServiceItem { id: string; name: string; due: Due }

export interface Car {
  id: string
  name: string               // "Octavia"
  model: string              // "Škoda Octavia Combi 2019"
  odometerKm: number
  nextService: (Due & { label: string }) | null    // null = no service on record (empty state)
  items: ServiceItem[]
  monthlyKm: { month: string; km: number }[]       // "2026-07", oldest → newest
}

export interface Tip { id: string; text: string }
```

```json
// garage.json (excerpt)
{ "cars": [{
  "id": "octavia", "name": "Octavia", "model": "Škoda Octavia Combi 2019",
  "odometerKm": 125660,
  "nextService": { "label": "Oil + filter", "km": 128000, "date": "2027-02-14" },
  "items": [
    { "id": "brakes", "name": "Brake pads", "due": { "km": 126060, "date": null } },
    { "id": "tyres",  "name": "Winter tyres", "due": { "km": null, "date": "2026-11-30" } }
  ],
  "monthlyKm": [{ "month": "2026-07", "km": 980 }]
}]}
```

`src/data/index.ts`: `export const cars: readonly Car[] = garageJson.cars` — TypeScript checks the JSON
against the interface at compile time; no `as`, no runtime parser needed (bundled, trusted data).
Photos: `photos.ts` maps car id → `require('../../assets/cars/<id>.jpg')`; missing → no image.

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
  | { kind: 'data'; bars: { month: string; km: number }[]; avgKm: number; monthsToService: number | null }
  | { kind: 'empty' }                                            // < 2 months of history

carView(car, now) → { sticker, items (sorted overdue → soon → ok, then by nearness), worst: ServiceStatus }
```

`lead`: whichever comes first — days left vs km left ÷ average km/day from `monthlyKm`.

## State — where it lives

| State | Owner | Shape |
|---|---|---|
| selected car | `useGarage` (useState in HomeScreen) | `carId: string` |
| drawer | `useMechanicNote` | `{ kind: 'closed' } \| { kind: 'open'; tip: Tip }` |
| previous tip | `useMechanicNote` (ref) | `string \| null` |
| theme | `useColorScheme()` → `useTheme()` | `SemanticTokens` |
| reduced motion | Reanimated `useReducedMotion()` | `boolean` |

Everything else (status, sticker, list, chart) is derived during render — no effects, no duplicated state.

## Interactions

1. **Switch car** — `onSelect(id)`: set id; haptic `selection`, or `warning` if the new car's
   `worst === 'overdue'`. Sticker digits roll, list re-staggers. Same car tapped again → nothing.
2. **Open note** — `open()`: `pickTip(tips, previousId, Math.random)` (never repeats previous),
   state → open, haptic `impactLight`, sheet springs up, content staggers in.
3. **Close note** — ✕, backdrop or swipe down. Sheet `onChange(-1)` is the single place that sets
   state → closed and fires `impactSoft` (so it fires exactly once).

`logic/haptics.ts`: `const hapticMap = { carSelect, carSelectOverdue, noteOpen, noteClose } satisfies Record<HapticEvent, () => Promise<void>>` — one typed table, testable with a mocked expo-haptics.

## States designed on purpose

| Where | States |
|---|---|
| Sticker | scheduled · ok / soon / overdue (icon + word + color) · lead km or date · empty (no service on record) |
| Status line | worst item status; empty car → "No service history yet" |
| Coming up | sorted list · empty → section hidden |
| Chart | data · empty (< 2 months) → "Not enough driving data yet" |
| Photo | image · missing → block omitted, layout doesn't jump |
| App | fonts loading → splash stays up |

## Styling

`StyleSheet.create` at module scope for layout and type; theme colors applied as
`[styles.x, { color: t.textPrimary }]` from `useTheme()` so dark mode is a value swap.

## Tests this enables (Stage 3–4)

- `service.test.ts`: status thresholds, lead km vs date, sorting, empty car, chart avg / empty.
- `pickTip.test.ts`: never returns previous (seeded RNG), single-tip pool.
- `haptics.test.ts`: each event calls the right expo-haptics API.
- `theme.test.ts`: light/dark expose the same semantic keys; key contrast pairs ≥ 4.5 / 3.
- Components: HomeScreen switch car → sticker + list change; sheet open → tip, photo, chart rendered.
