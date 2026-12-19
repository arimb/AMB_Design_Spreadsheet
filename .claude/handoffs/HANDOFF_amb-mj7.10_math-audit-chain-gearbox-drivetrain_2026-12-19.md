# Math audit (amb-mj7.10): chain_belt, gearbox_options and drivetrain fixed and committed; mechanism (Ratio + Startup) is the last page left

**Date:** 2026-12-19
**Status:** IN PROGRESS (3 of 4 audit sub-beads closed; commits d9a31ae, 76f3429, bf41727 pushed to origin/refactor; beads dolt-pushed)
**Bead(s):** amb-mj7.10 (in progress, parent of the audit); amb-mj7.10.1 chain_belt (closed), amb-mj7.10.2 gearbox_options (closed), amb-mj7.10.3 drivetrain (closed), amb-mj7.10.4 mechanism Ratio + Startup (open, next)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design; umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `11`
**Parent:** `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > this

(The amb-nra handoffs — `HANDOFF_amb-nra_src-folder-layout_2026-12-19.md`, `HANDOFF_amb-nra_netlify-deploy-verify_2026-12-19.md` — sit between projectile and pneumatics in time but are a separate work stream: `src/` move and Netlify deploy, no calculator math.)

---

## Since Last Handoff

- Parent's "Where We're Going" step 1 was **amb-mj7.10 math audit** (mechanism, drivetrain, chain_belt, gearbox_options), "audit gearbox_options.js / chain_belt.js math first". This session did exactly that: user said "work on amb-mj7.10", then "break down into sub-beads for each calculator that needs to be checked. claim chain-belt and look into the issue you found".
- Sub-beads created under amb-mj7.10: `.1` chain_belt, `.2` gearbox_options, `.3` drivetrain, `.4` mechanism (Ratio + Startup). `.1`–`.3` closed this session; `.4` open.
- Parent's cross-page question "chain pitch diameter `N·p/π` vs exact `p/sin(π/N)`" — **kept** `N·p/π` (consistent with reduction_swap; ~1.1% off at 12T). Not changed; still an open question.
- Parent step 2 (amb-mj7.11 page width on other refactored pages) — partly touched: chain_belt card layout changed (fit-content cards, card 4 beside card 3) at user request, scoped to `chain_belt.css`. The shared `mechanism.css` fix is still amb-mj7.11.
- User asked mid-session to **confirm the sessions since .10 was filed checked all math** for their pages. Answer (verified from handoffs): yes — reduction_swap (amb-mj7.9, 6 fixes, 84f7b7a), projectile (amb-mj7.8, 5 fixes, c98716d), pneumatics (amb-mj7.7, air-use fix, e3b3e74) each had a full math pass with a node test vs master; the two amb-nra sessions touched no math. Open questions they left (projectile air density 0 °C, Cl curve unsourced; pneumatics compressor curves unsourced, one-pressure model) are model choices, not found errors.
- Parent risk "server lives in the scratchpad" did not materialize: `http://localhost:8124/` (dir `…\scratchpad\228409947896\lc`, `old/` = master worktree, `new/` = junction to repo) still served 200 this session.
- New risk materialized: running `linkCompat.suite` on gearbox_options with a two-stage base **froze the Chrome renderer** (tab 1245106686); it could not be closed by tool ("still open 10 seconds after…"). Left open; user may need to close it.

## Reference Documents

- `CLAUDE.md` — "Saved links (URL parameters) — check on every change" (4-item checklist, LINK_VERSION 2, legacy `?=` links); "Handoff — always the full sequence" (commit → push → bd dolt push → /handoff → Session Closed commit+push).
- `test/link_compat.js` — browser saved-link comparison against master (`linkCompat.suite(oldPage, newPage, outputs, base, workers)`); compares only `input[id]/select[id]` values + `#recommendation`/`#checks` text, **not result tables**.
- bd memories (`bd memories handoff`) — handoff pointer chain.
- Prior handoffs with the math patterns: `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` (bisection beltCC, 1e-9 tolerance), `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` (x-before-v integration fix, bit-identical test pattern), `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` (drivetrain battery/duty model, slip display).

## The Goal

Bring every calculator on the `refactor` branch to the new design while old `master` links (`?=Title&...`, link version 1) still open with the same inputs and results, except calculation errors fixed on purpose and named in the commit. Version-2 links (`?2=`) were never released and need no compatibility handling (LINK_VERSION stays 2). Since amb-mj7.9 every refactor also includes a math check; amb-mj7.10 back-fills that check for the four pages refactored before the rule existed: chain_belt, gearbox_options, drivetrain, mechanism (Ratio + Startup). This session completed three of the four; mechanism remains.

## Where We Are

- **amb-mj7.10.1 chain_belt — closed, commit `d9a31ae`.**
  - `src/js/ui/chain_belt.js`: the "Run calculation" handler no longer has master's two secant loops. It reads `t1`, `t2`; by-links mode `target = parseInt(#links)`; by-distance mode `target = round(beltLinks(+pitch, t1, t2, approx) / mod) * mod` (round = Math.round/ceil/floor from `#round` Nearest/Up/Down; `mod = parseInt(#mod || 1)`; `approx > 0` else NaN) and writes `#links`; then `D = beltCC(+pitch, t1, t2, target)`, `clearance = D - (diam1+diam2)/2`.
  - Warnings in step 4: `#too-short` shown when `pitch > 0 && target > 0 && t1 > 0 && t2 > 0 && !(clearance >= 0)` — text "The {chain|belt} isn't long enough: the {sprockets|pulleys} overlap. Use a longer {chain|belt}."; `#may-hit` when `clearance >= 0 && clearance < 2*pitch` — "The {sprockets|pulleys} are less than 2 pitches apart, so their teeth may hit. Check the geometry in CAD." Part words: belt/pulleys when type ≠ Custom and `dimensions[type][5] === "b"`, else chain/sprockets.
  - `#p` change handler: `pitch = +val` and re-triggers `t1, t2` change so pitch diameters update (master left them stale in Custom).
  - `#p-u` handler: `.off("change", update_units)` (shared converter computed `"in"/"mm"` → NaN and blanked Custom pitch); converts Custom pitch itself by 25.4 only when `$(this).data("unit-factor") !== this.value` (url_query sets unit-factor to the new value before triggering, so link loads do not double-convert), triggers `#p` change so the link stores p after p-u, then sets `data("unit-factor", this.value)`.
  - Custom type clears reference dims with `$("#dimensions input")` (was `div#dimensions input`, broken since the refactor turned `#dimensions` into a `<details>`).
  - `src/pages/chain_belt.html`: loads `../js/math/reduction_swap_math.js` before `calculators.js`; adds `div.warnings` with `span.warn#too-short` and `span.warn#may-hit` (inline `display: none`) at the end of `#step-answer`; removed `<div class="break">` before card 4.
  - `src/css/chain_belt.css`: `#intro { flex: 1 1 100% }`; `#step-answer { flex: 0 1 auto }`; `#step-type, #step-teeth, #step-size { flex: 0 1 auto }` (was `flex: 1 1 calc(33% - 28px); min-width: 300px`); `div.warnings { width: 0; min-width: 100%; display: flex; flex-direction: column; gap: 10px; margin-top: 10px }`; `span.warn { color: rgb(205,0,0); text-align: center; font-weight: bold }`.
  - `src/js/math/reduction_swap_math.js` line 1 comment now says it is also used by the Chain/Belt page.
  - `test/reduction_swap_math.test.js`: `beltCC(0.25, 8, 8, 4)` is NaN (equal sprockets, links < teeth, master froze); new test "belt C-C matches chain_belt's old solver within 0.01 in where the loop fits" with a verbatim `masterByLinks` copy.
- **amb-mj7.10.2 gearbox_options — closed, commit `76f3429`.**
  - `src/js/ui/gearbox_options.js`: new inner helper `outside(v, id)` — `(min !== "" && v < min/$("select#min"+id+"-u").val() - 1e-9) || (max !== "" && v > max/$("select#max"+id+"-u").val() + 1e-9)`; used for OD limits `1d..4d` with `(gear.last()+2)/20` and C-C limits `12`, `34`, `14` with `(gA.last()+gB.last())/40`. Teeth limits (`min1..max4`, compared to `gear[0]`) unchanged (integers).
- **amb-mj7.10.3 drivetrain — closed, commit `bf41727`.**
  - New `src/js/math/drivetrain_math.js`: `motorModel(wf, Ts, If, Is)` → `{ km: Ts/(Is-If), ke: 12*(1-If/Is)/wf, R: 12/Is }`; `simulateSprint(p, ratio)` — the former page `simulate()` with page reads turned into `p` fields and the two fixes; returns `freeSpeed` in m/s (page divides by `#free_speed-u`). CommonJS export guarded by `typeof module`.
  - `src/js/ui/drivetrain.js`: `simulate(ratio)` is now a wrapper building `p` (`opt = id => val === "" ? null : +val` for `ilim`, `slim`, `vramp`, keeping master's "blank = no limit, "0" = 0" semantics) and calling `simulateSprint`, then `sim.freeSpeed /= $("#free_speed-u").val()`. `readMotor()` unchanged (sets globals `wf, Ts, eff, If, Is`, all motors summed).
  - `src/pages/drivetrain.html`: loads `../js/math/drivetrain_math.js` after `shared.js`.
  - `test/drivetrain_math.test.js`: 4 tests (see Evidence).
- **Tests:** all 9 files pass: `drivetrain_math`, `mechanism_advice`, `mechanism_legacy`, `mechanism_math`, `mechanism_presets`, `pneumatics_math`, `projectile_math`, `reduction_swap_math`, `startup_math`.
- **Pushed:** `ab602e8..bf41727 refactor -> refactor`; `bd dolt push` → "Push complete."
- **Not checked:** chain_belt in a real narrow window (iframe frame test only); chain_belt "Reference dimensions" opened (may widen card 1); card 3 vs card 4 height mismatch on the shared 700–900 px row; gearbox two-stage link_compat (froze browser); gearbox has no node test (search still inline in UI); drivetrain graphs not visually re-checked after the change; drivetrain at narrow widths.

## What We Tried (Chronological)

1. **Onboarding** (user pasted the parent's onboarding prompt + "work on amb-mj7.10"): read parent handoff (seq 10), `bd show amb-mj7.10`, ran all 8 tests (pass), server 200. Skimmed `chain_belt.js` solver and `gearbox_options.js` filters; flagged chain_belt's secant loop (same `pitch/10` start step as reduction_swap's, no iteration cap, `pitch` string after `#p` edit, acos NaN when too short). Waited for go-ahead.
2. **Sub-beads** (user: "break down into sub-beads for each calculator … claim chain-belt and look into the issue you found"): `bd create "Math audit: <page>" --parent amb-mj7.10` ×4 → `.1`–`.4`; claimed `.10` and `.10.1`. Confirmed `src/js/ui/chain_belt.js` math is identical to master's `js/chain_belt.js` (diff only paths).
3. **Node harness of master's chain_belt loops** (`scratchpad\…\cb.js`, `cb2.js`, `cb3.js`): copied `byL`/`byD` verbatim with an iteration cap of 10000, swept pitch {0.25, 0.375, 3/25.4, 5/25.4, 0.5} × t1 8..80 step 6 × t2 8..80 step 7 × links/approx grids, compared to `beltCC`. First run: 71,500 cases, 75 hangs, 1355 NaN mismatches, 6886 "bad" (many were mis-classified infeasible inputs). Second run categorised by feasibility (Lmin = `beltLinks` at Dmin = |d2−d1|/2): "L infeasible HANG" 5075, "L infeasible negD" 2785 (e.g. 8T/15T 10 links → D = −0.257), "L infeasible ok" 5800 (C-C shown for impossible loops), "L feasible WRONG" 1688, "D feasible WRONG" 2087. Third run measured the "wrong" sizes: max |err| 0.0071 in, typical 0.0001 in (master stops at 0.001 links); byD mismatches mostly at target == Lmin where `beltCC` returns NaN for an exactly-minimal loop.
4. **User question mid-run: "confirm that the sessions since .10 was filed have checked all of the math…"** → grepped the mj7.9/.8/.7/vbr/nra handoffs; answered yes with a per-session table (see Since Last Handoff).
5. **Proposed fix → user: "yes. also add warning if clearance is negative that the chain/belt isn't long enough and the pulleys/sprockets, or if clearance is less than 2*pitch that they *may* intersect, check geometry in CAD".** Considered moving `beltLinks`/`beltCC` into a new shared `belt_math.js`; rejected (cross-require between classic-script globals and CommonJS is awkward) → chain_belt page just loads `reduction_swap_math.js` (checked no global name clashes: `beltLinks, beltCC, SWAP_PARTS, findSwaps` vs chain_belt's `units, dimensions, pitch, diam1, diam2, dist_decimals` and calculators.js globals).
6. **Browser check 1** (tab 1245106686, `/new/src/pages/chain_belt.html`): default #25H 18/36 approx 6 → links 75, dist 5.957, clearance 3.808; by-links 20 → blank dist + too-short warning; 8/8 links 4 → blank + warning (no freeze); 8/8 links 16 → dist 1, clearance 0.363 < 0.5 → may-hit warning; links 10 → dist 0.25, clearance −0.387 → too-short; Custom p 0.5 → diam1 1.273 (fixed). **Found:** Custom + p-u mm → p blank, diam 0, and too-short warning shown although the problem was the missing pitch.
7. **Unit bug diagnosis:** `update_units` in `calculators.js` divides by `$(this).val()`, but `#p-u` options are `in`/`mm` (no numeric value) → NaN. Same in master (`git show master:js/calculators.js`). Can't change option values (links store `p-u=in|mm`, checklist item 2). First fix: convert in chain_belt's p-u handler without guard + trigger p change → **link order bug**: link became `…&p=12.7&…&type=Custom&p-u=mm`; on reload p-u would convert 12.7 again. Second fix: guard with `data("unit-factor") !== this.value` (url_query sets it before triggering). Verified link reload → p 12.7 mm, dist 203.2; mm→in→mm round trip 12.7 ↔ 0.5; METRIC/IMPERIAL header buttons: 0.25 in ↔ 6.35 mm, dist 1 ↔ 25.4.
8. **link_compat chain_belt** (5 suites, outputs `links, dist, chain_length, clearance, diam1, diam2`): byd base `&t1=18&t2=36&approx=6` → 0 diffs; byl `&by_l=^&t1=18&t2=36&links=60` → 0; Custom `&type=Custom&p=0.5&t1=8&t2=8&by_l=^&links=40` → 6 diffs, all reference dims (`width/thickness/adder/weight/load_rating` blank in master, #25H values in new) → **found regression from the refactor**: `div#dimensions input` no longer matches `<details id="dimensions">` → fixed to `#dimensions input`. Rerun: Custom 1 diff (only the `p-u=mm` variant: master `p ""`, new 0.5 — fix 3); belt `&type=5mm+HTD&t1=24&t2=36&approx=4` → 0; impossible `&by_l=^&t1=18&t2=36&links=20` → 7 diffs, all `dist: -0.117 → ""; clearance: -2.266 → ""` (fix 1). Query strings had to be stripped from the JS return value (the extension blocks "Cookie/query string data").
9. **User: "make card 4 width fit not full page (keep centered)"** → `#step-answer { flex: 0 1 auto; margin-left/right: auto }`. Measured centred (237 px each side at 1180 main). Noticed `links` became −2 (stray scroll on a number input) → negative links show no warning and chain length −0.5 (same as master; left).
10. **User: "same for all cards (relevant on smaller screen)"** → cards 1–3 `flex: 0 1 auto` (removed `min-width: 300px` and the 33% basis). Frame test showed card 4 still full width at ≤600 px because the warning's max-content (~706 px) set its width → `div.warnings { width: 0; min-width: 100% }` so the card width comes from its fields and the warning wraps (3 lines, 63 px tall).
11. **User: "cards 3 and 4 don't go next to each other for page width that fits 2 cards"** → removed `<div class="break">` from `chain_belt.html`. Then rows at 700–900 px were off-centre (size at left 8, answer pushed right) because card 4's auto margins absorbed the free space → removed card 4's margins; `main` (main.css) already has `justify-content: center`. Final layout table in Evidence.
12. **User: "yes, commit and move to gearbox_options"** → commit `d9a31ae`, closed `.1`, claimed `.2`.
13. **gearbox_options audit:** read `calc_gearbox`; gear JSON (`src/ref/gears-{am,rev,vex,wcp}.json`): shaft types with `diam` (hex across corners 0.577 / 0.433, CIM 0.315, Falcon 0.293, MAXSpline 1.376 …) and `gears` arrays `[teeth]` or `[teeth, c-c-teeth]` (profile-shifted pinions, e.g. `[10,12]`, `[8,10]`, `[14,16]`). Ratio uses `gear[0]`, size/C-C use `gear.last()` ✓. Float-edge test in node: `N/20+0.1` ≠ exact for 25 N in 6..100 (e.g. 22 → 1.2000000000000002); mm limits miss 42 N; C-C `S/40` exact in inches but 75 values miss in mm (e.g. 0.3 in = 7.62 mm). → `outside()` helper with 1e-9 and `(N+2)/20`.
14. **gearbox browser verification:** started `linkCompat.suite` two-stage (`&ratio=9&rat_dev=5&2st=^`) plus single-stage suites with 4 workers → **renderer froze** (CDP Runtime.evaluate timed out ×3). Opened new tab 1245106689, old tab could not be closed. Did direct single-stage table comparisons instead (see Evidence): exact-limit cases now find the gear, no-limit baseline identical (17 gearboxes). A C-C-in-mm case showed master listing 3:1 gearboxes with max C-C 0.35 in → traced to **master's `max14` dividing by `select#min14-u`**; already fixed and named in `0d99c07` (amb-mj7.3). No node test added (search inline in UI).
15. **User: "yes, commit and move to drivetrain"** → commit `76f3429`, closed `.2`, claimed `.3`.
16. **drivetrain audit:** read `simulate`, `showFeedforward`, `recompute`; checked unit factors in `drivetrain.html` (`mot_ts-u` Nm 1 / oz-in 0.00706 / ft-lbs 1.35582; `weight-u` lbs 0.453592 / kg 1; `wheel_diam-u` in 0.0254 / mm 0.001; `dist-u` ft 0.3048 / m 1; `free_speed-u` ft/s 0.3048 / m/s 1). Compared motor models: `startup_math.js` uses `kB = 12/wf`, `R = 12/(Is-If)`, `i = (V - w·kB)/R + If`, `T = kT(i - If)` → consistent with specs. Drivetrain (and master `js/drivetrain.js` lines 93–95) uses same R/ke but **without `+ If`** in the current, so torque `(I - If)·km` has a constant friction term and the motor misses its specs by If/(Is−If). Also `s.v += a h; s.x += s.v h + ½ a h²` (new v) — same bug as projectile fix #1. Reported to user with options; user: "yes, fix both".
17. **Fix design:** keep friction semantics (needed for Coast: disconnected motors decelerate by `-If·km`), choose `R = 12/Is`, `ke = 12(1 − If/Is)/wf` so stall (I = Is → T = Ts) and free (I = If → w = wf) both hold. Extracted `simulateSprint(p, ratio)` into `src/js/math/drivetrain_math.js`; test file built by Python from the HEAD `simulate` text (saved to `scratchpad\…\old_sim.js` via `git show HEAD:src/js/ui/drivetrain.js`), with `fixed` flag swapping the two lines, a stub `$` returning `String(inputs[id])`, and globals `wf, Ts, If, Is, eff`. All 4 tests passed first run.
18. **Effect measurement** (`scratchpad\…\eff.js`, sweeping ratio 3..15 step 0.05): see Evidence table.
19. **drivetrain link_compat vs master** (base `&dist=20&g1a=1&g1b=6.75`, outputs `free_speed, push_current, sprint_time, total_ratio`, 2 workers, ~60 s): 25 links with diffs, **every diff is `sprint_time`** (master's sprint time already differed because of amb-b93/amb-cfc fixes, e.g. `g1b: 2.6 → 1.94`); `odd = []`, `errs = []`.
20. **User: "commit and handoff"** → commit `bf41727`, closed `.3`, `git push` (ab602e8..bf41727), `bd dolt push` complete, this handoff.

## Key Decisions

- **Reuse `beltLinks`/`beltCC` from `reduction_swap_math.js` on chain_belt** (load the file on the page) instead of a new shared module or patching the secant loop. One tested solver for both pages; bisection can't hang. Rejected: `belt_math.js` split (would touch reduction_swap page + test and needs a cross-module require pattern); iteration cap on the secant (keeps the infeasible-input outputs wrong).
- **Accept ≤0.007 in shifts on valid chain_belt links** (master's 0.001-link tolerance) as part of the named solver fix rather than reproducing master's loop.
- **Too-short message covers both "no C-C" and "negative clearance"** with one text; guarded by `pitch > 0` so a missing pitch doesn't look like a short chain.
- **Custom pitch unit conversion in chain_belt.js, not by changing option values**: links store `p-u=in|mm` (checklist item 2). Guarded by the unit-factor data to skip conversion during link loads. Left master's `approx` conversion untouched (it is correct by accident of link write order: the approx `.val()` change is not triggered, so links keep the inch value before `p-u`).
- **Left as-is on chain_belt:** `parseInt(#mod)` (0.5 → 0 → blank result), negative links (no warning, negative chain length), chain pitch diameter `N·p/π`.
- **Fit-content cards via flex `0 1 auto` + main's existing `justify-content: center`**, not auto margins (auto margins defeat row centring when cards share a row). `div.warnings { width: 0; min-width: 100% }` so warnings never set the card width.
- **gearbox: one `outside()` helper with 1e-9** (same tolerance as the existing ratio filter) instead of 14 edited comparison lines; OD `(N+2)/20` for an exact value. No module extraction (user didn't ask; would be a much larger diff) → gearbox still has no node test.
- **Drivetrain motor fix keeps free current as friction** (`T = (I - If)·km`) and changes R/ke, rather than adopting startup's `+If` current model: the Coast stop relies on friction, and the change stays two lines. Both pages now reproduce the specs exactly.
- **Drivetrain `kV = 12·ratio/(wf·r)` and no kS left unchanged**: standard WPILib-style estimate, not an error.
- **Test against the verbatim previous loop with a `fixed` flag** (pneumatics pattern) → proves only the two lines changed, bit-identically, over 33 runs. Rejected: tolerance comparison.
- **No LINK_VERSION bump** for any of the three pages (user rule: v2 unreleased; fixes named in commits instead).

## Evidence & Data

### Commits this session (all on `refactor`, pushed)

| Hash | Bead | Summary |
|---|---|---|
| d9a31ae | amb-mj7.10.1 | Chain/Belt: shared C-C solver, overlap warnings, Custom pitch fixes, fit-content cards |
| 76f3429 | amb-mj7.10.2 | Gearbox Options: keep gears exactly at a size or C-C limit |
| bf41727 | amb-mj7.10.3 | Drivetrain: motor model matches its specs, position from step start speed; sim in drivetrain_math.js |

### chain_belt master solver stress test (71,500 cases; pitch × teeth × links/approx grid)

| Category | Count | Example (pitch, t1, t2, links → master D) |
|---|---|---|
| by-links, infeasible, HANG | 5075 | 0.25, 8, 8, 1 (equal sprockets, links < teeth) |
| by-links, infeasible, negative D | 2785 | 0.25, 8, 15, 10 → −0.257 |
| by-links, infeasible, positive D shown | 5800 | 0.25, 8, 15, 1 → 0.125 |
| by-links, feasible, off > 1e-4 | 1688 (5587 at step 1) | max |err| 0.0071 in; typical 0.0001 |
| by-distance, feasible, off | 2087 | mostly target == Lmin (beltCC NaN for exactly-minimal loop) |
| max iterations when converging | 9 | — |

### chain_belt browser results (new page, #25H Chain p 0.25 in)

| Input | links | dist | clearance | warning |
|---|---|---|---|---|
| 18/36, approx 6 (nearest) | 75 | 5.957 | 3.808 | — |
| 18/36, 20 links | 20 | blank | blank | too-short |
| 8/8, 4 links (master froze) | 4 | blank | blank | too-short |
| 8/8, 16 links | 16 | 1 | 0.363 | may-hit (< 0.5) |
| 8/8, 18 links | 18 | 1.25 | 0.613 | — |
| 8/8, 10 links | 10 | 0.25 | −0.387 | too-short |
| Custom p 0.5, 8/8, 40 links | 40 | 8 | 6.727 | — (diam 1.273) |
| same, p-u → mm | 40 | 203.2 | 170.86 | — (p 12.7, diam 32.34) |

### chain_belt link_compat vs master (after all fixes)

| Base | Diffs | Explanation |
|---|---|---|
| `&t1=18&t2=36&approx=6` | 0 | — |
| `&by_l=^&t1=18&t2=36&links=60` | 0 | — |
| `&type=Custom&p=0.5&t1=8&t2=8&by_l=^&links=40` | 1 (`p-u=mm` variant) | master blanked p (fix 3); new keeps 0.5 (mm) |
| `&type=5mm+HTD&t1=24&t2=36&approx=4` | 0 | — |
| `&by_l=^&t1=18&t2=36&links=20` | 7 | `dist −0.117 → ""`, `clearance −2.266 → ""` (fix 1, impossible loop) |

Before the `#dimensions` selector fix the Custom suite had 6 diffs (reference dims not cleared).

### chain_belt card layout (frame test, final)

| Width | type | teeth | size | answer | rows |
|---|---|---|---|---|---|
| 375 | 15–345 | 38–322 | 26–334 | 26–334 | 4 stacked, centred |
| 600 | 128–458 | 151–434 | 139–446 | 139–446 | 4 stacked |
| 700 | 28–358 | 389–672 | 27–335 @490 | 366–673 @490 | 1+2 / 3+4 |
| 800 | 78–408 | 439–722 | 77–385 | 416–723 | 1+2 / 3+4 |
| 900 | 128–458 | 489–772 | 127–435 | 466–773 | 1+2 / 3+4 |
| 1000 | 9–339 | 370–653 | 684–991 | 346–654 @445 | 1+2+3 / 4 |
| 1250 | 134–464 | 495–778 | 809–1116 | 471–779 | 1+2+3 / 4 (main 1180 max) |

Page `scrollWidth` 402 at 375 px earlier = shared header (amb-8ag), main itself fits (360–375).

### gearbox float-edge misses (node, N 6..100, sums 12..200)

| Limit | Misses | Examples |
|---|---|---|
| OD, inch limit | 25 | 7 → 0.44999999999999996, 14 → 0.7999999999999999, 22 → 1.2000000000000002 |
| OD, mm limit | 42 | 7 → 11.43 mm, 10 → 15.24 mm, 12 → 17.78 mm |
| C-C, inch | 0 | S/40 is exact |
| C-C, mm | 75 | 0.3 in = 7.62 mm, 0.375 in = 9.525 mm |

### gearbox table checks (single stage, master vs new)

| Link | master | new |
|---|---|---|
| `1st=^&ratio=2&rat_dev=0&min1d=1.2&max1d=1.2` | 0 rows | 1: 2:1 exact 22:44 |
| `1st=^&ratio=2&rat_dev=0` | 17 rows (ungrouped) | 1 group "16:32 +16" (17 gearboxes) |
| `1st=^&ratio=2&rat_dev=0&min14=0.85&max14=0.85` | 0 | 0 (no integer pair) |
| `…&min14-u=25.4&min14=30.48&max14-u=25.4&max14=30.48` | 0 | 1: 16:32 |
| `1st=^&ratio=3&rat_dev=0&max14-u=25.4&max14=8.89…` | 16:48, 18:54, 20:60 | none (master max14 used min14-u → 8.89 in; fixed in 0d99c07) |

### drivetrain fix effect (ratio sweep 3..15 step 0.05)

| Setup | before (6.75:1 / best) | after (6.75:1 / best) |
|---|---|---|
| NEO ×4, page defaults | 2.261 s / 7.40:1 2.237 s | 2.243 s / 7.55:1 2.216 s |
| NEO ×4, 40 A stator | 2.320 s / 7.80:1 2.279 s | 2.306 s / 7.75:1 2.260 s |
| Kraken ×2 (6000 rpm, 7.09 Nm, 2/366 A) | 2.146 s / 7.60:1 2.119 s | 2.141 s / 7.65:1 2.113 s |
| CIM ×4 (5330 rpm, 2.41 Nm, 2.7/131 A) | 2.406 s / 7.45:1 2.386 s | 2.384 s / 7.45:1 2.360 s |

Model error If/(Is−If): NEO 1.8/103.2 = 1.7%, CIM 2.7/128.3 = 2.1%, Kraken 2/364 = 0.5%.

### drivetrain tests (`test/drivetrain_math.test.js`)

```
ok - module matches the old page loop with the two fixes applied, bit for bit      (11 cases × ratios 4, 6.75, 12)
ok - motor model gives the spec stall torque and free speed at 12 V               (NEO, CIM, Kraken; 1e-12 / 1e-9)
ok - position follows the average speed of each step                              (x[i]-x[i-1] == (v[i-1]+v[i])/2·dt, 1e-12)
ok - fixes change the default sprint by under 3%
```
Cases: `{}`, `{ilim:40}`, `{slim:30, ilim:60}`, `{vramp:24}`, `{stop-type:"No Stop"}`, `{stop-method:"Coast"}`, `{stop-method:"Reverse", ilim:80}`, `{stop-type:"Stop After"}`, `{cofs:0.3, cofk:0.25}`, `{dist:50, weight:125}`, Kraken ×2. Page defaults used: dist 20 ft, tmax 10, dt 1 ms, vrest 12.7, resistance 25 mΩ, weight 154 lbs, wheel 4 in, cofs 1.6, cofk 1.4, driven 100%, Predictive/Brake, 4 motors, eff 80%, NEO 5676 rpm / 2.6 Nm / 1.8 A / 105 A.

### drivetrain link_compat vs master

25 links with diffs; fields hit: `["sprint_time"]` only; `odd: []`; `errs: []`. Examples: `g1b: 2.6 → 1.94`, `motor: 3.29 → 2.26`, `eff: 4 → 1.91` (pre-existing differences from earlier deliberate fixes, not from this session alone).

### Test run (end of session)

All PASS: drivetrain_math, mechanism_advice, mechanism_legacy, mechanism_math, mechanism_presets, pneumatics_math, projectile_math, reduction_swap_math, startup_math.

## Code Analysis

- `beltLinks(pitch, t1, t2, D)` (reduction_swap_math.js): clamps acos arg to [−1, 1] and `(d2−d1)/(2D) || 0` for equal pulleys at D = 0; `Math.max(0, …)` under sqrt → for D < Dmin it returns the minimum-loop length (not NaN). So by-distance mode with approx below the minimum still gives the closest feasible answer.
- `beltCC(pitch, t1, t2, links)`: NaN unless all inputs > 0 and `beltLinks(lo) <= links` (lo = Dmin); 100 bisection iterations between Dmin and links·pitch/2. Returns NaN for a loop exactly at the minimum when float puts `beltLinks(lo)` a hair above.
- `calculators.js` `url_query()`: for keys ending `-u` it sets `data("unit-factor", val)` **before** `trigger("change")`; `update_units` converts with `old_val * data("unit-factor") / $(this).val()` and only after sets the data → any unit select whose option values aren't numbers breaks the shared converter (chain_belt `p-u` was the only one found).
- `url_query_set` deletes and re-sets a key → most recently changed field ends last in the link; values set by `.val()` without `trigger("change")` are not written.
- chain_belt globals: `dist_decimals` (3 in / 2 mm), `units` table `[unit, mm per unit, force unit, force factor, weight unit, weight factor]`, `dimensions` from `../ref/chain-belt.json` `[pitch mm, width, thickness, adder, weight, "b"|"c", load]`.
- gearbox `calc_gearbox()`: filters per gear list then nested loops (two-stage = |g1|·|g4|·|g2|·|g3|; with VEX 1/2" hex 34 gears that is >1M combos per change, why the 2-stage iframe suite froze). Clearance: `(g1.last()+g2.last()-(g3.last()+2))/40 < shaftRadius` (gear 3's OD radius vs shaft 1), mirrored for shaft 4 with gear 2.
- drivetrain `simulateSprint` step(): `duty = V/Vrest`; `Ifree = (duty·Vrest + L/h·I − emf)/(R + L/h + Rtot·duty²)`; stator clamp; supply limit via `Pmax`; gearbox `ratio·eff` forward, `ratio/eff` back-driven; slip hysteresis `Tslip_s`/`Tslip_k` with `9.8·m·μ·driven·r`; `L = 1e-4 H`; braking table from `vmax·max(1, Vrest/12)` (Coast uses ≥20 ms steps); stop when `v < 0.1`.
- `startup_math.js` (mechanism Startup) motor: `kT = Ts/(Is−If)`, `kB = 12/wf`, `R = 12/(Is−If)`, `If` scaled by voltage/12, `i = (V − v·ratio·kB)/R + If` → matches specs; `stopDist` uses `kT·(ilim + If)` — worth checking in .10.4 (sign/meaning of `+ If` there).

### Audit checklist used per page (reuse for amb-mj7.10.4)

1. `git diff master --stat -- <old js> <new js>` — is the math the same as master? (chain_belt: only paths; gearbox: 76+/45− layout + max14 fix; drivetrain: amb-b93/cfc fixes.)
2. Every formula against first principles (write the derivation: e.g. stall I = 12/R must equal Is, free w must equal wf).
3. Every unit select: option values numeric? factor direction (multiply vs divide) consistent with the code?
4. Float edges: any `<`/`>` against a user limit with a computed value (add 1e-9 like the ratio filter); exact-limit test values (22T OD 1.2 in, 30.48 mm C-C).
5. Iterative solvers: can they hang (no cap) or return a value for impossible input? Stress with a grid in node vs a bounded reference.
6. Integration order (x before v), dt sensitivity.
7. Cross-page consistency (pitch diameters, motor model, g = 9.8).
8. Saved links: link_compat vs master + a custom table/text snapshot where results aren't inputs.

### Why master's chain_belt `approx` unit conversion is left alone

`#p-u` change converts `#approx` with `.val()` but does not trigger `change`, so the link keeps the old-unit approx before `p-u`; on load, approx (old unit) is set first, then `p-u` converts it → correct by accident. If the student then edits approx, it moves after `p-u` and loads unconverted → also correct. The only failing order (approx edited in mm, then unit toggled in→mm again) was judged too rare to change; it behaves as master.

## Files Changed

### Source code
- `src/js/ui/chain_belt.js` — solver via beltLinks/beltCC, warnings, pitch handler, Custom unit conversion, dims selector.
- `src/pages/chain_belt.html` — loads reduction_swap_math.js; warning spans; removed `.break`.
- `src/css/chain_belt.css` — fit-content cards, warnings styles.
- `src/js/math/reduction_swap_math.js` — header comment only.
- `src/js/ui/gearbox_options.js` — `outside()` helper, OD `(N+2)/20`.
- `src/js/math/drivetrain_math.js` — new: `motorModel`, `simulateSprint`.
- `src/js/ui/drivetrain.js` — `simulate()` wrapper replaces the inline simulation.
- `src/pages/drivetrain.html` — loads drivetrain_math.js.

### Tests
- `test/reduction_swap_math.test.js` — equal-sprocket NaN assert; master chain_belt solver agreement test.
- `test/drivetrain_math.test.js` — new, 4 tests.

### Scratch (not in repo; scratchpad `C:\Users\Ari\AppData\Local\Temp\claude\s\217185485744\scratchpad\`)
- `cb.js`, `cb2.js`, `cb3.js` — chain_belt master-loop stress tests; `old_sim.js` — HEAD drivetrain simulate; `eff.js` — fix-effect sweep.

## User Feedback & Preferences

- "work on amb-mj7.10" (session start, after pasted onboarding prompt asking to narrate and wait for go-ahead).
- "break down into sub-beads for each calculator that needs to be checked. claim chain-belt and look into the issue you found".
- "confirm that the sessions since .10 was filed have checked all of the math for the calculators they worked on" — wants verification of prior work, answered from handoffs.
- "yes. also add warning if clearance is negative that the chain/belt isn't long enough and the pulleys/sprockets, or if clearance is less than 2*pitch that they *may* intersect, check geometry in CAD" — wording "may" matters (soft warning).
- "make card 4 width fit not full page (keep centered)".
- "same for all cards (relevant on smaller screen)".
- "cards 3 and 4 don't go next to each other for page width that fits 2 cards" — wants cards to pack 2-per-row when they fit.
- "yes, commit and move to gearbox_options" / "yes, commit and move to drivetrain" — commit per page, then continue.
- "yes, fix both" (drivetrain motor model + position integration) — accepts small changes to all old links when named.
- "commit and handoff" — full CLAUDE.md handoff sequence authorized.
- Standing (from earlier sessions): LINK_VERSION stays 2; server runs detached on 8124; use the local Chrome; small overlaps/spacing get noticed — measure.

## Where We're Going

1. **amb-mj7.10.4 — math audit of mechanism (Ratio + Startup)**: `src/js/math/mechanism_math.js` (stall load, stall voltage, max motor torque), `startup_math.js` (motor model above, `stopDist` with `kT·(ilim + If)`, integration order `x`/`v`, voltage scaling of If), `mechanism_advice.js`, `mechanism_presets.js`, `mechanism_legacy.js` (legacy replay, must stay consistent), and the UI `src/js/ui/mechanism.js` unit factors. Cross-check motor model consistency with drivetrain's new `motorModel` (both must hit specs at 12 V). Same recipe: node test vs previous code with a `fixed` flag, link_compat for mechanism and startup (`test/link_compat.js` usage lines), name fixes in the commit. Then close amb-mj7.10.
2. **amb-mj7.11 — page width** on the other refactored pages; consider moving `main { width: 100% }` / `min-width: 0` card rule into `mechanism.css` and the fit-content card approach used on chain_belt.
3. Next amb-mj7 child (P2): .1 Beam Bending, .4 Lead Screw, .5 Motor Curves, .6 Planetary (recipe in parent).
4. Docs: amb-uqd.4 (chain_belt — now mention warnings, Custom fixes), amb-uqd.5 (gearbox_options), amb-uqd.1 (drivetrain.pdf — motor model change), amb-uqd.8/.9/.10; rebuild `docs/all_docs.pdf` after any PDF (bd memory all-docs-rebuild).
5. Optional: extract gearbox `calc_gearbox` into `src/js/math/gearbox_math.js` with a node test (no test exists today).

## Risks & Blockers

- **Frozen Chrome tab 1245106686** (gearbox two-stage link_compat) may still be open; close it by hand. Don't run `linkCompat.suite` with a two-stage gearbox base (>1M combos per iframe × workers).
- **link_compat doesn't compare result tables** (gearbox, reduction swap) — use a custom table snapshot like this session's `rows()` helper.
- **Scratchpad server** (`…\scratchpad\228409947896\lc`) can vanish on reboot; recreate per parent Quick Start.
- **Browser cache**: `fetch(url, {cache: "reload"})` then reload before checking.
- The extension blocks JS return values containing query strings — strip `?`, `=`, `&` before returning.

## Open Questions

- Chain pitch diameter `N·p/π` (used by chain_belt and reduction_swap) vs exact `p/sin(π/N)` (~1.1% at 12T): change both pages?
- chain_belt "Multiple of" uses `parseInt` (0.5 → 0 → blank): allow decimals or reject?
- `beltCC` returns NaN for a loop exactly at the minimum length (Round "Down" near the minimum) — acceptable?
- Drivetrain: add kS (= 12·If/Is V) to the feedforward table?
- Negative link counts on chain_belt show a negative chain length with no warning — guard?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-mj7.10
bd show amb-mj7.10.4
bd ready

# Reference docs
CLAUDE.md   # Saved links checklist; handoff sequence

# Key files to read first (not exhaustive — explore adjacent code too)
src/js/math/startup_math.js src/js/math/mechanism_math.js src/js/ui/mechanism.js
src/js/math/drivetrain_math.js   # motorModel to compare
test/startup_math.test.js test/mechanism_math.test.js test/link_compat.js

# Verify current state
for f in test/*.test.js; do node $f; done     # expect 9 files pass
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8124/new/src/pages/mechanism.html

# Next action
bd update amb-mj7.10.4 --claim   # audit mechanism Ratio + Startup math
```

## Session Closed
**Closed at:** 2026-12-19 21:52
**Commit:** the `session: math-audit-chain-gearbox-drivetrain` commit that includes this note
**Session status:** Handed off to next session
