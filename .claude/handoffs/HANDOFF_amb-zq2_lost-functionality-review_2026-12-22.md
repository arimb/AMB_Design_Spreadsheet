# Review of features lost in the refactor + mechanism page restorations

**Date:** 2026-12-22
**Status:** COMPLETED (session work); 6 follow-up beads open from the review
**Bead(s):** amb-zq2 (closed), amb-xr8 (closed), amb-8gx (closed), amb-73m (closed), amb-unu (closed); open follow-ups amb-e1k, amb-abj, amb-87j, amb-5h6, amb-osz, amb-7vk
**Epic:** refactor branch (pre-release of the rewritten calculator pages; `master` is the last release)
**Chain:** `amb-zq2, amb-xr8, amb-73m, amb-unu` seq `1`
**Parent:** `none — first in chain`
**Prior chain:** none — first in chain

---

## Related Handoffs

- `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` — saved-link compatibility design (`?2=` version key, legacy replay). Separate work stream, but this session relied on its rules.
- `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` — mechanism math audit + phone header. Separate stream.
- `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md` — docs (.tex/PDF) updated to the refactored pages. `mechanism.tex` is now stale relative to this session (see Where We're Going).
- `HANDOFF_amb-kxy_drivetrain-sim-physics_2026-12-12.md`, `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` — where the drivetrain `sprint_time` link-check differences were accepted as a deliberate physics fix.

## Reference Documents

- `CLAUDE.md` — project conventions; the **Saved links** section is the rule set every calculator change must pass (link check before commit, name calculation changes in commit messages). Handoff sequence = commit, push, `bd dolt push`, handoff, close.
- `test/link_compat.js` — browser link-compat harness (usage at top of file).
- beads memory `link-version-stays-2` (new this session, see User Feedback).

## The Goal

The user asked to "take zq2" (add back the reverse-ratio calculation on the mechanism calculator) and, per its note, to "review all calculators updated to see if other functionality has been removed" by the `refactor` branch compared with the released `master`. The end state: every feature students relied on in `master` either exists again on the refactored pages or is a deliberate, recorded removal, and every saved link from `master` still opens with the same inputs and results. This session did the full review (filing a bead per loss), then restored the mechanism-page losses one by one under the user's direction, with a strong emphasis on UX polish (hints, layout, what to show when inputs are missing).

## Where We Are

- **Review done** for all 13 pages (4 parallel read-only reviewer agents, code-only comparison). 11 losses filed as beads; 5 fixed and closed this session, 6 still open (list in Where We're Going).
- **Reverse ratio restored (amb-zq2, closed):** details fields `rot_f`, `lin_f`, `rot_l`, `lin_l`, `current`, `st_load`, `st_volt` on `src/pages/mechanism.html` are editable again (class `drives`, `step="any"`). Typing one solves the gear ratio via new pure function `solveMechanismRatio(state, key, value)` in `src/js/math/mechanism_math.js`. `eff` stays read-only (not invertible simply).
- The typed field becomes the "driver": outlined (`input.drives.driving`), kept in the link, re-solved on every recompute (so changing load/motor/voltage re-solves, like the old page). Impossible value → red outline (`input.drives.invalid`) + a `bad` check line "No gear ratio gives that {label} with this motor and load. The numbers below are for N:1", ratio left unchanged.
- Typing a ratio, clicking MAX POWER/MAX EFFICIENCY/STALL, the graph click, "use" from the gear builder, or "use recommended" all call `stopDriving()`.
- Solved ratio rounded with `fmtR` (whole numbers ≥10, else 3 sig figs) — same as the rest of the page. Legacy v1 replay still uses `toPrecision(6)` (kept for exact old-link results).
- **Current limit (amb-xr8, closed):** blank or 0 `#maxI` now means **unlimited** (`num("#maxI") || Infinity`). Field still defaults to 40 A; placeholder changed from "40" to "unlimited"; tooltip adds "Leave it blank for no limit." Old v1 Ratio-page links get `maxI` blank (old page had no limit) so stall load matches master; old v1 Startup links still get 60 A.
- `currentCheck` (mechanism_advice.js) handles an infinite limit ("Draws about N A per motor while moving (no current limit)"); motion graph omits the "Current limit" line when infinite.
- **STALL / MAX buttons (amb-8gx, closed, no code change):** user accepted one-shot buttons (old page kept re-solving) and the current-limited STALL math.
- **Ratio graphs (amb-73m, closed):** after several iterations (see What We Tried), the "How long it takes at each ratio" card is exactly as in `master`'s refactor (half width, original title/tooltip). Four new graphs (speed free+loaded, current per motor + current-limit line, stall voltage + battery line, motor efficiency %) live at the end of "Show me the details" under an `<h4>` "At every gear ratio" with a divider and a notes paragraph. Drawn only while the `<details>` is open; click sets ratio; 14 px fonts on these graphs only.
- **Results without weight/goal (amb-unu, closed):** mass and goal are only required for the simulation now. Missing → time card, motion card and feedforward card hidden; step 4 message "**Fill in a {weight|goal|weight and goal} above zero** to get a recommended gear ratio and see how long it takes. The speeds, current and stall numbers for your ratio are in **Show me the details** below."; time-based checks skipped; details auto-opens once on entering that state.
- Detail graphs no longer depend on the ratio sweep: they sample 61 log-spaced ratios between `minR` and `maxR` (graph range fields if set, else ratio/5..ratio×5 when there's no sweep, e.g. partial mode or roller preset).
- **Zero load:** loaded speed, current per motor, stall voltage, efficiency fields (and their graphs, the loaded-speed line, and the current check) are hidden. Free speed and stall load remain. Driving from a hidden field is stopped.
- **Feedforward:** kA row omitted when mass is 0/blank.
- **Hints:** `placeholder="unknown"` on `#mass`, `#stop-pos-rot`, `#stop-pos-lin`, `#stop-vel-rot`, `#stop-vel-lin`. Helper weights `#h-massA`/`#h-massB`: hint "unknown" when all (applicable) weights are blank, "0" when only one is blank (set in `applyHelper`).
- Optional helper inputs now default blank with hint "0": arm "Counterbalance at the end", elevator "Counterbalance force", winch "Spring / gas shock help", flywheel "Inertia wheel MoI" (`mechanism_presets.js` defaults `""`, HTML `placeholder="0"` on `#h-assist`, `#h-iMoi`).
- **Gear builder layout:** `div.answer-main` flex changed `1 1 auto` → `1 1 300px` so a long message doesn't push `#ratio-tester` below.
- **Legends:** detail graphs and the motion graph draw legend entries as small canvas line samples (`legendLine(ds)` / `legendLines(chart)`, `pointStyleWidth: 34`) so dotted lines show dotted. Chart.js's `pointStyle: "line"` ignores dashes (tried, failed).
- **Link writes while typing (shared, all pages):** `src/js/ui/calculators.js` binds `url_query_set` on `"input change"` (was `"change"`), so reloading right after typing keeps the edit. Found while chasing "blank stop distance resets to default on reload".
- **Blank goal twin:** `syncTarget` leaves the other-unit goal blank when its source is blank (was 0).
- **Tests:** all 9 `test/*.test.js` pass. New: `solveMechanismRatio reverses every details field` (round trip at ratios 3, 12.5, 60 + 3 NaN cases), `maxMotorTorque` Infinity case, `currentCheck(300, Infinity)` ok.
- **Link check vs master (final run, after all commits):** mechanism 0 differing links; startup 28 links differ only in `maxI` (""→60, same meaning), `tmax` (now automatic), `min-ratio`/`max-ratio` (now blank = auto) — all previously known; drivetrain 25 links differ only in `sprint_time` (deliberate physics fix from amb-kxy/amb-cfc; no drivetrain file touched today).
- Everything is committed and pushed to `origin/refactor` (head `b0767fa` before the handoff commit); beads pushed with `bd dolt push`.
- Dev server: `python -m http.server 8124` running detached from the repo root (`http://localhost:8124/src/pages/mechanism.html`), restarted this session at user request.

## What We Tried (Chronological)

1. **Review by 4 parallel reviewer agents** (mechanism+startup; drivetrain+projectile+pneumatics; gearbox+reduction_swap+planetary+chain_belt; lead_screw+beam_bend+motor_curves+index+shared calculators.js+ref/docs). Each compared `git show master:<file>` vs `src/` by element id. Result: 11 real losses; I spot-checked two (drivetrain `g1a/g2a` count 0 in new vs 2 in master; `calculateMechanismGraphLimits` defined but unused) — confirmed.
2. **xr8 first fix proposal:** set `maxI` to the motor's stall current for old Ratio links. User instead chose "blank = unlimited, hint 'unlimited', default value stays 40". Implemented that.
3. **Bumped LINK_VERSION to 3** so v2 links with `maxI=` keep meaning 40 A (CLAUDE.md rule 1). **Reverted** at user request: "keep link prefix 2 (never released)". The v2→40 compat line in mechanism.js was removed and CLAUDE.md restored via `git checkout`.
4. **Browser link check first attempt** failed: Chrome extension not connected after the account switch (`/login`). Retried after user reconnected; `list_connected_browsers` had returned `[]`.
5. **Long `javascript_tool` polls aborted** ("Claude in Chrome tool call aborted") when waiting 28 s+ three times in a row; also query strings in output are blocked ("[BLOCKED: Cookie/query string data]") → report only field names/keys, never full URLs.
6. **Stale browser cache** made the first reverse-ratio test look broken (old JS, then old HTML still `readonly`). Fix: `fetch(url, {cache: "reload"})` for the page, every script and stylesheet, then `location.replace`. Each origin (8124 vs 8125) caches separately.
7. **Reverse ratio UI**: chose "typed field drives" persistent mode (old behavior) over one-shot. Links: driver param kept; other driver params dropped with `dropLinkParams`; v1 links' driver params are dropped after `legacyRatio` replay (else they'd drive again on reopen).
8. **Ratio precision**: first `toPrecision(6)` (showed 101.086), user asked "round ratio same as rest" → `fmtR`.
9. **Tooltips**: moved details label/button `data-tipso` to separate `ⓘ` spans (like the rest of the page). First version of the combined MAX-buttons tip used `<b>` and "Each sets the gear ratio once." — removed both (tipso HTML rendering unverified; sentence would go stale).
10. **Ratio graphs iteration 1**: renamed card "Compare gear ratios", made it full width, `aspectRatio: 3`, "Show details" button revealing 4 graphs in a CSS grid, global `Chart.defaults.font.size = 14`. Grid rows stuck at the first render's full-width height (674 px rows for 333 px canvases) — `display:grid` + Chart.js responsive; also the global `div {display:flex}` rule. Fixed by flex-wrap with block wrappers.
11. **Iteration 2**: user: "put the ratio-time graph back to original size" → wrapped canvas in a half-width box inside the full-width card.
12. **Iteration 3 (final)**: user: "split into two cards… put the other graphs under show me the details". Reverted HTML/CSS to HEAD (`git checkout HEAD -- mechanism.html mechanism.css`), re-added only the details graphs; dropped the global font change (per-chart `font` objects instead). Then added the "At every gear ratio" subtitle + notes paragraph, and removed the graph sentence from the details ⓘ.
13. **amb-unu**: partial mode as described; then user feedback: gear builder displaced (flex basis), hide feedforward, hide loaded values at zero load, "unknown" hints.
14. **"Arm weight issue"**: after reload with a blank `#mass`, arm preset showed 6.333. Investigation: `#mass` is hidden on helper presets (`#direct` hidden); `applyHelper` recomputes radius/mass/load from helper fields on load. My test had set the hidden field directly — not reachable by students. Real path (clearing `h-massA`/`h-massB`) survives reload. No code change; reported to user.
15. **Legend**: `usePointStyle + pointStyle: "line"` drew dotted lines solid → custom canvas line samples; then `pointStyleWidth: 34` for spacing (labels were touching).
16. **Tooltips "don't work"**: could not reproduce — hovered all 4 detail graphs, the time graph and the motion graph after fresh reload; all show tooltips; no console errors. Asked user for specifics; user moved on to the next issue (unanswered).
17. **Blank goal reset**: scripted tests (`.trigger("change")`) all passed; real keyboard test (triple-click, Delete, reload without blur) reproduced it: link lacked `stop-pos-rot` because only `change` wrote links. Fixed in calculators.js.

## Key Decisions

- **Blank current limit = unlimited** (user). Rejected: setting old links' limit to stall current; bumping the link version.
- **LINK_VERSION stays "2"** until the user says otherwise (v2 never released) — saved as beads memory `link-version-stays-2`. Consequence: v2 link meanings can change freely; only v1 (master) links need compat code.
- **Current-limited STALL kept** (user). Same as old when limit blank or ≥ stall current. One-shot MAX buttons accepted.
- **Driver persistence** in links (field kept, re-solved on reopen) rather than storing only the ratio — mirrors old page; reopened links re-solve with the link's inputs.
- **Detail graphs inside "Show me the details"**, not in the time card (user, after two other layouts).
- **Weight/goal optional**; things that can't be computed are hidden, not shown blank (user: "don't show things that cant be calculated").
- **Hints**: "unknown" means the value matters but is missing; "0" means blank counts as zero (user rule: helper weights "unknown if both, 0 if one"; optional counterbalance/inertia "0").
- **Write links on `input`** in the shared calculators.js (affects all pages) — chosen over a mechanism-only fix because every page had the same reload-loses-edit bug.
- Loaded-speed solve uses the **larger root** of the quadratic (as the old page): unique above the max-power ratio.

## Evidence & Data

### Review findings (all pages)

| Page | Loss | Bead | Status |
|---|---|---|---|
| Mechanism | Reverse ratio (solve from speed/current/stall load/stall voltage) | amb-zq2 | fixed |
| Mechanism | Stall load used 40 A limit; old Ratio links differ | amb-xr8 (P1) | fixed |
| Mechanism | Ratio-vs-performance graph (`canvas#graph`, master js/mechanism.js:223-352) | amb-73m | fixed |
| Mechanism | MAX POWER/EFF/STALL were driving modes; STALL math | amb-8gx | accepted as is |
| Mechanism | Results required mass + goal | amb-unu | fixed |
| Startup | dt/tmax inputs, red "current limited" overlay, red timeout segment | amb-87j (P3) | open |
| Drivetrain | 3-stage ratio inputs g1a:g1b..g3a:g3b + Overall (master drivetrain.html:138-159) | amb-e1k (P2) | open |
| Drivetrain | Ratio graph lost Free Speed + Push Current curves (master js/drivetrain.js:311-350) | amb-abj (P2) | open |
| Motor curves | Stock motor specs hidden unless Custom (src/js/ui/motor_curves.js:67-92,138) | amb-5h6 (P3) | open |
| Gearbox options | >50 "others" per ratio unreachable (`OTHERS_SHOWN = 50`) | amb-osz (P3) | open |
| All pages | FIRST Updates Now footer logo link removed (c58fb3c facelift) | amb-7vk (P4) | open, confirm intent |

Preserved (per reviewers): projectile, pneumatics, reduction_swap, planetary, chain_belt, lead_screw (JS byte-identical), beam_bend, ref JSON data, docs files, shared header buttons. Gearbox options axle-bore check now uses bore/2 (radius) — code comment says deliberate; old links can differ (not yet named in a commit).

Other review notes (mechanism agent): Startup `time_to_target` field moved into a check line; Startup simulation-ratio field merged into `rat`; "Example Uses" text became preset blurbs; home page "Mechanism Startup" tile merged (intentional).

### Old reverse-ratio formulas (master js/mechanism.js:107-183), reproduced in solveMechanismRatio

| Field | Ratio formula (wf, Ts, If, Is scaled by volt/12; Ts × eff × n; If, Is × n) |
|---|---|
| rot_f | wf / ω |
| lin_f | wf·r / v |
| rot_l | wf/(2ω)·(1+√(1−4·(r·load/Ts)·(ω/wf))) |
| lin_l | same with ω = v/r |
| current | r·load/(Ts/(Is−If)) / (n·I − If) |
| st_load | r·F / Ts (new: r·F / maxMotorTorque, i.e. current-limited) |
| st_volt | r·load / (Ts·V_stall/volt) |

### STALL math comparison (explained to user)

| Case | Old STALL ratio | New STALL ratio |
|---|---|---|
| Limit blank or ≥ stall current | r·load/Ts | same |
| Limit below stall current | r·load/Ts | r·load / (Ts·(n·I_lim − I_free)/(I_stall − I_free)) |
| Example: 1× NEO 1.1 (105 A stall, 1.8 A free), 40 A | 1× | ≈2.7× (motor gives 37 % of stall torque) |

### Browser measurements

| Test | Result |
|---|---|
| STALL ratio vs limit (arm default) | 20 A → 69:1, 40 A → 32:1, 80 A → 16:1, blank → 3.3:1 |
| Reverse ratio walk (arm default, start 92:1) | rot_f=1 → 101; load×2 kept rot_f=1; rot_l=0.5 → 195; load×1.5 → 192; rot_l=1000 → red + check; current=30 → 132; st_load=40 → 186; rat=50 clears driver |
| After fmtR rounding | rot_f=1 → 101:1; rot_f=7 → 14:1 (rot_l 5.51) |
| Reopen v2 link `rot_l=0.5` | 198.802 (pre-rounding); with `mot_num=2` → 200.502; custom preset `load=5` → 200.046 |
| Old v1 links compared (`rat=15`, `rat=15&load=10`, `rot_f=2`, `lin_l=3&load=20`, `current=25`, `st_volt=6&rat=10`, `st_load=80`) | all identical to master |
| Time graph size | original 504-527 × 252-263 px; detail graphs 533 × 333 px each at 1280 px window |
| Partial mode (mass blank) | cards hidden, details auto-open, kA row dropped, checks = hold + current only; rot_f=2 still drives (rat 51) |
| Helper weight hints | filled 0/0; one blank 0/0; both blank unknown/unknown; refill 0/0 |

### Link check history (test/link_compat.js, served from scratchpad `lc/` with `old` = master worktree, `new` = junction to repo)

| Run | Mechanism | Startup | Drivetrain |
|---|---|---|---|
| After xr8 (before revert of v3) | 0 diffs | 28: maxI ""→60, tmax, min/max-ratio | 25: sprint_time |
| After reverse ratio | 0 diffs (full suite) | not rerun | not rerun |
| Final (after b0767fa) | 0 diffs | same 28 known | same 25 known |

Sample drivetrain diffs (old → new sprint_time s): g1b 2.6→1.94, motor 3.29→2.26, mot_num 2.4→1.90, eff 4→1.91, vrest 2.36→1.72, resistance 2.72→2.06, ilim 4→"" , vramp 3.63→"".

### Commits this session (all pushed to origin/refactor)

| Hash | Summary |
|---|---|
| e415501 | Reverse ratio from details fields; blank current limit = unlimited [amb-zq2, amb-xr8] |
| 092d10c | Speed/current/stall voltage/efficiency graphs at every ratio [amb-73m] |
| 3059b5f | Results without weight or goal; hide loaded values with no load [amb-unu] |
| 6ecf010 | Input hints for blank weights and optional helper inputs |
| b0767fa | Save links while typing (all pages); dotted legend lines; blank goal stays blank |

### Per-page reviewer notes (detail behind the beads)

**Mechanism / Startup (agent 1):**
- Old `mechanism.html:136-224`: every result field doubled as an input with a `name=driving` radio; `update_vals` (old js/mechanism.js:107-183) solved the ratio. Invalid (NaN or ≤ 0) turned the driving field red and blanked the rest (old js:175-182, 186-201).
- Old ratio graph `canvas#graph` plotted free speed, loaded speed, current, stall voltage, efficiency vs ratio on a log axis; `gr-min`/`gr-max` defaulted to the max-power and max-efficiency ratios (`calculateMechanismGraphLimits` still exists, still unused).
- Old Startup `startup.html:182-191` had `dt` (ms) and `tmax` (s) inputs; now hidden (`src/pages/mechanism.html:49-50`) with `A.autoMaxTime`.
- Old Startup `time_to_target` field → now the "Reaches the goal in X s" check.
- Old js/startup.js:406 red dashed "current limited" overlay → now flat limit line + info check; js/startup.js:279 red segment for timed-out ratios → now a gap.
- Example Uses text (old mechanism.html:239-255, startup.html:227-244) → preset cards/blurbs; some guidance (use 10 V for endgame) only partly kept in tooltips.

**Drivetrain / Projectile / Pneumatics (agent 2):**
- Drivetrain old multi-stage inputs: `g1a:g1b`, `g2a:g2b`, `g3a:g3b`, blank = 1:1, read-only `total_ratio`; old links folded at `src/js/ui/drivetrain.js:22` into `#rat`.
- Drivetrain old `#ratios` chart: Sprint Time, Free Speed, Push Current vs ratio + dashed red current ratio (old js/drivetrain.js:311-350, curves at 135/141/148). New: sprint time + recommended band + "Your ratio" (`src/js/ui/drivetrain.js:211-217`).
- Projectile: old Reynolds/avg-velocity helper was already commented out; arrows for rising/falling became buttons (`src/pages/projectile.html:115-116`); "ENTER VALID INPUTS" became specific messages. Nothing lost.
- Pneumatics: cylinder rows built in JS (`src/js/ui/pneumatics.js:11-56`) with the same fields; tanks/compressor/ptrig/pcut/p0 unchanged; graph adds an "enough air" line. Nothing lost.

**Gearbox / Reduction swap / Planetary / Chain-belt (agent 3):**
- Gearbox: old listed every match (old js/gearbox_options.js:173-193); new one row per ratio, "+N" others capped at `OTHERS_SHOWN = 50` (new js:164, 222-224); 10-at-a-time "Show more ratios" paging loses nothing. Axle-bore clearance now bore/2 (new js:145-147 vs old 144-147). Containers `gear2`+`gear3` → `gear23`, spacing blocks merged; every input still present.
- Reduction swap: all inputs/outputs kept, adds C-C deviation column, odd-link flagging, 3 warnings; search moved to `src/js/math/reduction_swap_math.js`.
- Planetary: identical except paths, ratio box `readonly` instead of `disabled`.
- Chain-belt: all kept; Custom pitch now converts correctly; 2 warnings added.

**Lead screw / Beam bend / Motor curves / Index / shared (agent 4):**
- `fun-logo` footer link (`<a href="https://firstupdatesnow.com/" class="fun-logo">`) gone from every page; removed in c58fb3c; `src/img/fun_logo.jpg` still present; old calculators.js had an Electron click handler for it.
- Motor curves: stock motor specs wrapped in `div.motor-specs`, hidden unless Custom (values still used).
- Index: "Mechanism Startup" tile merged into "Mechanism Calculator"; `startup.html` redirects to `mechanism.html#startup` keeping the query.
- Shared calculators.js: DOCS, IMPERIAL/METRIC, COPY LINK, RESET, tooltips, title check, unit conversion, link load/save all kept; `header_menu.js` only adds the phone ☰ menu. `ref/materials.json`, `ref/motors.json` same data.

### Browser test procedure used (copy for next session)

```js
// 1. force fresh copies (Chrome kept serving old JS/HTML from http.server)
await Promise.all([location.pathname, ...[...document.scripts, ...document.querySelectorAll("link[rel=stylesheet]")]
  .map(x => x.src || x.href).filter(Boolean)].map(u => fetch(u, { cache: "reload" })));
setTimeout(() => location.replace(location.pathname), 50);
// 2. link check on http://localhost:8125/ (serving scratchpad lc/ with old/ + new/)
(0, eval)(await fetch("/new/test/link_compat.js").then(r => r.text()));
linkCompat.suite("mechanism.html", "src/pages/mechanism.html", ["total-ratio", "gr-min", "gr-max"], "&rat=15").then(x => window.lcDone = x);
// poll window.lcDone in ≤28 s waits; report only field names (full URLs get blocked)
```

- Compat folder: `C:\Users\Ari\AppData\Local\Temp\claude\s\228409947896\scratchpad\lc` (`old` = git worktree of master at 6447f64, `new` = junction to the repo). Serve with `python -m http.server 8125 --directory <lc>` (detached `Start-Process`, stop by PID afterwards).
- Real keyboard tests matter: scripted `.trigger("change")` hid the reload bug that real typing (no blur) showed.

## Code Analysis

- `src/js/math/mechanism_math.js`: `maxMotorTorque(state)` = `min(Ts, Ts/(Is−If)·max(0, currentLimit−If))` (currentLimit total amps; Infinity/undefined = no limit). `calculateMechanismValues(state, ratio)` returns `[rotF, linF, stallLoad, rotL, linL, current, stallVolt, eff]`; `solveMechanismRatio(state, key, value)` returns NaN unless `value > 0` and result finite > 0. Exported on `window.MechanismMath` and `module.exports`.
- `src/js/ui/mechanism.js` recompute flow: motor-spec check → radius/volt/eff check (`showMessage`) → `missing`/`partial` → build `p` (sim) and `ss` (steady state, voltage-scaled) → `last = {ss, radius, load, limit}` → zero-load hiding → recommendation (skipped when partial) → driver solve → ratio checks → details table (skip driver id) → feedforward → graphs (`drawRatioGraph`+`drawSimGraph` when full; else `drawRatioDetails(range)`).
- Globals in the IIFE: `DRIVES` array, `driver`, `dropLinkParams(keys)`, `stopDriving()`, `wasPartial`, `graphData`, `detailCharts`, `legendLine`, `legendLines`, `logTick`.
- `syncTarget(kind, from)` converts rot↔lin goals using radius; now blank→blank.
- `applyHelper()` recomputes radius/mass/load from helper fields via `setHidden` (triggers change → link writes). Helper presets hide `#direct` (radius/mass/load inputs).
- `src/js/ui/calculators.js`: `LINK_VERSION = "2"`, `isLegacyLink = linkVersion < 2`, `url_query()` loads (v1 skips blanks), `url_query_set()` writes (now on input+change).
- `startup_math.js` handles `ilim = Infinity` fine (`Math.min(|i|, Infinity)`).
- Legacy defaults for v1 links (mechanism.js top): Ratio page radius 1 in (if no radius/preset in link), `maxI` blank for Ratio links, 60 for Startup links (`#startup` hash). Re-triggered after `url_query` so they're written into the link.
- MAX buttons: `#max_power`, `#stall` disabled unless `load > 0`; `#max_eff` also needs `ss.If > 0`. Formulas: MAX POWER `2·load·r/Ts`, MAX EFF `r·load/Ts·(1+√(Is/If))`, STALL `r·load/maxMotorTorque(ss)`.
- Roller preset (`steadyOnly`): no sweep, `steadyRecommendation` via `A.ratioForSpeed`; `relabel` hides `.graph-el` for roller; detail graphs now drawn with ratio/5..×5.
- Arm preset: `#load` and `#mass` derive from helper fields; a link's direct `mass=` is overwritten on load by `applyHelper` (only reachable by scripts, since `#direct` is hidden).

Key snippets:

```js
// mechanism.js — driver
const DRIVES = ["rot_f", "lin_f", "st_load", "rot_l", "lin_l", "current", "st_volt"];
let driver = isLegacyLink ? null : DRIVES.find(k => initialParams.get(k)) || null;
let followRecommendation = !initialParams.get("rat") && !driver;
// recompute
const r = MechanismMath.solveMechanismRatio(ss, driver, fullVal(`#${driver}`) * (driver === "st_load" ? num("#st_load-u") : 1));
if (r > 0) { $("#rat").val(fmtR(r)); url_query_set.call($("#rat")[0]); }  // no change event: would loop recompute
```

```js
// mechanism.js — partial mode
const missing = [!(mass > 0) && "weight", !(target.value > 0) && "goal"].filter(Boolean);
const partial = missing.length > 0;
$("#graph-ratio, #graph-sim, #ff").toggle(!partial);
if (partial && !wasPartial) $("#details").prop("open", true);  // its toggle event redraws
```

## Files Changed

### Source code
- `src/js/math/mechanism_math.js` — `solveMechanismRatio` added + exported.
- `src/js/math/mechanism_advice.js` — `currentCheck` handles infinite limit.
- `src/js/math/mechanism_presets.js` — optional helper fields default `""` (assist ×3, iMoi) + comment.
- `src/js/ui/mechanism.js` — driver logic, unlimited limit, legacy v1 Ratio `maxI` blank, partial mode, zero-load hiding, detail graphs + legend helpers, helper weight hints, syncTarget blank.
- `src/js/ui/calculators.js` — `url_query_set` on `"input change"`.
- `src/pages/mechanism.html` — editable details fields, ⓘ tooltips, "At every gear ratio" section with 4 canvases, placeholders ("unlimited", "unknown", "0").
- `src/css/mechanism.css` — driving/invalid outlines, `#ratio-details` flex-wrap layout, subtitle/notes styles, crosshair cursor, `div.answer-main` flex basis.

### Tests
- `test/mechanism_math.test.js` — round-trip solver test; Infinity limit case.
- `test/mechanism_advice.test.js` — `currentCheck(300, Infinity)`.

### Config / memory
- beads memory `link-version-stays-2`.

## User Feedback & Preferences

- "take zq2. review all calculators updated to see if other functionality has been removed" — wanted a full audit, not just the one feature.
- "put it back so if no current limit is set then then the default is unlimited. text hint should say unlimited instead of 40. keep default value 40A"
- "keep link prefix 2 (never released)" and "record memory to keep links version 2 (won't be released) until i say so"
- "make sure if a value is entered for current limit it is respected when calculating stall"
- "move tooltips to seperate info button like rest of document"; "round ratio same as rest"
- "fine that the buttons set once not permanent"; "keep current-limited stall, close 8gx"
- Graph layout went through three rounds: wanted a show-details button and bigger graph → "put the ratio-time graph back to original size. keep the others as they are" → "split into two cards… put the other graphs under show me the details" → "put a vertical space and subtitle before the graphs. put relevant details (like clicking to set ratio) there".
- "if mass or goal not set, don't show things that cant be calculated. show current warning to fill in missing inputs. auto-show show me the details"
- "build it from gears gets displaced. hide feedforward. dont show loaded values when load is zero"
- "add 'unknown' hint for blank inputs"; "use 'unknown' hint for helper weights"; "hint unknown if both, 0 if one"; "0 hint for coutnerbalance (and other inputs that could be not used). make those blank by default instead of filling in zero"
- Bug reports: "gear ratio graphs' legend dotted lines aren't shown right. mouseover tooltips dont work"; "blank stop distance (maybe speed, etc) is reset to default on page reload"
- "restart the test server" (keep 8124 server running detached).
- Process: user commits in small steps ("commit") and wants the link check before handoff ("run full check then commit and handoff").

## Where We're Going

1. Ask the user about the unreproduced tooltip report (which graph/where). Possibly they want all values at a ratio in one tooltip (motion-graph style `mode: "index"`), which would need the flat limit/battery lines to share the series' x values.
2. Update `src/docs/mechanism.tex` for this session's changes (reverse ratio, blank limit = unlimited, detail graphs, weight/goal optional) and rebuild the PDF + `all_docs.pdf` (beads memory `all-docs-rebuild`: `cd src/docs && latexmk -pdf all_docs.tex && latexmk -c all_docs.tex`).
3. Drivetrain losses: amb-e1k (multi-stage ratio inputs) and amb-abj (free speed / push current curves vs ratio) — P2.
4. amb-87j Startup (dt/tmax, current-limited overlay, red timeout segment), amb-5h6 motor_curves stock specs, amb-osz gearbox >50 others — P3.
5. amb-7vk: confirm with user whether the FIRST Updates Now footer link removal was intentional.
6. Name the gearbox_options axle-bore radius change in a commit message (deliberate calc change per code comment) if not already.

## Risks & Blockers

- `calculators.js` now writes links on every keystroke on all pages — not regression-tested on non-mechanism pages beyond the link check (which only tests loading).
- Browser cache: testing needs forced reload of every asset; deployed site relies on Netlify revalidation.
- Chrome extension disconnects after account switches; query strings in tool output get blocked.
- Detail-graph tooltip complaint not reproduced.

## Open Questions

- What did the user see when tooltips "don't work"?
- Should `mechanism.tex` describe blank-limit semantics and the reverse-ratio fields?
- Is the footer logo removal intended (amb-7vk)?

## Quick Start for Next Session

```bash
bd ready
bd show amb-e1k amb-abj amb-87j amb-5h6 amb-osz amb-7vk
bd memories link-version

# Key files
src/js/ui/mechanism.js
src/js/math/mechanism_math.js
src/pages/mechanism.html
src/js/ui/calculators.js
test/link_compat.js

# Verify
for f in test/*.test.js; do node $f >/dev/null || echo FAIL $f; done
# Browser link check: serve scratchpad lc/ (old=master worktree, new=junction) on 8125, run test/link_compat.js suites

# Next action
Ask the user about the tooltip report, then pick up amb-e1k / amb-abj (drivetrain).
```

## Session Closed
**Closed at:** 2026-12-22 20:03
**Commit:** the `session: lost-functionality-review` commit that includes this note
**Session status:** Handed off to next session
