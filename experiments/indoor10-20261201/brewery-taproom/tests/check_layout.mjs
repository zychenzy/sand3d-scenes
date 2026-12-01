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


test('brewery-taproom layout contract', () => {
  assert.equal(layout.meta.title, 'Brewery taproom');
  assert.ok(W >= 10 && D >= 8 && H >= 3.2, 'room has taproom scale');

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

  const stools = layout.instances.filter((i) => i.id.startsWith('stool_'));
  assert.ok(stools.length >= 6, 'row of barstools');
  const bar = layout.anchors.bar;
  for (const s of stools) {
    assert.ok(Math.abs(s.rotationY) < 0.2, `${s.id} faces the bar (default stool faces -Z)`);
    assert.ok(s.position[2] > bar.z + bar.d / 2 + 0.3, `${s.id} sits on the customer side`);
  }

  // Mid-room aisle between stools and barrel tables
  const stoolZ = Math.max(...stools.map((s) => s.position[2]));
  const barrelZ = Math.min(layout.anchors.barrelA.z, layout.anchors.barrelB.z, layout.anchors.barrelC.z);
  assert.ok(barrelZ - stoolZ > 1.2, `aisle ${barrelZ - stoolZ} too tight`);

  for (const key of ['default', 'corner', 'close']) {
    const cam = layout.cameraPresets[key];
    assert.ok(cam, `missing camera ${key}`);
    insideRoom(cam.position, `camera ${key}`);
  }

  const notes = layout.meta.notes.join(' ').toLowerCase();
  assert.ok(notes.includes('ferment') && notes.includes('tap') && notes.includes('ipa'));

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('scene.js'));
  assert.ok(html.includes('./vendor/three.module.js'));
  assert.ok(fs.existsSync(path.join(root, 'vendor', 'three.module.js')), 'vendor symlink');
  assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink(), 'vendor is a symlink');

  console.log(`brewery-taproom layout ok — ${layout.instances.length} instances, ${stools.length} stools`);
});
