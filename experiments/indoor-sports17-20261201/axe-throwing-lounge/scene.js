import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  canvasTexture, woodFloorTexture,
} from './scene_lib.js';

const wood = () => toon('#8a5a32');
const woodMid = () => toon('#a56b38');
const woodDark = () => toon('#4a2e1c');
const woodLight = () => toon('#c48a4a');
const steel = () => toon('#8a9298');
const steelDark = () => toon('#3a3e44');
const chrome = () => toon('#c5ccd3');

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

function chainLinkMat() {
  const tex = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#2a2e32';
    ctx.lineWidth = 7;
    const step = 36;
    ctx.beginPath();
    for (let y = -step; y < h + step; y += step) {
      for (let x = -step; x < w + step; x += step) {
        ctx.moveTo(x, y + step / 2);
        ctx.lineTo(x + step / 2, y);
        ctx.lineTo(x + step, y + step / 2);
        ctx.lineTo(x + step / 2, y + step);
        ctx.lineTo(x, y + step / 2);
      }
    }
    ctx.stroke();
  }, 512, 512);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 2.6);
  return toon('#ffffff', { map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
}

function endGrainTargetTex() {
  return canvasTexture((ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    // End-grain rounds packed behind the paint
    ctx.fillStyle = '#8a6232';
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 18; row++) {
      for (let col = 0; col < 18; col++) {
        const x = 30 + col * 56 + (row % 2) * 28;
        const y = 30 + row * 56;
        const r = 22 + ((row * 13 + col) % 7);
        const grd = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, r);
        grd.addColorStop(0, '#d2a066');
        grd.addColorStop(0.45, '#b07a40');
        grd.addColorStop(1, '#6a4420');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Painted rings: black, white, blue, red, black bull
    const rings = [
      [0.48, '#1a1a1c'],
      [0.38, '#f4efe6'],
      [0.28, '#1a4a8a'],
      [0.18, '#b01a1a'],
      [0.09, '#1a1a1c'],
    ];
    rings.forEach(([t, c]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, w * t, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });
    // Clutch dots in the outer black ring
    ctx.fillStyle = '#1a4a8a';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const rr = w * 0.43;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f4efe6';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }, 1024, 1024);
}

function hatchet(g, x, y, z, rotY = 0, rotZ = 0, stuck = false) {
  const grp = new THREE.Group();
  // handle
  const handle = addCyl(grp, 0.016, 0.022, 0.42, woodMid(), 0, -0.08, 0, 10);
  handle.rotation.z = 0.08;
  addCyl(grp, 0.02, 0.02, 0.04, woodDark(), 0, -0.28, 0, 8);
  // head
  const head = new THREE.Group();
  addBox(head, 0.06, 0.09, 0.04, steelDark(), 0, 0, 0);
  // bit / blade — bearded
  const bit = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.018), steel());
  bit.position.set(0.08, -0.01, 0);
  bit.castShadow = true;
  head.add(bit);
  // poll
  addBox(head, 0.04, 0.07, 0.05, steel(), -0.04, 0, 0);
  head.position.set(0, 0.16, 0);
  grp.add(head);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  grp.rotation.z = rotZ;
  if (stuck) grp.rotation.x = -1.15;
  g.add(grp);
  return grp;
}

function target(g, x, z, y, withAxe = false) {
  const back = addCyl(g, 0.72, 0.72, 0.16, woodDark(), x, y, z, 28);
  back.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.68, 36), toon('#ffffff', { map: endGrainTargetTex() }));
  face.position.set(x, y, z + 0.09);
  face.receiveShadow = true;
  g.add(face);
  // frame ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 8, 32), wood());
  ring.position.set(x, y, z + 0.08);
  ring.castShadow = true;
  g.add(ring);
  // wall brackets
  addBox(g, 0.16, 0.08, 0.12, steelDark(), x - 0.45, y + 0.55, z - 0.04);
  addBox(g, 0.16, 0.08, 0.12, steelDark(), x + 0.45, y + 0.55, z - 0.04);
  if (withAxe) hatchet(g, x + 0.1, y + 0.1, z + 0.18, 0.6, 0.35, true);
}

function scoreboard(g, x, z, rotY, lane, scores) {
  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1e2a20';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8b48a';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#f0e6c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 92px Inter, Noto Sans, sans-serif';
    ctx.fillText(`LANE  ${lane}`, w / 2, 80);
    ctx.font = '700 70px Inter, Noto Sans, sans-serif';
    ctx.fillText('P1   P2', w / 2, 170);
    ctx.font = '700 84px Inter, Noto Sans, sans-serif';
    ctx.fillStyle = '#f0d060';
    ctx.fillText(scores, w / 2, 280);
  }, 768, 448);
  const mat = toon('#ffffff', { map: tex });
  const board = addBox(g, 0.95, 0.58, 0.05, mat, x, 2.48, z);
  board.rotation.y = rotY;
  addBox(g, 0.99, 0.62, 0.04, woodDark(), x, 2.48, z - 0.01).rotation.y = rotY;
}

function axeRack(g, x, z, rotY) {
  const grp = new THREE.Group();
  addBox(grp, 0.1, 1.35, 0.7, woodDark(), 0, 0.75, 0);
  addBox(grp, 0.16, 0.06, 0.74, wood(), 0, 1.45, 0);
  const tag = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1a120c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f0e6c8';
    ctx.font = '700 96px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AXES', w / 2, h / 2);
  }, 512, 160);
  addBox(grp, 0.04, 0.16, 0.5, toon('#ffffff', { map: tag }), 0.08, 1.32, 0);
  for (let i = 0; i < 3; i++) {
    const zy = -0.22 + i * 0.22;
    addCylX(grp, 0.012, 0.14, chrome(), 0.1, 1.05, zy, 8);
    hatchet(grp, 0.2, 0.82, zy, 0, 0.15);
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function laneDivider(g, x, z0, z1) {
  const mid = (z0 + z1) / 2;
  const len = z1 - z0;
  const h = 2.15;
  addBox(g, 0.06, h, 0.06, steelDark(), x, h / 2, z0);
  addBox(g, 0.06, h, 0.06, steelDark(), x, h / 2, z1);
  addBox(g, 0.06, 0.06, len, steelDark(), x, h - 0.03, mid);
  addBox(g, 0.06, 0.06, len, steelDark(), x, 0.9, mid);
  const link = chainLinkMat();
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.1, h - 0.2), link);
  panel.rotation.y = Math.PI / 2;
  panel.position.set(x, h / 2, mid);
  noShadow(panel);
  g.add(panel);
}

function cagePendant(g, x, z, y) {
  noShadow(addCyl(g, 0.008, 0.008, 0.45, steelDark(), x, y + 0.1, z, 6));
  noShadow(addCyl(g, 0.05, 0.07, 0.04, steel(), x, y - 0.14, z, 10));
  // wire cage
  const cage = toon('#4a4a4e');
  noShadow(addCyl(g, 0.09, 0.09, 0.02, cage, x, y - 0.16, z, 12));
  noShadow(addCyl(g, 0.09, 0.09, 0.02, cage, x, y - 0.38, z, 12));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    noShadow(addCyl(g, 0.006, 0.006, 0.24, cage, x + Math.cos(a) * 0.08, y - 0.27, z + Math.sin(a) * 0.08, 6));
  }
  const bulb = toon('#fff1c4', { emissive: '#ffd878', emissiveIntensity: 0.9 });
  noShadow(addCyl(g, 0.035, 0.04, 0.08, bulb, x, y - 0.26, z, 12));
}

function throwLine(g, layout) {
  const { width: W } = layout.meta.room;
  const z = layout.anchors.throwZ;
  noShadow(addBox(g, W - 1.2, 0.02, 0.08, toon('#f0e040'), 0, 0.02, z));
  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1a1a1c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f0e040';
    ctx.font = '700 120px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('THROW LINE', w / 2, h / 2);
  }, 1024, 160);
  noShadow(addBox(g, 1.6, 0.018, 0.16, toon('#ffffff', { map: tex }), 0, 0.025, z + 0.18));
}

function makeShell(layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const g = makeEnclosedShell(layout, {
    baseboardH: 0.1,
    beams: false,
    floorMap: woodFloorTexture('#b88950', '#9a6a3a'),
  });
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.7 + i * ((D - 1.4) / 4);
    noShadow(addBox(g, W - 0.3, 0.14, 0.16, woodDark(), 0, H - 0.22, z));
  }
  // Warm plank wainscot
  addBox(g, W - 0.2, 1.05, 0.05, woodMid(), 0, 0.55, -D / 2 + 0.06);
  addBox(g, 0.05, 1.05, D - 0.2, woodMid(), -W / 2 + 0.06, 0.55, 0);
  addBox(g, 0.05, 1.05, D - 0.2, woodMid(), W / 2 - 0.06, 0.55, 0);
  addDoor(g, layout, 'z+', 4.55, { w: 1.1, h: 2.15, panel: '#6a4630', inset: '#3a281c' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const lanes = layout.anchors.lanes;
  const tz = layout.anchors.targetZ;
  const ty = layout.anchors.targetY;
  const throwZ = layout.anchors.throwZ;
  const { depth: D } = layout.meta.room;
  const z0 = tz + 0.35;
  const z1 = 0.35;

  laneDivider(g, (lanes[0] + lanes[1]) / 2, z0, z1);
  laneDivider(g, (lanes[1] + lanes[2]) / 2, z0, z1);

  const scores = ['18   12', '21   16', '15    9'];
  lanes.forEach((x, i) => {
    target(g, x, tz, ty, i === 1);
    // scoreboard just above / beside each target, facing +Z
    scoreboard(g, x, tz + 0.12, 0, i + 1, scores[i]);
    cagePendant(g, x, -0.4, 3.15);
  });

  throwLine(g, layout);
  // Wall racks on both sides, visible from default and corner
  axeRack(g, -5.55, 1.15, 0);
  axeRack(g, 5.55, 2.35, Math.PI);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — axe throwing lounge · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
