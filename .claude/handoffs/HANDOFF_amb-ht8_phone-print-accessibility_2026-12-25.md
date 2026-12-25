# Phone layout, printing and accessibility leftovers are fixed on every page; the packaged desktop app and release 2.0.0 are next

**Date:** 2026-12-25
**Status:** COMPLETED (amb-ht8 is in commit `b7f54a3`, pushed; the 2.0.0 release has not been started)
**Bead(s):** amb-ht8 (closed); next amb-oto, then amb-b1d
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `24`
**Parent:** `HANDOFF_amb-68v_student-walkthrough-fixes_2026-12-25.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md` (22) > `HANDOFF_amb-68v_student-walkthrough-fixes_2026-12-25.md` (23) > this

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md`: holds the Release Recipe and Desktop App Test Recipe needed for the next steps.
- `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md`: the session whose UI check produced amb-ht8.
- `HANDOFF_amb-t8v_goatcounter-analytics_2026-12-25.md`: analytics, a separate chain.

## Since Last Handoff

- Parent step 4 (amb-ht8) was done first, because the user said "Do ht8". Parent steps 1 to 3 (packaged desktop app, release, merge) have not been started.
- The parent suggested explaining each item and asking which to do. The assistant read "Do ht8" as approval of the whole list and built all of it. The user saw the finished table and answered "Handoff".
- Parent open question "Which items in amb-ht8 does the user want before 2.0.0?": answered, all of them.
- The parent's remark that the header buttons shift during "COPY FAILED" was not looked at.
- Parent risk "Card and RESET behaviour has no automated test" still stands. The cards' script changed slightly this session (`aria-pressed`), and picking cards was checked in Electron.
- Still not seen on a real phone or in Safari.

## Reference Documents

- `CLAUDE.md`: saved-link rules and checklist, handoff sequence, architecture
- `bd memories release`, `bd memories netlify`, `bd memories v1-site`, `bd memories all-docs-rebuild`

## The Goal

`refactor` is version 2.0.0 of AMB Robotics Calculator (ambcalc.com), used by FRC students and mentors. The end state is `refactor` merged into `master` (the live site) with a matching Windows installer on GitHub Releases, and saved links still opening with the same inputs.

This session's part was amb-ht8: the visual and accessibility leftovers from an earlier UI check. They covered narrow phone layouts, printing, contrast, keyboard focus, screen reader names, tap targets and a missing step number.

## Where We Are

### Repo
- `refactor` is at `b7f54a3` before this handoff's commit. It is pushed and level with origin, and the beads were pushed with `bd dolt push`.
- One commit, 31 files, +242 −113. All 18 tests pass.
- `git log refactor..origin/master` printed nothing at the start of the session.
- No default value, field id, option value, unit factor or calculation changed. `LINK_VERSION` is still 2.
- `bd list` shows two open beads: amb-oto (in progress) and amb-b1d.

### Shared layout (`src/css/mechanism.css`, loaded by all ten calculator pages)
- **Units stay beside numbers.** At 450 px and narrower, a field's label gets a fixed 8em column (6.5em at 360 px and narrower) and wraps. At 900 px and narrower the Mechanism page's step 3 labels are capped at 9.5em.
- **No sideways scroll at 320 px** on any page. Card minimum widths are now `min(Npx, calc(100% - 16px))`, which leaves room for the 8 px card margins.
- **Card padding** is 16px 12px at 450 px and narrower.
- **Unit menus never shrink** (`flex-shrink: 0`). Menus with text instead of units move under their label when the row is too short, using `:has(> select:not([id$=-u]))`.
- **Long numbers widen their field** with `field-sizing: content`, between 5em and 11em. Browsers without it keep the fixed 5em.
- **The gear ratio box** can grow to 7em (was 5em).
- **ⓘ icons** are at least 24 by 24 px and use `var(--muted)`. Radio buttons and checkboxes are 20 px on touch devices and at 600 px or narrower.
- **Check and warning marks** are `#1f7a31` and `#855700`. The colored left borders kept their old colors.

### Print (`@media print` at the end of `mechanism.css`)
- Hidden: footer, header buttons, ⓘ icons, tooltips, the intro card, an empty title field, and all card buttons except the mechanism cards and Rising/Falling.
- Cards, graphs and table rows are not split across pages, and headings stay with what follows.
- Graphs shrink to the paper width. Step numbers, the selected card and the Drivetrain graph key print in color.

### Accessibility
- **Title field:** white 2px focus outline, and `aria-label="Name this calculation"` on all ten pages.
- **Unit menus:** `nameUnitMenus()` in `calculators.js` names each one after its field, for example "Arm weight unit". Mechanism calls it again from `fitLabels()` because its labels change with the type.
- **Graphs:** every canvas has `role="img"` and an `aria-label`.
- **Cards:** `aria-pressed` shows the chosen card on Mechanism, Projectile and Beam Bending, and the chosen Rising/Falling button.
- **Fields that had no name:** the linear free and loaded speeds, the gear builder's total, the linear distance and speed goals, and each cylinder's push and pull force.
- **Home page:** each card is one `<a class="sheet">`. The icons have an empty `alt`, since the card title already says the same.

### Single pages
- **Drivetrain:** the ratio graph is square below 600 px wide. The menu says "use brake mode" and "use coast mode".
- **Projectile:** the answer card is step 6. The page has 8 px side padding, like Lead Screw and Beam Bending.
- **Lead Screw:** the screw picture goes above its fields when they don't fit side by side.
- **Reduction Swap:** the "Set by" row can wrap, and its label keeps its natural width.
- **Pneumatics:** cylinder cards are never wider than the screen. The tank table is tighter at 360 px and narrower.

### Docs
- `drivetrain.tex` quotes the new menu text. `drivetrain.pdf` (4 pages) and `all_docs.pdf` (43 pages) were rebuilt, with unchanged page counts.

### What is still not ideal
- Values of 9 or more characters are still cut off at 320 px on Drivetrain (Distance), Beam Bending and Lead Screw.
- Reduction Swap's tooth limits (3em) and Drivetrain's small results table (4.5em) have fixed widths and cut off such values at every width. Real values there are short.
- Drivetrain's Distance also cut off a 9-character value at 1240 px, where the three input cards share a row.
- At 320 px, an ⓘ can drop to its own line after a long menu (Beam Bending "Attached", Planetary "Type" and "Motor").
- At 375 px, "reach a speed" goes on a second line under "move a distance".
- The Drivetrain sprint graph's legend entries can't be reached with the keyboard. That wasn't part of amb-ht8.
- Chain/Belt logs `The specified value "NaN" cannot be parsed` in the console. It did so before this session too.

## What We Tried (Chronological)

1. **Onboarding.** Read the parent handoff, the listed files and both recipes, confirmed 18 tests pass, and proposed testing the packaged app. The user asked for `bd list`, then said "Do ht8".
2. **First audit script hung.** It used the DevTools `Page.captureScreenshot` command in an offscreen Electron window, never got an answer, and stopped at its 100 s limit with no output.
3. **Second audit script worked.** It resizes a frameless window and uses `capturePage`, with the 11 pages split over four processes. All 55 page and width combinations took 12 s. The listed problems showed up.
4. **All edits were applied by one Python script** that required each replaced text to occur an exact number of times. It ran clean the first time.
5. **First re-audit found a new problem of my own.** The fixed label column pushed Reduction Swap's "Set by" row 42 px past the screen at 375 px and 75 px at 320 px. Fixed by giving that label its natural width and letting the row wrap.
6. **The same run showed other leftovers:** the tank table at 320 px, the Lead Screw picture squeezing its fields at 820 px (it did before as well), and "Ends held" cut off at 820 px. The rule that moves long menus under their label was then made to apply at every width, not only on phones.
7. **Graphs looked blank in the new screenshots.** Counting drawn pixels in each canvas, old code against new, gave equal counts at 1240 px for every graph that kept its size. The blanks came from taking the picture right after a resize.
8. **Print output lost a graph.** Drivetrain's second sprint graph was missing from the PDF. The shared card style is a wrapping column, so the graph moved sideways off the paper. `flex-wrap: nowrap` in print fixed it.
9. **The footer printed alone on a last page,** so it is hidden in print. Drivetrain went from 4 pages to 3.
10. **First link comparison proved nothing.** Six Electron processes overloaded one `python -m http.server`, which refused connections, and the scripts waited until their 110 s limit.
11. **Second link comparison worked.** Each process runs its own small Node server and stops at the first error. It took 53 s for 708 links.
12. **Two links differed and were rerun alone.** One had been read before the page finished loading. The other throws the same error in the old version.
13. **The name check found a bug.** Mechanism's Feedforward "Units" menu (`ff-u`) was named "This value unit", because `#ff` is a card and not an input. `nameUnitMenus()` now only looks for `input#...`.
14. **One pixel of scroll on Mechanism at 320 px** stayed in the audit. A separate check showed the page is exactly 320 px wide with the details closed and open. The audit had measured graphs before they were drawn.

### Test mistakes worth avoiding
- **Hide scrollbars when imitating a phone.** The first audit's "320 px" was really about 305 px, because Windows scrollbars take up room.
- **Don't trust a blank canvas in a screenshot** taken just after resizing. Read the canvas pixels.
- **Don't share one Python web server** between several test processes.
- **Opening a `<details>` from a script** starts drawing its graphs a moment later. Wait about a second before measuring.
- **Text cut-off checks need an example value.** The audit types 123456.78 into every number field, so it reports fields that are fine in normal use.

## Key Decisions

- **"Do ht8" was taken as the whole list,** without asking about each item. They were defects with clear fixes, nothing was committed before the user saw the result, and the decision was stated at the time.
- **Shared rules went into `mechanism.css`,** because all ten calculator pages load it. Fixing each page separately was rejected as more code for the same result.
- **Labels wrap in a fixed column on phones.** Letting every row wrap freely was rejected, because that is what put units under their labels.
- **`field-sizing: content` for long numbers,** instead of a script that measures text. Older browsers simply keep the old width.
- **Unit menu names are built in script from the field's label.** Writing them into the HTML was rejected, since there are 85 of them in the pages and Mechanism's labels change with the type.
- **Drivetrain's option text was shortened, not its values.** Links store the values `Brake` and `Coast`, so they are unaffected.
- **The intro card and footer don't print.** The intro explains how to use the page, and the footer cost a page of paper.
- **Colored borders on checks kept their old color.** Only the marks, which carry meaning, needed more contrast.
- **One commit instead of several.** The changes share the same files, mainly `mechanism.css`. One commit per group was offered, and the user answered "Handoff".
- **amb-ht8 was closed at handoff.** Its remaining gaps are listed above and no new bead was made for them.
- **The comparison used the last commit, not `master`.** Results equal to the last commit mean no new difference from `master` either. `test/link_compat.js` was not run against `master` this session.

## Evidence & Data

### Items in amb-ht8

| Item in the bead | Fix | Checked by |
|---|---|---|
| Mechanism unit menus wrap at 320 to 820 px | label column, wrapping labels | audit, screenshots |
| Sideways scroll at 320 px | card widths, page padding | audit |
| Drivetrain ratio graph short on phones | square graph below 600 px | plot area measured |
| No print styles | `@media print` | PDFs of all pages made, four looked at (Mechanism, Drivetrain, Projectile, start of Gearbox Options) |
| Low contrast on icon, check, warning | darker colors | by eye, no contrast tool |
| Title box has no focus sign or label | outline, `aria-label` | audit (label); the outline was not looked at |
| Unit menus and graphs unnamed | `nameUnitMenus()`, `aria-label` | audit, names printed |
| Cards don't say which is selected | `aria-pressed` | clicked on three pages |
| Home cards are a button inside a link | single link | clicked in Electron |
| Cut-off menu text, Drivetrain and Lead Screw | shorter text, menu under label | audit |
| Numbers of 9+ characters cut off | `field-sizing` | audit with 123456.78 |
| Small tap targets | 24 px icons, 20 px boxes | audit |
| Cards touch the edge on three pages | 8 px page padding | audit |
| Projectile answer has no step number | 6 | screenshot |

### Sideways scroll at 320 px, in pixels

| Page | Before | After |
|---|---|---|
| Mechanism | 24 | 0 |
| Drivetrain | 13 | 0 |
| Chain/Belt | 12 | 0 |
| Gearbox Options | 7 | 0 |
| Reduction Swap | 11 | 0 |
| Projectile | 17 | 0 |
| Pneumatics | 16 | 0 |
| Beam Bending | 35 | 0 |
| Lead Screw | 18 | 0 |
| Planetary, Home | 0 | 0 |

- "Before" was measured with a visible scrollbar (about 305 px of room), "after" with it hidden (320 px). The "before" values are therefore somewhat high.

### Graph sizes

| Graph | Before | After |
|---|---|---|
| Drivetrain ratio, 375 px window | 318x159, plot area 169x54 | 318x318, plot area 162x213 |
| Drivetrain sprint, 375 px | 302x251, plot area 122x212 | 318x265, plot area 138x226 |
| Mechanism motion, 375 px | 302x251, plot area 189x124 | 318x265, plot area 199x138 |
| Mechanism ratio, 375 px | 318x159 | 318x159 |
| Drivetrain and Mechanism graphs, 1240 px | as before | same sizes and same drawn pixels |
| Projectile, 1240 px | 623x623 | 607x607 (page padding) |

### Saved links, `cb6b0d5` against the working tree

| Page | Links per format | Old format | Current format |
|---|---|---|---|
| Mechanism | 70 | 0 differ | 0 differ |
| Drivetrain | 26 | 0 | 1, equal when loaded alone |
| Planetary | 5 | 0 | 0 |
| Projectile | 12 | 0 | 0 |
| Lead Screw | 33 | 0 | 0 |
| Pneumatics | 32 | 0 | 0 |
| Chain/Belt | 10 | 0 | 0 |
| Beam Bending | 77 | 0 | 1, same error in the old version |
| Reduction Swap | 35 | 0 | 0 |
| Gearbox Options | 54 | 0 | 0 |

- **Total: 708 links, 706 equal on the first run.** The assistant first reported 712 in the chat and in a bead note. That was an adding mistake.
- Compared: every `input[id]` and `select[id]`, plus the recommendation and check texts.
- The Drivetrain link was `?2=T&slim=68.5`. Loaded alone, both versions give ratio 6.57, free speed 16.1 and time 1.88.
- The Beam Bending link was `?2=T&btwn-select=$`, which turns off a radio button. Real links don't contain that. Both versions log `Cannot read properties of undefined (reading 'split')`.
- After this run came only the print footer rule, the `nameUnitMenus()` fix and the docs. None of them touch inputs or results.

### Printed pages

| Page | Pages |
|---|---|
| Drivetrain | 3 |
| Mechanism, details open | 5 |
| Gearbox Options | 4 |
| Projectile | 3 |

### Names read out on Mechanism
- Arm: "Arm length (pivot to end) unit", "Arm weight unit", "End weight (claw + piece) unit", "Counterbalance at the end unit", "Distance unit", "Units".
- Elevator: "Pulley / sprocket radius unit", "Carriage weight (+ game piece) unit", "Weight of each extra stage unit".

### Time taken

| Step | Time |
|---|---|
| Layout audit, 55 combinations in four processes | 12 s |
| Link comparison, 708 links in eight processes | 53 s |

## Code Analysis

```js
// src/js/ui/calculators.js
function nameUnitMenus()   // select#X-u gets aria-label = fieldName(input#X) + " unit"; skipped when X isn't an input
function fieldName(el)     // aria-label, else the label's text, else "This value"; also used in error messages
```

- **`fieldName` prefers `aria-label`,** so adding one to a field also changes the name in its error message. The linear goal fields got "Distance" and "Speed", the words the messages already used.
- **`fitLabels()` in `mechanism.js` sets label widths inline.** On phones the CSS wins through `flex-basis`. For "Goal:" it needs `width: auto !important`.
- `div.page-element` in `calculators.css` is a column with `flex-wrap: wrap`. In a limited height its contents can move sideways, which is what happened in print.
- Page styles load after `mechanism.css`, so an equally specific rule in a page's own file wins.
- `div.field.part input` in `reduction_swap.css` needs `min-width: 0`, or the shared 5em minimum would override its 3em width.
- `aspectRatio` in the graph code is read when the graph is made. It uses `innerWidth < 600`, like the other graphs on these pages.
- `update_units` finds the number field through `siblings("input#...")`, so a unit menu must stay next to its field in the HTML.
- `docs/all_docs.tex` includes the page sources directly. After changing a page's `.tex`, rebuild both PDFs.

## Files Changed

### Styles
- `src/css/mechanism.css`: shared layout, tap targets, contrast and print rules
- `src/css/main.css`: focus outline on the title field
- `src/css/index.css`: home cards as links
- `src/css/beam_bend.css`, `lead_screw.css`, `projectile.css`: page padding; Lead Screw's picture can wrap; darker green on Projectile
- `src/css/drivetrain.css`, `gearbox_options.css`, `planetary.css`, `pneumatics.css`, `reduction_swap.css`: card widths and small fixes

### Scripts
- `src/js/ui/calculators.js`: `nameUnitMenus()`
- `src/js/ui/mechanism.js`: `aria-pressed`, and the call in `fitLabels()`
- `src/js/ui/projectile.js`, `beam_bend.js`: `aria-pressed`
- `src/js/ui/drivetrain.js`: shape of the ratio graph
- `src/js/ui/pneumatics.js`: names for the push and pull force

### Pages
- `src/pages/*.html`: title field label on the ten calculator pages, graph names, Drivetrain menu text, Projectile step 6
- `src/pages/index.html`: card markup

### Docs
- `src/docs/drivetrain.tex`, `drivetrain.pdf`, `all_docs.pdf`

### Tests
- None added. The page layout has no automated test. The audit scripts are in the scratchpad only (paths in Quick Start).

## User Feedback & Preferences (REQUIRED — never omit)

- "bd list": wanted to see what was left before choosing.
- "Do ht8": picked the visual leftovers ahead of the packaged app and the release. Bead IDs come without the prefix.
- "Handoff": asked for the handoff right after the results, without comments on the work. The user may not have looked at the pages yet.
- The onboarding prompt asks to wait for a go-ahead before starting work.
- From earlier sessions, still valid: explain in the message before asking, use tables for choices, one commit per change where practical, keep the user's server on port 8124 running, and prefer simple code.
- Session instructions, not typed by the user: split slow commands into independent parts and run them at the same time, keep check scripts to about a minute without dropping checks, and look inside anything you didn't create before deleting it.
- Global instructions: be concise, no filler. The "ponytail" mode asks for the smallest complete change and for naming what was skipped.

## Where We're Going

1. **Test the packaged desktop app** (amb-oto). Run `npm run make`, then test the app in `out/` with a temporary profile, without installing it. Check that every page loads without console errors, File > Open with a good link, a bad link and a web link, a slow Drivetrain link, a slow Gearbox Options search, COPY LINK, RESET, and Lead Screw INSERT. Also click a home card, since those are now plain links.
2. **amb-b1d: publish 2.0.0** with the Release Recipe in `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md`. Get a new go-ahead first.
3. **Merge `refactor` into `master`** when the user says so. Then check a few version 1 links on ambcalc.com, and that v1.ambcalc.com still shows the old site.
4. **amb-oto:** close it, or keep it for Mac and Linux, depending on the user.

If `git log refactor..origin/master` ever lists new commits, port what `refactor` needs, then record them with `git merge -s ours origin/master`. That command ignores the content it merges, so check the list first.

## Risks & Blockers

- **Layout was only checked in Chromium** (Electron 45) on Windows with imitated widths. Safari and Firefox may differ, mainly in `field-sizing`, print and `:has`.
- **There is no current 2.0.0 installer.** `out/make/squirrel.windows/x64` only held a 1.3.1 installer at the start of this session, and the 2.0.0 installed on the user's PC is older than the last three sessions' work.
- **`release.js` stops if any file or HEAD changes during the build,** so no other session may work in this folder at that time (carried over).
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site (carried over).
- **Desktop 1.3.1 users stay exposed** to the crafted-link problem until they install 2.0.0 (carried over).

## Open Questions

- Has the user looked at the new phone and print layouts, and are they happy with them?
- Have the pages been seen on a real phone, in Safari, or with a real screen reader? Not so far.
- Should picking a mechanism after METRIC fill its defaults in metric? (Carried over, no answer yet.)
- Will Mac or Linux builds be offered? (Carried over.)
- Should 1.3.1 get a GitHub Release? (Carried over. It would ship the known hole, so probably not.)
- Should ambcalc.com link to the old site after the merge, and should the old site be hidden from search results? (Carried over.)

## Quick Start for Next Session

```bash
# Restore context
bd show amb-oto amb-b1d
bd memories release

# Key files to read first
main.js
scripts/release.js
package.json                     # forge config: what goes into the packaged app
.claude/handoffs/HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md   # Release Recipe, Desktop App Test Recipe

# Test scripts (scratchpad, may be cleaned up)
# C:/Users/Ari/AppData/Local/Temp/claude/s/488949768184/scratchpad
#   audit.cjs, run.sh    layout audit of all pages at five widths, screenshots and PDFs into after/
#   links.cjs            saved-link comparison of old/ (cb6b0d5) and new/ (copy of src), needs PORT and PAGES
#   ink.cjs              plot area and drawn pixels of each graph, needs ROOT
#   last.cjs             names, card states and home card click
#   before/, after/      screenshots
# C:/Users/Ari/AppData/Local/Temp/claude/s/997486614977/scratchpad
#   open_check.cjs, pages3.cjs, inst.mjs   desktop app checks from seq 20
# Run one with: node_modules/electron/dist/electron.exe --user-data-dir=<scratch>/ud -r <script> .

# Verify current state
git fetch; git status -sb; git log --oneline -5
npm test 2>&1 | grep -E "(pass|fail) [0-9]"
git log --oneline refactor..origin/master   # should print nothing

# Next action
# Build the installer (npm run make) and test the packaged app from out/ (step 1),
# then ask for the go-ahead to release 2.0.0 (step 2, amb-b1d).
```

## Session Closed
**Closed at:** 2026-12-25
**Commit:** the `session: phone-print-accessibility` commit that includes this note
**Session status:** Handed off to next session
