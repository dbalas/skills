// Checks the prompts stay consistent and that undoing the fixes never loses the user's work. Zero dependencies: `node test/smoke.mjs`.
import assert from 'node:assert/strict';
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8');

const versions = ['package.json', 'plugin.json', 'gemini-extension.json', '.claude-plugin/plugin.json'].map((f) => JSON.parse(read(f)).version);
assert.equal(new Set(versions).size, 1, `manifest versions differ: ${versions}`);

for (const name of fs.readdirSync(new URL('skills/', root))) {
  const md = read(`skills/${name}/SKILL.md`);
  assert.match(md, new RegExp(`^---\\nname: ${name}\\n`), `${name}: name matches its folder`);
  assert.match(md, /^disable-model-invocation: true$/m, `${name}: only runs on its command`);
  assert.match(read(`skills/${name}/agents/openai.yaml`), /allow_implicit_invocation: false/);
  for (const [, c] of md.matchAll(/snapshot\.mjs`? (\w+) </g)) assert.match(read('skills/crew-review/scripts/snapshot.mjs'), new RegExp(`cmd === '${c}'|'${c}'[,\\]]`), `${name}: snapshot.mjs has "${c}"`);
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
const put = (f, t) => { fs.mkdirSync(dirname(join(repo, f)), { recursive: true }); fs.writeFileSync(join(repo, f), t); };
const script = fileURLToPath(new URL('skills/crew-review/scripts/snapshot.mjs', root));
const run = (...a) => execFileSync('node', [script, ...a], { cwd: join(repo, 'sub'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const snap = (...a) => JSON.parse(run(...a));
const fails = (re, ...a) => assert.throws(() => run(...a), (e) => re.test(e.stderr), `${a[0]} must fail with ${re}`);
const state = () => sh('git status --porcelain; git diff --binary; git diff --cached --binary') + fs.readdirSync(repo, { recursive: true }).filter((f) => !f.startsWith('.git')).sort().map((f) => f + (fs.statSync(join(repo, f)).isFile() ? fs.readFileSync(join(repo, f), 'latin1') : '')).join('\n');
sh('git init -qb main && git config user.name t && git config user.email t@example.com && git config diff.noprefix true && git config core.autocrlf false');
put('a.js', 'one\ntwo\nthree\n'); put('gone.js', 'x\n'); put('sub/b.js', 'b\n'); put('.gitignore', 'ignored\ndeps/\n');
sh('git add -A && git commit -qm base && git checkout -qb feature');
put('a.js', 'one\nTWO\nthree\n'); sh('git commit -qam change');
put('a.js', 'one\nTWO\nthree\nuser line\n'); put('staged.js', 's\n'); sh('git add staged.js'); put('new ñ.txt', 'mine  \n'); put('ignored', 'i'); put('deps/lib/index.js', 'dep');

const mine = state();
fails(/outside the repo/, 'start', 'main', repo);
const { folder, files, uncommitted } = snap('start', 'main', tmp);
assert.deepEqual(files.map((f) => f.path).sort(), ['a.js', 'new ñ.txt', 'staged.js'].sort(), 'the change includes untracked files');
assert.deepEqual(uncommitted.sort(), ['a.js', 'new ñ.txt', 'staged.js'].sort());
assert.equal(state(), mine, 'start changes nothing in the repo');
assert.deepEqual(snap('refresh', folder).changedMeanwhile, []);

put('a.js', 'fixed\nTWO\nthree\nuser line\n'); put('new ñ.txt', 'mine  \nfix'); put('test.js', 't\n'); fs.rmSync(join(repo, 'gone.js')); put('sub/bin', Buffer.from([0, 1, 2, 255]));
const { original, linked } = snap('original', folder);
assert.equal(fs.readFileSync(join(original, 'a.js'), 'utf8'), 'one\nTWO\nthree\nuser line\n', 'the copy is the code before the fixes');
assert.equal(fs.readFileSync(join(original, 'new ñ.txt'), 'utf8'), 'mine  \n');
assert.equal(fs.readFileSync(join(original, 'deps/lib/index.js'), 'utf8'), 'dep', 'installed dependencies are linked into the copy');
assert.ok(linked >= 2 && fs.lstatSync(join(original, 'deps')).isSymbolicLink());

fs.writeFileSync(join(folder, 'findings.md'), '# Findings\n- fix · high · a.js:1 · x\n  - a detail\n- **ask** · b\n- discarded · c: guard upstream\n- high · d\n');
fails(/1 finding\(s\).*no outcome/s, 'fixes', folder);
assert.ok(fs.existsSync(join(folder, 'findings.md')), 'a refused close deletes nothing');
fs.writeFileSync(join(folder, 'findings.md'), '- fix · a\n- ask · b\n- discarded · c\n- Discarded: d\n');
const first = snap('fixes', folder);
assert.deepEqual(first.findings, { fix: 1, ask: 1, discarded: 2, total: 4 });
assert.equal(first.files.length, 5);
assert.ok(first.undo.includes(join(repo, '.git', 'crew-review', 'fixes-')), 'the patch is kept in the git folder');
assert.deepEqual(fs.readdirSync(folder), ['state.json'], 'working files are deleted');
const afterFirst = state();

// A second batch (the decisions the user accepts later) gets its own patch.
assert.deepEqual(snap('refresh', folder).changedMeanwhile, []);
put('a.js', 'fixed\nTWO\nthree\nuser line\nsecond\n');
const second = snap('fixes', folder);
assert.deepEqual([second.findings, second.files], [null, ['a.js']]);
sh(second.undo);
assert.equal(state(), afterFirst, 'undoing the second batch leaves the first');
sh(first.undo);
assert.equal(state(), mine, 'undo leaves exactly the work the user had');
assert.equal(sh('git status --porcelain').includes('crew-review'), false, 'patches never show up in git status');

// Report only: count and clean up; screenshots at phone and desktop size.
const report = snap('start', 'main', tmp).folder;
assert.equal(snap('fixes', report).undo, undefined, 'no fixes, no undo command');
const page = pathToFileURL(join(tmp, 'page.html')).href;
fs.writeFileSync(join(tmp, 'page.html'), '<!doctype html><title>t</title><h1 id="h">Hello</h1><p style="height:2000px">tall</p>');
fs.writeFileSync(join(tmp, 'jobs.json'), JSON.stringify([{ name: 'home page', url: page }, { name: 'title', url: page, w: 800, h: 600, selector: '#h' }]));
let shots;
try { shots = snap('shots', report, join(tmp, 'jobs.json')).shots; } catch (e) { if (!/NO_BROWSER/.test(e.stderr)) throw e; console.log('(no browser: screenshots not tested)'); }
if (shots) {
  assert.deepEqual(shots.map((s) => [basename(s.file), s.ok]), [['home-page-phone.png', true], ['home-page-desktop.png', true], ['title.png', true]], JSON.stringify(shots));
  assert.ok(shots.every((s) => fs.statSync(s.file).size > 500));
}
fs.writeFileSync(join(report, 'findings.md'), '- ask · a\n');
assert.deepEqual(snap('close', report), { findings: { fix: 0, ask: 1, discarded: 0, total: 1 } });
assert.equal(fs.existsSync(report), false);
assert.equal(state(), mine);
console.log('ok');
