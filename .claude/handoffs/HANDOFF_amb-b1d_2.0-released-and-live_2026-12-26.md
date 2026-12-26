# AMBcalc 2.0.0 is released, merged and live on ambcalc.com; `refactor` is deleted and `master` is the working branch

**Date:** 2026-12-26
**Status:** COMPLETED (release done, no open beads)
**Bead(s):** amb-b1d (closed this session); none open
**Epic:** umbrella chain amb-658 (the 2.0 rewrite)
**Chain:** `amb-658` seq `30`
**Parent:** `HANDOFF_amb-r2f_docs-style-build-script_2026-12-26.md`
**Prior chain:** seq 1-19 are listed in the header of seq 20 > `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (20) > `HANDOFF_amb-lov_input-checks-security-patch_2026-12-25.md` (21) > `HANDOFF_amb-vzg_extreme-inputs-no-freeze_2026-12-25.md` (22) > `HANDOFF_amb-68v_student-walkthrough-fixes_2026-12-25.md` (23) > `HANDOFF_amb-ht8_phone-print-accessibility_2026-12-25.md` (24) > `HANDOFF_amb-oto_packaged-app-fresh-install_2026-12-25.md` (25) > `HANDOFF_amb-cep_intake-simplify-checks-order_2026-12-25.md` (26) > `HANDOFF_amb-6a0_docs-physics-only_2026-12-26.md` (27) > `HANDOFF_amb-6a0_docs-review-closed_2026-12-26.md` (28) > `HANDOFF_amb-r2f_docs-style-build-script_2026-12-26.md` (29) > this

---

## Stale References

- `docs/release-post-v2.0.md` and `docs/release-post-v2.0/`: no longer in the repo folder (they were untracked in seq 29). See "The release post" below.
- Branch `refactor`: deleted locally and on GitHub this session. Every older handoff that says "`refactor`" now means `master`.
- "`master`" in older handoffs and in `CLAUDE.md` means the old 1.3.1 site. That code is now tag `1.3.1` (branch `v1` is the archived site built from it).

## Related Handoffs

- `HANDOFF_amb-oto_electron-check-release-prep_2026-12-25.md` (seq 20): Release Recipe and Desktop App Test Recipe. Useful for 2.0.1.
- `HANDOFF_amb-t8v_goatcounter-analytics_2026-12-25.md`: analytics, a separate chain.

## Since Last Handoff

- Parent step 1 (publish 2.0.0): done. The user ran `npm run release` themselves.
- Parent step 2 (merge `refactor` into `master`): done, with the user's go-ahead, after the release.
- Parent step 3 (release post): written and edited here over many rounds. It is no longer in the repo folder, and the user said "forget draft post".
- Parent step 4 (remaining default values in the docs): not picked up. Still only if the user asks.
- The parent's risk "merging before the release puts a 404 behind OFFLINE INSTALLER" did not happen: the release came first and the link answered 200 before the merge.
- The parent's risk "the untracked release post blocks `npm run release`" is gone; the tree was clean when the user released.
- The parent's open question "when does the user want to publish and merge?" is answered: both done on 2026-12-26.
- This session overlapped with the one behind seq 29, in the same folder. That session committed this session's draft post by mistake; the user had both of its commits removed here.

## Reference Documents

- `CLAUDE.md`: saved-link rules, handoff sequence, architecture. Two parts are out of date after the merge (see Risks).
- `bd memories release`, `bd memories netlify`, `bd memories v1-site`, `bd memories link-version`, `bd memories all-docs-rebuild`.
- Previous Chief Delphi thread: https://www.chiefdelphi.com/t/amb-robotics-calculator/414209

## The Goal

AMBcalc (ambcalc.com) is a free set of ten design calculators for FRC students and mentors. Version 2.0 is a rewrite of every page around ease of use for high school students without much mentor help. The end state was `refactor` merged into `master`, a matching Windows installer on GitHub Releases, saved links still opening with the same inputs, and an announcement on Chief Delphi. Everything but the announcement is now done. From here on, 2.0 is what the public uses, so changes on `master` go live.

## Where We Are

### Release
- GitHub Release `2.0.0` is public, published 2026-12-26 18:04:06 UTC, tag at `5ab972e`, not a draft or prerelease.
- It has one file: `AMB.Robotics.Calculator-2.0.0.Setup.exe`, 164,505,088 bytes. The download address answers 200.
- The user installed it and said "installer works".
- Nothing was published to npm. The user first wrote "npm publish" by mistake; `https://registry.npmjs.org/amb-calc` answers 404.
- The release notes are the generated ones only. The SmartScreen note from the seq 20 recipe has **not** been added.

### Branches
- `master` was fast-forwarded from `9887a5e` to `5ab972e` and pushed. That commit is also tag `2.0.0`.
- `refactor` was deleted locally and on GitHub, after checking that `origin/refactor` and `origin/master` were the same commit.
- Remaining branches on GitHub: `master`, `v1`, `flywheel`, `pid_simulator`, `webapp-undo`, `__dolt_remote_info__`. Local: `master`, `flywheel`, `pid_simulator`.
- The push to `master` went past a GitHub rule: "Changes must be made through a pull request." The user's account is allowed to bypass it. The user was told and did not comment.

### Live site
- `https://ambcalc.com/js/version.js` reported 2.0.0 on the third check, 15 seconds apart.
- The home page, all ten calculators, `/mechanism` without `.html`, `/startup.html`, `/docs/all_docs.pdf` and `/js/ui/mechanism.js` answer 200.
- `/motor_curves.html` redirects (301) to the home page. `https://v1.ambcalc.com` answers 200.
- Dependabot: 0 open alerts, down from 143 at the time of the push.
- Only responses were checked. Nobody has reported opening old saved links on the live site.
- The last browser comparison of saved links (`test/link_compat.js`) was on 2026-12-25. One page change came after it: `cf2d5d8`, Planetary shows only the total ratio for AndyMark Sport.

### Tests and beads
- All 14 files in `test/` passed on `5ab972e`, before the merge.
- Beads: 96 issues, 96 closed.
- No page, calculation, field, link or docs code was changed in this session.

### The release post
- Its last known state is a draft for a **new** Chief Delphi thread, linking to the old thread.
- The files are gone from the repo folder. This session did not remove them and does not know where they went. A search of the disk and the Recycle Bin was stopped by the user: "forget draft post".
- An older version, with all four screenshots, is still in this computer's git objects, in the removed commit `59cc148`. Git may clean that up in a few weeks. The later rounds of edits are only in this session's conversation.
- The user keeps the post out of git on purpose. Don't commit it.

## What We Tried (Chronological)

1. **Read the old thread** through Discourse's `t/414209.json?print=true`, filtered to the author's long posts. All 60 posts came in one request.
2. **Wrote the first draft from commit messages, page text and handoffs,** then checked its claims against the old pages (`git show master:<file>`). Two were oversold: the old pages already had hover descriptions, and already had a "COPY TO STARTUP CALC" button. Both were reworded.
3. **Checked the tube bending claim with numbers** rather than from the commit message. Results are in Evidence.
4. **Took screenshots with headless Chrome** from local copies of old and new pages, on port 8137. Not the live site, so no visits were counted, and not port 8124, which is the user's own server.
5. **Projectile screenshot failed twice.** `obs-e=true` and `obs-e=on` in the link did nothing. Links store a ticked box as `^` and an unticked one as `$`; `drag-e=%5E&obs-e=%5E` worked.
6. **Rewrote the draft to sound like the author.** Removing bold lead-ins, symmetrical lists and summary headings did most of it. The user then rewrote parts themselves.
7. **Hit "file modified since read" when saving,** because the user was editing at the same time. Reread it and kept their wording. After that, edits were done with small replacements that stop if the text isn't found exactly once.
8. **Listed the 2.0 changes missing from the post** by comparing commit messages with the old code, to leave out fixes for bugs that only ever existed on `refactor`.
9. **Undid `67a7f09` and `59cc148`.** Both were already pushed. Used `git reset --mixed 394f241`, so the files stayed on disk, then asked before the force push. It used `--force-with-lease` with the exact expected commit.
10. **Checked the release after "npm publish".** npm and GitHub were both checked before answering, because the two commands do very different things.
11. **Merged without switching branches:** `git fetch . refactor:master`, then `git push origin master`, guarded by checks that the tag matched and that it was a fast-forward.
12. **Waited for the deploy** with a loop on `js/version.js`, then requested 17 addresses one after another. That command was slow, and a system note asked for slow commands to be split up and run at the same time from now on.
13. **Closed amb-b1d** once the user had tried the installer, not before.
14. **Deleted `refactor`,** then found that the merge makes parts of `CLAUDE.md` and one memory out of date (see Risks).

## Key Decisions

- **Release before merge.** The home page's OFFLINE INSTALLER button builds its address from the version, so merging first would have led to a missing file.
- **Fast-forward, not a merge commit or a pull request.** `refactor` already held everything in `master`, and the user asked for merge and push. The pull request rule only showed up in GitHub's reply to the push.
- **Reset rather than revert for the two unwanted commits.** The user said "undo", and the files had to stay on disk with newer edits in one of them. Rejected: `git revert`, which would have deleted the post and conflicted with those edits.
- **Asked before force pushing,** since it rewrites a branch on GitHub. The user agreed explicitly.
- **amb-b1d stayed open until the installer was tried,** because a working download link doesn't show that the app runs.
- **The draft post's text is not in this handoff,** because handoffs are committed and the user wants the post kept out of git.
- **`CLAUDE.md` was not changed.** The outdated parts are listed under Risks with suggested text, for the user to approve.
- **The `link-version-stays-2` memory was updated.** Its reason, that no version 2 links exist in the wild, stopped being true when the site went live.

## Evidence & Data

### Commits and refs

| Ref | Commit | Meaning |
|---|---|---|
| `master`, `origin/master`, tag `2.0.0` | `5ab972e` | 2.0.0, live (before this handoff's own commit) |
| Old `master` | `9887a5e` | Last 1.3.1 site commit, with the security patch |
| `394f241` | | Last commit that changed the docs |
| `59cc148` | | Removed: draft post and screenshots, committed by mistake |
| `67a7f09` | | Removed: first handoff commit of seq 29, redone as `5ab972e` |
| tag `1.3.1` | `6447f64` | Start of branch `v1` |

### Live checks after the merge

| Address | Result |
|---|---|
| `/`, `/mechanism.html`, `/mechanism`, `/startup.html`, `/drivetrain.html` | 200 |
| `/planetary.html`, `/projectile.html`, `/beam_bend.html`, `/lead_screw.html`, `/pneumatics.html` | 200 |
| `/chain_belt.html`, `/gearbox_options.html`, `/reduction_swap.html` | 200 |
| `/docs/all_docs.pdf`, `/js/ui/mechanism.js` | 200 |
| `/motor_curves.html` | 301 to `/` |
| `https://v1.ambcalc.com` | 200 |
| Installer download | 200, `application/octet-stream` |

### Installer

| Item | Value |
|---|---|
| Size on GitHub | 164,505,088 bytes |
| SHA-256 of the local build | `e1ae6d27a75eac04892de829ea341c6d6a78bee85e5d79bade6c1ba9c04fcde0` |
| SHA-256 on GitHub | Not returned by `gh`, so the two were **not** compared |

### What changes for people with old links (1.3.1 to 2.0)

Collected for the post. Useful for answering "why did my number change?" on Chief Delphi.

| Page | Change |
|---|---|
| Pneumatics | Air use was about 20% too low at 60 psig, and lower still with tanks below 120 psig. Some setups go from "Enough air" to "Not enough air" |
| Pneumatics | Match is 160 s; old links without a stop time keep 150 s |
| Pneumatics | Tanks set below the system pressure stay full until the system drops to them |
| Beam Bend | Rectangular tube stiffness was about half the real value, so the bend was shown about twice too big |
| Beam Bend | Round tube used a thin-wall formula, so the bend was shown too small |
| Beam Bend | Hex weight was 25% low; carbon steel shear modulus 70 to 80 GPa (twist 12.5% lower) |
| Projectile | Air density 1.184 instead of 1.2754 kg/m³: the default shot with drag arrives at 6.14 ft, was 5.58 ft |
| Projectile | Topspin was about twice too strong; a target height of 0 was never reached; obstacle clearance now subtracts the ball's radius |
| Drivetrain | Motor model matches its specs: sprint time and recommended ratio move about 1% |
| Drivetrain | With both current limits blank, the battery sags to about 3.4 V instead of 6.35 V (default robot 1.841 s to 1.893 s) |
| Mechanism | Stable for light mechanisms at big ratios: a winch with 2 Kraken X60 at 100:1 takes 9.15 s, where it used to say never |
| Mechanism | A current limit of 0 A is refused; it used to mean no limit. Blank still does |
| Gearbox Options | Current WCP, REV and AM gears, Vex removed; max C-C limits use their own unit; exact ratios no longer dropped |
| Chain/Belt | #35 pitch 9.525 mm instead of 9.53: C-C moves about 0.01 in |
| Planetary | Exact UltraPlanetary ratios, MAXPlanetary 2:1 added, at most 3 stages (4 for UltraPlanetary) |
| Motor Curves | Page removed; its links go to the home page |

### Motor specs changed on purpose

| Motor | Old | New |
|---|---|---|
| Kraken X60 / X60 FOC free current | 2 / 2 A | 2.8 / 3.5 A |
| Kraken X44 and X44 FOC free current | 1.4 A | 3.2 A |
| Minion / Minion Adv Hall free current | 4 / 4 A | 2.2 / 2.4 A |
| Johnson free current | 0 A | 2 A |
| NEO 1.1 | 2.6 Nm, 105 A | 3.75 Nm, 150 A |
| NeveRest | 5480 rpm, 0.173 Nm, 9.8 A | 6000 rpm, 0.062 Nm, 11.5 A |

### Round tube error in the old Beam Bend page

Old stiffness divided by exact stiffness, calculated this session:

| Outer diameter | Wall | Old / exact |
|---|---|---:|
| 2 in | 1/16 in | 1.10 |
| 1 in | 1/16 in | 1.21 |
| 2 in | 1/8 in | 1.21 |
| 1 in | 1/8 in | 1.46 |
| 1/2 in | 1/16 in | 1.46 |

The real bend is larger than the old page showed by the same factor.

### Rounds of the release post

| Round | Request | Result |
|---|---|---|
| 1 | Post on the main 2.0 updates, focused on ease of use | First draft with image placeholders |
| 2 | Screenshots | Before/after Mechanism, graphs, Drivetrain |
| 3 | "don't show before" | Old page removed |
| 4 | "make it sound less like it was written by an AI" | Rewritten as plain paragraphs |
| 5 | Less on Drivetrain, more on UI | Drivetrain cut to three sentences, new UI paragraph |
| 6 | Projectile section | Added, with a screenshot of drag and an obstacle |
| 7 | One large Mechanism screenshot | Full page, 1280 x 1920 |
| 8 | Beam Bend screenshot in the intro | 24 in, 1/2 in hex, 30 lbs, bends 0.0553 in |
| 9 | Notes on the timestep and on FF/PID | Added |
| 10 | New thread instead of a reply | New opening, link to the old thread |
| 11 | "any comments?" | Review below; no reply to the offer to apply it |

Review comments the user never answered:
- The bullet "Fixed a number of minor calculation issues and bugs" undersells the Pneumatics and tube bending fixes.
- The post no longer says that old links still work, or that offline users have to download the new installer.
- "the old version" linked to the thread, right beside the v1.ambcalc.com link.
- "works the same way now" under Drivetrain is vague, and one Mechanism sentence repeats its neighbours.
- `&nbsp;` is used for spacing and should be checked in Chief Delphi's preview.

Suggested thread title: "AMB Robotics Calculator 2.0". Suggested reply in the old thread: "Version 2.0 is out! I started a new thread for it here: [link]".

## Code Analysis

- **Ticked boxes in links:** `url_query` in `src/js/ui/calculators.js` reads `^` as ticked and `$` as unticked. Anything else is set as the field's value and leaves the box alone.
- **Link title:** version 2 links start with `?2=<title>`; an empty title (`?2=&...`) works.
- **Analytics stay quiet locally:** `src/js/ui/analytics.js` returns unless the host is `ambcalc.com`, and when `navigator.webdriver` is set.
- **Mechanism timestep:** `dt` is a hidden field with the default 1 ms; the page uses at least 0.5 ms. `startup_math.js` switches to the exact solution when a step is longer than twice the settling time (`dt > 2 * tau`).
- **Drivetrain timestep:** still a visible field, under "Advanced: simulation".
- **Old Mechanism timestep:** the 1.3.1 Startup page had a visible Timestep field, 1 ms by default. In January 2025 the author told users on Chief Delphi to lower it when the graph looked erratic, so that advice no longer applies.
- **New in 2.0 and easy to forget in support answers:** Mechanism links to Gearbox Options and Planetary for the chosen ratio; Drivetrain gives feedforward and PID starting values; Planetary has PlanetaryX and Sport; Chain/Belt and Reduction Swap warn when teeth may hit or a chain has an odd number of links.
- **Version shown on the site:** `scripts/stamp_version.js` writes `src/js/version.js` from `package.json` during the Netlify build.
- **`release.js` builds from the current HEAD** and needs a clean, pushed tree and an unused tag. For 2.0.1: raise the version, run `npm run docs`, commit, push, then `npm run release`.
- **The generated release notes list old pull requests** (#2 to #7), because 2.0.0 is the first GitHub Release and there is no earlier one to compare with.

### Taking a screenshot of a page

```bash
S=<scratchpad>
mkdir -p "$S/srv/new" && cp -r src/{css,js,img,ref,pages} "$S/srv/new/"
python -m http.server 8137 --bind 127.0.0.1 --directory "$S/srv" & P=$!
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --user-data-dir="$S/prof" \
  --hide-scrollbars --window-size=1280,2400 --virtual-time-budget=15000 \
  --screenshot="$S/page.png" "http://127.0.0.1:8137/new/pages/projectile.html?2=&drag-e=%5E&obs-e=%5E"
kill $P
```

Make the window taller than the page and crop afterwards. Heights that worked: Mechanism 1920, Drivetrain 2000, Projectile 1232, Beam Bend 850.

## Files Changed

### Repo
- `.claude/handoffs/HANDOFF_amb-b1d_2.0-released-and-live_2026-12-26.md`: this file. Nothing else.

### Outside the code
- GitHub: `master` moved to `5ab972e`, `refactor` deleted. Earlier, two commits were removed from `refactor` with a force push.
- GitHub Release `2.0.0`: created by the user.
- `bd`: amb-b1d closed; memory `link-version-stays-2` updated; a memory added for this handoff.

## User Feedback & Preferences (REQUIRED — never omit)

- "should focus on the main differences and the focus on improving ux and ease of use": the point of 2.0, in the user's words.
- "make it sound less like it was written by an AI": wants plain, first person text. No bold lead-ins on every bullet, no marketing tone.
- "fewer details about drivetrain calculation, more about ui and ease of use".
- "don't show before": show the new version on its own, without comparing it with the old.
- The user edits files while the session runs. Their wording wins: reread before saving, and change only what was asked.
- They described the Motor Curve Generator as "buggy and barely used". Don't propose bringing it back.
- In the intro they wrote that ease of use "got away from me a bit in previous versions".
- The user removed the "Old links" section and the offline installer line from the post. Suggestions to put them back got no answer, so don't push it again.
- "undo commits ...": they don't want the draft post in git.
- "forget draft post. what else needs to happen?": they stopped a search for the missing file. Don't look for it unless asked.
- They answer yes/no questions about pushes directly ("yes, force push refactor", "yes, merge refactor into master and push"). Keep asking before anything that changes GitHub outside the handoff steps.
- "delete branch refactor. handoff": wants the finished branch cleaned up.
- Slow commands should be split into parts that run at the same time, without skipping any checks.

## Where We're Going

1. **Open old saved links on the live site:** at least one Ratio, one Startup and one Drivetrain link. This was suggested to the user twice, with no word that it was done.
2. **Add the SmartScreen note to the 2.0.0 release notes** (commands in Quick Start). It changes a public page, so ask first. It could also replace the generated list of old pull requests.
3. **Update `CLAUDE.md` for life after the merge** (see Risks). Ask first.
4. **Post on Chief Delphi:** the user's own step, in a new thread, with a short reply in the old one.
5. **Handle bug reports.** The post invites them, so expect some before the season. File a bead for each, and follow the saved-link checklist, now with 2.0 links in use.

## Risks & Blockers

- **Every push to `master` now deploys to ambcalc.com.** There is no separate working branch anymore. Use a branch for real work; Netlify builds a preview for it.
- **Version 2 links are in use from 2026-12-26.** Changing a default, a field id or an option value now changes the meaning of real version 2 links. `CLAUDE.md` step 1 (raise `LINK_VERSION`, keep the previous defaults) applies from now on.
- **`CLAUDE.md` step 4 compares with the wrong version.** It says `git worktree add <dir>/old master`, and `master` is now 2.0. To compare with the last release, use tag `2.0.0`; for links from the old site, use tag `1.3.1`. Its line about "Old pages (`master`, before the refactor)" has the same problem.
- **Pushes to `master` bypass the pull request rule.** The handoff steps in `CLAUDE.md` push straight to the current branch, so every handoff on `master` does this and also starts a deploy.
- **If 2.0 has a serious problem,** republish the previous deploy on Netlify's Deploys page. The old site also stays at v1.ambcalc.com.

## Open Questions

- Do old saved links open correctly on the live site? Compared locally up to 2026-12-25 (seq 26); not checked on the live site.
- Should work continue directly on `master`, or on a new branch with previews?
- Should the pull request rule on `master` stay as it is, apply to the user too, or go?
- Should the remaining defaults in the Pneumatics, Reduction Swap, Chain/Belt and Gearbox Options docs go too? (Carried over.)
- Did the user mean to remove the arrival angle formula and the "no answer" sentence from `projectile.tex`? (Carried over.)
- Has the user looked at the phone and print layouts from seq 24? (Carried over.)
- Should picking a mechanism after METRIC fill its defaults in metric? (Carried over.)

## Quick Start for Next Session

```bash
# Restore context
bd list --status=open          # nothing open at the time of writing
bd memories release

# Key files to read first
CLAUDE.md                      # saved-link rules; see Risks for the outdated parts
src/js/ui/calculators.js       # links, LINK_VERSION, shared input checks
scripts/release.js             # for a 2.0.1
test/link_compat.js            # usage at the top of the file

# Verify current state
git fetch; git status -sb; git log --oneline -4
for t in test/*.test.js; do (node "$t" >/dev/null 2>&1 || echo "FAIL $t") & done; wait
curl -s https://ambcalc.com/js/version.js | grep AMB_VERSION
gh release view 2.0.0 --json publishedAt,assets

# SmartScreen note for the release (ask first)
S=<scratchpad>
{ printf '%s\n\n' '**Installing:** Windows may show "Windows protected your PC" because this installer isn'"'"'t signed. Click **More info**, then **Run anyway**. If your school computer blocks it, use [ambcalc.com](https://ambcalc.com) instead.'
  gh release view 2.0.0 --json body -q .body; } > "$S/notes.md"
gh release edit 2.0.0 --notes-file "$S/notes.md"

# Next action
# Ask the user for a few old saved links (Ratio, Startup, Drivetrain) and open them on ambcalc.com.
# Then offer the CLAUDE.md update and the SmartScreen note.
```

## Session Closed
**Closed at:** 2026-12-26
**Commit:** the `session: 2.0-released-and-live` commit that includes this note
**Session status:** Handed off to next session
