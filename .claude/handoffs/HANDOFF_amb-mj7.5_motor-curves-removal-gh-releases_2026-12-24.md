# Motor Curves removed; desktop app on Electron 45; installer moved to GitHub Releases

**Date:** 2026-12-24
**Status:** COMPLETED (publishing the 2.0.0 Release is left, amb-b1d)
**Bead(s):** amb-mj7.5, amb-uqd.7 (closed); amb-b1d, amb-iem (new, open); amb-oto (note added, open)
**Epic:** amb-mj7 (refactor calculators), amb-uqd (docs)
**Chain:** `amb-mj7.5` seq `1`
**Parent:** `none — first in chain`
**Prior chain:** none — first in chain

---

## Related Handoffs

Separate work streams, run by other sessions in the same working tree at about the same time:
- `HANDOFF_amb-mj7.4_lead-screw-refactor_2026-12-23.md` — Lead Screw rebuild
- `HANDOFF_amb-mj7.6_planetary-refactor_2026-12-23.md` — Planetary rebuild
- `HANDOFF_amb-mj7.1_beam-bend-refactor_2026-12-23.md` — Beam Bending; listed Motor Curves (amb-mj7.5) as a refactor candidate, the user chose removal
- `HANDOFF_amb-nra_netlify-deploy-verify_2026-12-19.md` — how the Netlify publish folder and rewrites were set up

## Reference Documents

- `CLAUDE.md` — beads workflow, saved-link checklist, handoff sequence, site layout

## The Goal

The `refactor` branch is the v2.0.0 rebuild of ambcalc.com and will be merged into `master`, which Netlify serves as the live site. This session removed the Motor Curves calculator instead of refactoring it, cleared the repo's Dependabot alerts by upgrading the desktop (Electron) app, and moved the desktop installer from the repo to GitHub Releases, because the new one is over GitHub's 100 MB file limit. The end state is a merge where the site, the installer link and the published Release all agree on one version.

## Where We Are

- `refactor` is pushed and clean. This session's commits: `1640a6e`, `0b4d2ff`, `dcb3ea7`, `6987cfd`. Other sessions have committed after them (Planetary).
- Motor Curves is gone: page, `js/ui/motor_curves.js`, CSS, `.tex`, `.pdf`, `img/dc.png`, home page card, its line in `all_docs.tex`.
- `js/lib/html2canvas.min.js` was deleted too; only Motor Curves used it.
- `src/docs/dc_motor.png` was kept because `mechanism.tex` uses it.
- `netlify.toml` redirects `/motor_curves` and `/motor_curves.html` to `/` with a 301. Confirmed with curl on `refactor--ambcalc.netlify.app`.
- `/pages/motor_curves.html` and `/docs/motor_curves.pdf` are not redirected; they return 404.
- Electron is 45.8.2 (was 20.0.3), all `@electron-forge/*` packages are ^8.1.2 (were ^6.0.0-beta.65).
- `package.json` has `overrides: { tar: "^8.0.2" }`. Unused `electron.js` was removed.
- `npm audit` reports 0 vulnerabilities; the user ran `npm ci` locally and got the same.
- The user's global npm is 11.21.3 (was 8.18.0); Node is 26.15.1.
- Netlify builds use Node 24 through `[build.environment] NODE_VERSION` (site setting was 16). The deploy with it succeeded; the build log was not read to confirm the version.
- `src/pages/index.html`: the OFFLINE INSTALLER button builds its URL from `AMB_VERSION` and points to GitHub Releases.
- `scripts/stamp_version.js` only writes `src/js/version.js` now; `AMB_INSTALLER` and the copy into `src/out` are gone.
- `package.json` scripts: `postmake` became `premake`, and `release` was added.
- `packagerConfig.ignore` packages only `src`, `node_modules`, `main.js` and `package.json`.
- `src/out` (the tracked 1.3.1 installer) was removed; identical blob `b45bb75` is still on `master`.
- `scripts/release.js` (`npm run release`) exists and was rehearsed with fakes, never run for real.
- No GitHub Release exists, so the button returns 404 on the preview. The live site still serves 1.3.1 from `master`.
- All 11 files in `test/` passed at the time of `6987cfd`.

## What We Tried (Chronological)

1. **Removed Motor Curves.** Grepped every reference first, then deleted files, rebuilt `all_docs.pdf` with latexmk (36 pages), and ran all tests. Worked. Lead screw files showed up as modified during this: another session was working in the same tree, so only named files were committed.
2. **Read the Dependabot alerts** with `gh api .../dependabot/alerts`. All 143 come from `package.json` / `package-lock.json` (desktop app), none from the website's vendored libraries.
3. **Trial upgrade to latest versions in the scratchpad.** 143 alerts dropped to 1 (`tar` 7.5.24 through `@electron/rebuild` > `node-gyp` 12.4.0). `npm audit fix` did not fix it.
4. **`overrides.tar ^8.0.2`.** 0 vulnerabilities, and the installer still built.
5. **`npm run make` with npm 8.18** failed: Forge 8 needs npm >= 10.9.0. It passed with npm 11.21.3.
6. **Smoke test on Electron 45** (script requiring `main.js`): home page shows 10 cards, Mechanism, Drivetrain and Beam Bending load, the Open dialog returns the typed URL. The first run failed with "Render frame was disposed": the test's fault, since clicking OK destroys the dialog before `executeJavaScript` returns; fixed with a `.catch`.
7. **Netlify Node version.** The MCP `get-project` output has no Node field, and global `netlify-cli` 11.5.0 crashes on Node 26 (`SlowBuffer` is gone). `netlify-cli@latest` in the scratchpad worked: `versions.node.active` was 16, default 24.
8. **Installer hosting.** First version used `releases/latest/download/` with a fixed file name (`setupExe`). The user wanted the version kept in the name, so the link became versioned and `setupExe` was dropped.
9. **Packaged app check.** Launched the built exe with remote debugging: it opened `src/pages/index.html`; the packaged folder held only the intended files (12 MB of app, 358 MB with Electron).
10. **Release script rehearsal** in a scratch repo with stub `gh` and `npm`: unpushed, dirty and existing-tag cases stop; the normal case publishes; a wrong asset name is reported.

## Key Decisions

- **Remove Motor Curves, not refactor it** (user). Old links go to the home page. Rejected: leaving a 404.
- **GitHub Releases for the installer** (user, after asking why Netlify could not host it). Rejected: Netlify build downloading from a Release (extra step), building on Netlify (Linux needs Wine and Mono), Git LFS (quotas and setup), CLI deploys from the PC (loses automatic deploys).
- **Version number stays in the installer name** (user). Cost: the button depends on a Release matching `package.json`'s version existing before deploy. Rejected: fixed name with `releases/latest`.
- **Remove `src/out`** (user), since the button no longer uses it. Direct links to the 1.3.1 exe break at merge.
- **Force `tar` 8** even though `node-gyp` 12 asks for 7: it is used only to rebuild native modules, and the app has none.
- **Packaging allowlist instead of an exclude list**, so new dot-folders are never shipped. Before this nothing excluded `.beads`, `.claude` and similar.
- **Release script publishes without a prompt**; its guards are a clean tree, a pushed commit, an unused tag and passing tests.
- **Run every `test/*.test.js` in the release script**, because `npm test` lists only 4 of the 11.

## Evidence & Data

Dependabot alerts, 2026-12-23 (143 total: 2 critical, 65 high, 57 moderate, 19 low):

| Package | Alerts |
|---|---:|
| electron (lock + package.json) | 46 + 41 = 87 |
| tar | 18 |
| @xmldom/xmldom | 12 |
| cross-spawn (both criticals) | 4 |
| brace-expansion | 4 |
| minimatch | 3 |
| tmp, lodash.template, lodash, ip, extract-zip | 2 each |
| picomatch, http-cache-semantics, glob, braces, @tootallnate/once | 1 each |

Installer sizes:

| Version | Electron | Size (bytes) |
|---|---|---:|
| 1.3.1 | (master build) | 102,129,664 |
| 2.0.0 | 45.8.2 | 164,654,080 |

Commits of this session:

| Hash | What |
|---|---|
| `1640a6e` | Remove Motor Curves calculator |
| `0b4d2ff` | Upgrade desktop app dependencies |
| `dcb3ea7` | Netlify: build with Node 24 |
| `6987cfd` | Installer on GitHub Releases, `npm run release` |

Other facts:
- Netlify site: `ambcalc`, id `852b6294-9e48-4e2e-86c5-9fe0fc694eca`, production branch `master`, build image `noble`.
- Live deploy is commit `6447f64` ("update to v1.3.1"), from 2025-12-17.
- 6 of the last 8 Netlify deploys on 2026-12-23 were for `__dolt_remote_info__` (beads pushes).
- Existing git tags run up to `1.3.1`; `2.0.0` does not exist yet.
- Expected asset name: `AMB.Robotics.Calculator-2.0.0.Setup.exe`, assuming GitHub turns spaces into dots. Not confirmed against a real upload.

## Code Analysis

- `scripts/release.js` order: stamp version, clean tree check, commit is on a remote branch, tag unused, `gh auth status`, tests, delete old exe, `npm run make`, recheck HEAD and tree, `gh release create --target <commit> --generate-notes`, compare asset name.
- Any session committing or editing in this folder during a release build makes the script stop ("files changed during the build").
- `src/js/version.js` is generated and tracked. After raising the version, run `node scripts/stamp_version.js` and commit it, or the release script stops on a dirty tree.
- `index.html` hides the installer button inside Electron (`.web-only`).
- `main.js` handles Squirrel install events itself, so the `electron-squirrel-startup` dependency is unused (deprecated upstream, no alert).
- `.gitattributes` and `.lfsconfig` still refer to the old Netlify Large Media setup for a 1.0.0 exe that is no longer in the tree.
- The Electron download is not a postinstall step in v45; it happens on first run or make.

## Files Changed

### Source
- `src/pages/index.html` — card removed, installer URL
- `src/js/version.js` — regenerated without `AMB_INSTALLER`
- Deleted: Motor Curves page, JS, CSS, icon; `html2canvas.min.js`; `src/out/`

### Docs
- `src/docs/all_docs.tex`, `src/docs/all_docs.pdf` — chapter removed; `motor_curves.tex/.pdf` deleted

### Build and config
- `package.json`, `package-lock.json` — versions, override, scripts, packaging allowlist
- `scripts/stamp_version.js` — simplified; `scripts/release.js` — new
- `netlify.toml` — Motor Curves redirects, Node 24

## User Feedback & Preferences (REQUIRED — never omit)

- "remove motor curves calc": remove it outright, no refactor.
- "commit only the motor curves removal and push": keep commits to one topic.
- "bd dolt push" and "look into dependency issues".
- Approved each commit and push separately (dependencies, Node version, installer work).
- "why cant the downloader be hosted by netlify?", then "use gh releases".
- "keep version number in downloader name".
- "remove src/out if no longer needed".
- "make a script to rebuild and publish".
- Global preferences: concise replies, smallest complete change.

## Where We're Going

1. Decide when `refactor` is ready to go live; see `bd ready` for remaining calculator work (amb-bgh, amb-b0d and others).
2. Before merging (amb-b1d): install and try the 2.0.0 exe, which nobody has run yet. Rebuild first, since Planetary changed after the last build.
3. Run `npm run release`, then check that the home page button downloads the file.
4. Merge `refactor` into `master`; confirm the Dependabot alerts close and ambcalc.com works.
5. Limit Netlify branch deploys to `refactor` (amb-iem, a setting in the Netlify UI).
6. Finish amb-oto: check the rest of the pages in the desktop app.

## Risks & Blockers

- Deploying a new `package.json` version to `master` before its Release exists breaks the download button.
- `npm run release` is untested against real GitHub. If the asset name differs, the script says so after publishing; then fix the URL in `index.html` or rename the asset.
- Several sessions share this working tree. Before any push, run `git log @{u}..`: `0b4d2ff`'s push also published another session's unpushed `64b5303`.
- Mac and Linux builds are untested on Forge 8.

## Open Questions

- Is the installer unsigned, so Windows SmartScreen will warn? Not checked; no signing is configured in `package.json`.
- Should 1.3.1 also get a Release, so an older download stays available after the merge? Not discussed.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-b1d
bd show amb-oto
bd ready

# Key files to read first
# scripts/release.js, scripts/stamp_version.js, package.json, netlify.toml, src/pages/index.html

# Verify current state
git fetch && git status -sb && git log --oneline @{u}..
for t in test/*.test.js; do node $t; done
npm audit

# Next action
# npm run make, then install and try "out/make/squirrel.windows/x64/AMB Robotics Calculator-2.0.0 Setup.exe".
# Run npm run release only when refactor is ready to merge.
```

## Session Closed
**Closed at:** 2026-12-24 00:05
**Commit:** the `session: motor-curves-removal-gh-releases` commit that includes this note
**Session status:** Handed off to next session
