import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  canvasTexture,
} from './scene_lib.js';

const steel = () => toon('#8a9298');
const steelDark = () => toon('#3a3e44');
const chrome = () => toon('#c5ccd3');
const rubber = () => toon('#1a1a1c');
const asphalt = () => toon('#2c2c30');
const asphaltLt = () => toon('#36363a');
const red = () => toon('#c01c1c');
const white = () => toon('#f0ece4');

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

function slickWheel(g, x, y, z, rotY = 0) {
  const grp = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 20), rubber());
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  tire.receiveShadow = true;
  grp.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.15, 16), chrome());
  rim.rotation.z = Math.PI / 2;
  grp.add(rim);
  addCylX(grp, 0.03, 0.16, steelDark(), 0, 0, 0, 10);
  // hub nuts
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    addCylX(grp, 0.01, 0.16, steel(), 0, Math.sin(a) * 0.06, Math.cos(a) * 0.06, 6);
  }
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
  return grp;
}

function goKart(g, x, z, rotY, color, num) {
  const grp = new THREE.Group();
  const body = toon(color);
  const dark = steelDark();
  // chassis rails
  addBox(grp, 0.08, 0.04, 1.45, dark, -0.22, 0.08, 0);
  addBox(grp, 0.08, 0.04, 1.45, dark, 0.22, 0.08, 0);
  addBox(grp, 0.55, 0.03, 0.08, dark, 0, 0.08, 0.55);
  addBox(grp, 0.55, 0.03, 0.08, dark, 0, 0.08, -0.35);
  addBox(grp, 0.55, 0.03, 0.08, dark, 0, 0.08, -0.7);
  // floor pan
  addBox(grp, 0.5, 0.02, 1.15, steel(), 0, 0.06, -0.05);
  // nose
  addBox(grp, 0.7, 0.1, 0.32, body, 0, 0.16, 0.78);
  addBox(grp, 0.45, 0.08, 0.18, body, 0, 0.18, 0.98);
  // front bumper
  addCylX(grp, 0.03, 0.85, rubber(), 0, 0.12, 1.08, 10);
  // number plate
  const plate = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f4efe6';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1a1a1c';
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#1a1a1c';
    ctx.font = '700 280px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), w / 2, h / 2 + 8);
  }, 512, 384);
  noShadow(addBox(grp, 0.22, 0.16, 0.02, toon('#ffffff', { map: plate }), 0, 0.24, 1.08));
  // side pods
  addBox(grp, 0.16, 0.16, 0.7, body, -0.42, 0.16, 0.05);
  addBox(grp, 0.16, 0.16, 0.7, body, 0.42, 0.16, 0.05);
  // intake scoops
  addBox(grp, 0.1, 0.08, 0.18, dark, -0.42, 0.26, 0.15);
  addBox(grp, 0.1, 0.08, 0.18, dark, 0.42, 0.26, 0.15);
  // seat
  addBox(grp, 0.32, 0.08, 0.36, toon('#1c1c1e'), 0, 0.22, -0.15);
  addBox(grp, 0.32, 0.32, 0.08, toon('#1c1c1e'), 0, 0.38, -0.32);
  addBox(grp, 0.06, 0.22, 0.3, toon('#1c1c1e'), -0.16, 0.32, -0.2);
  addBox(grp, 0.06, 0.22, 0.3, toon('#1c1c1e'), 0.16, 0.32, -0.2);
  // harness
  addBox(grp, 0.04, 0.01, 0.28, toon('#c01c1c'), -0.07, 0.42, -0.18);
  addBox(grp, 0.04, 0.01, 0.28, toon('#c01c1c'), 0.07, 0.42, -0.18);
  // steering column + wheel
  const col = addCyl(grp, 0.016, 0.016, 0.38, chrome(), 0, 0.38, 0.28, 8);
  col.rotation.x = 0.7;
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 20), rubber());
  wheel.position.set(0, 0.52, 0.42);
  wheel.rotation.x = 1.15;
  wheel.castShadow = true;
  grp.add(wheel);
  addCylX(grp, 0.01, 0.2, chrome(), 0, 0.52, 0.42, 6);
  addBox(grp, 0.04, 0.04, 0.04, steel(), 0, 0.52, 0.42);
  // rear engine
  addBox(grp, 0.32, 0.2, 0.28, steelDark(), 0, 0.28, -0.62);
  addCyl(grp, 0.07, 0.07, 0.16, steel(), 0, 0.36, -0.62, 12);
  addCyl(grp, 0.05, 0.08, 0.1, toon('#1a1a1c'), 0, 0.5, -0.62, 10);
  addCylZ(grp, 0.02, 0.22, steelDark(), 0.12, 0.22, -0.82, 8);
  // rear bumper
  addCylX(grp, 0.03, 0.85, rubber(), 0, 0.14, -0.85, 10);
  addBox(grp, 0.08, 0.16, 0.08, dark, -0.4, 0.16, -0.82);
  addBox(grp, 0.08, 0.16, 0.08, dark, 0.4, 0.16, -0.82);
  // wheels (front axle z+, rear z-)
  slickWheel(grp, -0.48, 0.18, 0.62);
  slickWheel(grp, 0.48, 0.18, 0.62);
  slickWheel(grp, -0.5, 0.18, -0.62);
  slickWheel(grp, 0.5, 0.18, -0.62);
  // steering arms
  addCylX(grp, 0.012, 0.85, steel(), 0, 0.16, 0.62, 8);

  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function tire(g, x, y, z, color, rotY = 0) {
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.075, 8, 18), toon(color));
  t.position.set(x, y, z);
  t.rotation.x = Math.PI / 2; // lie flat, hole up
  t.rotation.z = rotY;
  t.castShadow = true;
  t.receiveShadow = true;
  g.add(t);
}

function tireStack(g, x, z, n = 3, rotY = 0) {
  const cols = ['#1a1a1c', '#1c1c1e', '#c01c1c', '#1a1a1c', '#f0ece4'];
  for (let i = 0; i < n; i++) {
    tire(g, x, 0.075 + i * 0.15, z, cols[i % cols.length], rotY + i * 0.35);
  }
}

function curbSegment(g, x, z, rotY, i, len = 0.55, w = 0.22) {
  addBox(g, w, 0.1, len, i % 2 ? red() : white(), x, 0.05, z).rotation.y = rotY;
}

function track(g, layout) {
  const h = layout.anchors.hairpin;
  const cx = h.x;
  const cz = h.z;
  const r = h.r;
  const rIn = r - 1.15;
  const rOut = r + 1.15;

  // Asphalt floor tiles already exist; paint the racing surface as a darker ribbon
  // Back straight
  noShadow(addBox(g, 8.4, 0.02, 2.3, asphalt(), 1.6, 0.015, cz - r));
  // Front straight
  noShadow(addBox(g, 8.4, 0.02, 2.3, asphalt(), 1.6, 0.015, cz + r));
  // Hairpin asphalt (many segments)
  const segs = 20;
  for (let i = 0; i < segs; i++) {
    const a0 = -Math.PI / 2 - (i / segs) * Math.PI;
    const a1 = -Math.PI / 2 - ((i + 1) / segs) * Math.PI;
    const a = (a0 + a1) / 2;
    const rm = (rIn + rOut) / 2;
    const x = cx + Math.cos(a) * rm;
    const z = cz + Math.sin(a) * rm;
    const slab = addBox(g, rOut - rIn, 0.02, 0.55, asphalt(), x, 0.015, z);
    slab.rotation.y = -a + Math.PI / 2;
    noShadow(slab);
  }

  // White track edge lines + dashed center on straights
  noShadow(addBox(g, 8.2, 0.022, 0.06, white(), 1.6, 0.022, cz - r - 1.05));
  noShadow(addBox(g, 8.2, 0.022, 0.06, white(), 1.6, 0.022, cz - r + 1.05));
  noShadow(addBox(g, 8.2, 0.022, 0.06, white(), 1.6, 0.022, cz + r - 1.05));
  noShadow(addBox(g, 8.2, 0.022, 0.06, white(), 1.6, 0.022, cz + r + 1.05));
  for (let i = 0; i < 8; i++) {
    noShadow(addBox(g, 0.45, 0.022, 0.06, white(), -2.0 + i * 1.1, 0.022, cz - r));
    noShadow(addBox(g, 0.45, 0.022, 0.06, white(), -2.0 + i * 1.1, 0.022, cz + r));
  }

  // Red / white curbs on the hairpin (inner and outer)
  const curbN = 16;
  for (let i = 0; i < curbN; i++) {
    const a = -Math.PI / 2 - ((i + 0.5) / curbN) * Math.PI;
    const rot = -a + Math.PI / 2;
    const xi = cx + Math.cos(a) * (rIn - 0.12);
    const zi = cz + Math.sin(a) * (rIn - 0.12);
    curbSegment(g, xi, zi, rot, i);
    const xo = cx + Math.cos(a) * (rOut + 0.12);
    const zo = cz + Math.sin(a) * (rOut + 0.12);
    curbSegment(g, xo, zo, rot, i + 1);
  }
  // Straight start/end curbs
  for (let i = 0; i < 6; i++) {
    curbSegment(g, -2.4 + i * 0.6, cz - r - 1.2, 0, i, 0.5, 0.22);
    curbSegment(g, -2.4 + i * 0.6, cz + r + 1.2, 0, i + 1, 0.5, 0.22);
  }

  // Tire barriers around the outer hairpin and walls
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 - ((i + 0.5) / 12) * Math.PI;
    const x = cx + Math.cos(a) * (rOut + 0.55);
    const z = cz + Math.sin(a) * (rOut + 0.55);
    tireStack(g, x, z, 3, -a);
  }
  // Back-straight outer wall (away from the pit)
  for (let i = 0; i < 7; i++) {
    tireStack(g, -2.2 + i * 1.15, cz - r - 1.7, 3, 0);
  }
  // Front-straight outer stacks only on the -X half, leaving the pit clear
  for (let i = 0; i < 3; i++) {
    tireStack(g, -2.2 + i * 1.15, cz + r + 1.55, 2, 0);
  }
  // Inside hairpin a couple stacks
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 - ((i + 0.5) / 4) * Math.PI;
    tireStack(g, cx + Math.cos(a) * (rIn - 0.55), cz + Math.sin(a) * (rIn - 0.55), 2, -a);
  }
}

function gantry(g, layout) {
  const a = layout.anchors.gantry;
  const y = 2.85;
  addBox(g, 0.1, 2.85, 0.1, steelDark(), a.x - 2.15, 1.42, a.z);
  addBox(g, 0.1, 2.85, 0.1, steelDark(), a.x + 2.15, 1.42, a.z);
  addBox(g, 4.5, 0.12, 0.16, steel(), a.x, y, a.z);
  // Lights
  const colors = [
    ['#c01c1c', '#ff4040'],
    ['#d4a01a', '#ffd040'],
    ['#1a8a3a', '#40e070'],
  ];
  colors.forEach((c, i) => {
    const x = a.x - 0.45 + i * 0.45;
    addBox(g, 0.28, 0.28, 0.12, steelDark(), x, y - 0.28, a.z);
    noShadow(addCylZ(g, 0.09, 0.06, toon(c[0], { emissive: c[1], emissiveIntensity: i === 2 ? 0.85 : 0.25 }), x, y - 0.28, a.z + 0.08, 14));
  });
  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1a1a1c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f0ece4';
    ctx.lineWidth = 16;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#f0ece4';
    ctx.font = '700 150px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('START  /  FINISH', w / 2, h / 2);
  }, 1600, 280);
  addBox(g, 3.6, 0.42, 0.06, toon('#ffffff', { map: tex }), a.x, y + 0.32, a.z + 0.02);
}

function leaderboard(g, layout) {
  const { depth: D } = layout.meta.room;
  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#0a1020';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3ee07a';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#3ee07a';
    ctx.font = '700 92px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LAP TIMES', w / 2, 90);
    const rows = [
      ['P1', '07  RED', '42.18'],
      ['P2', '12  BLU', '42.55'],
      ['P3', '21  YEL', '43.02'],
    ];
    rows.forEach((row, i) => {
      const y = 200 + i * 110;
      ctx.fillStyle = i === 0 ? '#f0d060' : '#d8f0ff';
      ctx.font = '700 72px Inter, Noto Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(row[0], 80, y);
      ctx.fillText(row[1], 260, y);
      ctx.textAlign = 'right';
      ctx.fillText(row[2], w - 80, y);
    });
  }, 1400, 640);
  const mat = toon('#ffffff', { map: tex, emissive: '#081018', emissiveIntensity: 0.3 });
  addBox(g, 2.8, 1.25, 0.08, toon('#1a1a1c'), -3.35, 2.85, -D / 2 + 0.1);
  noShadow(addBox(g, 2.62, 1.12, 0.03, mat, -3.35, 2.85, -D / 2 + 0.15));
}

function helmet(g, x, y, z, color) {
  const grp = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.72), toon(color));
  shell.castShadow = true;
  grp.add(shell);
  addCyl(grp, 0.11, 0.11, 0.05, toon(color), 0, -0.02, 0, 14);
  const visor = toon('#7ad0ff', { transparent: true, opacity: 0.55, emissive: '#3a88aa', emissiveIntensity: 0.25 });
  const v = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8, 0, Math.PI, Math.PI * 0.35, Math.PI * 0.3), visor);
  v.rotation.y = Math.PI / 2;
  v.position.set(0, 0.0, 0.02);
  grp.add(v);
  grp.position.set(x, y, z);
  g.add(grp);
}

function helmetRack(g, x, z) {
  const grp = new THREE.Group();
  addBox(grp, 0.28, 1.15, 0.9, steelDark(), 0, 0.57, 0);
  addBox(grp, 0.32, 0.05, 0.94, steel(), 0, 1.16, 0);
  const tag = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#1a1a1c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f0ece4';
    ctx.font = '700 96px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HELMETS', w / 2, h / 2);
  }, 768, 160);
  addBox(grp, 0.04, 0.16, 0.7, toon('#ffffff', { map: tag }), 0.16, 1.05, 0);
  const colors = ['#c01c1c', '#1a4a8a', '#d4a01a', '#2a6a3a'];
  for (let i = 0; i < 4; i++) {
    addCylX(grp, 0.012, 0.16, chrome(), 0.1, 0.72, -0.32 + i * 0.21, 8);
    helmet(grp, 0.22, 0.86, -0.32 + i * 0.21, colors[i]);
  }
  grp.position.set(x, 0, z);
  grp.rotation.y = Math.PI;
  g.add(grp);
}

function pitLane(g, layout) {
  const p = layout.anchors.pit;
  noShadow(addBox(g, 5.4, 0.022, 1.7, asphaltLt(), p.x, 0.016, p.z));
  noShadow(addBox(g, 5.4, 0.024, 0.07, toon('#f0d040'), p.x, 0.024, p.z - 0.85));
  // parked karts face +X along the pit (local +Z of kart is forward)
  goKart(g, p.x - 0.9, p.z + 0.05, Math.PI / 2, '#c01c1c', '07');
  goKart(g, p.x + 0.95, p.z + 0.05, Math.PI / 2, '#1a4a8a', '12');
  helmetRack(g, p.x + 2.15, p.z - 0.15);
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#3a3a40');
  for (let i = 0; i < 6; i++) {
    const z = -D / 2 + 0.8 + i * ((D - 1.6) / 5);
    noShadow(addBox(g, W - 0.35, 0.12, 0.12, beam, 0, H - 0.2, z));
  }
  const can = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.8 });
  for (const [x, z] of [[-3.6, -3.4], [1.6, -3.4], [-3.6, 2.4], [3.8, 2.4], [0, -0.3]]) {
    noShadow(addCyl(g, 0.09, 0.12, 0.08, steelDark(), x, H - 0.28, z, 12));
    noShadow(addCyl(g, 0.05, 0.05, 0.04, can, x, H - 0.34, z, 10));
  }
}

function hallFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#323236');
  const b = toon('#2a2a2e');
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 12; j++) {
      noShadow(addBox(
        g, 0.98, 0.01, 0.94, (i + j) % 2 ? a : b,
        -W / 2 + 0.52 + i * 1.0, 0.005, -D / 2 + 0.5 + j * 0.95,
      ));
    }
  }
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1, beams: false });
  hallFloor(g, layout);
  ceilingKit(g, layout);
  leaderboard(g, layout);
  addDoor(g, layout, 'z+', -5.4, { w: 1.1, h: 2.15, panel: '#3a3a40', inset: '#2a2a2e' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  track(g, layout);
  gantry(g, layout);
  pitLane(g, layout);
  // One kart mid-hairpin, following the curve
  const h = layout.anchors.hairpin;
  const a = -Math.PI; // west apex, facing along the turn (tangent)
  const kx = h.x + Math.cos(a) * h.r;
  const kz = h.z + Math.sin(a) * h.r;
  // tangent for θ decreasing (clockwise when going -π/2 to -3π/2): facing +Z-ish at apex
  // at θ=-π, position is left of center; tangent for decreasing θ is (-sin, cos) = (0, -1)? 
  // d/dθ (cos θ, sin θ) = (-sin, cos). We travel in -θ so tangent is (sin, -cos) = (0, 1) at θ=-π.
  goKart(g, kx, kz, 0, '#d4a01a', '21');
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — indoor go-kart track · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
