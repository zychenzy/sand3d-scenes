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

function clock(g, x, y, z, rotY = 0, r = 0.1) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addCyl(grp, r, r, 0.04, woodDark(), 0, r, 0, 16);
  addCyl(grp, r * 0.82, r * 0.82, 0.02, toon('#f4efe4'), 0, r, 0.018, 16);
  addBox(grp, 0.008, r * 0.5, 0.008, toon('#1a120c'), 0, r + r * 0.2, 0.03);
  addBox(grp, r * 0.35, 0.006, 0.008, toon('#1a120c'), r * 0.12, r, 0.03);
  addCyl(grp, 0.01, 0.01, 0.02, brass(), 0, r, 0.03, 8);
  g.add(grp);
}

function painting(g, x, y, z, rotY, w, h, bg, fg) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, w + 0.04, h + 0.04, 0.03, woodDark(), 0, 0, 0);
  addBox(grp, w, h, 0.02, labelMat('', bg, fg, 512, 640, 48, {
    lines: [
      { text: ' ', size: 10 },
    ],
  }), 0, 0, 0.018);
  // Color-field blocks painted as solid meshes so they read in toon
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

function cabinetDress(g) {
  // Porcelain and clocks staged just in front of the bookcase glass/shelves
  const back = [
    [-2.4, -3.55], [-0.7, -3.55],
  ];
  back.forEach(([x, z], bi) => {
    for (let i = 0; i < 3; i++) {
      vase(g, x - 0.28 + i * 0.28, 1.05, z + 0.28, 0.28 + (i % 2) * 0.08, 0.07, glaze[(bi + i) % glaze.length]);
    }
    clock(g, x, 1.65, z + 0.28, 0, 0.14);
    vase(g, x + 0.15, 0.48, z + 0.28, 0.26, 0.08, porcelain[bi]);
    vase(g, x - 0.2, 0.48, z + 0.3, 0.22, 0.07, glaze[(bi + 2) % glaze.length]);
  });
  // Left case
  for (let i = 0; i < 3; i++) {
    vase(g, -4.9, 0.7 + i * 0.55, -1.45 + (i % 2) * 0.3, 0.18, 0.05, glaze[i + 1]);
  }
  clock(g, -4.9, 1.85, -1.15, Math.PI / 2, 0.1);
  // Right vitrine front
  vase(g, 4.45, 1.05, 0.4, 0.22, 0.06, '#6a1c28');
  vase(g, 4.45, 1.05, 0.7, 0.16, 0.05, '#2a5a4a');
  clock(g, 4.45, 1.55, 0.55, -Math.PI / 2, 0.08);
}

function jewelerTray(g, layout) {
  const c = layout.anchors.counter;
  addBox(g, c.w, c.h - 0.08, c.d, woodDark(), c.x, (c.h - 0.08) / 2, c.z);
  addBox(g, c.w + 0.06, 0.06, c.d + 0.06, woodMid(), c.x, c.h - 0.02, c.z);
  // Tray, leave space for register at 2.55, 0.94, -1.35
  addBox(g, 0.42, 0.03, 0.28, toon('#3a2218'), c.x + 0.55, c.h + 0.02, c.z + 0.05);
  addBox(g, 0.38, 0.01, 0.24, toon('#1a3a28'), c.x + 0.55, c.h + 0.04, c.z + 0.05);
  const gems = ['#c6a15a', '#c8d8e8', '#c43a2a', '#2a6a8a', '#e8e4dc'];
  for (let i = 0; i < 5; i++) {
    addCyl(g, 0.018, 0.02, 0.012, toon(gems[i]), c.x + 0.4 + (i % 3) * 0.1, c.h + 0.055, c.z + (i < 3 ? 0.0 : 0.1), 8);
  }
  addBox(g, 0.16, 0.04, 0.1, brass(), c.x + 0.15, c.h + 0.03, c.z + 0.15);
  vase(g, c.x + 0.85, c.h, c.z - 0.1, 0.2, 0.05, '#6a1c28');
}

function hangingPaintings(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  painting(g, 1.15, 1.85, -D / 2 + 0.08, 0, 0.7, 0.9, '#6a1c28', '#c6a15a');
  painting(g, 2.15, 1.95, -D / 2 + 0.08, 0, 0.5, 0.7, '#1a3a6a', '#e8dcc8');
  painting(g, 1.65, 1.35, -D / 2 + 0.08, 0, 0.4, 0.5, '#2a5a4a', '#f0e6b0');
  // Stack leaning near the easel
  painting(g, 3.15, 0.55, 2.15, 0.45, 0.55, 0.7, '#3a2a28', '#c4783a');
  painting(g, 3.35, 0.48, 2.35, 0.55, 0.45, 0.6, '#eadcc8', '#6a1c28');
  // Left wall above sofa
  painting(g, -W / 2 + 0.08, 1.95, 2.25, Math.PI / 2, 0.65, 0.8, '#c4783a', '#1a120c');
  painting(g, -W / 2 + 0.08, 1.75, 2.95, Math.PI / 2, 0.45, 0.55, '#1a3a6a', '#f4efe4');
}

function plinthObject(g, layout) {
  const p = layout.instances.find((i) => i.id === 'feature_plinth');
  vase(g, p.position[0], 0.92, p.position[2], 0.32, 0.08, '#2a5a4a');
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
  const rug = addBox(g, 2.2, 0.02, 2.0, toon('#6a1c18'), -2.15, 0.015, 1.55);
  noShadow(rug); rug.userData.receiveShadow = true;
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'ready — antiques · T toon · U unlit · 1 2 3 cameras' });
