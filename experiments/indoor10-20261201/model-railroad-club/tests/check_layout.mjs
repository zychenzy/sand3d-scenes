import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const layout = JSON.parse(fs.readFileSync(path.join(root, 'layout.json'), 'utf8'));
const { width: W, depth: D, height: H } = layout.meta.room;

function insideRoom(pos, label, pad = 0.2) {
  const [x, y, z] = pos;
  assert.ok(Math.abs(x) < W / 2 - pad, `${label} x ${x} outside room`);
  assert.ok(Math.abs(z) < D / 2 - pad, `${label} z ${z} outside room`);
  assert.ok(y > 0.15 && y < H - 0.15, `${label} y ${y} not under the ceiling`);
}

function dist(a, b) {
  const dx = a[0] - b[0];
  const dz = a[2] - b[2];
  return Math.hypot(dx, dz);
}


test('model-railroad-club layout contract', () => {
  assert.equal(layout.meta.title, 'Model railroad club');
  assert.ok(W >= 10 && D >= 8 && H >= 3.1, 'room has club scale');

  for (const [kind, spec] of Object.entries(layout.assets)) {
    const glb = path.join(root, spec.glb);
    assert.ok(fs.existsSync(glb), `missing glb ${spec.glb}`);
    assert.ok(spec.targetHeight > 0.05 && spec.targetHeight < 2.5, `${kind} height`);
  }

  const ids = new Set();
  for (const inst of layout.instances) {
    assert.ok(layout.assets[inst.kind], `instance ${inst.id} kind`);
    assert.ok(!ids.has(inst.id), `duplicate id ${inst.id}`);
    ids.add(inst.id);
    const [x, y, z] = inst.position;
    assert.ok(Math.abs(x) < W / 2 + 0.2, `${inst.id} x ${x} outside room`);
    assert.ok(Math.abs(z) < D / 2 + 0.2, `${inst.id} z ${z} outside room`);
    assert.ok(y >= -0.01 && y < H, `${inst.id} y ${y}`);
  }

  assert.ok(ids.has('work_table') && ids.has('work_stool') && ids.has('work_lamp'));
  const stool = layout.instances.find((i) => i.id === 'work_stool');
  const table = layout.instances.find((i) => i.id === 'work_table');
  assert.ok(Math.abs(stool.rotationY + Math.PI / 2) < 0.2, 'work stool faces -X toward the fascia workbench');
  assert.ok(stool.position[0] > table.position[0] + 0.5, 'stool sits on the well side of the bench');

  const well = layout.anchors.well;
  assert.ok(well.x1 - well.x0 >= 4.5 && well.z1 - well.z0 >= 4.5, 'operator well is a clear walkway');
  assert.ok(table.position[0] < well.x0 + 1.0, 'workbench sits along the left fascia');
  assert.ok(!layout.instances.some((i) => Math.abs(i.position[0]) < 1.0 && i.position[2] > 0 && i.position[2] < 2.4 && i.id !== 'pendant_well'), 'well center stays clear');

  for (const key of ['default', 'corner', 'close']) {
    const cam = layout.cameraPresets[key];
    assert.ok(cam, `missing camera ${key}`);
    insideRoom(cam.position, `camera ${key}`);
  }

  const notes = layout.meta.notes.join(' ').toLowerCase();
  assert.ok(notes.includes('benchwork') && notes.includes('throttle') && notes.includes('bridge'));

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('scene.js'));
  assert.ok(fs.existsSync(path.join(root, 'vendor', 'three.module.js')), 'vendor symlink');
  assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink(), 'vendor is a symlink');

  console.log(`model-railroad-club layout ok — ${layout.instances.length} instances`);
});
