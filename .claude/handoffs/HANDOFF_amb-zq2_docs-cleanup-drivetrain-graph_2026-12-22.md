# Docs brought up to date (mechanism, equation breaks, projectile inputs, startup docs removed) + drivetrain ratio-graph curves restored

**Date:** 2026-12-22
**Status:** COMPLETED (all committed and pushed: dcb015b on `refactor`)
**Bead(s):** amb-abj (closed this session); chain beads amb-zq2, amb-xr8, amb-73m, amb-unu (closed earlier)
**Epic:** Refactor branch — restore functionality lost vs `master`, keep docs current
**Chain:** `amb-zq2, amb-xr8, amb-73m, amb-unu` seq `2`
**Parent:** `HANDOFF_amb-zq2_lost-functionality-review_2026-12-22.md`
**Prior chain:** `HANDOFF_amb-zq2_lost-functionality-review_2026-12-22.md` > this

---

## Since Last Handoff

- Parent "Where We're Going" #2 (update `mechanism.tex` for reverse ratio, blank limit = unlimited, detail graphs, weight/goal optional; rebuild PDF + all_docs) — **done** (81b5a05), then the user edited it further and asked to remove every reference to earlier versions (dcb015b).
- Parent #3 drivetrain losses: **amb-abj done** (8a0d574). amb-e1k (multi-stage ratio inputs) still open.
- Parent open question "Should mechanism.tex describe blank-limit semantics and the reverse-ratio fields?" — answered yes (written in); the old-links section was then removed entirely by the user + this session ("only reference the current calculator version").
- Parent #1 (unreproduced tooltip report) — not raised this session; still open.
- Parent #4/#5/#6 (amb-87j, amb-5h6, amb-osz, amb-7vk, gearbox axle-bore commit naming) — untouched.
- New this session: all docs got an equation page-break fix; `startup.tex/.pdf` deleted with a Netlify redirect; projectile input descriptions; `scripts/docs_pdf_diff.py` gained a base-commit argument.

## Reference Documents

- `CLAUDE.md` — project rules (saved-link compatibility checklist, handoff sequence, architecture: static site, `src/` is Netlify publish folder).
- Beads memory `all-docs-rebuild` (updated this session) — how to rebuild `all_docs.pdf`; notes startup docs deleted + redirect.
- Beads memory `link-version-stays-2` — LINK_VERSION stays "2" until user says otherwise.
- Parent handoff (full review table of 11 lost features, browser test procedure).

## The Goal

The `refactor` branch rebuilt every calculator page; the user is restoring functionality lost vs `master` and keeping the LaTeX/PDF docs (`src/docs/*.tex` → PDFs behind each page's DOCS button and the ALL DOCS button) accurate. This session's end state: docs describe only the current calculators (no "old page"/"earlier versions" text), equations never get separated from their lead-in line across a page break, the projectile doc lists what every input means, the obsolete Startup doc is gone without breaking old PDF links, and the drivetrain ratio graph again shows Free Speed and Push Current vs ratio as the old page did.

## Where We Are

- `src/docs/mechanism.tex` — updated for: blank current limit = no limit (default 40 A stays); blank optional inputs (counterbalance/spring/inertia count as 0; a blank weight counts as 0 when another weight is filled); results without weight/goal (recommendation, time graph, motion graph, feedforward hidden; details open); without load the loaded results + their graphs hidden; MAX buttons set the ratio once; new subsections "Solving for the Ratio" (stall load uses T̃_max) and "Graphs at Every Ratio"; T_max equation notes "just T̃_s when there is no current limit".
- The user then edited mechanism.tex themselves (removed the "Older Saved Links" section I had shortened; un-indented edits) — committed as-is in dcb015b.
- "It combines the old Ratio and Startup calculators" sentence removed from mechanism.tex intro.
- `drivetrain.tex`: removed "Earlier versions of this page used k_e = 12/ω_f and R = 12/(I_s − I_f)…" paragraph and "(Earlier versions used the new v in place of v_prev…)" line.
- `projectile.tex`: Reynolds-number paragraph reworded to not mention earlier versions; "Using the Calculator" Launch/Target/Drag & spin/Obstacle items expanded into sub-lists with symbol + description per field (h_0, v_0, θ_0, d, h_target, Rising/Falling, θ_target, C_D, 2r, m, ω, x_obs, h_obs, Clearance); all "(default …)" removed per user ("remove defaults"); kept "about 0.5 for a smooth ball" guidance for C_D.
- All docs: blank line before every display `equation`/`align` removed (35 in mechanism, 97 across beam_bend 13, chain_belt 5, drivetrain 16, lead_screw 7, motor_curves 12, pneumatics 9, projectile 25, startup 10 — startup now deleted). gearbox_options and reduction_swap had none.
- All docs: `\postdisplaypenalty=10000` inserted inside a display directly followed by another display (11 places: chain_belt 1, mechanism 2, motor_curves 4, projectile 4) — fixed projectile eq (10) starting page 3 apart from eq (9).
- Verified: first non-blank line of every page ≥2 in every PDF is text, not an equation (pdftotext -layout check).
- `startup.tex` + `startup.pdf` deleted (to Recycle Bin via trash hook). `netlify.toml` gained a 301 redirect `/docs/startup.pdf` → `/docs/mechanism.pdf`, placed before the `/*` catch-all. Untested (only works on Netlify).
- `all_docs.tex`: removed the comment line about excluding startup.pdf. all_docs.pdf rebuilt after every docs change.
- `scripts/docs_pdf_diff.py`: optional 2nd arg = base commit (default HEAD); column header shows `before ({BASE})`. `docs_changes.html` (gitignored, ~6.2 MB) regenerated vs `37f6697` (pre-docs-update) — before the "remove earlier versions"/projectile/startup changes; not regenerated after.
- `src/js/ui/drivetrain.js`: ratio sweep now keeps `freeSpeed` and `pushCurrent` per ratio; `drawRatioGraph` adds "Free speed" (BLUE, right axis `ys`, unit from `#free_speed-u`) and "Push current" (ORANGE, right axis `yi`, A per motor) lines; legend shown (first 3 datasets only); tooltip `mode: "index"` lists all three values with title "X:1 (click to use)"; band and your-ratio dashed line have `pointHoverRadius: 0`, your-ratio dot `pointHoverRadius: 6` so hover doesn't mark them.
- `src/pages/drivetrain.html`: ratio-graph ⓘ text adds "Blue = top speed, orange = current per motor while the wheels push at the edge of slipping."
- Tests: all 9 `node test/*.test.js` pass after the drivetrain change.
- Beads: amb-abj closed; amb-uqd.12 (review updated docs) closed at user request at session end (epic amb-uqd still open). Open from parent review: amb-e1k (P2), amb-87j, amb-5h6, amb-osz (P3), amb-7vk (P4). `bd list --status=open --priority=0,1` → none.
- Pushed: git `refactor` d3d0f4a..dcb015b; `bd dolt push` complete.

## What We Tried (Chronological)

1. Read parent handoff → updated mechanism.tex via a Python replace script (asserting each old string unique), moved reverse-ratio derivations from "Older Inputs" into "Solving for the Ratio" with stall load using T̃_max, shortened old-links section. Built with latexmk, no errors/undefined refs.
2. User: "make sure all equations are on the same page as the line before them". Cause: blank line before `\begin{equation}` ends the paragraph → page break allowed. LaTeX's default `\predisplaypenalty=10000` forbids a break directly before an in-paragraph display. Fix: regex delete blank lines before displays.
3. Applied to other docs. Page-top check found projectile p3 starting with eq (10) — break *between* consecutive displays (allowed by `\postdisplaypenalty`=0). Fix: set `\postdisplaypenalty=10000` inside the first display of each consecutive pair (TeX reads it at display end). Rebuilt all; no page starts with an equation.
4. amb-abj: compared master `js/drivetrain.js` (update_ratios_graph: Sprint Time, Free Speed (red, y2), Push Current (green, y3)). Reused `simulate(ratio)` results already computed in the sweep rather than new math. Colors changed to blue/orange because red = your ratio and green = recommended on this graph.
5. Browser check (Chrome ext, server 8124): stale cache handled by `fetch(url,{cache:"reload"})` for page/scripts/css then reload. Datasets confirmed (51 points each), tooltip shows "9.61:1 (click to use) / Sprint time 2.10 s / Free speed 11 ft/s / Push current 84.4 A per motor".
6. User: "dont let graph mouse hover select chosen ratio line" — `mode: "index"` activated same-index points of band/your-ratio datasets. Fixed with `pointHoverRadius` 0 (dot kept at 6). Verified visually.
7. docs_changes.html: first command hung (`wc -l $f` with empty `$f` read stdin — file is gitignored so `git ls-files` found nothing); stopped the task. Script compared to HEAD only → added base arg, ran with `37f6697`.
8. Removing earlier-version references: grep for old/older/legacy/earlier/previous etc.; 4 edits. A stray `pdftotext *.pdf` in a check command could have overwritten a PDF (2nd arg = output) — it errored on >2 args; git status confirmed no damage. Avoid globbing pdftotext.
9. startup docs: confirmed no page/JS links `startup.pdf` (DOCS buttons are per page; startup.html only redirects). Deleted + redirect.

## Key Decisions

- Equations kept with lead-in by removing paragraph breaks (not `needspace`/minipages) — smallest change, LaTeX-native.
- `\postdisplaypenalty=10000` only for display-followed-by-display; risk: a long run of displays can't break (none currently).
- Drivetrain free speed / push current drawn on the same ratio graph with two right axes (like master), not a separate details section; colors blue/orange to avoid clashing with red/green meanings.
- Values come from the existing sweep's simulations — no calculation change, no link-compat impact (no field ids/defaults changed), so link_compat browser check skipped.
- `docs_changes.html` regenerated vs `37f6697` (old docs) to keep its meaning "old docs vs current".
- Old-links docs removed entirely (user: only reference the current calculator version). Code-level legacy handling unchanged.
- Startup PDF URL kept alive with a 301 to mechanism.pdf rather than keeping the file.

## Evidence & Data

### Commits this session
| Hash | Summary |
|---|---|
| 81b5a05 | Docs: mechanism.tex for reverse ratio, blank limit, detail graphs; keep equations with their lead-in |
| 8a0d574 | Drivetrain: free speed and push current curves on the ratio graph [amb-abj] |
| dcb015b | Docs: only the current calculators; projectile input descriptions; drop startup docs (also user edits to chain_belt, gearbox_options, pneumatics, mechanism; docs_pdf_diff.py base arg; netlify redirect) |

### docs_changes.html summary (vs 37f6697, before the last docs commit's edits)
| PDF | pages old→new | % words same |
|---|---|---|
| beam_bend | 3→3 | 100 |
| chain_belt | 2→2 | 38 |
| drivetrain | 2→4 | 26 |
| gearbox_options | 3→3 | 39 |
| lead_screw | 2→2 | 98 |
| mechanism | 3→7 | 32 |
| motor_curves | 2→2 | 94 |
| pneumatics | 1→3 | 53 |
| projectile | 4→5 | 62 |
| reduction_swap | 1→2 | 12 |
| startup | 2→2 | 100 (now deleted) |

### Equation-break fix counts
| File | blank lines removed | postdisplaypenalty added |
|---|---|---|
| mechanism | 35 | 2 |
| beam_bend | 13 | 0 |
| chain_belt | 5 | 1 |
| drivetrain | 16 | 0 |
| lead_screw | 7 | 0 |
| motor_curves | 12 | 4 |
| pneumatics | 9 | 0 |
| projectile | 25 | 4 |

### Page tops after fix (projectile)
p2 "Where Does My Shot Land?…", p3 "where the − root is the Rising crossing…", p4 "so this works out to…", p5 "We would like to solve for…". Mechanism 7 pages, drivetrain 4.

### Drivetrain graph check (default inputs)
Datasets: Sprint time 51 pts (y), Free speed 51 (ys), Push current 51 (yi), Recommended 10, Your ratio 2 + 1. Hover at 9.61:1 → 2.10 s / 11 ft/s / 84.4 A per motor; at 8.16:1 → 1.95 s / 13 ft/s / 98.9 A per motor.

### Tests
`node test/<name>.test.js` — drivetrain_math, mechanism_advice, mechanism_legacy, mechanism_math, mechanism_presets, pneumatics_math, projectile_math, reduction_swap_math, startup_math: all ok.

## Code Analysis

- `src/js/math/mechanism_math.js`: `maxMotorTorque(state)` — `currentLimit > 0 ? Ts/(Is−If)·max(0, limit−If) : Infinity`, min with Ts. UI passes `limit * n` where `limit = num("#maxI") || Infinity`, so blank limit → T̃_s.
- `solveMechanismRatio(state, key, value)` keys rot_f, lin_f, st_load (uses maxMotorTorque), rot_l, lin_l (larger quadratic root), current, st_volt. Returns NaN when no positive finite ratio.
- `src/js/ui/mechanism.js:15` `fromStartup = location.hash === "#startup"`; old Startup links get maxI 60, old Ratio links get blank maxI (no limit) and radius 1 in. `calculators.js:145` replaceState drops the hash.
- `src/pages/startup.html` is just `location.replace("mechanism.html" + search + "#startup")`.
- `src/js/ui/drivetrain.js` `sweep()` returns `{ratio, time, freeSpeed, pushCurrent}`; `simulate(ratio)` (line ~387) divides freeSpeed by `#free_speed-u`. pushCurrent per motor = `(Tslip_k/ratio/(km·eff) + If)/n` from `drivetrain_math.js` (independent of current limit).
- `scripts/docs_pdf_diff.py root [BASE]` — needs MiKTeX poppler (`BIN` path); compares `git diff --name-only BASE -- src/docs/*.pdf`, excludes all_docs.pdf.

## Files Changed

### Source code
- `src/js/ui/drivetrain.js` — sweep keeps freeSpeed/pushCurrent; ratio graph extra lines, axes, legend, index tooltip, hover radii.
- `src/pages/drivetrain.html` — ratio graph ⓘ text.

### Docs
- `src/docs/mechanism.tex/.pdf`, `drivetrain.tex/.pdf`, `projectile.tex/.pdf`, `beam_bend`, `chain_belt`, `lead_screw`, `motor_curves`, `pneumatics` (.tex/.pdf), `gearbox_options.pdf`, `reduction_swap.pdf`, `all_docs.tex/.pdf`.
- Deleted `src/docs/startup.tex`, `src/docs/startup.pdf`.

### Config / scripts
- `netlify.toml` — `/docs/startup.pdf` → `/docs/mechanism.pdf` 301.
- `scripts/docs_pdf_diff.py` — base commit argument.
- `docs_changes.html` (gitignored output, root).

## User Feedback & Preferences

- "read most recent handoff. update docs accordingly".
- "made some changes. make sure all equations are on the same page as the line before them. rebuild" — then "do the same for the other docs".
- "commit" (small commits as they go).
- "take abj"; "dont let graph mouse hover select chosen ratio line"; "close and commit".
- "update docs_changes.html".
- "remove any references in the docs to earlier versions. only reference the current calculator version".
- "add descriptions of variables to projectile 'using the calculator'" then mid-turn "remove defaults" (no default values listed in docs).
- Asked whether startup.tex is still needed and what `mechanism.html#startup` is; chose "delete startup.tex and startup.pdf, add the redirect".
- "commit and handoff"; then "close uqd.12".
- The user makes their own doc edits between requests (chain_belt, gearbox_options, pneumatics, mechanism) — commit them along with ours, mention them.

## Where We're Going

1. amb-e1k (P2): drivetrain 3-stage ratio inputs g1a:g1b..g3a:g3b + Overall (master drivetrain.html:138-159); needs link-compat handling for old links that set them.
2. Ask the user about the unreproduced "tooltips don't work" report from the parent session.
3. amb-87j (Startup dt/tmax, current-limited overlay, red timeout segment), amb-5h6 (motor_curves stock specs), amb-osz (gearbox >50 others) — P3.
4. amb-7vk: confirm footer FIRST Updates Now logo link removal intent.
5. Name the gearbox_options axle-bore radius change in a commit message if still unnamed.
6. Optionally update drivetrain.tex to mention the free speed / push current curves on the ratio graph (not done), and regenerate docs_changes.html.

## Risks & Blockers

- Netlify redirect for startup.pdf untested until deploy.
- Drivetrain graph not tested at phone widths (two right axes may crowd at 375 px).
- `.tex` files now saved with LF; git warns it will convert to CRLF — harmless.
- `pdftotext a.pdf b.pdf` writes into b.pdf — never glob PDFs into pdftotext.

## Open Questions

- What did the user see for "tooltips don't work" (parent)?
- Should drivetrain.tex describe the restored ratio-graph curves?
- Is amb-7vk footer removal intentional?

## Quick Start for Next Session

```bash
bd ready
bd show amb-e1k
# Key files
src/pages/drivetrain.html  src/js/ui/drivetrain.js  src/js/math/drivetrain_math.js
git show master:drivetrain.html | sed -n 130,165p   # old multi-stage ratio inputs
# Verify
for f in test/*.test.js; do node $f; done
# Next action: amb-e1k drivetrain multi-stage ratio inputs (with link-compat for old g1a.. params)
```

## Session Closed
**Closed at:** 2026-12-22
**Commit:** the `session: docs-cleanup-drivetrain-graph` commit that includes this note
**Session status:** Handed off to next session
