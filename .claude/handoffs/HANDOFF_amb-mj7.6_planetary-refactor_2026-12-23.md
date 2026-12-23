# Planetary page rebuilt with a load margin and two new gearbox types, docs written; every calculator is now refactored

**Date:** 2026-12-23, updated 2026-12-24 with the changes from the user's first check of the page
**Status:** COMPLETED (commits 809813b and 5466e8f, on origin/refactor; beads dolt-pushed). The user is still checking the page, so amb-bgh stays open on purpose.
**Bead(s):** amb-mj7.6 (closed), amb-uqd.11 (closed); amb-bgh (open, P2, filed this session at the user's request)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design; docs epic amb-uqd; umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `16`
**Parent:** `HANDOFF_amb-mj7.4_lead-screw-refactor_2026-12-23.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` > `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md` > `HANDOFF_amb-mj7.1_beam-bend-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.4_lead-screw-refactor_2026-12-23.md` > this

---

## Related Handoffs

- `HANDOFF_amb-7aq_gear-lists-update_2026-12-23.md` — gear lists for Gearbox Options, separate work stream. It removed Vex gears there; VersaPlanetary was kept here because old links store its name.
- `HANDOFF_amb-zq2_docs-cleanup-drivetrain-graph_2026-12-22.md` — mechanism/drivetrain docs cleanup.
- Two commits came from other sessions during this one: dcb3ea7 (Netlify builds with Node 24) and 6987cfd (offline installer on GitHub Releases, `npm run release`). No handoff file exists for them.

## Since Last Handoff

- Parent step 1 (amb-mj7.6 Planetary) and step 2 (amb-uqd.11, its docs) are both done.
- The parent asked for a math audit and a scope question before building. Both happened, and the user chose the larger scope again (a load check).
- The user added two gearbox types during the design: WCP PlanetaryX and AndyMark Sport.
- The parent expected a fit problem at 375 px (the old page was 444 px wide). Only the known 8 px header and footer overflow (amb-lb6) is left.
- The parent's risk that the old-link comparison ran before the last edits was avoided: it was rerun after the review fixes. It was not rerun after 5466e8f (see Risks).
- Parent steps 3 to 7 (amb-lb6, amb-uqd.13, amb-mj7.14, amb-mj7.12, amb-lov) are untouched and still open.

## Reference Documents

- `CLAUDE.md` — saved-link checklist, handoff sequence, architecture (static site, no build).
- `docs/superpowers/specs/2026-12-23-planetary-design.md` — approved design, with every rating and its source.
- `.claude/plans/2026-12-23-planetary.md` — build plan, all steps ticked.
- bd memory `all-docs-rebuild` — how to rebuild `src/docs/all_docs.pdf`.
- bd memory `link-version-stays-2` — LINK_VERSION stays 2 until release.
- Claude memory `detached-dev-server` — `http.server 8124` runs detached and serves the repo root.

## The Goal

The `refactor` branch brings every calculator to one step-card design with audited math, while links saved on the released site (`master`) keep opening with the same inputs and results, except for errors fixed on purpose and named in the commit. This session took the last page, Planetary: it lists gearbox stages that come closest to a desired ratio. The user wanted it to also say whether the motor can break the gearbox, and to cover the gearboxes teams buy now.

## Where We Are

- `src/pages/planetary.html` is three step cards after an intro: 1 Gearbox (type, desired ratio, stage options), 2 Motor (optional: motor, current limit), 3 Answer (sentence, problem text, table, notes).
- `src/js/math/planetary_math.js` (new, 52 lines): `DEFAULT_ILIM`, `stageRatio`, `motorTorque`, `allStacks`, `findStacks`, `loadMargin`. Pure.
- `src/js/ui/planetary.js` rewritten (103 lines): one `update()` runs on every input or change.
- `src/css/planetary.css` rewritten (86 lines) on top of `mechanism.css`. The table scrolls inside its card.
- `src/ref/planetaries.json` changed shape: from arrays of ratios to objects with stages, ratings, output rating, pass mark and maximum stages.
- Five types, in the user's menu order: REV MAXPlanetary (default), WCP PlanetaryX, Vex VersaPlanetary, AndyMark Sport, REV UltraPlanetary.
- Table columns: Overall, Stages (motor first), # of stages, Additional ratio, Load margin (only with a motor chosen).
- Load margin = smallest of rating / torque over all stages and the output shaft. The part that fails is not named (user).
- Marks: ✓ holds, ✗ does not hold, ! enough margin but the manufacturer advises against it (two 9:1 MAXPlanetary stages).
- With a motor chosen, rows below the pass mark are hidden while at least one row meets it. A button (`#show-failing`) shows and hides them. Its state is not saved in the link.
- The answer sentence and the highlighted row are the closest gearbox that holds. If none holds: the closest that meets the margin but has two 9:1 stages, then the closest of all, with the reason.
- "REV advises against two 9:1 stages" sits under the stages of the rows it applies to, also with no motor chosen. It is no longer in the notes list.
- With a motor chosen, the last two notes are the user's own wording: shock and sideways loads, and "for reference only".
- A blank current limit means 100 A. Any limit above stall counts as stall. Checked for all 29 motors in `motors.json`; 13 of them stall below 100 A.
- UltraPlanetary shows both numbers, such as "5:1 (5.23)", joined by a non-breaking space.
- Messages replace the table for a blank, zero or negative ratio, a ratio past the largest or below the smallest gearbox, and an unknown type in a damaged link.
- Old ids `type` and `desired`, the three old type names and the default type are unchanged. New ids: `motor`, `ilim`.
- Old links: no field differs, and 18 links written by the old page gave only explained table differences. Rerun before 809813b, not after 5466e8f.
- `test/planetary_math.test.js` (new): 10 tests. All 12 test files in `test/` pass.
- `src/docs/planetary.tex` / `.pdf` (new): 2 pages. `src/docs/all_docs.pdf`: 40 pages (was 38).
- The page has a DOCS button (`data-link="planetary"`).
- A fresh reviewer found no critical problems; all six findings were fixed.
- Commits 809813b (build) and 5466e8f (changes after the user's check) are on origin/refactor, and `bd dolt push` completed.

## What We Tried (Chronological)

1. **Read the old page, script, data and siblings.** The script matched `master` except for one path. The search missed no combination in its window, but the results had four faults (table below).
2. **Ran the old search in Node** through `vm`, for three types and up to 1,000,000:1. It is fast (21 ms at most), but at 10,000:1 it suggests 8 stages.
3. **Looked up REV's ratios.** UltraPlanetary's names are rounded: 3:1 is really 84:29. The old page used the rounded numbers.
4. **Offered scope A (design plus fixes) or B (A plus a load check).** A was recommended. The user picked B and added PlanetaryX.
5. **Collected ratings through web-fetch agents.** REV and WCP publish numbers as text; which stacks each motor may use is only in chart images.
6. **Read the charts as images.** REV's are PNGs. WCP's is an SVG with no text in it, so it was rendered with headless Chrome in a throwaway profile.
7. **Tested a simple formula against the charts** with a throwaway script at 40, 80 and 120 A. At 80 A with a 1.1 pass mark it matched REV on the 10 larger stacks tried for Vortex, Falcon 500 and Kraken X60. This settled calculating over copying charts.
8. **VersaPlanetary ratings:** a search found nothing. The user sent a Google viewer link to VEX's guide. `curl` got a 403 from VEX, so it was read in Chrome through the user's link.
9. **Estimated the 7:1 and 9:1 ratings** from VEX's red/green tables, because the guide gives numbers only for the 10:1 (100 Nm) and the 1/2" hex shaft (154 Nm).
10. **AndyMark Sport:** the web-fetch agent got a 429 twice. Read in Chrome instead; the Gearbox Ratios tab is an embedded Google Sheet with a rated torque per ratio.
11. **Wrote the design, then the plan.** Both approved. The user changed one thing: 100 A when no limit is set.
12. **Tests first.** They failed on the missing module, then all 9 passed on the first version.
13. **Built the page.** `nice()` was missing at first because `shared.js` wasn't loaded; found by rereading before the browser was opened.
14. **Compared with the old page** by driving it in an iframe and opening the links it wrote, the method the parent recommended. All differences explained.
15. **Found two problems by using the page.** A margin of 1.02 said "too much", and a double 9:1 could be offered as safe. Fixed; the second got a test that failed first.
16. **Docs.** The first build was 3 pages, because a footnote with the sources spilled onto an empty page. The user said to remove the footnote.
17. **Fresh reviewer (Opus).** One important and five minor findings, all fixed the same day and checked in the browser.
18. **Stall cap.** The user asked for it mid-turn. It was already in the math; the tooltip now says it.
19. **Commit, close two beads, file amb-bgh, push, dolt push, first version of this handoff.**
20. **First round from the user's check:** menu order; the two 9:1 note only on its rows; no failing part shown; "Extra needed" renamed to "Additional ratio". `loadMargin` now returns a number, since nothing used the part name any more.
21. **Second round:** hide rows below the margin behind a button, and lead with the best gearbox that holds. Checked in the browser with five links (table below).
22. **Third round:** the user's text for the load warning, then split into two bullets. "This information for reference only" became "This information is for reference only", and the user was told.
23. **Commit 5466e8f and push,** then this update.

## Key Decisions

- **Scope B: include a load check (user).** Rejected: design and fixes only, which was the recommendation.
- **Calculate the margin from motor and current limit.** Rejected: copying the manufacturers' charts (only their motors, no margin) and typing the output torque (misses a stalled motor). Assumed first, then approved with the design.
- **Blank current limit = 100 A (user).** The design had an 80 A starting value, which matches REV's chart best. The field now starts empty with 100 as placeholder.
- **Pass mark 1.1,** and 1.0 for VersaPlanetary, since VEX's ratings already include a 1.2 safety factor.
- **Weakest stage nearest the motor, ties by highest reduction.** One rule that gives the order REV and VEX recommend. The reviewer tried every order and found none better.
- **Stage limit from charts and kits:** 3, or 4 for UltraPlanetary. No manufacturer states a maximum.
- **VersaPlanetary stays,** because old links store its name.
- **UltraPlanetary keeps its printed names** next to the real ratios, so students buy the right cartridge.
- **AndyMark Sport is a fixed list,** SD and HD in separate rows. Left out: the 1:1 (no rating), the 4:1 add-on stage and the 3.25:1 dual 775 input.
- **Low ends of the VEX estimates** (89 and 96 Nm), named as estimates on the page.
- **Efficiency is ignored,** which makes the check slightly strict. Stated in the docs.
- **Hidden rows are the ones below the margin only (interpretation).** Stacks with two 9:1 stages that meet the margin stay visible with their note, but never lead while another gearbox holds.
- **With nothing meeting the margin, every row shows** and there is no button, as the user asked ("if any meet ratings").
- **Two 9:1 stages get "!"** through `avoidTwo` in the JSON, not a rule in the page script.
- **Lists load synchronously,** as before, so they are filled before `calculators.js` applies the link.
- **No worktree and no per-task commits,** unlike the skill's default: the user works in this tree and commits only when asked.
- **Left out:** bending and shock loads, 90° and 180° drives, ratchets, 3/8" hex and CIM output shafts.

## Evidence & Data

### Commits

| Hash | Summary |
|---|---|
| 809813b | Planetary rebuild, load margin, PlanetaryX and AndyMark Sport, docs (12 files, +731 / -178) |
| 5466e8f | Rows below the margin hidden, best that holds leads, menu order, notes and wording |
| 6987cfd | Other session: offline installer on GitHub Releases |
| dcb3ea7 | Other session: Netlify builds with Node 24 |
| 0f37f13 | HEAD when this session started |

### Faults on master and what changed

| Fault | Now |
|---|---|
| UltraPlanetary used 3, 4 and 5 | 84/29, 76/21 and 68/13; a "60:1" stack is 54.83:1 |
| MAXPlanetary had no 2:1 | Added |
| Ratios near 1 listed a gearbox with 0 stages and broken HTML | A message with the smallest ratio |
| No stage limit | 3, or 4 for UltraPlanetary |
| Stage order not shown as an order | Stages listed from the motor outward |

### Ratings (Nm at the stage output)

| Type | Stages | 1/2" hex output | Pass | Max stages |
|---|---|---:|---:|---:|
| REV MAXPlanetary | 2: 185, 3: 290 (no failure), 4: 270, 5: 240, 9: 180 | 250 | 1.1 | 3 |
| REV UltraPlanetary | all 40 | not rated | 1.1 | 4 |
| Vex VersaPlanetary | 3, 4, 5: shaft limits; 7: 89 est.; 9: 96 est.; 10: 100 | 154 | 1.0 | 3 |
| WCP PlanetaryX | 3: 320 (no failure), 4: 320 (no failure), 5: 310 | 320 (no failure) | 1.1 | 3 |

| AndyMark Sport | Ratio (rated ft-lbs) |
|---|---|
| SD | 4 (120), 12 (135), 16 (120), 20 (110) |
| HD | 12 (170), 16 (160), 20 (140), 36 (170), 48 (170), 64 (160), 80 (140), 100 (140) |

### How the VEX estimates were bracketed (guide dated 2019-10-28, motors at stall)

| Last stage | Highest green | Lowest red | Used |
|---|---|---|---:|
| 7:1 | Mini CIM 63:1 = 89 Nm | Mini CIM 70:1 = 99 Nm | 89 |
| 9:1 | 775pro 135:1 = 96 Nm | 775pro 144:1 = 102 Nm | 96 |

VEX's NEO tables fit an older stall torque (about 3.36 Nm), not the 2.6 in `motors.json`, so they weren't used.

### Formula against REV's MAXPlanetary chart (margin at 80 A, 4:1 to 9:1 stacks)

| Motor | Torque Nm | 125:1 | 144:1 | 180:1 | 225:1 | REV's chart |
|---|---:|---:|---:|---:|---:|---|
| NEO Vortex | 1.33 | 1.45 | 1.31 | 1.05 | 0.80 | ok to 144, red from 180 |
| Falcon 500 | 1.44 | 1.33 | 1.20 | 0.96 | 0.74 | ok to 144, red from 180 |
| Kraken X60 | 1.50 | 1.28 | 1.16 | 0.93 | 0.71 | ok to 144, red from 180 |
| NEO 1.1 | 1.97 | 0.97 | 0.88 | 0.70 | 0.54 | ok to 144, red from 180 (page is stricter) |
| NEO 550 | 0.77 | 2.48 | 2.25 | 1.80 | 1.38 | ok to 225, yellow 243, red from 324 |

- 775pro at 405:1: the formula passes it, REV rejects it. The page marks it "!" because it has two 9:1 stages.
- PlanetaryX, Kraken X60 at 120 A, 125:1: 1.09. WCP says the 5:1 stage drops below 1.1 above 125:1.
- UltraPlanetary, NEO 550 at stall: 1.36 at 30.4:1 (REV allows) and 1.09 at 37.9:1 (REV rejects).
- At the 100 A default, Kraken X60 at 144:1 is 0.92, so the page rejects a stack REV allows and leads with 108:1 (1.22x) instead. This follows from the user's choice of 100 A.

### Old page against new page (rows, links written by the old page)

| Type | 1.2 | 5 | 20 | 60 | 100 | 1000 |
|---|---|---|---|---|---|---|
| MAXPlanetary | 1 → 0 | 2 → 4 | 6 → 11 | 10 → 13 | 13 → 11 | 26 → 1 |
| UltraPlanetary | 1 → 0 | 2 → 2 | 5 → 4 | 7 → 7 | 8 → 9 | 13 → 1 |
| VersaPlanetary | 1 → 0 | 3 → 3 | 8 → 8 | 17 → 16 | 23 → 19 | 68 → 5 |

UltraPlanetary rows that moved across the 0.66 to 1.5 window because of the real ratios: 4-4 left at 20; 3-4-4 left and 3-3-3-4 joined at 60; 3-4-4-4 joined at 100; 5-5-5-5 joined at 1000. Every other difference is the new 2:1, the stage limit or the empty gearbox.

### Review findings, all fixed

| Severity | Finding | Fix |
|---|---|---|
| Important | When every stack near the ratio has two 9:1 stages, the page said to lower the current | Says to put reduction after the gearbox |
| Minor | 1.0997 showed as "✗ 1.10x" | Margins round down |
| Minor | Unknown type in a link left old results on screen | Cleared |
| Minor | Number of stages column missing | Added as "#" |
| Minor | AndyMark's stages shown as fact | Note on the page and in the docs |
| Minor | Marks had no text for screen readers; "!" contrast 4.35:1 | aria-labels; darker color (#855700) |

### Browser checks

| Input | Result |
|---|---|
| Fresh page | "Fill in the desired ratio." |
| 0 and -3 | "must be more than 0" |
| 0.5 and 1.2 (MAXPlanetary) | "The smallest ratio this gearbox can make is 2:1." |
| 10000 | "The largest ratio this gearbox can make is 729:1." |
| Limit 0 or 1 A, Kraken X60 | "must be more than the 2 A this motor uses to turn itself" |
| 400:1, NEO 550, 20 A | "!" on every row, advice to reduce after the gearbox |
| 225:1, NEO 550, blank limit | ✗ 1.09x; leads with 180:1 |
| 60:1 AndyMark, Kraken X60 | 64:1 HD 1.79x, 48:1 HD 2.54x, 80:1 HD 1.25x |
| Reload with a motor chosen | Same text |

| Window | Page width inside the scrollbar | Content |
|---|---:|---:|
| 375 | 360 | 368 (header and footer only) |
| 768 | 753 | 761 (header and footer only) |
| 1200 | 1185 | 1193 (header and footer only) |

### After the changes of 5466e8f (browser, 375 px frame)

| Link | Sentence starts | Rows shown | Button |
|---|---|---|---|
| 144:1, Kraken X60 | Closest that holds: 9:1 → 4:1 → 3:1, 108:1 | 2 of 7 | Show 5 more |
| 81:1, NEO 550 | Closest that holds: 9:1 → 3:1 → 3:1, 81:1 | 11 of 11 | none |
| 400:1, NEO 550, 20 A | Closest: 9:1 → 9:1 → 5:1, 405:1; REV advises against it | 2 of 2 | none |
| 400:1, Kraken X60 | Closest: 9:1 → 9:1 → 5:1, 405:1; too much for this gearbox | 2 of 2 | none |
| 144:1, no motor | Closest: 9:1 → 4:1 → 4:1, 144:1 | 7 of 7 | none |

### Research and testing notes

- Charts published only as images can be downloaded and read as images. An SVG without text needs rendering first (`chrome --headless=new --screenshot`, own `--user-data-dir`).
- VEX answers `curl` with 403 and AndyMark answers scripts with 429. Both open in Chrome.
- The browser tool cuts returned strings at 1,000 characters; return compact rows.
- `fetch(url, {cache: "reload"})` for each changed script and JSON file before rechecking the page, or Chrome shows the old one.
- The 18 old-link comparisons run in parallel per type in under a minute.
- MAXPlanetary's exact 3, 4, 5 and 9 ratios are confirmed on REV's kit page. The 2:1 (REV-21-2140) is missing there, and REV's charts don't include it yet ("coming soon").
- WCP announced a smaller PlanetaryXS and a cycloidal line, with no ratios or ratings yet.

### Sources

- https://docs.revrobotics.com/ion-build/motion/maxplanetary-system/load-ratings
- https://www.revrobotics.com/rev-21-2100/ and https://revrobotics.com/rev-21-2129
- https://docs.revrobotics.com/rev-crossover-products/ultraplanetary/cartridge-details and .../load-ratings
- https://docs.wcproducts.com/welcome/gearboxes/planetaryx/general-info/load-ratings
- http://link.vex.com/vexpro/pdf/VersaPlanetary-LoadRatings (refuses scripts; opens through the Google viewer link the user sent)
- https://andymark.com/products/sport-gearbox (rate-limits scripts; Gearbox Ratios tab in a browser)

## Code Analysis

- `motorTorque([rpm, Ts, If, Is], ilim)`: `Ts * (min(ilim, Is) - If) / (Is - If)`. NaN means `DEFAULT_ILIM` (100). It goes to 0 or below at the free current, which the page turns into a message.
- `allStacks(type)` returns `{ratio, stages, avoid}` for stackable types and `{ratio, stages, version, rating}` for fixed ones. Stages come out already ordered, because it adds stages from a sorted list without going back.
- `rating: null` means the output shaft fails first. It sorts as the strongest stage.
- `findStacks(type, desired)`: window 0.66 to 1.5 (as on master), sorted by |log(ratio/desired)|, then not `avoid`, then fewest stages.
- `loadMargin(type, stack, torque)` returns the margin as a number. It no longer says which part fails.
- JSON ratios can be a number or a pair such as `[84, 29]`; always read them through `stageRatio`.
- `tested` and `est` flags exist on stages. The page uses only `est`, for the VEX note.
- In `update()`: `meets(r)` is margin at or above the pass mark; `holds(r)` is that without `avoid`; `best` is the first that holds, else the first that meets, else the first row. `showFailing` keeps the button state until the page is reloaded.
- `update()` is bound on `document`, so it runs after `url_query` sets each field.
- Script order in the page: `shared.js` (for `nice`), `planetary_math.js`, `calculators.js`, `planetary.js`.
- `test/link_compat.js` compares fields only, never tables. A page whose result is a table needs its own row comparison.
- To add a gearbox type: add it to `planetaries.json`. Check the notes in `update()`, which name REV, VEX and AndyMark.

## Files Changed

### Source code
- `src/pages/planetary.html` — step cards, DOCS button, script order.
- `src/js/ui/planetary.js` — rewritten page script.
- `src/js/math/planetary_math.js` — new, all calculations.
- `src/css/planetary.css` — rewritten layout.
- `src/ref/planetaries.json` — new shape, ratings, two new types.

### Tests
- `test/planetary_math.test.js` — new, 10 tests. The page script has no automated test; it was checked in the browser.

### Docs
- `src/docs/planetary.tex`, `planetary.pdf` (new), `all_docs.tex`, `all_docs.pdf`.

### Planning
- `docs/superpowers/specs/2026-12-23-planetary-design.md`, `.claude/plans/2026-12-23-planetary.md`.

## User Feedback & Preferences (REQUIRED — never omit)

- "go. B. also add wcp planetaryx" — picks the wider scope again and adds to it while approving.
- Sent the VEX load rating link without comment when told there was no data: they have sources, so ask for one when a search fails.
- "also include andymark sport gearbox" with the link — wants the gearboxes teams really buy.
- "Go" — approved the design, including the load check method and the old-link changes.
- "Limit current to 100A if not set / Start native" — chose the value and the cheaper way to build.
- "Remove footnote" — the docs' source footnote. Don't move it elsewhere in the chapter; the sources are in the design file.
- "Make sure current above stall current is limited to stall" — cares about physically impossible inputs.
- "Commit and close those but add a bead to check planetary calc" — wants to look at the page personally before calling it settled.
- "reorder planetaries max, X, versa, sport, ultra" — the menu order.
- "put rev two 9:1 note only next to relevant rows" — warnings belong next to what they are about.
- "don't show which part breaks" — less detail in the table.
- "by default hide rows that dont meet load margin if any meet ratings. put a button to show them. card heading should talk about best row that meets load margin (if exists)" — lead with the usable answer and keep the rest one click away.
- Gave exact text for the load warning, then "two bullets" — use their wording as written.
- "handoff dont close bead" — amb-bgh stays open until the user says the check is done.
- "handoff" — the full CLAUDE.md sequence.
- Answers are short: give lettered or numbered options with a recommendation.
- Standing from earlier sessions: derive every formula in the docs; docs describe only the current calculators; LINK_VERSION stays 2; the server runs detached on 8124; use the local Chrome.

## Where We're Going

1. **amb-bgh (P2):** continue the check of the Planetary calculator with the user, who has already asked for the changes in 5466e8f. Don't close it until they say so. The bead lists what to look at: the 100 A default, the VEX estimates, AndyMark's stages, the 2:1's exact ratio, the stage limits, a real phone.
2. **amb-uqd.13 (P2):** build all_docs as one document with a title page and table of contents. Planetary's docs were the last missing chapter, so nothing holds this up now.
3. **amb-mj7.14 (P3):** carbon steel G from 70 to about 79-80 GPa, mapping the old option value `[206,70,7.84]` on load.
4. **amb-mj7.12 (P3):** decide whether pneumatics' 120-psi-equivalent storage volume is intended. With .14 it is all that keeps epic amb-mj7 open.
5. **amb-lb6 (P3):** the 8 px overflow of the shared header and footer. Shared CSS, so check every page after the fix.
6. **amb-lov (P2 epic):** input sanitizing.

## Risks & Blockers

- The page is stricter than REV's chart for some large stacks, so a student may ask why. The docs mention it.
- The VEX 7:1 and 9:1 ratings and AndyMark's stage make-up are inferred. Both are labelled on the page.
- What AndyMark's "rated torque" includes is unknown; it gets the 1.1 pass mark.
- The old-link comparison was not rerun after 5466e8f. Those edits change the menu order and what the results show, not how links load or how ratios and margins are worked out. An old link still shows every row, since it has no motor.
- The page was not reopened after the last text change (the two bullets); the script passed a syntax check.
- The ratings table in `planetary.tex` still lists the types in the old order.
- The spec still describes only ok and bad colors; the "!" state came later. The code and docs are the current state.
- Several sessions work in this same tree. Check `git status` before `git add -A`.
- Checked only in desktop Chrome, with an iframe for phone widths.

## Open Questions

- Should the current limit default stay at 100 A, or follow the 80 A that matches REV's chart? The user chose 100; worth raising only if it bothers them during amb-bgh.
- What is the exact ratio of REV's 2:1 cartridge?
- From earlier handoffs, still open: which G for carbon steel, and should old links move to it (amb-mj7.14)? Should nut materials such as Delrin be added to Lead Screw?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-bgh
bd ready

# Reference docs
CLAUDE.md                                                  # saved-link checklist, handoff sequence
docs/superpowers/specs/2026-12-23-planetary-design.md      # ratings and sources

# Key files to read first
src/js/math/planetary_math.js
src/js/ui/planetary.js
src/ref/planetaries.json
src/docs/all_docs.tex                                      # for amb-uqd.13
bd memories docs                                           # how all_docs.pdf is rebuilt

# Page
http://localhost:8124/src/pages/planetary.html

# Old-link comparison: folder with old/ (master worktree) and new (link to this repo)
#   C:/Users/Ari/AppData/Local/Temp/claude/s/228409947896/scratchpad/lc
# serve it on 8125 and stop it afterwards
python -m http.server 8125 --directory C:/Users/Ari/AppData/Local/Temp/claude/s/228409947896/scratchpad/lc

# Verify current state
git status -s                                              # expect clean unless another session is working
for t in test/*.test.js; do (node $t >/dev/null 2>&1 && echo PASS || echo "FAIL $t") & done; wait

# Next action
# Ask the user whether they have more changes for the Planetary page (amb-bgh, keep it open); if not, start amb-uqd.13 (combined docs PDF)
```

## Session Closed
**Closed at:** 2026-12-24
**Commit:** the `session: planetary-check-changes` commit that includes this note
**Session status:** Handed off to next session
