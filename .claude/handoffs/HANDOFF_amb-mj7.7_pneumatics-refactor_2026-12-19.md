# Pneumatics calculator rebuilt: step cards, cylinder cards that scroll past 3, answer sentence, tested simulation with an air-use fix and two link fixes

**Date:** 2026-12-19
**Status:** COMPLETED (committed e3b3e74, pushed to origin/refactor, beads dolt-pushed)
**Bead(s):** amb-mj7.7 (closed); amb-uqd.8 (docs/pneumatics.tex, now unblocked)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design (now 5/11 children closed: .2, .3, .7, .8, .9); umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `10`
**Parent:** `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > this

Note: parent seq 9 was written before the `src/` move (06f2f14). Its paths (`projectile.html`, `js/projectile.js`) are now `src/pages/…`, `src/js/ui/…`, `src/js/math/…`, `src/css/…`. Not stale identifiers, only moved files.

---

## Since Last Handoff

- Parent's "Where We're Going": 1 amb-mj7.10 math audit, 2 amb-mj7.11 page width, 3 next amb-mj7 child. Between the parent and this session the `src/` restructure + Netlify verification happened (amb-nra chain, commits 06f2f14, e8c0259, ed92524). This session the user said **"work on amb-mj7.7"** → step 3 taken (Pneumatics). amb-mj7.10 and amb-mj7.11 are still open and untouched.
- Parent recipe reused in full: step cards from `css/mechanism.css`, ⓘ tips, answer sentence (`p#recommendation`), math in `src/js/math/<page>_math.js` with a node test against master's algorithm, link_compat vs master, `main { width: 100% }` page-width fix, `min-width: 0` on cards that hold a chart.
- Parent's server setup still alive: `http://localhost:8124/` serving `C:\Users\Ari\AppData\Local\Temp\claude\s\228409947896\scratchpad\lc` (`old/` = master worktree, `new/` = junction to repo). Reached from Chrome without any problem this time (no wrong-browser issue).
- Parent's open questions (air density, Cl curve, obstacle width, topspin) are projectile-only and untouched.
- Trajectory: on path. 5 of 11 amb-mj7 children done; remaining pages .1 Beam Bending, .4 Lead Screw, .5 Motor Curves, .6 Planetary.

## Reference Documents

- `CLAUDE.md` — "Saved links (URL parameters) — check on every change" checklist; "Handoff — always the full sequence" (commit, push, dolt push, handoff, session-closed commit).
- `test/link_compat.js` — browser link check; usage at top of file.
- bd memories (`bd memories handoff`) — chain of handoff pointers.

## The Goal

Bring every calculator on the `refactor` branch to the new design (step cards, short labels, unit column, ⓘ tips, answer card) while old `master` links (`?=Title&...`, link version 1) still open with the same inputs and results, except calculation errors fixed on purpose and named in the commit. Version-2 links (`?2=`) were never released, so they need no compatibility handling (user rule from parent: "use ver 2, refactor was never released"). Each page also gets a math check. This session's slice: amb-mj7.7, the Pneumatics System Simulator (`src/pages/pneumatics.html`), which simulates stored air pressure over a 150 s match from the robot's cylinders, tanks and compressor.

## Where We Are

- **amb-mj7.7 closed.** Commit `e3b3e74` on `refactor`, pushed (`ed92524..e3b3e74`); `bd dolt push` → "Push complete."
- **`src/pages/pneumatics.html`** rebuilt. Inside `<main>`: `#intro` card; `#cylinders` (step 1, h2 with `button.add` "+ ADD CYLINDER", hidden `input#num-cyls` value `[0,1]`, `p.blurb#no-cyls`, empty `div.cyl-list`); `#tanks` (step 2, `div.tank-grid` with 3 tank rows + `div.field` total); `#comp` (step 3, `div.form` with compressor select + 3 pressures); `#step-answer` (step 4, `p#recommendation`, `div.chart-box > canvas#graph`). Loads `css/mechanism.css` + `css/pneumatics.css`, `js/math/pneumatics_math.js` before `js/ui/calculators.js`, then `js/ui/pneumatics.js`.
- **All master field ids kept**: `num-cyls`; per cylinder `units<n>`, `bore<n>`, `rod<n>`, `stroke<n>`, `ppush<n>`, `ppull<n>`, `period<n>`, `start<n>`, `end<n>`; tanks `tank_name1..3`, `tvol1..3`, `tvol1..3-u`, `tqty1..3`, `tpres1..3`; `tanks_total`, `tanks_total-u`; `compressor`, `p0`, `ptrig`, `pcut`. Option values unchanged: cylinder units inch `1` / mm `0.03937`; volume in³ `1` / ml `0.0610237`; compressor options have no `value` attribute, so value = text: "No Compressor", "Viair 90C", "1.1 Pump" (link stores `compressor=Viair+90C`).
- **New ids**: `name<n>` (cylinder name, now saved in links; master's name inputs had no id), `no-cyls`, `recommendation`, `intro`, `comp` (existed), `step-answer`. Removed: the disabled placeholder `div.cyl#0` template and `button#btn-0`.
- **Defaults unchanged** from master except the start-up cylinder: per cylinder `ppush`/`ppull` 60, `start` 0, `end` 150; tank 1 Clippard / 35 in³ / qty 1 / 120 psig; tanks 2–3 pressure 120; `p0` 120, `ptrig` 95, `pcut` 120; compressor "No Compressor".
- **Start-up cylinder (user request)**: page opens with one cylinder (n=1), bore/rod/stroke/period empty. `num-cyls` default `[0,1]` (master `[0]`).
- **Master-link handling** (`src/js/ui/pneumatics.js` ready): `legacyNoCyls = isLegacyLink && !params.get("num-cyls")` → `num-cyls` set to `[0]` (no cylinders, like master), and a `setTimeout` re-triggers `change` on `#num-cyls` after `url_query`, so `num-cyls=%5B0%5D` is written into the link (it keeps meaning "no cylinders" once upgraded to `?2=`). Verified: `?=T&tvol1=50` → rewritten to `?2=T&tvol1=50&num-cyls=%5B0%5D`, answer "Add a cylinder in step 1…".
- **Link cylinders made before values load**: ready reads `params.get("num-cyls")` and triggers `change` on `#num-cyls` before `url_query` runs, so `bore1` etc. find their inputs whatever their order in the link.
- **DELETE fixed**: `filter(n => n !== +cyl.attr("id"))` (master compared number to string → nothing removed → deleted cylinders came back from links). Verified `[0,1,2]` → delete 1 → `[0,2]` → delete 2 → `[0]`, link updated.
- **Answer sentence** (`#recommendation`, HTML), in order of checks: no tank volume → "Add an air tank in step 2."; `p0` blank → "Fill in the starting pressure in step 3."; no cylinders → "Add a cylinder in step 1 to see how much air it uses."; every cylinder uses 0 air → "Fill in the bore and stroke of your cylinders in step 1."; else green `span.ok` "Enough air: the pressure stays above the X psig working pressure all match. Lowest: **Y psig** at T s." or red `span.bad` "Not enough air: the pressure drops below the X psig working pressure at **T s**, so cylinders push weaker from then on. Lowest: **Y psig** at T s. Add tanks, cycle less often, or lower the working pressure."
- **Working pressure** = max over cylinders of push and pull pressure (master's `min_press`, red dashed line).
- **Graph** (`drawGraph(data, trigger, working)`): Chart.js 3.9.1 line chart, `{x, y}` points on a linear x-axis 0–150, legend on ("Stored pressure" black, "Compressor turns on" magenta dashed, "Working pressure" red dashed), `maintainAspectRatio: false` in a 380 px `div.chart-box`, `animation: false`, updated in place (`chart.update("none")`), `ResizeObserver` on the chart box calls `chart.resize()`. Master rebuilt the canvas each change with category labels.
- **Forces** shown readonly per cylinder: push = bore area × push pressure, pull = (bore − rod area) × pull pressure, × 4.448 to N when the cylinder's unit is mm (same as master).
- **Cylinder cards**: fixed `flex: 0 0 19em` (content measured 279.5 px = 18.6 em at 15 px font), fields `flex-wrap: nowrap`; `div.cyl-list` `flex-wrap: nowrap; overflow-x: auto; max-width: calc(3.4 * 19em + 36px)` so three cards plus a strip of the 4th show at full width; centred with `margin-left: auto` on first / `margin-right: auto` on last card (still scrollable to the first, unlike `justify-content: center`).
- **Tank grid**: `grid-template-columns: minmax(3.5em, 1fr) auto 3.2em 4em`, header "Pressure (psig) ⓘ" (the per-row "psig" text removed to fit phones), all grid inputs `box-sizing: border-box` (fixed name box running into the volume box).
- **Page width**: fits at 375/450/600/800/1000/1250 px (frame test). Only the shared header overflows at 375 (396 px vs 375) → bead amb-8ag (P3).
- **Tests**: `test/pneumatics_math.test.js` 5 tests pass; all 8 test files pass (`mechanism_advice`, `mechanism_legacy`, `mechanism_math`, `mechanism_presets`, `pneumatics_math`, `projectile_math`, `reduction_swap_math`, `startup_math`).
- **Link check vs master**: two suites (no cylinders; one cylinder base) → only diff `tvol2: 0 → ""` / `tvol3: 0 → ""` when switching a blank tank's unit to ml. Same volume (0). Explained in commit.
- **amb-uqd.8** (docs/pneumatics.tex) is unblocked; it got no notes yet this session — the commit message and this file describe the page.
- **Not checked**: real narrow browser window (frame test only), touch devices, tipso on cylinder ⓘ beyond presence, `IMPERIAL` button after METRIC round trip on cylinder values (only METRIC checked), compressor curve accuracy.

## What We Tried (Chronological)

1. **Onboarding.** `bd show amb-mj7.7` ("only the facelift changes from master… run test/link_compat.js against master"; blocks amb-uqd.8). Claimed. Read parent handoff key sections (Goal, Where We Are, What We Tried, Key Decisions, gotchas, Quick Start). Diff vs master: only path changes, COPY LINK text, `tanks_total` disabled→readonly, footer.
2. **Math check of master `simulate()`** (`src/js/ui/pneumatics.js` at HEAD). Findings:
   - Air per cycle: `vol = A_push·stroke·(ppush/120) + A_pull·stroke·(ppull/120)`, then `VP_add -= vol*P` → uses current tank pressure P instead of 120. At P = 60 a cycle counts half its real air. **Error** → asked user → "Fix it".
   - Compressor: cubic CFM(P) × `12**3/60` (CFM→in³/s) × 14.7 psi × dt → psi·in³ of free air; ΔP = that / volume. Correct.
   - Gauge vs absolute: a cylinder exhausts to atmosphere and fills to working gauge pressure, so air used in psi·in³ = A·L·p_gauge; tank gauge change = absolute change. Gauge is fine.
   - Cycle timing with dt = 1 s: `(t-start)%period < dt` hits exactly once per period when period ≥ 1 (each interval of length 1 contains one integer). period < 1 → `vol·P/period` per step. Blank period → `Infinity` → fires once at start. Kept.
   - Strings from `.val()` coerced in comparisons; blank → 0. Kept by converting with `+val`.
   - `comp_state` starts true (compressor on until cutoff if p0 < cutoff). Kept.
   - Equivalent tank volume Σ V·qty·Ptank/120: modelling choice (one pressure for everything), kept.
3. **Asked user 2 questions** (AskUserQuestion): air-use fix → "Fix it (Recommended)"; answer card sentence → "Yes, add it (Recommended)".
4. **Math module + test, first run failed** by last-bit float differences (e.g. `12.106934287515024` vs `…022` at t = 68): I had precomputed `IN3_PER_CFM_S = 12**3/60`; master computes `X * 12**3/60*14.7*dt` left to right. Fixed by writing master's order inline; then bit-identical (`assert.deepEqual`).
5. Changed `if (t < start || t > end) continue` to `if (!(t >= start && t <= end)) continue` so NaN behaves like master (skip).
6. **Page rebuild** (python script replacing `<main>`; LF endings kept — originals were LF, `core.autocrlf=true`). New `pneumatics.js` (insert_cyl template, ADD, num-cyls change, update, drawGraph) and new `pneumatics.css`. Dropped master's own tank-unit handler: `calculators.js` already binds `update_units` on every `select[id$=-u]` (and master's handler became a no-op after it ran).
7. **Browser check 1** found a master bug: after ADD of cylinder 2 the link was `?2=&bore1=1.5&…&num-cyls=[0,1,2]&bore2=…` because `url_query_set` does `params.delete(id); params.set(id)`, which appends `num-cyls` at the end. On load `bore1` came before cylinder 1 existed → lost. Master has the same bug. Fix: create the link's cylinders in ready before `url_query`. Verified reload kept `bore1=1.5 rod1=0.625 stroke1=6 period1=3`.
8. **Answer and graph verified**: 2 cylinders (1.5/0.625/6 in every 3 s; 0.75/–/4 in every 2 s), Viair 90C, 35 in³ → "Not enough air… below 60 psig at 4 s… Lowest 13.1 psig at 85 s"; graph sawtooth around 10–13 psig. Cylinder unit menu was cut off → `div.cyl-head select { flex: 0 0 auto; min-width: 4.5em }`.
9. **link_compat vs master** (two suites) → only the blank-tank unit diff. Reordered-link compare `?=T&bore1=1.5&rod1=0.625&stroke1=6&period1=3&num-cyls=[0,1,2]&bore2=0.75&stroke2=4&units2=0.03937&name2=x&tvol1-u=0.0610237` → diffs `bore1: "" → 1.5`, `rod1: "" → 0.625`, `stroke1: "" → 6`, `period1: "" → 3` (the fix), no errors.
10. **Delete + metric check**: delete 1 → `[0,2]`; METRIC → `bore2` 25.4 mm, push force 209.6 N (π·0.25·60 = 47.12 lbf × 4.448), tank 573.548 ml, total 573.55; delete 2 → `#no-cyls` shown, "Add a cylinder…".
11. **First report to user**, bead notes appended (not closed).
12. **User: "start with one cylinder with default settings (bore/rod/stroke empty)" + "have the cylinders scroll horizontally for more than 3 instead of multiple rows"**. `num-cyls` default `[0,1]` + legacy `[0]` handling; "Fill in the bore and stroke…" message using `airPerCycle(c, P_REF) > 0`; list `nowrap` + `overflow-x: auto`, cards `flex: 0 0 calc((100% - 24px)/3); min-width: 250px`. Verified 4 link cases (fresh `[0,1]`; legacy no cyls → `[0]` written; legacy `[0,1,2]` kept; v2 `?2=T&tvol1=50` → `[0,1]`); link_compat rerun unchanged.
13. **User: "cylinder cards too long with 1-3"** (they stretched to a third of the page). Tried `flex: 0 0 18em` + list `max-width: calc(3*18em+24px)` → ⓘ wrapped under labels. Measured content with nowrap: 279.5 px at 15 px font = 18.6 em → `19em` + `div.cyl div.field { flex-wrap: nowrap }`. Verified 1 and 4 cylinders.
14. **User: "page doesn't scale right with different page widths"**. Frame test (iframe width changed) showed `#step-answer` stuck at 1124 px (canvas) and `#cylinders` at 624 px from 600 px down (cards' `min-width: auto` = min-content of the cylinder row). Fix: `min-width: 0` on `#intro, #cylinders, #step-answer`. Then tank grid was 391 px inside a 350 px card at 375 → moved "psig" into header, narrower columns. Re-measured all widths both directions.
15. **User: "for full width page with more than 3 cylinders, have the scroll width be a bit wider than 3 cards so it's clear which way can be scrolled to"** → `max-width: calc(3.4 * 19em + 36px)`; screenshot shows a strip of the 4th card.
16. **User: "air tank name extends into volume input"** → name `width: 100%` was content-box (padding added) → `div.tank-grid input { box-sizing: border-box }`. Measured edges: name right 349, volume left 357 (8 px gap), all boxes inside the card (617).
17. **User: "close bead and handoff"** → tests, `bd close amb-mj7.7`, commit e3b3e74, push, `bd dolt push`, this handoff.

## Key Decisions

- **Air per cycle = A·L·min(p_working, P)** per side (push uses bore area, pull uses bore − rod). Rejected: master's `p_working/120 · P` (wrong scaling); plain `A·L·p_working` ignoring P (overcounts when the tanks are below working pressure — the cylinder only fills to P).
- **Test against master's loop with one line swapped** (`fixed` flag in `oldSimulate`) to prove the rest of the loop is bit-identical, plus "fix only lowers the curve" and analytic tests. Rejected: tolerance comparison (hides loop changes).
- **Kept master's model**: dt = 1 s, one pressure for all tanks, equivalent volume scaled by tank pressure/120, compressor polynomials, compressor on at start, blank period = one cycle at start, gauge pressures. Changing them would shift every old link beyond the named fix.
- **Cylinders created from `params.get("num-cyls")` before `url_query`** instead of rewriting the URL order. Smallest change; fixes master links too.
- **Legacy no-cylinder links write `num-cyls=[0]`** after load (same pattern as projectile's blank-writing for starting values) so the upgraded `?2=` link keeps its meaning. No LINK_VERSION bump (user rule: v2 unreleased).
- **Cylinder names saved** (`name<n>` ids). Cheap, old links unaffected.
- **No starting bore/rod/stroke values** (user: "default settings (bore/rod/stroke empty)").
- **Card width fixed at 19em from measured content**, list capped at 3.4 cards. Rejected: `calc((100%-24px)/3)` (user: too long); `18em` (ⓘ wrapped); `justify-content: center` (can't scroll to the first card when overflowing) → margin-auto on first/last card.
- **Page-width fix scoped to `pneumatics.css`** (`main { width: 100% }`, `min-width: 0` on full-width cards), same as projectile; the shared fix is still amb-mj7.11.
- **Tank "psig" moved into the column header** to fit 375 px. Rejected: letting the tank card scroll.
- **Master's separate tank-unit handler dropped**: `calculators.js` `update_units` does the conversion; master's ran second and did nothing.

## Evidence & Data

### Commits this session

| Hash | Summary |
|---|---|
| e3b3e74 | Pneumatics calculator: step-card layout, answer card, tested simulation [amb-mj7.7] |
| (next) | session: pneumatics-refactor [amb-658] — this handoff |

### Calculation/link fixes (named in e3b3e74)

| # | Master behaviour | Now | Effect on old links |
|---|---|---|---|
| 1 | air per cycle = A·L·(p_work/120)·P | A·L·min(p_work, P) | pressure curves lower once P < 120 |
| 2 | `num-cyls` after earlier cylinders' fields → those fields lost on load | cylinders made first | the lost values now load (what the student saw when saving) |
| 3 | DELETE never removed the id from `num-cyls` (number vs string `!==`) | removed | old links still list deleted cylinders → still shown, same as master on load |

### Test file results (`node test/pneumatics_math.test.js`)

```
ok - loop matches master's apart from the air-use fix
ok - fix only lowers the curve (master under-counted air below 120 psig)
ok - one cylinder, no compressor: drops area·stroke·60/V per cycle
ok - below working pressure a cycle only fills to tank pressure
ok - forces, volume, summary
```

Test cases in "loop matches": (a) Viair, p0 120, V 70, cyl 1.5/0.625/6 every 3 s + cyl 0.75/0.25 every 0.5 s from 20–100 s; (b) no compressor, V 35, period 2.5; (c) 1.1 Pump, p0 100, V 105, cyl once at 15 s (period Infinity) + cyl ppull 30 every 4 s.

### Float-order failure (before fix)

`t=68: 12.106934287515024 (new) vs 12.106934287515022 (master)`; also t=110–114. Cause: `cfm * IN3_PER_CFM_S` vs master `cfm * 12**3/60*14.7*dt`.

### link_compat results (master `old/` vs `new/`, 4 workers)

| Suite | Base | Diffs |
|---|---|---|
| no cylinders | (none) | `tvol2-u=ml`: `tvol2: 0 → ""`; `tvol3-u=ml`: `tvol3: 0 → ""` |
| one cylinder | `&num-cyls=[0,1]&bore1=1.5&rod1=0.625&stroke1=6&period1=3` | same two only |
| reordered link | see What We Tried 9 | `bore1/rod1/stroke1/period1: "" → value` (fix 2) |

Errors: none in any run. Run again after the 1-cylinder default: unchanged.

### Start-up link cases (snap of new page)

| Link | num-cyls | Answer | Rewritten link |
|---|---|---|---|
| (none) | `[0,1]` | Fill in the bore and stroke… | `?2=` |
| `?=T&tvol1=50` | `[0]` | Add a cylinder… | `?2=T&tvol1=50&num-cyls=%5B0%5D` |
| `?=T&num-cyls=[0,1,2]&bore2=1&stroke2=3` | `[0,1,2]` | Enough air… | unchanged order, `2=T` |
| `?2=T&tvol1=50` | `[0,1]` | Fill in the bore and stroke… | unchanged |

### Page width (frame test; values: frame px, document scrollWidth, main, #cylinders, .cyl-list, #tanks, #comp, #step-answer, .chart-box)

Before fix:
```
1250 1243 1140 1124 879 547 547 1124 1082
1000 1055  985  969 879 469 469 1124 1082
 800  955  785  769 727 369 369 1124 1082
 600  855  585  624 582 569 569 1124 1082
 450  780  435  624 582 419 419 1124 1082
 375  742  360  624 582 360 360 1124 1082
```
After `min-width: 0`:
```
 375 402 360 344 302 360 360 344 302
 450 443 435 419 377 419 419 419 377
 600 593 585 569 527 569 569 569 527
 800 798 785 769 727 369 369 769 727
1000 993 985 969 879 469 469 969 927
1250 1243 1140 1124 879 547 547 1124 1082
```
Remaining 375 overflow came from `div.header-title` (right edge 402) → amb-8ag. Tank grid before psig move: card 350, grid 391; after: 375 → card 350 / grid 309; 450 → 409/366; 800 → 364/321; 1250 → 547/503.

### Tank row edges after box-sizing fix (full width, px)

name right 349 | volume left 357 | unit right 472 | qty 480–528 | pressure 536–596 | card right 617.

### Cylinder card width iterations

| Try | Rule | Result |
|---|---|---|
| 1 | `flex: 1/3 of row`, min 250 px | user: "too long with 1-3" |
| 2 | `18em` | ⓘ wrapped below each label |
| 3 | `19em` + nowrap (content 279.5 px = 18.6 em) | good |
| 4 | list max `3.4 × 19em + 36px` | 4th card peeks (user request) |

### Sample results seen

- Default page + cylinders 1.5/0.625/6 in @3 s and 0.75/–/4 in @2 s, Viair 90C, 35 in³: below 60 psig at 4 s, lowest 13.1 psig at 85 s.
- Forces: 1.5 in bore, rod 0 → 106 lbf push/pull at 60 psig; 1 in bore → 47.1 lbf (209.6 N).

### Master page structure (for docs/pneumatics.tex and future comparisons)

- Master: full-width "Cylinders" card with a horizontally scrolling `div.cyl-list`; a disabled placeholder cylinder `div.cyl#0` (grey background) shown until ADD; each cylinder a column of label/field pairs with DELETE button; right column with "Tanks" (3 tank columns, Total Equiv. Volume @ 120 psig) and compressor card; graph card 70vw. No answer text, legend hidden.
- Master tooltips (kept in meaning in the new ⓘ tips): cylinders "Identical cylinders tied together can be represented equivalently by a single cylinder of double length"; Time per Cycle "Average time from the start of one cylinder extension to the start of the next one"; tank pressure "Generally 120psi for high pressure tanks and 60psi for low pressure".
- Master logged `console.log(cyls)`, `console.log(i)` on ADD and `console.log($(cyl).find("select.units"))` on every simulate — removed.

### Tool / environment gotchas met this session

- `javascript_tool` output with `?&=` from URLs gets blocked: return `location.search.replace(/[?&=]/g," ")`.
- A `location.reload()` inside the same `javascript_tool` call that then awaits → "Inspected target navigated or closed"; reload in one call, read in the next.
- `linkCompat.suite` only sees fields present when the old page loads; cylinder fields exist only after `num-cyls`, so pass a `base` with `num-cyls` (both pages then create them).
- Frame test: load the page in an iframe on `http://localhost:8124/` and change `iframe.style.width`; ResizeObserver and Chart.js react. `document.body.style.zoom` lets one screenshot show a tall frame.
- Python rewrite of HTML: write with `newline='\n'` (originals are LF; git warns it will store CRLF in the working copy due to `core.autocrlf=true`, harmless).
- `sed -i` in Git Bash on CRLF-free files works; multi-line replacements done with short python scripts instead.

### Bead state at close

| Bead | State | Note |
|---|---|---|
| amb-mj7.7 | closed | this session (notes appended twice) |
| amb-uqd.8 | open, unblocked | pneumatics.tex |
| amb-mj7.10 | open | math audit (parent step 1) |
| amb-mj7.11 | open bug | page width on other refactored pages |
| amb-8ag | open P3 bug | shared header overflows phones |
| amb-mj7 | open epic | closed: .2 .3 .7 .8 .9 |

## Code Analysis

- `src/js/math/pneumatics_math.js` (globals, CommonJS export guarded by `typeof module`): `MATCH_TIME = 150`, `P_REF = 120`, `P_ATM = 14.7`; `area(d)`; `equivalentVolume(tanks[{vol,qty,press}])` = Σ vol·qty·press / 120; `cylinderForces({bore,rod,ppush,ppull})` → `{push, pull}` lbf; `airPerCycle(cyl, P)` psi·in³; `compressorCfm(coeffs, P)` = Σ cᵢPⁱ; `simulate({coeffs,p0,trigger,cutoff,volume,cyls})` → `[[t,P]…]` for t = 0..150, dt 1, P clamped ≥ 0; `summarize(data, p)` → `{belowAt, lowest:[t,P]}`.
- Units inside the math: inches, in³, psig, lbf, seconds. UI converts cylinder lengths with the unit select value (mm → in factor 0.03937) and tank volume with `tvol<n>-u` (ml → in³ 0.0610237).
- Global `const` in classic scripts is shared, so `pneumatics.js` uses `P_REF`, `simulate` etc. directly.
- `src/js/ui/pneumatics.js`: module-level `chart`; ready: `insert_cyl(i)` (template, delete handler, unit select handler converting `input.dist` with `data("unit-factor")`, binds `update` + `url_query_set`, tipso), ADD (`Math.max(...cyls)+1`, focus bore), `#num-cyls` change (inserts missing non-0 cylinders, `update()`), legacy handling + early cylinder creation, `$("main input, main select").on("change", update)`, ResizeObserver; `num(id)`; `update()`; `drawGraph()`.
- Link flow (`src/js/ui/calculators.js`, unchanged): `url_query` runs from a `setTimeout` registered in calculators' ready (before pneumatics' ready), binds `url_query_set` on all `input, select` after loading; `url_query_set` deletes and re-sets a key (so it moves to the end) and writes under `?2=`. Legacy links skip blank values. `update_units` converts the sibling input of any `select[id$=-u]` and triggers `change` (that is why `tanks_total` gets written into links — also in master).
- Cylinder inputs inserted during `url_query` (via `num-cyls`) get `url_query_set` bound twice — harmless (idempotent writes).
- `src/css/pneumatics.css`: page layout (`main` 100%), full-width cards `min-width: 0`, `#tanks/#comp` half width `min-width: min(360px, 100%)`, cylinder list/cards, tank grid, `div.chart-box` 380 px, `span.ok/.bad` colours.

## Files Changed

### Source code
- `src/pages/pneumatics.html` — `<main>` rebuilt (intro, 4 step cards); loads mechanism.css and pneumatics_math.js.
- `src/js/ui/pneumatics.js` — rewritten: cylinder cards, link handling, answer sentence, in-place chart.
- `src/js/math/pneumatics_math.js` — new: simulation and helpers (air-use fix).
- `src/css/pneumatics.css` — rewritten: layout, cylinder scroll row, tank grid, page width.

### Tests
- `test/pneumatics_math.test.js` — new, 5 tests (see Evidence).

### Config / memory
- No changes to `CLAUDE.md`, `calculators.js`, `calculators.css`, `mechanism.css`.

## User Feedback & Preferences

- "work on amb-mj7.7" (session start).
- Air-use fix: "Fix it (Recommended)". Answer card: "Yes, add it (Recommended)".
- "start with one cylinder with default settings (bore/rod/stroke empty)".
- "have the cylinders scroll horizontally for more than 3 instead of multiple rows".
- "cylinder cards too long with 1-3" — wants compact cards, not stretched.
- "page doesn't scale right with different page widths" — check every width, both directions.
- "for full width page with more than 3 cylinders, have the scroll width be a bit wider than 3 cards so it's clear which way can be scrolled to".
- "air tank name extends into volume input" — notices small overlaps; check spacing with measurements.
- "close bead and handoff" — full CLAUDE.md sequence authorized.
- From parent, still in force: LINK_VERSION stays 2; server runs detached; use the local Chrome.

## Where We're Going

1. **amb-mj7.10 — math audit** of mechanism, drivetrain, chain_belt, gearbox_options (still open since seq 8).
2. **amb-mj7.11 — page width** on the other refactored pages; consider moving `main { width: 100% }` and the `min-width: 0` card rule into `mechanism.css`, then removing them from `projectile.css` and `pneumatics.css`.
3. Next amb-mj7 child (P2): .1 Beam Bending, .4 Lead Screw, .5 Motor Curves, .6 Planetary. Recipe: step cards + math module + node test vs master (watch float operation order) + link_compat (add a `base` when fields are created at run time) + frame width test at 375–1250.
4. **amb-uqd.8** — `docs/pneumatics.tex` + PDF (+ `docs/all_docs.pdf`, bd memory all-docs-rebuild). Describe: steps 1–4, start-up cylinder, answer messages, air-use fix.
5. Other docs beads: amb-uqd.9 (projectile), .10 (reduction_swap), .5 (gearbox_options), .4 (chain_belt), .1 (drivetrain.pdf); amb-8ag shared header.

## Risks & Blockers

- **Server lives in the scratchpad** (`…\scratchpad\228409947896\lc`); a reboot/cleanup can clear it, while the `lc/old` worktree stays registered (`git worktree list`). If gone: `git worktree prune` and recreate (Quick Start).
- **Browser cache** serves stale JS/CSS: `fetch(url, {cache: "reload"})` then reload before checking.
- **Malformed `num-cyls` in a link** (not JSON) throws in ready, as master did; not guarded.
- **Real narrow window not tested** (frame test proxy).
- **Compressor curves and the one-pressure model** are unverified against data.

## Open Questions

- Should the low-pressure side (tanks at 60 psig) be modelled separately instead of scaling volume by pressure/120?
- Are the Viair 90C / 1.1 Pump CFM polynomials sourced? (Viair at 0 psig: 0.61 CFM; at 120: ≈0.21 CFM.) No source in code.
- Should force readouts account for tank pressure below working pressure?
- Add more compressors (e.g. current FRC kit compressor)?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-mj7.10
bd show amb-mj7.11
bd show amb-mj7
bd ready

# Reference docs
CLAUDE.md   # Saved links checklist; LINK_VERSION stays 2 until release

# Key files (patterns)
src/pages/pneumatics.html src/js/ui/pneumatics.js src/js/math/pneumatics_math.js src/css/pneumatics.css
test/pneumatics_math.test.js test/projectile_math.test.js
src/css/mechanism.css src/js/ui/calculators.js test/link_compat.js

# Verify current state
for f in test/*.test.js; do node $f; done

# Page server (detached; check it is still up)
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8124/new/src/pages/pneumatics.html
# if not: git worktree prune; git worktree add <scratch>/lc/old master; junction <scratch>/lc/new -> repo;
# Start-Process python -ArgumentList '-m','http.server','8124','--directory','<scratch>\lc' -WindowStyle Hidden

# Next action
# claim amb-mj7.10 (bd update amb-mj7.10 --claim) and audit gearbox_options.js / chain_belt.js math first
```

## Session Closed
**Closed at:** 2026-12-19 21:07
**Commit:** the `session: pneumatics-refactor` commit that includes this note
**Session status:** Handed off to next session
