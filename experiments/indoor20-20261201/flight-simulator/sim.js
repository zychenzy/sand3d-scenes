import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const steel = () => toon('#6a7078');
const steelDark = () => toon('#3a4048');
const chrome = () => toon('#c5c8d0');
const black = () => toon('#1a1c20');
const pad = () => toon('#2a2e36');
const yellow = () => toon('#d9a01a');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}
function addCylZ(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

function runwayTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#3a82c0');
  g.addColorStop(0.46, '#d8eefc');
  g.addColorStop(0.5, '#d8eefc');
  g.addColorStop(0.505, '#6a8a3a');
  g.addColorStop(1, '#2e4a1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // horizon bar
  ctx.fillStyle = '#f4f0e4';
  ctx.fillRect(0, 250, 512, 6);
  // runway
  ctx.fillStyle = '#3a3a40';
  ctx.beginPath();
  ctx.moveTo(210, 256);
  ctx.lineTo(302, 256);
  ctx.lineTo(430, 512);
  ctx.lineTo(82, 512);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f6f0dc';
  ctx.lineWidth = 10;
  ctx.setLineDash([32, 20]);
  ctx.beginPath();
  ctx.moveTo(256, 268);
  ctx.lineTo(256, 508);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(218, 256); ctx.lineTo(110, 512);
  ctx.moveTo(294, 256); ctx.lineTo(402, 512);
  ctx.stroke();
  // threshold marks
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    const x0 = 150 + i * 36;
    ctx.moveTo(x0, 430); ctx.lineTo(x0 - 18, 500);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function cockpit(g, x, z) {
  const grp = new THREE.Group();
  // Hollow enclosed cab, open toward +Z so the instructor can see the yoke and screens.
  addBox(grp, 2.15, 0.08, 2.4, steelDark(), 0, 0.16, -0.1); // floor
  addBox(grp, 0.08, 1.52, 2.4, steelDark(), -1.035, 0.92, -0.1);
  addBox(grp, 0.08, 1.52, 2.4, steelDark(), 1.035, 0.92, -0.1);
  addBox(grp, 2.15, 1.52, 0.08, steelDark(), 0, 0.92, -1.26); // front bulkhead
  addBox(grp, 0.03, 1.4, 2.25, black(), -0.98, 0.92, -0.12);
  addBox(grp, 0.03, 1.4, 2.25, black(), 0.98, 0.92, -0.12);
  addBox(grp, 2.0, 1.4, 0.03, black(), 0, 0.92, -1.20);
  addBox(grp, 2.2, 0.08, 2.5, steel(), 0, 1.72, -0.1); // roof
  // Triple displays INSIDE the cab (front bulkhead is at z = -1.26).
  const tex = runwayTex();
  const screen = toon('#ffffff', { map: tex, emissive: '#c8e4f4', emissiveIntensity: 1.05 });
  addBox(grp, 1.05, 0.7, 0.04, steelDark(), 0, 1.24, -1.18);
  noShadow(addBox(grp, 0.98, 0.62, 0.02, screen, 0, 1.24, -1.15), false);
  const left = addBox(grp, 0.04, 0.55, 0.62, steelDark(), -0.82, 1.22, -0.95);
  left.rotation.y = 0.55;
  const leftS = noShadow(addBox(grp, 0.02, 0.5, 0.55, screen, -0.78, 1.22, -0.95), false);
  leftS.rotation.y = 0.55;
  const right = addBox(grp, 0.04, 0.55, 0.62, steelDark(), 0.82, 1.22, -0.95);
  right.rotation.y = -0.55;
  const rightS = noShadow(addBox(grp, 0.02, 0.5, 0.55, screen, 0.78, 1.22, -0.95), false);
  rightS.rotation.y = -0.55;
  // dome light so the close shot is not a black cave
  const dome = toon('#e8f0ff', { emissive: '#f4f8ff', emissiveIntensity: 1.35 });
  noShadow(addCyl(grp, 0.14, 0.14, 0.05, dome, 0, 1.64, -0.2, 12), false);
  // instrument panel with readable gauges
  addBox(grp, 1.42, 0.24, 0.38, black(), 0, 0.78, -0.85);
  function gaugeTex(kind) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#05080c';
    ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c5c8d0'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.stroke();
    if (kind === 'adi') {
      ctx.save();
      ctx.beginPath(); ctx.arc(128, 128, 108, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#3a7ab0'; ctx.fillRect(20, 20, 216, 108);
      ctx.fillStyle = '#5a8a30'; ctx.fillRect(20, 128, 216, 108);
      ctx.fillStyle = '#f4f0e4'; ctx.fillRect(20, 126, 216, 6);
      ctx.restore();
      ctx.fillStyle = '#d9a01a';
      ctx.fillRect(68, 124, 42, 8);
      ctx.fillRect(146, 124, 42, 8);
      ctx.fillRect(124, 110, 8, 36);
    } else {
      ctx.strokeStyle = '#d0d6dc'; ctx.lineWidth = 3;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98);
        ctx.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
        ctx.stroke();
      }
      const a = kind === 'alt' ? -0.7 : kind === 'hdg' ? 0.4 : 1.15;
      ctx.strokeStyle = kind === 'alt' ? '#7ad0ff' : '#f0d089';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78);
      ctx.stroke();
      ctx.fillStyle = '#f4f0e4';
      ctx.font = '700 28px "Noto Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(kind === 'asi' ? 'KTS' : kind === 'alt' ? 'ALT' : kind === 'hdg' ? 'HDG' : 'VSI', 128, 200);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }
  const kinds = ['asi', 'adi', 'alt', 'hdg', 'vsi'];
  kinds.forEach((kind, i) => {
    const gtex = gaugeTex(kind);
    const gmat = toon('#ffffff', { map: gtex, emissive: '#33444c', emissiveIntensity: 0.45 });
    noShadow(addCyl(grp, 0.07, 0.07, 0.02, gmat, -0.52 + i * 0.26, 0.9, -0.72, 16), false);
  });
  // yoke
  addCyl(grp, 0.02, 0.02, 0.28, chrome(), 0, 0.72, -0.45, 8);
  addCylX(grp, 0.018, 0.32, chrome(), 0, 0.86, -0.45, 8);
  addCyl(grp, 0.03, 0.03, 0.08, black(), -0.16, 0.86, -0.45, 8);
  addCyl(grp, 0.03, 0.03, 0.08, black(), 0.16, 0.86, -0.45, 8);
  // throttle quadrant
  addBox(grp, 0.16, 0.08, 0.28, black(), 0.42, 0.72, -0.5);
  addCylZ(grp, 0.015, 0.12, yellow(), 0.42, 0.8, -0.5, 8);
  addCyl(grp, 0.025, 0.025, 0.05, toon('#c0392b'), 0.42, 0.84, -0.42, 8);
  // seat
  addBox(grp, 0.48, 0.12, 0.48, pad(), 0, 0.5, 0.15);
  addBox(grp, 0.48, 0.32, 0.1, pad(), 0, 0.72, 0.38);
  addBox(grp, 0.08, 0.3, 0.08, steel(), -0.28, 0.7, 0.15);
  addBox(grp, 0.08, 0.3, 0.08, steel(), 0.28, 0.7, 0.15);
  // rear opening frame
  addBox(grp, 0.08, 1.4, 0.08, steel(), -1.0, 0.9, 1.05);
  addBox(grp, 0.08, 1.4, 0.08, steel(), 1.0, 0.9, 1.05);
  addBox(grp, 2.15, 0.08, 0.08, steel(), 0, 1.62, 1.05);
  grp.position.set(x, 0, z);
  grp.name = 'cockpit';
  g.add(grp);
}

function headset(g, x, z) {
  const grp = new THREE.Group();
  addBox(grp, 0.06, 0.2, 0.04, steelDark(), 0, 1.4, 0);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 8, 16, Math.PI), black());
  band.rotation.z = Math.PI / 2;
  band.position.set(0, 1.55, 0);
  grp.add(band);
  addBox(grp, 0.08, 0.08, 0.05, black(), 0, 1.42, 0.08);
  addBox(grp, 0.08, 0.08, 0.05, black(), 0, 1.42, -0.08);
  grp.position.set(x, 0, z);
  g.add(grp);
}

function cableTrays(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  noShadow(addBox(g, 0.28, 0.06, D - 1.2, steelDark(), -1.8, H - 0.28, 0), false);
  noShadow(addBox(g, 0.28, 0.06, D - 1.2, steelDark(), 1.8, H - 0.28, 0), false);
  for (let i = 0; i < 8; i++) {
    addCyl(g, 0.015, 0.015, 0.04, toon('#c0392b'), -1.8, H - 0.34, -3 + i * 0.9, 6);
    addCyl(g, 0.015, 0.015, 0.04, toon('#2a5fa8'), 1.8, H - 0.34, -3 + i * 0.9, 6);
  }
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  noShadow(addBox(g, W - 0.3, 0.08, D - 0.3, toon('#e4e6ea'), 0, H - 0.1, 0), true);
  const bulb = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.85 });
  for (const z of [-1.6, 1.3]) {
    noShadow(addBox(g, W - 1.5, 0.04, 0.05, steelDark(), 0, H - 0.2, z), false);
    for (let i = 0; i < 4; i++) {
      const x = -3.0 + i * 2.0;
      noShadow(addCyl(g, 0.06, 0.07, 0.04, steel(), x, H - 0.24, z, 12), false);
      noShadow(addCyl(g, 0.035, 0.035, 0.02, bulb, x, H - 0.27, z, 10), false);
    }
  }
}


function briefingBoard(g, layout) {
  const { width: W } = layout.meta.room;
  const mat = labelMat(['BRIEF', 'SIM  BAY  2', 'RWY  27  ILS', 'HOLD SHORT'], {
    w: 900, h: 1100, bg: '#f4f0e4', fg: '#1a1a1a',
    fonts: [
      '700 140px "Noto Sans", sans-serif',
      '700 90px "Noto Sans", sans-serif',
      '700 90px "Noto Sans", sans-serif',
      '700 90px "Noto Sans", sans-serif',
    ],
    border: '#1e3a6a', borderW: 22, gap: 1.15,
  });
  addBox(g, 0.05, 1.35, 1.15, mat, W / 2 - 0.1, 1.7, -0.35);
}
function signAndDoor(g, layout) {
  const { depth: D } = layout.meta.room;
  const sign = labelMat(['FLIGHT  TRAINING'], {
    w: 1400, h: 260, bg: '#1e3a6a', fg: '#f6f0dc',
    font: '700 120px "Noto Sans", sans-serif', border: '#d9a01a', borderW: 18,
  });
  addBox(g, 3.4, 0.42, 0.05, sign, 0, 2.95, -D / 2 + 0.1);
  const z = D / 2 - 0.02;
  addBox(g, 1.1, 2.15, 0.08, steel(), 0, 1.08, z);
  addBox(g, 1.2, 2.24, 0.05, steelDark(), 0, 1.12, z - 0.04);
  const glow = toon('#d7e7f6', { emissive: '#b9d2ea', emissiveIntensity: 0.4 });
  addBox(g, 0.36, 0.66, 0.02, glow, 0, 1.5, z - 0.06);
}

function floorTiles(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#5a5e64');
  const b = toon('#50545a');
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 8; j++) {
      noShadow(addBox(g, 1.0, 0.012, 0.98, (i + j) % 2 ? a : b,
        -W / 2 + 0.55 + i * 1.02, 0.006, -D / 2 + 0.5 + j * 1.0), true);
    }
  }
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  floorTiles(g, layout);
  ceilingKit(g, layout);
  cableTrays(g, layout);
  signAndDoor(g, layout);
  briefingBoard(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const c = layout.anchors.cockpit;
  cockpit(g, c.x, c.z);
  headset(g, -2.15, -1.0);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Flight Training — T toon · U unlit · 1/2/3 cams' });
