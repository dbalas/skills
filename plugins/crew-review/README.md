# crew-review

<sub>Part of [dbalas-skills](../../README.md).</sub>

One exhaustive review of your branch before the PR, done by a crew of agents. It sees whether you changed frontend, backend or both, launches only the reviewers that apply, checks every finding against the code, fixes what is clear and asks you about the rest. One pass, no endless loop of reviews and fixes.

The plugin has two skills: `crew-review`, the review, and `crew-recheck`, an optional second look.

## Use

```text
/crew-review
/crew-review only report
/crew-review only security and bugs
/crew-review src/billing, report as a table
/crew-recheck
```

Both run only when you type their command, never on their own.

- **What it reviews:** the branch against its base, plus your uncommitted and untracked files. Name a PR, a commit range, a path or the whole app to review that instead.
- **What you can ask for:** only a report (no fixes), only some topics, or a report format. Whatever you write wins over the defaults.
- **What you get:** a short message in your language with what it fixed, what needs your decision, what it could not review, how the checks ended and the command to undo its fixes.

## What happens

1. **Map.** It lists every changed file, marks it as frontend, backend or both, and finds everything that uses what you changed. Tests, linter, type check and build start in the background.
2. **Screens.** If something visible changed, it starts the app and takes real screenshots of the changed screens and states, at phone and desktop size.
3. **Crew.** It launches the reviewers that apply, all at once, and tells you what it is about to review.
4. **Coverage.** Each reviewer must account for every file and every point of its checklist. What nobody covered goes back to be reviewed.
5. **Verification.** It tries to prove each finding wrong in the code, drops the ones that do not hold, and searches the rest of the change for the same problem.
6. **Fixes.** It applies the clear ones in one go, with a test for each bug, and checks that the test fails on the code from before the fix.
7. **Final check.** Tests, linter, types and build run again, and it reads its own fixes once. Then it stops.

## The crew

| Reviewer | Frontend | Backend |
|---|---|---|
| Experience: UX, UI and accessibility, on real screenshots | ✓ | |
| Code: architecture and optimization, database included | ✓ | ✓ |
| Performance, database included | ✓ | ✓ |
| Tests | shared | shared |
| Bugs and regressions | shared | shared |
| Security | shared | shared |

- Up to 6 agents for frontend, 5 for backend and 8 for both, on your session's model. Reviewers the change does not need are skipped, and the report says which.
- The shared reviewers see both sides, so they also check that frontend and backend fit together: contracts, errors, validation and deploy order.
- A large branch (over about 3,000 changed lines) is split by feature so that every file is read in full. It asks before launching more than 16 reviewers.
- Agents without subagents run the same reviewers one after another.

The checklists are in [references](skills/crew-review/references): [frontend](skills/crew-review/references/frontend.md), [backend](skills/crew-review/references/backend.md) and [tests, bugs and security](skills/crew-review/references/shared.md).

## The report

```text
14 findings: 9 fixed, 3 for you to decide, 2 discarded.

Fixed
- Search could return other users' orders (src/orders.js). The text went straight into the SQL.
- Cancelled orders never showed as cancelled (public/app.js). The page read a field the API does not send.
- …

Your call
1. Migration 002 erases the notes of every open order. I recommend deleting line 3.
2. …

Not reviewed: the settings page needs a real sign-in, so it was reviewed from code.
Checks: tests 12 of 12, lint and types clean.
To undo: git -C "/path/to/repo" apply -R "/path/to/repo/.git/crew-review/fixes-20261218T131900.patch"
```

Every finding ends as fixed, yours to decide or discarded, and the counts add up. The decisions are asked together, and the first choice applies all the recommendations.

## What it will not do on its own

- Commit, push or comment on a PR.
- Touch stored data or migrations, public APIs, dependencies, design, copy or product behaviour, or do a large refactor. Those are put to you first.
- Start a second round of reviews.

## Undo

Nothing is committed, and your own uncommitted work stays as it was. The report ends with a command that removes only the fixes. Before offering it, the script checks that it gives back exactly the code you had. The patches are kept inside the repo's `.git` folder (the last 20), so they survive a restart and are never committed. If you accept decisions later, that batch gets its own command; undo the latest first.

## crew-recheck

No review can promise that nothing is left, which is why the report says what was not reviewed. For a second opinion, `/crew-recheck` sends two or three fresh agents that work differently from the first crew: one checks the fixes, one follows what users and attackers can do with the change, one looks at the result on screen and under load. It does not repeat what was already fixed or decided, and it also runs once.

Run it in the same session as `/crew-review`, since it takes the first review from the conversation. In a new session it still works, as a smaller independent review.

## Install

| Agent | Command |
|---|---|
| Claude Code | `/plugin marketplace add dbalas/dbalas-skills`, then `/plugin install crew-review@dbalas-skills` |
| Codex | `codex plugin marketplace add dbalas/dbalas-skills`, then `codex plugin add crew-review@dbalas-skills` |
| Gemini CLI | `gemini extensions install https://github.com/dbalas/dbalas-skills` (installs every skill of the repo) |
| Other agents | `npx skills add dbalas/dbalas-skills --skill crew-review --skill crew-recheck` |

## Requirements

- **Git.** Without it there is no diff to review and no undo command; it asks for a path instead.
- **Node 18 or newer** for the undo command and the screenshots. Node 22 or newer adds full-page screenshots and screenshots after clicks or typing.
- **Chrome, Edge or Chromium** for the screenshots. Set `CREW_REVIEW_CHROME` if yours is in an unusual place.

Without Node or a browser the review still runs: screens are judged from the code, and the report says so. Pages behind a sign-in and native apps are captured with the browser or simulator tools your agent already has.

## Scripts

`skills/crew-review/scripts/snapshot.mjs`, zero dependencies; the agent runs it. It never touches your index or your files.

| Command | What it does |
|---|---|
| `start <base> [folder]` | Records the code as it is now, untracked files included, and writes the full diff to a working folder outside the repo. |
| `shots <folder> <jobs.json>` | Screenshots of the running app, at phone and desktop size unless a job gives its own. |
| `refresh <folder>` | Records the code again right before fixing and lists what you changed meanwhile. |
| `original <folder>` | A copy of the code from before the fixes, with the project's installed dependencies linked, to see a new test fail. |
| `fixes <folder>` | Counts the findings, saves the fixes as a patch, checks that undoing it restores the code, and prints the undo command. |
| `close <folder>` | For a report without fixes: counts the findings and deletes the working folder. |

## Develop

```bash
npm test
```
