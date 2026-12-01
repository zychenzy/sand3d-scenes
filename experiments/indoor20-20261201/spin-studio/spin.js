import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const steel = () => toon('#6a7076');
const steelDark = () => toon('#3a3e44');
const chrome = () => toon('#c5c8d0');
const rubber = () => toon('#1e1e20');
const red = () => toon('#c0392b');
const pad = () => toon('#2a2424');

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

function spinBike(g, x, z, rotY, accent = '#c0392b') {
  const grp = new THREE.Group();
  const acc = toon(accent);
  // rails — rider faces local +Z (flywheel + bars at +Z, saddle at -Z)
  addBox(grp, 0.18, 0.05, 0.85, steelDark(), 0, 0.04, 0);
  addCyl(grp, 0.04, 0.05, 0.04, rubber(), -0.12, 0.03, 0.32, 10);
  addCyl(grp, 0.04, 0.05, 0.04, rubber(), 0.12, 0.03, 0.32, 10);
  addCyl(grp, 0.04, 0.05, 0.04, rubber(), -0.12, 0.03, -0.32, 10);
  addCyl(grp, 0.04, 0.05, 0.04, rubber(), 0.12, 0.03, -0.32, 10);
  // frame
  addBox(grp, 0.05, 0.42, 0.05, acc, 0, 0.32, 0.05);
  addBox(grp, 0.04, 0.04, 0.55, acc, 0, 0.48, 0.02);
  // flywheel at front
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 22), steelDark());
  wheel.rotation.x = Math.PI / 2;
  wheel.position.set(0, 0.26, 0.32);
  wheel.castShadow = true; wheel.receiveShadow = true;
  grp.add(wheel);
  addCylZ(grp, 0.04, 0.06, chrome(), 0, 0.26, 0.32, 10);
  // crank + pedals
  addCylX(grp, 0.012, 0.22, chrome(), 0, 0.26, 0.12, 8);
  addBox(grp, 0.08, 0.02, 0.04, rubber(), -0.14, 0.18, 0.12);
  addBox(grp, 0.08, 0.02, 0.04, rubber(), 0.14, 0.34, 0.12);
  // seat post + saddle
  addCyl(grp, 0.016, 0.016, 0.38, chrome(), 0, 0.7, -0.22, 8);
  addBox(grp, 0.14, 0.04, 0.22, pad(), 0, 0.9, -0.22);
  // handlebars
  addCyl(grp, 0.016, 0.016, 0.42, chrome(), 0, 0.85, 0.28, 8);
  addCylX(grp, 0.014, 0.38, chrome(), 0, 1.05, 0.28, 8);
  addCylX(grp, 0.016, 0.12, rubber(), -0.16, 1.05, 0.28, 8);
  addCylX(grp, 0.016, 0.12, rubber(), 0.16, 1.05, 0.28, 8);
  // console
  addBox(grp, 0.16, 0.08, 0.04, steelDark(), 0, 1.14, 0.3);
  const scr = toon('#7ad0ff', { emissive: '#3a88aa', emissiveIntensity: 0.45 });
  noShadow(addBox(grp, 0.13, 0.06, 0.01, scr, 0, 1.14, 0.325), false);
  // bottle cage
  addCyl(grp, 0.025, 0.025, 0.1, chrome(), 0.08, 0.55, 0.0, 8);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function podium(g, layout) {
  const a = layout.anchors.podium;
  addBox(g, a.w, a.h, 1.15, toon('#3a3a3e'), a.x, a.h / 2, a.z);
  addBox(g, a.w + 0.08, 0.04, 1.22, toon('#c0392b'), a.x, a.h + 0.02, a.z);
  // steps at +Z
  addBox(g, 0.7, 0.14, 0.28, toon('#3a3a3e'), a.x, 0.07, a.z + 0.7);
}

function mirrorTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 1024;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 80, 1024);
  g.addColorStop(0, '#f3f7fb');
  g.addColorStop(0.28, '#d4e0ea');
  g.addColorStop(0.7, '#b7c6d2');
  g.addColorStop(1, '#93a6b4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 1024);
  const glint = ctx.createLinearGradient(60, 0, 420, 1024);
  glint.addColorStop(0, 'rgba(255,255,255,0)');
  glint.addColorStop(0.4, 'rgba(255,255,255,0.08)');
  glint.addColorStop(0.47, 'rgba(255,255,255,0.78)');
  glint.addColorStop(0.54, 'rgba(255,255,255,0.16)');
  glint.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glint;
  ctx.beginPath();
  ctx.moveTo(200, 0); ctx.lineTo(330, 0); ctx.lineTo(170, 1024); ctx.lineTo(40, 1024);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(390, 50, 16, 320);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function mirrorWall(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const frame = toon('#2a2a2e');
  const chromeF = toon('#c8ccd4');
  const glass = toon('#ffffff', { map: mirrorTex(), emissive: '#c8d8e4', emissiveIntensity: 0.34 });
  // three framed mirror panels — pale glass + glint, not grey boards
  for (const x of [-2.55, 0, 2.55]) {
    addBox(g, 2.52, 1.86, 0.05, frame, x, 1.35, z);
    addBox(g, 2.44, 1.78, 0.02, chromeF, x, 1.35, z + 0.03);
    noShadow(addBox(g, 2.34, 1.68, 0.02, glass, x, 1.35, z + 0.05), false);
    noShadow(addBox(g, 1.15, 0.035, 0.01, toon('#f7fbff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), x - 0.25, 2.1, z + 0.07), false);
  }
  // performance screens above the mirror
  for (const x of [-2.15, 0, 2.15]) {
    addBox(g, 1.35, 0.55, 0.06, toon('#1a1a1c'), x, 2.55, z + 0.04);
    const canv = document.createElement('canvas');
    canv.width = 512; canv.height = 256;
    const ctx = canv.getContext('2d');
    ctx.fillStyle = '#0a1020';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#7ad0ff';
    ctx.font = '700 72px "Noto Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(x < 0 ? 'RPM  86' : x > 0 ? 'WATTS  214' : 'HR  148', 256, 100);
    ctx.fillStyle = '#f0d089';
    ctx.font = '700 48px "Noto Sans", sans-serif';
    ctx.fillText(x < 0 ? 'AVG 82' : x > 0 ? 'PEAK 240' : 'ZONE 4', 256, 185);
    const tex = new THREE.CanvasTexture(canv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = toon('#ffffff', { map: tex, emissive: '#223344', emissiveIntensity: 0.35 });
    noShadow(addBox(g, 1.25, 0.46, 0.02, mat, x, 2.55, z + 0.08), false);
  }
  const sign = labelMat(['SPIN  /  RIDE'], {
    w: 1400, h: 280, bg: '#1a1a1c', fg: '#f6f0e6',
    font: '700 140px "Noto Sans", sans-serif', border: '#c0392b', borderW: 22,
  });
  addBox(g, 3.2, 0.45, 0.05, sign, 0, 3.05, z + 0.08);
}

function dumbbellRack(g) {
  const grp = new THREE.Group();
  addBox(grp, 0.36, 1.05, 1.7, steelDark(), 0, 0.52, 0);
  addBox(grp, 0.4, 0.05, 1.74, steel(), 0, 1.08, 0);
  const colors = ['#f4f0e4', '#d9a01a', '#c0392b', '#2a5fa8', '#2e7a48'];
  for (let r = 0; r < 3; r++) {
    addBox(grp, 0.34, 0.03, 1.6, steel(), 0, 0.22 + r * 0.32, 0.02);
    for (let i = 0; i < 5; i++) {
      const z = -0.64 + i * 0.32;
      const y = 0.3 + r * 0.32;
      const c = toon(colors[i]);
      addCylX(grp, 0.045, 0.2, chrome(), 0, y, z, 8);
      addCyl(grp, 0.055, 0.055, 0.05, c, -0.12, y, z, 10);
      addCyl(grp, 0.055, 0.055, 0.05, c, 0.12, y, z, 10);
    }
  }
  const tag = labelMat('DUMBBELLS', {
    w: 512, h: 128, bg: '#1a1a1c', fg: '#f6f0e6',
    font: '700 64px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.04, 0.16, 0.8, tag, -0.2, 1.2, 0);
  grp.position.set(5.15, 0, -1.3);
  g.add(grp);
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#3a3a3e');
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.9 + i * ((D - 1.6) / 4);
    // no cast — otherwise the tracks slash long hard bands down the side wall
    noShadow(addBox(g, W - 0.3, 0.1, 0.1, beam, 0, H - 0.16, z), true);
  }
  const can = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.85 });
  for (const z of [-2.4, 0.0, 2.2]) {
    noShadow(addBox(g, W - 1.6, 0.04, 0.06, steelDark(), 0, H - 0.22, z), false);
    for (let i = 0; i < 5; i++) {
      const x = -3.4 + i * 1.7;
      noShadow(addCyl(g, 0.07, 0.08, 0.05, steel(), x, H - 0.26, z, 12), false);
      noShadow(addCyl(g, 0.04, 0.04, 0.03, can, x, H - 0.3, z, 10), false);
    }
  }
}

function door(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = D / 2 - 0.02;
  addBox(g, 1.15, 2.2, 0.08, toon('#3a3a3e'), 0, 1.1, z);
  addBox(g, 1.25, 2.28, 0.05, toon('#2a2a2e'), 0, 1.14, z - 0.04);
  const glow = toon('#d7e7f6', { emissive: '#b9d2ea', emissiveIntensity: 0.45 });
  addBox(g, 0.4, 0.7, 0.02, glow, 0, 1.55, z - 0.06);
}

function rubberFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#2c2c30');
  const b = toon('#242428');
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 10; j++) {
      noShadow(addBox(g, 0.88, 0.012, 0.82, (i + j) % 2 ? a : b,
        -W / 2 + 0.5 + i * 0.9, 0.006, -D / 2 + 0.45 + j * 0.84), true);
    }
  }
  noShadow(addBox(g, 0.14, 0.014, D - 1.8, red(), 0, 0.012, 0.15), true);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  rubberFloor(g, layout);
  ceilingKit(g, layout);
  door(g, layout);
  mirrorWall(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  podium(g, layout);
  const fx = layout.fixtures;
  spinBike(g, fx.instructor.x, fx.instructor.z, fx.instructor.rotationY, '#f0d089');
  for (const b of fx.bikes) spinBike(g, b.x, b.z, b.rotationY);
  dumbbellRack(g);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Spin Studio — T toon · U unlit · 1/2/3 cams' });
