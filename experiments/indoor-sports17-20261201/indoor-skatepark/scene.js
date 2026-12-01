import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, addCylX, addCylZ, noShadow,
  makeEnclosedShell, addDoor, labelMat, canvasTexture,
} from './scene_lib.js';

const plyA = () => toon('#dcc8a0');
const plyB = () => toon('#cbb48a');
const plyDark = () => toon('#8a7350');
const steel = () => toon('#8a9298');
const steelDark = () => toon('#3a3e44');
const chrome = () => toon('#c5ccd3');
const concrete = () => toon('#8a8680');
const wax = () => toon('#e8e4d4');
const rubber = () => toon('#1e1e20');

function plyTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#d8c49a';
    ctx.fillRect(0, 0, w, h);
    const plank = 64;
    for (let y = 0; y < h; y += plank) {
      ctx.fillStyle = (y / plank) % 2 === 0 ? '#d8c49a' : '#cbb48a';
      ctx.fillRect(0, y, w, plank - 3);
      ctx.fillStyle = 'rgba(80,60,30,0.28)';
      ctx.fillRect(0, y + plank - 3, w, 3);
      if ((y / plank) % 4 === 0) {
        ctx.fillStyle = 'rgba(80,60,30,0.12)';
        ctx.fillRect(0, y, w, 2);
      }
    }
  }, 512, 1024);
}

function warehouseFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#7a7670');
  const b = toon('#6e6a64');
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 12; j++) {
      noShadow(addBox(g, 0.98, 0.012, 0.98, (i + j) % 2 ? a : b,
        -W / 2 + 0.5 + i * 1.0, 0.006, -D / 2 + 0.5 + j * 1.0), true);
    }
  }
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#3a3a3e');
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 1.2 + i * ((D - 2.2) / 4);
    noShadow(addBox(g, W - 0.4, 0.14, 0.14, beam, 0, H - 0.2, z), true);
  }
  const can = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.85 });
  // industrial pendants are mostly GLBs; add a few can lights too
  for (const z of [-2.8, 0.2, 3.0]) {
    noShadow(addBox(g, W - 2.0, 0.04, 0.06, steelDark(), 0, H - 0.28, z), false);
    for (let i = 0; i < 5; i++) {
      const x = -4.8 + i * 2.4;
      noShadow(addCyl(g, 0.1, 0.12, 0.08, steel(), x, H - 0.34, z, 12), false);
      noShadow(addCyl(g, 0.05, 0.05, 0.04, can, x, H - 0.4, z, 10), false);
    }
  }
}

function wallSign(g, layout) {
  const a = layout.anchors.sign;
  const sign = labelMat(['WAREHOUSE', 'SKATEPARK'], '#1a1814', '#f6f0e6', 1400, 560, 160, {
    lines: [
      { text: 'WAREHOUSE', size: 120, color: '#f6f0e6' },
      { text: 'SKATEPARK', size: 160, color: '#f0d060' },
    ],
    border: '#f0d060',
    borderWidth: 18,
  });
  noShadow(addBox(g, 3.2, 1.05, 0.08, sign, a.x, a.y, a.z), false);
}

function quarterPipe(g, length, radius, deckW, ox, oy, oz, rotY, flip = 1) {
  // Riding along local Z; lip at local X = flip * radius, bowl opens toward X=0.
  const grp = new THREE.Group();
  const ply = toon('#ffffff', { map: plyTex(), side: THREE.DoubleSide });
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const a0 = (i / steps) * Math.PI / 2;
    const a1 = ((i + 1) / steps) * Math.PI / 2;
    const mid = (a0 + a1) / 2;
    const arc = radius * (a1 - a0) * 1.02;
    const x = flip * (radius - radius * Math.cos(mid));
    const y = radius * Math.sin(mid);
    const panel = addBox(grp, 0.06, arc, length, ply, x, y, 0);
    panel.rotation.z = flip * -mid;
  }
  const lipX = flip * radius;
  const lipY = radius;
  addBox(grp, deckW, 0.08, length, plyA(), lipX + flip * deckW / 2, lipY + 0.04, 0);
  // steel coping at the lip
  addCylZ(grp, 0.035, length + 0.06, chrome(), lipX, lipY + 0.06, 0, 12);
  // thin end ribs only — do not close the U with a side wall or a spanning lid
  for (const z of [-length / 2 + 0.03, length / 2 - 0.03]) {
    addBox(grp, 0.05, 0.18, 0.05, plyDark(), flip * 0.12, 0.1, z);
    addBox(grp, 0.05, 0.18, 0.05, plyDark(), lipX, lipY - 0.12, z);
  }
  grp.position.set(ox, oy, oz);
  grp.rotation.y = rotY;
  g.add(grp);
  return grp;
}

function halfPipe(g, layout) {
  const a = layout.anchors.halfpipe;
  const r = a.radius;
  const flat = a.flat;
  const len = a.length;
  const leftX = a.x - flat / 2;
  const rightX = a.x + flat / 2;
  // left QP opens toward +X (center)
  quarterPipe(g, len, r, 0.7, leftX, 0, a.z, 0, -1);
  // right QP opens toward -X
  quarterPipe(g, len, r, 0.7, rightX, 0, a.z, 0, 1);
  // flat bottom — leave the U open at both ends
  const ply = toon('#ffffff', { map: plyTex() });
  addBox(g, flat + 0.1, 0.06, len, ply, a.x, 0.03, a.z);
}

function funbox(g, layout) {
  const a = layout.anchors.funbox;
  const grp = new THREE.Group();
  const L = 2.4, W = 1.15, H = 0.72;
  addBox(grp, W, H, L * 0.55, plyA(), 0, H / 2, 0);
  // ramps on ±Z
  const ramp = (zSign) => {
    const r = addBox(grp, W, 0.07, 0.85, plyB(), 0, 0.22, zSign * (L * 0.28 + 0.2));
    r.rotation.x = zSign * -0.55;
  };
  ramp(1); ramp(-1);
  // metal flat rail along +X edge, slightly above the box
  addCylZ(grp, 0.028, L + 0.4, chrome(), W / 2 + 0.08, H + 0.22, 0, 12);
  addCyl(grp, 0.02, 0.02, H + 0.2, steelDark(), W / 2 + 0.08, (H + 0.2) / 2, -L * 0.35, 8);
  addCyl(grp, 0.02, 0.02, H + 0.2, steelDark(), W / 2 + 0.08, (H + 0.2) / 2, L * 0.35, 8);
  // waxed ledge on -X edge
  addBox(grp, 0.16, 0.07, L * 0.7, wax(), -W / 2 - 0.02, H + 0.02, 0);
  addBox(grp, 0.14, 0.04, L * 0.7, steel(), -W / 2 - 0.02, H - 0.03, 0);
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function bankRamp(g, layout) {
  const a = layout.anchors.bank;
  const grp = new THREE.Group();
  const bank = addBox(grp, 3.6, 0.1, 1.8, plyA(), 0, 0.45, 0);
  bank.rotation.x = -0.48;
  addBox(grp, 3.6, 0.9, 0.1, plyDark(), 0, 0.45, 0.85);
  addCylX(grp, 0.03, 3.65, chrome(), 0, 0.95, 0.88, 12); // coping at the top, against the back wall
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function skateboard(g, x, y, z, rotY, rotZ, deckColor) {
  const grp = new THREE.Group();
  addBox(grp, 0.2, 0.03, 0.72, toon(deckColor), 0, 0, 0);
  addBox(grp, 0.18, 0.025, 0.08, toon(deckColor), 0, 0.01, 0.34);
  addBox(grp, 0.18, 0.025, 0.08, toon(deckColor), 0, 0.01, -0.34);
  // trucks + wheels
  for (const sz of [-0.2, 0.2]) {
    addBox(grp, 0.16, 0.03, 0.05, steel(), 0, -0.03, sz);
    for (const wx of [-0.08, 0.08]) {
      addCylX(grp, 0.028, 0.035, rubber(), wx, -0.07, sz, 10);
    }
  }
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  grp.rotation.z = rotZ || 0;
  g.add(grp);
}

function boardRack(g, layout) {
  const a = layout.anchors.rack;
  const grp = new THREE.Group();
  addBox(grp, 0.12, 1.15, 1.35, steelDark(), 0, 0.58, 0);
  addBox(grp, 0.2, 0.05, 1.4, steel(), 0, 0.08, 0);
  const colors = ['#c0392b', '#1e5a9a', '#e0b025', '#2e8a4a', '#f0eee6'];
  for (let i = 0; i < 5; i++) {
    const z = -0.52 + i * 0.26;
    addBox(grp, 0.16, 0.04, 0.08, steel(), 0.12, 0.35, z);
    skateboard(grp, 0.18, 0.62, z, 0.15, 0.95, colors[i]);
  }
  const tag = labelMat('BOARDS', '#1a1814', '#f6f0e6', 512, 128, 72);
  noShadow(addBox(grp, 0.04, 0.16, 0.7, tag, -0.08, 1.25, 0), false);
  grp.position.set(a.x, 0, a.z);
  g.add(grp);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  warehouseFloor(g, layout);
  ceilingKit(g, layout);
  addDoor(g, layout, 'z+', 0.2, { color: '#3a3a3e', panel: '#2a2a2e', inset: '#1a1814' });
  wallSign(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  halfPipe(g, layout);
  funbox(g, layout);
  // quarter-pipe on the right, opening toward -X (into the park), riding along Z
  const q = layout.anchors.quarter;
  // lip toward the +X wall, bowl opening into the park
  quarterPipe(g, 3.6, 1.55, 0.7, q.x, 0, q.z, 0, 1);
  bankRamp(g, layout);
  boardRack(g, layout);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Indoor skatepark — T toon · U unlit · 1/2/3 cams' });
