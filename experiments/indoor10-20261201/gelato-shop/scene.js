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
  wall: '#fff6ee',
  dado: '#f2c9d0',
  trim: '#d8b8a8',
  beam: '#e0c8bc',
  ceiling: '#fffaf4',
  tileA: '#f3e4d8',
  tileB: '#ead3c6',
  splashA: '#f7d3d8',
  splashB: '#d9efe8',
  marble: '#f3eee8',
  marbleVein: '#d4cdc4',
  wood: '#c8a07a',
  woodDark: '#8a6248',
  brass: '#c4a056',
  steel: '#9aa3aa',
  steelDark: '#5a646c',
  glass: '#d7eef6',
  curtain: '#e8a0aa',
};

const FLAVORS = [
  { name: 'PISTACCHIO', color: '#8fbf5a' },
  { name: 'STRACCIATELLA', color: '#f3efe6' },
  { name: 'FRAGOLA', color: '#e85a6c' },
  { name: 'LIMONE', color: '#f5e56b' },
  { name: 'CIOCCOLATO', color: '#5a3220' },
  { name: 'VANIGLIA', color: '#f4e2b8' },
  { name: 'MANGO', color: '#f2a13a' },
  { name: 'MIRTILLO', color: '#5a6ab4' },
  { name: 'FIORDILATTE', color: '#f7f1e4' },
  { name: 'NOCCIOLA', color: '#c4894a' },
  { name: 'AMARENA', color: '#8a1e3a' },
  { name: 'MENTA', color: '#7ec8a0' },
];

function menuTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1c2a28';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 16;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#f6efe2';
    ctx.textAlign = 'center';
    ctx.font = '700 64px "Cormorant Garamond", "EB Garamond", "Noto Serif", serif';
    ctx.fillText('GELATERIA', w / 2, 100);
    ctx.font = '600 36px Inter, "Noto Sans", sans-serif';
    ctx.fillStyle = '#e8c96a';
    ctx.fillText('ARTIGIANALE', w / 2, 150);
    ctx.fillStyle = '#f6efe2';
    ctx.font = '600 28px Inter, "Noto Sans", sans-serif';
    ctx.textAlign = 'left';
    FLAVORS.forEach((f, i) => {
      const col = i < 6 ? 0 : 1;
      const row = i % 6;
      const x = 70 + col * 500;
      const y = 220 + row * 48;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(x, y - 8, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6efe2';
      ctx.fillText(f.name, x + 24, y);
    });
  }, 1024, 560);
}

function tagTex(name) {
  return labelTexture([{ text: name, size: 42, weight: '700' }], {
    w: 512, h: 160, bg: '#f7f1e6', fg: '#1c2a28',
    border: '#1c2a28', borderWidth: 10,
    fontFamily: 'Inter, "Noto Sans", sans-serif', pad: 0.2,
  });
}

function waffleTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#c9843a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8a5a22';
    ctx.lineWidth = 6;
    const step = 36;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, 256, 256);
}

function terrazzo(a, b) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, w, h);
    const chips = [b, '#c9b8a8', '#e8d0c8', '#b0c4c0', '#d8c4a8', '#f0e8e0'];
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = chips[i % chips.length];
      const x = (i * 73) % w;
      const y = (i * 47 + 13) % h;
      ctx.beginPath();
      ctx.ellipse(x, y, 6 + (i % 5), 3 + (i % 4), i, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 512, 512);
}

function makeShell(layout) {
  const g = new THREE.Group();
  g.name = 'shell';
  const floorTex = terrazzo('#efe0d4', '#d9c4b6');
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(6, 5);
  makeEnclosedRoom(g, layout, {
    floor: paint('#efe0d4', { map: floorTex }),
    wall: paint(C.wall),
    trim: paint(C.trim),
    ceiling: paint(C.ceiling),
    dado: paint(C.dado),
    beam: paint(C.beam),
    glass: paint('#d7eef6', { transparent: true, opacity: 0.3, side: THREE.DoubleSide, emissive: '#f7fbfe', emissiveIntensity: 0.45, depthWrite: false }),
    curtain: paint(C.curtain),
  }, {
    dadoH: 0.88,
    beamAxis: 'z',
    beamCount: 5,
    curtains: true,
    windows: [
      { wall: 'front', along0: -3.2, along1: -1.15, y0: 1.05, y1: 2.4 },
      { wall: 'front', along0: 1.15, along1: 3.2, y0: 1.05, y1: 2.4 },
      { wall: 'left', along0: -1.3, along1: 1.3, y0: 1.05, y1: 2.35 },
    ],
  });
  return g;
}

function scoop(g, x, y, z, color) {
  addSphere(g, 0.028, paint(color), x, y, z, 12);
  const handle = addCyl(g, 0.006, 0.008, 0.16, paint(C.steel), x + 0.07, y + 0.02, z, 8);
  if (handle) handle.rotation.z = 1.15;
}

function tub(g, x, y, z, flavor, facingZ = 1, row = 0) {
  addCyl(g, 0.13, 0.13, 0.14, paint(C.steelDark), x, y, z, 20);
  addCyl(g, 0.125, 0.125, 0.03, paint(flavor.color), x, y + 0.06, z, 20);
  addCyl(g, 0.132, 0.132, 0.012, paint(C.steel), x, y + 0.075, z, 20);
  // scooped surface bump
  addSphere(g, 0.07, paint(flavor.color), x, y + 0.09, z, 12);
  scoop(g, x + 0.02, y + 0.14, z + 0.02, flavor.color);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.07), paint('#f7f1e6', { map: tagTex(flavor.name) }));
  // Front-row tags sit lower; back-row tags sit higher and a hair to the side so names do not overlap.
  const tagY = y + (row === 0 ? 0.28 : 0.18);
  const tagX = x + (row === 0 ? 0.06 : -0.04);
  tag.position.set(tagX, tagY, z + 0.14 * facingZ);
  tag.rotation.x = -0.25;
  quiet(tag, false);
  g.add(tag);
}

function coneStack(g, x, z, n = 7) {
  const waffle = paint('#c9843a', { map: waffleTex() });
  for (let i = 0; i < n; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 10), waffle);
    cone.position.set(x + (i % 2) * 0.01, 1.12 + i * 0.04, z);
    cone.rotation.x = Math.PI;
    cone.castShadow = true;
    g.add(cone);
  }
}

function globe(g, x, z, H, drop = 0.7) {
  const top = H - 0.16;
  addCyl(g, 0.01, 0.01, drop, paint(C.brass), x, top - drop / 2, z, 8);
  const shade = addSphere(g, 0.13, paint('#f7f0e0', { emissive: '#ffe6b0', emissiveIntensity: 0.35 }), x, top - drop, z, 20);
  const bulb = addSphere(g, 0.04, basic('#fff7d8'), x, top - drop, z, 10);
  bulb.userData.keepBasic = true;
  void shade;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const H = layout.meta.room.height;
  const halfW = layout.meta.room.width / 2;
  const halfD = layout.meta.room.depth / 2;
  const cs = layout.places.case;

  // cabinet body
  addBox(g, cs.w, cs.h, cs.d, paint(C.wood), cs.x, cs.h / 2, cs.z);
  addBox(g, cs.w + 0.04, 0.04, cs.d + 0.04, paint(C.marble), cs.x, cs.h + 0.02, cs.z);
  // front service counter slab
  const ct = layout.places.counter;
  addBox(g, ct.w, 0.07, ct.d, paint(C.marble), ct.x, ct.h + 0.04, ct.z);
  addBox(g, ct.w - 0.1, ct.h - 0.05, 0.28, paint(C.woodDark), ct.x, (ct.h - 0.05) / 2, ct.z + 0.05);

  // curved glass hood — seven angled panes
  const panes = 7;
  const radius = 0.55;
  for (let i = 0; i < panes; i++) {
    const a0 = -0.55 + (i / panes) * 1.1;
    const a1 = -0.55 + ((i + 1) / panes) * 1.1;
    const a = (a0 + a1) / 2;
    const paneW = cs.w / panes + 0.02;
    const z = cs.z + 0.12 + Math.cos(a) * 0.08;
    const x = cs.x + Math.sin(a) * 0.04 + (i - (panes - 1) / 2) * (cs.w / panes);
    const pane = addBox(
      g, paneW, 0.52, 0.02,
      paint('#d7eef6', { transparent: true, opacity: 0.28, side: THREE.DoubleSide, emissive: '#f4fcff', emissiveIntensity: 0.25, depthWrite: false }),
      x, cs.h + 0.32, z + 0.28,
    );
    if (pane) {
      pane.rotation.y = a * 0.15;
      quiet(pane, false);
    }
    // horizontal brass rail along each pane (not a vertical post in the close shot)
    const rail = addCyl(g, 0.012, 0.012, paneW, paint(C.brass), x, cs.h + 0.08, z + 0.38, 8);
    if (rail) rail.rotation.z = Math.PI / 2;
    // slim end posts only on the first and last pane joints
    if (i === 0 || i === panes - 1) {
      addCyl(g, 0.01, 0.01, 0.48, paint(C.brass), x + (i === 0 ? -paneW / 2 : paneW / 2), cs.h + 0.32, z + 0.38, 8);
    }
  }
  // glass end caps and top rail
  addBox(g, 0.04, 0.52, 0.7, paint('#d7eef6', { transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }), cs.x - cs.w / 2 + 0.02, cs.h + 0.32, cs.z + 0.2);
  addBox(g, 0.04, 0.52, 0.7, paint('#d7eef6', { transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }), cs.x + cs.w / 2 - 0.02, cs.h + 0.32, cs.z + 0.2);
  addBox(g, cs.w, 0.03, 0.7, paint(C.steel), cs.x, cs.h + 0.58, cs.z + 0.18);

  // tubs: 2 rows x 6
  FLAVORS.forEach((f, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = cs.x - 1.85 + col * 0.72;
    const z = cs.z + (row === 0 ? -0.12 : 0.22);
    tub(g, x, cs.h + 0.1, z, f, 1, row);
  });

  coneStack(g, -1.95, -2.00, 8);
  coneStack(g, -1.70, -2.00, 6);
  // cup dispenser
  addCyl(g, 0.07, 0.07, 0.22, paint('#f4f0ea'), -2.25, 1.18, -2.05, 16);
  addCyl(g, 0.072, 0.072, 0.02, paint(C.steel), -2.25, 1.30, -2.05, 16);

  // pastel tile backsplash on back wall
  let xi = 0;
  for (let x = -2.3; x <= 2.5; x += 0.22) {
    let yi = 0;
    for (let y = 1.2; y <= 1.85; y += 0.22) {
      addBox(g, 0.2, 0.2, 0.02, paint((xi + yi) % 2 ? C.splashA : C.splashB), x, y, -halfD + 0.17);
      yi += 1;
    }
    xi += 1;
  }

  const menu = layout.places.menu;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(menu.w, menu.h), paint('#1c2a28', { map: menuTex() }));
  board.position.set(menu.x, menu.y, menu.z);
  quiet(board, false);
  g.add(board);
  addBox(g, menu.w + 0.08, menu.h + 0.08, 0.05, paint(C.woodDark), menu.x, menu.y, menu.z - 0.03);

  // globes over case and seating
  globe(g, -1.4, -2.05, H, 0.62);
  globe(g, 0.1, -2.05, H, 0.62);
  globe(g, 1.6, -2.05, H, 0.62);
  globe(g, -2.35, 1.55, H, 0.85);
  globe(g, 0.2, 1.85, H, 0.85);
  globe(g, 2.4, 1.45, H, 0.85);

  // small wall shelf of cups already via GLB; add a pink dado stripe already in shell
  void halfW;
  void radius;
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — Gelateria · drag orbit · T toon · U unlit · 1/2/3 cams',
});
