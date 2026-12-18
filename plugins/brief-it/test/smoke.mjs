// Smoke test for brief-it.mjs build. Zero dependencies: `node test/smoke.mjs`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../skills/brief-it/scripts/brief-it.mjs';

const dir = fs.mkdtempSync(join(tmpdir(), 'sn-test-'));
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
fs.writeFileSync(join(dir, 's1.png'), Buffer.from('89504e470d0a1a0a', 'hex'));
const note = {
  lang: 'es', title: 'Filtros <guardados>', summary: 'Guarda filtros con **un clic**.',
  access: [{ label: 'Pedidos', where: '`/orders` → **Filtros**', url: 'https://app.example.com/orders' }],
  shots: [{ src: 's1.png', caption: 'El menú' }], changes: ['Uno'], status: [{ label: 'Entorno', value: 'staging' }, 'Falta móvil'],
};
const r = build(note, dir);
assert.match(r.html, /<title>Filtros &lt;guardados&gt;<\/title>/, 'text is escaped');
assert.match(r.html, /<code>\/orders<\/code> → <b>Filtros<\/b>/, 'inline code and bold');
assert.match(r.html, /data:image\/png;base64,/, 'images are inlined');
assert.match(r.html, /<h2>Dónde está<\/h2>/, 'labels follow lang');
assert.doesNotMatch(r.html, /\{\{\w+\}\}/, 'no placeholder left');
assert.deepEqual(r.warnings, []);
assert.throws(() => build({ ...note, shots: Array(5).fill(note.shots[0]) }, dir), /at most 4/);
assert.match(build({ ...note, access: [] }, dir).warnings[0], /no access/);
assert.match(build({ ...note, summary: 'x '.repeat(200) }, dir).warnings[0], /words/);
console.log('ok');
