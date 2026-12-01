import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addDoor,
  labelMat, canvasTexture,
} from './scene_lib.js';

const steel = () => toon('#8a9298');
const steelDark = () => toon('#3a3e44');
const chrome = () => toon('#c5ccd3');
const blackPad = () => toon('#1c1c1e');
const redPad = () => toon('#8a1a1a');
const bluePad = () => toon('#1a3a7a');
const canvasMat = () => toon('#e6dcc8');
const leather = () => toon('#4a2e22');
const vinyl = () => toon('#2a2a2e');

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
  tex.repeat.set(3.2, 2.2);
  return toon('#ffffff', { map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
}

function rubberFloor(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const a = toon('#2c2c30');
  const b = toon('#242428');
  const red = toon('#6a1c1c');
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 12; j++) {
      noShadow(addBox(
        g, 0.9, 0.012, 0.88, (i + j) % 2 ? a : b,
        -W / 2 + 0.5 + i * 0.92, 0.006, -D / 2 + 0.48 + j * 0.9,
      ));
    }
  }
  noShadow(addBox(g, 0.12, 0.014, D - 1.4, red, -W / 2 + 1.15, 0.014, 0));
  noShadow(addBox(g, 0.12, 0.014, D - 1.4, red, W / 2 - 1.15, 0.014, 0));
}

function wallPads(g, layout) {
  const { width: W, depth: D } = layout.meta.room;
  const padH = 1.85;
  const y = padH / 2 + 0.08;
  // Back wall pads, leave a gap under the timer / sign
  const cols = 8;
  const pw = (W - 0.5) / cols;
  for (let i = 0; i < cols; i++) {
    const x = -W / 2 + 0.35 + i * pw + pw / 2;
    addBox(g, pw - 0.06, padH, 0.08, blackPad(), x, y, -D / 2 + 0.08);
    addBox(g, pw - 0.06, 0.1, 0.09, redPad(), x, padH + 0.05, -D / 2 + 0.085);
  }
  // Left wall pads (leave space for the glove rack near +Z)
  for (let i = 0; i < 6; i++) {
    const z = -D / 2 + 0.7 + i * 1.15;
    addBox(g, 0.08, padH, 1.05, blackPad(), -W / 2 + 0.08, y, z);
    addBox(g, 0.09, 0.1, 1.05, redPad(), -W / 2 + 0.085, padH + 0.05, z);
  }
}

function gymSignAndTimer(g, layout) {
  const { depth: D } = layout.meta.room;
  const z = -D / 2 + 0.12;
  const name = labelMat('OCTAGON GYM', '#1a1a1c', '#f4eee4', 1400, 280, 128, {
    border: '#8a1a1a',
    borderWidth: 18,
  });
  addBox(g, 3.35, 0.52, 0.06, name, 0, 3.42, z);

  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#0c0e10';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8a1a1a';
    ctx.lineWidth = 22;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#f0e6d8';
    ctx.font = '700 92px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ROUND  2', w / 2, 110);
    ctx.fillStyle = '#3ee07a';
    ctx.font = '700 240px Inter, Noto Sans, sans-serif';
    ctx.fillText('2:14', w / 2, 300);
    ctx.fillStyle = '#c8a060';
    ctx.font = '700 64px Inter, Noto Sans, sans-serif';
    ctx.fillText('FIGHT TIME', w / 2, 455);
  }, 1024, 560);
  const mat = toon('#ffffff', { map: tex, emissive: '#081810', emissiveIntensity: 0.28 });
  addBox(g, 1.85, 1.02, 0.07, toon('#1a1a1c'), 0, 2.72, z);
  noShadow(addBox(g, 1.72, 0.9, 0.03, mat, 0, 2.72, z + 0.05));
}

function octagonCanvasTex() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(0, 0, w, h);
    // faint weave
    ctx.strokeStyle = 'rgba(120,90,60,0.12)';
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 18) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    const cx = w / 2;
    const cy = h / 2;
    const r = w * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#1a1a1c';
    ctx.lineWidth = 16;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI / 8 + (i * Math.PI) / 4;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#8a1a1a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1a1a1c';
    ctx.font = '700 72px Inter, Noto Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MMA', 0, 4);
    ctx.restore();
  }, 1024, 1024);
}

function octagonCage(g, layout) {
  const a = layout.anchors.cage;
  const cx = a.x;
  const cz = a.z;
  const R = a.r;
  const platH = a.platformH;
  const fenceH = a.fenceH;
  const n = 8;
  const start = Math.PI / 8;
  const apothem = R * Math.cos(Math.PI / n);
  const side = 2 * R * Math.sin(Math.PI / n);

  // Raised plinth (slightly larger than the ring)
  const platR = R + 0.28;
  const shape = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const ang = start + (i * 2 * Math.PI) / n;
    const x = Math.cos(ang) * platR;
    const z = Math.sin(ang) * platR;
    if (i === 0) shape.moveTo(x, z);
    else shape.lineTo(x, z);
  }
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, { depth: platH, bevelEnabled: false });
  geom.rotateX(-Math.PI / 2);
  const plinth = new THREE.Mesh(geom, toon('#3a3a40'));
  plinth.position.set(cx, 0, cz);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);
  // black skirt stripe
  const skirt = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }),
    blackPad(),
  );
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.set(cx, platH - 0.12, cz);
  skirt.castShadow = true;
  g.add(skirt);

  // Canvas mat as a flat octagon so the painted ring maps cleanly
  const matShape = new THREE.Shape();
  const matR = R + 0.04;
  for (let i = 0; i < n; i++) {
    const ang = start + (i * 2 * Math.PI) / n;
    const x = Math.cos(ang) * matR;
    const z = Math.sin(ang) * matR;
    if (i === 0) matShape.moveTo(x, z);
    else matShape.lineTo(x, z);
  }
  matShape.closePath();
  const matGeom = new THREE.ShapeGeometry(matShape);
  const uvAttr = matGeom.attributes.uv;
  const pos = matGeom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    uvAttr.setXY(i, pos.getX(i) / (2 * matR) + 0.5, pos.getY(i) / (2 * matR) + 0.5);
  }
  uvAttr.needsUpdate = true;
  matGeom.rotateX(-Math.PI / 2);
  const matMesh = new THREE.Mesh(matGeom, toon('#ffffff', { map: octagonCanvasTex() }));
  matMesh.position.set(cx, platH + 0.02, cz);
  matMesh.receiveShadow = true;
  noShadow(matMesh);
  matMesh.userData.receiveShadow = true;
  g.add(matMesh);

  // Steps on the +Z gate side
  const gateZ = cz + apothem;
  addBox(g, 1.15, 0.18, 0.38, steelDark(), cx, 0.09, gateZ + 0.42);
  addBox(g, 1.0, 0.16, 0.34, steelDark(), cx, 0.26, gateZ + 0.18);
  addBox(g, 0.9, 0.14, 0.3, steelDark(), cx, 0.41, gateZ - 0.02);

  const posts = [];
  for (let i = 0; i < n; i++) {
    const ang = start + (i * 2 * Math.PI) / n;
    posts.push({
      i,
      ang,
      x: cx + Math.cos(ang) * R,
      z: cz + Math.sin(ang) * R,
    });
  }

  function postColor(i) {
    // Left (red) and right (blue) opposite corners, rest black
    if (i === 5 || i === 6) return redPad();
    if (i === 1 || i === 2) return bluePad();
    return blackPad();
  }

  for (const p of posts) {
    addCyl(g, 0.085, 0.085, platH + fenceH + 0.12, steelDark(), p.x, (platH + fenceH + 0.12) / 2, p.z, 12);
    addCyl(g, 0.13, 0.13, fenceH, postColor(p.i), p.x, platH + fenceH / 2, p.z, 14);
    addCyl(g, 0.15, 0.15, 0.1, postColor(p.i), p.x, platH + 0.06, p.z, 12);
    addCyl(g, 0.15, 0.15, 0.1, postColor(p.i), p.x, platH + fenceH - 0.06, p.z, 12);
  }

  const link = chainLinkMat();
  // Skip the +Z panel (i=7 to i=0 spans the front) — that's the open gate
  for (let i = 0; i < n; i++) {
    const a0 = posts[i];
    const a1 = posts[(i + 1) % n];
    const midAng = a0.ang + Math.PI / n;
    const mx = cx + Math.cos(midAng) * apothem;
    const mz = cz + Math.sin(midAng) * apothem;
    const rotY = -midAng + Math.PI / 2;

    // Top + bottom rails
    const rail = new THREE.Mesh(new THREE.BoxGeometry(side - 0.12, 0.07, 0.07), steelDark());
    rail.position.set(mx, platH + fenceH - 0.04, mz);
    rail.rotation.y = rotY;
    rail.castShadow = true;
    g.add(rail);
    const bot = rail.clone();
    bot.position.y = platH + 0.06;
    g.add(bot);

    const isGate = i === 1; // panel facing +Z (between posts at 67.5° and 112.5°)
    if (isGate) {
      // Open swinging half-doors on hinges, swung outward
      for (const sideSign of [-1, 1]) {
        const door = new THREE.Group();
        const dw = side / 2 - 0.1;
        const dh = fenceH - 0.2;
        // Frame only — a solid slab would read as a black wall in the foreground
        addBox(door, 0.05, dh, 0.05, steelDark(), 0.03, 0, 0);
        addBox(door, 0.05, dh, 0.05, steelDark(), dw - 0.03, 0, 0);
        addBox(door, dw, 0.05, 0.05, steelDark(), dw / 2, dh / 2 - 0.03, 0);
        addBox(door, dw, 0.05, 0.05, steelDark(), dw / 2, -dh / 2 + 0.03, 0);
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.08, dh - 0.1), link);
        mesh.position.set(dw / 2, 0, 0);
        noShadow(mesh);
        door.add(mesh);
        // hinge at the post
        const post = sideSign < 0 ? a0 : a1;
        door.position.set(post.x, platH + fenceH / 2, post.z);
        door.rotation.y = rotY + sideSign * 1.45;
        g.add(door);
      }
      continue;
    }

    const panel = new THREE.Mesh(new THREE.PlaneGeometry(side - 0.2, fenceH - 0.22), link);
    panel.position.set(mx, platH + fenceH / 2, mz);
    panel.rotation.y = rotY;
    noShadow(panel);
    g.add(panel);
    const panelB = panel.clone();
    panelB.position.x += Math.cos(midAng) * 0.03;
    panelB.position.z += Math.sin(midAng) * 0.03;
    noShadow(panelB);
    g.add(panelB);
  }

  // Padded top ring
  for (let i = 0; i < n; i++) {
    const a0 = posts[i];
    const midAng = a0.ang + Math.PI / n;
    const mx = cx + Math.cos(midAng) * (apothem + 0.02);
    const mz = cz + Math.sin(midAng) * (apothem + 0.02);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(side - 0.05, 0.1, 0.14), blackPad());
    pad.position.set(mx, platH + fenceH + 0.06, mz);
    pad.rotation.y = -midAng + Math.PI / 2;
    pad.castShadow = true;
    g.add(pad);
  }
}

function heavyBag(g, x, z, color = '#3a2a24') {
  const grp = new THREE.Group();
  const leatherC = toon(color);
  const dark = toon('#2a1c16');
  // hanging hardware
  addCyl(grp, 0.03, 0.03, 0.06, steel(), 0, 3.52, 0, 8);
  addCyl(grp, 0.012, 0.012, 0.85, chrome(), 0, 3.08, 0, 8);
  addCyl(grp, 0.028, 0.028, 0.05, steelDark(), 0, 2.64, 0, 8);
  // four short chains to the bag cap
  for (const [dx, dz] of [[-0.06, 0], [0.06, 0], [0, -0.06], [0, 0.06]]) {
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), chrome());
    ch.position.set(dx * 0.6, 2.5, dz * 0.6);
    ch.lookAt(0, 2.32, 0);
    ch.rotateX(Math.PI / 2);
    grp.add(ch);
  }
  addCyl(grp, 0.16, 0.16, 0.08, dark, 0, 2.32, 0, 16);
  // body + caps
  addCyl(grp, 0.2, 0.2, 1.15, leatherC, 0, 1.7, 0, 20);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), leatherC);
  top.position.set(0, 2.27, 0);
  top.castShadow = true;
  grp.add(top);
  const bot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), leatherC);
  bot.rotation.x = Math.PI;
  bot.position.set(0, 1.13, 0);
  bot.castShadow = true;
  grp.add(bot);
  // straps
  for (const y of [1.35, 1.7, 2.05]) addCyl(grp, 0.212, 0.212, 0.05, dark, 0, y, 0, 20);
  grp.position.set(x, 0, z);
  g.add(grp);
}

function bagRow(g, layout) {
  const b = layout.anchors.bagBeam;
  // I-beam
  addBox(g, 0.08, 0.16, b.z1 - b.z0 + 0.6, steelDark(), b.x, b.y, (b.z0 + b.z1) / 2);
  addBox(g, 0.22, 0.04, b.z1 - b.z0 + 0.6, steel(), b.x, b.y + 0.1, (b.z0 + b.z1) / 2);
  addBox(g, 0.22, 0.04, b.z1 - b.z0 + 0.6, steel(), b.x, b.y - 0.1, (b.z0 + b.z1) / 2);
  // wall brackets
  addBox(g, 0.35, 0.08, 0.08, steelDark(), b.x + 0.2, b.y, b.z0 - 0.15);
  addBox(g, 0.35, 0.08, 0.08, steelDark(), b.x + 0.2, b.y, b.z1 + 0.15);
  const colors = ['#4a2e22', '#2a2a2c', '#5a241c', '#3a2a24', '#2e2420'];
  const zs = [-3.05, -1.7, -0.35, 1.0, 2.3];
  zs.forEach((z, i) => heavyBag(g, b.x, z, colors[i]));
}

function boxingGlove(g, x, y, z, rotY, color) {
  const grp = new THREE.Group();
  const c = toon(color);
  const dark = toon('#2a1a14');
  addCyl(grp, 0.07, 0.055, 0.16, c, 0, -0.02, 0.02, 12);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), c);
  palm.scale.set(1, 0.85, 1.15);
  palm.position.set(0, 0.08, 0.04);
  palm.castShadow = true;
  grp.add(palm);
  addCyl(grp, 0.055, 0.06, 0.08, dark, 0, -0.12, 0.0, 10);
  addCyl(grp, 0.05, 0.05, 0.03, toon('#d8c8a0'), 0, -0.16, 0.0, 10);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  grp.rotation.z = 0.15;
  g.add(grp);
}

function shinGuard(g, x, y, z, rotY, color) {
  const grp = new THREE.Group();
  const c = toon(color);
  const pad = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 10), c);
  pad.castShadow = true;
  grp.add(pad);
  addBox(grp, 0.09, 0.02, 0.02, toon('#d8c8a0'), 0, 0.06, 0.05);
  addBox(grp, 0.09, 0.02, 0.02, toon('#d8c8a0'), 0, -0.06, 0.05);
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  g.add(grp);
}

function gloveRack(g, layout) {
  const a = layout.anchors.gloveRack;
  const grp = new THREE.Group();
  // Long axis along X, gloves hang toward -Z (into the room from the +Z wall).

  addBox(grp, 0.12, 1.85, 1.55, steelDark(), 0, 0.95, 0);
  addBox(grp, 0.18, 0.06, 1.6, steel(), 0, 1.88, 0);
  const tag = labelMat('GLOVES / SHIN', '#1a1a1c', '#f4eee4', 1024, 220, 96, { border: '#8a1a1a', borderWidth: 12 });
  addBox(grp, 0.04, 0.2, 1.05, tag, 0.08, 1.72, 0);
  const colors = ['#8a1a1a', '#1c1c1e', '#1a3a7a', '#8a1a1a', '#2a2a2c'];
  for (let i = 0; i < 5; i++) {
    const z = -0.6 + i * 0.3;
    addCylX(grp, 0.014, 0.22, chrome(), 0.14, 1.35, z, 8);
    boxingGlove(grp, 0.28, 1.18, z - 0.05, 0.4, colors[i]);
    boxingGlove(grp, 0.22, 1.14, z + 0.07, -0.3, colors[i]);
  }
  for (let i = 0; i < 4; i++) {
    const z = -0.5 + i * 0.34;
    addCylX(grp, 0.012, 0.16, chrome(), 0.12, 0.55, z, 8);
    shinGuard(grp, 0.22, 0.38, z, 0.2, i % 2 ? '#1c1c1e' : '#8a1a1a');
  }
  grp.position.set(a.x, 0, a.z);
  grp.rotation.y = -Math.PI / 2;
  g.add(grp);
}

function ceilingKit(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const beam = toon('#3a3a40');
  for (let i = 0; i < 5; i++) {
    const z = -D / 2 + 0.9 + i * ((D - 1.8) / 4);
    noShadow(addBox(g, W - 0.35, 0.1, 0.12, beam, 0, H - 0.2, z));
  }
  const can = toon('#fff1c4', { emissive: '#ffe08a', emissiveIntensity: 0.8 });
  for (const [x, z] of [[-3.2, -2.6], [3.2, -2.6], [-3.2, 1.6], [3.2, 1.6], [0, -0.3]]) {
    noShadow(addCyl(g, 0.09, 0.12, 0.08, steelDark(), x, H - 0.28, z, 12));
    noShadow(addCyl(g, 0.05, 0.05, 0.04, can, x, H - 0.34, z, 10));
  }
}

function makeShell(layout) {
  const g = makeEnclosedShell(layout, { baseboardH: 0.1, beams: false });
  rubberFloor(g, layout);
  wallPads(g, layout);
  ceilingKit(g, layout);
  gymSignAndTimer(g, layout);
  addDoor(g, layout, 'z+', 4.55, { w: 1.1, h: 2.15, panel: '#3a2a26', inset: '#2a1c18' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  octagonCage(g, layout);
  bagRow(g, layout);
  gloveRack(g, layout);
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — MMA octagon gym · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
