# v1 site live, Netlify branch rules set, header overflow and home page fixed; refactor is ready for the Electron check and release

**Date:** 2026-12-24
**Status:** COMPLETED (everything committed and pushed to origin/refactor; beads Dolt-pushed)
**Bead(s):** amb-mj7.12, amb-mj7.14, amb-mj7, amb-iem, amb-u0q, amb-lb6, amb-gsa (all closed this session)
**Epic:** umbrella chain amb-658 (refactor branch work); amb-mj7 closed
**Chain:** `amb-658` seq `19`
**Parent:** `HANDOFF_amb-mj7_calculator-epic-finished_2026-12-24.md`
**Prior chain:** `HANDOFF_amb-658_saved-link-compat_2026-12-13.md` > `HANDOFF_amb-b93_mechanism-math-fixes_2026-12-19.md` > `HANDOFF_amb-cfc_drivetrain-sim-fixes_2026-12-19.md` > `HANDOFF_amb-7fb_output-styling_2026-12-19.md` > `HANDOFF_amb-mj7.2_chain-belt-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.3_gearbox-options-refactor_2026-12-19.md` > `HANDOFF_amb-vbr_mechanism-minors-finish_2026-12-19.md` > `HANDOFF_amb-mj7.9_reduction-swap-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.8_projectile-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.7_pneumatics-refactor_2026-12-19.md` > `HANDOFF_amb-mj7.10_math-audit-chain-gearbox-drivetrain_2026-12-19.md` > `HANDOFF_amb-658_mechanism-audit-phone-header_2026-12-19.md` > `HANDOFF_amb-uqd_calculator-docs-update_2026-12-20.md` > `HANDOFF_amb-mj7.1_beam-bend-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.4_lead-screw-refactor_2026-12-23.md` > `HANDOFF_amb-mj7.6_planetary-refactor_2026-12-23.md` > `HANDOFF_amb-b0d_all-docs-and-motor-list_2026-12-24.md` > `HANDOFF_amb-mj7_calculator-epic-finished_2026-12-24.md` > this

---

## Related Handoffs

- `HANDOFF_amb-mj7.5_motor-curves-removal-gh-releases_2026-12-24.md`: how the GitHub Release and the installer link work. Read it before amb-b1d.
- `HANDOFF_amb-nra_netlify-deploy-verify_2026-12-19.md`: the `src/` publish folder and the redirects in `netlify.toml`.

## Since Last Handoff

The parent (seq 18) was written in the middle of this same session, after the epic was finished. Since then:

- Its step 1 (commit, push, Dolt push) was approved and done as `e2b99d9`.
- Its step 2, amb-b1d (2.0.0 release), was not started. It is still what blocks the merge.
- From its step 3, amb-iem, amb-lb6 and amb-gsa are done. amb-oto and amb-lov were not touched.
- Unplanned: the user took amb-u0q, so `v1.ambcalc.com` now serves the old site.
- The user picked beads one at a time ("do iem", "do u0q", "do lb6", "do gsa").

## Reference Documents

- `CLAUDE.md`: saved-link rules, the handoff sequence, the architecture overview
- `bd memories netlify` and `bd memories v1-site`: the two facts saved this session

## The Goal

The `refactor` branch is version 2.0.0 of AMB Robotics Calculator (ambcalc.com): every page rebuilt, with saved links still opening the same. The end state is `refactor` merged into `master`, which makes it the live site, with a matching offline installer published as a GitHub Release.

This session cleared the small items around that: the last two calculation bugs, unwanted Netlify deploys, a permanent home for the old site, and two layout problems. What remains before merging is the Electron check and the release.

## Where We Are

### Repo and beads
- Branch `refactor` is at `a2c1cb1` before this handoff's commit, level with origin.
- `master` is still `6447f64` (tag 1.3.1), which is what ambcalc.com serves.
- Four beads are open: amb-lov (P2 epic), amb-oto (P3), amb-t8v (P3), amb-b1d (P4). None are in progress.

### Calculations (details in the parent handoff)
- `addAir(tanks, P, air)` in `src/js/math/pneumatics_math.js` keeps a low-pressure tank full until the system drops to its pressure.
- `simulate` in the same file takes `tanks`, not `volume`.
- Carbon Steel is `[206, 80, 7.84]` in `src/ref/materials.json`.
- `CORRECTED_MATERIALS` in `src/js/ui/beam_bend.js` rewrites the old value in links.

### Netlify (project `ambcalc`, site id `852b6294-9e48-4e2e-86c5-9fe0fc694eca`)
- Branch deploys cover `master`, `refactor`, and every branch starting with a letter or digit.
- `__dolt_remote_info__`, updated by every `bd dolt push`, no longer deploys. This was confirmed with a real push.
- The refactor preview, https://refactor--ambcalc.netlify.app, answers 200 and already serves the new home page CSS.

### Old site
- https://v1.ambcalc.com serves the GitHub branch `v1`, created from tag 1.3.1 (`6447f64`).
- It resolves on the user's network too, as of 20:42 UTC. The router had been holding an old "no such domain" answer.
- Nothing on ambcalc.com links to it.

### Layout
- `src/css/main.css`: the header and footer fit the visible width, and there is no sideways scroll on any page.
- `src/css/index.css`: the home page cards are equal and in a two-column grid, with one column on narrow windows.

### Tests
- All 12 files in `test/` passed after the `main.css` change. The home page change after that was CSS only.

## What We Tried (Chronological)

1. **amb-mj7.12, the fix the bead suggested (plain physical volume).** Rejected before coding: it would count a 60 psig tank as holding 120 psig of air. Used pressure segments instead.
2. **amb-mj7.14.** Corrected the value and mapped old links to it, rather than keeping a hidden 70 GPa option.
3. **Browser link check, first try.** The results were blocked with `[BLOCKED: Cookie/query string data]`, because they contained link text. Returning only field names and values worked.
4. **Beam Bending against master showed many differences.** Comparing HEAD with the working tree instead showed that only the G correction came from this session.
5. **amb-iem through the Netlify MCP tools.** They can't change branch settings.
6. **amb-iem through the `netlify` CLI.** It crashed on Node 26: `buffer-equal-constant-time` uses `SlowBuffer`, which Node removed. A preload file that sets `buffer.SlowBuffer` got it running.
7. **Allowed branches set to `master` and `refactor`.** It worked, but the user then asked for "everything except the dolt branch".
8. **Looked for an exclude rule.** Netlify's docs describe only exact names and a trailing `*`; no negation. An `ignore` command belongs in `netlify.toml`, and the beads branch holds only `DOLT_REMOTE.md`.
9. **Prefix entries for every letter and digit.** The user chose this. Tested with two temporary branches, then with a real beads push.
10. **amb-u0q: DNS record through the API.** `createDnsRecord` with type `NETLIFY` for `v1.ambcalc.com` returned 422 Unprocessable Entity twice, before and after the branch had deployed.
11. **amb-u0q: direct API script.** Drafted, never run, and deleted, because it read the login token out of the CLI's config file.
12. **amb-u0q: Netlify website.** Chrome was signed out. The user signed in, and Domain management > Branch subdomains > Add new branch subdomain > `v1` worked at once.
13. **"v1.ambcalc.com still not loading".** Only the user's router failed. My own lookup before the record existed had made it remember "no such domain" (the domain allows an hour). It cleared by itself.
14. **amb-lb6.** `100vw` includes the scrollbar. Removed it from the header, footer and `div.break`, and moved the 1200 px limit from `body` to `main`.
15. **amb-gsa, first version (820 px wide).** "Mechanism Calculator" wrapped, and wrapped names were centred. Fixed with 860 px and left-aligned names.

## Key Decisions

- **Prefix wildcards for Netlify branches (user's choice).** I had recommended keeping only `master` and `refactor`; the user wanted new branches to deploy without setup.
- **A `v1` branch rather than a second Netlify site.** The domain already uses Netlify DNS, so a branch subdomain needs no other setup. Netlify requires the branch name to equal the subdomain.
- **`v1` was cut from tag 1.3.1,** which is the same commit as `master`.
- **No link from ambcalc.com to the old site.** The bead didn't ask for one, and the user was told.
- **`body` fills the window; `main` holds the width limit.** The alternative was a scrollbar-width calculation in each rule. All pages share the same `body > header, main, footer` structure, so one change covered them.
- **Home page: two columns at most.** Ten cards in three columns would leave one alone in the last row.
- **Icons get a fixed 7.5em box** so the names start at the same place.

## Evidence & Data

### Commits this session

| Commit | What |
|---|---|
| `e2b99d9` | Pneumatics tanks and carbon steel, plus the seq 18 handoff |
| `a97a5c0` | Header and footer fit the visible width |
| `a2c1cb1` | Home page grid |

### Calculation changes

| Item | Before | After |
|---|---|---|
| Carbon Steel G | 70 GPa | 80 GPa |
| Beam twist, same link | 0.0814 | 0.0712 (-12.5%) |
| Volume supplying air, 35 in³ at 120 plus 35 in³ at 60, above 60 psig | 52.5 in³ | 35 in³ |
| Same setup, below 60 psig | 52.5 in³ | 70 in³ |
| Setups with only 120 psig tanks | unchanged | unchanged |

### Netlify deploys

| Push | Result |
|---|---|
| Beads pushes before the change | 2 deploys each (one `error`, one `ready`), within about 10 s |
| `netlify-wildcard-test` | deployed within 20 s |
| `__netlify-wildcard-test` | nothing in 40 s |
| Real `bd dolt push` at 20:21 UTC | nothing about 40 s later |

- Before and after each Netlify update, all site settings were compared. Only `allowed_branches` changed, apart from timestamps.
- `allowed_branches` has 64 entries: `master`, `refactor`, `a*`-`z*`, `A*`-`Z*`, `0*`-`9*`.
- Both test branches are deleted from GitHub. One test deploy is still in Netlify's list.

### v1.ambcalc.com

| Check | Result |
|---|---|
| 13 pages plus `js/calculators.js` and `ref/materials.json` | 200, identical to ambcalc.com |
| HTTPS | works, certificate accepted |
| `X-Robots-Tag` | not sent, so search engines can index it |
| Version 1 Beam Bending link | opens with its saved values, G = 70 (tested on `v1--ambcalc.netlify.app`) |
| COPY LINK | not clicked; the code keeps any address containing `ambcalc` |

### Header and footer (amb-lb6): 11 pages at 375, 800, 1240 and 1500 px

| Measure | Before | After |
|---|---|---|
| Page too wide by | 8 px (every case displayed) | 0 px in all 44 |
| Header and footer width | window width | visible width, exactly |
| Visible cards, position within `main` | - | unchanged |
| Header wraps at (Beam Bending) | 790 px | 805 px |
| Header wraps at (home) | 785 px | 800 px |

- The later wrap is the 15 px scrollbar no longer being counted.
- At 800 px that makes the header 151 px tall instead of 83, which pushes the content down.

### Home page (amb-gsa)

| Window | Columns | Card size | Too wide by |
|---|---|---|---|
| 320 px | 1 | 273x145 | 0 |
| 375 px | 1 | 328x145 | 0 |
| 760 px | 2 | 349x145 | 0 |
| 800 px | 2 | 369x145 | 0 |
| 1240 px | 2 | 406x145 | 0 |

## Code Analysis

- `src/css/main.css` is loaded by every page. `src/css/index.css` is loaded only by `index.html`.
- `mechanism.css` sets `main` to 1140 px. `chain_belt.css`, `drivetrain.css`, `gearbox_options.css` and `reduction_swap.css` set 1180 px. These override the shared 1200 px.
- `calculators.css` already gives `div.break` a `flex-basis: 100%`; the width in `main.css` is now `100%` too.
- `body` keeps `overflow-x: hidden`. The 8 px still showed up in `scrollWidth` despite it.
- `startup.html` only redirects to `mechanism.html#startup`, so it was not part of the layout check.
- `npm test` runs only 4 of the 12 test files (mechanism, startup, advice, presets). Use the loop in Quick Start.
- `test/link_compat.js` needs `old/` and `new/` folders under one served folder. Its `suite` function makes a link per field, including one with no Beam Bending tab selected, which throws `split` of undefined in every version. Real pages never save such a link.
- `test/link_compat.js` compares fields, not graphs, so it can't see a changed Pneumatics curve.

### Pneumatics edge cases covered by tests or code

- A step that crosses a tank's pressure is split there: each part uses its own volume.
- Every tank rated below 120: the start pressure is capped at the highest rating, and the compressor can't push past it.
- No tanks, or a blank start pressure: `simulate` still returns 151 points and doesn't hang.
- Tanks with no volume, no quantity or no pressure are ignored.
- Total storage still shows the 120 psig equivalent (52.5 in³ for the 35 + 35 example), so it is not the volume used in the simulation.

### DNS records for ambcalc.com (Netlify DNS zone `62fbf5cc76da374b567e4402`)

- Before this session: `ambcalc.com`, `www` and `mobile`, all type `NETLIFY`, pointing at `ambcalc.netlify.app`.
- `v1` was added by the Netlify website. It resolves to 35.157.26.135 and 63.176.8.218.
- Netlify issues one certificate for all subdomains, so `v1` had HTTPS at once.

### Browser testing notes

- Results that contain link text are blocked. Return field names, numbers and short phrases.
- Long results are cut at 1,000 characters per string, so filter before returning.
- Helpers defined in one script call are gone in the next, unless they are put on `window`.
- For before/after layout checks: serve `git archive HEAD src` and a copy of the working `src` from one folder, and load both in iframes of the same width.
- Measure positions relative to `main`. Otherwise a taller header looks like every card moved.
- After a CSS change on localhost:8124, refetch the file with `cache: "reload"` before reloading the page.

### Running the Netlify CLI on Node 26

```bash
echo 'const b=require("buffer"); if(!b.SlowBuffer) b.SlowBuffer=b.Buffer;' > <scratch>/shim.cjs
export NODE_OPTIONS="--require <scratch>/shim.cjs"
netlify api listSiteDeploys --data '{"site_id":"852b6294-9e48-4e2e-86c5-9fe0fc694eca","per_page":5}'
```

- The CLI prints `wasm streaming compile failed ... falling back` to stderr. It is harmless.
- Updating the CLI is probably the real fix. It was not tried.

## Files Changed

### Source code
- `src/js/math/pneumatics_math.js`: `addAir`, and `simulate` takes tanks
- `src/js/ui/pneumatics.js`: passes the tanks
- `src/js/ui/beam_bend.js`: `CORRECTED_MATERIALS`
- `src/ref/materials.json`: carbon steel
- `src/css/main.css`: header, footer, `main` and `div.break` widths
- `src/css/index.css`: home page grid

### Tests
- `test/pneumatics_math.test.js`: tank tests added, existing ones moved to `tanks`

### Docs
- `src/docs/pneumatics.tex`, `src/docs/pneumatics.pdf`, `src/docs/all_docs.pdf`

### Outside the repo
- Netlify: the branch deploy list, and the branch subdomain `v1`
- GitHub: the branch `v1`

### Beads memory
- `netlify-deploy-branches`: the branch rule and the CLI workaround
- `v1-site`: how the old site is served

## User Feedback & Preferences (REQUIRED — never omit)

- Gives short orders by bead suffix: "do mj7", "do iem", "do u0q", "do lb6", "do gsa". Look the bead up and do it.
- Commits only when asked. Each time the offer to commit and push was accepted ("yes, commit and push", "yes").
- Wanted every branch except the dolt one to deploy, and chose "option 1" (the prefix list) over my recommendation.
- Asked for the real check: "run bd dolt push and check netlify".
- Signs in to services personally, then hands back ("signed in, add the v1 subdomain").
- Reported "v1.ambcalc.com still not loading" when the router was the cause. Avoid looking up a new domain name before it exists.
- Global instructions: be concise, no filler, and use this skill for every handoff.
- During the session, slow commands were flagged: run independent parts at the same time, keep measuring scripts to about a minute, and don't drop any checks.

## Where We're Going

1. **amb-oto (P3): check the Electron app.** Do this first, because the installer is built from it.
   - Untested so far: the installer itself, the pages other than home, mechanism, drivetrain and beam_bend, and Mac/Linux builds.
   - The new header widths and home page grid have not been seen in Electron.
2. **amb-b1d (now P4): publish the 2.0.0 release.**
   - Run `npm run make`, then install and try `out/make/squirrel.windows/x64/AMB Robotics Calculator-2.0.0 Setup.exe`.
   - `npm run release` publishes immediately and needs a clean, pushed tree. Get the user's go-ahead first.
3. **Merge `refactor` into `master`** when the user says so. That puts 2.0.0 on ambcalc.com.
   - Afterwards, check a few version 1 links on ambcalc.com and that v1.ambcalc.com still shows 1.3.1.
4. **amb-lov (P2 epic): input checking** (positive, whole number, valid range).
5. **amb-t8v (P3): analytics.** It has no description, so ask what is wanted.

## Risks & Blockers

- The OFFLINE INSTALLER button gives a 404 on the refactor preview until the release exists. Merging first would put that on the live site.
- Deleting or renaming the `v1` branch would break v1.ambcalc.com or stop its updates.
- Pushing to `v1` changes the old site directly.
- Branches starting with a symbol or an accented letter don't deploy on Netlify.
- GitHub reports 143 known vulnerabilities on `master` (2 critical, 65 high). amb-b1d says merging clears them; that has not been checked.
- Old Pneumatics links with a tank not at 120 psig show a different curve than before. This is intended and named in `e2b99d9`.
- `git worktree list` still shows `master` checked out in another session's scratchpad (`...\228409947896\scratchpad\lc\old`). It is used by the link check, so it was left in place.

## Open Questions

- Did the user mean to lower amb-b1d from P1 to P4? It changed during the session, and not by me. It was mentioned twice without an answer.
- Should ambcalc.com link to the old site after the merge?
- Should the old site be kept out of search results?
- Have the header and home page changes been seen on a real phone? They were only tested in desktop Chrome.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-oto amb-b1d
bd memories netlify; bd memories v1-site

# Key files to read first
main.js
package.json
scripts/release.js
scripts/stamp_version.js
.claude/handoffs/HANDOFF_amb-mj7.5_motor-curves-removal-gh-releases_2026-12-24.md

# Verify current state (all 12 test files at once; prints only failures)
for t in test/*.test.js; do (node "$t" >/dev/null 2>&1 || echo "FAIL $t") & done; wait
curl -s -o /dev/null -w "%{http_code}\n" https://v1.ambcalc.com/

# Local pages (detached server, leave it running)
# http://localhost:8124/src/pages/index.html

# Next action
npm start   # amb-oto: open every page in the Electron app
```

## Session Closed
**Closed at:** 2026-12-24
**Commit:** the `session: v1-site-and-layout-fixes` commit that includes this note
**Session status:** Handed off to next session
