# Calculators refuse bad inputs, bugs found by nine bug-check agents fixed, and a script-injection hole patched on the live sites

**Date:** 2026-12-25
**Status:** COMPLETED (all code committed and pushed; release 2.0.0 is the next step)
**Bead(s):** amb-lov (closed), amb-shi (closed); filed amb-68v, amb-ht8, amb-vzg; next amb-b1d
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `21`
**Parent:** `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md`
**Prior chain:** seq 1-19 are listed in the parent's header > `HANDOFF_amb-658_v1-site-and-layout-fixes_2026-12-24.md` (19) > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > this

---

## Related Handoffs

- The parent was written by another session that ran at the same time in the same folder. This session started from bead amb-lov, not from the parent's paste prompt. Its commits sit on top of the parent's, so it is numbered after it.
- A third session did amb-t8v (GoatCounter analytics) at the same time. It pushed to `master` and `v1`. Its handoff is `HANDOFF_amb-t8v_goatcounter-analytics_2026-12-25.md`, a separate chain.
- `HANDOFF_amb-mj7.5_motor-curves-removal-gh-releases_2026-12-24.md`: why `refactor` has no Motor Curves page.

## Since Last Handoff

- Parent step 1 (finish amb-lov and amb-shi): done, both closed.
- Parent step 2 (recheck the desktop app after calculator changes): done from source, not with a packaged installer. The app itself also changed (`main.js`), so the packaged build needs a check.
- Parent step 3 (publish 2.0.0, amb-b1d): not started. The user has not given a new go-ahead.
- Parent step 4 (merge `refactor` into `master`): not started. `master` has moved since: `60ef25c` (analytics) and `9887a5e` (security patch).
- Parent step 6 (amb-t8v analytics): done and closed by the third session.
- The parent's question "should 2.0.0 include amb-lov and amb-shi?" is settled in practice: both are on `refactor`.
- The parent's risk "two sessions share this folder" did happen: `master`, `v1` and `refactor` all moved while this session was testing. Nothing was lost, because it fetched before pushing.

## Reference Documents

- `CLAUDE.md`: saved-link rules and checklist, handoff sequence, architecture
- `bd memories release`, `bd memories netlify`, `bd memories v1-site`, `bd memories all-docs-rebuild`

## The Goal

`refactor` is version 2.0.0 of AMB Robotics Calculator (ambcalc.com), used by FRC students and mentors. The end state is `refactor` merged into `master` (the live site) with a matching Windows installer on GitHub Releases, and every saved link still opening with the same inputs and results.

This session's part was amb-lov: a calculator must not calculate from a bad value. In the user's words: "don't autocorrect bad values but do highlight, say what's wrong, error, and refuse to calculate". It grew into a full bug hunt on all pages, and then a security patch for the live sites.

## Where We Are

### Repo and sites
- `refactor` is pushed and level with origin. This session's last code commit on it is `9d8572e`; after that come only merges, analytics and handoffs.
- `master` = `v1` = `9887a5e` on origin: the security patch on top of `60ef25c`. ambcalc.com and v1.ambcalc.com both serve the three patched files (compared by hash).
- Local branch `master` is still `6447f64`. It is checked out in another session's scratch worktree (`C:/Users/Ari/AppData/Local/Temp/claude/s/228409947896/scratchpad/lc/old`), so it was not updated. Pull before using it.
- `refactor` contains everything on `master`, through `-s ours` merges that changed no files: `60ef25c` in `0a60797`, and `9887a5e` in `0fa8441`. The 2.0 merge into `master` has no conflicts unless `master` changes again first.
- Tests: `npm test` reports 18 pass, 0 fail on `0a60797` (13 before the analytics tests arrived).

### Input checks (amb-lov)
- `inputsOk(clear, extra, scope)` in `src/js/ui/calculators.js` runs before each page calculates. It marks bad fields with a red outline, lists what is wrong in `.input-errors`, and hides results.
- The limits live in the HTML: `min`, `max`, `step="1"` for whole numbers, and `data-above="0"` for "must be more than 0".
- `outOfOrder(lo, hi, strict, inUnits)` checks pairs, such as minimum above maximum or rod wider than bore.
- Blank fields work as before. Fields the current mode doesn't use are ignored. A bad field in a closed section opens that section.
- The red outline also shows while the field is still focused, and pressing Enter checks the value.
- Mechanism's "Build it from gears" box is checked on its own, so a bad gear there doesn't block the main answer.

### Gearbox Options units (amb-shi)
- Switching in to mm multiplies correctly now (2 in gives 50.8 mm, was 0.079). The stored option values were not changed, because saved links contain them.

### Saved links
- `saveLink`, `writeLink`, `currentLink`, `saveFields` and `dropLinkParams` replace direct `replaceState` calls. The first change is written at once, then at most every 150 ms, because browsers ignore address changes past about 200 in 10 s.
- Damaged links and links with tracking tags (`fbclid`, `utm_*`) load. COPY LINK gives the public address.
- `LINK_VERSION` is still 2, because version 2 links have never been released.

### Calculations changed on purpose (each named in its commit)
- Pneumatics: a cylinder's air use includes the 14.7 psi that a gauge doesn't show. Every Pneumatics link with a cylinder now shows lower pressure.
- Pneumatics: a match is 160 s. Version 1 links without a stop time get 150 written in.
- Projectile: air density 1.184 kg/m³ (25 °C), topspin now mirrors backspin, and targets on the floor work.
- Drivetrain: a higher supply limit no longer makes the robot slower.
- Mechanism: the start-up simulation is stable for light mechanisms at big ratios, and rollers respect the current limit.
- Chain/Belt: #35 pitch is 9.525 mm, and load ratings in newtons are about 0.9% lower.

### Security patch
- **Hole:** the list of cylinder or motor numbers in a link went into the page's HTML unchecked, so a crafted link could run a script.
- **Live sites:** Pneumatics (`num-cyls`) and Motor Curves (`num-motors`) were affected. Both now use `list_ids()` in `js/calculators.js`.
- **refactor:** fixed in `fefcbc8` by `cylIds()` in `src/js/ui/pneumatics.js`.
- **Still exposed:** desktop app 1.3.1 and older. Releasing 2.0.0 gives those users a fixed version.

### Desktop app
- File > Open shows "That isn't a valid calculator link." for bad links instead of failing.
- Web links open in the user's browser. Pages of the app still open in app windows, and it quits when the last window closes.

## What We Tried (Chronological)

1. **Read how the pages handled bad values.** The HTML already had many `min`/`max` limits, but they only affected the arrow buttons. A typed `-5` went straight into the calculation.
2. **Chose one shared check that reads the HTML limits.** Two alternatives were rejected (see Key Decisions).
3. **Typed bad values into every visible field with real keystrokes.** This found an elevator-stages freeze (about 5 s), stale graphs after clearing a field, "undefined" at launch speed 0, and a deviation that hung Gearbox Options.
4. **The red outline was hidden while a field was focused.** The user spotted it: the green focus style covered it.
5. **Nine bug-check agents** ran against the commit and frozen copies: false alarms, slip-throughs, saved links, looks and code, math audit, student walkthrough, visual check, site and desktop app, and reference data. Every finding was reproduced on the old version before it was fixed.
6. **First browser replay of the link fixes: 4 of them didn't work.** Values were saved before the mode or unit, and a link loads in order. Fixed by `saveFields`, which saves them on the next tick.
7. **Lead Screw saved nothing at first,** because it saved before the listeners were attached. Same cure.
8. **Projectile's loop ran forever on NaN.** Unit tests caught it: `x[1] < 0` is false for NaN. The loop now stops with `if (!(x[1] >= 0)) break;`.
9. **Mechanism's start-up simulation blew up** for light mechanisms at big ratios, because a step longer than about 2.8 time constants is unstable. For `dt > 2*tau` it now takes the exact exponential step. A winch with 2 Kraken X60 at 100:1 went from "doesn't reach the goal within 30 s" to 9.15 s, matching a separate calculation.
10. **Firefox compared with Chrome** on 11 pages at 4 widths. Firefox showed spinner arrows inside number boxes, fixed with `appearance: textfield`.
11. **A CSS re-measurement gave old numbers** because of the browser cache. Every later run used a new browser profile.
12. **Split the uncommitted fixes into 17 commits** with a script that assigned each hunk to a theme, then ran the tests on every commit in a separate worktree. `git apply` refuses PDFs, so those went into their own commit.
13. **Side-effect check** (the user asked for it). The first text search needed too much text around each match, so it was repeated more loosely. It found an outdated comment and a missing sentence in `mechanism.tex`.
14. **The typing test on the final code** found "Recommended gear ratio: about Infinity:1" for a roller with a very low current limit. Fixed in `10d61be`.
15. **Editing and reloading at once lost the edit,** because of the new batching. Now the first change is written immediately (`9b22a41`).
16. **The visual agent's report arrived last** and described an older copy. Of its items, the 0 to 13 px phone graphs and the misaligned Drivetrain results were still real and got fixed. The smaller ones are in amb-ht8.
17. **Security patch for `master`:** tested old against new with a harmless marker script. The script ran on both old pages and on neither patched page.
18. **The first full-test run gave no output in 108 s.** It was split into parts. The hang came from the test itself: the site's "The title cannot contain special characters" alert blocks a hidden browser. The test server now silences alerts.
19. **Chrome still stalled on Drivetrain.** Unpatched `master` stalls too: an invalid simulation timestep freezes that page. Not caused by the patch and not a security problem.
20. **Fetched before pushing and found that `master` and `v1` had moved** (`60ef25c`, analytics). Put the patch on top, reran the main tests, and pushed both branches in one atomic push.

## Key Decisions

- **Limits stay in the HTML, read by one shared function.** Rejected: a separate rules table in JS (repeats the HTML and drifts apart), and blocking bad edits centrally (old results stay on screen and unit conversion breaks).
- **Never change what the student typed.** This is the user's decision, and it also protects saved links.
- **Old links with out-of-range values now show an error.** This is the one deliberate change in how links open, named in the commit messages.
- **Match length 160 s,** user's choice. The suggestion had been to wait for the 2027 manual on January 9.
- **Air density at 25 °C,** user's choice. The old value was for 0 °C.
- **A current limit of 0 in Mechanism is refused,** user's choice. It used to mean "unlimited" without saying so. Blank still means no limit.
- **The "154 lb max" hint stays,** user's choice, although the 2026 maximum was about 150 lb.
- **roboRIO became "robot controller"** in general text. The brownout text still names "Systemcore and the roboRIO 2", because the 6.75 V default belongs to those devices.
- **Pneumatics air use was fixed even though it changes every link with a cylinder.** The page said "Enough air" when there wasn't enough.
- **`v1` got the security patch too.** It was identical to `master`, and the user approved it.
- **The fix commits describe the change neutrally** and don't explain the attack, because the live site was still exposed when `refactor` was pushed. It is patched now, so this no longer matters much.
- **Wrong numbers already stored in old links can't be repaired.** They look the same as numbers someone typed.

## Evidence & Data

### Commits on `refactor` (oldest first)

| Commit | What |
|---|---|
| `36a7be7` | Calculators refuse out-of-range inputs and say what's wrong |
| `851f0db` | Links: write the address in batches |
| `c50bc7c` | Links: damaged and tagged links load, public address copied |
| `7d61026` | Links: reopen with the same inputs |
| `30a0eeb` | Unit switches: gearbox lengths, small values kept (amb-shi) |
| `fefcbc8` | Pneumatics: check the cylinder list read from links (security fix) |
| `40fcef2` | Input checks: clearer messages, fewer false alarms |
| `eb2f25e` | Mechanism: stable start-up simulation |
| `2d42b76` | Mechanism, Drivetrain: better advice, no stale results |
| `843c048` | Drivetrain: supply limit fix |
| `b632246` | Drivetrain: "robot controller" wording |
| `68820b9` | Projectile: floor targets, topspin |
| `c889dd7` | Projectile: air density at 25 °C |
| `520a8c7` | Pneumatics: 160 s match |
| `d1093c4` | Pneumatics: count all the air |
| `802fe30` | Chain/Belt #35 pitch, Reduction Swap stale C-C |
| `69a1322` | Layout: Firefox matches Chrome, keyboard tooltips |
| `a9c5552` | Desktop app: invalid links, web links |
| `3237d65` | Docs: rebuild the PDFs |
| `10d61be` | Mechanism: roller current limit too low for any ratio |
| `9b22a41` | Links: write the first change right away |
| `9d8572e` | Layout: taller phone graphs, Drivetrain results lined up |

On `master` and `v1`: `9887a5e` (Pneumatics, Motor Curves: check the lists read from links).

### Calculation changes, before and after

| Case | Before | After |
|---|---|---|
| Pneumatics: 0.75 in bore, 0.25 in rod, 6 in stroke, 12 s cycle, two tanks, no compressor | "Enough air", lowest 64 psi | Below 60 psi at 133 s, lowest 50.8 psi (audit: about 51) |
| Mechanism: winch, 2 Kraken X60, 100:1 | Doesn't reach the goal in 30 s | 9.15 s |
| Drivetrain: 6 motors, supply limit 50 to 100 A | Sprint 1.94 s became 2.15 s | Stays at 1.94 s |
| Projectile: default shot, drag on | 5.58 ft at the target | 6.14 ft (air density) |
| Projectile: 10 rev/s of topspin | 1.27 ft at the target | 3.99 ft |
| Chain/Belt: click IMPERIAL while in inches | 8 in became 0.012 | Stays 8 |
| Mechanism: no ratio works | Kept the old ratio, efficiency -19,831% | Ratio and results blank |
| Load rating example | 938 | 930 |

### Security patch test (Chrome and Firefox, same results)

| Test | Old | Patched |
|---|---|---|
| All 12 pages, default and changed inputs (24 loads) | reference | identical inputs, graphs and tables |
| 13 crafted or damaged lists on 2 pages (26 loads) | script ran in 10 | 0 |
| Script text in every field of every page (about 440 loads) | not measured as a set | 0 |
| Add rows, save, reopen, delete | reference | identical |
| Damaged list, then Add | error, Add dead | opens empty, Add works |

- In Chrome the every-field test left out Drivetrain's `dt` field and the "all fields at once" link that contains it, because the page freezes. Firefox covered both.

### Saved-link comparison (against `9203a8b` and `master`, one field changed at a time)

| Remaining difference | Reason |
|---|---|
| Mechanism ratio 4.46 to 4.41, 12 to 13 | Simulation fix only (proven by swapping that one file) |
| Mechanism preset shows Custom | Deliberate link handling |
| Load rating 938 to 930 | Newton factor fix |
| Out-of-range values refused | amb-lov |
| Damaged `num-cyls` | Security check |

- The comparison was rerun on `9d8572e` and gave the same list as before the last fixes.

### Input limits worth knowing (the rest are in the HTML)

| Field | Limit |
|---|---|
| Drivetrain max sim. time | up to 150 s |
| Drivetrain timestep | 0.1 to 100 ms |
| Drivetrain current limits, voltage ramp, brownout voltage | more than 0; a blank limit or ramp means none, a blank brownout means 6.75 V |
| Driven weight | up to 100% |
| Gear ratio (Mechanism, Drivetrain) | more than 0 |
| Mechanism current limit | more than 0; blank means no limit |
| Elevator stages | up to 10 |
| Gearbox Options deviation, two stages | up to 50%, checked in JS; no limit for one stage |
| Reduction Swap part teeth | up to 1000 |
| Cylinder pressure | up to 60 psi |
| Projectile angles | -90° to 90° |
| Backspin, lead screw speed | negatives allowed |

### Bug-check coverage

| Checked | Not checked |
|---|---|
| Chrome and Firefox 162 on Windows | Safari, real phones, screen readers |
| Desktop app from source with real windows | Packaged installer with these changes |
| Widths 320 to 2560 px (visual agent) | Metric screenshots were measured but not looked at |
| Both live sites' files by hash | Opening a crafted link on the live sites (analytics would record it) |

## Code Analysis

- `src/js/ui/calculators.js`: `inputsOk(clear, extra = [], scope = "main")`, `fieldProblem(el)` (wraps `inputProblem`, tested in `test/input_check.test.js`), `fieldName(el)`, `outOfOrder(lo, hi, strict, inUnits)`.
- Same file: `roundUnit` keeps 3 significant digits below 1 and 3 decimals above. `showsFullVal` decides whether a field still shows its unrounded value, so switching units back and forth doesn't lose digits.
- `saveFields(sel)` uses `setTimeout`, so a value lands in the link after the mode or unit being changed. Links load in order, so changing this brings back wrong numbers on reopening.
- `writeLink` runs at once, then a 150 ms timer. A test that reads the address right after several changes must wait at least that long.
- `src/js/math/pneumatics_math.js`: `airPerCycle` = area × stroke × (min(ppush, P) + `P_ATM`), and the same for the rod side. `P_ATM` = 14.7, `MATCH_TIME` = 160.
- `src/js/math/startup_math.js`: Runge-Kutta normally, exact exponential step when `dt > 2*tau`.
- `src/js/math/drivetrain_math.js`: `Ibattery = Math.min(Isupply, Vrest/(2*Rtot))`.
- `src/js/ui/pneumatics.js`: `cylIds()` always returns `[0, ...]` with unique positive whole numbers. Links store these ids, so keep them.
- On Drivetrain and Mechanism the id `ratio-details` means different things, and `mechanism.css` is loaded on both. `drivetrain.css` overrides it for `div.field` rows.
- Graph shape is chosen by `innerWidth < 600` when the graph is created, so it doesn't change if the window is resized later.
- On old `master`, deleting a cylinder or motor doesn't remove it from the link (it compares text with numbers). Left as it was, because it isn't a security problem.

## Browser Test Lessons

- **A site alert freezes a hidden browser.** Text such as `"><img` in the title field triggers "The title cannot contain special characters". Have the test server insert `window.alert=()=>{}`.
- **Use a new browser profile for each run,** or cached CSS and JS give old results.
- **Load old and new versions in iframes from one local server,** then compare fields, graph data and tables. The same page runs in Chrome and Firefox and posts its result back to the server.
- **Report progress every second or so.** Without it, a frozen page looks the same as a slow one.
- **Include a control:** the crafted-link test only counts because the script does run on the old version.
- **Hidden Chrome leaves child processes behind** when only its first process is stopped. Match them by the test's profile folder, and leave the user's browser and the dev server on port 8124 alone.
- **Don't load the live sites in a test browser:** GoatCounter records full links, and only skips browsers that report `navigator.webdriver`.

## Files Changed

### Source code (47 files, +702 −190 from `36a7be7` to `9d8572e`)
- `src/js/ui/calculators.js`: input checks, links, unit switching
- `src/js/ui/*.js`: each page calls `inputsOk`; page-specific fixes
- `src/js/math/`: `drivetrain_math`, `pneumatics_math`, `projectile_math`, `startup_math`, `mechanism_presets`
- `src/css/`: `calculators`, `drivetrain`, `lead_screw`, `planetary`, `reduction_swap`
- `src/pages/*.html`: limits, tooltips, wording
- `main.js`: desktop app links
- `package.json`: `npm test` runs `node --test "test/*.test.js"`

### Tests
- `test/input_check.test.js` (new), plus new cases in `drivetrain_math`, `pneumatics_math`, `projectile_math` and `startup_math`

### Docs
- `src/docs/*.tex` and the rebuilt PDFs, including `all_docs.pdf`

### On `master` and `v1`
- `js/calculators.js`, `js/pneumatics.js`, `js/motor_curves.js`

## User Feedback & Preferences (REQUIRED — never omit)

- "don't autocorrect bad values but do highlight, say what's wrong, error, and refuse to calculate".
- "while the input is selected the red outline isn't visible, only when clicked off", then "pressing enter checks while input is still focused". Feedback should be immediate.
- "keep checking, try to find issues with the input validation": wants active attempts to break things.
- "Use multiple subagents to bug check" and "Spin up another few subagents...": asked for agents explicitly, because tokens were about to reset. Don't start them unasked.
- "firefox now installed. test there too" and "check that the ui renders the same in firefox as chrome".
- "try to split into smaller commits for the different bug fixes instead of one huge change".
- "double check that there are no unhandled side effects of these changes (tooltips, docs, tests, etc)": expects this before calling work done.
- "Pneumatics appears to underestimate air use - explain": wants the reasoning before deciding, then decides quickly.
- "test this patch fully. push to master and v1 if no issues": gives conditional approval; pushes to live branches need it.
- Slow commands were flagged many times: run independent parts at the same time, keep check scripts to about a minute, don't drop checks.
- Before deleting something you didn't create, look at its contents and ask if it holds anything the user didn't mention.
- Global instructions: be concise, no filler.

## Where We're Going

1. **Test the packaged desktop app.** `main.js` and all pages changed since the installer was last tried (`9203a8b`). Build with `npm run make`, then check File > Open with a good and a bad link, a web link, and each page.
2. **amb-b1d: publish 2.0.0** with the Release Recipe in the parent handoff. Get a new go-ahead first.
3. **Merge `refactor` into `master`** when the user says so. Then check a few version 1 links on ambcalc.com, and that v1.ambcalc.com still shows the old site.
4. **Ask the user to pick from amb-68v** (student walkthrough suggestions) and amb-ht8 (visual and accessibility). Many are matters of taste.
5. **amb-vzg:** extreme inputs that freeze a page for 12 to 15 s. Low priority.
6. **amb-oto:** close it, or keep it for Mac/Linux, depending on the user.

If `git log refactor..origin/master` ever lists new commits, port what `refactor` needs, then record them with `git merge -s ours origin/master`. That command ignores the content it merges, so check the list first.

## Risks & Blockers

- **Desktop 1.3.1 users stay exposed** to the crafted-link problem until they install 2.0.0.
- **`release.js` stops if any file or HEAD changes during the build,** so no other session may work in this folder at that time.
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site.
- **Links saved from the `refactor` preview** before the 160 s change have no stop time and now run to 160 s. Links from the released site keep 150 s.
- **The live site still freezes** on a Drivetrain link with an invalid timestep. `refactor` limits that field to 0.1 to 100 ms, but the case was not rerun there.

## Open Questions

- Which suggestions in amb-68v and amb-ht8 does the user want before 2.0.0?
- On phones the error message is often off screen, because it sits in the answer card. Should it appear next to the field?
- Will Mac or Linux builds be offered? (Carried over.)
- Should 1.3.1 get a GitHub Release? (Carried over. It would now ship the known hole, so probably not.)
- Should ambcalc.com link to the old site after the merge, and should the old site be hidden from search results? (Carried over.)
- Have the pages been seen on a real phone or in Safari? (Carried over.)

## Quick Start for Next Session

```bash
# Restore context
bd show amb-b1d amb-oto amb-68v amb-ht8 amb-vzg
bd memories release

# Key files to read first
src/js/ui/calculators.js
main.js
scripts/release.js
.claude/handoffs/HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md   # Release Recipe, Desktop App Test Recipe

# Evidence / test scripts (scratchpad, may be cleaned up)
# C:/Users/Ari/AppData/Local/Temp/claude/s/241468352099/scratchpad
#   fuzz.js      types bad values into every field of every page
#   eapp/m.js    drives the desktop app with a fake Open dialog
#   full/        old-against-new test for master (t.html, srv.js, run.sh)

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
**Commit:** the `session: input-checks-security-patch` commit; updated after the security patch was recorded in `refactor`
**Session status:** Handed off to next session
