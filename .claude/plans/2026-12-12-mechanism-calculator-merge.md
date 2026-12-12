# Combined Mechanism Calculator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `mechanism.html` + `startup.html` with one guided page: pick a mechanism type → motor → plain-language verdict on a recommended ratio, with full details behind a toggle.

**Architecture:** Pull the pure physics out of the jQuery files into small testable modules (`startup_math.js`, `mechanism_advice.js`, `mechanism_presets.js`), each exporting to `window.X` and `module.exports` like `js/mechanism_math.js`. Rewrite `mechanism.html`/`js/mechanism.js` as the combined UI using those modules. `startup.html` becomes a redirect.

**Tech Stack:** Static HTML, jQuery, Chart.js, tipso; plain-node tests (`node test/*.test.js`); Electron wrapper (`main.js`) unchanged.

**Spec:** `docs/superpowers/specs/2026-12-12-mechanism-calculator-merge-design.md`

## Global Constraints

- No new dependencies, no build step. Scripts loaded by `<script>` tags.
- Keep element ids from both old pages wherever the element survives (`motor`, `mot_*`, `volt`, `maxI`, `radius`, `mass`, `load`, `gbx_eff`, `stop-*`, `by_pos`, `by_vel`, `stop-type`, `sim-ratio`, `rat`, `gA1..gB4`, `min-ratio`, `max-ratio`) — `url_query()` in `js/calculators.js` restores state by id, so this is what keeps old links working.
- Imperial/Metric, COPY LINK, RESET, DOCS buttons keep working.
- Do not edit `out/` (build output) or `archive/`.
- Hold check thresholds: stall load ÷ load ≥ 1.5 → ok; 1 ≤ x < 1.5 → warn; < 1 → bad.
- Recommended range: ratios with time ≤ 1.10 × fastest time AND hold check not "bad".
- Do NOT `git commit` unless the user has said to (project profile is conservative). Commit steps below mean "stage and report".
- Add each new test file to `package.json` `"test"` script (`node a && node b ...`).

## Review Focus

1. Load so high no swept ratio moves it → page shows a ✗ "won't move — add motors or reduce load" instead of empty/NaN. (Task 2 test `recommendRange returns null when nothing passes`.)
2. Old `startup.html?...` link with `by_vel=^` → lands on merged page in velocity mode with values restored. (Task 5 manual check.)
3. Blank / zero inputs (mass 0, radius blank) → no NaN in visible fields, no infinite loop. (Task 1 test `zero mass returns not-reached without hanging`.)
4. Switching Imperial↔Metric after picking a preset keeps the physical value, not the number. (Task 4 manual check.)
5. Picking a preset after the user typed values overwrites only on explicit card click, never on page load with URL params. (Task 4 manual check.)

---

### Task 1: Extract the simulation into `js/startup_math.js`

**Files:**
- Create: `js/startup_math.js`, `test/startup_math.test.js`
- Modify: `package.json` (test script)

**Interfaces:**
- Produces:
  - `simulateMechanism(p, ratio) -> {t:number[], x:number[], v:number[], a:number[], current:number[], limited:boolean[]}`
    where `p = {wf, Ts, If, Is, voltage, currentLimit, radius, mass, load, target:{type:"pos"|"vel", value}, stopType:"Full Speed"|"Stopped", dt, tmax}`. All SI: `wf` rad/s, `Ts` N·m, `If`/`Is` A, already multiplied by motor count and (Ts) gearbox efficiency exactly as `js/startup.js:37-43` does; `currentLimit` = total amps (per-motor limit × count); `radius` m, `mass` kg, `load` N, target rad or rad/s, `dt`/`tmax` s.
  - `timeToTarget(result, p) -> number` — last `t` if the target was reached, else `Infinity`.
  - Exported as `window.StartupMath` and `module.exports`.

- [ ] **Step 1: Write failing tests** in `test/startup_math.test.js` (same `runTest` pattern as `test/mechanism_math.test.js`), using a fixed motor `{wf: 6380*Math.PI/30, Ts: 4.69, If: 1.5, Is: 257}` (Falcon-ish), 12 V, limit 60 A:
  - `load too high returns not reached`: radius 0.0254, load 10000 N, ratio 1 → `timeToTarget === Infinity`.
  - `arm reaches 90deg`: radius 0.6, mass 5, load 20, pos target π/2, ratio 100, dt 0.001, tmax 3 → finite, between 0.05 and 3.
  - `higher current limit is not slower`: same arm, limit 120 vs 40 → time(120) ≤ time(40).
  - `velocity target stops at speed`: flywheel radius 0.05, mass 1, load 0, vel target 300 rad/s, ratio 1 → last `v` ≥ 300 and finite time.
  - `zero mass returns not-reached without hanging`: mass 0 → returns within tmax steps, result arrays contain no NaN in `t`.
- [ ] **Step 2:** `node test/startup_math.test.js` → FAIL (module missing).
- [ ] **Step 3: Implement** by moving the body of `simulate()` (`js/startup.js:140-251`) into `simulateMechanism`, replacing every `$(...)` read with the `p` field. Keep `kB = 12 / wf` and `R = 12 / (Is - If)` exactly as now (motor constants are spec'd at 12 V). Guard `mass <= 0` by returning the not-moving result. Return the object shape above instead of the array.
- [ ] **Step 4:** `node test/startup_math.test.js` → all `ok`.
- [ ] **Step 5:** Stage; report.

### Task 2: Advice logic in `js/mechanism_advice.js`

**Files:**
- Create: `js/mechanism_advice.js`, `test/mechanism_advice.test.js`

**Interfaces:**
- Consumes: `simulateMechanism`, `timeToTarget` (Task 1).
- Produces (`window.MechanismAdvice` / `module.exports`):
  - `sweepRatios(p, minRatio, maxRatio, steps = 40) -> {ratio, time}[]` — geometric steps like `ratio_graph()` (`js/startup.js:257`).
  - `autoMaxTime(p, minRatio, maxRatio) -> number` — start 1 s, double until some swept ratio reaches the target, cap 30 s.
  - `holdCheck(stallLoad, load) -> {level:"ok"|"warn"|"bad", text}`.
  - `currentCheck(steadyAmpsPerMotor, limitPerMotor) -> {level:"ok"|"warn", text}`.
  - `recommendRange(sweep, holdOkFn) -> {best, min, max} | null` — `holdOkFn(ratio) -> boolean`.

- [ ] **Step 1: Write failing tests:**
  - `holdCheck(150, 100).level === "ok"`, `holdCheck(120, 100).level === "warn"`, `holdCheck(90, 100).level === "bad"`; `holdCheck(150, 0).level === "ok"`.
  - `currentCheck(30, 40).level === "ok"`, `currentCheck(50, 40).level === "warn"`.
  - `recommendRange` on `[{ratio:10,time:1},{ratio:20,time:0.5},{ratio:30,time:0.54},{ratio:40,time:0.7}]`, all ok → `{best:20, min:20, max:30}`.
  - Same sweep with `holdOkFn = r => r >= 30` → `{best:30, min:30, max:30}`.
  - `recommendRange returns null when nothing passes`: all times `Infinity` → `null`.
  - `autoMaxTime` for the Task 1 arm returns a value in `[1, 30]`.
- [ ] **Step 2:** run → FAIL.
- [ ] **Step 3: Implement.** Check texts are plain language, e.g. ok `"Can move the load easily (motor could push ${x.toFixed(1)}× it)"`, warn `"Barely moves the load — try a bigger ratio or more motors"`, bad `"Won't move the load — try a bigger ratio or more motors"`; current warn `"Draws ${a} A per motor while moving, over your ${l} A limit — the motor will be slowed by the limit"`.
- [ ] **Step 4:** run → all `ok`; `npm test` passes.
- [ ] **Step 5:** Stage; report.

### Task 3: Presets in `js/mechanism_presets.js`

**Files:**
- Create: `js/mechanism_presets.js`, `test/mechanism_presets.test.js`

**Interfaces:**
- Produces `window.MechanismPresets` / `module.exports` = object keyed `arm, elevator, flywheel, winch, roller, custom`, each:
  `{name, icon, blurb, radiusLabel, radiusHint, massLabel, loadLabel, target:{type:"pos"|"vel", unitKind:"rot"|"lin", value, unit}, defaults:{radius, radiusUnit, mass, massUnit, load, loadUnit, volt?}}` where `unit`/`*Unit` are the option *values* already used by the matching `<select>` on the old pages (e.g. inch = `0.0254`, lbs = `4.448`).

- [ ] **Step 1: Write failing tests:** every preset has all keys; `arm.target` = pos/rot/90°; `elevator.target` = pos/lin/48 in; `flywheel.target` = vel/rot/4000 rpm; `winch.target` = pos/lin/24 in with `defaults.load === 154`, `defaults.loadUnit === 4.448`, `defaults.volt === 10`; `roller.target` = vel/lin/15 ft/s; `custom` matches old `startup.html` defaults (radius 24 in, mass 10, load 50, 90°).
- [ ] **Step 2:** run → FAIL.
- [ ] **Step 3: Implement.** Blurbs: condense the "Example Uses" paragraphs from `mechanism.html`/`startup.html` to 2–3 sentences each; write new ones for roller/custom. Icons reuse existing `img/*.png`.
- [ ] **Step 4:** run → `ok`.
- [ ] **Step 5:** Stage; report.

### Task 4: Combined page UI

**Files:**
- Modify (rewrite): `mechanism.html`, `js/mechanism.js`, `css/mechanism.css` (fold in needed rules from `css/starup.css`)

**Interfaces:**
- Consumes: Tasks 1–3, `MechanismMath.calculateMechanismValues/GraphLimits`, `toNumber/formatValue`, `url_query` (calculators.js).

Layout top→bottom (spec "Design"): preset cards (`div#presets`, buttons `data-preset=<key>`, blurb `p#preset-blurb`) → motor panel (`motor`, `mot_num`, `maxI` visible; `volt`, `gbx_eff`, motor constants inside `<details id="advanced">`) → load panel (`radius`, `mass`, `load`, target pos/vel with `by_pos`/`by_vel`, `stop-*`, `stop-type`) → answer panel (`p#recommendation`, `input#rat` ratio + ratio tester, `ul#checks` with one `li` per check carrying class `ok|warn|bad`, `#time_to_target`) → ratio-time graph (click point sets `rat`) + motion graph → `<details id="details">` with the old output table (read-only), MAX POWER / MAX EFFICIENCY / STALL buttons (set `rat`), `min-ratio`/`max-ratio`.

- [ ] **Step 1:** Write `mechanism.html` with the structure above. Remove: the `*-c` "driving" radios, `dt`/`tmax` inputs (keep as `type="hidden"` so old URLs don't error), both COPY TO buttons. Every visible field gets a `<small class="hint">` line under it (from its tooltip text); preset changes `label` text + hint for radius/mass/load.
- [ ] **Step 2:** Rewrite `js/mechanism.js`: one `recompute()` that builds `p` from fields, runs `autoMaxTime` → `sweepRatios` → `recommendRange` (holdOkFn uses `calculateMechanismValues(...)[2]` stall load vs load), fills `#recommendation`, sets `rat` to `best` only if `rat` is empty, then for `rat`: simulate, `timeToTarget`, `holdCheck`, `currentCheck` (steady current = `calculateMechanismValues(...)[5]`), fills `#checks`, redraws graphs (port Chart.js config from `js/startup.js` `ratio_graph_redraw`/`sim_graph`), fills details table. Preset card click → apply `defaults`/`target`, relabel, then `recompute()`. On load: if URL has params, let `url_query` restore and select no preset; else select `arm` as the default.
- [ ] **Step 3:** Script tags: `chart.js, jquery, tipso, shared.js, mechanism_math.js, startup_math.js, mechanism_advice.js, mechanism_presets.js, calculators.js, mechanism.js`.
- [ ] **Step 4: Verify in browser** (preview a static server on the repo root): each preset card gives a recommendation and three checks with no NaN; clicking a ratio-graph point updates `rat` and checks; MAX POWER sets `rat`; Imperial→Metric keeps physical values; COPY LINK → open link in new tab restores same state and does not re-apply preset defaults; RESET clears; load 10000 lb shows ✗ and "no ratio works" message. Check console for errors.
- [ ] **Step 5:** `npm test` passes. Stage; report.

### Task 5: Redirect, index, cleanup

**Files:**
- Modify: `startup.html` (replace with redirect), `index.html`, `js/lead_screw.js` (verify only)
- Delete (trash): `js/startup.js`, `css/starup.css`

- [ ] **Step 1:** `startup.html` → minimal page: `<script>location.replace("mechanism.html" + location.search)</script>` plus a `<noscript>` link.
- [ ] **Step 2:** `index.html`: replace the two cards with one `mechanism.html` card titled "Mechanism Calculator", tooltip "Pick what you're building (arm, elevator, flywheel...) and find a gear ratio that works." Image `img/robotic.png`.
- [ ] **Step 3:** Confirm `js/lead_screw.js:122` link (`gbx_eff`, `radius-u`, `radius`) still restores on the new page (ids unchanged → no edit expected).
- [ ] **Step 4:** `grep -rn "startup.js\|starup.css" --include=*.html .` (excluding `out/`, `archive/`) → no hits; then trash the two files.
- [ ] **Step 5: Verify:** open `startup.html?by_vel=^&stop-vel-rot=3000&mass=2` → lands on `mechanism.html` in velocity mode with those values. Open lead screw "copy to mechanism" → values present. Home page shows one card.
- [ ] **Step 6:** `npm test` passes. Stage; report changed files.
