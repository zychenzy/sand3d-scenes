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

function tableCoil(g, x, y, z, r = 0.1, color = '#c45a2a') {
  addCyl(g, r + 0.04, r + 0.045, 0.025, toon('#d8c8b0'), x, y + 0.012, z, 14);
  addCyl(g, r + 0.03, r + 0.03, 0.008, sand(), x, y + 0.028, z, 14);
  const pts = [];
  const turns = 4.2;
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * turns * Math.PI * 2;
    const rr = r * (0.18 + t * 0.82);
    pts.push(new THREE.Vector3(Math.cos(ang) * rr, 0, Math.sin(ang) * rr));
  }
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, 0.011, 6, false), toon(color));
  mesh.position.set(x, y + 0.04, z);
  mesh.castShadow = true;
  g.add(mesh);
}

function jossBundle(g, x, y, z, color, n = 16) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.005, 0.3, 5), toon(i % 3 ? color : '#5a2a18'));
    const lean = 0.2;
    stick.position.set(Math.cos(a) * 0.016, 0.18, Math.sin(a) * 0.016);
    stick.rotation.z = Math.cos(a) * lean;
    stick.rotation.x = Math.sin(a) * lean;
    stick.castShadow = true;
    grp.add(stick);
  }
  addCyl(grp, 0.03, 0.028, 0.12, toon('#e8d2a4'), 0, 0.1, 0, 10);
  addCyl(grp, 0.032, 0.032, 0.015, toon('#6a3e28'), 0, 0.14, 0, 8);
  g.add(grp);
}

function logSlice(g, x, y, z, r, h, color) {
  addCyl(g, r, r, h, toon(color), x, y + h / 2, z, 16);
  addCyl(g, r * 0.55, r * 0.55, 0.008, toon('#e8d2a8'), x, y + h + 0.002, z, 14);
  addCyl(g, r * 0.18, r * 0.18, 0.01, toon('#3a2216'), x, y + h + 0.006, z, 8);
}

function incenseBox(g, x, y, z, rotY, w, h, d, color, title) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, w, h, d, toon(color), 0, h / 2, 0);
  addBox(grp, w * 0.86, 0.02, 0.004, labelMat(title, color, '#f4e6b0', 256, 96, 48), 0, h * 0.6, d / 2 + 0.003);
  g.add(grp);
}

function testingCounter(g, layout) {
  const c = layout.anchors.counter;
  addBox(g, c.w, c.h - 0.06, c.d, woodDark(), c.x, (c.h - 0.06) / 2, c.z);
  addBox(g, c.w + 0.06, 0.06, c.d + 0.06, woodMid(), c.x, c.h - 0.02, c.z);
  addBox(g, 0.42, 0.04, 0.28, woodDark(), c.x + 0.05, c.h + 0.03, c.z + 0.35);
  addBox(g, 0.36, 0.02, 0.22, sand(), c.x + 0.05, c.h + 0.06, c.z + 0.35);
  addCyl(g, 0.035, 0.045, 0.05, ash(), c.x + 0.05, c.h + 0.08, c.z + 0.35, 10);
  const stick = addCyl(g, 0.006, 0.006, 0.16, toon('#d8c8a0'), c.x + 0.05, c.h + 0.16, c.z + 0.35, 5);
  stick.rotation.z = 0.15;
  addCyl(g, 0.01, 0.01, 0.02, toon('#e8a030', { emissive: '#e86020', emissiveIntensity: 0.8 }), c.x + 0.02, c.h + 0.24, c.z + 0.35, 6);
  addCyl(g, 0.07, 0.09, 0.08, lacquer(), c.x + 0.05, c.h + 0.05, c.z - 0.15, 12);
  addCyl(g, 0.05, 0.05, 0.02, gold(), c.x + 0.05, c.h + 0.1, c.z - 0.15, 12);
  jossBundle(g, c.x + 0.08, c.h, c.z - 0.65, '#c4a070', 18);
  jossBundle(g, c.x - 0.12, c.h, c.z - 0.85, '#5a2a18', 16);
  tableCoil(g, c.x + 0.08, c.h, c.z + 0.72, 0.08, '#c45a2a');
  jossBundle(g, c.x - 0.1, c.h, c.z + 0.88, '#5a2a18', 16);
}

function plaque(g, layout) {
  const { width: W } = layout.meta.room;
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
  addBox(g, 0.16, 1.35, 0.05, woodDark(), -W / 2 + 0.1, 1.7, 1.55);
  addBox(g, 0.12, 1.25, 0.02, labelMat('清香', '#6a1c18', '#f0d090', 256, 768, 96), -W / 2 + 0.14, 1.7, 1.55);
  addBox(g, 0.16, 1.35, 0.05, woodDark(), -W / 2 + 0.1, 1.7, -0.85);
  addBox(g, 0.12, 1.25, 0.02, labelMat('静心', '#6a1c18', '#f0d090', 256, 768, 96), -W / 2 + 0.14, 1.7, -0.85);
}

function sliceDisplay(g, layout) {
  const slices = [
    [1.35, 0.74, 1.0, 0.12, 0.04, '#c4a06a'],
    [1.55, 0.74, 1.25, 0.1, 0.05, '#4a2a1c'],
    [1.75, 0.74, 1.05, 0.14, 0.035, '#8a5a38'],
    [1.45, 0.74, 1.35, 0.08, 0.06, '#5a3220'],
  ];
  for (const s of slices) logSlice(g, ...s);
  addBox(g, 1.15, 0.28, 0.7, woodDark(), 3.55, 0.14, -0.35);
  logSlice(g, 3.35, 0.28, -0.2, 0.16, 0.06, '#4a2a1c');
  logSlice(g, 3.7, 0.28, -0.45, 0.13, 0.08, '#c4a06a');
  logSlice(g, 3.55, 0.28, -0.55, 0.1, 0.05, '#6a3e28');
  tableCoil(g, 3.4, 0.28, -0.55, 0.07, '#8a3a18');
}

function backShelves(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.28;
  const wallW = 7.2;
  addBox(g, wallW, 1.85, 0.06, woodDark(), 0.2, 1.05, z - 0.16);
  addBox(g, 0.08, 1.85, 0.4, wood(), -wallW / 2 + 0.2, 1.05, z);
  addBox(g, 0.08, 1.85, 0.4, wood(), wallW / 2 + 0.2, 1.05, z);
  const titles = ['檀香', '沉香', 'SANDAL', 'AGAR', 'ALOE', 'CEDAR'];
  const boxCol = ['#6a1c18', '#4a2a1c', '#8a5a38', '#3a2216', '#5a3a28', '#7a2a20'];
  for (let row = 0; row < 4; row++) {
    const y = 0.28 + row * 0.44;
    addBox(g, wallW, 0.04, 0.38, woodMid(), 0.2, y, z);
    for (let c = 0; c < 7; c++) {
      const x = -3.15 + c * 1.0;
      const kind = (c + row) % 4;
      if (kind === 0) {
        incenseBox(g, x, y, z + 0.02, 0, 0.22, 0.12, 0.14, boxCol[(c + row) % boxCol.length], titles[(c + row) % titles.length]);
        incenseBox(g, x + 0.2, y, z + 0.04, 0.15, 0.18, 0.1, 0.12, boxCol[(c + 2) % boxCol.length], titles[(c + 3) % titles.length]);
      } else if (kind === 1) {
        jossBundle(g, x - 0.08, y, z + 0.04, '#c45a2a', 16);
        jossBundle(g, x + 0.12, y, z + 0.02, '#5a2a18', 14);
      } else if (kind === 2) {
        tableCoil(g, x, y, z + 0.02, 0.07, ['#c45a2a', '#8a3a18', '#c4a070'][(c + row) % 3]);
      } else {
        addCyl(g, 0.06, 0.07, 0.12, lacquer(), x, y + 0.06, z + 0.02, 12);
        addCyl(g, 0.04, 0.04, 0.02, gold(), x, y + 0.13, z + 0.02, 10);
        if (c % 2 === 0) jossBundle(g, x + 0.16, y, z + 0.04, '#c4a070', 12);
      }
    }
  }
}

function jarBundles(g) {
  const spots = [
    [-2.4, -3.35, '#c45a2a'], [-0.7, -3.35, '#5a2a18'], [1.1, -3.35, '#c4a070'], [2.8, -3.35, '#8a3a20'],
  ];
  for (const [x, z, col] of spots) {
    addCyl(g, 0.12, 0.14, 0.22, toon('#d8c8b0'), x, 0.12, z, 12);
    tableCoil(g, x, 0.22, z, 0.09, col);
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
  backShelves(g, layout);
  jarBundles(g);
  hangingCoils(g, layout);
  const rug = addBox(g, 2.6, 0.02, 2.2, toon('#6a1c18'), 1.15, 0.015, 0.35);
  noShadow(rug); rug.userData.receiveShadow = true;
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — 香舞 incense · T toon · U unlit · 1 2 3 cameras',
  afterProps(layout, { props }) {
    for (const node of props.children) {
      if (/^(shelf_back_|jar_)/.test(node.name)) node.visible = false;
    }
  },
});
