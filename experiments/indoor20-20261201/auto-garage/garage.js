import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const steel = () => toon('#8a9098');
const steelDark = () => toon('#4a5056');
const chrome = () => toon('#c5c8d0');
const rust = () => toon('#6a4a32');
const rubber = () => toon('#1e1e20');
const yellow = () => toon('#d9a01a');
const red = () => toon('#c0392b');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}
function addCylZ(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

function car(g, x, y, z, rotY, body = '#3a5a8a') {
  const grp = new THREE.Group();
  const col = toon(body);
  // lower body, hood, trunk, cabin — stepped silhouette instead of two boxes
  addBox(grp, 1.72, 0.36, 3.55, col, 0, 0.5, 0);
  addBox(grp, 1.6, 0.16, 0.95, col, 0, 0.76, -1.18);
  addBox(grp, 1.6, 0.18, 0.72, col, 0, 0.77, 1.32);
  addBox(grp, 1.46, 0.36, 1.52, col, 0, 0.98, 0.06);
  const glass = toon('#8ab0c8', { emissive: '#6a88a0', emissiveIntensity: 0.22 });
  const ws = addBox(grp, 1.36, 0.34, 0.04, glass, 0, 0.98, -0.82);
  ws.rotation.x = -0.48;
  const rs = addBox(grp, 1.36, 0.28, 0.04, glass, 0, 0.96, 0.84);
  rs.rotation.x = 0.38;
  addBox(grp, 0.04, 0.24, 1.32, glass, -0.72, 0.98, 0.06);
  addBox(grp, 0.04, 0.24, 1.32, glass, 0.72, 0.98, 0.06);
  // fenders
  for (const [wx, wz] of [[-0.86, -1.15], [0.86, -1.15], [-0.86, 1.15], [0.86, 1.15]]) {
    addBox(grp, 0.12, 0.2, 0.55, col, wx, 0.5, wz);
  }
  // wheels + rims + hub
  for (const [wx, wz] of [[-0.78, -1.15], [0.78, -1.15], [-0.78, 1.15], [0.78, 1.15]]) {
    addCylX(grp, 0.3, 0.2, rubber(), wx, 0.3, wz, 16);
    addCylX(grp, 0.18, 0.1, chrome(), wx, 0.3, wz, 12);
    addCylX(grp, 0.06, 0.12, steelDark(), wx, 0.3, wz, 8);
  }
  addBox(grp, 1.55, 0.12, 0.16, steelDark(), 0, 0.42, -1.82);
  addBox(grp, 1.55, 0.12, 0.16, steelDark(), 0, 0.42, 1.82);
  const lamp = toon('#f4f0d0', { emissive: '#fff4c0', emissiveIntensity: 0.45 });
  addBox(grp, 0.3, 0.1, 0.08, lamp, -0.48, 0.54, -1.86);
  addBox(grp, 0.3, 0.1, 0.08, lamp, 0.48, 0.54, -1.86);
  addBox(grp, 0.24, 0.09, 0.07, red(), 0.5, 0.54, 1.86);
  addBox(grp, 0.24, 0.09, 0.07, red(), -0.5, 0.54, 1.86);
  addBox(grp, 0.12, 0.08, 0.06, col, -0.88, 0.92, -0.7);
  addBox(grp, 0.12, 0.08, 0.06, col, 0.88, 0.92, -0.7);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
  return grp;
}

function twoPostLift(g, x, z, carY) {
  const grp = new THREE.Group();
  const armY = carY + 0.18;
  for (const sx of [-1.15, 1.15]) {
    addBox(grp, 0.18, 3.35, 0.22, yellow(), sx, 1.7, 0);
    addBox(grp, 0.22, 0.12, 0.26, steelDark(), sx, 0.06, 0);
    // sliding carriage on each post
    addBox(grp, 0.3, 0.34, 0.38, steelDark(), sx, armY, 0);
    addBox(grp, 0.06, 0.22, 0.28, yellow(), sx + (sx > 0 ? -0.14 : 0.14), armY, 0);
    const inward = sx > 0 ? -1 : 1;
    // shoulder + front/rear arms
    addBox(grp, 0.7, 0.09, 0.12, steel(), sx + inward * 0.4, armY, 0);
    for (const az of [-0.85, 0.85]) {
      addBox(grp, 0.1, 0.08, 0.9, steel(), sx + inward * 0.62, armY, az * 0.45);
      addBox(grp, 0.22, 0.07, 0.22, rubber(), sx + inward * 0.62, armY + 0.07, az);
    }
  }
  grp.position.set(x, 0, z);
  g.add(grp);
}

function toolChest(g, x, z, rotY) {
  const grp = new THREE.Group();
  addBox(grp, 0.85, 1.05, 0.5, red(), 0, 0.55, 0);
  addBox(grp, 0.88, 0.04, 0.52, steelDark(), 0, 1.08, 0);
  for (let i = 0; i < 5; i++) {
    addBox(grp, 0.8, 0.14, 0.48, toon('#8a1c1c'), 0, 0.18 + i * 0.18, 0.02);
    addBox(grp, 0.12, 0.03, 0.03, chrome(), 0, 0.18 + i * 0.18, 0.26);
  }
  for (const [lx, lz] of [[-0.32, -0.18], [0.32, -0.18], [-0.32, 0.18], [0.32, 0.18]]) {
    addCyl(grp, 0.04, 0.04, 0.05, rubber(), lx, 0.04, lz, 8);
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function wrenchBoard(g, x, z, rotY) {
  const grp = new THREE.Group();
  addBox(grp, 1.8, 1.35, 0.05, toon('#c4a06a'), 0, 1.5, 0);
  function wrench(lx, ly, open) {
    addCyl(grp, 0.012, 0.014, 0.22, steel(), lx, ly, 0.04, 8);
    if (open) {
      addBox(grp, 0.06, 0.04, 0.018, steel(), lx, ly + 0.13, 0.04);
      addBox(grp, 0.014, 0.04, 0.018, steel(), lx - 0.024, ly + 0.16, 0.04);
      addBox(grp, 0.014, 0.04, 0.018, steel(), lx + 0.024, ly + 0.16, 0.04);
    } else {
      addCyl(grp, 0.03, 0.03, 0.018, steel(), lx, ly + 0.13, 0.04, 10);
    }
  }
  for (let i = 0; i < 8; i++) wrench(-0.7 + i * 0.2, 1.85, i % 2 === 0);
  for (let i = 0; i < 8; i++) wrench(-0.7 + i * 0.2, 1.35, i % 2 === 1);
  // socket rail
  addBox(grp, 1.5, 0.08, 0.06, steelDark(), 0, 0.95, 0.05);
  for (let i = 0; i < 10; i++) addCyl(grp, 0.02, 0.022, 0.05, chrome(), -0.7 + i * 0.15, 1.02, 0.05, 8);
  const tag = labelMat('TOOLS', {
    w: 512, h: 128, bg: '#1e3a6a', fg: '#f6f0dc',
    font: '700 80px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.8, 0.16, 0.02, tag, 0, 2.25, 0.04);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function tireRack(g, x, z) {
  const grp = new THREE.Group();
  // Open frame on the back wall; tire faces point +Z toward the default camera.
  addBox(grp, 1.85, 0.06, 0.08, steelDark(), 0, 0.08, 0);
  addBox(grp, 0.08, 1.9, 0.08, steelDark(), -0.88, 0.95, 0);
  addBox(grp, 0.08, 1.9, 0.08, steelDark(), 0.88, 0.95, 0);
  addBox(grp, 1.85, 0.05, 0.08, steel(), 0, 0.66, 0);
  addBox(grp, 1.85, 0.05, 0.08, steel(), 0, 1.24, 0);
  addBox(grp, 1.85, 0.05, 0.08, steel(), 0, 1.82, 0);
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 3; i++) {
      addCylZ(grp, 0.28, 0.2, rubber(), -0.64 + i * 0.64, 0.38 + r * 0.58, 0.14, 16);
      addCylZ(grp, 0.13, 0.08, chrome(), -0.64 + i * 0.64, 0.38 + r * 0.58, 0.14, 12);
    }
  }
  grp.position.set(x, 0, z);
  g.add(grp);
}

function workbenchVice(g, x, z) {
  // vice only — the square_table GLB is the bench
  const grp = new THREE.Group();
  addBox(grp, 0.42, 0.14, 0.3, steelDark(), 0, 0, 0);
  addBox(grp, 0.12, 0.26, 0.28, steel(), -0.1, 0.16, 0);
  addBox(grp, 0.12, 0.26, 0.28, steel(), 0.14, 0.16, 0);
  addCylX(grp, 0.03, 0.4, chrome(), 0.1, 0.16, 0, 8);
  addCylZ(grp, 0.1, 0.03, steelDark(), 0.32, 0.16, 0, 12);
  addCylX(grp, 0.016, 0.22, chrome(), 0.32, 0.16, 0, 8);
  addBox(grp, 0.1, 0.07, 0.2, rust(), 0.02, 0.24, 0);
  grp.position.set(x, 0.92, z);
  // face the room so the screw wheel reads in the corner shot
  grp.rotation.y = -0.6;
  g.add(grp);
}

function oilPan(g, x, z) {
  addBox(g, 0.7, 0.08, 0.9, steelDark(), x, 0.08, z);
  addBox(g, 0.62, 0.06, 0.82, toon('#2a2418'), x, 0.1, z);
}

function ceilingLights(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const housing = steel();
  const tube = toon('#fff7dc', { emissive: '#fff1b8', emissiveIntensity: 0.95 });
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 1.1 + i * ((D - 2.0) / 4);
    for (const x of [-3.2, 0, 3.2]) {
      noShadow(addBox(g, 1.8, 0.06, 0.32, housing, x, H - 0.22, z), false);
      noShadow(addCylX(g, 0.03, 1.6, tube, x, H - 0.26, z - 0.06, 10), false);
      noShadow(addCylX(g, 0.03, 1.6, tube, x, H - 0.26, z + 0.06, 10), false);
    }
  }
}

function signAndDoor(g, layout) {
  const { depth: D, height: H } = layout.meta.room;
  const sign = labelMat(['SERVICE BAY'], {
    w: 1400, h: 280, bg: '#d9a01a', fg: '#1a1a1a',
    font: '700 150px "Noto Sans", sans-serif', border: '#1a1a1a', borderW: 20,
  });
  addBox(g, 2.5, 0.5, 0.06, sign, 2.05, 3.72, -D / 2 + 0.1);
  // closed roll-up suggestion + personnel door
  const z = D / 2 - 0.02;
  addBox(g, 3.6, 3.2, 0.08, toon('#6a7076'), 0, 1.7, z);
  addBox(g, 3.7, 0.12, 0.1, steelDark(), 0, 3.3, z - 0.02);
  addBox(g, 0.95, 2.1, 0.06, rust(), -4.4, 1.05, z);
  addCyl(g, 0.02, 0.02, 0.04, yellow(), -4.05, 1.05, z - 0.06, 8);
}

function floorPaint(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const conc = toon('#7a7874');
  const conc2 = toon('#6e6c68');
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 11; j++) {
      noShadow(addBox(g, 0.82, 0.012, 0.82, (i + j) % 2 ? conc : conc2,
        -W / 2 + 0.5 + i * 0.86, 0.006, -D / 2 + 0.5 + j * 0.84), true);
    }
  }
  // bay lines
  noShadow(addBox(g, 0.08, 0.014, D - 2.2, yellow(), -0.7, 0.012, 0), true);
  noShadow(addBox(g, 0.08, 0.014, D - 2.2, yellow(), 0.7, 0.012, 0), true);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.12 });
  floorPaint(g, layout);
  ceilingLights(g, layout);
  signAndDoor(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const lift = layout.fixtures.lift;
  twoPostLift(g, lift.x, lift.z, lift.carY);
  car(g, lift.x, lift.carY, lift.z, 0, '#3a5a8a');
  oilPan(g, lift.x, lift.z);
  const fl = layout.fixtures.floorCar;
  car(g, fl.x, 0, fl.z, 0, '#8a2f2f');
  toolChest(g, -5.35, 2.4, Math.PI / 2);
  toolChest(g, -5.35, 3.15, Math.PI / 2);
  wrenchBoard(g, -2.85, -4.55, 0);
  tireRack(g, 3.55, -4.5);
  workbenchVice(g, 5.05, 2.62);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Service Bay — T toon · U unlit · 1/2/3 cams' });
