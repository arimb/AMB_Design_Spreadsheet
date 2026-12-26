# The docs share one style (amb-r2f closed), show the version instead of a date, and rebuild with `npm run docs`; only publishing 2.0.0 is left

**Date:** 2026-12-26
**Status:** COMPLETED (amb-r2f closed, everything pushed)
**Bead(s):** amb-r2f (closed); amb-b1d (publish 2.0.0, P4) is the only open bead
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `29`
**Parent:** `HANDOFF_amb-6a0_docs-review-closed_2026-12-26.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md` (22) > `HANDOFF_amb-68v_student-walkthrough-fixes_2026-12-25.md` (23) > `HANDOFF_amb-ht8_phone-print-accessibility_2026-12-25.md` (24) > `HANDOFF_amb-oto_packaged-app-fresh-install_2026-12-25.md` (25) > `HANDOFF_amb-cep_intake-simplify-checks-order_2026-12-25.md` (26) > `HANDOFF_amb-6a0_docs-physics-only_2026-12-26.md` (27) > `HANDOFF_amb-6a0_docs-review-closed_2026-12-26.md` (28) > this

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (seq 20): holds the Release Recipe for amb-b1d (its line 194).

## Since Last Handoff

- Parent step 1 (amb-r2f, docs styling): done. A style was proposed in eight points, the user approved all eight, and they are applied and pushed.
- Parent step 2 (publish 2.0.0): not started, still needs a new go-ahead. The user has now written a release post for it.
- Parent step 3 (merge into `master`): not started.
- Parent step 4 (22 leftover review rows): not picked up, as intended.
- New, not in the parent's plan: checking the docs for default values, the `npm run docs` build script, and the version number on every doc.
- The parent's risk "stale PDFs" is smaller now: one command rebuilds all eleven in about 15 seconds.
- The parent's risk "`\\` after a list breaks the build" is mostly gone: the docs no longer use `\\` for spacing.

## Reference Documents

- `CLAUDE.md`: saved-link rules, handoff sequence, architecture.
- `bd memories all-docs-rebuild`: how the PDFs are built, and the docs style in one paragraph.
- `docs/release-post-v2.0.md`: the user's draft announcement for 2.0, with four screenshots in `docs/release-post-v2.0/`. Untracked on purpose: don't commit it.

## The Goal

The `refactor` branch is the 2.0 rewrite of the AMB calculator site for FRC students and mentors. Behind each page's DOCS button is a PDF that explains the physics, and ALL DOCS opens them as one document. This session finished the docs: no lists of default values in Drivetrain and Mechanism, one look and one set of symbols across all ten, a version number under every title, and a single command to rebuild them. What remains is publishing the 2.0.0 GitHub Release and merging `refactor` into `master`.

## Where We Are

**Docs content**
- `drivetrain.tex`: the 19 default values in "Using the Calculator" are gone. The steps mostly just name each field. The sentence "Every field starts at a typical FRC value" is gone too; it was wrong for the voltage ramp, which starts blank.
- `mechanism.tex`: the user removed its default values (40 A, 12 V, 90%, and the preset numbers) in their editor.
- `pneumatics.tex`: the user changed "default 0 and 160 s" to "default all match, 0-160 s" and kept the other defaults.
- `chain_belt.tex`, `gearbox_options.tex` and `reduction_swap.tex` still mention defaults. I offered twice to treat them the same way; the user did not answer that.

**Docs style (amb-r2f)**
- Every doc starts its instructions with "Using the Calculator". Headings are `\section*` in Title Case.
- `chain_belt.tex` has real section headings now, so "Using the Calculator" and "The Math" show in the contents of `all_docs.pdf`.
- `reduction_swap.tex`: "Current reduction", "New ratio" and "Parts to try (teeth)" are numbered steps under "Using the Calculator"; "Finding Pairs" stays a section.
- Motor symbols are the same everywhere: k_T, k_e, T_motor, V_spec.
- Page field names are bold everywhere (Drivetrain used italics).
- "Therefore" is `\implies` everywhere (Lead Screw used `\quad\Rightarrow\quad`).
- No `\\` for spacing after text or equations. A blank line starts a paragraph and gives a 4 pt gap.
- Inline math is written `$ x $` everywhere, except exponents attached to text, such as `in$^3$`.
- `src/docs/preamble.tex` is new: packages, link colors, paragraph spacing and `\blfootnote`, shared by all ten docs and `all_docs.tex`.

**Version and date**
- `src/docs/version.tex` is new: it holds `v2.0.0`. The build script writes it from `package.json`.
- Under each title: "AMB Calculator v2.0.0". The title page of `all_docs.pdf` shows "v2.0.0" instead of "Updated <date>".

**Scripts**
- `scripts/build_docs.js` is new, run with `npm run docs`.
- `scripts/release.js` stops if `version.tex` doesn't match `package.json`. Only its syntax was checked (`node --check`); it has not been run.

**State**
- `refactor` equals `origin/refactor` at `394f241` before this handoff's commit.
- All 14 files in `test/` pass, run after the last docs commit. No page, calculation, field or link code changed this session.
- Beads were pushed with `bd dolt push`: 96 issues, 95 closed, 1 open.
- The local server still runs detached on port 8124 (process 24052).

## What We Tried (Chronological)

1. **Checked the docs for default values.** Searched the `.tex` files, then compared each stated default with the page HTML and the scripts behind it. Every one was correct. Eight places had them, all in the instructions sections.
2. **Replaced Drivetrain's defaults with short descriptions,** as asked, taken from the page's own info icons. Built it and looked at page 1.
3. **The user changed their mind** ("remove the descriptions"). Took out everything I had added, and kept the notes that were there before: "all drive motors, not swerve steering motors", "the share of the weight on powered wheels", "battery plus wiring", and the blank current limit rule.
4. **Wrote the build script.** First version used a random temp folder (`mkdtemp`) and a fixed `SOURCE_DATE_EPOCH`. All eleven built in 16 seconds, but two runs gave different files.
5. **Tested a broken doc.** A temporary `zz_test.tex` with an undefined command gave "FAIL zz_test: zz_test.tex:1: Undefined control sequence.", exit code 1, the other PDFs still built, and a warning that it has no `\calculator` line.
6. **Switched to a fixed temp folder** (`amb-docs-build`), because the path seemed to end up in the PDF's ID. Every build then failed with "latexmk stopped with code 2": latexmk does not create nested folders. The existing PDFs were left alone, as designed.
7. **Added `fs.mkdirSync(tmp)`.** Two runs in a row now give identical files, which confirms the path was the cause.
8. **Replaced the date with the version.** `\input{version}` sits in the body of each doc, so docmute reads it inside `all_docs.tex` as well.
9. **Measured the style differences** for amb-r2f: headings, symbols, spacing, math delimiters, and the preambles.
10. **The user interrupted** before the proposal: "commit docs first, then take r2f". Committed `7d396e6`, then proposed the style.
11. **Applied all eight points with one Python script** that asserts each replacement matches the expected number of times. It built on the first run.
12. **First layout: a 6 pt paragraph gap.** Chain/Belt and Planetary each spilled onto a third page, and `all_docs.pdf` grew from 41 to 43 pages.
13. **Second layout: a 4 pt gap, and the Chain/Belt diagram at 75% of the text width instead of 90%.** Both fit on two pages again, Gearbox Options dropped from 3 to 2, and `all_docs.pdf` went to 40.
14. **Checked the wording** by comparing each source word by word with its version before the restyle. Only the approved changes showed up, plus one added phrase (see Key Decisions).
15. **Checked every page** of the ten PDFs as small images.
16. **Committed, pushed, closed amb-r2f.**
17. **Committed the user's release post by mistake** (`git add -A` in the handoff sequence). The user removed that commit and the first handoff commit from the branch, here and on GitHub, and asked for the handoff only.

## Key Decisions

- **Defaults were removed, not kept in sync.** The pages already show them, and docs that list them go stale when a default changes.
- **6.75 V brownout was removed from the Drivetrain steps** together with the descriptions, because it was a default. The page's info icon still says it is the Systemcore and roboRIO 2 value.
- **`all_docs.tex` is not generated.** It reads the page sources directly, so the script only builds it, and warns when a doc has no `\calculator` line. Rejected: generating the list, because the order and the contents titles are chosen by hand.
- **The script always builds everything.** At about 15 seconds, picking only the changed docs isn't worth the extra logic.
- **No automatic run on save or commit.** The user asked for a script; I told them it has to be run by hand.
- **The version comes from `package.json`,** the same source as the page footers (`scripts/stamp_version.js`).
- **`release.js` checks the docs version.** Not asked for, and I said so. Rejected: letting `stamp_version.js` write `version.tex`, because it would then change without the PDFs being rebuilt.
- **k_T and k_e were picked as the common symbols.** k_T was already in two of the three motor docs, and k_e is what Drivetrain used. Mechanism's k_B and Drivetrain's k_m are gone.
- **The k_e formulas were left different.** Mechanism uses V_spec / ω_f; Drivetrain uses (V_spec / ω_f)(1 − I_f / I_s). They follow each calculator's own model.
- **One phrase was added to Drivetrain:** "with the motors' specification voltage V_spec (12 V)". The feedforward formulas come before the section that defines V_spec.
- **Gravity was left alone:** 9.81 in Mechanism, 9.8 in Projectile. The calculators use those values, and matching them would change the results of saved links.
- **Unused packages stay in `preamble.tex`** (multicol, listings, cancel, bm). `appendix` and `\setcounter{tocdepth}{1}` were dropped: the first is unused, and the second would have hidden the section lines in the contents of `all_docs.pdf`.
- **The gear list date in Gearbox Options stays** ("last updated 12/23/2026"). It says how current the gear data is. I told the user where it is; they did not ask to remove it.
- **The release post stays out of git,** at the user's request. `npm run release` refuses to run while it is untracked in the repo, so it has to be moved or ignored first.

## Evidence & Data

### Commits this session

| Commit | Time | Content |
|---|---|---|
| `7d396e6` | 19:15 | Defaults removed, version instead of date, `npm run docs`, release check |
| `394f241` | 19:27 | One style across all docs, `preamble.tex` [amb-r2f] |

From the parent's last commit (`99f498e`) to `394f241`: 27 files changed, 268 insertions, 608 deletions.

### Default values found in the docs, and what happened

| Doc | What it stated | Now |
|---|---|---|
| Drivetrain | 19 defaults | Removed |
| Mechanism | 40 A, 12 V, 90%; 10 V for a winch, 80% for arms, elevators and winches | Removed by the user |
| Pneumatics | 60 psig; 0 and 160 s; one 35 in³ tank at 120 psig; compressor 120, 95 and 120 psig | Kept; the user reworded the times |
| Reduction Swap | "Default range" of tooth counts for five part types | Kept |
| Chain/Belt | "(default)" on the approximate C-C; blank multiple means 1 | Kept |
| Gearbox Options | "Two stages (default)" | Kept |
| Planetary | Blank current limit means 100 A | Kept; it changes the result |
| Beam Bend, Lead Screw, Projectile | None | |

### Drivetrain defaults on the page (checked against `src/pages/drivetrain.html`)

| Field | Default | Field | Default |
|---|---|---|---|
| Motor | Kraken X60 | Resting voltage | 12.7 V |
| Number of motors | 4 | System resistance | 25 mΩ |
| Stator current limit | 100 A | Voltage ramp | blank (none) |
| Supply current limit | 50 A | Brownout voltage | 6.75 V |
| Gearbox efficiency | 80% | Distance | 20 feet |
| Robot weight | 154 lbs | At the end it should | come to a stop |
| Wheel diameter | 4 in | To stop, the motors | use brake mode |
| Driven weight | 100% | Max sim. time | 10 s |
| Static / dynamic CoF | 1.6 / 1.4 | Sim. timestep | 1 ms |

### Style before and after

| Topic | Before | Now |
|---|---|---|
| Instructions heading | "Using the Calculator" (6 docs, one of them as bold text in lower case), "Using the Page", "Using the page", "Steps", none | "Using the Calculator" in all ten |
| Preambles | Two variants copied into ten files, plus the one in `all_docs.tex` | `preamble.tex` |
| Back-EMF constant | k_B (Mechanism), k_e (Drivetrain) | k_e |
| Torque constant | k_T (Mechanism, Planetary), k_m (Drivetrain) | k_T |
| Motor torque | T_motor (Mechanism, Drivetrain), T_m (Planetary) | T_motor |
| Spec voltage | V_spec (Mechanism), 12 (Drivetrain) | V_spec |
| Tight math `$x$` | 47 in Pneumatics, 14 in Reduction Swap | `$ x $` |

### Manual blank lines (`\\`) after equations, before the restyle

| Doc | After equations | Equations |
|---|---:|---:|
| Beam Bend | 28 | 32 |
| Mechanism | 27 | 32 |
| Projectile | 16 | 22 |
| Drivetrain | 14 | 17 |
| Pneumatics | 5 | 9 |
| Chain/Belt | 4 | 5 |
| Lead Screw, Planetary, Gearbox Options, Reduction Swap | 0 | 21, 8, 4, 2 |

`gather` blocks were not counted in this table; they had the same blank lines, and those are gone too.

### PDF pages and sizes

| PDF | Pages before | With 6 pt gap | Pages now | Bytes now |
|---|---:|---:|---:|---:|
| all_docs | 41 | 43 | 40 | 892,487 |
| beam_bend | 8 | 8 | 8 | 339,248 |
| chain_belt | 2 | 3 | 2 | 211,023 |
| drivetrain | 4 | 4 | 4 | 168,865 |
| gearbox_options | 3 | 3 | 2 | 184,790 |
| lead_screw | 4 | 4 | 4 | 157,722 |
| mechanism | 7 | 7 | 7 | 269,099 |
| planetary | 2 | 3 | 2 | 129,222 |
| pneumatics | 3 | 3 | 3 | 155,653 |
| projectile | 5 | 5 | 5 | 227,448 |
| reduction_swap | 1 | 1 | 1 | 107,701 |

### What was looked at, and what wasn't

| Checked | How |
|---|---|
| Every page of the ten calculator PDFs, final layout | Small page images: layout and spacing, not every symbol |
| `all_docs.pdf`, title page and contents | Page images, taken with the 6 pt gap |
| `all_docs.pdf`, page 3 | Text only: the Mechanism title, so the contents still fit on one page |
| `all_docs.pdf`, all other pages | Not looked at |
| Broken references | No "??" in the text of any PDF |
| Same output twice | Checksums matched for all eleven before the restyle; after it, a rebuild of the committed docs left git with no changes |
| The new line in `release.js` | Syntax only |

`all_docs.log` still reports two wide lines, 9.9 pt and 2.1 pt, from the tables in `planetary.tex` (now at lines 74-81 and 99-104). They were there before this session.

## Code Analysis

- `scripts/build_docs.js` starts one `latexmk` per doc at the same time, each with its own output folder under `<temp>/amb-docs-build`. It copies a PDF into `src/docs` only when its build worked, and removes the temp folder at the end.
- The temp folder's name must stay fixed. The PDF's ID depends on the path, so a random name makes git show all eleven PDFs as changed on every run.
- `SOURCE_DATE_EPOCH=0` puts a fixed date in the PDF metadata. `\today` still gives the real date, which is why the old title page date kept changing `all_docs.pdf`.
- `version.tex` and `preamble.tex` are listed in `parts` in the script, so they are not built as docs. Any new shared file must be added there.
- `all_docs.tex` loads `preamble.tex`, then `docmute`. Docmute skips everything above `\begin{document}` in the page sources, so a macro defined in a page's own file does not reach `all_docs.pdf`. Put macros in `preamble.tex`.
- The contents page in `all_docs.tex` sets `\parskip` to 0 so that it still fits on one page.
- `scripts/docs_pdf_diff.py` compares the PDFs with a commit, page by page, into `docs_changes.html`. It was not used or changed this session.
- Gravity in the code: `drivetrain_math.js` 9.8, `projectile_math.js` 9.8, `mechanism_presets.js` 9.81.
- `npm run release` runs `stamp_version.js`, then needs a clean and pushed tree, an unused tag and a `gh` login, runs the tests, builds a fresh installer and publishes immediately.

### How to write in the docs now

- A new doc starts with these lines, then the title block copied from another doc, and needs a `\calculator{contents entry}{file}` line in `all_docs.tex`:

```latex
\documentclass[a4paper]{article}
\input{preamble}

\begin{document}
```

- Text that continues after an equation goes on the next line, with no blank line. A new topic, usually starting with a bold lead-in, gets a blank line first.
- Never leave a blank line before an equation: it can separate the equation from the sentence that introduces it.
- The paragraph gap is one line in `preamble.tex`: `\setlength{\parskip}{4pt plus 2pt minus 1pt}`. At 6 pt, Chain/Belt and Planetary go over to a third page.
- Planetary and Gearbox Options now fill their last page almost to the bottom, so a few added lines will start a new page.
- Beam Bend and Projectile have `\newpage` commands that were left where they were, so some of their pages end early on purpose.

### Release commands (copied from seq 20, for amb-b1d)

```bash
npm run release      # in the background; publishes at the end
S=<scratchpad>
{ printf '%s\n\n' '**Installing:** Windows may show "Windows protected your PC" because this installer isn'"'"'t signed. Click **More info**, then **Run anyway**. If your school computer blocks it, use [ambcalc.com](https://ambcalc.com) instead.'
  gh release view 2.0.0 --json body -q .body; } > "$S/notes.md"
gh release edit 2.0.0 --notes-file "$S/notes.md"
```

Then check the download address and compare the checksums, as described there. The installer now in `out/make/squirrel.windows/x64` is from an earlier session and doesn't have this session's docs; `npm run release` deletes it and builds a new one.

## Files Changed

### Scripts
- `scripts/build_docs.js`: new, `npm run docs`
- `scripts/release.js`: stops when the docs show another version
- `package.json`: the `docs` command

### Docs
- `src/docs/preamble.tex`, `src/docs/version.tex`: new
- `src/docs/all_docs.tex` and all ten calculator `.tex` files: style, version, shared preamble
- `src/docs/drivetrain.tex`, `mechanism.tex`, `pneumatics.tex`: default values (the last two edited by the user)
- All eleven PDFs in `src/docs/`

### Release post (written by the user, not committed)
- `docs/release-post-v2.0.md` and `docs/release-post-v2.0/{beam_bend,drivetrain,mechanism,projectile}.png`

### Outside the code
- `bd` memory `all-docs-rebuild`: now describes `npm run docs`, `preamble.tex`, `version.tex` and the style

## User Feedback & Preferences (REQUIRED — never omit)

- "check docs for mention of default values", then for Drivetrain: "give few word description of each parameter instead of default value", then "changed my mind, remove the descriptions". They like the instructions short.
- "make a script to automatically rebuild all pdfs and all_docs (and its pdf)".
- "do not put date on docs, do put version number (on all docs)".
- "commit docs first, then take r2f": finish and commit one piece of work before starting the next.
- "apply all eight": approved the numbered style proposal as written, with no changes.
- "commit handoff only": the release post was not mine to commit. In a handoff, add only the session's own files, not `git add -A`, when the user has untracked files of their own.
- "commit and push, then close r2f": commit, push and close are still asked for each time. Don't do them without that.
- The user edits `.tex` files in their editor while the session runs (this time Mechanism and Pneumatics). Reread before editing, and run `npm run docs` before committing.
- Offers to clean up the remaining defaults went unanswered twice. Don't change those without being asked.
- Asked, several times, for slow commands to be split up and run at the same time, without skipping checks.

## Where We're Going

1. **amb-b1d: publish 2.0.0,** only after a new go-ahead. Follow the Release Recipe in the seq 20 handoff: `npm run release` in the background, then add the SmartScreen note, then check the download address and the file's checksum.
2. **Merge `refactor` into `master`** when the user says so, after the release. Merging also clears the 143 Dependabot alerts, according to the bead.
3. **The release post** is a draft by the user. It says the website "has been automatically updated", so it fits only after the merge is live.
4. **Remaining defaults in the docs** (Pneumatics, Reduction Swap, Chain/Belt, Gearbox Options): only if the user asks.

## Risks & Blockers

- **`npm run release` publishes immediately.** There is no draft step.
- **It needs a clean, pushed tree.** The user's untracked release post blocks it: ask them to move or ignore it first.
- **Changing the version** needs `npm run docs` and a commit first, or `release.js` stops.
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site (carried over).
- **LF/CRLF warnings from git** on the docs and scripts are harmless.

## Open Questions

- When does the user want to publish 2.0.0 and merge? (Carried over.)
- Should the remaining defaults in Pneumatics, Reduction Swap, Chain/Belt and Gearbox Options go too?
- Did the user mean to remove the arrival angle formula and the "no answer" sentence from `projectile.tex`? (Carried over, never answered.)
- Has the user looked at the phone and print layouts from seq 24? (Carried over.)
- Should picking a mechanism after METRIC fill its defaults in metric? (Carried over.)

## Quick Start for Next Session

```bash
# Restore context
bd show amb-b1d

# Key files to read first
.claude/handoffs/HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md   # "Release Recipe", line 194
scripts/release.js             # what publishing checks and does
docs/release-post-v2.0.md      # the user's announcement
scripts/build_docs.js          # npm run docs
src/docs/preamble.tex          # shared docs setup

# Verify current state
git fetch; git status -sb; git log --oneline -6
for t in test/*.test.js; do (node "$t" >/dev/null 2>&1 || echo "FAIL $t") & done; wait
npm run docs && git status --short     # only the untracked release post should show

# Next action
# Ask whether to publish 2.0.0 now. If yes, follow the Release Recipe (amb-b1d). Don't start it without a new go-ahead.
```

## Session Closed
**Closed at:** 2026-12-26
**Commit:** the `session: docs-style-build-script` commit that includes this note
**Session status:** Handed off to next session
