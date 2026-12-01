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


test('cheese-shop layout contract', () => {
  assert.equal(layout.meta.title, 'Fromagerie');
  assert.ok(W >= 9.5 && D >= 7.5 && H >= 3.1, 'room has shop scale');
  for (const [kind, spec] of Object.entries(layout.assets)) {
    assert.ok(fs.existsSync(path.join(root, spec.glb)), `missing glb ${spec.glb}`);
    assert.ok(spec.targetHeight > 0.05 && spec.targetHeight < 2.5, `${kind} height`);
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
  const stools = layout.instances.filter((i) => i.kind === 'bar_stool');
  assert.ok(stools.length >= 2, 'tasting stools');
  const bar = layout.anchors.counter;
  for (const s of stools) {
    assert.ok(Math.abs(s.rotationY) < 0.2, `${s.id} faces the counter`);
    assert.ok(s.position[2] > bar.z + bar.d / 2 + 0.2, `${s.id} on the customer side`);
  }
  assert.ok(ids.has('feature_plinth') && ids.has('board_left'));
  for (const key of ['default', 'corner', 'close']) insideRoom(layout.cameraPresets[key].position, `camera ${key}`);
  const notes = layout.meta.notes.join(' ').toLowerCase();
  assert.ok(notes.includes('fromagerie') && notes.includes('affinage'));
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('scene.js') && fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink());
  console.log(`cheese-shop layout ok — ${layout.instances.length} instances`);
});
