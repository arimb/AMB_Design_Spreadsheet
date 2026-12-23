# Planetary Calculator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Planetary page: closest stacks for a ratio, stage order, optional load margin, five gearbox types.

**Architecture:** `planetaries.json` holds ratios and ratings, a pure module does the search and margins, and the page script has one `update()` on every change. Look comes from `mechanism.css`.

**Tech Stack:** static HTML, jQuery, plain Node tests. No build.

**Spec:** `docs/superpowers/specs/2026-12-23-planetary-design.md` (approved). Beads: amb-mj7.6 (page), amb-uqd.11 (docs).

## Global Constraints

- Ids `type` and `desired`, the three existing type names and the default type `REV MAXPlanetary` stay. New ids: `motor`, `ilim`.
- `LINK_VERSION` stays 2. No new dependencies.
- Torques in Nm at the stage output; 1 ft-lb = 1.3558 Nm.
- Old links keep their inputs. Results change only by the four fixes named in the spec.
- Nothing is committed until the user asks or calls a handoff (this replaces the skill's commit steps).

## Review Focus

- Desired ratio blank, 0, negative or 0.5: a message, no table, no `NaN` (Tasks 1, 2).
- Desired ratio beyond the largest stack, such as 10000: a message naming the largest ratio, not an empty table (Tasks 1, 2).
- Current limit blank means 100 A (or stall, if lower); at or below the motor's free current gives a message, not a negative margin (Tasks 1, 2).
- A saved link with a motor or type opens with that choice even though the lists load from JSON (Task 2).
- UltraPlanetary shown by its printed name with the real ratio, so students buy the right cartridge (Task 2).

### Task 1: Data and math

**Files:** Modify `src/ref/planetaries.json`. Create `src/js/math/planetary_math.js`, `test/planetary_math.test.js`.

**Interfaces, produced:**
- JSON, stackable: `{name: {stages: [{label, ratio, rating, tested?, est?}], output, pass, max}}`. `ratio` is a number or `[84, 29]`; `rating` and `output` are Nm or `null`.
- JSON, AndyMark Sport: `{fixed: [{version, stages: [4, 4, 3], rating}], pass}`, ratings in Nm.
- `motorTorque([rpm, Ts, If, Is], ilim) -> Nm`; `ilim` NaN means 100 A; never above stall.
- `findStacks(type, desired) -> [{ratio, stages: [{label, ratio, rating}], version?, rating?}]`, closest first, then fewest stages; `[]` for a desired ratio that isn't above 0.
- `loadMargin(type, stack, torque) -> {margin, weak}`; `weak` is a stage label, `"output"`, or `"gearbox"` for fixed types.

- [x] Write the tests and see them fail on the missing module:
  - MAXPlanetary at 80 A, pass at 1.1: 9-4-4 (144:1) passes and 9-5-4 (180:1) fails for NEO Vortex, Falcon 500 and Kraken X60.
  - MAXPlanetary, NEO 1.1 at 80 A: 125:1 is 0.97 and 144:1 is 0.88 (documented as stricter than REV).
  - PlanetaryX, Kraken X60 at 120 A, 125:1: 1.09, weak part 5:1.
  - UltraPlanetary, NEO 550 at 100 A (its stall): 1.36 at 30.4:1 and 1.09 at 37.9:1.
  - VersaPlanetary 50:1: order 10 then 5, limited by the output at 154 Nm.
  - Order: 9 before 5 before 4 before 3; for MAXPlanetary, 9 then 2 go nearest the motor.
  - `findStacks` equals a brute-force list for every stackable type at 1.5, 5, 20, 60 and 125.
  - Never a stack with no stages (desired 1 and 1.2); never more than `max` stages (desired 10000).
  - AndyMark: 16:1 returns SD and HD as separate rows; 100:1 HD is rated 190 Nm.
  - `motorTorque`: limit above stall gives stall torque; limit at the free current gives 0.
- [x] Fill in the JSON from the spec's two tables, keeping type order: MAXPlanetary, UltraPlanetary, VersaPlanetary, then PlanetaryX (`WCP PlanetaryX`) and `AndyMark Sport`.
- [x] Write the module, with the `module.exports` guard the other math files use. Run `node test/planetary_math.test.js`: all pass.

### Task 2: Page

**Files:** Rewrite `src/pages/planetary.html`, `src/js/ui/planetary.js`, `src/css/planetary.css`.

**Interfaces, consumed:** Task 1's three functions; `nice` and `loadJson` from `shared.js`; `linkWritesPaused` and `isLegacyLink` from `calculators.js`.

- [x] Build the cards: intro, 1 Gearbox (type, stage options, desired ratio), 2 Motor (optional; first option `None` with value `""`, `ilim` starts blank, placeholder 100), 3 Answer (sentence, message, table, notes). Add the DOCS button (`data-link="planetary"`).
- [x] Write `update()`: message or table; margin column only with a motor chosen; ok/bad color against the type's `pass`; the weak part named in each row.
- [x] Show stages motor first, for example `9:1 → 4:1 → 4:1`. UltraPlanetary shows `5:1 (5.23)`.
- [x] Notes: estimated ratings (Versa 7:1 and 9:1), two 9:1 stages "not recommended by REV", 1/2" hex output assumed, UltraPlanetary output not rated, bending and shock loads not covered, check the manufacturer's chart.
- [x] Load the lists before `url_query` applies the link. A list filled in later must not write defaults into the link.

### Task 3: Check in the browser and against old links

- [x] Run every `test/*.test.js`: all pass.
- [x] Serve the comparison folder on 8125. Run `linkCompat.suite` for `planetary.html`: no field differs.
- [x] Drive the old page itself through all three old types at 1.2, 5, 20, 60, 100 and 1000, open its links in the new page and compare table rows. Each difference must be one of the four named fixes or the stage order.
- [x] Try every Review Focus line by hand, then reload with a motor chosen, and RESET.
- [x] View at 375, 768 and 1200 px. Only the known 8 px header and footer overflow (amb-lb6) may remain.

### Task 4: Docs

**Files:** Create `src/docs/planetary.tex` and `.pdf`. Modify `src/docs/all_docs.tex` and `.pdf`.

- [x] Write the chapter in the style of `lead_screw.tex`, deriving motor torque at a current limit, torque after each stage, the margin, and why the strongest stage goes last. Include the rating tables with sources, and how the 7:1 and 9:1 estimates were bracketed.
- [x] Add it to `all_docs.tex` after `lead_screw.pdf`, rebuild both, and look at the pages.
- [x] Report results, link differences and a proposed commit message naming the four fixes. Close the beads once the user accepts.
