# Lead Screw calculator: build plan

Design (approved): `docs/superpowers/specs/2026-12-23-lead-screw-design.md`. Beads: amb-mj7.4 (page), amb-uqd.6 (docs).
I build it myself in this session, in order. Nothing is committed until you ask or call a handoff.

**Rules for every step**
- Existing ids, option values, unit factors and defaults stay; `LINK_VERSION` stays 2; no new dependencies.
- Old links give the same inputs and results, except for the five named fixes.

**1. Math, test first**
- [x] Copy this plan to `.claude/plans/2026-12-23-lead-screw.md`.
- [x] Write `test/lead_screw_math.test.js` and see it fail. It covers: torque against an independent force balance, efficiency, 0° and 90° threads, buckling and whipping reference values (643 lbs, 3302 rpm, 4052 lbs at 6 in), and the two buckling formulas meeting.
- [x] Write `src/js/math/lead_screw_math.js` (SI units): `FRICTION`, `SCREW_MATERIALS`, `END_SUPPORTS`, `screwProps(d, p, starts, angleDeg, mu)`, `solveForce(props, given, value)`, `bucklingLoad(dr, L, ends, material)`, `whipSpeed(dr, L, ends, material)`.
- [x] Test every given value (`force`, `traise`, `tlower`, `lraise`, `llower`) back to the same force, and every impossible input.

**2. Page**
- [x] Rebuild `src/pages/lead_screw.html` as five cards; `src/css/lead_screw.css` only places them, on top of `mechanism.css`.
- [x] Rewrite `src/js/ui/lead_screw.js` with one `update()` on every change. The hidden `*-c` radios hold the given value; changing a result's unit does not move it.
- [x] Add the optional length check: `len`, `len-u`, `ends`. Blank length hides the limits and changes nothing else.
- [x] Keep pitch at full precision through unit switches, including after a reload.
- [x] Add the `?2=` key and the double-counting note to the Mechanism handoff.

**3. Check in the browser and against old links**
- [x] Run all of `test/*.test.js`.
- [x] Run `test/link_compat.js` against `master`, with links for each given value, both unit systems, 90° threads and brass on bronze. Explain every difference.
- [x] Look for: a backdrivable screw with a typed lower torque, zero or blank fields, given value kept after reload, no `NaN` anywhere.
- [x] View at 375, 768 and 1200 px; open the handoff in Mechanism and confirm radius, efficiency and current limit.

**4. Docs**
- [x] Rewrite `src/docs/lead_screw.tex` with every formula derived, then rebuild `lead_screw.pdf` and `all_docs.pdf` and look at the pages.
- [x] Report the results, the link differences and a proposed commit message naming the five fixes; close the beads once you accept.

**Most likely trouble:** old links replay fields in saved order, so the given value must come from the radio, not from whichever field loaded last.
