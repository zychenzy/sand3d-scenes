import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat, canvasTexture,
} from './scene_lib.js';

const wood = () => toon('#4a3a32');
const woodDark = () => toon('#2a221c');
const steel = () => toon('#8a9098');
const glass = () => toon('#c5e2ee', { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });

const COVER = [
  ['#c43a2a', '#f0e6b0', 'NOVA'],
  ['#1a3a8a', '#f4efe4', 'PULSE'],
  ['#2a8a4a', '#f0f4e8', 'LEAF'],
  ['#6a1c6a', '#f0e0f4', 'HEX'],
  ['#e8a030', '#1a120c', 'ARC'],
  ['#1a1a16', '#f4c030', 'INK'],
  ['#3a6aaa', '#f4efe4', 'TIDAL'],
  ['#8a2a1a', '#f0d090', 'CRIMSON'],
];

function coverMat(i, w = 256, h = 384) {
  const [bg, fg, title] = COVER[i % COVER.length];
  return labelMat('', bg, fg, w, h, 48, {
    border: '#111118', borderWidth: 10, fontSize: 48, gap: 70,
    lines: [
      { text: title, size: 58, color: fg, weight: 800, dy: -40 },
      { text: '#' + String((i % 42) + 1).padStart(2, '0'), size: 40, color: fg },
      { text: 'COMIC', size: 28, color: fg, dy: 50 },
    ],
  });
}

function issue(g, x, y, z, rotY, i, w = 0.13, h = 0.2) {
  const m = addBox(g, w, h, 0.01, coverMat(i), x, y + h / 2, z);
  m.rotation.y = rotY;
  // Bag/board edge
  addBox(g, w + 0.01, h + 0.01, 0.004, toon('#e8e4dc'), x, y + h / 2, z - 0.004).rotation.y = rotY;
}

function spinnerRack(g, x, z, seed = 0) {
  addCyl(g, 0.06, 0.16, 0.08, steel(), x, 0.05, z, 12);
  addCyl(g, 0.03, 0.03, 1.55, steel(), x, 0.85, z, 8);
  for (let tier = 0; tier < 4; tier++) {
    const y = 0.35 + tier * 0.35;
    addCyl(g, 0.32, 0.32, 0.03, steel(), x, y, z, 16);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + tier * 0.2;
      const rx = x + Math.cos(a) * 0.28;
      const rz = z + Math.sin(a) * 0.28;
      issue(g, rx, y, rz, a + Math.PI / 2, seed + tier * 8 + i);
    }
  }
  addCyl(g, 0.08, 0.08, 0.04, toon('#c43a2a'), x, 1.62, z, 10);
}

function longBoxWall(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const z = -D / 2 + 0.42;
  // Two rows of long boxes along the back wall, leaving the aisle clear
  for (let row = 0; row < 2; row++) {
    const zz = z + row * 0.38;
    for (let i = 0; i < 8; i++) {
      const x = -4.55 + i * 0.72;
      addBox(g, 0.68, 0.38, 0.36, toon(i % 2 ? '#2a3a6a' : '#3a2a28'), x, 0.2, zz);
      addBox(g, 0.64, 0.04, 0.34, toon('#d8d0c4'), x, 0.4, zz);
      // Bagged issues standing in the box
      for (let k = 0; k < 6; k++) {
        issue(g, x - 0.22 + k * 0.08, 0.4, zz + 0.02, 0.08, i * 6 + k + row * 20, 0.12, 0.18);
      }
    }
  }
}

function newReleases(g, layout) {
  const { width: W } = layout.meta.room;
  const x = -W / 2 + 0.16;
  addBox(g, 0.08, 2.05, 3.6, woodDark(), x, 1.15, -0.15);
  addBox(g, 0.22, 0.12, 1.6, labelMat('NEW RELEASES', '#1a1a22', '#f0d040', 1024, 160, 72), x + 0.08, 2.25, -0.15);
  for (let col = 0; col < 5; col++) {
    for (let row = 0; row < 3; row++) {
      const z = -1.55 + col * 0.7;
      const y = 0.45 + row * 0.55;
      addBox(g, 0.04, 0.42, 0.28, coverMat(col * 3 + row + 2, 320, 480), x + 0.1, y + 0.21, z);
    }
  }
}

function glassCounter(g, layout) {
  const c = layout.anchors.counter;
  addBox(g, c.w, 0.12, c.d, woodDark(), c.x, 0.08, c.z);
  addBox(g, c.w, 0.08, c.d, wood(), c.x, c.h - 0.02, c.z);
  addBox(g, 0.06, c.h - 0.2, 0.06, woodDark(), c.x - c.w / 2 + 0.06, c.h / 2, c.z - c.d / 2 + 0.06);
  addBox(g, 0.06, c.h - 0.2, 0.06, woodDark(), c.x + c.w / 2 - 0.06, c.h / 2, c.z - c.d / 2 + 0.06);
  addBox(g, 0.06, c.h - 0.2, 0.06, woodDark(), c.x - c.w / 2 + 0.06, c.h / 2, c.z + c.d / 2 - 0.06);
  addBox(g, 0.06, c.h - 0.2, 0.06, woodDark(), c.x + c.w / 2 - 0.06, c.h / 2, c.z + c.d / 2 - 0.06);
  const pane = addBox(g, c.w - 0.08, c.h - 0.28, 0.02, glass(), c.x, c.h / 2, c.z + c.d / 2 - 0.02);
  addBox(g, c.w - 0.08, c.h - 0.28, 0.04, woodDark(), c.x, c.h / 2, c.z - c.d / 2 + 0.04);
  noShadow(pane); pane.renderOrder = 2;
  // Figurines inside / on the counter (keep register space at 2.55, 0.96, -0.85)
  const figColors = ['#c43a2a', '#2a6aaa', '#e8a030', '#2a8a4a', '#6a1c8a'];
  for (let i = 0; i < 5; i++) {
    const fx = c.x - 0.85 + i * 0.35;
    if (Math.abs(fx - 2.55) < 0.28) continue; // leave register
    addCyl(g, 0.04, 0.05, 0.08, toon('#1a1a16'), fx, c.h * 0.45, c.z, 8);
    addCyl(g, 0.035, 0.03, 0.1, toon(figColors[i]), fx, c.h * 0.45 + 0.09, c.z, 8);
    addCyl(g, 0.028, 0.03, 0.05, toon('#f0d0a0'), fx, c.h * 0.45 + 0.16, c.z, 8);
  }
  // A couple more on the glass top, away from register
  addCyl(g, 0.04, 0.035, 0.12, toon('#c43a2a'), c.x + 0.75, c.h + 0.08, c.z + 0.1, 8);
  addCyl(g, 0.03, 0.028, 0.05, toon('#f0d0a0'), c.x + 0.75, c.h + 0.16, c.z + 0.1, 8);
}

function pullBoxes(g, layout) {
  const c = layout.anchors.counter;
  // Behind the counter (more -Z than the staff stool)
  const z = c.z - 1.15;
  addBox(g, 2.35, 1.15, 0.42, woodDark(), c.x, 0.58, z);
  const names = ['LEE', 'SAM', 'RIO', 'KIM', 'AVA', 'MAX', 'JOY', 'BEN'];
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 2; row++) {
      const x = c.x - 0.85 + col * 0.55;
      const y = 0.28 + row * 0.5;
      addBox(g, 0.48, 0.42, 0.32, toon('#3a4a7a'), x, y, z + 0.08);
      addBox(g, 0.4, 0.08, 0.01, labelMat('HOLD  ' + names[col + row * 4], '#3a4a7a', '#f0e6b0', 512, 128, 56), x, y + 0.08, z + 0.25);
    }
  }
}

function posters(g, layout) {
  const { depth: D } = layout.meta.room;
  // Back-right and over the door wall
  const arts = [0, 2, 5, 1];
  for (let i = 0; i < 3; i++) {
    addBox(g, 0.7, 1.0, 0.03, coverMat(arts[i], 384, 512), -2.2 + i * 1.15, 2.15, -D / 2 + 0.08);
  }
  addBox(g, 2.4, 0.36, 0.05, woodDark(), 0.15, 2.85, -D / 2 + 0.08);
  addBox(g, 2.28, 0.28, 0.02, labelMat('COMICS & GRAPHIC NOVELS', '#1a1a22', '#f0d040', 1400, 200, 72), 0.15, 2.85, -D / 2 + 0.12);
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#6a5a4a', '#58483a');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 5 });
  addWindowBay(g, layout, 'z+', 0.98, 2.35, -3.6, -1.2, { mullions: 3, outside: '#1a1c28' });
  addWindowBay(g, layout, 'x-', 0.98, 2.3, 2.55, 1.4, { mullions: 2, outside: '#1a1c28' });
  addDoor(g, layout, 'z+', 3.85, { color: '#2a1c28' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  // Spinners sit in the mid floor but leave aisle x=-1.2..1.4 reasonably clear:
  // place one left of the aisle and one just right, not in the center path.
  spinnerRack(g, -2.55, 0.55, 0);
  spinnerRack(g, 2.05, 1.55, 17);
  longBoxWall(g, layout);
  newReleases(g, layout);
  glassCounter(g, layout);
  pullBoxes(g, layout);
  posters(g, layout);
  const mat = addBox(g, 2.4, 0.02, 5.2, toon('#3a3a48'), 0.1, 0.015, 0.15);
  noShadow(mat); mat.userData.receiveShadow = true;
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'ready — comics · T toon · U unlit · 1 2 3 cameras' });
