import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, addCylX, addCylZ, noShadow,
  makeEnclosedShell, addDoor, labelMat, canvasTexture,
} from './scene_lib.js';

const steel = () => toon('#8a9298');
const steelDark = () => toon('#3a3e44');
const chrome = () => toon('#c5ccd3');
const wood = () => toon('#c4a06a');
const woodDark = () => toon('#8a6238');
const leather = () => toon('#7a4a32');
const suede = () => toon('#d8c4a0');
const blueMat = () => toon('#2a5fa8');
const beige = () => toon('#e0d2b4');

function hallFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#d8cbb0');
  const b = toon('#cfc0a4');
  const tile = 1.0;
  const nx = Math.ceil(W / tile);
  const nz = Math.ceil(D / tile);
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      noShadow(addBox(g, tile - 0.02, 0.012, tile - 0.02, (i + j) % 2 ? a : b,
        -W / 2 + tile / 2 + i * tile, 0.006, -D / 2 + tile / 2 + j * tile), true);
    }
  }
}

function trussCeiling(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#4a5258');
  const can = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.9 });
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 1.2 + i * ((D - 2.2) / 4);
    // lattice truss — no cast so we don't slash the walls
    noShadow(addBox(g, W - 0.4, 0.08, 0.08, beam, 0, H - 0.22, z), true);
    noShadow(addBox(g, W - 0.4, 0.08, 0.08, beam, 0, H - 0.55, z), true);
    for (let k = 0; k < 9; k++) {
      const x = -W / 2 + 1.2 + k * ((W - 2.4) / 8);
      const diag = addBox(g, 0.04, 0.42, 0.04, beam, x, H - 0.38, z);
      diag.rotation.z = (k % 2 === 0) ? 0.55 : -0.55;
      noShadow(diag, false);
    }
    for (let k = 0; k < 6; k++) {
      const x = -5.0 + k * 2.0;
      noShadow(addCyl(g, 0.09, 0.1, 0.06, steel(), x, H - 0.62, z, 12), false);
      noShadow(addCyl(g, 0.05, 0.05, 0.04, can, x, H - 0.68, z, 10), false);
    }
  }
}

function springFloor(g, layout) {
  const a = layout.anchors.floor;
  addBox(g, a.w + 0.3, 0.08, a.d + 0.3, beige(), a.x, 0.05, a.z);
  addBox(g, a.w, 0.09, a.d, blueMat(), a.x, 0.1, a.z);
  // inner beige panel + white lines
  addBox(g, a.w - 0.5, 0.01, a.d - 0.5, beige(), a.x, 0.15, a.z);
  noShadow(addBox(g, a.w - 0.42, 0.012, 0.04, toon('#f4f0e6'), a.x, 0.155, a.z - a.d / 2 + 0.28), true);
  noShadow(addBox(g, a.w - 0.42, 0.012, 0.04, toon('#f4f0e6'), a.x, 0.155, a.z + a.d / 2 - 0.28), true);
  noShadow(addBox(g, 0.04, 0.012, a.d - 0.42, toon('#f4f0e6'), a.x - a.w / 2 + 0.28, 0.155, a.z), true);
  noShadow(addBox(g, 0.04, 0.012, a.d - 0.42, toon('#f4f0e6'), a.x + a.w / 2 - 0.28, 0.155, a.z), true);
}

function pommelHorse(g, layout) {
  const a = layout.anchors.pommel;
  const grp = new THREE.Group();
  // body
  addBox(grp, 0.36, 0.28, 1.55, leather(), 0, 1.05, 0);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.55, 16, 1, false, 0, Math.PI), leather());
  top.rotation.z = Math.PI / 2;
  top.rotation.y = Math.PI / 2;
  top.position.set(0, 1.19, 0);
  top.castShadow = true; top.receiveShadow = true;
  grp.add(top);
  // four steel legs with flared feet
  for (const [x, z] of [[-0.12, -0.55], [0.12, -0.55], [-0.12, 0.55], [0.12, 0.55]]) {
    addCyl(grp, 0.03, 0.035, 0.9, steel(), x, 0.48, z, 10);
    addCyl(grp, 0.07, 0.07, 0.03, steelDark(), x, 0.04, z, 12);
  }
  // curved pommels standing clearly above the body
  for (const z of [-0.22, 0.22]) {
    addCyl(grp, 0.02, 0.02, 0.2, leather(), -0.09, 1.36, z, 8);
    addCyl(grp, 0.02, 0.02, 0.2, leather(), 0.09, 1.36, z, 8);
    addCylX(grp, 0.022, 0.22, leather(), 0, 1.48, z, 10);
  }
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function parallelBars(g, layout) {
  const a = layout.anchors.pbars;
  const grp = new THREE.Group();
  const railZ = 1.7;
  const railY = 1.75;
  const gap = 0.42;
  for (const x of [-gap / 2, gap / 2]) {
    // slightly arched wooden rail: three segments
    addCylZ(grp, 0.03, railZ * 2, wood(), x, railY, 0, 12);
    addCylZ(grp, 0.032, 0.2, woodDark(), x, railY, -railZ, 8);
    addCylZ(grp, 0.032, 0.2, woodDark(), x, railY, railZ, 8);
  }
  // steel uprights + wide base
  for (const z of [-1.15, 1.15]) {
    addBox(grp, 1.15, 0.06, 0.16, steelDark(), 0, 0.05, z);
    for (const x of [-gap / 2, gap / 2]) {
      addCyl(grp, 0.035, 0.04, railY, steel(), x, railY / 2, z, 10);
    }
  }
  // long base rails
  addBox(grp, 0.08, 0.05, 2.5, steelDark(), -0.5, 0.05, 0);
  addBox(grp, 0.08, 0.05, 2.5, steelDark(), 0.5, 0.05, 0);
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function balanceBeam(g, layout) {
  const a = layout.anchors.beam;
  const grp = new THREE.Group();
  const L = 4.4;
  addBox(grp, 0.11, 0.16, L, suede(), 0, 1.25, 0);
  addBox(grp, 0.13, 0.03, L + 0.04, woodDark(), 0, 1.16, 0);
  // pedestals
  for (const z of [-1.5, 1.5]) {
    addBox(grp, 0.28, 0.08, 0.36, steelDark(), 0, 0.06, z);
    addCyl(grp, 0.04, 0.05, 1.05, steel(), 0, 0.6, z, 10);
    addBox(grp, 0.16, 0.05, 0.16, steel(), 0, 1.12, z);
  }
  // small landing mat at +Z
  addBox(grp, 1.1, 0.12, 1.15, blueMat(), 0, 0.08, 2.35);
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function vault(g, layout) {
  const a = layout.anchors.vault;
  const grp = new THREE.Group();
  // vaulting table — sloped tongue
  const table = new THREE.Group();
  addBox(table, 0.95, 0.22, 1.15, suede(), 0, 0, 0);
  addBox(table, 0.95, 0.04, 1.15, toon('#2a5fa8'), 0, 0.13, 0);
  addBox(table, 0.2, 0.04, 1.15, toon('#c0392b'), 0.38, 0.13, 0);
  table.rotation.x = -0.22;
  table.position.set(0, 1.22, 0);
  grp.add(table);
  // pedestal
  addBox(grp, 0.55, 1.05, 0.55, steelDark(), 0, 0.54, 0.05);
  addBox(grp, 0.7, 0.06, 0.7, steel(), 0, 0.06, 0.05);
  // wooden springboard toward +Z (approach from the door)
  const board = new THREE.Group();
  board.position.set(0, 0, 1.35);
  addBox(board, 0.6, 0.04, 1.15, wood(), 0, 0.22, 0);
  addBox(board, 0.6, 0.06, 0.2, woodDark(), 0, 0.05, -0.48);
  addBox(board, 0.6, 0.05, 0.18, woodDark(), 0, 0.04, 0.48);
  // coil springs
  for (const x of [-0.18, 0, 0.18]) {
    addCyl(board, 0.03, 0.03, 0.16, chrome(), x, 0.12, 0.2, 10);
    addCyl(board, 0.03, 0.03, 0.12, chrome(), x, 0.1, -0.15, 10);
  }
  board.children[0].rotation.x = -0.18;
  board.children[0].position.y = 0.22;
  grp.add(board);
  // thick blue landing crash mat toward -Z (after the table)
  addBox(grp, 2.0, 0.32, 2.2, blueMat(), 0, 0.18, -1.7);
  addBox(grp, 2.0, 0.03, 2.2, toon('#1e4a88'), 0, 0.35, -1.7);
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function foamPit(g, layout) {
  const a = layout.anchors.foamPit;
  const grp = new THREE.Group();
  const W = 2.6, D = 2.1, H = 0.7;
  // pit walls
  addBox(grp, W + 0.16, 0.16, D + 0.16, steelDark(), 0, 0.08, 0);
  addBox(grp, W + 0.16, H, 0.1, toon('#d8cbb0'), 0, H / 2, -D / 2);
  addBox(grp, W + 0.16, H, 0.1, toon('#d8cbb0'), 0, H / 2, D / 2);
  addBox(grp, 0.1, H, D, toon('#d8cbb0'), -W / 2, H / 2, 0);
  addBox(grp, 0.1, H, D, toon('#d8cbb0'), W / 2, H / 2, 0);
  const cols = ['#2a5fa8', '#e0b025', '#c0392b', '#2e8a4a', '#f0eee6', '#6a4a9a'];
  const s = 0.28;
  let i = 0;
  for (let x = -1.05; x <= 1.05; x += 0.32) {
    for (let z = -0.8; z <= 0.8; z += 0.32) {
      const h = 0.22 + ((i * 7) % 5) * 0.06;
      addBox(grp, s, h, s, toon(cols[i % cols.length]), x, 0.18 + h / 2, z);
      i += 1;
    }
  }
  const tag = labelMat('FOAM  PIT', '#1a2840', '#eef4fb', 512, 128, 72);
  noShadow(addBox(grp, 0.04, 0.16, 0.8, tag, -W / 2 - 0.02, H + 0.12, 0), false);
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function chalkStand(g, layout) {
  const a = layout.anchors.chalk;
  const grp = new THREE.Group();
  addCyl(grp, 0.05, 0.08, 0.55, steelDark(), 0, 0.28, 0, 10);
  addBox(grp, 0.36, 0.04, 0.28, steel(), 0, 0.58, 0);
  addBox(grp, 0.32, 0.05, 0.24, toon('#f4f0e6'), 0, 0.63, 0);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon('#f4f0e6'));
  mound.position.set(0, 0.65, 0);
  grp.add(mound);
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function wallSign(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const sign = labelMat('GYMNASTICS', '#1a2840', '#eef4fb', 1600, 300, 150, { border: '#2a5fa8', borderWidth: 18 });
  noShadow(addBox(g, 3.6, 0.48, 0.06, sign, 0.15, 3.2, z + 0.06), false);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  hallFloor(g, layout);
  trussCeiling(g, layout);
  addDoor(g, layout, 'z+', 0, { color: '#4a3a2c', panel: '#6a563e' });
  wallSign(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  springFloor(g, layout);
  pommelHorse(g, layout);
  parallelBars(g, layout);
  balanceBeam(g, layout);
  vault(g, layout);
  foamPit(g, layout);
  chalkStand(g, layout);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Gymnastics hall — T toon · U unlit · 1/2/3 cams' });
