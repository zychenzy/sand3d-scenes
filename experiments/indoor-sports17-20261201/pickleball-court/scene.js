import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  labelMat, canvasTexture,
} from './scene_lib.js';

const metal = () => toon('#2a2e32');
const steel = () => toon('#8a9096');
const wood = () => toon('#6a4a30');
const woodLight = () => toon('#8a6238');
const yellow = () => toon('#f0d22a');
const greenDark = () => toon('#1a4a2c');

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
function gridMat(color, cell, rx, ry, lineW = 3) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW;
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
  // kitchen is 2.13 m from the net on each side (official 7 ft)
  const kitchen = 2.13;
  return canvasTexture((ctx, w, h) => {
    const px = w / cw;
    const pz = h / cd;
    const toX = (x) => (x + cw / 2) * px;
    const toZ = (z) => (z + cd / 2) * pz;
    // out-of-bounds painted as part of this texture? only the court itself
    ctx.fillStyle = '#2a73c4';
    ctx.fillRect(0, 0, w, h);
    // green kitchen band
    ctx.fillStyle = '#2f9a52';
    ctx.fillRect(0, toZ(-kitchen), w, toZ(kitchen) - toZ(-kitchen));
    // faint hard-court noise
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    const lw = Math.max(5, 0.05 * px);
    ctx.strokeStyle = '#f5f7f4';
    ctx.lineWidth = lw;
    ctx.strokeRect(lw / 2, lw / 2, w - lw, h - lw);
    // kitchen / non-volley lines
    ctx.beginPath(); ctx.moveTo(toX(-cw / 2), toZ(-kitchen)); ctx.lineTo(toX(cw / 2), toZ(-kitchen)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(toX(-cw / 2), toZ(kitchen)); ctx.lineTo(toX(cw / 2), toZ(kitchen)); ctx.stroke();
    // center line — baseline to kitchen only, not through the kitchen
    ctx.beginPath(); ctx.moveTo(toX(0), toZ(-cd / 2)); ctx.lineTo(toX(0), toZ(-kitchen)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(toX(0), toZ(kitchen)); ctx.lineTo(toX(0), toZ(cd / 2)); ctx.stroke();
  }, 2048, 4096);
}

function pickleball(g, x, y, z) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f0d22a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1a1408';
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 10; col++) {
        const ox = (row % 2) * 12;
        ctx.beginPath();
        ctx.arc(18 + col * 26 + ox, 16 + row * 24, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 256, 256);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.037, 12, 10), toon('#ffffff', { map }));
  m.position.set(x, y, z);
  m.castShadow = true;
  g.add(m);
  return m;
}

function hopper(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  // tripod stand
  for (const [dx, dz] of [[-0.18, -0.16], [0.18, -0.16], [0, 0.2]]) {
    const leg = addCyl(grp, 0.012, 0.012, 0.55, metal(), dx * 0.15, 0.27, dz * 0.15, 8);
    leg.rotation.x = dz * 0.4;
    leg.rotation.z = -dx * 0.4;
  }
  // wire basket
  addCyl(grp, 0.22, 0.16, 0.32, gridMat('#2a2e32', 22, 4, 3, 4), 0, 0.72, 0, 16);
  addCyl(grp, 0.22, 0.22, 0.02, metal(), 0, 0.88, 0, 16);
  addCyl(grp, 0.16, 0.16, 0.02, metal(), 0, 0.56, 0, 16);
  // yellow balls heaped in the basket
  const pts = [
    [0, 0.95, 0], [0.08, 0.93, 0.04], [-0.07, 0.93, 0.05], [0.02, 0.93, -0.09],
    [-0.1, 0.9, -0.04], [0.1, 0.9, -0.05], [0, 0.9, 0.1], [0.05, 1.0, 0],
    [-0.04, 0.99, -0.03], [0.06, 0.88, 0.08],
  ];
  for (const [bx, by, bz] of pts) pickleball(grp, bx, by, bz);
  g.add(grp);
}

function paddle(g, x, y, z, rotY, rotX, face = '#2a6ad4') {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.set(rotX || 0, rotY, 0.1);
  const map = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = face;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f4f0e0';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(10, 10, w - 20, h - 20, 40);
    ctx.stroke();
    ctx.fillStyle = '#f4f0e0';
    ctx.font = '700 48px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PKL', w / 2, h * 0.45);
  }, 256, 320);
  // rounded paddle face
  addBox(grp, 0.2, 0.26, 0.018, toon('#ffffff', { map }), 0, 0.1, 0);
  addBox(grp, 0.04, 0.06, 0.016, metal(), 0, -0.06, 0);
  addCyl(grp, 0.015, 0.017, 0.12, toon('#2a2a2c'), 0, -0.15, 0, 10);
  addCyl(grp, 0.02, 0.02, 0.025, toon('#c4a05a'), 0, -0.21, 0, 8);
  g.add(grp);
  return grp;
}

function paddleRack(g, layout) {
  const a = layout.anchors.paddleRack;
  const { width: W } = layout.meta.room;
  const x = W / 2 - 0.12;
  const z = a.z;
  addBox(g, 0.06, 1.15, 1.35, wood(), x, 1.2, z);
  addBox(g, 0.08, 0.05, 1.4, woodLight(), x, 1.72, z);
  addBox(g, 0.08, 0.05, 1.4, woodLight(), x, 0.68, z);
  const colors = ['#1a5ab4', '#c4282a', '#f0f0ec', '#2a8a4a', '#e07a18'];
  for (let i = 0; i < 5; i++) {
    const pz = z - 0.5 + i * 0.25;
    addCylX(g, 0.012, 0.16, metal(), x - 0.08, 1.4, pz, 8);
    paddle(g, x - 0.16, 1.28, pz, Math.PI / 2, 0.05, colors[i]);
  }
  const sign = addBox(g, 0.03, 0.16, 0.7, labelMat('PADDLES', '#1a3a28', '#f4f0c8', 512, 128, 72), x - 0.05, 1.78, z);
  noShadow(sign);
}

function portableNet(g, court) {
  const { x: cx, z: cz, w: cw } = court;
  const hCenter = 0.86;
  const hPost = 0.91;
  for (const side of [-1, 1]) {
    const x = cx + side * (cw / 2 + 0.04);
    addCyl(g, 0.022, 0.022, hPost, metal(), x, hPost / 2, cz, 10);
    // feet
    addCylX(g, 0.016, 0.32, metal(), x, 0.02, cz, 8);
    addCylZ(g, 0.016, 0.22, metal(), x, 0.02, cz, 8);
    addCyl(g, 0.03, 0.03, 0.03, yellow(), x, 0.03, cz, 8);
  }
  // slightly sagging top tape
  addBox(g, cw + 0.08, 0.035, 0.025, toon('#f4f6f0'), cx, hCenter, cz);
  const net = addBox(g, cw + 0.04, hCenter - 0.06, 0.012, gridMat('#e8ece6', 16, 16, 4, 2), cx, (hCenter - 0.04) / 2, cz);
  noShadow(net);
  addBox(g, 0.03, hCenter - 0.04, 0.018, toon('#f4f6f0'), cx, hCenter / 2, cz);
}

function divider(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const mat = gridMat('#1a3a28', 22, 6, 4, 2);
  // side curtains, kept off the close-camera walkway in front of the hopper
  // -X full length, high enough to read as gym dividers
  const h = 3.1;
  const pane = addBox(g, 0.03, h, D - 1.6, mat, -W / 2 + 0.22, h / 2, 0);
  noShadow(pane);
  addCylZ(g, 0.02, D - 1.4, metal(), -W / 2 + 0.22, h + 0.02, 0, 8);
  // +Z and -Z ends, leaving a gap at the +X walkway
  for (const z of [D / 2 - 0.22, -D / 2 + 0.22]) {
    const p = addBox(g, 7.2, h, 0.03, mat, -1.4, h / 2, z);
    noShadow(p);
    addCylX(g, 0.02, 7.3, metal(), -1.4, h + 0.02, z, 8);
  }
}

function gymLights(g, layout) {
  const { height: H } = layout.meta.room;
  const court = layout.anchors.court;
  const y = H - 0.22;
  for (const z of [-4.4, -1.5, 1.5, 4.4]) {
    for (const dx of [-2.2, 1.2]) {
      const x = court.x + dx;
      addBox(g, 1.15, 0.08, 0.22, metal(), x, y, z);
      const lamp = addBox(g, 1.05, 0.04, 0.16, toon('#f7f3c8', { emissive: '#fff6c0', emissiveIntensity: 0.95 }), x, y - 0.06, z);
      noShadow(lamp);
      addCyl(g, 0.015, 0.015, 0.18, steel(), x - 0.4, y + 0.1, z, 6);
      addCyl(g, 0.015, 0.015, 0.18, steel(), x + 0.4, y + 0.1, z, 6);
    }
  }
}

function bench(g, x, z, rotY) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  for (const dx of [-0.7, 0.7]) {
    addBox(grp, 0.07, 0.4, 0.07, wood(), dx, 0.2, -0.14);
    addBox(grp, 0.07, 0.4, 0.07, wood(), dx, 0.2, 0.14);
  }
  addBox(grp, 1.65, 0.06, 0.42, woodLight(), 0, 0.43, 0);
  addBox(grp, 1.65, 0.08, 0.05, wood(), 0, 0.72, -0.18);
  g.add(grp);
}

function makeShell(layout) {
  const { width: W, depth: D } = layout.meta.room;
  const g = makeEnclosedShell(layout, { beams: false });
  // rubber gym floor
  const apron = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#4a4e52';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < h; y += 8) ctx.fillRect(0, y, w, 1);
  }, 512, 512);
  apron.wrapS = apron.wrapT = THREE.RepeatWrapping;
  apron.repeat.set(10, 14);
  const floor = addBox(g, W - 0.2, 0.02, D - 0.2, toon('#ffffff', { map: apron, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0, 0.01, 0);
  noShadow(floor);
  floor.userData.receiveShadow = true;
  addDoor(g, layout, 'z+', 4.35, { color: '#2c322e', panel: '#4a5048' });
  const banner = addBox(g, 0.04, 0.5, 2.6, labelMat('PICKLEBALL', '#1a5a32', '#f4f0c8', 1024, 256, 110), W / 2 - 0.1, 3.35, 2.2);
  noShadow(banner);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const court = layout.anchors.court;
  // dark green runoff around the painted court
  const run = addBox(g, court.w + 2.4, 0.025, court.d + 2.0, greenDark(), court.x, 0.016, court.z);
  noShadow(run);
  run.userData.receiveShadow = true;
  const map = courtTex(court.w, court.d);
  const slab = addBox(g, court.w, 0.03, court.d, toon('#ffffff', { map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), court.x, 0.025, court.z);
  noShadow(slab);
  slab.userData.receiveShadow = true;

  portableNet(g, court);
  divider(g, layout);
  gymLights(g, layout);
  hopper(g, layout.anchors.hopper.x, layout.anchors.hopper.z);
  paddleRack(g, layout);
  bench(g, layout.anchors.bench.x, layout.anchors.bench.z, -Math.PI / 2);
  paddle(g, 4.15, 0.58, 3.15, 0.4, -0.2, '#1a5ab4');
  pickleball(g, 3.9, 0.04, 3.0);
  pickleball(g, 4.05, 0.04, 3.15);
  pickleball(g, court.x + 1.1, 0.05, 0.25);
  pickleball(g, court.x - 0.9, 0.05, -0.3);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — pickleball court · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
