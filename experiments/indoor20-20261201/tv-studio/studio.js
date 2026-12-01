import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const black = () => toon('#1a1c20');
const dark = () => toon('#2a2e36');
const gray = () => toon('#4a5060');
const silver = () => toon('#8a909a');
const navy = () => toon('#1a3a6a');
const wood = () => toon('#8a6a48');
const glow = (c, e, i = 0.9) => toon(c, { emissive: e, emissiveIntensity: i });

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
  return toon('#ffffff', {
    map: tex,
    side: extra.side || THREE.FrontSide,
    emissive: extra.emissive,
    emissiveIntensity: extra.emissiveIntensity,
  });
}

function backdropTex() {
  return canvasMat((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1a4a');
    g.addColorStop(0.55, '#12306a');
    g.addColorStop(1, '#0a2048');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // subtle bars
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let i = 0; i < 8; i++) ctx.fillRect(0, 80 + i * 90, w, 8);
    ctx.fillStyle = '#f4ead0';
    ctx.font = '700 150px "Noto Sans", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NEWS  8', w / 2, h * 0.38);
    ctx.font = '700 120px "Noto Serif CJK SC", "Noto Serif CJK JP", serif';
    ctx.fillText('新闻直播', w / 2, h * 0.62);
    ctx.strokeStyle = '#d8a020';
    ctx.lineWidth = 14;
    ctx.strokeRect(40, 40, w - 80, h - 80);
  }, 1536, 768, { emissive: '#0a1840', emissiveIntensity: 0.25 });
}

function studioFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  noShadow(addBox(g, W - 0.16, 0.02, D - 0.16, toon('#2c2e34'), 0, 0.01, 0), true);
  // set area slightly lighter
  noShadow(addBox(g, 6.4, 0.022, 4.2, toon('#34363e'), 0, 0.014, -1.5), true);
  const tape = toon('#f4ead0');
  function tmark(x, z) {
    noShadow(addBox(g, 0.28, 0.012, 0.05, tape, x, 0.025, z), true);
    noShadow(addBox(g, 0.05, 0.012, 0.22, tape, x, 0.025, z + 0.08), true);
  }
  tmark(-0.7, -1.35);
  tmark(0.7, -1.35);
  tmark(0, 0.15);
  tmark(-1.7, 1.7);
  tmark(1.55, 1.9);
  // camera lane dashed line
  const dash = toon('#d8a020');
  for (let i = 0; i < 8; i++) {
    noShadow(addBox(g, 0.18, 0.01, 0.06, dash, -2.5, 0.022, -0.8 + i * 0.45), true);
    noShadow(addBox(g, 0.18, 0.01, 0.06, dash, 2.5, 0.022, -0.8 + i * 0.45), true);
  }
}

function lightingGrid(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const pipe = silver();
  const y = H - 0.32;
  for (let i = 0; i < 6; i++) {
    const z = -D / 2 + 0.7 + i * ((D - 1.4) / 5);
    addBox(g, W - 0.3, 0.05, 0.05, pipe, 0, y, z);
  }
  for (let i = 0; i < 7; i++) {
    const x = -W / 2 + 0.7 + i * ((W - 1.4) / 6);
    addBox(g, 0.05, 0.05, D - 0.3, pipe, x, y, 0);
  }
  // softboxes over the desk
  function softbox(x, z, w, d) {
    addBox(g, 0.02, 0.25, 0.02, black(), x - w / 2, y - 0.25, z - d / 2);
    addBox(g, 0.02, 0.25, 0.02, black(), x + w / 2, y - 0.25, z - d / 2);
    addBox(g, 0.02, 0.25, 0.02, black(), x - w / 2, y - 0.25, z + d / 2);
    addBox(g, 0.02, 0.25, 0.02, black(), x + w / 2, y - 0.25, z + d / 2);
    noShadow(addBox(g, w, 0.04, d, glow('#fff4d8', '#ffe9b0', 1.1), x, y - 0.4, z), false);
    addBox(g, w + 0.04, 0.03, d + 0.04, black(), x, y - 0.37, z);
  }
  softbox(-1.25, -1.85, 0.9, 0.6);
  softbox(1.25, -1.85, 0.9, 0.6);
  softbox(0, -2.55, 1.1, 0.5);
  // Fresnels
  function fresnel(x, z) {
    addCyl(g, 0.01, 0.01, 0.3, black(), x, y - 0.15, z, 6);
    addCyl(g, 0.09, 0.11, 0.16, gray(), x, y - 0.38, z, 12);
    noShadow(addCyl(g, 0.07, 0.07, 0.03, glow('#fff0c0', '#ffe080', 1.2), x, y - 0.47, z, 12), false);
    // barn doors
    addBox(g, 0.2, 0.14, 0.01, black(), x, y - 0.48, z - 0.1);
    addBox(g, 0.2, 0.14, 0.01, black(), x, y - 0.48, z + 0.1);
  }
  fresnel(-2.4, -0.8);
  fresnel(2.4, -0.8);
  fresnel(-2.2, 1.2);
  fresnel(2.2, 1.2);
  fresnel(0, 0.4);
}

function cyclorama(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const clothCol = toon('#d8dde8');
  const zBack = -D / 2 + 0.14;
  const span = W - 0.28;
  const cycH = 3.2;
  const sag = 0.38;
  // Smooth shallow arc (high segment count) instead of faceted fold panels.
  const geo = new THREE.PlaneGeometry(span, cycH, 48, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = x / (span / 2);
    pos.setZ(i, sag * t * t);
  }
  geo.computeVertexNormals();
  const wall = new THREE.Mesh(geo, clothCol);
  wall.position.set(0, cycH / 2 + 0.04, zBack);
  wall.castShadow = false;
  wall.receiveShadow = false;
  g.add(wall);
  // Side returns as curved quarter-cylinders, not box panels
  function sideReturn(sign) {
    const r = 1.15;
    const cyl = new THREE.CylinderGeometry(r, r, cycH, 24, 1, true, sign > 0 ? 0 : Math.PI / 2, Math.PI / 2);
    const m = new THREE.Mesh(cyl, clothCol);
    m.position.set(sign * (W / 2 - r - 0.06), cycH / 2 + 0.04, zBack + sag + r * 0.15);
    m.castShadow = false;
    m.receiveShadow = false;
    g.add(m);
  }
  sideReturn(-1);
  sideReturn(1);
  // Floor cove: quarter-cylinder so the cyc meets the floor in a curve
  const cove = new THREE.CylinderGeometry(0.32, 0.32, span - 0.4, 20, 1, true, 0, Math.PI / 2);
  cove.rotateZ(Math.PI / 2);
  const coveM = new THREE.Mesh(cove, clothCol);
  coveM.position.set(0, 0.32, zBack + 0.12);
  coveM.castShadow = false;
  coveM.receiveShadow = false;
  g.add(coveM);
}

function newsDesk(g, layout) {
  const { x, z } = layout.anchors.desk;
  const grp = new THREE.Group();
  addBox(grp, 2.9, 0.08, 0.85, wood(), 0, 0.78, 0);
  addBox(grp, 2.85, 0.7, 0.7, navy(), 0, 0.39, 0.05);
  addBox(grp, 2.9, 0.12, 0.08, toon('#d8a020'), 0, 0.55, 0.42);
  const front = canvasMat((ctx, w, h) => {
    ctx.fillStyle = '#1a3a6a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d8a020';
    ctx.fillRect(0, h * 0.72, w, 18);
    ctx.fillStyle = '#f4ead0';
    ctx.font = '700 90px "Noto Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NEWS  8', w / 2, h * 0.42);
  }, 1024, 256);
  addBox(grp, 2.7, 0.38, 0.03, front, 0, 0.38, 0.42);
  // mics
  function mic(sx) {
    addCyl(grp, 0.012, 0.012, 0.42, silver(), sx, 1.05, -0.05, 8);
    addCyl(grp, 0.022, 0.018, 0.08, black(), sx, 1.28, -0.05, 10);
    addBox(grp, 0.04, 0.03, 0.04, gray(), sx, 0.83, -0.05);
  }
  mic(-0.55);
  mic(0.55);
  // name plates
  const plate = (t) => labelMat(t, {
    w: 512, h: 140, bg: '#1a1a1c', fg: '#f4ead0',
    font: '700 64px "Noto Sans", Inter, sans-serif',
  });
  addBox(grp, 0.32, 0.08, 0.02, plate('LIN'), -0.55, 0.86, 0.38);
  addBox(grp, 0.32, 0.08, 0.02, plate('ZHOU'), 0.55, 0.86, 0.38);
  grp.position.set(x, 0, z);
  g.add(grp);
}

function brandedBackdrop(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.32;
  addBox(g, 4.4, 2.15, 0.06, dark(), 0, 1.55, z);
  addBox(g, 4.2, 1.85, 0.04, backdropTex(), 0, 1.58, z + 0.04);
  addBox(g, 4.5, 0.08, 0.1, toon('#d8a020'), 0, 2.66, z + 0.02);
  addBox(g, 4.5, 0.08, 0.1, toon('#d8a020'), 0, 0.5, z + 0.02);
}

function studioCamera(g, x, z, rotY) {
  const grp = new THREE.Group();
  // dolly / pedestal
  addCyl(grp, 0.18, 0.18, 0.06, black(), 0, 0.05, 0, 12);
  for (const a of [0, 2.1, 4.2]) {
    addCyl(grp, 0.04, 0.04, 0.05, gray(), Math.cos(a) * 0.2, 0.05, Math.sin(a) * 0.2, 8);
  }
  addCyl(grp, 0.05, 0.05, 1.05, silver(), 0, 0.6, 0, 10);
  addBox(grp, 0.22, 0.06, 0.22, black(), 0, 1.14, 0);
  // pan head and body
  addBox(grp, 0.28, 0.22, 0.42, dark(), 0, 1.3, 0.05);
  addCylZ(grp, 0.07, 0.28, black(), 0, 1.3, 0.32, 12);
  addCylZ(grp, 0.05, 0.1, silver(), 0, 1.3, 0.48, 10);
  // viewfinder
  addBox(grp, 0.12, 0.1, 0.14, black(), 0.18, 1.38, -0.02);
  noShadow(addBox(grp, 0.08, 0.06, 0.01, glow('#88c8ff', '#4488cc', 0.7), 0.18, 1.38, -0.1), false);
  // tally
  noShadow(addCyl(grp, 0.025, 0.025, 0.03, glow('#ff2020', '#ff1010', 1.2), 0, 1.46, 0.18, 8), false);
  // handle
  addCylX(grp, 0.015, 0.22, black(), 0, 1.48, -0.1, 6);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.name = 'studio_camera';
  g.add(grp);
}

function directorCart(g) {
  const grp = new THREE.Group();
  addBox(grp, 0.7, 0.06, 1.15, dark(), 0, 0.7, 0);
  addBox(grp, 0.08, 0.7, 0.08, black(), -0.28, 0.35, -0.48);
  addBox(grp, 0.08, 0.7, 0.08, black(), 0.28, 0.35, -0.48);
  addBox(grp, 0.08, 0.7, 0.08, black(), -0.28, 0.35, 0.48);
  addBox(grp, 0.08, 0.7, 0.08, black(), 0.28, 0.35, 0.48);
  addCylZ(grp, 0.06, 0.05, gray(), -0.28, 0.06, -0.48, 10);
  addCylZ(grp, 0.06, 0.05, gray(), 0.28, 0.06, -0.48, 10);
  addCylZ(grp, 0.06, 0.05, gray(), -0.28, 0.06, 0.48, 10);
  addCylZ(grp, 0.06, 0.05, gray(), 0.28, 0.06, 0.48, 10);
  const tag = labelMat('DIR', {
    w: 256, h: 128, bg: '#1a1a1c', fg: '#f4ead0',
    font: '700 72px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.25, 0.12, 0.02, tag, 0, 0.55, 0.58);
  grp.position.set(4.15, 0, 0.42);
  g.add(grp);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.08 });
  studioFloor(g, layout);
  lightingGrid(g, layout);
  cyclorama(g, layout);
  brandedBackdrop(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  newsDesk(g, layout);
  const cams = layout.anchors.cameras;
  // aim at the desk (cameras sit in +Z, desk in -Z, so face -Z)
  studioCamera(g, cams[0].x, cams[0].z, Math.PI);
  studioCamera(g, cams[1].x, cams[1].z, Math.PI + 0.08);
  directorCart(g);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'TV studio — T toon · U unlit · 1/2/3 cams',
});
