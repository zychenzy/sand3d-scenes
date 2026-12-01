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

assert.equal(layout.meta.title, 'MMA Octagon Gym');
assert.ok(W >= 12 && D >= 10 && H >= 4.1, 'room has gym scale');
assert.ok(layout.anchors.cage.r >= 2.8 && layout.anchors.cage.platformH >= 0.4, 'octagon has cage scale');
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
  assert.ok(Math.abs(x) < W / 2 + 0.2, `${inst.id} x`);
  assert.ok(Math.abs(z) < D / 2 + 0.2, `${inst.id} z`);
  assert.ok(y >= -0.01 && y < H, `${inst.id} y`);
}

const benches = layout.instances.filter((i) => i.id.startsWith('bench_wait_'));
assert.ok(benches.length >= 2, 'waiting benches');
const cage = layout.anchors.cage;
for (const b of benches) {
  assert.ok(Math.abs(b.rotationY) < 0.2, `${b.id} faces the cage (default bench faces -Z)`);
  assert.ok(b.position[2] > cage.z + 3.2, `${b.id} sits on the +Z side of the cage`);
}

for (const key of ['default', 'corner', 'close']) {
  const cam = layout.cameraPresets[key];
  assert.ok(cam, `missing camera ${key}`);
  camInside(cam.position, `camera ${key}`);
}
camInside(layout.camera.position, 'default cam');

const notes = layout.meta.notes.join(' ').toLowerCase();
assert.ok(notes.includes('octagon') && notes.includes('timer') && notes.includes('bag'));

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('scene.js'));
assert.ok(html.includes('./vendor/three.module.js'));
assert.ok(layout.lights.points.length >= 4, 'practicals');
console.log(`mma-octagon-gym layout ok — ${layout.instances.length} instances, cage r=${cage.r}`);
