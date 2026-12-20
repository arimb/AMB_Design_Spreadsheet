# Drivetrain: "pass the distance, then stop" option restored on the page and in the docs

**Date:** 2026-12-20
**Status:** COMPLETED
**Bead(s):** amb-tas (closed)
**Epic:** none (related: amb-mj7 refactor epic, amb-uqd docs update)
**Chain:** `amb-tas` seq `1`
**Parent:** `none — first in chain`
**Prior chain:** none — first in chain

---

## Related Handoffs

Earlier drivetrain work, separate streams (reference only, not parents):
- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md`: newcomer UX of the drivetrain page. That is probably where the
  "Stop After" option was hidden and given the "(old links)" label.
- `HANDOFF_amb-kxy_drivetrain-sim-physics_2026-12-12.md`: simulation physics (stator/supply limits).
- `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md`: simulation fixes.
- `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md`: math audit.

## Reference Documents

- `CLAUDE.md`: project conventions, the **Saved links** rules (checked below) and the full handoff sequence.
- bd memory `all-docs-rebuild`: after rebuilding any `docs/<page>.pdf`, run
  `cd src/docs && latexmk -pdf all_docs.tex && latexmk -c all_docs.tex`.

## The Goal

The user asked: *"add 'pass the distance then stop' back into the drivetrain simulation. update docs accordingly"*.
On the legacy (master) page, the drivetrain sim had three stopping types: Predictive, Stop After and No Stop. The refactor
kept the Stop After math but hid it in the select, labelled "(old links)", so only saved links could reach it. The goal was
to offer it again as a normal choice and describe it in the drivetrain doc (`drivetrain.tex` → `drivetrain.pdf` →
`all_docs.pdf`).

## Where We Are

- `src/pages/drivetrain.html:187`: the `#stop-type` select now has three visible options:
  - `No Stop` → "still be moving fast"
  - `Predictive` (selected, default) → "come to a stop"
  - `Stop After` → "pass the distance, then stop" (no longer `hidden`; the "(old links)" suffix is gone)
- The option values didn't change, so **saved links are unaffected**: old links with `stop-type=Stop After` load the same
  option and compute the same results. No default changed, nothing was renamed, no calculation changed.
- `src/js/math/drivetrain_math.js:31-32`: `stopAtEnd = p.stopType !== "No Stop"`,
  `stopAfter = p.stopType === "Stop After"`. The math needed no changes.
- `src/js/math/drivetrain_math.js:116`: braking starts when
  `stopAtEnd && !braking && (stopAfter ? s.x > xmax : s.x + stopDist(s.v) >= xmax)`.
- `src/js/math/drivetrain_math.js:123`: the sprint ends when `stopAtEnd ? braking && stopped(s) : s.x > xmax`, with
  `stopped = s => s.v < 0.1` (m/s).
- `src/js/ui/drivetrain.js:70` and `:371`: `#stop-method-field` is shown whenever stop-type ≠ "No Stop", so it shows for
  Stop After too (correct: Stop After uses brake/coast/reverse).
- `src/js/ui/drivetrain.js:150`: the result reads "Covers X ft in T s, including stopping" for any type except No Stop,
  so Stop After reads correctly.
- `src/js/ui/drivetrain.js:396`: `stopType: $("#stop-type").val()` is passed to the math.
- Stale comments fixed: `drivetrain_math.js:32` and `test/drivetrain_math.test.js:39` said "old links only"; now they read
  `// full power past the distance, then stop`.
- `src/docs/drivetrain.tex` lists the option in three places:
  - line 52 (inputs): "*At the end it should* ``still be moving fast'', ``come to a stop'' (default) or ``pass the
    distance, then stop''"
  - line 68 (outputs): Sprint time is "the time to pass the distance (``still be moving fast''), or to pass it and come
    to rest (``come to a stop'', ``pass the distance, then stop'')"
  - line 143 (Stopping Calculations): the old parenthetical "(Old links can also hold ...)" is replaced with a full
    sentence: "For ``pass the distance, then stop'', the robot drives at full power until $ x > x_{sprint} $, then stops,
    ending past the distance; the sprint ends once its speed is below 0.1 m/s."
- `src/docs/drivetrain.pdf` and `src/docs/all_docs.pdf` were rebuilt with latexmk (exit 0 for both); aux files were
  cleaned with `latexmk -c`.
- `pdftotext src/docs/drivetrain.pdf - | grep -c "pass the distance"` → 4 matches, so the PDF has the new text.
- All 9 `test/*.test.js` files pass (drivetrain_math, mechanism_advice, mechanism_legacy, mechanism_math,
  mechanism_presets, pneumatics_math, projectile_math, reduction_swap_math, startup_math).
- `test/drivetrain_math.test.js:154` already tested `{ "stop-type": "Stop After" }` against the old page's math, and it
  still passes.
- Commits: `cb4e4c1` "Drivetrain: show 'pass the distance, then stop' again [amb-tas]", pushed to `origin/refactor`.
  The comment fix and this handoff go in the `session:` commit.
- Beads: `amb-tas` was created and closed in this session; `bd dolt push` → "Push complete."

## What We Tried (Chronological)

1. **Looked for the old feature.** `git show master:drivetrain.html` → master had `<select id="stop-type">` with
   Predictive / Stop After / No Stop, and a tooltip: "Stop After will hit the target at full speed then come to a stop."
2. **Grepped the refactor.** The option was still in `src/pages/drivetrain.html` but `hidden`, labelled "pass the
   distance, then stop (old links)". The math and test still handled `"Stop After"`. So the restore was a one-line
   unhide, not new code.
3. **Checked the UI wiring:** stop-method toggle, result text, value passed to the math. Nothing needed changing.
4. **Edited the docs** with sed: three edits to `drivetrain.tex` (inputs, sprint-time definition, stopping section).
5. **Rebuilt the PDFs** with `latexmk -pdf -interaction=nonstopmode`, drivetrain then all_docs. Both exited 0.
6. **Ran all node tests:** 9/9 ok.
7. **At handoff time:** `git status` showed only `drivetrain.html` modified. Another session, working in parallel, had
   committed `69b044b` "Docs: update 7 calculator docs to the refactored pages, keep all derivations [amb-uqd]" at
   23:10:11. That commit picked up my uncommitted `.tex` edits and my rebuilt PDF (built 23:01:49), and it is already
   pushed. I checked: `grep -c "pass the distance" drivetrain.tex` = 3, and pdftotext on the PDF = 4.
8. Committed the page change as `cb4e4c1` and pushed.
9. While writing the handoff, I found stale "old links only" comments in the math and test, fixed them, and re-ran the
   drivetrain test (ok).

## Key Decisions

- **Unhide rather than re-implement.** The Stop After branch in `drivetrain_math.js` was intact and covered by tests
  against the old page. Rejected alternative: a new option value or a new code path, which would break saved-link
  compatibility and add code.
- **Kept the option value `Stop After`.** Old saved links, from master and from the refactor, keep working with no
  mapping.
- **Kept `Predictive` as the default and put the new option third.** Changing the default would change the meaning of
  every saved link that doesn't list `stop-type` (CLAUDE.md saved-links rule 1).
- **Label "pass the distance, then stop"** reuses the hidden option's wording and fits the "At the end it should ..."
  phrasing of the other two. No tooltip was added: the select had none, and the stop-method field has its own.
- **The docs describe it as a normal option**, no longer as an aside for old links.
- **Didn't commit the docs separately.** They were already in `69b044b` from the parallel amb-uqd session. I didn't
  redo or amend that commit.
- **Skipped `link_compat.js`** (the browser comparison). Values, ids and defaults are unchanged, so no saved link can
  load differently.

## Evidence & Data

| Check | Result |
|---|---|
| `node test/*.test.js` (9 files) | 9 ok, 0 fail |
| `drivetrain_math.test.js` case `{ "stop-type": "Stop After" }` vs the old page's math | passes |
| `drivetrain_math.test.js` "fixes change the default sprint by under 3%" | ok |
| `latexmk -pdf drivetrain.tex` | exit 0 |
| `latexmk -pdf all_docs.tex` | exit 0 |
| `pdftotext drivetrain.pdf \| grep -c "pass the distance"` | 4 |
| `grep -c "pass the distance" drivetrain.tex` | 3 |
| drivetrain.pdf mtime vs docs commit `69b044b` time | 23:01:49 < 23:10:11 (PDF in the commit is the rebuilt one) |
| `bd dolt push` | Push complete |

Commits relevant to this work:

| Hash | Summary |
|---|---|
| `69b044b` | Docs: update 7 calculator docs to the refactored pages [amb-uqd] (parallel session; includes my drivetrain.tex/pdf + all_docs edits) |
| `cb4e4c1` | Drivetrain: show 'pass the distance, then stop' again [amb-tas] |
| `session: drivetrain-stop-after` | stale-comment fix + this handoff |

Master's original select (for reference):

```html
<select id="stop-type">
    <option>Predictive</option>
    <option>Stop After</option>
    <option>No Stop</option>
</select>
```

Now in `src/pages/drivetrain.html`:

```html
<select id="stop-type">
    <option value="No Stop">still be moving fast</option>
    <option value="Predictive" selected>come to a stop</option>
    <option value="Stop After">pass the distance, then stop</option>
</select>
```

## Code Analysis

- `simulateSprint` in `drivetrain_math.js`:
  - Before the sprint, when `stopAtEnd`, it simulates one stop from `vmax * max(1, Vrest/12)` for up to `max(tmax, 60)` s
    (coast uses steps of at least 20 ms). It records `brakeV`/`brakeX`, and `stopDist(v)` finds the distance left by
    binary search.
  - For Stop After, this pre-simulation still runs but isn't used, because the braking trigger is `s.x > xmax`. That is
    harmless extra work: at most ~60k steps for brake/reverse with the default 1 ms dt (~3k for coast). Not optimised
    (no one asked).
- The Stop After sprint time counts the stop that happens *past* the distance. The robot ends beyond `xmax`, so the
  ratio sweep's "fastest" ranks ratios by time to pass the distance and stop. That matches master.
- The test (`test/drivetrain_math.test.js`) carries a jQuery-based copy of the old page's sim (lines ~30-130) and
  compares its results with the new `drivetrain_math.js` for a list of input overrides (line 153-154).
- Stop method options: `Brake` (V_cmd = 0, shorted leads), `Coast` (I = 0), `Reverse` (−V_rest).

## Files Changed

### Source code
- `src/pages/drivetrain.html`: Stop After option visible, label without "(old links)" (`cb4e4c1`)
- `src/js/math/drivetrain_math.js`: comment only, line 32 (session commit)

### Tests
- `test/drivetrain_math.test.js`: comment only, line 39 (session commit)

### Docs
- `src/docs/drivetrain.tex`, `src/docs/drivetrain.pdf`, `src/docs/all_docs.pdf`: committed in `69b044b` by the
  parallel docs session

## User Feedback & Preferences (REQUIRED — never omit)

- The request was terse: "add 'pass the distance then stop' back into the drivetrain simulation. update docs
  accordingly". The user wants the legacy feature visible again and the docs kept in sync with every page change.
- "handoff": CLAUDE.md authorizes the full sequence: commit, push, dolt push, /handoff, session-closed commit+push.
- From global CLAUDE.md: be concise, limited token budget; use bd for tracking, not TodoWrite.

## Where We're Going

1. Optional: open `/src/pages/drivetrain.html` on the local server (port 8124, kept running outside Claude, per memory)
   and pick "pass the distance, then stop". The graph should show the braking start after the distance and the result
   "..., including stopping". Not done this session.
2. `amb-uqd.12` (P1): the user reviews the updated calculator PDFs, including the drivetrain stopping section edited here.
3. `amb-zq2` (P1): add back the reverse ratio calculation (solve the ratio from speed/current/etc.) on the mechanism
   calc. It is the same kind of "restore a legacy feature" task.
4. amb-mj7 epic: refactor beam_bend, lead_screw, motor_curves and planetary (amb-mj7.1/.4/.5/.6).

## Risks & Blockers

- Parallel sessions share this working tree: a docs session committed my uncommitted edits. Check `git log` before
  assuming that edits from another session are uncommitted.
- Not checked in a browser at 375/768 px: the new option label is longer, and the select might widen on phones.
  Low risk; `fitLabels()` runs on change.

## Open Questions

- None for this task. The user may want a tooltip for the stop-type select (master had one); not added, since nobody
  asked.

## Quick Start for Next Session

```bash
bd show amb-tas
bd ready
# Key files
src/pages/drivetrain.html            # line ~183-189, #stop-type
src/js/math/drivetrain_math.js       # lines 31-32, 116, 123
src/docs/drivetrain.tex              # lines 52, 68, 143
# Verify
for t in test/*.test.js; do node $t >/dev/null && echo ok $t || echo FAIL $t; done
# Next action
bd show amb-zq2   # restore mechanism reverse ratio calc (next legacy-feature restore)
```

## Session Closed
**Closed at:** 2026-12-20
**Commit:** the `session: drivetrain-stop-after` commit that includes this note
**Session status:** Handed off to next session
