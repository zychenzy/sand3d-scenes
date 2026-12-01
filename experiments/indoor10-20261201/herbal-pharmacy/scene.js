import * as THREE from 'three';
import {
  boot, toon, basic, addBox, addCyl, addSphere, quiet,
  makeEnclosedRoom, canvasTexture, labelTexture,
} from './scene_lib.js';

const paintCache = new Map();
function paint(hex, opts) {
  const key = hex + JSON.stringify(opts || {});
  if (!paintCache.has(key)) paintCache.set(key, toon(hex, opts));
  return paintCache.get(key);
}

const C = {
  wall: '#efe4d0',
  dado: '#5a3a24',
  trim: '#4a2e1c',
  beam: '#4a2e1c',
  ceiling: '#f3ead8',
  floorA: '#6e4e32',
  floorB: '#5e422c',
  wood: '#6a4228',
  woodDark: '#4a2c18',
  woodLite: '#8a5a34',
  brass: '#c4a056',
  paper: '#e8d8b8',
  ink: '#1a140e',
  herbA: '#5a6a38',
  herbB: '#7a5a30',
  herbC: '#8a6a40',
  ceramic: '#d8c4a4',
  ceramicG: '#6a8a6a',
  ceramicB: '#6a5a48',
  curtain: '#7a2e1c',
};

const HERBS = [
  '当归', '黄芪', '枸杞', '甘草', '川芎', '白芍', '熟地', '党参',
  '白术', '茯苓', '陈皮', '半夏', '黄芩', '黄连', '黄柏', '金银花',
  '菊花', '薄荷', '紫苏', '生姜', '大枣', '桂枝', '麻黄', '附子',
  '肉桂', '丁香', '砂仁', '木香', '人参', '灵芝', '三七', '丹参',
  '红花', '桃仁', '酸枣仁', '远志', '石斛', '麦冬', '百合', '莲子',
  '山药', '薏苡仁', '芡实', '大黄', '柴胡', '升麻', '葛根', '桔梗',
];

const labelCache = new Map();
function herbLabel(name) {
  if (labelCache.has(name)) return labelCache.get(name);
  const tex = labelTexture([{ text: name, size: 54, weight: '700' }], {
    w: 384, h: 128, bg: '#e8d8b0', fg: '#1a140e',
    border: '#5a3a20', borderWidth: 8,
    fontFamily: '"Noto Serif CJK SC", serif', pad: 0.16,
  });
  const mat = paint('#e8d8b0', { map: tex });
  labelCache.set(name, mat);
  return mat;
}

function plaqueTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#4a2a14';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 18;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.fillStyle = '#f0d48a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 108px "Noto Serif CJK SC", serif';
    ctx.fillText('济  世  堂', w / 2, h * 0.36);
    ctx.font = '700 86px "Noto Serif CJK SC", serif';
    ctx.fillText('中  药  房', w / 2, h * 0.72);
  }, 1600, 640);
}

function makeShell(layout) {
  const g = new THREE.Group();
  g.name = 'shell';
  makeEnclosedRoom(g, layout, {
    floor: paint(C.floorA),
    wall: paint(C.wall),
    trim: paint(C.trim),
    ceiling: paint(C.ceiling),
    dado: paint(C.dado),
    beam: paint(C.beam),
    glass: paint('#d5e4ee', { transparent: true, opacity: 0.3, side: THREE.DoubleSide, emissive: '#f7fbfe', emissiveIntensity: 0.35, depthWrite: false }),
    curtain: paint(C.curtain),
  }, {
    planks: { a: paint(C.floorA), b: paint(C.floorB), step: 0.2 },
    dadoH: 0.88,
    beamAxis: 'x',
    beamCount: 6,
    curtains: true,
    windows: [
      { wall: 'front', along0: -2.4, along1: -0.6, y0: 1.15, y1: 2.4 },
      { wall: 'front', along0: 0.6, along1: 2.4, y0: 1.15, y1: 2.4 },
      { wall: 'right', along0: 1.2, along1: 2.6, y0: 1.15, y1: 2.35 },
    ],
  });
  return g;
}

function drawer(g, x, y, z, w, h, name) {
  addBox(g, w, h, 0.06, paint(C.woodLite), x, y, z);
  addBox(g, w - 0.03, h - 0.03, 0.01, paint(C.wood), x, y, z + 0.03);
  // canvas label
  const plate = addBox(g, w * 0.62, h * 0.38, 0.006, herbLabel(name), x, y + 0.01, z + 0.036);
  void plate;
  // brass ring pull
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 8, 14), paint(C.brass));
  ring.position.set(x, y - h * 0.22, z + 0.045);
  ring.castShadow = true;
  g.add(ring);
}

function cabinet(g, p) {
  const { x, z, w, d, h } = p;
  // carcass
  addBox(g, w + 0.1, h + 0.12, d, paint(C.woodDark), x, (h + 0.12) / 2, z);
  // side stiles / cornice
  addBox(g, w + 0.16, 0.1, d + 0.06, paint(C.wood), x, h + 0.1, z + 0.02);
  const cols = 12;
  const rows = 8;
  const marginX = 0.16;
  const marginY = 0.12;
  const usableW = w - marginX * 2;
  const usableH = h - marginY * 2 - 0.08;
  const cw = usableW / cols;
  const rh = usableH / rows;
  const faceZ = z + d / 2 + 0.01;
  const x0 = x - usableW / 2 + cw / 2;
  const y0 = marginY + rh / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const name = HERBS[(r * cols + c) % HERBS.length];
      drawer(g, x0 + c * cw, y0 + r * rh, faceZ, cw - 0.04, rh - 0.03, name);
    }
  }
  // vertical dividers every 4 cols for "百子柜" rhythm
  for (let c = 0; c <= cols; c += 4) {
    const dx = x - usableW / 2 + c * cw;
    addBox(g, 0.03, h - 0.06, d + 0.02, paint(C.woodDark), dx, h / 2, z + 0.01);
  }
  // upper jar shelf
  const shelfY = h + 0.16;
  addBox(g, w - 0.2, 0.04, d - 0.05, paint(C.woodLite), x, shelfY, z + 0.02);
  const jarColors = [C.ceramic, C.ceramicG, C.ceramicB, '#c4a070', '#d8c8b0'];
  for (let i = 0; i < 14; i++) {
    const jx = x - 4.0 + i * 0.62;
    const col = jarColors[i % jarColors.length];
    addCyl(g, 0.09, 0.11, 0.22, paint(col), jx, shelfY + 0.15, z + 0.02, 14);
    addCyl(g, 0.04, 0.05, 0.05, paint(col), jx, shelfY + 0.28, z + 0.02, 10);
    addCyl(g, 0.06, 0.06, 0.02, paint(C.woodDark), jx, shelfY + 0.32, z + 0.02, 10);
  }
}

function steelyard(g, x, y, z) {
  // 戥秤: wooden stand, long brass rod, hanging pan, sliding weight
  addBox(g, 0.16, 0.08, 0.16, paint(C.woodDark), x, y + 0.04, z);
  addCyl(g, 0.018, 0.022, 0.22, paint(C.wood), x, y + 0.18, z, 10);
  // calibrated rod along X, slightly tipped
  const rod = addCyl(g, 0.007, 0.007, 0.62, paint(C.brass), x + 0.06, y + 0.32, z, 8);
  if (rod) rod.rotation.z = Math.PI / 2 + 0.04;
  // tick marks
  for (let i = 0; i < 9; i++) {
    addBox(g, 0.004, 0.016, 0.004, paint('#3a2a14'), x - 0.18 + i * 0.06, y + 0.335, z);
  }
  // pan hanging from left end
  addCyl(g, 0.003, 0.003, 0.1, paint(C.brass), x - 0.24, y + 0.26, z, 6);
  addCyl(g, 0.07, 0.05, 0.016, paint(C.brass), x - 0.24, y + 0.2, z, 16);
  addSphere(g, 0.02, paint(C.herbB), x - 0.24, y + 0.215, z, 8);
  // sliding weight
  addCyl(g, 0.018, 0.018, 0.03, paint(C.brass), x + 0.16, y + 0.32, z, 10);
}

function mortar(g, x, y, z) {
  addCyl(g, 0.07, 0.09, 0.08, paint('#8a8680'), x, y + 0.04, z, 16);
  addCyl(g, 0.05, 0.05, 0.02, paint('#6a6660'), x, y + 0.07, z, 16);
  const pestle = addCyl(g, 0.014, 0.02, 0.14, paint('#8a8680'), x + 0.05, y + 0.1, z + 0.02, 8);
  if (pestle) pestle.rotation.z = 0.7;
}

function packet(g, x, y, z, rotY) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY || 0;
  g.add(group);
  addBox(group, 0.12, 0.04, 0.08, paint(C.paper), 0, 0.02, 0);
  // folded flap + ink mark
  addBox(group, 0.12, 0.006, 0.03, paint('#d8c8a0'), 0, 0.042, -0.025);
  const stamp = addBox(group, 0.04, 0.002, 0.04, paint('#8a1e1e'), 0.02, 0.042, 0.01);
  void stamp;
}

function bundle(g, x, y, z, color, len = 0.35) {
  addCyl(g, 0.012, 0.03, len, paint(color), x, y - len / 2, z, 8);
  addCyl(g, 0.018, 0.018, 0.03, paint('#d8c8a0'), x, y - 0.04, z, 8);
  const string = addCyl(g, 0.003, 0.003, 0.16, paint(C.woodDark), x, y + 0.06, z, 6);
  void string;
}

function woodStool(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  // Traditional round wood stool: thick seat, slightly splayed legs, low stretcher ring.
  addCyl(grp, 0.17, 0.18, 0.055, paint(C.woodLite), 0, 0.63, 0, 16);
  addCyl(grp, 0.155, 0.155, 0.02, paint(C.wood), 0, 0.595, 0, 16);
  const feet = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [sx, sz] of feet) {
    const leg = addCyl(grp, 0.022, 0.028, 0.64, paint(C.woodDark), sx * 0.10, 0.31, sz * 0.10, 8);
    if (leg) {
      leg.rotation.z = -sx * 0.09;
      leg.rotation.x = sz * 0.09;
    }
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.013, 8, 20), paint(C.wood));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.2;
  ring.castShadow = true;
  grp.add(ring);
  g.add(grp);
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const H = layout.meta.room.height;
  cabinet(g, layout.places.cabinet);

  const c = layout.places.counter;
  addBox(g, c.w, c.h, c.d, paint(C.woodDark), c.x, c.h / 2, c.z);
  addBox(g, c.w + 0.06, 0.04, c.d + 0.06, paint(C.woodLite), c.x, c.h + 0.02, c.z);
  // front panels
  for (let i = -2; i <= 2; i++) {
    addBox(g, 0.95, 0.7, 0.03, paint(C.wood), c.x + i * 1.1, 0.4, c.z + c.d / 2 + 0.02);
  }

  const sc = layout.places.scale;
  steelyard(g, sc.x, sc.y, sc.z);
  mortar(g, sc.x + 0.55, sc.y, sc.z - 0.05);
  // 药包 stack + one open
  for (let i = 0; i < 4; i++) packet(g, sc.x + 0.95 + (i % 2) * 0.04, sc.y + Math.floor(i / 2) * 0.045, sc.z + 0.08, 0.1 * i);
  packet(g, sc.x + 1.2, sc.y, sc.z - 0.1, 0.4);
  // loose herbs on an open paper
  addBox(g, 0.16, 0.004, 0.12, paint(C.paper), sc.x + 1.45, sc.y + 0.005, sc.z);
  addSphere(g, 0.015, paint(C.herbA), sc.x + 1.42, sc.y + 0.02, sc.z + 0.01, 8);
  addSphere(g, 0.012, paint(C.herbB), sc.x + 1.48, sc.y + 0.02, sc.z - 0.02, 8);
  addSphere(g, 0.011, paint(C.herbC), sc.x + 1.45, sc.y + 0.02, sc.z + 0.03, 8);

  const pl = layout.places.plaque;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(pl.w, pl.h), paint('#4a2a14', { map: plaqueTex() }));
  sign.position.set(pl.x, pl.y, pl.z);
  quiet(sign, false);
  g.add(sign);
  addBox(g, pl.w + 0.08, pl.h + 0.08, 0.05, paint(C.brass), pl.x, pl.y, pl.z - 0.03);

  // hanging herb bundles from beams
  const bunches = [
    [-3.2, -0.6, C.herbA], [-2.6, -0.4, C.herbB], [-2.0, -0.8, C.herbC],
    [-1.3, 0.2, C.herbA], [1.6, -0.5, C.herbB], [2.2, -0.2, C.herbA],
    [2.9, -0.7, C.herbC], [3.5, -0.3, C.herbB], [-3.6, 0.4, C.herbC],
  ];
  for (const [bx, bz, col] of bunches) {
    bundle(g, bx, H - 0.28, bz, col, 0.32 + (Math.abs(bx) % 0.1));
  }

  const stoolL = layout.instances.find((i) => i.id === 'stool_l');
  const stoolR = layout.instances.find((i) => i.id === 'stool_r');
  if (stoolL) woodStool(g, stoolL.position[0], stoolL.position[2]);
  if (stoolR) woodStool(g, stoolR.position[0], stoolR.position[2]);

  // a small abacus on the counter
  addBox(g, 0.32, 0.04, 0.16, paint(C.woodDark), c.x - 1.55, c.h + 0.04, c.z + 0.05);
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 6; i++) {
      addCyl(g, 0.012, 0.012, 0.03, paint('#8a2a22'), c.x - 1.7 + i * 0.05, c.h + 0.07, c.z + 0.02 + r * 0.06, 8);
    }
  }
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — 济世堂 · drag orbit · T toon · U unlit · 1/2/3 cams',
});
