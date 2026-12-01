import * as THREE from 'three';
import { boot, toon, addBox, addCyl, makeEnclosedShell, noShadow, labelMat } from './scene_lib.js';

const wood = () => toon('#8a5a32');
const woodLight = () => toon('#c48a4a');
const woodMid = () => toon('#a56b38');
const woodDark = () => toon('#4a2e1c');
const lacquer = () => toon('#1a1a1c');
const lacquerRed = () => toon('#7a1c1c');
const bamboo = () => toon('#d7c27a');
const bambooDark = () => toon('#9a8148');
const tatami = () => toon('#c5b56a');
const tatamiEdge = () => toon('#1a1a1a');
const paper = () => toon('#f3ead4');
const leather = () => toon('#5a3a24');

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

function dressFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const light = toon('#d2a05a');
  const dark = toon('#c08e48');
  const n = Math.ceil((D - 0.2) / 0.16);
  for (let i = 0; i < n; i++) {
    const z = -D / 2 + 0.12 + i * 0.16;
    noShadow(addBox(g, W - 0.16, 0.012, 0.148, i % 2 ? dark : light, 0, 0.007, z), true);
  }
  // shiai-jo: 7.2 x 6.6 court, slightly left to leave the tatami strip
  const cx = -0.55;
  const cz = -0.15;
  const cw = 7.2;
  const cd = 6.6;
  const line = toon('#f4efe6');
  const t = 0.06;
  noShadow(addBox(g, cw, 0.016, t, line, cx, 0.016, cz - cd / 2), true);
  noShadow(addBox(g, cw, 0.016, t, line, cx, 0.016, cz + cd / 2), true);
  noShadow(addBox(g, t, 0.016, cd, line, cx - cw / 2, 0.016, cz), true);
  noShadow(addBox(g, t, 0.016, cd, line, cx + cw / 2, 0.016, cz), true);
  // start lines (kaishisen), 1.8m apart, short segments
  noShadow(addBox(g, 0.9, 0.016, 0.05, line, cx, 0.017, cz - 0.9), true);
  noShadow(addBox(g, 0.9, 0.016, 0.05, line, cx, 0.017, cz + 0.9), true);
  // center mark
  noShadow(addCyl(g, 0.06, 0.06, 0.012, line, cx, 0.017, cz, 12), true);
}

function tatamiStrip(g, layout) {
  const { depth: D } = layout.meta.room;
  const x = 4.85;
  const platW = 1.55;
  addBox(g, platW, 0.16, D - 0.3, woodDark(), x, 0.08, 0);
  const cols = 2;
  const rows = 8;
  const tw = 0.68;
  const td = (D - 0.5) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = x - 0.36 + c * 0.7;
      const tz = -D / 2 + 0.4 + r * td + td / 2;
      addBox(g, tw - 0.04, 0.03, td - 0.05, tatami(), tx, 0.175, tz);
      // cloth border
      addBox(g, tw - 0.04, 0.032, 0.04, tatamiEdge(), tx, 0.176, tz - (td - 0.05) / 2 + 0.02);
      addBox(g, tw - 0.04, 0.032, 0.04, tatamiEdge(), tx, 0.176, tz + (td - 0.05) / 2 - 0.02);
      addBox(g, 0.04, 0.032, td - 0.05, tatamiEdge(), tx - (tw - 0.04) / 2 + 0.02, 0.176, tz);
      addBox(g, 0.04, 0.032, td - 0.05, tatamiEdge(), tx + (tw - 0.04) / 2 - 0.02, 0.176, tz);
    }
  }
}

function shomen(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const z = -D / 2 + 0.08;
  // paneled formal wall
  addBox(g, W - 0.2, 2.35, 0.08, woodDark(), 0, 1.2, z);
  for (let i = 0; i < 7; i++) {
    const x = -4.8 + i * 1.6;
    addBox(g, 0.08, 2.35, 0.1, wood(), x, 1.2, z + 0.02);
  }
  addBox(g, W - 0.2, 0.12, 0.12, wood(), 0, 2.4, z + 0.04);

  // hanging scroll
  const scrollMat = labelMat(['剣', '道'], {
    w: 512, h: 1400, bg: '#f4ead0', fg: '#1a120c',
    fonts: ['700 420px "Noto Serif CJK JP", "BIZ UDPMincho", serif', '700 420px "Noto Serif CJK JP", "BIZ UDPMincho", serif'],
    border: '#2a1a10', borderW: 18, gap: 1.02,
  });
  addBox(g, 0.62, 1.7, 0.03, scrollMat, 0, 1.55, z + 0.1);
  addCylX(g, 0.045, 0.78, woodDark(), 0, 2.42, z + 0.1, 10);
  addCylX(g, 0.04, 0.72, woodDark(), 0, 0.68, z + 0.1, 10);

  // kamidana shelf, slightly above and in front of the panel, off to the side would be wrong — center above the scroll is traditional; keep it above the scroll top
  addBox(g, 1.15, 0.06, 0.32, wood(), 0, 2.62, z + 0.22);
  addBox(g, 1.15, 0.2, 0.04, wood(), 0, 2.74, z + 0.08);
  // tiny shrine house
  addBox(g, 0.34, 0.28, 0.2, woodLight(), 0, 2.78, z + 0.2);
  addBox(g, 0.42, 0.08, 0.28, woodDark(), 0, 2.96, z + 0.2);
  // shide paper zigzags
  for (const sx of [-0.28, 0.28]) {
    addBox(g, 0.04, 0.16, 0.01, paper(), sx, 2.7, z + 0.34);
    addBox(g, 0.08, 0.04, 0.01, paper(), sx, 2.6, z + 0.34);
  }
  // offering dishes
  addCyl(g, 0.05, 0.05, 0.03, paper(), -0.16, 2.67, z + 0.3, 10);
  addCyl(g, 0.05, 0.05, 0.03, paper(), 0.16, 2.67, z + 0.3, 10);
  addCyl(g, 0.025, 0.025, 0.08, paper(), 0, 2.7, z + 0.3, 8);

  const name = labelMat('神前', {
    w: 512, h: 160, bg: '#2a1a10', fg: '#f4ead0',
    font: '700 96px "Noto Serif CJK JP", "BIZ UDPMincho", serif',
  });
  addBox(g, 0.7, 0.16, 0.02, name, 0, 0.42, z + 0.12);
}

function shinai(g, x, y, z, tilt = 0) {
  const grp = new THREE.Group();
  // Pale take, dark nodes, white tsuka + sakigawa, large dark tsuba — readable mid-distance.
  addCyl(grp, 0.015, 0.02, 0.78, toon('#e8d9a0'), 0, 0.48, 0, 8);
  for (let i = 0; i < 5; i++) addCyl(grp, 0.022, 0.022, 0.014, bambooDark(), 0, 0.22 + i * 0.14, 0, 8);
  addCyl(grp, 0.024, 0.024, 0.32, toon('#f4efe6'), 0, 0.16, 0, 8);
  addCyl(grp, 0.026, 0.026, 0.03, toon('#7a1c1c'), 0, 0.04, 0, 8);
  const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.016, 16), lacquer());
  tsuba.position.set(0, 0.33, 0);
  tsuba.castShadow = true;
  grp.add(tsuba);
  // white leather tip (sakigawa)
  addCyl(grp, 0.018, 0.01, 0.07, toon('#f7f1e4'), 0, 0.9, 0, 8);
  addCyl(grp, 0.011, 0.008, 0.03, toon('#e8e0d0'), 0, 0.95, 0, 8);
  grp.position.set(x, y, z);
  if (tilt) grp.rotation.z = tilt;
  g.add(grp);
  return grp;
}

function shinaiRack(g, x, z, rotY, count = 8) {
  const grp = new THREE.Group();
  // thin open rack: length along local X, shallow in Z, swords stand in front of the backboard
  addBox(grp, 1.7, 1.2, 0.06, woodDark(), 0, 0.7, -0.06);
  addBox(grp, 1.74, 0.07, 0.22, wood(), 0, 1.22, 0);
  addBox(grp, 1.74, 0.07, 0.22, wood(), 0, 0.18, 0);
  addBox(grp, 0.07, 1.2, 0.22, wood(), -0.84, 0.7, 0);
  addBox(grp, 0.07, 1.2, 0.22, wood(), 0.84, 0.7, 0);
  const label = labelMat('竹刀', {
    w: 384, h: 160, bg: '#4a2e1c', fg: '#f4ead0',
    font: '700 92px "Noto Serif CJK JP", "BIZ UDPMincho", serif',
  });
  addBox(grp, 0.5, 0.16, 0.02, label, 0, 1.38, 0.08);
  for (let i = 0; i < count; i++) {
    const lx = -0.7 + i * (1.4 / (count - 1));
    shinai(grp, lx, 0.2, 0.05);
  }
  // A couple of leaning shinai so the sword silhouette reads from mid-distance, not just as bars.
  shinai(grp, -0.55, 0.12, 0.16, 0.35);
  shinai(grp, 0.55, 0.12, 0.16, -0.32);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  grp.name = 'shinai_rack';
  g.add(grp);
}

function boguStand(g, x, z, rotY = 0) {
  const grp = new THREE.Group();
  // stand
  addCyl(grp, 0.03, 0.04, 1.15, woodDark(), 0, 0.58, 0, 8);
  addCyl(grp, 0.16, 0.16, 0.04, wood(), 0, 0.02, 0, 12);
  addCylX(grp, 0.015, 0.4, wood(), 0, 0.95, 0, 8);
  // men (helmet) with grilled mengane
  const men = new THREE.Group();
  addCyl(men, 0.14, 0.16, 0.2, lacquer(), 0, 0, 0, 12);
  addBox(men, 0.22, 0.08, 0.18, lacquer(), 0, -0.12, 0.02);
  // face grate
  for (let i = 0; i < 6; i++) {
    addCyl(men, 0.006, 0.006, 0.16, toon('#c5c8d0'), -0.075 + i * 0.03, 0.0, 0.14, 6);
  }
  addCylX(men, 0.006, 0.18, toon('#c5c8d0'), 0, 0.04, 0.14, 6);
  addCylX(men, 0.006, 0.18, toon('#c5c8d0'), 0, -0.04, 0.14, 6);
  // flap
  addBox(men, 0.28, 0.16, 0.04, lacquer(), 0, -0.22, 0.08);
  men.position.set(0, 1.22, 0.02);
  grp.add(men);
  // do (chest armor)
  addBox(grp, 0.36, 0.38, 0.16, lacquerRed(), 0, 0.7, 0.08);
  addBox(grp, 0.34, 0.08, 0.18, lacquer(), 0, 0.9, 0.08);
  for (let i = 0; i < 4; i++) {
    addBox(grp, 0.34, 0.015, 0.17, lacquer(), 0, 0.58 + i * 0.07, 0.1);
  }
  // kote hanging on the arms of the stand
  function kote(sx) {
    addBox(grp, 0.1, 0.08, 0.16, lacquer(), sx, 0.95, 0.12);
    addCylZ(grp, 0.045, 0.12, leather(), sx, 0.88, 0.22, 8);
  }
  kote(-0.2);
  kote(0.2);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function taiko(g, x, z, y = 0) {
  const grp = new THREE.Group();
  addCyl(grp, 0.32, 0.32, 0.42, woodDark(), 0, 0.7, 0, 20);
  addCyl(grp, 0.33, 0.33, 0.04, paper(), 0, 0.92, 0, 20);
  addCyl(grp, 0.33, 0.33, 0.04, paper(), 0, 0.48, 0, 20);
  // laces
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    addCyl(grp, 0.008, 0.008, 0.44, toon('#d8c48a'), Math.cos(a) * 0.31, 0.7, Math.sin(a) * 0.31, 6);
  }
  // stand
  addBox(grp, 0.16, 0.48, 0.16, wood(), 0, 0.24, 0);
  addBox(grp, 0.7, 0.06, 0.7, woodDark(), 0, 0.04, 0);
  // bachi
  addCylZ(grp, 0.012, 0.38, woodMid(), 0.22, 0.55, 0.28, 8);
  addCylZ(grp, 0.012, 0.38, woodMid(), 0.28, 0.55, 0.22, 8);
  grp.position.set(x, y, z);
  grp.name = 'taiko';
  g.add(grp);
}

function shojiClerestory(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const frame = woodDark();
  const glow = toon('#f3e6c8', { emissive: '#f0ddb0', emissiveIntensity: 0.5 });
  function band(x, z, rotY, length) {
    const grp = new THREE.Group();
    addBox(grp, length, 0.85, 0.06, frame, 0, 0, 0);
    const n = Math.max(3, Math.round(length / 1.1));
    const step = length / n;
    for (let i = 0; i < n; i++) {
      const lx = -length / 2 + step * (i + 0.5);
      noShadow(addBox(grp, step - 0.08, 0.7, 0.03, glow, lx, 0, 0.02), false);
      noShadow(addBox(grp, 0.04, 0.7, 0.04, frame, lx, 0, 0.03), false);
      noShadow(addBox(grp, step - 0.08, 0.04, 0.04, frame, lx, 0.15, 0.03), false);
      noShadow(addBox(grp, step - 0.08, 0.04, 0.04, frame, lx, -0.15, 0.03), false);
    }
    grp.position.set(x, 3.35, z);
    grp.rotation.y = rotY;
    g.add(grp);
  }
  // long walls, high under the trusses — skip shomen center
  band(-W / 2 + 0.09, 0.3, Math.PI / 2, D - 1.4);
  band(W / 2 - 0.09, 0.3, -Math.PI / 2, D - 1.4);
  band(-3.4, D / 2 - 0.09, Math.PI, 4.2);
  band(3.4, D / 2 - 0.09, Math.PI, 4.2);
}

function trusses(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = woodDark();
  const mid = wood();
  // ridge beam along Z
  addBox(g, 0.16, 0.16, D - 0.2, beam, 0, H - 0.22, 0);
  for (let i = 0; i < 6; i++) {
    const z = -D / 2 + 0.8 + i * ((D - 1.6) / 5);
    // tie beam
    addBox(g, W - 0.2, 0.12, 0.12, beam, 0, H - 0.55, z);
    // rafters to ridge
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 0.1, 0.1, 0.1), mid);
    rafter.position.set(-W / 4, H - 0.38, z);
    rafter.rotation.z = 0.22;
    rafter.castShadow = false;
    rafter.receiveShadow = true;
    g.add(rafter);
    const rafter2 = rafter.clone();
    rafter2.position.x = W / 4;
    rafter2.rotation.z = -0.22;
    g.add(rafter2);
    // king post
    addBox(g, 0.08, 0.38, 0.08, mid, 0, H - 0.38, z);
  }
}

function lanterns(g) {
  const paperGlow = toon('#f3d9a0', { emissive: '#f0c56a', emissiveIntensity: 0.7 });
  function lan(x, z) {
    addCyl(g, 0.012, 0.012, 0.25, woodDark(), x, 3.35, z, 6);
    noShadow(addCyl(g, 0.12, 0.12, 0.22, paperGlow, x, 3.12, z, 14), false);
    addCyl(g, 0.13, 0.13, 0.03, woodDark(), x, 3.24, z, 12);
    addCyl(g, 0.13, 0.13, 0.03, woodDark(), x, 3.0, z, 12);
  }
  lan(-3.6, -3.4);
  lan(2.4, -3.4);
  lan(-3.6, 3.2);
  lan(2.4, 3.2);
}

function entryDoor(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = D / 2 - 0.02;
  addBox(g, 1.4, 2.3, 0.08, wood(), 0, 1.15, z);
  addBox(g, 0.08, 2.3, 0.05, woodDark(), -0.66, 1.15, z - 0.04);
  addBox(g, 0.08, 2.3, 0.05, woodDark(), 0.66, 1.15, z - 0.04);
  addBox(g, 1.4, 0.08, 0.05, woodDark(), 0, 2.3, z - 0.04);
  const glow = toon('#f3e6c8', { emissive: '#f0ddb0', emissiveIntensity: 0.4 });
  addBox(g, 0.5, 0.8, 0.02, glow, -0.3, 1.5, z - 0.05);
  addBox(g, 0.5, 0.8, 0.02, glow, 0.3, 1.5, z - 0.05);
  addBox(g, 0.04, 0.8, 0.03, woodDark(), 0, 1.5, z - 0.04);
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1 });
  dressFloor(g, layout);
  tatamiStrip(g, layout);
  shomen(g, layout);
  shojiClerestory(g, layout);
  trusses(g, layout);
  lanterns(g);
  entryDoor(g, layout);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  // shinai racks along the -X wall, off the court
  shinaiRack(g, -5.45, -1.8, Math.PI / 2, 8);
  shinaiRack(g, -5.45, 1.15, Math.PI / 2, 8);
  // bogu stands lined neatly along -X, closer to shomen but still off the floor court
  const rot = Math.PI / 2;
  boguStand(g, -5.5, -4.05, rot);
  boguStand(g, -4.85, -4.05, rot);
  boguStand(g, -4.2, -4.05, rot);
  boguStand(g, -3.55, -4.05, rot);
  // Taiko on a small tatami pad beside the viewing strip, off the shiai-jo, in the default right frame
  const padX = 3.48;
  const padZ = 2.15;
  addBox(g, 1.05, 0.08, 1.05, toon('#6a4a28'), padX, 0.12, padZ);
  for (const [tx, tz] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) {
    addBox(g, 0.46, 0.03, 0.46, tatami(), padX + tx, 0.175, padZ + tz);
    addBox(g, 0.46, 0.032, 0.035, tatamiEdge(), padX + tx, 0.176, padZ + tz - 0.21);
    addBox(g, 0.46, 0.032, 0.035, tatamiEdge(), padX + tx, 0.176, padZ + tz + 0.21);
    addBox(g, 0.035, 0.032, 0.46, tatamiEdge(), padX + tx - 0.21, 0.176, padZ + tz);
    addBox(g, 0.035, 0.032, 0.46, tatamiEdge(), padX + tx + 0.21, 0.176, padZ + tz);
  }
  taiko(g, padX, padZ, 0.16);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'Kendo dojo — T toon · U unlit · 1/2/3 cams',
});
