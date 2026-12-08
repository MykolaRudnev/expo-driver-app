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

- Art direction before libraries: one strong idea, own type and palette, one memorable detail.
- Banned defaults: purple/blue gradients, white cards + shadow + big radius, Inter as only font,
  emoji as icons, three identical cards, centered hero with 2 buttons.
- **Tokens in layers** (`src/theme`): primitives (raw ramps, sizes) → semantic
  (`surface`, `surfaceRaised`, `textPrimary`, `textMuted`, `accent`, `success`, `warning`, `danger`, …).
  Components use **semantic tokens only**; dark mode = value swap. No magic numbers in components.
- Color: **brand palette from pl.autofixer.com** — orange #EA580C accent, navy #1B2431 text,
  **white app background** (user decision; no tinted "paper"), #F0F4F8 / #FFF4EB secondary surfaces.
  Status never by color alone; body text contrast ≥ 4.5:1, large text / UI ≥ 3:1
  (white on brand orange is 3.6:1 → only large/bold text on orange).
- Type: **Montserrat only** (autofixer brand face; user decision), ratio ~1.25 scale,
  max ~5 sizes per screen, hierarchy via weight/color, **tabular numerals** for metrics.
- Spacing: 4pt scale (4, 8, 12, 16, 24, 40, 64), use `gap`, vary rhythm.
  Depth from surfaces/weight, **no shadows**, no card-in-card,
  **no border radius anywhere** — square, minimal UI (user decision). Touch targets ≥ 44 pt, safe areas, font scaling.

## 4. Motion & haptics rules

- Motion needs intent or it's cut. One orchestrated moment beats ten small ones.
- Animate transform/opacity only, on the UI thread (Reanimated worklets).
- Durations: press 100–150 ms, element entry 200–300 ms, drawer 300–500 ms; exits shorter.
  Springs for physical things (drawer, gesture release). Stagger ~60 ms, total ≤ 500 ms.
- Reduced motion: fade instead of movement (`useReducedMotion`).
- Haptics fire at the moment of the visual change:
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
- **E2E**: Playwright against the Expo web build, main flow only: screen renders, drawer
  opens/closes, text + image + chart visible. Native gestures and haptics are verified manually
  on the Android emulator (state this in the README).
  If Skia/victory-native makes the web build impractical: **stop and propose Maestro**,
  don't hack around it.
- Scripts: `npm test`, `npm run test:e2e`. **All tests pass before every stage commit.**
- README gets a Testing section; the AI-workflow note mentions the Opus → Sonnet delegation.

## 9. Stages and which tool to use

Project-local tools live in `.claude/` (copied from ECC; rules keep `common/` + language folders
because they link to `../common`).

| Stage | Output | Skills / agents |
|---|---|---|
| 0 Setup | `.claude/`, this file, git | — |
| 1 Design | 2 concepts → pick + why, grill, tokens (light+dark, type, spacing, radii, elevation, durations, springs), haptic map, drawer content, ASCII wireframes. **No code.** | `hallmark`, `frontend-design-direction`, `awwwards`, `grilling`, `design-system` |
| 2 Logic | component tree, TS types + JSON shape, state location vs derived, the interaction, states | `react-native-patterns`, `typescript-patterns`, `react-patterns` |
| 3 Skeleton | Expo TS app in this folder (keep CLAUDE.md, .claude), libs, tokens, types, data, empty components, jest + Playwright setup, runs on emulator. Commit. | `react-native-patterns`; agents `quick-fixer` (boilerplate), `build-error-resolver` (build failures) |
| 4 UI + motion + haptics | piece by piece with emulator check, tests per piece, commit per piece; then polish, a11y pass, reviews, simplify | `make-interfaces-feel-better`, `hallmark`, `accessibility`, `frontend-patterns`; agents `test-writer`, `e2e-runner`, `react-reviewer`, `typescript-reviewer`, `code-simplifier` |
| 5 README | how to run, testing, 3–5 decisions, next steps, AI workflow. Commit. | `ponytail` (keep it short) |

Rules in `.claude/rules/{common,react-native,typescript}` apply throughout.
