import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat, canvasTexture,
} from './scene_lib.js';

const wood = () => toon('#4a3a32');
const woodDark = () => toon('#2a221c');
const steel = () => toon('#8a9098');
const glass = () => toon('#c5e2ee', { transparent: true, opacity: 0.22, side: THREE.DoubleSide, emissive: '#f7fbfe', emissiveIntensity: 0.4, depthWrite: false });

const COVER = [
  ['#c43a2a', '#f0e6b0', 'NOVA', 'burst'],
  ['#1a3a8a', '#f4efe4', 'PULSE', 'runner'],
  ['#2a8a4a', '#f0f4e8', 'LEAF', 'cape'],
  ['#6a1c6a', '#f0e0f4', 'HEX', 'bot'],
  ['#e8a030', '#1a120c', 'ARC', 'flyer'],
  ['#1a1a16', '#f4c030', 'INK', 'shadow'],
  ['#3a6aaa', '#f4efe4', 'TIDAL', 'wave'],
  ['#8a2a1a', '#f0d090', 'CRIMSON', 'fist'],
];

function coverMat(i, w = 256, h = 384) {
  const [bg, fg, title, pose] = COVER[i % COVER.length];
  const issue = '#' + String((i % 42) + 1).padStart(2, '0');
  const tex = canvasTexture((ctx, W, H) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // Masthead
    ctx.fillStyle = '#111118';
    ctx.fillRect(0, 0, W, H * 0.2);
    ctx.fillStyle = fg;
    ctx.font = '800 ' + Math.floor(W * 0.2) + 'px Inter, ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, W * 0.06, H * 0.11);
    // Issue plate
    ctx.fillStyle = '#f4efe4';
    ctx.fillRect(W * 0.7, H * 0.03, W * 0.26, H * 0.14);
    ctx.strokeStyle = '#111118';
    ctx.lineWidth = 4;
    ctx.strokeRect(W * 0.7, H * 0.03, W * 0.26, H * 0.14);
    ctx.fillStyle = '#111118';
    ctx.font = '800 ' + Math.floor(W * 0.1) + 'px Inter, ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(issue, W * 0.83, H * 0.1);
    // Figure block
    const cx = W * 0.5, cy = H * 0.55;
    ctx.fillStyle = fg;
    if (pose === 'burst') {
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
        const r = k % 2 ? W * 0.16 : W * 0.32;
        if (k === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy - H * 0.02, W * 0.1, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();
      ctx.fillStyle = fg;
      ctx.fillRect(cx - W * 0.07, cy + H * 0.05, W * 0.14, H * 0.18);
    } else if (pose === 'runner') {
      ctx.fillRect(cx - W * 0.16, cy - H * 0.02, W * 0.22, H * 0.18);
      ctx.beginPath(); ctx.arc(cx - W * 0.04, cy - H * 0.12, W * 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx + W * 0.02, cy + H * 0.08, W * 0.18, W * 0.06);
      ctx.fillRect(cx - W * 0.2, cy + H * 0.16, W * 0.08, H * 0.12);
    } else if (pose === 'cape') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - H * 0.18);
      ctx.lineTo(cx + W * 0.28, cy + H * 0.22);
      ctx.lineTo(cx - W * 0.08, cy + H * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy - H * 0.14, W * 0.08, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();
      ctx.fillStyle = fg;
      ctx.fillRect(cx - W * 0.06, cy - H * 0.02, W * 0.12, H * 0.2);
    } else if (pose === 'bot') {
      ctx.fillRect(cx - W * 0.12, cy - H * 0.08, W * 0.24, H * 0.22);
      ctx.fillRect(cx - W * 0.18, cy - H * 0.02, W * 0.08, H * 0.14);
      ctx.fillRect(cx + W * 0.1, cy - H * 0.02, W * 0.08, H * 0.14);
      ctx.fillStyle = bg;
      ctx.fillRect(cx - W * 0.06, cy - H * 0.02, W * 0.05, W * 0.05);
      ctx.fillRect(cx + W * 0.01, cy - H * 0.02, W * 0.05, W * 0.05);
    } else if (pose === 'flyer') {
      ctx.beginPath();
      ctx.moveTo(cx - W * 0.28, cy + H * 0.04);
      ctx.lineTo(cx, cy - H * 0.18);
      ctx.lineTo(cx + W * 0.28, cy + H * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy - H * 0.02, W * 0.07, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();
    } else if (pose === 'shadow') {
      ctx.fillRect(cx - W * 0.08, cy - H * 0.16, W * 0.16, H * 0.28);
      ctx.beginPath(); ctx.arc(cx, cy - H * 0.2, W * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy + H * 0.12);
      ctx.lineTo(cx + W * 0.22, cy + H * 0.22);
      ctx.lineTo(cx - W * 0.22, cy + H * 0.22);
      ctx.closePath();
      ctx.fill();
    } else if (pose === 'wave') {
      ctx.beginPath();
      ctx.moveTo(W * 0.1, cy + H * 0.18);
      ctx.quadraticCurveTo(cx, cy - H * 0.2, W * 0.9, cy + H * 0.1);
      ctx.lineTo(W * 0.9, cy + H * 0.22);
      ctx.lineTo(W * 0.1, cy + H * 0.22);
      ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy - H * 0.08, W * 0.08, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(cx, cy + H * 0.08, W * 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - W * 0.07, cy - H * 0.06, W * 0.14, H * 0.16);
      ctx.beginPath(); ctx.arc(cx, cy - H * 0.14, W * 0.08, 0, Math.PI * 2); ctx.fill();
    }
    // Footer
    ctx.fillStyle = '#111118';
    ctx.fillRect(0, H * 0.86, W, H * 0.14);
    ctx.fillStyle = fg;
    ctx.font = '700 ' + Math.floor(W * 0.08) + 'px Inter, ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('COMIC', W * 0.08, H * 0.93);
  }, w, h);
  return toon('#ffffff', { map: tex });
}

function issue(g, x, y, z, rotY, i, w = 0.13, h = 0.2) {
  const m = addBox(g, w, h, 0.01, coverMat(i), x, y + h / 2, z);
  m.rotation.y = rotY;
  addBox(g, w + 0.01, h + 0.01, 0.004, toon('#e8e4dc'), x, y + h / 2, z - 0.004).rotation.y = rotY;
}

function spinnerRack(g, x, z, seed = 0) {
  addCyl(g, 0.06, 0.16, 0.08, steel(), x, 0.05, z, 12);
  addCyl(g, 0.03, 0.03, 1.55, steel(), x, 0.85, z, 8);
  for (let tier = 0; tier < 4; tier++) {
    const y = 0.35 + tier * 0.35;
    addCyl(g, 0.32, 0.32, 0.03, steel(), x, y, z, 16);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + tier * 0.2;
      const rx = x + Math.cos(a) * 0.28;
      const rz = z + Math.sin(a) * 0.28;
      issue(g, rx, y, rz, a + Math.PI / 2, seed + tier * 8 + i);
    }
  }
  addCyl(g, 0.08, 0.08, 0.04, toon('#c43a2a'), x, 1.62, z, 10);
}

function longBoxWall(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.42;
  for (let row = 0; row < 2; row++) {
    const zz = z + row * 0.38;
    for (let i = 0; i < 8; i++) {
      const x = -4.55 + i * 0.72;
      addBox(g, 0.68, 0.38, 0.36, toon(i % 2 ? '#2a3a6a' : '#3a2a28'), x, 0.2, zz);
      addBox(g, 0.64, 0.04, 0.34, toon('#d8d0c4'), x, 0.4, zz);
      for (let k = 0; k < 6; k++) {
        issue(g, x - 0.22 + k * 0.08, 0.4, zz + 0.02, 0.08, i * 6 + k + row * 20, 0.12, 0.18);
      }
    }
  }
}

function newReleases(g, layout) {
  const { width: W } = layout.meta.room;
  const x = -W / 2 + 0.16;
  addBox(g, 0.08, 2.05, 3.6, woodDark(), x, 1.15, -0.15);
  addBox(g, 0.22, 0.12, 1.6, labelMat('NEW RELEASES', '#1a1a22', '#f0d040', 1024, 160, 72), x + 0.08, 2.25, -0.15);
  for (let col = 0; col < 5; col++) {
    for (let row = 0; row < 3; row++) {
      const z = -1.55 + col * 0.7;
      const y = 0.45 + row * 0.55;
      addBox(g, 0.04, 0.42, 0.28, coverMat(col * 3 + row + 2, 320, 480), x + 0.1, y + 0.21, z);
    }
  }
}

function figurine(g, x, y, z, pal, scale = 1) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const s = scale;
  addCyl(grp, 0.045 * s, 0.05 * s, 0.02 * s, toon('#1a1a16'), 0, 0.01 * s, 0, 10);
  addBox(grp, 0.03 * s, 0.08 * s, 0.025 * s, toon(pal.leg || pal.body), -0.018 * s, 0.06 * s, 0);
  addBox(grp, 0.03 * s, 0.08 * s, 0.025 * s, toon(pal.leg || pal.body), 0.018 * s, 0.06 * s, 0);
  addBox(grp, 0.07 * s, 0.1 * s, 0.045 * s, toon(pal.body), 0, 0.14 * s, 0);
  addBox(grp, 0.025 * s, 0.08 * s, 0.022 * s, toon(pal.arm || pal.body), -0.05 * s, 0.14 * s, 0.01 * s);
  addBox(grp, 0.025 * s, 0.08 * s, 0.022 * s, toon(pal.arm || pal.body), 0.05 * s, 0.14 * s, 0.01 * s);
  addCyl(grp, 0.028 * s, 0.03 * s, 0.05 * s, toon(pal.skin || '#f0d0a0'), 0, 0.21 * s, 0, 8);
  if (pal.cape) {
    const cape = addBox(grp, 0.08 * s, 0.12 * s, 0.01 * s, toon(pal.cape), 0, 0.14 * s, -0.03 * s);
    cape.rotation.x = 0.25;
  }
  if (pal.helm) {
    addCyl(grp, 0.032 * s, 0.03 * s, 0.03 * s, toon(pal.helm), 0, 0.245 * s, 0, 8);
  }
  if (pal.hair) {
    addBox(grp, 0.05 * s, 0.03 * s, 0.04 * s, toon(pal.hair), 0, 0.25 * s, -0.005 * s);
  }
  g.add(grp);
}

function glassCounter(g, layout) {
  const c = layout.anchors.counter;
  addBox(g, c.w, 0.12, c.d, woodDark(), c.x, 0.08, c.z);
  addBox(g, c.w, 0.08, c.d, wood(), c.x, c.h - 0.02, c.z);
  addBox(g, 0.06, c.h - 0.2, 0.06, woodDark(), c.x - c.w / 2 + 0.06, c.h / 2, c.z - c.d / 2 + 0.06);
  addBox(g, 0.06, c.h - 0.2, 0.06, woodDark(), c.x + c.w / 2 - 0.06, c.h / 2, c.z - c.d / 2 + 0.06);
  addBox(g, 0.06, c.h - 0.2, 0.06, woodDark(), c.x - c.w / 2 + 0.06, c.h / 2, c.z + c.d / 2 - 0.06);
  addBox(g, 0.06, c.h - 0.2, 0.06, woodDark(), c.x + c.w / 2 - 0.06, c.h / 2, c.z + c.d / 2 - 0.06);
  const pane = addBox(g, c.w - 0.08, c.h - 0.28, 0.02, glass(), c.x, c.h / 2, c.z + c.d / 2 - 0.02);
  addBox(g, c.w - 0.08, c.h - 0.28, 0.04, woodDark(), c.x, c.h / 2, c.z - c.d / 2 + 0.04);
  noShadow(pane); pane.renderOrder = 2;
  const pals = [
    { body: '#c43a2a', cape: '#1a1a16', hair: '#1a1a16' },
    { body: '#2a6aaa', helm: '#c4c8cc', arm: '#1a1c1e' },
    { body: '#e8a030', leg: '#2a2a28', hair: '#5a2a18' },
    { body: '#2a8a4a', cape: '#1a3a8a', skin: '#f0d0a0' },
    { body: '#6a1c8a', helm: '#c6a15a', arm: '#2a1a2a' },
  ];
  for (let i = 0; i < 5; i++) {
    const fx = c.x - 0.85 + i * 0.35;
    if (Math.abs(fx - 2.55) < 0.28) continue;
    figurine(g, fx, 0.16, c.z, pals[i], 1.15);
  }
  // Counter-top dressing, leave register at 2.55, 0.96, -0.85
  figurine(g, c.x + 0.75, c.h, c.z + 0.1, pals[0], 1.2);
  figurine(g, c.x + 0.95, c.h, c.z - 0.08, pals[2], 1.05);
  issue(g, c.x - 0.15, c.h, c.z + 0.12, 0.2, 3, 0.16, 0.24);
  issue(g, c.x + 0.0, c.h, c.z + 0.08, 0.12, 5, 0.16, 0.24);
  issue(g, c.x + 0.12, c.h, c.z + 0.14, -0.1, 1, 0.16, 0.24);
  addBox(g, 0.18, 0.04, 0.12, toon('#1a1a16'), c.x + 0.45, c.h + 0.03, c.z - 0.15);
  addBox(g, 0.14, 0.02, 0.08, toon('#f4efe4'), c.x + 0.45, c.h + 0.06, c.z - 0.15);
}

function pullBoxes(g, layout) {
  const c = layout.anchors.counter;
  const z = c.z - 1.15;
  addBox(g, 2.35, 1.15, 0.42, woodDark(), c.x, 0.58, z);
  const names = ['LEE', 'SAM', 'RIO', 'KIM', 'AVA', 'MAX', 'JOY', 'BEN'];
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 2; row++) {
      const x = c.x - 0.85 + col * 0.55;
      const y = 0.28 + row * 0.5;
      addBox(g, 0.48, 0.42, 0.32, toon('#3a4a7a'), x, y, z + 0.08);
      // HOLD faces staff (toward -Z)
      addBox(g, 0.4, 0.08, 0.01, labelMat('HOLD  ' + names[col + row * 4], '#3a4a7a', '#f0e6b0', 512, 128, 56), x, y + 0.08, z - 0.12);
    }
  }
}

function posters(g, layout) {
  const { depth: D } = layout.meta.room;
  const arts = [0, 2, 5, 1];
  for (let i = 0; i < 3; i++) {
    addBox(g, 0.7, 1.0, 0.03, coverMat(arts[i], 384, 512), -2.2 + i * 1.15, 2.15, -D / 2 + 0.08);
  }
  addBox(g, 2.4, 0.36, 0.05, woodDark(), 0.15, 2.85, -D / 2 + 0.08);
  addBox(g, 2.28, 0.28, 0.02, labelMat('COMICS & GRAPHIC NOVELS', '#1a1a22', '#f0d040', 1400, 200, 72), 0.15, 2.85, -D / 2 + 0.12);
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#6a5a4a', '#58483a');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 5 });
  addWindowBay(g, layout, 'z+', 0.98, 2.35, -3.6, -1.2, { mullions: 3, outside: '#1a1c28' });
  addWindowBay(g, layout, 'x-', 0.98, 2.3, 2.55, 1.4, { mullions: 2, outside: '#1a1c28' });
  addDoor(g, layout, 'z+', 3.85, { color: '#2a1c28' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  spinnerRack(g, -2.55, 0.55, 0);
  spinnerRack(g, 2.05, 1.55, 17);
  longBoxWall(g, layout);
  newReleases(g, layout);
  glassCounter(g, layout);
  pullBoxes(g, layout);
  posters(g, layout);
  const mat = addBox(g, 2.4, 0.02, 5.2, toon('#3a3a48'), 0.1, 0.015, 0.15);
  noShadow(mat); mat.userData.receiveShadow = true;
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'ready — comics · T toon · U unlit · 1 2 3 cameras' });
