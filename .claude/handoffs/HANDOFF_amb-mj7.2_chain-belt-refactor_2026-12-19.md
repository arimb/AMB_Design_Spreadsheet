# Chain/Belt C-C Distance calculator rebuilt in the step-card design

**Date:** 2026-12-19
**Status:** COMPLETED (committed 635d896, pushed to origin/refactor, beads dolt-pushed)
**Bead(s):** amb-mj7.2 (closed); amb-8ag (new, open)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design (1/9 done)
**Chain:** `amb-658` seq `5`
**Parent:** `HANDOFF_amb-7fb_output-styling_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > this

---

## Related Handoffs

- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md` — drivetrain 375/768 px width check still open; now tracked partly by amb-8ag (header overflow).
- `HANDOFF_amb-kxy_drivetrain-sim-physics_2026-12-12.md` — "add drivetrain_sim test" still open.

## Since Last Handoff

- Parent planned amb-uqd.1 (rebuild `docs/drivetrain.pdf` + `all_docs.pdf`) as next. **Not done** — user said "read most recent handoff. start on amb-mj7.2" instead.
- amb-mj7.2 done and closed; it was the first of nine amb-mj7 children.
- Parent's rule "when refactoring an old page keep `readonly` = output" was followed: every computed/lookup field on chain_belt is `readonly` and gets the shared result style.
- Parent's open questions (lead-screw computed hint, drivetrain.tex content, stopping marker, all_docs order) untouched.
- New finding: shared header overflows at 375 px on every page → amb-8ag (P3 bug).
- amb-uqd.4 (update `docs/chain_belt.tex` for the refactored page) is now unblocked.

## Reference Documents

- `CLAUDE.md` / `AGENTS.md` — handoff sequence; "Saved links" checklist (items 1–4).
- `test/link_compat.js` — browser saved-link comparison against `master` (usage at top of file).

## The Goal

Bring every old calculator page (only header/footer facelifted on branch `refactor`) up to the design of the rebuilt Mechanism and Drivetrain pages: intro card, numbered step cards, ⓘ tooltips, fold-outs for reference/advanced values, a result card, and `readonly` outputs styled as results. Saved links (`?=Title&...` from master, `?2=Title&...` from refactor) must open with exactly the same inputs and results. This session did the Chain/Belt C-C Distance calculator (amb-mj7.2); eight more pages remain in amb-mj7.

## Where We Are

- `chain_belt.html` `<main>` fully rewritten as:
  - `#intro` card (full width): what the page does + "hover an ⓘ" blurb.
  - `#step-type` "1 Chain or belt": `#type` select, `#p` pitch (readonly unless Custom) + `#p-u` unit menu (in/mm, drives all units), `<details id="dimensions">` "Reference dimensions" with readonly `#width #thickness #adder #weight #load_rating`.
  - `#step-teeth` "2 Sprockets/Pulleys": `#t1 #t2` inputs, readonly `#diam1 #diam2` ("Pitch diameter 1/2").
  - `#step-size` "3 Find the distance" (`div.form.geometry`): radios `#by_d` (first, checked) / `#by_l` in `div.field.driving`, then `#approx` ("Approx. C-C"), `#round` (options nearest/up/down with values Nearest/Up/Down), `#mod` ("Multiple of", unit links/teeth).
  - `div.break`, then `#step-answer` "4 Result" (full width) with `div.form.geometry#results`: `#links-field` ("Chain size"/"Belt size", unit links/teeth), `#dist`, `#chain_length`, `#clearance`.
- Head now loads `css/mechanism.css` before `css/chain_belt.css` (same as drivetrain.html).
- Chain/belt wording uses `<span class="chain">`/`<span class="belt">` pairs; the existing type handler's `$(".belt").show()/.hide()` toggles them.
- `js/chain_belt.js` mode switch (radio change handler):
  - hide selector changed `div.geometry div.field` → `div.geometry div.field:not(.driving)` (radios now live inside `.geometry`).
  - `by_l`: `$("#links-field").appendTo("#step-size div.geometry")` — number of links becomes an input in step 3.
  - `by_d`: `$("#links-field").prependTo("#results")` — number of links is a result at the top of card 4.
  - HTML starts `#links-field` inside `#results` (by_d is the default) so no load-time move is needed.
- No calculation, id, default, option value or unit factor changed.
- `css/chain_belt.css` rewritten (old free-form layout rules removed): card sizing, nowrap fields, `#p-u` no-shrink, unit column width, mode-choice gap.
- Node tests: 5/5 pass (`mechanism_advice`, `mechanism_legacy`, `mechanism_math`, `mechanism_presets`, `startup_math`).
- `test/link_compat.js` vs master: no field differences for two base links (see Evidence).
- Browser check (1024 px): both modes, chain and belt, all fields aligned after the user's alignment feedback.
- 375 px: cards fit; page still 409 px wide because of the shared header → amb-8ag.
- Commit `635d896 Chain/Belt calculator: step-card layout [amb-mj7.2]`, pushed `7da6e26..635d896`; `bd dolt push` → "Push complete."
- amb-mj7.2 closed with reason recorded; amb-8ag filed.

## What We Tried (Chronological)

1. **Read** parent handoff, `bd show amb-mj7.2` / `amb-mj7` (bead text: rebuild to match mechanism/drivetrain; follow Saved links checklist).
2. **Diffed chain_belt against master:** only facelift changes (COPY LINK text, `disabled`→`readonly`, footer). So master behaviour = current calc.
3. **Studied the new design** in `drivetrain.html`, `css/drivetrain.css`, `css/mechanism.css` (`.step`, `span.step-num`, `div.form`, `span.tip`, label column `div.field > label:first-child { min-width: 8em }`, `details` fold-outs).
4. **First rewrite** via Python string build: intro + 3 input cards + result card. Links field initially placed in step 3.
5. **JS fix:** radios inside `.geometry` would be hidden by the old hide-all selector → `:not(.driving)`; added `#links-field` move between cards; then moved its HTML start position into `#results`.
6. **Round select truncated** ("to the nearest fit" cut off) → options shortened to nearest/up/down + an ⓘ explaining up = larger C-C.
7. **Link check** in a scratchpad folder (`lc/old` = master worktree, `lc/new` = junction to repo, served on 8124): no diffs.
8. **375 px check:** 409 px scroll width; culprit `div.header-title`/`h1`/`input.title` (shared header). Drivetrain is 489 px. Filed amb-8ag rather than fixing here.
9. **User: "spacing and alignment of boxes 2 and 3 are off".** Measured input x positions: card 2 aligned (x521 for all), card 3 ragged (725, 871, 855, 880) because labels "Approx. C-C distance"/"Round to a multiple of" exceed the 8em label column.
   - Tried widening step-3 label column to 10.5em → aligned (889/892/889) but ⓘ icons touched the card edge.
   - Final: shortened labels to "Approx. C-C" / "Multiple of", removed the 10.5em rule; added 8px gap after the radio rows; added the missing ⓘ on Pitch diameter 2.
10. **User: "and card 4".** "Number of links" row had no unit, so its ⓘ sat left of the others. Relabelled to "Chain size"/"Belt size" with unit links/teeth; wrapped units of step 3 and 4 in fixed `min-width: 2.4em` so ⓘ icons line up.
11. Card 3 widening then squeezed card 1's `#p-u` ("in" rendered as "ir") because of the `select { min-width: 0 }` rule → `select#p-u { flex: 0 0 auto; }`.
12. User asked "close bead, handoff": bead already closed; commit, push, dolt push, this handoff.

## Key Decisions

- **Keep every id/option value/calc untouched** — the cheapest way to guarantee saved-link compatibility; layout-only change means checklist items 1–3 don't apply.
- **Reuse `css/mechanism.css`** (as drivetrain does) instead of copying step styles; `chain_belt.css` only places cards.
- **Number of links moves between cards by mode** (one `appendTo`/`prependTo` line each) rather than duplicating the field — rejected: two fields with sync code, or leaving it always in step 3 (it is the main result in by_d mode).
- **Shorten labels rather than widen the label column** — wider column crowded card 3; tooltips carry the detail.
- **Keep radios as radios** (not a select) — ids `by_l`/`by_d` and the `^`/`$` link format stay valid.
- **Header overflow not fixed here** — shared `css/main.css` header affects all pages; filed amb-8ag (P3).
- **No clearance warning added** — tooltip says negative means overlap; a check list like drivetrain's `#checks` was out of scope (not asked).
- **Reference dimensions in a closed `<details>`** — reference-only values, keeps step 1 short.

## Evidence & Data

### link_compat results (old = master, new = refactor working tree)

| Base query | Queries run | Field diffs | Errors |
|---|---|---|---|
| `&t1=16&t2=32&approx=8` | 1 per editable old field + base | none | 2× `Cannot read properties of undefined (reading 'toFixed')` on `by_d=$` — in BOTH old and new (no mode selected; pre-existing) |
| `&type=5mm%20HTD&t1=18&t2=36&by_l=^&links=100` | same | none | none |

Command used (browser console at `http://localhost:8124/`):
```js
eval(await (await fetch('/new/test/link_compat.js',{cache:'reload'})).text());
await linkCompat.suite("chain_belt.html","chain_belt.html",[],"&t1=16&t2=32&approx=8");
await linkCompat.suite("chain_belt.html","chain_belt.html",[],"&type=5mm%20HTD&t1=18&t2=36&by_l=^&links=100");
```

### Sample results (defaults #25H Chain, in)

| Link | Result |
|---|---|
| `?2=&t1=16&t2=32&approx=8&mod=2` | diam1 1.273, diam2 2.546, links 88, dist 7.975, chain length 22, clearance 6.065 |
| `?2=&type=5mm HTD&t1=18&t2=36&by_l=^&links=100` | pitch 0.197 in, diam 1.128/2.256, dist 7.163, belt length 19.685, clearance 5.471 |
| switch that link to by_d | URL `...&links=100&by_d=%5E`; `#links-field` parent `results`; links readonly; approx = dist = 7.163 |

### Alignment measurements (1024 px, input left x)

| Card | Before fix | After |
|---|---|---|
| 2 | 521, 521, 521, 521 | 521 ×4 (+ ⓘ on diam 2) |
| 3 | 725 (radios), 871, 855, 880 | 889, 892, 889 (10.5em try) → final with short labels, aligned |
| 4 | ⓘ for links left of others (no unit) | units 2.4em column, ⓘ aligned |

### Page width at 375 px

| Page | scrollWidth | Widest element |
|---|---|---|
| chain_belt | 409 | `div.header-title`, `h1`, `input.title` (409), a header `div` (424) |
| drivetrain | 489 | (header, not measured in detail) |

### Commits this session

| Hash | Bead | Summary |
|---|---|---|
| 635d896 | amb-mj7.2 | Chain/Belt calculator: step-card layout |

## Code Analysis

- `js/chain_belt.js`: loads `ref/chain-belt.json` synchronously; each type = `[pitch_mm, width, thickness, adder, weight, "c"|"b", load_rating]`; `units` table `{imperial: ["in",25.4,"lbs",1,"lbs/ft",1], metric: ["mm",1,"N",0.2228,"kg/m",0.671969]}`.
- Global `pitch` comes from type (mm / unit factor) or `#p` change (string; coerced in math).
- Calculation runs on every `input, select` change: by_l solves D by secant iteration until link count within 0.001 of target; by_d rounds current links with `#round` (Nearest/Up/Down) to multiple `#mod` (blank = 1), then solves D.
- `#approx` is rescaled on unit switch (×/÷ 25.4); `by_d` radio change copies `#dist` into `#approx`.
- Pre-existing bug: with neither radio checked (link `by_d=$`) the calc throws on `D.toFixed` — same on master.
- Pre-existing: Custom type doesn't rescale `#p` on unit switch.
- Saved links: `js/calculators.js` `url_query`/`url_query_set` key by element id; radios stored `^`/`$`. Moving `#links-field` in the DOM doesn't affect this.
- `css/mechanism.css` gives `div.field > label:first-child { min-width: 8em }` — labels longer than ~8em break column alignment; keep new labels short.

## Files Changed

### Source code
- `chain_belt.html` — `<main>` rewritten into intro + 4 step cards; mechanism.css linked; labels shortened; unit spans added.
- `js/chain_belt.js` — mode switch: `:not(.driving)` hide selector, `#links-field` move between step 3 and `#results`.
- `css/chain_belt.css` — rewritten: card flex sizing (3 input cards `calc(33% - 28px)`, min 300px), `main max-width 1180px`, nowrap fields, `select#p-u { flex: 0 0 auto }`, unit `min-width: 2.4em` in steps 3–4, 8px gap after radios.

### Tests
- none changed; 5 node tests run, all pass.

### Data & results
- Link-check folders were in the session scratchpad (`lc/old`, `lc/new`); removed after the run (worktree removed, junction deleted).

## User Feedback & Preferences (REQUIRED — never omit)

- "read most recent handoff. start on amb-mj7.2" — chose page refactor over the parent's planned docs rebuild.
- "spacing and alignment of boxes 2 and 3 are off" — wants inputs in one column and even spacing in every card.
- "and card 4" — same standard for the result card (ⓘ icons and units lined up).
- "close bead, handoff" — full CLAUDE.md handoff sequence (commit, push, dolt push, handoff, close).
- Standing: be concise; follow the Saved links checklist on every calculator change.

## Where We're Going

1. Next amb-mj7 child (P2): amb-mj7.1 Beam Bending, .3 Gearbox Options, .4 Lead Screw, .5 Motor Curves, .6 Planetary, .7 Pneumatics, .8 Projectile, .9 Reduction Swap. Use chain_belt as the simplest template: intro, numbered step cards, ⓘ tips, short labels (≤ 8em), units in a fixed-width span, result card; run link_compat vs master.
2. amb-uqd.4: update `docs/chain_belt.tex` for the new page (step names, "Chain size", nearest/up/down), rebuild `docs/chain_belt.pdf` and `docs/all_docs.pdf` (bd memory `all-docs-rebuild`).
3. amb-uqd.1 (carried): rebuild `docs/drivetrain.pdf` + `all_docs.pdf`.
4. amb-8ag: make the shared header fit 375 px (css/main.css).

## Risks & Blockers

- Old links that uncheck both radios (`by_d=$` without `by_l=^`) throw on both master and refactor — not fixed.
- Not re-checked at 375 px after the alignment fixes (unit column + `#p-u` no-shrink); 3 input cards have min-width 300px.
- `#p-u` now a bit wider than its text in card 1 (cosmetic).

## Open Questions

- Should chain_belt get a check list (e.g. negative clearance warning, like drivetrain's `#checks`)?
- Parent's: lead-screw computed hint; drivetrain.tex content; stopping marker; all_docs order.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-mj7
bd ready

# Key files to read first
chain_belt.html css/chain_belt.css js/chain_belt.js   # template for the next page
css/mechanism.css css/calculators.css js/calculators.js test/link_compat.js

# Verify current state
for f in test/*.test.js; do node $f; done

# Next action
# claim the next amb-mj7 child (e.g. bd update amb-mj7.4 --claim) and rebuild that page like chain_belt
```

## Session Closed
**Closed at:** 2026-12-19 15:45
**Commit:** the `session: chain-belt-refactor` commit that includes this note
**Session status:** Handed off to next session
