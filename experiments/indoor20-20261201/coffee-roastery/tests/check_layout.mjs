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


test('coffee-roastery layout contract', () => {
  assert.equal(layout.meta.title, 'Coffee roastery');
  assert.ok(W >= 10 && D >= 8 && H >= 3.2, 'room has roastery scale');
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
  const chair = layout.instances.find((i) => i.id === 'cupping_chair');
  const table = layout.instances.find((i) => i.id === 'cupping_table');
  assert.ok(Math.abs(chair.rotationY - Math.PI) < 0.2, 'cupping chair faces -Z toward the table');
  assert.ok(chair.position[2] > table.position[2] + 0.5, 'chair sits on the near side of the table');
  assert.ok(!layout.assets.espresso_machine && !layout.assets.bar_stool, 'no cafe espresso-bar seating kit');
  for (const key of ['default', 'corner', 'close']) insideRoom(layout.cameraPresets[key].position, `camera ${key}`);
  const notes = layout.meta.notes.join(' ').toLowerCase();
  assert.ok(notes.includes('roaster') && notes.includes('cupping') && notes.includes('not a cafe'));
  assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink());
  console.log(`coffee-roastery layout ok — ${layout.instances.length} instances`);
});
