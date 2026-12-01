import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const hinoki = () => toon('#e8d2a0');
const hinokiDark = () => toon('#c4a06a');
const wood = () => toon('#5a3a24');
const woodDark = () => toon('#3a2418');
const steel = () => toon('#b0b6bc');
const ice = () => toon('#e4f0f6', { emissive: '#c8e0ec', emissiveIntensity: 0.2 });

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

function counter(g) {
  // long hinoki bar along X, chef at -Z, guests at +Z
  addBox(g, 7.6, 0.1, 0.78, hinoki(), 0, 1.0, -0.55);
  addBox(g, 7.5, 0.92, 0.68, wood(), 0, 0.46, -0.55);
  addBox(g, 7.6, 0.04, 0.08, hinokiDark(), 0, 1.06, -0.18);
  // raised chef floor strip
  addBox(g, 7.4, 0.12, 1.15, woodDark(), 0, 0.06, -1.35);
}

function fishCase(g) {
  const grp = new THREE.Group();
  addBox(grp, 3.2, 0.08, 0.55, steel(), 0, 0, 0);
  addBox(grp, 3.15, 0.06, 0.5, ice(), 0, 0.06, 0);
  // glass hood
  const gl = toon('#c8dce8', { transparent: true, opacity: 0.28, side: THREE.DoubleSide });
  const hood = addBox(grp, 3.16, 0.28, 0.5, gl, 0, 0.24, 0);
  hood.castShadow = false;
  const fish = [
    ['#8a1c24', 1.05], ['#d8c48a', 0.7], ['#c45a40', 0.55],
    ['#f0d0c0', 0.48], ['#2a4a6a', 0.75], ['#c4784a', 0.55],
  ];
  let x = -1.4;
  for (const [col, len] of fish) {
    const cx = x + len / 2;
    addCylX(grp, 0.055, len, toon(col), cx, 0.13, 0.04, 10);
    addCyl(grp, 0.045, 0.02, 0.08, toon(col), x + 0.04, 0.13, 0.04, 8);
    addCyl(grp, 0.02, 0.02, 0.03, toon('#f4ead0'), x + 0.02, 0.135, 0.04, 8);
    x += len + 0.1;
  }
  grp.position.set(-0.9, 1.02, -0.85);
  g.add(grp);
}

function chefStation(g) {
  // cutting board
  addBox(g, 0.7, 0.04, 0.4, hinokiDark(), 1.35, 1.06, -0.85);
  // knives in a wooden rack (yanagiba silhouettes)
  addBox(g, 0.12, 0.28, 0.08, wood(), 1.75, 1.2, -0.95);
  for (let i = 0; i < 4; i++) {
    addBox(g, 0.02, 0.28, 0.03, steel(), 1.75, 1.32, -0.95);
    addBox(g, 0.015, 0.22, 0.01, steel(), 1.75 + (i - 1.5) * 0.025, 1.42, -0.95);
    addBox(g, 0.03, 0.08, 0.02, wood(), 1.75 + (i - 1.5) * 0.025, 1.26, -0.95);
  }
  // rice tub (hangiri)
  addCyl(g, 0.2, 0.22, 0.14, hinokiDark(), 2.2, 1.1, -0.85, 16);
  addCyl(g, 0.18, 0.18, 0.08, toon('#f4eee0'), 2.2, 1.16, -0.85, 16);
  addCyl(g, 0.22, 0.22, 0.03, wood(), 2.2, 1.04, -0.85, 16);
}

function settings(g) {
  // soy / wasabi at each place along the guest edge of the counter
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) {
    addCyl(g, 0.025, 0.028, 0.04, toon('#1a1a1a'), x - 0.12, 1.06, -0.28, 10);
    addCyl(g, 0.02, 0.02, 0.02, toon('#6a8f3a'), x - 0.04, 1.05, -0.28, 8);
    addBox(g, 0.1, 0.015, 0.06, hinoki(), x + 0.1, 1.055, -0.28);
  }
}

function norenAndSign(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const sign = labelMat(['寿司', 'SUSHI'], {
    w: 900, h: 700, bg: '#3a2418', fg: '#f4ead0',
    fonts: ['700 280px "Noto Serif CJK JP", "Noto Sans CJK JP", serif', '700 140px "Noto Sans", sans-serif'],
    border: '#c4a06a', borderW: 22, gap: 1.08,
  });
  addBox(g, 1.3, 0.95, 0.06, sign, 0, 2.25, z + 0.04);
  // noren strips flanking the sign
  const cloth = toon('#7a1c1c');
  const stripe = toon('#f4ead0');
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (1.15 + i * 0.28);
      addBox(g, 0.22, 1.05, 0.03, cloth, x, 2.15, z + 0.05);
      addBox(g, 0.22, 0.08, 0.032, stripe, x, 2.55, z + 0.06);
    }
  }
  addBox(g, 4.4, 0.06, 0.08, woodDark(), 0, 2.72, z + 0.06);
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  noShadow(addBox(g, W - 0.25, 0.08, D - 0.25, toon('#f0e6d6'), 0, H - 0.1, 0), true);
  // wood soffit over the counter
  addBox(g, 7.8, 0.08, 1.6, wood(), 0, H - 0.18, -0.5);
}

function door(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = D / 2 - 0.02;
  addBox(g, 1.1, 2.1, 0.08, wood(), 0, 1.05, z);
  addBox(g, 1.2, 2.2, 0.05, woodDark(), 0, 1.1, z - 0.04);
  addCyl(g, 0.02, 0.02, 0.04, toon('#c6a15a'), 0.42, 1.0, z - 0.08, 8);
}

function woodFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#6a4a32');
  const b = toon('#5c3e28');
  const n = Math.ceil((D - 0.2) / 0.16);
  for (let i = 0; i < n; i++) {
    noShadow(addBox(g, W - 0.2, 0.012, 0.15, i % 2 ? a : b, 0, 0.007, -D / 2 + 0.15 + i * 0.16), true);
  }
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  woodFloor(g, layout);
  ceilingKit(g, layout);
  door(g, layout);
  norenAndSign(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  counter(g);
  fishCase(g);
  chefStation(g);
  settings(g);
  return g;
}

boot({ makeShell, makeProcedural, readyText: '寿司 / Sushi — T toon · U unlit · 1/2/3 cams' });
