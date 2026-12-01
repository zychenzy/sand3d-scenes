import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, addCylX, addCylZ, noShadow,
  makeEnclosedShell, addDoor, labelMat, canvasTexture,
} from './scene_lib.js';

const steel = () => toon('#6a7076');
const steelDark = () => toon('#3a3e44');
const chrome = () => toon('#c5ccd3');
const rubber = () => toon('#1e1e20');
const oak = () => toon('#c4a06a');
const oakDark = () => toon('#8a6238');

const IWF = {
  red: '#c0392b',
  blue: '#1e5aaa',
  yellow: '#e0b025',
  green: '#2e8a4a',
  white: '#f0eee6',
  black: '#2a2a2e',
};

function gymFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#2c2c30');
  const b = toon('#242428');
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 12; j++) {
      noShadow(addBox(g, 0.84, 0.012, 0.8, (i + j) % 2 ? a : b,
        -W / 2 + 0.46 + i * 0.86, 0.006, -D / 2 + 0.45 + j * 0.82), true);
    }
  }
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#3a3a3e');
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 1.0 + i * ((D - 1.8) / 4);
    noShadow(addBox(g, W - 0.3, 0.12, 0.12, beam, 0, H - 0.18, z), true);
  }
  const can = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.85 });
  for (const z of [-2.6, 0.0, 2.4]) {
    noShadow(addBox(g, W - 1.8, 0.04, 0.06, steelDark(), 0, H - 0.24, z), false);
    for (let i = 0; i < 6; i++) {
      const x = -4.4 + i * 1.76;
      noShadow(addCyl(g, 0.08, 0.09, 0.05, steel(), x, H - 0.28, z, 12), false);
      noShadow(addCyl(g, 0.045, 0.045, 0.03, can, x, H - 0.32, z, 10), false);
    }
  }
}

function frontWall(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const banner = labelMat('BARBELL  CLUB', '#1a1a1c', '#f6f0e6', 1600, 320, 140, { border: '#c0392b', borderWidth: 18 });
  noShadow(addBox(g, 4.2, 0.55, 0.06, banner, 0, 3.25, z + 0.06), false);
  // LED gym timer
  addBox(g, 1.35, 0.7, 0.08, steelDark(), 0, 2.45, z + 0.04);
  const timer = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#0a0c0e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2a2e32';
    ctx.fillRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#c0392b';
    ctx.font = '700 64px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ROUND  3', w / 2, 68);
    ctx.fillStyle = '#f4f0e6';
    ctx.font = '700 128px Inter, sans-serif';
    ctx.fillText('01:24', w / 2, 185);
  }, 768, 320);
  noShadow(addBox(g, 1.22, 0.56, 0.03, toon('#ffffff', { map: timer, emissive: '#441810', emissiveIntensity: 0.35 }), 0, 2.45, z + 0.09), false);
}

function plate(g, r, t, color, x, y, z, axis = 'x') {
  // True circular bumper: CylinderGeometry(r, r, thickness, 32) at uniform scale.
  // axis 'x' = coaxial with a barbell sleeve; 'z' = coaxial with a plate-tree peg.
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t, 32), toon(color));
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);
  // Subtle face rims so stacked discs read as separate round plates, not a fused capsule.
  const rimT = Math.min(0.007, t * 0.2);
  const rimMat = toon(color);
  for (const side of [1, -1]) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.003, r - 0.004, rimT, 32), rimMat);
    rim.position.y = side * (t / 2 - rimT * 0.35);
    rim.castShadow = true;
    rim.receiveShadow = true;
    grp.add(rim);
  }
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, t + 0.006, 20), steel());
  grp.add(collar);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, t + 0.012, 20), chrome());
  grp.add(hub);
  if (axis === 'z') grp.rotation.x = Math.PI / 2;
  else grp.rotation.z = Math.PI / 2;
  grp.position.set(x, y, z);
  grp.scale.set(1, 1, 1);
  g.add(grp);
  return grp;
}

function barbell(g, x, y, z, rotY, load) {
  const grp = new THREE.Group();
  addCylX(grp, 0.014, 2.2, chrome(), 0, 0, 0, 10);
  addCylX(grp, 0.025, 0.42, chrome(), -0.95, 0, 0, 10);
  addCylX(grp, 0.025, 0.42, chrome(), 0.95, 0, 0, 10);
  // knurl rings
  addCylX(grp, 0.016, 0.04, steelDark(), -0.42, 0, 0, 8);
  addCylX(grp, 0.016, 0.04, steelDark(), 0.42, 0, 0, 8);
  let ox = 0.78;
  for (const p of load) {
    plate(grp, p.r, p.t, p.c, ox, 0, 0, 'x');
    plate(grp, p.r, p.t, p.c, -ox, 0, 0, 'x');
    ox += p.t + 0.01;
  }
  // collars
  addCylX(grp, 0.03, 0.04, steelDark(), ox + 0.01, 0, 0, 10);
  addCylX(grp, 0.03, 0.04, steelDark(), -(ox + 0.01), 0, 0, 10);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function platform(g, ax) {
  const w = ax.w, d = ax.d;
  addBox(g, w, 0.08, d, toon('#141416'), ax.x, 0.04, ax.z);
  addBox(g, w + 0.04, 0.02, d + 0.04, toon('#3a3a3e'), ax.x, 0.09, ax.z);
  addBox(g, 0.9, 0.07, d - 0.16, oak(), ax.x, 0.085, ax.z);
  addBox(g, 0.9, 0.008, d - 0.16, oakDark(), ax.x, 0.122, ax.z);
  // thin white center line
  noShadow(addBox(g, 0.03, 0.01, d - 0.3, toon('#f0eee6'), ax.x, 0.13, ax.z), true);
}

function squatRack(g, x, z) {
  const grp = new THREE.Group();
  const H = 2.35;
  // 4-post rack
  for (const [px, pz] of [[-0.55, -0.4], [0.55, -0.4], [-0.55, 0.45], [0.55, 0.45]]) {
    addBox(grp, 0.07, H, 0.07, steelDark(), px, H / 2, pz);
    // hole strip
    for (let i = 0; i < 10; i++) {
      addBox(grp, 0.08, 0.02, 0.02, steel(), px, 0.55 + i * 0.18, pz + 0.03);
    }
  }
  addBox(grp, 1.18, 0.06, 0.06, steel(), 0, H - 0.04, -0.4);
  addBox(grp, 1.18, 0.06, 0.06, steel(), 0, H - 0.04, 0.45);
  addCylX(grp, 0.018, 1.18, chrome(), 0, H - 0.02, 0.02, 10); // pull-up
  // J-hooks
  addBox(grp, 0.08, 0.06, 0.16, chrome(), -0.55, 1.55, 0.08);
  addBox(grp, 0.08, 0.06, 0.16, chrome(), 0.55, 1.55, 0.08);
  // safety arms
  addBox(grp, 0.08, 0.05, 0.7, steel(), -0.55, 0.95, 0.05);
  addBox(grp, 0.08, 0.05, 0.7, steel(), 0.55, 0.95, 0.05);
  // cross members at base
  addBox(grp, 1.18, 0.06, 0.06, steelDark(), 0, 0.06, -0.4);
  addBox(grp, 1.18, 0.06, 0.06, steelDark(), 0, 0.06, 0.45);
  grp.position.set(x, 0, z);
  g.add(grp);
}

function plateTree(g, x, z, rotY = 0) {
  const grp = new THREE.Group();
  addBox(grp, 0.4, 0.06, 0.7, steelDark(), 0, 0.05, 0);
  addCyl(grp, 0.03, 0.03, 1.15, steel(), 0, 0.62, 0, 10);
  // Horns point along +Z; every bumper is a circular disc coaxial with its peg
  // (never offset sideways, which fused silhouettes into ovals with a row of hubs).
  const horns = [
    { y: 0.95, r: 0.225, t: 0.05, c: IWF.red, n: 4 },
    { y: 0.7, r: 0.205, t: 0.045, c: IWF.blue, n: 3 },
    { y: 0.48, r: 0.185, t: 0.04, c: IWF.yellow, n: 3 },
    { y: 0.28, r: 0.16, t: 0.035, c: IWF.green, n: 3 },
  ];
  const gap = 0.014;
  const first = 0.08;
  for (const h of horns) {
    const stack = h.n * h.t + (h.n - 1) * gap;
    const tip = first + stack + 0.045;
    const hornLen = tip + 0.02;
    addCylZ(grp, 0.018, hornLen, chrome(), 0, h.y, hornLen / 2 - 0.02, 12);
    for (let i = 0; i < h.n; i++) {
      const pz = first + h.t / 2 + i * (h.t + gap);
      plate(grp, h.r, h.t, h.c, 0, h.y, pz, 'z');
    }
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function chalkBowl(g, layout) {
  const a = layout.anchors.chalk;
  const grp = new THREE.Group();
  addCyl(grp, 0.08, 0.12, 0.7, steelDark(), 0, 0.35, 0, 12);
  addCyl(grp, 0.16, 0.16, 0.04, steel(), 0, 0.72, 0, 16);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), steel());
  bowl.rotation.x = Math.PI;
  bowl.position.set(0, 0.86, 0);
  bowl.castShadow = true;
  grp.add(bowl);
  const chalk = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon('#f4f0e6'));
  chalk.position.set(0, 0.78, 0);
  chalk.castShadow = true;
  grp.add(chalk);
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function kettlebells(g, layout) {
  const a = layout.anchors.kettlebells;
  const grp = new THREE.Group();
  addBox(grp, 0.4, 0.08, 1.7, steelDark(), 0, 0.04, 0);
  const cols = ['#1e1e20', '#c0392b', '#1e5aaa', '#e0b025', '#2e8a4a', '#8a3a8a'];
  const sizes = [0.12, 0.13, 0.14, 0.15, 0.16, 0.17];
  for (let i = 0; i < 6; i++) {
    const z = -0.75 + i * 0.28;
    const r = sizes[i];
    const body = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), toon(cols[i]));
    body.position.set(0, r + 0.08, z);
    body.castShadow = true; body.receiveShadow = true;
    grp.add(body);
    // handle
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 16, Math.PI), chrome());
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, r + 0.16, z);
    handle.castShadow = true;
    grp.add(handle);
  }
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  gymFloor(g, layout);
  ceilingKit(g, layout);
  addDoor(g, layout, 'z+', 0, { color: '#3a3a3e', panel: '#2a2a2e', inset: '#1a1a1c' });
  frontWall(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const A = layout.anchors.platformA;
  const B = layout.anchors.platformB;
  platform(g, A);
  platform(g, B);
  squatRack(g, A.x, A.z - 0.85);
  squatRack(g, B.x, B.z - 0.85);
  const load = [
    { r: 0.225, t: 0.05, c: IWF.red },
    { r: 0.205, t: 0.045, c: IWF.blue },
    { r: 0.16, t: 0.035, c: IWF.green },
  ];
  // bars in the J-hooks
  barbell(g, A.x, 1.58, A.z - 0.78, 0, load);
  barbell(g, B.x, 1.58, B.z - 0.78, 0, [load[0], load[2]]);
  // a bar resting on platform A toward the camera
  barbell(g, A.x, 0.22, A.z + 0.85, 0.15, [{ r: 0.185, t: 0.04, c: IWF.yellow }]);
  plateTree(g, 0, -0.15, 0);
  plateTree(g, 0, 2.35, Math.PI);
  chalkBowl(g, layout);
  kettlebells(g, layout);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Weightlifting box — T toon · U unlit · 1/2/3 cams' });
