#!/usr/bin/env node
// crew-review's helper. Zero dependencies, Node 18+. It never touches the user's index or working files:
// snapshots are trees built on a scratch index, and the undo patch is proven on one before it is offered.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';

const USAGE = `node snapshot.mjs start <base> [parent-folder]   make a working folder; write change.diff (merge base of <base> to now)
node snapshot.mjs shots <folder> <jobs.json>      screenshot the running app into <folder>/shots, phone and desktop
node snapshot.mjs refresh <folder>                take the "before" again, right before fixing; lists what changed meanwhile
node snapshot.mjs original <folder>               copy the "before" code into <folder>/original, with installed dependencies linked
node snapshot.mjs fixes <folder>                  count findings.md, write and verify the undo patch, delete the working files
node snapshot.mjs close <folder>                  nothing was changed: count findings.md and delete the working folder`;

const [cmd, arg, extra] = process.argv.slice(2);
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

// findings.md: one "- <outcome> · …" line per finding. Nothing may be left without an outcome.
function countFindings(folder) {
  const file = join(folder, 'findings.md');
  if (!fs.existsSync(file)) return null;
  const counts = { fix: 0, ask: 0, discarded: 0 }, open = [];
  for (const l of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = l.match(/^[-*]\s+(\S+)/);
    if (!m) continue;
    const k = m[1].toLowerCase().replace(/[^a-z]/g, '');
    if (k in counts) counts[k]++; else open.push(l.slice(0, 120));
  }
  if (open.length) throw new Error(`${open.length} finding(s) in findings.md have no outcome. Start each line with fix, ask or discarded:\n${open.slice(0, 5).join('\n')}`);
  return { ...counts, total: counts.fix + counts.ask + counts.discarded };
}

// Undo patches live in the repo's git folder: never committed, kept across restarts (the last 20).
function patchFile(root, folder) {
  let dir = folder;
  try {
    const d = resolve(root, git(root, ['rev-parse', '--git-path', 'crew-review']).trim());
    fs.mkdirSync(d, { recursive: true });
    fs.accessSync(d, fs.constants.W_OK);
    for (const old of fs.readdirSync(d).filter((f) => /^fixes-.*\.patch$/.test(f)).sort().slice(0, -19)) fs.rmSync(join(d, old));
    dir = d;
  } catch {}
  const stamp = new Date().toISOString().replace(/[-:]|\..*/g, '');
  let file = join(dir, `fixes-${stamp}.patch`);
  for (let n = 2; fs.existsSync(file); n++) file = join(dir, `fixes-${stamp}-${n}.patch`);
  return file;
}

async function run() {
  if (cmd === 'start' && arg) {
    const root = git(process.cwd(), ['rev-parse', '--show-toplevel']).trim();
    const base = git(root, ['merge-base', arg, 'HEAD']).trim();
    const folder = fs.mkdtempSync(join(fs.realpathSync(resolve(extra ?? tmpdir())), 'crew-review-'));
    if (folder.startsWith(fs.realpathSync(root) + sep)) {
      fs.rmSync(folder, { recursive: true });
      throw new Error('the working folder must be outside the repo: pass another parent folder');
    }
    const before = snapshot(root, folder);
    patch(root, base, before, join(folder, 'change.diff'));
    fs.writeFileSync(join(folder, 'state.json'), JSON.stringify({ root, before }));
    const files = lines(git(root, ['diff', '--no-renames', '--numstat', '-z', base, before]))
      .map((l) => { const [added, deleted, ...path] = l.split('\t'); return { path: path.join('\t'), added, deleted }; });
    return { folder, base, files, changedLines: files.reduce((n, f) => n + (+f.added || 0) + (+f.deleted || 0), 0), uncommitted: changed(root, 'HEAD', before) };
  }
  if (!['shots', 'refresh', 'original', 'fixes', 'close'].includes(cmd) || !arg || (cmd === 'shots' && !extra)) throw new Error(USAGE);
  const folder = resolve(arg);
  const stateFile = join(folder, 'state.json');
  const { root, before } = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  const index = join(folder, 'index');

  if (cmd === 'shots') {
    const { capture } = await import('./capture.mjs');
    const dir = join(folder, 'shots');
    fs.mkdirSync(dir, { recursive: true });
    const full = +process.versions.node.split('.')[0] >= 22;
    const sizes = { phone: [390, 844, 2], desktop: [1440, 900, 1] };
    const jobs = JSON.parse(fs.readFileSync(resolve(extra), 'utf8'))
      .flatMap((j) => (j.w ? [[j.name, j]] : Object.entries(sizes).map(([size, [w, h, scale]]) => [`${j.name}-${size}`, { w, h, scale, ...j }])))
      .map(([name, j]) => ({ fullPage: full && !j.selector && !j.clip, ...j, file: join(dir, `${String(name).replace(/[^\w.-]+/g, '-')}.png`) }));
    const results = await capture(jobs);
    return { shots: jobs.map((j, i) => ({ file: j.file, ...results[i] })) };
  }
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
    // Installed dependencies, env files and other ignored paths are not in the snapshot: link them so the tests can run there.
    let linked = 0;
    for (const p of lines(git(root, ['ls-files', '--others', '--ignored', '--exclude-standard', '--directory', '-z']))) {
      const rel = p.replace(/\/$/, ''), dest = join(to, rel);
      try { fs.mkdirSync(dirname(dest), { recursive: true }); fs.symlinkSync(join(root, rel), dest); linked++; } catch {}
    }
    return { original: to, linked };
  }

  const findings = countFindings(folder);
  if (cmd === 'close') {
    fs.rmSync(folder, { recursive: true, force: true });
    return { findings };
  }
  const after = snapshot(root, folder);
  const files = changed(root, before, after);
  let undo;
  if (files.length) {
    const file = patchFile(root, folder);
    patch(root, before, after, file);
    // Undo it on a scratch index: it must give back exactly the code from before the fixes.
    let restored;
    try {
      git(root, ['read-tree', after], index);
      git(root, ['apply', '-R', '--cached', '--whitespace=nowarn', file], index);
      restored = git(root, ['write-tree'], index).trim();
    } catch {}
    if (restored !== before) { fs.rmSync(file); throw new Error('the undo patch does not restore the code: do not offer an undo command'); }
    undo = `git -C "${root}" apply -R --whitespace=nowarn "${file}"`;
    fs.writeFileSync(stateFile, JSON.stringify({ root, before: after })); // a later batch gets its own patch
  }
  for (const f of fs.readdirSync(folder)) if (f !== 'state.json' && !/^fixes-.*\.patch$/.test(f)) fs.rmSync(join(folder, f), { recursive: true, force: true });
  return { findings, files, undo };
}

run().then((out) => console.log(JSON.stringify(out)), (e) => { console.error(String(e.stderr || e.message).trim()); process.exit(1); });
