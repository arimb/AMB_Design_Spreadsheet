# Drivetrain Simulator rebuilt on the Mechanism Calculator flow for newcomer students; motor stats hidden unless Custom; green homepage tiles

**Date:** 2026-12-12
**Status:** COMPLETED (committed `bc38211` on `refactor`; bead amb-a6h closed). One open decision: 80 A default current limit vs. brownout warning on load.
**Bead(s):** amb-a6h (closed). Still open from earlier chain: amb-vbr (epic), amb-vbr.6 (deferred minors)
**Epic:** AMB Robotics Calculator v2 polish (follow-on to amb-vbr Mechanism Calculator merge)
**Chain:** `amb-2yb, amb-iv6` seq `5`
**Parent:** `HANDOFF_amb-a2g_site-facelift-theme-a_2026-12-12.md`
**Prior chain:** `HANDOFF_amb-2yb_ui-checks-helpers_2026-12-12.md` > `HANDOFF_amb-iv6_helper-inputs-ff-layout_2026-12-12.md` > `HANDOFF_amb-0aq_layout-tooltips-stable_2026-12-12.md` > `HANDOFF_amb-a2g_site-facelift-theme-a_2026-12-12.md` > this

---

## Related Handoffs

- `HANDOFF_AMB_Design_Spreadsheet-vbr_mechanism-calculator-merge_2026-12-12.md` — original Mechanism Calculator merge (epic amb-vbr). Background for the patterns copied into the drivetrain page; separate work stream.

## Since Last Handoff

- Parent step 1 ("user reviews the new look, approves commit") happened in the parent session itself (commit `c58fb3c`). This session started from a clean tree.
- The user did not pursue parent steps 2–5 (horizontal-stability re-run, tipso color, physics open questions, Electron rebuild). Instead the session pivoted to: (a) homepage tiles back to light green, (b) making the **Drivetrain Simulator** newcomer-friendly, which grew into a full rebuild on the Mechanism Calculator's patterns.
- Parent risk "`drivetrain.js:183` TypeError on load is pre-existing" is **resolved**: cause was a leftover debug line `console.log(data.slice(720)[0].map(...))` in `simulate()`, which crashed whenever a sim had ≤720 steps (and an empty sprint distance made every sim short). Removed.
- Parent's tipso color item: tipso background was already `#1d2621` per the parent's "Edits After" section; the drivetrain page now re-inits tipso for dynamic rows with the same options (`TIPSO` constant in `js/drivetrain.js`).
- Parent open physics questions (intake 100% vs 80% voltage, counterbalance locations, continuous rigging worst case) remain **unanswered**, carried forward.
- New physics question raised this session: meaning of the drivetrain "System resistance" (see Open Questions) — it now directly drives a red brownout warning on page load at the user-requested 80 A default.
- Parent's "Installer link hardcodes 1.3.1" risk unchanged.

## Reference Documents

- `CLAUDE.md` (project) — beads; conservative git profile (commit only on explicit user request — user explicitly said "commit" this session).
- Parent handoff — Theme A palette, CSS variable remap (`--light` = white card, `--med-light` = accent green), `div { display: flex }` global rule, `calculators.css` centering gotcha.
- `css/mechanism.css` — now also loaded by `drivetrain.html`; it is the de-facto shared "guided calculator" stylesheet.

## The Goal

The AMB Robotics Calculator (ambcalc.com + Electron) is a set of static HTML calculators for FRC students. This session: (1) restore light-green homepage tiles after Theme A made them white; (2) make the **Drivetrain Simulator** easy for a newcomer student, ending with it matching the Mechanism Calculator's guided flow — numbered steps, sensible defaults, advanced fields hidden, a recommended gear ratio with plain-language pass/warn/fail checks, feedforward/PID starting values, and readable graphs; (3) hide motor stats unless "Custom" is picked on every calculator that shows them. End state: a student picks a motor, enters weight/wheel/distance, and immediately sees a recommended ratio, whether it slips or browns out, and starting gains.

## Where We Are

- **Committed** `bc38211` "Drivetrain simulator: mechanism-style flow for newcomers; green home tiles" on `refactor` (7 files). Not pushed (branch has no upstream; conservative profile).
- `css/index.css button.sheet`: background `#dff0e1`, border `1px solid #b9dcbe`; hover `#cbe7cf` + accent border. Text stays `var(--text)`.
- `drivetrain.html` fully restructured (`<main>` rewritten), loads `css/mechanism.css` then `css/drivetrain.css`, and `js/shared.js` (for `toNumber`, `formatValue`) before `calculators.js`.
- Card order: `#intro` (full width) → `#step-motor` (1 Drive motors) · `#step-robot` (2 Robot) · `#step-sprint` (3 The sprint) on one row → `#step-answer` (4 Your gear ratio, full width) → `#ff` (~36%) · `#graph-ratio` (~64%) → `#graph-sim` (full width, two stacked canvases).
- Step 1 Drive motors: `#motor`, `#mot_num` (4), `#ilim` current limit per motor (**default 80**, placeholder "none"), `#eff` gearbox efficiency (80%), `<details id="motor-specs">` with `#mot_wf`, `#mot_ts` + `#mot_ts-u`, `#mot_if`, `#mot_is` (disabled unless Custom; details opens only for Custom).
- Step 2 Robot: `#weight` + `#weight-u` (154 lbs), `#wheel_diam` + `-u` (4 in), `#driven_weight` (label "Driven weight", 100%), `<details id="robot-adv">` "Advanced: wheel grip" (`#cofs` 1.1, `#cofk` 1.0), `<details id="battery-adv">` "Advanced: battery & wiring" (`#vrest` 12.7, `#resistance` 25 mΩ, `#vramp` blank, **new `#brownout` 6.75 V**). The separate Battery & wiring card is gone.
- Step 3 Sprint: `#dist` + `#dist-u` (20 ft), `#stop-type` ("still be moving fast" = `No Stop`, "come to a stop" = `Predictive`, selected), `#stop-method-field` (shown only when stopping) with `#stop-method` Brake (default) / Coast / Reverse ("brake (brake mode)", "coast (coast mode)", "drive backwards"), `<details id="sim-adv">` "Advanced: simulation" (`#tmax` 10 s, `#dt` 1 ms).
- Step 4 Your gear ratio: `p#recommendation` and `.ratio-field` (`#rat`, `#use-recommended`) span the card; below, `div.answer` holds `ul#checks` (left) and `div.form#ratio-details` (right) with read-only `#free_speed` (+ unit select), `#push_current` (slip current), `#sprint_time`, `#min_volt`. Read-only inputs styled as plain bold numbers on a `#f7f9f8` panel (no border, `pointer-events: none`).
- Recommendation: two-stage sweep — 31 log-spaced ratios 1.5–40, then zoom to ratios with time ≤ 2× fastest (÷1.3 / ×1.3 margin, floor 1) and re-sweep 51 points. Best = fastest; band = all ratios within **5%** of fastest (user raised from 3%). Text: "Recommended gear ratio: about X:1. Anything from A:1 to B:1 is within 5% as fast."
- Checks (in order): covers distance in T s ("including stopping"), "N s slower than recommended" warn with reason (only if outside band), wheel slip warn (only if slip lasts ≥ `MIN_SLIP_NOTICE` 0.1 s; otherwise ok "keep their grip, apart from a brief slip at the start" or "the whole way" + "thanks to your N A current limit"), brownout bad/ok vs `#brownout`. The top-speed info line was removed by request (free speed still in the results panel).
- Feedforward card `#ff`: title has ⓘ tooltip with the notes; `#ff-u` units meters / feet / motor rotations; table rows kV, kA, Wheel kP, Path kP, each with an ⓘ tooltip (kS row removed by request). Rows on an even 37 px pitch.
- Ratio graph `#ratio-graph`: log x, black time curve, green band (fill to origin), red dashed "your ratio" + red dot, click sets ratio, legend hidden, tooltip "X:1 / T s (click to use)", y ticks `includeBounds: false`.
- Sprint graphs: `#sim-legend` (shared HTML legend) above `canvas#sim-graph` (Position + dashed Goal, Speed + thick black "Wheels slipping" overlay, Acceleration) and `canvas#power-graph` (Current per motor + dotted Current limit, Battery voltage + thick red "Browned out" overlay + magenta dashed brownout line). `p#slip-note` below explains overlays/dashed/dotted lines.
- Hover is synced between the two sprint graphs (`syncHover`), and both tooltips clear on `mouseleave` of either canvas. Dashed/dotted reference lines and overlays are excluded from tooltips (`dataset.tooltip === false`) and from the legend (legend lists one entry per `group`).
- Legend clicks toggle a whole group in both charts (e.g. Battery voltage hides overlay + brownout line too); hidden groups persist across recalculations via `hiddenLines` Set.
- Both sprint plots align: fixed axis widths (`AXIS_W = 60`, power graph's right axis 2 slots) → chartArea 60–962 px on both at 1280 px.
- `motor_curves.html` / `js/motor_curves.js`: the four motor-stat label/field pairs are wrapped in `div.motor-specs` (template column and `insert_motor` template); the motor-type change handler toggles it on `=== "Custom"`. `css/motor_curves.css` adds `div.motor-specs { display:flex; flex-direction:column }`.
- `mechanism.html` already hid motor stats in `<details id="motor-specs">` (open only for Custom) — unchanged. No other page has motor stats (checked with grep for `motor-prop|mot_wf|Stall Torque`: drivetrain, mechanism, motor_curves only).
- Tests: 4 node test files pass (`test/mechanism_advice`, `mechanism_math`, `mechanism_presets`, `startup_math`). No drivetrain tests exist (logic lives inside jQuery ready closure).
- Console on drivetrain: 0 new errors after the rewrite (only the stale pre-fix error from an earlier load remained in the log buffer).
- Old-link compatibility verified: `?g1a=1&g1b=6.75&dist=15&tmax=4&stop-type=Stop+After` → `#rat` 6.75, stop-type falls back to Predictive.

## What We Tried (Chronological)

1. **Homepage tiles** — found Theme A had set `button.sheet` to white (`var(--light)`); restored green with new tints `#dff0e1` / hover `#cbe7cf` (git history's old version had no explicit color, relied on old `--light` sage). Verified screenshot.
2. **Drivetrain v1 (newcomer pass, light-touch)** — screenshot showed blank graphs: page opened with empty gear ratio and sprint distance, and `simulate()` crashed (`drivetrain.js:183` debug log). Fixed crash; defaults ratio 1 : 6.75 and 20 ft; added intro card, numbered step headings (`span.step-num` copied into drivetrain.css), `p.hint` text, graph titles/captions, hid Acceleration and System Voltage lines by default, removed onload tipso popups and the "grivetrain" typo. Results card moved after step 5.
   - Gotcha: step circles 2 and 3 rendered 38–42 px wide: `#electrical span { min-width: 3em }` / `#robot-specs span` hit the step-num span. Fixed by scoping those to `.field span` (later moot).
   - Gotcha: `$("canvas#simulation").remove(); prepend(...)` put the canvas above the new h3 → switched to `replaceWith`.
3. **User round 2: "do the same like in mechanism calculator"** — read mechanism.html/js/css fully. Decided to reuse `mechanism.css` wholesale and rewrite `drivetrain.html` with the same classes (`page-element step`, `div.form`, `div.field`, `span.tip`, `div.answer`, `ul#checks`, `#ff`, `graph-el`, `details`), keeping the drivetrain's own physics (`simulate`) — slip, battery resistance, voltage ramp, inductance.
   - "Gear ratio tester" (3-stage g1a..g3b card) removed; replaced with single `#rat` + recommendation. Interpreted the user's "remove gear ratio tester" as also not copying the Mechanism page's "Build it from gears" grid.
   - Stopping: initially copied the Mechanism page exactly (single "At the end it should" select, stop method dropped, fixed Brake). User later asked to bring the method back (round 4).
   - Max sim time / timestep: first made hidden; user mid-turn asked "hide CoFs and max sim time, timestep behind advanced sections" → `<details>` sections instead.
   - User mid-turn "move motor current limit to motor section" — already done in the rewrite.
   - First write of `js/drivetrain.js` failed ("modified since read") because earlier edits were via Python; did a Read then Write.
   - Default current limit: first blank (old behavior). Result: red brownout check (battery 4.6 V). Tried 60 A → still 6.7 V < 6.8 → bad. Settled 40 A → 8.7 V ok. User later set 80 A (round 5) → 4.7 V bad again.
   - Ratio graph y-axis showed "5.4" and "5" overlapping at the top → `ticks.includeBounds: false`.
4. **Motor Curves stats hiding** — columns are independent flex columns; wrapped the four stats in `div.motor-specs` and `toggle()` on Custom. Accepted that a Custom column's rows won't line up with non-Custom neighbours.
5. **User round 3 (graphs)** — split "What the sprint looks like" into two stacked charts; removed Wheels slipping and Current limit from legend; added slip note; current at t=0 starts at next value; FF notes into tooltips; slip notice ≥0.1 s.
   - First t=0 fix replaced `sim.current[0]` with `sim.current[1]` — didn't work visually because plotted points are down-sampled (`step = ceil(len/400)`, ~7) and the inductance ramp spans several ms. Second fix: `fromNext(pts)` sets the first *plotted* point's y to the second plotted point's y. Applied to current, battery and acceleration.
   - Plots initially misaligned (top had 2 right axes, bottom 1). Fixed with `afterFit` fixed widths; bottom right axis 2 slots wide.
   - FF tooltips: tipso only auto-inits at page load (`calculators.js`), so dynamic table rows call `.tipso(TIPSO)` after each render; `TIPSO` copies calculators.js options (width null, maxWidth 300, bg `#1d2621`, white, speed 200).
6. **User round 4** — brownout overlay (thick red on battery line) hidden from legend, brownout dashed line magenta (battery color), notes list overlays; shared legend + synced hover; FF centered; split moved left; Path kP units question; then mid-turn "increase 'about the same' level to 5%".
   - Shared legend built as HTML (`#sim-legend`) because Chart.js legends are per-chart. Group model: each dataset has `group`; legend shows datasets where `label === group`.
   - Hover sync: Chart.js `index` mode needs aligned indices, so every dataset (including flat reference lines) now has one point per sampled time (`flat = y => ts.map(...)`). `syncHover(e, active, chart)` sets `other.setActiveElements` + `other.tooltip.setActiveElements(els, {x: e.x, y: chartArea.top})` + `update()`.
   - FF centering first done both ways (`flex:1; justify-content:center`) — user corrected to horizontal only.
7. **User round 5** — tooltips still showed dashed lines; other graph's tooltip lingered on mouse leave (Chart.js 3.9.1 `onHover` doesn't reliably fire for mouseout to clear the *other* chart) → explicit `mouseleave` handler on both canvases. Details moved beside checks; top speed line removed; kS removed; stop method restored with friendly labels and restored the original sim's Coast/Brake/Reverse physics.
8. **User round 6** — results panel to the right of checks with recommendation/ratio full width; read-only styling; FF spacing; 80 A default; Battery & wiring merged into Robot as Advanced; brownout input.
   - Three input cards on one row at 1140 px max width overflowed (fields wrapped: select under input). Tried `main { max-width: 1260px }` → page wider than 1280 viewport (Sprint card cut off). Settled on **1180 px** + `flex-wrap: nowrap` on fields in the three input cards + shorter label "Driven weight". Result: cards 51–418, 449–816, 847–1215 px; worst field overflow 2 px into card padding.
   - FF spacing: measured Units row 32 px tall with 2 px gap to the 37 px table rows → uneven. Set Units field `min-height: 37px`, table `border-collapse`, cells `height: 37px; padding 0; vertical-align: middle` → 56/95/132/169/206 (even 37–39 px pitch).
9. **Commit** — user said "commit and /handoff": committed `bc38211`.

## Key Decisions

- **Reuse `css/mechanism.css` on the drivetrain page** instead of duplicating styles. Drivetrain-specific layout lives in `css/drivetrain.css` (card flex bases, advanced summaries, legend, results panel). Rejected: copying rules into drivetrain.css (two sources of truth). Risk: mechanism.css changes now affect drivetrain.
- **Keep the drivetrain's own physics** (`simulate()` with L = 1e-4 H inductance, slip with static/kinetic CoF, Rtot sag, voltage ramp) rather than switching to `StartupMath.simulateMechanism`. The drivetrain model is richer (slip, battery). Only changes: return an object, `reached` time, `minBattery`, per-step arrays.
- **Recommendation computed by sweeping `simulate()`** inline (no `MechanismAdvice` dependency); band tolerance 5% (user), zoom to ≤2× fastest.
- **Stopping physics restored from the original** (Coast disconnects motor and decel estimate `2*Tloss/r/m`; Brake/Reverse decel `9.8*mu_k`; Reverse applies `-(Vrest - Rtot*|I|)` and keeps current). The "Stop After" stop-type was dropped (maps to Predictive for old links).
- **Old URL params kept working**: element ids unchanged where possible (`ilim`, `eff`, `vrest`, `resistance`, `vramp`, `weight`, `driven_weight`, `wheel_diam`, `cofs`, `cofk`, `dist`, `stop-type`, `stop-method`, `tmax`, `dt`, `free_speed-u`); old `g1a..g3b` converted to `#rat` on load.
- **Path kP derived, not quoted**: `1 / PATH_RESPONSE` with `PATH_RESPONSE = 0.2 s` → 5, displayed "5 m/s per m" (or ft/s per ft; meters when units = motor rotations). Previously "about 5" with no units — user asked why.
- **Wheel kP = kA / KP_RESPONSE** (`KP_RESPONSE = 0.1 s`): voltage per speed error that fixes the error in ~0.1 s. kI = kD = 0 stated in tooltips.
- **kV/kA per motor controller**, same for all wheels (all motors see the same voltage): `kV = 12·ratio/(wf·r)·u`, `kA = 12·m·r/(Ts_total·eff·ratio)·u`, `u` = m/s per display unit (1, 0.3048, or `2πr/ratio` for motor rotations).
- **Shared HTML legend + group visibility** instead of Chart.js legends (they can't span two charts).
- **`fromNext` for t=0** on the plotted series rather than altering simulation data (keeps sim arrays/minBattery honest). Note `minBattery` still includes the t=0 step.
- **Read-only results styled as text**, not converted to spans — keeps `update_units` working for `#free_speed-u` (it looks for a sibling input).
- **Main width 1180 px** on drivetrain only (Mechanism stays 1140) so three input cards fit in a row.

## Evidence & Data

### Default-scenario results (Kraken X60 ×4, 154 lb, 4 in wheel, 20 ft, come to a stop)

| Current limit | Stop | Recommended | Band | Sprint | Free speed | Min battery | Brownout check |
|---|---|---|---|---|---|---|---|
| none | Brake | 7.62:1 | 6.66–9.33 (3%) / 6.22–9.98 (5%) | 2.56 s | 13.9 ft/s | 4.6 V | ✗ |
| 60 A | Brake | — | — | 2.59 s (at 7.62) | 13 ft/s | 6.7 V | ✗ (< 6.8 old const) |
| 40 A | Brake | 8.72:1 | 6.66–11 (5%) | 2.69 s | 12.1 ft/s | 8.7 V | ✓ |
| 80 A (current default) | Brake | 7.62:1 | 6.22–9.98 | 2.56 s | 13.9 ft/s | 4.7 V | ✗ (< 6.75) |

### Stopping method comparison (40 A limit, defaults)

| Method | Recommended ratio | Sprint time |
|---|---|---|
| Brake | 8.72 | 2.69 s |
| Coast | 8.15 | 2.70 s |
| Reverse | 7.65 | 2.31 s |

Coast ≈ Brake because the predictive stop starts coasting much earlier (decel from gearbox friction only). Original page physics, just reconnected.

### Feedforward values (meters, defaults, 7.62:1, no limit)

| Term | Value |
|---|---|
| kV | 2.83 V per m/s |
| kA | 0.244 V per m/s² |
| Wheel kP | 2.44 V per m/s |
| Path kP | 5 m/s per m |

At 8.72:1 (40 A run): kV 3.24, kA 0.213, wheel kP 2.13. NEO Vortex, motor rotations, 12:1: kV 0.106 V per rot/s (= 12 / (6784/60) ✓).

### Slip / current numbers
- Slip current per motor (`pushCurrent = (Tslip_k/ratio/(km·eff) + If)/n`): 85.7 A at 6.75:1; 76.2 A at 7.62:1; 66.8 A at 8.72:1.
- No-limit run: wheels slip first 0.07 s (below the 0.1 s notice threshold → "brief slip" ok line).

### Battery model arithmetic (why brownout fires)
```
battery = Vrest - Rtot * |I_total|
80 A × 4 motors = 320 A;  320 A × 0.025 Ω = 8.0 V drop → 12.7 − 8.0 = 4.7 V
40 A × 4 = 160 A → 4.0 V drop → 8.7 V
```

### Old-link test
`drivetrain.html?=&g1a=1&g1b=6.75&dist=15&tmax=4&stop-type=Stop+After` → `#rat` 6.75, `#stop-type` null → set to Predictive; checks "Covers 15 feet in 2.43 s", "0.20 s slower than the recommended …".

### Layout measurements (1280×900)

| Item | Value |
|---|---|
| Input cards (1180 max) | motor 51–418, robot 449–816, sprint 847–1215 px; worst field overflow 2 px |
| Sprint plots chartArea | top 60–962, bottom 60–962 |
| FF rows (top/height) | 56/37, 95/37, 132/37, 169/37, 206/37 |
| Mobile 375 (pre-merge layout) | scrollWidth 409 = innerWidth 409, no card past right edge |
| Step circles after fix | all 23×23 px |

### Tooltip / legend behavior checks
- Hover top graph at t ≈ 0.47 s: top tooltip Position 2.81 ft, Speed 9.82 ft/s, Acceleration 9.3 ft/s²; bottom tooltip Current 32.08 A, Battery 9.49 V (before dashed lines were excluded).
- After round-5 fix: top tooltip lists only Position, Speed, Acceleration; after mouse leaves, active elements 0/0 and opacity 0/0 on both charts.
- Legend click "Battery voltage" → Battery voltage, Browned out, Brownout voltage all hidden; still hidden after changing ratio to 9 (charts rebuilt).
- `#brownout` = 4 → brownout check passes (0 bad), note text shows "4 V".

### Iteration histories (round by round)

| Element | v1 (round 1) | v2 (round 2) | v3 (round 3–4) | v4 (round 5–6, final) |
|---|---|---|---|---|
| Gear ratio input | 3 stages g1a..g3b, default 1 : 6.75 | single `#rat` + recommendation + checks, 2-column `div.answer` | same | recommendation + ratio full width; checks + results row below |
| Recommended band | — | 3% | 5% (mid-turn) | 5% |
| Stopping | Predictive/Stop After/No Stop + Coast/Brake/Reverse | 2-option stop-type, method fixed Brake | same | stop-type + friendly method (shown only when stopping) |
| Current limit default | blank | blank → 60 → 40 | 40 | 80 (user) |
| Battery inputs | own card (2) | own card "Battery & wiring" | same | Robot → "Advanced: battery & wiring" + `#brownout` |
| CoFs / sim time / timestep | visible | Advanced details (mid-turn) | same | same |
| Results | own card → `<details>` "Show me the details" | details card | details card | panel beside checks, read-only styling |
| FF card | — | table with hint column + notes paragraph | ⓘ per row, notes in title ⓘ; centered both ways | horizontal centering only, kS removed, 37 px rhythm, ~36% width |
| Sprint graph | 1 chart, 6 lines | 1 chart mechanism style | 2 stacked charts, per-chart legends | shared HTML legend, synced hover, overlays, mouseleave clear |
| Path kP | — | "about 5" | "5 m/s per m" (derived) | same |

### Sprint graph datasets (final)

| Chart | Label | group | Axis | Style | Legend | Tooltip |
|---|---|---|---|---|---|---|
| sim-graph | Position | Position | y (left, ft/m) | blue 2 px | ✓ | ✓ |
| sim-graph | Goal | Position | y | blue dashed [6,4] 2 px | ✗ | ✗ |
| sim-graph | Speed | Speed | yv (right) | green | ✓ | ✓ |
| sim-graph | Wheels slipping | Speed | yv | #333 5 px overlay, order −1 | ✗ | ✗ |
| sim-graph | Acceleration | Acceleration | ya (right) | #7e2f8e, `fromNext` | ✓ | ✓ |
| power-graph | Current per motor | Current per motor | y (left, A) | orange, `fromNext` | ✓ | ✓ |
| power-graph | Battery voltage | Battery voltage | yb (right, 2 slots) | magenta, `fromNext` | ✓ | ✓ |
| power-graph | Browned out | Battery voltage | yb | red 5 px overlay | ✗ | ✗ |
| power-graph | Brownout voltage | Battery voltage | yb | magenta dashed [6,4] 1 px | ✗ | ✗ |
| power-graph | Current limit (if set) | Current per motor | y | orange dotted [2,3] 1 px | ✗ | ✗ |

Colors: `GREEN #2e9e44`, `RED #c62828`, `BLUE #1f5fbf`, `ORANGE #e08600` (same constants as mechanism.js). Down-sampling: `step = max(1, ceil(len/400))`; every dataset has exactly one point per sampled time so `index` hover mode lines up across both charts.

### Element ID map (URL params depend on these)

| Kept ids (old links still load) | Removed ids | New ids |
|---|---|---|
| motor, mot_wf, mot_ts, mot_ts-u, mot_if, mot_is, mot_num, eff, ilim, vrest, resistance, vramp, weight, weight-u, driven_weight, wheel_diam, wheel_diam-u, cofs, cofk, dist, dist-u, stop-type, stop-method, tmax, dt, free_speed, free_speed-u, push_current, sprint_time | g1a, g1b, g2a, g2b, g3a, g3b, total_ratio (converted to `rat` on load), canvas#simulation, canvas#ratios | rat, use-recommended, recommendation, checks, ratio-details, min_volt, brownout, ff-u, ff-table, ratio-graph, sim-graph, power-graph, sim-legend, slip-note, motor-specs, robot-adv, battery-adv, sim-adv, stop-method-field |

`stop-type` values kept (`No Stop`, `Predictive`); `Stop After` no longer an option → falls back to Predictive. `stop-method` values unchanged (Coast/Brake/Reverse).

### Commit log (this chain)

| Hash | Summary |
|---|---|
| bc38211 | Drivetrain simulator: mechanism-style flow for newcomers; green home tiles |
| c58fb3c | session: site-facelift-theme-a [amb-2yb, amb-iv6] |
| 1df8011 | session: layout-tooltips-stable [amb-2yb, amb-iv6] |
| e965127 | session: mechanism-calc-v2 [amb-2yb, amb-iv6] |
| 4a9199a | Mechanism calculator v2: measurement-only inputs, feedforward, even layout |

### Tests
| File | Result |
|---|---|
| test/mechanism_advice.test.js | ok |
| test/mechanism_math.test.js | ok |
| test/mechanism_presets.test.js | ok |
| test/startup_math.test.js | ok |

## Code Analysis

- `js/drivetrain.js` structure: module-level `motors`, `wf, Ts, If, Is, eff` (whole-drivetrain totals: Ts/If/Is multiplied by `#mot_num`), constants `KP_RESPONSE 0.1`, `PATH_RESPONSE 0.2`, `MIN_SLIP_NOTICE 0.1`, `TIPSO {...}`. `BROWNOUT_V` constant was **removed**; brownout now `num("#brownout") || 6.75` inside `recompute`, passed to `drawSimGraph(sim, limit, brownout)`.
- Inside `$(function(){...})`: `num`, `nice` (3 sig figs, integers ≥100), `fmtR`; `followRecommendation` (false if URL had `rat` or old g-params); `schedule()` debounces `recompute` 30 ms; `setRatio`; `fitLabels()` (simple: widest `label:first-child` per `div.form`); `recompute()`; `showFeedforward(ratio)`; `drawRatioGraph(rec, ratio, time)`; `hiddenLines` Set; `drawSimGraph(sim, limit, brownout)`; legend click handler; startup `setTimeout` (Stop After fallback, toggle `#stop-method-field`, `fitLabels`, `schedule`).
- Top-level `readMotor()` and `simulate(ratio)` (reads DOM each call). `simulate` returns `{ t, x, v, a, current, battery, slip, time (Infinity if not reached), minBattery, freeSpeed (in #free_speed-u units), pushCurrent (per motor) }`.
- `simulate` constants: `km = Ts/(Is-If)`, `ke = 12/wf`, `R = 12/(Is-If)`, `L = 1e-4`, `Tslip_s/k = 9.8·m·mu·r`, `Tloss = Ts·(1-eff)`, `dVmax = (vramp || 1200)·dt`, `Imax = ilim·n` or Infinity.
- Predictive stop triggers when `x > xmax − v²/(2·decel)`; ends when `stop && v < 0.1` → `time = t`. No Stop ends at `x > xmax`.
- Startup order: `calculators.js` ready handler schedules `url_query` via `setTimeout` first (script loaded earlier), then drivetrain's own `setTimeout` runs after → URL state restored before first recompute. `url_query` skips empty param values, so a cleared field reverts to its HTML default on reload.
- `calculators.js update_units` finds `input#<id without -u>` among the select's **siblings** — any unit select must stay in the same `.field` as its input.
- `css/mechanism.css` rules that matter on drivetrain: `main {max-width:1140; align-items:stretch}` (overridden to 1180), `div.form` centered fit-content column, `div.field > label:first-child {min-width:8em}`, `div.field input[type=number] {width:5em}`, checks list styling, `p#recommendation, div.ratio-field` centered, `table#ff-table td:nth-child(2) {width:9em}` (overridden to auto), `details.page-element` card style.
- Chart.js is **v3.9.1** (`js/chart.js`). `ticks.includeBounds`, `afterFit`, `setActiveElements`, `tooltip.setActiveElements` all available.
- `js/motor_curves.js`: column `#0` is a disabled Custom template hidden once motors are added; `insert_motor(i)` builds columns from a template string; change handler is bound per column.

## Files Changed

### Source code (commit bc38211)
- `css/index.css` — homepage `button.sheet` light green (#dff0e1 / #b9dcbe / hover #cbe7cf).
- `drivetrain.html` — full `<main>` rewrite (intro, steps 1–4, advanced details, results panel, ff card, ratio graph, two sprint canvases + `#sim-legend` + `#slip-note`); loads `css/mechanism.css` and `js/shared.js`.
- `js/drivetrain.js` — full rewrite (see Code Analysis).
- `css/drivetrain.css` — replaced: layout flex bases, 1180 main, nowrap fields, advanced summaries, ff centering/rhythm, shared legend, step-4 results panel and read-only styling.
- `motor_curves.html`, `js/motor_curves.js` — `div.motor-specs` wrapper + Custom toggle.
- `css/motor_curves.css` — `div.motor-specs` column flex.

### Tests
- None added/changed. 4 existing node tests pass.

### Beads
- amb-a6h created and closed ("Drivetrain simulator: mechanism-style UX (ratio rec, FF/PID, graphs); motor stats hidden unless Custom").

## User Feedback & Preferences (REQUIRED — never omit)

Verbatim / near-verbatim this session, in order:
- "make the homepage buttons light green again (not necessarily the same light green though)"
- "let's look at the drivetrain simulator. make it easier for a newcomer student to use"
- "remove gear ratio tester. do the same like in mechanism calculator with recommended ratio, ratio input, etc"
- "make the same changes to stopping type and method as in the mechanism calculator"
- "fix input/text alignment"
- "hide the motor stats except for custom like in mechanism calculator (do this for all calculators)"
- "add suggested feedforward and pid coefficients"
- "update the graphs' ui like mechanism calc"
- Mid-turn: "hide CoFs and max sim time, timestep behind advanced sections"; "move motor current limit to motor section"
- "remove wheels slipping, current limit from graph legend. make a note about wheel slipping below the graph"; "start graph current at t=0 at the next value"; "use two stacked graphs … top one for position, speed, accel. bottom for current per motor, battery voltage, brownout"; "put the feedforward notes as tooltips not taking up most of the box"; "don't show wheel spin notice for under 0.1s"
- "show overlayed line for brownout in red over battery voltage like wheel slip. dont show that or brownout dotted line in legend. make dotted line same color as battery voltage. add overlayed lines to notes below"; "can the two graphs share a legend and cursor tooltip hover thing"; "center feedforward values in content box. increase vertical spacing slightly between lines"; "move horizontal split between feedforward and sprint time graph to the left"; "why does path kp say 'about' and not have units?"; mid-turn "increase 'about the same' level to 5%"
- "don't show dotted/dashed lines in tooltip"; "tooltip doesn't go away when cursor leaves other graph"; "center feedforward only horiz not vert. more vert space between lines"; "show the 'show me the details' table to the right of the 'your gear ratio' content box (without the title). don't show top speed as an info line"; "don't show ks 'measure it'"; "you got rid of stopping method, put it back (make it more user friendly)"
- "put the free speed etc table to the right of the notes at the bottom of the card. have the gear ratio stuff span the whole card width. make it clear these are not inputs"; "the feedforward vertical spacing still doesn't look right"; "set default current limit 80A"; "combine battery & wiring into robot, put all inputs into advanced, add input for brownout voltage default 6.75V"
- "commit and /handoff"
- Patterns: user iterates visually in small rounds; wants consistency with the Mechanism Calculator; prefers tooltips over visible paragraphs for secondary info; wants legends minimal; dislikes unexplained "about" values; prefers derived numbers with units.

## Where We're Going

1. **Decide the 80 A / brownout conflict** (asked at end of round 6, not answered before commit): keep 80 A with the red brownout warning on load, or lower the default `#resistance` (25 mΩ applied to total current), or redefine resistance as per-motor branch + shared battery resistance. See Open Questions.
2. **Check narrow widths** after the round-6 layout (three input cards with `flex-wrap: nowrap` fields; min-width 330): test 375 and 768 px for overflow in `#step-robot` (unit select + ⓘ) and the step-4 results panel (`div.answer` row: checks + `#ratio-details`, may need `flex-wrap: wrap`).
3. Visual check of Motor Curves with mixed Custom/non-Custom columns; decide if rows should align (e.g. `visibility:hidden` instead of `display:none`).
4. Optional: unit tests for `simulate()` (extract to a module like `startup_math.js` so node tests can import it).
5. Carry-overs from parent: horizontal-stability test on Mechanism page; open mechanism physics questions; docs PDF screenshots (drivetrain page changed a lot — `docs/` drivetrain doc now outdated); Electron rebuild + installer link; push/PR when asked.

## Risks & Blockers

- **Default page shows a red ✗ brownout** at the 80 A default (battery 4.7 V by the model). Newcomers may think the setup is broken.
- **Narrow screens not re-tested** after the last layout change (nowrap fields, results panel beside checks).
- **mechanism.css coupling**: edits for the Mechanism page now also change the Drivetrain page.
- **Docs drift**: `docs/` drivetrain documentation (DOCS button, `data-link="drivetrain"`) describes the old page (gear stages, Stop After, Max Sim Time visible).
- Performance: each recompute runs ~83 full simulations at 1 ms (≤10 s each → up to 10,000 steps each for slow ratios). Fine on desktop; not profiled on low-end Chromebooks.

## Open Questions

- **System resistance semantics**: the old tooltip said "battery and all wires between the battery and a single drivetrain motor", but the model multiplies it by **total** current. Is 25 mΩ meant per motor branch (then shared battery R should be separate, ~11–15 mΩ) or total?
- Keep 80 A default with the brownout ✗, or change resistance/default?
- Should Coast really be almost as fast as Brake (2.70 vs 2.69 s)? It comes from the original predictive-stop formula.
- Parent's mechanism physics questions (intake voltage fraction, counterbalance location, continuous rigging) still open.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-a6h
bd show amb-vbr.6

# Key files to read first
drivetrain.html
js/drivetrain.js
css/drivetrain.css
css/mechanism.css      # shared styles the drivetrain page loads
js/calculators.js      # url_query, update_units, tipso init

# Verify current state
for f in test/*.test.js; do node "$f" | tail -1; done
# preview: .claude/launch.json "static" (python -m http.server 8123); force CSS/JS refresh with
#   for (u of [...]) await fetch(u,{cache:'reload'}); location.reload()

# Next action
Ask the user whether to keep the 80 A default with the brownout warning or change the System resistance model/default, then re-test drivetrain at 375 and 768 px.
```

## Session Closed
**Closed at:** 2026-12-12
**Commit:** the `session: drivetrain-newcomer-ux` commit that includes this note
**Session status:** Handed off to next session
