import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  labelMat, canvasTexture,
} from './scene_lib.js';

const metal = () => toon('#2a3038');
const steel = () => toon('#8a9096');
const white = () => toon('#f4f6f8');
const red = () => toon('#c4122e');
const yellow = () => toon('#e8c20a');
const wood = () => toon('#4a3a2c');
const woodLight = () => toon('#7a5a3a');

function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2; m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function addCylZ(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2; m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function gridMat(color, cell, rx, ry, lineW = 2) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = lineW;
    for (let x = 0; x <= w; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, 512, 512);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(rx, ry);
  const m = toon('#ffffff', { map, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: true });
  m.alphaTest = 0.3;
  return m;
}

function roundedRect(w, d, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  const rr = Math.min(r, hw - 0.05, hd - 0.05);
  s.moveTo(-hw + rr, -hd);
  s.lineTo(hw - rr, -hd);
  s.absarc(hw - rr, -hd + rr, rr, -Math.PI / 2, 0, false);
  s.lineTo(hw, hd - rr);
  s.absarc(hw - rr, hd - rr, rr, 0, Math.PI / 2, false);
  s.lineTo(-hw + rr, hd);
  s.absarc(-hw + rr, hd - rr, rr, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hd + rr);
  s.absarc(-hw + rr, -hd + rr, rr, Math.PI, Math.PI * 1.5, false);
  return s;
}

function iceTex(cw, cd) {
  const blueZ = 2.75;
  const goalZ = 7.15;
  return canvasTexture((ctx, w, h) => {
    const px = w / cw;
    const pz = h / cd;
    const X = (x) => (x + cw / 2) * px;
    const Z = (z) => (cd / 2 - z) * pz; // flip V so plane UV matches world +Z
    // pale ice
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#e2eef6');
    grd.addColorStop(0.5, '#eef4f8');
    grd.addColorStop(1, '#e2eef6');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
    // skate scratches
    ctx.strokeStyle = 'rgba(140,170,190,0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 90; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.lineTo(Math.random() * w, Math.random() * h);
      ctx.stroke();
    }
    const lw = Math.max(10, 0.09 * px);
    const strokeH = (z, color, width = lw) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(X(-cw / 2 + 0.15), Z(z));
      ctx.lineTo(X(cw / 2 - 0.15), Z(z));
      ctx.stroke();
    };
    // zone lines
    strokeH(0, '#c4122e', lw * 1.15);
    strokeH(-blueZ, '#1a4ea8', lw * 1.2);
    strokeH(blueZ, '#1a4ea8', lw * 1.2);
    strokeH(-goalZ, '#c4122e', lw);
    strokeH(goalZ, '#c4122e', lw);

    const circle = (x, z, r, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw * 0.9;
      ctx.beginPath();
      ctx.arc(X(x), Z(z), r * pz, 0, Math.PI * 2);
      ctx.stroke();
    };
    const spot = (x, z, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(X(x), Z(z), lw * 0.7, 0, Math.PI * 2);
      ctx.fill();
    };
    // center circle
    circle(0, 0, 1.45, '#c4122e');
    spot(0, 0, '#c4122e');
    ctx.fillStyle = '#1a3a6a';
    ctx.font = `700 ${Math.round(0.42 * pz)}px Inter, ui-sans-serif, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HC', X(0), Z(-0.55));

    // four end-zone face-off circles
    const fx = 2.35;
    const fz = 5.05;
    for (const x of [-fx, fx]) {
      for (const z of [-fz, fz]) {
        circle(x, z, 1.05, '#c4122e');
        spot(x, z, '#c4122e');
        // hash marks
        ctx.strokeStyle = '#c4122e';
        ctx.lineWidth = lw * 0.7;
        ctx.beginPath(); ctx.moveTo(X(x - 0.35), Z(z - 1.05)); ctx.lineTo(X(x - 0.35), Z(z - 1.25)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(x + 0.35), Z(z - 1.05)); ctx.lineTo(X(x + 0.35), Z(z - 1.25)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(x - 0.35), Z(z + 1.05)); ctx.lineTo(X(x - 0.35), Z(z + 1.25)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(x + 0.35), Z(z + 1.05)); ctx.lineTo(X(x + 0.35), Z(z + 1.25)); ctx.stroke();
      }
    }
    // goal crease: light-blue semicircle + red outline, opening toward center
    const creaseR = 1.15;
    for (const sign of [-1, 1]) {
      const z = sign * goalZ;
      ctx.fillStyle = '#b8d8ee';
      ctx.beginPath();
      if (sign < 0) ctx.arc(X(0), Z(z), creaseR * pz, 0, Math.PI, false);
      else ctx.arc(X(0), Z(z), creaseR * pz, Math.PI, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = '#c4122e';
      ctx.lineWidth = lw * 0.85;
      ctx.beginPath();
      if (sign < 0) ctx.arc(X(0), Z(z), creaseR * pz, 0, Math.PI, false);
      else ctx.arc(X(0), Z(z), creaseR * pz, Math.PI, Math.PI * 2, false);
      ctx.stroke();
      // crease edge on the goal line
      ctx.beginPath();
      ctx.moveTo(X(-creaseR), Z(z));
      ctx.lineTo(X(creaseR), Z(z));
      ctx.stroke();
    }
  }, 2048, 4096);
}

function iceSheet(g, rink) {
  const map = iceTex(rink.w, rink.d);
  const mat = toon('#ffffff', { map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rink.w, rink.d, 1, 1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(rink.x, 0.028, rink.z);
  mesh.receiveShadow = true;
  noShadow(mesh);
  mesh.userData.receiveShadow = true;
  g.add(mesh);
}

function boardRing(g, rink, thickness, height, y0, mat, receive = true) {
  const r = 1.7;
  const outer = roundedRect(rink.w + thickness * 2, rink.d + thickness * 2, r + thickness);
  const inner = roundedRect(rink.w, rink.d, r);
  outer.holes.push(inner);
  const geo = new THREE.ExtrudeGeometry(outer, { depth: height, bevelEnabled: false, curveSegments: 16 });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(rink.x, y0, rink.z);
  mesh.castShadow = true;
  mesh.receiveShadow = receive;
  g.add(mesh);
  return mesh;
}

function dashers(g, rink) {
  boardRing(g, rink, 0.16, 1.05, 0, white());
  // yellow kickplate as a slightly inset inner lip
  const r = 1.7;
  const outer = roundedRect(rink.w + 0.02, rink.d + 0.02, r);
  const inner = roundedRect(rink.w - 0.04, rink.d - 0.04, r - 0.03);
  outer.holes.push(inner);
  const geo = new THREE.ExtrudeGeometry(outer, { depth: 0.18, bevelEnabled: false, curveSegments: 16 });
  geo.rotateX(-Math.PI / 2);
  const kick = new THREE.Mesh(geo, yellow());
  kick.position.set(rink.x, 0, rink.z);
  kick.castShadow = true;
  g.add(kick);
  // top cap
  boardRing(g, rink, 0.18, 0.05, 1.05, metal(), false);

  // acrylic shields
  const glass = toon('#c8e0ee', { transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
  const shield = boardRing(g, { x: rink.x, z: rink.z, w: rink.w + 0.02, d: rink.d + 0.02 }, 0.05, 1.35, 1.1, glass);
  noShadow(shield);
  shield.renderOrder = 3;
  // posts around the ring
  const hw = rink.w / 2 + 0.08;
  const hd = rink.d / 2 + 0.08;
  const posts = [];
  // straight sides
  for (const x of [-hw, hw]) {
    for (let i = 0; i < 6; i++) {
      const z = -hd + 1.7 + i * ((2 * hd - 3.4) / 5);
      posts.push([rink.x + x, rink.z + z]);
    }
  }
  for (const z of [-hd, hd]) {
    for (let i = 0; i < 3; i++) {
      const x = -hw + 1.7 + i * ((2 * hw - 3.4) / 2);
      posts.push([rink.x + x, rink.z + z]);
    }
  }
  for (const [x, z] of posts) {
    addCyl(g, 0.03, 0.03, 1.4, metal(), x, 1.8, z, 8);
  }
}

function hockeyGoal(g, x, z, rotY) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY || 0;
  const gw = 1.7, gh = 1.15, gd = 0.7;
  for (const side of [-1, 1]) {
    addCyl(grp, 0.035, 0.035, gh, red(), side * (gw / 2), gh / 2, 0, 10);
    addCylZ(grp, 0.03, gd, red(), side * (gw / 2), 0.03, -gd / 2, 8);
    addCyl(grp, 0.03, 0.03, gh, red(), side * (gw / 2), gh / 2, -gd, 8);
  }
  addCylX(grp, 0.035, gw + 0.06, red(), 0, gh, 0, 10);
  addCylX(grp, 0.03, gw, red(), 0, gh, -gd, 8);
  addCylX(grp, 0.03, gw, red(), 0, 0.03, -gd, 8);
  const net = gridMat('#f4f6f8', 14, 8, 6, 2);
  noShadow(addBox(grp, gw, gh, 0.02, net, 0, gh / 2, -gd));
  noShadow(addBox(grp, gw, 0.02, gd, net, 0, gh, -gd / 2));
  noShadow(addBox(grp, 0.02, gh, gd, net, -gw / 2, gh / 2, -gd / 2));
  noShadow(addBox(grp, 0.02, gh, gd, net, gw / 2, gh / 2, -gd / 2));
  g.add(grp);
}

function scoreFace(textHome = '2', textAway = '1') {
  return labelMat('', '#0a1018', '#f4f0c8', 1024, 512, 80, {
    lines: [
      { text: 'HOME          AWAY', size: 58, color: '#8ec8f0' },
      { text: `${textHome}        ${textAway}`, size: 150, color: '#f23a3a', dy: 2 },
      { text: '2ND    12:34', size: 58, color: '#f2d24a' },
    ],
  });
}

function hangingScoreboard(g, layout) {
  const a = layout.anchors.scoreboard;
  const grp = new THREE.Group();
  grp.position.set(a.x, a.y, a.z);
  addBox(grp, 1.55, 0.7, 1.55, metal(), 0, 0, 0);
  addBox(grp, 1.2, 0.08, 1.2, metal(), 0, 0.4, 0);
  const faces = [
    [0, 0, 0.79, 0],
    [0, 0, -0.79, Math.PI],
    [0.79, 0, 0, Math.PI / 2],
    [-0.79, 0, 0, -Math.PI / 2],
  ];
  for (const [x, y, z, rot] of faces) {
    const p = addBox(grp, 1.45, 0.62, 0.04, scoreFace(), x, y, z);
    p.rotation.y = rot;
    noShadow(p);
  }
  // clock ring
  addCyl(grp, 0.12, 0.12, 0.08, toon('#f23a3a', { emissive: '#801018', emissiveIntensity: 0.5 }), 0, 0.44, 0, 16);
  const { height: H } = layout.meta.room;
  for (const [dx, dz] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) {
    addCyl(grp, 0.012, 0.012, H - a.y - 0.15, steel(), dx, (H - a.y) / 2 - 0.05, dz, 6);
  }
  g.add(grp);
}

function benches(g, layout) {
  const rink = layout.anchors.rink;
  const x = rink.x + rink.w / 2 + 0.85;
  // shared platform
  addBox(g, 1.35, 0.18, 6.4, metal(), x, 0.09, 0);
  addBox(g, 1.3, 0.08, 6.4, woodLight(), x, 0.22, 0);
  // divider: players vs penalty
  addBox(g, 1.3, 1.15, 0.06, metal(), x, 0.75, 0);
  const home = addBox(g, 0.04, 0.18, 1.1, labelMat('PLAYERS', '#1a3a6a', '#f4f0c8', 512, 128, 72), x + 0.68, 1.15, -1.7);
  noShadow(home);
  const pen = addBox(g, 0.04, 0.18, 1.1, labelMat('PENALTY', '#8a1c1c', '#f4f0c8', 512, 128, 72), x + 0.68, 1.15, 1.7);
  noShadow(pen);
  // bench seats
  for (const zc of [-1.7, 1.7]) {
    addBox(g, 0.4, 0.08, 2.5, woodLight(), x + 0.15, 0.5, zc);
    addBox(g, 0.08, 0.55, 2.5, wood(), x + 0.32, 0.75, zc);
    addBox(g, 0.08, 0.08, 2.5, wood(), x + 0.32, 1.05, zc);
  }
  // roof / coach's box lid
  addBox(g, 1.45, 0.06, 6.5, metal(), x, 1.45, 0);
  addCyl(g, 0.03, 0.03, 1.2, metal(), x - 0.55, 0.85, -3.15, 8);
  addCyl(g, 0.03, 0.03, 1.2, metal(), x - 0.55, 0.85, 3.15, 8);
  addCyl(g, 0.03, 0.03, 1.2, metal(), x + 0.55, 0.85, -3.15, 8);
  addCyl(g, 0.03, 0.03, 1.2, metal(), x + 0.55, 0.85, 3.15, 8);
}

function truss(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const y = H - 0.4;
  const dark = metal();
  const bays = 6;
  for (let i = 0; i < bays; i++) {
    const z = -D / 2 + 1.6 + (i * (D - 3.2)) / (bays - 1);
    addCylX(g, 0.05, W - 0.7, dark, 0, y, z, 8);
    addCylX(g, 0.03, W - 0.7, dark, 0, y - 0.32, z, 8);
    addCyl(g, 0.025, 0.025, 0.32, dark, -W / 2 + 0.5, y - 0.16, z, 6);
    addCyl(g, 0.025, 0.025, 0.32, dark, W / 2 - 0.5, y - 0.16, z, 6);
    if (Math.abs(z) > 1.5) {
      for (const x of [-3.4, 2.4]) {
        addBox(g, 0.7, 0.08, 0.2, metal(), x, y - 0.4, z);
        const lamp = addBox(g, 0.62, 0.04, 0.14, toon('#eef4ff', { emissive: '#e8f0ff', emissiveIntensity: 0.85 }), x, y - 0.46, z);
        noShadow(lamp);
      }
    }
  }
}

function puck(g, x, z) {
  addCyl(g, 0.038, 0.038, 0.025, toon('#1a1c20'), x, 0.05, z, 14);
}

function makeShell(layout) {
  const { width: W, depth: D } = layout.meta.room;
  const g = makeEnclosedShell(layout, { beams: false });
  // concrete concourse
  const apron = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#8a8e94';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(40,44,50,0.2)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, 1024, 1024);
  apron.wrapS = apron.wrapT = THREE.RepeatWrapping;
  apron.repeat.set(8, 12);
  const floor = addBox(g, W - 0.2, 0.02, D - 0.2, toon('#ffffff', { map: apron, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0, 0.01, 0);
  noShadow(floor);
  floor.userData.receiveShadow = true;
  addDoor(g, layout, 'z+', 5.55, { color: '#2a3038', panel: '#3a4450' });
  const banner = addBox(g, 0.04, 0.5, 2.8, labelMat('ICE HOCKEY', '#1a2a44', '#f4f0c8', 1024, 256, 110), W / 2 - 0.1, 3.85, -5.2);
  noShadow(banner);
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const rink = layout.anchors.rink;
  iceSheet(g, rink);
  dashers(g, rink);
  hockeyGoal(g, rink.x, -7.15, 0);
  hockeyGoal(g, rink.x, 7.15, Math.PI);
  hangingScoreboard(g, layout);
  benches(g, layout);
  truss(g, layout);
  puck(g, rink.x + 0.8, -5.4);
  puck(g, rink.x - 0.4, 0.3);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — ice hockey rink · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
