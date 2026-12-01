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


test('comic-shop layout contract', () => {
  assert.equal(layout.meta.title, 'Comics & graphic novels');
  assert.ok(W >= 9.5 && D >= 7.5 && H >= 3.1, 'room has shop scale');
  for (const [kind, spec] of Object.entries(layout.assets)) {
    assert.ok(fs.existsSync(path.join(root, spec.glb)), `missing glb ${spec.glb}`);
  }
  const ids = new Set();
  for (const inst of layout.instances) {
    assert.ok(layout.assets[inst.kind], inst.id);
    assert.ok(!ids.has(inst.id)); ids.add(inst.id);
    const [x, y, z] = inst.position;
    assert.ok(Math.abs(x) < W / 2 + 0.2 && Math.abs(z) < D / 2 + 0.2 && y >= -0.01 && y < H, inst.id);
  }
  const stool = layout.instances.find((i) => i.id === 'staff_stool');
  const counter = layout.anchors.counter;
  assert.ok(Math.abs(stool.rotationY - Math.PI) < 0.2, 'staff stool faces +Z toward the customers');
  assert.ok(stool.position[2] < counter.z - counter.d / 2, 'stool is on the staff side');
  assert.ok(layout.anchors.aisle.x1 - layout.anchors.aisle.x0 >= 2.0, 'clear mid aisle');
  const notes = layout.meta.notes.join(' ').toLowerCase();
  assert.ok(notes.includes('comics') && notes.includes('not a bookstore') && notes.includes('spinner'));
  for (const key of ['default', 'corner', 'close']) insideRoom(layout.cameraPresets[key].position, `camera ${key}`);
  assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink());
  console.log(`comic-shop layout ok — ${layout.instances.length} instances`);
});
