# Calculator outputs styled as results (read-only fields) on every page

**Date:** 2026-12-19
**Status:** COMPLETED (committed 9bd4707, pushed to origin/refactor, beads dolt-pushed)
**Bead(s):** amb-7fb (closed)
**Epic:** none (branch `refactor`: calculator pages rebuilt from `master`)
**Chain:** `amb-658` seq `4`
**Parent:** `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > this

---

## Related Handoffs

- `HANDOFF_amb-kxy_drivetrain-sim-physics_2026-12-12.md` — drivetrain sim physics; "add drivetrain_sim test" still open.
- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md` — drivetrain 375/768 px width check still open.

## Since Last Handoff

- Parent (seq 3, same session, written right before this work) planned amb-uqd.1 (rebuild `docs/drivetrain.pdf` + `all_docs.pdf`) as next. **Not done** — the user instead asked: "make sure all outputs are clearly outputs and not inputs (main gear ratio, build it gears total, etc)".
- New bead **amb-7fb** created for it and closed after commit `9bd4707`.
- Parent's open questions (drivetrain.tex content, "stopping marker" meaning, all_docs order) still open — untouched.
- Parent's Risks unchanged; no new calculation changes, so no saved-link meaning changes.
- Same session continued after the parent handoff was closed; the parent's "Session Closed" note is therefore premature but accurate for its own scope.

## Reference Documents

- `CLAUDE.md` — handoff sequence; "Saved links" checklist (items 1–4). This change touches no field ids/defaults/option values/unit factors, so checklist items 1–3 don't apply; item 4 reasoning below.
- `AGENTS.md` — mirror of CLAUDE.md.

## The Goal

Make every calculator page show computed values so a student can tell at a glance they are results, not boxes to fill in. Scope chosen by the user: **all calculator pages** (not just the refactored Mechanism and Drivetrain). The user chose to **keep the main "Gear ratio" box as an input** (it is editable and also fills from the recommendation/graph clicks). Saved links must keep their meaning.

## Where We Are

- **Shared style** appended to `css/calculators.css` (loaded by every calculator page; not by `index.html` or the `startup.html` redirect):
  ```css
  input[readonly], textarea[readonly] {
      border-color: transparent !important;
      background-color: #eef3ef !important;
      box-shadow: none;
      font-weight: 650;
      color: var(--text, inherit);
      cursor: default;
  }
  input[readonly]:focus, textarea[readonly]:focus { outline: none; }
  ```
  `!important` beats `main.css` `input[type=number], input[type=text]:not(.title), select { border: 1px solid #c9d1cc; background-color: #fff }` and per-page rules.
- **`css/drivetrain.css`:** `div#ratio-details input[readonly]` slimmed to `width: 4.5em; background: transparent !important; padding: 0 2px 0 0; text-align: right;` — results table keeps its plain (untinted) look; the rest (bold, no border, colour) now comes from the shared rule. `pointer-events: none` removed (values can be selected/copied).
- **Mechanism (`mechanism.html`, `js/mechanism.js`):** already-readonly `#total-ratio`, `#rot_f #lin_f #rot_l #lin_l #current #st_load #st_volt #eff` now get the style. Preset motor specs `#mot_wf #mot_ts #mot_if #mot_is` changed `disabled` → `readonly` in HTML; motor-select handler now does `$("input.motor-prop").prop("readOnly", …); $("select.motor-prop").prop("disabled", …)` (Custom → editable; preset → result look, unit menu `#mot_ts-u` disabled).
- **Drivetrain (`drivetrain.html`, `js/drivetrain.js`):** same motor-spec change (`$("input.motor-prop").prop("readOnly", !!m); $("select.motor-prop").prop("disabled", !!m);`). Results `#free_speed #push_current #sprint_time #min_volt` already readonly.
- **Beam bending:** `btwn-/cant-/twist-` `weight` and `del` (6 inputs) `disabled` → `readonly`; `js/beam_bend.js` material handler toggles `readOnly` (3 + 3 occurrences) on `-E`, `-G`, `-dens` instead of `disabled`.
- **Chain/belt:** `#p #diam1 #diam2 #width #thickness #adder #weight #load_rating #links #dist #chain_length #clearance` `disabled` → `readonly`; `js/chain_belt.js` toggles `readOnly` for `#p` (Custom chain type) and for `div.bylinks-*/bydist-* input` (driving-mode radios).
- **Lead screw:** `#eff #equiv_radius #backdrive` → `readonly`. Force/speed fields (`force traise tlower lraise llower lin rot`) **left as inputs** — two-way solver.
- **Pneumatics:** `#tanks_total` → `readonly`; row template in `js/pneumatics.js` `.fpush`/`.fpull` → `readonly`. HTML row 0 (placeholder shown when no cylinders) left fully `disabled`.
- **Planetary:** `textarea.ratio-options` → `readonly`.
- **Projectile:** `#reynolds` → `readonly`; new top-level helper `setOutput(els, on)` in `js/projectile.js` replaces 6 `.find("*").addBack().attr("disabled", …)` calls in the mode switch.
- **Reduction swap:** `#g_cc #belt_cc` → `readonly` (only visible in some modes).
- **Not changed:** Gearbox options (results are a table/text), Motor curves (motor specs are hidden unless Custom; row 0 placeholder all disabled).
- **Tests:** all 5 node tests pass. `test/link_compat.js` filter (line 58) already skips `e.disabled || e.readOnly`, so its field set is unchanged.
- **Commit:** `9bd4707 Calculators: show outputs as results, not input boxes [amb-7fb]`, pushed `7209632..9bd4707`; `bd dolt push` → "Push complete."

## What We Tried (Chronological)

1. **Survey:** `grep readonly` → only `mechanism.html` (9) and `drivetrain.html` (4) used readonly; only drivetrain's `#ratio-details` had a results style. Screenshot of Mechanism step 4: gear-builder Total looked exactly like the stage inputs.
2. **Asked the user** (AskUserQuestion): Gear ratio box → "Keep as input"; scope → "All calculator pages".
3. **Old pages survey:** old pages use `disabled` for three different things — computed outputs, preset/lookup-locked values, and mode-switching fields. Also checked which ids each page's JS writes with `.val(x)` but aren't marked: found lead_screw's solver fields, projectile's mode fields, chain_belt `#approx` (an input copied from dist).
4. **Saved-link check:** `url_query_set` (js/calculators.js) saves only on a user `change` event; `url_query` loads via `.val()`, which works on readonly/disabled alike → no link impact.
5. **First browser check** (iframes for 11 pages): style not applied — cached `css/calculators.css`. Fixed by `fetch(url, {cache:"reload"})` for each changed file then reloading. Second check: style `rgb(238,243,239)`, transparent border, weight 650 on all pages.
6. **Found preset motor specs** on Mechanism/Drivetrain still `disabled` → switched to readonly (same category as beam materials/chain sizes).
7. **Projectile bug in first helper:** `setOutput` made every number input under the class readonly, including the whole `#drag` card (class `initial-driven` on the container), so in "Find Launch Values" the unused drag fields looked like outputs. Fixed: only number inputs that carry the class themselves (`els.filter("input[type=number]")`) go readonly; everything else under them is `disabled` as before. Re-verified modes 1/2/3/1.
8. **Verified mode switches:** chain_belt by_d → `approx:in links:out dist:out chain_length:out clearance:out`; by_l → `links:in dist:out chain_length:out clearance:out` (approx hidden).

## Key Decisions

- **`readonly` = output, everywhere.** One CSS rule keyed on the attribute; no new class. Rejected: an `.output` class (needs markup on every field and JS sync).
- **Lookup/preset values count as outputs** (beam material E/G/density, chain sizes and pitch, preset motor specs) — they're filled by the page and can't be typed; Custom makes them editable inputs again.
- **Main Gear ratio stays an input** — user's choice (it's typeable, fills from recommendation and graph clicks).
- **Lead screw force/speed fields stay inputs** — typing into any one makes it the "given" (radio + `--selected` green highlight). Readonly would break the solver.
- **Unit `<select>`s next to outputs stay `disabled`** (no `readonly` for selects; changing units on a computed value was never allowed).
- **Placeholder rows stay `disabled`** (Motor curves and Pneumatics row 0, shown as the empty state).
- **Drivetrain results table keeps no tint** (`background: transparent !important`) — it's a compact table, tint would look busy.
- **Pale tint `#eef3ef`** close to `--selected: #e8f3ea` (main.css) but greyer; bold 650 matches drivetrain's previous results style.

## Evidence & Data

### Read-only (output) fields visible per page after the change (browser, 1200×900 iframe, defaults)

| Page | Visible readonly fields | Visible disabled inputs |
|---|---|---|
| mechanism | mot_wf, mot_ts, mot_if, mot_is, total-ratio, rot_f, lin_f, rot_l, lin_l, current, st_load, st_volt, eff | 0 |
| drivetrain | mot_wf, mot_ts, mot_if, mot_is, free_speed, push_current, sprint_time, min_volt | 0 |
| beam_bend | btwn-E, btwn-G, btwn-dens, btwn-weight, btwn-del | 0 |
| chain_belt | p, diam1, diam2, width, thickness, adder, weight, load_rating, links, dist, chain_length, clearance | 0 |
| lead_screw | eff, equiv_radius, backdrive | 0 |
| pneumatics | tanks_total | 11 (row 0 placeholder) |
| projectile (mode 1) | hf, thf | 0 |
| planetary | ratio-options (textarea) | 0 |
| reduction_swap | none visible at defaults (g_cc, belt_cc are mode-dependent) | 0 |

Computed style on readonly: `background rgb(238, 243, 239)`, `border-top-color rgba(0,0,0,0)`, `font-weight 650`.

### Before (first iframe pass, stale CSS) — what outputs looked like
- beam_bend/chain_belt/lead_screw/mechanism/projectile readonly: `rgb(255,255,255)` bg, `rgb(201,209,204)` border, weight 400 — identical to inputs.
- drivetrain `#ratio-details` only: transparent, weight 650.

### Projectile modes after fix (`OUT` = readonly, `off` = disabled)
| Mode | State |
|---|---|
| 1 Find target by distance | h0 in, v0 in, th0 in, dist in, hf OUT, thf OUT, drag in |
| 2 Find target by height | dist OUT, hf in, thf OUT |
| 3 Find launch values | v0 OUT, th0 OUT, dist/hf/thf in, cd/diam/mass/rotation off |
| 1 again | same as first mode 1 |

### Commits this session (whole chain seq 3–4)
| Hash | Bead | Summary |
|---|---|---|
| af0ca4e | amb-cfc.1 | drivetrain battery/current solved together (calc change) |
| 988e7ab | amb-cfc.2 | slip overlay from launch |
| 4593351 | amb-cfc.3 | braking-start marker |
| a0c4a19 | amb-cfc.4 | battery axis title |
| 7209632 | — | session close seq 3 |
| 9bd4707 | amb-7fb | outputs styled as results |

## Code Analysis

- `js/calculators.js` `url_query()` sets `.val(val)` then triggers `change`; `url_query_set()` writes only the element whose `change` fired. Programmatic `.val()` on outputs doesn't fire change → outputs never enter links. Readonly vs disabled makes no difference here.
- `test/link_compat.js:58`: `.filter(e => !e.disabled && !e.readOnly && !outputs.includes(e.id) && !baseKeys.has(e.id))` — fields it varies.
- `js/projectile.js` top:
  ```js
  function setOutput(els, on) {
      const computed = els.filter("input[type=number]");
      computed.prop("readOnly", on);
      els.find("*").addBack().not(computed).attr("disabled", on);
  }
  ```
  Called in the mode switch: mode 1 `setOutput($(".initial-driven, .target-distance-driven"), false); setOutput($(".target-height-driven"), true);` etc. `#thf` carries two classes — enabled first, then set readonly, so call order matters.
- `js/projectile.js:160` still reads `$("input#drag-e").prop("disabled")` (checkbox; still disabled-toggled — correct).
- `js/lead_screw.js` ~116: radio change paints `background-color: white` / `var(--selected)` inline on the force/speed inputs — would conflict with a readonly tint if those ever became readonly (`!important` in the shared rule would win).
- Old-page CSS `css/lead_screw.css:11 input:disabled { background-color: #d0ded0 }` — still applies to any remaining disabled input there (none visible by default).

## Files Changed

### Styles
- `css/calculators.css` — shared readonly result style (+13 lines).
- `css/drivetrain.css` — `#ratio-details` readonly rule reduced to width/transparent/padding/align.

### Pages (HTML)
- `mechanism.html`, `drivetrain.html` — motor-spec inputs `disabled` → `readonly`.
- `beam_bend.html` (6), `chain_belt.html` (12), `lead_screw.html` (3), `pneumatics.html` (1), `projectile.html` (1), `reduction_swap.html` (2), `planetary.html` (textarea) — `disabled` → `readonly`.

### Scripts
- `js/mechanism.js`, `js/drivetrain.js` — motor-select toggles readOnly on inputs, disabled on the unit select.
- `js/beam_bend.js` — material lock via readOnly.
- `js/chain_belt.js` — pitch and driving-mode toggles via readOnly.
- `js/pneumatics.js` — row template fpush/fpull readonly.
- `js/projectile.js` — `setOutput` helper, 6 call sites.

### Tests
- none added; 5 existing node tests pass.

## User Feedback & Preferences (REQUIRED — never omit)

- "make sure all outputs are clearly outputs and not inputs (main gear ratio, build it gears total, etc)" — the request.
- Gear ratio box: chose **"Keep as input"** over "result look, still editable" (recommended) and "pure output".
- Scope: chose **"All calculator pages"** over "Mechanism + Drivetrain" (recommended).
- "Commit" — approved the commit (no push asked then; push done as part of handoff).
- "handoff" — full CLAUDE.md sequence pre-authorized.
- Earlier this session: commit each bead separately; close epics when children done; bead descriptions are terse — interpret, verify in the browser, explain the reading.

## Where We're Going

1. **amb-uqd.1** (carried from parent): rebuild `docs/drivetrain.pdf` (`cd docs && latexmk -pdf drivetrain.tex`), considering whether `drivetrain.tex` should describe the duty-cycle battery model and battery-current supply limit (af0ca4e); then rebuild `docs/all_docs.pdf` as a merge of the 11 PDFs (order to confirm; `pdfpages` wrapper; document the command in CLAUDE.md + bd memory `all-docs-rebuild`).
2. Optional check: view Reduction swap in the modes that show `#g_cc`/`#belt_cc`, and Pneumatics with a cylinder added (fpush/fpull rows), to confirm the result look there — not seen on screen this session.
3. Drivetrain sim node test; "Browned out" overlay sampling (from parent).
4. amb-uqd.2, amb-vbr.6, amb-mj7.x refactors — when refactoring an old page (amb-mj7.x), keep `readonly` = output convention.

## Risks & Blockers

- **Unseen states:** reduction_swap outputs and pneumatics per-cylinder forces verified only by markup, not visually.
- **Lead screw** inline background colours on solver fields could look like the result tint to some users (`--selected` green vs `#eef3ef`).
- **Browser caching:** users with cached `calculators.css` won't see the new style until reload; no `?v=` cache-busting yet.
- **Port 8123:** stale python server pid 5880 holds it; `launch.json` hardcodes 8123.

## Open Questions

- Should lead screw's non-given solver fields get a lighter "computed" hint while staying editable?
- Parent's: drivetrain.tex content; "stopping marker" meaning; all_docs order.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-uqd.1
bd memories all-docs

# Reference docs
CLAUDE.md   # handoff sequence + saved-links checklist

# Key files to read first (not exhaustive — explore adjacent code too)
css/calculators.css       # shared readonly result style (end of file)
js/projectile.js          # setOutput helper
docs/drivetrain.tex       # next doc to build

# Verify current state
for f in test/*.test.js; do node $f; done
# browser: http://localhost:8123/chain_belt.html — outputs tinted bold, inputs white

# Next action
cd docs && latexmk -pdf drivetrain.tex   # then rebuild all_docs.pdf
```

## Session Closed
**Closed at:** 2026-12-19
**Commit:** the `session: output-styling` commit that includes this note
**Session status:** Handed off to next session
