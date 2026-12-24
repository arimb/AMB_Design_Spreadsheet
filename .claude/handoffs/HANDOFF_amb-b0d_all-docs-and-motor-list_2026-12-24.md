# ALL DOCS rebuilt as one document; motor list checked against the 2026 legal list and specs corrected

**Date:** 2026-12-24
**Status:** COMPLETED (commits 5e0286e and 643ff6c on origin/refactor; beads dolt-pushed)
**Bead(s):** amb-uqd.13 (closed), amb-uqd (epic, closed), amb-b0d (closed)
**Epic:** docs epic amb-uqd; umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `17`
**Parent:** `HANDOFF_amb-mj7.6_planetary-refactor_2026-12-23.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` > `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md` > `HANDOFF_amb-mj7.1_beam-bend-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.4_lead-screw-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.6_planetary-refactor_2026-12-23.md` > this

---

## Related Handoffs

- `HANDOFF_amb-mj7.5_motor-curves-removal-gh-releases_2026-12-24.md`: Motor Curves removal and GitHub Releases, a separate work stream in the same tree. It covers amb-b1d, which blocks merging `refactor` into `master`.

## Since Last Handoff

- The parent's step 2 (amb-uqd.13, one ALL DOCS document) is done, and with it the whole docs epic amb-uqd.
- The parent's step 1 (amb-bgh, the user's check of Planetary) is closed. It was not worked on in this session.
- Unplanned: the user took amb-b0d ("check motor list", filed 2026-12-23 with no description).
- One Planetary number changed as a result. The PlanetaryX 125:1 margin with a Kraken X60 at 120 A went from 1.09 to 1.098. It is still under the 1.1 pass mark.
- The parent's steps 3-6 (amb-mj7.14, amb-mj7.12, amb-lb6, amb-lov) are untouched and still open.

## Reference Documents

- `CLAUDE.md`: project rules. Its "Saved links" section governs any change to a default, id, option or calculation.
- FIRST 2026 game manual: https://firstfrc.blob.core.windows.net/frc2026/Manual/2026GameManual.pdf (version TU22 was read; R501, Table 8-1, pages 92-93).

## The Goal

AMB Robotics Calculator is a static site of FRC design calculators. The `refactor` branch rebuilds every page and its docs, and will be merged into `master` for the 2.0.0 release.

This session had two aims:

1. Make the ALL DOCS PDF read as one document with a title page and table of contents.
2. Make the motor list match the 2026 legal motors, with specs checked against published sources.

Saved links must keep opening. Results may only change where a calculation error is fixed on purpose, and the commit message must name it.

## Where We Are

### Docs
- `src/docs/all_docs.tex` is now a real document: a title page (logo, "AMB Robotics Calculator", "Documentation", build date), a one-page linked contents list and all 10 calculators.
- It `\input`s each `docs/<page>.tex` directly. The `docmute` package skips each file's preamble.
- `\calculator{title}{file}` starts each calculator on a new page, adds it to the contents and restarts equation numbers at 1.
- `\section` is redefined after `\tableofcontents`, so every `\section*` in the docs is listed in the contents.
- Output: 42 pages (title, contents, 40 content pages), 911,483 bytes. The old merged PDF had 40 pages and 1,332,495 bytes.
- Printed page numbers match the PDF viewer's.
- `chain_belt.pdf` and `pneumatics.pdf` were stale: their `.tex` files had been edited after the last build. Both were rebuilt.
- The individual docs' `.tex` sources were not changed.

### Motors
- `src/ref/motors.json` has 30 motors: the released 29 plus HD Hex.
- HD Hex added: 6000 rpm, 0.105 Nm, 0.4 A free, 8.5 A stall.
- Dynamo is still in the file but hidden from the menus. Links that use it still open.
- "Minion FOC" is now "Minion Adv Hall". Links with the old name are rewritten before the page reads them.
- Free currents were corrected on the four Kraken entries, both Minion entries and the Johnson Motor.
- NeveRest uses AndyMark's published specs.
- NEO 1.1 uses REV's theoretical specs, identical to NEO 2.0.
- All links, old ones included, compute with the current specs. No old-spec table ships with the site.
- Playing with Fusion Venom (legal in 2026) was not added. The user was told and did not ask for it.
- All 12 test files pass, checked with real exit codes.

### Servers
- The user's dev server runs detached on port 8124, serving the repo root. It was started this session as PID 15472. Leave it running.
- The temporary comparison server on 8125 was stopped and its junctions removed.

## What We Tried (Chronological)

1. **Start the server.** Followed the `detached-dev-server` memory: `Start-Process python ... 8124`, outside the sandbox. The mechanism page returned 200.
2. **One document through docmute.** All ten docs share one preamble (two variants, which differ only by the `\blfootnote` macro), and no `\label` is used twice. So the sources could be included directly instead of merging PDFs. It built on the first try with 43 pages.
3. **Page numbers.** `titlepage` restarts the page counter at 1, which put the printed numbers one off. Fixed with `\setcounter{page}{2}` after it.
4. **Contents spilled onto a second page** by one calculator (Planetary). Fixed with `\small` and `\linespread{0.92}` around `\tableofcontents`.
5. **Comparing with the old all_docs.pdf failed.** Text differed on 36 of 40 pages, and the page images had different sizes (510x660 against 497x702 at 60 dpi). The old merge had shrunk A4 pages onto letter paper. That comparison can't work.
6. **Comparing with the individual PDFs worked.** 38 of 40 pages matched. The other two led to the stale Chain/Belt and Pneumatics PDFs. After rebuilding those, every page matched, ignoring the page number area.
7. **Reading the legal motors.** `pdftotext -layout` scrambles the columns of Table 8-1. Rendering page 92 as an image made it readable.
8. **Collecting specs.** `curl` worked for REV docs, WCP docs, WPILib, ReCalc, CTR's motor lab, FIRST's old motor sheets and Playing with Fusion. AndyMark, VEX, Thrifty Bot and the CTR store returned 403, so their numbers come from search results or other sites.
9. **CTR's dyno table** is drawn by a script. Its data is at https://motors.ctr-electronics.com/assets/motor_data/motors.json.
10. **First edit attempt hung.** The command began with a stray `cat > /dev/null`, which waited for input until the 120 s timeout. Nothing had been changed. Stopped and rerun without it.
11. **Keeping old specs for old links (reverted).** The new free currents moved 11 of the 85 recorded old Ratio-page links. A `LEGACY_MOTORS` table in `mechanism_legacy.js` kept their ratios. The user then said "use the new specs even for old links", so the table was removed. The old Kraken X60 and NEO 1.1 specs now live only in the test.
12. **Browser comparison.** Old site, last commit and working copy were compared with `test/link_compat.js`. Results are under Evidence. It was run before the table in item 11 was removed and before the NEO 1.1 change, and was not repeated.
13. **NEO 1.1 recommendations changed twice.** First: 2.6 Nm and 105 A for both NEOs. That was withdrawn after comparing three data sets, in favour of CTR's numbers. The user chose REV's theoretical numbers for both.
14. **False test passes.** Several runs printed `$(basename $t) $?`, which reports `basename`'s exit code. A real failure in `planetary_math.test.js` was hidden until the exit code was saved first (`r=$?`). The failure was the expected 1.09 margin, now 1.098.

## Key Decisions

- **Include the sources instead of merging PDFs.** This gives linked contents, continuous page numbers and A4 pages. Rejected: `pdfpages` with a hand-written contents list, which would need page numbers kept by hand.
- **Calculators are not numbered in the contents.** Reduction Swap's own headings are numbered "1. Current reduction" and so on, so chapter numbers would confuse.
- **Equations restart at 1 in each calculator,** as in the individual PDFs. `\theHequation` includes the calculator number, so link targets stay unique.
- **Retired motors stay in `motors.json` and are hidden** through `RETIRED_MOTORS`, so old links work. Deleting the entry would have broken them.
- **Renames happen in one place,** at the top of `calculators.js`, which loads before every page's own script. Rejected: mapping the name separately on each page.
- **Free currents come from CTR's data.** CTR doesn't list free current, so it was worked out as stall current minus stall torque divided by kT. ReCalc's values agree. WCP publishes 2 A for the X60 and 3 A for the X44.
- **NEO 1.1 and 2.0 both use REV's theoretical numbers.** The user decided this after being told CTR measured differently.
- **Old links use the new specs.** The user decided this. The commit message names it as a deliberate calculation change, as `CLAUDE.md` requires.
- **NEO Vortex was left on REV's published specs.** CTR's higher numbers were offered and not taken up.

## Evidence & Data

### Spec changes, released list to now

Order in `motors.json`: free speed (rpm), stall torque (Nm), free current (A), stall current (A).

| Motor | Before | Now | Source |
|---|---|---|---|
| Kraken X60 | 6065, 7.16, 2, 374.4 | 6065, 7.16, 2.8, 374.4 | CTR |
| Kraken X60 FOC | 5785, 9.36, 2, 476.1 | 5785, 9.36, 3.5, 476.1 | CTR |
| Kraken X44 | 7758, 4.11, 1.4, 279.1 | 7758, 4.11, 3.2, 279.1 | CTR |
| Kraken X44 FOC | 7368, 5.01, 1.4, 329.2 | 7368, 5.01, 3.2, 329.2 | CTR |
| Minion | 7704, 3.17, 4, 211.6 | 7704, 3.17, 2.2, 211.6 | CTR |
| Minion FOC, now Minion Adv Hall | 7644, 3.2, 4, 207.2 | 7644, 3.2, 2.4, 207.2 | CTR |
| Johnson Motor | 410, 4.4, 0, 26 | 410, 4.4, 2, 26 | retailer listing |
| NeveRest | 5480, 0.173, 0.4, 9.8 | 6000, 0.062, 0.4, 11.5 | AndyMark |
| NEO 1.1 | 5676, 2.6, 1.8, 105 | 5676, 3.75, 1.8, 150 | REV theoretical |
| HD Hex | not listed | 6000, 0.105, 0.4, 8.5 | REV |

### CTR motor lab data

| Motor | Stall torque (Nm) | Stall current (A) | Free speed (rpm) | kT (mNm/A) | Updated |
|---|---|---|---|---|---|
| Kraken X60 | 7.157 | 374.4 | 6065 | 19.26 | 01/08/2024 |
| Kraken X60 FOC | 9.362 | 476.1 | 5785 | 19.81 | 01/08/2024 |
| Kraken X44 | 4.113 | 279.1 | 7758 | 14.91 | 09/26/2025 |
| Kraken X44 FOC | 5.011 | 329.2 | 7368 | 15.37 | 09/26/2025 |
| Minion | 3.173 | 211.6 | 7704 | 15.15 | 9/12/2025 |
| Minion (Adv Hall) | 3.201 | 207.2 | 7644 | 15.63 | 9/12/2025 |
| Vortex | 5.957 | 391.1 | 6826 | 15.45 | 01/08/2024 |
| NEO 1.1 | 4.201 | 216.3 | 5907 | 19.59 | 01/08/2024 |

### NEO 1.1: four sets of numbers

| Source | Free speed (rpm) | Stall torque (Nm) | Stall current (A) | Torque at 40 A (Nm) |
|---|---|---|---|---|
| REV datasheet, empirical (the app before) | 5676 | 2.6 | 105 | 0.96 |
| REV datasheet, theoretical (the app now) | 5676 | 3.75 | 150 | 0.97 |
| REV comparison page | 5820 | 3.0 | 160 | 0.72 |
| CTR motor lab | 5907 | 4.20 | 216 | 0.75 |

- The empirical and theoretical sets both imply about 0.025 Nm per amp. A motor with REV's stated 473 Kv can make at most about 0.020.
- So both NEOs probably show about 30% too much torque at 40 A compared with CTR's tests. The user knows this.

### 2026 legal motors against the app

| Table 8-1 entry | App entry |
|---|---|
| AndyMark 9015, NeveRest, RedLine, Snow Blower | present |
| AndyMark PG (am-2161, am-2194) | covered by "AM 775", which is am-2194's motor |
| Banebots RS775, RS550 | present |
| CIM, Mini-CIM, BAG, RS775 Pro | present |
| CTR Minion, Falcon 500 | present |
| KOP automotive: Denso throttle and window, Bosch, Johnson | present; one window entry for three Denso parts |
| Playing with Fusion Venom | missing |
| REV HD Hex | added this session |
| REV NEO, NEO 550, Vortex | present |
| Thrifty Bot Pulsar 775 | present |
| WCP Kraken X44, X60 | present |
| not in the table | Dynamo, now hidden |

### Other spec conflicts found and left alone

| Motor | App | Other source |
|---|---|---|
| NEO Vortex | 3.6 Nm, 211 A (REV) | 5.96 Nm, 391 A (CTR) |
| AM 775 | 5800 rpm, 0.28 Nm, 1.6 A, 18 A | FIRST 2017: 5700 rpm, 35 oz-in, 0.6 A, 22 A |
| AM 9015 | 14270 rpm, 0.36 Nm, 71 A | FIRST 2017: 16000 rpm, 60.64 oz-in, 63.8 A |
| BAG | 13180 rpm, 0.43 Nm, 53 A | FIRST 2017: 14000 rpm, 56.64 oz-in, 41 A |
| Window Motor | 90 rpm, 9.24 Nm (Denso 5-163800-RC1) | Denso 262100-3030 and -3040: 84 rpm, 1501 oz-in |
| Redline | 3.8 A free current | not confirmed by any source found |

Venom, for whoever adds it: 5400 rpm, 1.9 A free, 337 W peak. No stall specs were found. The power implies about 2.4 Nm.

### Motor links opened in the browser (before the old-spec table was removed)

| Page | Links tried | Result |
|---|---|---|
| Mechanism, Drivetrain | version 2 links to Dynamo, Minion FOC, HD Hex, NeveRest | right motor and specs, no errors |
| Planetary | the same four | right motor selected, no errors |
| Mechanism | version 1 link, Minion FOC with ratio 15 | opens as Minion Adv Hall, ratio 15 |
| Drivetrain | version 1 link, Dynamo | opens as Dynamo |

In the Mechanism menu, Dynamo's option had `display: none` and every other motor was visible.

### Spec sources

- CTR motor lab: https://motors.ctr-electronics.com/dyno/dynometer-testing/
- REV NEO datasheet (empirical and theoretical): https://www.revrobotics.com/content/docs/REV-21-1650-DS.pdf
- REV NEO 2.0: https://docs.revrobotics.com/brushless/neo/2.0
- REV motor comparison: https://docs.revrobotics.com/brushless/neo/compare
- REV HD Hex: https://docs.revrobotics.com/duo-build/motion/motors/hd-hex-motor
- WCP Kraken X60 and X44: "motor-performance" pages under https://docs.wcproducts.com/welcome/electronics
- AndyMark NeveRest: https://andymark.com/products/neverest-series-motor-only
- FIRST 2017 motor sheet: https://firstfrc.blob.core.windows.net/frc2017/2017-motor-information.pdf
- Dynamo's removal: https://community.firstinspires.org/2025-robot-rules-preview-for-2026
- Venom: https://www.playingwithfusion.com/productview.php?pdid=99
- ReCalc's motor table: https://github.com/tervay/recalc (`app/lib/models/Motor.ts`)

### Rerunning the comparison

- `link_compat.js` compares `/old/` with `/new/`. To isolate one change, export the last commit with `git archive HEAD src` into a `head/` folder beside them, and replace `/old/` with `/head/` in the script text before running it.
- Return only field values from the Chrome tool. It blocks output that contains URLs with query strings.

### Old-link comparison (default motor Kraken X60)

| Comparison | Page | What differed |
|---|---|---|
| Last commit to working copy | mechanism | `mot_if` 2 to 2.8, `current` (24.5 to 25.6), `eff` (79 to 76.5), `st_load` once |
| Last commit to working copy | drivetrain | `mot_if`, `push_current` (85.7 to 86.4), `min_volt` twice, `sprint_time` once (1.66 to 1.67) |
| Old site to working copy | drivetrain | also `sprint_time` (2.6 to 1.95), from the earlier refactor |
| Old site to working copy | startup | `tmax`, `maxI`, `min-ratio`, `max-ratio`, from the earlier refactor |

No page errors in any run. The startup page was compared only with the old site.

### Ratios that move in old links with the new specs

- 11 of the 85 recorded links moved with the Kraken change: 88.23 to 112.33, 6.33 to 6.41, 172.58 to 178.49, 49.31 to 55.47, 12.19 to 10.43, 0.64 to 0.66, 6.15 to 6.23, 5.84 to 5.91, 0.7 to 0.76, 496.25 to 502.86 and 5.21 to 5.26.
- One more moved with the NEO 1.1 change: 24.63 to 17.13.
- A NeveRest link with load 1 and current 5 went from 1.48 to 4.89.
- Only old links that set the ratio indirectly are affected. Links that saved a ratio keep it.

## Code Analysis

- `src/js/ui/calculators.js`:
  - `RETIRED_MOTORS = ["Dynamo"]`: names to hide from the menus.
  - `motorOption(name)`: returns the `<option>`, with `hidden` set for retired motors. Mechanism, Drivetrain and Planetary all use it.
  - `RENAMED_MOTORS = { "Minion FOC": "Minion Adv Hall" }`: applied to the URL as the script loads, keeping the hash.
- `legacyRatio(params, motors)` in `src/js/math/mechanism_legacy.js` is unchanged from the last release of the branch. It takes the motor list as an argument, which lets the test pass the old specs.
- `motorTorque([, stallTorque, freeCurrent, stallCurrent], ilim)` in `planetary_math.js` goes slightly negative below the free current. The page shows a message in that case.
- The first key in `motors.json` (Kraken X60) is the default motor on Mechanism and Drivetrain, and in `legacyRatio`. Don't put another motor before it.
- Old links that list motor specs after the motor open as Custom with those specs (`applyLegacyMotorSpecs`), so spec corrections don't reach them.

## Files Changed

### Docs (5e0286e)
- `src/docs/all_docs.tex`: rewritten as one document
- `src/docs/all_docs.pdf`: rebuilt
- `src/docs/chain_belt.pdf`, `src/docs/pneumatics.pdf`: rebuilt from their current sources

### Source code (643ff6c)
- `src/ref/motors.json`: specs, HD Hex, the Minion rename
- `src/js/ui/calculators.js`: retired and renamed motors
- `src/js/ui/drivetrain.js`, `src/js/ui/mechanism.js`, `src/js/ui/planetary.js`: use `motorOption`

### Tests (643ff6c)
- `test/mechanism_legacy.test.js`: carries the old Kraken X60 and NEO 1.1 specs its expected ratios were recorded with
- `test/planetary_math.test.js`: zero torque checked at the listed free current; PlanetaryX margin 1.098, plus a check that it is under the pass mark

## User Feedback & Preferences (REQUIRED — never omit)

- "take udq.13" and "take b0d": short bead names. Look them up and start.
- "close the epic": said once amb-uqd's last task was done.
- For amb-b0d: "read the legal motors list", "check for any missing or extra", "find specs for each and double check this program".
- "add REV HD Hex and hide Dynamo", "update free currents and name", "update neverest specs". Venom was offered in the same list and not picked.
- "explain the difference in the neo 1.1 and 2.0 specs": wants the reason behind the numbers, not only a change.
- "use the new specs even for old links": for spec corrections, correct values matter more than keeping an old link's ratio.
- "where is the 1.1 testing data from?": checks sources before deciding.
- "use the theoretical numbers for both 1.1 and 2.0": final. Don't raise it again without new data.
- Global preference: be concise, with no filler.
- A system message asked three times for slow commands to finish sooner. Run the tests in parallel.

## Where We're Going

1. **amb-b1d (P1):** publish the 2.0.0 GitHub Release before merging `refactor` into `master`. Start from `HANDOFF_amb-mj7.5_motor-curves-removal-gh-releases_2026-12-24.md`.
2. **amb-mj7.14 (P3):** carbon steel shear modulus from 70 to about 79-80 GPa, mapping the old option value `[206,70,7.84]` on load.
3. **amb-mj7.12 (P3):** Pneumatics' pressure drop divides by 120-psi-equivalent storage. With .14 it is all that keeps epic amb-mj7 open.
4. **amb-oto (P3):** check the Electron build. **amb-iem (P3):** stop Netlify branch deploys for beads pushes.
5. **amb-lb6 (P3):** the 8 px overflow of the shared header and footer. **amb-gsa (P3):** home page spacing.
6. **amb-lov (P2 epic):** input sanitizing.
7. Later: amb-u0q (serve v1 at v1.ambcalc.com) and amb-t8v (analytics).

## Risks & Blockers

- Building `all_docs.tex` needs the `docmute` package. MiKTeX installed it on this PC during the session, along with `tocloft`, which is not used.
- A package or macro added to a doc's preamble must also be added to `all_docs.tex`, or that build fails.
- After changing any doc, rebuild both its own PDF and `all_docs.pdf`. Two PDFs had gone stale this way.
- The links inside the new PDF were not clicked. The build reported no undefined or duplicate targets.
- The browser comparison was not repeated after the last two spec decisions (see item 12 of What We Tried). The tests were.
- `git worktree list` still shows `master` checked out in another session's scratchpad (`...\228409947896\scratchpad\lc\old`). It was reused for the comparison and left in place.
- Several sessions work in this same tree. Check `git status` before `git add -A`.

## Open Questions

- Should Venom be added? It is legal, but its stall specs would be estimates.
- Should the Vortex move to CTR's numbers, like the Krakens and Minion? Offered and not answered directly; it stays on REV's.
- What is the Redline's real free current? The app's 3.8 A is unconfirmed.
- From earlier handoffs: which G for carbon steel, and should old links move to it (amb-mj7.14)?

## Quick Start for Next Session

```bash
# Restore context
bd ready
bd show amb-b1d

# Reference docs
# CLAUDE.md ("Saved links" before any calculator change)

# Key files to read first
# src/ref/motors.json
# src/js/ui/calculators.js
# src/docs/all_docs.tex
# .claude/handoffs/HANDOFF_amb-mj7.5_motor-curves-removal-gh-releases_2026-12-24.md

# Verify current state: every line must say exit=0
for t in test/*.test.js; do (node $t </dev/null >/dev/null 2>&1; r=$?; echo "$t exit=$r") & done; wait

# Local pages (server already running, detached)
# http://localhost:8124/src/pages/mechanism.html

# Next action
# Ask the user whether to start on amb-b1d, the only P1 and the blocker for merging refactor into master
```

## Session Closed
**Closed at:** 2026-12-24
**Commit:** the `session: all-docs-and-motor-list` commit that includes this note
**Session status:** Handed off to next session
