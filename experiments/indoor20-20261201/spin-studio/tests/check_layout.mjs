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
assert.ok(layout.lights.points.length >= 3, 'practicals');

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('./vendor/three.module.js'));

assert.equal(layout.meta.title, 'Spin Studio');
assert.ok(html.includes('spin.js'));
const bikes = layout.fixtures.bikes;
assert.ok(bikes.length >= 8, 'class bikes');
assert.ok(layout.fixtures.instructor, 'instructor bike');
// class bikes face the podium (-Z)
for (const b of bikes) {
  assert.ok(Math.abs(b.rotationY - Math.PI) < 0.2 || Math.abs(b.rotationY + Math.PI) < 0.2 || Math.abs(b.rotationY) > 2.9, `bike ${b.id} faces podium`);
}
assert.ok(Math.abs(layout.fixtures.instructor.rotationY) < 0.25, 'instructor faces the class (+Z)');
console.log(`spin-studio layout ok — ${bikes.length} class bikes, podium kept clear`);
