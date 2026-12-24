# Usage tracking moved from Clicky to GoatCounter on ambcalc.com, v1.ambcalc.com and the unreleased 2.0 site

**Date:** 2026-12-25
**Status:** COMPLETED (live on both public sites; the 2.0 version is on `refactor`, pushed, not released)
**Bead(s):** amb-t8v (closed)
**Epic:** none
**Chain:** `amb-t8v` seq `1`
**Parent:** none — first in chain
**Prior chain:** none — first in chain

---

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md`: chain amb-658 seq 20, the main refactor work and the 2.0.0 release steps. Separate work stream, but the release it describes is what puts the 2.0 half of this work live.
- `HANDOFF_amb-658_v1-site-and-layout-fixes_2026-12-24.md`: how v1.ambcalc.com was set up (Netlify branch subdomain of branch `v1`).
- Another session was working in the main checkout on `refactor` during this one. It committed `10d61be`, `9b22a41`, `9d8572e` before this session's merge, and `origin/refactor` was brought up to date by someone other than this session.

## Reference Documents

- `CLAUDE.md`: project rules (saved links, handoff sequence, beads).
- `bd memories v1-site`: how the v1 subdomain works.
- `bd memories analytics`: the short version of this handoff.

## The Goal

The site's usage tracking ran on Clicky, whose free version turns itself off after some time. The user wanted a better free way to see how the site is used. During the work the scope grew: full links with query parameters and location had to be kept, and the same tracking had to run on the current 1.3.1 site (`master`) until 2.0 is released, and on the permanent v1 site. All of that is done and Clicky is switched off.

## Where We Are

- GoatCounter account exists, site code `ambcalc`, dashboard https://ambcalc.goatcounter.com. The user created it and confirmed it is "working".
- `src/js/ui/analytics.js` (`refactor`): the counter for the 2.0 site. An immediately run function, no exports.
- `js/analytics.js` (`master` and `v1`): the same counter for the old layout, plus the `/v1` prefix for v1.ambcalc.com.
- Every 2.0 page loads it (11 files in `src/pages/` plus `src/archive/index.html`). `src/pages/startup.html` does not, because it only redirects to the Mechanism page.
- Every old page loads it (13 root `*.html` files plus `archive/index.html`), including `motor_curves.html` and `startup.html`, which are real calculators there.
- One page view is sent per page load: `p` = page, `q` = query string, `r` = referring site (blank when it is our own page), `s` = screen width.
- When the link has parameters, a second hit goes out as an event (`e=true`) whose path is the full link as opened, hash included.
- Only `ambcalc.com` and `www.ambcalc.com` are counted by the 2.0 version; the old version also counts `v1.ambcalc.com`.
- Not counted: the desktop app (`file:`), localhost, Netlify previews such as `refactor--ambcalc.netlify.app`, automated browsers (`navigator.webdriver`).
- `test/analytics.test.js` (new, 5 tests) covers paths, full links, the 2048 limit, referrers, the not-counted cases, and that every page has the script tag.
- Full suite on `refactor` after the merge: 18 tests in 14 files pass, 0 fail.
- `master` and `v1` on GitHub are both at `60ef25c`; both sites deployed and serve `js/analytics.js`.
- `refactor` is at `0a60797`, which records `60ef25c` with `merge -s ours`; no files changed in that merge.
- Dry run of merging `refactor` into the new `master` with `git merge-tree`: clean.
- Clicky was injected by Netlify, not only by the repo. The one snippet on project `ambcalc` was deleted; the snippet list is now `[]`.
- 28 live pages checked after that: 0 contain Clicky, 28 contain `js/analytics.js`.
- The user's global Netlify CLI was updated by the user to 27.33.0 and runs on Node 26.15.1 again.
- Both worktrees made for this work and their local branches (`amb-t8v`, `analytics-v1`) are removed.
- `.claude/worktrees/` was added to this clone's `.git/info/exclude`, so `git add -A` can't pick up a worktree.

## What We Tried (Chronological)

1. **Find Clicky in the repo.** `git grep` found it only in `src/archive/index.html` (and on `master` only in `archive/index.html`). Concluded it only covered the archive page. **That was wrong**, see entry 11.
2. **Compare free services.** Checked the official pages of GoatCounter and Cloudflare and search results for Umami. GoatCounter chosen; table below.
3. **Read GoatCounter's `count.js` before using it.** It sends `location.search` with every hit and uses path + query as the page name, which would have given nearly every saved link its own row. Wrote a small sender against the same `/count` endpoint instead.
4. **First version left out all student inputs**, on privacy grounds. The browser check then showed the page title leaking the name typed by the student ("Arm - Mechanism Calculator"), so the title was removed as well.
5. **User reversed that:** they want full links with query parameters and location. Read GoatCounter's `hit.go`: `cleanPath` re-encodes the query of a page path with Go's `q.Encode()`, which sorts the parameters. Saved links load in order, so a sorted link may open differently. Event paths are stored as sent, so the full link goes in an event.
6. **Browser check with `--dump-dom` and Chrome's net log.** Unreliable: the identical mechanism link sent its hit in one run and not in another. The likely cause is Chrome closing before the queued beacon was sent; not proven.
7. **Same check with `--remote-debugging-port=0`, killed after 15 s.** Every page came back empty, so it proved nothing.
8. **Several URLs on one headless Chrome command line.** No page loaded.
9. **Local stand-in server plus tabs opened through the debugging port.** Works and is repeatable; recipe below.
10. **Old site.** `master` and `v1` were the same commit (`6447f64`), so one commit covered both. `git merge-tree` showed that `refactor` into `master` would then conflict in 15 files, because `refactor` moved or deleted those pages. Fixed by recording the commit in `refactor` with `-s ours`.
11. **After the push, live pages still had Clicky**, including `mechanism.html`, which never had it in git. Netlify's snippet injection was adding it to every page.
12. **Remove the snippet.** The Netlify MCP connector has no snippet operation. The installed CLI crashed on Node 26 (`SlowBuffer` was removed from Node). A one-line preload script restored it for those commands; `deleteSiteSnippet` then worked and the change showed on the live sites within seconds, without a redeploy.
13. **User updated the CLI** with `npm i -g netlify-cli@latest`; it now runs without the workaround.

## Key Decisions

- **GoatCounter over Cloudflare Web Analytics:** Cloudflare keeps unsampled data for 7 days and then about 10%, and its FAQ says it does not log query strings.
- **GoatCounter over Umami Cloud:** Umami's free tier deletes data after 6 months.
- **Own sender instead of `count.js`:** controls the page name and full link separately, and loads no third-party script.
- **Page view + event instead of the full link as the page name:** keeps one row per calculator and keeps parameter order.
- **The link as opened, not as edited:** read from the navigation entry (`performance.getEntriesByType("navigation")`), because `calculators.js` strips `utm_` tags and the pages rewrite the address bar while loading.
- **Same page names on the old and 2.0 sites** (`/mechanism`, ...): the numbers carry on across the release.
- **`/v1/` prefix for the v1 site:** GoatCounter does not store the domain. A second GoatCounter site was not needed.
- **Own-site referrers are dropped**, so the referrer list shows only outside sites. A visit from v1 to the main site does count as an outside referrer.
- **Saved-link browser comparison (`test/link_compat.js`) was skipped** for these commits and the user was told: no field, default or calculation changed.

## Evidence & Data

### Services compared

| | Free tier | Drawback | Source checked |
|---|---|---|---|
| GoatCounter | "reasonable public usage", not millions of views a day | donation-run; account may be closed if the email can't be reached | official terms |
| Cloudflare Web Analytics | 10 non-proxied sites | about 10% of data kept after 7 days, no query strings | official limits and FAQ |
| Umami Cloud | about 100K events a month | 6 months retention | official FAQ for retention, third party for the event cap |

GoatCounter's terms mention no expiry and don't promise how long data is kept.

### GoatCounter facts read from its source

| Fact | Where |
|---|---|
| Path over 2048 bytes is refused with HTTP 400 | `handlers/count.go`, `hit.go` |
| Page paths: `fbclid`, `ref`, `utm_*`, `gclid` removed, the rest sorted | `hit.go` `cleanPath` |
| Event paths: only leading `/` removed | `hit.go` `cleanPath`, `Defaults` |
| `q` is used for `utm_source`/`ref`/`src`/`source` and `utm_campaign`/`campaign` | `hit.go` `Defaults` |
| Defaults: referrer, browser, screen size, country, region, sessions on; language and individual pageviews off | `settings.go` |
| Region recorded only for US, RU, CN unless that list is cleared | `settings.go`, settings page help |
| Data retention 0 = never delete | settings page help |

No page in `src/pages/` has a field with id `ref`, `src`, `source` or `campaign`, so inputs can't be mistaken for campaign tags.

### Checks run

| Check | Result |
|---|---|
| 2.0 pages, Chrome, local server | 25 of 25 hits (12 links with parameters x 2, archive x 1) |
| Old pages under both hostnames, Chrome, local server | 54 of 54 hits |
| Tests on `refactor` (14 files) | 18 pass, 0 fail |
| Real `/count` endpoint, page view and event, by curl | HTTP 200, 200 (curl is treated as a bot, so not counted) |
| Real visit in the dashboard | confirmed by the user |
| Live pages after removing the snippet | 28 pages: 0 with Clicky, 28 with `js/analytics.js` |

### Commits

| Hash | Branch | What |
|---|---|---|
| `5a08ce7` | `refactor` | counter, test and script tags for the 2.0 site |
| `60ef25c` | `master`, `v1` | the same for the 1.3.1 site |
| `0a60797` | `refactor` | `-s ours` merge of `60ef25c`, no file changes |

### Netlify

- Project `ambcalc`, id `852b6294-9e48-4e2e-86c5-9fe0fc694eca`.
- Deleted snippet, if ever needed again: title "Analytics", position head, `<script async src="//static.getclicky.com/101376880.js"></script>`.
- List snippets: `netlify api listSiteSnippets --data '{"site_id":"852b6294-9e48-4e2e-86c5-9fe0fc694eca"}'`

### Browser check recipe

The script was temporary and is not in the repo. To rebuild it:
1. Node HTTP server on 127.0.0.1:8131 serving `src/`. When it serves `analytics.js`, replace `https://ambcalc.goatcounter.com/count?` with `http://ambcalc.com:8131/count?`, and log requests to `/count`.
2. Start Chrome with `--headless --remote-debugging-port=9377 --disable-blink-features=AutomationControlled --user-data-dir=<temp> --host-resolver-rules="MAP *ambcalc.com 127.0.0.1" about:blank`. Without the `AutomationControlled` flag the page may see `navigator.webdriver` as true and send nothing.
3. Open each page with `PUT http://127.0.0.1:9377/json/new?<encoded url>` and wait for the hits.

## Code Analysis

- Page name: `pathname` without a leading `/pages`, then without `/index`, `.html` and a trailing slash; empty becomes `/`. So `/mechanism`, `/mechanism.html` and `/pages/mechanism.html` are one row.
- The script tag is `async` and placed after `header_menu.js` on 2.0 pages; its order against other scripts doesn't matter.
- `navigator.sendBeacon` sends a POST; GoatCounter accepts it (its own script does the same).
- `shortcut:` comment in the file: links over 2048 characters are cut off, so such a link in the dashboard won't open completely.
- A new page in `src/pages/` without the script tag fails `test/analytics.test.js`.

## Files Changed

### Source code
- `src/js/ui/analytics.js` — new, the counter (`refactor`)
- `src/pages/*.html` except `startup.html` — one script tag each (`refactor`)
- `src/archive/index.html` — Clicky tag replaced (`refactor`)
- `js/analytics.js`, root `*.html`, `archive/index.html` — the same on `master` and `v1`

### Tests
- `test/analytics.test.js` — new

### Outside the repo
- Netlify project `ambcalc`: Clicky snippet deleted
- `.git/info/exclude` in this clone: `.claude/worktrees/`

## User Feedback & Preferences (REQUIRED — never omit)

- Clicky is "not great and free version disables itself after some time"; wanted "a better free solution".
- Asked for a separate worktree because another session was working in parallel.
- "i want to keep the location data, full link incl query params, etc": prefers complete data over leaving inputs out.
- Wanted the current site and v1 tracked too, not only 2.0.
- Approved each public step when asked (commit and merge, push to the live branches), then asked for Clicky to be disabled in Netlify.
- Was told that links can contain a student's name or team and that a one-line privacy notice in the footer would be sensible. Has not answered; none was added.

## Where We're Going

Nothing is left on amb-t8v itself. What touches it later:
1. **2.0 release (amb-b1d):** follow the release steps in the amb-oto handoff. The merge of `refactor` into `master` was clean when tested against `60ef25c`.
2. **After that release:** load an ambcalc.com page and check that `/js/ui/analytics.js` is served and that visits still arrive in GoatCounter. v1.ambcalc.com keeps its own copy and needs nothing.
3. **Any later change pushed to `master` before the release** needs the same `git merge -s ours` step on `refactor`, provided `refactor` already covers the change.
4. Other open beads: amb-oto (in progress), amb-68v, amb-ht8, amb-vzg.

## Risks & Blockers

- Ad blockers hide some visitors, so counts run low.
- GoatCounter may close an account whose email can't be reached.
- If the site gets a new domain, the hostname check in `analytics.js` has to be changed, or nothing is counted.

## Open Questions

- Does the user want a privacy notice in the footer?
- Were the Region country list cleared and data retention set to 0 in GoatCounter? The steps were given; the user only said "working".

## Quick Start for Next Session

```bash
# Restore context
bd show amb-t8v
bd memories analytics

# Key files to read first
# src/js/ui/analytics.js
# test/analytics.test.js

# Verify current state
npm test
curl -s https://ambcalc.com/mechanism.html | grep -c "js/analytics.js"      # 1
curl -s https://v1.ambcalc.com/mechanism.html | grep -c clicky              # 0

# Next action
# Nothing open here. Pick from `bd ready`; for the release read
# .claude/handoffs/HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md
```

## Session Closed
**Closed at:** 2026-12-25 01:21
**Commit:** the `session: goatcounter-analytics` commit that includes this note
**Session status:** Handed off to next session
