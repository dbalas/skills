// Checks the prompts stay consistent and that undoing the fixes never loses the user's work. Zero dependencies: `node test/smoke.mjs`.
import assert from 'node:assert/strict';
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8');

const versions = ['package.json', 'plugin.json', 'gemini-extension.json', '.claude-plugin/plugin.json'].map((f) => JSON.parse(read(f)).version);
assert.equal(new Set(versions).size, 1, `manifest versions differ: ${versions}`);

for (const name of fs.readdirSync(new URL('skills/', root))) {
  const md = read(`skills/${name}/SKILL.md`);
  assert.match(md, new RegExp(`^---\\nname: ${name}\\n`), `${name}: name matches its folder`);
  assert.match(md, /^disable-model-invocation: true$/m, `${name}: only runs on its command`);
  assert.match(read(`skills/${name}/agents/openai.yaml`), /allow_implicit_invocation: false/);
}

// Every checklist part the launch table points to exists and its points are numbered without gaps.
const parts = [...read('skills/crew-review/SKILL.md').matchAll(/`(references\/\w+\.md)`, part (\w)/g)];
assert.equal(parts.length, 8, 'eight reviewer groups');
for (const [, file, part] of parts) {
  const md = read(`skills/crew-review/${file}`);
  assert.match(md, new RegExp(`^## ${part}\\. `, 'm'), `${file} has part ${part}`);
  const ids = [...md.matchAll(new RegExp(`^- ${part}(\\d+) `, 'gm'))].map((m) => +m[1]);
  assert.ok(ids.length > 0 && ids.every((n, i) => n === i + 1), `${file} part ${part}: points run 1..n`);
}
assert.ok(read('skills/crew-review/references/reviewer.md').includes('NOT CHECKED'), 'reviewer brief exists');

// snapshot.mjs: fixes mixed with staged, unstaged and untracked user work; undo gives back exactly the user's state.
const tmp = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'crew test-')));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const repo = join(tmp, 'repo');
fs.mkdirSync(join(repo, 'sub'), { recursive: true });
const sh = (c) => execSync(c, { cwd: repo, encoding: 'utf8' });
const put = (f, t) => fs.writeFileSync(join(repo, f), t);
const script = fileURLToPath(new URL('skills/crew-review/scripts/snapshot.mjs', root));
const snap = (...a) => JSON.parse(execFileSync('node', [script, ...a], { cwd: join(repo, 'sub'), encoding: 'utf8' }));
const state = () => sh('git status --porcelain; git diff --binary; git diff --cached --binary') + fs.readdirSync(repo, { recursive: true }).filter((f) => !f.startsWith('.git')).sort().map((f) => f + (fs.statSync(join(repo, f)).isFile() ? fs.readFileSync(join(repo, f), 'latin1') : '')).join('\n');
sh('git init -qb main && git config user.name t && git config user.email t@example.com && git config diff.noprefix true && git config core.autocrlf false');
put('a.js', 'one\ntwo\nthree\n'); put('gone.js', 'x\n'); put('sub/b.js', 'b\n'); put('.gitignore', 'ignored\n');
sh('git add -A && git commit -qm base && git checkout -qb feature');
put('a.js', 'one\nTWO\nthree\n'); sh('git commit -qam change');
put('a.js', 'one\nTWO\nthree\nuser line\n'); put('staged.js', 's\n'); sh('git add staged.js'); put('new ñ.txt', 'mine  \n'); put('ignored', 'i');

const mine = state();
const { folder, files, uncommitted } = snap('start', 'main', tmp);
assert.deepEqual(files.map((f) => f.path).sort(), ['a.js', 'new ñ.txt', 'staged.js'].sort(), 'the change includes untracked files');
assert.deepEqual(uncommitted.sort(), ['a.js', 'new ñ.txt', 'staged.js'].sort());
assert.equal(state(), mine, 'start changes nothing in the repo');
assert.deepEqual(snap('refresh', folder).changedMeanwhile, []);
assert.equal(fs.readFileSync(join(snap('original', folder).original, 'new ñ.txt'), 'utf8'), 'mine  \n');
put('a.js', 'fixed\nTWO\nthree\nuser line\n'); put('new ñ.txt', 'mine  \nfix'); put('test.js', 't\n'); fs.rmSync(join(repo, 'gone.js')); put('sub/bin', Buffer.from([0, 1, 2, 255]));
const { undo, files: fixed } = snap('fixes', folder);
assert.equal(fixed.length, 5);
assert.deepEqual(fs.readdirSync(folder).sort(), ['fixes-1.patch', 'state.json'], 'working files are deleted');
sh(undo);
assert.equal(state(), mine, 'undo leaves exactly the work the user had');
assert.deepEqual(snap('refresh', folder).changedMeanwhile, [], 'a second batch can start');
assert.equal(snap('fixes', folder).undo, undefined, 'no fixes, no undo command');
console.log('ok');
