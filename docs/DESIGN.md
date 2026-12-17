# Design — routemate brand, "the service sticker"

Revision 2 (after the user's review): the design now follows the routemate brand taken from
pl.routemate.com computed styles. White app, navy brand bar, orange accent, Montserrat,
**no border radius anywhere**, minimal. Source of truth: `src/theme/`.

## Brief

- **Audience**: a car owner, not a mechanic, opening the app for a few seconds.
- **Job**: answer "do I need the mechanic, and when?"
- **Tone**: the routemate shop, translated to a calm utility: square, flat, confident.

## Art direction

- **Emotion**: "I know where I stand" — one sentence answers the question, one number says how far.
- **Brand carry-over**: navy header bar with orange-on-navy wordmark and tab underline
  (like the site's header + category nav), orange CTA, orange-tint banner surface (`#FFF4EB`,
  like the site's "Nie masz pewności…" banner), black-weight orange kicker labels.
- **Memorable detail**: the *service sticker* — orange-tint block with a 4 pt brand bar on top
  (red when overdue), the km left in big tabular Montserrat Bold.
- **Square language**: radius 0 everywhere; separation by hairlines and 4 pt bars.
  No shadows — depth = navy bar vs white page vs tinted sticker, plus scrim under the drawer.

## Color (semantic → primitive)

| semantic | light | dark |
|---|---|---|
| surface / surfaceRaised | #FFFFFF | #121923 / #1B2431 |
| surfaceMuted | #F0F4F8 | #243042 |
| line | #E4E4E8 | #2F3D52 |
| textPrimary / textMuted | #1B2431 / #5D5E75 | #FFFFFF / #AEAFBA |
| header / onHeader / onHeaderMuted | #1B2431 / #FFFFFF / #AEAFBA | same |
| accent (fills, bars, large text) | #EA580C | #EA580C |
| accentText (small orange text) | #C2410C (5.2:1) | #FB923C |
| sticker / onSticker | #FFF4EB / #1B2431 | #243042 / #FFFFFF |
| actionBg / actionFg | #EA580C / #FFFFFF | same |
| success / warning / danger | #15803D / #B45309 / #DC2626 | #4ADE80 / #FBBF24 / #F87171 |

- White on brand orange is 3.6:1 → text on orange is 20 px Bold (WCAG large text).
- Warning is amber, not orange, so it never reads as "brand".
- Status = icon shape + word + color: check in circle (ok) · clock (soon) · filled square "!" (overdue).

## Type — Montserrat only (brand face)

| role | size | weight |
|---|---|---|
| display (sticker number) | 49, lh 1.1, tabular, shrink-to-fit | Bold 700 |
| heading (wordmark) | 25 | Black 900 |
| title (status line, CTA, tip) | 20 | Bold 700 / Medium 500 (tip) |
| body (row names, secondary) | 16 | Bold 700 / Medium 500 |
| caption (kicker labels, row meta) | 13; labels uppercase, +1 tracking | Black 900 / Medium 500 |

Scale ×1.25 from 16; hierarchy via weight, never extra sizes.

## Space, lines

- Spacing 4 · 8 · 12 · 16 · 24 · 40 · 64; page gutter 24.
- `stroke.bar` 4 (sticker top, drawer top, drag handle) · `stroke.indicator` 3 (tab underline) ·
  hairlines for list rows, footer, drawer rule.
- Touch targets ≥ 44 (tabs), CTA 56.

## Layout (main screen)

```
┌───────────────────────────────┐  navy #1B2431
│ RouteMate                     │  "Route" orange, Black 25
│ Octavia   Yaris   Fabia       │  tabs: selected white + 3 pt orange underline
├───────────────────────────────┤  white
│ (!) Annual service is overdue │  icon + the single most urgent thing
│ ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ │  4 pt bar (orange; red when overdue)
│ SERVICE OVERDUE · ANNUAL SERV │  orange-tint sticker
│ 20 Nov 2026                   │  whichever limit comes first
│ or at 90 000 km               │  the other limit
│ COMING UP                     │
│ (!) Technical inspection   …  │  icon · name / status word · when
│ ───────────────────────────── │  hairline rows, no cards
├▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀┤  drawer at peek: 4 pt bar + handle
│ Notatka mechanika          ^  │  orange bar = drag target + tap to open
└───────────────────────────────┘
```

Empty car (Fabia): "No service history yet", dashed hairline box, list hidden.

## Revision 3 (user review)

- **Polish first.** Default language `pl` (main client is Polish), English as option.
  Settings button (three-sliders glyph) top-right in the navy bar → square settings sheet with a
  language radio. Data text is stored as `{ pl, en }`; logic returns language-agnostic values
  (`When` union), views format them (`src/i18n/strings.ts`, Polish month abbreviations).
  Not persisted between launches yet.
- **Car illustration.** Under the tabs: realistic side-view drawing + model + odometer.
  Drawings are CC0 / Public Domain SVGs from freesvg.org (no brands or badges), cleaned of
  author/editor metadata (see `src/assets/cars/README.md`); pure-black ink is tinted to brand navy.
  Body style comes from data (`shape`: estate / compact / hatchback); unknown shapes fall back
  to the generic car, so a custom car only needs a new SVG registered in `CarIllustration`.
- **Compact sticker.** Display 39 (was 49), 4 pt orange bar on the left instead of top,
  service name and the other limit on one line. Status line 16 Bold (one line in Polish).
- **Tab transition.** Orange underline slides between tabs (spring, transform only);
  the selected car's content enters from the side of the tapped tab (FadeInLeft/Right 240 ms),
  rows stagger in at 60 ms. Reduced motion: Reanimated skips layout animations.
- Android back button closes an open sheet instead of leaving the app.

## Revision 5 — swipe between cars (one-handed)

- Swipe left/right anywhere on the car content to change car — same result as tapping the tab,
  without reaching for the header. Swipe left → next car, right → previous.
- **Not from the screen edge**: the outer 24 pt on both sides are excluded (Android's system back
  gesture lives there).
- **Horizontal only**: activates after 16 pt sideways, cancels after 12 pt vertical first, so
  vertical scrolling and the drawer's vertical drag never fight it.
- **Follows the finger**: content shifts with the drag (×0.35, ×0.12 rubber band past the first /
  last car) and the orange tab underline travels toward the neighbour tab in real time.
- **Commit**: ≥ 64 pt travel or a fling ≥ 600 pt/s in the same direction. Otherwise content and
  underline spring back. On commit the new car enters from the swipe side (same transition as tabs).
- **Haptic**: same as tapping a tab — selection, or warning when the new car has something overdue.
- Reduced motion: no content follow; the underline still tracks (it's position, not decoration).
- **Tempo (user review)**: the car switch was too fast and read as a flash. It now runs at half
  speed: content enters over 480 ms with ease-out cubic, rows stagger 120 ms, the tab underline
  uses `spring.tab` (stiffness 45, damping 9: half the frequency of before, same damping ratio).
  This deliberately exceeds the generic ≤ 500 ms stagger budget: it's the screen's one
  orchestrated moment.

## Drawer — "Mechanic's note" (revision 4: persistent, three stops)

The drawer is **always on screen** — a non-modal sheet docked at the bottom, never dismissed.

| stop | height | what shows | backdrop |
|---|---|---|---|
| **0 · peek** (rest state) | handle + orange CTA row + safe area (≈ 96 pt) | 40×4 square handle, orange "Notatka mechanika ↑" bar | none — main screen fully usable |
| **1 · half** | 50 % of screen | kicker, random tip, car drawing | navy scrim fades in (0 → 0.4) |
| **2 · full** | 90 % of screen (navy header edge stays visible) | everything + chart, scrollable | scrim 0.4 |

- **Ways to move**: drag the handle/bar up or down (snaps with the drawer spring, carries
  finger velocity); tap the orange bar = go to *half* (the old button, kept as a second way in); when raised the
  chevron flips down and the same tap sends it back to *peek*;
  tap the scrim or Android back = back to *peek*. Pan below *peek* is impossible — the bar
  can't be thrown away.
- **"Open" means leaving peek.** A new random tip (never the previous one) is picked the moment
  the sheet starts moving up from *peek*, so the text is already there as it rises.
  half ↔ full keeps the same tip.
- **Layout**: square sheet, 4 pt orange bar on top, no shadow; main ScrollView gets bottom
  padding = peek height so the last row is never hidden behind the bar. The old footer button
  is gone — the peek bar *is* the button.
- **Content order** (staggered in on first rise, ≤ 500 ms): orange kicker → tip (Medium 20) →
  car drawing full width (the drawer's image; same CC0 asset as the hero, larger) → hairline →
  chart: km per month, 6 bars (current month orange, rest navy) + dashed average, headline
  "Jeździsz ~1 150 km / mies.", conclusion "→ serwis za ~2 mies." Empty: "Za mało danych o jeździe."
- **Settings** stays a separate modal sheet (a different task, opened from the header);
  only the mechanic's drawer is persistent.

```
PEEK (rest)                      HALF                             FULL
│ … main screen …            │   │ … main screen (scrim) …    │   │ RouteMate   (navy edge)   │
│                            │   ├▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀┤   ├▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀┤
├▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀┤   │            ▬▬              │   │            ▬▬              │
│            ▬▬              │   │ NOTATKA MECHANIKA          │   │ NOTATKA MECHANIKA          │
│ Notatka mechanika       ^  │   │ Płyn hamulcowy chłonie …   │   │ Płyn hamulcowy chłonie …   │
└────────────────────────────┘   │      [car drawing]         │   │      [car drawing]         │
                                 └────────────────────────────┘   │ ───────────────────────── │
                                                                  │ Jeździsz ~677 km / mies.   │
                                                                  │ ▂ ▅ ▃ ▆ ▄ █  - - śr. - -   │
                                                                  │ → serwis za ~2 mies.       │
                                                                  └────────────────────────────┘
```

## Motion (unchanged)

- press 120 ms (scale 0.97) · enter 240 · exit 160 · stagger 60 (total ≤ 500).
- Springs: drawer {damping 22, stiffness 220}; gesture release same spring with velocity;
  digit roll {damping 18, stiffness 180}.
- Reduced motion: digits crossfade, drawer fades 200 ms, bars appear without growth.

## Haptics

| Moment | Haptic |
|---|---|
| Drawer starts rising from peek (drag past threshold or bar tap) | impactLight |
| Drawer settles back at peek (drag, scrim, back) | impactSoft, once |
| half ↔ full | none (same content, just more room) |
| Car switch | selectionAsync |
| Switch to a car with an overdue item | notificationWarning (instead of selection) |
| Anything else | none |

## Decisions log

1. Rev 1 "windshield sticker" (yellow, Barlow, warm paper) → Rev 2 brand-led at the user's
   request: colors from pl.routemate.com, white background, Montserrat, radius 0.
2. Sticker concept kept: still the one memorable object, now in brand colors.
3. Status line names the most urgent thing ("Annual service is overdue"), not a generic mood.
4. No shadows: the square, flat language matches the shop's tiles.
6. Stage 4: digit roll on the sticker was cut — the car switch already slides the whole content in,
   a second motion in the same moment would compete with it ("one orchestrated moment").
7. Stage 4 chart: bars are Views scaled from the baseline (transform-only, UI thread) rather than
   SVG rects animated by height; the in-chart value label was cut because it collided with the
   average line — the message is the average and the conclusion, the current month is orange.
8. Stage 4 a11y: every text/background pair in use checked; red-600 failed by 0.04 on the sticker
   tint for the 13 px overdue label → `dangerText` (red-700, 5.97:1).
5. Rev 4: the drawer is persistent (peek / half / full), not a modal. It's always one thumb
   away, and the peek bar doubles as the button, so the bottom of the screen has one element.
