import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const wood = () => toon('#3a5558');
const woodDark = () => toon('#2a3e40');
const frame = () => toon('#2a3234');
const tileA = () => toon('#7a8a90');
const tileB = () => toon('#6a7c84');
const grout = () => toon('#c5d0d4');
const netMat = () => toon('#d8e0a8');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}
function addCylZ(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

function wetTileFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  noShadow(addBox(g, W - 0.1, 0.02, D - 0.1, grout(), 0, 0.005, 0), true);
  const s = 0.36;
  const nx = Math.ceil((W - 0.24) / s);
  const nz = Math.ceil((D - 0.24) / s);
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const x = -((nx * s) / 2) + s / 2 + ix * s;
      const z = -((nz * s) / 2) + s / 2 + iz * s;
      const wet = (ix + iz) % 7 === 0;
      const mat = wet ? toon('#5a7380') : ((ix + iz) % 2 ? tileB() : tileA());
      noShadow(addBox(g, s - 0.025, 0.016, s - 0.025, mat, x, 0.014, z), true);
    }
  }
}

function beams(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.65 + i * ((D - 1.3) / 4);
    addBox(g, W - 0.2, 0.1, 0.1, woodDark(), 0, H - 0.24, z);
  }
}

function signage(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const mat = labelMat(['AQUARIUM', 'FISH & PLANTS'], {
    w: 1200, h: 420, bg: '#0a3a48', fg: '#d8f4f0',
    fonts: ['700 140px "Noto Sans", Inter, sans-serif', '700 90px "Noto Sans", Inter, sans-serif'],
    border: '#3aaa9a', borderW: 16, gap: 1.05,
  });
  addBox(g, 2.2, 0.62, 0.04, mat, 0, 2.45, z);
  const cn = labelMat('水族店', {
    w: 640, h: 180, bg: '#0a3a48', fg: '#d8f4f0',
    font: '700 110px "Noto Serif CJK SC", "Noto Serif CJK JP", serif',
  });
  addBox(g, 0.85, 0.24, 0.03, cn, 0, 2.05, z);
}

const GRAVEL = ['#c46a28', '#2a6aaa', '#1a1a1c', '#c4a050', '#3a8a5a', '#8a3a28'];
const WATER = [
  { c: '#2a8a9a', e: '#1a6070' },
  { c: '#1a6a88', e: '#0a4860' },
  { c: '#2a7a6a', e: '#1a5848' },
  { c: '#3a6aaa', e: '#1a4878' },
];
const FISH = ['#f0a020', '#d82828', '#f0e8d0', '#2a6ad8', '#e858a0', '#38c0b0'];

function tank(g, x, y, z, rotY, variant, fishScale = 1) {
  const grp = new THREE.Group();
  const tw = 0.72;
  const th = 0.5;
  const td = 0.44;
  addBox(grp, tw + 0.05, 0.045, td + 0.05, frame(), 0, -th / 2, 0);
  addBox(grp, tw + 0.05, 0.06, td + 0.05, frame(), 0, th / 2, 0);
  addBox(grp, 0.035, th, td + 0.05, frame(), -tw / 2, 0, 0);
  addBox(grp, 0.035, th, td + 0.05, frame(), tw / 2, 0, 0);
  addBox(grp, tw + 0.05, th, 0.03, frame(), 0, 0, -td / 2);
  // hollow interior: lining, gravel, plants and fish stay visible
  addBox(grp, tw - 0.07, th - 0.12, 0.012, toon('#102428'), 0, -0.02, -td / 2 + 0.03);
  const gravCol = GRAVEL[variant % GRAVEL.length];
  const grav = toon(gravCol);
  addBox(grp, tw - 0.1, 0.08, td - 0.12, grav, 0, -th / 2 + 0.07, 0.02);
  for (let i = 0; i < 6; i++) {
    addBox(grp, 0.06, 0.035, 0.05, grav, -0.24 + i * 0.09, -th / 2 + 0.12, 0.08 + (i % 2) * 0.06);
  }
  const leaf = toon('#2a8a48', { emissive: '#1a5a30', emissiveIntensity: 0.25 });
  addCyl(grp, 0.014, 0.03, 0.28, leaf, -0.16, -0.01, 0.0, 6);
  addCyl(grp, 0.05, 0.012, 0.12, leaf, -0.16, 0.14, 0.0, 6);
  addCyl(grp, 0.012, 0.02, 0.22, leaf, 0.18, -0.04, 0.06, 6);
  addCyl(grp, 0.035, 0.01, 0.09, leaf, 0.18, 0.08, 0.06, 6);
  addBox(grp, 0.05, 0.2, 0.012, leaf, 0.0, 0.02, -0.08);
  addBox(grp, 0.05, 0.16, 0.012, leaf, 0.06, 0.0, -0.06);
  function fish(fx, fy, fz, col, style = 'tetra', s = 1, heading = 0) {
    const fg = new THREE.Group();
    const m = toon(col, { emissive: col, emissiveIntensity: 0.35 });
    const fin = toon(col, { emissive: col, emissiveIntensity: 0.25 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.045 * s, 10, 8), m);
    if (style === 'angel') body.scale.set(0.95, 1.7, 0.32);
    else if (style === 'gold') body.scale.set(1.45, 1.05, 0.75);
    else body.scale.set(1.55, 0.72, 0.42);
    body.castShadow = false;
    body.receiveShadow = false;
    fg.add(body);
    // forked / fan tail
    const tailH = style === 'angel' ? 0.07 * s : style === 'gold' ? 0.055 * s : 0.042 * s;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(tailH, 0.07 * s, 4), fin);
    tail.rotation.z = Math.PI / 2;
    tail.position.set(-0.07 * s, 0, 0);
    if (style === 'angel') tail.scale.set(1.6, 1, 0.25);
    if (style === 'gold') {
      tail.scale.set(1.1, 1.3, 0.35);
      const tail2 = tail.clone();
      tail2.rotation.z = Math.PI / 2 + 0.4;
      tail2.position.set(-0.065 * s, -0.01 * s, 0);
      fg.add(tail2);
    }
    tail.castShadow = false;
    tail.receiveShadow = false;
    fg.add(tail);
    // dorsal fin — tall on angelfish so the silhouette reads at mid distance
    const dors = new THREE.Mesh(new THREE.ConeGeometry(style === 'angel' ? 0.045 * s : 0.022 * s, style === 'angel' ? 0.1 * s : 0.045 * s, 3), fin);
    dors.position.set(0.0, style === 'angel' ? 0.09 * s : 0.04 * s, 0);
    dors.rotation.z = style === 'angel' ? 0.15 : 0.35;
    dors.castShadow = false;
    dors.receiveShadow = false;
    fg.add(dors);
    if (style === 'angel') {
      const anal = dors.clone();
      anal.position.y = -0.09 * s;
      anal.rotation.z = Math.PI - 0.15;
      fg.add(anal);
    }
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.007 * s, 6, 6), toon('#1a1a1c'));
    eye.position.set(0.035 * s, 0.008 * s, 0.016 * s);
    fg.add(eye);
    fg.position.set(fx, fy, fz);
    fg.rotation.y = heading;
    grp.add(fg);
  }
  const pal = FISH[variant % FISH.length];
  const styles = ['tetra', 'gold', 'angel'];
  const st = styles[variant % 3];
  const st2 = styles[(variant + 1) % 3];
  // Sit close to the front glass. Back-wall tanks use a larger scale so silhouettes hold at mid distance.
  const fs = fishScale;
  fish(-0.1, 0.06, 0.16, pal, st, (st === 'angel' ? 1.25 : 1.2) * fs, 0.15);
  fish(0.16, -0.02, 0.13, FISH[(variant + 2) % FISH.length], st2, 1.05 * fs, -0.35);
  if (st === 'tetra' || fs > 1) fish(0.02, 0.1, 0.11, pal, fs > 1 ? 'angel' : 'tetra', (fs > 1 ? 1.15 : 0.85) * fs, 0.5);
  const water = WATER[variant % WATER.length];
  noShadow(addBox(grp, tw - 0.08, 0.014, td - 0.1, toon(water.c, { emissive: water.e, emissiveIntensity: 0.35, transparent: true, opacity: 0.55 }), 0, th / 2 - 0.08, 0.02), true);
  noShadow(addBox(grp, tw - 0.06, th - 0.1, 0.012, toon('#b8dce8', { emissive: water.e, emissiveIntensity: 0.12, transparent: true, opacity: 0.22 }), 0, 0, td / 2 - 0.02), false);
  noShadow(addBox(grp, tw - 0.12, 0.016, td - 0.12, toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 1.0 }), 0, th / 2 - 0.02, 0), false);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function tankBanks(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const rows = 3;
  const bays = 6;
  const z0 = -2.35;
  const zStep = 0.78;
  const y0 = 0.42;
  const yStep = 0.58;
  // cabinet plinths
  // Thin cabinets stay against the wall, behind the tank fronts.
  addBox(g, 0.28, 1.85, bays * zStep + 0.15, woodDark(), -W / 2 + 0.16, 0.92, z0 + ((bays - 1) * zStep) / 2);
  addBox(g, 0.28, 1.85, bays * zStep + 0.15, woodDark(), W / 2 - 0.16, 0.92, z0 + ((bays - 1) * zStep) / 2);
  let v = 0;
  for (let b = 0; b < bays; b++) {
    const z = z0 + b * zStep;
    for (let r = 0; r < rows; r++) {
      tank(g, -W / 2 + 0.58, y0 + r * yStep, z, Math.PI / 2, v++);
      tank(g, W / 2 - 0.58, y0 + r * yStep, z, -Math.PI / 2, v++);
    }
  }
  // a short back wall bank (not a giant exhibition tank)
  addBox(g, 2.5, 1.25, 0.5, woodDark(), 0, 0.62, -D / 2 + 0.35);
  tank(g, -0.7, 0.42, -D / 2 + 0.42, 0, 3, 1.38);
  tank(g, 0.1, 0.42, -D / 2 + 0.42, 0, 5, 1.38);
  tank(g, 0.9, 0.42, -D / 2 + 0.42, 0, 7, 1.38);
  tank(g, -0.7, 1.0, -D / 2 + 0.42, 0, 4, 1.38);
  tank(g, 0.1, 1.0, -D / 2 + 0.42, 0, 6, 1.38);
  tank(g, 0.9, 1.0, -D / 2 + 0.42, 0, 8, 1.38);
}

function equipmentShelf(g, layout) {
  const { depth: D } = layout.meta.room;
  const grp = new THREE.Group();
  // Open case facing +Z: thin back, sides, top, four shelves — not a solid cabinet.
  addBox(grp, 1.35, 1.7, 0.04, woodDark(), 0, 0.85, -0.16);
  addBox(grp, 0.05, 1.7, 0.36, woodDark(), -0.65, 0.85, 0);
  addBox(grp, 0.05, 1.7, 0.36, woodDark(), 0.65, 0.85, 0);
  addBox(grp, 1.35, 0.04, 0.36, wood(), 0, 0.04, 0);
  addBox(grp, 1.35, 0.04, 0.36, wood(), 0, 0.48, 0);
  addBox(grp, 1.35, 0.04, 0.36, wood(), 0, 0.92, 0);
  addBox(grp, 1.35, 0.04, 0.36, wood(), 0, 1.36, 0);
  addBox(grp, 1.35, 0.04, 0.36, wood(), 0, 1.72, 0);
  // nets hanging on the top shelf, hoops facing the room
  function net(x, y) {
    addCyl(grp, 0.01, 0.01, 0.42, wood(), x, y, 0.02, 6);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 16), wood());
    hoop.position.set(x, y - 0.28, 0.04);
    hoop.castShadow = true;
    hoop.receiveShadow = true;
    grp.add(hoop);
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), netMat());
    mesh.position.set(x, y - 0.28, 0.04);
    grp.add(mesh);
  }
  net(-0.4, 1.62);
  net(-0.1, 1.62);
  net(0.2, 1.62);
  // food cans on the lower shelves
  const cans = ['#c41c1c', '#d8a020', '#2a6a8a', '#3a8a48'];
  for (let i = 0; i < 10; i++) {
    const x = -0.5 + (i % 5) * 0.2;
    const y = 0.18 + Math.floor(i / 5) * 0.22;
    addCyl(grp, 0.05, 0.05, 0.11, toon(cans[i % 4]), x, y, 0.04, 10);
    addCyl(grp, 0.051, 0.051, 0.02, toon('#f0e8d0'), x, y + 0.055, 0.04, 10);
  }
  // filter boxes on the middle shelf
  for (let i = 0; i < 3; i++) {
    addBox(grp, 0.28, 0.22, 0.18, toon('#4a5a62'), -0.4 + i * 0.4, 1.06, 0.04);
    addBox(grp, 0.16, 0.04, 0.12, toon('#1a8a8a'), -0.4 + i * 0.4, 1.19, 0.06);
  }
  const tag = labelMat('器具 / FOOD', {
    w: 640, h: 140, bg: '#0a3a48', fg: '#d8f4f0',
    font: '700 64px "Noto Sans", "Noto Serif CJK SC", sans-serif',
  });
  addBox(grp, 0.7, 0.16, 0.03, tag, 0, 1.86, 0.04);
  // Against the back wall, to the right of the short tank bank.
  grp.position.set(2.55, 0, -D / 2 + 0.38);
  g.add(grp);
}

function sumpCabinet(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const grp = new THREE.Group();
  addBox(grp, 0.7, 0.85, 1.1, woodDark(), 0, 0.42, 0);
  addBox(grp, 0.66, 0.08, 1.06, wood(), 0, 0.86, 0);
  // sight glass
  noShadow(addBox(grp, 0.02, 0.4, 0.5, toon('#3a8a9a', { emissive: '#1a5868', emissiveIntensity: 0.35 }), 0.36, 0.45, 0), true);
  addBox(grp, 0.03, 0.44, 0.54, frame(), 0.35, 0.45, 0);
  // pipes
  addCyl(grp, 0.03, 0.03, 0.7, toon('#2a4a50'), -0.15, 1.2, -0.2, 8);
  addCyl(grp, 0.03, 0.03, 0.7, toon('#2a4a50'), 0.1, 1.2, -0.2, 8);
  addCylX(grp, 0.03, 0.5, toon('#2a4a50'), -0.02, 1.52, -0.2, 8);
  addCylZ(grp, 0.03, 0.4, toon('#2a4a50'), -0.15, 1.52, -0.05, 8);
  const tag = labelMat('SUMP', {
    w: 384, h: 140, bg: '#0a3a48', fg: '#d8f4f0',
    font: '700 80px "Noto Sans", sans-serif',
  });
  addBox(grp, 0.35, 0.12, 0.02, tag, 0, 0.7, 0.56);
  grp.position.set(-W / 2 + 0.55, 0, D / 2 - 1.35);
  g.add(grp);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.08 });
  wetTileFloor(g, layout);
  beams(g, layout);
  signage(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  tankBanks(g, layout);
  equipmentShelf(g, layout);
  sumpCabinet(g, layout);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Aquarium shop — T toon · U unlit · 1/2/3 cams',
});
