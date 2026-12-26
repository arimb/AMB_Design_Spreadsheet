# The docs review (amb-6a0) is closed: all ten calculator docs were gone through, 22 rows are left as they are, and AndyMark Sport no longer shows guessed stages

**Date:** 2026-12-26
**Status:** COMPLETED (amb-6a0 closed at the user's request; everything pushed)
**Bead(s):** amb-6a0 (closed); amb-r2f (standardize docs styling, P3) and amb-b1d (publish 2.0.0, P4) are open and untouched
**Epic:** umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `28`
**Parent:** `HANDOFF_amb-6a0_docs-physics-only_2026-12-26.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md` (22) > `HANDOFF_amb-68v_student-walkthrough-fixes_2026-12-25.md` (23) > `HANDOFF_amb-ht8_phone-print-accessibility_2026-12-25.md` (24) > `HANDOFF_amb-oto_packaged-app-fresh-install_2026-12-25.md` (25) > `HANDOFF_amb-cep_intake-simplify-checks-order_2026-12-25.md` (26) > `HANDOFF_amb-6a0_docs-physics-only_2026-12-26.md` (27) > this

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (seq 20): holds the Release Recipe for amb-b1d.
- `HANDOFF_amb-zq2_docs-cleanup-drivetrain-graph_2026-12-22.md`: explains the rule that no blank line goes before a displayed equation.

## Since Last Handoff

- Parent step 1 (the eight remaining docs): done for everything after each "Using the Calculator" section. Some rows in Gearbox Options and Reduction Swap were left.
- Parent step 2 (undecided rows): G3, R6 and R10 disappeared through the user's own edits. M21, G5 and G9 were never answered and stay in the docs.
- Parent step 3 (order of work) became: Chain/Belt, Reduction Swap, Projectile, Pneumatics, then Beam Bend, Lead Screw and Planetary together.
- Parent step 4 (open rows in Mechanism and Drivetrain): the user finished some in their editor. 12 Mechanism rows and D15 are left.
- Parent question "should the Using sections be trimmed?": the user kept saying "after using the calculator", then had those rows removed from the list. Treat those sections as settled: leave them.
- Parent step 5 (amb-r2f, styling): not started. Reduction Swap's headings are no longer numbered, which was one of its items.
- Parent step 6 (publish 2.0.0): not started, still needs a new go-ahead.
- New, not in the parent's plan: two hint changes on Gearbox Options, a change to the Planetary page, and a caching problem on the local server.

## Reference Documents

- `DOCS_REVIEW.md` was removed from the repo at the end of this session, at the user's request. Last version (22 open rows): `git show 6d0aa74:DOCS_REVIEW.md`. Full tables: `git show 55e8402:DOCS_REVIEW.md`.
- `CLAUDE.md`: saved-link rules, handoff sequence, architecture.
- `bd memories all-docs-rebuild`: how `all_docs.pdf` is built.

## The Goal

The PDFs behind each page's DOCS button, and the combined ALL DOCS PDF, are for FRC students and mentors who want to know where the numbers come from. The user wants them to explain the physics and the calculation, not what the page shows or how the computer solves it. That content pass is now over. What remains on the `refactor` branch is a common style for the docs (amb-r2f), then publishing 2.0.0 and merging into `master`.

## The Rule (still applies to any docs edit)

- **Keep:** forces, torques, currents, motion laws, assumptions, real limits of the model, thresholds with engineering meaning.
- **Cut:** buttons, graphs, highlighting, sort order, blank-field behavior, timesteps, step equations, stop conditions, interpolation, clamps.
- **Motion over time** is written with integrals or derivatives, not step equations.
- **One exception the user asked for:** Chain/Belt explains why bisection works and where its search range starts. Don't cut it as "solver text".

## Where We Are

**Docs (all pushed)**
- `chain_belt.tex`: bisection explained. I wrote a long version (why it is needed, why it works, range, steps, accuracy). The user then cut it to: dL/dD = 2X/D > 0, D_low = |r2 − r1|, D_high = L/2, "After about 50 steps…", and "clearance is checked separately".
- `reduction_swap.tex`: loop length uses pitch radii and points to the Chain/Belt doc. I first wrote the same equation there; the user then removed the equation and kept the link. Headings are now "Current reduction", "New ratio", "Parts to try (teeth)", "Finding Pairs" (R3). The doc is one page.
- `projectile.tex`: P5, P6, P7, P9, P11-P17 applied. Integrals for velocity and position replace the 1 ms steps. The user then put back a list, "The ball reaches the target when", and removed the arrival angle formula and the "no answer" sentence (P10).
- `pneumatics.tex`: N7-N17 applied. ΔE = Δ(PV) = W_comp − ΣW_cyl and ΔP = (W_comp − ΣW_cyl)/V replace E(n+1) and P(n+1). The user removed N1 ("Everything updates…").
- `beam_bend.tex`: B5, B6 applied. B8 kept.
- `lead_screw.tex`: L4, L5 applied. The page's warnings became recommended limits: the calculated buckling limit at least 2 times the load, speed below 80% of whipping speed. L7 kept.
- `planetary.tex`: T3-T6 applied. The AndyMark Sport sentence now says its ratio and rating are for the whole gearbox.
- `gearbox_options.tex`: only the user edited it. The "Results" section, "Everything updates…", the "only exact matches" sentence and the clearance defaults are gone.
- `mechanism.tex`: only the user edited it. M20 and M24 done, M8 and M13 partly done.
- `drivetrain.tex`: not changed this session.

**Pages (all pushed)**
- `src/pages/gearbox_options.html`: 22 min/max limits show the placeholder "unlimited"; `clr1cstm` and `clr4cstm` show "0".
- `src/ref/planetaries.json`: each AndyMark Sport entry stores `"ratio"` instead of a guessed `"stages"` list.
- `src/js/math/planetary_math.js`, `allStacks()`: a fixed gearbox is one stage with the total ratio.
- `src/js/ui/planetary.js`, `update()`: for a fixed type the second column is "Version" (SD or HD), the "#" column is hidden, and the answer reads "16:1 (SD)" with no "overall".
- `src/pages/planetary.html`: `th.stack` and `th.count` classes for the above.

**State**
- Branch `refactor` equals `origin/refactor` at `6d0aa74` before this handoff's commit.
- All 14 files in `test/` pass.
- All eleven PDFs match their sources as of `6d0aa74`.
- The local server runs detached on port 8124 (process 24052) with caching off.

## What We Tried (Chronological)

1. **Explained bisection in chat** with a traced example (#25 chain, 16T and 48T, 100 links). It converged at step 53, not 100, which showed the doc's "halve that range 100 times" was wrong.
2. **Wrote it into the doc** without the example, as asked. The user shortened it in their editor afterwards.
3. **Started the server** with plain `http.server`, detached, as the memory note says.
4. **Added the "unlimited" hints** with one `sed` on the `min…`/`max…` ids: 22 matches = 4 gears × 4 limits + 6 C-C limits. Checked in a headless Chrome screenshot.
5. **Hints vanished after RESET.** First diagnosis was the browser cache, which was right, but the fix (Ctrl+F5 after RESET) was wrong. See the next two entries.
6. **Restarted the server with `Cache-Control: no-store`.** Still broken for the user, because the old copy was already in Chrome.
7. **Reproduced it in the user's Chrome.** RESET opens the address without `?2=`; the page then rewrites its own address to `?2=`. Ctrl+F5 refreshes only the rewritten address, so the stale copy was never replaced. Evidence: `document.lastModified` was 12/25 and `transferSize` 0. Fetching 72 files with `{cache: "reload"}` fixed it; two RESETs then showed all 22 hints.
8. **Matched the chain length equation** in Reduction Swap. While doing so I found that the user had been editing other docs at the same time.
9. **"apply all fixes for projectile after using the calculator"** looked like a request to test the calculator. It is the row filter from the parent session. Reading `DOCS_REVIEW.md` settled it.
10. **A build failed on the user's edit:** `\\` straight after `\end{itemize}` gives "There's no line here to end". Replaced with a blank line.
11. **The user undid the last commit by accident.** The commit was already on GitHub. `git reset --soft 10c76c1` put the branch back without touching files or the index.
12. **Beam Bend, Lead Screw, Planetary** in one pass. "so it should be at least 2 times the load" read as if it meant the real limit, so it became "the calculated limit".
13. **AndyMark Sport shows only totals.** Compared `findStacks` and `loadMargin` before and after for desired ratios 2 to 170 in steps of 0.5: byte-identical.
14. **Pruned `DOCS_REVIEW.md`.** I trusted the old Mechanism statuses instead of checking them. The user said some were done. The file on disk still had every quote, so I started a search through git and the editor's history; the user stopped it. The edits were simply not saved yet and appeared a moment later.
15. **Removed rows by checking quotes against the files,** then rebuilt, committed and pushed.
16. **Closed amb-6a0 and deleted `DOCS_REVIEW.md`** with this handoff.

## Key Decisions

- **amb-6a0 closed with 22 rows open,** at the user's request. No follow-up bead was filed: the user saw the list of what was left, closed the bead and had `DOCS_REVIEW.md` removed.
- **"Kept" rows were not tasks.** They recorded text that should not be cut: M28, M29, R8, B8, L7.
- **Kept the "Using the Calculator" sections as they are.** The user excluded them three times and then deleted their rows.
- **Total ratio stored in the data, not hidden in the page.** Rejected: keeping the guessed stages in `planetaries.json` and only hiding the column. The guesses would have stayed in the data with nothing using them.
- **The number of stages is hidden too,** because it was derived from the same guess.
- **Custom axle diameter shows "0", not "unlimited",** because a blank there counts as zero.
- **Total ratio has no hint:** it is required.
- **Soft reset after the accidental undo.** Rejected: pull or hard reset, which could have disturbed the uncommitted Pneumatics work and the staged line.
- **Separate commits** for the Planetary page change and the docs, because one changes what users see.
- **The old-versus-new link comparison was skipped** for both page changes. No field id, default, unit or formula changed.

## Evidence & Data

### Commits this session

| Commit | Content |
|---|---|
| `1625b9d` | Projectile, Chain/Belt, Reduction Swap, Gearbox Options docs; the blank hints on Gearbox Options |
| `10c76c1` | Chain/Belt wording: missing space, "about 50 steps" |
| `cf2d5d8` | Planetary: AndyMark Sport shows only the total ratio |
| `955129c` | Pneumatics, Beam Bend, Lead Screw, Planetary docs |
| `6d0aa74` | Mechanism, Gearbox Options, Pneumatics, Reduction Swap trims; `DOCS_REVIEW.md` pruned |

### Rows left when `DOCS_REVIEW.md` was removed

| Doc | Open | Kept |
|---|---|---|
| Mechanism | M22, M6, M16, M7, M17, M8, M9, M10, M11, M13, M21, M15 | M28, M29 |
| Drivetrain | D15 | |
| Gearbox Options | G9, G4, G10, G5, G7, G8 | |
| Reduction Swap | R2, R7, R4 | R8 |
| Beam Bend | | B8 |
| Lead Screw | | L7 |
| Chain/Belt, Projectile, Pneumatics, Planetary | none | |

M21, G5 and G9 are "Keep?" rows; the suggestion for each is to keep the text.

### Bisection trace (#25 chain, p = 0.25 in, 16T and 48T, 100 links)

| Step | Low | High | Middle | Links needed |
|---|---:|---:|---:|---:|
| 1 | 1.2732 | 12.5000 | 6.8866 | 88.037 |
| 2 | 6.8866 | 12.5000 | 9.6933 | 110.216 |
| 3 | 6.8866 | 9.6933 | 8.2900 | 99.103 |
| 4 | 8.2900 | 9.6933 | 8.9916 | 104.655 |
| 5 | 8.2900 | 8.9916 | 8.6408 | 101.878 |
| 6 | 8.2900 | 8.6408 | 8.4654 | 100.491 |
| 7 | 8.2900 | 8.4654 | 8.3777 | 99.797 |
| 53 | | | 8.40336 | stops |

### AndyMark Sport data now

| Version | Total ratios (rating in Nm) |
|---|---|
| SD | 4 (162.7), 12 (183), 16 (162.7), 20 (149.1) |
| HD | 12 (230.5), 16 (216.9), 20 (189.8), 36 (230.5), 48 (230.5), 64 (216.9), 80 (189.8), 100 (189.8) |

Screenshot check, 16:1 with a Kraken X60 at 100 A: "Closest that holds: 16:1 (SD). At 100 A, the Kraken X60 puts up to 30 Nm on the output, and the gearbox can take it." Margins 5.42x (SD) and 7.23x (HD). MAXPlanetary still shows its stages.

### Wording now in the docs, by review row

| Row | Text now |
|---|---|
| P5, P12 | "These two questions simulate the shot from its launch to the target. Gravity, and optionally air drag and backspin lift (Magnus force), act on the ball." (the user put "simulate" back) |
| P13 | v(t) = v(0) + ∫a dt and x(t) = x(0) + ∫v dt, from (0, h₀) at v₀∠θ₀ |
| P15 | "Without drag and spin, the path is a parabola (derived in the next section)" |
| P6 | "Otherwise no launch works." The check that the launch clears the floor is no longer mentioned |
| P16 | "The clearance is the height of the path at the obstacle's distance, minus the ball's radius and the obstacle's height" |
| P17 | "C_L changes as the ball's speed changes" |
| N11, N16 | "Each cylinder uses W_cycle once every T seconds, from its start time t_s to its end time t_e." |
| N17 | "Δt is the time it runs (short enough that P barely changes)" |
| L5 | "the calculated limit should be at least 2 times the load"; "The screw should stay below 80% of this speed." |
| T3 | "the rest of the mechanism has to speed up (an overdrive)" |
| T4 | "**Stages** is the most stages considered." |
| T5 | "REV advises against two 9:1 stages with any motor, even when the margin is high enough." |
| T6 | "sold as a complete gearbox, so its ratio and rating are for the whole gearbox" |
| M20 | "With no squeeze entered there is no drag" (the "(the default)" was cut) |

### Differences between the docs and the calculators, on purpose (added this session)

| Topic | Calculator | Doc |
|---|---|---|
| Projectile time steps | 1 ms | Integrals |
| Projectile, launch that hits the floor | Reported as a problem | Not mentioned |
| Pneumatics time steps | 1 s | ΔP for the work done |
| Pneumatics, pressure at 0 psig | Clamped | Not mentioned |
| Pneumatics, every tank set below 120 psig | Pressure capped at the highest tank | Not mentioned |
| Pneumatics, compressor at the start | On unless already at the turn-off pressure | Not mentioned |
| Lead Screw limits | Warnings on the page | Recommended limits |
| Planetary, two 9:1 stages | Marked "!" | REV's advice only |

### Style facts for amb-r2f, updated

| Topic | Now |
|---|---|
| Reduction Swap headings | No numbers any more; still no "Using" section |
| Gearbox Options | Instructions section is "Steps"; no "Results" section any more |
| Pneumatics | "Using the page", then "How it is calculated" with subsections |
| Chain/Belt | Still bold text instead of `\section*`, so its parts are missing from the contents of `all_docs.pdf` |
| Reduction Swap math | Uses r₁, r₂ like Chain/Belt; delimiters are still `$x$`, not `$ x $` |

### PDF sizes and pages

| PDF | Before (55e8402) | After (6d0aa74) | Pages |
|---|---:|---:|---:|
| all_docs | 911,051 | 902,617 | 41 |
| beam_bend | 337,781 | 337,656 | 8 |
| chain_belt | 199,073 | 203,038 | 2 |
| gearbox_options | 183,762 | 182,031 | 3 |
| lead_screw | 156,221 | 156,160 | 4 |
| mechanism | 267,831 | 267,769 | 7 |
| planetary | 127,431 | 127,569 | 2 |
| pneumatics | 158,361 | 153,203 | 3 |
| projectile | 226,970 | 225,918 | 5 |
| reduction_swap | 133,394 | 105,937 | 1 |

### What was looked at, and what wasn't

| Checked as page images | Built without errors, not looked at |
|---|---|
| Chain/Belt (my long version), Reduction Swap (before the user's last cut), Projectile page 2 (final) and 3-4, Pneumatics, Lead Screw, Planetary (before the Sport sentence changed) | Beam Bend, Gearbox Options, Mechanism, every page of `all_docs.pdf`, and the last rebuild of all of them |

`all_docs.log` reported two slightly wide lines (9.9 pt and 2.1 pt), in paragraphs at source lines 104-111 and 129-134. They were there in every build this session. Not looked into; 104-111 and 129-134 match the two tables in `planetary.tex`.

## Code Analysis

- `beltCC()` in `src/js/math/reduction_swap_math.js` is the bisection. Both the Chain/Belt and the Reduction Swap pages use it. It stops when no float is left between the ends, or after 100 steps.
- `beltLinks()` in the same file uses pitch diameters; the docs use radii. The formulas are equal.
- RESET (`src/js/ui/calculators.js:102`) opens the page without a query; the page then rewrites its address to `?2=`. That is two separate cache entries.
- The live site sends `Cache-Control: public,max-age=0,must-revalidate`, so the stale-page problem is local only.
- `findStacks()` sorts by distance from the wanted ratio, then `avoid`, then number of stages. Every fixed gearbox now has one stage, so the last rule never separates them. The order was the same before.
- The "VEX gives no number" note tests `s.est` on stages. Fixed gearboxes have none.
- `simulate()` in `pneumatics_math.js` still runs in 1 s steps and clamps at 0 psig. `projectile_math.js` still uses 1 ms steps. The docs leave this out on purpose.
- A cylinder with a blank time per cycle fires once at its start. The Pneumatics doc says so only in "Using the page".

### Local server without caching

Plain `python -m http.server` sends no cache header. The running one was started like this from PowerShell, outside the sandbox:

```powershell
$py = "import socket,functools as f,http.server as h; H=type('H',(h.SimpleHTTPRequestHandler,),{'end_headers':lambda s:(s.send_header('Cache-Control','no-store'),h.SimpleHTTPRequestHandler.end_headers(s))[1]}); S=type('S',(h.ThreadingHTTPServer,),{'address_family':socket.AF_INET6,'server_bind':lambda s:(s.socket.setsockopt(socket.IPPROTO_IPV6,socket.IPV6_V6ONLY,0),h.ThreadingHTTPServer.server_bind(s))[1]}); S(('::',8124),f.partial(H,directory=r'C:\Users\Ari\Documents\Robotics\AMB_Design_Spreadsheet')).serve_forever()"
Start-Process python -ArgumentList '-c',"`"$py`"" -WindowStyle Hidden
```

## Files Changed

### Pages, scripts and data
- `src/pages/gearbox_options.html`: placeholders
- `src/pages/planetary.html`, `src/js/ui/planetary.js`, `src/js/math/planetary_math.js`, `src/ref/planetaries.json`: Sport totals only

### Docs
- `src/docs/{chain_belt,gearbox_options,reduction_swap,projectile,pneumatics,beam_bend,lead_screw,planetary,mechanism}.tex` and their PDFs
- `src/docs/all_docs.pdf`
- `DOCS_REVIEW.md`: pruned in `6d0aa74`, then deleted with this handoff

### Outside the repo
- Claude memory `detached-dev-server.md`: start the server with caching off

## User Feedback & Preferences (REQUIRED — never omit)

- "explain in the docs more thoroughly (without example)", then shortened the result themselves: they like docs brief.
- "write the chain length equation the same as in the chain belt calculator": same notation across docs.
- "apply all fixes for … after using the calculator": the standing filter. Leave the "Using" sections alone.
- "restart the server with caching off", and "still" when a fix didn't work: reproduce the problem before explaining it a second time.
- "planetary AM sport don't show individual ratios only total": don't show guessed data.
- "remove "using the calculator" and done rows from md file", then "a number of mechanism rows are done already": check a status against the file before reporting it.
- Stopped a search through git and editor history for a missing edit. The same happened in the parent session. When a file looks unchanged, say so and wait for the save.
- Edits `.tex` files and stages them in their editor while the session runs. Reread before editing, rebuild before committing.
- "rebuild, commit and push" is given per batch. Don't commit without it.
- Asked for slow commands to be split up and run at the same time, without skipping checks.

## Where We're Going

1. **amb-r2f: standardize docs styling.** The content pass it was waiting for is over. Propose one style (section names, motor symbols, spacing after equations) and get an OK before editing.
2. **amb-b1d: publish 2.0.0,** only after a new go-ahead, with the Release Recipe in the seq 20 handoff. `npm run release` builds a fresh installer, which will include this session's docs and pages.
3. **Merge `refactor` into `master`** when the user says so, after the release.
4. **The 22 leftover review rows** are dropped, not scheduled. Pick them up only if the user asks.

## Risks & Blockers

- **Stale PDFs.** The user edits sources between messages. Rebuild the page's PDF and `all_docs.pdf` before every commit.
- **`\\` after a list or a blank line breaks the build.** It is only valid after text or an equation.
- **LF/CRLF warnings from git** on several files are harmless; `git diff` shows only real changes.
- **Merging before the release** puts a 404 behind OFFLINE INSTALLER on the live site (carried over).

## Open Questions

- Did the user mean to remove the arrival angle formula and the "no answer" sentence from `projectile.tex`? Raised twice, not answered. They are left out.
- Which name, symbols and spacing does the user want as the common style? (amb-r2f)
- When does the user want to publish 2.0.0 and merge? (Carried over.)
- Has the user looked at the phone and print layouts from seq 24? (Carried over.)
- Should picking a mechanism after METRIC fill its defaults in metric? (Carried over.)

## Quick Start for Next Session

```bash
# Restore context
bd show amb-r2f
bd show amb-b1d

# Key files to read first
src/docs/drivetrain.tex      # closest to the wanted content style
src/docs/lead_screw.tex      # a different spacing style, for comparison
src/docs/all_docs.tex        # how the combined PDF is built

# Verify current state
git fetch; git status -sb; git log --oneline -6
for t in test/*.test.js; do node "$t" >/dev/null 2>&1 || echo "FAIL $t"; done

# After editing a doc, in src/docs. Building into a scratch folder keeps the editor's own build files safe:
for d in lead_screw all_docs; do ( latexmk -g -pdf -interaction=nonstopmode -outdir=<scratch>/o_$d $d.tex >/dev/null 2>&1 \
  && cp <scratch>/o_$d/$d.pdf . && echo "ok $d" || echo "FAIL $d"; grep -E '^!|undefined' <scratch>/o_$d/$d.log ) & done; wait

# Local server (only if port 8124 isn't answering): see the memory note detached-dev-server

# Next action
# Propose a common style for amb-r2f and get the user's OK before editing any doc.
```

## Session Closed
**Closed at:** 2026-12-26
**Commit:** the `session: docs-review-closed` commit that includes this note
**Session status:** Handed off to next session
