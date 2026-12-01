import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const sceneDir = path.resolve(import.meta.dirname, '..');
const repoDir = path.resolve(sceneDir, '../../..');
const layout = JSON.parse(fs.readFileSync(path.join(sceneDir, 'layout.json'), 'utf8'));
const lib = fs.readFileSync(path.join(sceneDir, 'scene_lib.js'), 'utf8');
const scene = fs.readFileSync(path.join(sceneDir, 'scene.js'), 'utf8');
const slug = 'herbal-pharmacy';

function facing(rot) {
  return { x: Math.sin(rot || 0), z: Math.cos(rot || 0) };
}

function insideRoom(pos, room, margin, label) {
  const [x, y, z] = pos;
  assert.ok(Math.abs(x) < room.width / 2 - margin, `${label} x=${x}`);
  assert.ok(Math.abs(z) < room.depth / 2 - margin, `${label} z=${z}`);
  if (y != null) assert.ok(y >= -0.02 && y < room.height - 0.15, `${label} y=${y}`);
}

test('vendor and shared GLBs are symlinks, not copies', () => {
  const vendor = fs.lstatSync(path.join(sceneDir, 'vendor'));
  assert.equal(vendor.isSymbolicLink(), true);
  const vendorReal = fs.realpathSync(path.join(sceneDir, 'vendor'));
  assert.ok(vendorReal.startsWith(repoDir));
  assert.match(vendorReal, /cafe\/vendor$/);
  for (const spec of Object.values(layout.assets)) {
    const link = path.join(sceneDir, spec.glb);
    const st = fs.lstatSync(link);
    assert.equal(st.isSymbolicLink(), true, spec.glb);
    const real = fs.realpathSync(link);
    assert.ok(real.startsWith(repoDir), real);
    assert.equal(real.includes(`${path.sep}${slug}${path.sep}`), false, real);
    assert.ok(fs.statSync(real).size > 500, real);
  }
});

test('toon is hard-stepped and unlit is basic; cameras are keyed', () => {
  assert.match(lib, /export const TOON_STOPS = \[0\.42, 0\.64, 0\.82, 1\]/);
  assert.match(lib, /NearestFilter/);
  assert.match(lib, /PCFShadowMap/);
  assert.match(lib, /MeshBasicMaterial/);
  assert.match(lib, /NoToneMapping/);
  assert.match(lib, /e\.key === '1'/);
  assert.match(lib, /e\.key === '2'/);
  assert.match(lib, /e\.key === '3'/);
  const unlit = lib.slice(lib.indexOf('function toUnlitMaterial'), lib.indexOf('export function applyShading'));
  assert.equal(unlit.includes('MeshToonMaterial'), false);
  assert.match(unlit, /MeshBasicMaterial/);
});

test('photo refs are links only', () => {
  const refs = fs.readdirSync(path.join(sceneDir, 'refs'));
  for (const name of refs) assert.equal(/\.(png|jpe?g|webp)$/i.test(name), false, name);
  const sources = fs.readFileSync(path.join(sceneDir, 'refs', 'SOURCES.md'), 'utf8');
  assert.match(sources, /https:\/\//);
  assert.equal(sources.includes('!['), false);
});

test('room is fully enclosed and cameras sit inside under the ceiling', () => {
  assert.match(scene, /makeEnclosedRoom/);
  const room = layout.meta.room;
  for (const [name, cam] of Object.entries({ default: layout.camera, ...layout.cameraPresets })) {
    insideRoom(cam.position, room, 0.25, `cam ${name}`);
    assert.ok(cam.position[1] < room.height - 0.25, `${name} under ceiling`);
    insideRoom(cam.target, room, 0.1, `target ${name}`);
  }
});

test('instances stay inside the room and GLB kinds are declared', () => {
  const room = layout.meta.room;
  const ids = new Set();
  for (const inst of layout.instances) {
    assert.ok(layout.assets[inst.kind], inst.kind);
    assert.equal(ids.has(inst.id), false, inst.id);
    ids.add(inst.id);
    insideRoom(inst.position, room, 0.12, inst.id);
  }
});


test('waiting chairs face the dispensing counter; walkway stays clear', () => {
  const chairs = layout.instances.filter((i) => i.kind === 'dining_chair');
  assert.equal(chairs.length, 2);
  for (const ch of chairs) {
    const f = facing(ch.rotationY);
    assert.ok(f.z < -0.9, `${ch.id} should face -Z, got ${JSON.stringify(f)}`);
  }
  const counterFront = layout.places.counter.z + layout.places.counter.d / 2;
  const waitZ = layout.places.wait.z;
  assert.ok(waitZ - counterFront > 2.0, `walkway ${waitZ - counterFront}`);
  assert.match(scene, /steelyard|戥秤|cabinet/);
  assert.match(scene, /HERBS/);
});

