# Reduction Swap calculator rebuilt in step-card layout, search moved to a tested module, 6 calculation errors fixed

**Date:** 2026-12-19
**Status:** COMPLETED (committed 84f7b7a, pushed to origin/refactor, beads dolt-pushed)
**Bead(s):** amb-mj7.9 (closed); amb-mj7.10 (filed, open); amb-uqd.10 (notes appended)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design (now 3/10 children closed); umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `8`
**Parent:** `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > this

---

## Related Handoffs

- `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` and `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` — earlier pages of the same epic; their layout (chain_belt.css / gearbox_options.css) was the template for this page. Already in the chain above.
- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md` — 375/768 px checks; shared header overflow tracked in amb-8ag. Not touched this session.

## Since Last Handoff

- Parent's "Where We're Going" step 1 (next amb-mj7 child) **was taken**: the user said "work on amb-mj7.9" (Reduction Swap), the last child in the list.
- Parent's link_compat procedure (master worktree as `old`, junction to the repo as `new`, `python -m http.server 8124`) was reused unchanged and worked first time. This time an extra **results-table comparison** helper was written in the page console (link_compat.js only compares inputs plus `#recommendation`/`#checks`, which this page doesn't have).
- **New rule from the user mid-session:** "amb-mj7 beads should also check for math errors or inconsistencies". This session applied it to Reduction Swap (6 fixes). The user then asked for a bead to audit pages refactored before the rule existed → **amb-mj7.10** filed (mechanism, drivetrain, chain_belt, gearbox_options).
- Parent items still not done: amb-mj7 children .1 Beam Bending / .4 Lead Screw / .5 Motor Curves / .6 Planetary / .7 Pneumatics / .8 Projectile, plus new .10; amb-uqd.5 (gearbox_options.tex), amb-uqd.4 (chain_belt.tex), amb-uqd.1 (drivetrain.pdf + all_docs.pdf), amb-uqd.10 (reduction_swap.tex, now unblocked), amb-8ag (header at 375 px).
- Parent open questions (negative loads in Mechanism, MAX buttons on early-return) untouched.
- Parent's open question from gearbox session ("move gearbox calc into a testable function") — this session did exactly that for Reduction Swap (`js/reduction_swap_math.js`), which is a pattern to reuse for gearbox in amb-mj7.10.

## Reference Documents

- `CLAUDE.md` / `AGENTS.md` — handoff sequence (commit → push → bd dolt push → /handoff → Session Closed commit); "Saved links" checklist items 1–4.
- `test/link_compat.js` — browser saved-link comparison against `master` (usage at top). Compares only `input[id]`/`select[id]` values plus `#recommendation`/`#checks` text.
- `css/mechanism.css` — shared step-card styles (`.page-element.step`, `.step-num`, `.form`, `.field`, `.tip`, `.blurb`, `.break`); `div.field > label:first-child` has `min-width: 8em; white-space: nowrap`.

## The Goal

Bring the refactor branch's calculators to the new design (step cards, short labels, unit column, ⓘ tips, result card) while keeping saved links (`?=Title&...` from master, `?2=Title&...` from refactor) opening with the same inputs and results, except deliberately fixed calculation errors named in the commit. From this session on, every amb-mj7 page also gets a math check (formulas, units, float edges, consistency with other pages). This session's slice: amb-mj7.9, the Reduction Swap Selector (`reduction_swap.html`), which finds gears/pulleys/sprockets giving a new ratio at (nearly) the same center-to-center distance as an existing reduction.

## Where We Are

- **amb-mj7.9 closed.** Commit `84f7b7a` on `refactor`, pushed (`3444e4c..84f7b7a`); `bd dolt push` → "Push complete."
- **amb-mj7.10 filed** (P2, parent amb-mj7): "Math audit of already-refactored calculator pages" — mechanism (Ratio+Startup), drivetrain, chain_belt, gearbox_options. Description asks to check formulas, unit factors, float-edge filters and cross-page consistency (e.g. pitch diameter `teeth·pitch/π` on chain_belt vs reduction_swap), fix real errors, name them in the commit, follow the Saved links checklist.
- **amb-uqd.10** (docs/reduction_swap.tex) got appended notes: step cards; odd chain link counts marked; overlapping pulleys excluded; overdrive (ratio < 1) supported. It is now unblocked.
- **`reduction_swap.html`** rebuilt: intro card, `#current` (step 1 "Current reduction"), `#desired` (step 2 "New ratio"), `#ranges` (step 3 "Parts to try (teeth)"), `.break`, `#results` (step 4 "Options"). Loads `css/mechanism.css` and `js/reduction_swap_math.js` (before `calculators.js`).
- **All master field ids kept** (diffed id lists: only additions `intro`, `ranges`, `no_cc`, `no_ratio`, `no_options`). Radio ids `dist`/`gears`/`belt` (name `current`), unit menu values `1` (in) and `0.03937` (mm) unchanged; option **text** changed from `inch` to `in` (text is not saved in links).
- **Step 1 fields:** "Set by" radios (C-C / Gears / Belt/chain); `dist_cc` + `dist_cc-u`; gears `g1`, `g2`, `g_dp` (now `type=number step=any`, default 20), readonly `g_cc` + `g_cc-u`; belt `p1`, `p2` ("Pulley 1/2 teeth"), `links` ("Belt/chain size", unit "teeth"), `pitch` + `pitch-u`, readonly `belt_cc` + `belt_cc-u`; `dist_dev` labelled **"Max C-C deviation"** (was "Max C-C change", user rename) + `dist_dev-u`, default 0.01 in.
- **Step 2:** `ratio` (": 1"), `ratio_dev` ("Max deviation", %, default 5).
- **Step 3:** five rows `{g,p3,p5,s25,s35}_enable` checkbox + name + `_min` "to" `_max`; defaults g 14–84, p3 18–60, p5 18–60, s25 16–72, s35 12–60. Per-row "teeth" unit removed (row overflowed the 300 px card); heading says "(teeth)".
- **Step 4 table columns (user-specified order):** Type | Input | Output | Ratio | **# Links** | **C-C (unit)** | **C-C deviation (unit)**. Deviation = new C-C − current C-C, in the current mode's C-C unit, tip "positive means the axles must move apart". Odd chain link counts render as `59 (odd)` with `td.odd` (muted) and a `title` tooltip "needs a half link".
- **Warnings** `#no_cc` ("Describe the current reduction in step 1."), `#no_ratio` ("Enter the ratio you want in step 2."), `#no_options` ("No reduction fits. Widen…"); the table hides when there are no rows.
- **`js/reduction_swap_math.js` (new):** `beltLinks(pitch,t1,t2,D)`, `beltCC(pitch,t1,t2,links)` (bisection, 100 iterations), `SWAP_PARTS`, `findSwaps(cc, ccDev, ratio, ratioDev, ranges)`; CommonJS export guarded by `typeof module`.
- **`js/reduction_swap.js` rewritten:** `num(id)`, `mode()`, `currentCC()` (computes from the selected mode on every change and refreshes `g_cc`/`belt_cc` displays), `calculate()`.
- **`css/reduction_swap.css` rewritten** on the chain_belt.css pattern: three input cards per row (`flex: 1 1 calc(33% - 28px); min-width: 300px`), unit menus `flex: 0 0 auto` (fixes "mr" squeeze after the label got longer), `div.field.mode` radios nowrap, part rows `label min-width 7.5em`, number inputs 3em.
- **Tests:** `test/reduction_swap_math.test.js` (6 tests) passes; all 6 test files pass (`mechanism_advice`, `mechanism_legacy`, `mechanism_math`, `mechanism_presets`, `reduction_swap_math`, `startup_math`).
- **Browser:** checked on `localhost:8123` (preview server "static"): C-C, Gears, Belt modes; METRIC/IMPERIAL in Gears mode keeps 14 rows; warnings; column order and labels; layout at the default pane width. **Not checked:** 375/768 px widths.
- **Link-check cleanup done:** server on 8124 stopped (TaskStop), `lc/new` junction removed, `lc/old` worktree removed; `git worktree list` shows only the main tree.
- **Calculation fixes** (named in the 84f7b7a message; see Evidence): overlap filter, overdrive bound, pitch/10 solver bug, 1e-9 ratio tolerance, decimal DP, unit buttons clearing current C-C, blank belt C-C when unreachable.

## What We Tried (Chronological)

1. **Onboarding:** read parent handoff, `bd show amb-mj7.9` (description: "only the facelift changes from master. Rebuild to match the refactored mechanism/drivetrain pages… run test/link_compat.js against master"; blocks amb-uqd.10). Claimed it. User's prior pattern ("finish amb-vbr" with no wait) was taken as "work directly", so no go-ahead wait.
2. **Read code:** `reduction_swap.html` (206 lines), `js/reduction_swap.js` (170), `css/reduction_swap.css`; templates `gearbox_options.html/.css`, `chain_belt.html/.css/.js`; `js/calculators.js` (`update_units`, `url_query`, `url_query_set`, unit buttons). Confirmed JS identical to master (`git show master:js/reduction_swap.js | diff`); HTML diff vs master only COPY LINK text, `disabled`→`readonly` on `g_cc`/`belt_cc`, footer.
3. **Bug scan of master JS** (before user's math-check message): found global `current_cc` set by per-input handlers (stale-state bug), A-loop bound `cc·π/pitch` cutting overdrive, `parseInt` DP, float-edge ceil/floor, `console.log(options)`, `.unit` class collision risk with the new design's `span.unit`.
4. **User message: "amb-mj7 beads should also check for math errors or inconsistencies."** Checked belt length formula: `L = 2·√(D² − ((d1−d2)/2)²) + d1·α + d2·(π−α)` with `α = acos((d2−d1)/(2D))` is the standard open-belt length (α = π/2 − φ) ✓. Gear C-C `(N1+N2)/(2·DP)` ✓; search uses 20 DP `(A+B)/40` ✓ (label says 20 DP). Unit factor 0.03937 in/mm ≈ 1/25.4 ✓. Pitch diameter `N·p/π` exact for belts, approximation for chain (true `p/sin(π/N)`, ~1.1% off at 12T) — **kept**, consistent with chain_belt.js. #35 pitch 0.375 in vs chain-belt.json 9.53 mm (0.3752) — same nominal.
5. **Extracted search into `js/reduction_swap_math.js`** with bisection `beltCC` (loop length grows with D) instead of master's secant iteration, and `findSwaps` looping A over the whole range filtered by an overlap check instead of the `cc·π/p` bound.
6. **Test v1** compared `findSwaps` vs a copy of master's search (`oldSearch`/`oldBeltCC` in the test) with exact order → failed: new found fewer rows (e.g. `5mm Belt 28:58` missing).
7. **Diagnosed:** `beltCC` returned NaN for 28:58 because at `lo = |d2−d1|/2` the acos argument was 1.0000000002 → NaN. Fix: clamp to [−1, 1]; also `Math.max(0, …)` under the sqrt. Also confirmed master's extra rows like `#35 17:35` (clearance −0.104 in) and `#25 25:52` (−0.064 in) overlap → intended drops.
8. **Test v2** compared row sets (order can differ by ~1e-4 in C-C) minus overlapping rows → failed at ratio 1: equal pulleys gave `0/0` at D = 0 → NaN. Fix: `(d2 − d1)/(2·D) || 0`.
9. **Test v3:** remaining diffs were `+#25 63:61`, `+#35 42:41` (overdrive, beyond master's bound) and `−#25 62:64` (overlap). Added `masterSkipped(row, cc)` filter (input teeth > cc·π/pitch) to the comparison → all tests pass.
10. **User: "add a bead to check the already refactored pages' math"** → `bd create … --parent=amb-mj7` → amb-mj7.10.
11. **HTML rebuild** via a Python generator (helpers `tip()`, `unit()`, `rng()`), then diffed sorted id lists vs master → only additions.
12. **JS rewrite:** `calculate()` recomputes `currentCC()` every time instead of relying on per-handler globals; table built from `findSwaps`; warnings toggled.
13. **Browser check 1** (`?2=&dist_cc=3&ratio=2`): results correct; layout issues: "Set by" radios wrapped/clipped, part names wrapped. Fixed with mode label `min-width: 0`, nowrap radio labels, part label `min-width: 7.5em; white-space: nowrap`, inputs 3em.
14. **Browser check 2:** part rows still overflowed at "teeth" → removed per-row unit, heading "Parts to try (teeth)".
15. **Browser functional check** (JS in page): gears 20/40 → `g_cc` 1.5, 14 rows; METRIC → 38.1, 14 rows, header "C-C (mm)"; IMPERIAL → 1.5, 14 rows; belt 18/36 #25 0.25 in 60 links → `belt_cc` 4.062, 44 rows, 8 odd; blank ratio → 0 rows, `no_ratio`, table hidden; ratio 20 → `no_options`.
16. **link_compat** (Saved links item 4) with three bases (C-C, Gears, Belt) + custom `tableCmp` on 11 links (Evidence). Found a **third master bug** through the table diff: same-pitch options at exactly the current C-C reported ±0.025 in off (pitch/10 step after convergence) → added regression test.
17. **Closed amb-mj7.9**, appended notes to amb-uqd.10.
18. **User edits after close:** (a) move C-C column right, add "C-C deviation" column, rename "Max C-C change" → "Max C-C deviation"; the longer label squeezed the unit menu to "mr" → added `select[id$=-u] { flex: 0 0 auto }`. (b) "Rename 'belt/chain size' to '# links'" — first applied to both table header and step-1 input (plus unit "teeth"→"links"); **user corrected: "no i meant in the output table not the input"** → reverted the input to "Belt/chain size" / "teeth".
19. **Hand off:** tests rerun (all pass), commit 84f7b7a, push, dolt push, this handoff.

## Key Decisions

- **Recompute the current C-C from the selected mode on every change** instead of master's global `current_cc` set by per-input handlers. Fixes unit buttons zeroing it (belt handler with blank inputs set `current_cc = 0` even in Gears mode). Rejected: patching each handler's `else current_cc = 0`.
- **Bisection for the belt C-C** instead of the secant iteration. Loop length is monotonic in D, so bisection always converges and can't hang. Rejected: keeping the secant with an iteration cap — it also carried the pitch/10 offset bug.
- **Drop overlapping pulleys** (`D ≤ (d1+d2)/2` at pitch circles). Consistent with chain_belt's "Clearance" (pitch-circle gap). Rejected: an outer-diameter check (needs addendum data per part type).
- **Remove the `A ≤ cc·π/p` bound** and rely on the overlap filter. That bound required input pitch diameter ≤ C-C, which wrongly excluded overdrive pairs.
- **Keep pitch diameter `N·p/π` for chain** (not exact `p/sin(π/N)`), matching chain_belt.js; changing it belongs in the amb-mj7.10 audit if at all.
- **Mark odd chain links instead of forcing even counts**: no result is lost, so saved links keep their rows. Rejected: rounding chains to even links (changes results, and chain_belt makes "multiple of 2" optional).
- **1e-9 tolerance on ratio ceil/floor**, same as the gearbox fix (0d99c07).
- **`g_dp` read with parseFloat** (fractional DP) — deliberate change; link_compat shows `g_dp=27.4 → g_cc 1.111 → 1.095`.
- **Teeth ranges keep parseInt and "blank = skip type"** (master behaviour), unlike gearbox's "blank = no limit". Not changed, to keep old links identical.
- **No `LINK_VERSION` bump, no legacy defaults:** no default value changed, no id renamed, no option value changed.
- **Results-table comparison sets, not order:** master's looser solve (0.001-link tolerance) moves C-C by ~1e-4 in and reorders ties.

## Evidence & Data

### link_compat.suite (old = master, new = working tree), three bases

| Base | Fields varied | Diffs | Cause |
|---|---|---|---|
| `&dist_cc=3&ratio=2` | all editable | `links=3` → `belt_cc: 0 → ""` | master showed a bogus 0 in the hidden belt C-C with no pulleys; new leaves blank |
| `&gears=^&g1=20&g2=40&ratio=2` | all editable | `g_dp=27.4` → `g_cc: 1.111 → 1.095`; `links=3` → `belt_cc: 0 → ""` | DP fix (parseInt 27 → 27.4); same blank |
| `&belt=^&p1=18&p2=36&pitch=0.25&links=60&ratio=1.5` | all editable | none | — |

No JS errors in any query. Outputs excluded: `g_cc`, `belt_cc`.

### Results-table comparison (custom `tableCmp`, rows = Type|In|Out|Ratio|C-C|links)

| Link | Rows old→new | Only in master | Only in new | Cause |
|---|---|---|---|---|
| `=T&dist_cc=3&ratio=2` | 52→42 | #35 17:35, 18:36, 19:37, 20:38; #25 25:52…30:57 (all at 2.993) | — | overlap |
| `=T&dist_cc=2.5&ratio=3&dist_dev=0.02` | 38→14 | 24 rows (e.g. 5mm 21:60, #35 13:39, #25 16:50) | — | overlap |
| `=T&dist_cc=76.2&dist_cc-u=0.03937&ratio=2&dist_dev-u=0.03937&dist_dev=0.3` | 63→47 | 16 chain rows at 76.01 / 76.456 mm | — | overlap |
| `=T&gears=^&g1=20&g2=40&ratio=2` | 25→14 | 3mm 26:54…31:59 (1.501), 5mm 18:37…21:40 (1.505), #25 18:37 | — | overlap (e.g. 3mm 26:54 pitch-circle sum/2 = 1.504 > 1.501) |
| `=T&gears=^&g1=24&g2=60&ratio=1.5&g_cc-u=0.03937` | 50→44 | 5mm 28:44…33:49 (53.477 mm) | — | overlap |
| `=T&belt=^&p1=18&p2=36&pitch=0.25&links=60&ratio=1.5` | 78→92 | #35 34:53, #25 44:69…47:72 | 19 rows at exactly 4.062 (#25 32:50…42:60, #35 21:33…28:40) | overlap; **pitch/10 bug** |
| `=T&belt=^&p1=24&p2=24&pitch=5&pitch-u=0.03937&links=80&ratio=1` | 122→165 | — | 43× 5mm 1:1 at 5.512 | pitch/10 bug |
| `=T&dist_cc=4&ratio=1.2&ratio_dev=2&g_enable=$&s35_min=10&s35_max=40` | 15→13 | #35 32:39, 33:40 | — | overlap |
| `=T&dist_cc=2&ratio=0.5` | 20→29 | — | 3mm 54:26…58:30, 54:28; 5mm 40:19…42:21 | overdrive bound |
| `=T&dist_cc=5&ratio=1&dist_dev=0.05` | 467→468 | #25 62:64 | #25 63:61, #35 42:41 | overlap; overdrive |
| `2=T&dist_cc=3&ratio=2&ratio_dev=` | 52→10 | 42 | — | v2 blank loads blank (0 % dev); master can't read `?2=` links — not a regression |

### Solver spot checks (cc = 3 in)

| Part | Teeth | links@3 | master [D, links] | new D | pitch-circle clearance |
|---|---|---|---|---|---|
| 5mm | 28:58 | 74.988 | 3.0012, 75 | NaN (before acos clamp) → 3.0012 | +0.306 |
| 5mm | 30:60 | 76.988 | 3.0012, 77 | 3.0012 | +0.180 |
| #35 | 14:27 | 37.038 | 2.9926, 37 | NaN (before clamp) → ok | +0.553 |
| #35 | 17:35 | 43.037 | 2.9925, 43 | 2.9925 (then dropped) | **−0.104** |
| #25 | 25:52 | 64.056 | 2.9925, 64 | 2.9925 (then dropped) | **−0.064** |

### Browser functional states (localhost:8123)

| Action | Display | Rows | Notes |
|---|---|---|---|
| `?2=&dist_cc=3&ratio=2` | — | 39:81, 40:80, 41:79 gears at 3; 5mm 28:58 at 3.001 (75) | first rows |
| Gears 20/40 | `g_cc` 1.5 | 14 | no warnings |
| METRIC | `g_cc` 38.1, header "C-C (mm)" | 14 | master dropped to 0 rows here |
| IMPERIAL | 1.5 | 14 | |
| Belt 18/36 #25 0.25 in, 60 links | `belt_cc` 4.062 | 44 | 8 odd, first "59 (odd)" |
| ratio blank | — | 0 | `no_ratio`, table hidden |
| ratio 20 | — | 0 | `no_options` |
| Metric with deviation column | 76.2 mm current | gears 0, 5mm 76.23 (+0.03), 3mm 76.156 (−0.044) | column order verified |

Hand check of 4.062: 2D ≈ 15 − π(1.432+2.865)/2 − (1.433)²/(4·4.06) = 15 − 6.75 − 0.126 → D ≈ 4.06 ✓.

### Node tests

| File | Result |
|---|---|
| mechanism_advice.test.js | pass |
| mechanism_legacy.test.js | pass |
| mechanism_math.test.js | pass |
| mechanism_presets.test.js | pass |
| reduction_swap_math.test.js | pass (6 tests) |
| startup_math.test.js | pass |

### Commits

| Hash | Beads | Summary |
|---|---|---|
| 84f7b7a | amb-mj7.9 | Reduction Swap calculator: step-card layout, tested search (message lists all 7 deliberate calc changes and the link_compat result) |

### Master JS bugs found in the scan (before vs after)

| # | Master behaviour (`js/reduction_swap.js` on master, 170 lines) | Effect | Now |
|---|---|---|---|
| 1 | Gears/belt change handlers set global `current_cc = 0` when their own inputs are blank, even if another mode is selected | IMPERIAL/METRIC button (fires change on `g_cc-u`, `pitch-u`, `belt_cc-u`) in Gears mode with blank belt inputs → 0 rows until next edit | computed from the selected mode in `calculate()` |
| 2 | Belt/chain A-loop bound `A ≤ cc·π/pitch` (input pitch diameter ≤ C-C) | overdrive (ratio < 1) pairs missing, e.g. 3mm 55:27 at 2 in | loop whole range, overlap filter instead |
| 3 | No overlap check | sprockets whose pitch circles overlap listed (#35 17:35 at 2.993, clearance −0.104) | `D > (d1+d2)/2` required |
| 4 | `belt_cc` secant always steps D by `pitch/10·sign` after the first evaluation, even when already within 0.001 links | options at exactly the current C-C reported ±pitch/10 off → dropped (19 rows in one link, 43 in another) | bisection |
| 5 | `Math.ceil(A·minR)` / `Math.floor(A·maxR)` without tolerance | exact ratios lost to float error (10·1.1 = 11.000000000000002) | ±1e-9 |
| 6 | `parseInt(g_dp)` | DP 27.4 read as 27 | parseFloat |
| 7 | Current-config belt solver returned a numeric D whose length was NaN (loop too short) | bogus C-C shown | NaN → field left as is |
| 8 | `console.log(options)` every change | console noise | removed |
| 9 | Results header used class `unit` | would overwrite every new-design `span.unit` | renamed `cc-unit` / `dev-unit` |

### Test cases in `test/reduction_swap_math.test.js`

| Test | Inputs | Expectation |
|---|---|---|
| belt C-C solves the loop length | `beltCC(0.25, 16, 32, 60)`; `beltCC(0.25, 16, 32, 10)` | `beltLinks` at D within 1e-9 of 60; second NaN |
| matches master | (cc, ccDev, ratio, ratioDev) = (3, .01, 2, 5), (2.5, .02, 3, 5), (4, .01, 1.5, 2), (5, .05, 1, 5), (3.2, .03, 4.5, 3); default ranges | same row set as `oldSearch` minus overlaps, minus rows master's bound skipped; C-C within 1e-3; links = round(master) |
| overdrive | cc 2, ratio 0.5, p3 18–60 | some 3mm row with input 54–60 |
| exact ratio | cc 21/40, dev 0.001, ratio 1.1, dev 0, g 10–11 | exactly `["Gears 10:11"]` |
| no overlap | cc 2, dev 0.5, ratio 3, s35 12–120 | every row D > pitch-circle sum/2 |
| pitch/10 regression | cc = `beltCC(0.25,18,36,60)`, ratio 1.5, s25 16–72 | #25 32:50 present at cc (1e-6), 74 links |

### Link-check procedure used (reusable)

```bash
LC=<scratchpad>/lc
git worktree add "$LC/old" master
cmd //c mklink //J "<LC win path>\new" "<repo win path>"     # Git Bash
python -m http.server 8124 --directory "$LC"                 # run in background
# cleanup: cmd //c rmdir "<LC>\new"; git worktree remove "$LC/old"
```

In the page console at `http://localhost:8124/` (load link_compat via `eval(await (await fetch("/new/test/link_compat.js")).text())`):

```js
linkCompat.suite("reduction_swap.html", "reduction_swap.html", ["g_cc", "belt_cc"], "&dist_cc=3&ratio=2")
// results table, for pages without #recommendation: rows from tbody, "(odd)" stripped
rows = async url => { /* iframe load, wait 1.5 s, map tbody tr (children > 1) cells joined by "|" */ }
tableCmp = async q => { const [o, n] = await Promise.all([rows(`/old/…?${q}`), rows(`/new/…?${q}`)]); /* onlyOld, onlyNew, sameOrder, counts */ }
```

Run long suites as a promise in a global (`window.lcP = (async () => {...})()`), then `await lcP` in a later call: the console call times out otherwise.

### Commit message (84f7b7a), deliberate-change list as written

```
- belt/chain options whose pulleys/sprockets overlap (pitch circles) are dropped
- overdrive (ratio < 1) options with an input pulley wider than the C-C are listed
- belt C-C solved by bisection; master moved an already-fitting C-C by
  pitch/10, dropping same-pitch options at exactly the current C-C
- 1e-9 ratio tolerance, so exact ratios lost to float error are kept
- gear DP read as a decimal, not truncated to an integer
- unit buttons no longer clear the current C-C in Gears/Belt mode
- belt/chain current C-C left blank when the loop cannot reach around
```

## Code Analysis

- `beltLinks(pitch, t1, t2, D)`: `d = t·pitch/π`; `alpha = acos(clamp((d2−d1)/(2D) || 0))`; returns `(2·√max(0, D² − ((d1−d2)/2)²) + d1·α + d2·(π−α)) / pitch`. In inches; result in links/teeth.
- `beltCC(pitch, t1, t2, links)`: NaN unless all > 0; `lo = |t2−t1|·pitch/π/2`, `hi = links·pitch/2`; NaN if `beltLinks(lo) > links`; 100 bisection steps.
- `findSwaps(cc, ccDev, ratio, ratioDev, ranges)`: `ranges = {g|p3|p5|s25|s35: {min, max}}` for enabled types only; `B ∈ [max(ceil(A·minR − 1e-9), min), min(floor(A·maxR + 1e-9), max)]`; gears `D = (A+B)/40, links ""`; belts `links = round(beltLinks(p, A, B, cc))`, `D = beltCC(...)`, skip unless `D > (A+B)·p/π/2`; keep if `|D − cc| ≤ ccDev`; stable sort by `|D − cc|`. Rows `[type, A, B, B/A, D, links]`.
- `SWAP_PARTS` pitches: gears null (20 DP), 3mm `3/25.4`, 5mm `5/25.4`, #25 `0.25`, #35 `0.375` (inches).
- `currentCC()` (`js/reduction_swap.js`): gears `(parseInt g1 + parseInt g2)/(2·parseFloat g_dp)`; belt `beltCC(pitch·pitch-u, p1, p2, parseInt links)`; dist `dist_cc·dist_cc-u`. Writes `g_cc`/`belt_cc` only when > 0 (no change event, so not saved to links by itself).
- `calculate()`: unit menu = `#${mode()==="gears" ? "g" : mode()}_cc-u` (i.e. `g_cc-u`, `belt_cc-u`, `dist_cc-u`); blank `dist_dev` and `ratio_dev` → 0.
- `calculators.js` interplay: `update_units` is bound on every `select[id$=-u]` before the page's handlers (script order), converts the paired input and triggers its change. Readonly `g_cc` gets written into the link (`g_cc=1.5`) when a unit button fires — same as master, harmless (overwritten on load).
- Page globals `num`, `mode` (const) — no clash with calculators.js/shared.js (grepped).
- Old master quirk preserved in the test as reference: `oldBeltCC` recomputes `target = round(current)` each iteration and always steps D once, even when already within 0.001.

### Layout lessons (300 px cards, `css/mechanism.css` base)

- The shared `div.field > label:first-child { min-width: 8em }` plus three radios overflows a 300 px card: the "Set by" row needed `label:first-child { min-width: 0 }` and `white-space: nowrap` on the radio labels.
- A row of checkbox + 7.5em name + two 3em number boxes + "to" + unit + ⓘ does not fit 300 px: the unit went to the card heading ("Parts to try (teeth)").
- A label longer than 8em ("Max C-C deviation") pushes into the unit `<select>`, which shrank to "mr": unit menus need `flex: 0 0 auto` (chain_belt.css already did this for `select#p-u` only).
- Browsers cache the page CSS: reload it with `link.href = 'css/x.css?v=' + Date.now()` when checking edits.
- `?2=` links store only changed fields; the readonly `g_cc` gets written by `update_units` when unit buttons fire (harmless).

## Files Changed

### Source code
- `reduction_swap.html` — step-card layout; ids kept; table columns Type/Input/Output/Ratio/# Links/C-C/C-C deviation; warnings.
- `js/reduction_swap.js` — rewritten page logic (`currentCC`, `calculate`).
- `js/reduction_swap_math.js` — **new**: `beltLinks`, `beltCC`, `SWAP_PARTS`, `findSwaps`.
- `css/reduction_swap.css` — rewritten for the step cards.

### Tests
- `test/reduction_swap_math.test.js` — **new**, 6 tests: belt C-C solves loop length (+ NaN when too short); matches master's search less overlap/overdrive on 5 cases; overdrive keeps pulleys wider than C-C; exact ratio not lost (10:11 at 1.1, dev 0); no overlapping pulleys listed (#35 12–120 at cc 2 ratio 3); same-pitch option at current C-C (#25 32:50, 74 links) listed exactly.

### Data & results
- None kept. Scratch link-check folders removed.

## User Feedback & Preferences (REQUIRED — never omit)

- Pasted the parent's onboarding prompt plus "work on amb-mj7.9" — work done directly (consistent with last session's "finish amb-vbr").
- "amb-mj7 beads should also check for math errors or inconsistencies" — standing rule for every remaining amb-mj7 page.
- "add a bead to check the already refactored pages' math" → amb-mj7.10.
- "move C-C column to the right. add column 'C-C deviation' which is the difference between the desired and real C-C. rename input 'max c-c change' to 'max c-c deviation'".
- "Rename 'belt/chain size' to '# links'" then **"no i meant in the output table not the input"** — apply UI renames only to the place the user names; don't extend them to similarly-named fields.
- "Hand off" — full CLAUDE.md sequence.
- Standing (CLAUDE.md / earlier sessions): be concise; follow the Saved links checklist; name deliberate calc changes in the commit; fix bugs found on the way rather than only filing them.

## Where We're Going

1. **amb-mj7.10 — math audit of mechanism, drivetrain, chain_belt, gearbox_options.** Consider extracting gearbox's search into a testable module as done here. Cross-page item to check: chain pitch diameter `N·p/π` (chain_belt, reduction_swap) vs exact `p/sin(π/N)`.
2. Next amb-mj7 child (P2): .1 Beam Bending, .4 Lead Screw, .5 Motor Curves, .6 Planetary, .7 Pneumatics, .8 Projectile. Recipe: chain_belt/gearbox/reduction_swap as templates; short labels, unit column, ⓘ tips, result card; **math check**; move non-trivial math into a `js/<page>_math.js` with a node test against master's algorithm; link_compat vs master plus a results comparison.
3. amb-uqd.10: `docs/reduction_swap.tex` + PDF (and `docs/all_docs.pdf`, see bd memory all-docs-rebuild). Also amb-uqd.5 (gearbox_options.tex), amb-uqd.4 (chain_belt.tex), amb-uqd.1 (drivetrain.pdf + all_docs.pdf).
4. Check reduction_swap at 375/768 px (and amb-8ag shared header at 375 px).

## Risks & Blockers

- Old Reduction Swap links now list different options (intended; all named in 84f7b7a): fewer chain rows (overlaps), more overdrive rows, more same-pitch rows at the exact current C-C.
- Overlap check uses pitch circles; real sprocket/pulley outer diameters are larger, so a row with small positive clearance can still collide physically.
- Layout not checked at phone widths; the table has 7 columns and no horizontal scroll wrapper.
- The `(odd)` tooltip is a plain `title`, not tipso; it doesn't show on touch devices.

## Open Questions

- Should chains be limited to even link counts (or offer a "multiple of" like chain_belt) instead of only marking odd counts?
- Should blank teeth range limits mean "no limit" (as on gearbox_options) instead of skipping the part type?
- Should the overlap check include a clearance margin (outer diameter or a fixed gap)?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-mj7.10
bd show amb-mj7
bd ready

# Key files (templates and the new testable-math pattern)
reduction_swap.html js/reduction_swap.js js/reduction_swap_math.js css/reduction_swap.css
test/reduction_swap_math.test.js
gearbox_options.html js/gearbox_options.js chain_belt.html js/chain_belt.js
css/mechanism.css js/calculators.js test/link_compat.js

# Verify current state
for f in test/*.test.js; do node $f; done

# Next action
# claim amb-mj7.10 (bd update amb-mj7.10 --claim) and audit gearbox_options.js / chain_belt.js math first
```

## Session Closed
**Closed at:** 2026-12-19 16:51
**Commit:** the `session: reduction-swap-refactor` commit that includes this note
**Session status:** Handed off to next session
