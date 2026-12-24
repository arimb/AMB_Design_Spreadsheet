# Calculator refactor epic finished: Pneumatics low-pressure tanks and carbon steel shear modulus fixed

**Date:** 2026-12-24
**Status:** COMPLETED, committed and pushed to origin/refactor
**Bead(s):** amb-mj7.12 (closed), amb-mj7.14 (closed)
**Epic:** amb-mj7 (closed, 15/15)
**Chain:** `amb-658` seq `18`
**Parent:** `HANDOFF_amb-b0d_all-docs-and-motor-list_2026-12-24.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` > `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md` > `HANDOFF_amb-mj7.1_beam-bend-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.4_lead-screw-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.6_planetary-refactor_2026-12-23.md` > `HANDOFF_amb-b0d_all-docs-and-motor-list_2026-12-24.md` > this

---

## Since Last Handoff

- Parent steps 2 and 3 (amb-mj7.14, amb-mj7.12) are done, which closes the epic.
- The parent's open question on carbon steel is answered: G = 80 GPa, and old links move to it.
- Not touched: amb-b1d, amb-oto, amb-iem, amb-lb6, amb-gsa, amb-lov.

## The Goal

Bring every calculator page to the new design with saved links still opening the same (CLAUDE.md "Saved links"). Only the two bugs were left. Both are deliberate calculation fixes, so the commit message must name them.

## Where We Are

- `simulate` in `src/js/math/pneumatics_math.js` takes `tanks: [{vol, qty, press}]` instead of `volume`.
- New `addAir(tanks, P, air)` moves the pressure in segments between tank ratings.
- Tanks rated 120 psig or more always supply air; their rating never limits the pressure.
- If every tank is rated below 120, the starting pressure is capped at the highest rating.
- Total storage on the page still uses `equivalentVolume` (display only).
- Carbon Steel in `src/ref/materials.json` is `[206, 80, 7.84]`.
- `CORRECTED_MATERIALS` in `src/js/ui/beam_bend.js` rewrites the old value in `btwn-mat`, `cant-mat` and `twist-mat` before the page reads the link.
- `pneumatics.tex` explains the new volume rule; `pneumatics.pdf` and `all_docs.pdf` are rebuilt.
- All 12 test files in `test/` pass.
- `LINK_VERSION` stays 2 (bd memory `link-version-stays-2`).

## What We Tried (Chronological)

1. The bead suggested dividing by plain physical volume. Rejected: a 60 psig tank would count as holding 120 psig of air.
2. Wrote the tests first; they failed on the old code, then passed with `addAir`.
3. Ran `linkCompat.suite` against master for pneumatics and beam bending. Beam bending listed many differences.
4. Compared HEAD with the working tree to separate this session's changes. Only the G correction and its twist remained.
5. The browser tool blocks results containing link text (`[BLOCKED: Cookie/query string data]`). Return only field names and values, not queries or URLs.

## Key Decisions

- **Segmented model, not one volume.** The old 120-psi-equivalent volume had the right total air but let a 60 psig tank supply air above 60 psig, so it could say "Enough air" wrongly.
- **G = 80 GPa.** E = 206 with a Poisson's ratio of 0.29 gives 79.8.
- **Rewrite the link rather than keep a hidden 70 GPa option,** because the old value was an error.
- Links that chose Custom and list G = 70 themselves keep 70: that is the student's input.

## Evidence & Data

| Check | Result |
|---|---|
| Pneumatics fields, HEAD vs working tree | no differences |
| Pneumatics fields, master vs working tree | blank `tvol2`/`tvol3`: 0 vs blank |
| Beam material, HEAD vs working tree | G 70 to 80 wherever carbon steel is used |
| Beam twist, same link | 0.0814 to 0.0712 (-12.5%) |
| JS error in the beam suite | `split` of undefined, one link, in both HEAD and working tree |

- That error comes from a link the checker makes up with no tab selected. A real page never saves one.
- The field comparison can't see the pressure curve, because it is a graph. The unit tests cover it: with only 120 psig tanks the loop still equals master's, apart from the earlier air-use fix.
- One 35 in³ tank at 120 plus one at 60: V = 35 above 60 psig and 70 below. Total air is unchanged.

## Files Changed

- Source: `src/js/math/pneumatics_math.js`, `src/js/ui/pneumatics.js`, `src/js/ui/beam_bend.js`, `src/ref/materials.json`
- Tests: `test/pneumatics_math.test.js`
- Docs: `src/docs/pneumatics.tex`, `src/docs/pneumatics.pdf`, `src/docs/all_docs.pdf`

## User Feedback & Preferences (REQUIRED — never omit)

- The only instruction was "do mj7". Commit and push were approved afterwards.

## Where We're Going

1. Done: committed, pushed, beads Dolt-pushed (user approved).
2. **amb-b1d (P1):** publish the 2.0.0 GitHub Release before merging `refactor` into `master`.
3. **amb-oto, amb-iem, amb-lb6, amb-gsa (P3)** and **amb-lov (P2 epic)**.

## Risks & Blockers

- Links with a tank not set to 120 psig will show a different pressure curve. This is intended.

## Open Questions

- None for this epic.

## Quick Start for Next Session

```bash
git status && git diff src/js src/ref
for t in test/*.test.js; do node "$t"; done
bd ready
```
