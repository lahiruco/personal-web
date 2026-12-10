# Clutch Theory & Calculations — implementation plan

An interactive lesson on friction-clutch theory and calculations, for automotive
students and apprentices. One page, English only.

## 1. What the project already has

| Area | Finding | Consequence for the lesson |
|---|---|---|
| Framework | Next.js 15 App Router, React 19, TypeScript strict, `@/*` → `src/*` | Server page plus client islands |
| Home for lessons | TorqueLab (`/torquelab`) has a **Learning Centre** with an app shell, sidebar, `PageHeader`, `Panel`, `Tag`, `Button`, `Readout` and a `Quiz` component | The lesson lives at **`/torquelab/learning/clutch-theory`**. It reuses the shell and UI kit, and the sidebar highlights *Learning Centre* without any change |
| Existing lessons | Six ECU/diesel lessons rendered from data by `[lessonId]` | The clutch lesson is far larger (workbench, SVG, numeric quiz), so it gets a **static route** that takes precedence over `[lessonId]`. It is not added to `LESSONS`, so progress tracking for the six lessons stays the same. The Learning Centre gets one link card to it |
| Styling | Tailwind 3 with the `tl-*` palette (dark), scoped CSS in `torquelab.css`; the whole site forces the dark theme | The lesson defines its own colour tokens as CSS variables under `.cl-root`, with a **dark default** (matches TorqueLab) and a **light reading mode** toggle scoped to the lesson. The site theme is untouched |
| Tests | Vitest, `src/**/*.test.ts`, node environment | Calculation functions are pure TS with `*.test.ts` files |
| Maths typesetting | None installed | Add **KaTeX** (`katex@0.16.22`), rendered to HTML on the server where possible |
| Animation | Framer Motion installed; GSAP not | Add **GSAP** in Milestone 3 for the clutch engagement animation only |

## 2. File layout

```
src/app/torquelab/learning/clutch-theory/page.tsx   route + metadata (server)
src/torquelab/clutch/
  calc/
    units.ts          SI conversions (mm↔m, mm²↔m², N/mm²↔Pa↔MPa, kN, rpm↔rad/s)
    clutch.ts         every formula as a pure function, SI in / SI out
    interfaces.ts     n from plate construction (driving + driven plates − 1)
    steps.ts          step-by-step solution builder                  (M2)
    workbench.ts      input parsing, validation, warnings, solver    (M2)
    __tests__/*.test.ts
  content/            lesson text, glossary, examples, quiz data as typed objects
  components/
    ClutchLessonView.tsx   page layout, table of contents, theme scope
    Formula.tsx            KaTeX renderer (display + inline)
    FormulaCard.tsx        formula, variable table with units, assumptions
    Prose.tsx              paragraphs with **bold** terms and inline maths
    figures/               SVG illustrations (static in M1, interactive in M3)
    workbench/             calculation workbench                          (M2)
    quiz/                  practice and quiz system                       (M4)
```

Rule: **components never compute physics.** They call `calc/*` and render.

## 3. Engineering conventions (fixed for every milestone)

- Internally everything is SI: N, m, m², Pa, N·m, rad/s, W. Inputs may be typed in
  mm, N/mm, kN, MPa or rpm; they are converted once at the boundary.
- Radius and diameter are separate inputs with a visible mode switch; a diameter is
  halved exactly once, at the boundary.
- `n` = number of **effective friction interfaces** (pairs of surfaces in contact),
  never the number of plates. For a stack, n = (driving members + driven members) − 1;
  single-plate dry clutch: flywheel + pressure plate + 1 disc → n = 2.
- Average pressure uses the area of **one** annular face: p = W / A_f. The same
  clamping force acts through every interface in series.
- Uniform pressure: R_m = ⅔(R_o³ − R_i³)/(R_o² − R_i²). Uniform wear: R_m = (R_o + R_i)/2.
  Uniform wear always gives the smaller (more conservative) torque.
- Uniform-wear local pressure: p(r) = W / (2π r (R_o − R_i)), maximum at R_i.
- Slip power P = T·Δω is a heat-rate estimate, not a thermal design model.
- Example numbers are labelled "Educational example — not a manufacturer specification".

## 4. Milestones

**M1 — Structure, content, formula cards** *(done)*
- Route, metadata, Learning Centre link card, lesson theme scope with light/dark toggle.
- Sections A–I written in full: theory, assumptions, variable tables, units.
- KaTeX `Formula` and `FormulaCard` components.
- Labelled 2D SVG of a single-plate dry clutch (Section A) and static explanatory
  figures (friction block, annulus, pressure distributions, plate stack for n).
- Calculation library `calc/` with unit tests, so every number printed in the
  lesson comes from tested functions.

**M2 — Calculation workbench** *(done)*
- Eleven calculators (μ, spring force, total spring force, limiting friction, area,
  mean radius, torque, pressure, required W, required μ, safety factor) plus
  required n and slip power.
- Shared state so dependent results update automatically; radius/diameter switch;
  pressure/wear switch; unit selectors; validation with specific warnings
  (Ri ≥ Ro, μ outside 0.05–0.8, non-integer n, etc.); reset.
- Step engine: Given → Required → Formula → Substitution → Steps → Answer →
  Interpretation, generated from the same calc functions.
- Small "try it" controls in Sections B, E and F (μ and Fn, annulus, theory comparison).

**M3 — Interactive SVG clutch** *(done)*
- New Section J (workbench moved to K): side section + face view of a single-plate
  diaphragm clutch (`components/model/`), geometry and readouts from the pure,
  tested `calc/model.ts` (the diaphragm spring is modelled as a lever about its pivot).
- Click / Tab / Enter on any part or quantity → explanation panel
  (`content/components.ts`): what it is, what it turns with, where it appears in the
  calculations.
- Sliders for Do, Di, W, μ and theory switch; live Ro, Ri, Rm markers and readouts
  (A, W, p, F_limit, n, T with substitution); W arrow, tangential friction arrows
  (⊙/⊗ in section, around Rm in face view), rotation direction; show/hide toggles.
- Engage/disengage tweened with GSAP; engagement slider for the slipping state
  (W applied = e·W, teaching simplification); flywheel and disc rotation with the disc
  speed scaled by engagement. Reduced motion: instant changes, no rotation.

**M4 — Worked examples and quiz** *(done)*
- Section L: 8 exam-style examples (`content/examples.ts`), 14 solution parts covering
  μ, spring force, limiting friction, area, both mean-radius theories, torque, pressure,
  safety factor, required W (with spring compression), required μ, required n
  (wet multi-plate) and slip power. Built by the step engine; collapsed until opened.
- Section M: 18 questions (`content/quiz.ts`) — concepts, formula identification,
  radius vs diameter, calculation, torque problems. Numeric answers and "trap" values
  are computed from the tested formulas; marking in `calc/quiz.ts` (1 % tolerance,
  "close" band at 5 % for early rounding, exact match for whole-number answers).
- Attempt first: choice questions reveal only the chosen option's explanation until
  correct (or "Show answer"); numeric questions name the specific mistake (diameter
  as radius, n = plates, rpm not converted, both faces, mm not m) and offer the
  worked solution after an attempt. Score: solved / correct first time / attempted;
  topic filter keeps answers; "Start again" resets.

**M5 — Verification and polish**
- Independent hand-check of every formula and example (table in this doc).
- Edge-case tests (zero, negative, Ri → Ro limit, huge values, unit round-trips).
- Responsive pass (375 px → desktop), keyboard and screen-reader pass, contrast in
  both themes, `next build` and lint clean.

## 5. Mathematical verification log

| Check | Method | Status |
|---|---|---|
| Diameter forms equal radius forms for R_m | Substitution R = D/2, and test | M1 |
| Uniform pressure R_m → R when R_i → R_o | Limit, and test | M1 |
| R_m(pressure) ≥ R_m(wear) for all 0 ≤ R_i < R_o | Algebra, and property test | M1 |
| T = n μ W R_m inverts to W, μ, n | Round-trip tests | M1 |
| ∫ p(r)·2πr dr = W for uniform wear p(r) | Numeric integration test | M1 |
| Unit conversions round-trip | Tests | M1 |
| Workbench defaults match hand calculations (13 results) | Tests | M2 |
| mm/cm/m, N/mm vs N/m, kN, kN·m and radius vs diameter entry give identical SI results | Tests | M2 |
| Every generated solution's TeX parses in KaTeX | Test | M2 |
| Required n rounds up, then to an even stack | Test | M2 |
