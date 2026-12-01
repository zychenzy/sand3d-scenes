import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat, canvasTexture,
} from './scene_lib.js';

const wood = () => toon('#5a3e2c');
const woodDark = () => toon('#3a281c');
const woodMid = () => toon('#7a5238');
const grass = () => toon('#4a7a3a');
const grassDark = () => toon('#2f5a2a');
const dirt = () => toon('#6a4a30');
const ballast = () => toon('#8a8680');
const railMat = () => toon('#c5ccd3');
const tieMat = () => toon('#3a2a1c');
const water = () => toon('#3aa8e0');
const waterDeep = () => toon('#1a6aa8');
const steel = () => toon('#8a9098');
const brass = () => toon('#c6a15a');

const BENCH_Y = 1.06;

function addCylX(g, r, len, mat, x, y, z, seg = 8) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

function addCylZ(g, r, len, mat, x, y, z, seg = 8) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

function benchwork(g) {
  const y = BENCH_Y / 2;
  const h = BENCH_Y;
  const top = toon('#2a3230');
  // Back span
  addBox(g, 9.5, h, 2.15, woodDark(), 0, y, -3.2);
  addBox(g, 9.5, 0.04, 2.15, top, 0, h + 0.02, -3.2);
  // Left arm
  addBox(g, 1.95, h, 4.85, woodDark(), -3.75, y, 0.25);
  addBox(g, 1.95, 0.04, 4.85, top, -3.75, h + 0.02, 0.25);
  // Right arm
  addBox(g, 1.95, h, 4.85, woodDark(), 3.75, y, 0.25);
  addBox(g, 1.95, 0.04, 4.85, top, 3.75, h + 0.02, 0.25);
  // Legs / cross braces
  for (const [x, z] of [
    [-4.45, -3.9], [0, -3.9], [4.45, -3.9],
    [-4.45, -2.3], [4.45, -2.3],
    [-4.45, 0.4], [4.45, 0.4],
    [-4.45, 2.3], [4.45, 2.3],
  ]) {
    addBox(g, 0.1, h, 0.1, wood(), x, y, z);
  }
  // Inner fascia (dark painted plywood)
  const fascia = toon('#1a221c');
  addBox(g, 5.7, 0.28, 0.05, fascia, 0, h - 0.08, -2.125);
  addBox(g, 0.05, 0.28, 4.75, fascia, -2.85, h - 0.08, 0.25);
  addBox(g, 0.05, 0.28, 4.75, fascia, 2.85, h - 0.08, 0.25);
}

function dccPanel(g, x, y, z, rotY, title) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, 0.42, 0.22, 0.04, toon('#1a1c1e'), 0, 0, 0);
  addBox(grp, 0.38, 0.08, 0.01, labelMat(title, '#111318', '#f0e6c0', 512, 128, 72), 0, 0.06, 0.022);
  for (let i = 0; i < 3; i++) {
    addCyl(grp, 0.018, 0.018, 0.03, brass(), -0.12 + i * 0.12, -0.04, 0.025, 10);
    const led = addCyl(grp, 0.008, 0.008, 0.01, toon(i === 1 ? '#3ecf5a' : '#c43a32', { emissive: i === 1 ? '#3ecf5a' : '#c43a32', emissiveIntensity: 0.8 }), -0.12 + i * 0.12, 0.015, 0.028, 8);
    led.castShadow = false;
  }
  g.add(grp);
}

function landscapeBase(g) {
  const y = BENCH_Y + 0.04;
  addBox(g, 9.2, 0.06, 1.95, grass(), 0, y, -3.2);
  addBox(g, 1.75, 0.06, 4.65, grass(), -3.75, y, 0.25);
  addBox(g, 1.75, 0.06, 4.65, grass(), 3.75, y, 0.25);
  // Dirt patches
  addBox(g, 2.2, 0.02, 0.7, dirt(), -2.4, y + 0.03, -3.5);
  addBox(g, 1.6, 0.02, 0.5, dirt(), 2.6, y + 0.03, -2.7);
}

function riverAndBridge(g) {
  const y = BENCH_Y + 0.035;
  // Wider winding river with a dark channel and bright highlights so it reads as water, not a sliver
  addBox(g, 3.2, 0.04, 0.85, waterDeep(), 1.15, y, -3.05);
  addBox(g, 3.0, 0.03, 0.62, water(), 1.15, y + 0.015, -3.05);
  addBox(g, 1.2, 0.03, 0.9, water(), 2.6, y + 0.01, -2.6);
  addBox(g, 1.3, 0.03, 0.55, water(), -0.5, y + 0.01, -3.25);
  addBox(g, 1.8, 0.03, 0.42, water(), 1.15, y + 0.02, -2.62);
  // water reaching the fascia so the river reads from the operator well
  addBox(g, 1.6, 0.03, 0.36, water(), 1.15, y + 0.02, -2.38);
  addBox(g, 1.2, 0.012, 0.1, toon('#8ec8f0'), 1.15, y + 0.035, -2.4);
  // highlight ribbon
  addBox(g, 2.4, 0.01, 0.08, toon('#8ec8f0'), 1.15, y + 0.03, -3.0);
  // Grassy / sandy banks
  addBox(g, 3.1, 0.04, 0.14, grassDark(), 1.15, y + 0.02, -3.48);
  addBox(g, 3.1, 0.04, 0.14, dirt(), 1.15, y + 0.02, -2.58);
  // Truss bridge over the river at x=1.15, z=-3.05
  const bx = 1.15;
  const bz = -3.05;
  const by = BENCH_Y + 0.12;
  addBox(g, 0.95, 0.03, 0.22, woodDark(), bx, by, bz);
  for (const side of [-0.1, 0.1]) {
    addBox(g, 0.95, 0.04, 0.015, steel(), bx, by + 0.16, bz + side);
    addBox(g, 0.02, 0.16, 0.015, steel(), bx - 0.45, by + 0.08, bz + side);
    addBox(g, 0.02, 0.16, 0.015, steel(), bx + 0.45, by + 0.08, bz + side);
    addBox(g, 0.02, 0.16, 0.015, steel(), bx, by + 0.08, bz + side);
    const a = addBox(g, 0.7, 0.015, 0.012, steel(), bx, by + 0.08, bz + side);
    a.rotation.z = 0.45;
    const b = addBox(g, 0.7, 0.015, 0.012, steel(), bx, by + 0.08, bz + side);
    b.rotation.z = -0.45;
  }
  // Piers in the water
  addBox(g, 0.08, 0.1, 0.16, toon('#7a7468'), bx - 0.38, y + 0.04, bz);
  addBox(g, 0.08, 0.1, 0.16, toon('#7a7468'), bx + 0.38, y + 0.04, bz);
}

function portal(g, x, y, z, rotY) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const stone = toon('#8a8478');
  const stoneDark = toon('#5a564c');
  // Stone wing walls + arch face, dark horseshoe opening
  addBox(grp, 0.55, 0.36, 0.12, stone, 0, 0.1, 0);
  addBox(grp, 0.62, 0.08, 0.16, stoneDark, 0, 0.3, 0.01);
  addBox(grp, 0.08, 0.36, 0.16, stoneDark, -0.28, 0.1, 0.02);
  addBox(grp, 0.08, 0.36, 0.16, stoneDark, 0.28, 0.1, 0.02);
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 16, 1, false, 0, Math.PI), stone);
  arch.rotation.z = Math.PI / 2;
  arch.rotation.y = Math.PI / 2;
  arch.position.set(0, 0.22, 0.01);
  arch.castShadow = true;
  grp.add(arch);
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 16, 1, false, 0, Math.PI), toon('#14110e'));
  mouth.rotation.z = Math.PI / 2;
  mouth.rotation.y = Math.PI / 2;
  mouth.position.set(0, 0.16, 0.04);
  grp.add(mouth);
  addBox(grp, 0.28, 0.18, 0.16, toon('#14110e'), 0, 0.08, 0.04);
  g.add(grp);
}

function hillTunnel(g) {
  const y = BENCH_Y + 0.04;
  const hx = -3.15;
  const hz = -3.35;
  const hill = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 10), grassDark());
  hill.scale.set(1.35, 0.7, 1.15);
  hill.position.set(hx, y + 0.18, hz);
  hill.castShadow = true;
  hill.receiveShadow = true;
  g.add(hill);
  const hill2 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), grass());
  hill2.scale.set(1.2, 0.7, 1.1);
  hill2.position.set(hx - 0.55, y + 0.1, hz + 0.35);
  hill2.castShadow = true;
  g.add(hill2);
  // Real stone portals: one facing the operator well, one along the left loop
  portal(g, hx + 0.15, y, hz + 0.72, 0);
  portal(g, hx + 0.7, y, hz + 0.05, Math.PI / 2);
}

function tree(g, x, z, h = 0.28) {
  const y = BENCH_Y + 0.08;
  addCyl(g, 0.015, 0.02, h * 0.4, toon('#5a3a22'), x, y + h * 0.15, z, 6);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(h * 0.42, h * 0.7, 8), grassDark());
  canopy.position.set(x, y + h * 0.55, z);
  canopy.castShadow = true;
  g.add(canopy);
  const canopy2 = new THREE.Mesh(new THREE.ConeGeometry(h * 0.3, h * 0.45, 8), grass());
  canopy2.position.set(x, y + h * 0.78, z);
  canopy2.castShadow = true;
  g.add(canopy2);
}

function cottage(g, x, z, rotY, body = '#e8d8c4', roof = '#7a3a32', w = 0.28, d = 0.22, h = 0.16) {
  const grp = new THREE.Group();
  grp.position.set(x, BENCH_Y + 0.08, z);
  grp.rotation.y = rotY;
  addBox(grp, w, h, d, toon(body), 0, h / 2, 0);
  const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 0.14, 4), toon(roof));
  roofMesh.rotation.y = Math.PI / 4;
  roofMesh.position.y = h + 0.06;
  roofMesh.castShadow = true;
  grp.add(roofMesh);
  addBox(grp, 0.04, 0.05, 0.008, toon('#1a1c22'), 0, h * 0.45, d / 2 + 0.002);
  g.add(grp);
}

function station(g, x, z) {
  const y = BENCH_Y + 0.08;
  addBox(g, 0.55, 0.18, 0.22, toon('#e8e0d2'), x, y + 0.09, z);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.36), toon('#3a4a5a'));
  roof.position.set(x, y + 0.22, z);
  roof.castShadow = true;
  g.add(roof);
  addBox(g, 0.8, 0.02, 0.18, toon('#8a8478'), x, y + 0.01, z + 0.2);
  addBox(g, 0.22, 0.06, 0.02, labelMat('HALT', '#2a3a4a', '#f4e6b0', 256, 96, 72), x, y + 0.22, z + 0.19);
  // Platform lamp
  addCyl(g, 0.008, 0.008, 0.16, steel(), x + 0.28, y + 0.1, z + 0.2, 6);
  const bulb = addCyl(g, 0.02, 0.02, 0.02, toon('#fff1c4', { emissive: '#ffd48a', emissiveIntensity: 0.9 }), x + 0.28, y + 0.2, z + 0.2, 8);
  bulb.castShadow = false;
}

function ellipsePts(cx, cz, rx, rz, n, phase = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = phase + (i / n) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]);
  }
  pts.push(pts[0]);
  return pts;
}

function figureEightPts(cx, cz, rx, rz, n = 80) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    // Lemniscate of Gerono, scaled
    pts.push([cx + Math.sin(t) * rx, cz + Math.sin(t) * Math.cos(t) * rz]);
  }
  return pts;
}

function layTrack(g, pts, y) {
  const gauge = 0.026;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz) || 0.001;
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) / 2;
    const mz = (z0 + z1) / 2;
    // Narrow gravel bed, brown ties clearly perpendicular, thin bright rails on top
    const bal = addBox(g, 0.07, 0.008, len + 0.006, ballast(), mx, y, mz);
    bal.rotation.y = ang;
    const nTies = Math.max(1, Math.round(len / 0.028));
    for (let t = 0; t < nTies; t++) {
      const u = (t + 0.5) / nTies;
      const tx = x0 + dx * u;
      const tz = z0 + dz * u;
      const tie = addBox(g, 0.07, 0.008, 0.012, tieMat(), tx, y + 0.007, tz);
      tie.rotation.y = ang;
    }
    const nx = Math.cos(ang) * gauge;
    const nz = -Math.sin(ang) * gauge;
    const r1 = addBox(g, 0.004, 0.008, len + 0.002, railMat(), mx + nx, y + 0.014, mz + nz);
    r1.rotation.y = ang;
    const r2 = addBox(g, 0.004, 0.008, len + 0.002, railMat(), mx - nx, y + 0.014, mz - nz);
    r2.rotation.y = ang;
  }
}

function loco(g, x, y, z, rotY, color = '#2a2c30') {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  // Clear steam-loco silhouette: boiler, cab, stack, dome, cowcatcher, driving wheels
  addCylZ(grp, 0.036, 0.2, toon(color), 0.0, 0.055, -0.02);
  addBox(grp, 0.08, 0.09, 0.09, toon('#7a1c1c'), 0, 0.07, 0.12);
  addBox(grp, 0.086, 0.02, 0.1, toon('#1a1c1e'), 0, 0.12, 0.12);
  addCyl(grp, 0.016, 0.02, 0.07, toon('#1a1c1e'), 0, 0.12, -0.08, 8);
  addCyl(grp, 0.012, 0.012, 0.03, brass(), 0, 0.1, 0.02, 8);
  addBox(grp, 0.09, 0.025, 0.05, steel(), 0, 0.02, -0.14);
  addBox(grp, 0.1, 0.01, 0.03, steel(), 0, 0.012, -0.17);
  for (const zz of [-0.08, 0.0, 0.08, 0.14]) {
    addCylX(grp, 0.02, 0.085, toon('#1a1c1e'), 0, 0.02, zz, 12);
    addCylX(grp, 0.008, 0.02, steel(), 0.04, 0.02, zz, 8);
  }
  // headlamp
  addCylZ(grp, 0.012, 0.02, toon('#f4e6b0', { emissive: '#f0d090', emissiveIntensity: 0.6 }), 0, 0.07, -0.13);
  grp.scale.set(1.35, 1.35, 1.35);
  g.add(grp);
}

function carriage(g, x, y, z, rotY, color) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, 0.07, 0.055, 0.14, toon(color), 0, 0.045, 0);
  addBox(grp, 0.072, 0.018, 0.142, toon('#f0e6d2'), 0, 0.07, 0);
  for (const zz of [-0.04, 0.04]) {
    addBox(grp, 0.02, 0.016, 0.02, toon('#8ec4d8'), 0.036, 0.05, zz);
    addBox(grp, 0.02, 0.016, 0.02, toon('#8ec4d8'), -0.036, 0.05, zz);
  }
  addCylX(grp, 0.012, 0.07, toon('#1a1c1e'), 0, 0.012, -0.04, 8);
  addCylX(grp, 0.012, 0.07, toon('#1a1c1e'), 0, 0.012, 0.04, 8);
  g.add(grp);
}

function placeTrainOn(g, pts, start, countCars = 3) {
  const y = BENCH_Y + 0.09;
  function at(i) {
    const p = pts[(i + pts.length) % (pts.length - 1)];
    const n = pts[(i + 1) % (pts.length - 1)];
    const ang = Math.atan2(n[0] - p[0], n[1] - p[1]);
    return { x: p[0], z: p[1], ang };
  }
  const a = at(start);
  loco(g, a.x, y, a.z, a.ang);
  const colors = ['#7a2a28', '#2a3a5a', '#3a5a3a'];
  for (let c = 0; c < countCars; c++) {
    const b = at(start + 4 + c * 4);
    carriage(g, b.x, y, b.z, b.ang, colors[c % colors.length]);
  }
}

function framedMap(g, x, y, z, rotY, title, w = 0.85, h = 0.62) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, w + 0.06, h + 0.06, 0.04, woodDark(), 0, 0, 0);
  const tex = labelMat('', '#e8dcc0', '#1a2418', 1024, 768, 40, {
    lines: [
      { text: title, size: 70, color: '#1a2418', weight: 800 },
      { text: '════  BRANCH  ════', size: 36, color: '#5a3a22' },
      { text: '  HALT ●———● MILL', size: 42, color: '#2a3a6a' },
      { text: '     \\     /', size: 40, color: '#2a3a6a' },
      { text: '      ● YARD', size: 42, color: '#2a3a6a' },
      { text: 'TUNNEL  ——  BRIDGE', size: 36, color: '#3a5a2a' },
    ],
    gap: 70,
    border: '#3a281c',
    borderWidth: 16,
  });
  const face = addBox(grp, w, h, 0.015, tex, 0, 0, 0.025);
  face.castShadow = false;
  g.add(grp);
}

function workbenchDress(g, layout) {
  const t = layout.anchors.workbench;
  const y = 0.74;
  // Green cutting mat
  addBox(g, 0.42, 0.006, 0.3, toon('#2a6a48'), t.x - 0.05, y + 0.01, t.z - 0.05);
  const mat = labelMat('A3  CUTTING MAT', '#2a6a48', '#d8f0e0', 512, 384, 48, {
    lines: [
      { text: 'A3', size: 80, color: '#d8f0e0' },
      { text: 'CUTTING  MAT', size: 48, color: '#c0e0cc' },
    ],
    gap: 90,
  });
  addBox(g, 0.4, 0.004, 0.28, mat, t.x - 0.05, y + 0.014, t.z - 0.05);
  // Kit sprue / parts
  addBox(g, 0.12, 0.008, 0.08, toon('#c8c0b0'), t.x + 0.18, y + 0.012, t.z + 0.1);
  addBox(g, 0.04, 0.02, 0.03, toon('#6a6a70'), t.x + 0.16, y + 0.02, t.z + 0.1);
  addBox(g, 0.03, 0.01, 0.06, toon('#8a3a30'), t.x + 0.2, y + 0.016, t.z + 0.08);
  // Hobby knife
  addCylZ(g, 0.005, 0.12, steel(), t.x + 0.1, y + 0.016, t.z - 0.16);
  addBox(g, 0.012, 0.012, 0.05, toon('#1a1c22'), t.x + 0.1, y + 0.016, t.z - 0.22);
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#8a6a48', '#755838');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 6 });
  const { width: W, depth: D } = layout.meta.room;
  addBox(g, W - 0.2, 0.9, 0.05, wood(), 0, 0.45, -D / 2 + 0.1);
  addBox(g, 0.05, 0.9, D - 0.2, wood(), -W / 2 + 0.1, 0.45, 0);
  addBox(g, 0.05, 0.9, D - 0.2, wood(), W / 2 - 0.1, 0.45, 0);
  addWindowBay(g, layout, 'x+', 0.98, 2.4, -1.2, 2.6, { mullions: 4, outside: '#3a342c' });
  addWindowBay(g, layout, 'z+', 0.98, 2.35, 0.6, 3.4, { mullions: 3, outside: '#3a342c' });
  addDoor(g, layout, 'z+', 4.55, { color: '#3a281c' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const { width: W, depth: D } = layout.meta.room;

  benchwork(g);
  landscapeBase(g);
  riverAndBridge(g);
  hillTunnel(g);
  station(g, 3.35, -3.55);
  cottage(g, 2.85, -2.65, 0.3, '#f0e6d2', '#6a3a28');
  cottage(g, 3.55, -2.55, -0.4, '#e8d0b0', '#3a4a5a', 0.22, 0.2, 0.14);
  cottage(g, 3.95, -3.15, 0.2, '#d8c8a8', '#7a4230', 0.2, 0.18, 0.13);

  for (const [x, z, h] of [
    [-4.25, -2.55, 0.32], [-3.85, -2.35, 0.26], [-2.35, -3.85, 0.3],
    [-2.15, -2.55, 0.24], [0.25, -3.75, 0.22], [2.15, -3.75, 0.28],
    [4.25, -2.45, 0.3], [4.35, 0.15, 0.26], [-4.35, 0.85, 0.28],
    [-4.15, 1.85, 0.24], [4.15, 1.65, 0.3], [2.55, -3.95, 0.22],
  ]) tree(g, x, z, h);

  // Outer oval on the U
  const oval = ellipsePts(0, -3.15, 3.85, 0.72, 90);
  // Inner oval
  const inner = ellipsePts(0, -3.15, 3.15, 0.42, 70);
  // Figure-8 on the right arm + back
  const eight = figureEightPts(3.75, 0.15, 0.62, 1.55, 70);
  // Left arm branch
  const leftLoop = ellipsePts(-3.75, 0.35, 0.55, 1.7, 64);
  layTrack(g, oval, BENCH_Y + 0.08);
  layTrack(g, inner, BENCH_Y + 0.08);
  layTrack(g, eight, BENCH_Y + 0.08);
  layTrack(g, leftLoop, BENCH_Y + 0.08);
  // Track over the bridge (straight)
  layTrack(g, [[0.7, -3.05], [1.6, -3.05]], BENCH_Y + 0.14);

  placeTrainOn(g, oval, 20, 3);
  // Second short diesel on the left loop
  const dieselAt = leftLoop[8];
  const nxt = leftLoop[9];
  const ang = Math.atan2(nxt[0] - dieselAt[0], nxt[1] - dieselAt[1]);
  const dg = new THREE.Group();
  dg.position.set(dieselAt[0], BENCH_Y + 0.09, dieselAt[1]);
  dg.rotation.y = ang;
  addBox(dg, 0.07, 0.05, 0.16, toon('#3a5a38'), 0, 0.045, 0);
  addBox(dg, 0.072, 0.016, 0.06, toon('#f0d878'), 0, 0.07, 0.04);
  addCylX(dg, 0.014, 0.07, toon('#1a1c1e'), 0, 0.014, -0.05, 8);
  addCylX(dg, 0.014, 0.07, toon('#1a1c1e'), 0, 0.014, 0.05, 8);
  g.add(dg);

  // DCC panels on inner fascia
  dccPanel(g, -1.5, BENCH_Y - 0.05, -2.1, 0, 'THROTTLE');
  dccPanel(g, 0.3, BENCH_Y - 0.05, -2.1, 0, 'TRACK 1');
  dccPanel(g, 1.8, BENCH_Y - 0.05, -2.1, 0, 'TRACK 2');
  dccPanel(g, -2.82, BENCH_Y - 0.05, 0.4, Math.PI / 2, 'YARD');
  dccPanel(g, 2.82, BENCH_Y - 0.05, 0.4, -Math.PI / 2, 'DCC');

  framedMap(g, 0.2, 2.35, -D / 2 + 0.1, 0, 'CLUB  LAYOUT', 1.15, 0.8);
  framedMap(g, -W / 2 + 0.1, 2.2, -0.4, Math.PI / 2, 'TIMETABLE', 0.8, 0.58);
  framedMap(g, W / 2 - 0.1, 2.2, -2.4, -Math.PI / 2, 'BRANCH  MAP', 0.8, 0.58);

  workbenchDress(g, layout);

  // Operator-well rubber floor
  const well = addBox(g, 5.5, 0.02, 5.2, toon('#3a3834'), 0, 0.015, 0.55);
  noShadow(well);
  well.userData.receiveShadow = true;

  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — railroad club · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
