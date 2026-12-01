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
  plaster: '#efe2cc',
  dado: '#6b4a30',
  trim: '#5a3c26',
  beam: '#5c3e28',
  floorA: '#9a754c',
  floorB: '#8a6844',
  ceiling: '#f3eadc',
  wood: '#7a5234',
  woodDark: '#5a3824',
  woodLite: '#a07248',
  felt: '#1f6b46',
  feltDeep: '#164e34',
  gold: '#c9a04a',
  brass: '#b08a3a',
  ivory: '#f0e6d0',
  tileBack: '#1a4a38',
  shade: '#2f6a48',
  curtain: '#7a2e28',
  ceramic: '#d8c8b0',
  tea: '#4a2a18',
  glass: '#d5e4ee',
};

function tileFace(kind) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f4ead4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9b89a';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = '#1a1a1a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (kind === 'dot') {
      ctx.font = '700 42px "Noto Serif CJK SC", serif';
      ctx.fillStyle = '#1d4d9c';
      ctx.fillText('筒', w / 2, h * 0.32);
      const n = 3;
      ctx.fillStyle = '#b42424';
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.62 + (i - 1) * 18, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'bam') {
      ctx.fillStyle = '#1a6a32';
      ctx.font = '700 48px "Noto Serif CJK SC", serif';
      ctx.fillText('索', w / 2, h / 2);
    } else if (kind === 'char') {
      ctx.fillStyle = '#8a1515';
      ctx.font = '700 54px "Noto Serif CJK SC", serif';
      ctx.fillText('万', w / 2, h / 2);
    } else if (kind === 'east') {
      ctx.fillStyle = '#8a1515';
      ctx.font = '700 64px "Noto Serif CJK SC", serif';
      ctx.fillText('東', w / 2, h / 2);
    } else {
      ctx.fillStyle = '#1a1a1a';
      ctx.font = '700 58px "Noto Serif CJK SC", serif';
      ctx.fillText('中', w / 2, h / 2);
    }
  }, 128, 176);
}

const FACE = {
  dot: paint('#f4ead4', { map: tileFace('dot') }),
  bam: paint('#f4ead4', { map: tileFace('bam') }),
  char: paint('#f4ead4', { map: tileFace('char') }),
  east: paint('#f4ead4', { map: tileFace('east') }),
  zhong: paint('#f4ead4', { map: tileFace('zhong') }),
};

function windTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1f1a14';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9a04a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    const labels = [['東', 0], ['南', 1], ['西', 2], ['北', 3]];
    ctx.fillStyle = '#f3ead4';
    ctx.font = '700 52px "Noto Serif CJK SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    labels.forEach(([ch, i]) => {
      const a = -Math.PI / 2 + i * Math.PI / 2;
      ctx.fillText(ch, w / 2 + Math.cos(a) * w * 0.28, h / 2 + Math.sin(a) * h * 0.28);
    });
    ctx.fillStyle = '#c9a04a';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 16, 0, Math.PI * 2);
    ctx.fill();
  }, 512, 512);
}

function plaqueTex() {
  return labelTexture(
    [
      { text: '棋  牌  室', size: 120, weight: '800' },
      { text: '麻  将  馆', size: 120, weight: '800' },
    ],
    {
      w: 1600, h: 720, bg: '#f3e2b8', fg: '#4a2410',
      border: '#c9a04a', borderWidth: 24,
      fontFamily: '"Noto Serif CJK SC", serif', pad: 0.16,
    },
  );
}

function makeShell(layout) {
  const g = new THREE.Group();
  g.name = 'shell';
  makeEnclosedRoom(g, layout, {
    floor: paint(C.floorA),
    wall: paint(C.plaster),
    trim: paint(C.trim),
    ceiling: paint(C.ceiling),
    dado: paint(C.dado),
    beam: paint(C.beam),
    glass: paint('#d5e4ee', { transparent: true, opacity: 0.32, side: THREE.DoubleSide, emissive: '#f7fbfe', emissiveIntensity: 0.4, depthWrite: false }),
    curtain: paint(C.curtain),
  }, {
    planks: { a: paint(C.floorA), b: paint(C.floorB), step: 0.22 },
    dadoH: 0.96,
    beamAxis: 'x',
    beamCount: 6,
    curtains: true,
    windows: [
      { wall: 'right', along0: -2.7, along1: -1.0, y0: 1.12, y1: 2.35 },
      { wall: 'right', along0: 0.4, along1: 2.1, y0: 1.12, y1: 2.35 },
      { wall: 'front', along0: -1.4, along1: 1.4, y0: 1.12, y1: 2.28 },
    ],
  });
  return g;
}

function oneTile(g, x, y, z, rotY, faceUp) {
  const tw = 0.029;
  const th = 0.022;
  const td = 0.040;
  const body = addBox(g, tw, th, td, paint(C.ivory), x, y, z);
  if (body) body.rotation.y = rotY;
  const back = addBox(g, tw - 0.002, 0.003, td - 0.002, paint(C.tileBack), x, y - th / 2 + 0.002, z);
  if (back) back.rotation.y = rotY;
  if (faceUp) {
    const keys = Object.keys(FACE);
    const face = FACE[keys[Math.abs(Math.round(x * 40 + z * 17)) % keys.length]];
    const cap = addBox(g, tw - 0.004, 0.0015, td - 0.004, face, x, y + th / 2 + 0.0006, z);
    if (cap) cap.rotation.y = rotY;
  }
}

function tileWall(g, cx, cz, rot, count = 18) {
  const tw = 0.029;
  const th = 0.022;
  const td = 0.040;
  const start = -((count - 1) * tw) / 2;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < count; i++) {
      const localX = start + i * tw;
      const x = cx + Math.cos(rot) * localX;
      const z = cz + Math.sin(rot) * localX;
      const y = 0.76 + th / 2 + 0.004 + row * th;
      oneTile(g, x, y, z, rot, false);
    }
  }
}

function dice(g, x, y, z) {
  addBox(g, 0.028, 0.028, 0.028, paint('#f3efe6'), x, y, z);
  addSphere(g, 0.004, paint('#1a1a1a'), x, y + 0.015, z, 6);
  addSphere(g, 0.004, paint('#1a1a1a'), x + 0.007, y + 0.006, z + 0.014, 6);
}

function mahjongTable(g, place) {
  const { x, z, top } = place;
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  g.add(group);
  addCyl(group, 0.22, 0.28, 0.12, paint(C.woodDark), 0, 0.06, 0, 12);
  addBox(group, 1.08, 0.58, 1.08, paint(C.wood), 0, 0.42, 0);
  // apron / gold rail
  addBox(group, 1.1, 0.05, 1.1, paint(C.woodDark), 0, 0.72, 0);
  addBox(group, 1.02, 0.015, 1.02, paint(C.gold), 0, 0.748, 0);
  // felt
  addBox(group, 0.92, 0.012, 0.92, paint(C.felt), 0, 0.76, 0);
  addBox(group, 0.18, 0.004, 0.18, paint(C.feltDeep), 0, 0.768, 0);
  // score drawers, one per side
  const drawers = [
    [0, 0.58, 0.55, 0],
    [0, 0.58, -0.55, 0],
    [0.55, 0.58, 0, 0],
    [-0.55, 0.58, 0, 0],
  ];
  drawers.forEach(([dx, dy, dz], i) => {
    const alongZ = Math.abs(dz) > Math.abs(dx);
    const w = alongZ ? 0.36 : 0.08;
    const d = alongZ ? 0.08 : 0.36;
    addBox(group, w, 0.08, d, paint(C.woodLite), dx, dy, dz);
    addCyl(group, 0.012, 0.012, 0.02, paint(C.brass), dx + (alongZ ? 0 : (dx > 0 ? 0.05 : -0.05)), dy, dz + (alongZ ? (dz > 0 ? 0.05 : -0.05) : 0), 8);
    void i;
  });
  // four tile walls around the inner square
  const wallR = 0.28;
  tileWall(group, 0, wallR, 0, 17);
  tileWall(group, 0, -wallR, 0, 17);
  tileWall(group, wallR, 0, Math.PI / 2, 17);
  tileWall(group, -wallR, 0, Math.PI / 2, 17);
  // a few face-up tiles near the south wall
  oneTile(group, 0.08, 0.775, 0.16, 0.3, true);
  oneTile(group, 0.12, 0.775, 0.12, -0.2, true);
  oneTile(group, -0.10, 0.775, 0.14, 0.5, true);
  // wind indicator
  const disc = addCyl(group, 0.07, 0.07, 0.016, paint('#1f1a14', { map: windTex() }), 0, 0.78, 0, 24);
  if (disc) disc.rotation.y = 0.2;
  addBox(group, 0.008, 0.004, 0.05, paint(C.gold), 0, 0.79, 0.018);
  dice(group, 0.05, 0.79, -0.05);
  dice(group, 0.08, 0.79, -0.02);
}

function teaStand(g, x, z) {
  addCyl(g, 0.05, 0.07, 0.58, paint(C.woodDark), x, 0.29, z, 10);
  addCyl(g, 0.20, 0.20, 0.05, paint(C.wood), x, 0.62, z, 16);
  // teapot
  addSphere(g, 0.055, paint(C.ceramic), x, 0.73, z, 16);
  addCyl(g, 0.022, 0.028, 0.02, paint(C.ceramic), x, 0.79, z, 10);
  addCyl(g, 0.016, 0.016, 0.07, paint(C.ceramic), x + 0.07, 0.73, z, 8);
  const spout = addCyl(g, 0.01, 0.014, 0.07, paint(C.ceramic), x - 0.07, 0.74, z, 8);
  if (spout) spout.rotation.z = 0.9;
}

function conePendant(g, x, z, H) {
  const drop = 0.95;
  const top = H - 0.16;
  addCyl(g, 0.012, 0.012, drop, paint(C.brass), x, top - drop / 2, z, 8);
  addCyl(g, 0.055, 0.22, 0.18, paint(C.shade, { emissive: '#e8a84a', emissiveIntensity: 0.28 }), x, top - drop - 0.02, z, 20, true);
  addCyl(g, 0.05, 0.05, 0.03, paint(C.brass), x, top - drop + 0.08, z, 10);
  const bulb = addSphere(g, 0.04, basic('#fff4d0'), x, top - drop - 0.02, z, 12);
  bulb.userData.keepBasic = true;
}

function kettle(g, x, y, z) {
  addCyl(g, 0.07, 0.08, 0.12, paint('#6a6e72'), x, y + 0.06, z, 16);
  addCyl(g, 0.03, 0.04, 0.04, paint('#6a6e72'), x, y + 0.14, z, 10);
  addCyl(g, 0.012, 0.014, 0.08, paint('#4a4e52'), x + 0.09, y + 0.08, z, 8);
  const bulb = addSphere(g, 0.012, basic('#ff8a3a'), x + 0.05, y + 0.07, z + 0.08, 8);
  bulb.userData.keepBasic = true;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const H = layout.meta.room.height;
  const halfD = layout.meta.room.depth / 2;
  for (const t of layout.places.tables) mahjongTable(g, t);
  for (const s of layout.places.stands) teaStand(g, s.x, s.z);
  for (const t of layout.places.tables) conePendant(g, t.x, t.z, H);

  const c = layout.places.counter;
  addBox(g, c.w, c.h, c.d, paint(C.woodDark), c.x, c.h / 2, c.z);
  addBox(g, c.w + 0.04, 0.04, c.d + 0.06, paint(C.woodLite), c.x, c.h + 0.02, c.z);
  kettle(g, c.x - 2.05, c.h, c.z + 0.05);

  const p = layout.places.plaque;
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(p.w, p.h),
    paint('#f3e2b8', { map: plaqueTex() }),
  );
  sign.position.set(p.x, p.y, p.z);
  quiet(sign, false);
  g.add(sign);
  addBox(g, p.w + 0.08, p.h + 0.08, 0.04, paint(C.gold), p.x, p.y, p.z - 0.03);

  // wood wall panels on the back dado
  for (let i = -4; i <= 4; i++) {
    addBox(g, 0.7, 0.72, 0.02, paint(C.wood), i * 0.9, 0.5, -halfD + 0.2);
  }
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — 麻将馆 · drag orbit · T toon · U unlit · 1/2/3 cams',
});
