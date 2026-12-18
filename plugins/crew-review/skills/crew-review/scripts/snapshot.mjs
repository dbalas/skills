#!/usr/bin/env node
// Snapshots the working tree (untracked files included) without touching the user's index or files,
// and turns the fixes of a review into a patch that is proven to undo only them.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const USAGE = `node snapshot.mjs start <base> [parent-folder]   make a working folder; write change.diff (merge base of <base> to now)
node snapshot.mjs refresh <folder>                take the "before" again, right before fixing; lists what changed meanwhile
node snapshot.mjs original <folder>               copy the "before" code into <folder>/original
node snapshot.mjs fixes <folder>                  write and verify the undo patch, delete the working files`;

const [cmd, arg, parent] = process.argv.slice(2);
const git = (cwd, args, index) => execFileSync('git', args, {
  cwd, encoding: 'utf8', maxBuffer: 2 ** 30, stdio: ['ignore', 'pipe', 'pipe'],
  env: index ? { ...process.env, GIT_INDEX_FILE: index } : process.env,
});
const lines = (s) => s.split('\0').filter(Boolean);
const changed = (root, a, b) => lines(git(root, ['diff', '--no-renames', '--name-only', '-z', a, b]));
const patch = (root, a, b, file) => git(root, ['diff', '--binary', '--full-index', '--no-renames', '--no-ext-diff', '--no-textconv', '--no-color', '--src-prefix=a/', '--dst-prefix=b/', `--output=${file}`, a, b]);

function snapshot(root, folder) {
  const index = join(folder, 'index');
  const real = resolve(root, git(root, ['rev-parse', '--git-path', 'index']).trim());
  if (fs.existsSync(real)) fs.copyFileSync(real, index);
  git(root, ['add', '-A'], index);
  return git(root, ['write-tree'], index).trim();
}

function run() {
  if (cmd === 'start' && arg) {
    const root = git(process.cwd(), ['rev-parse', '--show-toplevel']).trim();
    const base = git(root, ['merge-base', arg, 'HEAD']).trim();
    const folder = fs.mkdtempSync(join(resolve(parent ?? tmpdir()), 'crew-review-'));
    const before = snapshot(root, folder);
    patch(root, base, before, join(folder, 'change.diff'));
    fs.writeFileSync(join(folder, 'state.json'), JSON.stringify({ root, before }));
    const files = lines(git(root, ['diff', '--no-renames', '--numstat', '-z', base, before]))
      .map((l) => { const [added, deleted, ...path] = l.split('\t'); return { path: path.join('\t'), added, deleted }; });
    return { folder, base, files, changedLines: files.reduce((n, f) => n + (+f.added || 0) + (+f.deleted || 0), 0), uncommitted: changed(root, 'HEAD', before) };
  }
  if (!['refresh', 'original', 'fixes'].includes(cmd) || !arg) throw new Error(USAGE);
  const folder = resolve(arg);
  const stateFile = join(folder, 'state.json');
  const { root, before } = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  const index = join(folder, 'index');

  if (cmd === 'refresh') {
    const now = snapshot(root, folder);
    fs.writeFileSync(stateFile, JSON.stringify({ root, before: now }));
    return { changedMeanwhile: changed(root, before, now) };
  }
  if (cmd === 'original') {
    const to = join(folder, 'original');
    fs.rmSync(to, { recursive: true, force: true });
    git(root, ['read-tree', before], index);
    git(root, ['checkout-index', '-a', `--prefix=${to}/`], index);
    return { original: to };
  }
  const after = snapshot(root, folder);
  const files = changed(root, before, after);
  let out = { files };
  if (files.length) {
    let n = 1;
    while (fs.existsSync(join(folder, `fixes-${n}.patch`))) n++;
    const file = join(folder, `fixes-${n}.patch`);
    patch(root, before, after, file);
    // Undo it on a scratch index: it must give back exactly the code from before the fixes.
    let restored;
    try {
      git(root, ['read-tree', after], index);
      git(root, ['apply', '-R', '--cached', '--whitespace=nowarn', file], index);
      restored = git(root, ['write-tree'], index).trim();
    } catch {}
    if (restored !== before) { fs.rmSync(file); throw new Error('the undo patch does not restore the code: do not offer an undo command'); }
    out = { files, undo: `git -C "${root}" apply -R --whitespace=nowarn "${file}"` };
  }
  for (const f of ['index', 'change.diff', 'briefing.md', 'findings.md', 'original']) fs.rmSync(join(folder, f), { recursive: true, force: true });
  return out;
}

try {
  console.log(JSON.stringify(run()));
} catch (e) {
  console.error(String(e.stderr || e.message).trim());
  process.exit(1);
}
