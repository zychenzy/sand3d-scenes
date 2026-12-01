import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, addCylX, addCylZ, noShadow,
  makeEnclosedShell, addDoor, woodFloorTexture, labelMat, canvasTexture,
} from './scene_lib.js';

const steel = () => toon('#8a9298');
const steelDark = () => toon('#3a3e44');
const chrome = () => toon('#c5ccd3');
const black = () => toon('#1c1e22');
const alum = () => toon('#b8c0c6');
const rubber = () => toon('#2a2a2e');
const wood = () => toon('#6a4a32');

function woodFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const mat = toon('#ffffff', { map: woodFloorTexture('#c9a06a', '#b28952') });
  noShadow(addBox(g, W - 0.08, 0.016, D - 0.08, mat, 0, 0.008, 0), true);
  // rubber runways under each erg row
  const strip = toon('#2c2c30');
  noShadow(addBox(g, 10.2, 0.018, 0.85, strip, 0, 0.016, -1.55), true);
  noShadow(addBox(g, 10.2, 0.018, 0.85, strip, 0, 0.016, 1.35), true);
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#4a423c');
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.9 + i * ((D - 1.6) / 4);
    noShadow(addBox(g, W - 0.3, 0.1, 0.1, beam, 0, H - 0.16, z), true);
  }
  const can = toon('#fff4d0', { emissive: '#ffe9a8', emissiveIntensity: 0.85 });
  for (const z of [-2.6, 0.0, 2.4]) {
    noShadow(addBox(g, W - 1.8, 0.04, 0.06, steelDark(), 0, H - 0.22, z), false);
    for (let i = 0; i < 6; i++) {
      const x = -4.4 + i * 1.76;
      noShadow(addCyl(g, 0.07, 0.08, 0.05, steel(), x, H - 0.26, z, 12), false);
      noShadow(addCyl(g, 0.04, 0.04, 0.03, can, x, H - 0.3, z, 10), false);
    }
  }
}

function pm5Tex(split, spm, meters) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#0c1410';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1a2a22';
    ctx.fillRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#c8f0a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 78px Inter, sans-serif';
    ctx.fillText(split, w / 2, 70);
    ctx.fillStyle = '#8fd080';
    ctx.font = '700 36px Inter, sans-serif';
    ctx.fillText(`${spm} SPM    ${meters}m`, w / 2, 150);
    ctx.fillStyle = '#4a6a4a';
    ctx.fillRect(28, 190, w - 56, 8);
    ctx.fillStyle = '#c8f0a8';
    ctx.fillRect(28, 190, (w - 56) * 0.62, 8);
  }, 512, 256);
}

function erg(g, x, z, rotY, mon) {
  const grp = new THREE.Group();
  // monorail — flyer at local -Z, seat travels toward +Z
  addBox(grp, 0.09, 0.05, 2.15, alum(), 0, 0.28, 0.15);
  addBox(grp, 0.11, 0.02, 2.15, steel(), 0, 0.31, 0.15);
  addBox(grp, 0.12, 0.04, 0.08, black(), 0, 0.28, 1.2);
  // rear foot
  addBox(grp, 0.22, 0.06, 0.12, black(), 0, 0.05, 1.18);
  addCyl(grp, 0.025, 0.028, 0.22, steelDark(), 0, 0.16, 1.18, 8);

  // front base / legs
  addBox(grp, 0.55, 0.08, 0.34, black(), 0, 0.06, -0.95);
  addBox(grp, 0.06, 0.42, 0.06, steelDark(), -0.2, 0.28, -0.95);
  addBox(grp, 0.06, 0.42, 0.06, steelDark(), 0.2, 0.28, -0.95);

  // flywheel cage
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.16, 22, 1, true), black());
  cage.rotation.x = Math.PI / 2;
  cage.position.set(0, 0.48, -0.95);
  cage.castShadow = true; cage.receiveShadow = true;
  grp.add(cage);
  const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 18), steelDark());
  fan.rotation.x = Math.PI / 2;
  fan.position.set(0, 0.48, -0.95);
  fan.castShadow = true;
  grp.add(fan);
  addCylZ(grp, 0.03, 0.18, chrome(), 0, 0.48, -0.95, 10);
  // vent ring at front
  addCylZ(grp, 0.27, 0.03, steel(), 0, 0.48, -1.04, 22);
  addCylZ(grp, 0.27, 0.03, steel(), 0, 0.48, -0.86, 22);
  // cage side brackets
  addBox(grp, 0.04, 0.22, 0.22, black(), -0.14, 0.28, -0.95);
  addBox(grp, 0.04, 0.22, 0.22, black(), 0.14, 0.28, -0.95);

  // foot stretcher
  const foot = new THREE.Group();
  foot.position.set(0, 0.42, -0.62);
  foot.rotation.x = -0.55;
  addBox(foot, 0.36, 0.28, 0.03, toon('#4a4e54'), 0, 0, 0);
  addBox(foot, 0.12, 0.16, 0.04, rubber(), -0.1, -0.02, 0.03);
  addBox(foot, 0.12, 0.16, 0.04, rubber(), 0.1, -0.02, 0.03);
  addBox(foot, 0.1, 0.03, 0.03, chrome(), -0.1, 0.08, 0.04);
  addBox(foot, 0.1, 0.03, 0.03, chrome(), 0.1, 0.08, 0.04);
  grp.add(foot);

  // sliding seat
  const seatZ = 0.55;
  addBox(grp, 0.26, 0.05, 0.28, black(), 0, 0.38, seatZ);
  addBox(grp, 0.24, 0.04, 0.22, toon('#3a2420'), 0, 0.43, seatZ);
  addCylX(grp, 0.025, 0.28, steelDark(), 0, 0.33, seatZ - 0.08, 10);
  addCylX(grp, 0.025, 0.28, steelDark(), 0, 0.33, seatZ + 0.08, 10);

  // chain + handle (handle mid-rail, as if in the catch/drive)
  addCylZ(grp, 0.008, 0.85, steel(), 0, 0.58, -0.25, 6);
  addCylX(grp, 0.016, 0.42, rubber(), 0, 0.58, 0.18, 10);
  addCylX(grp, 0.012, 0.08, chrome(), 0, 0.58, 0.18, 8);

  // monitor arm + angled PM5
  addCyl(grp, 0.016, 0.016, 0.55, steelDark(), 0, 0.95, -0.82, 8);
  addCylZ(grp, 0.014, 0.18, steelDark(), 0, 1.2, -0.74, 8);
  const monGrp = new THREE.Group();
  monGrp.position.set(0, 1.18, -0.64);
  monGrp.rotation.x = -0.4;
  addBox(monGrp, 0.26, 0.16, 0.05, black(), 0, 0, 0);
  const scr = toon('#ffffff', { map: pm5Tex(mon.split, mon.spm, mon.meters), emissive: '#1a3a22', emissiveIntensity: 0.45 });
  noShadow(addBox(monGrp, 0.22, 0.12, 0.02, scr, 0, 0, 0.03), false);
  grp.add(monGrp);

  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function leaderboardTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#0a1218';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#163044';
    ctx.fillRect(16, 16, w - 32, 90);
    ctx.fillStyle = '#e8f4ff';
    ctx.font = '700 64px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PACE  BOARD', w / 2, 62);
    const rows = [
      ['LANE', 'NAME', '500m', 'SPM'],
      ['1', 'COX', '1:36.4', '30'],
      ['2', 'REED', '1:37.1', '29'],
      ['3', 'PARK', '1:38.2', '28'],
      ['4', 'NG', '1:38.8', '28'],
      ['5', 'DIAZ', '1:39.5', '27'],
      ['6', 'CHEN', '1:40.1', '27'],
    ];
    rows.forEach((row, i) => {
      const y = 150 + i * 70;
      if (i === 0) {
        ctx.fillStyle = '#3a88aa';
      } else if (i === 1) {
        ctx.fillStyle = '#14301c';
        ctx.fillRect(24, y - 30, w - 48, 64);
        ctx.fillStyle = '#c8f0a8';
      } else {
        ctx.fillStyle = i % 2 === 0 ? '#e8f4ff' : '#b8d0e0';
      }
      ctx.font = i === 0 ? '700 36px Inter, sans-serif' : '700 44px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(row[0], 50, y);
      ctx.fillText(row[1], 200, y);
      ctx.textAlign = 'right';
      ctx.fillText(row[2], 620, y);
      ctx.fillText(row[3], 760, y);
    });
  }, 1024, 640);
}

function frontWall(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.08;
  addBox(g, 3.7, 2.15, 0.08, steelDark(), 0, 1.85, z);
  const board = toon('#ffffff', { map: leaderboardTex(), emissive: '#14202a', emissiveIntensity: 0.32 });
  noShadow(addBox(g, 3.46, 1.95, 0.03, board, 0, 1.85, z + 0.06), false);
  const sign = labelMat('ROWING  STUDIO', '#1a120c', '#f4eee6', 1400, 260, 120, { border: '#8a2a1a', borderWidth: 16 });
  noShadow(addBox(g, 3.3, 0.42, 0.05, sign, 0, 3.08, z + 0.08), false);
}

function racingOar(g, x, y, z, blade) {
  const grp = new THREE.Group();
  addCylZ(grp, 0.016, 2.05, toon('#e8d2a8'), 0.04, 0, 0.1, 8);
  addCylZ(grp, 0.02, 0.28, wood(), 0.04, 0, 1.0, 8);
  // hatchet blade — thin in X so the colorful face reads from the room
  addBox(grp, 0.035, 0.28, 0.52, toon(blade), 0.05, 0, -1.08);
  addBox(grp, 0.04, 0.08, 0.1, wood(), 0.05, 0, -0.78);
  grp.position.set(x, y, z);
  g.add(grp);
}

function oarWall(g, layout) {
  const a = layout.anchors.oars;
  const colors = ['#c0392b', '#1e5a9a', '#e0b025', '#1a7a48', '#f4f0e4', '#3a3a3e'];
  for (let i = 0; i < 6; i++) {
    racingOar(g, a.x + 0.08, 1.15 + (i % 2) * 0.55, a.z - 1.4 + i * 0.58, colors[i]);
  }
  const tag = labelMat('SWEEP  OARS', '#1a120c', '#f4eee6', 768, 160, 72, { border: '#8a2a1a', borderWidth: 12 });
  noShadow(addBox(g, 0.04, 0.2, 1.05, tag, a.x + 0.06, 2.28, a.z + 0.9), false);
}

function towels(g, layout) {
  const a = layout.anchors.bench;
  // folded towels on / beside the water bench
  addBox(g, 0.28, 0.06, 0.2, toon('#f0e6d8'), a.x - 0.15, 0.5, a.z - 0.35);
  addBox(g, 0.28, 0.05, 0.2, toon('#d8e8f0'), a.x - 0.15, 0.56, a.z - 0.35);
  addBox(g, 0.26, 0.05, 0.18, toon('#8a2a1a'), a.x - 0.15, 0.61, a.z - 0.12);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  woodFloor(g, layout);
  ceilingKit(g, layout);
  addDoor(g, layout, 'z+', 0, { color: '#4a3024', panel: '#6a4632' });
  frontWall(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const stats = [
    { split: '1:36.4', spm: 30, meters: 1840 },
    { split: '1:37.1', spm: 29, meters: 1760 },
    { split: '1:38.2', spm: 28, meters: 1620 },
    { split: '1:38.8', spm: 28, meters: 1540 },
    { split: '1:39.5', spm: 27, meters: 1480 },
    { split: '1:40.1', spm: 27, meters: 1390 },
    { split: '1:41.0', spm: 26, meters: 1210 },
    { split: '1:42.2', spm: 26, meters: 1080 },
  ];
  layout.fixtures.ergs.forEach((e, i) => erg(g, e.x, e.z, e.rotationY, stats[i % stats.length]));
  oarWall(g, layout);
  towels(g, layout);
  return g;
}

boot({ makeShell, makeProcedural, readyText: 'Rowing studio — T toon · U unlit · 1/2/3 cams' });
