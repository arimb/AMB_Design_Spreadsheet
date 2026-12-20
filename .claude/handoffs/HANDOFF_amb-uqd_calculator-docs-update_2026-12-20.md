# Calculator docs (PDFs) brought up to date for the 7 refactored pages, all derivations kept; P1 review bead filed

**Date:** 2026-12-20
**Status:** COMPLETED (docs commit 69b044b pushed to origin/refactor; beads dolt-pushed). Review pending (amb-uqd.12, P1).
**Bead(s):** amb-uqd.1, .2, .4, .5, .8, .9, .10 (closed); amb-uqd.12 (open, P1 review); amb-mj7.12 (open, P3 pneumatics code question); amb-mj7.13 (closed, false alarm)
**Epic:** amb-uqd — Update calculator docs (docs/*.tex -> PDF); umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `13`
**Parent:** `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` > this

---

## Related Handoffs

- `HANDOFF_amb-nra_src-folder-layout_2026-12-19.md`, `HANDOFF_amb-nra_netlify-deploy-verify_2026-12-19.md` — `src/` move and Netlify deploy, separate work stream.

## Since Last Handoff

- Parent's "Where We're Going" step 2 (Docs, amb-uqd) is what this session did: amb-uqd.1, .2, .4, .5, .8, .9, .10 all closed.
- Parent step 1 (next amb-mj7 child: beam_bend, lead_screw, motor_curves, planetary refactors) was NOT touched; still open.
- Parent step 3 (amb-lov input sanitizing) and step 4 (optional phone checks, gearbox math extraction) not touched.
- The long-standing open question "how is all_docs.pdf assembled?" is answered: it is now built from the new `src/docs/all_docs.tex` (pdfpages merge). bd memory `all-docs-rebuild` updated.
- New: the docs pass found doc-only equation errors (old docs were wrong vs code) and one possible code issue in pneumatics (amb-mj7.12).
- Trajectory: still on path. The remaining docs (beam_bend .3, lead_screw .6, motor_curves .7, planetary .11) wait on their page refactors (amb-mj7.1/.4/.5/.6).

## Reference Documents

- `CLAUDE.md` — project conventions: saved-link checklist, handoff sequence (commit, push, `bd dolt push`, handoff, close), architecture (static site, `src/` is Netlify publish folder).
- bd memory `all-docs-rebuild` — how to rebuild all_docs.pdf.

## The Goal

Every calculator page has a DOCS button that opens `src/docs/<page>.pdf` (built from `src/docs/<page>.tex`). The `refactor` branch rebuilt most pages (step-card layout, math fixes, merged Mechanism + Startup), so the docs described old pages. The goal of this session: update the docs for every calculator refactored so far so field labels, steps, defaults, results and equations match the current page and code, rebuild the PDFs and the ALL DOCS merge. Mid-session the user added a hard rule: **don't get rid of any of the derivations** — every old derivation must stay (corrected where the code changed). The user also wanted a visual old-vs-new comparison of the built PDFs with changes highlighted.

## Where We Are

- 7 docs updated and rebuilt (`src/docs/*.tex` + `.pdf`): mechanism, drivetrain, chain_belt, gearbox_options, pneumatics, projectile, reduction_swap.
- Page counts now (before → after): mechanism 3 → 7, drivetrain 2 → 4, chain_belt 2 → 2, gearbox_options 3 → 3, pneumatics 1 → 3, projectile 4 → 5, reduction_swap 1 → 2.
- `src/docs/all_docs.pdf` rebuilt: 33 pages (= sum of the 10 merged PDFs; was 25 pages with 11 PDFs incl. startup).
- New `src/docs/all_docs.tex`: pdfpages merge; order: mechanism, drivetrain, chain_belt, gearbox_options, reduction_swap, projectile, motor_curves, pneumatics, beam_bend, lead_screw (same order as the old 2024 all_docs.pdf, minus startup). Comment at top holds the rebuild command.
- `src/docs/startup.tex` / `startup.pdf` deliberately left unchanged (old external links may point at `/docs/startup.pdf`); its content (all derivations) now lives in mechanism.tex's Start-Up Simulation section.
- mechanism.tex has a new "Older Inputs (Saved Links)" section: the old solve-G-from-speed/current/stall-load/stall-voltage derivations, still used by `src/js/math/mechanism_legacy.js`.
- New `scripts/docs_pdf_diff.py`: writes `docs_changes.html` (repo root, gitignored, ~4 MB) — changed `src/docs/*.pdf` vs HEAD, old and new pages side by side as PNGs, changed words boxed red (old) / green (new). Since 69b044b is committed, running it now compares against 69b044b; to compare with the pre-session docs, it would need `HEAD` changed to `37f6697` (see Code Analysis).
- `.gitignore`: added `docs_changes.html`.
- All `test/*.test.js` pass (`for t in test/*.test.js; do node $t; done`, no failures) — no code changed this session.
- No calculation code changed. No page HTML/JS changed by this session.
- Commit 69b044b "Docs: update 7 calculator docs to the refactored pages, keep all derivations [amb-uqd]" pushed (37f6697..69b044b refactor -> refactor). `bd dolt push` done.
- **Uncommitted, NOT from this session:** `src/pages/drivetrain.html` — the `Stop After` option of `#stop-type` lost its `hidden` attribute and "(old links)" text. Left out of my commit. RESOLVED after writing: another session (amb-tas, cb4e4c1 + 58eca04) made and committed this change on purpose (Stop After shown again; comment in drivetrain_math.js updated). drivetrain.tex already describes it as a normal choice (lines 52, 68, 200).
- Beads: amb-uqd.12 (P1) "Review the updated calculator docs (PDFs)" created under amb-uqd. amb-mj7.12 (P3 bug) pneumatics storage question created. amb-mj7.13 created then closed as false alarm.
- amb-uqd epic: 7 of 12 children closed; open: .3 beam_bend, .6 lead_screw, .7 motor_curves, .11 planetary (all wait on page refactors), .12 review.
- Nobody (agents or me) compared doc numbers with the live pages in a browser; formulas were checked by reading code. Rendered pages were not visually inspected except mechanism (first pass agent looked at page images). `docs_changes.html` overlay alignment was not checked in a browser.

## What We Tried (Chronological)

1. **Scoping.** Found the epic amb-uqd with 11 children, matched against closed amb-mj7 children (refactored pages: chain_belt .2, gearbox_options .3, pneumatics .7, projectile .8, reduction_swap .9) plus drivetrain and mechanism (refactored earlier, amb-658 chain). → 7 docs in scope. beam_bend, lead_screw, motor_curves, planetary not yet refactored → out of scope.
2. **First pass: 7 parallel general-purpose agents**, one per doc, with a shared brief (scratchpad `brief.md`): read tex + page + ui/math JS + `git diff master..refactor`, make tex match the page, build with latexmk, `latexmk -c`, no git, no all_docs. All 7 succeeded (~45–125 s each). Result: usage sections added, equations matched to code — but agents also **shortened/removed derivations** (e.g. mechanism dropped the old solve-G equations "because the page no longer has those inputs"; startup derivation chain collapsed).
3. **all_docs.pdf assembly.** No pypdf installed; did not add a dependency. Found order by scanning old all_docs.pdf page text for "AMB Calculator" title pages (chapter starts p1, 4, 6, 8, 10, 13, 14, 18, 20, 21, 24). Used LaTeX `pdfpages` (already in MiKTeX) via a new `all_docs.tex`. Built fine; page count = sum of parts.
4. **Diff HTML v1 (LaTeX source diff):** `difflib.HtmlDiff` side-by-side of `.tex` vs HEAD → user said "show the differences between the built pdfs not the latex code".
5. **Diff HTML v2:** `pdftotext -layout` text diff + side-by-side page images (pdftoppm, 60 dpi, base64). 7.3 MB with all_docs; excluded all_docs (duplicate) → 3.1 MB. User then said "highlight the changes on the built pdfs".
6. **Diff HTML v3 (current):** needs word bounding boxes. `/mingw64/bin/pdftotext` (xpdf 4.00) has NO `-bbox`; MiKTeX's `pdftotext` (poppler) at `C:/Users/Ari/AppData/Local/Programs/MiKTeX/miktex/bin/x64/` does. Word sequences diffed with `difflib.SequenceMatcher(autojunk=False)`; changed words drawn as absolutely positioned % boxes over 80 dpi page PNGs. First run crashed on print (cp1252 can't encode "→") after writing the file — fixed by running with `PYTHONIOENCODING=utf-8`.
7. **User: "don't get rid of any of the derivations."** Wrote scratchpad `mathgone.py`: extracts display-math blocks (equation/align/gather/multline/eqnarray, `\[..\]`, `$$..$$`) from HEAD tex (+ HEAD startup.tex for mechanism), normalizes (strips labels, whitespace, `&`, `\\`, spacing, `\left/\right`), and lists blocks not found in the new file. Before restore: chain_belt 3/5 gone, drivetrain 6/9, gearbox_options 0/3, mechanism 18/23, startup→mechanism 10/10, pneumatics 5/5, projectile 7/23, reduction_swap 1/1 (only reformatted; gear C-C formula present as `D = \frac{n_1 + n_2}{2\,DP}`).
8. **Second pass: 5 parallel agents** (mechanism, drivetrain, chain_belt, pneumatics, projectile) with `brief2.md`: restore every derivation step + prose; keep new material and code-matching corrections; derive the code's formula instead of dropping a step; features no longer on the page go in a titled section if still used in src/js. All 5 succeeded.
9. **Recheck:** remaining "gone" blocks (chain_belt 3, drivetrain 3, mechanism 9, startup 6, pneumatics 1, projectile 1) all map to corrected/reworded versions (spot-checked with grep: I(T), F_s, k_T(I − Ĩ_f), T_load, ω_{t+dt}, W_comp with \dot{V}, drivetrain I = n/R₁(...)). Rebuilt all_docs (33 pp) and regenerated docs_changes.html.
10. **Conflict resolved:** first mechanism agent claimed startup braking stop-distance used 12 V `p.If`; second said voltage-scaled. Read `src/js/math/startup_math.js`: line 14 `const If = p.If * p.voltage / 12;` and line 41 stopDist uses local `If` → second agent right. Closed amb-mj7.13 as false alarm.

## Key Decisions

- **Merge Startup docs into mechanism.pdf, keep startup.tex/.pdf files untouched.** Why: Startup page now redirects to `mechanism.html#startup`; one doc per page. Kept the old file because external links may hit `/docs/startup.pdf`. Rejected: deleting startup.pdf, or rebuilding it.
- **Exclude startup.pdf from all_docs.pdf.** Its content is in mechanism.pdf; including both would duplicate.
- **Build all_docs with LaTeX pdfpages (`all_docs.tex`), not pypdf/qpdf.** Why: no new dependency, MiKTeX already installed, and it documents the merge order in the repo. Rejected: `pip install pypdf`.
- **Keep old "solve the ratio" derivations in mechanism.tex** in an "Older Inputs (Saved Links)" section, because `mechanism_legacy.js` still replays them for old links and the user said keep all derivations.
- **Where the old doc's equation was wrong vs code, correct the step and keep the chain** (not drop it). List in Evidence. No code changed to match old docs.
- **Leave `src/pages/drivetrain.html` out of the commit.** Not made this session; un-hiding `Stop After` would change the page for new users (CLAUDE.md: that option is hidden, kept only for old links). Rejected: committing it with `git add -A` as the handoff sequence says — being surgical instead.
- **Gitignore `docs_changes.html`** instead of committing a 4 MB generated file; keep the generator in `scripts/docs_pdf_diff.py` so it survives the scratchpad.
- **Exclude all_docs.pdf from the comparison HTML** — it repeats the other seven.
- **Gearbox options:** old screenshot (`gearbox_options_screenshot.png`) showed the old UI; agent replaced it with a 5-row text table. The file is still in `src/docs`, now unused (not deleted).
- **Docs-only commit message names the doc equation fixes** and states no calculation code changed (CLAUDE.md wants deliberate calculation changes named; none here).

## Evidence & Data

### Commits

| Hash | Summary |
|---|---|
| 69b044b | Docs: update 7 calculator docs to the refactored pages, keep all derivations [amb-uqd] (17 files: 7 tex, 8 pdf, all_docs.tex, .gitignore, scripts/docs_pdf_diff.py) |
| 37f6697 | (parent) session: mechanism-audit-phone-header [amb-658] |

### PDF page counts

| Doc | master/HEAD before | after pass 1 | after pass 2 (final) |
|---|---:|---:|---:|
| mechanism | 3 | 4 | 7 |
| drivetrain | 2 | 3 | 4 |
| chain_belt | 2 | 2 | 2 |
| gearbox_options | 3 | 3 | 3 |
| pneumatics | 1 | 2 | 3 |
| projectile | 4 | 5 | 5 |
| reduction_swap | 1 | 2 | 2 |
| all_docs | 25 | 28 | 33 |

Unchanged docs: beam_bend 3, lead_screw 2, motor_curves 2, startup 2 (not in all_docs).

### Text similarity old vs new (docs_changes.html summary, final)

| Doc | % words same |
|---|---:|
| chain_belt | 39 |
| drivetrain | 27 |
| gearbox_options | 39 |
| mechanism | 29 |
| pneumatics | 53 |
| projectile | 64 |
| reduction_swap | 12 |

### Old-doc equations removed/unmatched (mathgone.py)

| Source → doc | before restore | after restore (all remaining = corrected/reworded) |
|---|---:|---:|
| chain_belt | 3/5 | 3/5 |
| drivetrain | 6/9 | 3/9 |
| gearbox_options | 0/3 | 0/3 |
| mechanism | 18/23 | 9/23 |
| startup → mechanism | 10/10 | 6/10 |
| pneumatics | 5/5 | 1/5 |
| projectile | 7/23 | 1/23 |
| reduction_swap | 1/1 | 1/1 |

### Doc equations that were wrong vs code and were corrected (doc only)

| Doc | Old | Now |
|---|---|---|
| mechanism (legacy) | G from current: G = (T̃s/Fr)·(nI − Ĩf)/(Ĩs − Ĩf) (inverted) | G = (Fr/T̃s)·(Ĩs − Ĩf)/(nI − Ĩf) |
| mechanism (legacy) | linear speed via 2πr: G = 2πr·ω̃f/ω_free; G = πr·ω̃f/v·(1+√…) | v = rω: G = r·ω̃f/v_free; G = r·ω̃f/(2v)·(1+√(1−4F·v/(T̃s·ω̃f))) |
| mechanism (startup) | V = IR − E | V = IR + E |
| mechanism (startup) | braking current n·I_f | voltage-scaled Ĩ_f |
| mechanism | max-efficiency torque named T_max | T_η (no clash with T̃_max current-limited torque) |
| drivetrain | k_e = 12/ω_f, R = 12/(Is − If) (~2% low) | code: R = 12/Is, k_e = 12(1 − If/Is)/ω_f |
| drivetrain | x = x_prev + v·dt + ½a·dt² with new v (a·dt² too far per step) | uses v_prev |
| chain_belt | β = acos((r₂−r₁)/D) = acos((r₁−r₂)/D) (only true for equal sprockets) | β = acos((r₂−r₁)/D); code always used this form (master js/chain_belt.js and reduction_swap_math.js) |
| chain_belt | solver Newton-Raphson | bisection between |r₂−r₁| and ℓp/2, 100 halvings (old iteration noted) |
| projectile | v0 = secθ0·√(g·d/|tanθt − tanθ0|); Rising stop vy ≤ 0 | v0 = secθ0·√(g·d/(tanθ0 − tanθt)), reject if ≤ 0; Rising stop vy ≥ 0 |
| pneumatics | d called "bore diameter" | rod diameter |
| pneumatics | compressor "starts below trigger" (pass 1 said "always on at start") | on at start only if start pressure < turn-off pressure (defaults 120/120 → off) |

### Possible code issues found (not fixed)

- **amb-mj7.12 (open, P3):** `pneumatics_math.js` divides the pressure update by V = Σ volume·qty·P_tank/120 (120-psi-equivalent storage), not physical volume; a 60 psig tank counts as half its size. Fix would change saved-link results.
- **Reduction swap (not filed):** code uses sprocket pitch diameter teeth·p/π instead of exact p/sin(180°/teeth); small chain sprockets slightly off. Doc states the code's formula.
- **amb-mj7.13 (closed, false alarm):** startup braking If — code already scales by voltage.

### Agent runs

| Pass | Docs | Tokens each (approx) | Time |
|---|---|---|---|
| 1 | 7 docs | 56K–93K | 45–123 s |
| 2 (restore derivations) | 5 docs | 55K–81K | 47–121 s |

## Code Analysis

- `src/js/math/startup_math.js` (read lines 1–41): `p` = motor specs at 12 V already scaled by motor count (Ts by efficiency). `kT = Ts/(Is − p.If)`, `R = 12/(Is − p.If)`, `If = p.If * p.voltage/12`. Current `i = (V − vLocal·ratio·kB)/R + If`, torque `T = kT·(i − If)·ratio`. Braking switch: `stopDist = targetPos − v0²/(2·((kT·(ilim + If)·ratio + load)/MoI))`. Can't-move check: `kT·min(V/R, ilim − If)·ratio <= load`.
- DOCS button: `src/js/ui/calculators.js:32` and `src/pages/index.html:18` open `"../docs/" + data-link + ".pdf"`; index uses `data-link="all_docs"`, mechanism uses `mechanism` (no page links startup.pdf).
- `scripts/docs_pdf_diff.py`: `BIN` = MiKTeX bin path (poppler `pdftotext -bbox`, `pdftoppm -r 80`); compares `git diff --name-only HEAD -- src/docs/*.pdf` against `git show HEAD:<path>`. After a commit, it finds no changes — to re-create the session's comparison, replace `HEAD` with `37f6697` in both git calls (`--name-only 37f6697`, `show 37f6697:`) or check out the old PDFs. shortcut worth noting.
- Tools: `/mingw64/bin/pdftotext` is xpdf 4.00 (first on PATH, no -bbox); MiKTeX bin has poppler pdftotext/pdftoppm/pdfinfo. `latexmk -c` cleans aux; `*.aux/log/out/synctex.gz` gitignored.
- Scratchpad (may be cleared): `C:\Users\Ari\AppData\Local\Temp\claude\s\987099976136\scratchpad\` — `brief.md`, `brief2.md`, `mathgone.py`, `gone.txt`, `docdiff.py` (tex diff), `pdfdiff.py` (same as scripts/docs_pdf_diff.py).

## Files Changed

### Docs (committed in 69b044b)
- `src/docs/mechanism.tex/.pdf` — usage (4 steps, defaults 40 A, 12 V, 90%; winch 10 V; arm/elevator/winch 80%), motor model + tilde scaling, steady state, ratio buttons (STALL at current limit, MAX POWER, MAX EFFICIENCY with dη/dT = 0), Start-Up Simulation (from startup.tex: Kirchhoff → RK4, 1 ms), recommended-ratio logic incl. flywheel/roller, conversions per mechanism type, feedforward kV/kA/kG, "Older Inputs (Saved Links)".
- `src/docs/drivetrain.tex/.pdf` — Using the Page (steps 1–4), motor model from spec points, lumped motors, inductance L, battery coupled solve (duty d, V = d·V_rest − R_sys·d²·I), supply/stator limits, V_bus quadratic, slip current, F=T/r → a, v_prev position, ramp blank = 1200 V/s, stopped < 0.1 m/s, Results section (recommended ratio, sprint time, brownout, kV/kA/kP).
- `src/docs/chain_belt.tex/.pdf` — title "Chain/Belt C-C Distance Calculator", Using section (4 steps), clearance D − r₁ − r₂, full L derivation with β sign fix, bisection solver, rounding to "Multiple of".
- `src/docs/gearbox_options.tex/.pdf` — 6 cards (Goal, Input gear, Cluster gears, Output gear, Spacing, Gearboxes), 1e-9 tolerance, profile-shifted `10(12)` gears, axle clearance vs radius (hex across corners), results by ratio (10/page, +N up to 50), example recomputed by script (49 gearboxes, 30 ratios, best exact 10(12):60, 36:42), screenshot replaced by table.
- `src/docs/pneumatics.tex/.pdf` — Using the page (defaults 60 psig push/pull, 0–150 s, one 35 in³ Clippard tank at 120 psig, compressor on 95 / off 120), energy derivation restored, storage-volume subsection, min(P_work, P_tank) per cycle, cubic compressor fit ×1728/60×14.7.
- `src/docs/projectile.tex/.pdf` — Using section (3 question cards, steps 2–5, starting values), dt = 1 ms, ρ = 1.2754, g = 9.8, exact step without drag, interpolation at target, drag-free derivations restored, launch solve sign, obstacle clearance, drag-fit section kept (projectile_drag.png).
- `src/docs/reduction_swap.tex/.pdf` — 4 steps, Set by C-C/Gears/Belt-chain, ratio = output ÷ input (overdrive ok), parts table, ratio window, gear C-C = (A+B)/40, belt loop length + bisection, overlap exclusion, "(odd)" chain counts.
- `src/docs/all_docs.tex` (new) + `all_docs.pdf` (rebuilt, 33 pp).

### Scripts / config
- `scripts/docs_pdf_diff.py` (new) — PDF comparison HTML generator.
- `.gitignore` — `docs_changes.html`.

### Not committed
- `src/pages/drivetrain.html` — not this session's change (see Open Questions).
- `docs_changes.html` — gitignored output.

## User Feedback & Preferences (REQUIRED — never omit)

- "update/fix the docs for all of the calculators we've updated so far" — scope = refactored pages only.
- "when done save an html to the project root dir showing the side-by-side changes (highlight changes)".
- "show the differences between the built pdfs not the latex code" — the user cares about the rendered output, not LaTeX source.
- "highlight the changes on the built pdfs" — wants marks on the page images, not a separate text table.
- "don't get rid of any of the derivations" — hard rule for docs: derivations are valued; rewrites must keep every step (correct, don't drop).
- "add a P1 bead to review the new docs then handoff" — the docs need human review before being trusted.
- "sync docs changes" (interrupting a handoff step) — commit/push the docs work; done surgically, excluding drivetrain.html.
- Standing (CLAUDE.md): handoff = commit, push, `bd dolt push`, /handoff, close note + `session:` commit.

## Where We're Going

1. **amb-uqd.12 (P1): review the updated docs.** Open each PDF (`src/docs/<page>.pdf`) next to its live page (`python -m http.server 8124`, open `/src/pages/<page>.html`). Check labels/defaults, derivations readable, the corrected equations in the Evidence table, page layout (mechanism 7 pp — check breaks). Compare numbers in the gearbox_options worked example with the live page. To see old vs new highlighted: edit `scripts/docs_pdf_diff.py` to diff against `37f6697`, run it, open `docs_changes.html`.
2. ~~Decide drivetrain.html change~~ — RESOLVED after writing: another session (amb-tas, cb4e4c1 + 58eca04) made and committed this change on purpose (Stop After shown again; comment in drivetrain_math.js updated). drivetrain.tex already describes it as a normal choice (lines 52, 68, 200).
3. **amb-mj7.12 (P3):** decide whether pneumatics storage-volume math is intended; a fix changes saved-link results (name it in the commit, update pneumatics.tex).
4. **Parent step 1 still open:** amb-mj7.1 beam_bend, .4 lead_screw, .5 motor_curves, .6 planetary refactors; then amb-uqd.3/.6/.7/.11 docs (same two-pass lesson: keep derivations from the start) + rebuild all_docs.
5. Optional: delete unused `src/docs/gearbox_options_screenshot.png`; file a bead for reduction_swap sprocket pitch diameter (teeth·p/π vs p/sin(180°/n)) if the user wants it.

## Risks & Blockers

- Docs were checked against code by agents reading it, not against live page numbers; an agent may have misread a default or label. amb-uqd.12 covers this.
- Mechanism doc doubled to 7 pages; layout/page breaks not visually checked.
- `docs_changes.html` box overlay alignment not checked in a browser.
- None from drivetrain.html (resolved by amb-tas).

## Open Questions

- ~~Who changed drivetrain.html?~~ RESOLVED after writing: another session (amb-tas, cb4e4c1 + 58eca04) made and committed this change on purpose (Stop After shown again; comment in drivetrain_math.js updated). drivetrain.tex already describes it as a normal choice (lines 52, 68, 200).
- Is pneumatics' 120-psi-equivalent storage volume intended (amb-mj7.12)?
- Should the reduction swap sprocket pitch diameter use the exact chordal formula?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-uqd.12
bd show amb-uqd

# Reference docs
CLAUDE.md

# Key files to read first
src/docs/mechanism.tex        # biggest rewrite, 7 pp
src/docs/drivetrain.tex
src/docs/all_docs.tex         # merge order + rebuild command
scripts/docs_pdf_diff.py      # old-vs-new highlighted comparison

# Evidence
git show --stat 69b044b
git diff 37f6697 69b044b -- src/docs/*.tex

# Verify current state
git status -s                  # expect clean
for t in test/*.test.js; do node $t; done

# Next action
# amb-uqd.12: review each updated PDF against its live page with the user
```

## Session Closed
**Closed at:** 2026-12-20 23:12
**Commit:** the `session: calculator-docs-update` commit that includes this note
**Session status:** Handed off to next session
