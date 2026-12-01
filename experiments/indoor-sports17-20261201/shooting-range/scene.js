import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  labelMat, canvasTexture,
} from './scene_lib.js';

const wood = () => toon('#7a5232');
const woodDark = () => toon('#4a3220');
const steel = () => toon('#8a9298');
const steelDark = () => toon('#3a3e42');
const chrome = () => toon('#c5ccd3');
const foam = () => toon('#6a5a48');
const foamDark = () => toon('#4a3e32');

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

function bullseyeTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f4efe6';
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const rings = [
      [0.48, '#1a1a1c'],
      [0.38, '#f4efe6'],
      [0.28, '#1a1a1c'],
      [0.18, '#f4efe6'],
      [0.10, '#8a1a1a'],
      [0.04, '#1a1a1c'],
    ];
    rings.forEach(([t, c]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, w * t, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });
    ctx.strokeStyle = '#1a1a1c';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#1a1a1c';
    ctx.font = '700 48px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('50m', cx, h - 48);
  }, 768, 768);
}

function earMuffs(g, x, y, z, rotY = 0) {
  const grp = new THREE.Group();
  const c = toon('#2a2a2e');
  const pad = toon('#1a1a1c');
  // headband
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 16, Math.PI), steel());
  band.rotation.z = Math.PI;
  band.position.y = 0.02;
  grp.add(band);
  addCyl(grp, 0.05, 0.05, 0.045, c, -0.09, -0.02, 0, 12);
  addCyl(grp, 0.05, 0.05, 0.045, c, 0.09, -0.02, 0, 12);
  addCyl(grp, 0.055, 0.055, 0.02, pad, -0.09, -0.02, 0.02, 12);
  addCyl(grp, 0.055, 0.055, 0.02, pad, 0.09, -0.02, 0.02, 12);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function airRifle(g, x, y, z, rotY = 0) {
  const grp = new THREE.Group();
  // stock
  addBox(grp, 0.06, 0.09, 0.32, woodDark(), 0, 0.02, -0.28);
  addBox(grp, 0.05, 0.05, 0.18, wood(), 0, 0.04, -0.08);
  // action / receiver
  addBox(grp, 0.045, 0.05, 0.22, steelDark(), 0, 0.055, 0.1);
  // barrel
  addCylZ(grp, 0.012, 0.55, steel(), 0, 0.07, 0.42, 10);
  addCylZ(grp, 0.016, 0.06, steelDark(), 0, 0.07, 0.68, 8);
  // sights
  addBox(grp, 0.018, 0.03, 0.02, steelDark(), 0, 0.1, 0.0);
  addBox(grp, 0.012, 0.025, 0.012, steelDark(), 0, 0.1, 0.62);
  // trigger guard
  addBox(grp, 0.03, 0.04, 0.05, steel(), 0, -0.01, 0.02);
  addBox(grp, 0.008, 0.03, 0.008, steelDark(), 0, 0.0, 0.02);
  // magazine
  addBox(grp, 0.03, 0.06, 0.07, steelDark(), 0, 0.0, 0.1);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function stool(g, x, z) {
  addCyl(g, 0.16, 0.16, 0.04, woodDark(), x, 0.52, z, 12);
  addCyl(g, 0.025, 0.025, 0.52, steelDark(), x, 0.26, z, 8);
  addCyl(g, 0.18, 0.18, 0.03, steelDark(), x, 0.03, z, 12);
}

function ammoTray(g, x, y, z) {
  addBox(g, 0.22, 0.03, 0.14, woodDark(), x, y, z);
  addBox(g, 0.22, 0.03, 0.012, wood(), x, y + 0.02, z - 0.065);
  addBox(g, 0.22, 0.03, 0.012, wood(), x, y + 0.02, z + 0.065);
  addBox(g, 0.012, 0.03, 0.14, wood(), x - 0.105, y + 0.02, z);
  addBox(g, 0.012, 0.03, 0.14, wood(), x + 0.105, y + 0.02, z);
  const brass = toon('#c6a15a');
  for (let i = 0; i < 6; i++) {
    addCyl(g, 0.01, 0.012, 0.035, brass, x - 0.07 + (i % 3) * 0.07, y + 0.04, z - 0.03 + Math.floor(i / 3) * 0.06, 8);
  }
}

function booth(g, x, layout) {
  const zFront = layout.anchors.boothZ;
  const zBack = layout.anchors.boothBackZ;
  const depth = zBack - zFront;
  const midZ = (zFront + zBack) / 2;
  const w = 1.5;
  // Side dividers — acoustic foam pyramids on a wood/steel stall
  for (const side of [-1, 1]) {
    const sx = x + side * (w / 2);
    addBox(g, 0.06, 1.85, depth, woodDark(), sx, 1.0, midZ);
    addBox(g, 0.04, 1.7, depth - 0.1, foam(), sx + side * 0.04, 1.0, midZ);
    // pyramid-ish foam nubs
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        addBox(
          g, 0.05, 0.12, 0.12, foamDark(),
          sx + side * 0.08, 0.35 + r * 0.3, zFront + 0.2 + c * 0.24,
        );
      }
    }
    addBox(g, 0.08, 0.08, depth, steelDark(), sx, 1.95, midZ);
  }
  // Rear stall panel
  addBox(g, w - 0.08, 1.05, 0.06, wood(), x, 0.55, zBack);
  // Shooting bench facing downrange (-Z)
  addBox(g, w - 0.25, 0.08, 0.5, woodDark(), x, 1.02, zFront + 0.2);
  addBox(g, 0.06, 1.02, 0.06, steelDark(), x - 0.5, 0.51, zFront + 0.35);
  addBox(g, 0.06, 1.02, 0.06, steelDark(), x + 0.5, 0.51, zFront + 0.35);
  addBox(g, 0.06, 1.02, 0.06, steelDark(), x - 0.5, 0.51, zFront + 0.05);
  addBox(g, 0.06, 1.02, 0.06, steelDark(), x + 0.5, 0.51, zFront + 0.05);
  // elbow mat
  noShadow(addBox(g, 0.7, 0.02, 0.28, toon('#2a2a2c'), x, 1.07, zFront + 0.12));
  // hook + muffs on the right divider, inside the stall
  addCylX(g, 0.01, 0.06, chrome(), x + w / 2 - 0.12, 1.55, zFront + 0.55, 8);
  earMuffs(g, x + w / 2 - 0.22, 1.48, zFront + 0.55, 0.3);
  ammoTray(g, x + 0.42, 1.1, zFront + 0.28);
  airRifle(g, x - 0.15, 1.12, zFront + 0.18, 0);
  stool(g, x, zFront + 0.85);
}

function target(g, x, z, y = 1.45) {
  const card = toon('#ffffff', { map: bullseyeTex() });
  addBox(g, 0.55, 0.55, 0.02, toon('#e8e0d0'), x, y, z);
  noShadow(addBox(g, 0.5, 0.5, 0.015, card, x, y, z + 0.02));
  // clip + hanger to the rail
  addBox(g, 0.08, 0.04, 0.03, steelDark(), x, y + 0.3, z);
  addCyl(g, 0.008, 0.008, 0.28, steel(), x, y + 0.46, z, 6);
  addBox(g, 0.1, 0.05, 0.08, steelDark(), x, y + 0.62, z);
  addCylX(g, 0.02, 0.1, chrome(), x, y + 0.62, z, 8);
}

function railsAndTargets(g, layout) {
  const { height: H } = layout.meta.room;
  const xs = layout.anchors.boothXs;
  const z0 = layout.anchors.boothZ - 0.2;
  const z1 = layout.anchors.backstopZ + 0.4;
  const mid = (z0 + z1) / 2;
  const len = z0 - z1;
  xs.forEach((x, i) => {
    noShadow(addBox(g, 0.05, 0.05, len, steelDark(), x, H - 0.42, mid));
    // hangers every so often
    for (let k = 0; k < 4; k++) {
      const z = z0 - 0.6 - k * (len - 1.0) / 3;
      noShadow(addBox(g, 0.08, 0.04, 0.1, steel(), x, H - 0.46, z));
    }
    const tz = layout.anchors.targetZs[i % layout.anchors.targetZs.length];
    target(g, x, tz, 1.4 + (i % 3) * 0.05);
  });
}

function backstop(g, layout) {
  const { width: W } = layout.meta.room;
  const z = layout.anchors.backstopZ;
  // Angled steel plates
  const plate = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 2.4, 0.08), steelDark());
  plate.rotation.x = -0.4;
  plate.position.set(0, 1.15, z);
  plate.castShadow = true;
  plate.receiveShadow = true;
  g.add(plate);
  addBox(g, W - 0.3, 0.25, 0.45, steel(), 0, 0.15, z + 0.25);
  // hazard stripe at the foot
  const stripe = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1a1a1c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e0b000';
    for (let i = -1; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 40, 0);
      ctx.lineTo(i * 40 + 18, 0);
      ctx.lineTo(i * 40 + 36, h);
      ctx.lineTo(i * 40 + 18, h);
      ctx.closePath();
      ctx.fill();
    }
  }, 1024, 128);
  noShadow(addBox(g, W - 0.5, 0.16, 0.04, toon('#ffffff', { map: stripe }), 0, 0.32, z + 0.48));
}

function safetySign(g, layout) {
  const { depth: D, width: W } = layout.meta.room;
  // Large far-wall sign, high contrast
  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f5e14a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1a1a1c';
    ctx.lineWidth = 28;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.fillStyle = '#1a1a1c';
    ctx.font = '700 150px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RANGE', w / 2, h * 0.34);
    ctx.fillText('SAFETY', w / 2, h * 0.7);
  }, 1400, 560);
  const mat = toon('#ffffff', { map: tex });
  addBox(g, 3.2, 1.05, 0.06, mat, 0, 2.58, -D / 2 + 0.1);
  // Side-wall companion, closer and more face-on to default (right wall, mid-range)
  const side = labelMat('RANGE SAFETY', '#f5e14a', '#1a1a1c', 1400, 280, 150, { border: '#1a1a1c', borderWidth: 18 });
  addBox(g, 0.06, 0.55, 2.4, side, W / 2 - 0.1, 2.15, -1.4);
}

function baffles(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const mat = toon('#5a5044');
  for (let i = 0; i < 8; i++) {
    const z = -D / 2 + 1.0 + i * 1.45;
    noShadow(addBox(g, W - 1.6, 0.28, 0.12, mat, 0, H - 0.38, z));
  }
  const tube = toon('#fff6d0', { emissive: '#ffe9a0', emissiveIntensity: 0.7 });
  for (const z of [-3.4, 0.2, 3.6]) {
    noShadow(addCylX(g, 0.035, W - 2.2, tube, 0, H - 0.55, z, 10));
  }
}

function rangeFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#3e3e3a');
  const b = toon('#353532');
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 14; j++) {
      noShadow(addBox(
        g, 1.0, 0.012, 0.92, (i + j) % 2 ? a : b,
        -W / 2 + 0.55 + i * 1.02, 0.006, -D / 2 + 0.55 + j * 0.94,
      ));
    }
  }
  // Lane lines
  const yellow = toon('#d4a01a');
  for (const x of layout.anchors.boothXs) {
    noShadow(addBox(g, 0.04, 0.014, D - 3.2, yellow, x, 0.014, 0.2));
  }
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1, beams: false });
  rangeFloor(g, layout);
  baffles(g, layout);
  backstop(g, layout);
  safetySign(g, layout);
  addDoor(g, layout, 'z+', 4.45, { w: 1.1, h: 2.15, panel: '#4a463c', inset: '#2a2a26' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  for (const x of layout.anchors.boothXs) booth(g, x, layout);
  railsAndTargets(g, layout);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — shooting range · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
