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
  wall: '#f3e6d4',
  dado: '#8a4a32',
  trim: '#6a3a28',
  beam: '#6a4030',
  ceiling: '#f6eee4',
  floorA: '#c4a07a',
  floorB: '#b49068',
  brick: '#a44c32',
  brickDark: '#7a3222',
  mortar: '#d8c4a8',
  marble: '#ece6de',
  wood: '#7a5234',
  woodDark: '#5a3824',
  copper: '#b05a32',
  steel: '#8a949c',
  dough: '#e8d2a8',
  tomato: '#b42a1a',
  mozz: '#f4efe4',
  basil: '#3a7a3a',
  curtain: '#8a2a22',
};

function brickTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#d8c4a8';
    ctx.fillRect(0, 0, w, h);
    const bw = 86, bh = 42;
    let row = 0;
    for (let y = 0; y < h; y += bh) {
      const off = (row % 2) * (bw / 2);
      for (let x = -bw; x < w; x += bw) {
        const shade = 140 + ((x * 13 + y * 7) % 40);
        ctx.fillStyle = `rgb(${shade + 20},${80 + (shade % 30)},${50 + (shade % 20)})`;
        ctx.fillRect(x + off + 3, y + 3, bw - 6, bh - 6);
      }
      row += 1;
    }
  }, 512, 256);
}

function checkTex() {
  return canvasTexture((ctx, w, h) => {
    const s = 64;
    for (let y = 0; y < h / s; y++) {
      for (let x = 0; x < w / s; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#b42424' : '#f6f1e8';
        ctx.fillRect(x * s, y * s, s, s);
      }
    }
  }, 512, 512);
}

function menuTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#2a2218';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e8d4a0';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#f3ead4';
    ctx.textAlign = 'center';
    ctx.font = '700 72px "Noto Serif", "EB Garamond", serif';
    ctx.fillText('PIZZERIA', w / 2, 110);
    ctx.font = '600 28px Inter, "Noto Sans", sans-serif';
    ctx.fillStyle = '#e8c96a';
    ctx.fillText('FORNO A LEGNA', w / 2, 155);
    const items = [
      ['MARGHERITA', 'tomato · mozzarella · basil'],
      ['MARINARA', 'tomato · garlic · oregano'],
      ['DIAVOLA', 'spicy salami · chili'],
      ['QUATTRO FORMAGGI', 'four cheeses'],
      ['FUNGHI', 'mushroom · thyme'],
    ];
    ctx.textAlign = 'left';
    items.forEach((it, i) => {
      const y = 230 + i * 70;
      ctx.fillStyle = '#f3ead4';
      ctx.font = '700 32px Inter, "Noto Sans", sans-serif';
      ctx.fillText(it[0], 70, y);
      ctx.fillStyle = '#d8c8a8';
      ctx.font = '500 22px Inter, "Noto Sans", sans-serif';
      ctx.fillText(it[1], 70, y + 26);
    });
  }, 768, 640);
}

function makeShell(layout) {
  const g = new THREE.Group();
  g.name = 'shell';
  const bt = brickTex();
  bt.wrapS = bt.wrapT = THREE.RepeatWrapping;
  bt.repeat.set(3, 2);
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
    planks: { a: paint(C.floorA), b: paint(C.floorB), step: 0.22 },
    dadoH: 0.9,
    beamAxis: 'x',
    beamCount: 6,
    curtains: true,
    windows: [
      { wall: 'front', along0: -2.6, along1: -0.6, y0: 1.15, y1: 2.4 },
      { wall: 'front', along0: 0.8, along1: 2.8, y0: 1.15, y1: 2.4 },
      { wall: 'right', along0: 1.4, along1: 2.9, y0: 1.15, y1: 2.35 },
    ],
  });
  // brick oven wall accent on the back, left half
  const halfD = layout.meta.room.depth / 2;
  const brickMat = paint('#a44c32', { map: bt });
  addBox(g, 4.4, 2.4, 0.06, brickMat, -2.3, 1.3, -halfD + 0.2);
  return g;
}

function log(g, x, y, z, len, rotY) {
  const mesh = addCyl(g, 0.04, 0.045, len, paint('#6a4028'), x, y, z, 8);
  if (mesh) {
    mesh.rotation.z = Math.PI / 2;
    mesh.rotation.y = rotY || 0;
  }
}

function peel(g, x, y, z, rotY, withPizza, hang) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY || 0;
  // Hang at a shallow tilt so the wide blade + long handle read as a peel, not a wall paddle.
  if (hang) group.rotation.x = 0.95;
  g.add(group);
  // Wide, slightly oval blade (short, not a long plank)
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.018, 20), paint('#e8d4a8'));
  blade.rotation.x = Math.PI / 2;
  blade.scale.set(1.15, 1, 0.85);
  blade.position.set(0, 0, 0.18);
  blade.castShadow = true;
  blade.receiveShadow = true;
  group.add(blade);
  // Thin neck into a long contrasting handle
  addCyl(group, 0.03, 0.022, 0.12, paint('#d4b888'), 0, 0, -0.12, 10);
  const handle = addCyl(group, 0.018, 0.022, 1.05, paint(C.woodDark), 0, 0, -0.68, 8);
  if (handle) handle.rotation.x = Math.PI / 2;
  const neck = group.children[1];
  if (neck && neck.rotation) neck.rotation.x = Math.PI / 2;
  if (withPizza) {
    addCyl(group, 0.16, 0.16, 0.02, paint('#e8c488'), 0, 0.02, 0.18, 20);
    addCyl(group, 0.14, 0.14, 0.012, paint(C.tomato), 0, 0.03, 0.18, 20);
    addSphere(group, 0.025, paint(C.mozz), 0.04, 0.04, 0.14, 8);
    addSphere(group, 0.022, paint(C.mozz), -0.05, 0.04, 0.2, 8);
    addSphere(group, 0.02, paint(C.mozz), 0.02, 0.04, 0.24, 8);
    addBox(group, 0.03, 0.004, 0.02, paint(C.basil), -0.02, 0.045, 0.16);
    addBox(group, 0.03, 0.004, 0.02, paint(C.basil), 0.06, 0.045, 0.22);
  }
}

function oven(g, p, H) {
  const { x, z, w, d, h } = p;
  const bt = brickTex();
  bt.wrapS = bt.wrapT = THREE.RepeatWrapping;
  bt.repeat.set(2, 1.4);
  const brick = paint('#a44c32', { map: bt });
  // base / firewood niche
  addBox(g, w, 0.55, d, brick, x, 0.275, z);
  addBox(g, w - 0.5, 0.38, 0.5, paint('#1a1210'), x, 0.28, z + d / 2 - 0.15);
  for (let i = 0; i < 6; i++) {
    log(g, x - 0.35 + (i % 3) * 0.28, 0.12 + Math.floor(i / 3) * 0.08, z + d / 2 - 0.18, 0.42, 0.2 * i);
  }
  // body
  addBox(g, w, h - 0.2, d - 0.15, brick, x, 0.55 + (h - 0.2) / 2, z - 0.05);
  // dome
  const dome = addSphere(g, w * 0.42, brick, x, 1.35, z - 0.05, 20);
  if (dome) dome.scale.set(1, 0.62, 0.85);
  // chimney
  addBox(g, 0.36, H - 1.7, 0.36, brick, x - 0.15, 1.7 + (H - 1.7) / 2, z - 0.25);
  addBox(g, 0.44, 0.1, 0.44, paint(C.brickDark), x - 0.15, H - 0.2, z - 0.25);
  // arch opening facing +Z
  const mouthZ = z + d / 2 - 0.08;
  addBox(g, 0.12, 0.7, 0.16, paint(C.brickDark), x - 0.42, 1.05, mouthZ);
  addBox(g, 0.12, 0.7, 0.16, paint(C.brickDark), x + 0.42, 1.05, mouthZ);
  addBox(g, 0.96, 0.1, 0.16, paint(C.brickDark), x, 1.42, mouthZ);
  addBox(g, 0.96, 0.08, 0.2, paint(C.steel), x, 0.72, mouthZ + 0.02);
  // fire
  const fire = addSphere(g, 0.16, basic('#ff8a28'), x, 0.95, mouthZ - 0.28, 12);
  fire.userData.keepBasic = true;
  const fire2 = addSphere(g, 0.1, basic('#ffe28a'), x, 1.0, mouthZ - 0.22, 10);
  fire2.userData.keepBasic = true;
  addBox(g, 0.7, 0.22, 0.35, paint('#2a1a12'), x, 0.78, mouthZ - 0.25);
  // floor of oven visible
  addBox(g, 0.7, 0.04, 0.7, paint('#c9a07a'), x, 0.74, mouthZ - 0.4);
}

function hangingPan(g, x, y, z, color, rot) {
  addCyl(g, 0.14, 0.14, 0.04, paint(color), x, y, z, 16);
  addCyl(g, 0.012, 0.012, 0.16, paint(color), x + 0.14, y + 0.02, z, 8);
  const hook = addCyl(g, 0.006, 0.006, 0.12, paint(C.steel), x, y + 0.1, z, 6);
  void hook;
  void rot;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const H = layout.meta.room.height;
  const halfW = layout.meta.room.width / 2;
  oven(g, layout.places.oven, H);

  const prep = layout.places.prep;
  addBox(g, prep.w, prep.h - 0.05, prep.d, paint(C.woodDark), prep.x, (prep.h - 0.05) / 2, prep.z);
  addBox(g, prep.w + 0.06, 0.05, prep.d + 0.06, paint(C.marble), prep.x, prep.h, prep.z);

  // dough balls on the tray location
  for (let i = 0; i < 5; i++) {
    addSphere(g, 0.055, paint(C.dough), -1.25 + (i % 3) * 0.13, 1.02, -1.80 + Math.floor(i / 3) * 0.12, 12);
  }
  // topping wells
  const wells = [
    [-2.55, C.tomato], [-2.25, C.mozz], [-1.95, C.basil], [-1.65, '#8a6a48'],
  ];
  wells.forEach(([wx, col]) => {
    addCyl(g, 0.09, 0.09, 0.07, paint(C.steel), wx, prep.h + 0.05, prep.z + 0.12, 16);
    addCyl(g, 0.08, 0.08, 0.04, paint(col), wx, prep.h + 0.07, prep.z + 0.12, 16);
  });

  // peels on a left-wall rail: tilted so blade + handle read, plus one on the counter with a pizza
  const wallX = -halfW + 0.28;
  addBox(g, 0.08, 0.06, 1.5, paint(C.woodDark), wallX, 1.72, -2.35);
  addCyl(g, 0.015, 0.015, 0.12, paint(C.steel), wallX + 0.08, 1.72, -2.75, 8);
  addCyl(g, 0.015, 0.015, 0.12, paint(C.steel), wallX + 0.08, 1.72, -2.35, 8);
  addCyl(g, 0.015, 0.015, 0.12, paint(C.steel), wallX + 0.08, 1.72, -1.95, 8);
  peel(g, wallX + 0.28, 1.55, -2.75, 0.18, false, true);
  peel(g, wallX + 0.32, 1.62, -2.35, -0.08, false, true);
  peel(g, wallX + 0.30, 1.52, -1.95, 0.22, false, true);
  peel(g, -3.15, 0.98, -1.55, 0.9, true);

  // Firewood crate at the front-left of the prep island, visible in the default shot
  const ovenP = layout.places.oven;
  addBox(g, 0.55, 0.08, 0.42, paint(C.woodDark), -3.55, 0.05, -1.22);
  addBox(g, 0.04, 0.34, 0.42, paint(C.wood), -3.80, 0.18, -1.22);
  addBox(g, 0.04, 0.34, 0.42, paint(C.wood), -3.30, 0.18, -1.22);
  addBox(g, 0.55, 0.04, 0.04, paint(C.wood), -3.55, 0.34, -1.02);
  addBox(g, 0.55, 0.04, 0.04, paint(C.wood), -3.55, 0.34, -1.42);
  for (let i = 0; i < 10; i++) {
    log(g, -3.72 + (i % 5) * 0.08, 0.10 + Math.floor(i / 5) * 0.09, -1.22 + (i % 3) * 0.04, 0.38, 0.4 + 0.15 * i);
  }
  // keep a small stack by the oven mouth too
  for (let i = 0; i < 6; i++) {
    log(g, ovenP.x - ovenP.w / 2 - 0.16 + (i % 3) * 0.1, 0.07 + Math.floor(i / 3) * 0.09, ovenP.z + 0.2, 0.4, 0.3 + 0.1 * i);
  }

  // hanging pans over prep
  addCyl(g, 0.012, 0.012, 2.2, paint(C.steel), -2.0, 2.15, -1.82, 8);
  const rail = g.children[g.children.length - 1];
  if (rail) rail.rotation.z = Math.PI / 2;
  hangingPan(g, -2.8, 2.0, -1.82, C.copper);
  hangingPan(g, -2.4, 2.0, -1.82, C.steel);
  hangingPan(g, -2.0, 2.0, -1.82, C.copper);
  hangingPan(g, -1.6, 2.0, -1.82, C.steel);

  // readable menu on the back wall, right of the brick oven — in the default frame
  const halfD = layout.meta.room.depth / 2;
  const backMenu = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.15), paint('#2a2218', { map: menuTex() }));
  backMenu.position.set(2.15, 1.95, -halfD + 0.22);
  quiet(backMenu, false);
  g.add(backMenu);
  addBox(g, 1.62, 1.22, 0.05, paint(C.woodDark), 2.15, 1.95, -halfD + 0.19);

  // checkered cloths on tables
  const check = paint('#f6f1e8', { map: checkTex() });
  for (const t of layout.places.tables) {
    addBox(g, 1.22, 0.012, 1.22, check, t.x, 0.755, t.z);
  }

  // readable menu on the right wall (in addition to the chalkboard GLB)
  const menu = layout.places.menu;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.5), paint('#2a2218', { map: menuTex() }));
  board.position.set(halfW - 0.2, 1.85, 0.55);
  board.rotation.y = -Math.PI / 2;
  quiet(board, false);
  g.add(board);
  addBox(g, 0.05, 1.58, 1.22, paint(C.woodDark), halfW - 0.24, 1.85, 0.55);

  // simple pendant over each table
  for (const t of layout.places.tables) {
    addCyl(g, 0.01, 0.01, 0.85, paint(C.copper), t.x, H - 0.55, t.z, 8);
    addCyl(g, 0.05, 0.2, 0.16, paint('#3a2418', { emissive: '#e8a04a', emissiveIntensity: 0.3 }), t.x, H - 1.05, t.z, 16, true);
    const bulb = addSphere(g, 0.035, basic('#fff0c8'), t.x, H - 1.04, t.z, 10);
    bulb.userData.keepBasic = true;
  }
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — Pizzeria · drag orbit · T toon · U unlit · 1/2/3 cams',
});
