import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const wood = () => toon('#8a5a32');
const woodLight = () => toon('#c48a4a');
const woodDark = () => toon('#4a2e1c');
const tatami = () => toon('#c5b56a');
const tatamiEdge = () => toon('#2a2a28');
const blackStone = () => toon('#1a1a1c');
const whiteStone = () => toon('#f2efe8');
const bowlWood = () => toon('#6a3a1c');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

function canvasMat(draw, w, h, extra = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return toon('#ffffff', {
    map: tex,
    side: extra.side || THREE.FrontSide,
    emissive: extra.emissive,
    emissiveIntensity: extra.emissiveIntensity,
  });
}

function goBoardTex(played) {
  return canvasMat((ctx, w, h) => {
    ctx.fillStyle = '#d2a05a';
    ctx.fillRect(0, 0, w, h);
    // wood grain
    ctx.strokeStyle = 'rgba(120,70,28,0.18)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 40 + i * 58);
      ctx.bezierCurveTo(w * 0.3, 20 + i * 58, w * 0.7, 60 + i * 58, w, 40 + i * 58);
      ctx.stroke();
    }
    const margin = w * 0.07;
    const n = 19;
    const span = w - margin * 2;
    const step = span / 18;
    ctx.strokeStyle = '#1a120c';
    ctx.lineWidth = 3.2;
    for (let i = 0; i < n; i++) {
      const p = margin + i * step;
      ctx.beginPath();
      ctx.moveTo(margin, p);
      ctx.lineTo(w - margin, p);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p, margin);
      ctx.lineTo(p, h - margin);
      ctx.stroke();
    }
    // hoshi
    ctx.fillStyle = '#1a120c';
    for (const i of [3, 9, 15]) {
      for (const j of [3, 9, 15]) {
        ctx.beginPath();
        ctx.arc(margin + i * step, margin + j * step, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (played && played.length) {
      for (const [i, j, col] of played) {
        ctx.beginPath();
        ctx.fillStyle = col === 'b' ? '#1a1a1c' : '#f4f0e8';
        ctx.arc(margin + i * step, margin + j * step, step * 0.42, 0, Math.PI * 2);
        ctx.fill();
        if (col === 'w') {
          ctx.strokeStyle = '#2a2a28';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }
  }, 1024, 1024);
}

const OPENING_A = [
  [3, 3, 'b'], [15, 15, 'w'], [15, 3, 'b'], [3, 15, 'w'],
  [2, 5, 'b'], [16, 13, 'w'], [5, 2, 'b'], [13, 16, 'w'],
  [9, 3, 'b'], [9, 15, 'w'], [3, 9, 'b'],
];
const OPENING_B = [
  [3, 3, 'b'], [15, 3, 'w'], [3, 15, 'b'], [16, 16, 'w'],
  [5, 3, 'b'], [15, 5, 'w'], [2, 10, 'b'], [10, 16, 'w'],
];
const OPENING_C = [
  [3, 3, 'b'], [15, 15, 'w'], [16, 3, 'b'], [3, 16, 'w'],
  [10, 2, 'b'], [9, 16, 'w'],
];
const GAMES = [OPENING_A, OPENING_B, OPENING_C, OPENING_A, OPENING_B, OPENING_C];

function kifuTex(seed) {
  return canvasMat((ctx, w, h) => {
    ctx.fillStyle = '#f3ead4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5a3a24';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#2a1a10';
    ctx.font = '700 36px "Noto Serif CJK JP", "Noto Serif CJK SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('棋谱  ' + (seed + 1), w / 2, 48);
    const margin = 70;
    const n = 13;
    const span = w - margin * 2;
    const step = span / (n - 1);
    ctx.strokeStyle = '#1a120c';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < n; i++) {
      const p = margin + i * step;
      ctx.beginPath(); ctx.moveTo(margin, p); ctx.lineTo(w - margin, p); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p, margin + 20); ctx.lineTo(p, h - margin + 20); ctx.stroke();
    }
    const moves = OPENING_A.concat(OPENING_B).slice(0, 8 + (seed % 5));
    moves.forEach((m, idx) => {
      const i = Math.min(n - 1, Math.round(m[0] * (n - 1) / 18));
      const j = Math.min(n - 1, Math.round(m[1] * (n - 1) / 18));
      ctx.beginPath();
      ctx.fillStyle = m[2] === 'b' ? '#1a1a1c' : '#f4f0e8';
      ctx.arc(margin + i * step, margin + 20 + j * step, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = m[2] === 'b' ? '#f4ead0' : '#1a120c';
      ctx.font = '700 11px "Noto Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), margin + i * step, margin + 20 + j * step);
    });
  }, 512, 700);
}

function demoBoardTex() {
  return goBoardTex(OPENING_A.concat([[10, 9, 'w'], [8, 9, 'b'], [10, 7, 'w'], [6, 9, 'b']]));
}

function floorPlanks(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const light = toon('#d2ae86');
  const dark = toon('#c49a6e');
  const n = Math.ceil((D - 0.2) / 0.16);
  for (let i = 0; i < n; i++) {
    const z = -D / 2 + 0.12 + i * 0.16;
    noShadow(addBox(g, W - 0.16, 0.012, 0.148, i % 2 ? dark : light, 0, 0.007, z), true);
  }
}

function beams(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  addBox(g, W - 0.2, 0.1, 0.1, woodDark(), 0, H - 0.18, 0);
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.7 + i * ((D - 1.4) / 4);
    addBox(g, W - 0.2, 0.1, 0.1, woodDark(), 0, H - 0.28, z);
  }
}

function shojiBand(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const frame = woodDark();
  const glow = toon('#f3e6c8', { emissive: '#f0ddb0', emissiveIntensity: 0.55 });
  function band(x, z, rotY, length) {
    const grp = new THREE.Group();
    addBox(grp, length, 1.15, 0.06, frame, 0, 0, 0);
    const n = Math.max(3, Math.round(length / 0.9));
    const step = length / n;
    for (let i = 0; i < n; i++) {
      const lx = -length / 2 + step * (i + 0.5);
      addBox(grp, step - 0.08, 1.0, 0.03, glow, lx, 0, 0.02);
      addBox(grp, 0.04, 1.0, 0.04, frame, lx, 0, 0.03);
      addBox(grp, step - 0.08, 0.04, 0.04, frame, lx, 0.2, 0.03);
      addBox(grp, step - 0.08, 0.04, 0.04, frame, lx, -0.2, 0.03);
    }
    grp.position.set(x, 2.15, z);
    grp.rotation.y = rotY;
    g.add(grp);
  }
  band(W / 2 - 0.09, 0.15, -Math.PI / 2, D - 2.2);
  band(-W / 2 + 0.09, 2.15, Math.PI / 2, 2.4);
}

function signage(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const mat = labelMat(['围棋', 'GO CLUB'], {
    w: 1024, h: 420, bg: '#2a1a10', fg: '#f4ead0',
    fonts: ['700 200px "Noto Serif CJK JP", "Noto Serif CJK SC", "BIZ UDPMincho", serif', '700 96px "Noto Sans", Inter, sans-serif'],
    border: '#c4a07a', borderW: 18, gap: 1.05,
  });
  addBox(g, 1.6, 0.55, 0.04, mat, -2.35, 2.55, z);
  addBox(g, 1.7, 0.05, 0.05, woodDark(), -2.35, 2.85, z);
}

function kifuWall(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  // demonstration board, hung and tilted slightly readable
  const demo = demoBoardTex();
  addBox(g, 1.15, 1.15, 0.05, woodDark(), 0, 1.7, z + 0.04);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.03), demo);
  board.position.set(0, 1.7, z + 0.07);
  board.castShadow = true;
  board.receiveShadow = true;
  g.add(board);
  const cap = labelMat('讲解棋盘', {
    w: 640, h: 140, bg: '#4a2e1c', fg: '#f4ead0',
    font: '700 72px "Noto Serif CJK JP", "Noto Serif CJK SC", "BIZ UDPMincho", serif',
  });
  addBox(g, 0.7, 0.16, 0.02, cap, 0, 2.36, z + 0.08);
  // kifu sheets to the right of the demo board (bookcase sits at left)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = 1.15 + c * 0.52;
      const y = 1.15 + r * 0.7;
      addBox(g, 0.42, 0.58, 0.02, kifuTex(r * 3 + c), x, y, z + 0.05);
    }
  }
}

function goTable(g, x, z, gameIndex) {
  const grp = new THREE.Group();
  // low chabudai
  addBox(grp, 0.78, 0.05, 0.78, wood(), 0, 0.30, 0);
  addBox(grp, 0.08, 0.28, 0.08, woodDark(), -0.32, 0.14, -0.32);
  addBox(grp, 0.08, 0.28, 0.08, woodDark(), 0.32, 0.14, -0.32);
  addBox(grp, 0.08, 0.28, 0.08, woodDark(), -0.32, 0.14, 0.32);
  addBox(grp, 0.08, 0.28, 0.08, woodDark(), 0.32, 0.14, 0.32);
  // goban
  addBox(grp, 0.5, 0.055, 0.54, woodDark(), 0, 0.355, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.012, 0.52), goBoardTex(GAMES[gameIndex % GAMES.length]));
  top.position.set(0, 0.389, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  grp.add(top);
  // bowls
  function bowl(sx, sz, stoneMat, count) {
    addCyl(grp, 0.07, 0.085, 0.055, bowlWood(), sx, 0.355, sz, 14);
    addCyl(grp, 0.055, 0.055, 0.01, toon('#3a2418'), sx, 0.375, sz, 14);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 0.028 * (0.4 + (i % 3) * 0.2);
      addCyl(grp, 0.012, 0.012, 0.008, stoneMat, sx + Math.cos(a) * r, 0.39, sz + Math.sin(a) * r, 8);
    }
  }
  bowl(-0.28, 0.22, blackStone(), 9);
  bowl(0.28, -0.22, whiteStone(), 9);
  // zabuton cushions, facing the board
  function cushion(cx, cz) {
    addBox(grp, 0.42, 0.07, 0.42, tatami(), cx, 0.035, cz);
    addBox(grp, 0.42, 0.015, 0.04, tatamiEdge(), cx, 0.065, cz - 0.19);
    addBox(grp, 0.42, 0.015, 0.04, tatamiEdge(), cx, 0.065, cz + 0.19);
  }
  cushion(0, 0.62);
  cushion(0, -0.62);
  grp.position.set(x, 0, z);
  grp.name = 'go_table';
  g.add(grp);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  floorPlanks(g, layout);
  beams(g, layout);
  shojiBand(g, layout);
  signage(g, layout);
  kifuWall(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  layout.anchors.tables.forEach((t, i) => goTable(g, t.x, t.z, i));
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Go club — T toon · U unlit · 1/2/3 cams',
});
