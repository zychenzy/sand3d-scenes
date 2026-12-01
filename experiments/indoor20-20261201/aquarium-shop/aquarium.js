import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const wood = () => toon('#3a5558');
const woodDark = () => toon('#2a3e40');
const frame = () => toon('#2a3234');
const tileA = () => toon('#7a8a90');
const tileB = () => toon('#6a7c84');
const grout = () => toon('#c5d0d4');
const netMat = () => toon('#d8e0a8');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}
function addCylZ(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

function wetTileFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  noShadow(addBox(g, W - 0.1, 0.02, D - 0.1, grout(), 0, 0.005, 0), true);
  const s = 0.36;
  const nx = Math.ceil((W - 0.24) / s);
  const nz = Math.ceil((D - 0.24) / s);
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const x = -((nx * s) / 2) + s / 2 + ix * s;
      const z = -((nz * s) / 2) + s / 2 + iz * s;
      const wet = (ix + iz) % 7 === 0;
      const mat = wet ? toon('#5a7380') : ((ix + iz) % 2 ? tileB() : tileA());
      noShadow(addBox(g, s - 0.025, 0.016, s - 0.025, mat, x, 0.014, z), true);
    }
  }
}

function beams(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.65 + i * ((D - 1.3) / 4);
    addBox(g, W - 0.2, 0.1, 0.1, woodDark(), 0, H - 0.24, z);
  }
}

function signage(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const mat = labelMat(['AQUARIUM', 'FISH & PLANTS'], {
    w: 1200, h: 420, bg: '#0a3a48', fg: '#d8f4f0',
    fonts: ['700 140px "Noto Sans", Inter, sans-serif', '700 90px "Noto Sans", Inter, sans-serif'],
    border: '#3aaa9a', borderW: 16, gap: 1.05,
  });
  addBox(g, 2.2, 0.62, 0.04, mat, 0, 2.45, z);
  const cn = labelMat('水族店', {
    w: 640, h: 180, bg: '#0a3a48', fg: '#d8f4f0',
    font: '700 110px "Noto Serif CJK SC", "Noto Serif CJK JP", serif',
  });
  addBox(g, 0.85, 0.24, 0.03, cn, 0, 2.05, z);
}

const GRAVEL = ['#c46a28', '#2a6aaa', '#1a1a1c', '#c4a050', '#3a8a5a', '#8a3a28'];
const WATER = [
  { c: '#2a8a9a', e: '#1a6070' },
  { c: '#1a6a88', e: '#0a4860' },
  { c: '#2a7a6a', e: '#1a5848' },
  { c: '#3a6aaa', e: '#1a4878' },
];
const FISH = ['#f0a020', '#d82828', '#f0e8d0', '#2a6ad8', '#e858a0', '#38c0b0'];

function tank(g, x, y, z, rotY, variant) {
  const grp = new THREE.Group();
  const tw = 0.72;
  const th = 0.5;
  const td = 0.44;
  addBox(grp, tw + 0.05, 0.045, td + 0.05, frame(), 0, -th / 2, 0);
  addBox(grp, tw + 0.05, 0.06, td + 0.05, frame(), 0, th / 2, 0);
  addBox(grp, 0.035, th, td + 0.05, frame(), -tw / 2, 0, 0);
  addBox(grp, 0.035, th, td + 0.05, frame(), tw / 2, 0, 0);
  addBox(grp, tw + 0.05, th, 0.03, frame(), 0, 0, -td / 2);
  // hollow interior: lining, gravel, plants and fish stay visible
  addBox(grp, tw - 0.07, th - 0.12, 0.012, toon('#102428'), 0, -0.02, -td / 2 + 0.03);
  const gravCol = GRAVEL[variant % GRAVEL.length];
  const grav = toon(gravCol);
  addBox(grp, tw - 0.1, 0.08, td - 0.12, grav, 0, -th / 2 + 0.07, 0.02);
  for (let i = 0; i < 6; i++) {
    addBox(grp, 0.06, 0.035, 0.05, grav, -0.24 + i * 0.09, -th / 2 + 0.12, 0.08 + (i % 2) * 0.06);
  }
  const leaf = toon('#2a8a48', { emissive: '#1a5a30', emissiveIntensity: 0.25 });
  addCyl(grp, 0.014, 0.03, 0.28, leaf, -0.16, -0.01, 0.0, 6);
  addCyl(grp, 0.05, 0.012, 0.12, leaf, -0.16, 0.14, 0.0, 6);
  addCyl(grp, 0.012, 0.02, 0.22, leaf, 0.18, -0.04, 0.06, 6);
  addCyl(grp, 0.035, 0.01, 0.09, leaf, 0.18, 0.08, 0.06, 6);
  addBox(grp, 0.05, 0.2, 0.012, leaf, 0.0, 0.02, -0.08);
  addBox(grp, 0.05, 0.16, 0.012, leaf, 0.06, 0.0, -0.06);
  function fish(fx, fy, fz, col, s = 1) {
    const m = toon(col, { emissive: col, emissiveIntensity: 0.3 });
    addBox(grp, 0.12 * s, 0.055 * s, 0.04, m, fx, fy, fz);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05 * s, 0.05 * s, 0.015), m);
    tail.position.set(fx - 0.085 * s, fy, fz);
    tail.rotation.z = 0.45;
    tail.castShadow = false;
    tail.receiveShadow = false;
    tail.userData.noShadow = true;
    grp.add(tail);
  }
  const pal = FISH[variant % FISH.length];
  fish(-0.08, 0.08, 0.14, pal, 1.15);
  fish(0.14, 0.0, 0.1, FISH[(variant + 2) % FISH.length], 1.0);
  const water = WATER[variant % WATER.length];
  noShadow(addBox(grp, tw - 0.08, 0.014, td - 0.1, toon(water.c, { emissive: water.e, emissiveIntensity: 0.35, transparent: true, opacity: 0.55 }), 0, th / 2 - 0.08, 0.02), true);
  noShadow(addBox(grp, tw - 0.06, th - 0.1, 0.012, toon('#b8dce8', { emissive: water.e, emissiveIntensity: 0.12, transparent: true, opacity: 0.22 }), 0, 0, td / 2 - 0.02), false);
  noShadow(addBox(grp, tw - 0.12, 0.016, td - 0.12, toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 1.0 }), 0, th / 2 - 0.02, 0), false);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function tankBanks(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const rows = 3;
  const bays = 6;
  const z0 = -2.35;
  const zStep = 0.78;
  const y0 = 0.42;
  const yStep = 0.58;
  // cabinet plinths
  // Thin cabinets stay against the wall, behind the tank fronts.
  addBox(g, 0.28, 1.85, bays * zStep + 0.15, woodDark(), -W / 2 + 0.16, 0.92, z0 + ((bays - 1) * zStep) / 2);
  addBox(g, 0.28, 1.85, bays * zStep + 0.15, woodDark(), W / 2 - 0.16, 0.92, z0 + ((bays - 1) * zStep) / 2);
  let v = 0;
  for (let b = 0; b < bays; b++) {
    const z = z0 + b * zStep;
    for (let r = 0; r < rows; r++) {
      tank(g, -W / 2 + 0.58, y0 + r * yStep, z, Math.PI / 2, v++);
      tank(g, W / 2 - 0.58, y0 + r * yStep, z, -Math.PI / 2, v++);
    }
  }
  // a short back wall bank (not a giant exhibition tank)
  addBox(g, 2.5, 1.25, 0.5, woodDark(), 0, 0.62, -D / 2 + 0.35);
  tank(g, -0.7, 0.42, -D / 2 + 0.42, 0, 3);
  tank(g, 0.1, 0.42, -D / 2 + 0.42, 0, 5);
  tank(g, 0.9, 0.42, -D / 2 + 0.42, 0, 7);
  tank(g, -0.7, 1.0, -D / 2 + 0.42, 0, 4);
  tank(g, 0.1, 1.0, -D / 2 + 0.42, 0, 6);
  tank(g, 0.9, 1.0, -D / 2 + 0.42, 0, 8);
}

function equipmentShelf(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const grp = new THREE.Group();
  addBox(grp, 0.4, 1.7, 1.35, woodDark(), 0, 0.85, 0);
  addBox(grp, 0.38, 0.04, 1.32, wood(), 0.02, 0.4, 0);
  addBox(grp, 0.38, 0.04, 1.32, wood(), 0.02, 0.85, 0);
  addBox(grp, 0.38, 0.04, 1.32, wood(), 0.02, 1.3, 0);
  addBox(grp, 0.38, 0.04, 1.32, wood(), 0.02, 1.7, 0);
  // nets
  function net(z, y) {
    addCylX(grp, 0.01, 0.55, wood(), 0.15, y, z, 6);
    addCylZ(grp, 0.07, 0.015, wood(), 0.4, y, z, 10);
    noShadow(addCylZ(grp, 0.06, 0.01, netMat(), 0.4, y, z, 10), false);
  }
  net(-0.4, 1.45);
  net(-0.15, 1.45);
  net(0.1, 1.45);
  // food cans
  const cans = ['#c41c1c', '#d8a020', '#2a6a8a', '#3a8a48'];
  for (let i = 0; i < 8; i++) {
    const z = -0.5 + (i % 4) * 0.22;
    const y = 0.55 + Math.floor(i / 4) * 0.2;
    addCyl(grp, 0.045, 0.045, 0.1, toon(cans[i % 4]), 0.05, y, z, 10);
    addCyl(grp, 0.046, 0.046, 0.02, toon('#f0e8d0'), 0.05, y + 0.05, z, 10);
  }
  // filter boxes
  for (let i = 0; i < 3; i++) {
    addBox(grp, 0.2, 0.22, 0.16, toon('#3a4a50'), 0.05, 1.0, -0.4 + i * 0.32);
    addBox(grp, 0.12, 0.04, 0.1, toon('#1a8a8a'), 0.05, 1.13, -0.4 + i * 0.32);
  }
  const tag = labelMat('器具 / FOOD', {
    w: 640, h: 140, bg: '#0a3a48', fg: '#d8f4f0',
    font: '700 64px "Noto Sans", "Noto Serif CJK SC", sans-serif',
  });
  addBox(grp, 0.04, 0.16, 0.7, tag, 0.22, 1.85, 0);
  grp.position.set(W / 2 - 0.85, 0, D / 2 - 1.15);
  // this is +X, +Z corner, near checkout but not in the aisle
  g.add(grp);
}

function sumpCabinet(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const grp = new THREE.Group();
  addBox(grp, 0.7, 0.85, 1.1, woodDark(), 0, 0.42, 0);
  addBox(grp, 0.66, 0.08, 1.06, wood(), 0, 0.86, 0);
  // sight glass
  noShadow(addBox(grp, 0.02, 0.4, 0.5, toon('#3a8a9a', { emissive: '#1a5868', emissiveIntensity: 0.35 }), 0.36, 0.45, 0), true);
  addBox(grp, 0.03, 0.44, 0.54, frame(), 0.35, 0.45, 0);
  // pipes
  addCyl(grp, 0.03, 0.03, 0.7, toon('#2a4a50'), -0.15, 1.2, -0.2, 8);
  addCyl(grp, 0.03, 0.03, 0.7, toon('#2a4a50'), 0.1, 1.2, -0.2, 8);
  addCylX(grp, 0.03, 0.5, toon('#2a4a50'), -0.02, 1.52, -0.2, 8);
  addCylZ(grp, 0.03, 0.4, toon('#2a4a50'), -0.15, 1.52, -0.05, 8);
  const tag = labelMat('SUMP', {
    w: 384, h: 140, bg: '#0a3a48', fg: '#d8f4f0',
    font: '700 80px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.35, 0.12, 0.02, tag, 0, 0.7, 0.56);
  grp.position.set(-W / 2 + 0.55, 0, D / 2 - 1.35);
  g.add(grp);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.08 });
  wetTileFloor(g, layout);
  beams(g, layout);
  signage(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  tankBanks(g, layout);
  equipmentShelf(g, layout);
  sumpCabinet(g, layout);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Aquarium shop — T toon · U unlit · 1/2/3 cams',
});
