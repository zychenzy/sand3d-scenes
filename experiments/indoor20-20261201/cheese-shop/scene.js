import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat,
} from './scene_lib.js';

const wood = () => toon('#6a4530');
const woodDark = () => toon('#3e2a1e');
const woodMid = () => toon('#8a5a3a');
const marble = () => toon('#e8e4dc');
const brass = () => toon('#c6a15a');
const steel = () => toon('#9aa4ac');

const RINDS = ['#e8c878', '#f0d8a0', '#c4783a', '#d8efe8', '#f4e8c4', '#c45a3a', '#e8b060', '#f0efe4'];
const WAX = ['#c43a2a', '#2a4a8a', '#e8c030', '#1a1a16', '#f4efe4'];

function wheel(g, x, y, z, r = 0.26, h = 0.12, color, wax) {
  addCyl(g, r, r, h, toon(color), x, y + h / 2, z, 22);
  addCyl(g, r + 0.01, r + 0.01, 0.024, toon(wax || color), x, y + h - 0.006, z, 22);
  addCyl(g, r * 0.22, r * 0.22, 0.01, toon('#f4efe4'), x, y + h + 0.006, z, 10);
}

function wedge(g, x, y, z, rotY, color, r = 0.14, h = 0.1) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18, 1, false, 0, 1.35), toon(color));
  m.position.y = h / 2;
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
  g.add(grp);
}

function cheeseWall(g, layout) {
  const { depth: D } = layout.meta.room;
  const zBack = -D / 2 + 0.07;
  const wallW = 8.6;
  // Open rack: back panel + sides + shelves. Not a solid carcass that swallows the wheels.
  addBox(g, wallW + 0.2, 2.28, 0.06, toon('#6a4530'), 0, 1.18, zBack);
  addBox(g, 0.08, 2.28, 0.5, woodDark(), -wallW / 2 - 0.04, 1.18, zBack + 0.22);
  addBox(g, 0.08, 2.28, 0.5, woodDark(), wallW / 2 + 0.04, 1.18, zBack + 0.22);
  addBox(g, wallW + 0.24, 0.08, 0.52, wood(), 0, 2.34, zBack + 0.22);
  const labels = ['COMTE', 'BRIE', 'GOUDA', 'CHEDDAR', 'ROQUEFORT', 'REBLOCHON', 'GRUYERE', 'STILTON'];
  for (let row = 0; row < 4; row++) {
    const y = 0.22 + row * 0.54;
    addBox(g, wallW, 0.05, 0.48, woodMid(), 0, y, zBack + 0.22);
    const cols = 8;
    for (let c = 0; c < cols; c++) {
      const x = -wallW / 2 + 0.55 + c * ((wallW - 1.1) / (cols - 1));
      const rind = RINDS[(c + row * 3) % RINDS.length];
      const wax = WAX[(c + row) % WAX.length];
      const z = zBack + 0.26;
      if (row % 2 === 0) {
        const r = 0.22 + (c % 3) * 0.03;
        const h = 0.1 + (c % 2) * 0.04;
        wheel(g, x, y, z, r, h, rind, wax);
        if (c % 3 === 0) wheel(g, x, y + h, z, r * 0.92, h * 0.85, RINDS[(c + 5) % RINDS.length], WAX[(c + 2) % WAX.length]);
      } else {
        wedge(g, x - 0.1, y, z + 0.04, 0.35 + c * 0.1, rind, 0.15, 0.1);
        wedge(g, x + 0.12, y, z, -0.45, RINDS[(c + 4) % RINDS.length], 0.13, 0.09);
      }
      if ((c + row) % 2 === 0) {
        const lab = addBox(g, 0.2, 0.035, 0.004, labelMat(labels[(c + row) % labels.length], '#f4efe4', '#1a120c', 256, 80, 56), x, y + 0.035, z + 0.22);
        lab.castShadow = false;
      }
    }
  }
}

function cuttingCounter(g, layout) {
  const c = layout.anchors.counter;
  addBox(g, c.w, c.h - 0.08, c.d, woodDark(), c.x, (c.h - 0.08) / 2, c.z);
  addBox(g, c.w + 0.08, 0.07, c.d + 0.08, marble(), c.x, c.h - 0.02, c.z);
  // Wire cutter
  addBox(g, 0.42, 0.02, 0.28, woodMid(), c.x - 0.85, c.h + 0.02, c.z + 0.05);
  addBox(g, 0.36, 0.08, 0.01, steel(), c.x - 0.85, c.h + 0.07, c.z + 0.05);
  addCyl(g, 0.006, 0.006, 0.28, steel(), c.x - 0.85, c.h + 0.07, c.z + 0.05, 6);
  // Knife
  addBox(g, 0.22, 0.01, 0.03, steel(), c.x - 0.35, c.h + 0.015, c.z + 0.12);
  addBox(g, 0.08, 0.016, 0.025, woodDark(), c.x - 0.22, c.h + 0.015, c.z + 0.12);
  // Scale
  addCyl(g, 0.1, 0.12, 0.04, steel(), c.x + 0.95, c.h + 0.03, c.z, 14);
  addBox(g, 0.12, 0.1, 0.08, toon('#1a1c1e'), c.x + 0.95, c.h + 0.1, c.z - 0.02);
  addBox(g, 0.1, 0.04, 0.01, labelMat('0.00', '#1a1c1e', '#c8f090', 256, 96, 72), c.x + 0.95, c.h + 0.12, c.z + 0.03);
  // Tasting board with standing wedges
  addBox(g, 0.5, 0.025, 0.22, woodMid(), c.x + 0.15, c.h + 0.02, c.z + 0.1);
  wedge(g, c.x + 0.0, c.h + 0.03, c.z + 0.08, 0.4, '#e8c878', 0.09, 0.07);
  wedge(g, c.x + 0.16, c.h + 0.03, c.z + 0.12, -0.5, '#c4783a', 0.08, 0.065);
  wedge(g, c.x + 0.3, c.h + 0.03, c.z + 0.06, 0.9, '#d8efe8', 0.085, 0.07);
  addCyl(g, 0.03, 0.03, 0.035, toon('#c45a3a'), c.x + 0.1, c.h + 0.05, c.z + 0.16, 8);
  // Hero wheels on the counter ends so default/close cannot miss them
  wheel(g, c.x - 1.45, c.h, c.z, 0.22, 0.11, '#e8c878', '#c43a2a');
  wheel(g, c.x + 1.45, c.h, c.z, 0.2, 0.1, '#f0efe4', '#2a4a8a');
  wedge(g, c.x - 1.15, c.h, c.z + 0.1, 0.6, '#c4783a', 0.12, 0.08);
}

function fridgeCase(g, layout) {
  const f = layout.anchors.fridge;
  // Open refrigerated case — glass doors read as solid grey in toon, so leave the front open.
  addBox(g, 0.08, 1.7, 0.8, steel(), f.x + 0.5, 0.85, f.z);
  addBox(g, 1.15, 0.08, 0.8, steel(), f.x, 0.06, f.z);
  addBox(g, 1.15, 0.08, 0.8, toon('#1a3a5a'), f.x, 1.7, f.z);
  addBox(g, 1.1, 1.55, 0.06, toon('#c5d8e4'), f.x, 0.85, f.z + 0.38);
  addBox(g, 1.1, 1.55, 0.06, toon('#c5d8e4'), f.x, 0.85, f.z - 0.38);
  addBox(g, 0.06, 1.55, 0.8, toon('#d0e4f0'), f.x + 0.54, 0.85, f.z);
  addBox(g, 0.04, 1.55, 0.04, steel(), f.x - 0.55, 0.85, f.z - 0.38);
  addBox(g, 0.04, 1.55, 0.04, steel(), f.x - 0.55, 0.85, f.z + 0.38);
  addCyl(g, 0.02, 0.02, 1.15, steel(), f.x, 1.62, f.z - 0.38, 8);
  for (let i = 0; i < 3; i++) {
    const y = 0.22 + i * 0.5;
    addBox(g, 1.0, 0.03, 0.7, toon('#e8eef2'), f.x, y, f.z);
    wheel(g, f.x - 0.22, y, f.z, 0.18, 0.1, RINDS[i], WAX[i]);
    wheel(g, f.x + 0.18, y, f.z, 0.16, 0.09, RINDS[i + 3], WAX[i + 1]);
  }
  addBox(g, 0.28, 0.09, 0.02, labelMat('FROID', '#1a3a5a', '#e8f0ff', 256, 96, 56), f.x - 0.58, 1.62, f.z);
}

function chalkBoard(g, layout) {
  // Wall-mounted menu, clear of the GLB easel chalkboard (moved in layout).
  const grp = new THREE.Group();
  grp.position.set(-5.22, 1.7, -0.15);
  grp.rotation.y = Math.PI / 2;
  addBox(grp, 1.7, 1.15, 0.07, woodDark(), 0, 0, 0);
  const mat = labelMat('', '#1c2418', '#f4e6b0', 1024, 768, 64, {
    align: 'left', padX: 48, fontSize: 52, gap: 70, border: '#c6a15a', borderWidth: 12,
    lines: [
      { text: 'FROMAGERIE', size: 72, color: '#f4e6b0', weight: 800 },
      { text: 'AFFINAGE', size: 58, color: '#e8c86a', weight: 800 },
      { text: 'COMTE   24 MOIS', size: 44, color: '#f6f0dc' },
      { text: 'BRIE DE MEAUX', size: 44, color: '#f6f0dc' },
      { text: 'GOUDA   NOIX', size: 44, color: '#f6f0dc' },
      { text: 'ROQUEFORT', size: 44, color: '#f6f0dc' },
    ],
  });
  const face = addBox(grp, 1.58, 1.05, 0.02, mat, 0, 0, 0.045);
  face.castShadow = false;
  g.add(grp);
}

function featureWheel(g, layout) {
  const p = layout.instances.find((i) => i.id === 'feature_plinth');
  wheel(g, p.position[0], 0.92, p.position[2], 0.32, 0.16, '#e8c878', '#c43a2a');
  wheel(g, p.position[0], 0.92 + 0.16, p.position[2], 0.28, 0.13, '#f0d8a0', '#e8c030');
  addBox(g, 0.28, 0.07, 0.02, labelMat('COMTE  36M', '#f4efe4', '#1a120c', 320, 96, 56), p.position[0], 1.28, p.position[2] + 0.32);
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#d2b48a', '#c09a6a');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 5 });
  const { width: W, depth: D } = layout.meta.room;
  addBox(g, W - 0.2, 0.95, 0.05, wood(), 0, 0.48, -D / 2 + 0.1);
  addBox(g, 0.05, 0.95, D - 0.2, wood(), -W / 2 + 0.1, 0.48, 0);
  addWindowBay(g, layout, 'x+', 0.98, 2.4, 1.5, 3.45, { mullions: 3, outside: '#5a4a3c' });
  addWindowBay(g, layout, 'z+', 0.98, 2.35, -1.4, 1.4, { mullions: 3, outside: '#5a4a3c' });
  addDoor(g, layout, 'z+', 3.85, { color: '#5a3828' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  cheeseWall(g, layout);
  cuttingCounter(g, layout);
  fridgeCase(g, layout);
  chalkBoard(g, layout);
  featureWheel(g, layout);
  const rug = addBox(g, 4.2, 0.02, 2.4, toon('#7a3a30'), -0.2, 0.015, 1.35);
  noShadow(rug); rug.userData.receiveShadow = true;
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'ready — fromagerie · T toon · U unlit · 1 2 3 cameras' });
