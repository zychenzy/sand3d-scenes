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


test('antique-shop layout contract', () => {
  assert.equal(layout.meta.title, 'Antique shop');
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
  const sofa = layout.instances.find((i) => i.id === 'sofa_salon');
  const table = layout.instances.find((i) => i.id === 'table_salon');
  assert.ok(Math.abs(sofa.rotationY - Math.PI / 2) < 0.2, 'sofa faces +X toward the coffee table');
  assert.ok(table.position[0] > sofa.position[0] + 0.6, 'table sits in front of the sofa');
  assert.ok(ids.has('register') && ids.has('case_back_a') && ids.has('easel_art'));
  const notes = layout.meta.notes.join(' ').toLowerCase();
  assert.ok(notes.includes('antique') && notes.includes('aisle'));
  for (const key of ['default', 'corner', 'close']) insideRoom(layout.cameraPresets[key].position, `camera ${key}`);
  assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink());
  console.log(`antique-shop layout ok — ${layout.instances.length} instances`);
});
