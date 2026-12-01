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

assert.equal(layout.meta.title, 'Axe Throwing Lounge');
assert.ok(W >= 11 && D >= 9.5 && H >= 3.5, 'room has lounge scale');
assert.ok(layout.anchors.lanes.length === 3, 'three throwing lanes');
assert.ok(layout.anchors.targetZ < layout.anchors.throwZ - 4, 'lanes have throwing distance');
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
const benches = layout.instances.filter((i) => i.id.startsWith('bench_lane_'));
assert.ok(benches.length === 3, 'one bench per lane');
for (const b of benches) {
  assert.ok(Math.abs(b.rotationY) < 0.2, `${b.id} faces the targets (default bench faces -Z)`);
  assert.ok(b.position[2] > layout.anchors.throwZ, `${b.id} sits behind the throw line`);
}

for (const key of ['default', 'corner', 'close']) {
  camInside(layout.cameraPresets[key].position, `camera ${key}`);
}
camInside(layout.camera.position, 'default cam');
const close = layout.cameraPresets.close;
assert.ok(Math.abs(close.position[0] - layout.anchors.lanes[1]) < 0.3, 'close stands in the middle lane');

const notes = layout.meta.notes.join(' ').toLowerCase();
assert.ok(notes.includes('bullseye') && notes.includes('hatchet') && notes.includes('scoreboard'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('scene.js') && html.includes('./vendor/three.module.js'));
assert.ok(layout.lights.points.length >= 4, 'practicals');
console.log(`axe-throwing-lounge layout ok — ${layout.anchors.lanes.length} lanes`);
