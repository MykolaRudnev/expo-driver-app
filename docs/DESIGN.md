# Design — "The windshield sticker"

Approved in Stage 1. Source of truth for tokens, motion and haptics.

## Brief (inferred)

- **Audience**: a car owner, not a mechanic, opening the app for a few seconds.
- **Job**: answer "do I need the mechanic, and when?"
- **Tone**: calm, utilitarian, one tactile real-world object.

## Concept

The hero is the paper service reminder a mechanic sticks on the windshield — yellow, punched
hole, "next service at 128 000 km" — showing **km left** in large tabular digits, with the
due date underneath (whichever comes first leads). Below: a short "Coming up" list sorted by
urgency. On top: garage chips to switch car. Switching rolls the sticker digits and
re-staggers the list — the one orchestrated moment.

Rejected: *instrument cluster* (dark gauge + tell-tales) — clichéd, gauges read imprecisely,
duplicates the drawer chart.

## Color (semantic)

No pure black/white. One accent (sticker yellow) + status colors. Status = icon + word + color.

| semantic | light | dark |
|---|---|---|
| surface | #F4F1EA | #161513 |
| surfaceRaised | #FBF9F4 | #201E1B |
| line | #E2DDD2 | #2E2B27 |
| textPrimary | #1F1D1A | #EEEAE2 |
| textMuted | #6B665C | #A39D92 |
| sticker / onSticker | #F2D64B / #1F1D1A | same |
| actionBg / actionFg | #1F1D1A / #F4F1EA | #F2D64B / #1F1D1A |
| success | #2F8F5B | #5BC48A |
| warning | #C46A12 | #F0A04B |
| danger | #C8372D | #F07A6E |

## Type

- Barlow Condensed (SemiBold/Bold) — display + numbers; Barlow (Regular/Medium) — body.
- Tabular numerals for all metrics.
- Scale ×1.25 from 16: caption 13 · body 16 · title 20 · heading 31 · display 61.
- Labels: uppercase 13, +0.08em tracking.

## Space, shape, depth

- Spacing 4 · 8 · 12 · 16 · 24 · 40 · 64.
- Radii sm 4 · md 12 · lg 20 · pill 999 (sticker 20 outer, 16 padding → 4 inner).
- Depth from surfaces; one soft shadow, drawer only.

## Motion

- press 120 ms (scale 0.97) · enter 240 · exit 160 · stagger 60 (total ≤ 500).
- Springs: drawer {damping 22, stiffness 220}; gesture release same spring with velocity;
  digit roll {damping 18, stiffness 180}.
- Reduced motion: digits crossfade, drawer fades 200 ms, bars appear without growth.

## Haptics

| Moment | Haptic |
|---|---|
| Drawer starts opening | impactLight |
| Drawer closes (any way) | impactSoft, once |
| Car switch | selectionAsync |
| Switch to a car with an overdue item | notificationWarning (instead of selection) |
| Anything else | none |

## Drawer — "Mechanic's note"

Opened by a full-width bottom button (thumb zone). Content, staggered in:

1. Random tip (≈12 per car pool, biased to that car's status, never the previous one).
2. Image: photo of the selected car, 16:9, radius 12 (Wikimedia Commons CC0/CC-BY, credited).
3. Chart: km per month, last 6 months, bars + dashed average; headline
   "You drive ~1 150 km / month", conclusion "→ next service in ~2 months".
   Empty car: "Not enough driving data yet."

Libraries: @gorhom/bottom-sheet; chart hand-built with react-native-svg + Reanimated
(no Skia → simple web build for Playwright).

## Wireframes

```
MAIN                                   DRAWER (snap ~75%)
┌───────────────────────────────┐      ┌───────────────────────────────┐
│ autofixer                     │      │            ────               │
│ (Octavia) (Yaris) (Fabia)     │      │ MECHANIC'S NOTE           ✕   │
│ ◐ Brake pads soon             │      │ Winter tyres below 7 °C — ... │
│ ╭───────────────────────────╮ │      │ ┌───────────────────────────┐ │
│ │ NEXT SERVICE            ○ │ │      │ │        car photo          │ │
│ │ 2 340 km                  │ │      │ └───────────────────────────┘ │
│ │ or by 14 Feb 2027         │ │      │ You drive ~1 150 km / month   │
│ │ - - - - - - - - - - - - - │ │      │  ▂ ▅ ▃ ▆ ▄ █   - - avg - -    │
│ │ AT 128 000 KM · OIL+FILTER│ │      │ Jul Aug Sep Oct Nov Dec       │
│ ╰───────────────────────────╯ │      │ → next service in ~2 months   │
│ COMING UP                     │      └───────────────────────────────┘
│ ◐ Brake pads       in 400 km  │
│ ✓ Winter tyres     Nov 2026   │      EMPTY (Fabia): dashed sticker,
│ ✓ Inspection       Mar 2027   │      "No service on record yet — your
│ [ ⌁  Mechanic's note        ] │      first visit sets the reminder."
└───────────────────────────────┘
```
