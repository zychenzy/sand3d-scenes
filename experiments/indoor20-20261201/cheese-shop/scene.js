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

function glassPane(opts = {}) {
  return toon('#d7eef6', {
    transparent: true,
    opacity: opts.opacity ?? 0.22,
    side: THREE.DoubleSide,
    emissive: '#f7fbfe',
    emissiveIntensity: opts.emissiveIntensity ?? 0.45,
    depthWrite: false,
  });
}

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

function shelfTag(g, x, y, z, text) {
  const mat = labelMat(text, '#f4efe4', '#1a120c', 512, 128, 52);
  const lab = addBox(g, 0.36, 0.055, 0.006, mat, x, y, z);
  lab.castShadow = false;
  return lab;
}

function cheeseWall(g, layout) {
  const { depth: D } = layout.meta.room;
  const zBack = -D / 2 + 0.07;
  const wallW = 8.6;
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
        const r = 0.20 + (c % 3) * 0.025;
        const h = 0.1 + (c % 2) * 0.04;
        wheel(g, x, y, z, r, h, rind, wax);
        if (c % 2 === 0) {
          wheel(g, x, y + h, z, r * 0.9, h * 0.82, RINDS[(c + 5) % RINDS.length], WAX[(c + 2) % WAX.length]);
        }
        if (c % 3 === 1) {
          wedge(g, x + 0.22, y, z + 0.06, 0.4 + c * 0.08, RINDS[(c + 2) % RINDS.length], 0.11, 0.08);
        }
      } else {
        wedge(g, x - 0.14, y, z + 0.05, 0.25 + c * 0.12, rind, 0.14, 0.1);
        wedge(g, x + 0.02, y, z + 0.02, -0.55, RINDS[(c + 4) % RINDS.length], 0.12, 0.09);
        wedge(g, x + 0.16, y, z + 0.06, 0.85, RINDS[(c + 6) % RINDS.length], 0.11, 0.08);
        if (c % 2 === 0) {
          addCyl(g, 0.035, 0.04, 0.06, toon(WAX[(c + 1) % WAX.length]), x - 0.02, y + 0.04, z + 0.14, 8);
        }
      }
      if ((c + row) % 2 === 0) {
        shelfTag(g, x, y + 0.04, z + 0.23, labels[(c + row) % labels.length]);
      }
    }
  }
}

function cuttingCounter(g, layout) {
  const c = layout.anchors.counter;
  addBox(g, c.w, c.h - 0.08, c.d, woodDark(), c.x, (c.h - 0.08) / 2, c.z);
  addBox(g, c.w + 0.08, 0.07, c.d + 0.08, marble(), c.x, c.h - 0.02, c.z);
  addBox(g, 0.42, 0.02, 0.28, woodMid(), c.x - 0.85, c.h + 0.02, c.z + 0.05);
  addBox(g, 0.36, 0.08, 0.01, steel(), c.x - 0.85, c.h + 0.07, c.z + 0.05);
  addCyl(g, 0.006, 0.006, 0.28, steel(), c.x - 0.85, c.h + 0.07, c.z + 0.05, 6);
  addBox(g, 0.22, 0.01, 0.03, steel(), c.x - 0.35, c.h + 0.015, c.z + 0.12);
  addBox(g, 0.08, 0.016, 0.025, woodDark(), c.x - 0.22, c.h + 0.015, c.z + 0.12);
  addCyl(g, 0.1, 0.12, 0.04, steel(), c.x + 0.95, c.h + 0.03, c.z, 14);
  addBox(g, 0.12, 0.1, 0.08, toon('#1a1c1e'), c.x + 0.95, c.h + 0.1, c.z - 0.02);
  addBox(g, 0.1, 0.04, 0.01, labelMat('0.00', '#1a1c1e', '#c8f090', 256, 96, 72), c.x + 0.95, c.h + 0.12, c.z + 0.03);
  addBox(g, 0.5, 0.025, 0.22, woodMid(), c.x + 0.15, c.h + 0.02, c.z + 0.1);
  wedge(g, c.x + 0.0, c.h + 0.03, c.z + 0.08, 0.4, '#e8c878', 0.09, 0.07);
  wedge(g, c.x + 0.16, c.h + 0.03, c.z + 0.12, -0.5, '#c4783a', 0.08, 0.065);
  wedge(g, c.x + 0.3, c.h + 0.03, c.z + 0.06, 0.9, '#d8efe8', 0.085, 0.07);
  addCyl(g, 0.03, 0.03, 0.035, toon('#c45a3a'), c.x + 0.1, c.h + 0.05, c.z + 0.16, 8);
  wheel(g, c.x - 1.45, c.h, c.z, 0.22, 0.11, '#e8c878', '#c43a2a');
  wheel(g, c.x + 1.45, c.h, c.z, 0.2, 0.1, '#f0efe4', '#2a4a8a');
  wedge(g, c.x - 1.15, c.h, c.z + 0.1, 0.6, '#c4783a', 0.12, 0.08);
  // Extra tasting bits so the close counter is not a bare slab
  addCyl(g, 0.045, 0.05, 0.07, toon('#f4efe4'), c.x + 0.45, c.h + 0.045, c.z - 0.18, 10);
  addCyl(g, 0.03, 0.03, 0.02, toon('#c43a2a'), c.x + 0.45, c.h + 0.085, c.z - 0.18, 8);
  addBox(g, 0.16, 0.02, 0.12, woodDark(), c.x - 0.55, c.h + 0.02, c.z - 0.15);
  wedge(g, c.x - 0.55, c.h + 0.03, c.z - 0.15, 0.2, '#f0d8a0', 0.07, 0.05);
}

function fridgeCase(g, layout) {
  const f = layout.anchors.fridge;
  // Closed refrigerated case: steel carcass, framed glass doors with a light
  // emissive tint so toon glass does not collapse to a grey slab.
  addBox(g, 1.18, 0.08, 0.84, steel(), f.x, 0.06, f.z);
  addBox(g, 1.18, 0.1, 0.84, toon('#1a3a5a'), f.x, 1.72, f.z);
  addBox(g, 0.08, 1.58, 0.84, steel(), f.x + 0.55, 0.87, f.z);
  // Front posts only — do not put a solid -X slab across the opening
  addBox(g, 0.06, 1.58, 0.06, steel(), f.x - 0.55, 0.87, f.z - 0.38);
  addBox(g, 0.06, 1.58, 0.06, steel(), f.x - 0.55, 0.87, f.z + 0.38);
  // Solid back (-Z). +Z side is framed glass so the corner shot can see the wheels.
  addBox(g, 1.1, 1.55, 0.06, toon('#d0e4f0'), f.x, 0.85, f.z - 0.38);
  addBox(g, 1.12, 0.05, 0.05, steel(), f.x, 0.14, f.z + 0.38);
  addBox(g, 1.12, 0.05, 0.05, steel(), f.x, 1.58, f.z + 0.38);
  addBox(g, 0.05, 1.5, 0.05, steel(), f.x - 0.54, 0.86, f.z + 0.38);
  addBox(g, 0.05, 1.5, 0.05, steel(), f.x + 0.54, 0.86, f.z + 0.38);
  const sidePane = addBox(g, 1.02, 1.4, 0.012, glassPane({ opacity: 0.14, emissiveIntensity: 0.6 }), f.x, 0.86, f.z + 0.4);
  noShadow(sidePane);
  sidePane.renderOrder = 2;
  // Interior light strip
  const strip = addBox(g, 1.0, 0.03, 0.04, toon('#f4fbff', { emissive: '#e8f4ff', emissiveIntensity: 0.85 }), f.x, 1.62, f.z - 0.2);
  noShadow(strip);
  for (let i = 0; i < 3; i++) {
    const y = 0.22 + i * 0.5;
    addBox(g, 1.0, 0.03, 0.7, toon('#e8eef2'), f.x, y, f.z);
    wheel(g, f.x - 0.22, y, f.z, 0.18, 0.1, RINDS[i], WAX[i]);
    wheel(g, f.x + 0.18, y, f.z, 0.16, 0.09, RINDS[i + 3], WAX[i + 1]);
  }
  // Framed glass doors hinged open toward the aisle so the wheels stay visible
  // and the panes are not a front-on grey slab in toon.
  const doorSpecs = [
    { hingeZ: f.z - 0.4, swing: 1.55 },
    { hingeZ: f.z + 0.4, swing: -1.55 },
  ];
  for (const d of doorSpecs) {
    const door = new THREE.Group();
    door.position.set(f.x - 0.56, 0, d.hingeZ);
    door.rotation.y = d.swing;
    const side = d.swing > 0 ? 0.2 : -0.2;
    addBox(door, 0.03, 1.52, 0.04, steel(), 0, 0.86, 0);
    addBox(door, 0.03, 1.52, 0.04, steel(), 0, 0.86, side * 2);
    addBox(door, 0.03, 0.04, 0.4, steel(), 0, 0.12, side);
    addBox(door, 0.03, 0.04, 0.4, steel(), 0, 1.6, side);
    const pane = addBox(door, 0.008, 1.36, 0.32, glassPane({ opacity: 0.12, emissiveIntensity: 0.6 }), 0.01, 0.86, side);
    noShadow(pane);
    pane.renderOrder = 2;
    addCyl(door, 0.012, 0.012, 0.2, steel(), -0.05, 0.95, side * 1.6, 8);
    g.add(door);
  }
  addBox(g, 0.04, 1.52, 0.04, steel(), f.x - 0.56, 0.86, f.z);
  addBox(g, 0.02, 0.09, 0.32, labelMat('FROID', '#1a3a5a', '#e8f0ff', 256, 96, 56), f.x - 0.58, 1.68, f.z);
}

function chalkBoard(g, layout) {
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
  addBox(g, 0.32, 0.07, 0.02, labelMat('COMTE  36M', '#f4efe4', '#1a120c', 512, 128, 56), p.position[0], 1.28, p.position[2] + 0.32);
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
