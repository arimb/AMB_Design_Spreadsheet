# The packaged Windows app and a fresh install are tested and three small bugs are fixed; publishing 2.0.0 waits for the user's go-ahead

**Date:** 2026-12-25
**Status:** COMPLETED (amb-oto and amb-e94 closed, fixes pushed; release 2.0.0 not published, on the user's instruction)
**Bead(s):** amb-oto (closed), amb-e94 (closed); next amb-b1d
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `25`
**Parent:** `HANDOFF_amb-ht8_phone-print-accessibility_2026-12-25.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md` (22) > `HANDOFF_amb-68v_student-walkthrough-fixes_2026-12-25.md` (23) > `HANDOFF_amb-ht8_phone-print-accessibility_2026-12-25.md` (24) > this

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (seq 20): holds the Release Recipe, with the SmartScreen note for the release text.
- `HANDOFF_amb-t8v_goatcounter-analytics_2026-12-25.md`: analytics, a separate chain.

## Since Last Handoff

- Parent step 1 (test the packaged app): done, and extended with an uninstall and a fresh install at the user's request.
- Parent step 2 (publish 2.0.0): not done. The user said "do not publish release".
- Parent step 3 (merge): not started.
- Parent step 4 (close amb-oto or keep it for Mac and Linux): closed. The user decided there will be no Mac or Linux builds.
- Parent risk "There is no current 2.0.0 installer": partly solved. One was built this session, but it lacks the last fix (`599aedf`).
- The parent's release script would have stopped on its clean-tree check. That was found and fixed here.
- One new bead, amb-e94, was filed, fixed and closed in this session.

## Reference Documents

- `CLAUDE.md`: saved-link rules and checklist, handoff sequence, architecture
- `bd memories release`, `bd memories netlify`, `bd memories v1-site`, `bd memories all-docs-rebuild`

## The Goal

`refactor` is version 2.0.0 of AMB Robotics Calculator (ambcalc.com), used by FRC students and mentors. The end state is `refactor` merged into `master` (the live site) with a matching Windows installer on GitHub Releases, and saved links still opening with the same inputs and results.

This session's part was to show that the packaged and installed Windows app works before that release. It also fixed what the testing turned up.

## Where We Are

### Repo
- `refactor` is at `599aedf` before this handoff's commit, pushed and level with origin.
- Two code commits this session: `88fd2e2` (2 files) and `599aedf` (1 file).
- `git log refactor..origin/master` printed nothing at the start of the session.
- `npm test`: 18 pass, 0 fail, last run with the Drivetrain fix in place.
- `bd list` shows one open bead: amb-b1d. 92 of 93 are closed.
- `LINK_VERSION` is still 2. No default, field id, option value, unit factor or calculation changed.
- `gh release list` prints nothing: no GitHub Release exists.

### Fixes
- **File > Open (`main.js`):** the prompt no longer sets `inputAttrs: { type: "url" }`. `ambcalc.com/drivetrain?...` and `/drivetrain?...` now open, and an invalid link shows "That isn't a valid calculator link."
- **Release script (`.gitattributes`):** `src/js/version.js text eol=lf`. Stamping the version no longer makes git list the file as modified, which would have stopped `npm run release`.
- **Drivetrain (`src/js/ui/drivetrain.js`, in `recompute`):** the "slower than the recommended" warning now also needs `sim.time > fastest * 1.05`.

### Windows app
- `npm run make` works and takes about 62 s.
- The packaged copy in `out/` and the installed copy pass the same checks: 11 pages plus the Startup address, 10 home cards, nine File > Open cases, two slow links, a real clipboard copy, RESET and INSERT.
- Uninstall takes 2 s and removes the shortcut and the "installed apps" entry.
- A fresh install, with no old app data, installs and opens by itself in about 8 s. It creates desktop and Start menu shortcuts. The app was started from the desktop one.

### The user's PC
- The installed 2.0.0 was built from the working tree that became `88fd2e2`. It does not have the Drivetrain fix.
- There is a new desktop shortcut that wasn't there before.
- The app's old data folder (`%APPDATA%\AMB Robotics Calculator`) was moved aside for the test and put back.
- Two older data folders from 2022, `%APPDATA%\amb-calc` and `%APPDATA%\amb-robotics-calculator`, were seen and left alone.

### What is still not ideal
- Chain/Belt logs `The specified value "NaN" cannot be parsed` eight times on a load and reset. It is harmless and older than this session.
- File > Open with another website's link (such as google.com) opens the home page without a message. `main.js` does this on purpose for addresses it has no page for.
- The uninstaller leaves `.dead`, `Update.exe` and two files of `app-2.0.0` behind, plus the app data folder. Installing again over them worked.
- The Mac, deb and rpm makers are still in `package.json`. They do nothing on Windows, so they were left.

## What We Tried (Chronological)

1. **Onboarding.** Read the parent, the release script, both recipes, `stamp_version.js` and the old check scripts. The packaged app in `out/` dated from Dec 24, 23:06, before the latest fixes, so testing it would have proved nothing. The user said "Go".
2. **First build.** Finished in 62 s. `diff -rq` showed the packaged `src` identical to the repo.
3. **First check run failed at its last step:** `clipboard.availableFormats is not a function`. In Electron 45 the clipboard methods return promises. `await clipboard.read()` and the items' `types` replaced it.
4. **Split the checks into parts.** Five run at the same time. The slow-link and clipboard part runs alone, because it measures time and needs the window focus.
5. **Three oddities in the first full run:** links without `https://` opened nothing, INSERT opened nothing, and Drivetrain said "-0.02 s slower".
6. **INSERT was a test mistake.** The button is disabled while the efficiency is blank. With `od=0.5&pitch=0.1&starts=1&angle=29&force=50&lin=5` in the link it works.
7. **The Open prompt was a real bug.** `electron-prompt` puts `inputAttrs` on its field, and the browser's own check of a `url` field blocks the form. Earlier tests replaced the prompt with a stub and so never saw it.
8. **`git status` listed `version.js` while `git diff` was empty.** The index had the size of the CRLF checkout (382 bytes) and the stamped file is LF (376 bytes). Reproduced in a scratch clone: modified without the `.gitattributes` line, clean with it.
9. **Fixed both, rebuilt and reran everything.** All passed.
10. **Fresh install.** Looked at the installed files, the data folders, shortcuts and running processes first. Then uninstalled, moved the data folder aside, installed, ran all checks on the installed copy, started it from the shortcut and restored the folder.
11. **amb-e94, first guess:** only one swept ratio falls in the 5% band, so its rounded value lands outside. The replay showed 3 to 10 ratios in the band, so that was wrong.
12. **amb-e94, actual cause:** the fastest ratio is the lowest one swept (1.5 / 1.3 = 1.1538). `fmtR` rounds it to 1.15, which is 0.33% below the band, and the tolerance is 0.1%.
13. **Reading the page's numbers from outside failed,** because `graphData` is private to the page script. The sweep was replayed in Node instead.
14. **Old page against new page** took three tries. The first used paths relative to the script, the second had a pattern that needed a space after ⚠ and Electron quit when the last window closed. The third worked.

### Test mistakes worth avoiding
- **Don't stub the Open prompt.** Drive the real one through the inspector.
- **Replace `dialog.showErrorBox` in the test.** The real one blocks the whole app until someone clicks.
- **Add `app.on('window-all-closed', () => {})`** in scripts that destroy their windows.
- **`loadFile` with a relative path** resolves against the app folder, which is the script's folder when Electron starts a single file.
- **Read the matched text, not just "no warning".** The second comparison run reported no warnings at all because the pattern was wrong.

## Key Decisions

- **Rebuilt before testing.** The old build was out of date.
- **Removed the prompt's URL type** rather than adding `https://` for the user. `main.js` already resolves such links against ambcalc.com.
- **`.gitattributes` for one file** rather than changing `release.js` to refresh the index. It fixes the cause and also covers `npm start` and `npm run make`.
- **The warning needs a real slowdown.** Rejected: widening the 0.1% tolerance, because rounding can move a ratio by more than that and the message would still be untrue. Rejected: dropping the ratio range check, because the added condition can only remove warnings, never add one.
- **No automated test for the Drivetrain warning.** The code is in the page script, which `test/` can't load, and moving one condition out for a test was not worth it.
- **`test/link_compat.js` was not run.** No input or calculation changed. 11 links were compared instead.
- **No Mac or Linux builds** (user decision). amb-oto was closed on it.
- **Do not publish yet** (user decision). amb-b1d needs a new go-ahead.

## Evidence & Data

### Commits

| Commit | Content | Files |
|---|---|---|
| `88fd2e2` | File > Open without `https://`, release script's clean-tree check | `main.js`, `.gitattributes` |
| `599aedf` | False "slower than the recommended" warning | `src/js/ui/drivetrain.js` |

### File > Open in the packaged app

| Link | Before the fix | After |
|---|---|---|
| `https://ambcalc.com/mechanism?2=My+Arm&motor=Kraken+X44` | "My Arm", Kraken X44 | same |
| `https://ambcalc.com/mechanism.html?=My%20Arm&motor=Kraken%20X44#startup` | same, `maxI=60`, `preset=custom` | same |
| `https://ambcalc.com/startup?=Old+One&motor=Kraken+X44` | Mechanism, "Old One", `maxI=60` | same |
| `/drivetrain?2=Relative` | no window | Drivetrain, "Relative" |
| `ambcalc.com/drivetrain?2=No+Scheme` | no window | Drivetrain, "No Scheme" |
| `https://ambcalc.com/motor_curves` | home page | same |
| `https://www.google.com/search?q=x` | home page | same |
| `http://[bad` | no window, no message | error message |
| `https://` | no window, no message | error message |

### Page checks, same in the packaged and the installed copy

| Check | Result |
|---|---|
| Sideways scroll, broken pictures, web-only buttons | 0 on every page |
| Footer version | v2.0.0 on every page |
| DOCS | the page's own PDF opens; home opens `all_docs.pdf` |
| COPY LINK | `https://ambcalc.com/<page>?...`, button says COPIED! |
| RESET | title and values cleared; Mechanism keeps `preset=arm` |
| INSERT | Mechanism with radius 0.0159, load 50, custom, `gbx_eff=25.1`, goal speed 5 |
| Real clipboard copy | works with the window in focus |
| Link to another site | goes to the browser, the page stays |
| Console errors | only Chain/Belt's `NaN` message |

### Slow links

| Run | Drivetrain "Loading..." / done / longest pause | Gearbox Options, same |
|---|---|---|
| Packaged, first build | 1,118 / 4,186 / 345 ms | 1,102 / 3,272 / 245 ms |
| Packaged, after the fixes | 1,068 / 5,743 / 316 ms | 1,088 / 3,456 / 323 ms |
| Installed | 1,159 / 4,321 / 345 ms | 1,110 / 3,313 / 254 ms |

- Links: `drivetrain?2=Slow&dt=0.1&tmax=150&dist=5000` and `gearbox_options?2=Slow&ratio=10&rat_dev=50` (142,970 gearboxes at 14,725 ratios).

### Install

| Step | Result |
|---|---|
| Uninstall (`Update.exe --uninstall`) | 2 s, registry entry and shortcut gone |
| Setup until the window shows | 8 s |
| Installed `main.js` against the repo's (hash) | equal |
| Installer size | 164,476,416 bytes, unsigned |

### False warning, replayed in Node
- 486 setups: 2 stop types, 9 distances from 5 to 5000 ft, 2, 4 or 8 motors, 3 supply limits, 3 wheel sizes.
- 81 warned about the page's own recommended ratio. In 79 of them the rounded ratio was faster than "the fastest".
- The part of the list that was printed only showed 3000 and 5000 ft. The full list was not looked at.
- One stop type was written `Stop At`, which is not a value the page uses (`No Stop`, `Predictive`, `Stop After`). It doesn't change the cause, which the real page confirmed.

### Old page against new page

| Link | Old | New |
|---|---|---|
| `dt=0.1&tmax=150&dist=5000` | -0.02 s slower | no warning |
| `tmax=150&dist=3000&wheel_diam=2` | -0.17 s slower | no warning |
| `tmax=150&dist=5000&rat=1.1` | -0.10 s slower | no warning |
| `tmax=150&dist=5000&rat=3` | 63.01 s slower than 1.15:1 | same |
| `rat=2` | 1.90 s slower than 6.57:1 | same |
| `rat=20` | 1.89 s slower than 6.57:1 | same |
| `dist=5&rat=30` | 0.67 s slower than 9.1:1 | same |
| `stop-type=No+Stop&rat=2.5` | 0.26 s slower than 5.3:1 | same |
| defaults; `rat=6`; `dist=100&rat=12` | no warning | same |

- Inputs and recommendation text were equal on all 11.

## Code Analysis

- `main.js` resolves links with `new URL(url, SITE)` and uses only the last part of the path, so `ambcalc.com/drivetrain` becomes `https://ambcalc.com/ambcalc.com/drivetrain` and still opens Drivetrain.
- `scripts/release.js` checks `git status --porcelain` twice, before the tests and after the build. Both come after the version is stamped.
- `release.js` deletes the old installer and builds a new one, so the one in `out/` is never what gets published.
- `recompute` in `drivetrain.js` sweeps 31 ratios from 1.5 to 40, then 51 ratios around those within twice the fastest time, from `max(1, min / 1.3)`. `fastest` comes from those swept ratios only.
- `fmtR` gives three digits below 10 and whole numbers from 10 up, so rounding can move a ratio by up to about 5% there.
- The app keeps no data of its own: a search for `localStorage`, `sessionStorage` and `indexedDB` in the page scripts found nothing.

### How to drive the packaged or installed app

```js
// start:  <exe> --user-data-dir=<scratch>/ud-<part> --inspect=<port>
// then:   GET http://127.0.0.1:<port>/json/list, open webSocketDebuggerUrl, send Runtime.evaluate
//         with awaitPromise and returnByValue. Inside the expression:
const { app, BrowserWindow, Menu, dialog, shell } = process.mainModule.require('electron');
dialog.showErrorBox = (title, text) => boxes.push(text);     // the real one blocks the app
shell.openExternal = async url => { outside.push(url); };    // don't open the user's browser
Menu.getApplicationMenu().items[0].submenu.items.find(i => i.label === 'Open').click();
// the prompt is a window whose address contains "electron-prompt": set #data, click #ok
```

- Give every run its own data folder and port, and a time limit that stops the process.

## Files Changed

### Source code
- `main.js`: Open prompt without the URL type
- `src/js/ui/drivetrain.js`: condition for the slower warning

### Config
- `.gitattributes`: LF for `src/js/version.js`

### Tests and docs
- None changed. `drivetrain.tex` doesn't mention this warning, so the PDFs are still right.

### Outside the repo
- `out/` (ignored by git): packaged app and installer, without the Drivetrain fix
- Installed app, desktop shortcut and Start menu shortcut on the user's PC

## User Feedback & Preferences (REQUIRED — never omit)

- "Go": approved building and testing after the onboarding summary.
- "Try uninstalling and installing fresh": wanted the real install path tested before any release.
- "Commit and push fixes but do not publish release": the release needs its own go-ahead. Don't bundle it with other approvals.
- "Close oto (no Mac Linux)": Windows only.
- "Take e94": picks beads by their short ID. Small leftovers are worth fixing before the release.
- "Yes": approved the commit, push and closing of amb-e94.
- The onboarding prompt asks to wait for a go-ahead before starting work.
- From earlier sessions, still valid: explain in the message before asking, use tables for choices, one commit per change where practical, keep the user's server on port 8124 running, and prefer simple code.
- Session instructions, not typed by the user: split slow commands into independent parts and run them at the same time, keep check scripts to about a minute without dropping checks, and look inside anything you didn't create before deleting it.
- Global instructions: be concise, no filler. The "ponytail" mode asks for the smallest complete change and for naming what was skipped.

## Where We're Going

1. **Compare saved links with `master`.** Run `test/link_compat.js` for mechanism, startup and drivetrain (steps in `CLAUDE.md`) and explain every difference. It was last run against `master` before several of the recent changes, and it doesn't depend on the release.
2. **amb-b1d: publish 2.0.0,** only after a new go-ahead. Follow the Release Recipe in the seq 20 handoff: `npm run release` in the background, add the SmartScreen note, then check the download address and the file's hash.
3. **Download the published installer once** and install it, to see the "Windows protected your PC" warning as students will. This also brings the user's PC up to date.
4. **Merge `refactor` into `master`** when the user says so. Then check a few version 1 links on ambcalc.com, and that v1.ambcalc.com still shows the old site.

If `git log refactor..origin/master` ever lists new commits, port what `refactor` needs, then record them with `git merge -s ours origin/master`. That command ignores the content it merges, so check the list first.

## Risks & Blockers

- **`npm run release` has never run to the end.** The clean-tree fix was checked by stamping and `git status`, not by a release.
- **It publishes right away,** and it stops if any file or HEAD changes during the build. No other session may work in this folder at that time.
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site.
- **The fresh install was only tested on the user's PC,** which has had the app since 2022. A PC that never had it is untested.
- **Layouts were only checked in Chromium on Windows** (carried over). Safari, Firefox and real phones are untested.
- **Desktop 1.3.1 users stay exposed** to the crafted-link problem until they install 2.0.0 (carried over).

## Open Questions

- When does the user want to publish 2.0.0 and merge?
- Has the user looked at the new phone and print layouts from the last session? (Carried over.)
- Should picking a mechanism after METRIC fill its defaults in metric? (Carried over.)
- Should 1.3.1 get a GitHub Release? (Carried over. It would ship the known hole, so probably not.)
- Should ambcalc.com link to the old site after the merge, and should the old site be hidden from search results? (Carried over.)

## Quick Start for Next Session

```bash
# Restore context
bd show amb-b1d
bd memories release

# Key files to read first
CLAUDE.md                        # "Saved links" section
test/link_compat.js              # usage at the top
scripts/release.js
.claude/handoffs/HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md   # Release Recipe

# Test scripts (scratchpad, may be cleaned up)
# C:/Users/Ari/AppData/Local/Temp/claude/s/109498574392/scratchpad
#   drive.mjs <scratch> <exe> <part> <port>   runs inside.js in the packaged or installed app
#                                             parts: pages0 pages1 pages2 cards open slow
#   inside.js      the checks themselves
#   sweep.js       Drivetrain ratio sweep in Node (argument: repo folder)
#   cmp.cjs        old against new Drivetrain page (needs ROOT and PART 0-2)
#   inst-*.txt     results from the installed app

# Verify current state
git fetch; git status -sb; git log --oneline -5
npm test 2>&1 | grep -E "(pass|fail) [0-9]"
git log --oneline refactor..origin/master   # should print nothing

# Next action
# Run test/link_compat.js against master for mechanism, startup and drivetrain,
# then ask for the go-ahead to publish 2.0.0 (amb-b1d).
```

## Session Closed
**Closed at:** 2026-12-25
**Commit:** the `session: packaged-app-fresh-install` commit that includes this note
**Session status:** Handed off to next session
