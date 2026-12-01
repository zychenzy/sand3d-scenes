import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, addCylX, addCylZ, noShadow,
  makeEnclosedShell, addDoor, labelMat, canvasTexture,
} from './scene_lib.js';

const steel = () => toon('#6a727a');
const steelDark = () => toon('#3a424a');
const chrome = () => toon('#c5ccd3');
const rubber = () => toon('#2a2e32');
const navy = () => toon('#1e3a58');

function beltTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f3f7fb';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? 'rgba(150,168,184,0.32)' : 'rgba(176,190,204,0.16)';
      ctx.fillRect(x, 0, 3, h);
    }
    ctx.fillStyle = 'rgba(30, 80, 140, 0.28)';
    ctx.fillRect(w / 2 - 5, 0, 10, h);
    for (let y = 40; y < h; y += 90) {
      ctx.fillStyle = 'rgba(120,140,160,0.12)';
      ctx.fillRect(0, y, w, 6);
    }
  }, 512, 1024);
}

function mirrorTex() {
  return canvasTexture((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 80, h);
    g.addColorStop(0, '#f6fafd');
    g.addColorStop(0.3, '#d7e3ee');
    g.addColorStop(0.72, '#b9c8d6');
    g.addColorStop(1, '#93a6b6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const glint = ctx.createLinearGradient(40, 0, w * 0.85, h);
    glint.addColorStop(0, 'rgba(255,255,255,0)');
    glint.addColorStop(0.42, 'rgba(255,255,255,0.08)');
    glint.addColorStop(0.48, 'rgba(255,255,255,0.82)');
    glint.addColorStop(0.55, 'rgba(255,255,255,0.14)');
    glint.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glint;
    ctx.beginPath();
    ctx.moveTo(w * 0.38, 0); ctx.lineTo(w * 0.62, 0);
    ctx.lineTo(w * 0.32, h); ctx.lineTo(w * 0.08, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(w * 0.78, 40, 14, h * 0.35);
  }, 512, 1024);
}

function slopeTex() {
  return canvasTexture((ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#7ec8f0');
    sky.addColorStop(0.55, '#c8e6f8');
    sky.addColorStop(1, '#f4f7fb');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#eef6fb';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w * 0.22, h * 0.38);
    ctx.lineTo(w * 0.4, h * 0.52);
    ctx.lineTo(w * 0.62, h * 0.22);
    ctx.lineTo(w * 0.8, h * 0.4);
    ctx.lineTo(w, h * 0.3);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.fill();
    ctx.fillStyle = 'rgba(30, 80, 140, 0.55)';
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.78);
    ctx.quadraticCurveTo(w * 0.4, h * 0.55, w * 0.88, h * 0.28);
    ctx.lineTo(w * 0.9, h * 0.34);
    ctx.quadraticCurveTo(w * 0.42, h * 0.6, w * 0.14, h * 0.84);
    ctx.fill();
    ctx.fillStyle = 'rgba(12, 28, 48, 0.72)';
    ctx.fillRect(24, 20, 420, 168);
    ctx.fillStyle = '#f4fbff';
    ctx.font = '700 72px Inter, "Noto Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SLOPE  18°', 48, 72);
    ctx.fillStyle = '#8ad4ff';
    ctx.font = '700 52px Inter, "Noto Sans", sans-serif';
    ctx.fillText('SPEED  24 km/h', 48, 138);
  }, 1024, 512);
}

function rubberFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#c5ced6');
  const b = toon('#b7c2cc');
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 10; j++) {
      noShadow(addBox(g, 0.88, 0.012, 0.82, (i + j) % 2 ? a : b,
        -W / 2 + 0.5 + i * 0.9, 0.006, -D / 2 + 0.45 + j * 0.84), true);
    }
  }
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#4a5864');
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.9 + i * ((D - 1.6) / 4);
    noShadow(addBox(g, W - 0.3, 0.1, 0.1, beam, 0, H - 0.16, z), true);
  }
  const can = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.85 });
  for (const z of [-2.4, 0.0, 2.2]) {
    noShadow(addBox(g, W - 1.6, 0.04, 0.06, steelDark(), 0, H - 0.22, z), false);
    for (let i = 0; i < 5; i++) {
      const x = -3.4 + i * 1.7;
      noShadow(addCyl(g, 0.07, 0.08, 0.05, steel(), x, H - 0.26, z, 12), false);
      noShadow(addCyl(g, 0.04, 0.04, 0.03, can, x, H - 0.3, z, 10), false);
    }
  }
}

function frontWall(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const z = -D / 2 + 0.08;
  const frame = toon('#d8e0e6');
  const chromeF = toon('#eef3f7');
  const glass = toon('#ffffff', { map: mirrorTex(), emissive: '#c8d8e4', emissiveIntensity: 0.34 });
  // full-width pale mirror, three panels, no dark posts in the close view
  for (const x of [-2.7, 0, 2.7]) {
    addBox(g, 2.68, 1.72, 0.05, frame, x, 1.18, z);
    addBox(g, 2.6, 1.64, 0.02, chromeF, x, 1.18, z + 0.03);
    noShadow(addBox(g, 2.5, 1.54, 0.02, glass, x, 1.18, z + 0.05), false);
    noShadow(addBox(g, 1.1, 0.03, 0.01, toon('#f7fbff', { emissive: '#ffffff', emissiveIntensity: 0.55 }), x - 0.3, 1.82, z + 0.07), false);
  }
  // slope display above the mirror
  addBox(g, 3.05, 0.98, 0.07, steelDark(), 0, 2.42, z + 0.04);
  const scr = toon('#ffffff', { map: slopeTex(), emissive: '#224466', emissiveIntensity: 0.28 });
  noShadow(addBox(g, 2.9, 0.86, 0.03, scr, 0, 2.42, z + 0.09), false);
  const sign = labelMat('ALPINE  LAB', '#0e2438', '#f4fbff', 1400, 280, 140, { border: '#7ec8f0', borderWidth: 18 });
  noShadow(addBox(g, 2.9, 0.36, 0.05, sign, 0, 3.08, z + 0.08), false);
}

function skiSimulator(g, layout) {
  const a = layout.anchors.simulator;
  const grp = new THREE.Group();
  grp.position.set(a.x, 0, a.z);

  // steel base rails
  addBox(grp, 2.05, 0.08, 3.6, steelDark(), 0, 0.08, 0.15);
  addBox(grp, 0.12, 0.16, 3.5, steel(), -0.92, 0.14, 0.15);
  addBox(grp, 0.12, 0.16, 3.5, steel(), 0.92, 0.14, 0.15);
  // scissor / hydraulic legs under the high (-Z) end
  for (const x of [-0.7, 0.7]) {
    const leg = addBox(grp, 0.08, 0.95, 0.08, steel(), x, 0.55, -1.15);
    leg.rotation.x = 0.42;
    addCyl(grp, 0.05, 0.06, 0.7, steelDark(), x, 0.42, -1.55, 10);
  }
  for (const x of [-0.7, 0.7]) {
    addCyl(grp, 0.05, 0.06, 0.28, steelDark(), x, 0.18, 1.45, 10);
  }

  const deck = new THREE.Group();
  deck.rotation.x = 0.32;
  deck.position.set(0, 0.82, -0.05);
  const belt = toon('#ffffff', { map: beltTex() });
  addBox(deck, 1.72, 0.07, 3.95, belt, 0, 0, 0);
  // raised side bumpers
  addBox(deck, 0.1, 0.16, 3.95, rubber(), -0.91, 0.1, 0);
  addBox(deck, 0.1, 0.16, 3.95, rubber(), 0.91, 0.1, 0);
  addBox(deck, 0.08, 0.05, 3.95, chrome(), -0.91, 0.19, 0);
  addBox(deck, 0.08, 0.05, 3.95, chrome(), 0.91, 0.19, 0);
  // end rollers
  addCylX(deck, 0.09, 1.78, steelDark(), 0, -0.02, -1.98, 16);
  addCylX(deck, 0.09, 1.78, steelDark(), 0, -0.02, 1.98, 16);
  addCylX(deck, 0.03, 1.7, chrome(), 0, -0.02, -1.98, 10);
  // under-deck frame
  addBox(deck, 1.5, 0.08, 3.7, steel(), 0, -0.1, 0);
  grp.add(deck);

  // safety handrail at the high (front / -Z) end
  const rail = new THREE.Group();
  rail.position.set(0, 0, -2.15);
  for (const x of [-0.72, 0.72]) {
    addCyl(rail, 0.025, 0.025, 1.15, chrome(), x, 1.55, 0, 10);
    addCyl(rail, 0.04, 0.04, 0.06, steelDark(), x, 0.95, 0, 10);
  }
  addCylX(rail, 0.025, 1.5, chrome(), 0, 2.12, 0, 12);
  // side returns
  addCylZ(rail, 0.022, 0.45, chrome(), -0.72, 2.12, 0.2, 10);
  addCylZ(rail, 0.022, 0.45, chrome(), 0.72, 2.12, 0.2, 10);
  // control console on the right upright
  addBox(rail, 0.38, 0.22, 0.28, steelDark(), 0.28, 1.72, 0.18);
  addBox(rail, 0.34, 0.04, 0.22, rubber(), 0.28, 1.84, 0.18);
  const panel = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#0c1824';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7ad0ff';
    ctx.font = '700 64px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('18°', w / 2, 70);
    ctx.fillStyle = '#f0f6fb';
    ctx.font = '700 36px Inter, sans-serif';
    ctx.fillText('START', w / 2, 150);
    ctx.fillStyle = '#3aaa6a';
    ctx.beginPath();
    ctx.arc(w / 2, 210, 22, 0, Math.PI * 2);
    ctx.fill();
  }, 256, 256);
  const mon = toon('#ffffff', { map: panel, emissive: '#163044', emissiveIntensity: 0.4 });
  const screen = addBox(rail, 0.3, 0.3, 0.02, mon, 0.28, 2.02, 0.08);
  screen.rotation.x = -0.35;
  noShadow(screen, false);
  grp.add(rail);

  g.add(grp);
}

function ski(g, x, y, z, rotY, color, len = 1.55) {
  const grp = new THREE.Group();
  const body = toon(color);
  const tip = addBox(grp, 0.08, len, 0.02, body, 0, len / 2, 0);
  // slight tip kick
  addBox(grp, 0.07, 0.12, 0.02, body, 0, len - 0.02, -0.03).rotation.x = -0.6;
  addBox(grp, 0.05, 0.06, 0.04, rubber(), 0, len * 0.38, 0.02);
  addBox(grp, 0.05, 0.1, 0.03, rubber(), 0, len * 0.62, 0.02);
  addBox(grp, 0.07, 0.03, 0.05, steelDark(), 0, len * 0.5, 0.04);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
  return grp;
}

function snowboard(g, x, y, z, rotY, color, len = 1.35) {
  const grp = new THREE.Group();
  addBox(grp, 0.22, len, 0.02, toon(color), 0, len / 2, 0);
  addBox(grp, 0.2, 0.04, 0.02, rubber(), 0, 0.08, 0);
  addBox(grp, 0.2, 0.04, 0.02, rubber(), 0, len - 0.08, 0);
  addBox(grp, 0.08, 0.1, 0.03, rubber(), -0.02, len * 0.4, 0.025);
  addBox(grp, 0.08, 0.1, 0.03, rubber(), 0.02, len * 0.6, 0.025);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function poles(g, x, y, z) {
  for (const dx of [-0.05, 0.05]) {
    addCyl(g, 0.012, 0.012, 1.15, toon('#c8d0d6'), x + dx, y + 0.58, z, 8);
    addCyl(g, 0.03, 0.03, 0.02, rubber(), x + dx, y + 0.08, z, 10);
    addBox(g, 0.05, 0.04, 0.02, rubber(), x + dx, y + 1.08, z);
  }
}

function skiRack(g, layout) {
  const a = layout.anchors.rack;
  const grp = new THREE.Group();
  grp.position.set(a.x, 0, a.z);
  // wall-mounted timber rails
  addBox(grp, 0.08, 0.1, 3.4, toon('#6a4a32'), -0.02, 0.55, 0);
  addBox(grp, 0.08, 0.1, 3.4, toon('#6a4a32'), -0.02, 1.85, 0);
  addBox(grp, 0.06, 2.1, 0.08, toon('#5a3e2a'), -0.02, 1.2, -1.65);
  addBox(grp, 0.06, 2.1, 0.08, toon('#5a3e2a'), -0.02, 1.2, 1.65);
  const colors = ['#c0392b', '#1e6a9a', '#2e8a6a', '#e0b025', '#3a3a3e', '#8a3a8a'];
  for (let i = 0; i < 6; i++) {
    const z = -1.35 + i * 0.32;
    ski(grp, -0.08, 0.22, z, 0.02, colors[i], 1.5 + (i % 3) * 0.06);
  }
  snowboard(grp, -0.12, 0.18, 0.72, 0.15, '#1a3a58', 1.32);
  snowboard(grp, -0.1, 0.18, 1.05, -0.1, '#8a1c28', 1.28);
  snowboard(grp, -0.12, 0.18, 1.38, 0.2, '#1a5a3a', 1.3);
  poles(grp, -0.18, 0.15, -1.52);
  const tag = labelMat('SKIS  &  BOARDS', '#0e2438', '#f4fbff', 768, 160, 72);
  noShadow(addBox(grp, 0.04, 0.2, 1.4, tag, -0.12, 2.15, 0), false);
  g.add(grp);
}

function skiBoots(g, layout) {
  const a = layout.anchors.bench;
  const grp = new THREE.Group();
  grp.position.set(a.x + 0.55, 0, a.z + 0.15);
  for (const [x, rot] of [[-0.12, 0.15], [0.12, -0.1]]) {
    addBox(grp, 0.12, 0.22, 0.28, navy(), x, 0.2, 0);
    addBox(grp, 0.12, 0.07, 0.32, navy(), x, 0.08, 0.04);
    addBox(grp, 0.1, 0.03, 0.1, rubber(), x, 0.04, -0.08);
    addBox(grp, 0.1, 0.02, 0.18, rubber(), x, 0.03, 0.08);
  }
  g.add(grp);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  rubberFloor(g, layout);
  ceilingKit(g, layout);
  addDoor(g, layout, 'z+', 0, { color: '#3a4a58', panel: '#2a3a48', inset: '#1a2836' });
  frontWall(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  skiSimulator(g, layout);
  skiRack(g, layout);
  skiBoots(g, layout);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Ski simulator — T toon · U unlit · 1/2/3 cams' });
