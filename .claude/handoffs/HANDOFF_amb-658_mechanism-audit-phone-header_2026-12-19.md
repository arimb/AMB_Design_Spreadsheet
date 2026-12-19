# Math audit finished (mechanism: STALL button fix); page width, phone header and ☰ menu on all pages

**Date:** 2026-12-19
**Status:** COMPLETED (all session beads closed; 4 commits pushed to origin/refactor; beads dolt-pushed)
**Bead(s):** amb-mj7.10.4 (closed), amb-mj7.10 (closed, audit parent), amb-mj7.11 (closed), amb-8ag (closed)
**Epic:** amb-mj7 — Refactor remaining calculators to the new design; umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `12`
**Parent:** `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > this

(The amb-nra handoffs — `HANDOFF_amb-nra_src-folder-layout_2026-12-19.md`, `HANDOFF_amb-nra_netlify-deploy-verify_2026-12-19.md` — are a separate work stream: `src/` move and Netlify deploy.)

---

## Since Last Handoff

- Parent step 1 (**amb-mj7.10.4 mechanism Ratio + Startup audit**) — done. No calculation errors found in formulas, motor model, presets, unit factors or stop distance. One inconsistency fixed: the STALL button (commit `6004184`). amb-mj7.10.4 and the parent amb-mj7.10 are both closed, so the four-page math back-fill audit is complete.
- Parent's "check `stopDist` with `kT·(ilim + If)`" — checked in node: with any realistic current limit the mechanism stops within 1.5 mm of the target. The only overshoot (≤ 3.9 cm) is with an effectively unlimited current limit, which the page never uses (blank/0 → 40 A).
- Parent's "cross-check mechanism motor model vs drivetrain `motorModel`" — both hit spec stall torque/current and free speed at 12 V. They differ in how free current is treated (startup adds `If` to the current; drivetrain treats it as friction torque). Judged a modelling choice, left as-is; still listed as an open question.
- Parent step 2 (**amb-mj7.11 page width**) — done (commit `b6f39e9`), including the suggested move of `main { width: 100% }` into `mechanism.css`.
- Not in the parent plan: user then asked for **amb-8ag** (shared header overflowing phones) → fixed (`afbed8f`), plus two mid-session user requests: stacked IMPERIAL/METRIC like master (+ "a bit more padding"), and a phone **☰ menu** for the hidden header buttons (`39dc137`).
- Parent risk "frozen Chrome tab 1245106686" — did not reappear; this session's tabs were 1245106701, 1245106705, 1245106716, 1245106724, all closed by the agent.
- Parent risk "scratchpad server can vanish" — did not materialize; `http://localhost:8124/` served 200 all session (old scratchpad dir `…\s\228409947896\lc`).
- New risk discovered: the iframe/tab can serve **stale cached HTML** after editing a page (new `<script>` tag missing). `fetch(url, {cache: "reload"})` was not enough for iframes; `iframe.contentWindow.location.reload()` fixed it.

## Reference Documents

- `CLAUDE.md` — "Saved links (URL parameters) — check on every change" (4-item checklist, LINK_VERSION 2, legacy `?=` links); "Handoff — always the full sequence" (commit → push → bd dolt push → /handoff → Session Closed commit+push); Architecture (static site, `src/` = Netlify publish folder).
- `test/link_compat.js` — browser saved-link comparison vs master (not run this session: no input/link-affecting change).
- Parent handoff "Audit checklist used per page" (8 items) — reused for mechanism; reproduced below in Code Analysis.
- bd memories: `bd memories handoff` (pointer chain), `all-docs-rebuild` (rebuild `docs/all_docs.pdf` after any PDF).

## The Goal

Bring every calculator on the `refactor` branch to the new design while old `master` links (`?=Title&...`, link version 1) still open with the same inputs and results, except calculation errors fixed on purpose and named in the commit. LINK_VERSION stays 2 (v2 links were never released). This session closed out the math back-fill audit (amb-mj7.10, all four early-refactored pages now checked) and made every refactored page usable on a phone: no sideways scroll at 375 px, a header that fits, and a ☰ menu for header buttons that are hidden ≤ 600 px. Remaining epic work: refactor Beam Bending, Lead Screw, Motor Curves, Planetary (amb-mj7.1/.4/.5/.6) and the docs epic amb-uqd.

## Where We Are

- **amb-mj7.10.4 — closed, commit `6004184`.** `src/js/ui/mechanism.js` line ~255: `$("#stall").on("click", () => last && setRatio(last.radius * last.load / MechanismMath.maxMotorTorque(last.ss)));` (was `/ last.ss.Ts`). Comment: "stalls at the current limit, like the stall load". STALL now agrees with the "Stall load" output and the hold check, which have used current-limited torque since amb-b93 (`da1e190`).
- Browser check of the STALL fix (default page, Arm preset, Kraken X60, 40 A limit, load set to 20 lbs): STALL → ratio 93:1, Stall load output 20 lbs (= load), checks "⚠ Barely moves the load (1.0×)" and "✓ Draws about 40 A per motor while moving, under your 40 A limit". Before the fix the button gave a ratio where stall load ≈ 0.37× load ("Won't move the load").
- **amb-mj7.10 — closed** (all four sub-beads .1 chain_belt, .2 gearbox_options, .3 drivetrain, .4 mechanism closed).
- **amb-mj7.11 — closed, commit `b6f39e9`.**
  - `src/css/mechanism.css`: `main { max-width: 1140px; margin: 0 auto; width: 100%; box-sizing: border-box; }` (comment: auto margins alone size main to its content).
  - Removed the duplicate `main { width: 100%; box-sizing: border-box }` blocks from `src/css/projectile.css` (with its 2-line comment) and `src/css/pneumatics.css`.
  - `src/css/mechanism.css` `#step-type, #step-answer, #graph-sim, details#details { flex: 1 1 100%; min-width: 0; }` and `src/css/drivetrain.css` `#intro, #step-answer, #graph-sim, details#details { flex: 1 1 100%; min-width: 0; }` — comment "else a Chart.js canvas keeps the card at its last width".
- **amb-8ag — closed, commits `afbed8f` and `39dc137`.**
  - `src/css/main.css` header: `flex-wrap: wrap` (was `nowrap`) so the buttons drop to a second row when the title needs room; `div.header-left { margin-left: auto }` keeps them right when wrapped.
  - `src/css/main.css` `div.header-title`: `max-width: calc(100% - 7em); min-width: min(20em, calc(100% - 7em));` (title fits beside logo 4em + gaps). `input.title { width: 20em; max-width: 100%; }`.
  - `src/css/main.css` `@media (max-width: 600px)`: `header { padding: 0.6em 1em; position: relative }`; `button.menu-toggle { display: flex; margin-left: auto; font-size: 1.2em; padding: 4px 10px }`; `div.header-title { max-width: calc(100% - 10em); min-width: min(20em, calc(100% - 10em)) }`; `header > h1 { flex: 10 1 0; min-width: 0 }` (index's bare h1); `header.menu-open div.header-left { display: flex; flex-direction: column; align-items: stretch; position: absolute; top: 100%; right: 1em; z-index: 100; padding: 10px; background-color: var(--med-dark); border-radius: 0 0 var(--radius) var(--radius); box-shadow: 0 4px 10px rgba(0,0,0,.2) }`. Outside the media: `button.menu-toggle { display: none }`.
  - `src/css/calculators.css`: `div.units-buttons { flex-direction: column; align-items: stretch }` (was row, gap 5px, space-evenly); `div.units-buttons button.header-button { padding: 4px 12px }`; `.imperial` square bottom corners; `.metric` `border-top: none` + square top corners → one joined control, 53 px tall.
  - `src/css/mechanism.css`: `#step-motor, #step-load, #ff, #graph-ratio { min-width: min(360px, 100%) }` (was 360px); `div.answer { flex-wrap: wrap }` (ratio tester / details go below the answer on phones).
  - `src/css/drivetrain.css`: `#ff { min-width: min(320px, 100%) }`, `#graph-ratio { min-width: min(360px, 100%) }`.
  - New `src/js/ui/header_menu.js` (22 lines): on DOMContentLoaded finds `header` and `div.header-left` (returns if none), gives it id `header-menu` if it has none, appends `<button type="button" class="header-button menu-toggle" aria-label="Menu" aria-controls="header-menu" aria-expanded="false">☰</button>` to the header; click toggles `header.menu-open` + aria-expanded; document click outside the header closes; Escape closes.
  - `<script src="../js/ui/header_menu.js"></script>` added right after `version.js` in all 12 pages: beam_bend, chain_belt, drivetrain, gearbox_options, index, lead_screw, mechanism, motor_curves, planetary, pneumatics, projectile, reduction_swap (not startup.html — it is a redirect with no scripts).
- **Tests:** all 9 node test files pass (drivetrain_math, mechanism_advice, mechanism_legacy, mechanism_math, mechanism_presets, pneumatics_math, projectile_math, reduction_swap_math, startup_math) — run after the STALL fix and again before the ☰ commit.
- **Pushed:** `5fd93ae..39dc137 refactor -> refactor`; `bd dolt push` → "Push complete."
- **Not checked:** real phone (only iframes in desktop Chrome); the ☰ menu visually on the 9 pages other than mechanism/drivetrain/index; keyboard focus order of the menu; the look of the ratio tester wrapped below the answer on phones (it keeps its `border-left` divider and `padding-left: 20px`); `link_compat` (no link-affecting change).

## What We Tried (Chronological)

1. **Onboarding** (pasted onboarding prompt, wait for go-ahead): read parent handoff via persisted output (36.9 KB, read in parts), ran all 9 tests (PASS), server 200 for `/new/src/pages/mechanism.html`, read `startup_math.js`, `mechanism_math.js`, `drivetrain_math.js` header, `mechanism.js` `recompute`, `mechanism_advice.js`. Initial flags: stopDist assumes braking at the limit; startup vs drivetrain motor model difference. User: "yes, claim it and start the audit".
2. **Master diff:** `git show master:js/startup.js` lines 145–200 — same kT/kB/R, same `deriv`, same `stop_dist = target[0] - v0**2/(2*((kT*(ilim+If)*ratio + load)/MoI))`. Master's stall check was `kT * ilim * ratio <= load` (new: `kT * Math.min(V/R, ilim - If) * ratio <= load`, amb-b93). Master Startup `Ts` = `mot_ts · unit · eff · n` (no voltage scaling; voltage handled by sim). Master Ratio page (`js/mechanism.js` lines 41–44) scaled wf, Ts, If, Is by `volt/12` — same as the new `ss` object.
3. **First-principles derivations** (all ✓): see Code Analysis for each. Max-efficiency ratio derived: η ∝ τ(1−τ)/(If + (Is−If)τ) → (Is−If)τ² + 2Ifτ − If = 0 → τ = 1/(1+√(Is/If)) → ratio = L/Ts·(1+√(Is/If)).
4. **Stop distance node test** (`stop.js`, 324 runs: limits {20, 40, 60, 1e9} A × mass {2, 10, 50} kg × load {0, 20, 100} N × ratio {10, 30, 80} × target {0.5, 2, 10} m, NEO specs, radius 1 in, dt 1 ms): 223 reached. Overshoot > 1 % only with lim 1e9 (max 0.0386 m at mass 50, load 0, ratio 10). "Undershoot" rows with t = 0.001 s are the known RK4 blow-up at light mass/high ratio — `timeToTarget` treats < 3 steps as Infinity, so the page hides them. Shown + limited cases: max overshoot 1.49 mm, min −0.03 mm.
5. **Unit factor audit** (mechanism.html selects): all correct direction; rounded constants (lbs 0.4535 vs 0.45359, lbf 4.448 vs 4.44822, deg 0.01745 vs 0.0174533, oz-in 0.00706 vs 0.0070616) ≈ 0.02 % — master's values; links store option values → left alone.
6. **Preset helpers** (`mechanism_presets.js`): arm, elevator continuous/cascade, flywheel, winch, roller all derived ✓ (details in Code Analysis).
7. **Found STALL inconsistency** (tooltip "Ratio where the motors just barely stall on this load", but formula ignores the current limit). Reported with 3 non-fixes (unlimited overshoot, dead "over your limit" branch, model difference). User: "yes, fix the STALL button and commit" → one-line edit, browser check (93:1, stall load 20 lbs), tests, commit `6004184`, closed .10.4 and .10.
8. **amb-mj7.11 start** (user: "amb-mj7.11"): read bead (acceptance: no sideways scroll 375–1200, charts follow both ways, desktop unchanged). Compared `projectile.css`/`pneumatics.css` width rules. Moved `main` fix to `mechanism.css`, removed copies (python string replace with asserts).
9. **First iframe sweep** (one synchronous `javascript_tool` call over 7 pages × 6 widths) → **CDP timed out after 45 s**. Switched to a background async loop writing to `window.__res`, then `sleep` in Bash, then read the result (pattern used for the rest of the session).
10. **Sweep result:** main fit everywhere; `#graph-sim` canvas stuck at 1082 (mechanism) / 1122 (drivetrain) because the card had `min-width: auto` (the canvas's last size) while `#graph-ratio` shrank thanks to its explicit `min-width: 360px`. Added `min-width: 0` to the full-width card rules → canvases 1082 → 927 → 727 → 427 → 302 → back to 1027. Commit `b6f39e9`, closed amb-mj7.11.
11. **amb-8ag** (user: "work on amb-8ag"): header had `width: 100vw` with border-box; overflow came from content: logo 4em + 20em title input + 2em padding each side ≈ 435 px at 375. First fix: `min-width: 0` on title block, `max-width: 100%` on input, 1em padding ≤ 600 px → header width = frame everywhere, but at 601 px the visible buttons squeezed the title input to 70 px and the h1 wrapped to 3 lines (h1 height 95–126 px).
12. **Header wrap:** `flex-wrap: wrap` + `margin-left: auto` on header-left. **User mid-turn: "can imperial and metric buttons in header be stacked like on master without distorting anything or looking weird"** → master's `css/calculators.css` had `div.units-buttons { flex-direction: column; ... gap: 5px }`; implemented as a joined segmented control (no gap, shared border, square inner corners, padding 2px 10px → 45 px tall, within the 60 px logo). **User mid-turn: "add a bit more padding"** → `padding: 4px 12px` → 53 px.
13. **Wrap went wrong:** with `flex: 1 1 0` + `min-width: min(20em, calc(100vw - 8em))`, at 375 the whole title block wrapped under the logo (header 156–202 px tall). Cause: `100vw` includes the iframe's ~15 px vertical scrollbar, so the min didn't fit beside the logo; also the title shared free space with the `flex: 1` spacer. Fixed by sizing from the header: `max-width: calc(100% - 7em); min-width: min(20em, calc(100% - 7em))`, no flex-grow.
14. **Hidden amb-mj7.11 leftovers revealed at 375** once the header stopped overflowing: mechanism 394 px, drivetrain 378 px. Leaf search found the `#step-answer` card's `div.answer` row (no wrap) with `#ratio-tester` (`flex: 0 0 auto`) on mechanism and `#ratio-details` (`flex: 0 0 auto`) on drivetrain, plus the fixed `min-width: 360px` cards. Fixed with `min(360px, 100%)` and `div.answer { flex-wrap: wrap }`. Also confirmed the earlier "1111 px at 800" readings were charts measured mid-resize (re-measured with 1.5 s waits: 793).
15. Desktop screenshot (1280 px window) + zoom of the header: RESET, COPY LINK, [IMPERIAL/METRIC stacked], DOCS; looks right. Commit `afbed8f`, closed amb-8ag.
16. **User: "can phones have a hamburger menu or expandable menu in the top right corner for the buttons that are hidden at that size?"** `version.js` loads on every page but is generated by `scripts/stamp_version.js` ("Do not edit") → new `js/ui/header_menu.js`, added via `sed` after the version.js tag in 12 pages. First CSS had title `min-width` (240 px) overriding the phone `max-width` (195 px) → added the phone `min-width` override too.
17. **Stale cache:** iframes kept serving the old HTML without the new script tag even after `fetch(page, {cache: "reload"})`; `curl` showed the server had the new tag. `iframe.contentWindow.location.reload()` fixed it.
18. **Index page:** bare `<h1>` in the header (no `.header-title`) → title dropped under the logo and ☰ onto a third line. Added `header > h1 { flex: 10 1 0; min-width: 0 }` (grows 10× the inline `flex: 1` spacer). Screenshots at 375 (the tab's real window was 368 px wide): mechanism, drivetrain, index menus open correctly. Verified outside click and Escape close, ☰ `display: none` and header-left `flex` at 1200, header 83 px. Tests pass. Commit `39dc137`.
19. **User: "commit and handoff"** → tree clean, `git push` (5fd93ae..39dc137), `bd dolt push` complete, this handoff.

## Key Decisions

- **STALL uses `maxMotorTorque(ss)`** (current-limited), matching the Stall load output and hold check. Rejected: leaving it (contradicts the tooltip once a limit is set — 40 A default is below every FRC motor's stall current) and changing Stall load back to unlimited (would undo amb-b93's deliberate change). No link impact: links store `rat`; `mechanism_legacy.js` replays master's `stall` driver with `radius * load / Ts` unchanged.
- **Not fixed (reported):** unlimited-limit overshoot (unreachable in practice: blank/0 limit → 40 A); dead "over your limit" branch of `currentCheck` (holdCheck already reports "bad" whenever steady current > limit — harmless); startup-vs-drivetrain free-current model difference (modelling choice); rounded unit factors (changing option values breaks saved links, checklist item 2).
- **No link_compat run** for any commit this session: STALL changes only a click handler; the rest is CSS/markup outside input ids and option values.
- **One shared `main` width rule in `mechanism.css`** instead of per-page copies (the bead's suggestion); projectile/pneumatics copies removed.
- **`min-width: 0` on full-width cards** rather than wrapping each canvas in a `position: relative` chart box like projectile: measured widths follow the window both ways without the extra markup.
- **Header: wrap instead of shrink** above 600 px, so the title keeps its size and buttons move to a second row (601–800 px depending on title length). Rejected: hiding buttons below 800 px (COPY LINK / RESET matter on tablets).
- **Title width from `100%` (header) not `100vw`**: `100vw` includes the scrollbar and broke the fit by ~15 px.
- **Stacked IMPERIAL/METRIC as a joined control** (shared border, square inner corners), not master's loose column with a 5 px gap: shows they're a pair and keeps the pair within the logo height so the header doesn't grow.
- **☰ menu in a new script, not in `version.js`** (generated, "Do not edit") and not hand-written markup in 12 headers: the script builds the button; without JS the page behaves as before (buttons hidden ≤ 600 px). Menu stays open after tapping a button inside (e.g. IMPERIAL) — closes on outside click or Escape.
- **`header > h1 { flex: 10 1 0 }`** for index's bare h1 so it outgrows the inline `flex: 1` spacer div; rejected restructuring index's header markup.

## Evidence & Data

### Commits this session (all on `refactor`, pushed)

| Commit | Bead | Summary |
|---|---|---|
| `6004184` | amb-mj7.10.4 | Mechanism: STALL button stalls at the current limit, like the stall load (named calculation change) |
| `b6f39e9` | amb-mj7.11 | Page width: main fills the window (shared in mechanism.css), full-width cards can shrink |
| `afbed8f` | amb-8ag | Header fits phone screens; IMPERIAL/METRIC stacked as one control |
| `39dc137` | amb-8ag | Phones: header buttons open from a ☰ menu at the top right |

### Stop-distance stress test (`stop.js`, NEO 5676 rpm / 2.6 Nm·0.9 / 1.8 A / 105 A, radius 0.0254 m, dt 1 ms, tmax 10 s)

| Subset | Cases | Max overshoot | Min (undershoot) |
|---|---:|---:|---:|
| All reached | 223 | 0.0386 m (lim 1e9, 50 kg, load 0, ratio 10, tgt 10) | −9.9999 m (t = 1 ms, RK4 blow-up, hidden by page) |
| Current-limited (20/40/60 A), shown (t > 3 dt) | 148 | 0.00149 m | −0.0000316 m |

Worst unlimited rows: (1e9, 50, 0, 10, 10) 0.0386; (1e9, 50, 0, 10, 2) 0.0385; (1e9, 50, 0, 10, 0.5) 0.0382; (1e9, 50, 20, 10, 2) 0.0375; (1e9, 50, 100, 10, 10) 0.0306.

### Unit selects on mechanism.html (factor = SI per display unit)

| Select | Options |
|---|---|
| `mot_ts-u` | Nm 1, oz-in 0.00706, ft-lbs 1.35582 |
| `radius-u`, `h-r-u`, `h-len-u` | inch 0.0254, mm 0.001, (foot 0.3048 radius only), meter 1 |
| `mass-u`, `h-massA/B-u` | lbs 0.4535, kg 1 |
| `load-u`, `st_load-u` | lbs 4.448, kg 9.81, N 1 |
| `h-iMoi-u` | lb·in² 0.0002926, kg·m² 1 |
| `stop-pos-rot-u` | degrees 0.01745, rotations 6.2832, radians 1 |
| `stop-pos-lin-u`, `stop-vel-lin-u` | feet(/s) 0.3048, m(/s) 1, inch(/s) 0.0254, mm(/s) 0.001 |
| `stop-vel-rot-u` | rpm 0.10472, rev/s 6.2832, rad/s 1 |
| `rot_f-u`, `rot_l-u` | rev/s 6.283, rpm 0.10472, rad/s 1 |
| `lin_f-u`, `lin_l-u` | feet/s 0.3048, m/s 1, inch/s 0.0254 |
| `ff-u` | rotations 6.2832, radians 1, meters 1, inches 0.0254 |

### Page width sweep after b6f39e9 (iframe, 700 ms per width; scroll = documentElement.scrollWidth)

| Page | 1200 | 1000 | 800 | 500 | 375 | 1100 | Canvases (1200 → 375 → 1100) |
|---|---|---|---|---|---|---|---|
| mechanism (before min-width fix) | 1193 | 1055 | 955 | 805 | 742 | 1105 | sim 1082 fixed |
| mechanism (after) | 1193 | 993 | 798 | 493 | 402 | 1093 | ratio 504→318→477, sim 1082→302→1027 |
| drivetrain (before) | 1193 | 1075 | 975 | 825 | 762 | 1125 | sim/power 1122 fixed |
| drivetrain (after) | 1193 | 993 | 798 | 493 | 402 | 1093 | 689→318→628, 1122→302→1027 |
| chain_belt | 1200 | 1000 | 805 | 493 | 402 | 1100 | — |
| gearbox_options | 1193 | 993 | 798 | 493 | 402 | 1093 | — (overflowing gear tabs sit inside a scroller) |
| reduction_swap | 1200 | 1000 | 805 | 493 | 402 | 1100 | — (7-col table needed no wrapper) |
| projectile | 1193 | 993 | 798 | 493 | 402 | 1093 | 623→318→568 |
| pneumatics | 1193 | 993 | 798 | 493 | 402 | 1093 | 1082→302→1027 |

(402 at 375 = header, fixed next in amb-8ag; then 394/378 on mechanism/drivetrain revealed, fixed in afbed8f.)

### Header sweep, final (after afbed8f/39dc137; scroll / header height / title input width)

| Page | 1200 | 800 | 601 | 500 | 375 |
|---|---|---|---|---|---|
| index | 1193 / 83 | 793 / 83 | 594 / 131 | 493 / 83 | 368 / 83 (with ☰) |
| mechanism | 1193 / 83 / 300 | 793 / 83 | 594 / 151 | 493 / 83 | 368 / 107 / 210 |
| drivetrain | 1193 / 83 | 793 / 83 | 594 / 151 | 493 / 83 | 368 / 107 |
| chain_belt | 1193 / 83 | 793 / 151 | 594 / 151 | 493 / 107 | 368 / 107 |
| gearbox_options | 1193 / 83 | 793 / 83 | 594 / 151 | 493 / 83 | 368 / 107 |
| reduction_swap | 1200 / 83 | 793 / 83 | 594 / 151 | 493 / 83 | 368 / 107 |
| projectile | 1193 / 83 | 793 / 151 | 594 / 151 | 493 / 83 | 368 / 139 |
| pneumatics | 1193 / 83 | 793 / 83 | 594 / 151 | 493 / 83 | 368 / 107 |
| beam_bend | 1193 / 83 | 793 / 83 | 594 / 151 | **546** / 83 | **546** / 107 |
| lead_screw | 1193 / 83 | 793 / 83 | 594 / 151 | 493 / 83 | 368 / 107 |
| motor_curves | 1193 / 83 | 793 / 83 | **615** / 148 | **514** / 83 | **389** / 107 |
| planetary | 1200 / 83 | 800 / 83 | 594 / 131 | **514** / 83 | **444** / 107 |

Bold = sideways scroll from page content on not-yet-refactored pages (amb-mj7.1/.5/.6). 151 at 601 = buttons on a second row (expected). Header heights measured before the ☰ commit; the ☰ commit re-measured 375: mechanism 107, drivetrain 107, index 83, scroll 368 each.

### Header iteration history (375 px, mechanism)

| Version | Header height | Title placement | Page scroll |
|---|---|---|---|
| Original (nowrap, 2em padding, input 20em) | — | header content ~435 px wide | 402 |
| min-width 0 + input max-width 100% + 1em padding | ~83 | beside logo, but at 601 input squeezed to 70 px, h1 3 lines | 368 (header) |
| + flex-wrap, title `flex:1 1 0` + `min-width: min(20em, 100vw − 8em)` | 156–202 | title wrapped under logo (100vw includes scrollbar) | 394 |
| title `max-width/min-width` from `100% − 7em`, no grow | 107 | beside logo, input 210 | 394 → 368 after answer-row wrap |
| + ☰ (`100% − 10em` on phones) | 107 | beside logo, ☰ top right | 368 |

### Answer card after `div.answer { flex-wrap: wrap }` (step-answer height px)

| Page | 1200 | 375 |
|---|---:|---:|
| mechanism | 320 | 755 |
| drivetrain | 316 | 652 |
| chain_belt | 211 | 211 |
| gearbox_options | 135 | 135 |
| pneumatics | 493 | 517 |

### ☰ behaviour check (iframes 375, then one resized to 1200)

`{"openAfterOutsideClick":false,"openAfterEsc":false,"toggleShownDesktop":"none","buttonsDesktop":"flex","headerH":83}`; aria-expanded "true" after click on mechanism and index; scrollWidth 368 with the menu open.

### Unit button sizes

| Version | Padding | Pair height |
|---|---|---:|
| Row (before) | 7px 12px | one row ~33 |
| Stacked v1 | 2px 10px | 45 |
| Stacked v2 (user: "a bit more padding") | 4px 12px | 53 (logo 60, header stays 83) |

### Header CSS before this session (main.css / calculators.css, for reverting or comparing)

```css
header { display: flex; width: 100vw; padding: 0.6em 2em; justify-content: flex-start; flex-wrap: nowrap;
         align-items: center; gap: 1em; align-self: center; box-sizing: border-box; margin-bottom: 16px; }
header img.logo { max-width: 4em; max-height: 4em; }
div.header-title { flex-direction: column; gap: 2px; align-items: flex-start; }
h1 { margin: 0; font-size: 1.5em; font-weight: 650; }
input.title { width: 20em; ... }
div.header-left { flex-direction: row-reverse; justify-self: flex-end; align-items: center; gap: 10px; }
@media (max-width: 600px) { div.header-left { display: none; } }
button { padding: 7px 12px; border-radius: 6px; margin: 8px; }   button.header-button { margin: 0; font-size: .8em; }
div.units-buttons { flex-direction: row; align-items: center; justify-content: space-evenly; gap: 5px; }  /* master: column */
```

### Overflow leaf search at 375 px (before the answer-row fix)

```
mechanism 394: H2 r394 w365 | H3 r394 w203 | SMALL r380 w33 | INPUT#gB1.gearB r394 w60 | INPUT#gB2.gearB r394 w60 | INPUT#gB3.gearB r394 w60
drivetrain 378: DIV#ratio-details.form r378 w329
```
(`r` = right edge px, `w` = width; the gear tester inputs `gB1..3` live in `#ratio-tester` inside `#step-answer > div.answer`.)

### Test run (end of session)

All PASS: drivetrain_math, mechanism_advice, mechanism_legacy, mechanism_math, mechanism_presets, pneumatics_math, projectile_math, reduction_swap_math, startup_math.

## Code Analysis

- `startup_math.js` `simulateMechanism(p, ratio)`: `kT = Ts/(Is−If)`, `kB = 12/wf`, `R = 12/(Is−If)`, `If = p.If·V/12`; `i = (V − v·ratio·kB)/R + If`, clamped to ±ilim; `T = kT(i − If)·ratio`. At 12 V, v = 0 → i = Is, T = Ts ✓; v = wf/ratio → i = If, T = 0 ✓; at V ≠ 12 stall current = Is·V/12 ✓ (matches Ratio page's `vs` scaling). RK4 for [x, v] uses k_i[0] = intermediate velocities ✓. "Stopped": reverses V when `x ≥ target − v²/(2·(kT(ilim+If)ratio + load)/MoI)`; done when v < 0.
- `topSpeed = max(V, V − load·R/(kT·ratio))/(kB·ratio)` — blow-up guard (`|vNext| ≤ 1.01·topSpeed`), steady-state with friction offset ✓.
- `mechanism_math.js`: `maxMotorTorque(state) = min(Ts, Ts/(Is−If)·max(0, limit − If))`; loaded speed `wf/n·(1 − L/(Ts·n))`; current `((Is−If)/Ts·L/n + If)/motorCount`; stall voltage `L/n/Ts·volt` (= 12·L/(n·Ts0·eff), voltage cancels); efficiency `P_out/(I·n·V)`; graph limits `2L/Ts` and `L/Ts·(1+√(Is/If))`.
- `mechanism.js` `recompute()` builds `p` (sim, unscaled specs ·eff·n) and `ss` (steady state, every spec ·volt/12, Ts ·eff·n); `last = { ss, radius, load }` feeds MAX POWER (`2·L/Ts`), MAX EFFICIENCY (`L/Ts·(1+√(Is/If))`), STALL (now `L/maxMotorTorque(ss)`). `limit = num("#maxI") || 40` per motor.
- `mechanism_legacy.js` inverse formulas (old `?=` links): loaded speed `wf/(2s)·(1+√(1 − 4(L/Ts)(s/wf)))` (larger root = efficient side); current `L/(Ts/(Is−If))/(n·I − If)`; stall load `r·SL/Ts`; stall volt `L/(Ts·Vs/volt)`; max power, max eff, stall — all ✓ and must stay master-exact.
- `mechanism_advice.js` `ratioForSpeed(wf, Ts, τL, target, frac)`: `(a + √(a² − 4·target·a·b))/(2·target)`, a = frac·wf, b = τL/(frac·Ts) ✓. `currentCheck`'s warn branch is unreachable when the hold check uses the same limited torque.
- Feedforward (`mechanism.js` ~420): `kV = 12·ratio/wf0·perUnit`, `kA = 12·m·r²/(Ts0·eff·n·ratio)·perUnit`, `kG = stall voltage` ✓ (same motor model).
- Presets (`mechanism_presets.js`): arm load `g(mA/2 + mB) − assist`, mass `mA/3 + mB` at radius = length; elevator continuous: all stages at carriage speed (worst case); cascade: radius `n·r`, mass `mA + Σ mB(i/n)²`, weight `mA + Σ mB·i/n`; flywheel `(½mA r² + I·k²)/r²`; winch `g·m − assist`; roller load `μ·squeeze`, mass `shape·m` (tube 1, solid 0.5). G = 9.81 (drivetrain uses 9.8 — negligible).
- Header DOM (calculator pages): `header > a > img.logo`, `div.header-title > h1 + input.title`, `div[style="flex: 1;"]` spacer, `div.header-left` (row-reverse: DOCS, units, COPY LINK, RESET in DOM; RESET leftmost visually). Index: `header > a, h1, spacer, div.header-left` (ALL DOCS, EXCEL ARCHIVE `.web-only`, OFFLINE INSTALLER `.web-only`; shown by an inline script on the web).
- Header button handlers live in `src/js/ui/calculators.js` (lines ~35–36 for `.imperial`/`.metric`: select every `option.imperial`/`option.metric` and trigger change); the ☰ script only toggles visibility, so handlers are untouched.
- Flex gotcha recorded: a Chart.js canvas inside a flex card with `min-width: auto` pins the card at the canvas's last width (it can grow but never shrink); `min-width: 0` on the card or a fixed `min(…px, 100%)` fixes it.

### Audit checklist (from parent, used here)

1. `git diff master` for the page's math. 2. Every formula from first principles. 3. Unit selects: numeric options, factor direction. 4. Float edges against user limits (1e-9). 5. Iterative solvers: hangs / impossible input. 6. Integration order, dt sensitivity. 7. Cross-page consistency. 8. Saved links: link_compat + snapshot.

## Files Changed

### Source code
- `src/js/ui/mechanism.js` — STALL button uses `MechanismMath.maxMotorTorque(last.ss)`.
- `src/js/ui/header_menu.js` — new: ☰ toggle for the header buttons on phones.
- `src/pages/*.html` (12 pages, not startup.html) — load `../js/ui/header_menu.js` after `version.js`.

### Styles
- `src/css/main.css` — header wrap, title block width rules, `input.title` max-width, phone media block (padding, ☰, dropdown, index h1).
- `src/css/calculators.css` — stacked joined IMPERIAL/METRIC control.
- `src/css/mechanism.css` — `main` width rule (shared), `min-width: 0` on full-width cards, `min(360px, 100%)` card minimums, `div.answer` wraps.
- `src/css/drivetrain.css` — `min-width: 0` on full-width cards, `#ff`/`#graph-ratio` minimums capped at 100%.
- `src/css/projectile.css`, `src/css/pneumatics.css` — removed their `main` width copies.

### Tests
- None added (STALL is a one-line UI handler; layout checked by iframe sweeps).

### Scratch (not in repo)
- `C:\Users\Ari\AppData\Local\Temp\claude\s\194019484601\scratchpad\stop.js` — stop-distance stress test against `src/js/math/startup_math.js`.

## User Feedback & Preferences

- Onboarding prompt: narrate, then "wait for my go-ahead before executing" → "yes, claim it and start the audit".
- "yes, fix the STALL button and commit" — accepted the current-limited STALL; didn't ask for the three reported non-fixes.
- "amb-mj7.11", "work on amb-8ag" — terse bead-id instructions; claim and do it.
- "can imperial and metric buttons in header be stacked like on master without distorting anything or looking weird (to show they're related and opposites of one another)" — cares about visual relationship and not growing/distorting the header.
- "add a bit more padding" — on the stacked unit buttons (2px → 4px vertical).
- "can phones have a hamburger menu or expandable menu in the top right corner for the buttons that are hidden at that size?" — wants hidden functionality reachable on phones, top-right placement.
- "commit and handoff" — full CLAUDE.md handoff sequence authorized.
- Standing (from earlier sessions): LINK_VERSION stays 2; server runs detached on 8124; use the local Chrome; small overlaps/spacing get noticed — measure; commit per finished bead.

## Where We're Going

1. **Next amb-mj7 child (P2):** amb-mj7.1 Beam Bending, amb-mj7.4 Lead Screw, amb-mj7.5 Motor Curves, amb-mj7.6 Planetary. Each refactor includes the math audit (checklist above), the saved-link checklist, and must fit 375 px: beam_bend (546 px at ≤500), motor_curves (389 at 375, 615 at 601), planetary (444 at 375) currently overflow from their own content. Lead Screw already fits.
2. **Docs (amb-uqd, P3):** .1 drivetrain.pdf (motor model change from amb-mj7.10.3), .2 mechanism docs (mention STALL at current limit), .4 chain_belt (warnings, Custom fixes), .5 gearbox_options, .8 pneumatics, .9/.10; rebuild `docs/all_docs.pdf` after any PDF (bd memory `all-docs-rebuild`).
3. **amb-lov (P2 epic):** sanitize inputs (positive, integer, valid range) — chain_belt negative links / `parseInt(#mod)` would fit here.
4. **Optional:** check the ☰ menu on a real phone and the look of the wrapped ratio tester (drop its `border-left`/`padding-left` when wrapped if it looks odd); extract gearbox `calc_gearbox` into `src/js/math/gearbox_math.js` with a node test.

## Risks & Blockers

- **Stale cache in iframes/tabs** after editing HTML: use `iframe.contentWindow.location.reload()` (or a fresh tab); `fetch(…, {cache: "reload"})` was enough for CSS/JS but not for the iframe's page HTML.
- **Long synchronous `javascript_tool` calls time out at 45 s** (and can freeze the renderer): run sweeps as a background async IIFE writing to `window.__res`, `sleep` in Bash, then read. Results over 1000 chars are truncated — read in slices; strip `?`, `=`, `&` from returned strings (extension blocks query-string-like data).
- **Chart resize lag:** measure ≥ 1.5 s after an iframe width change, or numbers look like overflow (e.g. 1111 px at 800).
- **Scratchpad server** (`…\s\228409947896\lc`, `old/` = master worktree, `new/` = junction to repo) can vanish on reboot; recreate per the CLAUDE.md link check instructions.
- `link_compat` doesn't compare result tables; don't run it with a two-stage gearbox base (froze Chrome in the parent session).

## Open Questions

- Mechanism vs drivetrain free-current model (offset current vs friction torque): unify? Both hit specs at 12 V; differ at other voltages and when braking.
- Chain pitch diameter `N·p/π` vs exact `p/sin(π/N)` (~1.1 % at 12T) on chain_belt and reduction_swap — change both?
- chain_belt "Multiple of" `parseInt` (0.5 → 0 → blank) and negative link counts — guard (maybe under amb-lov)?
- `beltCC` returns NaN for a loop exactly at the minimum length — acceptable?
- Drivetrain: add kS (= 12·If/Is V) to the feedforward table?
- Should the ☰ menu close after a button is tapped (currently stays open for repeated taps)?

## Quick Start for Next Session

```bash
# Restore context
bd ready
bd show amb-mj7.1    # or .4 / .5 / .6, whichever the user picks

# Reference docs
CLAUDE.md   # Saved links checklist; handoff sequence

# Key files to read first (not exhaustive — explore adjacent code too)
src/pages/beam_bend.html src/js/ui/beam_bend.js src/css/beam_bend.css
src/css/mechanism.css src/css/main.css            # shared card/header layout now used by refactored pages
src/pages/reduction_swap.html                       # a recent refactor to copy structure from
test/link_compat.js                                 # usage lines at the top

# Verify current state
for f in test/*.test.js; do node $f; done     # expect 9 files pass
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8124/new/src/pages/mechanism.html

# Next action
bd update amb-mj7.1 --claim   # refactor Beam Bending to the new design (+ math audit, fits 375 px)
```

## Session Closed
**Closed at:** 2026-12-19 22:22
**Commit:** the `session: mechanism-audit-phone-header` commit that includes this note
**Session status:** Handed off to next session
