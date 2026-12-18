# review-it

<sub>Part of [dbalas-skills](../../README.md).</sub>

One exhaustive review of your branch before the PR, done by a team of agents. It sees whether you changed frontend, backend or both, launches only the reviewers that apply, checks every finding against the code, fixes what is clear and asks you about the rest. One pass, no endless loop of reviews and fixes.

It is one skill: the first `/review-it` is the review, and running it again on the same change is an optional second look.

## Use

```text
/review-it
/review-it only report
/review-it only security and bugs
/review-it src/billing, report as a table
/review-it            # again, in the same session: the second look
```

Both run only when you type their command, never on their own.

- **What it reviews:** the branch against its base, plus your uncommitted and untracked files. Name a PR, a commit range, a path or the whole app to review that instead.
- **What you can ask for:** only a report (no fixes), only some topics, or a report format. Whatever you write wins over the defaults.
- **What you get:** a short message in your language with what it fixed, what needs your decision, what it could not review, how the checks ended and the command to undo its fixes.

## What happens

1. **Map.** It lists every changed file, marks it as frontend, backend or both, and finds everything that uses what you changed. Tests, linter, type check and build start in the background.
2. **Screens.** If something visible changed, it starts the app and captures the changed screens and states with the agent's browser or simulator tools, at phone and desktop size.
3. **Reviewers.** It launches the reviewers that apply, all at once, and tells you what it is about to review.
4. **Coverage.** Each reviewer must account for every file and every point of its checklist. What nobody covered goes back to be reviewed.
5. **Verification.** It tries to prove each finding wrong in the code, drops the ones that do not hold, and searches the rest of the change for the same problem.
6. **Fixes.** It applies the clear ones in one go, with a test for each bug, and checks that the test fails on the code from before the fix.
7. **Final check.** Tests, linter, types and build run again, and it reads its own fixes once. Then it stops.

## The reviewers

| Reviewer | Frontend | Backend |
|---|---|---|
| Experience: UX, UI and accessibility, on the running app's screens | ✓ | |
| Code: architecture and optimization, database included | ✓ | ✓ |
| Performance, database included | ✓ | ✓ |
| Tests | shared | shared |
| Bugs and regressions | shared | shared |
| Security | shared | shared |

- Up to 6 agents for frontend, 5 for backend and 8 for both, on your session's model. Reviewers the change does not need are skipped, and the report says which.
- The shared reviewers see both sides, so they also check that frontend and backend fit together: contracts, errors, validation and deploy order.
- A large branch (over about 3,000 changed lines) is split by feature so that every file is read in full. It asks before launching more than 16 reviewers.
- Agents without subagents run the same reviewers one after another.

The checklists are in [references](skills/review-it/references): [frontend](skills/review-it/references/frontend.md), [backend](skills/review-it/references/backend.md) and [tests, bugs and security](skills/review-it/references/shared.md).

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
To undo: git -C "/path/to/repo" apply -R "/path/to/repo/.git/review-it/fixes-20261218T131900.patch"
```

Every finding ends as fixed, yours to decide or discarded, and the counts add up. The decisions are asked together, and the first choice applies all the recommendations.

## What it will not do on its own

- Commit, push or comment on a PR.
- Touch stored data or migrations, public APIs, dependencies, design, copy or product behaviour, or do a large refactor. Those are put to you first.
- Start a second round of reviews.

## Undo

Nothing is committed, and your own uncommitted work stays as it was. The report ends with a command that removes only the fixes. The agent builds it with git from two snapshots kept outside your repository, and must prove that it gives back exactly the code you had before offering it; if the proof fails, the report lists the changed files instead. The patches are kept inside the repo's `.git` folder, so they survive a restart and are never committed. If you accept decisions later, that batch gets its own command; undo the latest first.

## The second look

No review can promise that nothing is left, which is why the report says what was not reviewed. For a second opinion, running `/review-it` again sends two or three fresh agents that work differently from the first reviewers: one checks the fixes, one follows what users and attackers can do with the change, one looks at the result on screen and under load. It does not repeat what was already fixed or decided, and it also runs once.

It has to be the same session, since it takes the first review from the conversation. In a new session `/review-it` is a full review again, unless you ask for a "second look".

## Install

| Agent | Command |
|---|---|
| Claude Code | `/plugin marketplace add dbalas/dbalas-skills`, then `/plugin install review-it@dbalas-skills` |
| Codex | `codex plugin marketplace add dbalas/dbalas-skills`, then `codex plugin add review-it@dbalas-skills` |
| Gemini CLI | `gemini extensions install https://github.com/dbalas/dbalas-skills` (installs every skill of the repo) |
| Other agents | `npx skills add dbalas/dbalas-skills --skill review-it` |

## Requirements

- **Git.** Without it there is no diff to review and no undo command; it asks for a path instead.
- **Browser or simulator tools in your agent**, to capture the screens. Without them the review still runs: screens are judged from the code, and the report says so.

No scripts and nothing to install: the skills are instructions and checklists. The agent reads the change, captures the screens and builds the undo command with its own tools.

## Develop

```bash
npm test
```
