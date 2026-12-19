# Projectile calculator rebuilt: step cards, question cards, answer card, column balancing, tested simulation with 5 calculation fixes

**Date:** 2026-12-19
**Status:** COMPLETED (committed c98716d, pushed to origin/refactor, beads dolt-pushed)
**Bead(s):** amb-mj7.8 (closed); amb-mj7.11 (filed, open); amb-uqd.9 (notes appended)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design (now 4/11 children closed: .2, .3, .8, .9); umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `9`
**Parent:** `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > this

---

## Since Last Handoff

- Parent's "Where We're Going" step 1 was amb-mj7.10 (math audit); step 2 was "next amb-mj7 child". The user said **"start on amb-mj7.8"** (Projectile), so step 2 was taken; amb-mj7.10 is still open and untouched.
- Parent recipe reused: step cards, short labels, unit column, ⓘ tips, result card, **math check**, move math into `js/<page>_math.js` with a node test against master's algorithm, link_compat vs master. All applied here (`js/projectile_math.js`, `test/projectile_math.test.js`).
- Parent's link_compat procedure (master worktree as `old`, junction as `new`, `python -m http.server 8124`) reused. New gotcha: the server started from the sandboxed PowerShell was **not reachable from Chrome**; and the Chrome extension was first connected to a **different computer** (see What We Tried 4).
- The session went far past a plain refactor: the user asked for UX suggestions, then "do all suggestions", then several layout rounds (obstacle under graph, step order when stacked, card 4 too, page width on resize). The parent's step-card pattern now has a new variant: two columns with JS height balancing.
- Parent open question "should blank teeth ranges mean no limit" etc. (reduction_swap) untouched.
- New bead **amb-mj7.11**: page width on narrow windows for the other refactored pages (root cause found here: `mechanism.css` `main { margin: 0 auto }`).
- Parent risk "layout not checked at phone widths" — for Projectile it is now checked (frame-width test); for the other pages it is filed as amb-mj7.11.
- **User correction on link versions:** I bumped `LINK_VERSION` to 3 for the new starting values; the user said **"use ver 2 ("refactor" was never released)"**. Reverted; only master (version 1) links need legacy handling. This applies to all future refactor-branch changes until release.

## Reference Documents

- `CLAUDE.md` / `AGENTS.md` — handoff sequence (commit → push → bd dolt push → /handoff → Session Closed commit); "Saved links" checklist items 1–4. **Not changed this session** (a version-3 edit was made and reverted).
- `test/link_compat.js` — browser saved-link comparison against `master`. Compares `input[id]`/`select[id]` values plus `#recommendation`/`#checks` text. Projectile now has `#recommendation`, so the answer text is compared too (old page has none, so text diff is not reported per field).
- `css/mechanism.css` — shared step-card styles (`.page-element.step`, `.step-num`, `.form`, `.field`, `.tip`, `.blurb`, `#presets`, `button.preset-card`, `.selected`, `small.hint`, `p#recommendation`). Its `main { max-width: 1140px; margin: 0 auto; }` is the page-width culprit (amb-mj7.11).
- `css/calculators.css` — `input[readonly]` result style (bold number on pale tint). No disabled-input style exists site-wide (see Key Decisions).

## The Goal

Bring the refactor branch's calculators to the new design (step cards, short labels, unit column, ⓘ tips, result card) while keeping saved links from `master` (`?=Title&...`, version 1) opening with the same inputs and results, except deliberately fixed calculation errors named in the commit. Version-2 links (`?2=`) were never released, so they need no compatibility handling. Every amb-mj7 page also gets a math check. This session's slice: amb-mj7.8, the Projectile Trajectory calculator (`projectile.html`), which simulates a launched object (optionally with drag and backspin lift) in three modes: target height from distance, target distance from height, launch speed/angle from target.

## Where We Are

- **amb-mj7.8 closed.** Commit `c98716d` on `refactor`, pushed (`045e715..c98716d`); `bd dolt push` → "Push complete."
- **amb-mj7.11 filed** (bug, P2, parent amb-mj7): fix page width on narrow windows for mechanism (Ratio+Startup), drivetrain, chain_belt, gearbox_options, reduction_swap. Includes the fix recipe and test method.
- **amb-uqd.9** (docs/projectile.tex) got appended notes describing the new page (cards, answer messages, starting values, graph, math fixes).
- **`projectile.html`** rebuilt. Structure inside `<main>`: `#intro` card; `div.inputs` column with `#find` (step 1), `#initial` (2 Launch), `#target` (3 Target), `#drag` (4 Drag & spin, class `initial-driven`), `#obstacle` (5 Obstacle); `div.side` column with `#trajectory` (Answer card: `p#recommendation`, `span.warn#problem`, `div.chart-box > canvas#graph`). Loads `css/mechanism.css`, `css/projectile.css`, `js/projectile_math.js` (before `calculators.js`), `js/projectile.js`.
- **All master field ids kept**: `mode`, `h0`, `h0-u`, `v0`, `v0-u`, `th0`, `dist`, `dist-u`, `hf`, `hf-u`, `hf-dir`, `thf`, `drag-e`, `cd`, `diam`, `diam-u`, `mass`, `mass-u`, `rotation`, `rotation-u`, `obs-e`, `obs_dist`, `obs_dist-u`, `obs_h`, `obs_h-u`, `graph`. Unit option values unchanged (ft 0.3048, m 1, ft/s 0.3048, m/s 1, in 0.0254, mm 0.001, lbs 0.453592, kg 1, rev/s 6.2832, rpm 0.10472, rad/s 1). Mode values 1/2/3 unchanged.
- **New ids**: `obs_clear` (readonly) + `obs_clear-u` (in 0.0254 / mm 0.001), `recommendation`, `problem`, `fill-hint`, `drag-off`, `intro`, `find`, `obstacle`. Removed: `up_arrow`, `down_arrow` images (not inputs, not in links).
- **Step 1** = `div#presets` with three `button.preset-card[data-mode]`: 🎯 "Where does my shot land?" (1), 📏 "How far to reach a height?" (2), 🚀 "What launch do I need?" (3). `select#mode` is `hidden` and still what links store. `p.blurb#fill-hint` says what to fill per mode.
- **Step 3 Rising/Falling**: `div.field.direction.target-height-driven.initial-driven` with hidden `#hf-dir` checkbox and two `button.dir[data-rising=1|0]`. Hidden via CSS `div.field.direction[disabled]` in modes 1 and 3 (setOutput disables it). `hf-dir` checked = rising (same as master).
- **Labels**: "Angle up" for `th0`/`thf`; hints "Heights are from the floor. Angles are up from horizontal." and "Distance is along the floor. Negative angle: coming down."; `#drag-off` hint "Not used when finding the launch: that answer assumes no air." shown only in mode 3.
- **Starting values** (new; master had none): `h0` 0, `v0` 30, `th0` 55, `dist` 15, `cd` 0.5, `diam` 7, `mass` 0.31, `rotation` 10, `obs_dist` 6, `obs_h` 4. `obs-e` **unchecked** by default (master: checked).
- **Master-link handling** (`js/projectile.js` ready handler): if `isLegacyLink`, every `STARTING_VALUES` field the link doesn't list (or lists blank) is set to `""`, and `obs-e` is set checked if not listed; all re-triggered after `url_query` so they get written into the link (as `h0=`, `obs-e=^` …). Verified: `?=T&v0=25&th0=40&h0=1&dist=` → rewritten as `?2=T&v0=25&th0=40&h0=1&dist=&cd=&diam=&mass=&rotation=&obs_dist=&obs_h=`.
- **Answer card** (`#recommendation`, HTML): mode 1 "At 15 ft out, the shot is **9.21 ft** high, heading **11.3° down**."; mode 2 "The shot is 8 ft high while rising **5.25 ft** out, heading **40.6° up**."; mode 3 "Launch at **30 ft/s**, **55° up**."; plus obstacle sentence "It clears the obstacle by X" (green `span.ok`) / "It hits the obstacle, X below its top" (red `span.bad`) / "The obstacle is past the target." — only when the shot hits.
- **Problems** (`#problem`): "Fill in the …" (missing required fields, amber `input.need` outline), "Out of range: the shot lands X out, before the target at Y.", "The shot never gets up to X: its highest point is Y.", "The shot starts above X, so it never reaches it while rising. Pick Falling.", "No shot arrives at A: it must arrive below the straight line from launch to target (B). Try a lower target angle.", "That launch hits the floor before the target."
- **Graph** (`drawGraph(traj, hit, obs)`): Chart.js 3.9.1, `{x, y}` points (every 10th + last), axis titles "Distance (ft)"/"Height (ft)", x-axis border brown `#6b4f2a` width 3 as the floor, obstacle as red filled bar (width 2% of axis), green target dot when hit, equal axis max, chart updated in place (`chart.update("none")`) instead of rebuilding the canvas.
- **Disabled fields** fade (`opacity 0.45`, `cursor: not-allowed`, label too via `:has`), scoped to `projectile.css`.
- **Layout**: two columns above 800 px; `balanceColumns()` moves cards 4 and 5 (in order) under the Answer card when that makes the page ≥20 px shorter; at ≤800 px (`@media`) the columns become `display: contents`, cards are in step order and `#trajectory` has `order: 1` (Answer last).
- **Page width**: `main { width: 100%; box-sizing: border-box }` in `projectile.css`; `min-width: 0` on `div.inputs`, `div.side`, `div.chart-box`, and `#trajectory` in the narrow media query. Chart follows the window in both directions.
- **Tests**: `test/projectile_math.test.js` 8 tests pass; all 7 test files pass (`mechanism_advice`, `mechanism_legacy`, `mechanism_math`, `mechanism_presets`, `projectile_math`, `reduction_swap_math`, `startup_math`).
- **Link check** vs master: no input field differs in any suite; result fields differ by ≤ 0.056 ft (named fixes); one mode-2 link where master crashed now blank (named fix).
- **Server**: a detached `python -m http.server 8124` (pid 16060 at start) serves `C:\Users\Ari\AppData\Local\Temp\claude\s\228409947896\scratchpad\lc` with `old/` (git worktree of master) and `new/` (junction to the repo). **Left running on purpose** (user: "keep server running regardless of claude"). The worktree `lc/old` therefore still exists (`git worktree list` shows it).
- **Not checked**: a real narrow browser window (Chrome refused to go below 1296 px via `resize_window`; frame-width test used instead); touch devices; tipso tooltips on the new ⓘ icons beyond visual presence.

## What We Tried (Chronological)

1. **Onboarding.** Read parent handoff (seq 8), `bd show amb-mj7.8` (description: "only the facelift changes from master. Rebuild to match the refactored mechanism/drivetrain pages… run test/link_compat.js against master"; blocks amb-uqd.9). Claimed it. Narrated onboarding and waited for go-ahead per the paste prompt. Found: page had **no default values** (all inputs blank, `obs-e` checked), so default changes were not a link risk at that point. Diff vs master: only the 7fb `setOutput` readonly change + COPY LINK/footer.
2. **Math check (first pass).** Mode-3 inverse formula `tanθ0 = 2(hf−h0)/d − tanθf`, `v0 = sqrt(g·d/(tanθ0−tanθf))/cosθ0` derived and confirmed correct for vacuum. Found: `Math.abs` hides impossible shots; mode 2 crashes on empty trajectory (`output[0][-1][1]`); dead `delete m; const m = 1`; `eval(end_fcn)` string conditions; g 9.8; obstacle only drawn. User chose to add obstacle clearance.
3. **Math module, first version** (`simulate`, `solveLaunch`, `heightAt`) with test "matches master bit-for-bit". First run failed by last-bit float differences because I factored `k = π/2·ρ·r²·|v|/m` out; fixed by keeping master's exact operation order; later also had to keep master's degree conversion order (`a * Math.PI/180`, `a * 180/Math.PI`) so rounded results match. Test passed bit-identical.
4. **Browser access problems.** (a) `ERR_CONNECTION_REFUSED` on `localhost:8124` and `127.0.0.1:8124` although `netstat` showed LISTENING and `Invoke-WebRequest` got 200 — first suspected the sandbox, restarted the server with `dangerouslyDisableSandbox`, still refused. (b) Asked the user; they had closed another Claude instance; still refused. (c) Root cause: the Chrome extension session was bound to **Browser 2 on another computer**; after the user signed in on the right one, `list_connected_browsers` showed two, the user picked Browser 1 (`4f0b5219-…`), `select_browser` → worked.
5. **First page rebuild + link check.** Step cards, `obs_clear` + `#obs_note`. link_compat: clean except one expected diff (mode 2 rising with h0 in metres: master crashed and kept stale values `dist 3.437`, `thf 37.03`; new page blank).
6. **Cleanup blocked.** A combined PowerShell call (remove junction, remove worktree, `bd close`, `bd update --append-notes`) was denied by the auto-mode classifier. Did not retry piecemeal; reported. Later the server was made permanent, so the worktree/junction are intentionally kept; bead close happened at session end.
7. **User: "keep server running regardless of claude / ux confusing, suggest improvements / graph jumpy at the end / double check the simulation math".**
   - Server: `Start-Process python … -WindowStyle Hidden` (sandbox disabled) → independent of the session. Saved harness memory `detached-dev-server.md`.
   - Jumpy graph: zoomed screenshots showed a fuzzy staircase near the apex with drag. Cause: data plotted against `labels: x.toFixed(2)` (category labels parsed as x), so steep parts had many points at the same rounded x. Fix: `{x, y}` points.
   - Math re-check found 3 more errors (position step, overshoot, pass/fail) — see Evidence. Rewrote `simulate` (`traj` points now `[x, y, vx, vy]` from the launch point, returns `{traj, reached}`), added `endAt(traj, axis, value)`.
   - Test tolerances: exact parabola check failed at 1e-9 on the final ground point (linear interpolation chord error ≈ g·dt²/8 ≈ 1e-6 m); loosened to 1e-5 in three tests.
   - Browser served stale JS (cache): forced with `fetch(url, {cache: "reload"})` then `location.reload()` — needed after every edit.
8. **UX suggestions (8) → user: "do all suggestions".** Implemented all: answer card, question cards, red-field reasons, Rising/Falling, graph upgrades, drag note, labels, starting values.
9. **Link versions.** For starting values I bumped `LINK_VERSION` to 3 (calculators.js, CLAUDE.md, AGENTS.md) and blanked defaults for `linkVersion < 3`. **User interrupted: "use ver 2 ("refactor" was never released)".** Reverted all three files with `git checkout --`; switched the condition to `isLegacyLink`; used `initialParams.get(id)` (not `.has`) because master treated `h0=` as unlisted.
10. **Browser verification of the new UX** found 3 bugs: obstacle sentence shown alone after a failure ("far" case), no message for rising to a height below the launch (stop fired at the first point, `traj.length` 1 so the `> 1` guard skipped the message), and "ends before the obstacle" wording. Fixed: obstacle sentence only when `hit`; failure messages always set, cleared to "Fill in…" and red backgrounds removed when inputs are missing; wording "The obstacle is past the target."
11. **User: "look into greyed out fields / window resizing doesn't work".** Disabled fields: `cd.disabled === true` but computed bg white/opacity 1 — no disabled style anywhere. First put a fade in shared `calculators.css`, then moved it to `projectile.css` after grep showed `mechanism.js`/`drivetrain.js` disable `select.motor-prop` next to readonly preset specs (should look like results, not faded). Resizing: canvas sat directly in the flex card with fixed 607 px → card couldn't shrink; wrapped in `div.chart-box` (relative). Frame test then showed main itself was 545 px at 375 px → `main { margin: 0 auto }` from mechanism.css; fixed with `main { width: 100% }`.
12. **User (mid-turn): "disable obstacle by default".** `obs-e` unchecked; master links without `obs-e` get it checked and written (`obs-e=^`).
13. **User: "make a bead to fix the page width on the other refactored pages too"** → amb-mj7.11.
14. **User: "when page is full width put the obstacle card under the graph".** Moved `#obstacle` into a `div.side` column with `#trajectory`.
15. **User: "only when it shrinks the page, otherwise put it in normal order".** Added `@media (max-width: 800px)` with `display: contents` on both columns, `#trajectory { order: 1 }`; first try left the chart at 743 px on narrow (lost `min-width: 0`), fixed.
16. **User: "move card 4 also when it would shrink the window height".** Replaced the static placement with `balanceColumns()` + `ResizeObserver`; obstacle back in `.inputs` in HTML; columns `align-self: flex-start` so heights are measurable; 20 px hysteresis.
17. **User: "default launch height 0"** → `h0` value 0. Verified answer 9.21 ft (= 11.21 − 2) and mode 3 round trip 30 ft/s, 55°.
18. **Close**: bead closed, commit c98716d, push, dolt push, this handoff.

## Key Decisions

- **Math in `js/projectile_math.js`, tested in node** (parent recipe). `simulate(h0, v0, theta0, stop, drag)` takes a stop **function** instead of master's `eval`'d strings.
- **Integration: move with start-of-step velocity then update velocity** (`x += dt·v + dt²a/2; v += dt·a`). Exact for vacuum; with drag it is still first-order (a evaluated at step start). Rejected: RK4 (more code, not needed at dt = 1 ms; results already within mm).
- **Results read exactly at the target via `endAt` linear interpolation** of `[x, y, vx, vy]` between the last two points; crossing check `(p−value)(q−value) ≤ 0` doubles as the "did it really reach the target" test (rejects the apex-below-target case).
- **`solveLaunch` returns null when `k = tanθ0 − tanθf ≤ 0` or `d ≤ 0`** instead of master's `Math.abs`.
- **Kept**: g = 9.8 (vs 9.80665), ρ = 1.2754 kg/m³ (air at 0 °C; 20 °C is ~1.204, ~6% less drag), Cl curve `s<0.1 ? 1.6s : 0.6s+0.1` (resembles Sawicki 1.5S / 0.09+0.6S, slightly retuned, no source in code). Left as open questions, not changed, because they would shift every drag link.
- **Link version stays 2** (user). Only `isLegacyLink` (version 1) links get the blanking/obs-e handling. Rejected: LINK_VERSION 3 (my first attempt).
- **Disabled-field fade scoped to projectile.css.** Rejected: shared calculators.css (would fade Mechanism/Drivetrain preset unit menus that are meant to look like results).
- **`main { width: 100% }` scoped to projectile.css for now**; the shared fix is amb-mj7.11 (suggests moving it into mechanism.css once).
- **Card placement by measured page height, not a fixed breakpoint**, with 20 px hysteresis and moving DOM nodes only on change (moving a node blurs a focused input). Rejected: CSS grid areas (can't express "only if shorter"); moving on every update (focus loss, flicker).
- **Obstacle drawn as a thin bar of 2% axis width**, although the model treats it as a zero-width wall; tip says the object's own size isn't counted.
- **Cards 4–5 move as a suffix only** (5, or 4+5), so the right column always reads Answer → 4 → 5.

## Evidence & Data

### Commits this session

| Hash | Summary |
|---|---|
| `c98716d` | Projectile calculator: step-card layout, answer card, tested simulation [amb-mj7.8] (5 files: `css/projectile.css`, `js/projectile.js`, `projectile.html`, new `js/projectile_math.js`, new `test/projectile_math.test.js`) |
| (next) | `session: projectile-refactor [amb-658]` — this handoff |

### Calculation fixes (named in c98716d)

| # | Error in master | Effect | Fix |
|---|---|---|---|
| 1 | `x += dt·v_new + dt²a/2` (velocity updated first) | ~1.5 cm low by the target (extra a·dt² per step ≈ g·dt·t); clearance 4.95 in vs exact 5.06 | `x += dt·v_old + dt²a/2` then `v += dt·a` |
| 2 | Results read at the first step past the target | overshoot ≤ one step (≈0.02 ft) | `endAt` interpolation at target / floor |
| 3a | Mode 1 accepted `abs(x_end − d) < 0.1 m` even when the shot hit the floor first | wrong "height at target" near 0 | require `reached` + crossing |
| 3b | Mode 2 accepted `abs(y_end − hf) ≤ 0.05`; falling to a height above the apex stopped at the apex | false hits within 5 cm | crossing check |
| 4 | Mode 3 `sqrt(g·d/abs(tanθ0 − tanθf))` | a launch speed shown for impossible arrival angles | null → blank + message |
| 5 | Mode 2 `output[0][len−1][1]` on empty trajectory | TypeError, stale values left on screen | guarded |

### Hand-check of the default shot (h0 2 ft, 30 ft/s, 45°, target 25 ft, obstacle 8 ft at 10 ft)

| Quantity | Exact (g = 9.8 m/s² = 32.152 ft/s²) | Before fix 1/2 | After |
|---|---|---|---|
| Height at 25 ft | 27 − 32.152·625/900 = 4.672 ft | 4.626 | 4.672 |
| Angle at 25 ft | — | −38.2° | −38.18° |
| Clearance at 10 ft | 12 − 3.5724 − 8 = 0.4276 ft = 5.13 in | 4.95 in | 5.13 in |

### link_compat results (master `old/` vs `new/`, 4 workers, one link per editable field changed)

| Suite (base) | Links with diffs | Max result diff | Input diffs |
|---|---|---|---|
| m1 `h0=2 v0=30 th0=45 dist=25 obs 10/8` | 13 | hf 0.046 ft | none |
| m1drag `+ drag-e cd .5 diam 7 mass .6 rot 10` | 12 | hf 0.056 ft | none |
| m2 `mode=2 h0=2 v0=30 th0=45 hf=5` | 0 | — | none |
| m2up `+ hf-dir=^` | 2 | dist 0.032 ft; `h0-u=1` link: master `dist 3.437`, `thf 37.03` (stale after crash) → blank | none |
| m3 `mode=3 h0=2 dist=20 hf=6 thf=-30` | 0 | — | none |
| blank (no base) | 0 | — | none |

Re-run after starting values + obstacle-off: m1 13 links ≤ 0.046 ft, m2 0, blank 0 — unchanged, so the legacy blanking/obs-e restore is exact.

### Browser checks of the final UX (scripted via `$("#id").val(v).trigger("change")`)

```
fresh (h0 2 then)  : "At 15 ft out, the shot is 11.21 ft high, heading 11.3° down. It clears the obstacle by 55.37 in."
dist 40            : "Out of range: the shot lands 27.64 ft out, before the target at 40 ft."
mode 2, hf 20      : "The shot never gets up to 20 ft: its highest point is 11.39 ft."
mode 2, hf 1 rising: "The shot starts above 1 ft, so it never reaches it while rising. Pick Falling."
mode 2, hf 8 rising: "The shot is 8 ft high while rising 5.25 ft out, heading 40.6° up. The obstacle is past the target."
mode 3 thf 80      : "No shot arrives at 80° up: it must arrive below the straight line from launch to target (48.8° up). Try a lower target angle."
mode 3 thf blank   : "Fill in the target angle." (need: thf)
h0 default 0       : "At 15 ft out, the shot is 9.21 ft high, heading 11.3° down."; mode 3 round trip 30 ft/s, 55°
```

### Page width (frame test: iframe width changed, values = chart px / main px / document scrollWidth)

| Frame width | Before fix | After `chart-box` + `main {width:100%}` |
|---|---|---|
| 1200 | 607 / – / 1193 | 607 / 1140 / 1193 |
| 1000 | 487 / – / 993 | 487 / 985 / 993 |
| 800 | 727 / – / 798 | 727 / 785 / 798 |
| 500 | 727 / – / 785 | 427 / 485 / 493 |
| 375 | 727 / 545 / 785 | 302 / 360 / 402 (remaining 402 = shared header, amb-8ag) |

### Card placement (`balanceColumns`, left/right column px, page scrollHeight)

| Width | Mode | drag | obstacle | left / right | page |
|---|---|---|---|---|---|
| 1200 | 1 | inputs | side | 954 / 967 | 1249 |
| 1000 | 1 (fresh) | inputs | side | 1096 / 842 | 1377 |
| 1000 | 3→1 (after) | side | side | 849 / 1088 | 1370 |
| 820 | 1 | side | side | 906 / 993 | 1319 |
| 700 | 1 | inputs (one column) | inputs | — | 2307 |

Stability: 9 mode/width changes → 2 DOM moves total, 0 moves in 2 s idle.

### Step order when stacked (≤800 px): `find>initial>target>drag>obstacle>trajectory` at 800/500/375; at 820/1100/1200 two columns.

### Disabled style check: `#cd` opacity 0.45 (drag off), `#h0` 1.

### UX suggestions (offered after round 2) → what was built

| # | Suggestion | Built as |
|---|---|---|
| 1 | Put the answer in the result card | `#trajectory` titled "Answer", `p#recommendation` sentence + obstacle sentence |
| 2 | Three choice cards instead of the mode dropdown; highlight fields to fill | `#presets` (`button.preset-card[data-mode]`), hidden `select#mode`, `#fill-hint`, `input.need` amber ring |
| 3 | Say why a value is red | `span.warn#problem` messages (see Browser checks) |
| 4 | Rising / Falling buttons instead of arrows | `button.dir[data-rising]` + hidden `#hf-dir` |
| 5 | Graph: axis titles, target dot, floor line, obstacle as a box | `drawGraph` (titles, brown x border, red filled bar, green scatter dot) |
| 6 | Explain the greyed-out drag card in mode 3 | `small.hint#drag-off` |
| 7 | Say what heights/angles are measured from | "Angle up" labels + two `small.hint` lines |
| 8 | Starting values (needs old-link handling) | `value=` attrs + `STARTING_VALUES` blanking for v1 links |

### Layout iteration history (all user-driven)

| Round | Request | Result |
|---|---|---|
| 1 | (refactor) | `div.inputs` column (1–5) + graph card beside it |
| 2 | "obstacle card under the graph" | static `div.side` = Answer + 5 |
| 3 | "only when it shrinks the page, otherwise normal order" | `@media (max-width: 800px)`: `display: contents`, `#trajectory {order: 1}`, `min-width: 0` fix |
| 4 | "move card 4 also when it would shrink the window height" | `balanceColumns()` + `ResizeObserver`, 5 back in `.inputs` in HTML, 20 px hysteresis |

### Tool / environment gotchas met this session

- Chrome extension bound to the wrong computer → `list_connected_browsers`, ask the user, `select_browser`.
- Servers started from the sandboxed shell are not reachable from Chrome; start with sandbox disabled and detached (`Start-Process … -WindowStyle Hidden`).
- `resize_window` cannot go below ~1296 px; test widths with an iframe whose `style.width` you change (resizes its viewport; ResizeObserver/Chart.js react).
- `javascript_tool` output containing URL query strings is **blocked** (`[BLOCKED: Cookie/query string data]`); replace `?&=` in returned text before returning it.
- Long `await` loops over 45 s time out the CDP call ("renderer may be frozen"); poll in ≤35 s chunks with `window.lcDone`.
- Multi-step PowerShell (`rmdir` junction + `git worktree remove` + `bd close` + `bd update`) was denied by the auto-mode classifier; do not re-split a denied action.
- `edit` through PowerShell `.Replace` with CRLF files: match both `\n` and `\r\n` variants (helper loop used `-replace "\r?\n"`).

### Bead state at close

| Bead | State | Note |
|---|---|---|
| amb-mj7.8 | closed | this session |
| amb-mj7.11 | open, P2 bug | page width on other refactored pages |
| amb-mj7.10 | open | math audit (parent's next step 1) |
| amb-uqd.9 | open (unblocked) | projectile.tex; notes appended |
| amb-mj7 | open epic | children closed: .2, .3, .8, .9 |

## Code Analysis

- `js/projectile_math.js`: `G = 9.8`, `RHO_AIR = 1.2754`; `simulate(h0, v0, theta0, stop, drag)` with `dt = 0.001`, time cap 60 s, drag `{cd, r, m, w}` → `{traj: [[x,y,vx,vy]…], reached}`; ends exactly on the floor via `endAt(traj, 1, 0)` when not reached; `endAt(traj, axis, value)` → bool; `solveLaunch(h0, d, hf, thetaf)` → `{v0, theta0}|null`; `heightAt(traj, xq)` → number|null (first crossing, linear). CommonJS export guarded by `typeof module`.
- Drag/Magnus accelerations: `k = π/2·ρ·r²·|v|/m`; `ax = −k(Cl·vy + Cd·vx)`, `ay = k(Cl·vx − Cd·vy) − g`; `s = r·ω/|v|`; `Cl = s<0.1 ? 1.6s : 0.6s+0.1`. Backspin only (`rotation` min 0).
- `js/projectile.js`: `setOutput(els, on)` (readonly for computed number inputs, `disabled` attr on everything else in the group); `STARTING_VALUES`; ready handler (legacy blanks, preset/dir buttons, `update` on change, `ResizeObserver` → `balanceColumns`); helpers `si(id)` (value × unit), `show(id, value, digits)` (`+toFixed`), `toRad/toDeg` (master order), `say(id, si)` ("4.67 ft"), `sayAngle(rad)` ("11.3° down"); `NEEDS`, `FILL_HINTS`, `LABELS` per mode; `update()`; `balanceColumns()`; `drawGraph(traj, hit, obs)`.
- Mode classes: `.initial-driven` (v0, th0, hf-dir row, drag card), `.target-distance-driven` (dist, thf), `.target-height-driven` (hf, hf-dir row, thf). Mode 1 outputs hf/thf; mode 2 dist/thf; mode 3 v0/th0.
- `calculators.js` link flow (unchanged): `url_query` runs in a `setTimeout` from calculators' ready (registered before projectile.js), so projectile's own `setTimeout` for legacy re-triggers runs after it. `url_query_set` writes only changed fields under `?2=`.
- `css/projectile.css` main rules: two-column `div.inputs` (flex 1 1 360px, max 460) / `div.side` (flex 2 1 400px), both `align-self: flex-start`; `div.chart-box {position: relative; width: 100%}`; disabled fade; `button.dir` switch; `input.need`; `@media (max-width: 800px)` stacking.

## Files Changed

### Source code
- `projectile.html` — full rebuild (step cards, presets, Rising/Falling, hints, starting values, answer card, chart box, two columns).
- `js/projectile.js` — rewritten (see Code Analysis).
- `js/projectile_math.js` — new: simulation, interpolation, launch solve, obstacle height.
- `css/projectile.css` — rewritten: layout, presets, direction switch, answer colours, disabled fade, page width, narrow-screen stacking.

### Tests
- `test/projectile_math.test.js` — new, 8 tests: exact parabola without air (1e-5), within 5 cm of master's path with/without drag for 4 stop rules, ends on the floor + `reached`, `endAt` lands on target and refuses non-crossing (apex case), `solveLaunch` round trip (1e-5 m, 1e-4 rad), `solveLaunch` null for impossible/zero/NaN, `heightAt`, empty inputs.

### Config / memory
- Harness memory `detached-dev-server.md` + MEMORY.md line (per-operator preference: detached servers, pick the local Chrome).
- No changes to `CLAUDE.md`, `AGENTS.md`, `js/calculators.js`, `css/calculators.css` (edited and reverted during the session).

## User Feedback & Preferences

- "start on amb-mj7.8" (after the onboarding narration), then "go ahead, add the obstacle clearance result".
- "keep server running regardless of claude" — run servers detached (saved to harness memory).
- "the ux is still kind of comfusing. suggest improvements" → "do all suggestions".
- "the graph gets jumpy at the end" — fixed (rounded x labels).
- "double check the simulation math" — found 3 more errors.
- "use ver 2 ("refactor" was never released)" — don't bump LINK_VERSION for refactor-branch changes; only master (v1) links matter.
- "look into greyed out fields" / "window resizing doesn't work".
- "disable obstacle by default".
- "make a bead to fix the page width on the other refactored pages too".
- "when page is full width put the obstacle card under the graph so the user doesnt have to scroll as far" → "only when it shrinks the page, otherwise put it in normal order" → "move card 4 also when it would shrink the window height".
- "default launch height 0".
- "close bead and handoff".
- The Chrome extension must be on **this** computer's browser (user signed in on the right one mid-session).

## Where We're Going

1. **amb-mj7.10 — math audit** of mechanism, drivetrain, chain_belt, gearbox_options (from parent; still open). Consider extracting gearbox's search into a testable module. Cross-page check: chain pitch diameter `N·p/π` vs exact `p/sin(π/N)`.
2. **amb-mj7.11 — page width on narrow windows** for the other refactored pages. Recipe and test method are in the bead; consider moving `main { width: 100% }` into `mechanism.css` and removing it from `projectile.css`.
3. Next amb-mj7 child (P2): .1 Beam Bending, .4 Lead Screw, .5 Motor Curves, .6 Planetary, .7 Pneumatics. Recipe: step cards + math module + node test vs master + link_compat; consider the Projectile patterns (question cards, answer sentence with failure reasons, starting values with v1 blanking, column balancing) where they fit.
4. **amb-uqd.9** — `docs/projectile.tex` + PDF (and `docs/all_docs.pdf`, see bd memory all-docs-rebuild). Notes on the bead describe the new page.
5. Other docs beads: amb-uqd.10 (reduction_swap.tex), amb-uqd.5 (gearbox_options.tex), amb-uqd.4 (chain_belt.tex), amb-uqd.1 (drivetrain.pdf + all_docs.pdf); amb-8ag (shared header at 375 px).
6. Decide the air-density / Cl questions below (would shift drag results).

## Risks & Blockers

- **Server lives in the scratchpad** (`…\scratchpad\lc`), which a reboot or cleanup can clear; the `lc/old` git worktree is registered in the repo (`git worktree list`). If the folder disappears, run `git worktree prune` and recreate (see Quick Start).
- **Browser cache** serves stale JS/CSS after edits; always `fetch(url, {cache: "reload"})` + reload before checking.
- **Real narrow window not tested** (extension can't resize below 1296 px); frame test is the proxy.
- `balanceColumns` estimates card heights in their current column; card heights differ slightly between columns, hence the 20 px hysteresis. Placement can depend on history at ties (e.g. 1000 px: 5 only on a fresh load, 4+5 after visiting mode 3).
- The `(odd)`/`title`-style hints elsewhere and tipso don't work on touch; the new Rising/Falling uses real buttons, so fine here.

## Open Questions

- Air density 1.2754 kg/m³ (0 °C) vs ~1.204 (20 °C): change? It shifts every drag link by ~6% drag.
- The Cl(spin ratio) curve has no source in code; replace with a cited one (e.g. Sawicki 1.5S / 0.09+0.6S)?
- Should the obstacle have a width/thickness or count the ball radius in clearance?
- Should topspin (negative rotation) be allowed?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-mj7.10
bd show amb-mj7.11
bd show amb-mj7
bd ready

# Reference docs
CLAUDE.md   # Saved links checklist; LINK_VERSION stays 2 until release

# Key files (templates and patterns)
projectile.html js/projectile.js js/projectile_math.js css/projectile.css
test/projectile_math.test.js
reduction_swap.html js/reduction_swap_math.js
css/mechanism.css js/calculators.js test/link_compat.js

# Verify current state
for f in test/*.test.js; do node $f; done

# Page server (detached; check it is still up)
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8124/new/projectile.html
# if not: git worktree prune; git worktree add <scratch>/lc/old master; junction <scratch>/lc/new -> repo;
# Start-Process python -ArgumentList '-m','http.server','8124','--directory','<scratch>\lc' -WindowStyle Hidden

# Next action
# claim amb-mj7.10 (bd update amb-mj7.10 --claim) and audit gearbox_options.js / chain_belt.js math first
```

## Session Closed
**Closed at:** 2026-12-19 19:06
**Commit:** the `session: projectile-refactor` commit that includes this note
**Session status:** Handed off to next session
