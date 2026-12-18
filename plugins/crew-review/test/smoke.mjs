// Checks the prompts stay consistent, and runs the undo recipe exactly as references/undo.md gives it. Zero dependencies: `node test/smoke.mjs`.
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const root = new URL('../', import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8');

const versions = ['package.json', 'plugin.json', 'gemini-extension.json', '.claude-plugin/plugin.json'].map((f) => JSON.parse(read(f)).version);
assert.equal(new Set(versions).size, 1, `manifest versions differ: ${versions}`);

for (const name of fs.readdirSync(new URL('skills/', root))) {
  const md = read(`skills/${name}/SKILL.md`);
  assert.match(md, new RegExp(`^---\\nname: ${name}\\n`), `${name}: name matches its folder`);
  assert.match(md, /^disable-model-invocation: true$/m, `${name}: only runs on its command`);
  assert.match(read(`skills/${name}/agents/openai.yaml`), /allow_implicit_invocation: false/);
  for (const [, ref] of md.matchAll(/`((?:\.\.\/crew-review\/)?references\/[\w.-]+\.md)`/g)) assert.ok(fs.existsSync(new URL(`skills/${name}/${ref}`, root)), `${name}: ${ref} exists`);
  assert.doesNotMatch(md, /\.mjs/, `${name}: no scripts`);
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

// The undo recipe, run as written: fixes mixed with the user's staged, unstaged and untracked work.
const tmp = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), 'crew test-')));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const repo = join(tmp, 're po');
fs.mkdirSync(join(repo, 'sub'), { recursive: true });
const sh = (c) => execSync(c, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const put = (f, t) => { fs.mkdirSync(dirname(join(repo, f)), { recursive: true }); fs.writeFileSync(join(repo, f), t); };
const state = () => sh('git status --porcelain; git diff --binary; git diff --cached --binary') + fs.readdirSync(repo, { recursive: true }).filter((f) => !f.startsWith('.git')).sort().map((f) => f + (fs.statSync(join(repo, f)).isFile() ? fs.readFileSync(join(repo, f), 'latin1') : '')).join('\n');
const blocks = [...read('skills/crew-review/references/undo.md').matchAll(/```bash\n([\s\S]*?)```/g)].map((m) => m[1].trim().split('\n'));
assert.equal(blocks.length, 6, 'undo.md: before, after, patch, proof, command, original');
const recipe = (block, vars) => block.map((line) => sh(Object.entries(vars).reduce((l, [k, v]) => l.replaceAll(`<${k}>`, v), line)).trim());

sh('git init -qb main && git config user.name t && git config user.email t@example.com && git config diff.noprefix true && git config core.autocrlf false');
put('a.js', 'one\ntwo\nthree\n'); put('gone.js', 'x\n'); put('sub/b.js', 'b\n'); put('.gitignore', 'ignored\n');
sh('git add -A && git commit -qm base && git checkout -qb feature');
put('a.js', 'one\nTWO\nthree\nuser line\n'); put('staged.js', 's\n'); sh('git add staged.js'); put('new ñ.txt', 'mine  \n'); put('ignored', 'i');
const mine = state();

function batch(n, fix) {
  const vars = { root: repo, shadow: join(tmp, `shadow ${n}`), original: join(tmp, `original ${n}`), patch: join(repo, '.git', 'crew-review', `fixes-${n}.patch`) };
  fs.mkdirSync(dirname(vars.patch), { recursive: true });
  fs.mkdirSync(vars.original);
  vars.before = recipe(blocks[0], vars).at(-1);
  recipe(blocks[5], vars);
  const was = state();
  const edited = fix();
  vars.after = recipe(blocks[1], vars).at(-1);
  recipe(blocks[2], vars);
  const proof = recipe(blocks[3], vars);
  assert.deepEqual(proof[0].split('\n').sort(), edited.sort(), 'the patch holds exactly the fixed files');
  assert.equal(proof[3], vars.before, 'undoing the patch gives back the code from before');
  assert.equal(proof[4], '', 'the patch applies in reverse to the working files');
  return { vars, was };
}
const first = batch(1, () => {
  assert.equal(state(), mine, 'snapshots change nothing in the repo');
  put('a.js', 'fixed\nTWO\nthree\nuser line\n'); put('new ñ.txt', 'mine  \nfix'); put('test.js', 't\n'); fs.rmSync(join(repo, 'gone.js')); put('sub/bin', Buffer.from([0, 1, 2, 255]));
  return ['a.js', '"new \\303\\261.txt"', 'test.js', 'gone.js', 'sub/bin'];
});
assert.equal(fs.readFileSync(join(first.vars.original, 'a.js'), 'utf8'), 'one\nTWO\nthree\nuser line\n', 'the copy is the code from before the fixes');
assert.equal(fs.readFileSync(join(first.vars.original, 'new ñ.txt'), 'utf8'), 'mine  \n');
const second = batch(2, () => { put('a.js', 'fixed\nTWO\nthree\nuser line\nsecond\n'); return ['a.js']; });
recipe(blocks[4], second.vars);
assert.equal(state(), second.was, 'undoing the second batch leaves the first');
recipe(blocks[4], first.vars);
assert.equal(state(), mine, 'undo leaves exactly the work the user had');
assert.equal(sh('git status --porcelain').includes('crew-review'), false, 'patches never show up in git status');
console.log('ok');
