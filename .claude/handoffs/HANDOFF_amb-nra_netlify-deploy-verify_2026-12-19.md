# src/ restructure verified on a Netlify draft deploy; Pretty URLs disabled, installer moved into src/, footers/installer link auto-stamped from package.json

**Date:** 2026-12-19
**Status:** COMPLETED (committed 06f2f14 and pushed to `refactor`; production NOT deployed)
**Bead(s):** amb-drs (created + CLOSED this session), amb-0ps (accidental duplicate, CLOSED), amb-oto (note added, still open); amb-nra, amb-1m9, amb-eby (already CLOSED in parent session)
**Epic:** none (follows the amb-658 / amb-mj7.x calculator refactor on branch `refactor`)
**Chain:** `amb-nra, amb-1m9, amb-eby` seq `2`
**Parent:** `HANDOFF_amb-nra_src-folder-layout_2026-12-19.md`
**Prior chain:** `HANDOFF_amb-nra_src-folder-layout_2026-12-19.md` > this

---

## Stale References

- Root `out/make/squirrel.windows/x64/AMB Robotics Calculator-1.3.1 Setup.exe` (parent "Risks": "`out/` ... tracked") — moved this session to `src/out/make/squirrel.windows/x64/`. Root `out/` is now fully gitignored.
- `netlify.toml` `command = ""` (parent) — now `command = "node scripts/stamp_version.js"`.
- Parent's Electron `postmake` inline copy script (written mid-session) was replaced by `node scripts/stamp_version.js`.

All other parent identifiers (`calculators.js:32` docs button, `calculators.js:41` share link, `mechanism.js:15` `fromStartup`, `test/link_compat.js`) still exist.

## Since Last Handoff

- Parent step 1 (restart so Netlify MCP loads) happened; the MCP `deploy-site` tool was loaded but NOT used, because its description does not say whether it deploys to production. Used the Netlify CLI draft deploy instead.
- Parent step 2/3 (draft deploy + URL verification) done: HTTP checks and browser checks all pass — after two real problems found and fixed (Pretty URLs link rewriting; installer outside publish dir).
- Parent risk "Netlify rewrite behavior unverified" materialized partially: rewrites themselves worked first try, but Netlify's **Pretty URLs** post-processing rewrote `<a href="mechanism.html">` into `/pages/mechanism` in served HTML. Fixed with `pretty_urls = false`.
- Parent risk "`out/` ... not touched" materialized: the home page OFFLINE INSTALLER button 404'd on the draft since `out/` isn't under `src/`. Fixed by moving it into `src/out/...` (same public URL).
- Parent step 5 (`test/link_compat.js` old-vs-new) still NOT run.
- Parent step 6 (commit/push/dolt push) done: commit `06f2f14`, pushed `refactor` (9994180..06f2f14), `bd dolt push` complete.
- Scope grew: user asked for auto-updating version number + copyright year in footers and a version-agnostic installer link → new `scripts/stamp_version.js` + generated `src/js/version.js` (bead amb-drs).

## Reference Documents

- `CLAUDE.md` — "Saved links (URL parameters)" section: public URLs and saved-link meaning must not change; "Handoff — always the full sequence" (commit, push, dolt push, handoff, close).
- `netlify.toml` — URL preservation (rewrites) + `pretty_urls = false` + build command.
- Parent handoff `.claude/handoffs/HANDOFF_amb-nra_src-folder-layout_2026-12-19.md` — full rationale for the src/ layout and the rewrite design.

## The Goal

Finish the src/ restructure (amb-nra, amb-1m9, amb-eby) by proving on a real Netlify deploy that every public URL of ambcalc.com still works — pages with and without `.html`, saved links with query strings, `/startup` legacy behavior, docs PDFs, the Excel archive, and the offline installer download. Along the way the user extended scope: make the installer link and the footer version/copyright year update automatically from `package.json` / the clock, so no hand-edits are needed when the version changes.

## Where We Are

- Commit `06f2f14` on `refactor`, pushed: "Move site into src/ (pages, js/math, js/ui, js/lib); Netlify keeps old URLs [amb-nra, amb-1m9, amb-eby]" — includes parent session's restructure plus this session's fixes. 169 staged entries (mostly renames).
- `package-lock.json` deliberately left **uncommitted**: 1184-line diff (1120+/64-), version 1.1.0 → 2.0.0 and many dependency entries — not produced by this session (likely from parent session's npm work under Node 26). Needs a decision.
- Netlify draft deploy live at `https://src-layout-test--ambcalc.netlify.app` (alias `src-layout-test`, last deploy = version-stamp build). Production `ambcalc.com` untouched.
- `netlify.toml`: `command = "node scripts/stamp_version.js"`; new `[build.processing.html] pretty_urls = false`; 15 rewrites unchanged from parent.
- Installer: `git mv` to `src/out/make/squirrel.windows/x64/AMB Robotics Calculator-1.3.1 Setup.exe` (102,129,664 bytes, same as production). Public URL unchanged: `/out/make/squirrel.windows/x64/AMB%20Robotics%20Calculator-1.3.1%20Setup.exe`.
- `.gitignore`: replaced `out/*`, `!out/make`, `out/make/squirrel.windows/x64/*`, `!out/make/squirrel.windows/x64/*.exe` with a single `out/` (root-anchored; `src/out/` stays tracked — verified with `git check-ignore`).
- New `scripts/stamp_version.js`: copies `out/make/squirrel.windows/x64/*.exe` → `src/out/make/squirrel.windows/x64/` (if `out/` exists), picks the highest-version installer in `src/out/...` by numeric semver parse, writes `src/js/version.js`.
- New generated `src/js/version.js` (committed): `var AMB_VERSION = "2.0.0"; var AMB_INSTALLER = "out/make/squirrel.windows/x64/AMB Robotics Calculator-1.3.1 Setup.exe";` + DOMContentLoaded handler filling `.version` (`"v" + AMB_VERSION`) and `.year` (`new Date().getFullYear()`).
- `package.json` scripts: added `"prestart": "node scripts/stamp_version.js"` and `"postmake": "node scripts/stamp_version.js"`.
- 12 pages (all except `startup.html`, which has no footer) now: load `<script src="../js/version.js"></script>` right after the jQuery include; footer `&copy; <span class="year">2027</span>` and `<span class="version">v2</span>` (static text is fallback; JS overwrites).
- `src/pages/index.html:20` OFFLINE INSTALLER button: `window.location.href = "../" + AMB_INSTALLER`.
- All 7 `test/*.test.js` pass (Node 26.15.1).
- Beads: amb-drs created+closed ("Auto version/year in footers, installer link follows newest exe"); amb-0ps duplicate closed; amb-oto (check electron build) got a note about testing `npm start`/`npm run make` on Node 26 with the new paths and stamp script. Dolt pushed.
- Global `netlify` CLI (`C:\Users\Ari\AppData\Roaming\npm\netlify`) is broken on Node 26 (`SlowBuffer.prototype` TypeError in `buffer-equal-constant-time`); `npx -y netlify-cli@latest` works and is logged in to project `ambcalc` (site id `852b6294-9e48-4e2e-86c5-9fe0fc694eca`, linked via `.netlify/state.json`).

## What We Tried (Chronological)

1. **Read latest handoff** → `HANDOFF_amb-nra_src-folder-layout_2026-12-19.md`; next step was a draft deploy.
2. **`netlify status` (global CLI)** → crashed on Node 26 (`TypeError: Cannot read properties of undefined (reading 'prototype')` at `buffer-equal-constant-time/index.js:37`). Old CLI incompatible with Node 26.
3. **Considered Netlify MCP `deploy-site`** → rejected: its schema/description does not say draft vs production; risk of a prod deploy.
4. **`npx -y netlify-cli@latest status`** → works, already authenticated, project `ambcalc`.
5. **Draft deploy** `npx -y netlify-cli@latest deploy --dir src --alias src-layout-test --message "..."` → 159 files + 1 function (cached from earlier deploys) live at `https://src-layout-test--ambcalc.netlify.app`.
6. **curl endpoint matrix** (20 URLs) → all expected 200s, 404 for unknown paths. Then **asset crawl**: parsed every `src=/href="../..."` in all `src/pages/*.html` plus every `../ref/*.json` in `src/js/ui/*.js` plus 4 gear JSONs → 150 checked, 0 bad.
7. **Browser test (Claude in Chrome)** of mechanism page: 19 resources, only failure `static.getclicky.com/101376880.js` (external analytics, blocked by browser extension — unrelated). Saved link `?2=Test&mot_num=3&maxI=55&volt=11&gbx_eff=70` via same-origin iframes on `/mechanism`, `/mechanism.html`, `/pages/mechanism.html`, `/startup.html`, `/startup` → all loaded values `3,55,11,70` and title "Test - Mechanism Calculator…". Note: the chrome tool redacts any output containing query strings — work around by reporting booleans/paths only.
8. **`#startup` hash missing** after `/startup` redirect → investigated: `mechanism.js:15` reads `window.location.hash === "#startup"` at load, then the page rewrites the URL (dropping the hash). Verified behaviorally with legacy link `?=Old&volt=11`: `/startup.html` and `/startup` → `maxI=60`, `/mechanism.html` → `maxI=40`. Legacy startup defaults work.
9. **User: "links open as /pages/... instead of as before"** → curl -I showed no `Location` headers (no server redirect), source hrefs are relative `mechanism.html`. Browser DOM showed `href="/pages/mechanism"` — Netlify **Pretty URLs** post-processing rewrote links in served HTML to the file's canonical path. Fix: `[build.processing.html] pretty_urls = false`. Redeployed; served HTML now `href="index.html"` etc.; 0/12 index links contain `/pages/`; extensionless `/mechanism?2=T&maxI=55` still stays at `/mechanism` and loads maxI=55 (explicit rewrites, not pretty URLs, provide extensionless).
10. **User: "excel archive downloader on home page doesn't work; check all links on every page"** →
    - curl: `/archive/index.html`, `/archive/AMB%20Design%20Spreadsheet%20v5_0.xlsm` (819,047 bytes, `application/vnd.ms-excel.sheet.macroenabled.12`), `/archive/Equations/AMB_Equations.pdf` all 200, headers identical to production.
    - Found **OFFLINE INSTALLER** 404 on draft (`out/` outside publish dir); production 200. Fixed with `git mv` into `src/out/...`; redeployed; `Content-Length: 102129664` matches production. (curl full downloads of the 102 MB file stopped partway, exit 18, on BOTH prod and draft — local network/curl, not the deploy.)
    - Browser crawl of 16 page URLs (13 pages + `/`, `/index.html`, `/mechanism`, `/archive/index.html`): collected all `<a href>` and stubbed `window.open` while clicking every `button.header-button:not(.app)`. First single-call attempt timed out (CDP 45 s); split into two calls with state on `window.T`/`window.X`. Result: 26 same-origin targets, all 200; external only `www.chiefdelphi.com`.
    - Real mouse click on EXCEL ARCHIVE → opened new tab `/archive/index.html` ("AMB Robotics Calculator - Archive"); `#downloadLink` resolves to `/archive/AMB Design Spreadsheet v5_0.xlsm`, `downloadTimeout` set. Did not reload to observe the auto-download (would download a file to user's machine without asking). Could not reproduce the user's failure; likely they tested an earlier draft (pre pretty_urls fix) or meant the installer button.
11. **User: "add a npm build hook to copy the exe into src"** → first version: inline `node -e` `postmake` in package.json; tested with dummy `zz-test Setup.exe` → copied, then removed. `.gitignore` simplified to `out/`.
12. **Started version-free installer filename** (rename to `AMB Robotics Calculator Setup.exe` + redirect old URL) → **user interrupted**: keep version in filename; make the link version-agnostic/auto-updating; also auto-update version number + copyright year on every page.
13. **Implemented `scripts/stamp_version.js`** (replaces inline postmake) + generated `src/js/version.js`; wired `prestart`, `postmake`, Netlify build command; sed-updated 12 footers and includes; index button uses `AMB_INSTALLER`. Sort test with dummy `1.10.0` and `1.9.0` exes → picked 1.10.0 (numeric, not lexicographic); dummies removed, re-stamped → 1.3.1. Redeployed; browser: all 12 footers "2026 v2.0.0", installer URL 200.
14. **Handoff** → commit/push/dolt push; bead amb-drs. `bd create --silent` printed nothing (but created amb-drs) so a second create made duplicate amb-0ps → closed as duplicate.

## Key Decisions

- **CLI draft deploy via `npx netlify-cli@latest`, not the Netlify MCP `deploy-site`** — MCP tool doesn't state draft vs prod; draft deploys (`netlify deploy` without `--prod`) cannot touch ambcalc.com.
- **Did not upgrade the global netlify CLI** — npx is enough; suggested `npm i -g netlify-cli` to the user.
- **`pretty_urls = false`** instead of absolute links or forced rules — Pretty URLs was the only thing rewriting hrefs; extensionless URLs are covered by the 13 explicit rewrites from the parent session.
- **Installer moved into `src/out/...` keeping the exact path** — preserves the public URL `/out/make/...`; rejected: a Netlify rewrite to a file outside the publish dir (impossible), or a new path + redirect (more config, changes URL).
- **Installer keeps version in filename (user's choice)**; link made version-agnostic by stamping the newest installer name into `version.js`. Rejected (by user): version-free filename + redirect from old 1.3.1 URL.
- **Installer link = newest exe actually present in `src/out`**, NOT `package.json` version — package is 2.0.0 but only a 1.3.1 installer exists; linking by package version would 404 until a new build.
- **Copyright year from the visitor's clock (`new Date().getFullYear()`)** — truly auto; consequence: footer now shows 2026 (it said 2027) until Jan 1.
- **Footer shows full `v2.0.0`** (was `v2`) — straight from package.json.
- **Generated `version.js` is committed** and regenerated by prestart/postmake/Netlify build, so the site works with no build step (opened from disk, Electron, CLI deploys) while git-triggered Netlify deploys always match package.json. Rejected: fetching a JSON at runtime (async, file:// issues in Electron).
- **`package-lock.json` left out of the commit** — large, unexplained, not this session's change (skill rule: be surgical).
- **Did not reload the archive page to see the auto-download** — downloading files needs explicit user permission.

## Evidence & Data

### Draft deploy URL matrix (curl, after pretty_urls fix status identical)

| Path | Status | Content |
|---|---|---|
| `/`, `/index.html` | 200 | AMB Robotics Calculator |
| `/mechanism.html`, `/mechanism.html?2=Test&mtr=Falcon`, `/mechanism?2=Test&mtr=Falcon`, `/pages/mechanism.html` | 200 | Mechanism Calculator |
| `/drivetrain`, `/drivetrain.html` | 200 | Drivetrain Simulator |
| `/startup.html`, `/startup` | 200 | startup redirect page |
| `/beam_bend` | 200 | Beam Bending Calculator |
| `/css/main.css` | 200 | text/css |
| `/js/ui/calculators.js` | 200 | application/javascript |
| `/ref/motors.json` | 200 | application/json |
| `/docs/all_docs.pdf`, `/docs/mechanism.pdf` | 200 | application/pdf |
| `/archive/index.html` | 200 | Archive page |
| `/img/logo.ico` | 200 | image/vnd.microsoft.icon |
| `/nope.html`, `/nope` | 404 | Page not found |

### Asset crawl (curl): 150 paths (all page `../` refs + all `../ref/*.json` + 4 gear JSONs) → 0 non-200.

### Browser link crawl: 26 same-origin targets, 0 non-200

Pages: `/archive/index`, `/beam_bend`, `/chain_belt`, `/drivetrain`, `/gearbox_options`, `/index`, `/lead_screw`, `/mechanism`, `/motor_curves`, `/planetary`, `/pneumatics`, `/projectile`, `/reduction_swap` (.html). Docs: all_docs, beam_bend, chain_belt, drivetrain, gearbox_options, lead_screw, mechanism, motor_curves, pneumatics, projectile, reduction_swap (.pdf). Archive: `AMB Design Spreadsheet v5_0.xlsm`, `Equations/AMB_Equations.pdf`. External: `www.chiefdelphi.com` only (not checked). Note: no planetary.pdf docs button target appeared (planetary has no docs yet — amb-uqd.11).

### Saved-link browser results

| URL | Final path | Inputs (mot_num,maxI,volt,gbx_eff) |
|---|---|---|
| `/mechanism?2=Test&mot_num=3&maxI=55&volt=11&gbx_eff=70` | `/mechanism` | 3,55,11,70 |
| `/mechanism.html?…` same | `/mechanism.html` | 3,55,11,70 |
| `/pages/mechanism.html?…` | — | 3,55,11,70 |
| `/startup.html?…`, `/startup?…` | `/mechanism.html` (query kept, no hash) | 3,55,11,70 |
| Legacy `?=Old&volt=11` on `/startup.html`, `/startup` | — | maxI=60, volt=11 |
| Legacy `?=Old&volt=11` on `/mechanism.html` | — | maxI=40, volt=11 |

### Installer size checks

| Where | Size |
|---|---|
| git blob (HEAD and master) | 102,129,664 |
| production Content-Length | 102,129,664 |
| draft Content-Length (after move) | 102,129,664 |
| curl full download prod / draft | stopped at 32.0 MB / 72.9 MB / 26.5 MB / 26.1 MB (exit 18) — network, both hosts |

### Footer stamp results (browser, draft)

All 12 pages (`/`, mechanism, drivetrain, beam_bend, chain_belt, gearbox_options, lead_screw, motor_curves, planetary, pneumatics, projectile, reduction_swap): `.year` = 2026, `.version` = v2.0.0. Installer target `/out/make/squirrel.windows/x64/AMB Robotics Calculator-1.3.1 Setup.exe` HEAD 200.

### stamp_version.js sort test

| Exes present | Picked |
|---|---|
| 1.3.1, 1.9.0, 1.10.0 | 1.10.0 |
| 1.3.1 | 1.3.1 |

### Tests (Node 26.15.1): mechanism_advice, mechanism_legacy, mechanism_math, mechanism_presets, projectile_math, reduction_swap_math, startup_math — all ok.

### Commits

| Hash | Summary |
|---|---|
| 06f2f14 | Move site into src/ …; Netlify keeps old URLs [amb-nra, amb-1m9, amb-eby] (no calculation change) |
| 9994180 | (prior) session: projectile-refactor [amb-658] |

### Draft deploy ids

- Deploy log for first draft: `https://app.netlify.com/projects/ambcalc/deploys/6b26c0b9139d729f04302495`. Later redeploys reused alias `src-layout-test`.

## Code Analysis

- `scripts/stamp_version.js`: `exeDir = "out/make/squirrel.windows/x64/"`; `versionOf(f)` regex `/-(\d+(?:\.\d+)*) Setup\.exe$/` → number array (no match → `[0]`); comparator `newer` compares 3 components descending; `installer` is `""` if no exe (button would then go to `../` — home page).
- `src/js/version.js` uses `var` globals `AMB_VERSION`, `AMB_INSTALLER`; loaded after jQuery, before page scripts; fills on `DOMContentLoaded`.
- `src/pages/index.html:20` installer button handler relies on global `AMB_INSTALLER`; button is `.web-only`, hidden in Electron.
- `src/archive/index.html` auto-download: `setTimeout(() => window.location = document.getElementById('downloadLink').href, …)`; link `href="AMB Design Spreadsheet v5_0.xlsm"` (relative). Unchanged from master.
- `src/pages/startup.html:7`: `window.location.replace("mechanism.html" + window.location.search + "#startup")`; `src/js/ui/mechanism.js:15` `const fromStartup = window.location.hash === "#startup"` → legacy 60 A default; hash disappears after the page rewrites its URL (expected).
- Netlify Pretty URLs (on by default for this site) rewrites `<a href>` in HTML to canonical file paths — dangerous with publish-subfolder + rewrites; now off.
- `.gitignore` `out/` is root-only because it contains a slash.

## Files Changed

### Source code
- `src/pages/*.html` (12, not startup) — `../js/version.js` include; footer `<span class="year">` / `<span class="version">`.
- `src/pages/index.html` — installer button → `"../" + AMB_INSTALLER`.
- `src/js/version.js` — NEW, generated.
- `scripts/stamp_version.js` — NEW.

### Config
- `netlify.toml` — `command = "node scripts/stamp_version.js"`; `[build.processing.html] pretty_urls = false` (with comment).
- `package.json` — `prestart`, `postmake` scripts.
- `.gitignore` — root `out/` fully ignored.

### Data
- `src/out/make/squirrel.windows/x64/AMB Robotics Calculator-1.3.1 Setup.exe` — moved from root `out/`.

### Uncommitted
- `package-lock.json` — pre-existing 1184-line diff, left out deliberately.

## User Feedback & Preferences

- "read latest handoff / do netlify test push to see that moving the files still works" — wanted a real Netlify verification.
- "test with browser" — HTTP checks alone weren't enough.
- "links open as /pages/... instead of as before" — caught the Pretty URLs rewrite; URLs must look exactly as before.
- "excel archive downloader on home page doesn't work / check all links on every page" — wants exhaustive link coverage, not samples.
- "add a npm build hook to copy the exe into src".
- Interrupted the version-free rename: "keep the version name in the installer, but make the link either version-agnostic or auto-update when the version number changes"; "also make the version number and copywrite year on each page auto update".
- "handoff" then "and close relevant beads" — full CLAUDE.md handoff sequence (commit, push, dolt push) authorized.
- Global: concise, token-frugal; ponytail (minimal change) mode active this session.

## Where We're Going

1. **Decide on `package-lock.json`** (uncommitted 1184-line diff, 1.1.0→2.0.0): inspect and commit or `git restore` it.
2. **Run `test/link_compat.js`** old-vs-new for mechanism, startup, drivetrain (CLAUDE.md saved-link check; `newPage` = `src/pages/<page>.html`) — no calculation changed, expect no differences.
3. **amb-oto**: `npm start` and `npm run make` on Node 26 — confirm Electron loads `src/pages/*`, `prestart` stamps, `postmake` copies the new `…-2.0.0 Setup.exe` into `src/out` and `version.js` then points to it. Commit the new exe + version.js.
4. **Production release** when ready: merge `refactor` → `master` (Netlify git deploy runs `node scripts/stamp_version.js`), or `npx -y netlify-cli@latest deploy --prod --dir src` after stamping. Re-run the URL matrix against ambcalc.com.
5. Optionally delete the `src-layout-test` draft deploy in the Netlify UI; optionally `npm i -g netlify-cli` to fix the global CLI.

## Risks & Blockers

- Netlify git build now runs `node scripts/stamp_version.js` — first real git-triggered build untested (CLI draft deploys skip the build command). If Node isn't available or the script errors, the deploy fails.
- Every new installer build adds ~100 MB to git history under `src/out/`.
- Electron build/start untested on Node 26 with electron-forge 6 beta / Electron 20.
- Footer year comes from visitor's clock (2026 now; site said 2027).
- `bd create --silent` prints nothing on success — don't re-run on empty output (caused duplicate amb-0ps).

## Open Questions

- Was the user's "Excel archive doesn't work" report about an earlier draft (pre-fix) or the installer button? Not reproduced on the final draft.
- Should the footer show `v2.0.0` or keep the short `v2` style?
- Commit or discard the `package-lock.json` diff?

## Quick Start for Next Session

```bash
# Restore context
bd show amb-oto
bd show amb-drs

# Reference docs
cat CLAUDE.md   # Saved links section

# Key files to read first
netlify.toml
scripts/stamp_version.js
src/js/version.js
src/pages/index.html
test/link_compat.js

# Verify current state
for t in test/*.test.js; do node $t; done
curl -sI https://src-layout-test--ambcalc.netlify.app/mechanism | head -1

# Next action
git diff package-lock.json | head   # decide commit vs restore, then run link_compat
```

## Session Closed
**Closed at:** 2026-12-19
**Commit:** the `session: netlify-deploy-verify` commit that includes this note
**Session status:** Handed off to next session

## Update after close
- `package-lock.json` question resolved: the diff came from this session's `npx netlify-cli deploy` runs (Netlify Emails function deps installed 19:37 and 20:20). Commit `e8c0259` removed `@sendgrid/mail`, `cheerio`, `form-data`, `handlebars`, `mailgun.js`, `postmark` from package.json devDependencies (they had slipped into 06f2f14); lockfile restored. Where We're Going step 1 is done. After any future CLI deploy, check `git status` for package.json/package-lock.json changes.
