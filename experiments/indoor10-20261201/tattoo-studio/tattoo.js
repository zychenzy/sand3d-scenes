import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat, textTexture } from './scene_lib.js';

const wood = () => toon('#3a2a22');
const woodMid = () => toon('#6a4a38');
const steel = () => toon('#b0b6bc');
const steelDark = () => toon('#5a6168');
const chrome = () => toon('#d5d8de');
const pad = () => toon('#2a2424');
const padWarm = () => toon('#3a2828');
const inkBlack = () => toon('#161616');
const cream = () => toon('#efe6d6');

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

function flashSheet(kind, w = 512, h = 704) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6efe2';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.font = '700 36px "Noto Sans", sans-serif';
  ctx.fillStyle = '#1a1a1a';
  ctx.textAlign = 'center';
  const title = { swallow: 'SWALLOW', rose: 'ROSE', dagger: 'DAGGER', snake: 'SNAKE', anchor: 'ANCHOR', panther: 'PANTHER', heart: 'HEART', skull: 'SKULL' }[kind] || 'FLASH';
  ctx.fillText(title, w / 2, 58);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  function strokeFill(draw, color, lw = 10) {
    ctx.save();
    draw();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#161616';
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.restore();
  }
  if (kind === 'swallow' || kind === 'panther') {
    strokeFill(() => {
      ctx.beginPath();
      ctx.moveTo(260, 180);
      ctx.quadraticCurveTo(360, 160, 400, 250);
      ctx.quadraticCurveTo(430, 340, 300, 400);
      ctx.quadraticCurveTo(240, 430, 200, 380);
      ctx.quadraticCurveTo(140, 300, 180, 220);
      ctx.closePath();
    }, kind === 'panther' ? '#2a2a2e' : '#2a4a8a');
    strokeFill(() => {
      ctx.beginPath();
      ctx.moveTo(200, 240);
      ctx.quadraticCurveTo(80, 200, 70, 280);
      ctx.quadraticCurveTo(90, 330, 200, 300);
      ctx.closePath();
    }, '#c0392b');
    strokeFill(() => {
      ctx.beginPath();
      ctx.moveTo(360, 230);
      ctx.quadraticCurveTo(480, 180, 470, 280);
      ctx.quadraticCurveTo(430, 320, 340, 280);
      ctx.closePath();
    }, '#c0392b');
  } else if (kind === 'rose' || kind === 'heart') {
    strokeFill(() => {
      ctx.beginPath();
      ctx.arc(220, 300, 70, 0, Math.PI * 2);
      ctx.moveTo(330, 300);
      ctx.arc(330, 300, 70, 0, Math.PI * 2);
    }, '#c0392b');
    strokeFill(() => {
      ctx.beginPath();
      ctx.arc(256, 360, 90, 0, Math.PI * 2);
    }, '#a02424');
    ctx.strokeStyle = '#2e7a48';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(256, 450);
    ctx.quadraticCurveTo(220, 520, 256, 620);
    ctx.stroke();
    strokeFill(() => {
      ctx.beginPath();
      ctx.ellipse(210, 520, 40, 18, -0.6, 0, Math.PI * 2);
    }, '#2e7a48', 8);
  } else if (kind === 'dagger' || kind === 'anchor') {
    strokeFill(() => {
      ctx.beginPath();
      ctx.moveTo(256, 140);
      ctx.lineTo(290, 230);
      ctx.lineTo(222, 230);
      ctx.closePath();
    }, '#d5d8de');
    strokeFill(() => {
      ctx.beginPath();
      ctx.rect(244, 220, 24, 280);
    }, '#c5c8d0');
    strokeFill(() => {
      ctx.beginPath();
      ctx.rect(200, 500, 112, 28);
      ctx.rect(226, 528, 60, 80);
    }, kind === 'anchor' ? '#2a4a8a' : '#6a3a24');
    if (kind === 'anchor') {
      ctx.strokeStyle = '#2a4a8a';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(256, 620, 80, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else if (kind === 'snake') {
    ctx.strokeStyle = '#2e7a48';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(160, 180);
    ctx.bezierCurveTo(400, 220, 120, 360, 360, 420);
    ctx.bezierCurveTo(480, 460, 200, 560, 300, 640);
    ctx.stroke();
    strokeFill(() => {
      ctx.beginPath();
      ctx.ellipse(300, 650, 28, 18, 0.3, 0, Math.PI * 2);
    }, '#c0392b', 8);
  } else {
    // skull
    strokeFill(() => {
      ctx.beginPath();
      ctx.arc(256, 320, 110, 0, Math.PI * 2);
    }, '#f0e6d4');
    strokeFill(() => {
      ctx.beginPath();
      ctx.arc(210, 310, 22, 0, Math.PI * 2);
      ctx.moveTo(324, 310);
      ctx.arc(302, 310, 22, 0, Math.PI * 2);
    }, '#1a1a1a', 6);
    strokeFill(() => {
      ctx.beginPath();
      ctx.rect(200, 420, 112, 70);
    }, '#f0e6d4');
    ctx.fillStyle = '#1a1a1a';
    for (let i = 0; i < 5; i++) ctx.fillRect(210 + i * 20, 430, 10, 28);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return toon('#ffffff', { map: tex });
}

function flashWalls(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const kinds = ['swallow', 'rose', 'dagger', 'snake', 'anchor', 'panther', 'heart', 'skull'];
  const frame = wood();
  function place(x, y, z, rotY, kind) {
    const mat = flashSheet(kind);
    const grp = new THREE.Group();
    addBox(grp, 0.52, 0.7, 0.03, frame, 0, 0, 0);
    addBox(grp, 0.46, 0.64, 0.02, mat, 0, 0, 0.02);
    grp.position.set(x, y, z);
    grp.rotation.y = rotY;
    g.add(grp);
  }
  let k = 0;
  // Denser back-wall flash: 6 x 3, slightly smaller frames, tighter gaps
  function placeTight(x, y, z, rotY, kind, w = 0.42, h = 0.56) {
    const mat = flashSheet(kind);
    const grp = new THREE.Group();
    addBox(grp, w, h, 0.03, frame, 0, 0, 0);
    addBox(grp, w - 0.06, h - 0.06, 0.02, mat, 0, 0, 0.02);
    grp.position.set(x, y, z);
    grp.rotation.y = rotY;
    g.add(grp);
  }
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      placeTight(-3.85 + col * 1.28, 2.15 - row * 0.68, -D / 2 + 0.1, 0, kinds[k++ % kinds.length]);
    }
  }
  // Left wall 4 x 3
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      placeTight(-W / 2 + 0.1, 2.15 - row * 0.68, -2.15 + col * 0.95, Math.PI / 2, kinds[k++ % kinds.length]);
    }
  }
}

function tattooChair(g, x, z, rotY) {
  const grp = new THREE.Group();
  // hydraulic base
  addCyl(grp, 0.22, 0.24, 0.06, steelDark(), 0, 0.04, 0, 16);
  addCyl(grp, 0.06, 0.06, 0.42, chrome(), 0, 0.28, 0, 12);
  addCyl(grp, 0.08, 0.08, 0.06, steel(), 0, 0.5, 0, 12);
  // pump lever
  addCylX(grp, 0.012, 0.28, chrome(), 0.16, 0.28, 0, 8);
  addCyl(grp, 0.02, 0.02, 0.06, inkBlack(), 0.3, 0.28, 0, 8);
  // seat
  addBox(grp, 0.5, 0.1, 0.48, pad(), 0, 0.6, 0.05);
  addBox(grp, 0.5, 0.06, 0.48, padWarm(), 0, 0.55, 0.05);
  // reclined back + headrest toward local -Z
  const back = new THREE.Group();
  addBox(back, 0.5, 0.1, 0.7, pad(), 0, 0, -0.35);
  addBox(back, 0.32, 0.08, 0.22, padWarm(), 0, 0.04, -0.78);
  addCylX(back, 0.04, 0.28, pad(), 0, 0.06, -0.92, 8);
  back.position.set(0, 0.78, -0.05);
  back.rotation.x = -0.55;
  grp.add(back);
  // leg rest toward +Z, slightly down
  const legs = new THREE.Group();
  addBox(legs, 0.42, 0.08, 0.55, pad(), 0, 0, 0.28);
  addCylX(legs, 0.035, 0.2, pad(), -0.12, -0.02, 0.58, 8);
  addCylX(legs, 0.035, 0.2, pad(), 0.12, -0.02, 0.58, 8);
  legs.position.set(0, 0.52, 0.35);
  legs.rotation.x = 0.28;
  grp.add(legs);
  // armrests
  for (const sx of [-0.32, 0.32]) {
    addCylZ(grp, 0.035, 0.4, padWarm(), sx, 0.78, 0.0, 10);
    addBox(grp, 0.06, 0.28, 0.06, chrome(), sx, 0.62, 0.05);
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.name = 'tattoo_chair';
  g.add(grp);
}

function instrumentTray(g, x, z, rotY) {
  const grp = new THREE.Group();
  // rolling cart
  addBox(grp, 0.55, 0.04, 0.4, steel(), 0, 0.92, 0);
  addBox(grp, 0.5, 0.08, 0.36, steelDark(), 0, 0.7, 0);
  for (const [lx, lz] of [[-0.2, -0.14], [0.2, -0.14], [-0.2, 0.14], [0.2, 0.14]]) {
    addCyl(grp, 0.015, 0.015, 0.68, chrome(), lx, 0.34, lz, 8);
    addCylZ(grp, 0.04, 0.03, inkBlack(), lx, 0.05, lz, 10);
  }
  // ink cap palette
  const caps = ['#1a1a1a', '#c0392b', '#2a4a8a', '#2e7a48', '#d9a01a', '#6b3fa0', '#8a2f2f', '#f4efe6'];
  for (let i = 0; i < caps.length; i++) {
    const cx = -0.16 + (i % 4) * 0.1;
    const cz = -0.08 + Math.floor(i / 4) * 0.1;
    addCyl(grp, 0.02, 0.022, 0.016, toon(caps[i]), cx, 0.95, cz, 10);
    addCyl(grp, 0.014, 0.014, 0.01, toon(caps[i]), cx, 0.962, cz, 8);
  }
  // small ink bottles with necks and caps, not cup-scale cylinders
  function inkBottle(col, lx, lz) {
    addCyl(grp, 0.014, 0.016, 0.045, toon(col), lx, 0.96, lz, 10);
    addCyl(grp, 0.008, 0.008, 0.016, toon(col), lx, 0.99, lz, 8);
    addCyl(grp, 0.01, 0.01, 0.01, inkBlack(), lx, 1.005, lz, 8);
  }
  inkBottle('#161616', 0.16, -0.1);
  inkBottle('#c0392b', 0.16, 0.0);
  inkBottle('#2a4a8a', 0.16, 0.1);
  inkBottle('#2e7a48', 0.22, -0.05);
  inkBottle('#d9a01a', 0.22, 0.05);
  // coil tattoo machine
  addBox(grp, 0.04, 0.08, 0.04, steelDark(), -0.02, 1.02, 0.12);
  addBox(grp, 0.04, 0.08, 0.04, steelDark(), 0.04, 1.02, 0.12);
  addCylZ(grp, 0.008, 0.1, chrome(), 0.01, 0.97, 0.18, 8);
  addBox(grp, 0.06, 0.03, 0.08, inkBlack(), 0.01, 0.94, 0.12);
  // wash cup
  addCyl(grp, 0.035, 0.03, 0.05, chrome(), 0.16, 0.97, -0.16, 10);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.name = 'instrument_tray';
  g.add(grp);
}

function swivelStool(g, x, z, rotY) {
  const grp = new THREE.Group();
  addCyl(grp, 0.16, 0.16, 0.07, pad(), 0, 0.56, 0, 16);
  addCyl(grp, 0.04, 0.04, 0.42, chrome(), 0, 0.3, 0, 10);
  addCyl(grp, 0.14, 0.14, 0.04, steelDark(), 0, 0.08, 0, 12);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    addBox(grp, 0.22, 0.03, 0.04, chrome(), Math.cos(a) * 0.12, 0.08, Math.sin(a) * 0.12);
    addCyl(grp, 0.03, 0.03, 0.04, inkBlack(), Math.cos(a) * 0.22, 0.04, Math.sin(a) * 0.22, 8);
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.name = 'artist_stool';
  g.add(grp);
}

function ringLamp(g, x, z, rotY) {
  const grp = new THREE.Group();
  addCyl(grp, 0.13, 0.15, 0.05, steelDark(), 0, 0.03, 0, 12);
  addCyl(grp, 0.025, 0.025, 1.2, chrome(), 0, 0.64, 0, 10);
  addCylX(grp, 0.016, 0.28, chrome(), 0.14, 1.24, 0, 8);
  const hx = 0.32, hy = 1.24;
  const housing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 10, 24), steel());
  housing.position.set(hx, hy, 0);
  housing.rotation.y = Math.PI / 2;
  housing.castShadow = true;
  housing.receiveShadow = true;
  grp.add(housing);
  const glow = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.008, 8, 24),
    toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.75 }),
  );
  glow.position.set(hx, hy, 0);
  glow.rotation.y = Math.PI / 2;
  noShadow(glow, false);
  grp.add(glow);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.name = 'ring_lamp';
  g.add(grp);
}

function stencilDesk(g, x, z, rotY) {
  const grp = new THREE.Group();
  addBox(grp, 1.2, 0.06, 0.62, woodMid(), 0, 0.74, 0);
  addBox(grp, 1.14, 0.7, 0.56, woodMid(), 0, 0.35, 0);
  // lightbox surface
  const light = toon('#f7f1c8', { emissive: '#fff3b0', emissiveIntensity: 0.7 });
  noShadow(addBox(grp, 0.7, 0.02, 0.46, light, -0.15, 0.78, 0), false);
  addBox(grp, 0.74, 0.03, 0.5, steelDark(), -0.15, 0.76, 0);
  // sketches on / beside the glass
  const sketch = flashSheet('rose', 256, 352);
  addBox(grp, 0.22, 0.002, 0.3, sketch, -0.28, 0.8, 0.02);
  const sketch2 = flashSheet('swallow', 256, 352);
  addBox(grp, 0.2, 0.002, 0.28, sketch2, 0.42, 0.78, 0.05);
  const tag = labelMat('STENCILS', {
    w: 512, h: 128, bg: '#1a1a1a', fg: '#f4ead0',
    font: '700 72px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.4, 0.08, 0.02, tag, 0.42, 0.5, 0.29);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.name = 'stencil_desk';
  g.add(grp);
}

function reception(g, x, z) {
  const grp = new THREE.Group();
  addBox(grp, 2.3, 0.1, 0.7, toon('#c4a078'), 0, 0.96, 0);
  addBox(grp, 2.2, 0.9, 0.6, woodMid(), 0, 0.45, 0);
  // blotter + appointment book so the desk is not a dark slab
  addBox(grp, 0.7, 0.01, 0.4, toon('#3a5a4a'), -0.55, 1.02, 0.05);
  addBox(grp, 0.28, 0.03, 0.36, toon('#f4efe4'), -0.55, 1.04, 0.05);
  addBox(grp, 0.18, 0.02, 0.22, toon('#7a1c1c'), -0.15, 1.03, 0.12);
  const deskLbl = labelMat('FRONT DESK', {
    w: 768, h: 160, bg: '#1a1a1a', fg: '#f4ead0',
    font: '700 72px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.7, 0.12, 0.02, deskLbl, -0.55, 0.7, 0.32);
  // sanitization sink
  addBox(grp, 0.5, 0.12, 0.4, steel(), 0.7, 1.04, 0);
  addBox(grp, 0.36, 0.08, 0.28, steelDark(), 0.7, 1.0, 0);
  addCyl(grp, 0.02, 0.02, 0.18, chrome(), 0.7, 1.16, -0.12, 8);
  addCylZ(grp, 0.015, 0.12, chrome(), 0.7, 1.22, -0.04, 8);
  // soap + green soap bottle
  addCyl(grp, 0.03, 0.03, 0.1, toon('#2e7a48'), 0.95, 1.07, 0.12, 10);
  addCyl(grp, 0.025, 0.025, 0.08, cream(), 0.48, 1.06, 0.12, 10);
  // sharps container
  addBox(grp, 0.14, 0.2, 0.14, toon('#d9a01a'), 0.95, 1.16, -0.16);
  addBox(grp, 0.1, 0.03, 0.1, toon('#1a1a1a'), 0.95, 1.27, -0.16);
  const san = labelMat('SANITIZE', {
    w: 512, h: 128, bg: '#1a1a1a', fg: '#f4ead0',
    font: '700 64px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.55, 0.1, 0.02, san, 0.7, 0.7, 0.32);
  grp.position.set(x, 0, z);
  grp.name = 'reception';
  g.add(grp);
}

function shopSign(g, layout) {
  const { depth: D } = layout.meta.room;
  const mat = labelMat(['INK & NEEDLE', 'TATTOO'], {
    w: 1536, h: 560, bg: '#1a1a1a', fg: '#f4ead0',
    fonts: ['700 150px "Noto Sans", sans-serif', '700 190px "Noto Sans", sans-serif'],
    border: '#c0392b', borderW: 28, gap: 1.08,
  });
  const sign = addBox(g, 2.05, 0.56, 0.06, mat, -0.7, 2.68, -D / 2 + 0.1);
  sign.castShadow = false;
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const soffit = toon('#e8dfd0');
  noShadow(addBox(g, W - 0.3, 0.1, D - 0.3, soffit, 0, H - 0.12, 0), true);
  // track + cans
  addBox(g, W - 1.2, 0.04, 0.06, steelDark(), 0, H - 0.2, -1.1);
  addBox(g, W - 1.2, 0.04, 0.06, steelDark(), 0, H - 0.2, 1.2);
  const bulb = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.9 });
  for (const z of [-1.1, 1.2]) {
    for (let i = 0; i < 5; i++) {
      const x = -3.4 + i * 1.7;
      noShadow(addCyl(g, 0.07, 0.08, 0.05, steel(), x, H - 0.24, z, 12), false);
      noShadow(addCyl(g, 0.045, 0.045, 0.03, bulb, x, H - 0.28, z, 10), false);
    }
  }
}

function doorAndWindows(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const z = D / 2 - 0.01;
  addBox(g, 1.15, 2.2, 0.08, woodMid(), 0, 1.1, z);
  addBox(g, 1.25, 2.28, 0.05, wood(), 0, 1.14, z - 0.04);
  const glow = toon('#d7e7f6', { emissive: '#b9d2ea', emissiveIntensity: 0.5 });
  addBox(g, 0.4, 0.7, 0.02, glow, 0, 1.55, z - 0.06);
  addCyl(g, 0.02, 0.02, 0.04, chrome(), 0.44, 1.05, z - 0.08, 8);
  function win(x, z0, rotY) {
    const grp = new THREE.Group();
    addBox(grp, 1.2, 1.1, 0.05, wood(), 0, 0, 0);
    noShadow(addBox(grp, 1.08, 0.98, 0.02, glow, 0, 0, 0.02), false);
    addBox(grp, 0.04, 0.98, 0.03, wood(), 0, 0, 0.025);
    grp.position.set(x, 1.7, z0);
    grp.rotation.y = rotY;
    g.add(grp);
  }
  win(W / 2 - 0.09, 1.6, -Math.PI / 2);
  win(W / 2 - 0.09, -2.2, -Math.PI / 2);
}

function checkFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#d9d0c4');
  const b = toon('#cfc4b6');
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 8; j++) {
      noShadow(addBox(g, 1.02, 0.012, 0.95, (i + j) % 2 ? a : b, -W / 2 + 0.6 + i * 1.02, 0.006, -D / 2 + 0.55 + j * 0.95), true);
    }
  }
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.12 });
  checkFloor(g, layout);
  ceilingKit(g, layout);
  doorAndWindows(g, layout);
  shopSign(g, layout);
  flashWalls(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  // chair along Z, head toward the flash wall (-Z)
  tattooChair(g, -1.15, -0.35, 0);
  instrumentTray(g, 0.05, 0.15, 0.15);
  swivelStool(g, 0.15, -0.55, -Math.PI / 2);
  ringLamp(g, -0.55, -1.15, Math.PI / 2);
  // stencil desk against +X wall, facing into the room (-X), chair will face +X
  stencilDesk(g, 4.35, -1.15, -Math.PI / 2);
  reception(g, -2.0, 2.85);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Ink & Needle — T toon · U unlit · 1/2/3 cams',
});
