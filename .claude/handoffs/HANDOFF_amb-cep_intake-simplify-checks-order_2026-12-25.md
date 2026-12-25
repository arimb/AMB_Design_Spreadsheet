# The Mechanism page's intake is simplified and checks are sorted by severity; the saved-link check against master is done; publishing 2.0.0 waits for the user's go-ahead

**Date:** 2026-12-25
**Status:** COMPLETED (amb-cep closed, committed and pushed as `2e261b8`; release 2.0.0 not published)
**Bead(s):** amb-cep (closed); next amb-b1d (open, P4)
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `26`
**Parent:** `HANDOFF_amb-oto_packaged-app-fresh-install_2026-12-25.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md` (22) > `HANDOFF_amb-68v_student-walkthrough-fixes_2026-12-25.md` (23) > `HANDOFF_amb-ht8_phone-print-accessibility_2026-12-25.md` (24) > `HANDOFF_amb-oto_packaged-app-fresh-install_2026-12-25.md` (25) > this

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (seq 20): holds the Release Recipe, with the SmartScreen note for the release text.
- `HANDOFF_amb-t8v_goatcounter-analytics_2026-12-25.md`: analytics, a separate chain.

## Since Last Handoff

- The user opened this session with their own list of Mechanism page changes, not with the parent's next steps.
- Parent step 1 (compare saved links with `master`): done here for mechanism, startup and drivetrain. Differences are explained under Evidence.
- Parent step 2 (publish 2.0.0): not started. It still needs a new go-ahead.
- Parent step 3 (download the published installer): waits for step 2.
- Parent step 4 (merge `refactor` into `master`): not started.
- `git log refactor..origin/master` printed nothing after a fetch, so `master` has no commits to port.
- Any 2.0.0 installer built earlier is now older than the site: it lacks `599aedf` and `2e261b8`. `npm run release` builds a fresh one.

## Reference Documents

- `CLAUDE.md`: saved-link rules and checklist, handoff sequence, architecture
- `bd memories link-version`: `LINK_VERSION` stays 2 until the user says otherwise
- `src/docs/mechanism.tex`: the math behind the Mechanism page; it feeds both `mechanism.pdf` and `all_docs.pdf`

## The Goal

Finish the `refactor` branch as release 2.0.0 of ambcalc.com, a set of calculators for FRC students and mentors, plus its Windows app. This session made the Mechanism page's Intake / Roller type ask for only what matters, and made its results warn about ratios that are too weak. It also put the most important messages first on every page that lists checks. What remains is publishing the release and merging, both on the user's word.

## Where We Are

**Intake / Roller (`mechanism_presets.js`, `mechanism.js`, `mechanism.html`)**
- It asks for roller radius and speed. Squeeze and grip are in a closed section, "Advanced: squeeze", below the speed.
- Squeeze starts blank with a "0" placeholder. Blank means no drag.
- With no squeeze, the ratio puts the target speed at 80% of free speed. The default (Kraken X60, 1 in, 15 ft/s) gives 2.82:1 and a free speed of 18.8 ft/s.
- With a squeeze, the ratio reaches the target at 80% power while pushing the drag. If 80% can't reach it, full power is used and the text says "full power".
- If the current limit is too low to push the drag at that ratio, the page still recommends the smallest ratio that can, plus 5%. That rule is unchanged.
- Weight and shape are gone. The helper's `compute` returns `mass: 0`, and `showFeedforward` leaves out kA when the mass is 0.
- A missing weight no longer counts as missing for this type (`missing` in `recompute`).
- With no squeeze, `pushCheck` judges the most force the roller can push with: error under 1 lb, warning under 5 lbs, otherwise a pass.
- A note says drag from the game piece isn't counted and points to the squeeze.
- A current limit below the motors' own free current gives "No gear ratio works", also when there is no drag.

**Flywheel / Shooter**
- The description says air drag and bearing friction aren't counted, so a real one spins up a bit slower and needs some spare speed.
- Its speed is above "Advanced: inertia wheel" too, because both types use the same section.

**All Mechanism types**
- "Battery voltage" is now "Applied voltage": the input label, the stall voltage graph's line, the note above the graphs, and the docs.

**Checks list**
- `showChecks(checks)` in `src/js/ui/calculators.js:164` sorts errors, warnings, notes, passed checks, then draws the list. Order within a group is kept.
- Mechanism, Drivetrain and Lead Screw use it. No other page has a list that mixes levels.
- Lead Screw's warning mark changed from "!" to "⚠" to match.

**State of the repo**
- All 14 test files in `test/` pass (`npm test`: 18 pass, 0 fail).
- `mechanism.pdf` and `all_docs.pdf` were rebuilt from the final text.
- `2e261b8` is pushed to `origin/refactor`, and `bd dolt push` completed.
- `LINK_VERSION` is still 2.

## What We Tried (Chronological)

1. **First version of the intake.** Squeeze blank, 80% rule, and weight, shape, squeeze and grip all under Advanced. The weight row was moved in and out of the section in JavaScript, because other types share the field. An ⓘ explained why shape matters. It worked, with 2.82:1 as the default.
2. **First browser check showed old text.** The tab had a cached `mechanism_presets.js`, so squeeze still opened at 1.25. A fresh port fixed that. Later checks refetched the scripts with `cache: 'reload'` before reloading.
3. **Link check, first run.** The tool blocked output that contained query strings, so results were reported by link number and field name instead.
4. **User: no kA and no shape for intakes.** Weight only fed kA, so it was removed too. The JavaScript that moved the weight row went with it.
5. **User: speed above Advanced.** The section moved out of `#helper` to after the speed row. That needed two follow-up changes: `applyHelper` now listens on `#helper, #h-adv`, and the section is toggled before the early return for Custom, or it would have stayed visible there.
6. **User: rename to Applied voltage.** Only the Mechanism page changed. A first search missed the graph line labelled "Battery", which was found and renamed.
7. **User: no warning when the ratio is far too weak.** With no load there was nothing to compare against. `pushCheck` was added with rule-of-thumb limits of 1 and 5 lbs.
8. **User: sort the messages.** First a one-line sort on the Mechanism page, then, when asked for all pages, the shared `showChecks`.
9. **First Lead Screw check was empty.** The page needs a thread size before it checks anything. With 0.5 in, 0.1 in pitch, 1 start and 29° it worked.
10. **User: limits to 5 and 10 lbs, then back.** Changed in the code, test and docs, then reverted in all three.
11. **Docs reread before the commit.** The push check was described in the middle of the ratio derivation, so it moved to the paragraph about the checks. A sentence about the order of the checks was added, and the user had it removed.
12. **Link check, second run.** One browser call hit its 45 s limit while the check kept running in the page. Shorter waits collected the results.
13. **`mechanism.pdf` failed to build once:** "I can't write on file `mechanism.pdf'". Another program had it open. The next build worked.

## Key Decisions

- **80% also applies when a squeeze is entered.** Rejected: keeping full power with a squeeze, because entering a small squeeze would then make the ratio jump from 2.82 to about 3.5.
- **Weight was removed along with shape,** although the user only named shape and kA. Weight had no other use, and the user was told.
- **The push limits are 1 and 5 lbs.** They are rules of thumb from Claude, not measurements. The user tried 5 and 10 and went back to 1 and 5.
- **The recommendation doesn't change when the push is weak.** The warning appears under it. Rejected: forcing a bigger ratio, because it would miss the speed the user asked for.
- **`LINK_VERSION` stays 2.** Intake links exist only from the unreleased branch. Rejected: version 3 with the old rule kept for version 2 links.
- **Drivetrain keeps "battery voltage",** because there it means the battery, with sag and brownout.
- **"Applied voltage" has a lowercase v,** like the page's other labels.
- **One shared `showChecks`** instead of the same sort in three files.
- **No automated test for `showChecks`.** It needs a page, which `test/` can't load. It was checked in Chrome on all three pages.

## Evidence & Data

### Commit

| Commit | Content | Size |
|---|---|---|
| `2e261b8` | Everything in this session | 12 files, +79 −49 |

### Intake results (Kraken X60, 1 in radius, 15 ft/s, 40 A, 12 V, 90%)

| Change from the default | Ratio | Main message |
|---|---|---|
| none | 2.82 | Free speed 18.8 ft/s; the goal is 80% of that; can push with up to 16.1 lbs |
| squeeze 1.25 lbs, grip 0.8 | 2.8 | Runs at about 18.8 ft/s with drag, 18.9 ft/s without |
| squeeze 20 lbs | 2.94 | Smallest ratio that can push the drag within the current limit |
| squeeze 60 lbs | 8.83 | Same rule; runs slower than the target |
| current limit 1 A | none | No gear ratio works |
| ratio typed as 0.5 | 0.5 | Warning: can only push with 2.85 lbs |
| ratio typed as 0.1 | 0.1 | Error: can only push with 0.571 lbs (2.54 N in metric) |
| ratio typed as 9 | 9 | Warning: free speed is only 5.88 ft/s |
| default before this session | 3.51 | Full power with 1 lb of drag |

### Order of the checks

| Page and case | Order shown |
|---|---|
| Intake, default | note, pass, pass |
| Intake at 0.5:1 | warning, note, pass |
| Intake at 0.1:1 | error, note, pass |
| Arm, elevator and winch at 3:1 | error, error |
| Flywheel at 3:1 | error, pass |
| Drivetrain, default | pass, pass, pass |
| Drivetrain at 20:1 | warning, pass, pass, pass |
| Lead Screw, 24 in at 3000 rpm | whip warning (90.9%), buckling pass |
| Lead Screw, 60 in at 100 rpm, 200 lbs | buckling error (103 lbs), whip pass |

### Saved links: `5f6569d` against the final page

102 links were loaded into both versions and every shared field was compared, along with the messages (ignoring their order).

| Set | Links | Result |
|---|---:|---|
| Old-format mechanism, startup and drivetrain | 93 | same |
| Current-format mechanism, one per type | 7 | 6 same; the intake link differs only in the removed weight (hidden mass 0.5 to 0) |
| Current-format drivetrain and lead screw | 2 | same |

The intake link in that set stored a ratio of 2, a squeeze, a weight and a shape. Its ratio, speed and squeeze loaded unchanged.

An earlier run in this session compared an intake link with nothing stored. It changed as intended: squeeze 1.25 to blank, ratio 3.51 to 2.82.

### Saved links: `master` against the final page (`test/link_compat.js`)

No page errors. Links with differences: mechanism 40, startup 28, drivetrain 25. None come from this session, as the table above shows.

| Field | Example | Cause |
|---|---|---|
| `mot_if` | 2 to 2.8 | Motor data was updated: Kraken X60 free current |
| `mot_ts`, `mot_is` | 2.6 to 3.75, 105 to 150 | Motor data was updated: NEO 1.1 |
| `current`, `eff`, `push_current` | 23.76 to 24.5, 79 to 76.5, 85.7 to 86.4 | Follow from the free current |
| `rot_l`, `lin_l`, `st_load`, `st_volt` | 310.68 to 448 | Mostly follow from the NEO 1.1 specs |
| `rat` (one link, `current` set to 3) | 326.45 to 1628.77 | Old link that solves the ratio from a current: 3 A leaves 0.2 A of torque current instead of 1 A |
| `rot_f`, `lin_f` and others blank | 6.74 to blank | The page now rejects the input: 1.37 motors, 123.3% efficiency |
| `free_speed` blank (drivetrain) | 15.68 to blank | Same: 5.48 motors, 109.6% efficiency, 137% driven weight |
| `sprint_time` (drivetrain) | 2.6 to 1.95 | Earlier handoffs put this down to the amb-b93 and amb-cfc fixes; not re-derived here |
| `maxI` (startup) | blank to 60 | The old page fell back to 60 A without showing it |
| `tmax`, `min-ratio`, `max-ratio` (startup) | 3 to 1.76, 1 to blank, 1000 to blank | The new page picks the time and graph range itself |

### How the saved-link check was run

`test/link_compat.js` compares `master` with the working copy, which also lists every earlier difference. To see only this session's effect, a third copy of the last commit was served and the same links were replayed.

```powershell
$s = '<scratch folder>\lc'; $r = '<repo>'
git -C $r worktree add "$s\old" master
git -C $r worktree add --detach "$s\prev" HEAD          # the last commit, before the change
New-Item -ItemType Junction -Path "$s\new" -Target $r   # the working copy
Start-Process python -ArgumentList '-m','http.server','8126','--bind','127.0.0.1','--directory',$s -WindowStyle Hidden -PassThru
# afterwards: stop that process, then
[IO.Directory]::Delete("$s\new", $false)                # removes only the junction, never the repo
git worktree remove "$s\old"; git worktree remove "$s\prev"
```

In the page at `http://127.0.0.1:8126/`, with `/new/test/link_compat.js` loaded:

1. Run `linkCompat.suite` for the three pages with the arguments given at the top of that file, and keep the results in a global.
2. For each `query` in the results, load it with `linkCompat.snap` from `/prev/src/pages/...` and `/new/src/pages/...`, and compare the two with `linkCompat.diff`. Six at a time worked without false differences.
3. Compare `text` too. After a change in message order, sort its characters first.

Limits met on the way: a browser call stops after 45 s, so start the work without waiting and poll for at most 30 s. Output that contains query strings is blocked, so report field names and link numbers. Output is cut at 1,000 characters.

### Tests

| File | Added or changed |
|---|---|
| `test/mechanism_advice.test.js` | `pushCheck: under 1 lb fails, under 5 lb warns`, with 0, 4, 5, 22, 23 and 100 N |
| `test/mechanism_presets.test.js` | Roller helper has no weight or shape; squeeze starts blank; blank squeeze gives no load |

## Code Analysis

- `pushCheck(push, shown)` in `src/js/math/mechanism_advice.js`: `push` is in newtons, `shown` is the text with its unit. `LB = 4.448`, and the limits are `LB` and `5 * LB`.
- The push is `maxPush(ratio) = maxMotorTorque(ss) * ratio / radius`. It already includes the current limit, the free current and the gearbox efficiency.
- It is shown in the unit of the squeeze field (`#h-squeeze-u`), so METRIC gives newtons.
- `steadyRecommendation` in `src/js/ui/mechanism.js:483` calls `ratioForSpeed(..., 0.8)` first and falls back to 1.
- `ratioForSpeed(wf, Ts, loadTorque, target, frac)` returns null when the speed can't be reached.
- `showChecks` takes `{level, text}` objects. Lead Screw still builds `[level, text]` pairs and converts them in the call.
- `CHECK_MARKS` sets both the marks and the order.
- `#h-adv` sits outside `#helper` in the page. Any new field in it is covered by the `#helper, #h-adv` change handler.
- `h-massA` is shared by arm, elevator, flywheel and winch. The old `h-wheelShape` field no longer exists, and links that have it are read without error.
- Links that store `h-massA` on an intake put the value in a hidden field, where nothing uses it.

## Files Changed

### Source code
- `src/js/math/mechanism_advice.js`: `pushCheck`
- `src/js/math/mechanism_presets.js`: intake fields, defaults and help text; flywheel description
- `src/js/ui/mechanism.js`: intake recommendation and checks, Advanced section, graph label
- `src/js/ui/calculators.js`: `CHECK_MARKS`, `showChecks`
- `src/js/ui/drivetrain.js`, `src/js/ui/lead_screw.js`: use `showChecks`
- `src/pages/mechanism.html`: fields removed and moved, labels

### Tests
- `test/mechanism_advice.test.js`, `test/mechanism_presets.test.js`

### Docs
- `src/docs/mechanism.tex`, `src/docs/mechanism.pdf`, `src/docs/all_docs.pdf`

## User Feedback & Preferences (REQUIRED — never omit)

- "mechanism calc for flywheel note that it doesnt account for air friction"
- "for intake/roller default free speed only (radius+speed) gear for 80% of free speed. add squeeze etc under advanced section. explain why shape thin/solid is relevant"
- "do not show kA for intake/roller, do not ask shape" (this replaced the shape explanation)
- "put speed input above advanced"
- "rename "Battery Voltage" to "Applied Voltage""
- "right now if no squeeze is listed there's no warning that the gear ratio is far too weak for even overcoming friction"
- "order notes to put errors first then warnings then notes then passed checks", then "do the same on all pages"
- "increase to 5 and 10 lbs", then "changed my mind, put it back"
- "double check that all docs, tests, etc are still up to date. then commit and handoff"
- The docs should not describe how the page sorts its messages: "remove "Problems are listed first, then warnings, notes and passed checks.""
- Pattern: short requests, one change at a time, each expected to be finished everywhere it applies (page, docs, PDFs, tests).
- Standing: commit only when asked; do not publish the release without a new go-ahead.

## Where We're Going

1. **amb-b1d: publish 2.0.0,** only after a new go-ahead. Follow the Release Recipe in the seq 20 handoff: `npm run release` in the background, add the SmartScreen note, then check the download address and the file's hash.
2. **Download the published installer once** and install it, to see the "Windows protected your PC" warning as students will.
3. **Merge `refactor` into `master`** when the user says so. Then check a few version 1 links on ambcalc.com, and that v1.ambcalc.com still shows the old site.

If `git log refactor..origin/master` ever lists new commits, port what `refactor` needs, then record them with `git merge -s ours origin/master`. That command ignores the content it merges, so check the list first.

## Risks & Blockers

- **The push limits are not based on measurements.** If students get warnings on intakes that work, change them in `pushCheck`.
- **The phone and print layouts of the changed step 3 card were not checked.** Only desktop Chrome at about 1280 px was.
- **`npm run release` has never run to the end** (carried over). It publishes right away and stops if any file or HEAD changes during the build.
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site (carried over).
- **Desktop 1.3.1 users stay exposed** to the crafted-link problem until they install 2.0.0 (carried over).

## Open Questions

- When does the user want to publish 2.0.0 and merge?
- Has the user looked at the phone and print layouts from seq 24? (Carried over.)
- Should picking a mechanism after METRIC fill its defaults in metric? (Carried over.)
- Should 1.3.1 get a GitHub Release? (Carried over. It would ship the known hole, so probably not.)
- Should ambcalc.com link to the old site after the merge, and should the old site be hidden from search results? (Carried over.)
- Should a link that stores a squeeze open the Advanced section by itself? It opens closed today; the messages do mention the drag.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-b1d
bd show amb-cep

# Reference docs
CLAUDE.md
.claude/handoffs/HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md   # Release Recipe

# Key files to read first
src/js/ui/mechanism.js             # recompute, steadyRecommendation, relabel
src/js/math/mechanism_presets.js   # the types and their fields
src/js/math/mechanism_advice.js    # pushCheck, holdCheck, ratioForSpeed
src/js/ui/calculators.js           # showChecks, saved links
scripts/release.js                 # the release

# Browser checks
# The server on port 8124 serves the repo root: http://localhost:8124/src/pages/mechanism.html
# Chrome caches the scripts there; refetch them with cache: 'reload', or use another port.
# For test/link_compat.js, use a folder with old/ (master), new/ (junction to the repo) and, to separate this
# work from older differences, prev/ (a worktree of the last commit). Remove the junction before the folder.

# Verify current state
git fetch; git status -sb; git log --oneline -5
npm test 2>&1 | grep -E "(pass|fail) [0-9]"
git log --oneline refactor..origin/master   # should print nothing

# Next action
# Ask for the go-ahead to publish 2.0.0 (amb-b1d), then follow the Release Recipe.
```

## Session Closed
**Closed at:** 2026-12-25
**Commit:** the `session: intake-simplify-checks-order` commit that includes this note
**Session status:** Handed off to next session
