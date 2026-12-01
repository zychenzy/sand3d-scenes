import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  labelMat, canvasTexture,
} from './scene_lib.js';

const metal = () => toon('#2a2e32');
const steel = () => toon('#9aa0a6');
const alum = () => toon('#c4c8cc');
const woodBat = () => toon('#8a5a28');
const woodDark = () => toon('#5a3a1c');
const turf = () => toon('#2d6a32');
const orange = () => toon('#d45a18');
const white = () => toon('#f4f2ec');
const navy = () => toon('#1a2a4a');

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
function gridMat(color, cell, rx, ry, lineW = 1.5) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = lineW;
    for (let x = 0; x <= w; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, 512, 512);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(rx, ry);
  const m = toon('#ffffff', { map, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: true });
  m.alphaTest = 0.35;
  return m;
}

function turfTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#2d6a32';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,30,0,0.1)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 1, 5);
    }
  }, 1024, 1024);
}

function baseball(g, x, y, z, rot = 0) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f4f2ec';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c41c24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w * 0.15, h / 2, w * 0.55, -1.0, 1.0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.85, h / 2, w * 0.55, Math.PI - 1.0, Math.PI + 1.0);
    ctx.stroke();
  }, 256, 256);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.037, 12, 10), toon('#ffffff', { map }));
  m.position.set(x, y, z);
  m.rotation.y = rot;
  m.castShadow = true;
  g.add(m);
  return m;
}

function bat(g, x, y, z, rotZ, rotY, kind = 'alum') {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY || 0;
  grp.rotation.z = rotZ || 0;
  const barrel = kind === 'alum' ? alum() : woodBat();
  const handle = kind === 'alum' ? steel() : woodDark();
  addCyl(grp, 0.033, 0.022, 0.42, barrel, 0, 0.22, 0, 12);
  addCyl(grp, 0.016, 0.016, 0.22, handle, 0, -0.1, 0, 10);
  addCyl(grp, 0.022, 0.022, 0.03, kind === 'alum' ? metal() : woodDark(), 0, -0.22, 0, 10);
  g.add(grp);
  return grp;
}

function homePlate(g, x, z) {
  const shape = new THREE.Shape();
  // official house pentagon, point toward the machine (+Z)
  shape.moveTo(0, 0.21);
  shape.lineTo(0.108, 0.08);
  shape.lineTo(0.108, -0.108);
  shape.lineTo(-0.108, -0.108);
  shape.lineTo(-0.108, 0.08);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, white());
  mesh.position.set(x, 0.035, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  // batter's box mat
  const mat = addBox(g, 1.35, 0.02, 1.15, toon('#5a4030'), x, 0.022, z);
  noShadow(mat);
  mat.userData.receiveShadow = true;
  // batter's boxes — two rectangles either side of the plate
  const line = toon('#f4f2ec');
  const box = (cx) => {
    addBox(g, 0.48, 0.012, 0.02, line, cx, 0.04, z - 0.4);
    addBox(g, 0.48, 0.012, 0.02, line, cx, 0.04, z + 0.4);
    addBox(g, 0.02, 0.012, 0.8, line, cx - 0.24, 0.04, z);
    addBox(g, 0.02, 0.012, 0.8, line, cx + 0.24, 0.04, z);
  };
  box(x - 0.42);
  box(x + 0.42);
}

function lScreen(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  // L: tall front with a window, wing to -X
  const net = gridMat('#1a1a1c', 12, 8, 8, 3);
  const front = addBox(grp, 1.15, 2.05, 0.03, net, 0, 1.1, 0);
  noShadow(front);
  addBox(grp, 1.2, 0.05, 0.05, metal(), 0, 2.12, 0);
  addBox(grp, 1.2, 0.05, 0.05, metal(), 0, 0.08, 0);
  addBox(grp, 0.05, 2.1, 0.05, metal(), -0.57, 1.1, 0);
  addBox(grp, 0.05, 2.1, 0.05, metal(), 0.57, 1.1, 0);
  // throwing window frame
  addBox(grp, 0.38, 0.04, 0.04, metal(), 0.15, 1.15, 0.02);
  addBox(grp, 0.38, 0.04, 0.04, metal(), 0.15, 0.7, 0.02);
  addBox(grp, 0.04, 0.45, 0.04, metal(), -0.02, 0.92, 0.02);
  addBox(grp, 0.04, 0.45, 0.04, metal(), 0.32, 0.92, 0.02);
  // side wing
  const wing = addBox(grp, 0.03, 2.05, 0.85, net, -0.57, 1.1, -0.4);
  noShadow(wing);
  addBox(grp, 0.05, 2.1, 0.05, metal(), -0.57, 1.1, -0.82);
  addCylX(grp, 0.02, 0.85, metal(), -0.57, 2.12, -0.4, 6);
  // wheels / feet
  addCylZ(grp, 0.06, 0.05, metal(), -0.45, 0.07, 0.15, 10);
  addCylZ(grp, 0.06, 0.05, metal(), 0.45, 0.07, 0.15, 10);
  g.add(grp);
}

function pitchingMachine(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  // wheeled cart
  addBox(grp, 0.55, 0.12, 0.7, metal(), 0, 0.28, 0);
  addBox(grp, 0.5, 0.35, 0.5, orange(), 0, 0.52, -0.05);
  for (const [dx, dz] of [[-0.2, -0.26], [0.2, -0.26], [-0.2, 0.26], [0.2, 0.26]]) {
    addCylZ(grp, 0.07, 0.05, metal(), dx, 0.08, dz, 10);
    addCylZ(grp, 0.04, 0.06, steel(), dx, 0.08, dz, 10);
  }
  // wheel housing aimed -Z toward the plate
  addCylZ(grp, 0.16, 0.08, metal(), 0, 0.85, -0.28, 16);
  addCylZ(grp, 0.14, 0.04, toon('#1a1c20'), 0, 0.85, -0.28, 16);
  addCylZ(grp, 0.05, 0.18, steel(), 0, 0.85, -0.18, 10);
  // hopper
  addCyl(grp, 0.16, 0.12, 0.22, steel(), 0, 1.05, 0.05, 12);
  baseball(grp, 0, 1.18, 0.05);
  baseball(grp, 0.04, 1.14, 0.0);
  // arm / handle
  addCyl(grp, 0.015, 0.015, 0.35, metal(), 0.22, 0.85, 0.05, 6);
  addCylX(grp, 0.015, 0.16, metal(), 0.28, 1.0, 0.05, 6);
  g.add(grp);
}

function batRack(g, layout) {
  const { width: W } = layout.meta.room;
  const x = -W / 2 + 0.12;
  const z = layout.anchors.batRack.z;
  addBox(g, 0.08, 1.5, 1.8, woodDark(), x, 1.15, z);
  addBox(g, 0.16, 0.05, 1.85, woodBat(), x + 0.06, 1.85, z);
  const kinds = ['alum', 'wood', 'alum', 'wood', 'alum', 'wood'];
  for (let i = 0; i < 6; i++) {
    const pz = z - 0.7 + i * 0.28;
    addCylX(g, 0.015, 0.14, metal(), x + 0.1, 1.45, pz, 8);
    bat(g, x + 0.2, 1.15, pz, 0.12, Math.PI / 2, kinds[i]);
  }
  const sign = addBox(g, 0.03, 0.16, 0.7, labelMat('BATS', '#1a1c20', '#f4f0c8', 512, 128, 80), x + 0.06, 2.05, z);
  noShadow(sign);
}

function bucket(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  addCyl(grp, 0.16, 0.13, 0.32, toon('#1a3a6a'), 0, 0.18, 0, 16);
  addCyl(grp, 0.165, 0.165, 0.03, toon('#f4f0c8'), 0, 0.33, 0, 16);
  const label = addBox(grp, 0.12, 0.08, 0.01, labelMat('BALLS', '#1a3a6a', '#f4f0c8', 256, 128, 56), 0, 0.2, 0.15);
  noShadow(label);
  for (const [bx, by, bz] of [[0, 0.38, 0], [0.06, 0.36, 0.04], [-0.05, 0.36, 0.03], [0.02, 0.36, -0.06], [0.05, 0.42, -0.02], [-0.04, 0.42, 0.02]]) {
    baseball(grp, bx, by, bz, bx * 4);
  }
  g.add(grp);
}

function helmet(g, x, y, z, rotY, color = '#1a2a4a') {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY || 0;
  addCyl(grp, 0.1, 0.09, 0.1, toon(color), 0, 0.06, 0, 14);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(color));
  dome.position.set(0, 0.1, 0);
  dome.castShadow = true;
  grp.add(dome);
  // brim
  addCyl(grp, 0.12, 0.1, 0.02, toon(color), 0, 0.02, 0.02, 14);
  // ear flap
  addBox(grp, 0.04, 0.1, 0.08, toon(color), 0.09, 0.02, 0);
  addBox(grp, 0.04, 0.1, 0.08, toon(color), -0.09, 0.02, 0);
  g.add(grp);
}

function helmetShelf(g, x, z) {
  addBox(g, 0.28, 0.05, 0.85, woodDark(), x, 1.15, z);
  addBox(g, 0.06, 1.15, 0.06, woodDark(), x, 0.57, z - 0.38);
  addBox(g, 0.06, 1.15, 0.06, woodDark(), x, 0.57, z + 0.38);
  helmet(g, x, 1.2, z - 0.24, 0.3, '#1a2a4a');
  helmet(g, x, 1.2, z + 0.02, -0.2, '#8a1c1c');
  helmet(g, x, 1.2, z + 0.26, 0.15, '#2a4a8a');
}

function laneNets(g, layout) {
  const { height: H } = layout.meta.room;
  const lanes = [layout.anchors.laneA, layout.anchors.laneB];
  const netH = H - 0.35;
  const net = gridMat('#3a3e44', 22, 3.5, 5, 1.6);
  const hangY = H - 0.2;
  for (const lane of lanes) {
    const x0 = lane.x - lane.w / 2;
    const x1 = lane.x + lane.w / 2;
    const z0 = lane.z - lane.d / 2;
    const z1 = lane.z + lane.d / 2;
    // side nets
    for (const x of [x0, x1]) {
      const p = addBox(g, 0.02, netH, lane.d, net, x, netH / 2, lane.z);
      noShadow(p);
    }
    // end net at the machine end (+Z)
    const end = addBox(g, lane.w, netH, 0.02, net, lane.x, netH / 2, z1);
    noShadow(end);
    // ceiling net
    const top = addBox(g, lane.w, 0.02, lane.d, net, lane.x, netH, lane.z);
    noShadow(top);
    // overhead cables
    addCylZ(g, 0.012, lane.d + 0.2, steel(), x0, hangY, lane.z, 6);
    addCylZ(g, 0.012, lane.d + 0.2, steel(), x1, hangY, lane.z, 6);
    for (let i = 0; i < 6; i++) {
      const z = z0 + 0.4 + i * ((lane.d - 0.8) / 5);
      addCylX(g, 0.008, lane.w, steel(), lane.x, hangY, z, 6);
    }
  }
}

function cageLights(g, layout) {
  const { height: H } = layout.meta.room;
  const y = H - 0.18;
  for (const lane of [layout.anchors.laneA, layout.anchors.laneB]) {
    for (const z of [-4.5, -1.5, 1.5, 4.5]) {
      addBox(g, 0.9, 0.08, 0.2, metal(), lane.x, y, z);
      // caged industrial fixture
      const lamp = addBox(g, 0.8, 0.04, 0.14, toon('#f7f3c8', { emissive: '#fff4b8', emissiveIntensity: 0.95 }), lane.x, y - 0.06, z);
      noShadow(lamp);
      const cage = addBox(g, 0.84, 0.1, 0.16, gridMat('#2a2e32', 24, 4, 2, 3), lane.x, y - 0.1, z);
      noShadow(cage);
    }
  }
}

function makeShell(layout) {
  const { width: W, depth: D } = layout.meta.room;
  const g = makeEnclosedShell(layout, { beams: false });
  const map = turfTex();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 12);
  const floor = addBox(g, W - 0.2, 0.03, D - 0.2, toon('#ffffff', { map, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0, 0.015, 0);
  noShadow(floor);
  floor.userData.receiveShadow = true;
  addDoor(g, layout, 'z+', 4.5, { color: '#3a3a36', panel: '#5a5a52' });
  const sign = addBox(g, 0.04, 0.4, 2.0, labelMat('BATTING CAGE', '#1a2a1a', '#f4f0c8', 1024, 256, 96), W / 2 - 0.1, 2.85, -4.2);
  noShadow(sign);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  laneNets(g, layout);
  cageLights(g, layout);
  for (const lane of [layout.anchors.laneA, layout.anchors.laneB]) {
    homePlate(g, lane.x, -6.15);
    pitchingMachine(g, lane.x, 5.85);
    lScreen(g, lane.x + 0.2, 5.15);
  }
  batRack(g, layout);
  bucket(g, -3.55, -5.35);
  helmetShelf(g, -4.55, -6.55);
  // a couple of loose bats and balls near the close camera
  bat(g, -3.15, 0.22, -5.55, 1.2, 0.4, 'wood');
  baseball(g, -3.0, 0.04, -5.7);
  baseball(g, -2.85, 0.04, -5.55);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — batting cage · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
