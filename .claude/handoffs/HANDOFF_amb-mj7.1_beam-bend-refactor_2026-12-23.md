# Beam Bending page rebuilt with bearing supports, cross-section formulas fixed, docs fully derived

**Date:** 2026-12-23
**Status:** COMPLETED (commit e23b61a pushed to origin/refactor; beads dolt-pushed)
**Bead(s):** amb-mj7.1 (closed), amb-mj7.15 (closed), amb-uqd.3 (closed); amb-mj7.14 (open, P3, filed this session)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design; docs epic amb-uqd; umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `14`
**Parent:** `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` > `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md` > this

---

## Related Handoffs

- `HANDOFF_amb-zq2_lost-functionality-review_2026-12-22.md`, `HANDOFF_amb-zq2_docs-cleanup-drivetrain-graph_2026-12-22.md` — mechanism/drivetrain restored functionality and docs cleanup; separate work stream on the same branch.
- `HANDOFF_amb-7aq_gear-lists-update_2026-12-23.md` — Gearbox Options gear lists; another session that ran at the same time as this one on the same working tree (commits b4da703, 4f1e23b).
- `HANDOFF_amb-tas_drivetrain-stop-after_2026-12-20.md` — drivetrain Stop After option.

## Since Last Handoff

- Parent step 4 ("amb-mj7.1 beam_bend, .4 lead_screw, .5 motor_curves, .6 planetary refactors; then amb-uqd.3/.6/.7/.11 docs") is what this session worked on: beam_bend page (.1) and its docs (.3) are done. Three pages remain.
- Parent's lesson "keep derivations from the start" held, and went further: the user asked for every remaining formula to be derived too.
- Parent step 1 (amb-uqd.12 docs review) was closed by a later session (amb-zq2 chain), not here.
- Parent step 3 (amb-mj7.12, pneumatics storage volume) was not touched and is still open.
- Parent risk "docs checked by reading code only" was avoided here: every page of beam_bend.pdf was looked at as an image, and the derivations were checked numerically where practical.
- New scope from the user mid-session: axles held by bearings (amb-mj7.15).
- Trajectory: still on path for epic amb-mj7.

## Reference Documents

- `CLAUDE.md` — saved-link checklist, handoff sequence, architecture (static site, no build, `src/` is the Netlify publish folder).
- bd memory `all-docs-rebuild` — how to rebuild `src/docs/all_docs.pdf`.
- bd memory `link-version-stays-2` — LINK_VERSION stays 2 until release; only version 1 (master) links need compatibility.
- Claude memory `detached-dev-server` — run `http.server 8124` detached with Start-Process.

## The Goal

The `refactor` branch brings every calculator to one step-card design with audited math, while links saved on the released site (`master`) keep opening with the same inputs and results, except for calculation errors fixed on purpose. This session took the Beam Bending calculator: rebuild the page, audit its formulas, keep old links working, and update its docs. The user then extended it to axles held by bearings, which is how most FRC axles are held, and wanted the docs to derive every formula instead of quoting it.

## Where We Are

- `src/pages/beam_bend.html` is rebuilt as five step cards: 1 How it is held, 2 Material, 3 Cross-section (left column); 4 Load with diagram, 5 Answer (right column). One column at 800 px and below.
- The three old tabs (Between Fixtures, Cantilevered, Shaft Twist) are now three choice cards that set hidden radios `btwn-select`, `cant-select`, `twist-select` (`name=tab`).
- An "Attached" dropdown under the cards (`btwn-hold`, `cant-hold`, values `fixed` / `bearings`, default `fixed`) chooses solid or bearing support. Shaft Twist has no dropdown.
- Cantilevered in two bearings adds a `cant-s` (Bearing spacing) field with unit `cant-s-u`.
- `src/js/math/beam_bend_math.js` (new, 56 lines) holds `sectionProps`, `bendBetween`, `bendCantilever`, `bendBetweenBearings`, `bendOverhang`, `twistAngle`.
- `test/beam_bend_math.test.js` (new) has 10 tests: numeric area integration of all 5 shapes, torsion checks, impossible shapes, textbook cases, and numeric beam integration for both bearing cases.
- `src/js/ui/beam_bend.js` is rewritten (120 lines): builds the per-case cards from two `<template>`s, loads materials, computes all three cases on each change.
- `src/css/beam_bend.css` is rewritten; the look comes from `mechanism.css`, this file only places cards.
- New diagrams `src/img/beambend_between_bearings.svg` and `src/img/beambend_cantilever_bearings.svg`, drawn to match the old clamped PNGs.
- Four formula errors from master and two rounding problems are fixed (tables below). All are named in commit e23b61a.
- Saved links: all old field ids, option values and defaults are unchanged. The link comparison against master showed only differences that come from the named fixes, from impossible inputs, or from links no page ever writes.
- Switching to Custom now writes the carried-over values into the link. Before, reopening gave other numbers (8.88 in instead of 0.1 in in the test case); master has the same flaw.
- Links that don't name a case open on the case whose load field (`l`, `a`, `F` or `T`) was filled in last.
- Page fits 375 px and 768 px wide with no sideways scroll (scrollWidth 368 and 761 with a scrollbar). The old page needed 546 px.
- `src/docs/beam_bend.tex` / `.pdf` is now 8 pages (was 3): usage steps, corrected formulas, bearing cases, derivations for everything that has one.
- `src/docs/all_docs.pdf` rebuilt: 38 pages.
- All 10 `test/*.test.js` files pass, last run right before the commit.
- Commit e23b61a pushed (4f1e23b..e23b61a); `bd dolt push` complete.
- Dev server: detached `python -m http.server 8124` from the repo root, PID 18612 when started. Left running on purpose.
- Not seen in a browser: the last CSS change, a 10 px gap above the Attached dropdown.

## What We Tried (Chronological)

1. **Start server.** Port 8124 was free; started detached per the memory note. `mechanism.html` returned 200.
2. **Read beam_bend against its refactored siblings.** Closest models: projectile (choice cards, answer card, "need" highlight) and reduction_swap (small math module + test). The old page had three complete copies of the same fields, one per tab, with separate values.
3. **Considered one shared set of fields for all three cases.** Dropped: old links can hold different values in each tab, so all three id sets must stay. Chose templates cloned per case, with the `P-` id prefix replaced by `btwn-`, `cant-` or `twist-`.
4. **Audited the math.** Found the hex area constant, rect tube I and J, round tube thin-wall use, corner double counting, and rounding of A/I/J and density. Deflection and twist equations were right. Solid round and solid rectangle were right.
5. **First browser load showed only card 1.** The template cards were missing and `update` was undefined. Cause: Chrome served a cached old `beam_bend.js`. Fix: `fetch(url, {cache: "reload"})` and reload. Not a code bug. Expect this again after editing any page script.
6. **First link comparison.** Shapes Round and Custom matched on deflection; Round Tube and Rectangular Tube differed as expected. It also exposed two real problems, next two items.
7. **Problem: Custom lost its values on reload.** Rect tube, then Custom, then reload gave 8.88 in instead of 0.1 in: A/I/J were filled in by script and never reached the link. Fix: a delegated handler on `select.material, select.cross_section` triggers `change` on the carried fields when the value becomes Custom. It runs after the select's own link write, so the fields land after the select in the link, and nothing is written while a link is still loading.
8. **Problem: custom values listed before `sect=Custom` were overwritten.** For `cant-I=2000&...&cant-sect=Custom`, master keeps 2000; my first version rewrote it with the hex value while the shape was still Hex. Fix: `changed(id, key)` rewrites filled-in values only when what they come from changes.
9. **Second link comparison** with a values-first link, a round-then-Custom link and a metric link added: all matched except the named fixes.
10. **User asked whether axles in bearings could be calculated.** Answered with formulas, tables and a workaround (multiply by 4, or by 1 + s/c), and offered to add them.
11. **User asked for a checkbox/dropdown under the three cards.** Built as the Attached dropdown. For the overhang, the result is the larger of the free end's movement and the bow between the bearings; a plain end formula would be wrong for widely spaced bearings.
12. **Third link comparison** after the bearing work: identical to the second run, so the new default changes nothing.
13. **Docs, first version.** Corrected formulas, usage list, bearing sections. SVG diagrams were rendered to PNG with headless Chrome at 2x because pdflatex can't read SVG and no converter was installed. Layout took three rounds of page-break changes to avoid nearly empty pages.
14. **User: "formula not derived for cantilevered deflection".** Added the clamped cantilever derivation, and derived the overhang's tilt and bow, which had also only been stated.
15. **User: "derive the remaining formulas too".** Added derivations for both between-fixtures cases, twist, and a closing section for the cross-sections. My previous message had wrongly said only two sets were left; the A/I/J formulas were underived too, and that was corrected in the reply.
16. **Commit, push, dolt push, this handoff.**

## Key Decisions

- **Keep three id sets, build them from templates.** Old links need `btwn-*`, `cant-*` and `twist-*` values independently. Rejected: one shared set (would lose inputs from old links), or static HTML three times (the old page's 495 lines).
- **`beam_bend.js` loads before `calculators.js`.** It must create the fields before `calculators.js` looks for `select[id$=-u]` and `[data-tipso]`. The page has a comment saying so. Other pages load the other way round.
- **`update` is bound on `document`.** So it runs after `update_units` and `url_query_set`, which are bound to the fields themselves. This avoids computing with a new unit and an old value.
- **Fields a case doesn't use are hidden, not removed** (E and I for twist, G and J for bending), because saved links may hold them. Load fields that never existed for a case are removed.
- **No starting values added.** Length, position and force stay blank as on master, with an orange outline and a "Fill in the ..." message. This avoids any legacy default handling. Rejected: starting values as on projectile.
- **Results below 1 show 3 significant figures, 2 decimals otherwise.** Master showed 0.003 in as 0. Values of 1 and above are formatted as before.
- **Solid is the default for Attached.** Bearings are the more common case for axles, but any other default would change what existing links mean.
- **Max bend for the overhang is the largest anywhere on the axle.** The text says "where it moves most" instead of "the end".
- **Overhang weight includes the part between the bearings** (length l + s).
- **Carbon steel's G was not changed.** The list value is part of saved links (`btwn-mat=[206,70,7.84]`), so a fix needs a mapping. Filed as amb-mj7.14 for the user to decide.
- **Slightly rounded unit factors left alone** (0.4545 kg/lb, 9.801 N/kg, 0.113 Nm per in-lb). They are option values stored in links, and the errors are 0.2% or less.
- **Hex constants 0.0601 and 0.1154 kept** so hex deflection matches old links. The exact I constant is 5/(48√3) = 0.060141.
- **Gearbox files left out of the work.** They showed as modified during the session; the other session committed them itself.

## Evidence & Data

### Commits

| Hash | Summary |
|---|---|
| e23b61a | Beam Bending: step-card rebuild, bearing supports, cross-section formula fixes, derived docs (12 files, +747 / -649) |
| 4f1e23b, b4da703 | Other session: gear lists (amb-7aq) |
| 4e92d5f | HEAD when this session started |

### Formula errors on master

| Shape | Master | Now | Effect |
|---|---|---|---|
| Rect tube I | `b·a²·t/3` | `(w·h³ − wi·hi³)/12` | bend about 2x too large for thin square tube |
| Rect tube J | `2t(b−2)²(a−t)²/(a+b−t)` | `2t(w−t)²(h−t)²/(w+h−2t)` | J 6% high for 1x2x1/8 in |
| Rect tube A | `2(a+b)t` | `w·h − wi·hi` | corners counted twice, weight 9% high |
| Round tube A, I, J | `πDt`, `πD³t/8`, `πD³t/4` with outer D | outer minus inner circle | I and J 21% high for 1 x 1/16 in, bend and twist 17% low |
| Hex A | `3√3/8·a²` | `√3/2·a²` | weight 25% low |
| All | A, I, J rounded to whole mm², mm⁴; density to 3 decimals | unrounded | about 1% on a 1/8 in rod; up to 0.5% weight |

### Same links, master against now

Common load: btwn l=24 a=10 F=500; cant l=24 a=20 F=100; twist l=24 T=500 (in, lbs, in-lbs), 7075.

| Shape | Field | Master | Now |
|---|---|---:|---:|
| Round tube 1 x 0.0625 in | A / I / J | 127 / 10216 / 20432 | 119 / 8455 / 16910 |
| | btwn-del | 0.13 | 0.16 |
| | cant-del | 1.36 | 1.64 |
| | twist-del | 3.59° | 4.34° |
| | weight | 0.48 | 0.448 |
| Rect tube 1 x 2 x 0.125 in | A / I / J | 484 / 69372 / 107995 | 444 / 138066 / 101850 |
| | btwn-del | 0.02 | 0.00981 |
| | cant-del | 0.2 | 0.1 |
| | twist-del | 0.68° | 0.72° |
| | weight | 1.83 | 1.67 |
| Hex 0.5 in | A | 105 | 140 |
| | weight (24 in) | 0.4 | 0.526 |
| Rectangle 1 x 2 in | weight | 4.89 | 4.86 |
| Round 0.5 in, Custom | deflection, twist | same | same |

### Other link differences, all accepted

| Link | Difference | Why it is fine |
|---|---|---|
| `X-sect=Round` with no diameter | A/I/J 0 → blank | no size given |
| `X-l-u=0.001` alone | 1.6 → blank, or -2.93 → blank | load position past the end of the beam |
| `X-hex-u=1` alone | blank → a huge number | master rounded I to 0 for a 0.5 mm hex |
| `X-I=...` or `twist-J=...` while the shape is Hex | master used the typed value | a page never writes this; those fields are hidden unless Custom |
| `X-dens-u=1` alone | density 0.102 → 2.81 | page links also carry `X-dens`; the new value is right |
| `btwn-select=$` | script error: no radio checked | no page ever writes `$` for a radio |

### Bearing results in the browser (0.5 in hex, 7075)

| Case | Solid | Bearings |
|---|---:|---:|
| Between, l=24, a=12, F=50 lbs | 0.0922 in | 0.369 in (4x) |
| Cantilever, l=5, a=4, F=50 lbs, s=4 | 0.0375 in, 0.11 lbs | 0.0717 in, 0.197 lbs |

The overhang survived metric (1.82 mm, 0.0897 kg), back to imperial, and a reload.

### Formulas in the calculator

| Function | Formula |
|---|---|
| `bendBetween` | 2F·a²(l−a)³ / (3EI(2a−3l)²), a from the nearer end |
| `bendCantilever` | F·a²(3l−a) / 6EI |
| `bendBetweenBearings` | F·a(l²−a²)^1.5 / (9√3·EI·l), a from the nearer bearing |
| `bendOverhang` | max of F·a²(s+a)/3EI + (l−a)·F·a(2s+3a)/6EI and F·a·s²/(9√3·EI) |
| `twistAngle` | T·l/GJ in degrees |

### Materials (`src/ref/materials.json`: E GPa, G GPa, density g/cm³)

| Name | Values |
|---|---|
| 7075-T6 Aluminum (default) | 71.7, 26.9, 2.81 |
| 6061-T6 Aluminum | 68.9, 26, 2.7 |
| Carbon Steel | 206, **70**, 7.84 (G should be about 79-80: twist reads about 13% high) |
| Stainless Steel | 193, 77, 8.03 |

### Docs

| File | Pages before | Pages now |
|---|---:|---:|
| beam_bend.pdf | 3 | 8 |
| all_docs.pdf | 33 | 38 |

Checks on the derivations: both between-fixtures ones were evaluated with exact fractions (F=3, a=2, b=5) and gave 0 residuals; the cantilever and overhang ones by finite differences; hex I by numeric sum (0.0601407 on both sides). Twist, round, rectangle and tube derivations were worked by hand only.

### How the link comparison was run, and what got in the way

- About 65 links per suite run (one per old field) plus 7 hand-written ones; 8 workers finish in about 30-40 s.
- A long `await` in one browser call risks a timeout: start the suite, keep the promise in `window.job`, and `await job` in a later call.
- The browser tool blocks output that looks like a query string (`[BLOCKED: Cookie/query string data]`): replace `=` before returning results. Strings are cut at 1,000 characters, so return them in slices.
- `const` in one browser call isn't visible in the next; store on `window`.
- Port 8124 and 8125 have separate browser caches. After editing a script, refetch it with `{cache: "reload"}` on the port being tested.
- Links worth testing by hand for any page with a Custom choice: values listed before the choice, a listed pick followed by Custom, and a reload after switching to Custom. The one-field-at-a-time suite finds none of these.

### Building the docs

- `latexmk -pdf -interaction=nonstopmode beam_bend.tex`, then the same for `all_docs.tex`, then `latexmk -c` on each.
- SVG to PNG: `chrome.exe --headless --disable-gpu --user-data-dir=<scratch> --hide-scrollbars --window-size=880,400 --force-device-scale-factor=2 --screenshot=<png> file:///<svg>`. No inkscape, rsvg-convert, ImageMagick or cairosvg on this PC.
- `beam_bend.tex` places page breaks by hand (`\newpage` before the sections that start with a diagram and before two lead-in sentences). Adding text means looking at the pages again.

### Bearing guidance given to the user (not all of it is on the page)

| Bearing spacing s compared with overhang c, load at the end | Bend compared with clamped |
|---|---|
| half | 1.5x |
| equal | 2x |
| twice | 3x |

- Close bearings bend less in the formula, but real play adds roughly `play × c/s` at the load, and closer bearings carry more force. The page only says that play isn't included; the docs mention both effects.

## Code Analysis

- `src/js/ui/beam_bend.js:2` `CASES`, `:3` `LABELS` (names used in "Fill in the ..." messages), `:5` `DIMENSIONS` (fields each shape needs).
- Template attributes in `beam_bend.html`: `data-for="btwn cant"` removes the element from other cases; `data-hide="twist"` keeps it but hides it; `data-sect="Round,Round Tube"` shows it for those shapes; `data-hold="fixed|bearings"` shows it for that support.
- `div.case[data-case]` wraps everything belonging to one case. `update()` toggles them by the checked radio, then runs `updateCase` for all three cases.
- `updateCase(c)`: material, then section, then missing fields, then problem text, then results. `del` is blank whenever there is a problem; `weight` shows as soon as the section and length are valid.
- `sectionProps` returns null for impossible shapes: a missing or zero size, a round tube wall over half the diameter, a rect tube wall at or over half the smaller side.
- Load past the end is rejected with a 1e-9 relative tolerance, so a = l is allowed after unit conversions.
- Materials load with a synchronous `$.ajax`, on purpose: options must exist before `url_query` runs in its `setTimeout`.
- `calculators.js` `update_units` finds its input with `.siblings("input#...")`, so a unit select must be a direct sibling of its input.
- Clicking IMPERIAL or METRIC triggers change on every unit select, so links get long. This is how all pages behave and was left as is.

## Files Changed

### Source code
- `src/pages/beam_bend.html` — step cards, two templates, Attached dropdowns, script order.
- `src/js/ui/beam_bend.js` — rewritten page script.
- `src/js/math/beam_bend_math.js` — new, all calculations.
- `src/css/beam_bend.css` — rewritten layout.
- `src/img/beambend_between_bearings.svg`, `src/img/beambend_cantilever_bearings.svg` — new diagrams.

### Tests
- `test/beam_bend_math.test.js` — new, 10 tests.

### Docs
- `src/docs/beam_bend.tex`, `beam_bend.pdf`, `all_docs.pdf`.
- `src/docs/beam_bend_btwn_bearings.png`, `beam_bend_cantilever_bearings.png` — the SVGs rendered for LaTeX. Re-render them if the SVGs change.

## User Feedback & Preferences (REQUIRED — never omit)

- "start server", "take mj7.1" — terse instructions; claim the bead and do the whole job without a design round.
- "Explain the issues with the previous calculations" — wants to understand why results changed, in plain terms with the size and direction of each error.
- "can an axle held on both sides by bearings or cantilevered and held on one side by two bearings be calculated? (different from being fixed)" — cares about how FRC axles are really held, not only the textbook case.
- "add both cases as a checkbox/dropdown under the three current cases to choose attached solidly or via bearings" — prefers an option on the existing cases over more cards.
- "update docs" — docs belong to finishing a page.
- "formula not derived for cantilevered deflection" — docs must derive formulas, not state them.
- "derive the remaining formulas too" — applies to every formula. Do this from the start for lead_screw, motor_curves and planetary.
- "commit push handoff" — the full CLAUDE.md handoff sequence.
- Standing from earlier sessions: never drop derivations; keep equations with their lead-in text; docs describe only the current calculators; LINK_VERSION stays 2; the server runs detached on 8124; use the local Chrome.

## Where We're Going

1. **Next amb-mj7 page:** amb-mj7.4 Lead Screw, amb-mj7.5 Motor Curves or amb-mj7.6 Planetary (all P2; the user picks). Each needs a math audit, a tested math module, the saved-link checklist in CLAUDE.md, and a fit at 375 px. Known widths before refactor: motor_curves 389 at 375 and 615 at 601; planetary 444 at 375; lead_screw already fits.
2. **Its docs, right after the page:** amb-uqd.6 lead_screw, .7 motor_curves, .11 planetary (planetary has no docs yet). Derive every formula, then rebuild all_docs.
3. **amb-mj7.14 (P3):** carbon steel G from 70 to about 79-80 GPa. Old links store `[206,70,7.84]`, so map that option value to the new one on load for `btwn-mat`, `cant-mat` and `twist-mat`, and name the change in the commit.
4. **amb-mj7.12 (P3):** decide whether pneumatics' 120-psi-equivalent storage volume is intended.
5. **amb-uqd.13 (P2):** build all_docs as one document with a title page and table of contents.
6. **amb-lov (P2 epic):** input sanitizing.

## Risks & Blockers

- Several sessions work in this same tree at once. Check `git status` before `git add -A`; this session saw another session's gearbox edits appear and then get committed.
- Chrome caches page scripts from the local server. Hard-refresh, or a page may look broken after an edit.
- The Attached dropdown's spacing change was not seen in a browser.
- The site was checked only in desktop Chrome, with an iframe for phone widths; no real phone.

## Open Questions

- Which value should carbon steel's G get (79.3 and 80 are both common), and should old links keep 70 or move to the new value? (amb-mj7.14)
- Should the Beam Bending page also estimate stress, so it can say whether the beam breaks? Not asked for; the page and docs say it does not.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-mj7
bd ready

# Reference docs
CLAUDE.md                               # saved-link checklist, handoff sequence

# Key files to read first (newest example of a refactored page)
src/pages/beam_bend.html
src/js/ui/beam_bend.js
src/js/math/beam_bend_math.js
src/js/ui/calculators.js                # links, units, shared handlers
test/link_compat.js                     # usage at the top

# Evidence
git show --stat e23b61a

# Link comparison setup (PowerShell; <dir> = a scratch folder)
git worktree add --detach <dir>/old master
New-Item -ItemType Junction -Path <dir>\new -Target <repo>
# serve <dir> on 8125; run linkCompat.suite in the browser without await and poll a global
# cleanup: [IO.Directory]::Delete("<dir>\new")   removes only the junction, never use a recursive delete
#          git worktree remove <dir>/old

# Verify current state
git status -s                           # expect clean
for t in test/*.test.js; do node $t; done

# Next action
# Ask which page is next (amb-mj7.4 Lead Screw, .5 Motor Curves, .6 Planetary), claim it, and start with its math audit
```

## Session Closed
**Closed at:** 2026-12-23
**Commit:** the `session: beam-bend-refactor` commit that includes this note
**Session status:** Handed off to next session
