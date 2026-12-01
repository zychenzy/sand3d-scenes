import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat,
} from './scene_lib.js';

const white = () => toon('#f0f4f6');
const whiteMid = () => toon('#d8e0e4');
const teal = () => toon('#2a6a6a');
const tealDark = () => toon('#1a3a3a');
const steel = () => toon('#b0b8be');
const steelDark = () => toon('#6a7278');
const mint = () => toon('#c5e4dc');
const black = () => toon('#2a2c30');

function dentalChair(g, layout) {
  const a = layout.anchors.chair;
  const x = a.x, z = a.z;
  // Base
  addCyl(g, 0.22, 0.28, 0.12, steelDark(), x, 0.08, z, 16);
  addCyl(g, 0.08, 0.08, 0.42, steel(), x, 0.32, z, 12);
  // Seat / reclined back (facing +X toward the room, head toward -X)
  const seat = new THREE.Group();
  seat.position.set(x, 0.55, z);
  addBox(seat, 0.55, 0.1, 0.5, teal(), 0.1, 0, 0);
  addBox(seat, 0.5, 0.08, 0.48, mint(), 0.1, 0.08, 0);
  // Backrest tilted
  const back = addBox(seat, 0.7, 0.1, 0.48, teal(), -0.4, 0.28, 0);
  back.rotation.z = 0.55;
  const backPad = addBox(seat, 0.65, 0.08, 0.44, mint(), -0.4, 0.34, 0);
  backPad.rotation.z = 0.55;
  addCyl(seat, 0.1, 0.11, 0.08, mint(), -0.72, 0.52, 0, 12);
  // Armrests
  addBox(seat, 0.35, 0.05, 0.06, tealDark(), 0.05, 0.16, 0.28);
  addBox(seat, 0.35, 0.05, 0.06, tealDark(), 0.05, 0.16, -0.28);
  g.add(seat);
  // Articulated lamp
  addCyl(g, 0.04, 0.05, 1.55, steel(), x + 0.55, 1.0, z - 0.45, 10);
  const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), steel());
  arm1.position.set(x + 0.25, 1.85, z - 0.3);
  arm1.rotation.z = 0.9;
  arm1.rotation.y = 0.3;
  arm1.castShadow = true;
  g.add(arm1);
  const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.45, 8), steel());
  arm2.position.set(x - 0.15, 1.65, z - 0.1);
  arm2.rotation.z = -0.6;
  arm2.castShadow = true;
  g.add(arm2);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.07, 20), toon('#f4f7f8', { emissive: '#fff6e0', emissiveIntensity: 0.75 }));
  head.position.set(x - 0.22, 1.58, z);
  g.add(head);
  const dish = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), toon('#fff8e8', { emissive: '#ffe8b0', emissiveIntensity: 0.9 }));
  dish.rotation.x = -Math.PI / 2;
  dish.position.set(x - 0.22, 1.54, z);
  dish.castShadow = false;
  g.add(dish);
  // Cuspidor
  addCyl(g, 0.04, 0.04, 0.7, steel(), x + 0.55, 0.45, z + 0.42, 8);
  addCyl(g, 0.09, 0.11, 0.08, toon('#f0f4f6'), x + 0.55, 0.82, z + 0.42, 14);
  addCyl(g, 0.07, 0.07, 0.03, toon('#c5d0d4'), x + 0.55, 0.86, z + 0.42, 14);
  // Instrument tray arm
  addCyl(g, 0.03, 0.03, 0.85, steel(), x + 0.7, 0.55, z - 0.15, 8);
  const trayArm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 8), steel());
  trayArm.rotation.z = Math.PI / 2;
  trayArm.position.set(x + 0.42, 1.05, z - 0.15);
  trayArm.castShadow = true;
  g.add(trayArm);
  addBox(g, 0.38, 0.03, 0.26, steel(), x + 0.15, 1.08, z - 0.15);
  // Instruments
  addBox(g, 0.14, 0.008, 0.016, steelDark(), x + 0.05, 1.11, z - 0.2);
  addBox(g, 0.12, 0.008, 0.016, steelDark(), x + 0.08, 1.11, z - 0.12);
  addCyl(g, 0.012, 0.01, 0.1, toon('#1a1c1e'), x + 0.22, 1.12, z - 0.08, 6);
}

function cabinetsAndAutoclave(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  // Back-wall treatment cabinets
  addBox(g, 3.4, 0.9, 0.45, white(), -1.55, 0.45, -D / 2 + 0.32);
  addBox(g, 3.44, 0.05, 0.48, whiteMid(), -1.55, 0.92, -D / 2 + 0.32);
  for (let i = 0; i < 4; i++) {
    const x = -2.85 + i * 0.85;
    addBox(g, 0.78, 0.7, 0.02, white(), x, 0.42, -D / 2 + 0.54);
    addBox(g, 0.06, 0.04, 0.02, steel(), x + 0.28, 0.42, -D / 2 + 0.56);
  }
  // Wall uppers
  addBox(g, 3.4, 0.7, 0.35, white(), -1.55, 1.85, -D / 2 + 0.28);
  for (let i = 0; i < 4; i++) {
    addBox(g, 0.78, 0.6, 0.02, whiteMid(), -2.85 + i * 0.85, 1.85, -D / 2 + 0.46);
  }
  // Autoclave counter on left-back
  addBox(g, 0.55, 0.9, 1.15, white(), -W / 2 + 0.45, 0.45, -2.55);
  addBox(g, 0.5, 0.35, 0.55, steel(), -W / 2 + 0.48, 1.15, -2.55);
  addBox(g, 0.3, 0.08, 0.02, labelMat('AUTOCLAVE', '#6a7278', '#f0f4f6', 512, 128, 56), -W / 2 + 0.74, 1.22, -2.55);
  addCyl(g, 0.04, 0.04, 0.03, toon('#3ecf5a', { emissive: '#3ecf5a', emissiveIntensity: 0.6 }), -W / 2 + 0.7, 1.32, -2.35, 8);
}

function xrayBox(g, layout) {
  const { width: W } = layout.meta.room;
  // View box beside the GLB monitor (monitor at -4.85, 1.35, -0.85)
  const x = -W / 2 + 0.1;
  addBox(g, 0.08, 0.7, 0.9, steelDark(), x, 1.45, 0.25);
  addBox(g, 0.03, 0.62, 0.82, toon('#d8ece8', { emissive: '#cfe8e0', emissiveIntensity: 0.45 }), x + 0.05, 1.45, 0.25);
  // Stylized film
  addBox(g, 0.01, 0.42, 0.32, toon('#9ab0b0'), x + 0.07, 1.5, 0.15);
  addBox(g, 0.012, 0.18, 0.14, toon('#d8e8e8'), x + 0.08, 1.52, 0.15);
  addBox(g, 0.22, 0.08, 0.02, labelMat('X-RAY', '#2a2c30', '#e8f0f0', 256, 96, 56), x + 0.1, 1.88, 0.25);
}

function partition(g, layout) {
  const { width: W } = layout.meta.room;
  // Half-wall between treatment (back) and waiting (front), doorway near x=0.7
  const z = 1.45;
  addBox(g, 3.15, 1.55, 0.12, white(), 3.15, 0.78, z);
  addBox(g, 3.15, 0.12, 0.16, whiteMid(), 3.15, 1.58, z);
  // Door frame
  addBox(g, 0.1, 2.15, 0.14, whiteMid(), 1.45, 1.08, z);
  addBox(g, 0.1, 2.15, 0.14, whiteMid(), -0.05, 1.08, z);
  addBox(g, 1.6, 0.1, 0.14, whiteMid(), 0.7, 2.18, z);
  addBox(g, 0.9, 0.22, 0.05, labelMat('TREATMENT  1', '#2a6a6a', '#f0f4f6', 768, 200, 64), 3.0, 1.78, z + 0.1);
}

function receptionDress(g, layout) {
  const r = layout.anchors.reception;
  addBox(g, 0.22, 0.08, 0.02, labelMat('RECEPTION', '#2a6a6a', '#f0f4f6', 512, 160, 56), r.x, 1.15, r.z + 0.4);
  // Small brochure stand
  addBox(g, 0.16, 0.2, 0.08, whiteMid(), r.x + 0.35, 0.84, r.z - 0.15);
}

function clinicalLights(g, layout) {
  const { height: H } = layout.meta.room;
  for (const [x, z] of [[-1.15, -2.2], [2.4, -0.4]]) {
    addBox(g, 0.7, 0.05, 0.18, steel(), x, H - 0.22, z);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.14), toon('#ffffff', { emissive: '#f4f8ff', emissiveIntensity: 0.7 }));
    p.position.set(x, H - 0.26, z);
    p.castShadow = false; p.userData.noShadow = true;
    g.add(p);
  }
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#d8dee0', '#c8d0d4');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(8, 6);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 6 });
  const { width: W, depth: D } = layout.meta.room;
  // Clean clinical dado rather than wood wainscot
  addBox(g, W - 0.2, 1.05, 0.04, whiteMid(), 0, 0.53, -D / 2 + 0.1);
  addBox(g, 0.04, 1.05, D - 0.2, whiteMid(), -W / 2 + 0.1, 0.53, 0);
  addBox(g, 0.04, 1.05, D - 0.2, whiteMid(), W / 2 - 0.1, 0.53, 0);
  addWindowBay(g, layout, 'z+', 1.05, 2.25, -3.55, -1.15, { mullions: 3, outside: '#8a9296' });
  addWindowBay(g, layout, 'x+', 1.05, 2.2, -2.4, 0.6, { mullions: 3, outside: '#8a9296' });
  addDoor(g, layout, 'z+', 4.0, { color: '#8a9aa0' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  dentalChair(g, layout);
  cabinetsAndAutoclave(g, layout);
  xrayBox(g, layout);
  partition(g, layout);
  receptionDress(g, layout);
  clinicalLights(g, layout);
  const mat = addBox(g, 3.2, 0.015, 3.0, toon('#c5d0d4'), -1.15, 0.012, -0.7);
  noShadow(mat); mat.userData.receiveShadow = true;
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'ready — dental clinic · T toon · U unlit · 1 2 3 cameras' });
