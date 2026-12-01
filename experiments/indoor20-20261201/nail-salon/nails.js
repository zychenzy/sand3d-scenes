import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const wood = () => toon('#e8d0c4');
const woodDark = () => toon('#8a5a58');
const cream = () => toon('#f7f0ea');
const chrome = () => toon('#c5c8d0');
const steel = () => toon('#8a9098');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

const POLISH = ['#c0392b', '#e8a0b0', '#f4e0d0', '#d9a01a', '#2e7a48', '#2a5fa8', '#6b3fa0', '#1a1a1a', '#f4f0e4', '#c45a7a'];

function polishBottle(g, x, y, z, color) {
  addCyl(g, 0.018, 0.02, 0.07, toon(color), x, y + 0.04, z, 8);
  addCyl(g, 0.012, 0.012, 0.03, toon('#1a1a1a'), x, y + 0.09, z, 8);
}

function manicureDesk(g, x, z) {
  const grp = new THREE.Group();
  addBox(grp, 1.15, 0.08, 0.62, wood(), 0, 0.76, 0);
  addBox(grp, 1.08, 0.7, 0.54, woodDark(), 0, 0.35, 0);
  // cushioned wrist pad
  addBox(grp, 0.28, 0.05, 0.18, toon('#f0c0c8'), 0.2, 0.82, 0.05);
  // UV / LED lamp (open hood toward +X, the client)
  addBox(grp, 0.22, 0.08, 0.2, toon('#2a2a2e'), -0.25, 0.84, -0.12);
  addBox(grp, 0.04, 0.14, 0.2, toon('#2a2a2e'), -0.36, 0.95, -0.12);
  addBox(grp, 0.22, 0.04, 0.2, toon('#2a2a2e'), -0.25, 1.04, -0.12);
  const led = toon('#c8e8ff', { emissive: '#88c8ff', emissiveIntensity: 0.7 });
  noShadow(addBox(grp, 0.18, 0.01, 0.16, led, -0.25, 1.01, -0.12), false);
  // short desk lamp (no long arm)
  addCyl(grp, 0.03, 0.05, 0.03, toon('#d4c48a'), 0.35, 0.82, -0.16, 10);
  addCyl(grp, 0.012, 0.012, 0.16, toon('#d4c48a'), 0.35, 0.92, -0.16, 8);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.08, 12, 1, true), toon('#3a8a4a', { side: THREE.DoubleSide }));
  shade.position.set(0.35, 1.02, -0.16);
  shade.castShadow = true;
  grp.add(shade);
  noShadow(addCyl(grp, 0.04, 0.04, 0.015, toon('#fff4c8', { emissive: '#ffe9a0', emissiveIntensity: 0.7 }), 0.35, 1.0, -0.16, 10), false);
  // polish bottles on the desk
  for (let i = 0; i < 8; i++) {
    polishBottle(grp, -0.4 + (i % 4) * 0.08, 0.8, 0.18 - Math.floor(i / 4) * 0.08, POLISH[i]);
  }
  grp.position.set(x, 0, z);
  g.add(grp);
}

function polishWall(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  addBox(g, 4.6, 1.85, 0.1, woodDark(), 0, 1.45, z);
  for (let row = 0; row < 8; row++) {
    addBox(g, 4.5, 0.03, 0.16, wood(), 0, 0.55 + row * 0.22, z + 0.08);
    for (let i = 0; i < 22; i++) {
      const x = -2.15 + i * 0.2;
      const y = 0.62 + row * 0.22;
      polishBottle(g, x, y, z + 0.12, POLISH[(i + row * 3) % POLISH.length]);
    }
  }
  const sign = labelMat(['NAILS', 'COLOUR'], {
    w: 1100, h: 480, bg: '#c45a7a', fg: '#f7f0ea',
    fonts: ['700 155px "Noto Sans", sans-serif', '700 160px "Noto Sans", sans-serif'],
    border: '#f4ead0', borderW: 22, gap: 1.05,
  });
  addBox(g, 2.15, 0.62, 0.06, sign, 0, 2.7, z + 0.1);
}

function reception(g, x, z) {
  const grp = new THREE.Group();
  addBox(grp, 1.8, 0.1, 0.7, wood(), 0, 0.96, 0);
  addBox(grp, 1.7, 0.9, 0.6, woodDark(), 0, 0.45, 0);
  const tag = labelMat('FRONT DESK', {
    w: 512, h: 128, bg: '#c45a7a', fg: '#f7f0ea',
    font: '700 64px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.7, 0.12, 0.02, tag, 0, 0.6, 0.32);
  grp.position.set(x, 0, z);
  g.add(grp);
}

function sink(g, x, z) {
  const grp = new THREE.Group();
  addBox(grp, 0.7, 0.9, 0.5, cream(), 0, 0.45, 0);
  addBox(grp, 0.6, 0.08, 0.4, chrome(), 0, 0.94, 0);
  addBox(grp, 0.36, 0.08, 0.26, toon('#c5d0d8'), 0, 0.9, 0);
  addCyl(grp, 0.018, 0.018, 0.16, chrome(), 0, 1.08, -0.12, 8);
  addCylX(grp, 0.014, 0.1, chrome(), 0, 1.14, -0.04, 8);
  addCyl(grp, 0.025, 0.025, 0.08, toon('#f0c0c8'), 0.2, 1.02, 0.1, 8);
  const tag = labelMat('WASH', {
    w: 256, h: 96, bg: '#8a5a58', fg: '#f7f0ea',
    font: '700 64px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.35, 0.1, 0.02, tag, 0, 0.5, 0.26);
  grp.position.set(x, 0, z);
  g.add(grp);
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  noShadow(addBox(g, W - 0.3, 0.08, D - 0.3, toon('#f4eee8'), 0, H - 0.1, 0), true);
  const bulb = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.85 });
  for (const z of [-1.4, 1.2]) {
    noShadow(addBox(g, W - 1.4, 0.04, 0.05, toon('#d0c4be'), 0, H - 0.2, z), false);
    for (let i = 0; i < 4; i++) {
      const x = -3.0 + i * 2.0;
      noShadow(addCyl(g, 0.06, 0.07, 0.04, toon('#d0c4be'), x, H - 0.24, z, 12), false);
      noShadow(addCyl(g, 0.04, 0.04, 0.025, bulb, x, H - 0.27, z, 10), false);
    }
  }
}

function door(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = D / 2 - 0.02;
  addBox(g, 1.1, 2.15, 0.08, wood(), 0, 1.08, z);
  addBox(g, 1.2, 2.24, 0.05, woodDark(), 0, 1.12, z - 0.04);
  const glow = toon('#d7e7f6', { emissive: '#b9d2ea', emissiveIntensity: 0.45 });
  addBox(g, 0.36, 0.66, 0.02, glow, 0, 1.5, z - 0.06);
}

function softFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#f0e4d8');
  const b = toon('#e6d4c8');
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 8; j++) {
      noShadow(addBox(g, 1.02, 0.012, 0.94, (i + j) % 2 ? a : b,
        -W / 2 + 0.55 + i * 1.04, 0.006, -D / 2 + 0.5 + j * 0.95), true);
    }
  }
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  softFloor(g, layout);
  ceilingKit(g, layout);
  door(g, layout);
  polishWall(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  for (const z of [-2.25, -0.7, 0.85, 2.35]) manicureDesk(g, -2.85, z);
  reception(g, 3.15, -0.35);
  sink(g, 3.7, -2.15);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Nails / Colour — T toon · U unlit · 1/2/3 cams' });
