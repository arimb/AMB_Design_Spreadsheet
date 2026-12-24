# Desktop app checked and fixed, header buttons are links, Windows installer tested; the 2.0.0 release was approved, started and then stopped by the user, who will run it later

**Date:** 2026-12-25
**Status:** IN PROGRESS (this session's code is committed and pushed; the release is not published)
**Bead(s):** amb-oto (in progress), amb-9t0 (closed), amb-b1d (open, next)
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `20`
**Parent:** `HANDOFF_amb-658_v1-site-and-layout-fixes_2026-12-24.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` > `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md` > `HANDOFF_amb-mj7.1_beam-bend-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.4_lead-screw-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.6_planetary-refactor_2026-12-23.md` > `HANDOFF_amb-b0d_all-docs-and-motor-list_2026-12-24.md` > `HANDOFF_amb-mj7_calculator-epic-finished_2026-12-24.md` > `HANDOFF_amb-658_v1-site-and-layout-fixes_2026-12-24.md` > this

---

## Related Handoffs

- `HANDOFF_amb-mj7.5_motor-curves-removal-gh-releases_2026-12-24.md`: why the installer lives on GitHub Releases and how `scripts/release.js` works. Separate chain.
- Another Claude session ("Bad value validation without autocorrect") is working in this same folder on amb-lov and amb-shi. It had written no handoff when this one was written.

## Since Last Handoff

- Parent step 1, amb-oto (check the Electron app): done for Windows. Mac/Linux builds and a first-time install are untested.
- Parent step 2, amb-b1d (publish 2.0.0): the user approved it, `npm run release` was started, and the user said "stop build" during packaging. Nothing was published.
- Parent step 3, merging `refactor` into `master`: not started; it waits for the release.
- Parent step 4, amb-lov (input checking): picked up by the other session, which committed `36a7be7`.
- Unplanned: amb-9t0 (header buttons into links) was a new bead the parent didn't mention. Done.
- Unplanned: File > Open in the desktop app was broken for many links. Found while reading `main.js`, reproduced, fixed.
- The parent's open question about SmartScreen (from the mj7.5 handoff) is partly answered: the installer is confirmed unsigned.

## Reference Documents

- `CLAUDE.md`: saved-link rules, the handoff sequence, the architecture overview
- `bd memories release`, `bd memories netlify`, `bd memories v1-site`

## The Goal

The `refactor` branch is version 2.0.0 of AMB Robotics Calculator (ambcalc.com): every page rebuilt, with saved links still opening the same. The end state is `refactor` merged into `master`, which makes it the live site, with a matching offline Windows installer published as a GitHub Release.

This session checked the desktop app, fixed what was wrong with it, and got everything ready for the release. The user will start the release at a later time.

## Where We Are

### Repo
- This session's commits, `7b455a7` and `9203a8b`, are on origin/refactor.
- `36a7be7` (input checks, amb-lov) is the other session's commit. It was local only when this handoff was written, and pushing this handoff pushes it too, because it is earlier on the same branch.
- `master` was not touched. ambcalc.com still serves 1.3.1.

### Desktop app (`main.js`)
- `createWindow(url)` parses the link with `new URL(url || "", "https://ambcalc.com/")` and passes `search` and `hash` to `win.loadFile` unchanged.
- A page that doesn't exist in `src/pages/` opens the home page, as the website does for `/` and `/motor_curves`.
- Links without `https://` still work, because the base URL turns them into a path and only the last part is used.
- All 11 pages load in Electron 45 at 1240 px with nothing too wide and no broken images.
- DOCS, COPY LINK, RESET and Lead Screw's INSERT IN MECHANISM CALC work there.

### Header links (amb-9t0)
- DOCS (10 calculator pages), ALL DOCS, EXCEL ARCHIVE and OFFLINE INSTALLER are `<a class="header-button">` elements.
- IMPERIAL, METRIC, COPY LINK and RESET are still `<button>`, because they act on the page.
- The first three open in a new tab (`target="_blank"`). OFFLINE INSTALLER opens in the same tab, as before.
- `index.html` sets the versioned installer address from `AMB_VERSION`; the plain `href` is the GitHub releases page, used only without JavaScript.
- In Electron, `index.html` hides the two `.web-only` links. They used to be hidden by CSS and shown by script on the web.

### Installer
- Built from `9203a8b`, it upgraded the user's installed 1.3.0 to 2.0.0.
- The user's PC now has 2.0.0 from `9203a8b`, which does **not** include `36a7be7`.
- `out/make/squirrel.windows/x64/` is empty: `release.js` deletes the old exe before building, and the build was stopped.

### Release
- No 2.0.0 release, draft or tag exists on GitHub.
- OFFLINE INSTALLER on the refactor preview gives a 404 until the release is published.
- The SmartScreen note is written (below) but not published.

### Sites
- The refactor preview answers 200 and already serves the new DOCS link.
- v1.ambcalc.com answers 200. The user's router lost the name for a while (see What We Tried) and finds it again now.

## What We Tried (Chronological)

1. **Read `main.js` before testing anything.** The Open code split the link by hand: `split("/").pop().split("?")`, then `&` and `=`. Suspected missing decoding.
2. **Ran the same parsing in plain Node.** `Kraken+X60` came out with a literal `+`, `#startup` was glued to the last value, and a link with no `?` threw `Cannot read properties of undefined (reading 'split')`.
3. **Reproduced it in the real app** by preloading a script with `electron -r`, replacing `electron-prompt` with a fake, and clicking the menu item from code. Links with spaces hung the page. The likely cause is the "title cannot contain special characters" alert in `calculators.js`, set off by the literal `+` or `%`; the alert itself was not observed.
4. **Fixed it with `URL` plus `loadFile(page, { search, hash })`.** All seven test links opened correctly.
5. **The first proof was weak.** Kraken X60 is Mechanism's default motor, so it showed nothing. Repeated with Kraken X44, which carried over.
6. **`location.hash` was empty after loading a `#startup` link.** Not a fault: `mechanism.js` reads it on load and the link is then rewritten without it. Proved by comparing `maxI`: 60 with `#startup`, blank without.
7. **First page check hung past 150 s.** `clipboard.availableFormats` is not a function in the main process of this Electron version, so the script threw before `app.exit`. Stopped only the processes it had started.
8. **`capturePage` failed with `UnknownVizError`** on 6 of 11 pages because their windows were covered. Offscreen windows (`webPreferences: { offscreen: true }`) fixed it.
9. **Lead Screw's insert button opened no window.** It is disabled while the form is empty. With values filled in, Mechanism opened with radius 0.0796 and efficiency 59.8.
10. **Header links: compared before and after by pixels,** using `git archive HEAD src` against the working copy. 33 of 33 matched on the first try.
11. **Rebuilt the installer** (`npm run make`) and compared the packaged `src/` and `main.js` with the working tree: identical.
12. **Ran the installer over 1.3.0.** Finished in 9 s with exit code 0, and the app opened by itself.
13. **Tested File > Open in the installed app** through `--inspect`, typing into the real dialog. Both links opened.
14. **Started `npm run release`; the user stopped it** during "Making a squirrel distributable". Checked for leftover processes, releases, drafts and tags: none.
15. **v1.ambcalc.com failed to resolve at 20:45 UTC,** although the parent said it was fixed at 20:42. The router (`netbox.home`) answered "Non-existent domain" while 1.1.1.1 and 8.8.8.8 had the right addresses. It resolves on the router again now.

## Key Decisions

- **Pass the query and hash through untouched** instead of adding `decodeURIComponent` to the old splitting. The page then reads the link exactly as on the website, including old `?=Title` links.
- **Unknown pages open the home page.** The alternative, an error message, would differ from the website.
- **Only buttons that go somewhere became links.** RESET technically reloads an address, but it clears the student's work, so it stays a button.
- **amb-9t0 was done before the final installer build,** so that the installer would include it and only one build was needed.
- **The cards on the home page were left alone.** They are `<a><button>`, which is not valid HTML, but they are not header buttons and weren't asked for.
- **Release without a signature, and explain the warning in the notes** (user agreed: "yes, run the release and add the note"). Rejected: a paid certificate, and the Microsoft Store.
- **No permanent automated test for File > Open.** It needs the whole app running. The recipe is below instead.
- **amb-oto stays open** because Mac/Linux builds are untested. It can be closed if the user doesn't plan to offer them.
- **This handoff commits only its own file,** not `git add -A`, because the other session is working in the same folder.

## Evidence & Data

### Commits

| Commit | Who | What | Pushed before this handoff |
|---|---|---|---|
| `7b455a7` | this session | File > Open loads saved links correctly | yes |
| `9203a8b` | this session | Header buttons are links | yes |
| `36a7be7` | other session | Out-of-range inputs are refused and explained | no |

### File > Open, before and after

| Link | Before | After |
|---|---|---|
| `mechanism?2=My+Arm&motor=Kraken+X44` | page hung | title "My Arm", motor Kraken X44 |
| `mechanism.html?=My%20Arm&motor=Kraken%20X44#startup` | page hung | same, with the old 60 A limit |
| `startup?=Old+One&motor=Kraken+X44` | page hung | Mechanism, "Old One", Kraken X44 |
| `ambcalc.com/drivetrain?2=No+Scheme` | page hung | Drivetrain, "No Scheme" |
| `ambcalc.com/mechanism` | error, no window | Mechanism |
| `ambcalc.com/` | error, no window | home page |
| `motor_curves?=x` | blank window | home page |

The "before" runs used Kraken X60 rather than X44; the links were otherwise the same.

### `#startup` with an old link (`?=Old&motor=Kraken+X44`)

| Hash | Link after loading |
|---|---|
| none | `?2=Old&radius=1&maxI=&motor=Kraken+X44` |
| `#startup` | `?2=Old&maxI=60&motor=Kraken+X44` |

### Page checks in Electron (1240 px wide, before the header links)

| Page | Too wide by | Header height | DOCS file | COPY LINK gives |
|---|---|---|---|---|
| index | 0 | 83 | all_docs.pdf | - |
| mechanism | 0 | 83 | mechanism.pdf | `ambcalc.com/mechanism?2=Test` |
| drivetrain | 0 | 83 | drivetrain.pdf | `ambcalc.com/drivetrain?2=Test` |
| chain_belt | 0 | 83 | chain_belt.pdf | `ambcalc.com/chain_belt?2=Test` |
| gearbox_options | 0 | 83 | gearbox_options.pdf | `ambcalc.com/gearbox_options?2=Test` |
| reduction_swap | 0 | 83 | reduction_swap.pdf | `ambcalc.com/reduction_swap?2=Test` |
| projectile | 0 | 83 | projectile.pdf | `ambcalc.com/projectile?2=Test` |
| pneumatics | 0 | 83 | pneumatics.pdf | `ambcalc.com/pneumatics?2=Test` |
| planetary | 0 | 83 | planetary.pdf | `ambcalc.com/planetary?2=Test` |
| beam_bend | 0 | 83 | beam_bend.pdf | `ambcalc.com/beam_bend?2=Test` |
| lead_screw | 0 | 83 | lead_screw.pdf | `ambcalc.com/lead_screw?2=Test` |

- Every PDF existed at the opened path. Whether the PDFs display was not looked at.
- COPY LINK was tested with the clipboard call replaced, to leave the user's clipboard alone. The clipboard permission reads `granted`.
- RESET leaves `?2=` in the address on every calculator page.
- Console: Electron's development security warning everywhere, and one "The specified value "NaN" cannot be parsed" on Chain/Belt, not looked into.
- After the header links, index and lead_screw were checked again in Electron: DOCS and ALL DOCS open the right PDF, and the web-only links stay hidden.

### Header comparison (11 pages at 1240, 800 and 375 px with the phone menu open)

| Measure | Result |
|---|---|
| Header area identical by pixels, and by button position, size, font and colour | 33 of 33 |
| Linked local files that exist | 12 of 12 (11 PDFs and the archive page) |

### Installer

| Item | Value |
|---|---|
| Setup exe built from `9203a8b` | 164,518,400 bytes |
| Previous build (2026-12-23) | 164,654,080 bytes |
| `amb-calc-2.0.0-full.nupkg` | 163,656,475 bytes |
| Signature | `NotSigned` |
| Upgrade 1.3.0 to 2.0.0 | 9 s, exit code 0 |
| Version Windows lists afterwards | 2.0.0 |
| Old `app-1.3.0` folder | gone |
| Start Menu and desktop shortcuts | point to `%LOCALAPPDATA%\amb-calc\AMB Robotics Calculator.exe`, which starts `app-2.0.0` |

### Tests

- All 12 files in `test/` passed after both of this session's changes.
- `36a7be7` adds a 13th, `test/input_check.test.js`. All 13 passed at `36a7be7` when this handoff was written.
- `release.js` runs every `test/*.test.js`, so it picks up new files by itself.

## Code Analysis

- `main.js`: `createWindow(url)` builds the window and the menu; File > New calls it with `null`. `electron-prompt` supplies the Open dialog; its page has `#data` (input) and `#ok`.
- `main.js` handles the Squirrel install, update and uninstall events itself in `handleSquirrelEvent()`.
- `src/css/main.css`: shared rules are now `button, a.header-button` and `button.header-button, a.header-button`. The `margin: 0` for header buttons moved into the second rule; as a separate earlier rule it would have lost to `a.header-button { margin: 8px }`.
- `src/js/ui/calculators.js` no longer has a DOCS click handler, and no page uses `data-link`.
- The installer address is built in `src/pages/index.html` from `AMB_VERSION` (`src/js/version.js`): `releases/download/2.0.0/AMB.Robotics.Calculator-2.0.0.Setup.exe`.
- `scripts/release.js`, in order: stamp the version, stop if the tree is dirty, stop if the commit isn't on origin, stop if the tag exists, `gh auth status`, all tests, delete the old exe, `npm run make`, stop if HEAD or the tree changed, `gh release create`, check the file name.
- `gh release create` runs only after the build, so stopping during the build publishes nothing.
- The release is made from whatever HEAD is at that time, so it will now include the other session's work.

## Release Recipe (approved by the user, to run when they say so)

```bash
# Only with a clean, pushed tree and no other session working in this folder
npm run release

# Then put the SmartScreen note above the generated notes
S=<scratchpad>
{ printf '%s\n\n' '**Installing:** Windows may show "Windows protected your PC" because this installer isn'"'"'t signed. Click **More info**, then **Run anyway**. If your school computer blocks it, use [ambcalc.com](https://ambcalc.com) instead.'
  gh release view 2.0.0 --json body -q .body; } > "$S/notes.md"
gh release edit 2.0.0 --notes-file "$S/notes.md"

# Check the button's address and the uploaded file
curl -sIL -o /dev/null -w "%{http_code}\n" "https://github.com/arimb/AMB_Design_Spreadsheet/releases/download/2.0.0/AMB.Robotics.Calculator-2.0.0.Setup.exe"
gh release view 2.0.0 --json tagName,targetCommitish,assets
sha256sum "out/make/squirrel.windows/x64/AMB Robotics Calculator-2.0.0 Setup.exe"   # compare with the asset's digest
```

- Run it in the background: the build is the slow part, and it was still packaging when stopped.

## Desktop App Test Recipe

The check scripts are only in this session's scratchpad (`C:\Users\Ari\AppData\Local\Temp\claude\s\997486614977\scratchpad`: `open_check.cjs`, `pages_check.cjs`, `pages2.cjs`, `insert2.cjs`, `hdr.cjs`, `inst.mjs`) and may be cleaned up. How they work:

- **Development app:** `node_modules/.bin/electron --user-data-dir=<scratch>/ud -r <script>.cjs .` from the repo root. The script runs beside `main.js` and can use `BrowserWindow` and `Menu`.
- **Fake the Open dialog:** put `{ id, filename, loaded: true, exports: async () => link }` in `require.cache` under `require.resolve('electron-prompt', { paths: [process.cwd()] })`, then click the menu item:

```js
Menu.getApplicationMenu().items[0].submenu.items.find(i => i.label === 'Open').click();
```

- **Installed app:** start it with `--user-data-dir=<scratch>/ud --inspect=9340`, connect to the address from `http://127.0.0.1:9340/json/list`, and use `process.mainModule.require('electron')`.
- **Screenshots:** use offscreen windows, or covered windows fail with `UnknownVizError`.
- **Show the web version of the home page in Electron:** set a user agent without "Electron".
- Always end with `app.exit` and add a time limit, or a script error leaves Electron running.
- A separate `--user-data-dir` for each run lets several run at once.

## Files Changed

### Source code
- `main.js`: File > Open link handling
- `src/css/main.css`, `src/css/index.css`: link styling, `.web-only` rule removed
- `src/js/ui/calculators.js`: DOCS click handler removed
- `src/pages/*.html` (11 pages): header links
- `src/pages/index.html`: also the installer address and hiding the web-only links in Electron

### Outside the repo
- The user's PC: AMB Robotics Calculator upgraded from 1.3.0 to 2.0.0, with the user's permission
- `out/`: the packaged app from the stopped build; no installer

### Not from this session
- Everything in `36a7be7`: `src/js/math/input_check.js`, `test/input_check.test.js`, and changes to all calculator pages and scripts

## User Feedback & Preferences (REQUIRED — never omit)

- Pasted the onboarding prompt and wanted a narrated start before any work, then gave the go-ahead: "yes, claim amb-oto and start with the Open fix".
- Approves commit and push together with the next task: "yes, commit and push, then do 9t0", "yes, commit and push, then rebuild the installer".
- Said "go" to running the installer on this PC, after being told it would upgrade 1.3.0.
- Asked "explain smartscreen" before agreeing to publish. Explain unfamiliar terms before asking for a decision.
- Chose to release unsigned with a note: "yes, run the release and add the note".
- Then "stop build", and "handoff, will run release later". No reason was given. The timing is the user's call, so don't start the release without a new go-ahead.
- Slow commands were flagged three times: run independent parts at the same time, keep check scripts to about a minute, and don't drop checks.
- Global instructions: be concise, no filler, and use the handoff skill for every handoff.

## Where We're Going

1. **Let the other session finish** amb-lov and amb-shi, or ask the user whether the release should wait for them. amb-shi is a wrong in-to-mm conversion on Gearbox Options, so it is worth having in 2.0.0.
2. **Check the desktop app once more if the calculators changed.** `36a7be7` came after this session's Electron checks. Opening each page and one saved link is enough.
3. **amb-b1d: publish 2.0.0** with the recipe above, when the user says so. Then check OFFLINE INSTALLER on https://refactor--ambcalc.netlify.app and close the bead.
4. **Merge `refactor` into `master`** when the user says so. Afterwards, check a few version 1 links on ambcalc.com, and that v1.ambcalc.com still shows 1.3.1.
5. **Close amb-oto,** or keep it for Mac/Linux, depending on the user's answer.
6. **amb-t8v (P3): analytics.** It has no description, so ask what is wanted.

## Risks & Blockers

- **Two sessions share this folder.** `release.js` stops if any file or HEAD changes during the build, and `git add -A` would pick up the other session's edits.
- **Merging before the release** would put a 404 behind OFFLINE INSTALLER on the live site.
- **`npm run release` has never finished against real GitHub.** If the uploaded file's name differs from what the button expects, the script says so after publishing.
- **SmartScreen warnings are expected but not confirmed,** because only a local build was run. Some school computers may block the installer completely.
- **The installed 2.0.0 on the user's PC will differ from the released 2.0.0** under the same version number. Reinstall from the release to match it.
- **Pushing `36a7be7` updates the refactor preview** with input checks that this session didn't review.

## Open Questions

- Why was the release stopped: timing, or something to change first?
- Should 2.0.0 include amb-lov and amb-shi?
- Will Mac or Linux builds be offered? If not, amb-oto can be closed.
- Should 1.3.1 also get a GitHub Release? (Carried over from the mj7.5 handoff.)
- Should ambcalc.com link to the old site after the merge, and should the old site be hidden from search results? (Carried over.)
- Have the new header and home page been seen on a real phone? (Carried over.)

## Quick Start for Next Session

```bash
# Restore context
bd show amb-b1d amb-oto amb-lov amb-shi
bd memories release

# Key files to read first
scripts/release.js
main.js
src/pages/index.html
package.json

# Verify current state (prints only failures)
git fetch; git status -sb; git log --oneline -5
for t in test/*.test.js; do (node "$t" >/dev/null 2>&1 || echo "FAIL $t") & done; wait
gh release list
curl -s -o /dev/null -w "%{http_code}\n" https://refactor--ambcalc.netlify.app/

# Next action
# Ask the user whether to release now and whether amb-lov/amb-shi are finished,
# then follow "Release Recipe" (amb-b1d).
```

## Session Closed
**Closed at:** 2026-12-25
**Commit:** the `session: electron-check-release-prep` commit that includes this note
**Session status:** Handed off to next session
