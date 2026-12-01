import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  labelMat, canvasTexture, woodFloorTexture,
} from './scene_lib.js';

const metal = () => toon('#2a2e32');
const steel = () => toon('#8a9096');
const white = () => toon('#f4f6f8');
const red = () => toon('#c41c24');
const wood = () => toon('#6a4a30');
const woodLight = () => toon('#c49858');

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

function pitchTex(cw, cd) {
  return canvasTexture((ctx, w, h) => {
    const px = w / cw, pz = h / cd;
    const X = (x) => (x + cw / 2) * px;
    const Z = (z) => (z + cd / 2) * pz;
    ctx.fillStyle = '#1a5aa8';
    ctx.fillRect(0, 0, w, h);
    // faint grain
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    const lw = Math.max(5, 0.05 * px);
    ctx.strokeStyle = '#f4f6f8';
    ctx.lineWidth = lw;
    ctx.strokeRect(lw / 2, lw / 2, w - lw, h - lw);
    // halfway line
    ctx.beginPath(); ctx.moveTo(X(-cw / 2), Z(0)); ctx.lineTo(X(cw / 2), Z(0)); ctx.stroke();
    // center circle + spot (radius 3 m, scaled to 2.2 on this pitch)
    const r = 2.2 * ((px + pz) / 2);
    ctx.beginPath(); ctx.arc(X(0), Z(0), r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f4f6f8';
    ctx.beginPath(); ctx.arc(X(0), Z(0), lw, 0, Math.PI * 2); ctx.fill();
    // penalty spots (6 m from goal line — 6/16 * 8 = 3? official 6m on 40m; here pitch 16m so ~2.4)
    const pen = 2.5;
    ctx.beginPath(); ctx.arc(X(0), Z(-cd / 2 + pen), lw, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(X(0), Z(cd / 2 - pen), lw, 0, Math.PI * 2); ctx.fill();
    // goal area / penalty arc: 6 m from each post. Goal is 3 m wide, so posts at ±1.5
    const goalHalf = 1.5;
    const arcR = 3.0;
    for (const sign of [-1, 1]) {
      const gz = sign * (cd / 2);
      // D-shaped penalty: arcs from each post, plus a straight if they don't meet... 
      // Simplified: a 6m-ish flattened D from the goal line.
      ctx.beginPath();
      ctx.arc(X(-goalHalf), Z(gz), arcR * pz, sign < 0 ? 0 : Math.PI, sign < 0 ? Math.PI : 2 * Math.PI, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(X(goalHalf), Z(gz), arcR * pz, sign < 0 ? 0 : Math.PI, sign < 0 ? Math.PI : 2 * Math.PI, false);
      ctx.stroke();
      // corner arcs
      ctx.beginPath();
      ctx.arc(X(-cw / 2), Z(gz), 0.4 * px, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(X(cw / 2), Z(gz), 0.4 * px, 0, Math.PI * 2);
      ctx.stroke();
    }
    // The double arc from posts looks messy at the goal line. Paint a clean D instead.
    // (overpainted below)
    ctx.fillStyle = '#1a5aa8';
    // restore goal-mouth fill then stroke a single clean D
    for (const sign of [-1, 1]) {
      const gz = sign * (cd / 2);
      const inward = sign < 0 ? 1 : -1;
      ctx.beginPath();
      // start left post, arc through penalty spot side, to right post
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const ang = (sign < 0 ? 0 : Math.PI) + inward * Math.PI * t;
        // use a single arc centered on the goal, radius 3.2
        const rr = 3.2;
        const xx = Math.sin(t * Math.PI) * 0; // unused
      }
    }
  }, 2048, 4096);
}

function pitchTexClean(cw, cd) {
  return canvasTexture((ctx, w, h) => {
    const px = w / cw, pz = h / cd;
    const X = (x) => (x + cw / 2) * px;
    const Z = (z) => (z + cd / 2) * pz;
    ctx.fillStyle = '#1a5aa8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    const lw = Math.max(5, 0.05 * px);
    ctx.strokeStyle = '#f4f6f8';
    ctx.fillStyle = '#f4f6f8';
    ctx.lineWidth = lw;
    ctx.lineJoin = 'miter';
    ctx.strokeRect(lw / 2, lw / 2, w - lw, h - lw);
    ctx.beginPath(); ctx.moveTo(X(-cw / 2), Z(0)); ctx.lineTo(X(cw / 2), Z(0)); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(0), Z(0), 2.2 * pz, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(0), Z(0), lw * 0.7, 0, Math.PI * 2); ctx.fill();
    const pen = 2.6;
    ctx.beginPath(); ctx.arc(X(0), Z(-cd / 2 + pen), lw * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(X(0), Z(cd / 2 - pen), lw * 0.7, 0, Math.PI * 2); ctx.fill();
    // penalty D: a semicircle (flattened) of radius 3.2 m from the goal midpoint
    for (const sign of [-1, 1]) {
      const gz = sign * (cd / 2);
      ctx.beginPath();
      if (sign < 0) ctx.arc(X(0), Z(gz), 3.2 * pz, 0, Math.PI, false);
      else ctx.arc(X(0), Z(gz), 3.2 * pz, Math.PI, Math.PI * 2, false);
      ctx.stroke();
      // corner quarter
      ctx.beginPath();
      ctx.arc(X(-cw / 2), Z(gz), 0.45 * px, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(X(cw / 2), Z(gz), 0.45 * px, 0, Math.PI * 2);
      ctx.stroke();
    }
    // substitution marks on +X touchline
    ctx.fillRect(X(cw / 2) - lw, Z(-1), lw * 2, Z(1) - Z(-1));
  }, 2048, 4096);
}

function goal(g, x, z, rotY) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY || 0;
  const gw = 3.0, gh = 2.0, gd = 0.7;
  // red posts + white crossbar rings, or red/white striped posts
  for (const side of [-1, 1]) {
    const px = side * (gw / 2);
    // striped posts
    const n = 8;
    for (let i = 0; i < n; i++) {
      addCyl(grp, 0.045, 0.045, gh / n, i % 2 ? white() : red(), px, (gh / n) * (i + 0.5), 0, 10);
    }
    // side bar into the goal
    addCylZ(grp, 0.035, gd, red(), px, 0.04, -gd / 2, 8);
    addCyl(grp, 0.035, 0.035, gh, red(), px, gh / 2, -gd, 8);
  }
  addCylX(grp, 0.045, gw + 0.08, white(), 0, gh, 0, 10);
  addCylX(grp, 0.035, gw, red(), 0, gh, -gd, 8);
  addCylX(grp, 0.035, gw, red(), 0, 0.04, -gd, 8);
  // net planes
  const net = gridMat('#e8eef4', 12, 10, 8, 2);
  const back = addBox(grp, gw, gh, 0.02, net, 0, gh / 2, -gd);
  noShadow(back);
  const top = addBox(grp, gw, 0.02, gd, net, 0, gh, -gd / 2);
  noShadow(top);
  const left = addBox(grp, 0.02, gh, gd, net, -gw / 2, gh / 2, -gd / 2);
  noShadow(left);
  const right = addBox(grp, 0.02, gh, gd, net, gw / 2, gh / 2, -gd / 2);
  noShadow(right);
  g.add(grp);
}

function dashers(g, pitch) {
  const { x: cx, z: cz, w: cw, d: cd } = pitch;
  const h = 0.42;
  const t = 0.12;
  const x0 = cx - cw / 2 - t / 2;
  const x1 = cx + cw / 2 + t / 2;
  const z0 = cz - cd / 2 - t / 2;
  const z1 = cz + cd / 2 + t / 2;
  const body = toon('#e8e8e4');
  const rail = metal();
  // sides
  addBox(g, t, h, cd + t * 2, body, x0, h / 2, cz);
  addBox(g, t, h, cd + t * 2, body, x1, h / 2, cz);
  // end boards with a 3.2 m goal mouth so the net sits in the opening
  const mouth = 3.2;
  const wing = (cw - mouth) / 2;
  for (const zEnd of [z0, z1]) {
    addBox(g, wing, h, t, body, cx - (mouth / 2 + wing / 2), h / 2, zEnd);
    addBox(g, wing, h, t, body, cx + (mouth / 2 + wing / 2), h / 2, zEnd);
  }
  // top rail
  addBox(g, t + 0.04, 0.04, cd + t * 2 + 0.04, rail, x0, h + 0.02, cz);
  addBox(g, t + 0.04, 0.04, cd + t * 2 + 0.04, rail, x1, h + 0.02, cz);
  for (const zEnd of [z0, z1]) {
    addBox(g, wing + t + 0.04, 0.04, t + 0.04, rail, cx - (mouth / 2 + wing / 2), h + 0.02, zEnd);
    addBox(g, wing + t + 0.04, 0.04, t + 0.04, rail, cx + (mouth / 2 + wing / 2), h + 0.02, zEnd);
  }
  // kickplate
  addBox(g, 0.02, 0.12, cd, toon('#1a1c20'), x0 + t / 2 + 0.01, 0.06, cz);
  addBox(g, 0.02, 0.12, cd, toon('#1a1c20'), x1 - t / 2 - 0.01, 0.06, cz);
  // sponsor / club panels on the +X board (facing the court, so on the inner face)
  const labels = [
    ['FUTSAL', '#1a3a7a'],
    ['CITY', '#8a1c1c'],
    ['CLUB', '#1a5a32'],
    ['ARENA', '#1a1c20'],
  ];
  const span = cd - 1.2;
  labels.forEach((lab, i) => {
    const z = cz - span / 2 + (i + 0.5) * (span / labels.length);
    const p = addBox(g, 0.03, 0.26, 1.5, labelMat(lab[0], lab[1], '#f4f0c8', 512, 128, 80), x1 - t / 2 - 0.02, 0.26, z);
    noShadow(p);
    // outer face too, for cameras on the walkway
    const o = addBox(g, 0.03, 0.26, 1.5, labelMat(lab[0], lab[1], '#f4f0c8', 512, 128, 80), x1 + t / 2 + 0.02, 0.26, z);
    noShadow(o);
  });
  // end boards: goal openings already sit on the goal line, dashers run behind the goals
}

function ball(g, x, y, z) {
  const map = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#f4f6f8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1a1c20';
    ctx.beginPath(); ctx.arc(w * 0.3, h * 0.3, 28, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.7, h * 0.35, 24, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.7, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1a1c20'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2); ctx.stroke();
  }, 256, 256);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), toon('#ffffff', { map }));
  m.position.set(x, y, z);
  m.castShadow = true;
  g.add(m);
  return m;
}

function ballRack(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  addBox(grp, 0.7, 0.08, 0.45, metal(), 0, 0.2, 0);
  addBox(grp, 0.66, 0.22, 0.06, metal(), 0, 0.34, -0.18);
  addBox(grp, 0.66, 0.22, 0.06, metal(), 0, 0.34, 0.18);
  for (const [dx, dz] of [[-0.25, -0.16], [0.25, -0.16], [-0.25, 0.16], [0.25, 0.16]]) {
    addCylZ(grp, 0.05, 0.04, metal(), dx, 0.06, dz, 10);
  }
  ball(grp, -0.14, 0.3, 0);
  ball(grp, 0.14, 0.3, 0.04);
  ball(grp, 0, 0.48, 0);
  g.add(grp);
}

function teamBench(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = -Math.PI / 2;
  addBox(grp, 2.4, 0.08, 0.42, woodLight(), 0, 0.42, 0);
  for (const dx of [-1.0, 0, 1.0]) {
    addBox(grp, 0.08, 0.4, 0.08, wood(), dx, 0.2, -0.14);
    addBox(grp, 0.08, 0.4, 0.08, wood(), dx, 0.2, 0.14);
  }
  addBox(grp, 2.4, 0.1, 0.06, wood(), 0, 0.76, -0.18);
  const cap = addBox(grp, 0.7, 0.16, 0.04, labelMat('HOME', '#1a3a7a', '#f4f0c8', 256, 80, 56), 0, 0.95, -0.18);
  noShadow(cap);
  g.add(grp);
}

function scoreboard(g, layout) {
  const a = layout.anchors.scoreboard;
  const grp = new THREE.Group();
  grp.position.set(a.x, a.y, a.z);
  addBox(grp, 0.12, 0.95, 2.15, metal(), 0, 0, 0);
  const face = addBox(grp, 0.04, 0.88, 2.05, labelMat('', '#0a0c10', '#f4f0c8', 1024, 448, 80, {
    lines: [
      { text: 'FUTSAL   ARENA', size: 64, color: '#8ec8f0' },
      { text: 'HOME  3    2  AWAY', size: 92, color: '#f23a3a', dy: 4 },
      { text: '12:24    2ND', size: 60, color: '#f2d24a' },
    ],
  }), -0.08, 0, 0);
  noShadow(face);
  g.add(grp);
}

function hallLights(g, layout) {
  const { height: H } = layout.meta.room;
  const y = H - 0.28;
  for (const z of [-5.2, -1.7, 1.7, 5.2]) {
    for (const x of [-3.2, 2.4]) {
      addBox(g, 1.1, 0.08, 0.22, metal(), x, y, z);
      const lamp = addBox(g, 1.0, 0.04, 0.16, toon('#f7f3c8', { emissive: '#fff6c0', emissiveIntensity: 0.9 }), x, y - 0.06, z);
      noShadow(lamp);
    }
  }
}

function makeShell(layout) {
  const { width: W, depth: D } = layout.meta.room;
  const floorMap = woodFloorTexture('#d4a45e', '#c08e48');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(8, 12);
  const g = makeEnclosedShell(layout, { beams: false, floorMap });
  addDoor(g, layout, 'z+', 5.15, { color: '#2a2e32', panel: '#4a5060' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const pitch = layout.anchors.pitch;
  const map = pitchTexClean(pitch.w, pitch.d);
  const slab = addBox(g, pitch.w, 0.03, pitch.d, toon('#ffffff', { map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), pitch.x, 0.02, pitch.z);
  noShadow(slab);
  slab.userData.receiveShadow = true;
  dashers(g, pitch);
  // goals sit on the goal line, opening toward center: at z=-8, rotate 0 so net goes to -Z; at z=+8 rotate PI
  goal(g, pitch.x, -8.0, 0);
  goal(g, pitch.x, 8.0, Math.PI);
  teamBench(g, layout.anchors.bench.x, layout.anchors.bench.z);
  ballRack(g, 5.15, 1.15);
  scoreboard(g, layout);
  hallLights(g, layout);
  ball(g, pitch.x + 0.35, 0.1, 0.2);
  ball(g, 4.85, 0.1, -0.8);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — futsal pitch · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
