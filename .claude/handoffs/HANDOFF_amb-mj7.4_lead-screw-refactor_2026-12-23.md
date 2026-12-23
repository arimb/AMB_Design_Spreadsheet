# Lead Screw page rebuilt with a buckling and whipping check, five fixes, docs fully rewritten

**Date:** 2026-12-23
**Status:** COMPLETED (commit 64b5303, on origin/refactor; beads dolt-pushed)
**Bead(s):** amb-mj7.4 (closed), amb-uqd.6 (closed); amb-lb6 (open, P3, filed this session)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design; docs epic amb-uqd; umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `15`
**Parent:** `HANDOFF_amb-mj7.1_beam-bend-refactor_2026-12-23.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` > `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md` > `HANDOFF_amb-mj7.1_beam-bend-refactor_2026-12-23.md` > this

---

## Stale References

- `src/pages/motor_curves.html`, `src/js/ui/motor_curves.js`, `src/css/motor_curves.css`, `src/docs/motor_curves.tex` — removed by another session in 1640a6e. The parent listed Motor Curves (amb-mj7.5, amb-uqd.7) as a page still to refactor; it no longer exists.

## Related Handoffs

- `HANDOFF_amb-7aq_gear-lists-update_2026-12-23.md` — Gearbox Options gear lists, separate work stream on the same branch.
- `HANDOFF_amb-zq2_docs-cleanup-drivetrain-graph_2026-12-22.md`, `HANDOFF_amb-zq2_lost-functionality-review_2026-12-22.md` — mechanism/drivetrain functionality and docs cleanup.
- No handoff file existed for the Motor Curves removal (1640a6e) or the desktop dependency upgrade (0b4d2ff) when this was written. Both came from other sessions during this one.

## Since Last Handoff

- Parent step 1 offered Lead Screw, Motor Curves or Planetary. The user picked Lead Screw; Motor Curves was removed by another session. **Planetary (amb-mj7.6) is the only page left.**
- Parent step 2 (docs right after the page, every formula derived) was followed for amb-uqd.6 from the start.
- Parent steps 3 to 6 (amb-mj7.14, amb-mj7.12, amb-uqd.13, amb-lov) are untouched and still open.
- Parent risk "several sessions work in this same tree" happened again: another session's edits appeared mid-build. They were left alone, and `all_docs.pdf` was rebuilt only after that session committed.
- Parent risk "Chrome caches page scripts" was handled by refetching with `{cache: "reload"}`.
- The parent recorded "no sideways scroll" with scrollWidth 368 at 375 px. The window is really 360 px wide there once the scrollbar shows, so there is an 8 px sideways scroll from the shared header and footer. Filed as amb-lb6.
- Scope grew by the user's choice: the page also answers whether a long screw buckles or whips.

## Reference Documents

- `CLAUDE.md` — saved-link checklist, handoff sequence, architecture (static site, no build).
- `docs/superpowers/specs/2026-12-23-lead-screw-design.md` — approved design for this page.
- `.claude/plans/2026-12-23-lead-screw.md` — build plan, all steps ticked.
- bd memory `all-docs-rebuild` — how to rebuild `src/docs/all_docs.pdf`.
- bd memory `link-version-stays-2` — LINK_VERSION stays 2 until release.
- Claude memory `detached-dev-server` — `http.server 8124` runs detached.

## The Goal

The `refactor` branch brings every calculator to one step-card design with audited math, while links saved on the released site (`master`) keep opening with the same inputs and results, except for errors fixed on purpose and named in the commit. This session took the Lead Screw calculator: rebuild the page, audit the formulas, keep old links working, and rewrite its docs with derivations. The user chose to widen the page so it also says whether a long screw will buckle or whip, which matters for long climber screws.

## Where We Are

- `src/pages/lead_screw.html` is five step cards: 1 Screw (with picture), 2 Materials (left column); 3 Load and speed, 4 Long screw check (optional), 5 Answer (right column). One column at 800 px and below; the picture hides at 500 px and below.
- `src/js/math/lead_screw_math.js` (new, 62 lines): `FRICTION`, `SCREW_MATERIALS`, `END_SUPPORTS`, `screwProps`, `solveForce`, `bucklingLoad`, `whipSpeed`. Pure, SI units.
- `src/js/ui/lead_screw.js` rewritten (113 lines, was 141): one `update()` runs on every input or change.
- `src/css/lead_screw.css` rewritten (95 lines): places the cards, highlights the given value, shades the results.
- `test/lead_screw_math.test.js` (new): 9 tests, including Shigley example 8-1 and a force balance independent of the formulas.
- The value typed last is the given one (highlighted); the other four force values and the other speed are worked out from it.
- Changing a result's unit only converts it. On master it also made that result the given value.
- Results recalculate when the screw or the materials change. On master they went stale.
- The long screw check needs a length. With it blank, no limits show and nothing else changes.
- Limits: buckling as a load with its margin (ok from 2x, warning from 1x, bad below 1x); whipping as a speed (ok to 80%, warning to 100%, bad above).
- Impossible inputs give a plain message, not numbers: pitch at or above the diameter, zero or negative sizes, thread angle 180° or more, too much friction to raise the load, brass nut on bronze screw, wrong sign of lower torque.
- INSERT IN MECHANISM CALC opens a version 2 link with `preset=custom`, the efficiency and the equivalent radius. Checked in inches and in mm. It is disabled when there is no efficiency.
- All old field ids, option values, unit factors and defaults are unchanged. New ids: `len`, `len-u`, `ends`.
- Old links: 10 scenarios played on the released page itself; 7 identical, 3 differ only by the stale-result fix.
- `src/docs/lead_screw.tex` / `.pdf` rewritten: 4 pages (was 2). `src/docs/all_docs.pdf`: 38 pages.
- All 11 `test/*.test.js` files passed, last run just before the commit.
- Commit 64b5303 is on origin/refactor (another session's push carried it), and `bd dolt push` completed.
- Not rerun after the last two script edits: the full old-link comparison. See Risks.

## What We Tried (Chronological)

1. **Read the page, docs, issue and siblings.** Found torque, efficiency and backdriving formulas correct against Shigley, and five faults around them (table below).
2. **Asked what the page should cover.** A: same job as before (recommended). B: A plus "will the screw survive?". The user picked B.
3. **Offered two ways to build the check.** 1: enter a length and see limits and margin (recommended). 2: show the longest safe screw. The user picked 1.
4. **Computed sample limits with a throwaway script** for 3 screws and 4 lengths, which showed the Euler formula alone is badly wrong for short screws: 10,294 lbs against 4,052 lbs for a 6 in 1/2-10 screw. This settled using the Johnson formula for short screws.
5. **Wrote the design doc, then the plan.** Both approved. The design was self-checked; no separate reviewer agent was used, because the harness says not to spawn agents unless asked.
6. **Wrote the test first.** It failed on the missing module, then passed on the first version of the module.
7. **Generated the page's HTML with a throwaway Python script** to avoid typing nearly the same field markup 15 times. The committed HTML is plain and is edited by hand from here.
8. **Noticed unexpected changes in `git diff`** (`netlify.toml`, `all_docs.*`, `index.html`, deleted motor_curves files). Cause: the session "Motor curves calculation removal" in the same folder. Left alone.
9. **First browser view:** worked at once. The label "Unsupported length" was too wide for its column, so it became "Length" with the full meaning in the tooltip.
10. **Link suite with hand-made links.** 21 manual links plus one per field. Most matched. Links #10 and #20 differed badly (force 46132.91 against 500), as did the suite's `traise`, `lin` and unit rows.
11. **Worked out why.** Those links set a value or a unit without its `-c=^` radio key, while another value's radio is set. The old page always writes that key when it changes a value, so it can't produce them.
12. **Proved it by driving the old page itself** in an iframe through 10 scenarios, taking the links it wrote and opening them in both versions. All explained. This is a better test than hand-made links; reuse it.
13. **Interaction checks in the browser:** blank page, each step, unit switches there and back, reload in metric, lower torque with the right and wrong sign, zero and blank force, pitch over diameter, square thread, zero and short length, zero speed. No NaN anywhere.
14. **Found a gap:** with brass on bronze the buckling check ignored a typed force, because the force was only worked out when friction was known. Changed `turns && givenForce` to `s && givenForce`.
15. **Handoff to Mechanism failed its check.** The version 2 link opened Mechanism as an arm with a 24 in radius. A current link that names no preset gets the arm's defaults. Added `preset=custom`; now radius 0.0159 in or 0.4043 mm, efficiency 25.1, current limit 40 A.
16. **Docs.** The first attempt failed because `y''''` contains `'''` and ended the Python string, and the shell went on to rebuild the old document. Written as `y^{(4)}` and rebuilt. Pages were looked at.
17. **Phone view at 375 px** looked right. The 8 px overflow was traced to `header` and `footer`, and is the same on Beam Bending. Filed as amb-lb6.
18. **Commit, close, push, dolt push, this handoff.**

## Key Decisions

- **Page covers strength too (user).** Rejected: the same job as before, which was the recommendation.
- **Show limits and margin (user).** Rejected: showing only the longest safe length, which hides the margin.
- **The check is optional.** Old links carry no length, so it can't be required without changing them.
- **The given value lives in the hidden `*-c` radios,** as old links store it. If a link has none, the last value listed is the given one, which is what the old page's replay did.
- **Typing is detected with the `input` event,** because `change` is also fired by unit conversion and by loading a link.
- **`lead_screw.js` loads before `calculators.js`.** Its pitch handler must run before `update_units` marks the diameter's unit as changed. The page has a comment saying so. Same order as Beam Bending.
- **Pitch is written with 5 significant digits** and not with the hidden full-precision value other fields use. That value is lost on reload; 5 digits survive in the link. 2 mm becomes 0.07874 in and returns as 2 mm.
- **Buckling and whipping use the root diameter `d - p`,** the weakest section.
- **Yield strength: steel 250 MPa, bronze 125 MPa.** Chosen low because the alloy is unknown, and shown on the page. They only matter for short screws.
- **Theoretical end factors** (K = 1, 0.7, 0.5, 2) with a 2x margin warning. Not used: the more cautious design values some handbooks give.
- **No input for push or pull.** The page just says a screw that is only pulled can't buckle.
- **Thread angle 90 still calculates as 90.** Only the tooltip was wrong; 0 now works for square threads.
- **The button still sends the screw's efficiency alone,** and a note says to multiply in the gearbox's. Rejected: multiplying by an assumed 90% without the student knowing.
- **Results below 1 show 3 significant digits.** The design said to keep the old decimals; this follows Beam Bending so small torques don't show as 0.
- **Left out:** thread wear and stripping, thrust bearing friction, ball screws, new nut materials such as Delrin.
- **The shared 8 px overflow was filed, not fixed,** because it touches every page.

## Evidence & Data

### Commits

| Hash | Summary |
|---|---|
| 64b5303 | Lead Screw: step-card rebuild, buckling and whipping check, derived docs (10 files, +753 / -305) |
| 0b4d2ff | Other session: desktop app dependency upgrade |
| 1640a6e | Other session: Motor Curves removed (amb-mj7.5, amb-uqd.7) |
| 38ca0ff | HEAD when this session started |

### Faults on master and what changed

| Fault | Now |
|---|---|
| Changing the screw or materials left old torques, loads and speeds on screen | Recalculated on every change |
| Tooltip said square threads are 90°; entering 0 stopped the page calculating | Tooltip says 0°; 0 calculates |
| Brass nut on bronze screw showed NaN | A message; the radius, speeds and long screw check still work |
| Pitch rounded to 3 decimals on each unit switch (2 mm → 0.079 in → 2.007 mm) | 5 significant digits |
| Mechanism link had no version key, so old-link defaults were applied | Version 2 link with the Custom preset |

### Links written by the old page, opened in both versions

Base screw: 0.5 in, pitch 0.1, 1 start, 29°, steel on steel, dry, unless noted.

| Scenario on the old page | Difference in the new page |
|---|---|
| Force 100, then raise torque unit to Nm | none |
| Raise torque 20, then force unit to N | none |
| Force 100, speed 600, then METRIC | none |
| METRIC first, 8 mm x 2 mm, 4 starts, 30°, bronze nut, 500 N, 300 rpm | none |
| Force 100, 0.5 ft/s, METRIC, then IMPERIAL | none |
| 4 starts, bronze nut, force 100, 1 ft/s, METRIC | none |
| Force in kg, raise load in kg | none |
| Load and speed typed before the screw | old blank → raise 6.33, lower 3.01, loads 397.86 / 189.28; speed 0 → 0.0834 |
| Pitch changed to 0.2 after the load | old stale 6.33 / 3.01 → 7.56 / 0.918 |
| Diameter unit changed to mm after the load | as shown on the old page: none; the old page reopening its own link lost the results |

### Hand-made links that differ, all accepted

| Link | Difference | Why it is fine |
|---|---|---|
| Angle 0 | blank → eff 25.8, raise 6.18, lower 2.87 (100 lbs) | square thread fix |
| Brass on bronze | backdrivable "No" → blank | no friction value |
| Nut changed after the force | raise 6.33 → 6.09 | stale result fix |
| A value or unit without its `-c` key while another is set | the given value differs | the old page never writes this |

### Reference results in the browser (1/2-10 steel, 29°, steel nut, dry)

| Input | Result |
|---|---|
| 150 lbs | raise 9.5 in-lbs, lower 4.52 in-lbs, equiv. loads 596.79 / 283.92 lbs |
| Efficiency, equiv. radius | 25.1%, 0.0159 in, not backdrivable |
| 600 rpm / 5000 rpm | 0.0834 / 0.695 ft/s |
| 24 in, bearing at each end | buckles 643 lbs (4.29x), whips 3302 rpm |
| 24 in, one end free | buckles 161 lbs, whips 1177 rpm |
| 2 in, one end free | buckles 4333 lbs, whips 169554 rpm |
| 4 starts, bronze nut, lubricated, 150 lbs | raise 14.63, lower -4.83 in-lbs, 65.2%, backdrivable |
| Bronze nut, dry, 150 lbs | raise 9.14, lower 4.18 in-lbs, 26.1% |

### Buckling and whipping, steel, bearing at each end (from the throwaway script)

| Screw | Length in | Buckles lbs | Euler alone lbs | Whips rpm |
|---|---:|---:|---:|---:|
| 1/2-10 | 6 | 4052 | 10294 | 52834 |
| 1/2-10 | 12 | 2540 | 2573 | 13208 |
| 1/2-10 | 24 | 643 | 643 | 3302 |
| 1/2-10 | 36 | 286 | 286 | 1468 |
| 3/8, pitch 0.1 | 12 | 575 | 575 | 9081 |
| 3/8, pitch 0.1 | 24 | 144 | 144 | 2270 |
| 3/4-6 | 12 | 7673 | 11637 | 19261 |
| 3/4-6 | 24 | 2909 | 2909 | 4815 |

### Constants

| Screw | E GPa | Density g/cm³ | Yield MPa |
|---|---:|---:|---:|
| Steel | 206 | 7.84 | 250 |
| Bronze | 110 | 8.8 | 125 |

| `ends` value | Label | K | c |
|---|---|---:|---:|
| `bearings` (default) | One bearing at each end | 1 | 9.87 |
| `mixed` | Solid one end, bearing other | 0.7 | 15.42 |
| `solid` | Solid at both ends | 0.5 | 22.37 |
| `free` | Solid one end, other end free | 2 | 3.52 |

| Nut | Steel screw dry / lubricated | Bronze screw |
|---|---|---|
| Steel | 0.20 / 0.14 | 0.10 / 0.10 |
| Bronze | 0.19 / 0.13 | 0.05 / 0.05 |
| Brass | 0.17 / 0.12 | none |
| Cast Iron | 0.20 / 0.14 | 0.07 / 0.07 |

### Page widths (content against window, scrollbar showing)

| Window | Lead Screw | Beam Bending |
|---|---|---|
| 375 | 368 of 360 | 368 of 360 |
| 768 | 761 of 753 | not measured |
| 1200 | 1193 of 1185 | not measured |

Only `header` and `footer` reach past the edge.

### Docs

| File | Pages before | Pages now |
|---|---:|---:|
| lead_screw.pdf | 2 | 4 |
| all_docs.pdf | 36 (after Motor Curves was dropped) | 38 |

### Browser testing notes

- The browser tool blocks output that contains a query string, and cuts strings at 1,000 characters. Report links by number and return results in slices.
- `browser_batch` needs `actions` as a real list, not as quoted JSON.
- Closing a tab can break up the tab group for the rest of that batch. Fetch the tab list again afterwards.
- To drive the old page in an iframe, set the value and dispatch `change` with the iframe's own `Event` class.
- `/new` and `/old` were served on 8125 from a folder left by an earlier session (path in Quick Start). That server is stopped; the folder and the `master` worktree are still there and belong to that earlier session.

## Code Analysis

- `screwProps(d, p, starts, angleDeg, mu)` returns `{lead, raise, lower, eff, radius, backdrivable}`, or null for a screw that can't exist. `raise` and `lower` are torque per newton of load. `raise` is NaN when the screw can't raise anything, and all torques are NaN when `mu` is NaN.
- `solveForce(s, given, value)` takes `force`, `traise`, `tlower`, `lraise` or `llower`, the same names as the field ids.
- `bucklingLoad(dr, L, ends, material)` switches from Johnson to Euler at slenderness sqrt(2π²E/Sy): about 128 for steel.
- `whipSpeed(dr, L, ends, material)` returns rad/s; the page divides by 2π because the speed unit factors are in rev/s.
- `update()` order: missing fields, screw, problem text, answer fields, forces, speeds, sentence, long screw check.
- `update` is bound on `document`, so it runs after the unit conversion and the link writing bound to the fields themselves.
- `fill()` writes only the values that aren't given and sets the `given` and `result` classes. With nothing given it leaves the group alone.
- `mechanism.js:656-668`: a current link that names no preset gets the arm's defaults. Any page linking to Mechanism has to send `preset`.
- `nice` comes from `shared.js`; the page loads `shared.js` for that.

## Files Changed

### Source code
- `src/pages/lead_screw.html` — step cards, script order.
- `src/js/ui/lead_screw.js` — rewritten page script.
- `src/js/math/lead_screw_math.js` — new, all calculations.
- `src/css/lead_screw.css` — rewritten layout on top of `mechanism.css`.

### Tests
- `test/lead_screw_math.test.js` — new, 9 tests. The page script itself has no automated test; it was checked in the browser.

### Docs
- `src/docs/lead_screw.tex`, `lead_screw.pdf`, `all_docs.pdf`.

### Planning
- `docs/superpowers/specs/2026-12-23-lead-screw-design.md`, `.claude/plans/2026-12-23-lead-screw.md`.

## User Feedback & Preferences (REQUIRED — never omit)

- "start work on lead screw calc" — a short instruction, but the user then went through the design questions rather than taking the "just dive in" offer.
- "B" — wants the page to say whether the screw survives, beyond the recommended smaller scope.
- "1" — wants to see limits and margin for the screw they have.
- "approved, write the build plan" — approved the design with no changes, including the assumed yield strengths and the items left out.
- "Start the plan" — the plan was approved as written, with no edits.
- "commit and close both issues" — accepted the result and the proposed commit message, which names the deliberate changes.
- "handoff" — the full CLAUDE.md sequence.
- Answers are one word or one letter: give lettered or numbered options with a recommendation.
- Standing from earlier sessions: derive every formula in the docs; docs describe only the current calculators; LINK_VERSION stays 2; the server runs detached on 8124; use the local Chrome.

## Where We're Going

1. **amb-mj7.6 Planetary (P2):** the last page to refactor. `planetary.js` is 98 lines and `planetary.html` 80. It needs a math audit, a tested math module, the saved-link checklist, and a fit at 375 px (it was 444 px wide there before).
2. **amb-uqd.11 (P3):** write Planetary docs, which don't exist yet, with derivations; add the chapter to `all_docs.tex` and rebuild.
3. **amb-lb6 (P3):** the 8 px overflow of the shared header and footer. Shared CSS, so check every page after the fix.
4. **amb-uqd.13 (P2):** build all_docs as one document with a title page and table of contents. Best after Planetary's docs exist.
5. **amb-mj7.14 (P3):** carbon steel G from 70 to about 79-80 GPa, mapping the old option value `[206,70,7.84]` on load.
6. **amb-mj7.12 (P3):** decide whether pneumatics' 120-psi-equivalent storage volume is intended.
7. **amb-lov (P2 epic):** input sanitizing.

## Risks & Blockers

- The old-link comparison ran before two small edits to `lead_screw.js`: using a typed force when friction is unknown, and `preset=custom` in the Mechanism link. Neither should change how ordinary links load, and both were checked in the browser, but the comparison was not run again.
- The yield strengths are assumptions, not values for a specific alloy.
- For whipping with ends other than two bearings, the docs list the end conditions in a table and don't derive them. The user asked for every formula to be derived, was told this in the final report, and did not object.
- Several sessions work in this same tree at once. Check `git status` before `git add -A`.
- Checked only in desktop Chrome, with an iframe for phone widths; no real phone.

## Open Questions

- Should nut materials common in FRC, such as Delrin, be added? Left out on purpose; they need friction values from a source.
- Should the whipping end conditions be fully derived in the docs?
- From the parent, still open: which G for carbon steel, and should old links move to it (amb-mj7.14)?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-mj7.6
bd ready

# Reference docs
CLAUDE.md                               # saved-link checklist, handoff sequence

# Key files to read first
src/pages/planetary.html
src/js/ui/planetary.js
src/pages/lead_screw.html               # newest refactored page
src/js/ui/lead_screw.js
src/js/math/lead_screw_math.js
src/js/ui/calculators.js                # links, units, shared handlers
test/link_compat.js                     # usage at the top

# Evidence
git show --stat 64b5303

# Link comparison: this folder already has old/ (master worktree) and new (link to this repo)
#   C:/Users/Ari/AppData/Local/Temp/claude/s/228409947896/scratchpad/lc
# serve it on 8125; if it is gone, see the parent handoff for the setup
python -m http.server 8125 --directory C:/Users/Ari/AppData/Local/Temp/claude/s/228409947896/scratchpad/lc

# Verify current state
git status -s                           # expect clean unless another session is working
for t in test/*.test.js; do node $t; done

# Next action
# Claim amb-mj7.6 (Planetary) and start with its math audit, then ask the user about scope before building
```

## Session Closed
**Closed at:** 2026-12-23
**Commit:** the `session: lead-screw-refactor` commit that includes this note
**Session status:** Handed off to next session
