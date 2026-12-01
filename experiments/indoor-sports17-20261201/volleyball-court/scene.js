import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  labelMat, canvasTexture, woodFloorTexture,
} from './scene_lib.js';

const metal = () => toon('#2a2e32');
const steel = () => toon('#8a9096');
const wood = () => toon('#6a4a30');
const woodLight = () => toon('#c49858');
const padYel = () => toon('#e8c230');
const white = () => toon('#f4f2ec');
const red = () => toon('#c41c24');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2; m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function addCylZ(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2; m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function gridMat(color, cell, rx, ry, lineW = 2) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = lineW;
    for (let x = 0; x <= w; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, 512, 512);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(rx, ry);
  const m = toon('#ffffff', { map, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: true });
  m.alphaTest = 0.3;
  return m;
}

function courtTex(cw, cd) {
  const attack = 3.0;
  return canvasTexture((ctx, w, h) => {
    const px = w / cw, pz = h / cd;
    const X = (x) => (x + cw / 2) * px;
    const Z = (z) => (z + cd / 2) * pz;
    // maple planks along Z
    const planks = ['#d4a45e', '#c89852', '#dcb06a', '#c08e48', '#d0a056'];
    const n = 28;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = planks[i % planks.length];
      ctx.fillRect((i / n) * w, 0, w / n + 1, h);
      ctx.fillStyle = 'rgba(80,50,16,0.18)';
      ctx.fillRect(((i + 1) / n) * w, 0, 2, h);
    }
    const lw = Math.max(6, 0.05 * px);
    ctx.strokeStyle = '#1a1c20';
    ctx.lineWidth = lw;
    ctx.strokeRect(lw / 2, lw / 2, w - lw, h - lw);
    // center line
    ctx.beginPath(); ctx.moveTo(X(-cw / 2), Z(0)); ctx.lineTo(X(cw / 2), Z(0)); ctx.stroke();
    // 3 m attack lines — bright and thick so they read at hall scale
    ctx.strokeStyle = '#f7f4ee';
    ctx.lineWidth = lw * 1.5;
    ctx.beginPath(); ctx.moveTo(X(-cw / 2), Z(-attack)); ctx.lineTo(X(cw / 2), Z(-attack)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(-cw / 2), Z(attack)); ctx.lineTo(X(cw / 2), Z(attack)); ctx.stroke();
    // short substitution ticks on the +X sideline
    ctx.strokeStyle = '#1a1c20';
    ctx.lineWidth = lw * 0.8;
    for (const z of [-attack, attack]) {
      ctx.beginPath(); ctx.moveTo(X(cw / 2), Z(z)); ctx.lineTo(X(cw / 2) + 0, Z(z)); ctx.stroke();
    }
  }, 2048, 4096);
}

function antenna(g, x, y0, z) {
  const h = 0.8;
  const stripes = 8;
  const seg = h / stripes;
  for (let i = 0; i < stripes; i++) {
    addCyl(g, 0.012, 0.012, seg - 0.002, i % 2 ? white() : red(), x, y0 + seg * (i + 0.5), z, 8);
  }
}

function volleyballNet(g, court) {
  const { x: cx, z: cz, w: cw } = court;
  const h = 2.24;
  const netW = cw + 0.1;
  for (const side of [-1, 1]) {
    const x = cx + side * (cw / 2 + 0.08);
    addCyl(g, 0.04, 0.04, h + 0.15, metal(), x, (h + 0.15) / 2, cz, 10);
    addCyl(g, 0.08, 0.08, 0.05, metal(), x, 0.03, cz, 10);
    // padded post
    addCyl(g, 0.11, 0.11, 1.5, padYel(), x, 0.8, cz, 16);
    addCyl(g, 0.115, 0.115, 0.06, white(), x, 0.1, cz, 16);
    addCyl(g, 0.115, 0.115, 0.06, white(), x, 1.5, cz, 16);
    antenna(g, x, h, cz);
  }
  addBox(g, netW, 0.06, 0.03, white(), cx, h, cz);
  addBox(g, netW, 0.03, 0.02, white(), cx, 1.02, cz);
  const net = addBox(g, netW, h - 1.05, 0.015, gridMat('#d8d8d4', 14, 22, 6, 2), cx, (h + 1.02) / 2, cz);
  noShadow(net);
  const lower = addBox(g, netW, 0.95, 0.012, gridMat('#c8c8c4', 14, 22, 5, 2), cx, 0.54, cz);
  noShadow(lower);
  // side tapes
  addBox(g, 0.04, h - 0.15, 0.02, white(), cx - netW / 2, h / 2, cz);
  addBox(g, 0.04, h - 0.15, 0.02, white(), cx + netW / 2, h / 2, cz);
}

function refereeStand(g, layout) {
  const a = layout.anchors.referee;
  const grp = new THREE.Group();
  grp.position.set(a.x, 0, a.z);
  // platform
  addBox(grp, 0.7, 0.08, 0.7, metal(), 0, 1.22, 0);
  addBox(grp, 0.66, 0.04, 0.66, toon('#2a2e32'), 0, 1.27, 0);
  // legs + braces
  for (const [dx, dz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) {
    addCyl(grp, 0.025, 0.025, 1.22, metal(), dx, 0.61, dz, 8);
  }
  addCylX(grp, 0.015, 0.56, metal(), 0, 0.5, -0.28, 6);
  addCylX(grp, 0.015, 0.56, metal(), 0, 0.5, 0.28, 6);
  // ladder on +Z
  addBox(grp, 0.4, 1.2, 0.05, metal(), 0, 0.6, 0.42);
  for (let i = 0; i < 5; i++) addBox(grp, 0.36, 0.03, 0.06, steel(), 0, 0.2 + i * 0.22, 0.44);
  // seat and rail
  addBox(grp, 0.36, 0.06, 0.32, toon('#c41c24'), 0, 1.45, -0.05);
  addBox(grp, 0.06, 0.36, 0.06, metal(), -0.3, 1.55, -0.28);
  addBox(grp, 0.06, 0.36, 0.06, metal(), 0.3, 1.55, -0.28);
  addCylX(grp, 0.02, 0.66, metal(), 0, 1.74, -0.28, 8);
  addCylZ(grp, 0.02, 0.5, metal(), -0.3, 1.74, -0.05, 8);
  addCylZ(grp, 0.02, 0.5, metal(), 0.3, 1.74, -0.05, 8);
  g.add(grp);
}

function flipCard(g, x, y, z, n, bg = '#f4f2ec', fg = '#1a1c20') {
  addBox(g, 0.28, 0.4, 0.06, metal(), x, y, z);
  const face = addBox(g, 0.26, 0.38, 0.02, labelMat(String(n), bg, fg, 256, 384, 200), x, y, z + 0.04);
  noShadow(face);
}

function scorerTable(g, layout) {
  const a = layout.anchors.scorer;
  const grp = new THREE.Group();
  grp.position.set(a.x, 0, a.z);
  grp.rotation.y = -Math.PI / 2;
  addBox(grp, 1.5, 0.72, 0.55, wood(), 0, 0.36, 0);
  addBox(grp, 1.58, 0.06, 0.62, woodLight(), 0, 0.75, 0);
  const skirt = addBox(grp, 1.5, 0.28, 0.02, labelMat('SCORER', '#1a1c20', '#f4f0c8', 512, 128, 80), 0, 0.5, 0.29);
  noShadow(skirt);
  // flip scoreboard sitting on the table, facing the court (+Z local after rot)
  addBox(grp, 0.9, 0.55, 0.1, metal(), 0, 1.1, -0.05);
  const board = addBox(grp, 0.88, 0.52, 0.03, labelMat('', '#111318', '#f4f0c8', 1024, 512, 80, {
    lines: [
      { text: 'HOME    AWAY', size: 64, color: '#8ec8f0' },
      { text: '24      18', size: 140, color: '#f2d24a', dy: 4 },
      { text: 'SET  2', size: 52, color: '#f4f0c8' },
    ],
  }), 0, 1.1, 0.02);
  noShadow(board);
  // flip cards leaning in front
  flipCard(grp, -0.32, 0.98, 0.22, '24');
  flipCard(grp, 0.32, 0.98, 0.22, '18');
  // clipboard / whistle block
  addBox(grp, 0.18, 0.01, 0.24, toon('#f0e6c8'), -0.5, 0.79, 0.1);
  addCyl(grp, 0.02, 0.02, 0.05, steel(), 0.5, 0.8, 0.12, 8);
  g.add(grp);
}

function volleyball(g, x, y, z) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f4f2ec';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2a6ad4';
    ctx.fillRect(0, 0, w * 0.33, h);
    ctx.fillStyle = '#e8c230';
    ctx.fillRect(w * 0.66, 0, w * 0.34, h);
    ctx.strokeStyle = '#1a1c20';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.2); ctx.quadraticCurveTo(w * 0.5, h * 0.5, w * 0.2, h * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.8, h * 0.2); ctx.quadraticCurveTo(w * 0.5, h * 0.5, w * 0.8, h * 0.8); ctx.stroke();
  }, 256, 256);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), toon('#ffffff', { map }));
  m.position.set(x, y, z);
  m.castShadow = true;
  g.add(m);
  return m;
}

function ballCart(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  addBox(grp, 0.7, 0.08, 0.5, metal(), 0, 0.22, 0);
  addBox(grp, 0.66, 0.32, 0.08, metal(), 0, 0.42, -0.2);
  addBox(grp, 0.66, 0.32, 0.08, metal(), 0, 0.42, 0.2);
  addBox(grp, 0.08, 0.32, 0.42, metal(), -0.3, 0.42, 0);
  addBox(grp, 0.08, 0.32, 0.42, metal(), 0.3, 0.42, 0);
  for (const [dx, dz] of [[-0.26, -0.18], [0.26, -0.18], [-0.26, 0.18], [0.26, 0.18]]) {
    addCylZ(grp, 0.05, 0.04, metal(), dx, 0.06, dz, 10);
    addCylZ(grp, 0.03, 0.05, steel(), dx, 0.06, dz, 10);
  }
  volleyball(grp, -0.12, 0.38, 0.05);
  volleyball(grp, 0.12, 0.38, -0.04);
  volleyball(grp, 0.0, 0.55, 0.02);
  volleyball(grp, -0.05, 0.38, -0.14);
  g.add(grp);
}

function teamBench(g, x, z, rotY) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  addBox(grp, 2.6, 0.08, 0.42, woodLight(), 0, 0.42, 0);
  for (const dx of [-1.15, 0, 1.15]) {
    addBox(grp, 0.08, 0.4, 0.08, wood(), dx, 0.2, -0.14);
    addBox(grp, 0.08, 0.4, 0.08, wood(), dx, 0.2, 0.14);
  }
  addBox(grp, 2.6, 0.1, 0.06, wood(), 0, 0.78, -0.18);
  g.add(grp);
}

function ceilingTruss(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const y = H - 0.45;
  const dark = metal();
  const bays = 6;
  for (let i = 0; i < bays; i++) {
    const z = -D / 2 + 1.4 + (i * (D - 2.8)) / (bays - 1);
    addCylX(g, 0.05, W - 0.6, dark, 0, y, z, 8);
    addCylX(g, 0.035, W - 0.6, dark, 0, y - 0.35, z, 8);
    addCyl(g, 0.03, 0.03, 0.35, dark, -W / 2 + 0.5, y - 0.17, z, 6);
    addCyl(g, 0.03, 0.03, 0.35, dark, W / 2 - 0.5, y - 0.17, z, 6);
    // lights
    for (const x of [-3.2, 0, 3.2]) {
      addBox(g, 0.7, 0.08, 0.22, metal(), x, y - 0.42, z);
      const lamp = addBox(g, 0.62, 0.04, 0.16, toon('#f7f3c8', { emissive: '#fff6c0', emissiveIntensity: 0.9 }), x, y - 0.48, z);
      noShadow(lamp);
    }
  }
}

function makeShell(layout) {
  const { width: W, depth: D } = layout.meta.room;
  const floorMap = woodFloorTexture('#d4a45e', '#c08e48');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(10, 16);
  const g = makeEnclosedShell(layout, { beams: false, floorMap });
  addDoor(g, layout, 'z+', 5.55, { color: '#5a3c28', panel: '#7a5a38' });
  const banner = addBox(g, 3.4, 0.55, 0.05, labelMat('VOLLEYBALL', '#1a1c20', '#f4f0c8', 1024, 256, 120), 0, 4.45, -D / 2 + 0.12);
  noShadow(banner);
  const side = addBox(g, 0.05, 0.45, 2.4, labelMat('GYM  1', '#1a1c20', '#f4f0c8', 512, 160, 90), W / 2 - 0.1, 3.6, 5.2);
  noShadow(side);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const court = layout.anchors.court;
  const map = courtTex(court.w, court.d);
  const slab = addBox(g, court.w, 0.025, court.d, toon('#ffffff', { map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), court.x, 0.02, court.z);
  noShadow(slab);
  slab.userData.receiveShadow = true;
  volleyballNet(g, court);
  refereeStand(g, layout);
  scorerTable(g, layout);
  ballCart(g, 5.15, 3.35);
  teamBench(g, layout.anchors.benchA.x, layout.anchors.benchA.z, -Math.PI / 2);
  teamBench(g, layout.anchors.benchB.x, layout.anchors.benchB.z, -Math.PI / 2);
  ceilingTruss(g, layout);
  volleyball(g, 4.85, 0.105, 1.85);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — volleyball court · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
