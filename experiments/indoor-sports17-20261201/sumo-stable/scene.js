import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  canvasTexture, woodFloorTexture,
} from './scene_lib.js';

const wood = () => toon('#8a5a32');
const woodLight = () => toon('#c48a4a');
const woodMid = () => toon('#a56b38');
const woodDark = () => toon('#4a2e1c');
const clay = () => toon('#c4a06a');
const clayDark = () => toon('#a88850');
const straw = () => toon('#d8c48a');
const strawDark = () => toon('#b89a58');
const tatami = () => toon('#c5b56a');
const tatamiEdge = () => toon('#1a1a1a');
const paper = () => toon('#f3ead4');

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

function clayTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#c6a36c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(140,100,50,0.18)' : 'rgba(220,190,130,0.18)';
      ctx.fillRect(x, y, 3 + Math.random() * 6, 2 + Math.random() * 4);
    }
  }, 1024, 1024);
}

function dohyo(g, layout) {
  const a = layout.anchors.dohyo;
  const { x: cx, z: cz, w, h, ringR } = a;
  // Square packed-clay mound
  addBox(g, w, h, w, clayDark(), cx, h / 2, cz);
  // Top clay surface with texture
  const top = addBox(g, w - 0.04, 0.03, w - 0.04, toon('#ffffff', { map: clayTex() }), cx, h + 0.01, cz);
  noShadow(top);
  top.userData.receiveShadow = true;
  // Timber skirt boards
  const s = w / 2;
  addBox(g, w + 0.06, 0.16, 0.08, woodDark(), cx, 0.1, cz - s - 0.02);
  addBox(g, w + 0.06, 0.16, 0.08, woodDark(), cx, 0.1, cz + s + 0.02);
  addBox(g, 0.08, 0.16, w + 0.06, woodDark(), cx - s - 0.02, 0.1, cz);
  addBox(g, 0.08, 0.16, w + 0.06, woodDark(), cx + s + 0.02, 0.1, cz);
  // Front steps
  addBox(g, 1.15, 0.2, 0.4, woodMid(), cx, 0.1, cz + s + 0.28);
  addBox(g, 1.0, 0.18, 0.32, woodMid(), cx, 0.28, cz + s + 0.08);

  // Tawara: a braided rice-straw ring, half-buried in the clay
  const ring = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.13, 10, 48), straw());
  ring.rotation.x = Math.PI / 2;
  ring.position.set(cx, h + 0.05, cz);
  ring.castShadow = true;
  ring.receiveShadow = true;
  g.add(ring);
  const rope = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.035, 8, 48), strawDark());
  rope.rotation.x = Math.PI / 2;
  rope.position.set(cx, h + 0.12, cz);
  g.add(rope);
  // Binding wraps every few bales
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const tx = cx + Math.cos(ang) * ringR;
    const tz = cz + Math.sin(ang) * ringR;
    const wrap = addCyl(g, 0.145, 0.145, 0.06, strawDark(), tx, h + 0.06, tz, 10);
    wrap.rotation.z = ang;
  }

  // Shikirisen — two white start lines, parallel to X, wrestlers face along Z
  const line = toon('#f4efe6');
  noShadow(addBox(g, 0.95, 0.02, 0.06, line, cx, h + 0.03, cz - 0.38));
  noShadow(addBox(g, 0.95, 0.02, 0.06, line, cx, h + 0.03, cz + 0.38));
  // tiny center mark
  noShadow(addCyl(g, 0.04, 0.04, 0.016, line, cx, h + 0.025, cz, 10));

  // Salt box + water bucket at the front-right corner of the mound
  addBox(g, 0.32, 0.08, 0.22, woodDark(), cx + 1.55, h + 0.06, cz + 2.15);
  addBox(g, 0.26, 0.05, 0.16, toon('#f4efe6'), cx + 1.55, h + 0.12, cz + 2.15);
  addCyl(g, 0.1, 0.12, 0.18, wood(), cx + 1.15, h + 0.12, cz + 2.2, 12);
  addCyl(g, 0.09, 0.09, 0.02, toon('#6a9ac8'), cx + 1.15, h + 0.22, cz + 2.2, 12);
}

function fusa(g, x, y, z, color) {
  const c = toon(color);
  addCyl(g, 0.03, 0.03, 0.08, toon('#c6a15a'), x, y, z, 8);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), c);
  cap.position.set(x, y - 0.08, z);
  cap.castShadow = true;
  g.add(cap);
  // Short fringe, not a giant cone
  addCyl(g, 0.08, 0.035, 0.28, c, x, y - 0.26, z, 10);
  addCyl(g, 0.05, 0.02, 0.12, c, x, y - 0.44, z, 10);
}

function tsuriyane(g, layout) {
  const a = layout.anchors.dohyo;
  const cx = a.x;
  const cz = a.z;
  const y = 3.22;
  const grp = new THREE.Group();
  grp.position.set(cx, y, cz);

  // Underside coffered ceiling
  addBox(grp, 4.4, 0.08, 4.4, woodDark(), 0, 0, 0);
  addBox(grp, 3.9, 0.04, 3.9, toon('#6a1c1c'), 0, -0.05, 0);
  addBox(grp, 2.2, 0.03, 2.2, toon('#d4b06a'), 0, -0.08, 0);

  // Irimoya-style roof: main ridge + hipped slopes as boxes
  const roof = toon('#4a2a18');
  const ridge = toon('#c6a15a');
  addBox(grp, 3.6, 0.16, 0.22, ridge, 0, 0.62, 0);
  // two long slopes along X (pitched in Z)
  const slopeA = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 2.5), roof);
  slopeA.rotation.x = 0.42;
  slopeA.position.set(0, 0.32, -1.05);
  slopeA.castShadow = true;
  grp.add(slopeA);
  const slopeB = slopeA.clone();
  slopeB.rotation.x = -0.42;
  slopeB.position.set(0, 0.32, 1.05);
  grp.add(slopeB);
  // hip ends along Z (pitched in X)
  const hipA = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 4.2), roof);
  hipA.rotation.z = -0.42;
  hipA.position.set(-1.05, 0.3, 0);
  hipA.castShadow = true;
  grp.add(hipA);
  const hipB = hipA.clone();
  hipB.rotation.z = 0.42;
  hipB.position.set(1.05, 0.3, 0);
  grp.add(hipB);
  // bargeboards
  addBox(grp, 4.8, 0.08, 0.1, woodDark(), 0, 0.12, -2.25);
  addBox(grp, 4.8, 0.08, 0.1, woodDark(), 0, 0.12, 2.25);
  addBox(grp, 0.1, 0.08, 4.8, woodDark(), -2.25, 0.12, 0);
  addBox(grp, 0.1, 0.08, 4.8, woodDark(), 2.25, 0.12, 0);
  // gold ridge ornaments
  addBox(grp, 0.18, 0.22, 0.12, ridge, -1.85, 0.78, 0);
  addBox(grp, 0.18, 0.22, 0.12, ridge, 1.85, 0.78, 0);

  // Four fusa tassels: green, red, white, black
  fusa(grp, -2.15, -0.02, -2.15, '#2a6a3a');
  fusa(grp, 2.15, -0.02, -2.15, '#8a1a1a');
  fusa(grp, 2.15, -0.02, 2.15, '#f4efe6');
  fusa(grp, -2.15, -0.02, 2.15, '#1a1a1c');

  // Suspension rods to the ceiling
  const { height: H } = layout.meta.room;
  const rodH = H - y - 0.15;
  for (const [dx, dz] of [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]]) {
    addCyl(grp, 0.025, 0.025, rodH, toon('#3a3a3e'), dx, rodH / 2 + 0.1, dz, 8);
  }
  g.add(grp);
}

function timberPillars(g, layout) {
  const { depth: D } = layout.meta.room;
  const { height: H } = layout.meta.room;
  const spots = [
    [-4.55, -4.25], [3.15, -4.25],
  ];
  for (const [x, z] of spots) {
    addCyl(g, 0.16, 0.18, H - 0.2, wood(), x, (H - 0.2) / 2, z, 12);
    addBox(g, 0.42, 0.12, 0.42, woodDark(), x, 0.06, z);
    addBox(g, 0.4, 0.1, 0.4, woodDark(), x, H - 0.28, z);
  }
}

function teppo(g, layout) {
  const a = layout.anchors.teppo;
  const grp = new THREE.Group();
  // Heavy timber base
  addBox(grp, 0.7, 0.18, 0.85, woodDark(), 0, 0.09, 0);
  addBox(grp, 0.18, 0.55, 0.18, wood(), 0, 0.45, -0.2);
  // Slightly leaning striking post
  const post = addCyl(grp, 0.11, 0.13, 1.25, woodMid(), 0, 1.05, 0.15, 12);
  post.rotation.x = -0.28;
  // Wrapping rope
  for (let i = 0; i < 5; i++) {
    const band = addCyl(grp, 0.14, 0.14, 0.04, straw(), 0, 0.7 + i * 0.16, 0.02 + i * 0.04, 10);
    band.rotation.x = -0.28;
  }
  grp.position.set(a.x, 0, a.z);
  grp.rotation.y = Math.PI / 2;
  g.add(grp);
}

function shomen(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const z = -D / 2 + 0.1;
  addBox(g, W - 0.3, 2.45, 0.08, woodDark(), 0, 1.25, z);
  for (let i = 0; i < 7; i++) {
    addBox(g, 0.08, 2.45, 0.1, wood(), -4.8 + i * 1.6, 1.25, z + 0.02);
  }
  addBox(g, W - 0.3, 0.12, 0.12, wood(), 0, 2.52, z + 0.04);

  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f3ead0';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2a1a10';
    ctx.lineWidth = 16;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#1a120c';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 420px "Noto Serif CJK JP", "Noto Serif CJK SC", "BIZ UDPMincho", serif';
    ctx.fillText('相', w / 2, h * 0.3);
    ctx.fillText('撲', w / 2, h * 0.7);
  }, 512, 1400);
  const scroll = toon('#ffffff', { map: tex });
  addBox(g, 0.62, 1.75, 0.03, scroll, 0, 1.55, z + 0.1);
  addCylX(g, 0.05, 0.8, woodDark(), 0, 2.45, z + 0.1, 10);
  addCylX(g, 0.045, 0.74, woodDark(), 0, 0.66, z + 0.1, 10);

  // Simple kamidana shelf above
  addBox(g, 1.05, 0.06, 0.28, wood(), 0, 2.7, z + 0.2);
  addBox(g, 0.32, 0.24, 0.18, woodLight(), 0, 2.85, z + 0.18);
  addBox(g, 0.4, 0.07, 0.24, woodDark(), 0, 3.0, z + 0.18);
  addCyl(g, 0.05, 0.05, 0.03, paper(), -0.2, 2.76, z + 0.28, 10);
  addCyl(g, 0.05, 0.05, 0.03, paper(), 0.2, 2.76, z + 0.28, 10);
}

function tatamiStrip(g, layout) {
  const { depth: D } = layout.meta.room;
  const x = layout.anchors.tatamiX;
  const platW = 1.55;
  addBox(g, platW, 0.16, D - 0.35, woodDark(), x, 0.08, 0);
  const cols = 2;
  const rows = 8;
  const tw = 0.68;
  const td = (D - 0.55) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = x - 0.36 + c * 0.7;
      const tz = -D / 2 + 0.42 + r * td + td / 2;
      addBox(g, tw - 0.04, 0.03, td - 0.05, tatami(), tx, 0.175, tz);
      addBox(g, tw - 0.04, 0.032, 0.04, tatamiEdge(), tx, 0.176, tz - (td - 0.05) / 2 + 0.02);
      addBox(g, tw - 0.04, 0.032, 0.04, tatamiEdge(), tx, 0.176, tz + (td - 0.05) / 2 - 0.02);
      addBox(g, 0.04, 0.032, td - 0.05, tatamiEdge(), tx - (tw - 0.04) / 2 + 0.02, 0.176, tz);
      addBox(g, 0.04, 0.032, td - 0.05, tatamiEdge(), tx + (tw - 0.04) / 2 - 0.02, 0.176, tz);
    }
  }
}

function lanterns(g, layout) {
  const { height: H } = layout.meta.room;
  const paperL = toon('#f3e2b0', { emissive: '#e8c878', emissiveIntensity: 0.55 });
  const spots = [[-3.55, -2.2], [3.55, -2.2], [-3.55, 1.8], [2.2, 1.8]];
  for (const [x, z] of spots) {
    noShadow(addCyl(g, 0.008, 0.008, 0.35, woodDark(), x, H - 0.4, z, 6));
    noShadow(addCyl(g, 0.11, 0.11, 0.28, paperL, x, H - 0.68, z, 12));
    noShadow(addCyl(g, 0.12, 0.12, 0.04, woodDark(), x, H - 0.54, z, 12));
    noShadow(addCyl(g, 0.12, 0.12, 0.04, woodDark(), x, H - 0.82, z, 12));
  }
}

function packedFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.2, 0.02, D - 0.2),
    toon('#ffffff', { map: woodFloorTexture('#d2a86a', '#c09658') }),
  );
  board.position.set(0, 0.011, 0);
  board.receiveShadow = true;
  noShadow(board);
  board.userData.receiveShadow = true;
  g.add(board);
  // Clay court around the dohyo
  const a = layout.anchors.dohyo;
  noShadow(addBox(g, a.w + 1.6, 0.018, a.w + 1.6, clay(), a.x, 0.02, a.z));
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1, beams: false, beamCount: 5 });
  // light timber beams, no harsh stripes
  const { width: W, depth: D, height: H } = layout.meta.room;
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.7 + i * ((D - 1.4) / 4);
    noShadow(addBox(g, W - 0.3, 0.16, 0.18, woodDark(), 0, H - 0.22, z));
  }
  packedFloor(g, layout);
  tatamiStrip(g, layout);
  shomen(g, layout);
  timberPillars(g, layout);
  lanterns(g, layout);
  addDoor(g, layout, 'z+', -4.35, { w: 1.05, h: 2.15, panel: '#6a4630', inset: '#3a281c' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  dohyo(g, layout);
  tsuriyane(g, layout);
  teppo(g, layout);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — sumo stable · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
