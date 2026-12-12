# Mechanism Calculator polish: aligned fields, reworked graphs, kG + efficiency checks, per-mechanism load/MOI helper

**Date:** 2026-12-12
**Status:** COMPLETED (implemented, unit-tested, browser-verified; NOT committed)
**Bead(s):** amb-2yb (closed). Still open: amb-vbr (epic), amb-vbr.6 (deferred review minors)
**Epic:** none for this work (follow-on polish to the Combined Mechanism Calculator, epic amb-vbr)
**Chain:** `amb-2yb` seq `1`
**Parent:** `none — first in chain`
**Prior chain:** none — first in chain

---

## Related Handoffs

- `HANDOFF_AMB_Design_Spreadsheet-vbr_mechanism-calculator-merge_2026-12-12.md` — the merge of Mechanism Ratio + Startup into one guided page (epic amb-vbr). Separate work stream; it is the background for this session and was read at the start. Its "commit" next-step has since happened (commit 7fdb538).

## Reference Documents

- `CLAUDE.md` (project) — beads workflow; conservative profile: no commit/push without explicit OK.
- `C:\Users\Ari\.claude\CLAUDE.md` (global) — token-frugal, handoffs via /handoff into `.claude/handoffs`.
- `docs/superpowers/specs/2026-12-12-mechanism-calculator-merge-design.md` — design of the merged page.

## The Goal

The AMB Robotics Calculator's merged Mechanism Calculator (`mechanism.html`) is for FRC students without strong physics. This session the user asked for four things: (1) read the handoff, (2) improve the UI — text alignment, graphs, etc., (3) add additional checks if relevant, naming stall voltage and motor efficiency, and (4) help students calculate the load force and moment of inertia (MOI) for each mechanism type, and explain to the user how it is done for each. The end state is a page where inputs line up in clean columns, both graphs are readable and interactive, the checks list includes holding voltage (kG) and efficiency, and step 3 has a "Help me work out the weight and load" helper per mechanism that turns real-world measurements into the model's mass and load.

## Where We Are

- Working tree on branch `refactor`, 5 files modified, uncommitted (+250 / −37). HEAD is 7fdb538 "Merge Mechanism Ratio and Startup into one guided Mechanism Calculator".
- `npm test`: 26 `ok` lines (was 22) + mechanism_math "all tests passed"; 0 failures.
- `js/mechanism_presets.js`: object literal now assigned to `const presets` and returned at end; added `helper` to arm, elevator, flywheel, winch, roller (custom has none). Each helper = `{ how, fields, compute }`.
- `fields` map key → `[label, default, defaultUnit]`; the page input id is `"h-" + key`, unit select `"h-" + key + "-u"`. Unitless fields (armShape, wheelShape, assistPct, mu) have no unit.
- `compute(v)` receives SI values plus `v.r` (page radius in m) and returns `{ mass, load }` (kg, N); flywheel returns only `{ mass }` (load left alone).
- Arm preset default mass changed 8 → 12 lb so it matches what the helper gives for the default arm (11.85 lb effective). Arm recommendation moved 79:1 → 89:1 (79–126 band).
- massHint text changed for arm, flywheel, roller to tell students spread-out weight counts differently and to use the helper.
- `mechanism.html`: new `<details id="helper">` inside step 3 after `#load-hint` with 10 static `.h-field` rows (h-massA, h-com, h-armShape, h-wheelShape, h-massB, h-distB, h-squeeze, h-mu, h-assist, h-assistPct), `#helper-how` hint, `#helper-out` result span, `#helper-use` button.
- `mechanism.html`: ratio-graph hint and sim-graph hint moved below the canvases so the two canvases start at the same height; sim hint now says "Hover to read values; click legend items…".
- `js/mechanism.js` `relabel(key)`: hides `#helper` when the preset has no helper; shows only that preset's fields, sets their labels, sets `#helper-how`, calls `updateHelper()`.
- `js/mechanism.js` new `helperResult()` (reads helper fields via `fullVal` × unit factor, calls compute), `updateHelper()` (shows "effective weight ≈ X, load ≈ Y" in the page's current mass/load units, 1 decimal), `#helper-use` click (writes mass and load inputs, triggers change → recompute).
- `applyPreset()` now fills helper defaults (`setWithUnit` for unit fields, `.val(String(v)).trigger("change")` for unitless).
- New checks in `recompute()` (only when the hold check is not "bad"): ℹ "Holding it still takes about X V and Y A per motor. That voltage is your kG (gravity feedforward)." — only position goals with load > 0.
- Efficiency check: when load > 0 and motor efficiency > 0: ✓ if ≥ 40% ("Motors turn about N% of their power into motion while moving"); else ℹ for position goals ("Fine for short moves") or ⚠ for speed goals ("runs nonstop, motors will get hot"), plus the max-efficiency ratio tip `r·load/Ts·(1+√(Is/If))` when If > 0.
- Ratio graph (`drawRatioGraph(sweep, rec, minR, maxR, tmax, ratio, time)`): now drawn after the chosen ratio is simulated; log-x ticks only at 1/2/5×10ⁿ with no rotation (`logTick`); recommended band filled light green; red dot at (your ratio, its time); hover tooltip "N:1 / X s (click to use)".
- Motion graph (`drawSimGraph(sim, p, n, limit)`): shared `line()` builder, colour constants GREEN/RED/BLUE/ORANGE, dashed "Current limit" line on the current axis, axis titles coloured to match their lines, y min 0, current axis `suggestedMin: 0`, line-style legend, index-mode tooltip with units per series.
- `css/mechanism.css`: labels get a fixed column `flex: 0 0 12.5em` (and `#pos-vel` "Goal:" span), number inputs `width: 5em`, selects `min-width: 4.5em`; helper labels 14.5em; helper styled with a left border and light background.
- Browser-verified at 1280×900: all 6 presets produce recommendation + checks, no console errors, helper labels each on one line (offsetHeight 17), metric toggle converts helper fields.

## What We Tried (Chronological)

1. Read the prior handoff, the page HTML/JS/CSS, presets, mechanism_math and mechanism_advice. Screenshot at 1280×900 showed: inputs at different x per row, hints above canvases making graphs uneven, ratio graph x labels crowded/rotated, motion graph with 4 y-axes and box legend, current axis starting at 15.
2. Designed checks. Rejected a "stall voltage > 50% of battery" warning: stall voltage / battery ≈ 1 / hold margin, so it duplicates the existing hold check. Instead show stall voltage as the holding voltage = kG feedforward (info). Holding current equals steady moving current in the DC motor model (current depends only on torque), so the same `vals[5]` is reported.
3. Efficiency threshold first considered 50%, chosen 40% because the max-power ratio sits near 50% efficiency and would trigger on almost every fast mechanism. Result: Kraken arm 77–78%, roller 46% → all ✓ at defaults.
4. Helper design: considered generating helper fields dynamically from the presets module. Rejected because `calculators.js` binds `update_units` to `select[id$=-u]` only at load, and `url_query` restores by id; static HTML rows get unit conversion and link persistence for free. Chose static rows toggled per preset.
5. TDD: added 4 tests to `test/mechanism_presets.test.js` (arm, elevator+winch, flywheel+roller, custom-has-no-helper) → RED (helper undefined) → implemented → 26 ok.
6. First browser pass: helper labels wrapped to 2 lines; counterbalance % input showed blank (unitless defaults weren't triggering change); arm helper defaults gave load 7.33 lb vs preset 10 lb. Fixed: shortened labels, `.val(String(val)).trigger("change")`, helper defaults rebalanced so they reproduce each preset's numbers (arm end weight 3 → 5 lb, flywheel 4 lb × ¾, roller tube shape 1 and squeeze 1.25 lb × μ 0.8 = 1 lb).
7. Winch helper showed 154.03 lb (LBS 4.448 vs g·LB_MASS = 4.4488) → round helper display to 1 decimal.
8. Ratio graph redrawn after sim so it can place the red "your ratio" dot; the no-ratio early return still draws it with time Infinity.
9. Added `suggestedMin: 0` to the current axis after the screenshot showed it starting at 15 A.
10. Widened helper label column to 14.5em; re-measured all helper labels single-line.

## Key Decisions

- kG shown as info, not a pass/fail — it is a number students need for feedforward, and the pass/fail part is already covered by the hold check.
- Efficiency matters more for continuous (speed-goal) mechanisms → ⚠ only for those; position moves get ℹ.
- Helper results go through a "use these" button, never auto-overwrite mass/load (students may have measured those directly).
- Helper never changes the radius; results are referred to whatever radius is set (load = torque / r, mass = I / r²), so they stay correct even if the radius differs from the arm's CoM distance.
- Arm worst case = arm level (max gravity torque); the simulator keeps a constant load (pre-existing model limit).
- Cascade elevator rigging not modelled in the helper; explained in its `how` text instead (multiply weight by speed-up for load, by its square for mass, use first-stage travel). Rejected adding a stages select because it would also need to change the goal distance.
- Arm preset default mass raised to 12 lb to be physically consistent with a 5 lb bar + 5 lb end weight; custom preset untouched (test pins old Startup defaults).
- No commit (project conservative profile; previous session also left commit to the user).

## Evidence & Data

### Tests
| File | ok lines |
|---|---|
| test/mechanism_math.test.js | "all tests passed" |
| test/startup_math.test.js | 7 |
| test/mechanism_advice.test.js | 8 |
| test/mechanism_presets.test.js | 8 (4 old + 4 new) |
| npm test total | 26 |

### Helper formulas (SI; g = 9.81; r = page radius)
| Preset | load (N) | mass (kg) | Fields (default) |
|---|---|---|---|
| Arm | g(mA·com + mB·dB)(1 − pct/100) / r | (k·mA·com² + mB·dB²) / r² | Arm weight 5 lb, Pivot → balance point 12 in, shape k 4/3 (spread) or 1 (bunched), End weight 5 lb, Pivot → end 24 in, Counterbalance 0% |
| Elevator | g(mA + mB) − spring | mA + mB | Moving weight 12 lb, Game piece 3 lb, Spring help 0 lb |
| Flywheel | (unchanged) | k·m | Spinning weight 4 lb, shape ½ disc / ¾ rim+hub / 1 ring (default ¾) |
| Winch | g·m − spring | m | Robot weight 154 lb, Spring help 0 lb |
| Roller | μ·squeeze | k·m | Spinning weight 0.5 lb, shape (default 1 tube), Squeeze 1.25 lb, Grip μ 0.8 |
| Custom | — | — | no helper |

### Per-preset results after changes (Kraken X60, defaults)
| Preset | Rec | Helper shows | New checks |
|---|---|---|---|
| Arm (mass 12) | 89:1 (79–126) | 11.9 lb, 10 lb | kG 0.43 V, 15 A; eff 77% ✓ |
| Arm (old mass 8) | 79:1 | 11.85 lb, 10 lb | kG 0.48 V, 17 A; eff 78% |
| Elevator | ~5:1 | 15 lb, 15 lb | kG 0.63 V, 22 A; eff 79% ✓ |
| Flywheel | 1.4:1 | 3 lb | none (load 0, speed goal) |
| Winch | ~16:1 | 154 lb, 154 lb | kG 1.01 V, 33 A; eff 78% ✓; hold ⚠ 1.2× |
| Roller | ~3.2:1 | 0.5 lb, 1 lb | eff 46% ✓ |
| Custom | ~251:1 | hidden | kG 1.01 V, 33 A; eff 79% ✓ |

### Unit checks in browser
- Flywheel helper 6 lb × ½ → "3 lbs"; use these → mass 3 lbs; METRIC → h-massA 2.721 kg, mass 1.361 kg, helper "1.4 kg"; rec 1.4:1.
- Helper label heights all 17 px (single line) at 1280 wide.

### Test values in the new tests
- Arm: 5 kg bar, CoM 0.4 m, k 4/3, 2 kg at 0.8 m, r 0.5 → load 9.81·3.6/0.5, mass (4/3·5·0.16 + 2·0.64)/0.25. With k 1, no end weight, 50% assist, r 0.4 → load 9.81·5/2, mass 5.
- Elevator 6+1 kg, spring 20 N → load 9.81·7 − 20, mass 7. Winch 60 kg → 9.81·60, 60.
- Flywheel 2 kg ½ → mass 1, load undefined. Roller 0.4 kg k 1, squeeze 30 N, μ 0.8 → mass 0.4, load 24.

## Code Analysis

- Model: the sim treats the mechanism as point mass `mass` at `radius` with constant force `load` at `radius`. Therefore any real mechanism maps in via load = τ/r and mass = I/r². This is the core idea the helpers encode and the explanation the user asked for.
- `calculateMechanismValues(ss, ratio)` returns `[rot_f, lin_f, st_load, rot_l, lin_l, current/motor, stallVoltage, efficiency]`; `vals[6]` = r·load·12/(ratio·Ts0·eff·n); `vals[7]` is a 0–1 fraction until it is ×100 later for the details table — the new checks read it before that.
- `fullVal(sel)` uses `data("full-val")` for precision; helper reads go through it so unit toggles don't lose precision.
- `calculators.js`: `$("select[id$=-u]")` bound at DOM-ready → static helper selects participate in IMPERIAL/METRIC buttons (option.imperial/.metric classes) and `update_units`.
- Helper field values are written into the share URL by `url_query_set` (URL got longer — `h-*` params).
- Chart.js 3.9.1: `fill: "origin"` needs the filler plugin (bundled in UMD); `display: "auto"` hides an axis when its datasets are hidden.

## Files Changed

### Source code
- `js/mechanism_presets.js` — helpers + arm mass 12 + massHint wording.
- `js/mechanism.js` — helper wiring, kG/efficiency checks, both graph functions rewritten, colour constants, `logTick`.
- `mechanism.html` — helper `<details>`, graph hints moved below canvases.
- `css/mechanism.css` — label/input column alignment, helper styling.

### Tests
- `test/mechanism_presets.test.js` — 4 helper tests + `near()` helper.

### Docs
- this handoff.

## User Feedback & Preferences (REQUIRED — never omit)

- Request verbatim intent: "read handoff / improve UI (text alignment, graphs, etc) / add additional checks if relevant (stall voltage, motor efficiency) / help calculate load force and MOI for each mechanism type. explain to me how for each".
- Wants an explanation per mechanism type of how load force and MOI are computed (given in the chat reply; also in each helper's `how` text).
- Global: limited token budget, concise, use /handoff at milestones, handoffs in `.claude/handoffs`.
- Project: beads for tracking; conservative — no commits without explicit OK. The user committed the previous session's work themselves (7fdb538).
- Gave no direction on design details — hands over the how, as in the previous session ("run with it").

## Where We're Going

1. User reviews the page (`python -m http.server 8123` → `/mechanism.html`), then decides on commit of the 5 files.
2. Optional: amb-vbr.6 deferred minors (dt clamp ≥ 0.5 ms, MAX buttons at zero load/If=0, stale `rat` after "use recommended", overhauling loads in top-speed guard).
3. Optional: angle-dependent arm gravity (cos θ) in the simulator — current constant worst-case load overestimates arm time.
4. Optional: cascade-elevator option in the helper (would need to scale goal distance too).
5. Optional: update `docs/mechanism.pdf` and rebuild Electron `out/`.

## Risks & Blockers

- Page logic has no DOM tests; helper wiring verified in browser only.
- Share links now include `h-*` params (longer URLs); harmless but noisy.
- Arm preset change (8 → 12 lb) alters the default arm recommendation students see (79 → 89:1).
- Efficiency/kG checks use the steady-state (voltage-scaled) convention, the sim uses the unscaled one — same split as before.

## Open Questions

- Is 40% the right efficiency threshold, and should position mechanisms show efficiency at all?
- Should helper fields be excluded from share links?

## Quick Start for Next Session

```bash
bd show amb-2yb
bd show amb-vbr.6
# Key files
mechanism.html
js/mechanism.js
js/mechanism_presets.js
css/mechanism.css
test/mechanism_presets.test.js
# Verify
npm test            # expect 26 "ok"
python -m http.server 8123   # open http://localhost:8123/mechanism.html
# Next action
Get the user's OK to commit the 5 modified files on branch refactor.
```

## Session Closed
**Closed at:** 2026-12-12
**Commit:** none — project CLAUDE.md conservative profile; awaiting user OK. Branch has no upstream (not pushed).
**Session status:** Handed off to next session
