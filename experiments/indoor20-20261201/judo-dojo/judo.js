import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const wood = () => toon('#8a5a32');
const woodLight = () => toon('#c48a4a');
const woodDark = () => toon('#4a2e1c');
const tatami = () => toon('#d2c36e');
const tatamiAlt = () => toon('#c5b45e');
const tatamiEdge = () => toon('#1a1a1a');
const paper = () => toon('#f3ead4');
const giWhite = () => toon('#f0ece4');
const giBelt = () => toon('#1a1a1c');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

function dressTatami(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const tw = 0.9;
  const td = 1.8;
  const cols = Math.floor((W - 0.24) / tw);
  const rows = Math.floor((D - 0.24) / td);
  const usedW = cols * tw;
  const usedD = rows * td;
  const x0 = -usedW / 2 + tw / 2;
  const z0 = -usedD / 2 + td / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + c * tw;
      const z = z0 + r * td;
      const mat = (r + c) % 2 ? tatamiAlt() : tatami();
      addBox(g, tw - 0.03, 0.04, td - 0.03, mat, x, 0.02, z);
      addBox(g, tw - 0.03, 0.042, 0.035, tatamiEdge(), x, 0.022, z - (td - 0.03) / 2 + 0.017);
      addBox(g, tw - 0.03, 0.042, 0.035, tatamiEdge(), x, 0.022, z + (td - 0.03) / 2 - 0.017);
      addBox(g, 0.035, 0.042, td - 0.03, tatamiEdge(), x - (tw - 0.03) / 2 + 0.017, 0.022, z);
      addBox(g, 0.035, 0.042, td - 0.03, tatamiEdge(), x + (tw - 0.03) / 2 - 0.017, 0.022, z);
    }
  }
}

function contestArea(g, layout) {
  const { x: cx, z: cz, w: cw, d: cd } = layout.anchors.court;
  const y = 0.046;
  const red = toon('#b42020');
  const white = toon('#f4efe6');
  // painted danger zone (1 m red band inside the outer edge)
  noShadow(addBox(g, cw, 0.008, 1.0, red, cx, y, cz - cd / 2 + 0.5), true);
  noShadow(addBox(g, cw, 0.008, 1.0, red, cx, y, cz + cd / 2 - 0.5), true);
  noShadow(addBox(g, 1.0, 0.008, cd - 2.0, red, cx - cw / 2 + 0.5, y, cz), true);
  noShadow(addBox(g, 1.0, 0.008, cd - 2.0, red, cx + cw / 2 - 0.5, y, cz), true);
  // white inner tape
  const iw = cw - 2.0;
  const id = cd - 2.0;
  const t = 0.07;
  noShadow(addBox(g, iw, 0.01, t, white, cx, y + 0.004, cz - id / 2), true);
  noShadow(addBox(g, iw, 0.01, t, white, cx, y + 0.004, cz + id / 2), true);
  noShadow(addBox(g, t, 0.01, id, white, cx - iw / 2, y + 0.004, cz), true);
  noShadow(addBox(g, t, 0.01, id, white, cx + iw / 2, y + 0.004, cz), true);
  // red outer tape
  noShadow(addBox(g, cw, 0.01, t, red, cx, y + 0.005, cz - cd / 2), true);
  noShadow(addBox(g, cw, 0.01, t, red, cx, y + 0.005, cz + cd / 2), true);
  noShadow(addBox(g, t, 0.01, cd, red, cx - cw / 2, y + 0.005, cz), true);
  noShadow(addBox(g, t, 0.01, cd, red, cx + cw / 2, y + 0.005, cz), true);
  // start marks (aka / shiro)
  noShadow(addBox(g, 0.7, 0.012, 0.08, red, cx, y + 0.006, cz - 1.8), true);
  noShadow(addBox(g, 0.7, 0.012, 0.08, white, cx, y + 0.006, cz + 1.8), true);
}

function shomen(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  addBox(g, W - 0.25, 2.2, 0.08, woodDark(), 0, 1.15, z);
  for (let i = 0; i < 7; i++) {
    addBox(g, 0.08, 2.2, 0.1, wood(), -4.5 + i * 1.5, 1.15, z + 0.02);
  }
  addBox(g, W - 0.25, 0.12, 0.12, wood(), 0, 2.28, z + 0.04);
  // raised platform
  addBox(g, 4.4, 0.16, 0.72, woodDark(), 0, 0.08, z + 0.42);
  addBox(g, 4.4, 0.03, 0.72, wood(), 0, 0.165, z + 0.42);

  const scrollMat = labelMat(['柔', '道'], {
    w: 512, h: 1400, bg: '#f4ead0', fg: '#1a120c',
    fonts: ['700 420px "Noto Serif CJK JP", "Noto Serif CJK SC", "BIZ UDPMincho", serif', '700 420px "Noto Serif CJK JP", "Noto Serif CJK SC", "BIZ UDPMincho", serif'],
    border: '#2a1a10', borderW: 18, gap: 1.02,
  });
  addBox(g, 0.62, 1.7, 0.03, scrollMat, 0, 1.55, z + 0.12);
  addCylX(g, 0.045, 0.78, woodDark(), 0, 2.42, z + 0.12, 10);
  addCylX(g, 0.04, 0.72, woodDark(), 0, 0.68, z + 0.12, 10);

  const name = labelMat('正面', {
    w: 512, h: 160, bg: '#2a1a10', fg: '#f4ead0',
    font: '700 96px "Noto Serif CJK JP", "Noto Serif CJK SC", "BIZ UDPMincho", serif',
  });
  addBox(g, 0.7, 0.16, 0.02, name, 0, 0.42, z + 0.14);
}

function judogiCubbies(g) {
  const grp = new THREE.Group();
  addBox(grp, 0.42, 1.85, 2.6, woodDark(), 0, 0.95, 0);
  addBox(grp, 0.38, 0.05, 2.56, wood(), 0.02, 0.08, 0);
  addBox(grp, 0.38, 0.05, 2.56, wood(), 0.02, 0.7, 0);
  addBox(grp, 0.38, 0.05, 2.56, wood(), 0.02, 1.32, 0);
  addBox(grp, 0.38, 0.05, 2.56, wood(), 0.02, 1.85, 0);
  for (let i = 0; i < 4; i++) {
    const z = -1.05 + i * 0.7;
    addBox(grp, 0.4, 1.85, 0.05, wood(), 0, 0.95, z);
    // folded gis on shelves
    addBox(grp, 0.28, 0.08, 0.42, giWhite(), 0.04, 0.16, z + 0.35);
    addBox(grp, 0.04, 0.03, 0.42, giBelt(), 0.04, 0.21, z + 0.35);
    addBox(grp, 0.28, 0.08, 0.42, giWhite(), 0.04, 0.78, z + 0.35);
    addBox(grp, 0.04, 0.03, 0.42, toon('#8a1c1c'), 0.04, 0.83, z + 0.35);
    // hanging gi
    addBox(grp, 0.04, 0.02, 0.28, woodDark(), 0.16, 1.72, z + 0.35);
    addBox(grp, 0.06, 0.55, 0.32, giWhite(), 0.18, 1.42, z + 0.35);
    addBox(grp, 0.05, 0.03, 0.34, giBelt(), 0.19, 1.22, z + 0.35);
    addBox(grp, 0.05, 0.38, 0.14, giWhite(), 0.18, 1.0, z + 0.28);
    addBox(grp, 0.05, 0.38, 0.14, giWhite(), 0.18, 1.0, z + 0.42);
  }
  const tag = labelMat('柔道衣', {
    w: 512, h: 160, bg: '#4a2e1c', fg: '#f4ead0',
    font: '700 88px "Noto Serif CJK JP", "Noto Serif CJK SC", "BIZ UDPMincho", serif',
  });
  addBox(grp, 0.04, 0.18, 0.7, tag, 0.22, 2.02, 0);
  grp.position.set(-5.28, 0, -0.4);
  g.add(grp);
}

function spareTatami(g) {
  const grp = new THREE.Group();
  // Eight-mat stack, long edge facing the room so the pile reads at a glance.
  for (let i = 0; i < 8; i++) {
    const y = 0.04 + i * 0.055;
    const wobble = (i % 2) * 0.04;
    const slip = (i % 3) * 0.025;
    addBox(grp, 0.92, 0.05, 1.82, i % 2 ? tatami() : tatamiAlt(), wobble, y, slip);
    addBox(grp, 0.04, 0.052, 1.82, tatamiEdge(), wobble - 0.44, y + 0.002, slip);
    addBox(grp, 0.04, 0.052, 1.82, tatamiEdge(), wobble + 0.44, y + 0.002, slip);
    addBox(grp, 0.92, 0.052, 0.04, tatamiEdge(), wobble, y + 0.002, slip - 0.89);
    addBox(grp, 0.92, 0.052, 0.04, tatamiEdge(), wobble, y + 0.002, slip + 0.89);
  }
  // Outside the contest tape, in the left-back gap between the judogi cubbies
  // and the shomen — that gap is already in the default 3/4 frame.
  grp.position.set(-4.55, 0, -3.2);
  grp.rotation.y = -0.08;
  g.add(grp);
}

function trusses(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = woodDark();
  const mid = wood();
  addBox(g, 0.16, 0.16, D - 0.2, beam, 0, H - 0.22, 0);
  for (let i = 0; i < 6; i++) {
    const z = -D / 2 + 0.8 + i * ((D - 1.6) / 5);
    addBox(g, W - 0.2, 0.12, 0.12, beam, 0, H - 0.55, z);
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 0.1, 0.1, 0.1), mid);
    rafter.position.set(-W / 4, H - 0.38, z);
    rafter.rotation.z = 0.22;
    rafter.castShadow = true;
    rafter.receiveShadow = true;
    g.add(rafter);
    const rafter2 = rafter.clone();
    rafter2.position.x = W / 4;
    rafter2.rotation.z = -0.22;
    g.add(rafter2);
    addBox(g, 0.08, 0.38, 0.08, mid, 0, H - 0.38, z);
  }
}

function lanterns(g) {
  const paperGlow = toon('#f3d9a0', { emissive: '#f0c56a', emissiveIntensity: 0.7 });
  function lan(x, z) {
    addCyl(g, 0.012, 0.012, 0.25, woodDark(), x, 3.3, z, 6);
    noShadow(addCyl(g, 0.12, 0.12, 0.22, paperGlow, x, 3.08, z, 14), false);
    addCyl(g, 0.13, 0.13, 0.03, woodDark(), x, 3.2, z, 12);
    addCyl(g, 0.13, 0.13, 0.03, woodDark(), x, 2.96, z, 12);
  }
  lan(-3.4, -3.2);
  lan(3.4, -3.2);
  lan(-3.4, 3.1);
  lan(3.4, 3.1);
}

function entryDoor(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = D / 2 - 0.02;
  addBox(g, 1.4, 2.3, 0.08, wood(), 0, 1.15, z);
  addBox(g, 0.08, 2.3, 0.05, woodDark(), -0.66, 1.15, z - 0.04);
  addBox(g, 0.08, 2.3, 0.05, woodDark(), 0.66, 1.15, z - 0.04);
  addBox(g, 1.4, 0.08, 0.05, woodDark(), 0, 2.3, z - 0.04);
  const glow = toon('#f3e6c8', { emissive: '#f0ddb0', emissiveIntensity: 0.4 });
  addBox(g, 0.5, 0.8, 0.02, glow, -0.3, 1.5, z - 0.05);
  addBox(g, 0.5, 0.8, 0.02, glow, 0.3, 1.5, z - 0.05);
  addBox(g, 0.04, 0.8, 0.03, woodDark(), 0, 1.5, z - 0.04);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.08 });
  dressTatami(g, layout);
  contestArea(g, layout);
  shomen(g, layout);
  trusses(g, layout);
  lanterns(g);
  entryDoor(g, layout);
  return g;
}

function makeProcedural() {
  const g = new THREE.Group();
  g.name = 'procedural';
  judogiCubbies(g);
  spareTatami(g);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Judo dojo — T toon · U unlit · 1/2/3 cams',
});
