import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const brick = () => toon('#6a3224');
const brickDark = () => toon('#4a2218');
const mortar = () => toon('#8a7a6a');
const soot = () => toon('#2a2420');
const iron = () => toon('#2a2c30');
const ironLight = () => toon('#5a5e66');
const steel = () => toon('#4a4e56');
const wood = () => toon('#6a4630');
const woodDark = () => toon('#3a2418');
const ember = () => toon('#ff6a18', { emissive: '#ff4a00', emissiveIntensity: 1.15 });
const flame = () => toon('#ffc028', { emissive: '#ffaa00', emissiveIntensity: 1.2 });
const water = () => toon('#3a6a78', { emissive: '#1a4050', emissiveIntensity: 0.25 });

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

function brickTex() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5a2e22';
  ctx.fillRect(0, 0, 1024, 1024);
  const colors = ['#7a3a28', '#6a3224', '#5a2a1e', '#8a4430', '#4a2218', '#734030'];
  const bh = 48;
  const bw = 110;
  const gap = 8;
  let row = 0;
  for (let y = 0; y < 1024; y += bh + gap) {
    const off = (row % 2) * (bw / 2);
    for (let x = -bw; x < 1024; x += bw + gap) {
      ctx.fillStyle = colors[(row * 7 + Math.floor((x + 200) / 17) + 3) % colors.length];
      ctx.fillRect(x + off, y, bw, bh);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x + off, y + bh - 6, bw, 6);
    }
    row += 1;
  }
  // soot wash
  ctx.fillStyle = 'rgba(20,16,14,0.28)';
  ctx.fillRect(0, 0, 1024, 280);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function brickWalls(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const tex = brickTex();
  const mat = toon('#ffffff', { map: tex });
  function skin(w, h, d, x, y, z, u, v) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat.clone());
    if (m.material.map) {
      m.material.map = tex.clone();
      m.material.map.repeat.set(u, v);
      m.material.map.needsUpdate = true;
    }
    m.position.set(x, y, z);
    noShadow(m, true);
    g.add(m);
  }
  const t = 0.04;
  skin(W - 0.08, H - 0.15, t, 0, H / 2, -D / 2 + 0.02, 6, 3.2);
  skin(W - 0.08, H - 0.15, t, 0, H / 2, D / 2 - 0.02, 6, 3.2);
  skin(t, H - 0.15, D - 0.08, -W / 2 + 0.02, H / 2, 0, 5, 3.2);
  skin(t, H - 0.15, D - 0.08, W / 2 - 0.02, H / 2, 0, 5, 3.2);
}

function flagstoneFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const cols = ['#6a6358', '#5a544a', '#7a7266', '#4a4640'];
  const s = 0.55;
  const nx = Math.ceil((W - 0.2) / s);
  const nz = Math.ceil((D - 0.2) / s);
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const x = -W / 2 + 0.2 + ix * s + s / 2;
      const z = -D / 2 + 0.2 + iz * s + s / 2;
      noShadow(addBox(g, s - 0.03, 0.02, s - 0.03, toon(cols[(ix + iz * 3) % cols.length]), x, 0.01, z), true);
    }
  }
}

function forgeHearth(g, layout) {
  const { height: H } = layout.meta.room;
  const fx = layout.anchors.forge.x;
  const fz = layout.anchors.forge.z;
  const grp = new THREE.Group();
  // brick mass
  addBox(grp, 2.15, 0.95, 1.15, brickDark(), 0, 0.48, 0);
  addBox(grp, 2.2, 0.08, 1.2, brick(), 0, 0.98, 0);
  // firepot recess
  addCyl(grp, 0.32, 0.36, 0.22, soot(), 0, 1.02, 0.12, 16);
  addCyl(grp, 0.26, 0.26, 0.08, ember(), 0, 1.08, 0.12, 14);
  addCyl(grp, 0.14, 0.18, 0.16, flame(), 0, 1.2, 0.12, 10);
  addCyl(grp, 0.06, 0.1, 0.22, toon('#ffe080', { emissive: '#ffcc44', emissiveIntensity: 1.3 }), 0, 1.32, 0.12, 8);
  // coke lumps
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addBox(grp, 0.07, 0.05, 0.06, soot(), Math.cos(a) * 0.22, 1.12, 0.12 + Math.sin(a) * 0.22);
  }
  // hood
  addBox(grp, 1.7, 0.08, 1.05, iron(), 0, 1.85, -0.05);
  const hoodL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 1.05), iron());
  hoodL.position.set(-0.8, 1.45, -0.05);
  hoodL.rotation.z = 0.35;
  hoodL.castShadow = true;
  hoodL.receiveShadow = true;
  grp.add(hoodL);
  const hoodR = hoodL.clone();
  hoodR.position.x = 0.8;
  hoodR.rotation.z = -0.35;
  grp.add(hoodR);
  addBox(grp, 1.5, 0.08, 0.9, iron(), 0, 1.05, -0.35);
  // flue and chimney breast up to the enclosed ceiling
  addBox(grp, 0.7, 0.7, 0.55, iron(), 0, 2.25, -0.15);
  addBox(grp, 0.85, H - 2.5, 0.7, brickDark(), 0, 2.5 + (H - 2.5) / 2, -0.22);
  addBox(grp, 1.15, 0.16, 0.95, brick(), 0, H - 0.18, -0.22);
  // tuyere / pipe
  addCylX(grp, 0.05, 0.7, ironLight(), -0.7, 1.05, 0.2, 8);
  addBox(grp, 0.3, 0.35, 0.25, iron(), -1.15, 0.7, 0.2);

  const tag = labelMat('锻炉', {
    w: 512, h: 160, bg: '#2a1a10', fg: '#f0c56a',
    font: '700 96px "Noto Serif CJK SC", "Noto Serif CJK JP", serif',
  });
  addBox(grp, 0.55, 0.16, 0.03, tag, 0, 1.55, 0.5);
  grp.position.set(fx, 0, fz);
  g.add(grp);
}

function anvil(g, layout) {
  const ax = layout.anchors.anvil.x;
  const az = layout.anchors.anvil.z;
  const grp = new THREE.Group();
  // stump
  addCyl(grp, 0.28, 0.32, 0.48, woodDark(), 0, 0.24, 0, 12);
  addCyl(grp, 0.3, 0.3, 0.05, wood(), 0, 0.5, 0, 12);
  // London-pattern silhouette: feet, pinched waist, face, horn toward +Z (the cameras), hardy hole.
  addBox(grp, 0.26, 0.1, 0.42, iron(), 0, 0.56, 0.02);           // feet / base
  addBox(grp, 0.13, 0.16, 0.2, iron(), 0, 0.66, 0.0);            // waist
  addBox(grp, 0.22, 0.1, 0.4, ironLight(), 0, 0.76, 0.02);       // body under the face
  addBox(grp, 0.2, 0.055, 0.38, steel(), 0, 0.835, 0.0);         // face
  // heel block
  addBox(grp, 0.2, 0.08, 0.12, ironLight(), 0, 0.82, -0.22);
  // hardy hole (square) + pritchel (round) punched in the face — dark insets
  noShadow(addBox(grp, 0.032, 0.04, 0.032, toon('#141416'), 0, 0.86, -0.14), false);
  noShadow(addCyl(grp, 0.01, 0.01, 0.04, toon('#141416'), 0.05, 0.86, -0.2, 8), false);
  // horn pointing +Z so default and close both see the taper
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.075, 0.36, 12), steel());
  horn.rotation.x = Math.PI / 2;
  horn.position.set(0, 0.80, 0.36);
  horn.castShadow = true;
  horn.receiveShadow = true;
  grp.add(horn);
  // small step between face and horn
  addBox(grp, 0.16, 0.04, 0.06, ironLight(), 0, 0.80, 0.20);
  grp.position.set(ax, 0, az);
  grp.name = 'anvil';
  g.add(grp);
}

function toolRack(g) {
  const grp = new THREE.Group();
  const board = toon('#c49a68');
  const rim = toon('#8a5a32');
  const handle = toon('#c48a4a');
  const head = toon('#8a9098');
  const tong = toon('#9aa0a8');
  // Lighter backboard + darker rim so hammers/tongs silhouette in the default toon shot.
  addBox(grp, 0.06, 1.35, 1.7, board, 0, 1.0, 0);
  addBox(grp, 0.1, 1.38, 0.06, rim, 0.02, 1.0, -0.85);
  addBox(grp, 0.1, 1.38, 0.06, rim, 0.02, 1.0, 0.85);
  addBox(grp, 0.1, 0.06, 1.74, rim, 0.02, 1.68, 0);
  addBox(grp, 0.1, 0.06, 1.74, rim, 0.02, 0.32, 0);
  addBox(grp, 0.16, 0.06, 1.7, wood(), 0.08, 1.55, 0);
  addBox(grp, 0.16, 0.06, 1.7, wood(), 0.08, 0.55, 0);
  function hammer(z, len, headW) {
    addCylX(grp, 0.016, len, handle, 0.26, 1.18, z, 8);
    addBox(grp, 0.09, 0.09, headW, head, 0.26 + len / 2 - 0.04, 1.18, z);
  }
  hammer(-0.6, 0.42, 0.16);
  hammer(-0.35, 0.36, 0.13);
  hammer(-0.1, 0.48, 0.2);
  // tongs hanging
  function tongs(z) {
    addCylZ(grp, 0.012, 0.55, tong, 0.24, 0.95, z, 6);
    addCylZ(grp, 0.012, 0.55, tong, 0.30, 0.95, z, 6);
    addBox(grp, 0.1, 0.04, 0.04, head, 0.27, 0.7, z + 0.22);
  }
  tongs(0.25);
  tongs(0.5);
  tongs(0.75);
  const tag = labelMat('锤 · 钳', {
    w: 512, h: 140, bg: '#2a1a10', fg: '#f0c56a',
    font: '700 80px "Noto Serif CJK SC", "Noto Serif CJK JP", serif',
  });
  addBox(grp, 0.04, 0.16, 0.6, tag, 0.12, 1.72, 0);
  grp.position.set(-4.15, 0, -1.0);
  g.add(grp);
}

function slackTub(g) {
  const grp = new THREE.Group();
  addCyl(grp, 0.32, 0.28, 0.38, woodDark(), 0, 0.2, 0, 16);
  addCyl(grp, 0.33, 0.33, 0.04, wood(), 0, 0.38, 0, 16);
  noShadow(addCyl(grp, 0.27, 0.27, 0.03, water(), 0, 0.32, 0, 16), true);
  // hoop
  addCyl(grp, 0.325, 0.325, 0.025, iron(), 0, 0.1, 0, 16);
  addCyl(grp, 0.325, 0.325, 0.025, iron(), 0, 0.28, 0, 16);
  grp.position.set(-1.35, 0, -2.15);
  g.add(grp);
}

function coalScuttle(g) {
  const grp = new THREE.Group();
  addCyl(grp, 0.16, 0.2, 0.28, iron(), 0, 0.2, 0, 12);
  addBox(grp, 0.22, 0.16, 0.18, iron(), 0, 0.22, 0.16);
  addCylX(grp, 0.015, 0.28, ironLight(), 0, 0.38, -0.05, 8);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    addBox(grp, 0.06, 0.05, 0.05, soot(), Math.cos(a) * 0.1, 0.36, Math.sin(a) * 0.08);
  }
  grp.position.set(1.55, 0, -2.45);
  g.add(grp);
}

function stockRack(g) {
  const grp = new THREE.Group();
  addBox(grp, 0.14, 1.2, 1.9, woodDark(), 0, 0.6, 0);
  addBox(grp, 0.5, 0.06, 1.9, wood(), 0.18, 0.35, 0);
  addBox(grp, 0.5, 0.06, 1.9, wood(), 0.18, 0.7, 0);
  addBox(grp, 0.5, 0.06, 1.9, wood(), 0.18, 1.05, 0);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6; i++) {
      const z = -0.8 + i * 0.28;
      const y = 0.42 + row * 0.35;
      addCylZ(grp, 0.018, 1.15, i % 2 ? steel() : ironLight(), 0.22, y, z, 6);
    }
  }
  const tag = labelMat('钢铁', {
    w: 384, h: 140, bg: '#2a1a10', fg: '#f0c56a',
    font: '700 88px "Noto Serif CJK SC", "Noto Serif CJK JP", serif',
  });
  addBox(grp, 0.04, 0.16, 0.5, tag, 0.2, 1.28, 0);
  grp.position.set(4.05, 0, 0.15);
  g.add(grp);
}

function beams(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.7 + i * ((D - 1.4) / 4);
    addBox(g, W - 0.2, 0.14, 0.14, woodDark(), 0, H - 0.28, z);
  }
  addBox(g, 0.16, 0.16, D - 0.2, woodDark(), 0, H - 0.22, 0);
}

function signage(g, layout) {
  const { depth: D } = layout.meta.room;
  const mat = labelMat(['铁匠铺', 'FORGE'], {
    w: 1024, h: 400, bg: '#2a1a10', fg: '#f0c56a',
    fonts: ['700 180px "Noto Serif CJK SC", "Noto Serif CJK JP", serif', '700 90px "Noto Sans", Inter, sans-serif'],
    border: '#8a5a32', borderW: 16, gap: 1.05,
  });
  addBox(g, 1.5, 0.58, 0.04, mat, 1.35, 2.62, -D / 2 + 0.08);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.08 });
  brickWalls(g, layout);
  flagstoneFloor(g, layout);
  beams(g, layout);
  signage(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  forgeHearth(g, layout);
  anvil(g, layout);
  toolRack(g);
  slackTub(g);
  coalScuttle(g);
  stockRack(g);
  // a couple of finished pieces on the stump side, still outside the striking zone
  addBox(g, 0.06, 0.04, 0.55, steel(), -2.0, 0.8, 0.9);
  addBox(g, 0.18, 0.08, 0.18, iron(), -2.0, 0.72, 0.9);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Blacksmith forge — T toon · U unlit · 1/2/3 cams',
});
