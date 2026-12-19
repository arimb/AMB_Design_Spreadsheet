# Drivetrain Calc epic (amb-cfc) done: battery-voltage oscillation fixed, slip shown from launch, braking marker, battery axis label

**Date:** 2026-12-19
**Status:** COMPLETED (4 commits pushed to origin/refactor, beads dolt-pushed, epic amb-cfc closed)
**Bead(s):** amb-cfc (epic, closed), amb-cfc.1, amb-cfc.2, amb-cfc.3, amb-cfc.4 (all closed)
**Epic:** amb-cfc "Drivetrain Calc" (branch `refactor`: calculator pages rebuilt from `master`)
**Chain:** `amb-658` seq `3`
**Parent:** `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > this

---

## Related Handoffs

- `HANDOFF_amb-kxy_drivetrain-sim-physics_2026-12-12.md` — the drivetrain sim physics this session changed (braking, eta, stator/supply limits, CoF 1.6/1.4). Its "add drivetrain_sim test" next step is still open.
- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md` — still lists the drivetrain 375/768 px width check as open.

## Since Last Handoff

- Parent's next step #1 (amb-uqd.1: rebuild `docs/drivetrain.pdf` + `all_docs.pdf`) was **not done**. Onboarding narrated it as the plan, then the user said "start on amb-cfc.1" — priorities shifted to the drivetrain bug epic (parent's step 6, "amb-cfc.1–4 drivetrain bugs").
- Onboarding **answered the parent's open question** on `all_docs.pdf`: it is a plain merge of the 11 individual PDFs. Page counts: all_docs 25 = beam_bend 3 + chain_belt 2 + drivetrain 2 + gearbox_options 3 + lead_screw 2 + mechanism 3 + motor_curves 2 + pneumatics 1 + projectile 4 + reduction_swap 1 + startup 2. Merge order not yet confirmed. Last update was commit `a4d4781` (2024-10-31, only all_docs.pdf changed → merged outside the repo).
- MiKTeX ships `pdfinfo` (`/c/Users/Ari/AppData/Local/Programs/MiKTeX/miktex/bin/x64/pdfinfo`); `pypdf` is still not installed.
- All four amb-cfc children fixed and closed; epic closed.
- Parent's risk "browser caching" bit nothing this session, but the page needed hard reloads (`fetch(..., {cache:"reload"})` then `location.reload()`) to pick up `js/drivetrain.js` edits.

## Reference Documents

- `CLAUDE.md` — "Handoff — always the full sequence" and "Saved links (URL parameters)" checklist.
- `AGENTS.md` — mirror of CLAUDE.md.

## The Goal

Keep the refactored calculator site (branch `refactor`) correct and student-friendly before release from `master`. This session cleared the Drivetrain Calc bug epic (amb-cfc): a battery-voltage oscillation in the sprint simulation when current limits are blank, the "wheels slipping" overlay not starting at t=0, a missing marker for where braking starts, and the battery axis title sitting far from its ticks. Saved links must keep their meaning except for deliberate calculation fixes, which are named in commit messages (af0ca4e names one).

## Where We Are

- **Commits (all pushed, `72b2ed4..a0c4a19` on `refactor`):** `af0ca4e` (cfc.1), `988e7ab` (cfc.2), `4593351` (cfc.3), `a0c4a19` (cfc.4). `bd dolt push` → "Push complete."
- **amb-cfc.1 fixed (calculation change):** `simulate()` → inner `step()` in `js/drivetrain.js` now treats the controller output as a duty cycle `duty = s.V / Vrest` and solves motor current and battery voltage in the same step:
  `Ifree = (duty·Vrest + L/h·I_prev − emf) / (R + L/h + Rtot·duty²)`.
- `s.V` now ramps toward `±Vrest` (or 0) instead of toward the sagging `s.Vbus`: `const Vnew = !braking ? Vrest : method === "Reverse" ? -Vrest : 0;  // s.V is duty·Vrest`.
- Battery voltage: when nothing limited the current (`I === Ifree && P !== 0`) → `Vbus = Vrest − Rtot·duty·I`, `Ibatt = duty·I`. Otherwise (stator/supply limited, or slipping, or Brake/Coast with P=0) → old power quadratic `Vbus² − Vrest·Vbus + Rtot·P = 0` (high root, or `Vrest/2` past peak power).
- Supply limit trigger changed: `overSupply = I === Ifree ? |duty·I| > Isupply : I·(I·R + emf) > Pmax`. When over, motor current from `I·(I·R+emf) = Pmax` as before, then re-capped at `Imax` (at low speed this current exceeds the free one — buck-converter behaviour).
- `emf` is now computed before the current (moved up); same expression `s.v * ratio / r * ke`.
- **amb-cfc.2 fixed (display only):** in `drawSimGraph`, the "Wheels slipping" overlay now tests `sim.slip.slice(i, i + Math.max(step, i ? 0 : 10)).includes(true)` — a plotted point slips if any sim step it stands for slipped; the first point covers ~10 inrush steps.
- **amb-cfc.3 added (display only):** `stopMarker` Chart.js plugin (`afterDatasetsDraw`) draws a grey `#666` dashed vertical line at `tStop = sim.t[sim.brakeStart]` on both `sim-graph` and `power-graph`; text "Braking starts" (right-aligned, 12px) on `sim-graph` only. `#slip-note` gains " Grey dashed line: braking starts at X.XX s." Absent for "No Stop" (`brakeStart` undefined → `tStop = null`).
- **amb-cfc.4 fixed (display only):** power graph's `yb` axis is one `AXIS_W` (60 px) slot; new empty axis `ypad` (`ticks.display:false`, `grid.display:false, drawBorder:false`, `afterFit` width `AXIS_W`) stands in for the top graph's acceleration axis. `side()` helper lost its `slots` parameter (no other caller). Plot areas both span x 60–846 px (checked via `Chart.getChart(...).chartArea`).
- **Tests:** all 5 node test files pass (none cover the drivetrain sim). `test/link_compat.js` not run — no field ids, defaults, or option values changed.
- **Browser:** checked each change on `http://localhost:8123/drivetrain.html` (Browser tab `seed`), no console errors.
- **Not done:** parent's amb-uqd.1 docs rebuild; a `drivetrain_sim` node test; the "Browned out" overlay has the same every-Nth-step sampling issue the slip overlay had (left as is, mentioned to user).
- **Server:** an older python static server (pid 5880) holds :8123; `.claude/launch.json` "static" hardcodes `8123` in `runtimeArgs`, so `preview_start` reports port 8124 but the process actually binds 8123 and the browser can't reach 8124. Use `http://localhost:8123` directly.

## What We Tried (Chronological)

1. **Onboarding (no code):** read parent handoff, ran tests (5/5 pass), confirmed `.gitignore` ignores LaTeX aux files, compared page counts with `pdfinfo` → all_docs is a 25-page merge of the 11 PDFs. Planned amb-uqd.1; user redirected to amb-cfc.1.
2. **amb-cfc.1 reproduce:** bead text only "voltage instability / wo current limits". Blanked `#ilim`/`#slim` in browser, called globals `readMotor()` + `simulate(6.57)`. Battery series flipped direction 256 times in 1842 steps; from step 4 it sat at 6.35 V (= Vrest/2 clamp) and alternated 6.35 ↔ 6.7–7.5 V from step ~158; current reached 558 A.
3. **Diagnosis:** `I` used `s.V`, which ramped toward the *previous* step's `s.Vbus`; Vbus then came from `P = I·Vmotor`. Explicit lag across a stiff resistive loop → overshoot past battery peak power → `Vrest/2` clamp → next current low → Vbus high → repeat.
4. **First fix (implicit solve):** duty-cycle model + `Rtot·duty²` in the denominator, linear Vbus when unlimited. Result: no oscillation, but default limits (100/50 A) showed min battery 3.37 V — supply limit never tripped.
5. **Second problem found:** the power-based supply check `I·(I·R+emf) > Pmax` passes at near-stall (367 A at 3.4 V is ~1285 W < Pmax 1540 W) even though battery current 367 A > 200 A. Fixed by checking `|duty·I| > Isupply` in the unlimited branch and re-capping at `Imax` after the Pmax solve.
6. **Old vs new comparison:** saved `git show HEAD:js/drivetrain.js` to `out/drivetrain_old.js` (gitignored via `out/*`), `eval`ed its `simulate` as `simOld` in the page, ran 7 setups (table below). Deleted the temp file afterwards.
7. **amb-cfc.2 first pass:** default robot with no limits no longer slips (correct: max stall current with 25 mΩ battery ≈ 385 A, slip needs ≈ 550 A motor-side). 5 mΩ / 12:1 setups slip from 3–7 ms and finish. Asked user; they chose "Re-check after cfc.1"; closed the bead with no code change.
8. **amb-cfc.2 reopened:** user: "slips w ratio 15:1. doesnt show slipping at t=0". Sim slip ran steps 3–72 but the graph samples every `step = ceil(2920/400) = 8` steps and the overlay read only `sim.slip[i]`, so the black line began at 8 ms. Fixed the overlay; verified points 0–0.072 s.
9. **amb-cfc.3:** bead text only "add stopping marker". Chose a vertical line at braking start via plugin (a data series would break `syncHover`, which matches by point index across both graphs). Verified line, label, note text; "No Stop" hides it.
10. **amb-cfc.4:** bead text only "move voltage label in". Screenshot showed "Battery (V)" at the far right of a 120 px axis. Shrunk axis + spacer axis. Verified alignment numerically and by screenshot.

## Key Decisions

- **Duty-cycle controller model** (`s.V` = duty·Vrest) rather than ramping toward the sagging bus voltage — makes the motor/battery loop solvable in closed form each step. Rejected: smaller `dt` or damping the Vbus update (would hide, not remove, the lag).
- **Linear Vbus only when nothing limits current**; kept the old power quadratic for limited/slipping cases so runs with limits match old results (within 1 ms). Rejected: rewriting the limited branch to include the inductance voltage (`L·dI/dt`) — more correct but changes every saved link with limits.
- **Supply limit checked on battery current** in the unlimited branch: the power test is ambiguous past the battery's peak power (`Vrest²/4Rtot` ≈ 1613 W at 12.7 V / 25 mΩ).
- **No-limit results change on purpose** (named in af0ca4e): min battery 6.35 → 3.37 V, default sprint 1.841 → 1.893 s. ~3.4 V is what 4 stalled Krakens do through 25 mΩ.
- **cfc.2 fix is display-only**: slip starting ~3 ms after launch comes from motor inductance `L = 1e-4 H` (time constant ≈ L/(R+Rtot) ≈ 3 ms) — physical, so the sim was left alone and the graph sampling fixed.
- **Braking marker as a Chart.js plugin**, not a dataset, because `syncHover` maps hover by point index across both charts.
- **Spacer axis for cfc.4** rather than title padding — Chart.js 3.9.1 always draws a vertical axis title at the axis's outer edge.
- **Display-only changes didn't run `test/link_compat.js`** — no field ids/defaults/options changed.

## Evidence & Data

### Battery oscillation, old vs new (browser, default robot, Kraken X60 ×4, 6.57:1 unless noted)

| Limits stator/supply (A per motor), stop, ratio | Old: flips / min V / time / max I | New: flips / min V / time / max I |
|---|---|---|
| 100/50, Brake, 6.57 (page default) | 156 / 7.70 / 1.891 / 400 | 4 / 7.70 / 1.891 / 400 |
| none/none, Brake, 6.57 | 256 / 6.35 / 1.841 / 558 | 1 / 3.37 / 1.893 / 373 |
| 100/none, Brake, 6.57 | 256 / 6.35 / 1.860 / 400 | 1 / 3.37 / 1.893 / 373 |
| none/50, Brake, 6.57 | 156 / 7.70 / 1.890 / 433 | 2 / 7.70 / 1.890 / 436 |
| 40/30, Reverse, 8 | 1 / 9.70 / 2.147 / 160 | 2 / 9.70 / 2.146 / 160 |
| 100/50, Coast, 5 | 0 / 7.70 / 6.506 / 400 | 2 / 7.70 / 6.507 / 400 |
| none/none, Reverse, 10 | 113 / 6.35 / 2.144 / 325 | 2 / 3.60 / 2.148 / 364 |

"flips" = sign changes of the battery series' slope (|Δ| > 1e-9). Max I is total across motors.

### Early steps, no limits, old code (first 10 ms)
- Battery: 12.48, 11.84, 10.81, 9.32, 6.35, 6.35, … (clamped)
- Current: 118, 224, 317, 393, 452, 495, 524, 542, 558, 490 (slip from step 9)

### Early steps, new code, default limits 100/50
- Current: 95, 167, 400, 400, … (stator cap 400 total) ; accel 2.5, 4.5, 11.2 ft/s²…

### Slip cases, new code, no limits
| Battery R (mΩ) | Ratio | First slip step | Sprint time (s) |
|---|---|---|---|
| 5 | 6.57 | 7 | 1.658 |
| 25 | 12 | 5 | 2.439 |
| 5 | 12 | 3 | 2.370 |
| 25 | 15 | 3 (slips to step 72) | — (braking starts 2.76 s) |

- 15:1 run: 2920 steps → graph `step` = 8; before fix the first plotted slip point was t = 0.008 s, after fix t = 0.
- Page warning at 5 mΩ / 6.57: "The wheels spin on the carpet for the first 0.19 s, wasting battery. A stator current limit of about …"

### Physics numbers used
- Kraken R per 4 motors `12/(Is−If)` = 0.00806 Ω; L/h = 1e-4/1e-3 = 0.1 Ω (inductance dominates the first steps).
- Peak battery power `Vrest²/4Rtot` = 12.7²/(4·0.025) ≈ 1613 W; `Pmax` at 200 A supply = 200·(12.7 − 0.025·200) = 1540 W.
- Stall current with sag at duty 1: 12.7/(0.008+0.025) ≈ 385 A; needed to slip at 6.57:1 ≈ 552 A (Tslip_s = 9.8·69.9 kg·1.6·0.0508 m ≈ 55.7 N·m wheel-side).

### Commits
| Hash | Bead | Summary |
|---|---|---|
| af0ca4e | amb-cfc.1 | solve motor current and battery voltage together (deliberate calc change) |
| 988e7ab | amb-cfc.2 | show wheel slip from launch (display) |
| 4593351 | amb-cfc.3 | mark where braking starts (display) |
| a0c4a19 | amb-cfc.4 | battery axis title next to its ticks (display) |

## Code Analysis

- `js/drivetrain.js` globals `readMotor()` (sets `wf, Ts, eff, If, Is` ×n) and `simulate(ratio)` are callable from the browser console — handy for numeric checks. `drawSimGraph` is inside the jQuery ready closure, not global.
- `simulate()` constants: `km = Ts/(Is−If)`, `ke = 12/wf`, `R = 12/(Is−If)`, `L = 1e-4`, `dVrate` = `#vramp` or 1200 V/s (now ramps duty·Vrest), `Imax`/`Isupply` = per-motor × `#mot_num` or Infinity.
- `step(s, braking, h)`: state `{x, v, a, V, Vbus, I, Ibatt, slip}`. Slip: enter when `|T| > Tslip_s`, leave when `|T| < Tslip_k`; while slipping torque = `Tslip_k` and `I` back-solved — so `I !== Ifree` and Vbus uses the quadratic.
- Stopping-distance table: one stop simulated from `vmax·max(1, Vrest/12)` with `V: Vrest` (duty 1 → ramps to 0/−1); `stopDist(v)` binary-searches it. Comment notes it ignores the ~10 ms ramp.
- `drawSimGraph`: `step = max(1, ceil(sim.t.length/400))`; `series`, `overlay`, `fromNext` (first sample is an inrush artifact) helpers; shared HTML legend `#sim-legend` toggles `hiddenLines` groups; `syncHover` mirrors hover by index between `simChart` and `powerChart`.
- Axis layout: `AXIS_W = 60`; top graph right axes `yv` (speed) and `ya` (accel); bottom `yb` (battery) + `ypad` (spacer).
- Remaining shortcut in code: past battery peak power the quadratic holds Vbus at Vrest/2 — now reachable only while a limit is active.

## Files Changed

### Source code
- `js/drivetrain.js` — `simulate()/step()`: duty-cycle model, implicit current solve, linear Vbus when unlimited, battery-current supply check, re-cap at Imax (af0ca4e). `drawSimGraph()`: slip overlay window (988e7ab); `stopMarker` plugin + note text (4593351); `yb` one slot + `ypad` spacer axis, `side()` without `slots` (a0c4a19).

### Tests
- none added (5 existing node tests pass; none cover drivetrain).

### Data & results
- `out/drivetrain_old.js` — temporary copy of pre-fix code used for comparison; deleted.

### Config
- none (`.claude/launch.json` port issue noted, not changed).

## User Feedback & Preferences (REQUIRED — never omit)

- "start on amb-cfc.1" — redirected away from the parent's planned amb-uqd.1 docs rebuild.
- "explain how the new code works" — wanted a walk-through of the duty-cycle/implicit-solve model (given in chat).
- "handoff" (first time) then interrupted mid-handoff with "start amb-cfc.2" — prefers continuing bug work over writing the handoff early.
- On cfc.2 ambiguity, chose "Re-check after cfc.1" — then reported "slips w ratio 15:1. doesnt show slipping at t=0": expects the slip overlay to start at launch.
- "commit. work on amb-cfc.4" / "commit. work on amb-cfc.3" — commit each bead's fix separately before starting the next.
- "commit. handoff. close amb-cfc" — close the epic when all children done.
- Bead descriptions are terse one-liners; interpret, verify in browser, and explain the reading (e.g. "stopping marker" read as braking-start line).
- Global: concise, bd for tracking, handoffs in `.claude/handoffs`, CLAUDE.md handoff sequence (commit, push, dolt push, handoff, close) is pre-authorized.

## Where We're Going

1. **amb-uqd.1:** rebuild `docs/drivetrain.pdf` (`cd docs && latexmk -pdf drivetrain.tex`) — consider whether `drivetrain.tex` should describe this session's duty-cycle battery model and battery-current supply limit first. Then rebuild `docs/all_docs.pdf` as a merge of the 11 PDFs: confirm order by extracting the first line of each page (MiKTeX may have `pdftotext`), build with a LaTeX `pdfpages` wrapper (no new install) and document the command in CLAUDE.md + bd memory `all-docs-rebuild`.
2. **Drivetrain sim test** (from amb-kxy handoff): a node test for `simulate()` would need jQuery stubs or extracting the sim into a module like `js/startup_math.js`; assert no battery oscillation with blank limits and that limited runs match the table above.
3. **"Browned out" overlay** uses the same single-step sampling the slip overlay did — a short dip below brownout could be missed on the graph (the text check uses `sim.minBattery`, so it's correct). Small follow-up if wanted.
4. **amb-uqd.2**, **amb-vbr.6**, **amb-mj7.x** as listed in the parent handoff.
5. Drivetrain at 375/768 px widths (amb-a6h handoff).

## Risks & Blockers

- **Saved links with blank stator and supply limits** now compute different results (deliberate, named in af0ca4e). Old `master` drivetrain links that left limits blank are affected the same way.
- **Inductance ignored in the limited branch** (power uses `I·R + emf`), while the unlimited branch includes it — small inconsistency at the moment a limit engages.
- **Port 8123 collision:** stale python server pid 5880 plus `launch.json` hardcoding 8123; `preview_start` misreports 8124.
- **Browser caching** of `js/*.js` — still no `?v=` cache-busting (parent step 5).

## Open Questions

- Should `drivetrain.tex` explain the battery/controller model before the PDF rebuild (amb-uqd.1)?
- Is "stopping marker" fully satisfied by the braking-start line, or did the user also want a mark where the robot actually stops?
- Order of documents inside `all_docs.pdf`.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-uqd.1
bd memories all-docs

# Reference docs
CLAUDE.md   # handoff sequence + saved-links checklist

# Key files to read first (not exhaustive — explore adjacent code too)
js/drivetrain.js          # simulate()/step(), drawSimGraph()
docs/drivetrain.tex       # next doc to build
docs/all_docs.pdf         # 25-page merge of the 11 PDFs

# Verify current state
for f in test/*.test.js; do node $f; done
# browser: http://localhost:8123/drivetrain.html, blank both limits, battery line should be smooth

# Next action
cd docs && latexmk -pdf drivetrain.tex   # then rebuild all_docs.pdf
```

## Session Closed
**Closed at:** 2026-12-19
**Commit:** the `session: drivetrain-sim-fixes` commit that includes this note
**Session status:** Handed off to next session
