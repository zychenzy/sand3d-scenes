import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat,
} from './scene_lib.js';

const wood = () => toon('#5a3a28');
const woodDark = () => toon('#3a2218');
const woodMid = () => toon('#8a5a3a');
const brass = () => toon('#c6a15a');
const porcelain = ['#f4efe4', '#e8dcc8', '#f0e8dc', '#e8eef0'];
const glaze = ['#2a5a4a', '#6a1c28', '#1a3a6a', '#c4783a', '#3a3a38'];

function vase(g, x, y, z, h = 0.22, r = 0.06, color) {
  addCyl(g, r * 0.7, r, h * 0.65, toon(color), x, y + h * 0.32, z, 12);
  addCyl(g, r * 0.45, r * 0.7, h * 0.25, toon(color), x, y + h * 0.75, z, 12);
  addCyl(g, r * 0.5, r * 0.45, h * 0.1, toon('#f4efe4'), x, y + h * 0.95, z, 10);
}

function gingerJar(g, x, y, z, h = 0.22, r = 0.08, color) {
  addCyl(g, r * 0.85, r, h * 0.55, toon(color), x, y + h * 0.28, z, 14);
  addCyl(g, r * 0.55, r * 0.85, h * 0.25, toon(color), x, y + h * 0.68, z, 14);
  addCyl(g, r * 0.35, r * 0.4, h * 0.12, toon('#f4efe4'), x, y + h * 0.85, z, 10);
  addCyl(g, r * 0.22, r * 0.22, h * 0.1, toon(color), x, y + h * 0.98, z, 8);
}

function bowl(g, x, y, z, r = 0.1, color = '#f4efe4') {
  addCyl(g, r, r * 0.7, 0.06, toon(color), x, y + 0.03, z, 14);
  addCyl(g, r * 0.55, r * 0.55, 0.01, toon('#e8dcc8'), x, y + 0.01, z, 10);
}

function plate(g, x, y, z, rotY, r = 0.1, color = '#f0e8dc') {
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.012, 16), toon(color));
  disc.rotation.z = 1.15;
  disc.rotation.y = rotY;
  disc.position.set(x, y + r * 0.7, z);
  disc.castShadow = true;
  g.add(disc);
  addBox(g, 0.02, r * 0.7, 0.02, woodDark(), x, y + r * 0.35, z);
}

function clock(g, x, y, z, rotY = 0, r = 0.1) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addCyl(grp, r, r, 0.05, woodDark(), 0, r, 0, 18);
  addCyl(grp, r + 0.012, r + 0.012, 0.016, brass(), 0, r, 0.018, 18);
  addCyl(grp, r * 0.82, r * 0.82, 0.02, toon('#f4efe4'), 0, r, 0.022, 16);
  addBox(grp, 0.01, r * 0.55, 0.008, toon('#1a120c'), 0, r + r * 0.22, 0.035);
  addBox(grp, r * 0.4, 0.008, 0.008, toon('#1a120c'), r * 0.14, r, 0.035);
  addCyl(grp, 0.012, 0.012, 0.02, brass(), 0, r, 0.036, 8);
  g.add(grp);
}

function longcaseClock(g, x, z, rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  addBox(grp, 0.32, 0.12, 0.22, woodDark(), 0, 0.06, 0);
  addBox(grp, 0.24, 1.15, 0.18, wood(), 0, 0.7, 0);
  addBox(grp, 0.36, 0.42, 0.2, woodDark(), 0, 1.45, 0);
  addCyl(grp, 0.14, 0.14, 0.04, toon('#f4efe4'), 0, 1.48, 0.08, 16);
  addCyl(grp, 0.155, 0.155, 0.02, brass(), 0, 1.48, 0.09, 16);
  addBox(grp, 0.008, 0.09, 0.008, toon('#1a120c'), 0, 1.53, 0.1);
  addBox(grp, 0.06, 0.008, 0.008, toon('#1a120c'), 0.02, 1.48, 0.1);
  addCyl(grp, 0.02, 0.03, 0.16, brass(), 0, 0.85, 0.08, 8);
  g.add(grp);
}

function painting(g, x, y, z, rotY, w, h, bg, fg) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, w + 0.04, h + 0.04, 0.03, woodDark(), 0, 0, 0);
  addBox(grp, w, h, 0.02, toon('#eadcc8'), 0, 0, 0.018);
  addBox(grp, w * 0.92, h * 0.55, 0.008, toon(bg), 0, h * 0.12, 0.028);
  addBox(grp, w * 0.5, h * 0.28, 0.01, toon(fg), -w * 0.12, -h * 0.18, 0.03);
  g.add(grp);
}

function chest(g, x, z, rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  addBox(grp, 0.95, 0.62, 0.48, woodDark(), 0, 0.31, 0);
  addBox(grp, 0.97, 0.05, 0.5, woodMid(), 0, 0.64, 0);
  for (let i = 0; i < 2; i++) {
    const y = 0.18 + i * 0.28;
    addBox(grp, 0.9, 0.22, 0.02, wood(), 0, y, 0.25);
    addCyl(grp, 0.02, 0.02, 0.03, brass(), 0, y, 0.27, 8);
  }
  g.add(grp);
}

function fillBay(g, x, z, rotY, seed = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  // Open front shelves in front of the solid bookcase GLB
  addBox(grp, 0.95, 0.04, 0.32, woodMid(), 0, 0.42, 0.22);
  addBox(grp, 0.95, 0.04, 0.32, woodMid(), 0, 0.92, 0.22);
  addBox(grp, 0.95, 0.04, 0.32, woodMid(), 0, 1.42, 0.22);
  const items = [
    [0, 1.42, -0.18, 'clock', 0.16],
    [-0.28, 1.42, 0.12, 'jar', 0],
    [0.26, 1.42, 0.2, 'vase', 0],
    [-0.22, 0.92, 0.05, 'bowl', 0],
    [0.05, 0.92, 0.15, 'jar', 1],
    [0.28, 0.92, 0.0, 'plate', 0],
    [-0.25, 0.42, 0.1, 'vase', 2],
    [0.0, 0.42, 0.2, 'bowl', 1],
    [0.26, 0.42, 0.05, 'vase', 3],
  ];
  for (let i = 0; i < items.length; i++) {
    const [lx, y, typOff, typ, extra] = items[i];
    const col = glaze[(seed + i) % glaze.length];
    const porc = porcelain[(seed + i) % porcelain.length];
    const zz = 0.28;
    if (typ === 'clock') clock(grp, lx, y, zz, 0, extra || 0.16);
    else if (typ === 'jar') gingerJar(grp, lx, y, zz, 0.24 + (i % 2) * 0.04, 0.07, i % 2 ? col : porc);
    else if (typ === 'bowl') bowl(grp, lx, y, zz, 0.09, i % 2 ? col : porc);
    else if (typ === 'plate') plate(grp, lx, y, zz, 0.2, 0.09, porc);
    else vase(grp, lx, y, zz, 0.22 + (i % 3) * 0.04, 0.06, col);
  }
  g.add(grp);
}

function cabinetDress(g) {
  fillBay(g, -2.4, -3.55, 0, 0);
  fillBay(g, -0.7, -3.55, 0, 2);
  fillBay(g, -4.95, -1.15, Math.PI / 2, 4);
  // Right vitrine front
  gingerJar(g, 4.35, 1.05, 0.35, 0.24, 0.07, '#6a1c28');
  vase(g, 4.35, 1.05, 0.7, 0.2, 0.06, '#2a5a4a');
  clock(g, 4.35, 1.55, 0.55, -Math.PI / 2, 0.14);
  bowl(g, 4.35, 0.55, 0.45, 0.09, '#f4efe4');
  plate(g, 4.35, 0.55, 0.75, -Math.PI / 2, 0.09, '#e8dcc8');
}

function jewelerTray(g, layout) {
  const c = layout.anchors.counter;
  addBox(g, c.w, c.h - 0.08, c.d, woodDark(), c.x, (c.h - 0.08) / 2, c.z);
  addBox(g, c.w + 0.06, 0.06, c.d + 0.06, woodMid(), c.x, c.h - 0.02, c.z);
  addBox(g, 0.42, 0.03, 0.28, toon('#3a2218'), c.x + 0.55, c.h + 0.02, c.z + 0.05);
  addBox(g, 0.38, 0.01, 0.24, toon('#1a3a28'), c.x + 0.55, c.h + 0.04, c.z + 0.05);
  const gems = ['#c6a15a', '#c8d8e8', '#c43a2a', '#2a6a8a', '#e8e4dc'];
  for (let i = 0; i < 5; i++) {
    addCyl(g, 0.018, 0.02, 0.012, toon(gems[i]), c.x + 0.4 + (i % 3) * 0.1, c.h + 0.055, c.z + (i < 3 ? 0.0 : 0.1), 8);
  }
  addBox(g, 0.16, 0.04, 0.1, brass(), c.x + 0.15, c.h + 0.03, c.z + 0.15);
  gingerJar(g, c.x + 0.85, c.h, c.z - 0.1, 0.2, 0.055, '#6a1c28');
  // Close-counter dressing so it is not a dim empty stretch
  clock(g, c.x - 0.15, c.h, c.z + 0.05, 0, 0.1);
  addBox(g, 0.2, 0.03, 0.14, woodDark(), c.x - 0.55, c.h + 0.02, c.z + 0.1);
  addBox(g, 0.18, 0.02, 0.12, toon('#eadcc8'), c.x - 0.55, c.h + 0.05, c.z + 0.1);
  addCyl(g, 0.025, 0.03, 0.1, brass(), c.x - 0.85, c.h + 0.05, c.z, 10);
  addCyl(g, 0.04, 0.02, 0.02, brass(), c.x - 0.85, c.h + 0.12, c.z, 10);
  painting(g, c.x + 0.25, c.h + 0.22, c.z - 0.15, 0.35, 0.22, 0.28, '#1a3a6a', '#e8dcc8');
  bowl(g, c.x + 0.05, c.h, c.z - 0.18, 0.07, '#2a5a4a');
}

function hangingPaintings(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  painting(g, 1.15, 1.85, -D / 2 + 0.08, 0, 0.7, 0.9, '#6a1c28', '#c6a15a');
  painting(g, 2.15, 1.95, -D / 2 + 0.08, 0, 0.5, 0.7, '#1a3a6a', '#e8dcc8');
  painting(g, 1.65, 1.35, -D / 2 + 0.08, 0, 0.4, 0.5, '#2a5a4a', '#f0e6b0');
  painting(g, 0.55, 1.55, -D / 2 + 0.08, 0, 0.35, 0.48, '#c4783a', '#1a120c');
  // Stacked framed work near the easel
  painting(g, 3.15, 0.55, 2.15, 0.45, 0.55, 0.7, '#3a2a28', '#c4783a');
  painting(g, 3.35, 0.48, 2.35, 0.55, 0.45, 0.6, '#eadcc8', '#6a1c28');
  painting(g, 3.5, 0.4, 2.52, 0.65, 0.4, 0.52, '#1a3a6a', '#f4efe4');
  painting(g, 3.22, 0.62, 2.05, 0.4, 0.38, 0.48, '#2a5a4a', '#c6a15a');
  painting(g, -W / 2 + 0.08, 1.95, 2.25, Math.PI / 2, 0.65, 0.8, '#c4783a', '#1a120c');
  painting(g, -W / 2 + 0.08, 1.75, 2.95, Math.PI / 2, 0.45, 0.55, '#1a3a6a', '#f4efe4');
  painting(g, -W / 2 + 0.08, 1.35, 2.55, Math.PI / 2, 0.35, 0.42, '#6a1c28', '#e8dcc8');
}

function plinthObject(g, layout) {
  const p = layout.instances.find((i) => i.id === 'feature_plinth');
  gingerJar(g, p.position[0], 0.92, p.position[2], 0.34, 0.1, '#2a5a4a');
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#b08958', '#966c3e');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 5 });
  const { width: W, depth: D } = layout.meta.room;
  addBox(g, W - 0.2, 1.05, 0.05, wood(), 0, 0.53, -D / 2 + 0.1);
  addWindowBay(g, layout, 'z+', 0.98, 2.35, 2.4, 1.4, { mullions: 3, outside: '#4a3428' });
  addWindowBay(g, layout, 'x+', 0.98, 2.3, -2.4, 2.2, { mullions: 3, outside: '#4a3428' });
  addDoor(g, layout, 'z+', -3.85, { color: '#3a2218' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  cabinetDress(g);
  jewelerTray(g, layout);
  hangingPaintings(g, layout);
  plinthObject(g, layout);
  chest(g, -3.65, 0.45, 0.35);
  chest(g, 1.55, -2.85, 0.1);
  longcaseClock(g, -3.85, -2.55, 0.4);
  const rug = addBox(g, 2.2, 0.02, 2.0, toon('#6a1c18'), -2.15, 0.015, 1.55);
  noShadow(rug); rug.userData.receiveShadow = true;
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'ready — antiques · T toon · U unlit · 1 2 3 cameras' });
