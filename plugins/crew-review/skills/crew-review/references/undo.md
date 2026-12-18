# Undo command

A command that removes only your fixes and leaves the user's own uncommitted work as it was. It is built from two snapshots kept in a shadow repository, so the user's repository, index and files are never touched.

Run these commands exactly, with every path written out in full and quoted. If one of them fails, or the proof in step 3 does not hold, give no undo command and list the files you changed instead. Never build the patch any other way (`git diff --no-index`, copies of files, the user's index or stash): a wrong patch deletes the user's work when it is applied.

- `<root>`: the repository root.
- `<shadow>`: a new folder inside your working folder, outside the repo.
- `<patch>`: `<root>/.git/crew-review/fixes-<date>-<time>.patch`. Create that folder first (in a linked worktree, `git rev-parse --git-path crew-review` gives it). If you cannot write there, use a folder outside the repo, and if that folder is temporary, tell the user in the report to copy the patch if they want to keep the undo.

## 1. Right before your first edit

```bash
git init --quiet --bare "<shadow>"
git --git-dir="<shadow>" --work-tree="<root>" add -A
git --git-dir="<shadow>" --work-tree="<root>" write-tree
```

The last command prints `<before>`. Keep it.

## 2. After the final check

```bash
git --git-dir="<shadow>" --work-tree="<root>" add -A
git --git-dir="<shadow>" --work-tree="<root>" write-tree
```

It prints `<after>`. Then:

```bash
git --git-dir="<shadow>" diff --binary --full-index --no-renames --no-ext-diff --no-textconv --src-prefix=a/ --dst-prefix=b/ --output="<patch>" <before> <after>
```

## 3. Proof

```bash
git --git-dir="<shadow>" diff --no-renames --name-only <before> <after>
git --git-dir="<shadow>" read-tree <after>
git --git-dir="<shadow>" apply -R --cached --whitespace=nowarn "<patch>"
git --git-dir="<shadow>" write-tree
git -C "<root>" apply -R --check --whitespace=nowarn "<patch>"
```

All three must hold:

- The first command lists exactly the files you edited, created or deleted, as paths inside the repo. A file you did not touch means the user changed it meanwhile: no undo command.
- `write-tree` prints `<before>`: undoing the patch gives back the code from before your fixes.
- The last command prints nothing: the patch applies in reverse to the files as they are now.

## 4. The command for the report

```bash
git -C "<root>" apply -R --whitespace=nowarn "<patch>"
```

A later batch of fixes (decisions the user accepts afterwards) repeats steps 1 to 4 with a new `<shadow>` and gets its own command, to run before the earlier one. Fixes inside a submodule are not covered: say so.

## The code from before, to see a test fail

```bash
git --git-dir="<shadow>" --work-tree="<original>" checkout-index -a
```

Run it right after step 1, with `<original>` a new empty folder in your working folder. Link or install the dependencies the tests need there, copy your new test files into it and run them there.
