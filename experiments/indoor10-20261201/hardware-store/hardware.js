import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat, textTexture } from './scene_lib.js';

const wood = () => toon('#6a4630');
const woodDark = () => toon('#3d291c');
const woodMid = () => toon('#8a5a38');
const steel = () => toon('#8a9298');
const steelDark = () => toon('#4a5156');
const chrome = () => toon('#c5c8d0');
const peg = () => toon('#c4a06a');
const handle = () => toon('#5a3a24');
const rubber = () => toon('#2a2a2c');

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

function hook(g, x, y, z) {
  addCylZ(g, 0.008, 0.07, steel(), x, y, z + 0.02, 8);
  addCyl(g, 0.008, 0.008, 0.04, steel(), x, y - 0.02, z + 0.05, 8);
}

function hammer(g, x, y, z, rot = 0) {
  const grp = new THREE.Group();
  addCyl(grp, 0.022, 0.026, 0.34, handle(), 0, 0, 0, 8);
  addBox(grp, 0.18, 0.07, 0.055, steelDark(), 0, 0.18, 0);
  addBox(grp, 0.05, 0.07, 0.08, steelDark(), 0.08, 0.18, 0);
  addBox(grp, 0.045, 0.055, 0.045, steel(), -0.08, 0.18, 0);
  grp.position.set(x, y, z);
  grp.rotation.z = rot;
  g.add(grp);
}

function handsaw(g, x, y, z) {
  const grp = new THREE.Group();
  addBox(grp, 0.46, 0.12, 0.012, steel(), 0.06, 0.02, 0);
  for (let i = 0; i < 16; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.022, 4), steel());
    tooth.rotation.z = Math.PI;
    tooth.position.set(-0.14 + i * 0.028, -0.05, 0);
    tooth.castShadow = true;
    grp.add(tooth);
  }
  addBox(grp, 0.12, 0.16, 0.03, handle(), -0.24, 0.02, 0);
  addBox(grp, 0.06, 0.07, 0.024, toon('#3a2418'), -0.24, 0.02, 0);
  grp.rotation.z = -Math.PI / 2;
  grp.position.set(x, y, z);
  g.add(grp);
}

function wrench(g, x, y, z, open = true) {
  const grp = new THREE.Group();
  addCyl(grp, 0.016, 0.02, 0.26, steel(), 0, 0, 0, 8);
  if (open) {
    addBox(grp, 0.08, 0.05, 0.022, steel(), 0, 0.15, 0);
    addBox(grp, 0.018, 0.055, 0.022, steel(), -0.032, 0.185, 0);
    addBox(grp, 0.018, 0.055, 0.022, steel(), 0.032, 0.185, 0);
  } else {
    addCyl(grp, 0.04, 0.04, 0.022, steel(), 0, 0.15, 0, 10);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.026, 10), steelDark());
    hole.position.set(0, 0.15, 0);
    grp.add(hole);
  }
  grp.position.set(x, y, z);
  g.add(grp);
}

function pliers(g, x, y, z) {
  const grp = new THREE.Group();
  addCyl(grp, 0.014, 0.016, 0.2, handle(), -0.028, -0.06, 0, 8);
  addCyl(grp, 0.014, 0.016, 0.2, handle(), 0.028, -0.06, 0, 8);
  addBox(grp, 0.03, 0.1, 0.02, steel(), -0.012, 0.08, 0);
  addBox(grp, 0.03, 0.1, 0.02, steel(), 0.012, 0.08, 0);
  addCylZ(grp, 0.014, 0.04, steelDark(), 0, 0.04, 0, 8);
  grp.position.set(x, y, z);
  g.add(grp);
}

function screwdriver(g, x, y, z, color = '#c44528', philips = true) {
  const grp = new THREE.Group();
  addCyl(grp, 0.022, 0.026, 0.14, toon(color), 0, -0.05, 0, 10);
  addCyl(grp, 0.014, 0.014, 0.025, chrome(), 0, 0.035, 0, 8);
  addCyl(grp, 0.007, 0.007, 0.16, steel(), 0, 0.12, 0, 8);
  if (philips) addBox(grp, 0.016, 0.014, 0.005, steel(), 0, 0.2, 0);
  else addBox(grp, 0.014, 0.01, 0.004, steel(), 0, 0.2, 0);
  grp.position.set(x, y, z);
  g.add(grp);
}

function level(g, x, y, z) {
  const grp = new THREE.Group();
  addBox(grp, 0.42, 0.05, 0.03, toon('#d9a01a'), 0, 0, 0);
  addBox(grp, 0.16, 0.03, 0.02, toon('#8ec4d8'), 0, 0, 0.018);
  addBox(grp, 0.04, 0.04, 0.02, toon('#8ec4d8'), -0.16, 0, 0.018);
  grp.position.set(x, y, z);
  g.add(grp);
}

function tapeMeasure(g, x, y, z) {
  const grp = new THREE.Group();
  addBox(grp, 0.08, 0.08, 0.04, toon('#c44528'), 0, 0, 0);
  addBox(grp, 0.03, 0.025, 0.025, steel(), 0.05, 0, 0);
  addCylZ(grp, 0.012, 0.02, steelDark(), 0, 0, 0.025, 8);
  grp.position.set(x, y, z);
  g.add(grp);
}

function clamp(g, x, y, z) {
  const grp = new THREE.Group();
  addBox(grp, 0.04, 0.28, 0.03, steelDark(), 0, 0, 0);
  addBox(grp, 0.1, 0.03, 0.03, steel(), 0.05, 0.12, 0);
  addBox(grp, 0.1, 0.03, 0.03, steel(), 0.05, -0.08, 0);
  addCyl(grp, 0.012, 0.012, 0.1, steel(), 0.08, 0.02, 0, 8);
  grp.position.set(x, y, z);
  g.add(grp);
}

function square(g, x, y, z) {
  const grp = new THREE.Group();
  addBox(grp, 0.22, 0.03, 0.02, steel(), 0.04, 0, 0);
  addBox(grp, 0.03, 0.22, 0.02, steel(), -0.085, -0.1, 0);
  grp.position.set(x, y, z);
  g.add(grp);
}

function pegboardWall(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const z = -D / 2 + 0.06;
  const boardW = W - 0.5;
  const boardH = 2.15;
  const boardY = 1.55;
  addBox(g, boardW, boardH, 0.04, peg(), 0, boardY, z);
  // holes
  const holeMat = toon('#8a6a3e');
  for (let ix = 0; ix < 28; ix++) {
    for (let iy = 0; iy < 12; iy++) {
      const hx = -boardW / 2 + 0.22 + ix * ((boardW - 0.44) / 27);
      const hy = boardY - boardH / 2 + 0.16 + iy * ((boardH - 0.28) / 11);
      noShadow(addCylZ(g, 0.012, 0.02, holeMat, hx, hy, z + 0.018, 6), false);
    }
  }
  // section labels
  const sections = [
    { t: 'HAMMERS', x: -4.3 },
    { t: 'SAWS', x: -2.55 },
    { t: 'WRENCHES', x: -0.55 },
    { t: 'PLIERS', x: 1.55 },
    { t: 'SCREWDRIVERS', x: 3.7 },
  ];
  for (const s of sections) {
    const mat = labelMat(s.t, {
      w: 512, h: 128, bg: '#2b2118', fg: '#f3e3c4',
      font: '700 72px "Noto Sans", sans-serif', border: '#d2b07a', borderW: 16,
    });
    const plate = addBox(g, 1.35, 0.16, 0.02, mat, s.x, boardY + boardH / 2 - 0.12, z + 0.03);
    plate.castShadow = false;
  }

  // hammers — two compact rows
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 5; i++) {
      const x = -4.9 + i * 0.32;
      const y = 2.12 - row * 0.55;
      hook(g, x, y + 0.2, z + 0.02);
      hammer(g, x, y, z + 0.08, 0);
    }
  }
  // saws hang vertically, handle at the hook
  for (let i = 0; i < 4; i++) {
    const x = -3.25 + i * 0.42;
    hook(g, x, 2.38, z + 0.02);
    handsaw(g, x, 2.05, z + 0.09);
  }
  // wrenches two dense rows
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 7; i++) {
      const x = -1.45 + i * 0.28;
      const y = 2.2 - row * 0.58;
      hook(g, x, y + 0.18, z + 0.02);
      wrench(g, x, y, z + 0.08, (i + row) % 2 === 0);
    }
  }
  // pliers two rows
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 5; i++) {
      const x = 0.85 + i * 0.3;
      const y = 2.15 - row * 0.55;
      hook(g, x, y + 0.16, z + 0.02);
      pliers(g, x, y, z + 0.08);
    }
  }
  // screwdrivers colorful
  const cols = ['#c44528', '#2a5fa8', '#d9a01a', '#2e7a48', '#c44528', '#2a5fa8', '#d9a01a', '#5a3a24', '#2e7a48', '#c44528'];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 8; i++) {
      const x = 2.65 + i * 0.22;
      const y = 2.2 - row * 0.42;
      hook(g, x, y + 0.12, z + 0.02);
      screwdriver(g, x, y, z + 0.08, cols[(i + row * 3) % cols.length], i % 2 === 0);
    }
  }
  // modest lower-board density so the pegboard is not empty under the hanging tools
  for (let i = 0; i < 4; i++) {
    const x = -4.85 + i * 0.38;
    hook(g, x, 1.18, z + 0.02);
    clamp(g, x, 1.02, z + 0.08);
  }
  for (let i = 0; i < 4; i++) {
    const x = -3.25 + i * 0.42;
    hook(g, x, 1.22, z + 0.02);
    if (i % 2 === 0) level(g, x, 1.12, z + 0.08);
    else square(g, x, 1.12, z + 0.08);
  }
  for (let i = 0; i < 6; i++) {
    const x = -1.4 + i * 0.32;
    hook(g, x, 1.2, z + 0.02);
    tapeMeasure(g, x, 1.08, z + 0.08);
  }
  for (let i = 0; i < 5; i++) {
    const x = 0.85 + i * 0.3;
    hook(g, x, 1.18, z + 0.02);
    wrench(g, x, 1.0, z + 0.08, i % 2 === 0);
  }
  for (let i = 0; i < 6; i++) {
    const x = 2.7 + i * 0.28;
    hook(g, x, 0.95, z + 0.02);
    if (i % 2 === 0) tapeMeasure(g, x, 0.86, z + 0.08);
    else clamp(g, x, 0.8, z + 0.08);
  }
}

function binGondola(g, x, z, rotY, title, colors, labels) {
  const grp = new THREE.Group();
  // slim spine + posts — not a solid brown mass
  addBox(grp, 1.9, 1.28, 0.08, woodDark(), 0, 0.7, 0);
  addBox(grp, 0.08, 1.28, 0.62, woodDark(), -0.91, 0.7, 0);
  addBox(grp, 0.08, 1.28, 0.62, woodDark(), 0.91, 0.7, 0);
  addBox(grp, 1.9, 0.05, 0.62, wood(), 0, 1.36, 0);
  const ais = labelMat(title, {
    w: 768, h: 160, bg: '#1e3a6a', fg: '#f6f0dc',
    font: '700 86px "Noto Sans", sans-serif', border: '#f0d089', borderW: 18,
  });
  addBox(grp, 1.5, 0.2, 0.03, ais, 0, 1.52, 0.32);
  addBox(grp, 1.5, 0.2, 0.03, ais, 0, 1.52, -0.32);
  const rows = 4;
  const cols = 5;
  for (const side of [1, -1]) {
    for (let r = 0; r < rows; r++) {
      addBox(grp, 1.78, 0.03, 0.28, wood(), 0, 0.16 + r * 0.3, side * 0.18);
      for (let c = 0; c < cols; c++) {
        const bx = -0.72 + c * 0.36;
        const by = 0.26 + r * 0.3;
        const col = colors[(r * cols + c) % colors.length];
        addBox(grp, 0.32, 0.18, 0.24, toon(col), bx, by, side * 0.22);
        addBox(grp, 0.28, 0.04, 0.2, toon('#ece6da'), bx, by + 0.07, side * 0.22);
        const tag = labels[(r * cols + c) % labels.length];
        const mat = labelMat(tag, {
          w: 256, h: 96, bg: '#f4efe4', fg: '#1a1a1a',
          font: '700 48px "Noto Sans", sans-serif',
        });
        addBox(grp, 0.28, 0.08, 0.01, mat, bx, by + 0.01, side * 0.35);
      }
    }
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.name = 'gondola_' + title;
  g.add(grp);
}

function paintBay(g, x, z0) {
  const grp = new THREE.Group();
  // thin back panel against +X wall, open shelves toward the room (-X)
  addBox(grp, 0.06, 2.35, 3.6, woodDark(), 0.18, 1.175, 0);
  addBox(grp, 0.46, 0.05, 3.64, wood(), 0.0, 2.38, 0);
  addBox(grp, 0.08, 2.35, 0.08, woodDark(), 0.0, 1.175, -1.8);
  addBox(grp, 0.08, 2.35, 0.08, woodDark(), 0.0, 1.175, 1.8);
  const header = labelMat('PAINT & ROLLERS', {
    w: 1024, h: 160, bg: '#7a1e1e', fg: '#f7f1e2',
    font: '700 78px "Noto Sans", sans-serif', border: '#f0d089', borderW: 16,
  });
  addBox(grp, 0.03, 0.22, 2.4, header, -0.05, 2.28, 0);
  const canColors = [
    ['#f4f0e4', 'EGGSHELL'],
    ['#e7d26a', 'MUSTARD'],
    ['#3a6ea5', 'MARINE'],
    ['#6b8f3a', 'MOSS'],
    ['#8a2f2f', 'BARN'],
    ['#d9d9d4', 'PRIMER'],
    ['#2f3136', 'CHARCOAL'],
    ['#c36a2a', 'RUST'],
  ];
  const shelves = [0.28, 0.78, 1.28, 1.78];
  for (let s = 0; s < shelves.length; s++) {
    addBox(grp, 0.4, 0.04, 3.58, wood(), 0.0, shelves[s] - 0.1, 0);
    for (let i = 0; i < 8; i++) {
      const cz = -1.5 + i * 0.43;
      const [col, name] = canColors[(i + s) % canColors.length];
      const can = new THREE.Group();
      addCyl(can, 0.1, 0.1, 0.22, toon(col), 0, 0.15, 0, 14);
      addCyl(can, 0.102, 0.102, 0.03, steel(), 0, 0.27, 0, 14);
      addCyl(can, 0.03, 0.03, 0.04, steelDark(), 0, 0.3, 0, 8);
      const wrap = labelMat([name], {
        w: 256, h: 128, bg: '#f4efe6', fg: '#1c1c1c',
        font: '700 52px "Noto Sans", sans-serif',
      });
      addBox(can, 0.01, 0.09, 0.18, wrap, -0.1, 0.14, 0);
      can.position.set(-0.08, shelves[s], cz);
      grp.add(can);
    }
  }
  addBox(grp, 0.36, 0.08, 3.5, wood(), -0.02, 0.08, 0);
  for (let i = 0; i < 7; i++) {
    const cz = -1.35 + i * 0.45;
    addCylZ(grp, 0.04, 0.2, toon('#f2efe8'), -0.14, 0.22, cz, 10);
    addCylX(grp, 0.012, 0.18, steel(), 0.0, 0.22, cz, 8);
    addBox(grp, 0.045, 0.14, 0.035, rubber(), 0.1, 0.18, cz);
  }
  grp.position.set(x, 0, z0);
  grp.name = 'paint_bay';
  g.add(grp);
}

function cuttingCounter(g, x, z) {
  const grp = new THREE.Group();
  addBox(grp, 2.35, 0.12, 0.78, woodMid(), 0, 0.96, 0);
  addBox(grp, 2.2, 0.84, 0.64, woodDark(), 0, 0.42, 0);
  // measuring rule
  const rule = document.createElement('canvas');
  rule.width = 1024;
  rule.height = 128;
  const ctx = rule.getContext('2d');
  ctx.fillStyle = '#e6d2a2';
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = '#1a1a1a';
  ctx.font = '700 36px "Noto Sans", sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i <= 20; i++) {
    const px = 20 + i * (984 / 20);
    const tall = i % 5 === 0;
    ctx.fillRect(px - 2, 8, 4, tall ? 70 : 36);
    if (tall) {
      ctx.fillText(String(i * 5), px, 114);
    }
  }
  const rtex = new THREE.CanvasTexture(rule);
  rtex.colorSpace = THREE.SRGBColorSpace;
  const rmat = toon('#ffffff', { map: rtex });
  addBox(grp, 2.2, 0.04, 0.08, rmat, 0, 1.04, 0.32);
  // chop saw
  addBox(grp, 0.42, 0.12, 0.36, steelDark(), -0.7, 1.08, -0.05);
  addCyl(grp, 0.14, 0.14, 0.03, steel(), -0.55, 1.22, -0.05, 20);
  addBox(grp, 0.08, 0.22, 0.08, steelDark(), -0.82, 1.22, -0.05);
  addBox(grp, 0.28, 0.08, 0.08, toon('#c0392b'), -0.7, 1.36, -0.05);
  // stock: timber and pipe
  addBox(grp, 1.1, 0.05, 0.08, woodMid(), 0.45, 1.05, -0.12);
  addBox(grp, 0.9, 0.05, 0.06, toon('#c4a06a'), 0.5, 1.1, -0.2);
  addCylX(grp, 0.025, 0.85, steel(), 0.45, 1.05, 0.18, 10);
  addCylX(grp, 0.02, 0.7, toon('#4a6a3a'), 0.4, 1.09, 0.26, 10);
  const cutLabel = labelMat('CUTTING', {
    w: 512, h: 128, bg: '#2b2118', fg: '#f3e3c4',
    font: '700 72px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.7, 0.12, 0.02, cutLabel, 0.7, 0.7, 0.34);
  grp.position.set(x, 0, z);
  grp.name = 'cutting_counter';
  g.add(grp);
}

function checkout(g, x, z) {
  const grp = new THREE.Group();
  addBox(grp, 2.15, 0.1, 0.72, woodMid(), 0, 1.05, 0);
  addBox(grp, 2.05, 1.0, 0.6, woodMid(), 0, 0.5, 0);
  addBox(grp, 2.15, 0.06, 0.08, toon('#c6a15a'), 0, 1.12, 0.32);
  // key blank rack
  addBox(grp, 0.55, 0.7, 0.12, steelDark(), -0.7, 1.5, -0.1);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      addBox(grp, 0.03, 0.1, 0.02, steel(), -0.88 + c * 0.09, 1.28 + r * 0.14, -0.02);
    }
  }
  const keyLbl = labelMat('KEYS', {
    w: 256, h: 96, bg: '#1e3a6a', fg: '#f6f0dc',
    font: '700 64px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.4, 0.1, 0.02, keyLbl, -0.7, 1.9, -0.02);
  // key machine
  addBox(grp, 0.34, 0.22, 0.28, steel(), -0.15, 1.22, 0.05);
  addCylZ(grp, 0.04, 0.06, steelDark(), -0.2, 1.3, 0.16, 10);
  addCylZ(grp, 0.04, 0.06, steelDark(), -0.08, 1.3, 0.16, 10);
  addBox(grp, 0.08, 0.16, 0.08, toon('#c0392b'), -0.15, 1.38, 0.02);
  // Customer-facing till so the register reads from the corner, not as a dark slab
  addBox(grp, 0.42, 0.28, 0.32, toon('#e8d8b8'), 0.55, 1.26, 0.08);
  addBox(grp, 0.38, 0.08, 0.28, toon('#f4efe4'), 0.55, 1.42, 0.08);
  addBox(grp, 0.36, 0.06, 0.26, toon('#2a3a4a'), 0.55, 1.5, 0.04);
  addBox(grp, 0.4, 0.08, 0.3, toon('#d4c4a0'), 0.55, 1.16, 0.18);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      addBox(grp, 0.05, 0.02, 0.04, toon('#3a3a3c'), 0.42 + c * 0.07, 1.44, 0.18 - r * 0.05);
    }
  }
  const tillLbl = labelMat('TILL', {
    w: 256, h: 96, bg: '#1e3a6a', fg: '#f6f0dc',
    font: '700 64px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.28, 0.08, 0.02, tillLbl, 0.55, 1.28, 0.25);
  grp.position.set(x, 0, z);
  grp.name = 'checkout';
  g.add(grp);
}

function doorAndWindows(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const trim = woodDark();
  const glow = toon('#d7e7f6', { emissive: '#b9d2ea', emissiveIntensity: 0.55 });
  // front door on +Z (closed, framed — no hole to void)
  const dz = D / 2 - 0.01;
  addBox(g, 1.12, 2.25, 0.08, wood(), 0, 1.12, dz);
  addBox(g, 1.22, 2.34, 0.05, trim, 0, 1.16, dz - 0.04);
  addBox(g, 0.36, 0.7, 0.02, glow, 0, 1.55, dz - 0.06);
  addCyl(g, 0.02, 0.02, 0.04, toon('#c6a15a'), 0.44, 1.05, dz - 0.08, 8);
  const openLbl = labelMat(['OPEN', '8–6'], {
    w: 512, h: 384, bg: '#1e3a6a', fg: '#f6f0dc',
    fonts: ['700 96px "Noto Sans", sans-serif', '700 72px "Noto Sans", sans-serif'],
    border: '#f0d089', borderW: 18,
  });
  addBox(g, 0.42, 0.32, 0.02, openLbl, 0.85, 1.7, dz - 0.06);

  // high daylight windows — solid glowing panes, no cutouts
  function win(x, z, rotY, w = 1.15, h = 0.7) {
    const grp = new THREE.Group();
    addBox(grp, w + 0.08, h + 0.08, 0.05, trim, 0, 0, 0);
    addBox(grp, w, h, 0.02, glow, 0, 0, 0.02);
    addBox(grp, 0.04, h, 0.03, trim, 0, 0, 0.025);
    addBox(grp, w, 0.04, 0.03, trim, 0, 0, 0.025);
    noShadow(grp.children[1], false);
    grp.position.set(x, 2.7, z);
    grp.rotation.y = rotY;
    g.add(grp);
  }
  // side and front windows only — keep the pegboard wall clear
  win(-W / 2 + 0.09, -1.8, Math.PI / 2);
  win(-W / 2 + 0.09, 1.8, Math.PI / 2);
  win(W / 2 - 0.09, -1.8, -Math.PI / 2);
  win(W / 2 - 0.09, 1.8, -Math.PI / 2);
  win(-3.6, D / 2 - 0.09, Math.PI);
  win(3.6, D / 2 - 0.09, Math.PI);
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = woodDark();
  // beams span X, sit just under the slab
  for (let i = 0; i < 6; i++) {
    const z = -D / 2 + 0.7 + i * ((D - 1.4) / 5);
    addBox(g, W - 0.2, 0.16, 0.14, beam, 0, H - 0.16, z);
  }
  // fluorescent troffers between beams
  const housing = steel();
  const tube = toon('#fff7dc', { emissive: '#fff1b8', emissiveIntensity: 0.95 });
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 1.15 + i * ((D - 1.6) / 4);
    for (const x of [-2.8, 0, 2.8]) {
      const box = addBox(g, 1.7, 0.06, 0.42, housing, x, H - 0.26, z);
      box.userData.noShadow = true;
      box.castShadow = false;
      noShadow(addCylX(g, 0.03, 1.5, tube, x, H - 0.3, z - 0.08, 10), false);
      noShadow(addCylX(g, 0.03, 1.5, tube, x, H - 0.3, z + 0.08, 10), false);
    }
  }
}

function shopSign(g, layout) {
  const { depth: D, height: H } = layout.meta.room;
  const mat = labelMat(['HARDWARE', '& TOOLS'], {
    w: 1400, h: 560, bg: '#1e3a6a', fg: '#f6f0dc',
    fonts: ['700 170px "Noto Sans", sans-serif', '700 150px "Noto Sans", sans-serif'],
    border: '#f0d089', borderW: 28, gap: 1.05,
  });
  const sign = addBox(g, 3.6, 0.85, 0.06, mat, 0, 2.95, -D / 2 + 0.1);
  sign.castShadow = false;
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.14 });
  const { width: W, depth: D } = layout.meta.room;
  // painted concrete floor with aisle stripe
  const conc = toon('#b7b1a6');
  const conc2 = toon('#c4beb3');
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 12; j++) {
      const x = -W / 2 + 0.4 + i * ((W - 0.8) / 15);
      const z = -D / 2 + 0.4 + j * ((D - 0.8) / 11);
      noShadow(addBox(g, 0.68, 0.012, 0.66, (i + j) % 2 ? conc : conc2, x, 0.006, z), true);
    }
  }
  const stripe = toon('#d9a01a');
  noShadow(addBox(g, 0.12, 0.014, D - 1.6, stripe, 0.05, 0.01, 0.15), true);
  ceilingKit(g, layout);
  doorAndWindows(g, layout);
  shopSign(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  pegboardWall(g, layout);
  // two gondola rows, aisle between them, labels face the aisle
  const leftColors = ['#c44528', '#2a5fa8', '#d9a01a', '#2e7a48', '#6b3fa0', '#c44528'];
  const rightColors = ['#2a5fa8', '#c36a2a', '#2e7a48', '#c44528', '#d9a01a', '#4a5156'];
  binGondola(g, -2.25, -0.35, Math.PI / 2, 'SCREWS', leftColors, ['#8×1"', '#8×2"', 'M4', 'M5', 'M6', '#10', 'DRY', 'WOOD']);
  binGondola(g, -2.25, 1.55, Math.PI / 2, 'NUTS', leftColors, ['M6', 'M8', 'M10', '1/4', '5/16', '3/8', 'NYL', 'WING']);
  binGondola(g, 1.35, -0.35, -Math.PI / 2, 'BOLTS', rightColors, ['M8', 'M10', 'M12', 'HEX', 'CARR', 'LAG', 'EYE', 'U']);
  binGondola(g, 1.35, 1.55, -Math.PI / 2, 'WASHERS', rightColors, ['FLAT', 'LOCK', 'FEND', 'M6', 'M8', 'M10', 'SS', 'ZINC']);
  paintBay(g, 5.32, -0.4);
  cuttingCounter(g, 2.95, 2.35);
  checkout(g, -2.7, 3.15);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Hardware & Tools — T toon · U unlit · 1/2/3 cams',
});
