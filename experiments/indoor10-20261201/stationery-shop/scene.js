import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat,
} from './scene_lib.js';

const wood = () => toon('#6a4530');
const woodDark = () => toon('#3e2a1e');
const woodMid = () => toon('#8a5a3a');
const woodLight = () => toon('#c4a078');
const brass = () => toon('#c6a15a');
const paper = () => toon('#f4efe4');

const RAINBOW = [
  '#e85a4a', '#f07828', '#f0b430', '#f4e060', '#8ad050',
  '#3cb878', '#2aa8c8', '#3a78e0', '#6a58d0', '#c04aa8',
  '#e878a0', '#f0b8a0', '#f8eed8', '#e0c890', '#c48a58', '#6a5a50',
];

function fountainPen(g, x, y, z, rotY, color, len = 0.16) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  grp.rotation.z = 0.08;
  addCyl(grp, 0.008, 0.009, len * 0.62, toon(color), 0, 0, 0, 8);
  addCyl(grp, 0.01, 0.01, len * 0.22, toon('#1a1612'), len * 0.28, 0, 0, 8);
  addCyl(grp, 0.006, 0.002, 0.028, brass(), -len * 0.38, 0, 0, 6);
  addCyl(grp, 0.01, 0.01, 0.008, brass(), -len * 0.18, 0, 0, 8);
  // lay the pen along X
  grp.rotation.z = Math.PI / 2;
  g.add(grp);
}

function nibTray(g, x, y, z, rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, 0.28, 0.02, 0.16, woodDark(), 0, 0, 0);
  addBox(grp, 0.26, 0.008, 0.14, toon('#e8dcc4'), 0, 0.014, 0);
  for (let i = 0; i < 4; i++) {
    const tx = -0.09 + i * 0.06;
    addBox(grp, 0.04, 0.008, 0.1, toon('#d0c4a8'), tx, 0.02, 0);
    addCyl(grp, 0.004, 0.002, 0.07, toon('#c5ccd3'), tx, 0.028, 0, 6);
  }
  g.add(grp);
}

function paperWall(g, layout) {
  const { depth: D } = layout.meta.room;
  const zBack = -D / 2 + 0.12;
  const cols = 16;
  const rows = 9;
  const cellW = 0.52;
  const cellH = 0.215;
  const depth = 0.28;
  const wallW = cols * cellW + 0.18;
  const wallH = rows * cellH + 0.22;
  const x0 = -wallW / 2;
  const y0 = 0.2;
  const zFront = zBack + depth;
  // Back panel and frame only — drawer faces sit in front of the carcass.
  addBox(g, wallW, wallH, 0.06, woodDark(), 0, y0 + wallH / 2, zBack);
  addBox(g, wallW + 0.12, 0.09, depth + 0.08, wood(), 0, y0 + wallH + 0.02, zBack + depth / 2);
  addBox(g, wallW + 0.12, 0.1, depth + 0.08, wood(), 0, y0 - 0.02, zBack + depth / 2);
  addBox(g, 0.08, wallH + 0.12, depth + 0.08, wood(), -wallW / 2, y0 + wallH / 2, zBack + depth / 2);
  addBox(g, 0.08, wallH + 0.12, depth + 0.08, wood(), wallW / 2, y0 + wallH / 2, zBack + depth / 2);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + 0.1 + cellW * (c + 0.5);
      const y = y0 + 0.08 + cellH * (r + 0.5);
      const hue = RAINBOW[c % RAINBOW.length];
      const shade = r % 2 === 0 ? hue : toonMix(hue, '#ffffff', 0.18);
      const open = (r + c * 3) % 9 === 0;
      const faceZ = open ? zFront + 0.11 : zFront + 0.02;
      addBox(g, cellW - 0.05, cellH - 0.035, 0.045, toon(shade), x, y, faceZ);
      addCyl(g, 0.012, 0.012, 0.03, brass(), x, y, faceZ + 0.03, 8);
      if (open) {
        addBox(g, cellW - 0.12, 0.02, 0.12, toon(shade), x, y - 0.02, zFront + 0.18);
        addBox(g, cellW - 0.16, 0.012, 0.1, paper(), x, y + 0.01, zFront + 0.22);
      } else if ((r * 5 + c) % 11 === 0) {
        const env = addBox(g, 0.15, 0.01, 0.1, toon('#f0e6d2'), x + 0.05, y + 0.03, zFront + 0.08);
        env.rotation.y = 0.15;
      }
    }
  }
}

function toonMix(hex, other, t) {
  const a = new THREE.Color(hex);
  a.lerp(new THREE.Color(other), t);
  return `#${a.getHexString()}`;
}

function inkBottle(g, x, y, z, color, label) {
  addCyl(g, 0.05, 0.058, 0.13, toon(color, { transparent: true, opacity: 0.86 }), x, y + 0.07, z, 12);
  addCyl(g, 0.028, 0.028, 0.04, toon('#2a2018'), x, y + 0.15, z, 10);
  addCyl(g, 0.03, 0.03, 0.02, brass(), x, y + 0.18, z, 10);
  const tag = addBox(g, 0.08, 0.05, 0.006, labelMat(label, '#f4efe4', '#1a120c', 256, 160, 80), x, y + 0.07, z + 0.058);
  tag.castShadow = false;
}

function inkConsole(g) {
  // Lower cupboard under the left-wall shelves, plus extra bottle rows
  const x = -5.05;
  addBox(g, 0.36, 0.95, 4.05, wood(), x, 0.48, -0.15);
  addBox(g, 0.38, 0.05, 4.1, woodDark(), x, 0.96, -0.15);
  // Extra procedural bottle rows on a mid rail and the cupboard top
  const colors = [
    ['#1a2a6a', 'BLUE'], ['#5a1a18', 'SEPIA'], ['#1a1a16', 'KOKU'],
    ['#3a6a28', 'MOSS'], ['#6a1a3a', 'ROSE'], ['#2a4a6a', 'TEAL'],
    ['#6a4a18', 'GOLD'], ['#3a1a4a', 'VIO'], ['#4a2010', 'BROW'],
    ['#204060', 'NAVY'], ['#6a2020', 'RED'], ['#305028', 'FERN'],
  ];
  let i = 0;
  for (const z of [-1.75, -1.5, -1.25, -0.35, -0.1, 0.15, 0.9, 1.15, 1.4]) {
    const [col, lab] = colors[i % colors.length];
    inkBottle(g, x + 0.06, 1.0, z, col, lab);
    i += 1;
  }
  for (const z of [-1.65, -0.2, 1.05]) {
    const [col, lab] = colors[i % colors.length];
    inkBottle(g, x + 0.06, 1.95, z - 0.15, col, lab);
    inkBottle(g, x + 0.06, 1.95, z + 0.08, colors[(i + 1) % colors.length][0], colors[(i + 1) % colors.length][1]);
    i += 2;
  }
}

function notebook(g, x, y, z, w, h, d, color, rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, w, h, d, toon(color), 0, h / 2, 0);
  addBox(grp, w * 0.92, h * 0.7, 0.004, paper(), 0, h / 2, d / 2 + 0.002);
  addBox(grp, 0.012, h * 0.85, d * 0.9, toon('#f0d090'), -w / 2 + 0.02, h / 2, 0);
  g.add(grp);
}

function plannerStack(g, x, y, z) {
  const colors = ['#3a5a7a', '#7a3a3a', '#3a5a3a', '#c4a050', '#5a3a5a', '#d8c8b0', '#2a2a28'];
  let yy = y;
  for (let i = 0; i < 5; i++) {
    const w = 0.22 - i * 0.008;
    const d = 0.28 - i * 0.006;
    notebook(g, x + (i % 2) * 0.01, yy, z, w, 0.018, d, colors[i % colors.length], (i - 2) * 0.04);
    yy += 0.02;
  }
}

function tieredDisplay(g, x, z) {
  // Risers on top of the square table (table top ~0.74)
  const top = 0.74;
  addBox(g, 0.7, 0.08, 0.28, woodMid(), x, top + 0.04, z - 0.12);
  addBox(g, 0.7, 0.16, 0.26, wood(), x, top + 0.08, z + 0.16);
  plannerStack(g, x - 0.18, top + 0.08, z - 0.12);
  plannerStack(g, x + 0.16, top + 0.08, z - 0.1);
  plannerStack(g, x - 0.14, top + 0.16, z + 0.16);
  plannerStack(g, x + 0.18, top + 0.16, z + 0.18);
  notebook(g, x, top + 0.02, z, 0.2, 0.015, 0.26, '#8a3a3a', 0.2);
}

function glassPenCase(g, x, z) {
  // Additional low glass counter in front of the vitrines, with pens and trays
  const top = 0.92;
  addBox(g, 0.7, top - 0.06, 2.9, woodDark(), x, (top - 0.06) / 2, z);
  addBox(g, 0.76, 0.05, 2.98, wood(), x, top, z);
  const glass = toon('#d4e8f0', { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const hood = addBox(g, 0.62, 0.38, 2.8, glass, x, top + 0.24, z);
  noShadow(hood);
  hood.renderOrder = 2;
  addBox(g, 0.64, 0.03, 2.84, woodDark(), x, top + 0.44, z);
  addBox(g, 0.02, 0.38, 2.84, wood(), x - 0.31, top + 0.24, z);
  addBox(g, 0.02, 0.38, 2.84, wood(), x + 0.31, top + 0.24, z);
  const pens = ['#1a1c22', '#3a2018', '#1a3a4a', '#6a1a1a', '#2a3a22', '#3a2a4a', '#c4a050', '#4a4038'];
  for (let i = 0; i < 8; i++) {
    const zz = z - 1.15 + i * 0.3;
    fountainPen(g, x - 0.08, top + 0.03, zz, 0.2, pens[i]);
    if (i % 2 === 0) nibTray(g, x + 0.12, top + 0.02, zz + 0.08, 0.1);
  }
}

function postcardRack(g, x, y, z) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  addBox(grp, 0.36, 0.02, 0.16, woodDark(), 0, 0, 0);
  const hues = ['#e8d8c4', '#f0e6d2', '#dce8f0', '#f0d8d0', '#e4f0d8', '#e8e0f0'];
  for (let i = 0; i < 6; i++) {
    const card = addBox(grp, 0.1, 0.14, 0.004, toon(hues[i]), -0.12 + (i % 3) * 0.12, 0.08, -0.02 + Math.floor(i / 3) * 0.06);
    if (card) card.rotation.x = -0.35;
  }
  g.add(grp);
}

function penCup(g, x, y, z) {
  addCyl(g, 0.04, 0.045, 0.08, toon('#3a2418'), x, y + 0.04, z, 12);
  const pens = ['#1a1c22', '#6a1a1a', '#1a3a4a', '#c4a050'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pen = addCyl(g, 0.006, 0.006, 0.14, toon(pens[i]), x + Math.cos(a) * 0.015, y + 0.12, z + Math.sin(a) * 0.015, 6);
    if (pen) pen.rotation.z = 0.15 * ((i % 2) * 2 - 1);
  }
}

function testingPad(g, layout) {
  const d = layout.anchors.desk;
  const y = 0.76;
  // Desk faces +X, pad on the desk top
  addBox(g, 0.28, 0.008, 0.36, toon('#3a5a4a'), d.x + 0.08, y + 0.01, d.z);
  addBox(g, 0.24, 0.006, 0.32, paper(), d.x + 0.08, y + 0.016, d.z);
  penCup(g, d.x - 0.12, y, d.z + 0.18);
  postcardRack(g, d.x + 0.05, y + 0.02, d.z - 0.22);
  // Test strokes on the pad
  const strokes = labelMat('', '#f4efe4', '#1a1c22', 512, 640, 40, {
    align: 'left',
    padX: 36,
    fontSize: 42,
    gap: 70,
    lines: [
      { text: 'Aa  Bb  Cc', size: 56, color: '#1a2a6a' },
      { text: 'The quick brown', size: 40, color: '#5a1a18' },
      { text: 'fox jumps — 854', size: 40, color: '#1a1a16' },
      { text: '万年筆  試寫', size: 44, color: '#3a1a4a' },
    ],
  });
  const sheet = addBox(g, 0.24, 0.002, 0.32, strokes, d.x + 0.08, y + 0.02, d.z);
  sheet.castShadow = false;
  fountainPen(g, d.x + 0.02, y + 0.03, d.z + 0.12, 0.6, '#1a1c22');
  fountainPen(g, d.x - 0.02, y + 0.03, d.z - 0.14, -0.4, '#6a1a1a');
}

function shopSign(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  // Beam sign over the paper wall
  addBox(g, 3.4, 0.55, 0.08, woodDark(), 0, 2.78, -D / 2 + 0.18);
  const mat = labelMat('', '#3a2418', '#f4e6b0', 1400, 320, 80, {
    lines: [
      { text: 'PAPER  &  INK', size: 92, color: '#f4e6b0', weight: 800 },
      { text: 'STATIONERY', size: 64, color: '#e8c86a', weight: 700 },
    ],
    gap: 110,
    border: '#c6a15a',
    borderWidth: 12,
  });
  const face = addBox(g, 3.24, 0.46, 0.03, mat, 0, 2.78, -D / 2 + 0.23);
  face.castShadow = false;
  // Side wall sign
  const side = new THREE.Group();
  side.position.set(-W / 2 + 0.1, 2.55, 2.55);
  side.rotation.y = Math.PI / 2;
  addBox(side, 1.6, 0.42, 0.05, woodDark(), 0, 0, 0);
  addBox(side, 1.5, 0.32, 0.02, labelMat('PAPER & INK', '#3a2418', '#f0d090', 1024, 256, 110), 0, 0, 0.03);
  g.add(side);
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#d2b48a', '#c09a6a');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 5 });
  const { width: W, depth: D } = layout.meta.room;
  // Warm wood dado
  addBox(g, W - 0.2, 0.95, 0.05, wood(), 0, 0.48, -D / 2 + 0.1);
  addBox(g, 0.05, 0.95, D - 0.2, wood(), -W / 2 + 0.1, 0.48, 0);
  addBox(g, 0.05, 0.95, D - 0.2, wood(), W / 2 - 0.1, 0.48, 0);
  addBox(g, W - 0.2, 0.95, 0.05, wood(), 0, 0.48, D / 2 - 0.1);
  addWindowBay(g, layout, 'x+', 0.98, 2.4, 1.7, 3.55, { mullions: 3, outside: '#5a4a3c' });
  addWindowBay(g, layout, 'z+', 0.98, 2.35, -1.6, 1.6, { mullions: 3, outside: '#5a4a3c' });
  addDoor(g, layout, 'z+', 3.85, { color: '#5a3828', panel: '#8a5a3a' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  paperWall(g, layout);
  inkConsole(g);
  glassPenCase(g, 3.35, -0.35);
  tieredDisplay(g, layout.anchors.tableA.x, layout.anchors.tableA.z);
  tieredDisplay(g, layout.anchors.tableB.x, layout.anchors.tableB.z);
  testingPad(g, layout);
  // Modest extra desk/shelf density on the display tables
  penCup(g, layout.anchors.tableA.x + 0.28, 0.74, layout.anchors.tableA.z - 0.22);
  postcardRack(g, layout.anchors.tableB.x + 0.28, 0.76, layout.anchors.tableB.z - 0.22);
  nibTray(g, layout.anchors.tableA.x, 0.755, layout.anchors.tableA.z + 0.28, 0.2);
  shopSign(g, layout);
  // Rug under the tables
  const rug = addBox(g, 4.4, 0.02, 2.8, toon('#7a3030'), 0.3, 0.015, 0.35);
  noShadow(rug);
  rug.userData.receiveShadow = true;
  const rugIn = addBox(g, 3.95, 0.012, 2.38, toon('#c45a4a'), 0.3, 0.026, 0.35);
  noShadow(rugIn);
  rugIn.userData.receiveShadow = true;
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — paper & ink · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
