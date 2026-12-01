import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const layout = JSON.parse(fs.readFileSync(path.join(root, 'layout.json'), 'utf8'));
const { width: W, depth: D, height: H } = layout.meta.room;

function insideRoom(pos, label, pad = 0.2) {
  const [x, y, z] = pos;
  assert.ok(Math.abs(x) < W / 2 - pad, `${label} x ${x} outside room`);
  assert.ok(Math.abs(z) < D / 2 - pad, `${label} z ${z} outside room`);
  assert.ok(y > 0.15 && y < H - 0.15, `${label} y ${y} not under the ceiling`);
}

assert.equal(layout.meta.title, "Gymnastics hall");
assert.ok(W >= 13 && D >= 10 && H >= 4.8, 'room scale too small');

for (const [kind, spec] of Object.entries(layout.assets || {})) {
  const glb = path.join(root, spec.glb);
  assert.ok(fs.existsSync(glb), `missing glb ${spec.glb}`);
  assert.ok(spec.targetHeight > 0.05 && spec.targetHeight < 2.6, `${kind} height`);
}

const ids = new Set();
for (const inst of layout.instances || []) {
  assert.ok(layout.assets[inst.kind], `instance ${inst.id} kind`);
  assert.ok(!ids.has(inst.id), `duplicate id ${inst.id}`);
  ids.add(inst.id);
  const [x, y, z] = inst.position;
  assert.ok(Math.abs(x) < W / 2 + 0.2, `${inst.id} x ${x} outside room`);
  assert.ok(Math.abs(z) < D / 2 + 0.2, `${inst.id} z ${z} outside room`);
  assert.ok(y >= -0.01 && y < H, `${inst.id} y ${y}`);
}

for (const key of ['default', 'corner', 'close']) {
  const cam = layout.cameraPresets[key];
  assert.ok(cam, `missing camera ${key}`);
  insideRoom(cam.position, `camera ${key}`);
  assert.ok(cam.target, `camera ${key} target`);
  assert.ok(cam.target[1] > 0 && cam.target[1] < H, `camera ${key} target height`);
}

  assert.ok(layout.anchors.floor, 'missing anchor floor');
  assert.ok(layout.anchors.pommel, 'missing anchor pommel');
  assert.ok(layout.anchors.pbars, 'missing anchor pbars');
  assert.ok(layout.anchors.beam, 'missing anchor beam');
  assert.ok(layout.anchors.vault, 'missing anchor vault');
  assert.ok(layout.anchors.foamPit, 'missing anchor foamPit');
  assert.ok(layout.anchors.chalk, 'missing anchor chalk');


const notes = (layout.meta.notes || []).join(' ').toLowerCase();
for (const word of ["pommel", "parallel", "beam", "vault", "foam"]) {
  assert.ok(notes.includes(word), `notes should mention ${word}`);
}

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(html.includes('scene.js'));
assert.ok(html.includes('./vendor/three.module.js'));
assert.ok(fs.existsSync(path.join(root, 'vendor', 'three.module.js')), 'vendor symlink');
assert.ok(fs.lstatSync(path.join(root, 'vendor')).isSymbolicLink(), 'vendor is a symlink');
assert.ok(fs.existsSync(path.join(root, 'scene.js')), 'scene.js');
assert.ok(fs.existsSync(path.join(root, 'refs', 'SOURCES.md')), 'refs/SOURCES.md');
assert.ok(fs.existsSync(path.join(root, 'refs', 'GAP.md')), 'refs/GAP.md');

console.log(`gymnastics-hall layout ok — room ${W}×${D}×${H}, ${(layout.instances || []).length} instances`);
