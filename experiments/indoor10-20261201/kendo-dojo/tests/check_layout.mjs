import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const layout = JSON.parse(fs.readFileSync(path.join(root, 'layout.json'), 'utf8'));
const { width: W, depth: D, height: H } = layout.meta.room;

function insideXZ(x, z, label, pad = 0.35) {
  assert.ok(Math.abs(x) < W / 2 + pad, `${label} x ${x} outside room ${W}`);
  assert.ok(Math.abs(z) < D / 2 + pad, `${label} z ${z} outside room ${D}`);
}

function camInside(pos, label) {
  const [x, y, z] = pos;
  assert.ok(Math.abs(x) < W / 2 - 0.25, `${label} x ${x} not inside walls`);
  assert.ok(Math.abs(z) < D / 2 - 0.25, `${label} z ${z} not inside walls`);
  assert.ok(y > 0.4 && y < H - 0.15, `${label} y ${y} must stand under the ceiling (${H})`);
}

function inWalkway(x, z, way) {
  return x >= way.x[0] && x <= way.x[1] && z >= way.z[0] && z <= way.z[1];
}

assert.ok(W > 7 && D > 6 && H > 3, 'room has interior scale');
assert.ok(fs.existsSync(path.join(root, 'vendor', 'three.module.js')), 'vendor symlink');

for (const [kind, spec] of Object.entries(layout.assets)) {
  assert.ok(spec.glb, `asset ${kind} missing glb`);
  const glb = path.join(root, spec.glb);
  assert.ok(fs.existsSync(glb), `missing glb ${spec.glb}`);
  assert.ok(spec.targetHeight > 0.05 && spec.targetHeight < 2.6, `${kind} height`);
}

const ids = new Set();
for (const inst of layout.instances) {
  assert.ok(layout.assets[inst.kind], `instance ${inst.id} kind ${inst.kind}`);
  assert.ok(!ids.has(inst.id), `duplicate id ${inst.id}`);
  ids.add(inst.id);
  const [x, y, z] = inst.position;
  insideXZ(x, z, inst.id);
  assert.ok(y >= -0.01 && y < H, `${inst.id} y ${y}`);
  if (y < 1.6) {
    for (const way of layout.walkways || []) {
      assert.ok(!inWalkway(x, z, way), `${inst.id} blocks walkway ${way.id}`);
    }
  }
}

camInside(layout.camera.position, 'default cam');
assert.ok(layout.cameraPresets.corner && layout.cameraPresets.close, 'camera presets');
camInside(layout.cameraPresets.corner.position, 'corner cam');
camInside(layout.cameraPresets.close.position, 'close cam');
assert.ok(layout.lights.points.length >= 4, 'practicals');

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('./vendor/three.module.js'));

assert.equal(layout.meta.title, 'Kendo Dojo');
assert.ok(html.includes('kendo.js'));
assert.ok(ids.has('bench_view_1') && ids.has('bench_view_2') && ids.has('bench_view_3'));
for (const id of ['bench_view_1', 'bench_view_2', 'bench_view_3']) {
  const b = layout.instances.find((i) => i.id === id);
  assert.ok(Math.abs(b.rotationY + Math.PI / 2) < 0.15, `${id} faces -X toward the court`);
  assert.ok(b.position[0] > 4.0, `${id} sits on the tatami strip`);
  assert.ok(b.position[1] >= 0.15, `${id} is raised on the tatami platform`);
}
const court = layout.anchors.court;
assert.ok(court.w >= 6 && court.d >= 5.5, 'shiai-jo has court scale');
console.log(`kendo-dojo layout ok — ${layout.instances.length} instances, shiai-jo kept clear`);
