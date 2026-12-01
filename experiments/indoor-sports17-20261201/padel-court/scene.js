import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  labelMat, canvasTexture,
} from './scene_lib.js';

const metal = () => toon('#1a1c20');
const metalMid = () => toon('#3a3e44');
const steel = () => toon('#8a9096');
const turfBlue = () => toon('#1a64c8');
const white = () => toon('#f4f6f8');
const wood = () => toon('#6a4a30');
const woodLight = () => toon('#8a6238');
const yellow = () => toon('#e8d24a');
const grip = () => toon('#2a2a2c');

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

function gridMat(color = '#2a3038', cell = 28, repeatX = 6, repeatY = 3, lineW = 2) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW;
    for (let x = 0; x <= w; x += cell) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += cell) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, 512, 512);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  const m = toon('#ffffff', { map, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: true });
  m.alphaTest = 0.3;
  return m;
}

function turfTex(cw, cd) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1a64c8';
    ctx.fillRect(0, 0, w, h);
    // subtle fiber grain
    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,20,60,0.08)';
      ctx.fillRect(x, y, 1.2, 4 + Math.random() * 5);
    }
    const px = w / cw;
    const pz = h / cd;
    const lw = Math.max(4, 0.05 * px);
    const stroke = (x0, z0, x1, z1, width = lw) => {
      ctx.strokeStyle = '#f4f6f8';
      ctx.lineWidth = width;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      ctx.moveTo((x0 + cw / 2) * px, (z0 + cd / 2) * pz);
      ctx.lineTo((x1 + cw / 2) * px, (z1 + cd / 2) * pz);
      ctx.stroke();
    };
    const hw = cw / 2;
    const hd = cd / 2;
    // outer boundary
    ctx.strokeStyle = '#f4f6f8';
    ctx.lineWidth = lw;
    ctx.strokeRect(lw / 2, lw / 2, w - lw, h - lw);
    // service lines: 2.6 m from the net on a 16 m court
    const svc = 2.6;
    stroke(-hw, -svc, hw, -svc);
    stroke(-hw, svc, hw, svc);
    // center service lines
    stroke(0, -svc, 0, 0);
    stroke(0, 0, 0, svc);
  }, 2048, 4096);
}

function glassMat() {
  return toon('#c5e4f2', {
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

function frameRect(g, w, h, t, mat, x, y, z, axis = 'z') {
  // Slim rectangular frame in the X/Y plane, facing ±Z (or ±X if axis==='x')
  const depth = 0.06;
  if (axis === 'z') {
    addBox(g, w, t, depth, mat, x, y + h / 2, z); // top
    addBox(g, w, t, depth, mat, x, y - h / 2, z); // bottom
    addBox(g, t, h, depth, mat, x - w / 2, y, z);
    addBox(g, t, h, depth, mat, x + w / 2, y, z);
  } else {
    addBox(g, depth, t, w, mat, x, y + h / 2, z);
    addBox(g, depth, t, w, mat, x, y - h / 2, z);
    addBox(g, depth, h, t, mat, x, y, z - w / 2);
    addBox(g, depth, h, t, mat, x, y, z + w / 2);
  }
}

function glassPaneZ(g, w, h, x, y, z) {
  const pane = addBox(g, w, h, 0.03, glassMat(), x, y, z);
  noShadow(pane);
  pane.renderOrder = 3;
  return pane;
}
function glassPaneX(g, d, h, x, y, z) {
  const pane = addBox(g, 0.03, h, d, glassMat(), x, y, z);
  noShadow(pane);
  pane.renderOrder = 3;
  return pane;
}

function meshPaneZ(g, w, h, x, y, z, rx, ry) {
  const pane = addBox(g, w, h, 0.02, gridMat('#2a3038', 26, Math.max(3, rx * 0.6), Math.max(2, ry * 0.7), 2), x, y, z);
  noShadow(pane);
  pane.renderOrder = 2;
  return pane;
}
function meshPaneX(g, d, h, x, y, z, rx, ry) {
  const pane = addBox(g, 0.02, h, d, gridMat('#2a3038', 26, Math.max(3, rx * 0.6), Math.max(2, ry * 0.7), 2), x, y, z);
  noShadow(pane);
  pane.renderOrder = 2;
  return pane;
}

function padelCage(g, court) {
  const { x: cx, z: cz, w: cw, d: cd } = court;
  const x0 = cx - cw / 2;
  const x1 = cx + cw / 2;
  const z0 = cz - cd / 2;
  const z1 = cz + cd / 2;
  const glassH = 3.0;
  const meshTop = 4.15;
  const midY = glassH / 2;
  const t = 0.055;
  const glassLen = 3.15; // longer glass returns so the cage reads as panoramic glass

  // End walls: 4 slim-framed glass panes
  const panes = 4;
  const paneW = cw / panes;
  for (const z of [z0, z1]) {
    for (let i = 0; i < panes; i++) {
      const x = x0 + paneW * (i + 0.5);
      glassPaneZ(g, paneW - 0.04, glassH - 0.04, x, midY, z);
    }
    // frame grid
    addBox(g, cw + 0.06, t, 0.07, metal(), cx, 0.03, z);
    addBox(g, cw + 0.06, t, 0.07, metal(), cx, glassH, z);
    for (let i = 0; i <= panes; i++) {
      addBox(g, t, glassH + 0.04, 0.07, metal(), x0 + i * paneW, midY, z);
    }
    // mesh band above the glass
    meshPaneZ(g, cw, meshTop - glassH, cx, (glassH + meshTop) / 2, z, 14, 2);
    addBox(g, cw + 0.06, t, 0.07, metal(), cx, meshTop, z);
    for (let i = 0; i <= panes; i++) {
      addBox(g, t, meshTop - glassH, 0.07, metal(), x0 + i * paneW, (glassH + meshTop) / 2, z);
    }
  }

  // Side glass returns (near each back wall)
  for (const x of [x0, x1]) {
    for (const [zBase, sign] of [[z0, 1], [z1, -1]]) {
      const zc = zBase + sign * (glassLen / 2);
      glassPaneX(g, glassLen - 0.04, glassH - 0.04, x, midY, zc);
      addBox(g, 0.07, t, glassLen + 0.04, metal(), x, 0.03, zc);
      addBox(g, 0.07, t, glassLen + 0.04, metal(), x, glassH, zc);
      addBox(g, 0.07, glassH + 0.04, t, metal(), x, midY, zBase);
      addBox(g, 0.07, glassH + 0.04, t, metal(), x, midY, zBase + sign * glassLen);
      meshPaneX(g, glassLen, meshTop - glassH, x, (glassH + meshTop) / 2, zc, 4, 2);
    }
  }

  // Side mesh cages between the glass returns, with a mid-court door on +X
  const doorW = 2.2;
  const meshSpan = cd - 2 * glassLen;
  const meshZc = cz;
  // -X full mesh
  meshPaneX(g, meshSpan, glassH, x0, midY, meshZc, 12, 6);
  addBox(g, 0.07, t, meshSpan, metal(), x0, 0.03, meshZc);
  addBox(g, 0.07, t, meshSpan, metal(), x0, glassH, meshZc);
  // vertical posts
  const posts = 5;
  for (let i = 0; i <= posts; i++) {
    const z = (cz - meshSpan / 2) + (i * meshSpan) / posts;
    addBox(g, 0.07, glassH + 0.04, 0.07, metal(), x0, midY, z);
  }
  meshPaneX(g, meshSpan, meshTop - glassH, x0, (glassH + meshTop) / 2, meshZc, 12, 2);
  addBox(g, 0.07, t, meshSpan, metal(), x0, meshTop, meshZc);

  // +X mesh with door opening
  const half = (meshSpan - doorW) / 2;
  for (const [zc, span] of [[cz - (doorW / 2 + half / 2), half], [cz + (doorW / 2 + half / 2), half]]) {
    meshPaneX(g, span, glassH, x1, midY, zc, 5, 6);
    addBox(g, 0.07, t, span, metal(), x1, 0.03, zc);
    addBox(g, 0.07, t, span, metal(), x1, glassH, zc);
    meshPaneX(g, span, meshTop - glassH, x1, (glassH + meshTop) / 2, zc, 5, 2);
    addBox(g, 0.07, t, span, metal(), x1, meshTop, zc);
  }
  // Door frame
  addBox(g, 0.08, glassH + 0.08, 0.08, metal(), x1, midY + 0.02, cz - doorW / 2);
  addBox(g, 0.08, glassH + 0.08, 0.08, metal(), x1, midY + 0.02, cz + doorW / 2);
  addBox(g, 0.08, 0.08, doorW, metal(), x1, glassH, cz);
  addBox(g, 0.08, 0.08, doorW, metal(), x1, 0.04, cz);
  // Mesh lintel over the door
  meshPaneX(g, doorW, meshTop - glassH, x1, (glassH + meshTop) / 2, cz, 4, 2);
  addBox(g, 0.07, t, doorW, metal(), x1, meshTop, cz);
  // Slightly open mesh gate, swung outward so default/close cameras look through a clear opening
  const gate = new THREE.Group();
  gate.position.set(x1, 0, cz + doorW / 2);
  gate.rotation.y = -0.85;
  meshPaneX(gate, doorW - 0.08, glassH - 0.1, 0, midY, -(doorW - 0.08) / 2, 4, 6);
  addBox(gate, 0.06, glassH - 0.06, 0.06, metal(), 0, midY, 0);
  addBox(gate, 0.06, glassH - 0.06, 0.06, metal(), 0, midY, -(doorW - 0.08));
  addBox(gate, 0.06, 0.06, doorW - 0.08, metal(), 0, glassH - 0.05, -(doorW - 0.08) / 2);
  addBox(gate, 0.06, 0.06, doorW - 0.08, metal(), 0, 0.06, -(doorW - 0.08) / 2);
  g.add(gate);

  // Corner posts
  for (const x of [x0, x1]) {
    for (const z of [z0, z1]) {
      addCyl(g, 0.055, 0.055, meshTop, metal(), x, meshTop / 2, z, 10);
    }
  }
}

function padelNet(g, court) {
  const { x: cx, z: cz, w: cw } = court;
  const h = 0.88;
  const netW = cw - 0.12;
  // Posts just inside the cage
  for (const side of [-1, 1]) {
    const x = cx + side * (cw / 2 - 0.08);
    addCyl(g, 0.035, 0.035, h + 0.12, metal(), x, (h + 0.12) / 2, cz, 10);
    addCyl(g, 0.07, 0.07, 0.04, metalMid(), x, 0.02, cz, 10);
    // cap
    addCyl(g, 0.04, 0.04, 0.04, steel(), x, h + 0.1, cz, 10);
  }
  // White top tape
  addBox(g, netW, 0.045, 0.03, white(), cx, h, cz);
  // Net mesh
  const net = addBox(g, netW, h - 0.08, 0.015, gridMat('#d8dde2', 14, 18, 4, 2), cx, (h - 0.04) / 2, cz);
  noShadow(net);
  // Center strap
  addBox(g, 0.04, h - 0.04, 0.02, white(), cx, h / 2, cz);
}

function flood(g, x, y, z, rotX = 0.55) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  addBox(grp, 0.42, 0.08, 0.28, metal(), 0, 0, 0);
  const lamp = addBox(grp, 0.36, 0.04, 0.22, toon('#f4f1c8', { emissive: '#fff4b0', emissiveIntensity: 0.9 }), 0, -0.05, 0);
  noShadow(lamp);
  addBox(grp, 0.38, 0.02, 0.24, steel(), 0, -0.07, 0);
  // yoke
  addBox(grp, 0.02, 0.16, 0.02, metal(), -0.2, 0.06, 0);
  addBox(grp, 0.02, 0.16, 0.02, metal(), 0.2, 0.06, 0);
  addCylX(grp, 0.015, 0.44, metal(), 0, 0.14, 0, 8);
  grp.rotation.x = rotX;
  g.add(grp);
  return grp;
}

function ledTruss(g, layout) {
  const { height: H } = layout.meta.room;
  const court = layout.anchors.court;
  const y = H - 0.55;
  const tw = court.w + 1.1;
  const td = court.d - 1.6;
  const steelMat = steel();
  const dark = metal();
  // Rectangular lattice along Z, two long chords
  for (const dx of [-tw / 2, tw / 2]) {
    addCylZ(g, 0.045, td, dark, court.x + dx, y, court.z, 8);
    addCylZ(g, 0.03, td, dark, court.x + dx, y - 0.28, court.z, 8);
  }
  const bays = 5;
  for (let i = 0; i < bays; i++) {
    const z = court.z - td / 2 + (i * td) / (bays - 1);
    addCylX(g, 0.035, tw, dark, court.x, y, z, 8);
    addCylX(g, 0.025, tw, dark, court.x, y - 0.28, z, 8);
    addCyl(g, 0.025, 0.025, 0.28, dark, court.x - tw / 2, y - 0.14, z, 6);
    addCyl(g, 0.025, 0.025, 0.28, dark, court.x + tw / 2, y - 0.14, z, 6);
    // flood pair
    flood(g, court.x - tw * 0.22, y - 0.38, z, 0.15);
    flood(g, court.x + tw * 0.22, y - 0.38, z, 0.15);
  }
  // hangers
  for (const z of [court.z - td * 0.35, court.z + td * 0.35]) {
    addCyl(g, 0.018, 0.018, 0.45, steelMat, court.x - tw / 2, H - 0.25, z, 6);
    addCyl(g, 0.018, 0.018, 0.45, steelMat, court.x + tw / 2, H - 0.25, z, 6);
  }
}

function racket(g, x, y, z, rotY, face = '#2a6ad4') {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const faceMap = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = face;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0e1218';
    const holes = [
      [0.5, 0.28], [0.34, 0.4], [0.66, 0.4], [0.26, 0.55], [0.5, 0.52],
      [0.74, 0.55], [0.36, 0.7], [0.64, 0.7], [0.5, 0.78],
    ];
    for (const [u, v] of holes) {
      ctx.beginPath();
      ctx.arc(u * w, v * h, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#f0d060';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
  }, 256, 320);
  // teardrop-ish head made of a rounded box plus a circular crown, no black corners
  addBox(grp, 0.2, 0.16, 0.02, toon('#ffffff', { map: faceMap }), 0, 0.1, 0);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 20), toon(face));
  crown.rotation.x = Math.PI / 2;
  crown.position.set(0, 0.2, 0);
  crown.castShadow = true;
  grp.add(crown);
  addBox(grp, 0.045, 0.06, 0.018, metal(), 0, -0.02, 0);
  addCyl(grp, 0.016, 0.018, 0.15, grip(), 0, -0.13, 0, 10);
  addCyl(grp, 0.02, 0.02, 0.028, toon('#c4a05a'), 0, -0.21, 0, 10);
  grp.rotation.x = -0.2;
  g.add(grp);
  return grp;
}

function ball(g, x, y, z) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), yellow());
  m.position.set(x, y, z);
  m.castShadow = true;
  g.add(m);
  return m;
}

function ballTube(g, x, y, z, rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addCyl(grp, 0.045, 0.045, 0.22, toon('#f0f0ec'), 0, 0.11, 0, 16);
  addCyl(grp, 0.048, 0.048, 0.03, toon('#1a4a9a'), 0, 0.02, 0, 16);
  addCyl(grp, 0.048, 0.048, 0.03, toon('#1a4a9a'), 0, 0.2, 0, 16);
  const label = addBox(grp, 0.07, 0.08, 0.01, labelMat('PADEL', '#1a4a9a', '#f4f0c8', 256, 128, 64), 0, 0.11, 0.046);
  noShadow(label);
  ball(grp, 0, 0.24, 0);
  g.add(grp);
}

function playerBench(g, x, z, rotY = Math.PI / 2) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  const len = 1.7;
  // legs
  for (const dx of [-0.7, 0.7]) {
    addBox(grp, 0.07, 0.42, 0.07, wood(), dx, 0.21, -0.16);
    addBox(grp, 0.07, 0.42, 0.07, wood(), dx, 0.21, 0.16);
  }
  addBox(grp, len, 0.06, 0.44, woodLight(), 0, 0.45, 0);
  // backrest
  addBox(grp, len, 0.08, 0.05, wood(), 0, 0.78, -0.2);
  addBox(grp, 0.05, 0.32, 0.05, wood(), -0.7, 0.64, -0.2);
  addBox(grp, 0.05, 0.32, 0.05, wood(), 0.7, 0.64, -0.2);
  g.add(grp);
  return grp;
}

function scoreFace() {
  return labelMat('', '#111318', '#f4f0c8', 1024, 640, 80, {
    gap: 180,
    lines: [
      { text: 'PADEL CLUB', size: 70, color: '#f4f0c8' },
      { text: '6     3', size: 150, color: '#ffe056' },
      { text: 'SET  2', size: 56, color: '#8ec8f0' },
    ],
  });
}
function scoreboard(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const court = layout.anchors.court;
  // Large board on the far hall wall, above the glass — faces +Z into the default camera
  const far = new THREE.Group();
  far.position.set(court.x, 4.15, -D / 2 + 0.12);
  addBox(far, 2.6, 1.05, 0.08, metal(), 0, 0, 0);
  noShadow(addBox(far, 2.48, 0.95, 0.03, scoreFace(), 0, 0, 0.06));
  g.add(far);
  // Second board on the walkway wall, faces -X so the corner camera can read it
  const side = new THREE.Group();
  side.position.set(W / 2 - 0.12, 2.7, 4.35);
  addBox(side, 0.08, 0.8, 2.0, metal(), 0, 0, 0);
  noShadow(addBox(side, 0.03, 0.72, 1.9, scoreFace(), -0.06, 0, 0));
  g.add(side);
}

function hallDress(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  // concrete apron
  const apron = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#8a8e92';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(60,64,68,0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, 1024, 1024);
  apron.wrapS = apron.wrapT = THREE.RepeatWrapping;
  apron.repeat.set(8, 10);
  const floor = addBox(g, W - 0.2, 0.02, D - 0.2, toon('#ffffff', { map: apron, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0, 0.01, 0);
  noShadow(floor);
  floor.userData.receiveShadow = true;

  // high clerestory on -X, kept well above close cameras
  for (const z of [-5.5, 0, 5.5]) {
    const frame = addBox(g, 0.08, 1.15, 2.4, metal(), -W / 2 + 0.1, 4.35, z);
    const pane = addBox(g, 0.04, 1.0, 2.2, toon('#c8e0ee', { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }), -W / 2 + 0.14, 4.35, z);
    noShadow(pane);
    const plug = addBox(g, 0.06, 1.3, 2.5, toon('#3a444c'), -W / 2 - 0.22, 4.35, z);
    noShadow(plug);
  }
  addDoor(g, layout, 'z+', 5.15, { color: '#2a2e32', panel: '#4a5056', inset: '#1a1c20' });
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { beams: false });
  hallDress(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const court = layout.anchors.court;

  // turf court
  const map = turfTex(court.w, court.d);
  const turf = addBox(g, court.w, 0.03, court.d, toon('#ffffff', { map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), court.x, 0.02, court.z);
  noShadow(turf);
  turf.userData.receiveShadow = true;

  padelCage(g, court);
  padelNet(g, court);
  ledTruss(g, layout);
  scoreboard(g, layout);

  // benches on the walkway, facing the court (local bench faces +Z after rotY = -PI/2? )
  // bench built along X, backrest at -Z. Rotate +PI/2 so it faces -X (toward court).
  playerBench(g, layout.anchors.benchA.x, layout.anchors.benchA.z, Math.PI / 2);
  playerBench(g, layout.anchors.benchB.x, layout.anchors.benchB.z, Math.PI / 2);
  // rackets and tubes on / beside the -Z bench (close camera target)
  racket(g, 4.55, 0.62, -1.85, 0.4, '#1a5ab4');
  racket(g, 4.72, 0.62, -2.35, 0.15, '#c4282a');
  racket(g, 4.35, 0.18, -2.55, 1.1, '#f0f0ec');
  ballTube(g, 4.95, 0, -1.55, 0.2);
  ballTube(g, 5.05, 0, -1.35, -0.15);
  ball(g, 4.4, 0.48, -2.0);
  ball(g, 4.55, 0.48, -2.2);
  ball(g, 4.85, 0.032, -1.15);

  // a few balls near the net, inside the court, visible from default
  ball(g, court.x + 1.4, 0.045, 0.35);
  ball(g, court.x + 1.55, 0.045, 0.5);
  ball(g, court.x - 1.8, 0.045, -0.4);

  // second bench also gets a racket
  racket(g, 4.55, 0.62, 2.35, -0.3, '#2a8a4a');


  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — padel court · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
