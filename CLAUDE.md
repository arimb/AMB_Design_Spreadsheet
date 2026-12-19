# Project Instructions for AI Agents

This file provides instructions and context for AI coding agents working on this project.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:cdcea925 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for durable project facts — not per-tool memory files, which fragment across accounts; keep per-operator preferences in your harness's own memory

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->


## Handoff — always the full sequence

When a handoff is asked for (`/handoff` or "hand off"), the user has authorized all of these, in this order:
1. **Commit** the session's work (`git add -A && git commit`, the message names any deliberate calculation change).
2. **Push** the branch (`git push`).
3. **Dolt push** the beads (`bd dolt push`).
4. **Handoff**: write it with the `/handoff` skill into `.claude/handoffs/`.
5. **Close**: append the "Session Closed" note to the handoff, then commit (`session: <slug> [<bead ids>]`) and push it.

If a step fails, stop and report the exact command and error; don't skip ahead.

## Saved links (URL parameters) — check on every change

Calculator pages save their state in the URL, and people keep those links (team docs, Chief Delphi posts). A saved link must open with **exactly the same inputs and the same results** as when it was saved. The only allowed difference is a calculation error that was fixed on purpose, and then it must be named in the commit message.

How links work (`src/js/ui/calculators.js`):
- A link stores **only the fields the student changed**. Everything else means "the default of the day the link was saved". So changing a default changes what every older link means.
- The link's version is the key holding the page title: current pages write `?2=Title&...` (`LINK_VERSION`, currently `2`). Pre-refactor pages wrote `?=Title&...` (version 1, `isLegacyLink`); for those each page restores that era's defaults for fields the link doesn't list, and writes them back into the link. `linkVersion` gives the number for any future version.
- Old links skipped blank values (`ilim=` showed the default); version 2 links load blanks as blank.
- Old pages (`master`, before the refactor): `mechanism.html` (old Ratio page), `startup.html` (now redirects to `mechanism.html#startup`), `drivetrain.html`. Their legacy handling lives in `src/js/ui/mechanism.js`, `src/js/math/mechanism_legacy.js` (replays old "solve the ratio from a speed/current/load/voltage" links in order) and `src/js/ui/drivetrain.js`.

Before committing any change to a calculator page, check:
1. **Changed a default value?** Old links depend on it. Add the previous default to that page's legacy defaults for links of the older version (and bump `LINK_VERSION`, keyed on `linkVersion`, if version 2 links would change meaning).
2. **Renamed or removed a field id, or changed a select's option values or a unit factor?** Map the old id/value to the new one when loading (keep a hidden option if needed, as `drivetrain.html` does for `Stop After`).
3. **Changed how a field is used in a calculation?** Old links must still compute the same, except for a deliberately fixed error.
4. **Run the link check** and explain every difference it reports:
   - `node test/<name>.test.js` for every file in `test/` (includes `mechanism_legacy.test.js`, checked against the old page).
   - Browser comparison against the last release: `git worktree add <dir>/old master`, junction or symlink this working tree as `<dir>/new`, serve `<dir>` (`python -m http.server 8124 --directory <dir>`), open it and run `test/link_compat.js` (usage at the top of the file) for mechanism, startup and drivetrain. Every field of the old page is changed in turn and loaded into both versions; any field whose loaded value differs is listed.

## Build & Test

_Add your build and test commands here_

```bash
# Example:
# npm install
# npm test
```

## Architecture Overview

Static site, no build. `src/` is the Netlify publish folder: `pages/*.html`, `css/`, `js/math/` (pure calculations, `require`d by `test/`), `js/ui/` (page scripts), `js/lib/` (vendor), `img/`, `ref/` (JSON data), `docs/` (PDFs + .tex), `archive/`. Pages use `../` paths. `netlify.toml` rewrites keep the public URLs at the site root (`/mechanism.html`, `/mechanism`); locally open `/src/pages/<page>.html`.

## Conventions & Patterns

_Add your project-specific conventions here_
