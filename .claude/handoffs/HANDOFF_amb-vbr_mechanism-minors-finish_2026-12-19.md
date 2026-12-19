# Mechanism Calculator epic amb-vbr finished: deferred review minors fixed + a saved-link ratio bug

**Date:** 2026-12-19
**Status:** COMPLETED (committed 266986c, pushed to origin/refactor, beads dolt-pushed)
**Bead(s):** amb-vbr.6 (closed), amb-vbr epic (closed, 6/6 children)
**Epic:** amb-vbr — Combined Mechanism Calculator (merge Ratio + Startup); umbrella chain amb-658 (refactor branch work)
**Chain:** `amb-658` seq `7`
**Parent:** `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > this

---

## Related Handoffs

- `HANDOFF_AMB_Design_Spreadsheet-vbr_mechanism-calculator-merge_2026-12-12.md` — the original amb-vbr implementation session (merged Ratio + Startup into `mechanism.html`). Its final review produced the M3–M6 minors filed as amb-vbr.6, which this session fixed. Separate work stream (different chain), reference only.
- `HANDOFF_amb-a6h_drivetrain-newcomer-ux_2026-12-12.md` — 375/768 px checks; shared header overflow tracked in amb-8ag.
- `HANDOFF_amb-kxy_drivetrain-sim-physics_2026-12-12.md` — "add drivetrain_sim test" still open.

## Since Last Handoff

- Parent's "Where We're Going" step 1 (next amb-mj7 child) was **not** taken: the user said "finish amb-vbr" instead, i.e. close out the older Mechanism Calculator epic whose only open child was amb-vbr.6 (deferred review minors, P3).
- Parent's link_compat procedure (old = master worktree, new = junction, served on 8124) was reused unchanged and worked first time.
- New: found and fixed a **real saved-link regression** on `?2=` links with a ratio (see Where We Are). It was introduced by the load-time `applyPreset` call that the mechanism-math-fixes session (seq 2, da1e190 "short fresh links") added.
- Parent items still not done: amb-mj7 children .1/.4/.5/.6/.7/.8/.9, amb-uqd.5 (gearbox_options.tex), amb-uqd.4 (chain_belt.tex), amb-uqd.1 (drivetrain.pdf + all_docs.pdf), amb-8ag (header at 375 px).
- Parent open questions (gearbox table on phones; gearbox calc into a testable function) untouched.

## Reference Documents

- `CLAUDE.md` / `AGENTS.md` — handoff sequence (commit → push → bd dolt push → /handoff → Session Closed commit); "Saved links" checklist items 1–4.
- `test/link_compat.js` — browser saved-link comparison against `master` (usage at top). Compares only `input[id]`/`select[id]` values plus `#recommendation`/`#checks` text, not graphs.
- `docs/superpowers/plans/2026-12-12-mechanism-calculator-merge.md`, `docs/superpowers/specs/2026-12-12-mechanism-calculator-merge-design.md` — amb-vbr plan/spec.

## The Goal

Bring the refactor branch's calculators to the new design while keeping saved links (`?=Title&...` from master, `?2=Title&...` from refactor) opening with the same inputs and results, except deliberately fixed calculation errors named in the commit. This session's slice: finish epic amb-vbr (combined Mechanism Calculator) by fixing the four minors deferred from its final review (amb-vbr.6), then close the epic. On the way, a saved-link regression on current-version links was found and fixed.

## Where We Are

- **amb-vbr.6 closed, amb-vbr epic closed** (6/6 children). Commit `266986c` on `refactor`, pushed (`bae39c7..266986c`), `bd dolt push` → "Push complete."
- **M3 — dt floor** (`js/mechanism.js`, `recompute()`, the `p = {...}` object): `dt: Math.max(0.5, num("#dt") || 1) / 1000`. `#dt` is a hidden input (`mechanism.html:47`, value 1 ms) but old Startup links (master `startup.html` had a visible `<input id="dt" ... min="0" value="1">`) can set any value; a tiny step would make the RK4 loop run millions of steps and hang the page. **Deliberate calc change**, named in the commit: old Startup links with dt < 0.5 ms now simulate at 0.5 ms.
- **M4 — MAX buttons at zero load** (`js/mechanism.js`, right after `last = { ss, radius, load };` in `recompute()`):
  - `$("#max_power, #stall").prop("disabled", !(load > 0));`
  - `$("#max_eff").prop("disabled", !(load > 0 && ss.If > 0));`
  - Previously the formulas gave 0 or Infinity and `setRatio` silently returned (`if (!(r > 0)) return;`).
  - Button handlers unchanged: `#max_power` → `2·load·radius/Ts`; `#max_eff` → `radius·load/Ts·(1+√(Is/If))`; `#stall` → `radius·load/Ts`.
- **Disabled style** (`css/mechanism.css`): new rule `button.max:disabled { opacity: 0.4; cursor: not-allowed; }` — without it the custom button style looked identical when disabled (opacity 1, cursor pointer).
- **M5 — "use recommended" stale rat** (`js/mechanism.js`, `#use-recommended` click handler): now `followRecommendation = true; $("#rat").val("").trigger("change");`. The change event runs `url_query_set` (writes `rat=` blank) and `schedule()`. Reopening a `?2=...&rat=` link loads blank → `followRecommendation = !initialParams.get("rat")` → true → follows the recommendation. Old (v1) links skip blanks, same result.
- **M6 — overhauling loads** (`js/startup_math.js`, `simulateMechanism`): the blow-up guard `if (!(Math.abs(vNext) <= 1.01 * topSpeed)) break;` used the free speed as top speed, so a negative (overhauling) load that legitimately drives the mechanism past free speed aborted the sim (reported "never reaches"). Now:
  `const topSpeed = Math.max(p.voltage, p.voltage - load * R / (kT * ratio)) / (kB * ratio);` (load here is Nm). For load ≥ 0 this is unchanged (= V/(kB·ratio)); for load < 0 it is the balance speed where regenerative torque equals the load.
- **New test** `test/startup_math.test.js`: "overhauling load runs past free speed instead of aborting" — arm preset params, load −20 N, velocity target 1.015 × free output speed (wf/100) at 100:1, expects time in (0, 3) s. Verified it **fails** on the stashed old code and **passes** with the fix.
- **Saved-link bug fixed** (`js/mechanism.js:531`, after the load-time `applyPreset(P[linkPreset] ? linkPreset : "arm");` inside `if (!isLegacyLink)`): added `followRecommendation = !initialParams.get("rat");`. `applyPreset` ends with `followRecommendation = true;`, which overwrote the initial value, so `?2=&rat=37` opened showing the recommended 92:1 and dropped the link's ratio. Confirmed pre-existing by stashing changes and loading the same link on HEAD (rat 92).
- All node tests pass: `mechanism_advice`, `mechanism_legacy`, `mechanism_math`, `mechanism_presets`, `startup_math` (now with the extra test).
- Browser link_compat (mechanism suite, 40 queries; startup suite, 28 queries): no errors; only baseline diffs that appear identically for every query (see Evidence) — none from this session.
- Link-check folders removed: python server on 8124 stopped, `lc/new` junction deleted, `lc/old` worktree removed; `git worktree list` shows only the main tree.

## What We Tried (Chronological)

1. **Onboarding:** `bd show amb-vbr` → epic with 5/6 children closed, only amb-vbr.6 open. Its description: "M3 clamp hidden dt>=0.5ms; M4 MAX POWER/EFF/STALL silent no-op at load 0 or If=0; M5 'use recommended' leaves stale rat in URL; M6 negative net load trips top-speed instability abort in js/startup_math.js". Claimed it.
2. **Read code:** `js/startup_math.js` (whole), `js/mechanism.js` (link restore, `followRecommendation`, ratio step, `recompute`), `js/calculators.js` (`url_query`, `url_query_set`, `isLegacyLink`, `LINK_VERSION`), `mechanism.html` MAX buttons and `#dt`.
3. **M6 fix + test first:** derived balance speed v_term = (V − load·R/(kT·r))/(r·kB). Hand-check for the test: kT ≈ 0.01836 Nm/A, kB ≈ 0.01796 V·s, R ≈ 0.047 Ω, free output 6.68 rad/s at 100:1, load −12 Nm → v_term ≈ 6.85 rad/s; target 1.015 × 6.68 = 6.78 rad/s sits between the old guard (6.75) and v_term; time constant ≈ MoI/(kT·kB·r²/R) = 1.8/70 ≈ 0.026 s, so it reaches well within 3 s. Test failed before / passed after (stash check).
4. **M5 approach chosen:** blank `#rat` + trigger change, reusing `url_query_set`, instead of editing `URLSearchParams` by hand (that would duplicate the link-writing code). Works because v2 links load blanks as blank and `followRecommendation` keys on `initialParams.get("rat")` being falsy.
5. **M4 approach chosen:** disable buttons in `recompute()` rather than showing a message on click (a message in `#recommendation` would be overwritten by the next recompute).
6. **M3:** `Math.max(0.5, …)` on the ms value.
7. **Browser check 1** (`http://localhost:8123/mechanism.html?2=&rat=37&load=0`): saw rat = 92, not 37, and the "use recommended" button hidden. Note: for the Arm preset `load` is computed by the helper (link's `load=0` became 7.001), so zero-load testing needs `preset=custom`.
8. **Root-caused the 92:** stashed all changes, reloaded the same link → still 92 → pre-existing. Traced to the load-time `applyPreset` setting `followRecommendation = true`. Fixed with one line after that call.
9. **Browser check 2:** `?2=&rat=37` → rat 37, use-recommended visible; click → rat 92, URL `...&rat=`, button hidden. `?2=&preset=custom&load=0&rat=` → all three MAX buttons disabled, recommendation still shown (86:1); load 10 → buttons enabled, rec 107:1.
10. **Disabled style:** computed style showed opacity 1 / cursor pointer → added CSS rule. The browser cached the old mechanism.css; forced reload via `?v=` cache-buster on the `<link>` → opacity 0.4, not-allowed; zoomed screenshot shows greyed buttons.
11. **link_compat** (CLAUDE.md Saved links item 4): `git worktree add <scratch>/lc/old master`, junction `lc/new` → repo, `python -m http.server 8124`, ran `linkCompat.suite("mechanism.html", …, "&rat=15")` and `linkCompat.suite("startup.html", …, ["time_to_target"])` in the page. Results summarized by diff field — all uniform baseline (Evidence).
12. **Close:** reran node tests, closed amb-vbr.6 and amb-vbr, user said "Hand off" → commit (first attempt failed: PowerShell here-string piped to `git commit -F -` was treated as a pathspec; retried with `-F msg.txt`), push, dolt push, this handoff.

## Key Decisions

- **Clamp dt instead of rejecting small values** — keeps old Startup links working (they just simulate at 0.5 ms). Rejected: an upper step-count cap in `simulateMechanism` (changes every slow sim, not just tiny-dt ones).
- **Disable MAX buttons** rather than hide them or show a click-time message. Rejected: message in `#recommendation` (overwritten by recompute), hiding (layout jumps).
- **Blank `#rat` on "use recommended"** through the normal change path. Rejected: hand-editing the query string (duplicates `url_query_set`).
- **Guard uses max(free speed, balance speed)** — positive loads unchanged bit-for-bit, so no saved-link result changes for normal mechanisms. Known limit: if an overhauling load exceeds the current-limited braking torque (true runaway), the sim still breaks out and reports "not reached" even though the load would fall to the target. Left as is (edge case, UI field has `min="0"` and helper clamps load to ≥ 0).
- **`Stopped` stop type with negative load not touched** — `stopDist` uses decel `(kT·(ilim+If)·ratio + load)/MoI`, which can go ≤ 0 for strong overhauling loads. Out of amb-vbr.6 scope.
- **Fix the rat-override bug in the same commit** — it's a saved-link correctness bug (CLAUDE.md: links must open with the same inputs), small, and found while verifying M5.
- **Did not bump `LINK_VERSION`** — no default changed; the rat fix restores intended v2 behaviour.

## Evidence & Data

### Browser states (port 8123, current tree)

| Link / action | rat | use-recommended | MAX buttons | URL after |
|---|---|---|---|---|
| HEAD (stashed) `?2=&rat=37` | 92 (bug) | hidden | – | `?2=&rat=37&radius=24&mass=6.333&load=7.001` |
| fixed `?2=&rat=37&load=0` | 37 | visible | enabled (Arm load 7.001) | same |
| click "use recommended" | 92 | hidden | enabled | `?2=&radius=24&mass=6.333&load=7.001&rat=` |
| `?2=&preset=custom&load=0&rat=` | 86 (rec 68–117) | hidden | all disabled | unchanged |
| then load = 10 | 107 (rec 88–144) | hidden | all enabled | `?2=&preset=custom&rat=&load=10` |

Disabled button computed style after CSS: opacity 0.4, cursor not-allowed (was 1 / pointer).

### Node tests

| File | Result |
|---|---|
| mechanism_advice.test.js | pass |
| mechanism_legacy.test.js | pass |
| mechanism_math.test.js | pass |
| mechanism_presets.test.js | pass |
| startup_math.test.js | pass, incl. new overhauling-load test (fails on old code) |

### link_compat (old = master 6447f64 "update to v1.3.1", new = working tree)

| Suite | Queries | Diff field | Count | Example | Cause (baseline, not this session) |
|---|---|---|---|---|---|
| mechanism `&rat=15` | 40 | `st_load` | 40/40 | `855.56 → 87.3`, `1172.11 → 85.6` (volt 16.44), `21731.12 → 2217` (radius-u mm) | ~9.8× = kgf/N unit fix from mechanism-math session (da1e190) |
| startup | 28 | `tmax` | 28/28 | `3 → 1.73`, NEO `3 → 2.07`, 16.44 V `3 → 1.52` | auto max time (`autoMaxTime`) |
| startup | 28 | `min-ratio` / `max-ratio` | 27/27 each | `1 → ""`, `1000 → ""` | auto graph ratio range |
| startup | 28 | `maxI` | 27/28 | `"" → 60` | old Startup default 60 A restored for legacy links |

No JS errors in any query. `dt=1.37` query showed only the baseline diffs (1.37 ms > 0.5 floor). No `time_to_target` diffs.

### Commits

| Hash | Beads | Summary |
|---|---|---|
| 266986c | amb-vbr.6, amb-vbr | Mechanism calculator: finish deferred review minors (names the dt floor as deliberate calc change) |

## Code Analysis

- `simulateMechanism(p, ratio)` (`js/startup_math.js`): motor constants from 12 V specs: `kT = Ts/(Is−If)`, `kB = 12/wf`, `R = 12/(Is−If)`; free current scaled `If·V/12`. Early exit "can't move": `kT·min(V/R, ilim−If)·ratio <= load`. RK4 on [x, v]; current clamped `min(|i|, ilim)·sign(i)`. `Stopped` mode flips V to −V once inside the braking distance, ends when v < 0.
- `timeToTarget(result, p)`: reached within ≤ 3 steps is treated as instability → Infinity.
- `js/mechanism.js` load order: legacy defaults queued → `followRecommendation = !initialParams.get("rat")` → (v2 links) `applyPreset(link preset or "arm")` then the new reset line → `calculators.js` `url_query` (setTimeout) applies link values → page's own setTimeout: `relabel`, legacy defaults re-triggered, `applyLegacyRatio`, old Startup `sim-ratio` → `rat`, `schedule()`.
- `applyPreset(key)` always ends with `followRecommendation = true; schedule();` — fine for clicks on preset cards, wrong for the load-time call (now reset right after).
- `recompute()` sets `#rat` from the recommendation **without** triggering change when following, so the link only stores rat when the student picks one.
- `#rat` "input" event → `followRecommendation = false`; `setRatio(r)` (used by MAX buttons, gear tester "use", graph click) does the same then triggers change.
- `url_query_set` (`js/calculators.js`) writes every changed id, title first under key `LINK_VERSION` ("2"); `url_query` skips blank values only for legacy links or selects/radios/checkboxes.
- `recompute()` returns early via `showMessage` before `last` is set, so after invalid input the MAX buttons keep the previous `last` and disabled state (not changed this session).

## Files Changed

### Source code
- `js/startup_math.js` — top-speed guard uses balance speed for overhauling loads.
- `js/mechanism.js` — dt floor 0.5 ms; MAX buttons disabled without load / free current; "use recommended" blanks `#rat`; load-time preset no longer overrides a link's ratio.
- `css/mechanism.css` — `button.max:disabled` style.

### Tests
- `test/startup_math.test.js` — new overhauling-load test.

### Data & results
- None kept. Scratch link-check folders removed.

## User Feedback & Preferences (REQUIRED — never omit)

- Pasted the parent's onboarding prompt, then simply "finish amb-vbr" — wanted the work done directly, no onboarding narration/go-ahead wait this time.
- "Hand off" — full CLAUDE.md handoff sequence (commit, push, dolt push, /handoff, close).
- Standing (from CLAUDE.md / earlier sessions): be concise; follow the Saved links checklist; name deliberate calc changes in the commit; fix bugs found on the way rather than only filing them.

## Where We're Going

1. Next amb-mj7 child (P2): .1 Beam Bending, .4 Lead Screw, .5 Motor Curves, .6 Planetary, .7 Pneumatics, .8 Projectile, .9 Reduction Swap. Recipe: chain_belt/gearbox as templates, short labels, unit column, result card, scan the JS for bugs, link_compat vs master + own result comparison.
2. amb-uqd.5: `docs/gearbox_options.tex` + PDFs; amb-uqd.4: `docs/chain_belt.tex` + PDFs; amb-uqd.1: `docs/drivetrain.pdf` + `docs/all_docs.pdf`. Consider whether `docs/mechanism.*` mentions the MAX buttons / "use recommended" behaviour (probably no doc change needed).
3. amb-8ag: shared header fits 375 px.

## Risks & Blockers

- Old Startup links with dt < 0.5 ms now give slightly different times (intended, named in 266986c).
- `?2=` links with a ratio saved between da1e190 and 266986c were already *written* correctly; only their loading was wrong, so they now open as saved. No data lost.
- Overhauling-load runaway (load beyond current-limited braking) still reports "not reached"; `Stopped` mode with strong negative loads not handled.
- MAX-button tooltip (tipso) on hover while disabled not checked; some browsers don't fire mouse events on disabled buttons.

## Open Questions

- Should the UI allow negative (overhauling) loads at all? `#load` has `min="0"` and helpers clamp to ≥ 0, so the sim fix is mostly defensive.
- Should `recompute()` clear `last` / disable MAX buttons on its early-return paths (invalid inputs)?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-mj7
bd ready

# Key files (templates for the next page)
gearbox_options.html js/gearbox_options.js css/gearbox_options.css
chain_belt.html css/chain_belt.css
css/mechanism.css js/calculators.js test/link_compat.js

# Verify current state
for f in test/*.test.js; do node $f; done

# Next action
# claim the next amb-mj7 child (e.g. bd update amb-mj7.4 --claim) and rebuild that page the same way
```

## Session Closed
**Closed at:** 2026-12-19 16:32
**Commit:** the `session: mechanism-minors-finish` commit that includes this note
**Session status:** Handed off to next session
