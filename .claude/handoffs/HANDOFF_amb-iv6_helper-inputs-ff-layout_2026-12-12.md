# Mechanism Calculator v2: measurement-only inputs, flywheel 80% rule, intake steady state, feedforward section, even card widths

**Date:** 2026-12-12
**Status:** COMPLETED and committed (`4a9199a` on `refactor`, not pushed)
**Bead(s):** amb-iv6 (closed). Earlier this session: amb-2yb (closed, committed as fdff5b7). Still open: amb-vbr (epic), amb-vbr.6 (deferred minors)
**Epic:** follow-on polish to the Combined Mechanism Calculator (epic amb-vbr)
**Chain:** `amb-2yb, amb-iv6` seq `2`
**Parent:** `HANDOFF_amb-2yb_ui-checks-helpers_2026-12-12.md`
**Prior chain:** `HANDOFF_amb-2yb_ui-checks-helpers_2026-12-12.md` > this

---

## Related Handoffs

- `HANDOFF_AMB_Design_Spreadsheet-vbr_mechanism-calculator-merge_2026-12-12.md` — the original merge of Mechanism Ratio + Startup pages (epic amb-vbr). Background only; separate work stream.

## Since Last Handoff

- Parent's next step "get the user's OK to commit" happened: the user said "Commit the working tree changes with a sensible message" → commit `fdff5b7` (5 source files + the parent handoff). Not pushed (branch `refactor` has no upstream).
- The user then reviewed the page and sent a 13-item change list (verbatim in User Feedback). That list replaced most of the parent's step-3 design: the "Help me work out the weight and load" box became the only input path for known mechanisms, and radius/mass/load are now hidden for them.
- Parent's open question "Is 40% the right efficiency threshold, and should position mechanisms show efficiency at all?" → answered by the user: "only alert if motor efficiency is low, don't show otherwise". Kept 40% as "low"; the ✓ line is gone, ⚠ only.
- Parent's kG check (an ℹ line in the checks list) moved into a new "Feedforward estimates" section with kS/kG/kV/kA, per the user's "make a different section for any feedforward or pid coefficients that can be estimated".
- Parent's optional idea "cascade-elevator option in the helper" is now done (user asked for stages + continuous/cascade).
- Parent's helper shape options for arm ("spread"/"bunched") and the % counterbalance were removed: the user specified "constant density rod with a weight on the end" and "counterbalance force instead of %".
- Arm preset default weight change (8 → 12 lb) from the parent is now moot: arm mass comes from the helper (default 4 lb rod, 24 in, 5 lb end → effective 6.33 lb at 24 in).

## Reference Documents

- `CLAUDE.md` (project) — beads; conservative profile: no commit/push without explicit OK (user gave explicit OK once this session, for the previous change set only).
- `C:\Users\Ari\.claude\CLAUDE.md` (global) — concise, token-frugal; /handoff at milestones into `.claude/handoffs`.
- Parent handoff (above) — the helper/kG/efficiency design this session reworked.

## The Goal

The Mechanism Calculator (`mechanism.html`, ambcalc.com, also in the Electron app) should let FRC students without strong physics pick a mechanism type and enter only real measurements they can take (arm length, carriage weight, number of stages, roller squeeze…), then get a recommended gear ratio, plain-language checks, motion graphs and feedforward starting values. This session implemented the user's 13-item review list: even card widths, centered input blocks, auto-zoomed ratio graph, a separate feedforward section, efficiency alert only when low, per-mechanism gearbox efficiency defaults, a simpler "What's driving it?" card, measurement-only inputs per mechanism (arm rod + end weight, elevator stages and rigging, flywheel disc + optional inertia wheel, winch, roller), a flywheel rule that targets 80% voltage when spin-up is fast, a steady-state-only intake, and sensible rounding.

## Where We Are

- Branch `refactor`, HEAD `4a9199a` "Mechanism calculator v2: measurement-only inputs, feedforward, even layout" (7 source/test files + this handoff). Working tree clean. Not pushed (no upstream).
- `npm test`: 28 `ok` lines (startup_math 7, advice 9, presets 9… see table) + mechanism_math "all tests passed"; 0 failures.
- `js/mechanism_presets.js`:
  - helpers rewritten: each `fields` entry is `[label, default, unit, visible(v)?]`; `compute(v)` returns `{ radius, mass, load }` in SI.
  - `defaults.eff` added: arm 80, elevator 80, winch 80, flywheel 90, roller 90 (custom falls back to 90).
  - constants: `G = 9.81`, `LB_IN2 = 0.0002926` (must equal the page option value exactly or the unit select goes blank).
  - `cascade(v)` helper: `Math.round(v.stages) > 1 && +v.rig === 1`.
- `js/mechanism_advice.js`: new pure `ratioForSpeed(wf, Ts, loadTorque, target, frac = 1)`; exported in both window and module.
- `mechanism.html` step 2: no more `<details id="advanced">`; voltage and gearbox efficiency always visible; motor constants inside `<details id="motor-specs">` (closed by default, opened by JS when motor = Custom). Everything wrapped in `<div class="form">`.
- `mechanism.html` step 3: `<div class="form">` with `<div id="helper">` (10 `.h-field` rows: h-r, h-len, h-massA, h-stages, h-rig, h-massB, h-wheelShape, h-squeeze, h-mu, h-assist; plus `<details id="h-adv">` with h-iMoi, h-iRatio; `#helper-how` hint) and `<div id="direct">` (the old radius/mass/load rows, shown only for Custom and preset-less old links), then the goal rows; the goal hint got `id="goal-hint"`.
- `mechanism.html`: new card `<div class="page-element" id="ff">` "Feedforward estimates" between step 4 and the graphs: units select `#ff-u` (options with `data-kind` rot/lin and `data-name` rot/rad/m/in), `<table id="ff-table">`, PID note.
- `mechanism.html` details: fields wrapped in `.form`; `#min-ratio`/`#max-ratio` now blank with `placeholder="auto"`.
- `js/mechanism.js` new/changed functions: `nice(v)`, `fmtR(r)`, `relabel(key)`, `helperValues(h)`, `fitLabels()`, `setHidden(id, si)`, `applyHelper()`, `applyPreset(key)` (reordered), `steadyRecommendation(...)`, `sweepRecommendation(...)`, `showFeedforward(f)`, `drawRatioGraph(rec, tmax, ratio, time)` (uses module-level `graphData`).
- Removed from `js/mechanism.js`: `helperResult()`, `updateHelper()`, `#helper-use` handler, the ✓ efficiency line, the ℹ kG line in checks.
- `css/mechanism.css`: `main { max-width: 1140px; margin: 0 auto }`; full cards `flex: 1 1 100%`; paired cards `flex: 1 1 calc(50% - 28px); min-width: 360px`; `div.form` centered fit-content block; hints `width: 0; min-width: 100%`; labels `flex: 0 0 auto; min-width: 8em; white-space: nowrap`; ff-table styling; `#pos-vel label { white-space: nowrap }`; old per-id widths and old helper box styles deleted.
- Browser-verified at 1280×900: card widths 1120 (full) and 543/543 (pairs) — rows line up; all 6 presets compute; no element in step 3 overflows its card for any preset; metric→imperial round-trip; old Ratio link `?load=20&rat=30`; old Startup redirect; 0 console errors.

## What We Tried (Chronological)

1. (Earlier this session, parent work) UI polish + kG/efficiency checks + optional helper box → committed as fdff5b7 on the user's instruction.
2. Read the user's 13-item list; created bead amb-iv6; re-read `css/calculators.css` (page-element margin 10, padding 10, border 3, max-width 600) and `css/main.css` (`div { display:flex }`, `main` flex-wrap with `gap: 0 1em`).
3. TDD on helpers: rewrote 4 helper tests into 5 (arm rod, elevator single/continuous/cascade + rope-torque identity + visible(), flywheel disc + inertia wheel, winch+roller, custom-none) and added a `ratioForSpeed` test → implemented → 28 ok.
4. Rebuilt steps 2 and 3 markup with a Python script (static `.h-field` rows so `calculators.js` unit conversion and URL persistence keep working — same reason as the parent session).
5. Rewrote recompute: split into `steadyRecommendation` (roller) and `sweepRecommendation` (others, with auto range and flywheel 80% rule); added `showFeedforward`.
6. CSS widths: first used `calc(50% - 20px)`; then accounted for main's 16px column gap → `calc(50% - 28px)`. Measured 1120 vs 543+543(+40 margins +16 gap) ≈ 1142 (rounding) — rows visually equal.
7. Browser pass 1: all presets OK; found `h-iMoi-u` empty in URL because `LB_MASS*INCH*INCH` = 0.00029258… ≠ option value "0.0002926" → set constant to 0.0002926.
8. Browser pass 2 (elevator screenshot): helper labels wrapped at the old fixed 12.5em label column; the goal showed "1375 degrees" next to "48 inch" for a cascade elevator (rotation of an effective 2 in radius) — confusing.
   - Fix: `fitLabels()` sets each `.form`'s label column to its longest visible label (nowrap); for known mechanisms, hide the goal's other unit box, the "or" span and the goal hint.
9. Browser pass 3: with nowrap on the whole `#pos-vel` row, "reach a speed" overflowed the step 3 card for the arm (long label column). Fix: shortened long labels ("End weight (claw + piece)", "Counterbalance at the end", "Inertia wheel speed ÷ flywheel", "Flywheel weight", "Roller weight", "Robot weight") and let the goal row wrap (only individual radio labels nowrap). Overflow count 0 for all presets; elevator goal row wraps to 2 lines (38 px).
10. Flywheel 80% rule: default flywheel (3 lb, 2 in) spins up in 0.80 s ≥ 0.5 s, so it uses the time-optimal rec (1.41:1). Verified the rule with flywheel weight 0.5 lb → 0.16 s → "about 1.21:1 … at 80% power" + ✓ "Reaches your speed at 80% power…".
11. Legacy links re-checked: `?load=20&rat=30` → Custom/direct view, radius 1 (legacy default), rat 30, normal checks. Startup redirect `?by_vel=^&stop-vel-rot=3000&mass=2&sim-ratio=3` → velocity mode, 3000 rpm, rat 3, maxI 60; recommendation says no ratio works — correct physics (old Startup default load 50 lb at 24 in radius at 3000 rpm ≈ 42 kW).

## Key Decisions

- Hidden `#radius`, `#mass`, `#load` remain the single source the math reads; helpers write them via `setHidden()` (stores `full-val` for precision, triggers change). Keeps old links and the Custom path working with zero math changes. Rejected: passing helper output straight into recompute (would fork the data path and break links).
- Arm radius = arm length (pivot to end); load and mass are referred to the end: load = g(m_arm/2 + m_end) − F_cb, mass = m_arm/3 + m_end. The counterbalance is an upward force at the end of the arm (user asked for force, not %; location assumed and stated in the "how" text).
- Elevator "Stages (counting the carriage)": 1 = carriage only. Rigging select appears only when stages > 1 (user: "if more than one continuous/cascade").
  - Continuous: conservative worst case — everything moving at rope speed: mass = carriage + (n−1)·stage, load = g·mass − F_cb, radius = pulley radius.
  - Cascade: referred to the carriage, which moves n× the rope: radius = n·r, mass = m_c + Σ m_s(i/n)², load = g(m_c + Σ m_s·i/n) − F_cb, i = 1..n−1. Test proves load·radius equals the true rope torque g(m_c·n + Σ m_s·i)·r.
  - Counterbalance assumed to act on the carriage.
- Flywheel: solid uniform disc (I = ½mR², the user's "mass distributed evenly radially"), plus inertia wheel I_w·k² where k = inertia-wheel turns per flywheel turn (`h-iRatio`). Load fixed at 0 (no friction field).
- Flywheel recommendation: if the fastest spin-up in the sweep < 0.5 s → ratio = `ratioForSpeed(..., 0.8)` (target speed reached at 80% voltage with load torque); else the time-optimal band as before. Graphs still shown.
- Intake/roller: no simulation, no graphs (`.graph-el` hidden); ratio = `ratioForSpeed(..., 1)` (target surface speed with the drag load at full battery voltage). Checks: loaded speed vs target (✓ if ≥ 95% of target), hold, current, low-efficiency alert. 100% (not 80%) because the user only asked for the 80% rule for flywheels; flagged as an open question.
- Flywheel and roller are speed-only: `#pos-vel` hidden and `#by_vel` forced.
- Ratio graph auto range: coarse sweep 0.1–1000 (60 steps) → keep ratios with time ≤ 4× fastest → range [min/1.5, max·1.5] clamped → fine sweep (60 steps) on that range. Manual `#min-ratio`/`#max-ratio` (both > 0, max > min) disable auto. Graph x range also widens to include the chosen ratio ±20%.
- Default sweep floor lowered from 1:1 to 0.1:1 so flywheels/rollers can be recommended overdrive (< 1:1) ratios.
- Feedforward from the DC motor model at the chosen ratio (12 V nominal, ignoring free current): kV = 12·N/ω_free [V per rad/s], kA = 12·m·r²/(Ts·η·n·N) [V per rad/s²], kG = stall voltage `vals[6]`, kS = "measure it". Linear mechanisms divide by radius. Units select: rotations/radians for rotary, meters/inches for linear. kG shown only for position goals with load > 0 and not flywheel/roller; arm kG note says "use with cos of the arm angle".
- PID: no numbers — "kP, kI and kD can't be worked out from the physics alone…" (rejected inventing heuristic kP).
- Rounding: `nice(v)` = integer if |v| ≥ 100, else 3 significant figures; used for ratios < 10, synced goal values, details table, gear tester total, feedforward. Hidden fields still store 3-decimals (they're not shown). Shared `calculators.js` `update_units` (3 decimals) left untouched because other pages use it.
- No commit (conservative profile; the earlier OK covered only the previous change set).

## Evidence & Data

### Tests (npm test)
| File | ok lines | Notes |
|---|---|---|
| test/mechanism_math.test.js | "all tests passed" | untouched |
| test/startup_math.test.js | 7 | untouched |
| test/mechanism_advice.test.js | 9 | +1 `ratioForSpeed` |
| test/mechanism_presets.test.js | 9 | 4 original + 5 helper tests (replaced the parent's 4) |
| Total | 28 | was 26 at parent |

### ratioForSpeed test values
- `ratioForSpeed(600, 5, 0, 400, 0.8)` = 1.2 (free-speed only: 0.8·600/400).
- `ratioForSpeed(600, 5, 1, 50, 1)` = n with 600/n·(1 − 1/(5n)) = 50 and n > 2·(1/5).
- `ratioForSpeed(600, 0.01, 10, 400, 1)` = null (discriminant < 0).

### Helper test values (SI)
| Case | Inputs | Expected |
|---|---|---|
| Arm | m_arm 4, L 0.6, m_end 2, F_cb 5 | radius 0.6, load 9.81·4 − 5, mass 4/3 + 2 |
| Elevator 1 stage | r 0.02, n 1, m_c 5, F_cb 10 | radius 0.02, mass 5, load 9.81·5 − 10 |
| Elevator continuous 3 | m_s 3, m_c 5 | radius 0.02, mass 11, load 9.81·11 |
| Elevator cascade 2 | m_s 4, m_c 5 | radius 0.04, mass 6, load 9.81·7; load·radius = 9.81·14·0.02 |
| Flywheel | r 0.05, m 2 | mass 1, load 0 |
| Flywheel + wheel | I_w 0.001, k 2 | mass (0.0025 + 0.004)/0.0025 = 2.6 |
| Winch | r 0.01, m 60 | load 588.6, mass 60 |
| Roller | m 0.4, tube 1, squeeze 30, μ 0.8 | mass 0.4, load 24 |

### Preset helper defaults (as shipped)
| Preset | Fields (default) | Resulting hidden radius / mass / load |
|---|---|---|
| Arm | arm 4 lb, length 24 in, end 5 lb, counterbalance 0 lb | 24 in / 6.333 lb / 7.001 lb |
| Elevator | pulley 1 in, stages 2, cascade, stage 4 lb, carriage 10 lb, counterbalance 0 | 2 in / 11 lb / 12.002 lb |
| Flywheel | radius 2 in, weight 3 lb, inertia wheel 0 lb·in², ratio 1 | 2 in / 1.5 lb / 0 |
| Winch | spool 0.5 in, robot 154 lb, help 0 | 0.5 in / 154 lb / 154.03 lb |
| Roller | radius 1 in, 0.5 lb, thin tube, squeeze 1.25 lb, μ 0.8 | 1 in / 0.5 lb / 1 lb |
| Custom | direct radius 24 in, mass 10 lb, load 50 lb | — |

### Per-preset results after this change (Kraken X60 default, 1 motor, 40 A)
| Preset | Gbx eff | Recommendation | Checks | Feedforward |
|---|---|---|---|---|
| Arm | 80 | 92:1 (75–126) | ✓ 0.34 s; ✓ push 2.8×; ✓ 15 A; ℹ limited 0.19 s | kG 0.432 V, kV 10.9 V per rot/s, kA 0.153 V per rot/s² |
| Elevator | 80 | 9.63:1 (7.99–13) | ✓ 0.52 s; ✓ 2.1×; ✓ 20 A; ℹ 0.26 s | kG 0.59 V, kV 3.58 V per m/s, kA 0.0551 V per m/s² |
| Flywheel | 90 | 1.41:1 (1.32–1.47) | ✓ up to speed 0.80 s; ✓ nothing to push; ✓ 2 A; ℹ 0.77 s | kV 0.167 V per rot/s, kA 0.0146 V per rot/s² |
| Flywheel 0.5 lb | 90 | 1.21:1 (80% rule) | ✓ 80% power line; ✓ 0.16 s; ✓; ✓ 2 A | — |
| Flywheel + 5 lb·in² wheel ×2 | 90 | 1.41:1, mass 6.5 lb | ✓ 3.46 s; ℹ limited 3.32 s | kA 0.0631 V per rot/s² |
| Winch | 80 | 17:1 (16–19) | ✓ 1.85 s; ⚠ barely 1.1×; ✓ 35 A; ℹ 0.25 s | kG 1.07 V, kV 25.3 V per m/s, kA 0.109 V per m/s² |
| Roller | 90 | 3.51:1 (steady state) | ✓ 15 ft/s loaded (15.1 free); ✓ 20.4×; ✓ 4 A | kV 2.61 V per m/s, kA 0.00306 V per m/s² |
| Custom | 90 | 241:1 (226–293) | ✓ 0.74 s; ⚠ 1.2×; ✓ 35 A; ℹ 0.18 s | kG 1.05 V, kV 28.6 V per rot/s, kA 0.0818 V per rot/s² |

Sanity check done by hand: arm kV = 12·92/635 rad/s = 1.74 V/(rad/s) × 2π = 10.9 V per rot/s ✓.

### Layout measurements (1280×900 viewport)
| Card | Width (px) |
|---|---|
| step-type, step-answer, ff, details | 1120 |
| step-motor, step-load, both graph cards | 543 each |
| Step-3 elements past the card's right edge | 0 for all 6 presets |
| `#pos-vel` height | 19 px (arm, winch, custom), 38 px (elevator, wraps), hidden (flywheel, roller) |

### Metric round-trip (elevator, stages set to 1)
- Rigging row hidden at stages 1 ✓; radius 1 in, mass 10 lb.
- METRIC: pulley 25.4 mm, carriage 4.535 kg, stages 1, counterbalance 0 N; rec 4.47:1 (3.67–6.01).
- Details (rounded by `nice`): 22.6, 3.61, 21.6, 3.45, 18.4, 1008, 0.53, 69.4.
- IMPERIAL back: h-r 1 inch ✓.

### Legacy links
| URL | Result |
|---|---|
| `/mechanism.html?load=20&rat=30` | Custom/direct view, radius 1 (legacy), rat 30, ✓ 0.08 s, ✓ 8.7×, ✓ 6 A |
| `/startup.html?by_vel=%5E&stop-vel-rot=3000&mass=2&sim-ratio=3` | redirect OK; vel, 3000 rpm, rat 3, maxI 60; "No gear ratio between 0.1:1 and 1000:1 works" (physically right) |

### Status matrix: user's 13 items → implementation (13/13 done)
| # | Item | Where | Verified |
|---|---|---|---|
| 1 | Even card widths | css: main max-width 1140, full 100%, pairs calc(50% − 28px) | widths measured |
| 2 | Inputs centered, left-aligned | `div.form` fit-content + margin auto; `fitLabels()` | screenshots |
| 3 | Ratio graph auto range | `sweepRecommendation` coarse→fine sweep | elevator graph 5–50 |
| 4 | Feedforward section | `#ff` card, `showFeedforward` | all presets |
| 5 | Efficiency only when low | warn if < 40% and load > 0 | no ✓ line shown |
| 6 | Gearbox eff defaults | `defaults.eff` + `applyPreset` | 80/80/90/80/90/90 |
| 7 | No Advanced; motor specs dropdown | `#motor-specs`, opened for Custom | screenshot |
| 8 | Helpers replace length/weight/load | `#helper` vs `#direct` | custom shows direct |
| 9 | Arm rod + end weight, force counterbalance | arm helper | test + UI |
| 10 | Elevator stages/rigging/stage+carriage/counterbalance | elevator helper + `visible()` | test + UI |
| 11 | Flywheel disc, inertia wheel under advanced, speed only, 80% rule < 0.5 s | flywheel helper, `#h-adv`, `ratioForSpeed(…,0.8)` | 0.5 lb case |
| 12 | Intake steady state only | `steadyRecommendation`, graphs hidden | roller run |
| 13 | Rounding | `nice()` | details values |

### Page field map (step 3 helper ids → which presets use them)
| id | Unit select | arm | elevator | flywheel | winch | roller |
|---|---|---|---|---|---|---|
| h-r | inch/mm/meter | | pulley radius | flywheel radius | spool radius | roller radius |
| h-len | inch/mm/meter | arm length | | | | |
| h-massA | lbs/kg | arm weight | carriage weight | flywheel weight | robot weight | roller weight |
| h-massB | lbs/kg | end weight | each extra stage (n > 1) | | | |
| h-stages | — | | stages | | | |
| h-rig | continuous 0 / cascade 1 | | rigging (n > 1) | | | |
| h-wheelShape | tube 1 / solid 0.5 | | | | | shape |
| h-squeeze | lbs/N | | | | | squeeze |
| h-mu | — | | | | | grip μ |
| h-assist | lbs/N | counterbalance at end | counterbalance | | spring help | |
| h-iMoi | lb·in² (0.0002926) / kg·m² | | | inertia wheel MoI | | |
| h-iRatio | — | | | wheel speed ÷ flywheel | | |

### Derivations used (for reviewing the physics)
- Model: point mass m at radius r with constant force F at r ⇒ any mechanism maps in with F = τ_load / r and m = I / r².
- Arm (uniform rod length L, mass m_a, tip mass m_e, upward tip force F_cb): τ = g(m_a·L/2 + m_e·L) − F_cb·L; I = m_a·L²/3 + m_e·L²; r = L.
- Cascade with n moving pieces: piece i moves at i/n of the carriage speed; virtual work referred to the carriage gives F_c = g Σ m_i·(i/n) and m_c = Σ m_i·(i/n)²; carriage moves n× the rope, so r_eff = n·r_drum.
- Flywheel: I = ½·m·R² + I_w·k² (k = inertia-wheel turns per flywheel turn); m_eff = I/R².
- `ratioForSpeed`: loaded speed at voltage fraction f: ω = f·ω_f/N · (1 − τ_L/(f·T_s·N)). Rearranged: ω·N² − a·N + a·b = 0 with a = f·ω_f, b = τ_L/(f·T_s); larger root N = (a + √(a² − 4ωab)) / (2ω) (the efficient side, N > 2b).
- Feedforward: at stall-free linear motor model, V = 12·(τ/T_s,out) + 12·(ω/ω_f,out) ⇒ kV = 12·N/ω_f, kA = 12·J/(T_s·η·n·N) with J = m·r², kG = 12·τ_L/(T_s·η·n·N) (equals the details-table "stall voltage").

### Rejected alternatives this session
- CSS grid for the label/input columns (rows have 2–5 children and some have "or" pairs) → rejected for the JS `fitLabels()` max-width approach.
- Fixed 12.5em label column (from the parent) → long helper labels wrapped; replaced.
- Whole goal row `nowrap` → overflowed the card for the arm; replaced with per-radio nowrap.
- Showing both rotation and distance boxes for the goal on known mechanisms → "1375 degrees" for a cascade elevator was misleading; hidden.
- Heuristic starting kP → not derivable; replaced with a note.
- Dynamic generation of helper rows → breaks `calculators.js` unit conversion/URL restore; static rows kept.

## Code Analysis

- Data flow: helper inputs (`#h-*`, SI via unit selects) → `applyHelper()` → `h.compute(v)` → `setHidden("radius"|"mass"|"load")` → change events → `schedule()` (30 ms debounce) → `recompute()`.
- `applyPreset(key)` order matters: helper defaults first, then direct defaults, volt, `gbx_eff = d.eff ?? 90`, goal radio, then `#preset` change (→ `relabel` → `applyHelper`), then goal value/unit, stop type, follow recommendation, schedule.
- `relabel(key)`: toggles `#helper`/`#direct`, hides `#pos-vel` and forces velocity for flywheel/roller, hides graphs for roller, hides the goal's other unit + "or" span + `#goal-hint` for known mechanisms, toggles `#h-adv` for flywheel, then `applyHelper()`; for no-helper it calls `fitLabels()`.
- `applyHelper()` also handles per-field visibility via `visible(v)` and calls `fitLabels()`.
- `fitLabels()`: per `div.form`, measure `scrollWidth` of visible first-child labels (and `#pos-vel` span), set all to the max. Bound to every `details` `toggle` event and called on start-up.
- `sweepRecommendation()` writes the module-level `graphData = { sweep, lo, hi, fastest }` used by `drawRatioGraph`.
- Recompute cost: `autoMaxTime` (≤ 5 × 21 sims) + 61 coarse + 61 fine sims per change — about 2× the parent's. Not profiled; felt instant in the browser.
- `showFeedforward(f)` hides `#ff-u` options of the other kind by setting `option.hidden` and selects the first visible one if needed; `#ff-u` change → `schedule()`.
- Checks for the roller compute loaded speed directly: `ss.wf/ratio·(1 − load·r/(ss.Ts·ratio))`, shown in the `#stop-vel-lin-u` unit.
- `calculators.js` gotcha (still true): `$("select[id$=-u]")` is bound once at DOM-ready → new unit selects must be static HTML; select values must match exactly or `.val()` becomes "".

## Files Changed

### Source code
- `js/mechanism_presets.js` — new helpers (arm rod, elevator stages/rigging, flywheel disc + inertia wheel, winch, roller), `eff` defaults, label wording, `LB_IN2`.
- `js/mechanism_advice.js` — `ratioForSpeed`.
- `js/mechanism.js` — functions listed above; recompute split; feedforward; graph auto range; rounding.
- `mechanism.html` — step 2 without Advanced + `#motor-specs`; step 3 `.form`/`#helper`/`#direct`; `#ff` card; details `.form`; auto min/max ratio.
- `css/mechanism.css` — equal-width rows, centered forms, auto label column, ff table.

### Tests
- `test/mechanism_presets.test.js` — 5 helper tests.
- `test/mechanism_advice.test.js` — `ratioForSpeed` test.

### Docs
- `.claude/handoffs/HANDOFF_amb-iv6_helper-inputs-ff-layout_2026-12-12.md` (this file).

## User Feedback & Preferences (REQUIRED — never omit)

The user's 13-item list, verbatim intent:
1. "make the widths of all the lines of content boxes even"
2. "slide the input boxes to the center of the content boxes. keep the input boxes and labels aligned left as they are"
3. "auto scale the ratio graph to an interesting range"
4. "make a different section for any feedforward or pid coefficients that can be estimated"
5. "only alert if motor efficiency is low, don't show otherwise"
6. "use 90% default gearbox efficiency for flywheel/intake/custom, 80% for arm/elevator/winch"
7. "don't have advanced section for 'what's driving it', always show voltage and efficiency. hide motor details in dropdown by default except for custom"
8. "don't ask for the length weight and load specifically, use the 'help me work out the weight and load' sections for each except for custom"
9. "assume arm is made of a constant density rod with a weight on the end (so need to ask arm weight, length, and weight at end). ask counterbalance force instead of %"
10. "for elevator ask number of stages, if more than one continuous/cascade, stage weight, carriage weight, counterbalance"
11. "for flywheel, assume mass is distributed evenly radially, under advanced have the option for inertia wheel with given MoI and ratio from the flywheel, don't give option for distance only speed, don't try to calculate spin up time if under 0.5s just get to target speed at 80% voltage"
12. "for intake don't try to calculate spin up time only steady state (free speed, loaded speed, current, etc)"
13. "fix rounding to reasonable number of decimal places"

Other direction this session:
- Earlier: "Commit the working tree changes with a sensible message." → done (fdff5b7). An OK for one commit, not a standing permission.
- First request of the session: "improve UI (text alignment, graphs, etc)", "add additional checks if relevant (stall voltage, motor efficiency)", "help calculate load force and MOI for each mechanism type. explain to me how for each".
- The user gives precise physics modelling instructions (rod + end weight, cascade vs continuous, disc, 80% voltage) and expects them followed literally; hands over UI details.
- Global: concise, token-frugal; handoffs via /handoff.

## After This Handoff Was First Written

- User asked "why motor selector so wide?" Cause: shared `css/calculators.css:46` sets `select#motor { min-width: 20em; }` for every calculator page. Fix (this page only): appended `select#motor { min-width: 0; }` to `css/mechanism.css`. Measured width 133 px (sized to the longest motor name). Other pages untouched on purpose.
- Noticed in the same screenshot: for the arm, the goal row's "reach a speed" radio wraps to a second line under "Goal:" (label column is wide). Cosmetic, not fixed.
- User said "commit" → `4a9199a` includes the v2 rework, the motor select fix and this handoff.
- User then ran `/handoff`; this file was updated in place instead of writing a near-duplicate seq 3.

## Where We're Going

1. User reviews the live page and answers the open questions below (roller at 100% vs 80% voltage; elevator counterbalance location; arm counterbalance location; continuous-rigging model).
2. Optional cosmetic: keep the goal radios on one line for the arm (e.g. put the radios on their own row, or a narrower label column for that row).
3. Optional: amb-vbr.6 deferred minors (dt clamp, MAX buttons at zero load/If=0, stale `rat` after "use recommended", overhauling loads in the top-speed guard).
4. Optional: angle-dependent arm gravity (cos θ) in `startup_math.js` — the arm still uses constant worst-case load, so arm times run long.
5. Optional: update `docs/mechanism.pdf` and rebuild Electron `out/`; push `refactor` / open a PR to `master` when the user wants.

## Risks & Blockers

- No DOM tests: the helper wiring, `fitLabels`, the roller/flywheel modes and feedforward are verified in the browser only.
- Recompute now runs ~2× the sims (two 60-step sweeps); slow motors/long tmax could make typing feel laggy on weak machines. Not measured.
- Share links are long (every `h-*` field plus hidden radius/mass/load).
- `fitLabels()` measures with `:visible`; labels inside closed `<details>` get the width only when opened (handled by the `toggle` listener).
- Old links that set `rot_f-c`-style "driving" radios still fall back to the recommendation (pre-existing).

## Open Questions

- Intake: should the recommended ratio target the speed at 100% voltage (current) or 80% like the flywheel?
- Elevator: does the counterbalance act on the carriage (assumed) or on the first stage?
- Arm: counterbalance assumed as an upward force at the end of the arm; would the user rather enter it at a mount distance?
- Continuous rigging uses the worst case (all stages at rope speed); is that the intended model?

## Quick Start for Next Session

```bash
bd show amb-iv6
bd show amb-vbr.6
# Key files
mechanism.html
js/mechanism.js
js/mechanism_presets.js
js/mechanism_advice.js
css/mechanism.css
# Verify
npm test            # expect 28 "ok" + "all tests passed"
python -m http.server 8123   # open http://localhost:8123/mechanism.html, click each mechanism card
# Next action
Ask the user which open question to settle first (roller voltage rule is the most visible).
```

## Session Closed
**Closed at:** 2026-12-12
**Commit:** `4a9199a` (v2 + motor select fix + this handoff); this update is committed as a follow-up `session:` commit. Not pushed: branch `refactor` has no upstream and the project profile is conservative.
**Session status:** Handed off to next session
