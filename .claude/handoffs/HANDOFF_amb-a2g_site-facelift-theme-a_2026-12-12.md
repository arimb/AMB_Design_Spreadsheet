# Site-wide face lift: clean light theme (mockup A) on every page, footer v2 / © 2027 / no FUN logo, Mechanism Calculator alignment and equal-height rows

**Date:** 2026-12-12
**Status:** COMPLETED (bead amb-a2g closed); changes UNCOMMITTED on `refactor` (user's args: "Do not commit unless user approves")
**Bead(s):** amb-a2g (closed). Still open from earlier: amb-vbr (epic), amb-vbr.6 (deferred minors)
**Epic:** follow-on polish to the Combined Mechanism Calculator (epic amb-vbr), widened to the whole site
**Chain:** `amb-2yb, amb-iv6` seq `4`
**Parent:** `HANDOFF_amb-0aq_layout-tooltips-stable_2026-12-12.md`
**Prior chain:** `HANDOFF_amb-2yb_ui-checks-helpers_2026-12-12.md` > `HANDOFF_amb-iv6_helper-inputs-ff-layout_2026-12-12.md` > `HANDOFF_amb-0aq_layout-tooltips-stable_2026-12-12.md` > this

---

## Related Handoffs

- `HANDOFF_AMB_Design_Spreadsheet-vbr_mechanism-calculator-merge_2026-12-12.md` — original merge of the Mechanism Ratio + Startup pages (epic amb-vbr). Background only.

## Since Last Handoff

- Parent's step 1 ("user reviews the new layout") happened: the user's verdict was "the whole page needs a face lift, the UI is terrible". This session therefore became a visual redesign instead of layout tweaks.
- Scope widened from the Mechanism page to the **whole site** (user picked "Whole site" when asked).
- Parent's tooltip decision partly reversed: the Feedforward heading tooltip is now **visible text below the table** (user request). All other ⓘ tooltips stay.
- Parent's open physics questions (roller 100% vs 80% voltage, counterbalance locations, continuous rigging worst case) are **still unanswered**, carried forward.
- Parent's optional steps (amb-vbr.6 minors, cos θ arm gravity, docs PDF / Electron rebuild, push/PR) untouched.
- Parent risk "header/footer 8 px horizontal scroll at 1280 (shared CSS)" is resolved as a side effect: `body { overflow-x: hidden }` replaced the old `overflow-y: overlay` in `css/main.css`.
- New bead amb-a2g created and closed this session.

## Reference Documents

- `CLAUDE.md` (project) — beads; conservative profile (no commit/push without explicit OK).
- Parent handoff above — full description of the v2 calculator layout (tooltips, `fitLabels`, step 4 grid, row pairs).

## The Goal

The AMB Robotics Calculator (ambcalc.com + Electron app) is a set of static HTML calculator pages for FRC students sharing `css/main.css` and `css/calculators.css`. The user found the UI "terrible": thick black 3 px card borders, sage-green card fills, Verdana, square bordered buttons, misaligned content. This session replaced the look site-wide with a clean light theme (white cards with soft shadow on a light gray page, system font, rounded inputs, dark green only for header / step numbers / buttons / highlights), fixed spacing and alignment on the Mechanism Calculator, made paired cards in a row the same height, moved the feedforward notes out of a tooltip, removed the FUN logo from the footer, and bumped the footer to © 2027 / v2.

## Where We Are

- **Theme A is live in the real CSS** (no override file): `css/main.css` `:root` variables were rewritten, so every page using `var(--light)`, `var(--med-light)` etc. picks up the new colors.
- New CSS variables in `css/main.css :root`: `--page #f3f5f4` (page bg), `--line #dfe4e1` (borders), `--muted #5d6b62` (secondary text), `--text #1d2621`, `--radius 10px`, `--shadow` (two soft shadows). Existing ones remapped: `--white #fff`, `--light #fff` (card bg), `--med-light #3f7d4a` (accent / buttons), `--med-dark #2f5d36` (header), `--dark #2f5d36`, `--selected #e8f3ea`.
- Font: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, 15 px, line-height 1.4 (was Verdana 0.9em).
- Buttons (`css/main.css`): no border, 6 px radius, white bold text on `--med-light`; hover `--dark`. Header buttons: translucent white (`rgba(255,255,255,.12)`) with a thin light border, 0.8em, single line.
- Inputs/selects (`css/main.css`): 1 px `#c9d1cc` border, 6 px radius, white bg, `font: inherit`; focus ring `2px rgba(63,125,74,.35)`.
- Cards (`css/calculators.css div.page-element`, `css/mechanism.css details.page-element`): 1 px `--line` border, `--radius`, `--shadow`, padding 16px 20px, margin 8px.
- Header: dark green, white text, 1.5em h1, soft shadow, 16 px gap below. The project-title `input.title` is now white text with a translucent underline.
- Footer on **all 12 pages with a footer**: FUN logo `<a class="fun-logo">` and the balancing empty `<div>` removed; text centered, muted, 0.85em; "© 2027" and "v2". `startup.html` has no footer (unchanged).
- `package.json` version 1.3.1 → **2.0.0**.
- Header labels made single-line on all pages: `COPY<br>LINK` → `COPY LINK` (11 calculator pages); index `ALL DOCS`, `EXCEL ARCHIVE`, `OFFLINE INSTALLER`. `div.units-buttons` is now `flex-direction: row` (IMPERIAL / METRIC side by side).
- Dead selector cleanup: `$("a.fun-logo, a.contact")` → `$("a.contact")` in `js/calculators.js:53` and `index.html:24`.
- **Mechanism page** (`css/mechanism.css`):
  - `main { align-items: stretch }` → paired cards in a row are equal height (step 2 + 3 both 295 px; ff + ratio graph both 332 px at 1280×900).
  - `div.page-element.step, .graph-el, #ff { justify-content: flex-start }` — needed because calculators.css centers card content vertically, which pushed step 2's heading below step 3's once cards stretched.
  - All card titles unified: `div.page-element > h2, > h3, details > summary h3` 1.1em / 650 weight / flex with 8 px gap / 12 px bottom margin.
  - `span.step-num` fixed size 1.5rem circle, 0.85rem font, accent bg.
  - Preset tiles: white, 1 px border, radius, hover `#f4f8f5` + accent border, selected `--selected` bg + 2 px accent ring.
  - Labels in forms are `--muted`, `margin: auto 10px auto 0`; `div.field { min-height: 2em }` for even row rhythm.
  - Checks list: `#f7f9f8` rows, 8 px radius, 4 px colored left stripe.
  - Ratio field `#rat` has a 2 px accent border; gear builder left divider is 1 px `--line`; "driving/driven" small labels muted.
  - `span.tip` icons are light gray `#8a978f`.
- **Step 4 markup**: `p#recommendation` moved inside `div.answer-main` (above `.ratio-field`) so the recommendation and the ratio field center on the same axis (left column), not across the whole card.
- **Feedforward**: heading tooltip removed (`<h3>Feedforward estimates</h3>`); two `p.ff-notes` paragraphs after the form (muted, 0.85em): the "starting values … expect to fine-tune" note and the "kP, kI and kD can't be worked out…" note. `div#ff div.form` is left-aligned (`align-self: stretch; margin: 0`), label min-width 3em, so table, units and notes share one left edge.
- **Other pages** (sed over page CSS): every `Npx solid black` border → `1px solid var(--line)`; `#b3bdb3` panels → `var(--page)`; `whitesmoke` table bg → `#fff`; delete buttons gray → `#8a978f` / hover `var(--muted)`, radius 0 → 6 px; gearbox `1.5px solid black` gear-list dividers → `1px solid var(--line)`.
- **Index tiles** (`css/index.css button.sheet`): white card, dark text, 1 px border, radius, soft shadow; hover tinted + accent border (was dark green with 3 px border and heavy drop shadow).
- **Beam bending tabs** (`js/beam_bend.js:6-7`): unselected tabs `var(--page)`, selected `var(--light)` (white, merges into the tab body). Was med-light green / yellow `--selected`.
- Tests: all 4 node test files pass. Console on mechanism: 0 errors from this work.
- Mockup files `.claude/mockups/a.css`, `c.css` were deleted (to Recycle Bin via the trash hook) after A was applied.

## What We Tried (Chronological)

1. **Read parent handoff, screenshotted the page at 1280×900** (arm preset). Saw the old sage look: thick black borders, green fills, Verdana, square buttons.
2. **Asked scope + direction** (AskUserQuestion). User: scope = "Whole site"; direction = "make mockups for A and C" (A = clean light with green accent, C = keep sage, refine).
3. **Built mockups as live override stylesheets** in `.claude/mockups/a.css` and `c.css`, injected with JS (`<link class="mock">`) on the running page and screenshotted top + bottom. Chosen over drawn mockups because they show the real page. Both rendered fine; A looked most modern.
4. **User chose A** plus: remove FUN logo, © 2027, v2, fix spacing/alignment, equal-height rows, ff notes below.
5. **Footer script** (`scratchpad/footer.py`, exact-count asserts) over all `*.html`: removed logo anchor + empty div, year and version. 12 pages ok. Bumped `package.json` to 2.0.0. Cleaned the dead `a.fun-logo` selector.
6. **Merged theme A into `css/main.css` and `css/calculators.css`** via a Python script with exact-match asserts (variables, h1, title input, body overflow, links, header, buttons, header buttons, inputs, tipso radius, footer, card style, h3). Removed the obsolete `input[type=number] { size: 20 }` and gray number-input border rules.
7. **Mechanism CSS** script: stretch rows, tip color, step-num, preset tiles, blurb muted, hints muted, label column, ratio input accent, checks, details card.
8. **First browser check showed old styles** — http.server responses were cached. Fixed by `fetch(url, {cache: 'reload'})` on every stylesheet/script + the HTML, then `location.reload()`. Use this trick again; a normal reload is not enough.
9. **Found alignment bugs** after the theme landed: (a) stretched cards vertically centered their content (calculators.css `justify-content: center`), so step 2's heading sat ~15 px lower than step 3's; (b) h2 vs h3 card titles differed in size; (c) header buttons wrapped (COPY/LINK, IMPERIAL over METRIC); (d) step 4 recommendation centered across the full card while the ratio field centered in the left column; (e) feedforward form centered while notes were left-aligned. Fixed each (see Where We Are).
10. **First COPY LINK fix** hid `<br>` with CSS → rendered "COPYLINK" (no space). Replaced `<br>` with a space in the HTML instead and removed the CSS rule.
11. **Checked other pages**: index (tiles still old green), drivetrain (black canvas borders), motor curves / pneumatics (gray `#b3bdb3` list panels, black dividers, square gray DELETE), beam bending (green tabs with black text, black borders), gearbox options (black dividers). Fixed with sed + index.css + beam_bend.js edits; re-screenshotted index, beam bending, pneumatics, gearbox options — consistent.
12. **Final checks**: equal heights measured, 400×800 overflow test 0 for all 8 mechanism cards, node tests pass, viewport reset to desktop.

## Key Decisions

- **Theme in the shared CSS, not an extra theme file**: rewriting `:root` variables in `main.css` re-colors every page that already uses them. Rejected: keeping `a.css` as an override layer (two sources of truth).
- **Mockups as real override CSS on the live page** instead of drawings: user sees actual layout. Rejected: ASCII/HTML mock drawings.
- **Variables remapped, not renamed** (`--light` now means card white, `--med-light` the accent): keeps all page CSS working without touching each selector. Downside: names no longer describe the colors.
- **`main { align-items: stretch }` + `justify-content: flex-start` on cards** for equal-height rows. Rejected: fixed heights / grid rewrite.
- **Recommendation moved into `div.answer-main`** (HTML) rather than CSS tricks, so both centered items share one column. `#recommendation` is addressed by id in JS, so placement doesn't matter to the code.
- **Feedforward form left-aligned** while other forms stay centered: the notes are paragraphs, and a centered table above left-aligned text looked broken. Steps 2/3 keep the centered form the user asked for earlier.
- **COPY LINK: change the HTML text**, not hide `<br>` in CSS (hiding gave "COPYLINK").
- **Beam tabs: page-gray unselected / white selected** (modern tab look) instead of green / yellow.
- **package.json bumped to 2.0.0** to match "v2". The index "OFFLINE INSTALLER" link still points at the existing `...-1.3.1 Setup.exe` (file exists); left alone because no new installer was built.
- **Did not commit**: the user's /handoff args say "Do not commit unless user approves".

## Evidence & Data

### Layout measurements (mechanism.html, arm preset, 1280×900)

| Card | top (px) | height (px) |
|---|---|---|
| step-motor | 364 | 295 |
| step-load | 364 | 295 |
| ff | 1011 | 332 |
| graph-ratio | 1011 | 332 |

### Narrow viewport (400×800): elements past their card's right edge

| step-type | step-motor | step-load | step-answer | ff | graph-ratio | graph-sim | details |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### Tests

| File | Last line |
|---|---|
| test/mechanism_advice.test.js | ok - ratioForSpeed hits the target speed, null when unreachable |
| test/mechanism_math.test.js | all tests passed |
| test/mechanism_presets.test.js | ok - custom has no helper; others list their fields |
| test/startup_math.test.js | ok - unstable stiff sim is not reported as reached |

### Footer script result
`ok` for beam_bend, chain_belt, drivetrain, gearbox_options, index, lead_screw, mechanism, motor_curves, planetary, pneumatics, projectile, reduction_swap (12/12; startup.html has no footer).

### Diff size
`git diff --stat`: 26 files changed, 235 insertions, 198 deletions (CSS alone: 11 files, +200 / −117).

### Console
- mechanism.html: 0 errors.
- drivetrain.html: `Uncaught TypeError: Cannot read properties of undefined (reading 'map') at simulate (js/drivetrain.js:183:35)` — **pre-existing**; `js/drivetrain.js` is untouched (`git diff --quiet HEAD -- js/drivetrain.js`). Seen on load with an empty `?=` URL.

### Theme A palette (final)
```
--page #f3f5f4   --line #dfe4e1   --muted #5d6b62   --text #1d2621
--light/--white #ffffff   --med-light #3f7d4a   --med-dark/--dark #2f5d36   --selected #e8f3ea
tip icon #8a978f   check row #f7f9f8   hover tint #f4f8f5   input border #c9d1cc
```

## Code Analysis

- `css/main.css` `div { display: flex }` is global — every div is a flex container; remember when adding blocks.
- `css/calculators.css div.page-element` sets `justify-content: center` + `flex-wrap: wrap`; any page that stretches cards needs `justify-content: flex-start` to keep content at the top.
- Load order on mechanism: `main.css` → `calculators.css` → `mechanism.css` → `tipso.min.css`. Page CSS overrides shared CSS at equal specificity.
- `js/beam_bend.js:5-7` sets tab colors inline via `.css("background-color", ...)`, so tab colors live in JS, not CSS.
- `fitLabels()` (js/mechanism.js) pins form min-width; the new label margin (`auto 10px auto 0`) and 15 px font change the measured widths, but it re-measures at startup and on resize, so no code change needed. Horizontal-stability test from the parent was **not re-run**.
- `.tipso_bubble { border-radius: 8px !important }` in main.css; tipso background is still `#405a3f` (set in `js/calculators.js:26`), slightly different from the new `--dark #2f5d36`.
- Header `div.header-left` is `flex-direction: row-reverse`, so DOM order DOCS, units, COPY LINK, RESET shows as RESET · COPY LINK · IMPERIAL · METRIC · DOCS.

## Files Changed

### Source code
- `css/main.css` — new palette variables, system font, header, buttons, header buttons, inputs/focus, tipso radius, centered muted footer (logo rules removed), `overflow-x: hidden`.
- `css/calculators.css` — card style (border/radius/shadow/padding), h3, units buttons in a row; removed copy-link / reset / docs padding and gray number-input rules.
- `css/mechanism.css` — stretch rows, top-aligned card content, unified card titles, step-num, preset tiles, muted labels/hints, checks, ratio field, gear builder divider, details card, `p.ff-notes`, `#ff` left-aligned form.
- `css/index.css` — white tile cards with hover.
- `css/beam_bend.css`, `chain_belt.css`, `drivetrain.css`, `gearbox_options.css`, `lead_screw.css`, `motor_curves.css`, `planetary.css`, `pneumatics.css`, `projectile.css`, `reduction_swap.css` — black borders → `--line`, gray panels → `--page`, whitesmoke → white, delete button colors/radius.
- `mechanism.html` — ff tooltip → two `p.ff-notes`; `#recommendation` moved into `div.answer-main`; footer; COPY LINK.
- `index.html` — footer; single-line header labels; dead selector.
- `beam_bend.html`, `chain_belt.html`, `drivetrain.html`, `gearbox_options.html`, `lead_screw.html`, `motor_curves.html`, `planetary.html`, `pneumatics.html`, `projectile.html`, `reduction_swap.html` — footer (logo removed, © 2027, v2); COPY LINK on one line.
- `js/calculators.js` — `$("a.contact")` only.
- `js/beam_bend.js` — tab colors `var(--page)` / `var(--light)`.
- `package.json` — version 2.0.0.

### Tests
- None changed; 4 node test files re-run, all pass.

### Scratch (not in repo)
- `C:\Users\Ari\AppData\Local\Temp\claude\s\164522161540\scratchpad\footer.py` — footer edit script with asserts.

## User Feedback & Preferences

Verbatim this session:
- "the whole page needs a face lift, the UI is terrible"
- Scope answer: "Whole site"; direction answer: "make mockups for A and C"
- "go with A. remove FUN logo. update copyright to 2027. update version to v2"
- "spacing and alignment is still all off"
- "make the content boxes that share a row expand down to fill"
- "put feedforward estimates notes below estimates instead of as a tooltip"

Carried from earlier sessions: centered input blocks with aligned label columns; even card widths per row; plain language for students; keep the page uncluttered; no horizontal movement when controls change; conservative git (no commit/push without OK).

## Where We're Going

1. **User reviews the new look** in the browser (all pages) and approves a commit. Proposed message: `session: site-facelift-theme-a [amb-2yb, amb-iv6]`.
2. Re-run the parent's horizontal-stability test (6 presets × 14 actions) since fonts and label margins changed.
3. Optional polish: align tipso bubble color (`js/calculators.js:26`, `#405a3f`) with `--dark #2f5d36`; review planetary / chain belt / lead screw / projectile / reduction swap pages in detail (only index, drivetrain, motor curves, beam bending, pneumatics, gearbox were screenshotted).
4. Answer the open physics questions (below).
5. Optional: amb-vbr.6 minors; cos θ arm gravity; update `docs/*.pdf` screenshots; rebuild Electron (installer will be named 2.0.0 → update index.html installer link); push / PR when asked.

## Risks & Blockers

- **Installer link**: `index.html:19` hardcodes `AMB Robotics Calculator-1.3.1 Setup.exe`. A rebuild with package.json 2.0.0 produces a differently named file; update the link then.
- Horizontal-stability test not re-run after the font/margin change.
- Five calculator pages (planetary, chain_belt, lead_screw, projectile, reduction_swap) not visually checked after the sed pass.
- `drivetrain.js:183` TypeError on load is pre-existing, not from this work.
- Remapped variable names (`--light` = white) may confuse future edits.

## Open Questions

- Intake: target speed at 100% voltage (current) or 80% like the flywheel?
- Elevator: counterbalance on the carriage (assumed) or the first stage?
- Arm: counterbalance as an upward force at the arm end (assumed), or at a mount distance?
- Continuous rigging: worst case (all stages at rope speed) intended?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-a2g
bd show amb-vbr.6

# Key files
css/main.css           # palette variables + base controls
css/calculators.css    # card style
css/mechanism.css
mechanism.html

# Verify
for f in test/*.test.js; do node "$f" | tail -1; done
python -m http.server 8123   # open pages; force-refresh CSS with fetch(url,{cache:'reload'}) then reload

# Next action
Get the user's verdict on the new look and approval to commit the 26 changed files.
```

## Edits After This Handoff Was Written (same session)

- Motion graph (`js/mechanism.js` sim chart): "Goal" hidden from the legend (`legend.labels.filter`), still in hover tooltips; goal dashed line colored `byPos ? BLUE : GREEN` to match Position / Speed. Verified both goal modes.
- Feedforward notes are one `p.ff-notes`: "These are starting values for mechanisms with no SensorToMechanism ratio. Real mechanisms have friction and will need to be fine-tuned. kP, kI and kD can't be worked out…". The old "Starting values for your motor controller's feedforward (voltage = …)" sentence is gone.
- Tooltips restyled site-wide: tipso `background` option `#405a3f` → `#1d2621` in `js/calculators.js`, `js/motor_curves.js`, `js/pneumatics.js`, `index.html` (arrow color follows it); `body .tipso_bubble` in `css/main.css` gives left-aligned 13 px text, line-height 1.45, 8px 12px padding, 8 px radius, soft shadow (`body` prefix needed because `tipso.min.css` loads after `main.css`). Verified on the Mechanism page only.
- User approved the commit.

## Session Closed
**Closed at:** 2026-12-12
**Commit:** the `session: site-facelift-theme-a` commit that includes this note (user approved)
**Session status:** Handed off to next session
