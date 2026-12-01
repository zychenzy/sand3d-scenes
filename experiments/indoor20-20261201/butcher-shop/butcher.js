import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const wood = () => toon('#8a5a32');
const woodDark = () => toon('#5a3a20');
const tile = () => toon('#f4f1ea');
const tileLine = () => toon('#d8d0c4');
const steel = () => toon('#b0b6bc');
const steelDark = () => toon('#5a6168');
const meat = () => toon('#8a2a28');
const meatLight = () => toon('#c45a50');
const fat = () => toon('#f0d8c0');
const sausage = () => toon('#6a2a24');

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

function butcherBlock(g, layout) {
  const a = layout.anchors.block;
  addBox(g, a.w, 0.14, a.d, wood(), a.x, a.h, a.z);
  addBox(g, a.w - 0.1, a.h - 0.02, a.d - 0.12, woodDark(), a.x, (a.h - 0.02) / 2, a.z);
  addBox(g, a.w + 0.04, 0.04, 0.06, woodDark(), a.x, a.h + 0.08, a.z + a.d / 2 - 0.02);
  // scale
  addCyl(g, 0.12, 0.12, 0.06, steelDark(), a.x - 1.1, a.h + 0.1, a.z, 16);
  addBox(g, 0.08, 0.35, 0.08, steel(), a.x - 1.1, a.h + 0.3, a.z);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 16), steel());
  dish.position.set(a.x - 1.1, a.h + 0.5, a.z);
  dish.castShadow = true; g.add(dish);
  addBox(g, 0.2, 0.08, 0.12, meatLight(), a.x - 1.1, a.h + 0.56, a.z);
  // paper wrap roll
  addCylX(g, 0.06, 0.4, toon('#f4efe6'), a.x + 0.15, a.h + 0.2, a.z - 0.28, 12);
  addBox(g, 0.08, 0.18, 0.08, woodDark(), a.x + 0.15, a.h + 0.1, a.z - 0.28);
  // knife rack
  addBox(g, 0.36, 0.06, 0.1, woodDark(), a.x - 0.4, a.h + 0.05, a.z - 0.3);
  for (let i = 0; i < 5; i++) {
    addBox(g, 0.02, 0.22, 0.03, steel(), a.x - 0.54 + i * 0.07, a.h + 0.16, a.z - 0.3);
    addBox(g, 0.03, 0.07, 0.025, wood(), a.x - 0.54 + i * 0.07, a.h + 0.05, a.z - 0.3);
  }
}

function hangingCuts(g, layout) {
  const { depth: D } = layout.meta.room;
  // rail along the back wall
  addCylX(g, 0.03, 4.6, steelDark(), -0.4, 2.15, -D / 2 + 0.45, 10);
  const xs = [-2.1, -1.3, -0.5, 0.3, 1.1];
  xs.forEach((x, i) => {
    noShadow(addCyl(g, 0.012, 0.012, 0.2, steel(), x, 2.05, -D / 2 + 0.45, 8), false);
    if (i % 2 === 0) {
      // ham / primal — no cast, they stamped hard-shadow acne on the tile
      noShadow(addCyl(g, 0.14, 0.18, 0.45, meat(), x, 1.7, -D / 2 + 0.45, 12), true);
      noShadow(addCyl(g, 0.08, 0.1, 0.12, fat(), x, 1.92, -D / 2 + 0.45, 10), true);
    } else {
      for (let k = 0; k < 4; k++) {
        noShadow(addCyl(g, 0.04, 0.045, 0.16, sausage(), x, 1.9 - k * 0.17, -D / 2 + 0.45, 8), true);
      }
    }
  });
}

function fridgeCase(g, x, z) {
  const grp = new THREE.Group();
  // Hollow case: solid back / sides / top, glass toward the customer (-X).
  addBox(grp, 0.06, 1.35, 2.4, steel(), 0.52, 0.7, 0); // back (+X)
  addBox(grp, 1.1, 1.35, 0.06, steel(), 0, 0.7, -1.17);
  addBox(grp, 1.1, 1.35, 0.06, steel(), 0, 0.7, 1.17);
  addBox(grp, 1.1, 0.08, 2.4, steelDark(), 0, 1.4, 0);
  addBox(grp, 1.1, 0.08, 2.4, steel(), 0, 0.04, 0);
  const glass = toon('#c8dce8', { transparent: true, opacity: 0.28, side: THREE.DoubleSide });
  noShadow(addBox(grp, 0.03, 1.2, 2.22, glass, -0.55, 0.7, 0), false);
  for (let r = 0; r < 3; r++) {
    addBox(grp, 0.9, 0.03, 2.15, steel(), 0.05, 0.3 + r * 0.38, 0);
    for (let i = 0; i < 5; i++) {
      addBox(grp, 0.28, 0.08, 0.28, (i + r) % 2 ? meat() : meatLight(), 0.0, 0.38 + r * 0.38, -0.85 + i * 0.42);
    }
  }
  const tag = labelMat('CHILLED', {
    w: 512, h: 128, bg: '#1a1a1a', fg: '#f4ead0',
    font: '700 72px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.04, 0.16, 0.7, tag, -0.56, 1.25, 0);
  grp.position.set(x, 0, z);
  g.add(grp);
}

function chalkboardOverlay(g, layout) {
  // extra high-contrast cuts list on a plate in front of / on the GLB board
  const mat = labelMat(['CUTS', 'RIB  ·  LOIN', 'CHUCK · SHANK', 'SAUSAGE'], {
    w: 700, h: 900, bg: '#2a2a28', fg: '#f4ead0',
    fonts: [
      '700 120px "Noto Sans", sans-serif',
      '700 70px "Noto Sans", sans-serif',
      '700 70px "Noto Sans", sans-serif',
      '700 70px "Noto Sans", sans-serif',
    ],
    border: '#f4ead0', borderW: 16, gap: 1.15,
  });
  const { depth: D } = layout.meta.room;
  // Clear of the hanging rail (x -2.1..1.1): place the list to the left.
  addBox(g, 0.95, 1.15, 0.04, mat, -3.15, 1.75, -D / 2 + 0.14);
}

function shopSign(g, layout) {
  const { depth: D } = layout.meta.room;
  const sign = labelMat(['BUTCHER'], {
    w: 1200, h: 280, bg: '#7a1c1c', fg: '#f4ead0',
    font: '700 180px "Noto Sans", sans-serif', border: '#f4ead0', borderW: 20,
  });
  addBox(g, 2.8, 0.5, 0.06, sign, 0, 2.9, -D / 2 + 0.12);
}

function tileWalls(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  // wainscot tiles on lower walls
  for (const [axis, fixed] of [['x', -D / 2 + 0.09], ['x', D / 2 - 0.09], ['z', -W / 2 + 0.09], ['z', W / 2 - 0.09]]) {
    // skip drawing a full loop — add a simple tile band on back and sides
  }
  const h = 1.35;
  noShadow(addBox(g, W - 0.3, h, 0.03, tile(), 0, h / 2, -D / 2 + 0.09), false);
  addBox(g, 0.03, h, D - 0.3, tile(), -W / 2 + 0.09, h / 2, 0);
  addBox(g, 0.03, h, D - 0.3, tile(), W / 2 - 0.09, h / 2, 0);
  // grout lines, back wall only (visible)
  for (let i = 0; i < 16; i++) {
    noShadow(addBox(g, 0.012, h, 0.01, tileLine(), -W / 2 + 0.4 + i * 0.62, h / 2, -D / 2 + 0.11), false);
  }
  for (let r = 0; r < 5; r++) {
    noShadow(addBox(g, W - 0.4, 0.012, 0.01, tileLine(), 0, 0.25 + r * 0.28, -D / 2 + 0.11), false);
  }
}

function sawdustFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#d4c8b0');
  const b = toon('#c8baa0');
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 8; j++) {
      noShadow(addBox(g, 0.98, 0.012, 0.94, (i + j) % 2 ? a : b,
        -W / 2 + 0.55 + i * 1.0, 0.006, -D / 2 + 0.5 + j * 0.95), true);
    }
  }
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  noShadow(addBox(g, W - 0.25, 0.08, D - 0.25, toon('#eee8de'), 0, H - 0.1, 0), true);
  addBox(g, W - 0.4, 0.1, 0.12, woodDark(), 0, H - 0.22, 0);
}

function door(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = D / 2 - 0.02;
  addBox(g, 1.1, 2.15, 0.08, wood(), 0, 1.08, z);
  addBox(g, 1.2, 2.24, 0.05, woodDark(), 0, 1.12, z - 0.04);
  addCyl(g, 0.02, 0.02, 0.04, toon('#c6a15a'), 0.42, 1.05, z - 0.08, 8);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.12 });
  sawdustFloor(g, layout);
  tileWalls(g, layout);
  ceilingKit(g, layout);
  door(g, layout);
  shopSign(g, layout);
  chalkboardOverlay(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  butcherBlock(g, layout);
  hangingCuts(g, layout);
  fridgeCase(g, 3.2, -0.4);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Butcher — T toon · U unlit · 1/2/3 cams' });
