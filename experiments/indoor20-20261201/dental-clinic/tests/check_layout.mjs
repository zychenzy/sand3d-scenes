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


test('dental-clinic layout contract', () => {
  assert.equal(layout.meta.title, 'Dental clinic');
  assert.ok(W >= 9.5 && D >= 7.5 && H >= 3.1, 'room has clinic scale');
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
  const wait = layout.instances.find((i) => i.id === 'wait_chair');
  assert.ok(Math.abs(wait.rotationY - Math.PI / 2) < 0.2, 'waiting chair faces +X toward reception');
  assert.ok(wait.position[0] < layout.anchors.reception.x - 1.2, 'waiting chair stays in the waiting sliver');
  assert.ok(ids.has('xray_monitor') && ids.has('reception_pos') && ids.has('wait_bench'));
  const notes = layout.meta.notes.join(' ').toLowerCase();
  assert.ok(notes.includes('dental') && notes.includes('no phoropter') && notes.includes('waiting'));
  for (const key of ['default', 'corner', 'close']) insideRoom(layout.cameraPresets[key].position, `camera ${key}`);
  assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink());
  console.log(`dental-clinic layout ok — ${layout.instances.length} instances`);
});
