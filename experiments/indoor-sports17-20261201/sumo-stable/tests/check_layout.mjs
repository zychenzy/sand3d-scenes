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

assert.equal(layout.meta.title, 'Sumo Stable');
assert.ok(W >= 11 && D >= 10 && H >= 4.2, 'room has heya scale');
const dohyo = layout.anchors.dohyo;
assert.ok(dohyo.w >= 5 && dohyo.h >= 0.45 && dohyo.ringR >= 2.0, 'dohyo has ring scale');
assert.ok(fs.existsSync(path.join(root, 'vendor', 'three.module.js')), 'vendor symlink');
assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink(), 'vendor is a symlink');

for (const [kind, spec] of Object.entries(layout.assets)) {
  const glb = path.join(root, spec.glb);
  assert.ok(fs.existsSync(glb), `missing glb ${spec.glb}`);
  assert.ok(spec.targetHeight > 0.05 && spec.targetHeight < 2.6, `${kind} height`);
}

const ids = new Set();
for (const inst of layout.instances) {
  assert.ok(layout.assets[inst.kind], `instance ${inst.id} kind`);
  assert.ok(!ids.has(inst.id), `duplicate id ${inst.id}`);
  ids.add(inst.id);
  const [x, y, z] = inst.position;
  assert.ok(Math.abs(x) < W / 2 + 0.2 && Math.abs(z) < D / 2 + 0.2, inst.id);
  assert.ok(y >= -0.01 && y < H, `${inst.id} y`);
}

assert.ok(ids.has('bench_view_1') && ids.has('bench_view_2') && ids.has('bench_view_3'));
for (const id of ['bench_view_1', 'bench_view_2', 'bench_view_3']) {
  const b = layout.instances.find((i) => i.id === id);
  assert.ok(Math.abs(b.rotationY + Math.PI / 2) < 0.15, `${id} faces -X toward the dohyo`);
  assert.ok(b.position[0] > 4.4, `${id} sits on the tatami strip`);
  assert.ok(b.position[1] >= 0.15, `${id} is raised on the tatami platform`);
}

for (const key of ['default', 'corner', 'close']) {
  camInside(layout.cameraPresets[key].position, `camera ${key}`);
}
camInside(layout.camera.position, 'default cam');

const notes = layout.meta.notes.join(' ').toLowerCase();
assert.ok(notes.includes('tawara') && notes.includes('tsuriyane') && notes.includes('teppo'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('scene.js') && html.includes('./vendor/three.module.js'));
assert.ok(layout.lights.points.length >= 4, 'practicals');
console.log(`sumo-stable layout ok — ${layout.instances.length} instances, dohyo ${dohyo.w}m`);
