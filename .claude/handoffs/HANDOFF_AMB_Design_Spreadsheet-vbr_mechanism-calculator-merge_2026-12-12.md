# Merged Mechanism Ratio + Mechanism Startup into one guided, student-friendly "Mechanism Calculator" page

**Date:** 2026-12-12
**Status:** COMPLETED (implementation + review fixes done; NOT committed — awaiting user's go-ahead)
**Bead(s):** AMB_Design_Spreadsheet-vbr (epic), .1–.5 closed, .6 open (deferred minors)
**Epic:** Combined Mechanism Calculator (merge Ratio + Startup)
**Chain:** `AMB_Design_Spreadsheet-vbr` seq `1`
**Parent:** `none — first in chain`
**Prior chain:** none — first in chain

---

## Reference Documents

- `docs/superpowers/specs/2026-12-12-mechanism-calculator-merge-design.md` — approved design (intent, goals, anti-goals, preset table, rules, compatibility)
- `docs/superpowers/plans/2026-12-12-mechanism-calculator-merge.md` — 5-task implementation plan (copy in `.claude/plans/`)
- `CLAUDE.md` (project) — beads workflow, **conservative profile: no git commit/push unless the user explicitly asks**
- `C:\Users\Ari\.claude\CLAUDE.md` (global) — token-frugal, handoffs via this skill into `.claude/handoffs`, plans copied to `.claude/plans/`, secrets never in git
- Execution ledger (scratch copy, workspace deleted): `C:\Users\Ari\AppData\Local\Temp\claude\s\214487698546\scratchpad\ledger.md`

## The Goal

The AMB Robotics Calculator (ambcalc.com; static site also packaged as an Electron app) had two separate pages, Mechanism Ratio and Mechanism Startup, that required someone to explain them. The user wanted the site "more user friendly for students who don't have a solid grasp of the physics" and "more self-explanatory", explicitly suggesting combining the two pages. The end state: a student picks *what they're building* (arm, elevator, flywheel, climber, intake, custom), picks the motor, and immediately sees a recommended gear ratio with plain-language ✓/⚠/✗ checks, with all the expert numbers still available behind a "Show me the details" toggle. Old shared links must keep working.

## Where We Are

- `mechanism.html` fully rewritten as the combined page: 4 numbered steps (1 What are you building? → 2 What's driving it? → 3 Tell us about it → 4 Your gear ratio), two graph panels, and a `<details id="details">` with the old output table.
- Preset cards are generated from `js/mechanism_presets.js` into `div#presets`; the selected key is stored in hidden `input#preset` so it round-trips through the URL.
- Field labels/hints (`#radius-label`, `#radius-hint`, `#mass-label`, ...) are relabeled per preset; every visible field has a `<small class="hint">` so no hover is needed.
- Voltage, gearbox efficiency and motor constants moved into `<details id="advanced">`.
- Timestep (`#dt`) and Max Time (`#tmax`) are hidden inputs; max time chosen automatically by `autoMaxTime`.
- `#sim-ratio` kept as hidden input so old Startup links' ratio becomes `#rat`.
- Ratio input `#rat` follows the recommendation until the student types/clicks; a "use recommended" button (`#use-recommended`) restores following.
- Checks list `ul#checks`: time to goal, hold (can it move the load), current vs limit (hidden when hold is "bad"), plus an info line about current limiting at start.
- Ratio-vs-time graph (log x, click to set ratio, green band = recommended, y zoomed to 4× fastest time).
- Motion graph: position (left axis), speed (own right axis `yv` in position mode), goal line, current per motor (`y2`), acceleration hidden by default (`y3`).
- Details: free/loaded rotational+linear speed, current per motor, stall load, stall voltage, motor efficiency, MAX POWER / MAX EFFICIENCY / STALL buttons, graph ratio range `#min-ratio`/`#max-ratio`.
- Ratio tester (gear stack gA1..gB4 → `#total-ratio`, click to use) is inside `<details id="ratio-tester">` in step 4.
- `startup.html` replaced by a JS redirect to `mechanism.html` + query string + `#startup` hash.
- `index.html`: the two cards replaced by one "Mechanism Calculator" card (img/robotic.png).
- `js/startup.js` and `css/starup.css` deleted (to Recycle Bin via trash hook).
- New pure modules with node tests: `js/startup_math.js`, `js/mechanism_advice.js`, `js/mechanism_presets.js`.
- `npm test` now runs 4 test files; **22 `ok` lines, all passing** (plus mechanism_math's "all tests passed").
- Browser-verified (python http.server on :8123 via `.claude/launch.json` "static"): all 6 presets produce a recommendation + checks with 0 NaN inputs; Imperial→Metric preserves physical values; heavy load shows "No gear ratio … works"; copy-link restore; lead_screw link; old startup link redirect; graph click; no console errors.
- Final whole-change review done by a fresh Opus reviewer: 0 Critical, 2 Important, 6 Minor; both Importants + 2 re-graded Minors fixed and re-verified.
- Nothing committed. Branch `refactor` (not master). Diff: 8 tracked files changed (+670 / −1455) plus 6 new files.

## What We Tried (Chronological)

1. **Brainstorming / discovery** — Read README, index.html, mechanism.html, startup.html, mechanism_math.js. Found: both pages duplicate the motor + radius/load/efficiency inputs and link via "COPY TO…" buttons; Ratio page's eight outputs double as inputs selected by tiny "driving" radio buttons (`*-c` ids) — judged the least self-explanatory part; Startup exposes Timestep/Max Time sim internals (with a hack setting tmax 0.001→3 after 100 ms); help lives in a collapsed "Example Uses" at bottom and tooltips with 500 ms delay.
2. **Proposed design** (guided single page with preset cards) — user said "run with it".
3. **Design doc** written with three approaches: guided single page (chosen), step-by-step wizard (rejected: slow for repeat users, hides cause→effect), keep two pages + presets (rejected: keeps duplicate inputs the user wanted gone). User: "Approve".
4. **Plan** written (5 tasks, beads .1–.5 with deps 2←1, 4←2,3, 5←4). User chose **Native** execution (implement inline, single final reviewer).
5. **Task 1 (TDD)** — test/startup_math.test.js written first (RED: module missing), then `simulateMechanism(p, ratio)` extracted from startup.js `simulate()`; added `reached` flag; 6/6 ok.
6. **Task 2 (TDD)** — advice tests RED → `sweepRatios`, `autoMaxTime`, `holdCheck`, `currentCheck`, `recommendRange`; 8/8 ok.
7. **Task 3 (TDD)** — presets tests RED → presets module; 4/4 ok.
8. **Task 4 UI** — first browser load showed two bugs:
   - Default preset wasn't applied: calculators.js `url_query` fires `input.title` change → `url_query_set` writes `?=` into URL *before* my init's setTimeout, so `location.search` looked non-empty. **Fix:** capture `initialParams`/`hasSavedState` at ready time (keys filtered for non-empty).
   - 🛗 (elevator) and 🪝 (winch) emoji rendered as boxes on Windows 10. **Fix:** ⬆️ and 🔗.
9. **Roller preset gave nonsense** (recommended 355:1, "reaches goal in 0.01 s"). Root cause via node repro: RK4 at dt=1 ms is unstable for a very light mechanism at big ratios (stiff ODE; electrical time constant ~1e-7 s at 355:1), speed overshoots to 190 rad/s while top speed is ~1.8 rad/s. Old Startup page had the same bug (only guarded by "reached within 3 steps = unstable"). **Fix:** abort as not-reached if |v_next| > 1.01 × topSpeed where topSpeed = V/(kB·ratio). Test "unstable stiff sim is not reported as reached" RED→GREEN. Roller now recommends 3.2:1.
   - Rejected alternative: adaptive dt ≤ τ — infeasible (would need ~10^7 steps).
10. **Graph readability** — ratio graph squashed (y axis min 1 s while times ~0.03 s) → zoom y to min(tmax, 4×fastest). Position flat next to speed on same axis → speed gets own right axis in position mode.
11. **Task 5** — redirect, index card, trashed old files; verified old startup link `?by_vel=^&stop-vel-rot=3000&mass=2&sim-ratio=3` lands in velocity mode with rat=3.
12. **Final review fixes** (each reproduced in browser first):
   - I1 old Ratio links without `radius` loaded 24 in (new default) instead of old 1 in → ~24× wrong numbers. Fix: legacy default radius=1 when saved state has no `radius` and no `preset` and didn't come from startup.
   - I2 old Startup links got 40 A limit (new default) instead of old 60 A fallback. Fix: startup.html appends `#startup`; mechanism.js sets maxI=60 when from startup and no `maxI` param.
   - Both legacy defaults re-triggered after url_query so they get written into the URL (hash is lost on replaceState).
   - Initial I1 fix also hit new-style test links (`?preset=arm&rat=900` got radius 1) → excluded URLs containing `preset`.
   - M2 (re-graded Important) user's chosen ratio was judged against the graph's auto tmax (e.g. 1 s) so a bigger-but-valid ratio showed ✗ despite hint "a slightly bigger ratio is safer". Fix: chosen ratio simulated with tmax 30 s (`simP`). Arm 600:1 now "✓ Reaches the goal in 1.59 s" while graph tmax=1.
   - M1 (re-graded Important) unmovable load showed "Won't move" AND "Draws about 3136 A per motor while moving". Fix: current check omitted when hold check is "bad".

## Key Decisions

- **Single guided page at `mechanism.html`** (keeps URL); startup.html becomes a redirect — chosen over wizard and over keeping two pages.
- **Element ids from both old pages preserved** — `url_query()` in js/calculators.js restores state purely by element id, so this is what keeps old links working.
- **Removed the "drive any output" radio mode** (`rat-c`, `lin_l-c`, ...). Old links using those fall back to the recommendation (ruling; small cost).
- **Dropped old Ratio page's outputs-vs-ratio graph**; kept Startup's time-vs-ratio graph (now clickable) + motion graph.
- **Two physics conventions kept as-is**: simulation uses unscaled motor constants with kB=12/wf, R=12/(Is−If) and V separately (old Startup); steady-state table scales wf/Ts/If/Is by volt/12 (old Ratio). Not unified — out of scope (spec non-goal: no new physics).
- **Hold check force = min(stall force, current-limited force)** = min(ss.Ts·r/radius, kT·(limit·n − If)·r/radius) — otherwise sim says "won't move" while check says OK.
- **Thresholds** (from spec): hold ≥1.5× ok, 1–1.5 warn, <1 bad; recommended band = time ≤ 1.10× fastest AND hold not bad.
- **autoMaxTime**: doubling from 1 s until any ratio reaches target (20-step sweep), returns clamp(3×fastest, 1, 30). Ruling vs spec's looser wording.
- **Emoji icons instead of img/*.png** for preset cards (existing PNGs not mechanism-specific).
- **No commits** throughout — conservative profile; plan "commit" steps were treated as "stage and report".
- Followed **Native** execution with one fresh Opus reviewer at end.
- **Ratio follows recommendation** until the student types (`input` event), clicks the graph, uses the gear tester, or presses a MAX button; a preset click or "use recommended" re-enables it. URLs with `rat` start in "not following" mode.
- **Debounced recompute (30 ms)** because url_query fires a change per restored param and each recompute runs autoMaxTime (≤5×21 sims) + a 61-ratio sweep.
- **Radius change keeps the preset's thinking unit**: linear presets (elevator, winch, roller) keep the travel distance and recompute the angle; rotational ones keep the angle.
- **Legacy defaults detection**: `#startup` hash from the redirect marks old Startup links; absence of both `radius` and `preset` marks old Ratio links.
- Reviewer's "Declined to judge" (accepted as-is): emoji icons, dropped `*-c` links, constant arm load / point-mass inertia (pre-existing), chart styling, docs PDF fit, stale Electron `out/`.

## Evidence & Data

### Test suite (npm test)

| File | Tests | Result |
|---|---|---|
| test/mechanism_math.test.js | (pre-existing) | all tests passed |
| test/startup_math.test.js | 7 | 7 ok |
| test/mechanism_advice.test.js | 8 | 8 ok |
| test/mechanism_presets.test.js | 4 | 4 ok |
| **Total "ok" lines** | | **22** (after review fixes) |

startup_math tests: load too high → Infinity; arm reaches 90° in (0.05, 3) s; limit 120 A not slower than 40 A; velocity target stops at ≥300 rad/s; Stopped type ends with |v| < 20% of peak; zero mass → not reached, finite t; unstable stiff roller at 355:1 → Infinity.
advice tests: holdCheck(150,100)=ok, (120,100)=warn, (90,100)=bad, (150,0)=ok; currentCheck(30,40)=ok, (50,40)=warn; recommendRange on [10:1s,20:0.5,30:0.54,40:0.7] → {best 20,min 20,max 30}; with holdOk r≥30 → {30,30,30}; all Infinity → null; sweepRatios(1,1000,30) length 31 inclusive; autoMaxTime in [1,30]; load 1e7 → 30.

### Per-preset browser results (Kraken X60 default, first in ref/motors.json: [6065 rpm, 7.16 Nm, 2 A, 374.4 A])

| Preset | Recommendation | Checks (at recommended) |
|---|---|---|
| Arm | ~79:1 (71–112) | ✓ 0.30 s; ✓ push 2.6× load; ✓ ~17 A/motor < 40 A; ℹ current-limited first 0.18 s |
| Elevator | ~5:1 (4.5–7.1) | ✓ 0.57 s; ✓; ✓ ~22 A; ℹ |
| Flywheel | ~1.4:1 | ✓ 1.60 s; ✓ "Nothing to push against"; ✓ ~2 A; ℹ |
| Winch | ~16:1 (14–18) | ✓ 1.71 s; ⚠ barely moves; ✓ ~33 A; ℹ |
| Roller (before fix) | ~355:1 (355–1000) — WRONG | ✓ 0.01 s (bogus) |
| Roller (after fix) | ~3.2:1 | ✓ 0.01 s |
| Custom | ~251:1 (224–282) | ✓ 0.74 s; ⚠ barely; ✓ ~33 A; ℹ |

### Roller instability repro (node, p: wf 6000 rpm, Ts 6.38, If 2, Is 366, 12 V, 40 A, r 0.0254 m, m 0.227 kg, load 4.448 N, vel target 180 rad/s, dt 1 ms, tmax 1)

| ratio | reached | steps | t_end | v_end (rad/s) | timeToTarget |
|---|---|---|---|---|---|
| 2 | true | 23 | 0.022 | 183.4 | 0.022 |
| 3 | true | 15 | 0.014 | 180.4 | 0.014 |
| 3.4 | true | 15 | 0.014 | 181.8 | 0.014 |
| 10 | false | 1001 | 1.000 | 47.7 | Infinity |
| 355 | true (BUG) | 12 | 0.011 | 190.0 | 0.011 |

Top speed at 355:1 ≈ 1.8 rad/s → 190 rad/s is impossible → instability.

### Final review re-grading

| ID | Reviewer grade | My grade | Outcome |
|---|---|---|---|
| I1 old Ratio links radius 24 vs 1 in | Important | Important | fixed (repro radius=24 → 1) |
| I2 old Startup links 40 vs 60 A | Important | Important | fixed (repro 40 → 60) |
| M1 contradictory checks when load unmovable | Minor | Important | fixed |
| M2 chosen ratio judged against graph tmax | Minor | Important | fixed (arm 600:1 → ✓ 1.59 s) |
| M3 old-link `dt` makes recompute heavy | Minor | Minor | deferred (bead .6) |
| M4 MAX buttons silent at load 0 / If 0 | Minor | Minor | deferred |
| M5 stale `rat` in URL after "use recommended" | Minor | Minor | deferred |
| M6 overhauling (negative net) loads trip top-speed abort | Minor | Minor | deferred |

### Preset defaults as shipped (js/mechanism_presets.js)

| Preset | Icon | Radius | Mass | Load | Target | Volt |
|---|---|---|---|---|---|---|
| arm | 🦾 | 18 in | 8 lb | 10 lb | 90° (pos, rot) | 12 |
| elevator | ⬆️ | 1 in | 15 lb | 15 lb | 48 in (pos, lin) | 12 |
| flywheel | 🌀 | 2 in | 3 lb | 0 lb | 4000 rpm (vel, rot) | 12 |
| winch | 🔗 | 0.5 in | 154 lb | 154 lb | 24 in (pos, lin) | 10 |
| roller | 🔄 | 1 in | 0.5 lb | 1 lb | 15 ft/s (vel, lin) | 12 |
| custom | ⚙️ | 24 in | 10 lb | 50 lb | 90° (pos, rot) | 12 |

Spec pinned only the targets, winch load 154 lb / 10 V, and custom = old Startup defaults; the rest are my picks.

### Old page fields → merged page

| Old (page) | Merged page | Notes |
|---|---|---|
| motor, mot_wf/ts/if/is, mot_num, volt (both) | same ids | volt + constants under Advanced |
| gbx_eff "Efficiency" (both) | same id | under Advanced, renamed "Gearbox efficiency" |
| maxI (Startup, blank→60) | same id, default 40 | old startup links get 60 (fix I2) |
| radius (Ratio default 1, Startup 24) | same id, default 24 | old Ratio links get 1 (fix I1) |
| mass, load, *-u selects | same ids | labels change per preset |
| by_pos/by_vel, stop-pos/vel-rot/lin(+u), stop-type | same ids | option values "At Speed"/"Stopped" kept, labels friendlier |
| dt, tmax (Startup) | hidden inputs | tmax overwritten by autoMaxTime |
| sim-ratio, time_to_target (Startup) | sim-ratio hidden → copied to rat; time_to_target removed | |
| rat (Ratio) | same id, main ratio input | |
| rot_f, rot_l, lin_f, lin_l, current, st_load, st_volt, eff (Ratio, editable) | same ids, readonly in details | "driving" radios `*-c` removed |
| max_power, max_eff, stall (Ratio radio buttons) | plain buttons in details | set rat |
| gA1..gB4, total-ratio (Ratio) | same ids in step 4 `<details>` | |
| min-ratio, max-ratio (Startup) | same ids in details | |
| gr-min, gr-max, graph (Ratio) | removed | |
| COPY TO … buttons (both) | removed | |

### Browser verification URLs used (server: python -m http.server 8123)

| URL | Expected / observed |
|---|---|
| /mechanism.html | arm applied, rec 79:1, 4 checks, no console errors |
| /mechanism.html?…preset=elevator…&rat=12 (copied link) | elevator selected, values + rat 12 restored, no re-apply of defaults |
| /mechanism.html?gbx_eff=85&radius-u=0.0254&radius=0.5 (lead screw) | eff 85, radius 0.5, no preset |
| /startup.html?by_vel=%5E&stop-vel-rot=3000&mass=2&sim-ratio=3 | redirects; velocity mode; rpm 3000; mass 2; rat 3 |
| /mechanism.html?load=20&rat=30 (old Ratio) | radius 1 (was 24 before fix) |
| /startup.html?mass=5 | maxI 60 (was 40 before fix) |
| /mechanism.html?preset=arm&radius=18&mass=8&load=10&rat=600 | ✓ 1.59 s with graph tmax 1 |
| /mechanism.html?preset=arm&load=1000&rat=50 | ✗ goal, ✗ won't move, no current line |
| /index.html | single "Mechanism Calculator" card |

### Execution ledger rulings (verbatim intent)

- Task 1: added `reached` flag; timeToTarget keeps old "≤3 steps = unstable" rule — cost: 1 dt difference vs old page.
- Task 2: autoMaxTime returns clamp(3×fastest, 1, 30).
- Task 3: added massHint/loadHint fields; emoji icons; stopType values are the page's "At Speed"/"Stopped".
- Task 4: hold check uses min(stall, current-limited force); dropped outputs-vs-ratio graph and driving radios; sim aborts on top-speed overshoot; graph y zoom 4× fastest + separate speed axis.
- Final: fixes verified by browser repro rather than unit tests (no DOM test harness).

### Other measurements
- advice test suite runtime ~0.115 s.
- Metric switch on elevator: "1 inch, 48 inch, rat 5" → "25.4 mm, 1.219 meter, rat 5".
- Heavy load (5000 in metric N / 1000 lb arm) → "No gear ratio between 1:1 and 1000:1 works…", checks bad,bad,(warn → removed after M1 fix).
- Lead screw link `?gbx_eff=85&radius-u=0.0254&radius=0.5` → eff 85, radius 0.5, no preset, blurb "Pick the closest match…", rec 8.9:1.
- git diff --stat: 8 files changed, 670 insertions(+), 1455 deletions(-).

## Code Analysis

- `js/startup_math.js`
  - `simulateMechanism(p, ratio) -> {t, x, v, a, current, limited, reached}`; `p = {wf rad/s, Ts Nm, If A, Is A (scaled by motor count; Ts by efficiency), voltage, currentLimit A total, radius m, mass kg, load N, target {type "pos"|"vel", value rad|rad/s}, stopType "At Speed"|"Stopped", dt s, tmax s}`.
  - Early return (not reached) if MoI ≤ 0, dt ≤ 0, or kT·ilim·ratio ≤ load torque.
  - RK4 on velocity; current clamped to ±ilim; "Stopped" mode reverses V once x ≥ stopDist and ends when v < 0.
  - Instability guard: break (not reached) if |vNext| > 1.01·V/(kB·ratio).
  - `timeToTarget(result, p)` → last t if reached and t > 3·dt, else Infinity.
  - Exports `window.StartupMath` / `module.exports`. Header comment still says stopType "Full Speed" — the page uses "At Speed" (only "Stopped" is checked).
- `js/mechanism_advice.js` — `sweepRatios(p,min,max,steps=40)` geometric inclusive; `autoMaxTime(p,min,max)`; `holdCheck(stallLoad,load)`; `currentCheck(amps,limit)`; `recommendRange(sweep, holdOkFn)`. Constants MAX_TIME_CAP=30, RECOMMEND_TOLERANCE=1.10. Requires startup_math via `require` in node, `window.StartupMath` in browser.
- `js/mechanism_presets.js` — keys arm, elevator, flywheel, winch, roller, custom; fields name, icon, blurb, radius/mass/load Label+Hint, target {type, unitKind "rot"|"lin", value, unit}, defaults {radius, radiusUnit, mass, massUnit, load, loadUnit, volt?}. Unit values = page `<select>` option values (inch 0.0254, lbs-mass 0.4535, lbs-force 4.448, deg 0.01745, rpm 0.10472, ft/s 0.3048).
- `js/mechanism.js` structure: initialParams/hasSavedState + legacyDefaults (before url_query) → preset cards/relabel/applyPreset → motor select + motors.json load (re-applies `motor` from URL since url_query can run before options exist) → goal visibility + syncTarget (rot↔lin via radius; on radius change keeps preset's unitKind) → ratio input/tester/MAX buttons → `$("main").on("change","input, select", schedule)` (30 ms debounce) → `recompute()` → `drawRatioGraph`, `drawSimGraph` → init setTimeout (applyPreset("arm") when no saved state).
- `recompute()` guards: motor specs (wf, Ts > 0, Is > If ≥ 0) and radius/mass/target/volt/eff > 0, else message. maxI blank → 60 A.
- Calculators.js gotchas: `update_units` converts the paired input when a `*-u` select changes and stores `data("full-val")`; `url_query` restores by id and binds `url_query_set` to every input/select change; `url_query_set` uses `history.replaceState("?"+params)` which drops the hash.
- Chart.js is v3.9.1: object `{x,y}` datasets on linear/logarithmic x; `onClick(e,_,chart)` uses `chart.scales.x.getValueForPixel(e.x)`.

## Files Changed

### Source code
- `mechanism.html` — full rewrite as combined guided page (structure described above).
- `js/mechanism.js` — full rewrite: presets, legacy-link defaults, recommendation, checks, graphs.
- `css/mechanism.css` — rewritten: step layout, numbered badges, preset cards, hints, colored check list, details styling.
- `js/startup_math.js` (new) — pure simulation.
- `js/mechanism_advice.js` (new) — sweep/recommendation/checks.
- `js/mechanism_presets.js` (new) — mechanism types.
- `startup.html` — now a redirect (`location.replace("mechanism.html"+search+"#startup")` + noscript link).
- `index.html` — one "Mechanism Calculator" card replaces two.
- Deleted: `js/startup.js`, `css/starup.css`.

### Tests
- `test/startup_math.test.js`, `test/mechanism_advice.test.js`, `test/mechanism_presets.test.js` (new).
- `package.json` — `"test"` runs all four test files chained with `&&`.

### Docs / config
- `docs/superpowers/specs/2026-12-12-mechanism-calculator-merge-design.md`
- `docs/superpowers/plans/2026-12-12-mechanism-calculator-merge.md` (+ copy `.claude/plans/2026-12-12-mechanism-calculator-merge.md`)
- `.claude/launch.json` — "static" preview server: `python -m http.server 8123`.
- Untouched: `out/` (stale Electron build still references old startup.js), `archive/`, `ref/motors.json`, `js/calculators.js`, `js/mechanism_math.js`.

## User Feedback & Preferences (REQUIRED — never omit)

- Original ask: "make the website more user friendly for students who don't have a solid grasp of the physics… right now you need an explanation… more self-explanatory… improve the ux, maybe combining mechanism ratio and mechanism startup."
- Accepted my proposed design whole: "run with it" (no questions answered — user hands over the how).
- Approved the design doc with one word: "Approve".
- Chose "Native (Recommended)" execution — prefers cheaper inline execution.
- Global instructions: limited token budget, be concise, no filler; use /handoff at milestones and save into `.claude/handoffs`; new plan file per plan, copies in `.claude/plans/`.
- Project instructions: use `bd` for all task tracking; conservative profile — don't commit/push unless asked.
- The user clicked in the browser pane at one point during verification (no instruction attached).

## Where We're Going

1. User reviews the page (`python -m http.server 8123`, open `/mechanism.html`) and decides on commit.
2. If approved: commit on branch `refactor` (stage only listed files; exclude `.superpowers/`, consider whether `.claude/launch.json` belongs in git).
3. Optional: address deferred minors (bead AMB_Design_Spreadsheet-vbr.6): clamp hidden dt ≥ 0.5 ms; MAX buttons message at zero load / If=0; clear `rat` from URL on "use recommended"; allow overhauling loads in topSpeed guard (use load sign).
4. Optional: update `docs/mechanism.pdf` (DOCS button) for the redesigned page; rebuild Electron `out/` (still contains old startup.js).
5. Optional: tidy `js/startup_math.js` header comment ("Full Speed" → "At Speed").

## Risks & Blockers

- Page logic (js/mechanism.js) has no automated tests — only browser checks; regressions in URL restore/presets won't be caught by `npm test`.
- Old Ratio links that relied on a "driving" radio (e.g. `lin_l-c=^`) now show the recommended ratio instead of the ratio implied by that field.
- Hash `#startup` is lost after the first URL rewrite; mitigated by writing legacy defaults into the URL.
- Electron `out/` build is stale; packaging must be redone for the desktop app to get the new page.
- Netlify pretty URL `ambcalc.com/startup` should serve startup.html → redirect; not tested on Netlify.

## Open Questions

- Should the two physics conventions (sim vs steady-state voltage scaling) be unified? Left as-is per spec non-goal.
- Is 40 A the right default current limit for new users (old Startup fallback was 60 A)?
- Does the user want `.claude/launch.json` committed?

## Quick Start for Next Session

```bash
# Restore context
bd show AMB_Design_Spreadsheet-vbr
bd show AMB_Design_Spreadsheet-vbr.6

# Reference docs
docs/superpowers/specs/2026-12-12-mechanism-calculator-merge-design.md
docs/superpowers/plans/2026-12-12-mechanism-calculator-merge.md

# Key files to read first
mechanism.html
js/mechanism.js
js/startup_math.js
js/mechanism_advice.js
js/calculators.js   # url_query / update_units behavior

# Verify current state
npm test            # expect 22 "ok" lines + "all tests passed"
python -m http.server 8123   # then open http://localhost:8123/mechanism.html

# Next action
Get the user's go-ahead to commit the working tree on branch `refactor`.
```

## Session Closed
**Closed at:** 2026-12-12
**Commit:** none — project CLAUDE.md (conservative profile) forbids commits without the user's explicit OK; work is uncommitted on branch `refactor`
**Session status:** Handed off to next session
