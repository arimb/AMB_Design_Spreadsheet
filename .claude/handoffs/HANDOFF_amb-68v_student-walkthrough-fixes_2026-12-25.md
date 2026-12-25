# All 17 student walkthrough suggestions are done, RESET keeps the mechanism type, and three calculations changed on purpose

**Date:** 2026-12-25
**Status:** COMPLETED (19 commits pushed, `af20e99` to `71a1f5f`; release 2.0.0 is still the next step)
**Bead(s):** amb-68v (closed); next amb-b1d
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `23`
**Parent:** `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md` (22) > this

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md`: holds the Release Recipe and Desktop App Test Recipe needed for the next steps.
- `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md`: the session whose student walkthrough produced amb-68v and amb-ht8.
- `HANDOFF_amb-t8v_goatcounter-analytics_2026-12-25.md`: analytics, a separate chain. Don't load the live sites in a test browser.

## Since Last Handoff

- Parent step 4 (ask the user to pick from amb-68v): done, and everything picked was built. amb-ht8 was not discussed.
- Parent steps 1 to 3 (packaged desktop app, release, merge): not started. The user asked only for amb-68v.
- Parent open question "Should the error message appear next to the field on phones?": answered yes, and built.
- The development desktop app was checked with this session's changes. The packaged app was not.
- The rule "a saved link gives the same results" was relaxed by the user for this session's changes: "allow changed results (no special exceptions to keep same results)". It was not relaxed in general, and `CLAUDE.md` is unchanged.

## Reference Documents

- `CLAUDE.md`: saved-link rules and checklist, handoff sequence, architecture
- `bd memories release`, `bd memories netlify`, `bd memories v1-site`, `bd memories all-docs-rebuild`

## The Goal

`refactor` is version 2.0.0 of AMB Robotics Calculator (ambcalc.com), used by FRC students and mentors. The end state is `refactor` merged into `master` (the live site) with a matching Windows installer on GitHub Releases, and saved links still opening with the same inputs.

This session's part was amb-68v: places where a student walking through the pages was misled, lost their numbers, or missed information. The user went through each suggestion, chose the fixes, and asked for one commit per change.

## Where We Are

### Repo
- `refactor` is at `71a1f5f` before this handoff's commit, pushed, level with origin. Beads pushed with `bd dolt push`.
- 43 files changed, +229 −125, in 19 commits. All 18 tests pass at every one of them.
- `LINK_VERSION` is still 2. No default value, field id, option value or unit factor changed.
- `git log refactor..origin/master` prints nothing.
- `bd ready` lists amb-ht8 and amb-b1d. amb-oto is the only bead in progress.

### Mechanism (`src/js/ui/mechanism.js`)
- **Pushing force:** `sweepRecommendation` recommends the fastest ratio with at least 1.5× pushing force. If no ratio in the range has it, it falls back to the fastest that moves the load at all. When a faster ratio was passed over, the page names it. Rollers use `steadyRecommendation` and are not affected.
- **Flywheel:** never recommends more than the ratio that reaches the goal at 80% power (`n80`). The page says when that applies. Flywheels with a spin-up under 0.5 s get exactly `n80`, as before.
- **Efficiency warning:** says "A bigger/smaller ratio is more efficient" and no longer names a ratio.
- **Cards:** `applyPreset` keeps what the student typed. Clicking the selected card does nothing.
- **Links:** `#build-links` under the ratio opens Gearbox Options (with 2% max deviation) and Planetary in a new tab.

### Other pages
- **Pneumatics:** blank Time per cycle shows the hint "once", which is how the simulation already treated it.
- **Beam Bend:** warns above 1% of the beam's length and says the calculator can't tell whether the beam will break. Shaft twist has no warning.
- **Chain/Belt:** `#odd-links` warns when a chain has an odd number of links. Belts never warn. The Custom type counts as chain, as elsewhere on that page.
- **Reduction Swap:** "(teeth may hit)" beside the C-C when pulleys or sprockets are under 2 pitches apart (`teethMayHit`). Gears are never marked.
- **Projectile:** clearance is measured from the bottom of the ball. The diameter field is enabled whenever the obstacle check is on, in all three modes. A blank diameter gives a note.
- **Projectile card 1** is now "How high is my shot at a distance?".
- **Lead Screw INSERT:** also sends the applied force as the load and the linear speed as the goal. A blank force is sent as a blank load.
- **Gearbox Options:** "exact" hint in Max deviation, and a C-C value under each gear pair in the unit of that pair's C-C limit.

### Shared (`src/js/ui/calculators.js`)
- **RESET** goes back to the defaults of the picked mechanism type. On other pages it works as before.
- **COPY LINK** shows "COPIED!" or "COPY FAILED" for 1.5 s. The wait cursor is gone.
- **Title field:** "Name this calculation" placeholder. Special characters are still refused, as the user asked.
- **Phones (600 px and narrower):** each input error also appears under its field as `small.field-error`.

### Home page
- Each card shows a one-line description. The hover tooltips and the tipso library were removed from that page only.

### Docs
- Seven `.tex` files updated (mechanism, projectile, chain_belt, reduction_swap, beam_bend, lead_screw, gearbox_options). Their PDFs and `all_docs.pdf` were rebuilt.

### What is still not ideal
- "COPY FAILED" is wider than "COPY LINK" (102 against 89 px), so the header buttons shift while it shows.
- After METRIC, picking another mechanism fills its default values in inches and pounds, beside typed values in metric. It reset to imperial before too.
- Typed values for other mechanism types live only in the page. After a reload, only the current type's values are certain to be there.
- The page behaviour has no automated test. Only `teethMayHit` got one.

## What We Tried (Chronological)

1. **Resolved "take 68v"** to amb-68v with `bd show`, and claimed it. The bead said "for the user to pick from".
2. **Asked with a question dialog too early.** The user rejected it: "explain each issue then ask again". The options were too compressed to choose from.
3. **Checked every suggestion against the code** before explaining. All 17 still applied. A Node script with the page's defaults gave the numbers for climber, flywheel and roller.
4. **Explained them as a numbered list,** then, on request, as a table of issue and suggested fix. While writing the table, a correction came up: fix 1 also changes saved links that follow the recommendation.
5. **Applied all edits with one Python script** that required every replaced text to occur exactly once. It ran clean the first time.
6. **First browser test returned nothing** because the browser tool blocks output with query strings. Results were rerun, kept on `window`, and printed with `?`, `=`, `&` and `%` replaced, in pieces under 1,000 characters.
7. **Compared saved links** by exporting `master` and the last commit with `git archive` into the scratchpad beside a copy of the working tree. No git worktree was needed.
8. **Found an edge case by rereading the diff:** when the fastest and capped flywheel ratios round to the same number, the "too little spare speed" text would contradict itself. The comparison now uses the rounded values.
9. **Added the note for the 1.5× rule** after the user asked for it "like 3".
10. **Tested the cases reported as untested** when asked: limited graph range, COPY FAILED, METRIC with cards, Custom and back, elevator stages, an old link, 390 px layout, and the development desktop app.
11. **The desktop script failed twice before it worked:** once because `executeJavaScript` can't return a jQuery object, once because Electron 45's `clipboard` has no `availableFormats` and its methods return promises.
12. **Split the finished work into commits** by labelling each zero-context hunk and rebuilding file contents from the base. The script refused to commit anything until the full set matched the working tree exactly.
13. **Tested every commit separately.** All 19 first showed 1 failure: `analytics.test.js` reads `src/archive/index.html`, which the export had left out. With it added, all pass 18 of 18.

### Test mistakes worth avoiding
- **Don't use `const` at the top level of the browser tool** for results you want later. Put them on `window`.
- **`navigator.clipboard` tests overwrite the user's clipboard.** The Chrome test did that once. The desktop test saved the text and put it back.
- **Two server ports:** 8124 is the user's detached server and must stay up. Use another port (8125 here) for comparisons.
- **When exporting a commit for tests,** include `src/archive/index.html`.

## Key Decisions

- **Changed results are allowed for old links here.** The user declined version-specific exceptions, so there is no code keeping old behaviour and `LINK_VERSION` was not raised.
- **Fix 1 was built although the user's list skipped it.** It was in the recommended set, and "allow changed results" covered it. This was stated before and after the work, and the user then asked for an extra note on it.
- **Typed values are remembered by field and label, not by field id alone.** Mechanism types share ids: `h-massA` is the arm's weight for one and the robot's weight for another. Keeping by id was rejected because an 8 lb arm would have become an 8 lb robot. Voltage, gearbox efficiency and goals of the same kind do carry over.
- **"What the student typed" is found by comparing with the last filled-in default,** not by listening for typing. That also works for values that came from a link.
- **RESET clears everything except the type.** Clicking the selected card used to restore its defaults. RESET now covers that.
- **The Gearbox Options link sends 2% deviation,** because exact matches to a recommended ratio are rare and a blank deviation means exact.
- **Blank pneumatics time stays valid.** The first proposal was to ask for the time. The user preferred the hint "once", which matches the docs.
- **Obstacle clearance subtracts the ball's radius vertically.** On a steep path the ball's closest point is not directly below its center, so the true gap can be a little smaller. This keeps the one-number clearance simple.
- **The 1% beam limit** was proposed by the assistant and accepted by the user. It is a rule of thumb, not from a source.
- **PDFs went into one commit,** because `all_docs.pdf` combines every page's document.

## Evidence & Data

### User's choice for each suggestion

| # | Suggestion | Choice |
|---|---|---|
| 1 | Climber ratio triggers its own warning | not mentioned at first; later "For 1 note when rule is in effect like 3" |
| 2 | Efficiency ratio misleads on rollers | "remove \"most efficient ratio\" for all mechanisms, just recommend to increase/decrease ratio" |
| 3 | Flywheel has little spare speed | "do it. note when that rule takes effect" |
| 4 | Blank pneumatics time | "add hint \"once\" when blank" |
| 5 | Beam bends too much | "warn above 1% but note that bending cannot predict breaking" |
| 6 | Odd chain links | "add" |
| 7 | Teeth may hit in Reduction Swap | "add" |
| 8 | Ball radius at the obstacle | "do it, note if ball diam is not given" |
| 9, 10, 11, 12 | INSERT, cards, Gearbox Options, COPY LINK | "do it" |
| 13 | Title field | "add placeholder, keep blocking special chars" |
| 14, 15, 16, 17 | Phone errors, home cards, links, projectile name | "do it" |
| extra | RESET | "reset button should keep mechanism type" |

### Commits

| Hash | Change | Changes results in saved links |
|---|---|---|
| `af20e99` | Recommended ratio moves the load easily | yes |
| `40e3e38` | Efficiency warning says bigger or smaller ratio | no |
| `9018bfb` | Flywheel recommendation keeps spare speed | yes |
| `4db78a6` | Mechanism cards keep the student's numbers | no |
| `5b19983` | RESET keeps the mechanism type | no |
| `08b3c01` | Link to Gearbox Options and Planetary | no |
| `22c9dff` | Pneumatics hint "once" | no |
| `7464025` | Beam warning above 1% | no |
| `da20393` | Odd chain links warning | no |
| `2700b87` | Reduction Swap marks teeth that may hit | no |
| `b552538` | Obstacle clearance counts the ball's radius | yes |
| `9666c2a` | Projectile card renamed | no |
| `f573367` | Lead screw INSERT sends load and speed | no |
| `cdbe11c` | Gearbox Options "exact" and C-C | no |
| `d0192ac` | COPY LINK feedback | no |
| `2a48d8a` | Title placeholder | no |
| `bd7caf2` | Phone errors under the field | no |
| `42bb05a` | Home page descriptions | no |
| `71a1f5f` | PDFs rebuilt | no |

### Recommended ratios with the page's defaults (one Kraken X60, 40 A)

| Type | Before | After | Note shown |
|---|---|---|---|
| Winch / Climber | 17:1, 1.14× pushing force, 1.86 s | 23:1, 1.5×, 2.29 s | "About 17:1 would be fastest, but it would barely move the load..." |
| Winch, two motors | not measured | 12:1 | names 9.19:1 |
| Flywheel | 1.41:1, tops out 7% above the goal | 1.21:1 | names 1.41:1 |
| Roller | 3.51:1 | 3.51:1 | none |
| Arm | not compared | 97:1 | none |
| Elevator | not compared | 10:1 | none |
| Winch, graph limited to 14 to 20 | not measured | 17:1 with the "Barely moves" warning | none, as intended |

- The old efficiency warning's "most efficient ratio" for the default roller worked out to about 0.22:1, with a free speed about 16 times the goal.

### Saved links

| Comparison | Links | Result |
|---|---|---|
| Old-format links, last commit against new | 93 from the link suite, plus default flywheel and climber links | 22 differ, only in the ratio and the numbers that follow from it |
| Current-format links, last commit against new | 23 across nine pages | 4 differ: flywheel, climber and two obstacle links |
| `master` against new (`test/link_compat.js`) | drivetrain, mechanism, startup | known differences only looked at in part: motor specs, current limit default, graph range |

- Fields compared: every `input[id]` and `select[id]`. Against the last commit, loaded inputs were identical in all of them.
- Obstacle clearance examples: 31.37 to 27.87 in without drag, and 40.81 to 37.31 in with drag. Both drop by 3.5 in, the radius of the default 7 in ball.
- The flywheel rounding fix was in the copy used for the old-format run. The 1.5× note was added after both runs. It changes text only.

### Page checks in Chrome

| Check | Result |
|---|---|
| Arm weight 8 lb and 11 V, then Climber | robot weight 154, voltage 11 |
| Back to Arm | weight 8, voltage 11 |
| Elevator travel 60 in, then Climber | 60 in kept |
| Arm weight 8 lb, METRIC, Elevator, Arm | 3.628 kg kept; other defaults in inches and pounds |
| Custom load 30, Arm, Custom | load 30 kept |
| Elevator stages 3, Roller, Elevator, link reopened | 3 stages and 16:1 both times |
| Old-format Custom link, Arm, Custom | radius 3 and load 20 kept |
| INSERT with 30 lb and 0.5 ft/s | load 30, speed goal 0.5, radius 0.0159 in, efficiency 25.1% |
| #25H chain, 81 and 80 links | warning, no warning; 5 mm HTD belt with 81 teeth: no warning |
| Reduction Swap at 2 in, ratio 1 | 75 of 234 rows marked |
| Gearbox Options at 9:1, 1% | 1,916 gearboxes at 262 ratios; C-C 1.45 in, or 36.83 mm after METRIC |
| Beam, 24 in long, load 1 and 5000 | no warning, then warning on both bend cases, none on twist |
| Errors at 400 px and 1200 px | shown under the field, and not shown |

### Development desktop app (Electron 45)

| Check | Result |
|---|---|
| Home cards | 10 descriptions |
| Climber recommendation and note | correct |
| RESET on Elevator after typing 11 V | Elevator, 12 V |
| COPY LINK | "COPIED!", ambcalc.com link on the clipboard |
| Gearbox Options link | opens a second window with the ratio and 10 rows |
| INSERT | load 30, speed 0.5, "reach a speed" selected |
| Console errors on all calculator pages | none |

## Code Analysis

```js
// src/js/ui/mechanism.js
presetFields(key)          // [id, name, starting value, unit] for each field the type fills in; the goal is always last
typed[name] = [value, unit]   // name is `h-${k} ${label}` for helper fields, the id for the rest
filled[id]  = value * unit    // what applyPreset last put there
```

- **Changing a helper label in `mechanism_presets.js` changes the name it is remembered by.** That matters only within one page visit.
- `showsFullVal(full, shown)` decides whether a field still shows its default. It allows for the rounding a unit switch causes.
- On a legacy link `applyPreset` doesn't run while loading, so `filled` is empty and every value counts as typed.
- `sameGoal` is true when both types have the same goal type and unit kind, for example Elevator and Climber. Only then are the goal radio and "At the end it should" kept.
- `holdLevel(r)` checks the rounded ratio (`fmtR`), so the ratio shown can't fall just under 1.5×.
- `moves` is the recommendation without the 1.5× rule. Its `best` differing from `rec.best` is what triggers the note.
- In `inputsOk`, field errors go after the closest `div.field`. Inputs outside one, such as the gear builder and the pneumatics tank table, get only the message in the answer card.
- In `projectile.js`, the diameter is enabled after `setOutput` has disabled the drag card. That order matters in the "What launch do I need?" mode.
- `reduction_swap.js` and `chain_belt.js` each hold the 2-pitch rule. If one changes, change both.
- Lead Screw's kilogram-force factor is 9.801 and Mechanism's is 9.81, so INSERT maps the unit value. The number stays the same.

## Files Changed

### Source code
- `src/js/ui/mechanism.js`: recommendation rules and notes, cards, parts links
- `src/js/ui/calculators.js`: COPY LINK, RESET, errors under fields
- `src/js/ui/projectile.js`, `beam_bend.js`, `chain_belt.js`, `reduction_swap.js`, `gearbox_options.js`, `lead_screw.js`, `pneumatics.js`: one change each, as above
- `src/js/math/reduction_swap_math.js`: `teethMayHit`
- `src/pages/*.html`: title placeholder on the ten calculator pages, new messages, tooltips and home card text
- `src/css/`: `calculators`, `main`, `mechanism`, `index`, `gearbox_options`, `reduction_swap`

### Tests
- `test/reduction_swap_math.test.js`: `teethMayHit` on both sides of the limit, and for gears

### Docs
- Seven `.tex` files, their PDFs, and `all_docs.pdf`

## User Feedback & Preferences (REQUIRED — never omit)

- "take 68v": bead IDs without the prefix.
- Rejected a question dialog: "explain each issue then ask again". Explain in the message first, in plain words, then ask.
- "for each issue make a table with the issue and suggested fix": likes tables for choosing.
- "start server": wants the local server up so they can look themselves. It runs detached on port 8124.
- "note when that rule takes effect" and "For 1 note when rule is in effect like 3": when the page overrides the obvious answer, it should say so.
- "warn above 1% but note that bending cannot predict breaking": careful about what a calculator can claim.
- "allow changed results (no special exceptions to keep same results)": prefers simpler code to keeping old results, when the change is an improvement they chose.
- "keep blocking special chars": the title restriction is intended.
- "Test the missed cases. If all pass commit each change individually": wants the listed gaps closed, and one commit per change.
- "Push and close": pushing and closing are asked for explicitly.
- Session instructions, not typed by the user: run independent parts of slow commands at the same time, keep check scripts to about a minute without dropping checks, batch browser actions, and look inside anything you didn't create before deleting it.
- Global instructions: be concise, no filler. The "ponytail" mode asks for the smallest complete change and for naming what was skipped.

## Where We're Going

1. **Test the packaged desktop app.** Build with `npm run make`, then check File > Open with a good and a bad link, a web link, and each page. Include a slow Drivetrain link and a slow Gearbox Options search (from seq 22), and COPY LINK.
2. **amb-b1d: publish 2.0.0** with the Release Recipe in `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md`. Get a new go-ahead first.
3. **Merge `refactor` into `master`** when the user says so. Then check a few version 1 links on ambcalc.com, and that v1.ambcalc.com still shows the old site.
4. **amb-ht8** (visual and accessibility leftovers): explain each item in the message, with a table of issue and fix, then ask which to do.
5. **amb-oto:** close it, or keep it for Mac and Linux, depending on the user.

If `git log refactor..origin/master` ever lists new commits, port what `refactor` needs, then record them with `git merge -s ours origin/master`. That command ignores the content it merges, so check the list first.

## Risks & Blockers

- **Some shared links now show a different recommended ratio or clearance.** This was the user's choice. A release note could mention the climber, flywheel and obstacle changes.
- **Desktop 1.3.1 users stay exposed** to the crafted-link problem until they install 2.0.0 (carried over).
- **`release.js` stops if any file or HEAD changes during the build,** so no other session may work in this folder at that time (carried over).
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site (carried over).
- **Card and RESET behaviour has no automated test.** After touching `applyPreset`, repeat the "Page checks in Chrome" rows for the cards.

## Open Questions

- Which items in amb-ht8 does the user want before 2.0.0?
- Should picking a mechanism after METRIC fill its defaults in metric? It was reported to the user, who didn't comment.
- Will Mac or Linux builds be offered? (Carried over.)
- Should 1.3.1 get a GitHub Release? (Carried over. It would ship the known hole, so probably not.)
- Should ambcalc.com link to the old site after the merge, and should the old site be hidden from search results? (Carried over.)
- Have the pages been seen on a real phone or in Safari? This session used Chrome on Windows, with phone widths only simulated.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-b1d amb-oto amb-ht8
bd memories release

# Key files to read first
main.js
scripts/release.js
src/js/ui/mechanism.js          # presetFields(), applyPreset(), sweepRecommendation()
src/js/ui/calculators.js        # inputsOk(), COPY LINK, RESET, scheduled()
.claude/handoffs/HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md   # Release Recipe, Desktop App Test Recipe

# Evidence / test scripts (scratchpad, may be cleaned up)
# C:/Users/Ari/AppData/Local/Temp/claude/s/991171341075/scratchpad
#   desk.cjs, copy.cjs   development desktop app checks; run with
#                        node_modules/electron/dist/electron.exe --user-data-dir=<scratch>/ud -r <script> .
#   lc/old, lc/prev, lc/new   master, 13f3169, and this work before the 1.5x note, for link comparisons
#   split.py             splits a working tree into one commit per change

# Verify current state
git fetch; git status -sb; git log --oneline -5
npm test 2>&1 | grep -E "(pass|fail) [0-9]"
git log --oneline refactor..origin/master   # should print nothing

# Next action
# Build the installer (npm run make) and test the packaged desktop app (step 1),
# then ask for the go-ahead to release 2.0.0 (step 2, amb-b1d).
```

## Session Closed
**Closed at:** 2026-12-25
**Commit:** the `session: student-walkthrough-fixes` commit that includes this note
**Session status:** Handed off to next session
