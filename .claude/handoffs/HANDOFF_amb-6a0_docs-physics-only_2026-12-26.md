# The Mechanism and Drivetrain docs now explain the physics instead of the page and the solver; the other eight docs are listed row by row in DOCS_REVIEW.md

**Date:** 2026-12-26
**Status:** IN PROGRESS (2 of 10 docs edited, committed and pushed; amb-6a0 and amb-r2f open)
**Bead(s):** amb-6a0 (apply the review to eight docs, P2), amb-r2f (standardize docs styling, P3); amb-b1d (publish 2.0.0, P4) untouched
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `27`
**Parent:** `HANDOFF_amb-cep_intake-simplify-checks-order_2026-12-25.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md` (22) > `HANDOFF_amb-68v_student-walkthrough-fixes_2026-12-25.md` (23) > `HANDOFF_amb-ht8_phone-print-accessibility_2026-12-25.md` (24) > `HANDOFF_amb-oto_packaged-app-fresh-install_2026-12-25.md` (25) > `HANDOFF_amb-cep_intake-simplify-checks-order_2026-12-25.md` (26) > this

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (seq 20): holds the Release Recipe.
- `HANDOFF_amb-zq2_docs-cleanup-drivetrain-graph_2026-12-22.md`: earlier docs cleanup. It explains the rule that no blank line goes before a displayed equation.
- `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md`: the session that last checked seven docs against the code.

## Since Last Handoff

- The user opened a new line of work (docs content). None of the parent's next steps were started.
- Parent step 1 (publish 2.0.0, amb-b1d): still waits for a new go-ahead.
- Parent step 2 (download the published installer once): waits for step 1.
- Parent step 3 (merge `refactor` into `master`): not started.
- A sign of this work was already in the parent: the user had a sentence about how the page sorts its messages removed from `mechanism.tex`.
- No page, script or calculation changed this session, so the parent's saved-link results still hold.
- Any 2.0.0 installer built earlier is now also behind on the docs PDFs. `npm run release` builds a fresh one.

## Reference Documents

- `DOCS_REVIEW.md` (repo root, new): every row found, with ID, line, quote, suggestion, and status for the two edited docs. This is the work list.
- `CLAUDE.md`: saved-link rules, handoff sequence, architecture.
- `bd memories all-docs-rebuild`: how `all_docs.pdf` is built from the page docs.

## The Goal

The PDFs behind each page's DOCS button, and the combined ALL DOCS PDF, are for FRC students and mentors who want to know where the numbers come from. The user wants them to explain only the calculation. Text about what the page shows, how fields behave, or how the computer solves the equations should go. The end state is all ten docs following that rule, then a common style across them. It is part of finishing the `refactor` branch for release 2.0.0.

## The Rule

Built up over the session. The last line is the user's strictest version and overrides the earlier ones.

1. The docs should not mention how the website works, such as how things are displayed. Only the calculations.
2. That includes edge-case and input handling, such as "A negative load is treated as zero".
3. That includes the numerical method: "i dont want to explain about runge-kutta and how the simulation works".

Keep: forces, torques, currents, motion laws, assumptions, real limits of the model, thresholds and defaults that carry engineering meaning.

Cut: buttons, graphs, cards, highlighting, sort order, blank-field behavior, timesteps, integration schemes, search ranges, stop conditions, interpolation, clamps and numerical fallbacks.

Motion over time is still wanted, in continuous form. The user asked for v and x to be put back in the Drivetrain doc as integrals, "not numerically".

## Where We Are

**`src/docs/mechanism.tex`** (edited by the user and by me, 323 lines before)
- User: Step 1 no longer explains which typed values are kept or what RESET does (M1).
- User: the sentence about buttons needing a load above zero is gone (part of M8).
- User: "Solving for the Ratio" no longer says the field keeps driving the ratio, or what happens with no solution (part of M9).
- User: "click a graph to use that ratio" removed (part of M10).
- User: the 61-ratio search, the 4x zoom and the graph range setting removed (M12 and more).
- User: flywheel note now ends "may need a slightly lower ratio" instead of "needs some spare speed".
- User: intake no longer says what is asked for or that k_A is hidden (M14).
- User: "A negative load is treated as zero" removed.
- User, later: heading "Start-Up Time" (M23), "This assumes full power" (M30), "the fastest ratio" (M31), "no simulation;" removed (M32).
- Me: the constant-acceleration step equations (M25) and the Runge-Kutta paragraph with both equation blocks (M26) removed.
- Me: line 255 now starts "Starting from rest (θ₀ = 0 and ω₀ = 0), α = dω/dt and ω = dθ/dt give the speed and position over time, until the goal is reached." (M27, M18, M19).
- Kept on purpose: the braking formula for *come to a stop* (M28) and "the goal is never reached" (M29).

**`src/docs/drivetrain.tex`** (me, everything after "Using the Page")
- Results: the 31 and 51-ratio search, the 5% range and the max sim. time rule removed (D4, D8). Page wording about the slip current and brownout turned into plain statements (D5, D6).
- Section "Simulation Calculations" is now "Motor and Robot Model" (D17).
- The inductance term and its equation removed (D19). The current equation is now `I = (d V_rest - k_e w) / (R + R_sys d^2)` (D20).
- Solver-only limits removed: the supply limit cap (D11), the V_rest/2 fallback (D12), the 60 s and 20 ms stop limits (D14), the note on ignoring the ramp (D26).
- Step equations for v and x removed (D22), then replaced by `v(t) = ∫a dt`, `x(t) = ∫v dt` at the user's request (line 166-169).
- Voltage ramp stated as a rate (D23), with 1200 V/s "if no ramp is set" (D7).
- Stopping: d(v) defined as the distance needed to stop from speed v (D25); the sprint "ends when it stops" (D13).
- The intro (D15) and the "Using the Page" rows (D1, D2, D3, D16) were not touched, because the user said "starting after using the calculator".

**The other eight docs:** read in full, not edited.

**PDFs**
- `mechanism.pdf`, `drivetrain.pdf` and `all_docs.pdf` are rebuilt from the final text and committed.
- Pages 2-4 of `drivetrain.pdf` were looked at as images. `mechanism.pdf` was not looked at.

**Repo**
- `b26cb08` and `4cc4e8b` are pushed to `origin/refactor`; `bd dolt push` completed.
- `DOCS_REVIEW.md` has 134 rows; the count per doc is under Evidence.
- `node test/*` was not run: only `.tex`, `.pdf` and `.md` files changed.

## What We Tried (Chronological)

1. **Read all ten docs and listed page descriptions.** About 60 rows with an ID, line, quote and suggestion. No edits, because the user wanted to decide each one.
2. **User asked which rows are in the "Using the Calculator" section.** Added a ✔ column. Three docs name that section differently and `reduction_swap.tex` has none.
3. **User edited `mechanism.tex` and said rows were missed.** The first look at the file showed no change in git: the edit wasn't saved yet. I started a wide search for another copy and the user stopped it. After "now changed" the diff was there. Lesson: when the file looks unchanged, say so and wait.
4. **Used the user's diff as the guide.** It showed they cut input handling, edge cases and search details but kept descriptions of results. A second set of rows followed, for the same kinds of text.
5. **User: "more detailed", with Runge-Kutta as the example.** My mistake had been treating the numerical method as part of the calculation. A third set of rows covered timesteps, step equations and stop conditions, and changed seven earlier suggestions.
6. **Merged the three sets** into one table per doc. This is what `DOCS_REVIEW.md` holds.
7. **M25-M27 and line 276.** Done with a Python script that asserts each anchor occurs exactly once. Both PDFs built without errors.
8. **Drivetrain after "Using the Page".** Same method, one assert per replacement. Built `drivetrain` and `all_docs` at the same time; different job names, so they don't collide.
9. **Tiling the page images failed:** `montage` isn't installed. Read the page images one by one instead.
10. **Integrals for v and x added back** after a = F/m, with no constants because the section says the robot starts at rest at x = 0.
11. **Commit, then found the PDFs were stale.** The committed `mechanism.tex` had wording I hadn't written (M23, M30, M31, M32), saved after my last rebuild. Comparing `pdftotext` output showed `mechanism.pdf` and `all_docs.pdf` differed from the source. Rebuilt and committed in `4cc4e8b`.

## Key Decisions

- **The user decides row by row.** Rejected: editing all docs from the first list. The rule got stricter twice after it.
- **Row IDs never change,** so "do M25-27" keeps working. New rows got new numbers, even when that broke the order; the tables are sorted by line instead.
- **Physics that looks like a stop condition stays:** the braking formula, "the goal is never reached", the wheel slip thresholds, the brownout rule.
- **The 0.1 mH inductance is left out of the doc.** It appeared only as a timestep term. The steady-current equation is simpler, and the user was told of the difference.
- **1200 V/s stays,** as the rate when no ramp is set, because it is a real assumption of the model.
- **The content fixes come before the styling bead,** so text isn't styled and then deleted. The two beads are not linked as dependencies; the note is in the text of amb-r2f.
- **`DOCS_REVIEW.md` is in the repo root** because the user asked for that. Netlify publishes only `src/`, so it is not on the site.

## Evidence & Data

### Commits

| Commit | Content |
|---|---|
| `b26cb08` | `mechanism.tex`, `drivetrain.tex` and three PDFs (+28 −62 lines of source) |
| `4cc4e8b` | Rebuilt `mechanism.pdf` and `all_docs.pdf`, new `DOCS_REVIEW.md` |

### Rows in `DOCS_REVIEW.md`

| Doc | Rows | State |
|---|---:|---|
| `mechanism.tex` | 29 (M1, M12, M14 left out as done) | 9 done, 2 kept, 18 open |
| `drivetrain.tex` | 26 | 21 done, 5 open |
| `chain_belt.tex` | 6 | not started |
| `gearbox_options.tex` | 10 | not started |
| `reduction_swap.tex` | 10 | not started |
| `projectile.tex` | 16 | not started |
| `pneumatics.tex` | 16 | not started |
| `beam_bend.tex` | 8 | not started |
| `lead_screw.tex` | 7 | not started |
| `planetary.tex` | 6 | not started |

P5 with P12, and N11 with N16, share a row each.

### Open rows in the two edited docs

| Doc | Open |
|---|---|
| `mechanism.tex` | M22, M2, M3, M4, M5, M6, M16, M7, M17, M8, M9, M10, M24, M11, M13, M20, M21, M15 |
| `drivetrain.tex` | D15, D1, D2, D16, D3 |

M8, M9 and M10 are half done: the user cut part of each and left the rest.

### Rows that need a decision

| Row | Text | My suggestion |
|---|---|---|
| M21 | Intake: "the smallest ratio that can, plus 5%" | Keep, drop "the page" |
| G3 | "only exact matches are shown" | Keep |
| G5 | "sorted by how far their ratio is…" | Keep: it defines "best" |
| G9 | "(last updated 12/23/2026)" | Keep: it dates the gear data |
| R6 | Default DP, C-C deviation and ratio deviation | Keep: the user kept defaults in Mechanism |
| R10 | "Pairs whose pulleys or sprockets would overlap… are left out" | Keep: it has the overlap condition |

### Size of the edited sources

| File | Before | After |
|---|---:|---:|
| `drivetrain.pdf` | 185,245 bytes | 183,056 bytes |
| `mechanism.pdf` | 272,160 bytes | 267,831 bytes |
| `all_docs.pdf` | 917,350 bytes | 911,051 bytes |

"After" is the last committed version (`b26cb08` for Drivetrain, `4cc4e8b` for the other two).

### Where the numerical method is in the untouched docs

| Doc | Lines | What |
|---|---|---|
| `projectile.tex` | 88 | "step by step" |
| `projectile.tex` | 123-129 | 1 ms step equations and why they are exact |
| `projectile.tex` | 131-136 | Stop conditions and interpolation |
| `projectile.tex` | 215, 220, 225 | Simulated launch check, interpolated path, "at each time step" |
| `pneumatics.tex` | 63-79 | 1 s timesteps, E(n+1), P(n+1), the clamp at 0 psig |
| `pneumatics.tex` | 83-88 | "in a step", steps that cross a tank's pressure |
| `pneumatics.tex` | 119-124 | Actuations per timestep, the remainder rule |
| `chain_belt.tex` | 96 | Bisection range and 100 halvings |
| `reduction_swap.tex` | 80 | "(found by bisection)" |
| `gearbox_options.tex` | 72 | "tries every combination" |

Beam Bend, Lead Screw and Planetary use direct formulas, so they only have page wording.

### Draft wording for the harder rows (not seen by the user)

| Row | Draft |
|---|---|
| P13 | "Starting at (0, h₀) with speed v₀ at angle θ₀, integrating the acceleration gives the velocity, and integrating the velocity gives the path." Add the two integrals, as in Drivetrain |
| P9 | Keep only "The arrival angle is θ_target = tan⁻¹(v_y / v_x)." |
| P15 | "Without drag and spin, the path is a parabola (derived in the next section):" |
| N14 | "The change in stored energy is the work done by the compressor minus the work used by the cylinders. While the volume V stays the same: ΔP = (W_comp − ΣW_cyl) / V" |
| N16 | "Each cylinder uses W_cycle once every T seconds, from its start time t_s to its end time t_e, or once at t_s if it is used a single time." |
| C6 | "This can't be solved for D directly, so it is solved numerically." |
| D15 | "It finds the ratio with the fastest full-power sprint over a chosen distance." |

## Code Analysis

Facts about the docs and their build, useful for both beads.

- `all_docs.tex` pulls in each page's `.tex` through docmute, so a change to any page doc means rebuilding two PDFs.
- docmute skips the page preambles. A package or macro added to one must also be added to `all_docs.tex`.
- `all_docs.tex` lists section titles from `\section*` in the contents. `chain_belt.tex` uses bold text for its headings, so its sections are missing there.
- The docs use `\\` after `\end{equation}` for spacing. When text after an equation is removed, a leftover `\\` before a blank line can cause an underfull box or extra space.
- `drivetrain.tex` line 158 of the old file, "At t = 0 the wheels are not slipping", was kept. It is a starting condition.
- `d` means the duty cycle and `d(v)` the stopping distance in `drivetrain.tex`. That clash was there before.
- Equation numbers in `drivetrain.tex` changed: v and x are now (16), the stopping condition (17). Nothing refers to them by number.
- `mechanism.tex` uses `\label` and `\ref`. Both builds were checked for undefined references and had none.

### Differences between the docs and the calculators, on purpose

| Topic | Calculator | Doc |
|---|---|---|
| Motor inductance, Drivetrain | 0.1 mH, in the current equation | Not mentioned |
| Robot counted as stopped, Drivetrain | Below 0.1 m/s | "when it stops" |
| Time integration | 1 ms steps, Runge-Kutta in Mechanism | Integrals and derivatives only |
| Ratio search | Two passes over a set of ratios | "The fastest ratio" |
| Negative load, Mechanism | Treated as zero | Not mentioned |

### Style differences seen (for amb-r2f)

| Topic | Variants |
|---|---|
| Instructions section | "Using the Calculator", "Using the Page", "Using the page", "Steps", a bold line, none |
| Section headings | `\section*`, except bold text in `chain_belt.tex` and numbered ones in `reduction_swap.tex` |
| Back-EMF and torque constants | k_B and k_T in Mechanism; k_e and k_m in Drivetrain; k_T in Planetary |
| Specification voltage | V_spec in Mechanism; a literal 12 in Drivetrain |
| Gravity | 9.81 in Mechanism; 9.8 in Projectile |
| Math spacing in source | `$ x $` in most; `$x$` in Pneumatics and Reduction Swap |
| Equation spacing | `\\` after equations in most; none in Lead Screw and Planetary |

Mechanism uses R = V_spec / (n (I_s − I_f)) and Drivetrain R = 12 / I_s. That is a difference in the models, not in the style. Don't "standardize" it without checking the code.

## Files Changed

### Docs
- `src/docs/mechanism.tex`: user and me, see above
- `src/docs/drivetrain.tex`: me
- `src/docs/mechanism.pdf`, `src/docs/drivetrain.pdf`, `src/docs/all_docs.pdf`: rebuilt

### Planning
- `DOCS_REVIEW.md`: new, the merged tables with a Status column for the two edited docs

### Beads
- amb-6a0 and amb-r2f created

## User Feedback & Preferences (REQUIRED — never omit)

- "the docs shouldn't mention the internal workings of the website (how things are displayed, etc) only the calculations themselves"
- "for each instance of this found, show me and i will decide to keep or remove it"
- "mark which lines are in the "using the calculator" section"
- "i noticed that some lines were missed, like "A negative load is treaded as zero". add things like those to the tables"
- Stopped a wide search of their folders for another copy of `mechanism.tex`, then said "now changed"
- "more detailed. for example, i dont want to explain about runge-kutta and how the simulation works"
- "combine with the previous two sets of tables": they want one complete list, not additions to look up
- "do M25-27 and line 276 changes": they work by row ID
- "make suggested changes to drivetrain.tex starting after using the calculator"
- "add back in integrating for v and x (not numerically)"
- "file bead to fix rest of the docs", "file bead to standardize docs styling"
- Asked for slow commands to be split up and run at the same time, without skipping any check
- Pattern: they edit the `.tex` files themselves between messages. Reread before editing, and rebuild after.

## Where We're Going

1. **amb-6a0: the eight remaining docs.** Work through `DOCS_REVIEW.md`. In Drivetrain the user approved everything after the "Using" section and left that section alone, so ask whether the ✔ rows should be done this time.
2. **Get answers on the undecided rows** (G3, G5, G9, R6, R10, M21), or keep them as suggested.
3. **Start with the docs that have the most solver text:** Projectile, then Pneumatics. Then Chain/Belt, Reduction Swap, Gearbox Options, Planetary, Lead Screw, Beam Bend.
4. **Offer the open rows in Mechanism and Drivetrain** (23 in total). The user may have left some on purpose.
5. **amb-r2f: styling,** after the content. Propose a style and get an OK before editing.
6. **amb-b1d: publish 2.0.0,** only after a new go-ahead, with the Release Recipe in the seq 20 handoff. Then merge `refactor` into `master` when the user says so.

## Risks & Blockers

- **Stale PDFs.** The user edits the sources between messages. Compare `pdftotext` output of the committed and rebuilt PDF before calling them up to date.
- **Line numbers in `DOCS_REVIEW.md` move** as soon as a doc is edited. Find text by its quote, and work from the end of the file to the start when using lines.
- **Defaults and symbols that exist only in "Using" sections** would be lost if those sections are deleted. Move them next to the equations that use them.
- **Text inside the diagram images was not checked.**
- **`latexmk` can't write a PDF that is open in a viewer** (seen in the parent session). Close it and build again.
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site (carried over).

## Open Questions

- Should the "Using the Calculator" sections stay as they are, be trimmed to defaults and symbols, or be deleted?
- Did the user leave the open Mechanism rows on purpose?
- Which name, symbols and spacing does the user want as the common style?
- When does the user want to publish 2.0.0 and merge? (Carried over.)
- Has the user looked at the phone and print layouts from seq 24? (Carried over.)
- Should picking a mechanism after METRIC fill its defaults in metric? (Carried over.)

## Quick Start for Next Session

```bash
# Restore context
bd show amb-6a0
bd show amb-r2f

# Key files to read first
DOCS_REVIEW.md
src/docs/drivetrain.tex      # an edited doc, as the example to follow
src/docs/projectile.tex
src/docs/pneumatics.tex
src/docs/all_docs.tex        # how the combined PDF is built

# Verify current state
git fetch; git status -sb; git log --oneline -4

# After editing a doc (separate job names, so they can run at the same time), in src/docs:
for d in projectile all_docs; do ( latexmk -pdf -interaction=nonstopmode $d.tex >/dev/null 2>&1; echo "$d $?"; \
  grep -E '^!|undefined|multiply' $d.log; latexmk -c $d.tex >/dev/null 2>&1 ) & done; wait
pdftoppm -r 60 -png projectile.pdf <scratch folder>/p     # then look at the pages

# Next action
# Ask whether the ✔ ("Using the Calculator") rows should be changed too, then apply the Projectile rows.
```

## Session Closed
**Closed at:** 2026-12-26
**Commit:** the `session: docs-physics-only` commit that includes this note
**Session status:** Handed off to next session
