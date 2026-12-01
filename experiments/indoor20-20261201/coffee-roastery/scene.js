import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat,
} from './scene_lib.js';

const steel = () => toon('#8a9098');
const steelDark = () => toon('#4a5058');
const copper = () => toon('#b8733a');
const brass = () => toon('#c6a15a');
const burlap = () => toon('#c4a060');
const burlapDark = () => toon('#8a6a38');
const wood = () => toon('#5a3e2c');
const woodDark = () => toon('#3a281c');

function addCylZ(g, r, len, mat, x, y, z, seg = 14) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}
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
  // Stand / frame
  addBox(g, 2.15, 0.12, 1.15, steelDark(), x, 0.2, z);
  addBox(g, 0.1, 0.9, 0.1, steelDark(), x - 0.9, 0.55, z - 0.4);
  addBox(g, 0.1, 0.9, 0.1, steelDark(), x + 0.7, 0.55, z - 0.4);
  addBox(g, 0.1, 0.9, 0.1, steelDark(), x - 0.9, 0.55, z + 0.4);
  addBox(g, 0.1, 0.9, 0.1, steelDark(), x + 0.7, 0.55, z + 0.4);
  // Drum
  addCylX(g, 0.55, 1.7, steel(), x - 0.1, 1.15, z);
  addCylX(g, 0.56, 0.08, steelDark(), x - 0.85, 1.15, z);
  addCylX(g, 0.56, 0.08, steelDark(), x + 0.65, 1.15, z);
  // Firebox under drum
  addBox(g, 1.1, 0.35, 0.7, steelDark(), x - 0.1, 0.48, z);
  addBox(g, 0.35, 0.12, 0.01, toon('#c45a20', { emissive: '#c45a20', emissiveIntensity: 0.7 }), x - 0.1, 0.5, z + 0.36);
  // Hopper
  const hop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.45, 12), steel());
  hop.position.set(x - 0.55, 1.95, z);
  hop.castShadow = true; g.add(hop);
  addCyl(g, 0.16, 0.16, 0.2, steelDark(), x - 0.55, 2.25, z, 10);
  addBox(g, 0.22, 0.06, 0.02, labelMat('HOPPER', '#2a2c30', '#f0e6c0', 256, 80, 56), x - 0.55, 2.15, z + 0.22);
  // Cyclone / chaff collector
  const cycX = x + 1.55, cycZ = z - 0.15;
  const cyclone = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.38, 1.15, 14), steel());
  cyclone.position.set(cycX, 1.55, cycZ);
  cyclone.castShadow = true; g.add(cyclone);
  addCyl(g, 0.2, 0.2, 0.16, steelDark(), cycX, 2.2, cycZ, 12);
  addCylX(g, 0.07, 1.15, steel(), (x + 0.7 + cycX) / 2, 2.15, cycZ);
  addCyl(g, 0.05, 0.05, 0.55, steel(), cycX, 0.7, cycZ, 8);
  addCyl(g, 0.18, 0.18, 0.22, burlap(), cycX, 0.35, cycZ, 10);
  addBox(g, 0.28, 0.08, 0.02, labelMat('CHAFF', '#2a2c30', '#f0e6c0', 256, 80, 56), cycX, 1.85, cycZ + 0.32);
  // Cooling tray
  const tx = x - 0.1, tz = z + 1.15;
  addCyl(g, 0.72, 0.72, 0.08, steel(), tx, 0.72, tz, 22);
  addCyl(g, 0.08, 0.08, 0.7, steelDark(), tx, 0.38, tz, 10);
  addCyl(g, 0.7, 0.7, 0.02, toon('#6a4a28'), tx, 0.77, tz, 22);
  // Stirring arms
  addBox(g, 1.2, 0.03, 0.05, steelDark(), tx, 0.82, tz);
  addBox(g, 0.05, 0.03, 1.2, steelDark(), tx, 0.82, tz);
  addCyl(g, 0.04, 0.04, 0.2, steel(), tx, 0.92, tz, 8);
  // Control panel
  addBox(g, 0.45, 0.55, 0.12, steelDark(), x + 0.95, 1.35, z + 0.45);
  addBox(g, 0.38, 0.12, 0.02, labelMat('ROAST  1', '#111318', '#f0e6c0', 512, 160, 64), x + 0.95, 1.5, z + 0.52);
  for (let i = 0; i < 3; i++) {
    addCyl(g, 0.025, 0.025, 0.04, brass(), x + 0.82 + i * 0.12, 1.25, z + 0.52, 8);
  }
  addBox(g, 0.06, 0.06, 0.02, toon('#3ecf5a', { emissive: '#3ecf5a', emissiveIntensity: 0.7 }), x + 0.95, 1.18, z + 0.52);
}

function sacks(g) {
  const origins = ['ETHIOPIA', 'COLOMBIA', 'KENYA', 'GUATEMALA', 'SUMATRA'];
  const spots = [
    [-4.55, -3.15], [-4.0, -3.15], [-3.45, -3.15],
    [-4.55, -2.55], [-4.0, -2.55],
    [-4.55, -1.95],
  ];
  spots.forEach(([x, z], i) => {
    addBox(g, 0.48, 0.62, 0.32, i % 2 ? burlapDark() : burlap(), x, 0.31, z);
    addBox(g, 0.42, 0.14, 0.02, labelMat(origins[i % origins.length], '#6a4a22', '#f4e6b0', 512, 160, 56), x, 0.4, z + 0.17);
    // Tied top
    addBox(g, 0.2, 0.1, 0.12, burlapDark(), x, 0.66, z);
  });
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

function roastLogs(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  for (let i = 0; i < 3; i++) {
    const z = -0.4 + i * 0.55;
    addBox(g, 0.04, 0.42, 0.32, woodDark(), -W / 2 + 0.1, 1.55, z);
    addBox(g, 0.02, 0.38, 0.28, labelMat('', '#f4efe4', '#1a120c', 512, 640, 40, {
      align: 'left', padX: 28, fontSize: 42, gap: 70,
      lines: [
        { text: 'ROAST LOG', size: 48, color: '#1a120c', weight: 800 },
        { text: ['ETH  210C', 'COL  205C', 'KEN  198C'][i], size: 40, color: '#5a1a18' },
        { text: '12:40  BATCH', size: 32, color: '#3a3a38' },
      ],
    }), -W / 2 + 0.13, 1.55, z);
  }
  addBox(g, 1.4, 0.32, 0.05, woodDark(), -2.4, 2.55, -D / 2 + 0.1);
  addBox(g, 1.3, 0.24, 0.02, labelMat('ROASTERY', '#3a2418', '#f0d090', 1024, 256, 110), -2.4, 2.55, -D / 2 + 0.14);
}

function cuppingDress(g, layout) {
  const t = layout.anchors.cupping;
  const y = 0.74;
  for (let i = 0; i < 5; i++) {
    const x = t.x - 0.28 + i * 0.14;
    addCyl(g, 0.045, 0.05, 0.05, toon('#f0e6d2'), x, y + 0.03, t.z - 0.12, 12);
    addCyl(g, 0.04, 0.04, 0.02, toon('#5a3a18'), x, y + 0.055, t.z - 0.12, 10);
  }
  // Spoons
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
