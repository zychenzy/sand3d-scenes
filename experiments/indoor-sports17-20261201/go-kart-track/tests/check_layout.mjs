import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const layout = JSON.parse(fs.readFileSync(path.join(root, 'layout.json'), 'utf8'));
const { width: W, depth: D, height: H } = layout.meta.room;

function camInside(pos, label) {
  const [x, y, z] = pos;
  assert.ok(Math.abs(x) < W / 2 - 0.25, `${label} x ${x} not inside walls`);
  assert.ok(Math.abs(z) < D / 2 - 0.25, `${label} z ${z} not inside walls`);
  assert.ok(y > 0.4 && y < H - 0.15, `${label} y ${y} must stand under the ceiling (${H})`);
}

assert.equal(layout.meta.title, 'Indoor Go-Kart Track');
assert.ok(W >= 13 && D >= 10.5 && H >= 3.9, 'room has indoor-track scale');
assert.ok(layout.anchors.hairpin.r >= 2.4, 'hairpin has turn scale');
assert.ok(layout.anchors.pit && layout.anchors.gantry && layout.anchors.leaderboard, 'pit, gantry, leaderboard');
assert.ok(fs.existsSync(path.join(root, 'vendor', 'three.module.js')), 'vendor symlink');
assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink(), 'vendor is a symlink');

for (const [kind, spec] of Object.entries(layout.assets)) {
  const glb = path.join(root, spec.glb);
  assert.ok(fs.existsSync(glb), `missing glb ${spec.glb}`);
}
const ids = new Set();
for (const inst of layout.instances) {
  assert.ok(layout.assets[inst.kind], `instance ${inst.id} kind`);
  assert.ok(!ids.has(inst.id), `duplicate id ${inst.id}`);
  ids.add(inst.id);
}

for (const key of ['default', 'corner', 'close']) {
  camInside(layout.cameraPresets[key].position, `camera ${key}`);
}
camInside(layout.camera.position, 'default cam');
const close = layout.cameraPresets.close;
assert.ok(close.position[2] < layout.anchors.pit.z, 'close looks into the pit from the track side');

const notes = layout.meta.notes.join(' ').toLowerCase();
assert.ok(notes.includes('start') && notes.includes('kart') && notes.includes('leaderboard'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('scene.js') && html.includes('./vendor/three.module.js'));
assert.ok(layout.lights.points.length >= 4, 'practicals');
console.log(`go-kart-track layout ok — hairpin r=${layout.anchors.hairpin.r}`);
