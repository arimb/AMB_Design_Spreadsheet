# Extreme inputs no longer freeze the calculators, slow ones show "Loading...", and links calculate once on six pages

**Date:** 2026-12-25
**Status:** COMPLETED (code committed and pushed in `21002d3`; release 2.0.0 is still the next step)
**Bead(s):** amb-vzg (closed); next amb-b1d
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `22`
**Parent:** `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > this

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md`: holds the Release Recipe and Desktop App Test Recipe needed for the next steps.
- `HANDOFF_amb-t8v_goatcounter-analytics_2026-12-25.md`: analytics, a separate chain. It matters for testing: don't load the live sites in a test browser.

## Since Last Handoff

- Parent step 5 (amb-vzg, extreme inputs that freeze a page for 12 to 15 s): done, and it grew. The user then asked for thorough testing, a "Loading..." message and one calculation per link.
- Parent steps 1 to 4 (packaged desktop app test, release, merge, choosing from amb-68v and amb-ht8): not started. This session was asked only for amb-vzg.
- The packaged app test in step 1 now also has to cover this session's changes.
- While this session was starting, HEAD moved from `0a60797` to `0eb0b29`: the parent session's own handoff and its merge of `master`'s security patch. None of it touched the files changed here.
- The parent said the old `master` worktree was still registered. During this session it was listed at first, and at the end `git worktree list` shows only the main folder. This session did not remove it. Local `master` should therefore be free to update again.

## Reference Documents

- `CLAUDE.md`: saved-link rules and checklist, handoff sequence, architecture
- `bd memories release`, `bd memories netlify`, `bd memories v1-site`

## The Goal

`refactor` is version 2.0.0 of AMB Robotics Calculator (ambcalc.com), used by FRC students and mentors. The end state is `refactor` merged into `master` (the live site) with a matching Windows installer on GitHub Releases, and every saved link still opening with the same inputs and results.

This session's part was amb-vzg: no combination of allowed inputs should freeze a page for 12 to 15 s. The hard limit on every fix was the saved-link rule, so all speedups had to give exactly the same results, not just close ones.

## Where We Are

### Repo
- `refactor` is at `21002d3`, pushed, level with origin. Beads pushed with `bd dolt push`.
- 12 files changed, +152 −57. No default value, field id, option value or unit factor changed, and `LINK_VERSION` is still 2.
- All 14 files in `test/` pass (`npm test`: 18 pass, 0 fail).
- `git log refactor..origin/master` prints nothing, so `refactor` still contains everything on `master`.
- `bd ready` lists amb-68v, amb-ht8 and amb-b1d. amb-oto is the only bead in progress.

### Reduction Swap
- `searchSwaps(cc, ccDev, ratio, ratioDev, ranges)` in `src/js/math/reduction_swap_math.js` is a generator that yields after each input size. `findSwaps(...)` runs it in one go and is what the tests use.
- Before solving for the C-C distance it checks the loop length at both ends of the allowed C-C range, so most misses cost two evaluations instead of a full solve.
- `beltCC` stops its bisection once no floating-point number is left between the bounds. The result is bit-identical to the old fixed 100 steps.
- The table shows the 1000 closest options (`ROWS_AT_ONCE` in `src/js/ui/reduction_swap.js`). The `#more` button adds 1000 at a time.

### Drivetrain
- `simulateSprint(p, ratio, keepSteps = true)` in `src/js/math/drivetrain_math.js` skips the motor math once a step changes only the position ("steady"), and with `keepSteps` false it leaves the per-step arrays empty.
- `simulate(ratio, keepSteps)` in `src/js/ui/drivetrain.js` passes `false` for the 82-point ratio sweep and nothing for the chosen ratio.
- `recompute(paused)` is async and hands control back between sims.

### Gearbox Options
- `calc_gearbox(paused)` and `update_gearbox(paused)` are async. The pause sits in the output-gear loop.
- The old `setTimeout(..., 100)` that attached the change handlers late is gone. The handlers attach at once, and the scheduler merges the burst.

### Shared
- `scheduled(calculate, showLoading)` in `src/js/ui/calculators.js` (line 190) does four things: one run per burst of changes, pauses every 100 ms, "Loading..." after 1 s, and stopping when inputs change or are being typed.
- Drivetrain, Reduction Swap, Gearbox Options, Pneumatics and Planetary use it. Mechanism has its own older 30 ms `schedule()` and was left alone.
- `#loading` spans were added to `reduction_swap.html` and `gearbox_options.html`. Drivetrain writes "Loading..." into `#recommendation` through its existing `showMessage`.
- `src/css/calculators.css` hides `#more` while inputs are invalid.
- Pneumatics sets the "No cylinders yet" message before the input check, not after it.

### What is still not ideal
- The largest Reduction Swap search (1.5 million matches) pauses for about 0.7 s at the end, while it sorts.
- Drivetrain's most extreme settings take about 2.5 to 6 s to finish. The page stays usable.
- Beam Bend, Chain/Belt, Lead Screw and Projectile still calculate once per link parameter (see Key Decisions).
- The scheduler and the page behaviour have no automated test. `test/` covers only math.

## What We Tried (Chronological)

1. **Timed both cases in Node before changing anything.** Reduction Swap's search took 4.3 to 7.6 s, depending on C-C and deviation. One Drivetrain sim took 0.07 to 0.22 s, and the page runs 82 of them, which explains about 12 s.
2. **Skipped hopeless pairs and stopped the bisection early.** Search time fell to 0.14 to 3.4 s, with identical rows.
3. **Skipped motor math at constant speed and dropped the arrays.** 81 sims in Node fell to 1.3 to 2.9 s. In Chrome the Drivetrain freeze went from 12.4 s to 4.0 s, which was still too long.
4. **Limited the table to 1000 rows at a time.** A search with 4,605 matches took 13.6 s in the old page and 0.26 s with this and the faster search together. The two effects were not measured separately in the browser.
5. **Profiled what was left on Drivetrain.** `simulateSprint` and its inner `step` took almost all of it. At a 1.2:1 ratio all 744,713 steps were still changing speed, so no exact shortcut was left. At 40:1 only 3,065 of 1,500,000 steps were computed.
6. **Made the sweep hand control back to the browser.** The longest freeze fell to about 0.27 s, and the total stayed at about 4.3 s.
7. **First thorough test found a bug from step 6.** Typing "20" into Distance during a run, without leaving the field, gave "Covers 5000 feet in 2.29 s", because the sims read the boxes live. Fix: typing stops the run, and leaving or changing the field starts a new one.
8. **Counted calculations per link** with an instrumented copy of the pages. Only Drivetrain and Mechanism ran once. Reduction Swap ran 30 times for 27 parameters.
9. **Timed Gearbox Options and found the same kind of freeze:** 1.3 s at 5% deviation and 3.6 s at 15%, with 50% allowed. That is why it got the loading message too.
10. **Moved the pause and cancel logic out of Drivetrain into `scheduled()`** and used it on five pages.
11. **The run count caught a mistake:** Pneumatics showed 0 runs. An edit had used `schedule` without defining it, so the page stopped calculating. The math tests could not see this.
12. **The random-link comparison caught another:** Pneumatics links with an invalid value showed "No cylinders yet" beside their cylinders. The old page was right only because an earlier rerun, before the bad value loaded, had hidden the message.
13. **Final rounds were clean:** 136 random links, interruption tests, and the link suite on four pages.

### Test mistakes worth avoiding
- **Navigating the test tab kills running suites.** The first link suite was lost that way.
- **Waiting for `#sprint_time` never ends when the robot doesn't finish.** A "Stop After" run in coast mode looked like 17.6 s, but it was the test giving up. All 81 sims in that case end without a time, and the real cost was 2.5 s in Node.
- **The browser tool stops a script after 45 s.** Start long suites without waiting, keep the result in a global, and check back.
- **`python -m http.server` lets the browser cache scripts.** Fetch changed files with `{cache: 'reload'}` before testing.
- **The browser tool blocks output that contains query strings.** Replace `=`, `&` and `?` before returning text.

## Key Decisions

- **Only bit-identical speedups.** Faster solvers such as Newton's method were rejected, because the last digits differ and that can reorder options that tie on C-C.
- **"Show more" rather than a hard cap.** A saved link with over 1000 matches opens with the rest behind the button, and nothing is lost. This is the one visible change in how a link opens.
- **No tighter limit on part teeth or timestep.** Old links may use those values, and refusing them would break the links.
- **No Web Worker.** Pausing between chunks fixed the freeze with far less code. A worker would only help with the final 0.7 s sort.
- **Typing stops the run instead of copying all inputs at the start.** After the sweep, the page still reads units, brownout voltage and the ratio from the boxes, so a partial copy would have left other ways to mix values.
- **Four pages still calculate once per parameter.** On Beam Bend, Chain/Belt, Lead Screw and Projectile, results are written into fields that other parameters then read. For example, Chain/Belt's "by distance" mode copies the current C-C result into the C-C input. Collapsing the runs could change what old links show. All their runs together took 4 to 70 ms.
- **Mechanism was left alone.** It already ran once per link, and its slowest measured case was 54 ms.
- **The loading message appears at the first pause after 1 s,** so in practice at about 1.1 s. Faster runs never show it.
- **Old results stay visible during the first second** and are then replaced by "Loading...".
- **The scheduler has no automated test,** because `test/` has no browser or DOM. Adding one would need a new dependency.

## Evidence & Data

### Freeze times in Chrome

| Case | Before | After the first fix | Final |
|---|---|---|---|
| Swap, ranges 1-1000, 100% ratio deviation, C-C 3 in, ratio 2 | 13,557 ms | 257 ms | not rerun |
| Swap, same, C-C 10 in, ratio 1 | 11,865 ms | 342 ms | 203 ms longest pause, done in 386 ms |
| Swap, C-C 30 in, C-C deviation 1 in | not measured | 4,130 ms | 725 ms longest pause, done in 4.4 s |
| Drivetrain, 0.1 ms step, 150 s, 5000 ft | 12,439 to 12,734 ms | 4,013 ms | 256 ms longest pause, done in 4.2 s |
| Gearbox Options, two stages, 15%, all sources | 3,646 ms | n/a | 205 ms longest pause |

- "Loading..." appeared at 1,130 ms on Drivetrain and 1,089 ms on Reduction Swap.
- Gearbox Options at 15% finished in under 1 s in the final test, so it showed no message. At 50% it did.
- A default Drivetrain page finishes in 138 ms and a normal swap link in 25 ms, with no message.

### Search time in Node (all five part types, 1-1000 teeth, 100% ratio deviation)

| C-C, ratio, deviation | Matches | Before | After |
|---|---|---|---|
| 3 in, 1, 0.01 in | 3,861 | 4,647 ms | 141 ms |
| 3 in, 2, 1 in | 24,726 | 4,839 ms | 157 ms |
| 10 in, 1, 0.01 in | 42,993 | 5,160 ms | 205 ms |
| 10 in, 2, 1 in | 215,788 | 5,909 ms | 542 ms |
| 30 in, 1, 0.01 in | 328,737 | 5,792 ms | 757 ms |
| 30 in, 2, 1 in | 1,549,384 | 7,558 ms | 3,449 ms |

### Calculations per link

| Page | Parameters | Before | After | No link, before | No link, after |
|---|---|---|---|---|---|
| Reduction Swap | 27 | 30 | 1 | not measured (4 with a 2-value link) | 1 |
| Pneumatics | 21 | 30 | 1 | 2 | 1 |
| Gearbox Options | 27 | 5 | 1 | 2 | 1 |
| Planetary | 2 | 3 | 1 | 2 | 1 |
| Drivetrain | 25 | 1 | 1 | 1 | 1 |
| Mechanism | 48 | 1 | 1 | 1 | 1 |
| Beam Bend | 54 | 61 | 61 | 2 | 2 |
| Projectile | 12 | 17 | 17 | 2 | 2 |
| Lead Screw | 14 | 15 | 15 | 2 | 2 |
| Chain/Belt | 5 | 10 | 10 | 1 | 1 |

- Each test link listed every editable field that had a value. The "before" column is the state after the first fix; the scheduling of these pages had not been changed yet.
- For the pages left alone, all runs together spanned 58 ms (Beam Bend), 70 ms (Projectile), 25 ms (Lead Screw) and 4 ms (Chain/Belt).

### Old against new

| Comparison | Amount | Differences |
|---|---|---|
| Fixed grid of Drivetrain sims, compared field by field | 3,456 | 0 |
| Fixed set of swap searches | 268 (330,797 rows) | 0 |
| Random Drivetrain sims, 3 seeds | 14,923 (9,402 reached constant speed) | 0 |
| Random swap searches, 3 seeds | 10,064 (13.8 million rows) | 0 |
| Random `beltCC` calls | about 2 million | 0 |
| Random links, Drivetrain and Reduction Swap, before `scheduled()` | 73 pages | 0 |
| Random links, five pages, first try | 126 pages | 11, the listed ones all the Pneumatics message (fixed) |
| Random links, five pages, after the fix | 136 pages | 0 |

- The random links included version 1 links, shuffled parameter order, blank values and out-of-range values. Fields, visible text, tables, graph data and the resulting address were compared.
- The random math runs were done before `searchSwaps` became a generator. The fixed sets were rerun afterwards.

### Link suite (`test/link_compat.js`, one field changed at a time)

| Compared with | Drivetrain | Reduction Swap | Pneumatics | Mechanism | Startup |
|---|---|---|---|---|---|
| `0eb0b29` (before this work), final code | 0 | 0 | 0 | 0 | not run |
| `master`, before `scheduled()` | 25 links | 1 link | not run | 40 links | 28 links |

- The `master` differences on Drivetrain and Mechanism can't come from this work, because those pages match `0eb0b29`. The parent handoff explains the known ones.
- The single Reduction Swap difference from `master` is a blank belt C-C where `master` showed 0.
- Startup was not compared with `0eb0b29`. It only redirects to Mechanism.

### Interrupting a slow calculation

| Page | Scenarios | Result |
|---|---|---|
| Drivetrain (before `scheduled()`) | type and commit, type and undo, bad value then fix, five quick changes, own ratio, other motor, other unit, METRIC | all end the same as a freshly opened old page |
| Drivetrain | real keystrokes in Chrome: 25 and Tab | "Covers 25 feet in 2.19 s", no page errors |
| Reduction Swap (final code) | ranges narrowed, bad value then fix | ends on the right table, message gone |
| Gearbox Options (final code) | deviation lowered from 50% to 1% | 1,596 gearboxes at 240 ratios, same as the old page |
| Gearbox Options (final code) | type and undo | same result, but the run had already finished, so it did not test an interruption |

- The eight Drivetrain scenarios were not repeated after the logic moved into `scheduled()`. The logic is the same, and the random-link and loading tests were run on the final code.

## Code Analysis

```js
// src/js/ui/calculators.js: how a page uses the scheduler
const schedule = scheduled(calculate, showLoading);   // showLoading only if the calculation calls paused()
$("input, select").on("change", schedule);
schedule();                                           // merges with a link that is loading

async function calculate(paused) {
    for (...) if (await paused()) return;             // true: inputs changed, stop without touching the page
}
```

- **After `paused()` returns true, do nothing more.** A newer run is coming or already going. Don't clear results or hide the message there.
- **`paused()` must be called often enough.** It only yields if 100 ms have passed, so the longest freeze is the slowest stretch between two calls.
- **`showLoading` is called again at every pause after 1 s,** so it must be safe to repeat.
- `url_query` in `calculators.js` ends with a `change` on the title. That is why pages listening on `"input, select"` always calculate after a link has loaded.
- `linkLoading` is true only inside `url_query`. Some pages set more values in later `setTimeout`s, which the 30 ms delay also covers.
- In `simulateSprint`, `steady` compares speed, voltage, bus voltage, current and slip before and after a step. It resets when braking starts. `toStop` keeps the stopping distance while the speed is unchanged.
- In `searchSwaps`, the `1e-6` links margin leaves close calls to the exact solver. Don't remove it.
- On Drivetrain, `no-results` is now removed after the sweep instead of at the start, so graphs stay hidden while "Loading..." shows.
- Gearbox Options keeps `min_ratio` and `max_ratio` as globals. That is safe only because an old run stops at its next `paused()` call.

## Files Changed

### Source code
- `src/js/ui/calculators.js`: `scheduled()`
- `src/js/ui/drivetrain.js`: async sweep, totals-only sims, loading message
- `src/js/ui/reduction_swap.js`: async search, 1000 rows at a time
- `src/js/ui/gearbox_options.js`: async search, loading message, no 100 ms delay
- `src/js/ui/pneumatics.js`: scheduler, "No cylinders yet" set first
- `src/js/ui/planetary.js`: scheduler; the half-typed number check moved into the event handler
- `src/js/math/reduction_swap_math.js`: `searchSwaps`, quick rejection, early stop in `beltCC`
- `src/js/math/drivetrain_math.js`: constant-speed shortcut, `keepSteps`
- `src/pages/reduction_swap.html`, `src/pages/gearbox_options.html`: `#loading`, and `#more` on Reduction Swap
- `src/css/calculators.css`: hides `#more` on invalid inputs

### Tests
- `test/drivetrain_math.test.js`: three long cases that reach constant speed, plus a totals-only check, compared bit for bit with the old page's loop

### Not changed
- `src/docs/*.tex` and the PDFs were not changed. The formulas are the same. A text search of the Reduction Swap, Drivetrain and Gearbox Options sources found nothing about freezing, recalculating or listing every option that would now be wrong; the documents were not read in full.

## User Feedback & Preferences (REQUIRED — never omit)

- "do vzg": short requests. The bead ID without its prefix is enough.
- "test thoroughly": asked for after the work was already reported as done, and it did find a bug. Test page behaviour during slow runs, not just the math, before calling something finished.
- "if the calc takes longer than 1s to load show a "Loading..." message": the exact text and threshold.
- "confirm that loading a link with many parameters only runs the calculation once": expects this checked by counting. The four pages that still don't were reported to the user, who then asked for the commit without objecting.
- "commit and push", then "handoff": commits happen only when asked.
- Session instructions, not typed by the user: run independent parts of slow commands at the same time, keep check scripts to about a minute without dropping checks, batch browser actions, and look inside anything you didn't create before deleting it.
- Global instructions: be concise, no filler. The "ponytail" mode asks for the smallest complete change and for naming what was skipped.

## Where We're Going

1. **Test the packaged desktop app.** Build with `npm run make`, then check File > Open with a good and a bad link, a web link, and each page. Include a slow Drivetrain link and a slow Gearbox Options search, which are new since the last installer test.
2. **amb-b1d: publish 2.0.0** with the Release Recipe in `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md`. Get a new go-ahead first.
3. **Merge `refactor` into `master`** when the user says so. Then check a few version 1 links on ambcalc.com, and that v1.ambcalc.com still shows the old site.
4. **Ask the user to pick from amb-68v** (student walkthrough suggestions) and **amb-ht8** (visual and accessibility).
5. **amb-oto:** close it, or keep it for Mac and Linux, depending on the user.

If `git log refactor..origin/master` ever lists new commits, port what `refactor` needs, then record them with `git merge -s ours origin/master`. That command ignores the content it merges, so check the list first.

## Risks & Blockers

- **Desktop 1.3.1 users stay exposed** to the crafted-link problem until they install 2.0.0 (carried over).
- **`release.js` stops if any file or HEAD changes during the build,** so no other session may work in this folder at that time. HEAD did move during this session.
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site.
- **Changes to `scheduled()` affect five pages,** and the unit tests won't notice a break. Open each page after touching it.
- **GitHub reports 143 vulnerabilities on `master`** (2 critical, 65 high). amb-b1d notes that merging `refactor` clears them.

## Open Questions

- Which suggestions in amb-68v and amb-ht8 does the user want before 2.0.0?
- Should the error message appear next to the field on phones? (Carried over.)
- Will Mac or Linux builds be offered? (Carried over.)
- Should 1.3.1 get a GitHub Release? (Carried over. It would ship the known hole, so probably not.)
- Should ambcalc.com link to the old site after the merge, and should the old site be hidden from search results? (Carried over.)
- Have the pages been seen on a real phone or in Safari? This session tested only in Chrome on Windows.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-b1d amb-oto amb-68v amb-ht8
bd memories release

# Key files to read first
main.js
scripts/release.js
src/js/ui/calculators.js        # scheduled(), inputsOk(), url_query()
.claude/handoffs/HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md   # Release Recipe, Desktop App Test Recipe

# Evidence / test scripts (scratchpad, may be cleaned up)
# C:/Users/Ari/AppData/Local/Temp/claude/s/802697657269/scratchpad
#   cmp_dt.js, cmp_swap.js   new math against old/ on fixed cases
#   fz_dt.js, fz_sw.js       the same with random inputs, 45 s each, seed as argument
#   lc/base, lc/old          src/ before this work, and master; add a junction lc/new to this folder and serve lc/
#   lc/cnt, cnt.py           copy of the pages that counts calculations in window.__t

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
**Commit:** the `session: extreme-inputs-no-freeze` commit that includes this note
**Session status:** Handed off to next session
