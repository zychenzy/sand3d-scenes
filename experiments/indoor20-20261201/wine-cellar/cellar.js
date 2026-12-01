import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const oak = () => toon('#8a5a32');
const oakDark = () => toon('#5a3a20');
const hoop = () => toon('#2a1a10');
const brick = () => toon('#8a4a3a');
const brickDark = () => toon('#6a3228');
const glass = () => toon('#c8d0b8', { emissive: '#889070', emissiveIntensity: 0.12 });
const wine = () => toon('#4a1020');
const cream = () => toon('#f0e4c8');

function addCylX(g, r, len, mat, x, y, z, seg = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}
function addCylZ(g, r, len, mat, x, y, z, seg = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

function barrel(g, x, y, z, rotY = 0, axis = 'z') {
  const grp = new THREE.Group();
  addCylZ(grp, 0.28, 0.62, oak(), 0, 0, 0, 16);
  addCylZ(grp, 0.3, 0.04, hoop(), 0, 0, -0.22, 16);
  addCylZ(grp, 0.3, 0.04, hoop(), 0, 0, 0.22, 16);
  addCylZ(grp, 0.29, 0.03, oakDark(), 0, 0, -0.31, 16);
  addCylZ(grp, 0.29, 0.03, oakDark(), 0, 0, 0.31, 16);
  if (axis === 'x') grp.rotation.y = Math.PI / 2;
  grp.rotation.y += rotY;
  grp.position.set(x, y, z);
  g.add(grp);
}

function barrelRack(g, x, z, faceX, rows = 2, cols = 4) {
  // Open timber frame; barrel ends face into the room (along X).
  const grp = new THREE.Group();
  const span = (cols - 1) * 0.7;
  addBox(grp, 0.08, 1.35, 0.08, oakDark(), 0, 0.67, -span / 2 - 0.2);
  addBox(grp, 0.08, 1.35, 0.08, oakDark(), 0, 0.67, span / 2 + 0.2);
  addBox(grp, 0.08, 0.06, span + 0.5, oak(), 0, 0.06, 0);
  addBox(grp, 0.08, 0.06, span + 0.5, oak(), 0, 0.66, 0);
  addBox(grp, 0.08, 0.06, span + 0.5, oak(), 0, 1.28, 0);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      barrel(grp, 0, 0.34 + r * 0.66, -span / 2 + c * 0.7, 0, 'x');
    }
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = faceX < 0 ? Math.PI : 0;
  g.add(grp);
}

function diamondBins(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.12;
  addBox(g, 6.4, 2.35, 0.16, oakDark(), 0, 1.25, z);
  const colors = ['#4a1020', '#6a1830', '#3a0c18', '#5a2040', '#2a0810'];
  let n = 0;
  for (let row = 0; row < 6; row++) {
    const odd = row % 2;
    const count = odd ? 10 : 11;
    for (let i = 0; i < count; i++) {
      const x = -2.7 + (odd ? 0.28 : 0) + i * 0.54;
      const y = 0.35 + row * 0.36;
      // diamond cell
      const cell = new THREE.Group();
      addBox(cell, 0.06, 0.4, 0.06, oak(), -0.16, 0, 0);
      addBox(cell, 0.06, 0.4, 0.06, oak(), 0.16, 0, 0);
      addCylZ(cell, 0.035, 0.22, toon(colors[n % colors.length]), 0, 0.02, 0.08, 8);
      addCylZ(cell, 0.02, 0.08, cream(), 0, 0.02, 0.2, 8);
      cell.position.set(x, y, z + 0.1);
      g.add(cell);
      n += 1;
    }
  }
}

function serviceCounter(g) {
  addBox(g, 1.4, 0.1, 0.6, oak(), 2.8, 0.92, 2.85);
  addBox(g, 1.3, 0.86, 0.5, oakDark(), 2.8, 0.43, 2.85);
  // decanter
  addCyl(g, 0.05, 0.07, 0.12, glass(), 3.15, 1.04, 2.85, 12);
  addCyl(g, 0.02, 0.02, 0.08, glass(), 3.15, 1.14, 2.85, 8);
  addCyl(g, 0.035, 0.03, 0.04, wine(), 3.15, 1.02, 2.85, 8);
  // corkscrew
  addBox(g, 0.14, 0.025, 0.035, oakDark(), 2.55, 0.95, 2.7);
  const ste = toon('#c5c8d0');
  addCyl(g, 0.008, 0.008, 0.09, ste, 2.62, 1.0, 2.7, 8);
}

function vaultCeiling(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = oakDark();
  // ridge + rafters to read as a vault
  addBox(g, 0.16, 0.16, D - 0.2, beam, 0, H - 0.22, 0);
  for (let i = 0; i < 6; i++) {
    const z = -D / 2 + 0.7 + i * ((D - 1.4) / 5);
    addBox(g, W - 0.25, 0.1, 0.12, beam, 0, H - 0.5, z);
    const r = new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 0.15, 0.08, 0.1), oak());
    r.position.set(-W / 4, H - 0.36, z);
    r.rotation.z = 0.28;
    r.castShadow = true; r.receiveShadow = true;
    g.add(r);
    const r2 = r.clone();
    r2.position.x = W / 4;
    r2.rotation.z = -0.28;
    g.add(r2);
  }
}

function brickWalls(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  // overlay brick courses on the long walls (not covering bins)
  for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) {
    for (let row = 0; row < 14; row++) {
      const odd = row % 2;
      for (let i = 0; i < 12; i++) {
        const z = -D / 2 + 0.4 + i * 0.64 + (odd ? 0.32 : 0);
        noShadow(addBox(g, 0.04, 0.14, 0.58, (i + row) % 2 ? brick() : brickDark(),
          x, 0.2 + row * 0.16, z), true);
      }
    }
  }
}

function stoneFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#6a4a32');
  const b = toon('#5a3c28');
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 8; j++) {
      noShadow(addBox(g, 0.92, 0.014, 0.95, (i + j) % 2 ? a : b,
        -W / 2 + 0.5 + i * 0.96, 0.008, -D / 2 + 0.5 + j * 0.96), true);
    }
  }
}

function signAndDoor(g, layout) {
  const { depth: D } = layout.meta.room;
  const sign = labelMat(['CAVE  ·  酒窖'], {
    w: 1200, h: 280, bg: '#3a2418', fg: '#f0e4c8',
    font: '700 120px "Noto Serif CJK JP", "Noto Sans", serif', border: '#c4a06a', borderW: 18,
  });
  addBox(g, 2.4, 0.4, 0.05, sign, 0, 2.85, -D / 2 + 0.18);
  const z = D / 2 - 0.02;
  addBox(g, 1.15, 2.15, 0.08, oak(), 0, 1.08, z);
  addBox(g, 1.25, 2.24, 0.05, oakDark(), 0, 1.12, z - 0.04);
  addCyl(g, 0.02, 0.02, 0.04, toon('#c6a15a'), 0.42, 1.05, z - 0.08, 8);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  stoneFloor(g, layout);
  brickWalls(g, layout);
  vaultCeiling(g, layout);
  diamondBins(g, layout);
  signAndDoor(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  barrelRack(g, -4.35, -0.6, 1, 2, 4);
  barrelRack(g, -4.35, 2.1, 1, 2, 3);
  barrelRack(g, 4.35, -0.8, -1, 2, 4);
  serviceCounter(g);
  // open bottle on the tasting table
  addCyl(g, 0.03, 0.03, 0.18, wine(), 0.4, 0.88, 0.2, 10);
  addCyl(g, 0.015, 0.015, 0.08, wine(), 0.4, 1.01, 0.2, 8);
  addCyl(g, 0.02, 0.02, 0.03, cream(), 0.4, 1.06, 0.2, 8);
  function glass(x, z) {
    addCyl(g, 0.035, 0.03, 0.08, toon('#e8f0f4', { transparent: true, opacity: 0.55 }), x, 0.86, z, 10);
    addCyl(g, 0.008, 0.008, 0.08, toon('#d0d8dc'), x, 0.78, z, 8);
    addCyl(g, 0.03, 0.03, 0.01, toon('#d0d8dc'), x, 0.73, z, 10);
    addCyl(g, 0.028, 0.028, 0.03, toon('#6a1830', { transparent: true, opacity: 0.65 }), x, 0.84, z, 10);
  }
  glass(0.28, 0.5);
  glass(0.78, 0.22);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Wine Cellar — T toon · U unlit · 1/2/3 cams' });
