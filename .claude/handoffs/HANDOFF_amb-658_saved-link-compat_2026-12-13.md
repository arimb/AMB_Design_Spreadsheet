# Saved links: blank values load, pre-refactor links open identically, version in the title key (?2=)

**Date:** 2026-12-13
**Status:** COMPLETED (committed 78cde23, pushed to origin/refactor)
**Bead(s):** amb-658 (closed)
**Epic:** none (branch `refactor`: calculator pages rebuilt from `master`)
**Chain:** `amb-658` seq `1`
**Parent:** `none — first in chain`
**Prior chain:** none — first in chain

---

## Related Handoffs

- `HANDOFF_amb-kxy_drivetrain-sim-physics_2026-12-12.md`: drivetrain sim physics (braking, gearbox η, stator/supply limits, CoF 1.6/1.4). It was written earlier in this same session. A separate work stream, kept for reference only; it is not this handoff's parent.
- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md`: drivetrain newcomer UX; it still lists the 375/768 px width check as open.
- `HANDOFF_AMB_Design_Spreadsheet-vbr_mechanism-calculator-merge_2026-12-12.md`: merged Mechanism Calculator (old Ratio page + startup page became one `mechanism.html`).

## Reference Documents

- `CLAUDE.md` and `AGENTS.md`: both now contain **"Saved links (URL parameters) — check on every change"** (added this session). Read it before touching any calculator default, field id, select option value or unit factor.
- `test/link_compat.js`: browser harness for comparing old and new pages; usage is at the top of the file.

## The Goal

Calculator pages save their state in the URL, and teams keep those links in docs and Chief Delphi posts. The user asked for four things:
1. fix "loading in blank values from url params doesn't work";
2. make sure links saved from the pre-refactor pages (`mechanism.html` = old Ratio page, `startup.html`, `drivetrain.html` on `master`) load into the post-refactor pages so that "there is no chance of a difference in a calculation done pre- and post-refactor (other than fixed errors)";
3. put this check into the project's CLAUDE.md so it is always checked when making changes;
4. later, keep the version number but write it as `?2=&...` instead of a separate `v=2` param.

In the same session the user also had two layout bugs fixed, both committed with this work: the motor selector overflowing its card, and the Motor specs dropdown font matching the Advanced dropdowns.

## Where We Are

- **Committed and pushed:** `78cde23 Saved links: load blanks, keep pre-refactor links identical` on `refactor`, pushed (`3b7d73b..78cde23 refactor -> refactor`). The working tree was clean before this handoff.
- **Link version = the title key.** New pages write `?2=Title&field=...`; pre-refactor pages wrote `?=Title&...`.
  - `js/calculators.js` defines `LINK_VERSION = "2"`, `isVersionKey(key)` (all-digit key), `linkVersion` (the number of the first all-digit key; 1 when there are params but no such key; LINK_VERSION when the query is empty) and `isLegacyLink = linkVersion < 2`.
- **`url_query()`:**
  - reads the title from the version key (or `""` for old links);
  - skips the title/version keys;
  - for blanks: an old link skips the blank value (the old behavior, which showed the default); a new link loads a blank input as blank; a blank select/radio/checkbox is skipped.
- **`url_query_set()`:** rebuilds the query as `[[LINK_VERSION, title], ...rest]`, so the title is always first under `2`, and drops any `""`/numeric keys from the rest.
- **Drivetrain (`js/drivetrain.js`):**
  - For old links, `legacyDefaults` fills fields the link doesn't list with the old defaults: `ilim ""`, `slim ""`, `cofs 1.1`, `cofk 1.0`, `tmax 4`, `dist ""`. They are re-triggered in the start-up `setTimeout`, so they get written into the link.
  - Old gear stages `g1a..g3b` are multiplied into `#rat` (`toPrecision(6)`), with each blank stage counted as 1, and `followRecommendation = false`.
  - `applyLegacyMotorSpecs(initialParams)` runs for old links.
- **Drivetrain "Stop After":**
  - `drivetrain.html` has a hidden `<option value="Stop After" hidden>pass the distance, then stop (old links)</option>`.
  - In `simulate()`, `stopAfter` makes braking start when `s.x > xmax` instead of at the predicted stopping point.
  - The "including stopping" label text now checks `!== "No Stop"`.
  - The earlier code that mapped Stop After to Predictive is removed.
- **Mechanism (`js/mechanism.js`):**
  - `hasSavedState` ignores version keys and is true for old links, so the title-only old link `?=T` no longer gets the arm preset.
  - `fromStartup` (hash `#startup`) is hoisted.
  - The legacy defaults `radius 1` (non-startup) and `maxI 60` (startup) now trigger when the link value is missing **or blank** (`!initialParams.get(...)`).
- **Mechanism old-ratio replay:**
  - `applyLegacyRatio()` waits for `restored` (url_query done) and for `motors` to be loaded.
  - It then runs `applyLegacyMotorSpecs`. For non-startup old links it also runs `legacyRatio(initialParams, motors)`; when the result is `> 0` it sets `#rat` to `+r.toPrecision(6)` and sets `followRecommendation = false`.
- **`js/mechanism_legacy.js` (new, 113 lines):** `legacyRatio(params, motors)` replays the old Ratio page's URL restore in link order:
  - the old defaults;
  - old `update_vals` formulas with 2-decimal rounding of the driver fields;
  - `driverChange`;
  - `unitRestore`: rounding to 3 decimals with full-value tracking, then re-firing the driver or environment change.
  - It returns the unrounded ratio, or null.
- **Motor specs in old links:** `applyLegacyMotorSpecs(params)` (`js/calculators.js`) handles motor specs that come *after* `motor` in an old link (`mot_wf`, `mot_ts`, `mot_ts-u`, `mot_if`, `mot_is`). The old pages used those values even for a stock motor, so the new page switches the motor to Custom with those specs.
- **Picking Custom now writes its starting specs into the link.** In mechanism, blank spec fields are filled from the first motor first. Without this, a Custom link depended on which motor had been showing before.
- **Tests:** all 5 node test files pass (`mechanism_advice`, `mechanism_legacy`, `mechanism_math`, `mechanism_presets`, `startup_math`). `mechanism_legacy.test.js` checks 85 old links against the ratio the old page displayed.
- **Browser checks after the `?2=` change** (served at :8123):
  - fresh drivetrain gives `?2=`;
  - `?=Old&weight=150&dist=20&g1a=1&g1b=6` gives `?2=Old&...&ilim=&slim=&cofs=1.1&cofk=1.0&tmax=4&rat=6`, title "Old", cofs 1.1;
  - `?2=Mine&ilim=&rat=7` keeps ilim blank;
  - mechanism `?=T` gives radius 1 and `?2=T`;
  - mechanism `?2=&radius=&rat=10` keeps radius blank;
  - editing the title gives `?2=Team+123&...`;
  - no JS errors.
- **Layout fixes** (committed in 78cde23; done before the link work):
  - `css/drivetrain.css`: `div.page-element div.field {max-width:100%}` and `div.field > select {min-width:0}` stop the motor dropdown poking out of its card. Verified at 14 widths from 360 to 1920 px. At 1100 px the Sprint card dropdown text truncates ("brake (brake m…").
  - `drivetrain.html` labels shortened to "Stator current limit" / "Supply current limit".
  - `css/mechanism.css`: `div.page-element details > summary {font-weight:normal;color:var(--muted)}`, shared by both pages. Every Motor specs/Advanced summary computes to weight 400, rgb(93,107,98), 15px; "Show me the details" stays 700.
  - Removed the old drivetrain-only summary rule.
- **Comparison setup removed:**
  - the master worktree at scratchpad `cmp/old` (`git worktree remove --force`);
  - the `cmp/new` junction;
  - the "compare" server on 8124;
  - the temporary `.claude/launch.json` change (reverted with `git checkout`).
- **Static server:** restarted at user request ("reopen server") on :8123, tab `seed`. The app had stopped it.
- **Still pending from earlier:** `docs/drivetrain.pdf` not rebuilt from the updated `docs/drivetrain.tex`.

## What We Tried (Chronological)

1. **Built an old-vs-new comparison harness.**
   - Setup: `git worktree add -f --detach <scratch>/cmp/old master`, a junction `<scratch>/cmp/new` to the repo, served with `python -m http.server 8124 --directory <scratch>/cmp` (temporary launch.json config "compare").
   - In browser tab-1: `snapPage(url, wait)` loads a page in an iframe and snapshots every `input[id]`/`select[id]` value plus the recommendation/checks text and errors; `runSuite` creates one case per editable old field (changed from its default) plus a title-only case.
   - Result: it found every class of problem listed below. It became `test/link_compat.js`.
2. **First drivetrain suite.** Every old link differed because missing params took the new defaults: ilim ''→100, cofs 1.1→1.6, cofk 1.0→1.4, tmax 4→10, dist ''→20, and the new field slim. "Stop After" was mapped to "Predictive". The old page itself errors when dist is blank, so realistic base params `&dist=20&g1a=1&g1b=6.75` were added to every case.
3. **First mechanism/startup suites.**
   - Plain inputs loaded fine.
   - `?=T` (title only) was not detected as old, because `hasSavedState` ignored the `""` key; it got radius 24, load 7.001, gbx 80 (the arm preset).
   - Old "driving" fields (rot_f, rot_l, lin_f, lin_l, current, st_load, st_volt) and the max_power/max_eff/stall radios were ignored, so the ratio differed.
4. **`legacyRatio` v1:** emulated the old `update_vals()`; 52/60 random old links matched the old page. All 8 failures involved unit selects (e.g. `=T&lin_f=14.16&st_load-u=9.81`: old 8.24 vs replay 3.74).
5. **`legacyRatio` v2:** added `unitRestore`, emulating the old `update_units()`, which re-fires the number input's change with the value rounded to 3 decimals and full-value tracking. One extra update for `mot_ts-u`/`radius-u`/`load-u`. Result: **150/150** random links matched (146 with a nonblank ratio).
6. **Blank fix + `v=2` marker + legacy defaults + wiring legacyRatio.** Mechanism random comparison (60 links): 17 differences.
   - Most were motor specs listed after the motor (e.g. `motor=Falcon+500&mot_wf=5000`): the old page kept `mot_wf=5000` with a stock motor; the new page reset it to the motor's 6380/6065.
   - Others were old blank results, where the new page recommends a ratio.
7. **Motor-specs fix.** `applyLegacyMotorSpecs` switches to Custom with the listed specs, and Custom now writes its starting specs. Re-run on 85 de-duplicated random links: only 2 remain, both intended:
   - `...lin_f=17.91&rot_l=25.76&motor=Falcon+500&mot_wf=5000&volt=12&lin_f-c=^`: the old page showed no ratio; the new one recommends 14.
   - `...st_load=351.0&...&motor=NEO+1.1&lin_l=7.874&st_load-c=^&lin_f-u=0.3048`: the old ratio was 0 (degenerate); the new one recommends 12.
8. **Drivetrain re-check after the fixes.** All inputs equal; only `sprint_time` differs.
   - Proved this is the physics fix: with `eff=100&stop-type=No Stop`, old 1.6 s vs new 1.60 s; `dist=54&g1b=5&eff=100&resistance=0`: 2.78 vs 2.78.
   - Several cases show blank on the new page vs "4" on the old: the old page displayed tmax when the robot didn't finish; the new page shows blank. Coast stopping now takes longer than the legacy tmax of 4 s.
9. **Startup check.** All inputs equal except: maxI '' vs 60 (old fell back to 60 in the sim, so equivalent); tmax 3 vs auto; min/max ratio 1/1000 vs auto range. Times at the same ratio match: sim-ratio=200 NEO 0.76 vs 0.76 s; sim-ratio=30 load 10 mass 5: 0.94 vs 0.94. Where the old page showed "3" (= tmax, not reached), the new page says "Doesn't reach the goal within 30 s".
10. **User asked whether the version number could be avoided.**
    - Analyzed option 1: measure links against the old defaults (write every field that differs from the old default). Breaks follow-the-recommendation unless `rat=auto` (a marker in disguise), makes links longer, and partly undoes the blank fix.
    - Analyzed option 2: detect old links from old-only keys. Misses plain old links.
    - Recommended keeping the marker. User: "keep the version number, but make it ?2=&...".
11. **`?2=` implementation:** `v` removed everywhere; title stored under the version key; `linkVersion` generalized for future `?3=`. Browser checks and node tests pass.

## Key Decisions

- **Link version lives in the title key (`?2=Title`)**, the user's choice. It is better than `v=2` because it adds no param and the title key was already always present. Rejected: no version at all (options 1 and 2 above).
- **Old links (version 1) skip blank values**, because the old pages did (`if (!key || !val) continue`). Version 2 links load blank inputs as blank, but still skip a blank select, radio or checkbox (a blank value is meaningless there).
- **Legacy defaults are written back into the link** (triggered after url_query), so a reloaded, now-version-2 link means the same thing.
- **Old ratio solving is replayed, not reimplemented with new math.** `legacyRatio` mimics the old page's rounding (2 decimals on driver fields, 3 on unit restore) because the old displayed ratio depended on it. Validated against the actual old page, not against theory.
- **The new page sets `#rat` to `+r.toPrecision(6)`** (the unrounded old ratio) rather than the 2-decimal display. The old page computed outputs from the full ratio.
- **An old link showing no ratio (or 0) → the new page recommends a ratio.** Accepted as a fixed error (the old page left the student with no result).
- **Physics-driven output differences are allowed** (drivetrain sprint time, coast stopping, startup max time), per the user's "other than fixed errors". Shown equal where the physics fix doesn't apply (η=100%, No Stop).
- **Startup min/max ratio range (old 1/1000) was not restored**: it only affects the sweep range of the recommendation, not the result at a given ratio.
- **Stop After was kept, not mapped.** Mapping it to Predictive changed the simulated time (old 2.82 vs new 2.18 with the mapping).
- **Fixture over live comparison for CI:** `test/fixtures/legacy_mechanism_links.json` freezes the old page's displayed ratios, so `node test/mechanism_legacy.test.js` runs without a browser.

## Evidence & Data

### legacyRatio vs old page (displayed ratio, 2-decimal string compare)

| Version | Links | Matches | Failures |
|---|---|---|---|
| v1 (no unit restore emulation) | 60 | 52 | 8 (all with `-u` keys) |
| v2 (unitRestore) | 150 (seed 12345) | 150 | 0 |
| Node fixture (seeds 4242 + 777, de-duplicated) | 85 | 85 | 0 |

### Mechanism random links, old page vs new page (outputs rat, rot_f, rot_l, lin_f, lin_l, current, st_load, st_volt, eff, motor specs)

| Stage | Links | Differences | Cause |
|---|---|---|---|
| After blank fix + legacyRatio | 60 (seed 999) | 17 | motor specs after motor; old blank ratio; rounding (0.3% tolerance) |
| Tolerance 0.6%, motor specs not yet fixed | 45 (seed 4242) | 10 | `mot_wf` 6000/5000 → 6065/6380 (specs after motor) |
| After applyLegacyMotorSpecs | 85 | 2 | both: old ratio blank/0, new recommends 14/12 |

### Drivetrain per-field suite (base `&dist=20&g1a=1&g1b=6.75`), after fixes

All inputs equal; only `sprint_time` differed. Sample (old → new, s):

| Case | Old | New |
|---|---|---|
| base only | 2.6 | 1.93 |
| motor=NEO 1.1 | 3.29 | 2.28 |
| weight=211 | 3.09 | 2.07 |
| stop-type=Stop After | 2.82 | 2.18 |
| ilim=3 / vramp=3 / dist-u=1 / stop-method=Coast | 4 / 3.63 / 4 / 2.56 | blank (doesn't finish within tmax 4) |

Physics-isolation checks (old → new):

| Query (after `?=&`) | Old | New |
|---|---|---|
| dist=20&g1a=1&g1b=6.75&stop-type=No Stop | 1.8 | 1.65 |
| dist=54&…6.75&No Stop | 4 | 3.76 |
| …g1b=8&No Stop&motor=NEO 1.1 | 2.02 | 1.94 |
| …No Stop&ilim=60 | 1.86 | 1.72 |
| …No Stop&eff=100 | 1.6 | 1.60 |
| dist=54&g1b=5&No Stop&eff=100&resistance=0 | 2.78 | 2.78 |
| …Stop After&eff=100 | 4 | 2.16 |
| …eff=100 (Predictive) | 4 | 1.91 |

The remaining differences with η<100% come from the earlier gearbox-loss units fix (amb-kxy chain).

### Startup (via redirect to mechanism.html#startup)

| Query | Old time_to_target | New result |
|---|---|---|
| sim-ratio=50 | 3 (= tmax, not reached) | Doesn't reach within 30 s; won't move the load |
| sim-ratio=100 | 3 | same as above |
| sim-ratio=200&motor=NEO 1.1 | 0.76 | Reaches the goal in 0.76 s |
| sim-ratio=30&load=10&mass=5 | 0.94 | Reaches the goal in 0.94 s |
| sim-ratio=60&stop-type=Stopped (±maxI=40) | 3 | Doesn't reach within 30 s |

Per-field startup suite (28 cases): input differences only in `maxI ''→60`, `tmax 3→auto`, `min-ratio 1→''`, `max-ratio 1000→''`.

### Old-link defaults table (fields missing from a version 1 link)

| Page | Field | Old default | New default |
|---|---|---|---|
| drivetrain | ilim (stator limit) | '' | 100 |
| drivetrain | slim (supply limit, new field) | '' | 50 |
| drivetrain | cofs / cofk | 1.1 / 1.0 | 1.6 / 1.4 |
| drivetrain | tmax | 4 | 10 |
| drivetrain | dist | '' | 20 |
| drivetrain | rat | product of g1a..g3b stages (blank = 1) | recommended |
| mechanism (Ratio) | radius | 1 in | preset (arm 24 in) |
| mechanism (Ratio) | mot_num / volt / gbx_eff / load | 1 / 12 / 90 / 50 lbf (inside legacyRatio) | preset |
| startup | maxI | 60 (sim fallback) | 40 |

### Commits this session (after the amb-kxy handoff)

| Hash | Summary |
|---|---|
| 15e6244 | Drivetrain sim: coarser steps for the coast stopping table (`h = Math.max(dt, 0.02)`) |
| 3b7d73b | Move `nice()` and `fmtR()` display rounding into `js/shared.js` (removed copies from drivetrain.js / mechanism.js) |
| 78cde23 | Saved links: load blanks, keep pre-refactor links identical (13 files, +432/−29) |

### Browser checks after `?2=` (served on :8123)

```
fresh drivetrain        -> ?2=                                  ilim 100, cofs 1.6, rat 6.57
?=Old&weight=150&dist=20&g1a=1&g1b=6
                        -> ?2=Old&weight=150&dist=20&g1a=1&g1b=6&ilim=&slim=&cofs=1.1&cofk=1.0&tmax=4&rat=6
?2=Mine&ilim=&rat=7     -> ilim "" kept, title Mine
title edited to Team 123 -> ?2=Team+123&rat=7...
mechanism ?=T           -> ?2=T&radius=1&motor=Kraken+X60, radius 1, rat 15
mechanism ?2=&radius=&rat=10 -> radius "" kept, rat 10
errors: none
```

## Code Analysis

- `js/calculators.js` top:
  ```js
  const LINK_VERSION = "2";
  const isVersionKey = key => /^\d+$/.test(key);
  const linkVersion = (() => { const keys = [...new URLSearchParams(window.location.search).keys()];
      return keys.length ? +(keys.find(isVersionKey) || 1) : +LINK_VERSION; })();
  const isLegacyLink = linkVersion < 2;
  function legacyMotorSpecs(params)        // [id, value] pairs after the last "motor" key, nonblank, spec ids only
  function applyLegacyMotorSpecs(params)   // switches #motor to Custom and applies them (no-op if already Custom)
  ```
- `url_query()` blank rule: `if (val === "" && (isLegacyLink || $("#"+key).is("select, [type=radio], [type=checkbox]"))) continue;`. A `console.log("Setting", key, "to", val)` was already there and was left in.
- `url_query_set()`: `new URLSearchParams([[LINK_VERSION, title], ...rest])`, where `rest` excludes `""` and numeric keys. The title input `input.title` has no id, so `this.id` is `""` for it.
- `js/mechanism_legacy.js`: `LEGACY_DRIVERS = ["rat","rot_f","rot_l","lin_f","lin_l","current","st_load","st_volt"]`, `LEGACY_BUTTONS = ["max_power","max_eff","stall"]`; inner `update()`, `driverChange(key)`, `unitRestore(key)`. Exported via `module.exports = { legacyRatio }` for node; loaded in `mechanism.html` after `js/mechanism_presets.js`.
- Mechanism start-up order: `motors` load asynchronously via `loadJson("ref/motors.json")`, while URL restore happens in a `setTimeout`. `applyLegacyRatio()` is called from both places and runs once both are ready (`restored && motors && legacyPending`).
- Drivetrain loads motors synchronously (XHR) before url_query, so `legacyDefaults` can be set at script start and re-triggered later.
- `simulate()` in drivetrain: `const stopAfter = $("#stop-type").val() === "Stop After";` and the braking trigger `stopAtEnd && !braking && (stopAfter ? s.x > xmax : s.x + stopDist(s.v) >= xmax)`.
- Every page that loads `calculators.js` (beam_bend, chain_belt, …) now writes `?2=` links and skips blanks in old links (the old behavior), so nothing changes for old links on those pages.

## Files Changed

### Source code
- `js/calculators.js`: link version/title key, blank handling, `applyLegacyMotorSpecs`.
- `js/mechanism.js`: `hasSavedState`, `fromStartup` hoisted, blank-aware legacy defaults, `applyLegacyRatio`, Custom fills and stores its specs.
- `js/mechanism_legacy.js` (new): the old Ratio page replay.
- `js/drivetrain.js`: `legacyDefaults` (old defaults + gear stages), Stop After in `simulate`, Custom stores its specs, legacy motor specs.
- `mechanism.html`: `<script src="js/mechanism_legacy.js">`.
- `drivetrain.html`: hidden Stop After option; shortened current-limit labels.
- `css/drivetrain.css`, `css/mechanism.css`: dropdown overflow fix; quieter fold-out summaries.

### Tests
- `test/mechanism_legacy.test.js`: 85 old links must land on the old page's displayed ratio.
- `test/fixtures/legacy_mechanism_links.json`: `{query, oldRatio}` pairs recorded from the master page.
- `test/link_compat.js`: browser harness `linkCompat.snap/diff/compare/suite`.

### Docs / config
- `CLAUDE.md`, `AGENTS.md`: the "Saved links" section (identical in both files).
- `.claude/handoffs/HANDOFF_amb-658_saved-link-compat_2026-12-13.md`: this file.

## User Feedback & Preferences (REQUIRED — never omit)

- "loading in blank values from url params doesn't work"
- "make sure for both mechanism, startup, and drivetrain that urls saved with params from pre-refactor are all loaded correctly into post-refactor. check every param thoroughly so there is no chance of a difference in a calculation done pre- and post-refactor (other than fixed errors)"
- "add this to the project's CLAUDE.md so it is always checked when making changes"
- Mid-task: "Make motor specs dropdown use the same font as advanced dropdown for both mechanism and drivetrain"
- Earlier: "motor selector overflows box" (after "formatting got messed up")
- "reopen server": restart the local static server when the app stops it.
- "is there any way to do this without having every new link carry a version number?" → then "keep the version number, but make it ?2=&...". The user cares about how links look; keep them short.
- "Commit and push": the user approves commit + push explicitly per batch (the conservative git profile still applies otherwise).
- "/handoff, commit append, and push": write the handoff, append the session close, commit and push.
- Global: be concise; save handoffs in `.claude/handoffs`; use bd for tracking.

## Where We're Going

1. Rebuild `docs/drivetrain.pdf` from `docs/drivetrain.tex` (pending since the amb-kxy handoff; LaTeX toolchain not checked).
2. Optional: a `test/drivetrain_legacy.test.js` (node) for the drivetrain legacy defaults/gear-stage conversion. It currently has browser checks only.
3. Optional: pages other than mechanism/drivetrain (beam_bend, chain_belt, gearbox_options, …) were not compared against master. Run `test/link_compat.js` on them if their defaults changed during the refactor.
4. From related handoffs: test the drivetrain page at 375/768 px; consider a coast-friction input.
5. Before any future change of a default/id/option: follow the CLAUDE.md "Saved links" checklist; bump `LINK_VERSION` to 3 if version 2 links would change meaning, and branch on `linkVersion`.

## Risks & Blockers

- **Deploy caching:** browsers served a stale `shared.js` earlier ("nice is not defined"). After deploying, users may need a hard refresh; consider cache-busting query strings on script tags.
- **Fixture freezing:** the fixture records the old page's 2-decimal display; any change to `legacyRatio` must keep 85/85.
- **Uncompared pages:** other calculator pages are covered only by the unchanged old blank-skipping behavior, not by a comparison.
- A title made only of digits is safe: only keys are checked for the version.

## Open Questions

- Should old startup links restore the old ratio range (min 1 / max 1000) for the graph? Currently left automatic (affects only the sweep/recommendation, not the time at a given ratio).
- Should the old drivetrain "doesn't finish within tmax" case show the old "4" rather than blank? Currently blank (treated as a fixed display error).

## Quick Start for Next Session

```bash
# Restore context
bd show amb-658

# Reference docs
CLAUDE.md   # "Saved links (URL parameters)" section

# Key files to read first
js/calculators.js          # LINK_VERSION, linkVersion, url_query, url_query_set, applyLegacyMotorSpecs
js/mechanism_legacy.js     # legacyRatio
js/mechanism.js            # applyLegacyRatio, legacy defaults (top of file)
js/drivetrain.js           # legacyDefaults (top), stopAfter in simulate()
test/link_compat.js        # old-vs-new browser harness

# Evidence / data files
test/fixtures/legacy_mechanism_links.json

# Verify current state
for f in test/*.test.js; do node $f; done

# Next action
Rebuild docs/drivetrain.pdf from docs/drivetrain.tex
```

## Session Closed
**Closed at:** 2026-12-13 00:33
**Commit:** the `session: saved-link-compat` commit that includes this note
**Session status:** Handed off to next session
