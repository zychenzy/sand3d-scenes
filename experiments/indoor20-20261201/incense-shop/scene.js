import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat,
} from './scene_lib.js';

const wood = () => toon('#6a3e28');
const woodDark = () => toon('#3a2216');
const woodMid = () => toon('#8a5a38');
const lacquer = () => toon('#6a1c18');
const gold = () => toon('#c6a15a');
const ash = () => toon('#8a8680');
const sand = () => toon('#c8b898');
const agar = () => toon('#4a2a1c');
const sandal = () => toon('#c4a06a');

function helixCoil(g, x, yTop, z, r = 0.22, turns = 5.5, color = '#c45a2a', drop = 0.85) {
  const pts = [];
  const steps = Math.floor(turns * 24);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * turns * Math.PI * 2;
    const yy = yTop - t * drop;
    const rr = r * (1 - t * 0.15);
    pts.push(new THREE.Vector3(x + Math.cos(ang) * rr, yy, z + Math.sin(ang) * rr));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, steps, 0.018, 6, false), toon(color));
  mesh.castShadow = true;
  g.add(mesh);
  addCyl(g, 0.015, 0.015, 0.2, woodDark(), x, yTop + 0.1, z, 6);
}

function jossBundle(g, x, y, z, color, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = 0.025;
    addCyl(g, 0.006, 0.006, 0.28, toon(color), x + Math.cos(a) * rr, y + 0.14, z + Math.sin(a) * rr, 5);
  }
  addCyl(g, 0.03, 0.03, 0.04, toon('#c6a15a'), x, y + 0.08, z, 8);
}

function logSlice(g, x, y, z, r, h, color) {
  addCyl(g, r, r, h, toon(color), x, y + h / 2, z, 16);
  addCyl(g, r * 0.55, r * 0.55, 0.008, toon('#e8d2a8'), x, y + h + 0.002, z, 14);
  addCyl(g, r * 0.18, r * 0.18, 0.01, toon('#3a2216'), x, y + h + 0.006, z, 8);
}

function testingCounter(g, layout) {
  const c = layout.anchors.counter;
  addBox(g, c.w, c.h - 0.06, c.d, woodDark(), c.x, (c.h - 0.06) / 2, c.z);
  addBox(g, c.w + 0.06, 0.06, c.d + 0.06, woodMid(), c.x, c.h - 0.02, c.z);
  // Burner tray with ash
  addBox(g, 0.42, 0.04, 0.28, woodDark(), c.x + 0.05, c.h + 0.03, c.z + 0.35);
  addBox(g, 0.36, 0.02, 0.22, sand(), c.x + 0.05, c.h + 0.06, c.z + 0.35);
  addCyl(g, 0.035, 0.045, 0.05, ash(), c.x + 0.05, c.h + 0.08, c.z + 0.35, 10);
  // Lit stick
  const stick = addCyl(g, 0.006, 0.006, 0.16, toon('#d8c8a0'), c.x + 0.05, c.h + 0.16, c.z + 0.35, 5);
  stick.rotation.z = 0.15;
  addCyl(g, 0.01, 0.01, 0.02, toon('#e8a030', { emissive: '#e86020', emissiveIntensity: 0.8 }), c.x + 0.02, c.h + 0.24, c.z + 0.35, 6);
  // Extra burner
  addCyl(g, 0.07, 0.09, 0.08, lacquer(), c.x + 0.05, c.h + 0.05, c.z - 0.15, 12);
  addCyl(g, 0.05, 0.05, 0.02, gold(), c.x + 0.05, c.h + 0.1, c.z - 0.15, 12);
  jossBundle(g, c.x + 0.05, c.h, c.z - 0.65, '#c4a070', 16);
  jossBundle(g, c.x - 0.12, c.h, c.z - 0.85, '#5a2a18', 14);
  // Bundles in the close-camera frame, beside the burner
  jossBundle(g, c.x + 0.08, c.h, c.z + 0.7, '#c45a2a', 18);
  jossBundle(g, c.x - 0.1, c.h, c.z + 0.85, '#5a2a18', 16);
  addCyl(g, 0.08, 0.1, 0.14, toon('#d8c8b0'), c.x + 0.05, c.h + 0.07, c.z + 0.7, 12);
}

function plaque(g, layout) {
  const { width: W, height: H } = layout.meta.room;
  const grp = new THREE.Group();
  grp.position.set(-1.6, 2.35, -layout.meta.room.depth / 2 + 0.1);
  addBox(grp, 1.35, 0.55, 0.08, woodDark(), 0, 0, 0);
  addBox(grp, 1.22, 0.44, 0.03, labelMat('', '#5a1c16', '#f0d090', 1024, 384, 72, {
    border: '#c6a15a', borderWidth: 14, fontSize: 72, gap: 110,
    lines: [
      { text: '香  舞', size: 120, color: '#f0d090', weight: 800 },
      { text: 'INCENSE', size: 64, color: '#e8c878', weight: 700 },
    ],
  }), 0, 0, 0.05);
  g.add(grp);
  // Side couplet boards (not a medicine cabinet)
  addBox(g, 0.16, 1.35, 0.05, woodDark(), -W / 2 + 0.1, 1.7, 1.55);
  addBox(g, 0.12, 1.25, 0.02, labelMat('清香', '#6a1c18', '#f0d090', 256, 768, 96), -W / 2 + 0.14, 1.7, 1.55);
  addBox(g, 0.16, 1.35, 0.05, woodDark(), -W / 2 + 0.1, 1.7, -0.85);
  addBox(g, 0.12, 1.25, 0.02, labelMat('静心', '#6a1c18', '#f0d090', 256, 768, 96), -W / 2 + 0.14, 1.7, -0.85);
}

function sliceDisplay(g, layout) {
  // Log slices on the mid table and a low platform near +X
  const slices = [
    [1.35, 0.74, 1.0, 0.12, 0.04, '#c4a06a'],
    [1.55, 0.74, 1.25, 0.1, 0.05, '#4a2a1c'],
    [1.75, 0.74, 1.05, 0.14, 0.035, '#8a5a38'],
    [1.45, 0.74, 1.35, 0.08, 0.06, '#5a3220'],
  ];
  for (const s of slices) logSlice(g, ...s);
  // A low timber display of larger cuts near the right wall, not blocking aisle
  addBox(g, 1.15, 0.28, 0.7, woodDark(), 3.55, 0.14, -0.35);
  logSlice(g, 3.35, 0.28, -0.2, 0.16, 0.06, '#4a2a1c');
  logSlice(g, 3.7, 0.28, -0.45, 0.13, 0.08, '#c4a06a');
  logSlice(g, 3.55, 0.28, -0.55, 0.1, 0.05, '#6a3e28');
}

function jarBundles(g) {
  // Extra joss bundles standing in ceramic jars along the back, in front of shelves
  const spots = [
    [-2.4, -3.55, '#c45a2a'], [-0.7, -3.55, '#5a2a18'], [1.1, -3.55, '#c4a070'], [2.8, -3.55, '#8a3a20'],
  ];
  for (const [x, z, col] of spots) {
    addCyl(g, 0.12, 0.14, 0.28, toon('#d8c8b0'), x, 0.16, z, 12);
    jossBundle(g, x, 0.22, z, col, 22);
    jossBundle(g, x + 0.03, 0.22, z + 0.02, '#3a1a10', 10);
  }
}

function hangingCoils(g, layout) {
  const { height: H } = layout.meta.room;
  const y = H - 0.35;
  const coils = [
    [-0.8, 0.4, 0.24, 5.5, '#c45a2a', 0.9],
    [0.55, -0.55, 0.28, 6.2, '#8a3a18', 1.05],
    [2.15, 0.15, 0.22, 5.0, '#c4783a', 0.8],
    [-0.15, 1.35, 0.2, 4.8, '#5a2a18', 0.75],
    [1.15, -1.55, 0.26, 5.8, '#a04a28', 0.95],
    [3.15, -1.15, 0.18, 4.5, '#c4a070', 0.7],
  ];
  for (const [x, z, r, turns, col, drop] of coils) helixCoil(g, x, y, z, r, turns, col, drop);
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#c4a06a', '#a88450');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 5 });
  const { width: W, depth: D } = layout.meta.room;
  addBox(g, W - 0.2, 0.9, 0.05, wood(), 0, 0.45, -D / 2 + 0.1);
  addBox(g, 0.05, 0.9, D - 0.2, wood(), -W / 2 + 0.1, 0.45, 0);
  addWindowBay(g, layout, 'x+', 0.98, 2.4, -1.15, 1.55, { mullions: 3, outside: '#3a2418' });
  addWindowBay(g, layout, 'z+', 0.98, 2.3, 2.2, 1.15, { mullions: 2, outside: '#3a2418' });
  addDoor(g, layout, 'z+', 3.85, { color: '#5a1c16' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  testingCounter(g, layout);
  plaque(g, layout);
  sliceDisplay(g, layout);
  jarBundles(g);
  hangingCoils(g, layout);
  const rug = addBox(g, 2.6, 0.02, 2.2, toon('#6a1c18'), 1.15, 0.015, 0.35);
  noShadow(rug); rug.userData.receiveShadow = true;
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'ready — 香舞 incense · T toon · U unlit · 1 2 3 cameras' });
