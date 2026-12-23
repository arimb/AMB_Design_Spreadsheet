# Gearbox Options: gear lists updated from the WCP / REV / AndyMark sites, Vex removed

**Date:** 2026-12-23
**Status:** COMPLETED (committed and pushed: b4da703 on `refactor`)
**Bead(s):** amb-7aq (closed)
**Epic:** none (standalone task on the `refactor` branch)
**Chain:** `amb-7aq` seq `1`
**Parent:** `none — first in chain`
**Prior chain:** none — first in chain

---

## Related Handoffs

- `HANDOFF_amb-zq2_docs-cleanup-drivetrain-graph_2026-12-22.md` — the previous session (docs, drivetrain graph). Separate work stream; its next step, amb-e1k, is closed.
- `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` — the redesign of the Gearbox Options page this session edited. Explains the page structure and earlier bug scan.
- `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` — math audit of `calc_gearbox()`.

## Reference Documents

- `CLAUDE.md` — project rules, including "Saved links" (this session has a user-approved exception to it) and the handoff sequence.
- `src/docs/gearbox_options.tex` — user-facing documentation of the page.

## The Goal

The Gearbox Options page (`src/pages/gearbox_options.html`) finds sets of off-the-shelf 20DP gears that make a wanted ratio. Its result is only as good as its supplier gear lists, which were last updated 2024-11-01. The bead amb-7aq ("update gear lists", note: "remove vex gears") asked for Vex to go; the user then asked for the remaining suppliers' lists to be checked against their web pages. The end state is a page that offers only gears a team can buy today from WCP, REV and AndyMark (AM), with matching docs.

## Where We Are

- `src/ref/gears-wcp.json`, `gears-rev.json`, `gears-am.json` match the supplier sites as read in Chrome on 2026-12-23.
- `src/ref/gears-vex.json` is deleted. It is recoverable from git (`git show 4e92d5f:src/ref/gears-vex.json`).
- The Vex checkbox is removed from the Sources row in `src/pages/gearbox_options.html`; sources are WCP, REV, AM, all checked by default.
- `src/js/ui/gearbox_options.js`: the single code change is the start-up trigger, `$("input#vex").trigger("change")` → `$("input#wcp").trigger("change")`. That trigger loads the lists of all checked sources.
- `src/css/gearbox_options.css`: only a comment changed ("four sources in two columns" → "sources in two columns").
- A new bore type `HXL` (diam 1.25) exists in all three JSON files; only WCP has gears in it (27 sizes, 32–84 even).
- All three JSON files have the same 12 type keys in the same order, so `gears[type]` is never undefined whichever sources are checked.
- REV's Bearing Bore list is now empty; AM's `50` is the only Bearing Bore gear left on the page.
- `src/docs/gearbox_options.tex`: supplier sentence now "WCP, REV and AndyMark (last updated 12/23/2026)"; the worked example says "only use gears from WCP, so we uncheck REV and AM".
- `src/docs/gearbox_options.pdf` and `src/docs/all_docs.pdf` rebuilt and committed in b4da703.
- The docs example's numbers were recomputed with WCP's new list: still 49 gearboxes at 30 ratios, and the first five table rows are identical. No table change was needed.
- Old saved links use the current gears (user decision). Their inputs load the same; their results can differ.
- An old link containing `vex=^` or `vex=$` opens without errors; the parameter is ignored because the field no longer exists (`url_query()` in `calculators.js` works on an empty jQuery set).
- An old link that had every source except Vex unchecked now shows the "no sources" warning.
- A plain 7:1, 1% deviation, two-stage 1/2" Hex search goes from 1,653 gearboxes at 224 ratios to 3,400 at 337 ratios.
- All `test/*.test.js` files pass (10 files, including another session's `beam_bend_math.test.js`).
- There is no unit test for the gear lists or for `calc_gearbox()`; that function lives in the UI file and was checked through the browser.
- Branch `refactor` pushed (4e92d5f..b4da703) and `bd dolt push` completed.
- The temporary servers and Chrome tabs opened this session are closed.

## What We Tried (Chronological)

1. **Found where Vex is used.** `grep -i vex` over `src` and `test` gave: the page checkbox, the JS start-up trigger, `gears-vex.json`, two sentences in `gearbox_options.tex`, a chain tooltip in `chain_belt.html` ("from VexPro data") and "Vex VersaPlanetary" in `planetaries.json`. Only the gear-related ones were in scope.
2. **Measured what removing Vex loses.** A node one-liner compared `gears-vex.json` with the other three. Only five Bearing Bore gears were unique to Vex: 48, 54, 66, 70, 72. Every other Vex gear was also in WCP, REV or AM.
3. **First version: hidden Vex checkbox for old links.** Old (`?=Title`) links would switch it on and write `vex=^` back into the link. It worked and matched the previous version exactly, but was superseded later in the session.
4. **`git worktree add ... master` failed.** `fatal: 'master' is already used by worktree at C:/Users/Ari/AppData/Local/Temp/claude/s/228409947896/scratchpad/lc/old` (left by an earlier session). Used `git archive master | tar -x` into the scratchpad instead; it needs no worktree.
5. **Comparison run from the calculator page itself failed.** The tab navigated to `index.html` in the middle of the script ("Inspected target navigated or closed"); cause not established. A standalone `run.html` holding only the iframes and the comparison script worked.
6. **Supplier check, AndyMark.** Shopify store: `/collections/gears/products.json?limit=250` returned 59 products with bore and tooth count as variants, so the lists could be read as data. The specification table in a product description can list sizes that have no buyable variant (Falcon 16).
7. **Supplier check, WCP.** Also Shopify, but products have a single "Default Title" variant; the actual gears are added by the page's own script. `products/<handle>.js` and a raw `fetch` of the HTML therefore gave nothing for most pages. Opening each product page and reading `document.body.innerText` after about 2 s worked.
8. **Supplier check, REV.** BigCommerce store: product options and the SKU table are in the served HTML, so `fetch` plus DOMParser worked. Category pages: `/ion/motion/gears-chain-belts/` (2 pages) and `/ion/motion/20dp-gears/`.
9. **Resolved the unclear items.** REV "15T Spline" against WCP "SplineXS" (REV's Vortex Shaft text), HXL size (WCP drawing PDF), SplineXL status (WCP clearance collection), REV bearing-bore gears (absent from categories and search).
10. **Second version: archived 2024 lists.** Changing the lists changes what old links compute, so `src/ref/gears-2024/` plus a "2024 gear lists" checkbox was built, shown only for old links. It passed every check. **The user rejected it:** "don't keep 2024 list, only use current gears".
11. **Final version.** Restored the JS and HTML from HEAD and re-applied only the Vex removal; deleted `gears-2024`. Rechecked in the browser and committed.
12. **Other suppliers question.** Three standard web searches found no other FRC shop with a full line of its own 20DP gears. Details under Evidence.

## Key Decisions

- **No 2024 lists; all links use current gears.** User's decision on 2026-12-23. It is a deliberate exception to the "Saved links" rule in `CLAUDE.md`, named in the b4da703 commit message and in the amb-7aq notes. Rejected alternative: archived lists with a checkbox for old links.
- **`LINK_VERSION` stays 2.** The project memory `link-version-stays-2` says so until the user decides otherwise, and no field's meaning now depends on the version here.
- **REV 15T Spline gears go under "SplineXS Gear".** REV describes its Vortex Shaft – 15T Spline as having an 8 mm involute 15T spline and being compatible with SplineXS shaft components.
- **AndyMark Kraken Spline pinions go under "SplineXS Gear".** WCP says its SplineXS bore gears mount to Kraken motors.
- **REV 15T pinions use the same size pairs as the keyed ones:** 10(12), 11(12), 12, 13(14), 14. REV's NEO pinion page says 10, 11 and 12T share a 0.600" pitch diameter and 13 and 14T share 0.700", without separating the two bores.
- **HXL diameter is 1.25", not 1.299".** A sharp 1-1/8" hex would measure 1.299" across the corners, but WCP's drawing shows rounded corners at Ø1.250. The value also doubles as the `<option>` value, so it must be unique among types; it is.
- **SplineXL kept.** WCP moved the SplineXL product to its clearance collection, but the steel SplineXL gears (34–84) all showed In Stock.
- **Backordered gears kept; sizes that cannot be ordered removed.** Backordered examples: WCP SplineXS 10(12), several HXL aluminium sizes. Removed: AM Falcon 16, which is in the spec table but has no variant.
- **Specialty 20DP gears left out**, as before: AM dog-pattern gears (0.875" round), bolt-circle gears with a 0.5" round bore, the 200T Robits turntable, WCP 1/4" and 3/8" round-bore gears, REV Vortex shaft gears (7T, 8T, integral with a shaft).
- **AM Robits gears included** in 3/8" Hex: 20DP, 0.375 hex bore; they add 55 and 60.
- **Planetary page and chain tooltip untouched.** "Vex VersaPlanetary" and "from VexPro data" are not gear lists.
- **Beam bend files not committed.** They changed during this session but not by it.

## Evidence & Data

### What changed per supplier (against the 2024-11-01 lists)

| Supplier | Type | Added | Removed |
|---|---|---|---|
| WCP | 1/2" Hex | 14(16), 15(16) | — |
| WCP | SplineXS Gear | 18, 20, 22, 24 | — |
| WCP | HXL (new type) | 32–84, even sizes | — |
| REV | 1/2" Hex | 14(16), 15(16), 54, 58 | — |
| REV | Bearing Bore | — | 60, 64, 68, 80 |
| REV | SplineXS Gear | 10(12), 11(12), 12, 13(14), 14, 18, 20, 22, 24 | — |
| REV | MAXSpline | 34, 38, 42, 44, 46, 50, 62, 66, 72 | — |
| AM | 1/2" Hex | 19, 21, 28, 34 | — |
| AM | 3/8" Hex | 29, 32, 36, 43, 45, 46, 48, 55, 56, 60 | — |
| AM | CIM Gear | 18 | 35 |
| AM | Falcon Gear | — | 16 |
| AM | SplineXS Gear | 12, 14, 16, 18 | — |

### Current lists

A number in parentheses is the size tooth count (profile-shifted gear).

| Supplier | Type | Gears |
|---|---|---|
| WCP | 1/2" Hex | 14(16), 15(16), 16–84 even |
| WCP | 3/8" Hex | 14, 14(16), 16, 16(18), 18–52 even |
| WCP | CIM Gear | 9(10), 10(12), 11(12), 12, 12(14), 13(14), 14, 14(16), 15(16), 16 |
| WCP | SplineXS Gear | 8(10), 9(10), 10(12), 11(12), 12, 12(14), 13(14), 14, 14(16), 15(16), 16, 18, 20, 22, 24 |
| WCP | Falcon Gear | 8(10), 9(10), 10(12), 11(12), 12, 13(14), 14 |
| WCP | 775 / 550 / BAG Gear | 6(8), 8(10) each |
| WCP | SplineXL | 34–84 even |
| WCP | HXL | 32–84 even |
| REV | 1/2" Hex | 14(16), 15(16), 16–68 even, 72, 80 |
| REV | CIM Gear | 10(12), 11(12), 12, 13(14), 14 |
| REV | SplineXS Gear | 10(12), 11(12), 12, 13(14), 14, 18, 20, 22, 24 |
| REV | MAXSpline | 32–68 even, 72, 80 |
| AM | 1/2" Hex | 18, 19, 20, 21, 24, 25, 28, 29, 30, 32, 34, 35, 36, 38, 40, 43, 45, 46, 48, 50, 52, 56 |
| AM | 3/8" Hex | 14–21, 24, 25, 28, 29, 30, 32, 34, 35, 36, 38, 40, 43, 45, 46, 48, 50, 52, 55, 56, 60 |
| AM | Bearing Bore | 50 |
| AM | CIM Gear | 12, 14, 15, 16, 17, 18 |
| AM | Falcon Gear | 12, 14 |
| AM | SplineXS Gear | 12, 14, 16, 18 |

### Type diameters (`diam`, also the select's option value stored in links)

| Type | diam (in) | Type | diam (in) |
|---|---|---|---|
| 1/2" Hex | 0.577 | 775 Gear | 0.197 |
| 3/8" Hex | 0.433 | 550 Gear | 0.125 |
| Bearing Bore | 0 | BAG Gear | 0.157 |
| CIM Gear | 0.315 | MAXSpline | 1.376 |
| SplineXS Gear | 0.313 | SplineXL | 1.375 |
| Falcon Gear | 0.293 | HXL (new) | 1.25 |

### Pages the lists came from

| Supplier | Page | Used for |
|---|---|---|
| WCP | wcproducts.com/products/20dp-motor-gears | SplineXS, CIM (8 mm key), Falcon, 550/775, BAG |
| WCP | .../products/splinexs-bore-gears | SplineXS incl. the 1/2" wide 18–24 |
| WCP | .../products/steel-hex-bore-gears, aluminum-hex-bore-gears, aluminum-hex-bore-pocketed-gears | 1/2" Hex |
| WCP | .../products/steel-3-8-hex-bore-gears, aluminum-3-8-hex-bore-gears | 3/8" Hex |
| WCP | .../products/steel-hxl-bore-gears, aluminum-hxl-bore-gears | HXL |
| WCP | .../products/steel-splinexl-gears, aluminum-splinexl-gears | SplineXL |
| WCP | wcproducts.info/files/frc/drawings/Web-HexTube%20Stock.pdf | HXL Ø1.250, 1.124 across flats |
| REV | revrobotics.com/20DP-Gears-0.5-Hex/ | 1/2" Hex |
| REV | /20DP-Gears-Maxspline/ | MAXSpline |
| REV | /20DP-Gears-15T-Spline, /neo-pinions/ | SplineXS, CIM (8 mm keyed) |
| AM | andymark.com/products/standard-20-dp-gears | 1/2" and 3/8" Hex |
| AM | /products/20-dp-pinion-gears | CIM (8 mm round), Falcon, Kraken |
| AM | /products/robits-20-dp-gears | 3/8" Hex 25–60 by fives |
| AM | /products/50-tooth-20-dp-1-125-in-round-bore-steel-bolt-circle-bearing-gear | Bearing Bore 50 |

### Browser checks of the final version

| Check | Result |
|---|---|
| `linkCompat.suite` for gearbox_options, `master` against the new page, base `&ratio=4&rat_dev=1&type4=0` | `[]`: no field shared by both pages loads differently, no page errors |
| `?2=T`, `?=T`, `?=T&vex=^`, `?=T&vex=$`, each with ratio 7 and 1% | identical tables, 3400 gearboxes at 337 ratios, no page errors |
| Sources row text | WCP, REV, AM |
| HXL output with SplineXS input, one stage, 3:1 ±5% (run on the second version, same lists) | 29 gearboxes at 17 ratios; first row 12 : 36 |

The suite compares fields only, not the result table; and it skips fields that exist on one page only, which is why the missing Vex checkbox is not reported.

### Docs example, recomputed with WCP only

Inputs: 7:1 ±1%, Falcon input ≤0.75" OD, 1/2" Hex cluster and output, C-C 1–2 ≥1.75", large cluster ≤60T, output ≤3.5" OD, axle 4 clearance 0.75" custom.

| Ratio | Off by | Gears 1 : 2 | Gears 3 : 4 | Others |
|---|---|---|---|---|
| 7 | exact | 10(12) : 60 | 36 : 42 | +4 |
| 7.008 | +0.12% | 12 : 58 | 40 : 58 | +1 |
| 7.013 | +0.19% | 11(12) : 60 | 42 : 54 | |
| 6.984 | −0.23% | 9(10) : 60 | 42 : 44 | |
| 7.016 | +0.23% | 8(10) : 60 | 62 : 58 | |

Total 49 at 30 ratios. The same script gave the documented numbers with the old Vex list, which validates it.

### Other suppliers (asked by the user; quick search, catalogues not opened)

| Supplier | Finding |
|---|---|
| CTR Electronics | Store has a gears collection; the ones seen are WCP's, so duplicates |
| Swerve Drive Specialties | From memory: mostly module parts; AM sells some |
| The Thrifty Bot | Search found no 20DP gears; not checked on its site |
| Studica, RobotShop | RobotShop resells AM gears; Studica believed to be a reseller |
| goBILDA / ServoCity | From memory: metric module or 32DP, does not mesh |
| McMaster, KHK, Motion Industries | Industrial 20DP, usually round bore |

### How to repeat the supplier check

Run in the browser console on the supplier's own site.

```js
// AndyMark (any page): bore and tooth count per variant; variants that cannot be bought are absent
const p = await (await fetch("/products/standard-20-dp-gears.js")).json();
p.variants.map(v => v.options.join(" / ") + (v.available ? "" : " [OUT]"));

// WCP: open the product page itself and wait about 2 s, then group tooth counts by description
const o = {};
for (const m of document.body.innerText.matchAll(/(\d+)t ([^\n(]*)\(([^\n]*?)\) \((WCP-\d+)\)[^\n]*/g))
    (o[m[2].trim() + " (" + m[3] + ")"] ??= []).push(m[1] + (/In Stock/.test(m[0]) ? "" : "*"));
o;  // "16t Center Distance" in the description means size tooth count 16, e.g. 14(16)

// REV: options are in the served HTML; "(16T C-C)" is the size tooth count
const d = new DOMParser().parseFromString(await (await fetch("/20DP-Gears-0.5-Hex/")).text(), "text/html");
[...d.querySelectorAll("label")].map(e => e.textContent.trim()).filter(x => /\dT\b/.test(x));
```

### The rejected second version, in case the decision is reversed

It was never committed. It passed the same browser checks, and old links gave exactly the results they gave before.

- `src/ref/gears-2024/` held the four 2024 files, each with an empty `HXL` key so the type lists stayed equal.
- A checkbox `#lists2024` ("2024 gear lists") was hidden for new links, and shown and checked for old ones (`isLegacyLink`); it chose the folder in the request path.
- `#vex` was shown only while `#lists2024` was checked, and skipped otherwise.
- Both were re-triggered in a `setTimeout` after `url_query()`, which wrote them into the link, so a rewritten `?2=` link kept its results.
- The 2024 data is in git at commit 4e92d5f under `src/ref/`.

## Code Analysis

- `src/js/ui/gearbox_options.js`, handler on `div.sources input`: for each checked source it loads `../ref/gears-${el.id}.json` with a synchronous XMLHttpRequest, so a source is fully defined by a checkbox id plus a matching JSON file. Adding a supplier needs one checkbox and one file, no JS.
- The start-up trigger must name an existing checkbox. If WCP were ever removed, change `$("input#wcp").trigger("change")` or the lists never load.
- Type options come from the JSON keys: the loop runs from the last key to the first and prepends each type not yet present, so the first file loaded sets the order. Keep the key order the same in every file.
- Gears from several sources are merged per type and de-duplicated by `toString()`; the display does not say which supplier a gear comes from.
- JSON format: `{"<type>": {"diam": <in>, "gears": [[teeth] | [teeth, sizeTeeth], ...]}}`, 4-space indent, one gear per line. `gear[0]` is used for ratio, `gear.last()` for every diameter and distance.
- `calc_gearbox()` tests every combination of the four lists in nested loops, so longer lists cost time. 1/2" Hex with all sources is now larger than before (3,400 results for the plain 7:1 search). No slowness was measured or looked for.
- Clearance uses half of the type's `diam` as the axle radius, which is why HXL's real corner diameter matters.
- `src/js/ui/calculators.js`, `url_query()`: applies every URL parameter to `$("#" + key)`; unknown keys are harmless no-ops and stay in the link.

## Files Changed

### Source code
- `src/js/ui/gearbox_options.js` — start-up trigger uses `#wcp`
- `src/pages/gearbox_options.html` — Vex checkbox removed
- `src/css/gearbox_options.css` — comment only

### Data
- `src/ref/gears-wcp.json`, `src/ref/gears-rev.json`, `src/ref/gears-am.json` — updated lists, HXL key added
- `src/ref/gears-vex.json` — deleted

### Docs
- `src/docs/gearbox_options.tex`, `src/docs/gearbox_options.pdf`, `src/docs/all_docs.pdf`

### Not from this session (left uncommitted)
- Modified: `src/css/beam_bend.css`, `src/js/ui/beam_bend.js`, `src/pages/beam_bend.html`, `src/docs/beam_bend.tex`, `src/docs/beam_bend.pdf`, `src/docs/all_docs.pdf` (rebuilt again after b4da703)
- New: `src/js/math/beam_bend_math.js`, `test/beam_bend_math.test.js`, `src/docs/beam_bend_btwn_bearings.png`, `src/docs/beam_bend_cantilever_bearings.png`, `src/img/beambend_between_bearings.svg`, `src/img/beambend_cantilever_bearings.svg`

## User Feedback & Preferences

- "take 7aq" — short bead references are enough; look the bead up and do it.
- Bead note: "remove vex gears".
- "use claude in chrome to check suppliers' webpages and update gears lists accordingly" — supplier data should come from the live pages, not from memory.
- "don't keep 2024 list, only use current gears" — preferred the simple result over saved-link compatibility for gear lists. This is specific to gear lists; the `CLAUDE.md` saved-links rule itself was not changed.
- "Any other common FRC suppliers that stock gears?" — interested in more sources, but gave no instruction to add one.
- "Commit" — given after the offer to commit only the gear list files with the old-link change named in the message; done that way.
- "handoff" — runs the full sequence in `CLAUDE.md`.

## Where We're Going

1. Nothing is left on amb-7aq.
2. Optional, only if the user wants it: check The Thrifty Bot and Swerve Drive Specialties stores for 20DP gears; offered twice, not answered.
3. Next open work from `bd ready`, for the user to pick: amb-mj7.4 (Lead Screw), amb-mj7.5 (Motor Curves), amb-mj7.6 (Planetary) refactors, amb-uqd.13 (all_docs as one document), amb-lov (input validation).
4. amb-e1k (named as next in the previous session's handoff) is already closed; no action.

## Risks & Blockers

- **Another session is working on beam bending in the same working tree.** Do not run `git add -A` until its work is committed; `src/docs/all_docs.pdf` is in both sessions' path.
- Old links posted publicly (team docs, Chief Delphi) for this page can now list different gearboxes. Accepted by the user.
- The lists are a snapshot of 2026-12-23. WCP's SplineXL gears may disappear, since the SplineXL product is on clearance.
- WCP's product pages only show their gears after their script runs; a future check by `fetch` alone will look empty.

## Open Questions

- Is REV's 15T Spline 13T pinion really 13(14)? REV's page states the shared pitch diameter for its pinions in general; the 15T drawing was not opened.
- Should the page add The Thrifty Bot or Swerve Drive Specialties as a source? Not checked.
- Should the planetary page keep "Vex VersaPlanetary", and the chain tooltip its VexPro credit? Mentioned to the user after the first round; no answer.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-7aq
bd ready
git status --short        # expect only another session's beam_bend work, if anything

# Key files to read first (for gear list work)
# src/js/ui/gearbox_options.js      loading and calc
# src/ref/gears-wcp.json            data format
# src/js/ui/calculators.js          saved links
# CLAUDE.md                         saved-links rule and handoff sequence

# Verify current state
for t in test/*.test.js; do node "$t" >/dev/null 2>&1 && echo "ok $t" || echo "FAIL $t"; done

# Browser link check without a worktree
# git archive master | tar -x -C <dir>/old ; copy src to <dir>/new/src
# python -m http.server 8137 --bind 127.0.0.1 --directory <dir>
# run test/link_compat.js from a blank page on that server, not from a calculator page

# Next action
# Ask the user which bead from `bd ready` to take; the gear list work is finished.
```

## Session Closed

**Closed at:** 2026-12-23 22:04
**Commit:** the `session: gear-lists-update` commit that includes this note
**Session status:** Handed off to next session
