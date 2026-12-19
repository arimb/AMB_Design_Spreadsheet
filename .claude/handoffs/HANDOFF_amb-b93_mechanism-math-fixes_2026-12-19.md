# Mechanism calc math review fixes, gear "use" button, short fresh links; beads filed for remaining calculators and docs

**Date:** 2026-12-19
**Status:** COMPLETED (committed da1e190 + 2c01410, pushed to origin/refactor, beads dolt-pushed)
**Bead(s):** amb-b93 (closed); new open epics amb-mj7 (9 children), amb-uqd (11 children)
**Epic:** none for amb-b93 (branch `refactor`: calculator pages rebuilt from `master`)
**Chain:** `amb-658` seq `2`
**Parent:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > this

---

## Related Handoffs

- `HANDOFF_amb-kxy_drivetrain-sim-physics_2026-12-12.md` — drivetrain sim physics; its "rebuild docs/drivetrain.pdf" next step is now bead amb-uqd.1. Separate work stream.
- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md` — still lists the drivetrain 375/768 px width check as open.
- `HANDOFF_AMB_Design_Spreadsheet-vbr_mechanism-calculator-merge_2026-12-12.md` — the merged Mechanism Calculator this session reviewed; its deferred minors are bead amb-vbr.6.

## Since Last Handoff

- Parent's next step #1 ("Rebuild docs/drivetrain.pdf") was **not done**. Onboarding confirmed MiKTeX `pdflatex`/`latexmk` exist (the parent's "LaTeX toolchain not checked" risk is gone), then the user redirected: it is now bead **amb-uqd.1**.
- The user widened that into a docs epic (**amb-uqd**, one bead per calculator) and a refactor epic for the calculators the refactor didn't rebuild (**amb-mj7**). Parent's optional step 3 (compare other pages against master) is folded into each amb-mj7 child's description.
- New rule from the user: **all_docs.pdf must be rebuilt whenever any single doc PDF is rebuilt** (bd memory `all-docs-rebuild`, and in every amb-uqd bead).
- Then pivoted to a **math review of the mechanism calculator**, which found 4 issues + 2 minors. User asked to fix 1 and 2, scale free current with voltage, add blank-value placeholders; then a gear "use" button; then blank current limit → 40 A; then fresh-page links shortened to `?2=`.
- Parent's saved-link work held up: the CLAUDE.md checklist was applied to every change here (commit message names the deliberate calculation fix).
- Parent's "deploy caching" risk **materialized locally**: the browser served a stale `js/calculators.js` during verification until fetched with `cache: "reload"`.
- New project rule added to CLAUDE.md/AGENTS.md: a handoff always runs commit → push → dolt push → handoff → close.

## Reference Documents

- `CLAUDE.md` / `AGENTS.md` — "Handoff — always the full sequence" (new this session) and "Saved links (URL parameters) — check on every change" (from parent). Identical sections in both files.
- `test/link_compat.js` — old-vs-new browser link comparison harness (from parent).

## The Goal

Keep the refactored calculator site (branch `refactor`) correct and student-friendly before it is released from `master`. This session: (1) audit the Mechanism Calculator's math for errors and inconsistencies and fix the ones the user chose; (2) small UX: grey hints for blank inputs that fall back to a value, a "use" button for the gear-train total, and short links on a fresh page; (3) plan the remaining work as beads — refactor the calculators that only got the facelift, and update every calculator's LaTeX doc (always rebuilding all_docs.pdf too). Saved links must keep meaning the same thing (CLAUDE.md), except deliberate fixes named in commit messages.

## Where We Are

- **Committed and pushed:** `da1e190` (mechanism fixes) and `2c01410` (handoff rule in CLAUDE.md/AGENTS.md) on `refactor`; `git push` gave `469ea96..da1e190` then `da1e190..2c01410`. `bd dolt push` → "Push complete."
- **Working tree clean** before this handoff file.
- **Static server** running on :8123 (launch.json config "static", Browser tab `seed`), started at the user's request ("start server").
- **Stall load fixed:** new `maxMotorTorque(state)` in `js/mechanism_math.js` = `min(Ts, Ts/(Is−If)·max(0, currentLimit−If))` (Infinity limit when `currentLimit` absent). `calculateMechanismValues` uses it for `stallLoad`. `js/mechanism.js` `ss` now carries `currentLimit: limit * n`, and `maxPush = r => MechanismMath.maxMotorTorque(ss) * r / radius` (old inline kT formula removed). Details table and hold check now always agree.
- **Stall load tooltip** (`mechanism.html`, label for `st_load`) changed from "…(ignoring the current limit)" to "The most load the motors can push at this ratio: their stall torque, or less if the current limit is lower". Label text "Stall load" kept.
- **Sim guard fixed** (`js/startup_math.js`): `kT * Math.min(p.voltage / R, ilim - If) * ratio <= load` instead of `kT * ilim * ratio <= load`.
- **Free current scales with voltage in the sim:** `kT` and `R` still use the 12 V `p.If`; a local `const If = p.If * p.voltage / 12` is used in `deriv`, the stop-distance estimate and the guard. Header comment now says specs are "at 12 V".
- **Blank current limit = 40 A:** `const limit = num("#maxI") || 40;` (was `|| 60`). `#maxI` has `placeholder="40"`. Old Startup links still get 60 via `legacyDefaults` (`fromStartup && !initialParams.get("maxI")`).
- **Placeholders for blank fallbacks:** `#maxI` 40; gear tester `gA1..gA4`, `gB1..gB4` `placeholder="1"`; drivetrain `#brownout` `placeholder="6.75"`. Mechanism `#dt` is a hidden input (no placeholder needed). Searched all project JS for `|| n` / `?? n` / `toNumber(x, n)` fallbacks — no others found.
- **Gear "use" button:** `<button id="use-total" type="button">use</button>` in the 4th grid cell of the Total row (was an empty `<span>`). `$("#use-total").on("click", () => setRatio(num("#total-ratio")))`; clicking the total box no longer does anything. CSS `input#total-ratio {cursor:pointer}` replaced by `button#use-total {justify-self:start; cursor:pointer}`. Tooltip text "Click the total to use it" → `Press "use" to make the total your gear ratio`.
- **Fresh page link = `?2=`:** `js/calculators.js` has global `let linkWritesPaused = false;` and `url_query_set` returns early when set. `js/mechanism.js`: for non-legacy links the preset (link's `preset` if valid, else `arm`) is applied at the end of the ready handler, before `url_query` runs (url_query_set isn't bound yet), so link values go on top of the preset. Motor load pauses writes when the link names no motor and isn't legacy. The old `else { applyPreset("arm"); }` in the start-up setTimeout was removed.
- **Tests:** all 5 node test files pass (`mechanism_advice`, `mechanism_legacy` 85/85, `mechanism_math`, `mechanism_presets`, `startup_math`). 3 new tests added (see Files Changed).
- **Beads:** amb-b93 created and closed for this work. Epics amb-mj7 and amb-uqd (+20 children) open. bd memory `all-docs-rebuild` saved.
- **Not done:** docs/drivetrain.pdf rebuild (amb-uqd.1); how all_docs.pdf is assembled is unknown (no build script in repo; `pypdf` not installed, so it wasn't inspected).
- **Review items not fixed (user chose 1 and 2 only):** #3 braking estimate assumes the current limit is reached; #4 MAX EFFICIENCY with If=0 clears the ratio box. Both fit bead amb-vbr.6 (M4 there says "silent no-op" — it actually clears `#rat`).

## What We Tried (Chronological)

1. **Onboarding (no changes).** Read parent handoff, `bd list --status=in_progress` (none), `bd ready` (7 issues). Checked: tree clean at 469ea96; 5/5 node tests pass; MiKTeX at `C:/Users/Ari/AppData/Local/Programs/MiKTeX/miktex/bin/x64/` has pdflatex/xelatex/lualatex/latexmk. Compared tex vs pdf commit dates: only drivetrain is stale (tex 2026-12-12, pdf 2022-08-11). `docs/all_docs.pdf` last committed 2024-11-02. `.gitignore` covers `*.aux *.log *.out *.synctex.gz`. Proposed rebuilding drivetrain.pdf; user redirected.
2. **"Untouched calculators" scope.** `git diff --stat master...refactor`: beam_bend, chain_belt, gearbox_options, lead_screw, planetary, pneumatics, projectile, reduction_swap `.html` only changed by 8 lines (header "COPY LINK" one line, footer © 2027 / v2, fun-logo removed). motor_curves got 51+56 lines of theme changes (commits bc38211, c58fb3c) but no rebuild → counted as untouched. pneumatics.js 2 lines.
3. **all_docs.pdf composition** — tried `python -c "import pypdf"` → `ModuleNotFoundError`. Not investigated further; recorded as unknown in every doc bead and the memory.
4. **Math review read-through** of `js/mechanism_math.js`, `js/startup_math.js`, `js/mechanism_advice.js`, `js/mechanism_presets.js` and `recompute()` in `js/mechanism.js`. Verified by derivation: motor model, max-power ratio `2·τL/Ts`, max-efficiency ratio `τL/Ts·(1+√(Is/If))` (current at √(If·Is) → torque fraction 1/(1+√(Is/If))), `ratioForSpeed` quadratic and larger root, feedforward kV=12·N/wf, kA=12·J/(Ts·η·n·N), kG = holding voltage, unit round trips, helpers (arm rod mL²/3 + end mass; cascade elevator stage i at (i/n)² inertia and i/n weight; flywheel ½mr² + geared extra; roller μ·squeeze, shape factor).
5. **Numerical checks** (scratch `chk.js`): braking stop position vs current limit (table below) and guard band (load between kT(ilim−If)·N and kT·ilim·N ran 1090 steps, v_end −116 rad/s, aborted by top-speed check, reached=false).
6. **Fixes 1 & 2 + free current scaling + placeholders** implemented with a Python edit script. First new test "free current scales with voltage" failed: `v.at(-1)` was 482 not 500 with mass 0.001, tmax 0.5 — time constant J·wf/Ts = 0.15 s, so 0.5 s ≈ 3.3τ. Fixed by tmax 3 s. All pass.
7. **Gear "use" button** (mid-task user message) — added in the empty grid cell; verified clicking sets `#rat` 10 and URL `&rat=10`, button at x 943–990 beside total box 847–907.
8. **Blank current limit 40 A** — checked deployment: origin branches master/dev/flywheel/refactor/…; master is the release (6447f64, 2025-12-17), so version 2 links exist only from the unreleased refactor branch → no LINK_VERSION bump. Browser at 241:1: blank and 40 identical (0.74 s, 1.2×), 60 → 0.67 s, 1.8×; old `startup.html?=&sim-ratio=100` → maxI 60.
9. **"Why does the default page load a lot of url parameters?"** Fresh mechanism page wrote ~25 params (`h-massA-u … preset=arm … motor=Kraken+X60`), drivetrain only `?2=`. Cause: `applyPreset("arm")` in the start-up setTimeout and the async motor `.trigger("change")` ran after `url_query` bound `url_query_set` to every input; drivetrain loads motors synchronously before binding.
10. **First idea considered (rejected): just pause writes during applyPreset.** Would break reloads: a link `?2=&mass=10` has saved state, so the old code skipped the preset → fields would come from HTML defaults, not arm values. Fix instead applies the preset before url_query for all version 2 links.
11. **First browser check looked wrong** (fresh still `?2=&motor=Kraken+X60`; elevator reload differed) — cause: stale cached `calculators.js` (`url_query_set.toString().includes("Paused")` was false). After `fetch(..., {cache:"reload"})` for the JS files: fresh `?2=`, all reload diffs empty.
12. **Commit/push/handoff rule** added to CLAUDE.md and AGENTS.md (inserted before "## Saved links" in each, preserving each file's line endings), committed 2c01410, pushed, `bd dolt push`.

## Key Decisions

- **Stall load now means "most load it can push"** (current-limited), not the motor's raw stall load. Label kept as "Stall load", tooltip explains. Rejected: leaving the raw stall value (it was 8× the hold check with a Kraken at 40 A).
- **One shared helper `maxMotorTorque`** for the table and the hold check, so they can't drift. The sim keeps its own equivalent (it has 12 V kT/R and voltage-scaled If).
- **Free current scaling:** only If scales with V/12; kT and R stay from 12 V specs (R = 12/(Is−If), kB = 12/wf). This keeps "no torque at the scaled free speed" exact (tested: v → 500 rad/s at 10 V, current → If·10/12).
- **Blank maxI → 40 A, no LINK_VERSION bump.** Reason: refactor isn't released; only dev links have `maxI=`. Named in the commit message. Old Startup (v1) links keep 60 via legacyDefaults.
- **Placeholders show the value actually used when blank** (house pattern: drivetrain `placeholder="none"`, mechanism ratio range `placeholder="auto"`, chain_belt `placeholder="1"`).
- **Fresh-link fix applies the preset before url_query for every version 2 link** (link's own preset, else arm) — so a short link means "this preset's defaults of the day + these changes", consistent with CLAUDE.md. A clicked preset still writes all of its values (protects links from future preset-default changes). Legacy links untouched (no preset, legacy defaults).
- **Default motor not written** for version 2 links without `motor` (motor list's first entry is a default). Legacy links still write it, as before.
- **Review items 3 and 4 deliberately not fixed** (user chose 1, 2). 5 (maxI 60 fallback) superseded by the 40 A change; 6 (If scaling) done.
- **"Untouched" = only facelift changes**, including motor_curves (theme only). Planetary has no doc → "write docs" bead.
- **Doc beads depend on their refactor bead** (except drivetrain/mechanism, already refactored).

## Evidence & Data

### Review findings (ranked) and outcome

| # | Finding | Location | Outcome |
|---|---|---|---|
| 1 | Details "Stall load" ignored current limit; ~8× the hold check (Kraken X60, 40 A) | `js/mechanism_math.js:4`, hold check `js/mechanism.js:289` | Fixed (maxMotorTorque) |
| 2 | Sim can't-move guard used `kT·ilim`, sim produces `kT·(ilim−If)`; ignored lower stall at V<12 | `js/startup_math.js:22` | Fixed |
| 3 | "Stopped" braking estimate assumes current limit reached; overshoot at very high limits; reached never checks position | `js/startup_math.js:40` | Not fixed (→ amb-vbr.6 territory) |
| 4 | MAX EFFICIENCY with If=0 → ratio Infinity passes `r > 0` → number input cleared | `js/mechanism.js:250`, guard exists at :332 | Not fixed (amb-vbr.6 M4) |
| 5 | Blank/0 maxI → 60 A while field default 40 | `js/mechanism.js:266` | Changed to 40 A + placeholder |
| 6 | Steady math scaled If with V, sim didn't (<1%) | `js/startup_math.js` | Fixed |

### Braking stop position (arm: Kraken X60 ×1, η 0.8, r 18 in, m 12 lb, load 10 lbf, target 90°, Stopped)

| Limit (A) | Ratio 30 | Ratio 60 | Ratio 120 |
|---|---|---|---|
| 40 | not reached (t 30 s, x 0°) | 0.551 s, 90.1° | 0.395 s, 90.0° |
| 100 | 0.444 s, 90.0° | 0.291 s, 90.1° | 0.341 s, 90.3° |
| 300 | 0.239 s, 90.2° | 0.213 s, 90.1° | 0.321 s, 90.1° |
| 800 | 0.232 s, **98.0°** | 0.209 s, 91.9° | 0.319 s, 90.3° |

(Pre-fix numbers, 12 V, so If scaling doesn't affect them.)

### Current limit check in browser (default arm, Kraken X60, ratio 241)

| maxI | Time to goal | Hold check |
|---|---|---|
| blank | 0.74 s | Barely moves (1.2×) |
| 40 | 0.74 s | Barely moves (1.2×) |
| 60 | 0.67 s | Can move easily (1.8×) |

Stall load at 241:1 = 58.4 lb vs 50 lb load (1.17×, matches the check); at 10:1 = 2.43 lb, "Won't move the load".

### Fresh/reload link checks (after cache reload)

| Case | Resulting link | Reload diff |
|---|---|---|
| `mechanism.html` | `?2=` | — |
| `mechanism.html#startup` | `?2=` | — |
| volt → 11 | `?2=&volt=11` | none |
| h-massB → 8 (before motor fix) | `?2=&motor=Kraken+X60&h-massB=8&radius=24&mass=9.333&load=10.002` | none (all 14 ids equal) |
| Elevator preset clicked | 297-char link with all elevator values + `preset=elevator` | none |
| Old full v2 link (25 params, pre-fix) | — | identical to fresh page values |
| `?=T` (legacy) | `?2=T&radius=1&motor=Kraken+X60` | as before |
| `?2=&radius-u=0.001` | radius shows 609.6 mm (arm 24 in converted) | — |
| `drivetrain.html` | `?2=` (unchanged) | — |

### The long fresh link before the fix

```
?2=&h-massA-u=0.4535&h-massA=4&h-len-u=0.0254&h-len=24&h-massB-u=0.4535&h-massB=5&h-assist-u=4.448&h-assist=0&radius-u=0.0254&mass-u=0.4535&load-u=4.448&volt=12&gbx_eff=80&by_pos=%5E&radius=24&mass=6.333&load=7.001&preset=arm&stop-pos-rot-u=0.01745&stop-pos-rot=90&stop-type=At+Speed&motor=Kraken+X60
```

### Test-tuning data (free current test)

| mass (kg) | tmax | v_end (target 500) | current_end (target 1.667) |
|---|---|---|---|
| 0.001 | 0.5 s | 482.2 | 2.80 |
| 0.01 | 0.5 s | 141.7 | 24.4 |
| 0.05 | 0.5 s | 32.2 | 31.3 |
| 0.001 | 3 s | passes (<0.5 / <0.01) | passes |

### tex vs pdf last-commit dates (docs/)

| Doc | tex | pdf |
|---|---|---|
| beam_bend | 2022-08-18 | 2022-08-12 |
| chain_belt | 2022-08-18 | 2022-08-11 |
| drivetrain | **2026-12-12** | **2022-08-11** |
| gearbox_options | 2024-11-01 | 2024-11-01 |
| lead_screw | 2022-08-12 | 2022-08-12 |
| mechanism | 2022-08-11 | 2022-08-11 |
| motor_curves | 2023-10-16 | 2023-10-16 |
| pneumatics | 2022-08-11 | 2022-08-11 |
| projectile | 2022-08-11 | 2022-08-11 |
| reduction_swap | 2022-08-16 | 2022-08-16 |
| startup | 2024-10-31 | 2024-10-31 |
| all_docs.pdf | — | 2024-11-02 |

(beam_bend and chain_belt tex are a few days newer than their PDFs too.)

### Beads created this session

| ID | Title (short) | Depends on |
|---|---|---|
| amb-mj7 | EPIC Refactor remaining calculators to the new design | — |
| amb-mj7.1–.9 | Refactor beam_bend, chain_belt, gearbox_options, lead_screw, motor_curves, planetary, pneumatics, projectile, reduction_swap | — |
| amb-uqd | EPIC Update calculator docs (docs/*.tex → PDF) | — |
| amb-uqd.1 | Rebuild docs/drivetrain.pdf from updated drivetrain.tex | — (ready) |
| amb-uqd.2 | Update mechanism docs for merged Mechanism Calculator (mechanism.tex + startup.tex) | — (ready) |
| amb-uqd.3–.10 | Update docs for beam_bend, chain_belt, gearbox_options, lead_screw, motor_curves, pneumatics, projectile, reduction_swap | matching amb-mj7.N |
| amb-uqd.11 | Write docs for the Planetary calculator (none exist) | amb-mj7.6 |
| amb-b93 | Mechanism calc fixes (this session) | closed |

### Commits this session

| Hash | Summary |
|---|---|
| da1e190 | Mechanism calc: current-limited stall load, voltage-scaled free current, short fresh links [amb-b93] (9 files) |
| 2c01410 | Project instructions: handoff always runs commit, push, dolt push, handoff, close |

## Code Analysis

- `js/mechanism_math.js`:
  ```js
  function maxMotorTorque(state) {
      const limited = state.currentLimit > 0 ? state.Ts / (state.Is - state.If) * Math.max(0, state.currentLimit - state.If) : Infinity;
      return Math.min(state.Ts, limited);
  }
  ```
  exported on `window.MechanismMath` and `module.exports`. `calculateMechanismGraphLimits` remains, used only by `test/mechanism_math.test.js`; the same max-power/max-eff formulas are duplicated inline in `js/mechanism.js` (MAX buttons ~line 249–251, efficiency warning ~332).
- `js/mechanism.js` `recompute()` builds two states: `p` (sim; 12 V specs ×n, Ts×η) and `ss` (steady; specs ×V/12, Ts×η×n, now with `currentLimit`). Steady state always scaled wf, Ts, If, Is by V/12.
- `js/startup_math.js` model: `i = (V − ω·N·kB)/R + If`, clamped to ±ilim; `T = kT·(i − If)·N`; kB = 12/wf, R = 12/(Is−If), kT = Ts/(Is−If) (12 V values, p.If), If (local) = p.If·V/12. Braking (Stopped) estimate decel = (kT·(ilim+If)·N + load)/J.
- Top-speed abort `|vNext| > 1.01·topSpeed` also catches loads the motor can't hold (backwards fall).
- Start-up order on mechanism.html: calculators.js ready (queues `setTimeout(url_query)`) → mechanism.js ready (binds handlers; now applies preset at end, before url_query) → url_query (sets link values, then binds `url_query_set` on all inputs/selects, triggers title change → writes `?2=...`) → mechanism start-up setTimeout (saved-state branch: relabel, legacy defaults, applyLegacyRatio, sim-ratio, schedule). Motors load asynchronously via `loadJson("ref/motors.json")` at any point.
- `setRatio(r)` guards `!(r > 0)` only — Infinity passes (review #4).
- `fmtR(Infinity)` → `Math.round(Infinity)` = Infinity; assigning to a number input clears it.
- Preset keys: `arm, elevator, flywheel, winch, roller, custom` (`MechanismPresets`). `#preset` is a hidden input.
- Drivetrain avoids the long-link problem because its motors load by synchronous XHR before url_query binds writes (`js/drivetrain.js:58`).
- Preset helpers (`js/mechanism_presets.js`): arm `{radius: len, load: G·(massA/2 + massB) − assist, mass: massA/3 + massB}`; elevator continuous rigging `{radius: r, mass: massA + (n−1)·massB, load: G·(same) − assist}`, cascade refers everything to the carriage (`radius n·r`, stage i mass ×(i/n)², weight ×i/n); flywheel `mass = (massA·r²/2 + iMoi·iRatio²)/r²`, load 0; winch `{r, G·massA − assist, massA}`; roller `{r, μ·squeeze, wheelShape·massA}`.

### Browser verification recipe (reuse it)

Run in the Browser pane on `http://localhost:8123/` via javascript_tool. Loads a page in an iframe, waits for async start-up, and reads values/URL:

```js
window.ids = ["preset","radius","radius-u","mass","load","volt","gbx_eff","motor","maxI","stop-pos-rot","stop-type","rat"];
window.openF = async u => { const f = document.createElement("iframe"); f.style.cssText = "width:1200px;height:800px";
  f.src = u; document.body.appendChild(f); await new Promise(r => f.onload = r); await new Promise(r => setTimeout(r, 3000)); return f; };
window.vals = f => Object.fromEntries(ids.map(i => { const e = f.contentDocument.getElementById(i);
  return [i, e ? (e.type === "radio" || e.type === "checkbox" ? e.checked : e.value) : undefined]; }));
// first, defeat the cache after editing JS:
for (const s of ["calculators","mechanism","mechanism_math","startup_math","shared"]) await fetch(`js/${s}.js`, {cache: "reload"});
```

Pattern: open → edit via `f.contentWindow.$("#id").val(x).trigger("change")` → read `f.contentWindow.location.search` → open that link → compare `vals`. Check `f.contentWindow.url_query_set.toString()` to confirm the fresh script is loaded.

### Onboarding state (start of session)

`bd ready` showed 7: amb-vbr (epic, Combined Mechanism Calculator), amb-cfc (epic, Drivetrain Calc), amb-cfc.1 voltage instability, amb-cfc.2 doesn't start w wheels slipping, amb-cfc.3 add stopping marker, amb-cfc.4 move voltage label in, amb-vbr.6 deferred review minors. After this session `bd stats`: 44 total, 29 open, 9 blocked (the doc beads waiting on refactors), 15 closed, 20 ready.

### Facelift-only diff of an "untouched" page (beam_bend.html vs master, same on the others)

```
- <button class="header-button copy-link">COPY<br>LINK</button>
+ <button class="header-button copy-link">COPY LINK</button>
- <a href="https://firstupdatesnow.com/" class="fun-logo"> <img src="img/fun_logo.jpg"> </a>
- ...© 2025 ... v1.3.1
+ ...© 2027 ... v2
```

## Files Changed

### Source code
- `js/mechanism_math.js` — `maxMotorTorque`; stallLoad uses it; exports.
- `js/startup_math.js` — voltage-scaled If; corrected can't-move guard; comment.
- `js/mechanism.js` — `ss.currentLimit`; `maxPush` via `maxMotorTorque`; maxI fallback 40; `#use-total` handler; preset applied before url_query for version 2 links; motor default not written; removed `else applyPreset("arm")`.
- `js/calculators.js` — `linkWritesPaused` global + early return in `url_query_set`.
- `mechanism.html` — maxI placeholder 40; gear inputs placeholder 1; `#use-total` button; stall load and gear tooltips.
- `drivetrain.html` — brownout placeholder 6.75.
- `css/mechanism.css` — `button#use-total` replaces `input#total-ratio` pointer rule.

### Tests
- `test/mechanism_math.test.js` — "stall load is capped by the current limit" (no limit 4 Nm; limit 100 → 4; limit 21 → 2 Nm; stallLoad at ratio 10, r 0.1 → 200 N).
- `test/startup_math.test.js` — "free current scales with voltage: no torque at the scaled free speed" (10 V → v 500 rad/s, current 1.667 A; mass 0.001, tmax 3); "a load just above the current-limited push is not simulated" (limit 21, If 2, load 20.5·kT → 2 time points, reached false).

### Config / docs
- `CLAUDE.md`, `AGENTS.md` — new "Handoff — always the full sequence" section (identical in both).
- `.claude/handoffs/HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` — this file.

### Scratch (not in repo)
- `C:\Users\Ari\AppData\Local\Temp\claude\s\454765479280\scratchpad\chk.js` — braking/guard numerical check.

## User Feedback & Preferences (REQUIRED — never omit)

- "start server" — wants the local static server (:8123) running.
- "make beads for all untouched calculators" / "make beads to update docs for each calculator".
- "note that all_docs.pdf should be updated whenever rebuilding individual doc" — a standing rule.
- "review mechanism calc math for any errors or inconsistencies" — wanted a ranked review before changes.
- "fix 1,2" — chose only the stall-load and sim-guard fixes from the review; not 3 or 4.
- "put default current limit as hint when input blank (same for any other input with default when blank)" — placeholders show the blank fallback everywhere.
- "free current should scale with voltage".
- Mid-task: "add 'use' button next to total ratio from 'build it from gears' to copy to chosen ratio instead of clicking on total ratio box".
- "Change to 40 A" — blank current limit should equal the field default, not the old 60 A.
- "why does the default page load a lot of url parameters?" → "Yes, fix it" — cares that links are short (consistent with parent's "keep links short").
- "commit", then "Push" — approves commit and push explicitly.
- "make note in project CLAUDE.md that handoff should always run commit, push, dolt push, handoff, close. then run" — standing authorization for that sequence on handoff.
- Global (CLAUDE.md): be concise; handoffs in `.claude/handoffs`; use bd for tracking; new plan files never overwrite old ones.

## Where We're Going

1. **amb-uqd.1:** rebuild `docs/drivetrain.pdf` (`cd docs && latexmk -pdf drivetrain.tex`), check the log for missing packages/undefined refs, then figure out and rebuild `docs/all_docs.pdf` (probably a PDF merge of the individual docs — inspect page count/outline first; install `pypdf` or use MiKTeX `pdfpages` if needed). Document the all_docs build in CLAUDE.md once known.
2. **amb-uqd.2:** update `docs/mechanism.tex` (2022, old Ratio page) and `docs/startup.tex` (2024) for the merged Mechanism Calculator — include this session's model changes (current-limited stall load, If ∝ V, blank maxI 40 A). Decide what `startup.pdf` becomes (redirect page still opens `mechanism.html#startup`).
3. **amb-vbr.6** (deferred minors) — now also covers review #3 (braking estimate assumes current limit; Stopped "reached" doesn't check position) and #4 (MAX EFFICIENCY with If=0 clears the ratio; update the bead text: it's not a no-op).
4. **amb-mj7.x:** refactor remaining calculators one at a time, each followed by its amb-uqd doc bead; follow the CLAUDE.md saved-links checklist (`test/link_compat.js` against `master`).
5. Consider cache-busting script tags (`?v=` query) before release — stale `calculators.js` bit us locally.
6. From related handoffs: drivetrain at 375/768 px; amb-cfc.1–4 drivetrain bugs.

## Risks & Blockers

- **Browser caching:** after deploying, users with cached `js/calculators.js` but new `js/mechanism.js` would get `linkWritesPaused` as an implicit global with no effect (long links again, harmless) — but other mixed-version combos could break. Cache-busting recommended.
- **Version 2 links with blank `maxI`** (dev-only) now mean 40 A instead of 60 A; any shared from a preview build changed meaning.
- **Version 2 links without `preset`** now get the arm preset's values for unlisted fields (previously HTML defaults). Only affects unreleased links; full links from before are identical (verified).
- **all_docs.pdf** build process unknown.
- **Line endings:** git warns "LF will be replaced by CRLF" for mechanism.html, CLAUDE.md, AGENTS.md, test/startup_math.test.js (autocrlf=true); CR counts matched HEAD for edited lines — harmless.

## Open Questions

- How is `docs/all_docs.pdf` assembled (merge of PDFs? a LaTeX master with `\includepdf`?)
- Should "Stall load" be renamed (e.g. "Most load it can push") now that it includes the current limit?
- Should the duplicated max-power/max-eff formulas in `js/mechanism.js` use `calculateMechanismGraphLimits` (currently test-only)?
- Parent's open questions still open: old startup links' ratio range (1/1000), old drivetrain "doesn't finish" showing 4 vs blank.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-uqd.1
bd show amb-vbr.6
bd memories all-docs

# Reference docs
CLAUDE.md   # "Handoff — always the full sequence" + "Saved links" checklist

# Key files to read first (not exhaustive — explore adjacent code too)
js/mechanism_math.js      # maxMotorTorque, calculateMechanismValues
js/startup_math.js        # sim model, If scaling, guard
js/mechanism.js           # recompute(), start-up order (preset before url_query), MAX buttons
js/calculators.js         # LINK_VERSION, linkWritesPaused, url_query/url_query_set
docs/drivetrain.tex       # next doc to build

# Verify current state
for f in test/*.test.js; do node $f; done

# Next action
cd docs && latexmk -pdf drivetrain.tex   # then rebuild all_docs.pdf
```

## Session Closed
**Closed at:** 2026-12-19 14:19
**Commit:** the `session: mechanism-math-fixes` commit that includes this note
**Session status:** Handed off to next session
