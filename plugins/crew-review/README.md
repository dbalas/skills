# crew-review

<sub>Part of [dbalas-skills](../../README.md).</sub>

One exhaustive review of your branch before the PR, done by a crew of agents. It sees whether you changed frontend, backend or both, launches only the reviewers that apply, checks every finding against the code, fixes what is clear and asks you about the rest. One pass, no endless loop of reviews and fixes.

## Use

```
/crew-review
/crew-review only report
/crew-review only security and bugs
/crew-review src/billing, report as a table
/crew-recheck
```

Both run only when you type their command. `crew-review` takes the branch against its base plus your uncommitted work, unless you name a PR, a path or the whole app. The report is a short chat message, or whatever format you ask for.

## The crew

| Reviewer | Frontend | Backend |
|---|---|---|
| Experience: UX, UI, accessibility, on the running app when it can start | ✓ | |
| Code: architecture and optimization, database included | ✓ | ✓ |
| Performance, database included | ✓ | ✓ |
| Tests | shared | shared |
| Bugs and regressions | shared | shared |
| Security | shared | shared |

Up to 6 agents for frontend, 5 for backend and 8 for both, on your session's model. Very large branches use more, and it asks before going over 16. The shared ones see both sides, so they also check that frontend and backend fit together. Agents without subagents run the same reviewers one after another.

## Why one pass is enough

1. **Map first.** It lists every changed file and everything that uses it before reviewing.
2. **Coverage is mandatory.** Each reviewer accounts for every file and checklist point, with no limit on findings, then reads the change again from the user's side. Gaps go back to be reviewed. Large branches are split so that every file is read in full.
3. **Every finding is verified** in the code, then searched for in the rest of the change.
4. **All the fixes go in together**, with tests for the bugs, then one final run of tests, lint and types and a read of the fixes.

No review can promise that nothing is left, so the report says what was not reviewed. For a second opinion, `/crew-recheck` sends two or three fresh agents to check the fixes and look for blind spots from another angle. Run it in the same session: it takes the first review from the conversation.

## What it will not do on its own

Commit, push or comment on a PR. Touch stored data or migrations, public APIs, dependencies, design or product behaviour, or do a large refactor, without asking you first.

## Undo

Nothing is committed, and your own uncommitted work stays as it was. The report ends with a command that removes only the fixes, checked beforehand to give back exactly the code you had. The patch is in a temporary folder, so the system will delete it sooner or later.

## Install

| Agent | Command |
|---|---|
| Claude Code | `/plugin marketplace add dbalas/dbalas-skills`, then `/plugin install crew-review@dbalas-skills` |
| Codex | `codex plugin marketplace add dbalas/dbalas-skills`, then `codex plugin add crew-review@dbalas-skills` |
| Gemini CLI | `gemini extensions install https://github.com/dbalas/dbalas-skills` (installs every skill of the repo) |
| Other agents | `npx skills add dbalas/dbalas-skills --skill crew-review --skill crew-recheck` |

Nothing else to install. Node 18 or newer adds the undo command. To review screens it uses the browser or simulator tools your agent already has.

The checklists are in [references](skills/crew-review/references).

## Develop

```bash
npm test
```
