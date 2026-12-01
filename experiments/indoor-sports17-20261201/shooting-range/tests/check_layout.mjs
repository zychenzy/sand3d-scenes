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

assert.equal(layout.meta.title, 'Indoor Shooting Range');
assert.ok(W >= 9 && D >= 12 && H >= 3.3, 'room has range scale');
assert.ok(layout.anchors.boothXs.length >= 4, 'divided shooting booths');
assert.ok(layout.anchors.targetZs.length >= 3, 'targets at varied distances');
assert.ok(layout.anchors.backstopZ < Math.min(...layout.anchors.targetZs), 'backstop is downrange of targets');
assert.ok(fs.existsSync(path.join(root, 'vendor', 'three.module.js')), 'vendor symlink');
assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink(), 'vendor is a symlink');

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
// Close camera sits inside a booth, looking downrange
const close = layout.cameraPresets.close;
assert.ok(close.position[2] > layout.anchors.boothZ, 'close cam is in a booth');
assert.ok(close.target[2] < close.position[2] - 2, 'close looks downrange');

const notes = layout.meta.notes.join(' ').toLowerCase();
assert.ok(notes.includes('booth') && notes.includes('range safety') && notes.includes('backstop'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('scene.js') && html.includes('./vendor/three.module.js'));
assert.ok(layout.lights.points.length >= 4, 'practicals');
console.log(`shooting-range layout ok — ${layout.anchors.boothXs.length} booths, ${layout.anchors.targetZs.length} target distances`);
