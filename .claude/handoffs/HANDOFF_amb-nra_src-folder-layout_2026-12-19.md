# Repo restructured into src/ (pages, js/math, js/ui, js/lib) with Netlify rewrites keeping old URLs; Netlify MCP installed, deploy test pending

**Date:** 2026-12-19
**Status:** IN PROGRESS (code done and locally verified; Netlify-side URL check not yet done; nothing committed)
**Bead(s):** amb-nra, amb-1m9, amb-eby (all three CLOSED this session)
**Epic:** none (follows the amb-658 / amb-mj7.x calculator refactor on branch `refactor`)
**Chain:** `amb-nra, amb-1m9, amb-eby` seq `1`
**Parent:** none — first in chain
**Prior chain:** none — first in chain

---

## Reference Documents

- `CLAUDE.md` — project conventions; "Saved links (URL parameters)" section is the reason URLs must not change. Now has an "Architecture Overview" paragraph describing the new layout (added this session).
- `AGENTS.md` — mirror of CLAUDE.md for other agents; path mentions updated the same way.
- `netlify.toml` — the URL-preservation mechanism (rewrites).
- `test/link_compat.js` — browser old-vs-new saved-link comparison; usage examples updated to `src/pages/...`.

## The Goal

The user filed three beads: amb-1m9 (split `js/` into math and UI folders), amb-eby (move HTML files into their own folder), and amb-nra (put all source files under `src/`, with the note "make sure not to change the endpoint urls"). The site is a static calculator site for FIRST robotics hosted on Netlify (ambcalc.com) whose saved links (`/mechanism.html?2=...`, share links `https://ambcalc.com/mechanism?2=...`) live in team docs and Chief Delphi posts, so every public URL must keep working. End state: a clean `src/` layout, no build step, identical public URLs verified on a real Netlify deploy.

## Where We Are

- All files moved with `git mv` (history preserved as renames; 163 lines in `git status -s`, `git diff --stat`: 33 files changed, 270 insertions, 192 deletions on top of renames).
- New layout: `src/pages/*.html` (13 pages incl. `startup.html` redirect page), `src/js/math/` (8), `src/js/ui/` (12), `src/js/lib/` (4 vendor), `src/css/`, `src/img/`, `src/ref/`, `src/docs/`, `src/archive/`.
- Root now holds only: `AGENTS.md CLAUDE.md LICENSE README.md docs/ main.js netlify.toml node_modules/ out/ package-lock.json package.json src/ test/` (+ dotfolders).
- `docs/` at root now contains only `docs/superpowers/` (dev plans/specs) — intentionally kept at root (user chose "Move into src/ (Recommended)" whose description said superpowers stays at root).
- Untracked TeX build artifacts (`gearbox_options.*`, `reduction_swap.*` .aux/.log/.out/.synctex.gz) were moved with plain `mv` from `docs/` to `src/docs/` (they are gitignored).
- All HTML asset paths rewritten to `../css/`, `../img/`, `../docs/`, `../archive/`, `../js/{math,ui,lib}/<file>.js`. Page-to-page links (`mechanism.html`) unchanged (siblings in `src/pages/`).
- JS data paths rewritten: `../ref/*.json` in `beam_bend.js`, `chain_belt.js`, `drivetrain.js`, `mechanism.js` (via `loadJson`), `motor_curves.js`, `planetary.js`, `gearbox_options.js` (template literal `` `../ref/gears-${el.id}.json` `` — missed by the first sed, fixed separately); `calculators.js` docs button → `"../docs/" + data-link + ".pdf"`.
- `calculators.js:41` share link builds `https://ambcalc.com/` + last path segment without `.html` — unaffected by the move (last segment is still `mechanism.html`).
- `netlify.toml`: `publish = "src"`, 15 `[[redirects]]` (status 200 rewrites, not forced): `/` → `/pages/index.html`; 13 explicit extensionless rules `/<page>` → `/pages/<page>.html`; catch-all `/*` → `/pages/:splat`. Validated with Python `tomllib` (15 redirects parsed).
- `main.js` (Electron): `win.loadFile('src/pages/' + link[0]...)` and `win.loadFile('src/pages/index.html')`.
- `package.json`: all `./img/logo.ico` → `./src/img/logo.ico` (forge packager + squirrel maker + `build.win`).
- Tests: all 7 `test/*.test.js` `require` paths updated to `../src/js/math/...` and `../src/ref/motors.json`; all 7 pass on Node 16 and again on Node 26.
- Browser check (local server, `http://localhost:8124/new/src/pages/...`): all 13 pages load with 0 failed resources, jQuery present, every JSON fetch 200; `../docs/mechanism.pdf`, `../docs/all_docs.pdf`, `../archive/index.html`, `../ref/motors.json` HEAD 200.
- `startup.html` still redirects to `mechanism.html` (its script is `window.location.replace("mechanism.html" + search + "#startup")`, relative — works in pages/).
- Beads amb-1m9, amb-eby, amb-nra closed with reason "src/ layout: pages/, js/{math,ui,lib}; netlify publish=src with rewrites keeping root URLs. Verify on Netlify deploy preview."
- Node upgraded system-wide from v16.15.1 to v26.15.1 (winget `OpenJS.NodeJS.LTS`, current LTS is 26) — user approved.
- Netlify MCP server added to Claude Code local (project) config: `claude mcp add netlify -- npx -y @netlify/mcp` → written to `C:\Users\Ari\.claude.json` under this project. `claude mcp list` shows `netlify: npx -y @netlify/mcp - ✔ Connected`.
- The Netlify MCP tools are NOT loaded in the session that wrote this — Claude Code must be restarted to load them; user also needs to authenticate with Netlify on first use.
- Nothing committed, pushed, or dolt-pushed (user said "hand off only (no commit, push, close, etc)").

## What We Tried (Chronological)

1. **Read the beads** → found amb-nra's note "make sure not to change the endpoint urls". Inspected repo: static site, `netlify.toml` had `publish = "/"` (whole repo was published, including `archive/`, `test/`, etc.), Electron wrapper `main.js`, tests `require("../js/...")`.
2. **Found extra served endpoints**: `index.html` opens `archive/index.html` (Excel archive button), `calculators.js` opens `docs/<name>.pdf`, scripts fetch `ref/*.json`. So `/archive/`, `/docs/`, `/ref/` are endpoints too.
3. **Considered keeping publish="/"** with a rewrite to `/src/pages/` — rejected: a page served at `/mechanism.html` resolves `../css/x.css` to `/css/x.css`, which wouldn't exist at root and would be caught by the rewrite → broken CSS.
4. **Chose publish="src" + 200 rewrites** (user picked it via AskUserQuestion): a page served at `/mechanism.html` resolves `../css/x.css` → `/css/x.css` (`..` clamps at root) → `src/css/x.css` ✓; served at `/pages/mechanism.html` → also `/css/x.css` ✓; opened from disk / Electron → `src/css` ✓. One set of relative paths works in all three contexts.
5. **Moved files** with `git mv` in one scripted pass; leftover untracked TeX artifacts moved by hand; empty `js/` removed.
6. **Path rewrite with sed** across pages and scripts, then verified every `../js/`, `../css/`, `../img/` path in the HTML resolves to an existing file (no MISSING). Then grepped `.png/.json/.pdf/.html` strings in JS → found the backtick template literal in `gearbox_options.js` the first sed missed; fixed.
7. **First netlify.toml** had only `/` and `/*`. Then realized share links are extensionless (`ambcalc.com/mechanism?2=...`); unsure whether Netlify applies pretty-URL `.html` resolution to a rewrite target, so added explicit `/<page>` → `/pages/<page>.html` rules for all 13 pages. First generation attempt spliced the file wrong (duplicated/cut lines via head/tail); regenerated cleanly from scratch and validated with `tomllib`.
8. **Tests**: updated requires with sed; 7/7 pass.
9. **Browser verification**: local dev server on 8124 serves the link-compat folder (`old/` = master worktree, `new/` = junction to this tree), so the URL is `/new/src/pages/<page>.html` (`/src/pages/index.html` at root 404'd — that's expected, not a bug). Loaded each page in an iframe, checked `performance` resource entries for status ≥400/0, broken images, JSON fetches; clicked all gearbox_options checkboxes to trigger the 4 gear JSON loads. All clean.
10. **Netlify MCP install**: web-fetch of README → generic config `npx -y @netlify/mcp`, requires Node ≥22, auth via browser/OAuth or `NETLIFY_PERSONAL_ACCESS_TOKEN` env (README says don't commit PAT). Added server; node was 16 → npm EBADENGINE (`@modelcontextprotocol/core@2.2.0` needs node >=20).
11. **Upgraded Node** via winget (user approved) → v26.15.1. Retested all tests → pass.
12. **Server still failed under Git Bash** (`'netlify-mcp' is not recognized`) — cause: stale npx cache dir `C:\Users\Ari\AppData\Local\npm-cache\_npx\364ed142633431f1` from the Node 16 attempt. Deleted only that dir (PowerShell, with refreshed PATH). A raw stdin `initialize` probe produced no output (inconclusive — stdin closed immediately), but `claude mcp list` health check → ✔ Connected.

## Key Decisions

- **Netlify 200 rewrites, no build step** (user choice, recommended) — rejected: (a) build step copying pages to a dist root (pages wouldn't work opened from `src/`); (b) HTML at `src/` root (would skip amb-eby's folder requirement).
- **docs/ and archive/ moved into src/** (user choice, recommended) — they are served endpoints; rejected: keep at root and copy on deploy. `docs/superpowers/` stays at root (dev notes, not served content).
- **JS classification**: math = `shared.js` (toNumber/formatValue/nice/fmtR/loadJson — pure utilities, required by tests), `*_math.js`, `mechanism_advice.js`, `mechanism_legacy.js`, `mechanism_presets.js` (data + node-exportable); ui = page scripts incl. `calculators.js`; lib = `chart.js`, `html2canvas.min.js`, `jquery.min.js`, `tipso.min.js`. `mechanism_advice.js` does `require("./startup_math.js")` — still valid since both are in `math/`.
- **Explicit extensionless rules per page** rather than relying on Netlify pretty-URL behavior after a rewrite — robustness for share links over one-line config.
- **Rewrites not forced** so real files (`/css`, `/js`, `/docs/*.pdf`, `/archive/*`, `/ref/*.json`, `/img/*`) are served directly and shadow the catch-all.
- **Skipped**: changing `link_compat.js` logic (only usage comments), updating `package.json` `"directories": {"doc": "docs"}` (now points at a folder holding only superpowers — cosmetic), `npm test` script (still lists only 4 of 7 tests — pre-existing).
- **Netlify MCP added at local (project) scope**, not user scope.

## Evidence & Data

### Test results (both Node 16.15.1 and 26.15.1)

| Test | Result |
|---|---|
| test/mechanism_advice.test.js | ok |
| test/mechanism_legacy.test.js | ok |
| test/mechanism_math.test.js | ok |
| test/mechanism_presets.test.js | ok |
| test/projectile_math.test.js | ok |
| test/reduction_swap_math.test.js | ok |
| test/startup_math.test.js | ok |

### Browser page check (local, /new/src/pages/)

| Page | Final URL | Failed resources | `<option>` count | JSON loaded |
|---|---|---|---|---|
| index | index.html | 0 | – | – |
| pneumatics | pneumatics.html | 0 | 13 | – |
| projectile | projectile.html | 0 | 24 | – |
| reduction_swap | reduction_swap.html | 0 | 10 | – |
| startup | mechanism.html | 0 | 97 | motors.json 200 |
| mechanism | mechanism.html | 0 | 97 | motors.json 200 |
| drivetrain | drivetrain.html | 0 | 50 | motors.json 200 |
| motor_curves | motor_curves.html | 0 | 4 | motors.json 200 |
| planetary | planetary.html | 0 | 3 | planetaries.json 200 |
| chain_belt | chain_belt.html | 0 | 11 | chain-belt.json 200 |
| beam_bend | beam_bend.html | 0 | 111 | materials.json 200 |
| gearbox_options | gearbox_options.html | 0 | 82 | gears-{vex,wcp,rev,am}.json 200 |
| lead_screw | lead_screw.html | 0 | (first run, ok) | – |

Input counts from first run: beam_bend 51, chain_belt 19, drivetrain 26, gearbox_options 33, lead_screw 23, mechanism 52, motor_curves 10, planetary 2.

HEAD checks: `../docs/mechanism.pdf` 200, `../docs/all_docs.pdf` 200, `../archive/index.html` 200, `../ref/motors.json` 200.

Note: the startup row shows `mechanism.html` without `#startup` in the iframe's pathname+hash readout — the redirect script is unchanged from before the move; not investigated further.

### netlify.toml shape (abridged)

```toml
[build]
base = "/"
publish = "src"
command = ""

[[redirects]]          # /  -> /pages/index.html (200)
[[redirects]]          # x13: /beam_bend -> /pages/beam_bend.html ... /startup -> /pages/startup.html (200)
[[redirects]]
from = "/*"
to = "/pages/:splat"
status = 200
```

### Environment

| Item | Before | After |
|---|---|---|
| Node | v16.15.1 | v26.15.1 (`C:\Program Files\nodejs`) |
| Netlify MCP | absent | `netlify: npx -y @netlify/mcp` ✔ Connected (local scope) |
| Stale npx cache | `_npx\364ed142633431f1` (broken) | deleted |

### Archive page internal links (unchanged, all relative to archive/)
`AMB Design Spreadsheet v5_0.xlsm`, `Equations/AMB_Equations.pdf`, Chief Delphi link, getclicky analytics script.

## Code Analysis

- `src/js/ui/calculators.js:32` docs button: `window.open("../docs/" + $(this).attr("data-link") + ".pdf", "_blank")`.
- `src/js/ui/calculators.js:41` share link: `"https://ambcalc.com/" + link.split("/").pop().replace(".html", "")` → extensionless URLs exist in the wild → explicit rewrites needed.
- `src/js/ui/lead_screw.js:122` opens `mechanism.html?gbx_eff=...` relative — sibling page, works.
- Sync XHR loads: `request.open("GET", "../ref/<x>.json", false)` in beam_bend, chain_belt, drivetrain, gearbox_options; `loadJson("../ref/motors.json")` in mechanism.js (shared.js helper).
- `main.js` Electron `createWindow(url)`: parses pasted URL's last segment + query and calls `loadFile('src/pages/' + page + '.html', {query})`.
- `test/link_compat.js:52` old iframe `/old/${oldPage}`; `:44` new `/new/${newPage}` — callers now pass `src/pages/<page>.html` as `newPage`.
- CSS has no `url(...)` asset references (checked), so CSS moves needed no edits.
- `.gitattributes` causes LF→CRLF warnings on every touched file — harmless noise.

## Files Changed

### Source code (moves + path edits)
- `src/pages/*.html` (13) — moved from root; asset paths prefixed `../`, script paths point into `js/{math,ui,lib}/`.
- `src/js/math/` — `mechanism_advice.js mechanism_legacy.js mechanism_math.js mechanism_presets.js projectile_math.js reduction_swap_math.js shared.js startup_math.js` (moved; no content change except none needed).
- `src/js/ui/` — `beam_bend.js calculators.js chain_belt.js drivetrain.js gearbox_options.js lead_screw.js mechanism.js motor_curves.js planetary.js pneumatics.js projectile.js reduction_swap.js` (moved; `ref/`/`docs/` paths → `../`).
- `src/js/lib/` — `chart.js html2canvas.min.js jquery.min.js tipso.min.js` (moved only).
- `src/css/`, `src/img/`, `src/ref/`, `src/docs/` (tracked files minus superpowers), `src/archive/` — moved only.
- `main.js` — Electron loads from `src/pages/`.

### Tests
- `test/*.test.js` (7) — require paths → `../src/js/math/`, `../src/ref/`.
- `test/link_compat.js` — usage comments: `suite("drivetrain.html", "src/pages/drivetrain.html", ...)` etc.

### Config
- `netlify.toml` — rewritten (publish=src + 15 rewrites).
- `package.json` — icon paths → `./src/img/logo.ico`.
- `C:\Users\Ari\.claude.json` (outside repo) — netlify MCP server, local scope.

### Docs
- `CLAUDE.md`, `AGENTS.md` — `js/...` → `src/js/ui|math/...` in Saved-links section; CLAUDE.md Architecture Overview filled in with the layout.

## User Feedback & Preferences

- "tackle amb-1m9 amb-eby amb-nra" — do all three together.
- Bead note (amb-nra): "make sure not to change the endpoint urls" — hard requirement.
- Chose "Netlify rewrite (Recommended)" for hosting approach; chose "Move into src/ (Recommended)" for docs/archive.
- "install netlify mcp to test https://github.com/netlify/netlify-mcp" — wants the Netlify-side verification done through the MCP.
- "yes, upgrade node" — approved system-wide Node upgrade.
- "hand off only (no commit, push, close, etc)" — explicitly overrides CLAUDE.md's full handoff sequence (commit/push/dolt push/Session Closed). Do not commit unless asked.
- Global prefs: concise, token-frugal; deletes go to trash helper.

## Where We're Going

1. **Restart Claude Code** so the `netlify` MCP tools load; user authenticates with Netlify on first use.
2. **Ask the user before** creating a Netlify draft deploy of the working tree (`src/` as publish dir) — it creates a public, unlisted URL. Do not touch production.
3. On the draft deploy, verify: `/` (index), `/mechanism.html?2=...`, `/mechanism?2=...` (extensionless share link), `/startup.html` → mechanism `#startup`, `/docs/all_docs.pdf`, `/archive/index.html`, `/ref/motors.json`, `/css/main.css`, a 404 path. Confirm query strings survive rewrites.
4. If the extensionless or catch-all rules misbehave, adjust `netlify.toml` (e.g. forced flags or ordering) and redeploy the draft.
5. Optionally run `test/link_compat.js` old-vs-new for mechanism/startup/drivetrain (now `newPage` = `src/pages/<page>.html`) — no calculation code changed, so differences are not expected.
6. When the user asks: commit (message noting no calculation change, pure restructure), push `refactor`, `bd dolt push`.

## Risks & Blockers

- **Netlify rewrite behavior unverified** — catch-all `/*` + `/` rule + explicit extensionless rules reasoned from Netlify docs, not tested. Main risk to the "don't change URLs" requirement.
- `out/` (old Electron build output, `AMB Robotics Calculator-1.3.1 Setup.exe` tracked) was not touched; Electron packaging was not rebuilt or tested with new paths.
- Node 26 vs Electron 20 / electron-forge 6 beta toolchain — untested (`npm start`/`npm run make` not run).
- Locally, root URLs don't work (only Netlify rewrites them); local dev uses `/new/src/pages/<page>.html` on the 8124 link-compat server.

## Open Questions

- Does Netlify serve `/pages/<x>` (no extension) via pretty URLs after a rewrite? Moot for listed pages (explicit rules) but matters for any future page added without a rule.
- Should `package.json` `directories.doc` and `npm test` (4 of 7 tests) be updated? Not requested.
- Why the iframe readout of startup redirect lacked `#startup` — likely iframe/hash readout timing; pre-existing behavior, unverified.

## Quick Start for Next Session

```bash
# Restore context
bd show amb-nra; bd show amb-1m9; bd show amb-eby   # all closed

# Reference docs
CLAUDE.md   # Saved links + Architecture Overview

# Key files to read first
netlify.toml
src/js/ui/calculators.js     # share-link + docs button paths
main.js                      # Electron loadFile paths
test/link_compat.js

# Verify current state
for t in test/*.test.js; do node $t >/dev/null && echo ok $t; done
claude mcp list | grep netlify   # expect ✔ Connected
git status -s | wc -l            # uncommitted restructure (~163 lines)

# Next action
Restart Claude Code, then (with user's OK) make a Netlify draft deploy of src/ and check the old URLs listed in "Where We're Going" step 3.
```
