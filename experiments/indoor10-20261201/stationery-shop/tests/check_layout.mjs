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


test('stationery-shop layout contract', () => {
  assert.equal(layout.meta.title, 'Paper & Ink stationery');
  assert.ok(W >= 9.5 && D >= 7.5 && H >= 3.1, 'room has boutique scale');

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

  assert.ok(ids.has('test_desk') && ids.has('test_stool') && ids.has('vitrine_a'));
  const chair = layout.instances.find((i) => i.id === 'test_stool');
  const desk = layout.instances.find((i) => i.id === 'test_desk');
  assert.ok(Math.abs(chair.rotationY + Math.PI / 2) < 0.2, 'testing stool faces -X toward the desk');
  assert.ok(chair.position[0] > desk.position[0] + 0.5, 'stool sits on the room side of the desk');

  const tables = layout.instances.filter((i) => i.kind === 'square_table');
  assert.ok(tables.length >= 2, 'tiered notebook tables');
  const gap = dist(tables[0].position, tables[1].position);
  assert.ok(gap > 1.4, `table walkway ${gap}`);

  const inks = layout.instances.filter((i) => i.kind === 'jam_jar');
  assert.ok(inks.length >= 8, 'ink bottle row');
  const cases = layout.instances.filter((i) => i.kind === 'museum_vitrine');
  assert.ok(cases.length >= 3, 'pen display cases');

  for (const key of ['default', 'corner', 'close']) {
    const cam = layout.cameraPresets[key];
    assert.ok(cam, `missing camera ${key}`);
    insideRoom(cam.position, `camera ${key}`);
  }

  const notes = layout.meta.notes.join(' ').toLowerCase();
  assert.ok(notes.includes('stationery') && notes.includes('ink') && !notes.includes('calligraphy classroom') === false || notes.includes('not a bookstore'));

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('scene.js'));
  assert.ok(fs.existsSync(path.join(root, 'vendor', 'three.module.js')), 'vendor symlink');
  assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink(), 'vendor is a symlink');

  console.log(`stationery-shop layout ok — ${layout.instances.length} instances, ${cases.length} vitrines, ${inks.length} jars`);
});
