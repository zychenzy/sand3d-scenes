import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const wood = () => toon('#8a5a32');
const woodLight = () => toon('#d2a878');
const woodDark = () => toon('#5a3a24');
const cloth = () => toon('#f3ead8');
const ironMat = () => toon('#4a4e56');

const SPOOL = ['#c41c1c', '#e85a1a', '#f0b400', '#3aaa3a', '#1a8a8a', '#1a5ac8', '#6a2ac8', '#c41a7a', '#f0e0d0', '#2a2a2c'];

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

function canvasMat(draw, w, h, extra = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return toon('#ffffff', { map: tex, side: extra.side || THREE.FrontSide });
}

function stitchTex(variant) {
  return canvasMat((ctx, w, h) => {
    ctx.fillStyle = variant % 2 ? '#f6eedc' : '#efe4cc';
    ctx.fillRect(0, 0, w, h);
    // fabric weave
    ctx.strokeStyle = 'rgba(160,140,110,0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 8) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
    }
    const palettes = [
      ['#c41c3a', '#2a6a3a', '#d8a020', '#1a4a8a'],
      ['#6a2a8a', '#c41a7a', '#3aaa8a', '#e8c050'],
      ['#1a5a3a', '#c46a1a', '#8a1a2a', '#2a4a8a'],
    ];
    const pal = palettes[variant % palettes.length];
    // floral / geometric stitches
    function flower(x, y, r, col) {
      ctx.fillStyle = col;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.4, r * 0.22, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e8c040';
      ctx.beginPath();
      ctx.arc(x, y, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    function leaf(x, y, ang, col) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const pts = [
      [w * 0.5, h * 0.45, 55],
      [w * 0.3, h * 0.3, 36],
      [w * 0.7, h * 0.32, 40],
      [w * 0.28, h * 0.68, 32],
      [w * 0.72, h * 0.66, 34],
      [w * 0.5, h * 0.78, 28],
    ];
    pts.forEach((p, i) => {
      flower(p[0], p[1], p[2], pal[i % pal.length]);
      leaf(p[0] + 40, p[1] + 20, 0.5, pal[1]);
      leaf(p[0] - 38, p[1] + 10, -0.7, pal[1]);
    });
    // running stitch stem
    ctx.strokeStyle = pal[1];
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.9);
    ctx.quadraticCurveTo(w * 0.55, h * 0.6, w * 0.5, h * 0.45);
    ctx.stroke();
    ctx.setLineDash([]);
  }, 768, 768);
}

function floorPlanks(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const light = toon('#e0c8a0');
  const dark = toon('#d0b48a');
  const n = Math.ceil((D - 0.2) / 0.15);
  for (let i = 0; i < n; i++) {
    noShadow(addBox(g, W - 0.16, 0.012, 0.138, i % 2 ? dark : light, 0, 0.007, -D / 2 + 0.12 + i * 0.15), true);
  }
}

function beams(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.65 + i * ((D - 1.3) / 4);
    addBox(g, W - 0.2, 0.1, 0.1, woodDark(), 0, H - 0.24, z);
  }
}

function windowBand(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const frame = woodDark();
  const glow = toon('#fff4d8', { emissive: '#ffe9b8', emissiveIntensity: 0.7 });
  const x = W / 2 - 0.08;
  addBox(g, 0.08, 1.7, D - 1.4, frame, x, 1.7, 0);
  const n = 5;
  const step = (D - 1.6) / n;
  for (let i = 0; i < n; i++) {
    const z = -D / 2 + 1.0 + step * (i + 0.5);
    addBox(g, 0.03, 1.45, step - 0.1, glow, x - 0.04, 1.7, z);
    addBox(g, 0.04, 1.45, 0.05, frame, x - 0.05, 1.7, z);
    addBox(g, 0.04, 0.05, step - 0.1, frame, x - 0.05, 2.1, z);
    addBox(g, 0.04, 0.05, step - 0.1, frame, x - 0.05, 1.3, z);
  }
}

function signage(g, layout) {
  const { width: W } = layout.meta.room;
  const mat = labelMat(['EMBROIDERY', '刺绣'], {
    w: 1100, h: 420, bg: '#5a2a3a', fg: '#f8e8d8',
    fonts: ['700 120px "Noto Sans", Inter, sans-serif', '700 180px "Noto Serif CJK SC", "Noto Serif CJK JP", serif'],
    border: '#d8a070', borderW: 16, gap: 1.02,
  });
  // On the -X wall so default and corner both read the shop name.
  addBox(g, 0.04, 0.7, 1.7, mat, -W / 2 + 0.08, 2.15, 0.15);
}

function threadWall(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const z = -D / 2 + 0.1;
  addBox(g, W - 1.6, 2.15, 0.08, woodDark(), 0, 1.45, z);
  const cols = 14;
  const rows = 8;
  const usable = W - 2.2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = -usable / 2 + (c + 0.5) * (usable / cols);
      const y = 0.55 + r * 0.23;
      const col = toon(SPOOL[(c + r * 3) % SPOOL.length]);
      addCylZ(g, 0.028, 0.07, wood(), x, y, z + 0.08, 8);
      addCylZ(g, 0.036, 0.055, col, x, y, z + 0.14, 10);
      addCylZ(g, 0.04, 0.01, woodLight(), x, y, z + 0.17, 10);
      addCylZ(g, 0.04, 0.01, woodLight(), x, y, z + 0.11, 10);
    }
  }
  const cap = labelMat('丝线  THREAD', {
    w: 900, h: 140, bg: '#5a2a3a', fg: '#f8e8d8',
    font: '700 72px "Noto Serif CJK SC", "Noto Sans", serif',
  });
  addBox(g, 1.4, 0.18, 0.03, cap, 0, 2.55, z + 0.08);
}

function hoop(g, x, y, z, mode, variant) {
  const grp = new THREE.Group();
  const ring = toon('#c48a4a');
  const clothM = stitchTex(variant);
  if (mode === 'stand') {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), clothM);
    disc.position.z = 0.006;
    disc.castShadow = true;
    disc.receiveShadow = true;
    grp.add(disc);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.018, 10, 28), ring);
    torus.castShadow = true;
    torus.receiveShadow = true;
    grp.add(torus);
    addCyl(grp, 0.014, 0.014, 0.95, woodDark(), 0, -0.5, -0.02, 8);
    addBox(grp, 0.36, 0.04, 0.22, wood(), 0, -0.98, 0);
    addCylX(grp, 0.012, 0.18, wood(), 0, -0.12, -0.02, 8);
  } else if (mode === 'flat') {
    // Nearly face-up so the ring and stitches read from an elevated corner view.
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), clothM);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.01;
    disc.castShadow = true;
    disc.receiveShadow = true;
    grp.add(disc);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.016, 10, 28), ring);
    torus.rotation.x = Math.PI / 2;
    torus.castShadow = true;
    torus.receiveShadow = true;
    grp.add(torus);
    grp.rotation.x = -0.28;
  } else {
    // Upright table hoop, cloth facing the chair (+Z) with a slight turn toward the default camera.
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.155, 28), clothM);
    disc.position.z = 0.006;
    disc.castShadow = true;
    disc.receiveShadow = true;
    grp.add(disc);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 10, 28), ring);
    torus.castShadow = true;
    torus.receiveShadow = true;
    grp.add(torus);
    addCylX(grp, 0.01, 0.12, wood(), 0, -0.02, -0.01, 8);
    addCyl(grp, 0.012, 0.012, 0.08, woodDark(), 0, -0.08, -0.02, 8);
    grp.rotation.x = -0.22;
    grp.rotation.y = 0.45;
  }
  grp.position.set(x, y, z);
  g.add(grp);
  return grp;
}

function standingFrame(g, x, z, variant) {
  const grp = new THREE.Group();
  addBox(grp, 0.72, 0.05, 0.08, woodDark(), 0, 1.15, 0);
  addBox(grp, 0.72, 0.05, 0.08, woodDark(), 0, 0.45, 0);
  addBox(grp, 0.06, 0.85, 0.08, wood(), -0.34, 0.8, 0);
  addBox(grp, 0.06, 0.85, 0.08, wood(), 0.34, 0.8, 0);
  addBox(grp, 0.08, 0.9, 0.08, woodDark(), -0.34, 0.45, -0.15);
  addBox(grp, 0.08, 0.9, 0.08, woodDark(), 0.34, 0.45, -0.15);
  const clothM = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.02), stitchTex(variant));
  clothM.position.set(0, 0.8, 0.03);
  clothM.castShadow = true;
  clothM.receiveShadow = true;
  grp.add(clothM);
  grp.position.set(x, 0, z);
  g.add(grp);
}

function cuttingTable(g) {
  const grp = new THREE.Group();
  addBox(grp, 1.7, 0.06, 0.85, woodLight(), 0, 0.74, 0);
  addBox(grp, 1.7, 0.04, 0.85, toon('#e8dcc8'), 0, 0.78, 0);
  addBox(grp, 0.08, 0.72, 0.08, woodDark(), -0.75, 0.36, -0.35);
  addBox(grp, 0.08, 0.72, 0.08, woodDark(), 0.75, 0.36, -0.35);
  addBox(grp, 0.08, 0.72, 0.08, woodDark(), -0.75, 0.36, 0.35);
  addBox(grp, 0.08, 0.72, 0.08, woodDark(), 0.75, 0.36, 0.35);
  // iron — pointed soleplate, body, arched handle
  const sole = toon('#7a828c');
  const body = ironMat();
  const handle = toon('#2a2a2c');
  addBox(grp, 0.11, 0.018, 0.16, sole, 0.52, 0.82, 0.08);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.08, 4), sole);
  nose.rotation.x = -Math.PI / 2;
  nose.rotation.z = Math.PI / 4;
  nose.position.set(0.52, 0.828, 0.18);
  nose.castShadow = true;
  nose.receiveShadow = true;
  grp.add(nose);
  addBox(grp, 0.1, 0.045, 0.14, body, 0.52, 0.85, 0.06);
  addCyl(grp, 0.012, 0.012, 0.05, handle, 0.49, 0.88, 0.0, 8);
  addCyl(grp, 0.012, 0.012, 0.05, handle, 0.55, 0.88, 0.0, 8);
  addCylX(grp, 0.013, 0.1, handle, 0.52, 0.91, 0.0, 8);
  addCyl(grp, 0.01, 0.01, 0.03, toon('#c41c1c'), 0.52, 0.88, 0.12, 8);
  // scissors
  addCylZ(grp, 0.008, 0.16, ironMat(), -0.45, 0.82, 0.15, 6);
  addCylZ(grp, 0.008, 0.16, ironMat(), -0.42, 0.82, 0.12, 6);
  // pattern paper
  addBox(grp, 0.35, 0.01, 0.28, toon('#f6f0e0'), -0.15, 0.81, -0.12);
  const tag = labelMat('裁切 / 熨烫', {
    w: 640, h: 140, bg: '#5a2a3a', fg: '#f8e8d8',
    font: '700 64px "Noto Serif CJK SC", "Noto Sans", serif',
  });
  addBox(grp, 0.55, 0.12, 0.02, tag, 0, 0.7, 0.44);
  grp.position.set(1.85, 0, 0.15);
  g.add(grp);
}

function patternDrawers(g) {
  const grp = new THREE.Group();
  addBox(grp, 0.85, 0.95, 0.5, wood(), 0, 0.48, 0);
  for (let i = 0; i < 5; i++) {
    addBox(grp, 0.82, 0.15, 0.48, woodLight(), 0, 0.14 + i * 0.18, 0.02);
    addCyl(grp, 0.02, 0.02, 0.04, woodDark(), 0, 0.14 + i * 0.18, 0.28, 8);
  }
  const tag = labelMat('花样', {
    w: 384, h: 140, bg: '#5a2a3a', fg: '#f8e8d8',
    font: '700 88px "Noto Serif CJK SC", serif',
  });
  addBox(grp, 0.4, 0.14, 0.02, tag, 0, 1.02, 0.2);
  grp.position.set(3.35, 0, -1.85);
  g.add(grp);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  floorPlanks(g, layout);
  beams(g, layout);
  windowBand(g, layout);
  signage(g, layout);
  threadWall(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  // Upright table hoop facing the chair, readable in the default shot
  hoop(g, -2.05, 0.98, 0.02, 'table', 0);
  // Second hoop nearly face-up so the ring and stitches read in the corner view
  hoop(g, -1.55, 0.82, -0.18, 'flat', 1);
  // standing hoop near the thread wall, cloth facing the room
  hoop(g, -0.85, 1.12, -2.45, 'stand', 2);
  standingFrame(g, 1.15, -2.45, 0);
  standingFrame(g, 2.15, -2.55, 1);
  cuttingTable(g);
  patternDrawers(g);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Embroidery atelier — T toon · U unlit · 1/2/3 cams',
});
