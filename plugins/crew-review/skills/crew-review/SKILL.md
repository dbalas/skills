---
name: crew-review
description: One exhaustive multi-agent review of a branch before the PR - detects frontend and backend changes, runs the reviewers that apply (UX, UI, accessibility, architecture, optimization, performance, tests, bugs, regressions, security), verifies every finding and fixes the clear ones. Use only when the user runs /crew-review.
disable-model-invocation: true
license: MIT
argument-hint: "[PR, path or whole app] [only report] [only security, bugs…] [report format]"
---

# crew-review

One pass that looks at everything, fixes what is clear and ends. Reviews usually find new problems the second time because reviewers stopped at the first few, nobody tracked what was left unread, or the fixes broke something. Every step below exists to prevent one of those. Do all the finding before any fixing, and never start a second round: that is `crew-recheck`, and only the user runs it.

`$SKILL` = this file's directory. You are the coordinator. The user's prompt wins over any default here: scope, steps to skip, report format, language.

## 1. Scope

- **Default:** the branch against its base, plus staged, unstaged and untracked files. Base = the open PR's base, else the remote's default branch, from the merge base. On the default branch itself: unpushed commits plus uncommitted files.
- **If the user names a PR, commit range, path or the whole app:** exactly that. A path or the whole app has no diff: the reviewers read the files, and the briefing says to report any problem in them. Never switch branches over uncommitted work; if the code to review is not checked out, review it from git and report without fixing, or ask.
- **What counts as a finding:** a problem this change causes, exposes or makes worse.
- Nothing to review: say so and stop. Without git, ask for a path and skip the snapshots.

Then, from the repo:

```bash
node $SKILL/scripts/snapshot.mjs start <base> [parent-folder]
```

`<base>` is the base branch or commit; for a path or the whole app, `HEAD`. It saves the code as it is now, untracked files included, without touching the user's index or files, and answers with the working `folder` (outside the repo; pass your session's scratch folder as parent if you have one), the changed `files`, `changedLines` and the files with `uncommitted` work. The whole change is in `<folder>/change.diff`. Write every path out in full: shell variables do not survive between commands and may be blocked.

If the script cannot run, get the diff from git yourself and continue without an undo command. Never build that patch by another route: a wrong one can delete the user's files.

## 2. Map

Build this before launching anyone. It is what makes the review exhaustive.

1. **Intent:** what the change is meant to do, from the conversation, commits, PR or ticket. One or two sentences.
2. **Files:** every changed file, with its side: `front` (UI in web, mobile, desktop or any other client), `back` (servers, APIs, jobs, database, infrastructure) or `both` (shared types, contracts, config, a server-rendered page). Judge by what the code does, not by its folder. Deleted and renamed files count. Leave out lockfiles, generated files and vendored code, and say so.
3. **Reach:** for every changed or removed function, component, type, endpoint, event, table, column, config key or style token: who uses it. Search for each one, including uses by string (routes, reflection, SQL, translation keys). These callers are part of the review.
4. **Rules:** the project's own (`AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING`, design docs, lint config) and how neighbouring code does the same thing.
5. **Baseline:** start the project's tests, linter, type check and build now, in the background if you can, so they run while the crew reviews. In a monorepo, those of the affected packages. Keep the failures that were already there. Local and test environments only. Never against a shared, staging or production database.
6. **Running app and screens** (only if something visible changed): find how to start it and start it, unless it is already running. Then capture every changed screen, and each state the change adds (empty, error, open dialog, long content), with test data. Write the jobs to `<folder>/jobs.json` and run:

   ```bash
   node $SKILL/scripts/snapshot.mjs shots <folder> <folder>/jobs.json
   ```
   ```json
   [{ "name": "orders", "url": "http://localhost:3000/orders" },
    { "name": "orders-long-search", "url": "http://localhost:3000/orders", "actions": [{ "type": ["#q", "a very long search text"] }, { "wait": 400 }] }]
   ```

   Each job gives a phone and a desktop image in `<folder>/shots/`, taken with the installed Chrome, Edge or Chromium (Node 22+ for full pages and actions). Other fields: `w` and `h` for one size only, `scheme` (`light`, `dark`), `selector`, `fullPage`, `wait`, and the actions `click`, `hover`, `type`, `press`, `scroll`, `wait`. For pages behind a sign-in, native apps and anything else the script cannot reach, use your own browser or simulator tools and save the images there. Sign in only with the project's test credentials. Look at every image yourself. If the app cannot run or nothing can capture it, the experience group reviews from code and the report says so.

Write the intent, files with their side, reach list, rules, scope and app URL to `<folder>/briefing.md`. Then tell the user in one or two lines what you are about to review, on which sides, with which groups, and what you skip. Do not wait for an answer.

## 3. Launch the crew

| Group | Run it when | Checklist |
|---|---|---|
| Experience: UX, UI, accessibility | something the user sees or operates changed | `references/frontend.md`, part E |
| Front code: architecture, optimization | front code changed | `references/frontend.md`, part C |
| Front performance | front code changed | `references/frontend.md`, part P |
| Back code: code and database architecture, optimization | back code or schema changed | `references/backend.md`, part C |
| Back performance: code and database | back code or schema changed | `references/backend.md`, part P |
| Tests | any behaviour changed | `references/shared.md`, part T |
| Bugs and regressions | always | `references/shared.md`, part B |
| Security | any executable code, dependency or config changed | `references/shared.md`, part S |

Front and back changes together share the last three groups: one agent each sees both sides, so it also checks that they fit (contracts, errors, deploy order).

Launch one real subagent per group that applies, all at once, on the session's own model, however small the change. Only if your agent has no subagents, do the groups yourself one after another, finishing the coverage table of each before starting the next, and say so in the report. Skipped groups go in the report with the reason.

Keep each prompt short and let the reviewer read the rest. Give it its group, the files assigned to it, and the absolute paths of `references/reviewer.md` (its instructions and the format to return), its checklist and part, `briefing.md` and `change.diff`. If subagents cannot read those paths, paste the contents.

**Large changes.** A reviewer that cannot read its files in full misses things. Over about 3,000 changed lines (`changedLines`), or when the files of one group are too long to read whole, split the change by feature into slices under that size, with one reviewer per group and slice. Each reviewer gets the files of its slice and reads only their part of `change.diff`. A file that links two slices goes to both. If that makes more than 16 reviewers, tell the user how many and ask before launching. Many small files need no split.

The Experience reviewer also gets the paths of the images in `<folder>/shots/`, and the app's URL if it has browser tools of its own.

Reviewers report back on their own: do not poll them or schedule a wake-up.

## 4. Close the gaps

Merge the coverage tables and compare them with the map. A gap is a file with no row, a checklist point not accounted for, a `NOT CHECKED`, a row that does not say what was traced, an unread caller, or an "Others" note nobody took.

Send all the gaps back in one go, each to its group's reviewer (or a new one with the same brief). What is still open after that you check yourself or list in the report as not reviewed, with the reason. Never drop a gap silently.

## 5. Verify

List every finding from every reviewer in `<folder>/findings.md`, one line each starting with `- `, so none gets lost on the way to the report. Then do this yourself, for each one, before touching code:

1. Open the code and try to prove the finding wrong: a guard upstream, a framework guarantee, a caller that never passes that value, a deliberate decision in the docs or history. Discard it if it does not hold, and keep the reason in one line.
2. Merge the ones that share a root cause.
3. For each confirmed one, search the whole change for the same pattern. Add what turns up.
4. Check the fix: does it solve the cause, in the right place, without breaking a caller from the reach list? Do two fixes contradict each other?
5. Put its outcome as the first word of its line: `- fix · …`, `- ask · …` or `- discarded · …`, with the reason. Low severity is not a reason to leave one out, and a merged duplicate is one line.

## 6. Fix, all at once

Check each finding's `clear` or `ask` yourself; when in doubt, it is `ask`.

**`clear`: do it without asking.** One evident solution, contained, and consistent with how the project already does it.

**`ask`: leave it alone and put it to the user.** Migrations or anything that touches stored data, public APIs or contracts others use, new or upgraded dependencies, changes to design, copy or product behaviour, deleting something that may be in use, large refactors, or two reasonable solutions.

- If the user only wants a report, run `snapshot.mjs close <folder>`: it counts the findings and deletes the working folder. Stop the app if you started it and skip to step 8.
- Wait for the baseline to finish before the first edit, then run `snapshot.mjs refresh <folder>`. If it lists files, the user kept working: check that the findings in them still hold.
- Order the fixes by dependency and apply them in one go, at the root cause, as the smallest change that fully solves the problem. Follow the project's style. No extra improvements.
- Write the tests that matter: one for each bug you fixed, which must fail without the fix, and the missing ones for new logic. To see it fail, run `snapshot.mjs original <folder>`: it makes a copy of the code from before your fixes, with the project's installed dependencies linked. Copy your new test files into it and run them there with a time limit (broken code can hang instead of failing), never by swapping files in the working tree. If they cannot run in the copy, say in the report that the test was not seen failing. Use the project's test tools. If it has none, do not set any up: it goes to `ask`.
- The user may have uncommitted work in the same files. To undo a fix, reverse your own edit. Never use `git checkout`, `restore`, `reset`, `stash` or `clean`.

## 7. Final check, once

1. Run the same commands as the baseline. Any new failure is yours to fix.
2. Read the diff of your fixes once, from start to end, with the callers of what you touched. For visual fixes, capture the screens again and look at them.
3. If a fix broke something, correct it. If that is not immediate, undo it and report the finding as pending.
4. Run `snapshot.mjs fixes <folder>`. It refuses while a line of `findings.md` has no outcome. Then it counts the findings, saves your changes as a patch inside the repo's `.git` folder, proves that undoing it gives back the code from before, deletes the working files and answers with the counts and the `undo` command.

Then stop. Do not relaunch reviewers. Do not commit, push or comment on a PR unless the user asked. Stop the app if you started it.

## 8. Report

In the format the user asked for. If they asked for none, a short message in the chat, in their language:

- **The count first**, as the script gave it: findings = fixed + waiting for the user + discarded.
- **Fixed:** one line each, most severe first: what was wrong and where. Group the minor ones.
- **Your call:** the `ask` findings, each with the problem, your recommendation and what it affects.
- **Not reviewed:** groups skipped, gaps, the app not running, checks that could not run, failures that were there before. Leave it out if there is nothing.
- **Checks:** tests, lint, types and build, as they really ended.
- **To undo:** the files you changed, marking those that already had the user's uncommitted work, and the `undo` command exactly as the script gave it, which removes only your fixes. No command from the script: leave it out.

Each line says what happens to the user or the product, not only to the code. List the discarded ones only if asked. Then ask for the decisions in "Your call" all together, with the interactive question tool if there is one. The first choice applies all your recommendations at once. Apply what the user accepts with steps 6 and 7, starting with `refresh`. That batch gets its own undo command, to run before the first one.
