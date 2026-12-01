import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, addCylX, addCylZ, noShadow,
  makeEnclosedShell, addWindowBay, addDoor, woodFloorTexture,
  labelMat, canvasTexture,
} from './scene_lib.js';

const oak = () => toon('#c4a06a');
const oakDark = () => toon('#8a6238');
const oakMid = () => toon('#b08a52');
const cream = () => toon('#efe4d4');
const pad = () => toon('#4a4540');
const chrome = () => toon('#c5ccd3');
const steel = () => toon('#8a9298');

function oakFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const mat = toon('#ffffff', { map: woodFloorTexture('#e0c49a', '#c9a878', 1024, 1024) });
  noShadow(addBox(g, W - 0.08, 0.016, D - 0.08, mat, 0, 0.008, 0), true);
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#d8c4a8');
  for (let i = 0; i < 4; i++) {
    const z = -D / 2 + 1.1 + i * ((D - 2.0) / 3);
    noShadow(addBox(g, W - 0.4, 0.08, 0.12, oakMid(), 0, H - 0.18, z), true);
  }
  const can = toon('#fff6e0', { emissive: '#ffe9b8', emissiveIntensity: 0.8 });
  for (const z of [-2.2, 0.2, 2.4]) {
    noShadow(addBox(g, W - 1.8, 0.03, 0.05, oakDark(), 0, H - 0.24, z), false);
    for (let i = 0; i < 5; i++) {
      const x = -3.4 + i * 1.7;
      noShadow(addCyl(g, 0.06, 0.07, 0.04, cream(), x, H - 0.27, z, 12), false);
      noShadow(addCyl(g, 0.035, 0.035, 0.025, can, x, H - 0.3, z, 10), false);
    }
  }
}

function windowsAndDoor(g, layout) {
  // tall daylight windows on both long walls, kept out of the close shot
  addWindowBay(g, layout, 'x+', 0.95, 2.55, -3.4, -0.6, { mullions: 3, glassColor: '#d8eef8', opacity: 0.38, outside: '#9ec4d8' });
  addWindowBay(g, layout, 'x+', 0.95, 2.55, 0.8, 3.5, { mullions: 3, glassColor: '#d8eef8', opacity: 0.38, outside: '#9ec4d8' });
  addWindowBay(g, layout, 'x-', 0.95, 2.55, -3.4, -0.6, { mullions: 3, glassColor: '#d8eef8', opacity: 0.38, outside: '#9ec4d8' });
  addWindowBay(g, layout, 'x-', 0.95, 2.55, 0.8, 3.5, { mullions: 3, glassColor: '#d8eef8', opacity: 0.38, outside: '#9ec4d8' });
  addDoor(g, layout, 'z+', 0, { color: '#8a5a3a', panel: '#c4a06a', inset: '#7a4a2e' });
}

function mirrorTex() {
  return canvasTexture((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 60, h);
    g.addColorStop(0, '#fbf8f4');
    g.addColorStop(0.35, '#e6ddd2');
    g.addColorStop(0.7, '#cfc3b4');
    g.addColorStop(1, '#b8a898');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const glint = ctx.createLinearGradient(0, 0, w, h);
    glint.addColorStop(0.4, 'rgba(255,255,255,0)');
    glint.addColorStop(0.48, 'rgba(255,255,255,0.85)');
    glint.addColorStop(0.56, 'rgba(255,255,255,0.1)');
    ctx.fillStyle = glint;
    ctx.beginPath();
    ctx.moveTo(w * 0.4, 0); ctx.lineTo(w * 0.62, 0);
    ctx.lineTo(w * 0.3, h); ctx.lineTo(w * 0.08, h);
    ctx.closePath();
    ctx.fill();
  }, 512, 1024);
}

function mirrorWall(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const frame = toon('#e8d8c4');
  const glass = toon('#ffffff', { map: mirrorTex(), emissive: '#e8ddd0', emissiveIntensity: 0.28 });
  for (const x of [-2.55, 0, 2.55]) {
    addBox(g, 2.5, 1.95, 0.05, frame, x, 1.35, z);
    addBox(g, 2.4, 1.85, 0.02, toon('#f4ece0'), x, 1.35, z + 0.03);
    noShadow(addBox(g, 2.3, 1.75, 0.02, glass, x, 1.35, z + 0.05), false);
  }
  const sign = labelMat('PILATES  ATELIER', '#5a3a28', '#f7f1e8', 1400, 280, 120, { border: '#c4a06a', borderWidth: 16 });
  noShadow(addBox(g, 3.4, 0.42, 0.05, sign, 0, 2.55, z + 0.08), false);
}

function reformer(g, x, z, rotY, springShift = 0) {
  const grp = new THREE.Group();
  const L = 2.35;
  // wood frame rails
  addBox(grp, 0.07, 0.12, L, oakDark(), -0.32, 0.28, 0);
  addBox(grp, 0.07, 0.12, L, oakDark(), 0.32, 0.28, 0);
  addBox(grp, 0.72, 0.08, 0.1, oak(), 0, 0.26, -L / 2 + 0.04);
  addBox(grp, 0.72, 0.08, 0.1, oak(), 0, 0.26, L / 2 - 0.04);
  // legs
  for (const [lx, lz] of [[-0.3, -1.05], [0.3, -1.05], [-0.3, 1.05], [0.3, 1.05]]) {
    addCyl(grp, 0.035, 0.04, 0.24, oakDark(), lx, 0.12, lz, 10);
  }
  // sliding carriage (slightly toward the head / +Z)
  const cy = 0.4;
  const cz = 0.18;
  addBox(grp, 0.58, 0.06, 0.95, oakMid(), 0, cy, cz);
  addBox(grp, 0.54, 0.05, 0.9, pad(), 0, cy + 0.055, cz);
  // headrest at +Z end of carriage
  addBox(grp, 0.22, 0.04, 0.18, pad(), 0, cy + 0.1, cz + 0.42);
  // shoulder blocks
  addBox(grp, 0.08, 0.14, 0.08, pad(), -0.14, cy + 0.14, cz + 0.28);
  addBox(grp, 0.08, 0.14, 0.08, pad(), 0.14, cy + 0.14, cz + 0.28);
  // carriage wheels on rails
  addCylX(grp, 0.03, 0.08, chrome(), -0.32, 0.36, cz - 0.3, 10);
  addCylX(grp, 0.03, 0.08, chrome(), 0.32, 0.36, cz - 0.3, 10);
  addCylX(grp, 0.03, 0.08, chrome(), -0.32, 0.36, cz + 0.3, 10);
  addCylX(grp, 0.03, 0.08, chrome(), 0.32, 0.36, cz + 0.3, 10);

  // footbar at -Z (foot end)
  addBox(grp, 0.08, 0.22, 0.08, oakDark(), -0.28, 0.52, -1.02);
  addBox(grp, 0.08, 0.22, 0.08, oakDark(), 0.28, 0.52, -1.02);
  addCylX(grp, 0.028, 0.62, chrome(), 0, 0.66, -1.02, 12);
  addCylX(grp, 0.032, 0.5, pad(), 0, 0.66, -1.02, 12);

  // colored resistance springs under the frame, foot end to carriage
  const cols = ['#c0392b', '#1e5a9a', '#e0b025', '#2e8a4a', '#f4f0e4'];
  for (let i = 0; i < 5; i++) {
    const sx = -0.2 + i * 0.1;
    const attached = (i + springShift) % 5 !== 4;
    const z1 = attached ? cz - 0.45 : -0.85;
    addCylZ(grp, 0.012, attached ? 0.7 : 0.22, toon(cols[i]), sx, 0.3, ( -1.05 + z1) / 2, 8);
  }

  // pulley posts + ropes / straps at the head (+Z)
  addCyl(grp, 0.018, 0.018, 0.7, chrome(), -0.3, 0.7, 1.12, 8);
  addCyl(grp, 0.018, 0.018, 0.7, chrome(), 0.3, 0.7, 1.12, 8);
  addCylX(grp, 0.015, 0.12, chrome(), -0.3, 1.05, 1.12, 8);
  addCylX(grp, 0.015, 0.12, chrome(), 0.3, 1.05, 1.12, 8);
  // ropes down to loops
  addCyl(grp, 0.007, 0.007, 0.55, toon('#d8c8b0'), -0.38, 0.75, 1.12, 6);
  addCyl(grp, 0.007, 0.007, 0.55, toon('#d8c8b0'), 0.38, 0.75, 1.12, 6);
  // padded loops / straps
  const loop = (lx) => {
    addCyl(grp, 0.05, 0.05, 0.02, pad(), lx, 0.48, 1.12, 12);
    addCyl(grp, 0.035, 0.035, 0.02, toon('#3a3834'), lx, 0.48, 1.12, 12);
  };
  loop(-0.38); loop(0.38);

  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function cadillac(g, layout) {
  const a = layout.anchors.cadillac;
  const grp = new THREE.Group();
  const L = 2.15, W = 0.72, H = 1.85;
  // table
  addBox(grp, W, 0.08, L, oak(), 0, 0.55, 0);
  addBox(grp, W - 0.06, 0.06, L - 0.06, pad(), 0, 0.62, 0);
  for (const [x, z] of [[-0.3, -0.9], [0.3, -0.9], [-0.3, 0.9], [0.3, 0.9]]) {
    addCyl(grp, 0.03, 0.04, 0.52, oakDark(), x, 0.26, z, 10);
  }
  // four posts + canopy
  for (const [x, z] of [[-0.34, -1.02], [0.34, -1.02], [-0.34, 1.02], [0.34, 1.02]]) {
    addCyl(grp, 0.022, 0.022, H - 0.1, chrome(), x, 0.55 + (H - 0.1) / 2, z, 10);
  }
  addBox(grp, 0.72, 0.04, 0.04, chrome(), 0, H + 0.12, -1.02);
  addBox(grp, 0.72, 0.04, 0.04, chrome(), 0, H + 0.12, 1.02);
  addBox(grp, 0.04, 0.04, L + 0.12, chrome(), -0.34, H + 0.12, 0);
  addBox(grp, 0.04, 0.04, L + 0.12, chrome(), 0.34, H + 0.12, 0);
  // push-through bar
  addCylX(grp, 0.018, 0.7, chrome(), 0, 1.35, -1.02, 10);
  // hanging trapeze bar + springs
  addCyl(grp, 0.008, 0.008, 0.35, toon('#c0392b'), -0.18, H - 0.1, 0.15, 6);
  addCyl(grp, 0.008, 0.008, 0.35, toon('#1e5a9a'), 0.18, H - 0.1, 0.15, 6);
  addCylX(grp, 0.016, 0.5, chrome(), 0, H - 0.28, 0.15, 10);
  addBox(grp, 0.08, 0.04, 0.12, pad(), -0.22, H - 0.28, 0.15);
  addBox(grp, 0.08, 0.04, 0.12, pad(), 0.22, H - 0.28, 0.15);
  // side arm springs
  addCylX(grp, 0.01, 0.35, toon('#e0b025'), -0.5, 1.15, 0.85, 8);
  addCylX(grp, 0.01, 0.35, toon('#2e8a4a'), 0.5, 1.15, 0.85, 8);
  // fuzzy loops
  addCyl(grp, 0.045, 0.045, 0.08, toon('#c8a090'), -0.15, 1.2, 0.15, 10);
  addCyl(grp, 0.045, 0.045, 0.08, toon('#c8a090'), 0.15, 1.2, 0.15, 10);

  grp.position.set(a.x, 0, a.z);
  grp.rotation.y = 0;
  g.add(grp);
}

function ringsAndBalls(g, layout) {
  const a = layout.anchors.shelf;
  // magic circles standing on a low console under / beside the wall shelf
  addBox(g, 0.36, 0.42, 1.15, oakDark(), a.x - 0.25, 0.21, a.z + 0.8);
  addBox(g, 0.34, 0.04, 1.12, oak(), a.x - 0.25, 0.43, a.z + 0.8);
  // rings
  for (const [z, col] of [[0.45, '#8a5a48'], [0.75, '#5a3a28'], [1.05, '#c4a06a']]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 20), toon(col));
    ring.rotation.y = Math.PI / 2;
    ring.position.set(a.x - 0.25, 0.6, a.z + z);
    ring.castShadow = true;
    g.add(ring);
  }
  // soft balls
  const ball = (x, y, z, r, col) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), toon(col));
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
  };
  ball(a.x - 0.25, 0.55, a.z + 1.28, 0.1, '#e8c4b0');
  ball(a.x - 0.22, 0.52, a.z + 0.2, 0.08, '#d8e8c8');
  ball(5.15, 1.42, a.z + 0.35, 0.09, '#f0a8a0');
  ball(5.15, 1.4, a.z - 0.55, 0.07, '#c8dce8');
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  oakFloor(g, layout);
  ceilingKit(g, layout);
  windowsAndDoor(g, layout);
  mirrorWall(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  layout.fixtures.reformers.forEach((r, i) => reformer(g, r.x, r.z, r.rotationY, i));
  cadillac(g, layout);
  ringsAndBalls(g, layout);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Pilates reformer studio — T toon · U unlit · 1/2/3 cams' });
