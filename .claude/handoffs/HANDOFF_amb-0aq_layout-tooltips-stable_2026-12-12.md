# Mechanism Calculator layout polish: row order, tooltips instead of notes, two-column step 4, forms that never shift sideways

**Date:** 2026-12-12
**Status:** COMPLETED (bead amb-0aq closed); committed by the session-close commit below, not pushed
**Bead(s):** amb-0aq (closed). Still open from earlier: amb-vbr (epic), amb-vbr.6 (deferred minors)
**Epic:** follow-on polish to the Combined Mechanism Calculator (epic amb-vbr)
**Chain:** `amb-2yb, amb-iv6` seq `3`
**Parent:** `HANDOFF_amb-iv6_helper-inputs-ff-layout_2026-12-12.md`
**Prior chain:** `HANDOFF_amb-2yb_ui-checks-helpers_2026-12-12.md` > `HANDOFF_amb-iv6_helper-inputs-ff-layout_2026-12-12.md` > this

---

## Related Handoffs

- `HANDOFF_AMB_Design_Spreadsheet-vbr_mechanism-calculator-merge_2026-12-12.md` — original merge of the Mechanism Ratio + Startup pages (epic amb-vbr). Background only.

## Since Last Handoff

- Parent's step 1 ("user reviews the live page") happened: the user reviewed it and sent a 6-item layout list (verbatim under User Feedback) instead of answering the physics open questions. Those open questions (roller 100% vs 80% voltage, counterbalance locations, continuous rigging model) are **still unanswered** and carried forward.
- Parent's step 2 (goal radios on one line for the arm) is effectively resolved: with the hint text gone, the step 3 form is narrower and the arm's "move a distance / reach a speed" row fits on one line at 1280 px (screenshot checked).
- Parent's risk "`fitLabels()` measures with `:visible`; labels inside closed `<details>` get the width only when opened" is fixed: `fitLabels` now measures closed-details labels with canvas `measureText`, so opening "Motor specs" / "Advanced: inertia wheel" no longer re-centers the form.
- Parent's steps 3–5 (amb-vbr.6 minors, cos θ arm gravity, docs PDF/Electron rebuild, push/PR) untouched.
- New bead amb-0aq created and closed this session for the layout list.

## Reference Documents

- `CLAUDE.md` (project) — beads; conservative profile (no commit/push without explicit OK; the user's /handoff skill closes with a `session:` commit, as the parent sessions did).
- Parent handoff above — full description of the v2 calculator (helpers, feedforward, rounding rules, `calculators.js` gotchas).

## The Goal

The Mechanism Calculator (`mechanism.html`, ambcalc.com and the Electron app) lets FRC students pick a mechanism, enter real measurements and get a recommended gear ratio, checks, graphs and feedforward values. This session was pure layout polish from the user's review: reorder the lower cards (timing graph beside feedforward, motion graph on its own row), center the step 3 inputs like step 2, turn every explanatory note into a hover/focus tooltip, give the step 4 card a real layout (centered gear ratio, gear builder beside the checks), and make sure no control change (dropdown/details open, select change, radio change) moves things horizontally.

## Where We Are

- `mechanism.html` has zero `<small class="hint">` elements left (the edit script asserted this). 15 `span.tip` icons (ⓘ) replace them.
- Tooltip markup: `<span class="tip tipso-nounderline" tabindex="0" [id] data-tipso="…">ⓘ</span>`; tipso is initialized for all `[data-tipso]` by the shared `js/calculators.js:26` (width null, maxWidth 300, background #405a3f).
- Field notes became icons at the **end of their row** (after the unit): maxI, volt, gbx_eff in step 2; `#radius-hint`, `#mass-hint`, `#load-hint` in step 3's `#direct` rows; `#goal-hint` at the end of the `#pos-vel` radio row.
- Card/section notes became icons in headings/summaries: "Motor specs" summary, step 3 h2 (`#helper-how`), ratio-field row (ratio meaning), "Build it from gears" h3, Feedforward h3 (intro + PID note merged into one tooltip), both graph h3s, "Show me the details" summary.
- Card rows now: step 1 full; step 2 + step 3 pair; step 4 full; **`#ff` + `#graph-ratio` pair**; **`#graph-sim` full**; details full. Graph cards got ids `graph-ratio` and `graph-sim` (still class `graph-el`, so the roller's `$(".graph-el").toggle(...)` still hides both).
- With the roller (no graphs), `#ff` grows to fill the row on its own (flex 1 1).
- Sim chart got `aspectRatio: 3` (`js/mechanism.js`, `simChart` options) since it is now full width (1120 px) — default 2 would make it ~550 px tall.
- Step 4 restructured: `p#recommendation` (centered) then `div.answer` = `div.answer-main` (centered `.ratio-field` + `ul#checks`) and `div#ratio-tester` on the right with a left border.
- Ratio tester is no longer a `<details>`; it is always visible: h3 "Build it from gears ⓘ" + `div.tester-grid` (CSS grid, columns `auto 4em auto 4em`): header row "driving / driven", rows "Stage 1..4" with `#gA1..4 : #gB1..4`, then "Total" `#total-ratio` ": 1". Ids unchanged, so URL persistence and the `#ratio-tester input` change handler (`js/mechanism.js` ~line 208) keep working.
- Verified: gA1=12, gB1=60, gA2=18, gB2=36 → total 10, clicking total sets `#rat` to 10.
- `#use-recommended` now toggles `visibility` instead of `display`, so the centered ratio row keeps its width when the button appears/disappears.
- `relabel()`: dynamic notes update with `.data("tipso", text)` (tipso reads `$el.data("tipso")` on every show) and hide with `visibility` when empty; `#helper-how` shown only for helper presets.
- `applyHelper()`: `$(".h-field").hide().children("label").text("")` so rows of other mechanisms have empty labels and `fitLabels` ignores them.
- `fitLabels()` rewritten (see Code Analysis): measures switchable rows and closed-details labels, then pins `form.style.minWidth` to the widest state.
- `$(window).on("resize", fitLabels)` added so the pinned min-width follows the viewport.
- Tips open on keyboard focus/tap too: `$("span.tip").on("focus"/"blur")` → `tipso("show"/"hide")`.
- `css/mechanism.css`: ff value column fixed (`td:nth-child(2) { width: 9em; white-space: nowrap }`) so new numbers don't re-center the ff form.
- Horizontal-stability test (all 6 presets × 14 actions) → 0 moves in step 2/3/4/details inputs after the page settles (numbers in Evidence).
- Narrow viewport 400×800: 0 elements past their card's right edge in all 8 cards.
- Console: 0 errors. Node tests: all 4 files pass.
- Branch `refactor`, base commit `e965127`; this session's 3 source files + this handoff go into the session-close commit. No upstream → not pushed.

## What We Tried (Chronological)

1. **Read parent handoff + code.** Found tipso already loaded and used via `data-tipso` on details-card labels → reuse it rather than a CSS-only tooltip (CSS `::after` tooltips can't clamp to the viewport; tipso positions itself). Checked tipso API in `js/tipso.min.js`: `content()` reads `e.data("tipso")` at show time, so `.data("tipso", text)` is enough for dynamic text; `update` only touches settings.
2. **Screenshot before edits (1280×900, arm).** Step 3 form was wide because of the long `#helper-how` hint; ratio tester inputs were tiny, misaligned, and below the checks.
3. **HTML edits via a Python script with exact-count asserts** (`scratchpad/edit.py`), including the full step 4 rewrite and an assert that no `class="hint"` remains. Worked first try.
4. **JS edits via script** (`scratchpad/editjs.py`): tooltip data, visibility toggles, `fitLabels` rewrite, sim aspect ratio, focus handlers. Resize handler added via sed.
5. **CSS edits via script** (`scratchpad/editcss.py`): row selectors, `span.tip`, step 4 layout, tester grid; removed the old `details#ratio-tester` rule and the hint width hack.
6. **First stability test** flagged "Free speed" and `mot_wf`/`h-iMoi` moves — test artifacts: two labels share the text "Free speed" (motor specs and details card), and closed `<details>` contents still report positions in Chrome (content-visibility). Real finding: `#ff-u` moved 2–5 px when ff numbers changed → fixed with the 9em value column.
7. **Second stability test** (artifacts excluded): only `#ff-u` 1–5 px, once, right after a preset switch. Third test with a 1 s settle: 214/214/214/214 (elevator, winch) and 504→501 then stable (roller) — the move happens during the preset switch itself, which is expected.
8. **Tooltip hover check**: hovering the Feedforward ⓘ shows the merged tooltip above the icon (screenshot).
9. **Narrow check** (400×800) and console check → clean.

## Key Decisions

- **Tipso over CSS-only tooltips**: already loaded and themed site-wide; handles positioning near edges. Rejected: CSS `::after` (gets clipped near card/page edges, no clamping).
- **Icon at the end of the row, not inside the label**: `relabel()` and `applyHelper()` overwrite label text with `.text()`, which would delete an icon inside the label; and an icon beside the label would break the shared label column.
- **Hide empty/conditional controls with `visibility`, not `display`**, where the element sits in a centered row (`#use-recommended`, the three `#direct` hint icons) — keeps widths constant.
- **Ratio tester always visible instead of a `<details>`**: the user suggested putting it beside the checks; with room to the right a collapsed box only hid it. Rejected: keep `<details>` but centered.
- **Feedforward's two notes merged into one heading tooltip** (intro + "kP, kI, kD can't be worked out…"). The ff-table "why" column stays as visible text: it's a table column, not a note under an input.
- **Stable widths by measuring every reachable state** (both goal rows, value-dependent helper rows, closed details) and pinning `min-width`, rather than left-aligning forms (the user wanted centered) or ratcheting width on first change (would still move once).
- Rejected: temporarily opening `<details>` to measure — `toggle` events are async and `fitLabels` listens to `toggle`, risking a loop. Canvas `measureText` for closed-details labels instead.
- Header/footer horizontal scrollbar (1273 vs 1265 px) left alone: comes from shared `css/main.css`, all pages.

## Evidence & Data

### Horizontal stability test (1280×900; actions: by_vel, by_pos, open motor-specs, open h-adv, open details, stop-type Stopped, stages 3, rig cascade, motor Custom, motor NEO 550, ratio 5, ratio 123.4, metric, imperial)

| Preset | Moves in step 2/3/4/details inputs | `#ff-u` |
|---|---|---|
| arm | 0 | 0 |
| elevator | 0 | 214→215 once (settle) |
| flywheel | 0 | 0 |
| winch | 0 | 214→215 once (settle) |
| roller | 0 | 501→496 once (settle) |
| custom | 0 | 0 |

Settle check (`#ff-u` left px: right after click / +1 s / after ratio 7 / after by_pos): elevator 214/214/214/214; roller 504/501/501/501; winch 214/214/214/214.

### Other checks

| Check | Result |
|---|---|
| `span.tip` count | 15 |
| `#helper-how` tipso text (roller) | "Drag ≈ grip × squeeze: the rol…" |
| Gear tester 12:60 + 18:36 | total 10, click → `#rat` 10 |
| 400×800 overflow per card | 0 for step-type, step-motor, step-load, step-answer, ff, graph-ratio, graph-sim, details |
| Console errors | 0 |
| Document scrollWidth vs clientWidth (1280) | 1273 vs 1265 — header/footer/a div in shared CSS, pre-existing |
| `test/mechanism_advice.test.js` | ok |
| `test/mechanism_math.test.js` | all tests passed |
| `test/mechanism_presets.test.js` | ok |
| `test/startup_math.test.js` | ok |

### Layout at 1280×900 (screenshots, 0.6 scale)
- Step 2 form centered in its card (form center ≈ card center).
- Step 3 arm: 4 helper rows + goal row + distance + "At the end it should" fit; goal radios on one line.
- Step 4: recommendation centered; "Gear ratio [92] : 1 ⓘ" centered over the checks; gear builder at the right with a dark left border.
- Row 5: Feedforward (left, half) + "How long it takes at each ratio" (right, half). Row 6: full-width motion graph at 3:1.

## Code Analysis

- New `fitLabels()` (`js/mechanism.js`, after `helperValues`):
  ```js
  const shown = $(form).find(".field.pos, .field.vel, .h-field")
      .filter((j, r) => r.style.display === "none" && (!r.classList.contains("h-field") || r.textContent))
      .css("display", "flex");                         // temporarily show switchable rows
  labels.css("width", ""); form.style.minWidth = "";
  const inClosed = l => $(l).closest("details:not([open])").filter((j, d) => $(d).is(":visible")).length;
  w = max(visible ? scrollWidth : inClosed ? textWidth(l) : 0)
  labels.css("width", w); form.style.minWidth = form.offsetWidth + "px"; shown.css("display", "none");
  ```
  `textWidth(el)` = canvas `measureText` with `getComputedStyle(el).font`. Runs synchronously so no flicker.
- `.h-field` rows of the current preset keep their label text even when hidden by `visible(v)`, so they count; rows of other presets have empty labels (`textContent` empty) and are skipped.
- `div.form` CSS still has `max-width: 100%` but inline `min-width` wins → the resize handler re-measures.
- Callers of `fitLabels`: `relabel()` (custom path), `applyHelper()`, `details` toggle listener, window resize, startup `setTimeout`.
- `.tip` focus handlers are bound once at load on static icons; ff-table has no icons (rows rebuilt by `showFeedforward`).
- `calculators.js` gotcha (still true): `$("[data-tipso]").tipso(...)` runs once at DOM-ready, so any **new** tooltip must be static HTML or initialized manually with the same options.

## Files Changed

### Source code
- `mechanism.html` — notes → `span.tip` icons; step 4 `div.answer` / `div.answer-main` / `div#ratio-tester` grid; graph ids `graph-ratio`, `graph-sim`; ff notes merged into heading tooltip.
- `js/mechanism.js` — `relabel()` tooltip data + visibility; `applyHelper()` clears other labels; `fitLabels()` + `textWidth()` rewrite; resize + tip focus handlers; `#use-recommended` visibility; sim chart `aspectRatio: 3`.
- `css/mechanism.css` — row selectors (`#ff, #graph-ratio` pair; `#graph-sim` full); `span.tip`; `div.answer`, `div.answer-main`, centered `p#recommendation, div.ratio-field`; `div#ratio-tester`, `div.tester-grid`; ff value column 9em; removed `details#ratio-tester` rule and the `div.form small.hint` width hack.

### Tests
- None changed (no DOM tests exist). All 4 node test files re-run and pass.

### Scratch (not in repo)
- `C:\Users\Ari\AppData\Local\Temp\claude\s\515910070943\scratchpad\edit.py`, `editjs.py`, `editcss.py` — the edit scripts.

## User Feedback & Preferences

Verbatim request this session:
- "move "how long it takes" to be in the same row as "feedforward estimates" and "what the motion looks like" gets its own row"
- "do the same centering for "tell us about it""
- "make notes tooltips instead of below the input"
- "fix the ui for the ratio tester. maybe center it, maybe put it to the right of the checks"
- "center "gear ratio", fix ui"
- "make sure opening a dropdown, changing a selector, changing radio box selection doesn't move items horizontally"

Carried from earlier sessions: centered input blocks with aligned label columns; even card widths per row; plain language for students; keep the page uncluttered; conservative git (commit via /handoff close, no push).

## Where We're Going

1. User reviews the new layout (tooltip icon placement; gear builder beside checks; full-width motion graph height at 3:1).
2. Answer the still-open physics questions from the parent (below).
3. Optional: amb-vbr.6 deferred minors (dt clamp, MAX buttons at zero load/If=0, stale `rat` after "use recommended", overhauling loads in the top-speed guard).
4. Optional: angle-dependent arm gravity (cos θ) in `startup_math.js`.
5. Optional: update `docs/mechanism.pdf`, rebuild Electron `out/`, push `refactor` / PR to `master` when the user wants.

## Risks & Blockers

- No DOM tests; layout stability verified only by the in-browser scripts recorded above.
- Tipso on touch devices: tap focuses the `tabindex` icon → focus handler shows it; not tested on a real phone.
- An icon inside a `<summary>` toggles the details when clicked (hover still shows the tip).
- Header/footer overflow (8 px horizontal scroll at 1280) is pre-existing shared CSS.

## Open Questions

- Intake: target speed at 100% voltage (current) or 80% like the flywheel?
- Elevator: counterbalance on the carriage (assumed) or the first stage?
- Arm: counterbalance as an upward force at the arm end (assumed), or at a mount distance?
- Continuous rigging: worst case (all stages at rope speed) intended?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-0aq
bd show amb-vbr.6

# Key files
mechanism.html
js/mechanism.js        # relabel, applyHelper, fitLabels, textWidth
css/mechanism.css
js/calculators.js      # tipso init (line ~26), unit/URL persistence

# Verify
for f in test/*.test.js; do node "$f" | tail -1; done
python -m http.server 8123   # http://localhost:8123/mechanism.html, click each mechanism, hover ⓘ icons

# Next action
Ask the user for feedback on the new layout, then the four open physics questions.
```

## Session Closed
**Closed at:** 2026-12-12
**Commit:** the `session: layout-tooltips-stable` commit that includes this note
**Session status:** Handed off to next session. Not pushed: `refactor` has no upstream and the project profile is conservative.
