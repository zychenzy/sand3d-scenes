import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat,
} from './scene_lib.js';

const steel = () => toon('#8a9098');
const steelDark = () => toon('#4a5058');
const brass = () => toon('#c6a15a');
const burlap = () => toon('#c4a060');
const burlapDark = () => toon('#8a6a38');
const wood = () => toon('#5a3e2c');
const woodDark = () => toon('#3a281c');

function addCylX(g, r, len, mat, x, y, z, seg = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

function drumRoaster(g, layout) {
  const a = layout.anchors.roaster;
  const x = a.x, z = a.z;
  addBox(g, 2.15, 0.12, 1.15, steelDark(), x, 0.2, z);
  addBox(g, 0.1, 0.9, 0.1, steelDark(), x - 0.9, 0.55, z - 0.4);
  addBox(g, 0.1, 0.9, 0.1, steelDark(), x + 0.7, 0.55, z - 0.4);
  addBox(g, 0.1, 0.9, 0.1, steelDark(), x - 0.9, 0.55, z + 0.4);
  addBox(g, 0.1, 0.9, 0.1, steelDark(), x + 0.7, 0.55, z + 0.4);
  addCylX(g, 0.55, 1.7, steel(), x - 0.1, 1.15, z);
  addCylX(g, 0.56, 0.08, steelDark(), x - 0.85, 1.15, z);
  addCylX(g, 0.56, 0.08, steelDark(), x + 0.65, 1.15, z);
  addBox(g, 1.1, 0.35, 0.7, steelDark(), x - 0.1, 0.48, z);
  addBox(g, 0.35, 0.12, 0.01, toon('#c45a20', { emissive: '#c45a20', emissiveIntensity: 0.7 }), x - 0.1, 0.5, z + 0.36);
  const hop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.45, 12), steel());
  hop.position.set(x - 0.55, 1.95, z);
  hop.castShadow = true; g.add(hop);
  addCyl(g, 0.16, 0.16, 0.2, steelDark(), x - 0.55, 2.25, z, 10);
  addBox(g, 0.22, 0.06, 0.02, labelMat('HOPPER', '#2a2c30', '#f0e6c0', 256, 80, 56), x - 0.55, 2.15, z + 0.22);
  const cycX = x + 1.55, cycZ = z - 0.15;
  const cyclone = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.38, 1.15, 14), steel());
  cyclone.position.set(cycX, 1.55, cycZ);
  cyclone.castShadow = true; g.add(cyclone);
  addCyl(g, 0.2, 0.2, 0.16, steelDark(), cycX, 2.2, cycZ, 12);
  addCylX(g, 0.07, 1.15, steel(), (x + 0.7 + cycX) / 2, 2.15, cycZ);
  addCyl(g, 0.05, 0.05, 0.55, steel(), cycX, 0.7, cycZ, 8);
  addCyl(g, 0.18, 0.18, 0.22, burlap(), cycX, 0.35, cycZ, 10);
  addBox(g, 0.28, 0.08, 0.02, labelMat('CHAFF', '#2a2c30', '#f0e6c0', 256, 80, 56), cycX, 1.85, cycZ + 0.32);
  const tx = x - 0.1, tz = z + 1.15;
  addCyl(g, 0.72, 0.72, 0.08, steel(), tx, 0.72, tz, 22);
  addCyl(g, 0.08, 0.08, 0.7, steelDark(), tx, 0.38, tz, 10);
  addCyl(g, 0.7, 0.7, 0.02, toon('#6a4a28'), tx, 0.77, tz, 22);
  addBox(g, 1.2, 0.03, 0.05, steelDark(), tx, 0.82, tz);
  addBox(g, 0.05, 0.03, 1.2, steelDark(), tx, 0.82, tz);
  addCyl(g, 0.04, 0.04, 0.2, steel(), tx, 0.92, tz, 8);
  addBox(g, 0.45, 0.55, 0.12, steelDark(), x + 0.95, 1.35, z + 0.45);
  addBox(g, 0.38, 0.12, 0.02, labelMat('ROAST  1', '#111318', '#f0e6c0', 512, 160, 64), x + 0.95, 1.5, z + 0.52);
  for (let i = 0; i < 3; i++) {
    addCyl(g, 0.025, 0.025, 0.04, brass(), x + 0.82 + i * 0.12, 1.25, z + 0.52, 8);
  }
  addBox(g, 0.06, 0.06, 0.02, toon('#3ecf5a', { emissive: '#3ecf5a', emissiveIntensity: 0.7 }), x + 0.95, 1.18, z + 0.52);
}

function sackMesh(x, z, dark, lean = 0, squash = 1) {
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.20, 0.0),
    new THREE.Vector2(0.235, 0.05),
    new THREE.Vector2(0.255, 0.16),
    new THREE.Vector2(0.25, 0.32),
    new THREE.Vector2(0.21, 0.48),
    new THREE.Vector2(0.10, 0.56),
    new THREE.Vector2(0.07, 0.63),
    new THREE.Vector2(0.0, 0.66),
  ];
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), dark ? burlapDark() : burlap());
  m.position.set(x, 0, z);
  m.scale.set(1.08 * squash, 1, 0.86 / squash);
  m.rotation.y = lean * 0.4;
  m.rotation.z = lean * 0.08;
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function sacks(g) {
  const origins = ['ETHIOPIA', 'COLOMBIA', 'KENYA', 'GUATEMALA', 'SUMATRA'];
  const spots = [
    [-4.55, -3.15, 0.1, 1],
    [-4.0, -3.15, -0.08, 0.95],
    [-3.45, -3.18, 0.16, 1.05],
    [-4.55, -2.52, -0.12, 1],
    [-3.95, -2.48, 0.2, 0.92],
    [-4.50, -1.92, 0.05, 1.08],
  ];
  spots.forEach(([x, z, lean, squash], i) => {
    const bag = sackMesh(x, z, i % 2 === 1, lean, squash);
    g.add(bag);
    addCyl(g, 0.09, 0.08, 0.05, burlapDark(), x, 0.58, z, 10);
    addCyl(g, 0.03, 0.03, 0.08, toon('#6a4a22'), x, 0.66, z, 6);
    const lab = addBox(g, 0.28, 0.12, 0.008, labelMat(origins[i % origins.length], '#6a4a22', '#f4e6b0', 512, 192, 64), x, 0.34, z + 0.2);
    lab.rotation.y = lean * 0.25;
    lab.castShadow = false;
  });
  // One slumped sack on its side near the pile
  const slumped = sackMesh(-3.35, -2.55, true, 0.3, 1.1);
  slumped.rotation.x = Math.PI / 2.15;
  slumped.position.set(-3.35, 0.22, -2.55);
  g.add(slumped);
}

function beanBins(g) {
  const labels = ['LIGHT', 'CITY', 'FULL', 'FRENCH'];
  for (let i = 0; i < 4; i++) {
    const z = -2.15 + i * 0.85;
    addBox(g, 0.55, 0.85, 0.7, wood(), 5.05, 0.45, z);
    addBox(g, 0.5, 0.08, 0.62, toon('#5a3a18'), 5.05, 0.82, z);
    addBox(g, 0.28, 0.08, 0.02, labelMat(labels[i], '#3a2418', '#f4e6b0', 256, 96, 56), 4.78, 0.55, z);
  }
}

function clipboard(g, x, y, z, rotY, lines, w = 0.32, h = 0.42) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, w, h, 0.014, woodDark(), 0, 0, 0);
  addBox(grp, w * 0.88, h * 0.82, 0.006, labelMat('', '#f4efe4', '#1a120c', 512, 704, 48, {
    align: 'left', padX: 28, fontSize: 48, gap: 78,
    lines,
  }), 0, -0.01, 0.01);
  addBox(grp, 0.1, 0.06, 0.03, steelDark(), 0, h * 0.48, 0.02);
  addCyl(grp, 0.012, 0.012, 0.05, steel(), 0, h * 0.5, 0.03, 8);
  g.add(grp);
}

function roastLogs(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const logs = [
    [
      { text: 'ROAST LOG', size: 58, color: '#1a120c', weight: 800 },
      { text: 'ETHIOPIA  210 C', size: 42, color: '#5a1a18', weight: 700 },
      { text: '12:40   BATCH 14', size: 36, color: '#3a3a38' },
      { text: 'FC  9:20  DROP', size: 34, color: '#3a3a38' },
    ],
    [
      { text: 'ROAST LOG', size: 58, color: '#1a120c', weight: 800 },
      { text: 'COLOMBIA  205 C', size: 42, color: '#5a1a18', weight: 700 },
      { text: '11:15   BATCH 13', size: 36, color: '#3a3a38' },
      { text: 'CITY  8:50  DROP', size: 34, color: '#3a3a38' },
    ],
    [
      { text: 'ROAST LOG', size: 58, color: '#1a120c', weight: 800 },
      { text: 'KENYA    198 C', size: 42, color: '#5a1a18', weight: 700 },
      { text: '10:05   BATCH 12', size: 36, color: '#3a3a38' },
      { text: 'LT  8:10  DROP', size: 34, color: '#3a3a38' },
    ],
  ];
  for (let i = 0; i < 3; i++) {
    const z = -0.15 + i * 0.62;
    clipboard(g, -W / 2 + 0.12, 1.62, z, Math.PI / 2, logs[i], 0.38, 0.5);
  }
  addBox(g, 1.4, 0.32, 0.05, woodDark(), -2.4, 2.55, -D / 2 + 0.1);
  addBox(g, 1.3, 0.24, 0.02, labelMat('ROASTERY', '#3a2418', '#f0d090', 1024, 256, 110), -2.4, 2.55, -D / 2 + 0.14);
  // Readable log on the cupping table (default foreground) and one on the roaster rail
  const t = layout.anchors.cupping;
  clipboard(g, t.x + 0.38, 0.96, t.z - 0.22, -0.55, logs[0], 0.28, 0.36);
  clipboard(g, layout.anchors.roaster.x + 0.55, 1.05, layout.anchors.roaster.z + 0.72, 0.15, logs[1], 0.26, 0.34);
}

function cuppingDress(g, layout) {
  const t = layout.anchors.cupping;
  const y = 0.74;
  for (let i = 0; i < 5; i++) {
    const x = t.x - 0.28 + i * 0.14;
    addCyl(g, 0.045, 0.05, 0.05, toon('#f0e6d2'), x, y + 0.03, t.z - 0.12, 12);
    addCyl(g, 0.04, 0.04, 0.02, toon('#5a3a18'), x, y + 0.055, t.z - 0.12, 10);
  }
  for (let i = 0; i < 3; i++) {
    addBox(g, 0.12, 0.006, 0.02, steel(), t.x - 0.1 + i * 0.12, y + 0.01, t.z + 0.18);
    addCyl(g, 0.015, 0.015, 0.008, steel(), t.x - 0.16 + i * 0.12, y + 0.012, t.z + 0.18, 8);
  }
}

function industrialLights(g, layout) {
  const { height: H } = layout.meta.room;
  for (const [x, z] of [[-1.35, -2.15], [2.55, 1.35], [-3.5, 0.4]]) {
    addCyl(g, 0.015, 0.015, 0.35, toon('#1a1410'), x, H - 0.35, z, 6);
    addCyl(g, 0.16, 0.18, 0.12, steelDark(), x, H - 0.55, z, 12);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), toon('#fff1c4', { emissive: '#ffd48a', emissiveIntensity: 1 }));
    bulb.position.set(x, H - 0.62, z);
    bulb.castShadow = false; bulb.userData.noShadow = true;
    g.add(bulb);
  }
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#8a6a48', '#755838');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 6 });
  addWindowBay(g, layout, 'x+', 1.05, 2.55, -1.4, 2.4, { mullions: 4, outside: '#3a342c' });
  addWindowBay(g, layout, 'z+', 1.05, 2.45, -3.6, -0.8, { mullions: 3, outside: '#3a342c' });
  addDoor(g, layout, 'z+', 4.15, { color: '#3a281c' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  drumRoaster(g, layout);
  sacks(g);
  beanBins(g);
  roastLogs(g, layout);
  cuppingDress(g, layout);
  industrialLights(g, layout);
  const mat = addBox(g, 3.4, 0.02, 2.4, toon('#3a3834'), -1.35, 0.015, -1.5);
  noShadow(mat); mat.userData.receiveShadow = true;
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'ready — roastery · T toon · U unlit · 1 2 3 cameras' });
