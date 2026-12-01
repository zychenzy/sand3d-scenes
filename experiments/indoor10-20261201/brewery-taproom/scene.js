import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, brickTexture, labelMat, canvasTexture,
} from './scene_lib.js';

const wood = () => toon('#5a3a28');
const woodDark = () => toon('#3a2418');
const woodMid = () => toon('#7a5236');
const woodLight = () => toon('#9a6a42');
const brass = () => toon('#c6a15a');
const chrome = () => toon('#c5ccd3');
const steel = () => toon('#9aa4ac');
const steelDark = () => toon('#6a747c');
const copper = () => toon('#b8733a');
const brick = () => toon('#7a4234');
const foam = () => toon('#f4ead2');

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

function gauge(g, x, y, z, rotY = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addCyl(grp, 0.055, 0.055, 0.03, chrome(), 0, 0, 0.02, 16);
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.048, 16),
    labelMat('', '#f0eee6', '#1a120c', 256, 256, 40, {
      lines: [
        { text: 'PSI', size: 36, color: '#1a120c' },
        { text: '15', size: 64, color: '#8a1c14', dy: 8 },
      ],
    }),
  );
  face.position.set(0, 0, 0.038);
  grp.add(face);
  const needle = addBox(grp, 0.006, 0.032, 0.004, toon('#8a1c14'), 0.01, 0.008, 0.042);
  needle.rotation.z = -0.7;
  g.add(grp);
}

function fermenter(g, x, z, h = 2.72) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  // Tall cone through the glass band so the tanks read as conical, not just domed cylinders.
  const bodyH = h * 0.38;
  const coneH = h * 0.48;
  const legH = 0.28;
  for (const [dx, dz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) {
    addCyl(grp, 0.028, 0.034, legH, steelDark(), dx, legH / 2, dz, 8);
  }
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.08, coneH, 20), steel());
  cone.position.set(0, legH + coneH / 2, 0);
  cone.castShadow = true;
  cone.receiveShadow = true;
  grp.add(cone);
  addCyl(grp, 0.48, 0.48, bodyH, steel(), 0, legH + coneH + bodyH / 2, 0, 22);
  const lidY = legH + coneH + bodyH;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), steel());
  dome.position.set(0, lidY, 0);
  dome.castShadow = true;
  grp.add(dome);
  addCyl(grp, 0.08, 0.08, 0.08, steelDark(), 0, lidY + 0.42, 0, 10);
  addCyl(grp, 0.03, 0.03, 0.16, chrome(), 0, lidY + 0.54, 0, 8);
  // CIP arm
  addCylX(grp, 0.025, 0.42, chrome(), 0.22, lidY + 0.38, 0);
  addCyl(grp, 0.025, 0.025, 0.28, chrome(), 0.42, lidY + 0.24, 0, 8);
  // belt / weld rings
  addCyl(grp, 0.495, 0.495, 0.04, steelDark(), 0, lidY - 0.08, 0, 22);
  addCyl(grp, 0.495, 0.495, 0.04, steelDark(), 0, legH + coneH + 0.12, 0, 22);
  // sight glass
  addBox(grp, 0.08, 0.42, 0.04, toon('#8ec4d8', { transparent: true, opacity: 0.55 }), 0, legH + coneH + bodyH * 0.45, 0.47);
  addBox(grp, 0.1, 0.46, 0.02, steelDark(), 0, legH + coneH + bodyH * 0.45, 0.45);
  // bottom dump valve
  addCyl(grp, 0.045, 0.045, 0.1, steelDark(), 0, 0.18, 0, 10);
  addCylX(grp, 0.03, 0.18, chrome(), 0.1, 0.14, 0);
  addCyl(grp, 0.04, 0.04, 0.07, brass(), 0.2, 0.14, 0, 10);
  // side valve + gauge
  addCylZ(grp, 0.028, 0.16, chrome(), 0.22, 1.45, 0.42);
  addCyl(grp, 0.035, 0.035, 0.06, brass(), 0.22, 1.45, 0.52, 8);
  gauge(grp, 0.0, 1.72, 0.5, 0);
  // label plate
  addBox(grp, 0.22, 0.12, 0.02, labelMat('FV', '#1a1c1e', '#f2e6c8', 256, 128, 72), 0, 1.85, 0.49);
  g.add(grp);
  return grp;
}

function pipeRun(g, tanksZ) {
  // Header pipe behind the tanks
  addCylX(g, 0.045, 8.2, copper(), 0, 0.55, tanksZ - 0.62);
  addCylX(g, 0.04, 8.2, copper(), 0, 2.35, tanksZ - 0.62);
  for (const x of [-2.9, 0, 2.9]) {
    addCyl(g, 0.04, 0.04, 1.85, copper(), x, 1.45, tanksZ - 0.62, 8);
    addCylZ(g, 0.035, 0.28, copper(), x, 0.55, tanksZ - 0.46);
    addCylZ(g, 0.03, 0.28, copper(), x, 2.35, tanksZ - 0.46);
  }
  // Floor channel
  addBox(g, 8.4, 0.08, 0.28, steelDark(), 0, 0.05, tanksZ - 0.7);
}

function glassPartition(g, layout) {
  const a = layout.anchors;
  const z = a.glassZ;
  const W = 9.4;
  const x0 = -5.15;
  // Low masonry knee wall
  addBox(g, W, 0.52, 0.16, brick(), x0 + W / 2, 0.26, z);
  addBox(g, W, 0.06, 0.2, woodDark(), x0 + W / 2, 0.54, z);
  // Glass panels
  const glass = toon('#c5e2ee', { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const posts = 7;
  for (let i = 0; i < posts - 1; i++) {
    const x = x0 + 0.2 + (i + 0.5) * ((W - 0.4) / (posts - 1));
    const pane = addBox(g, (W - 0.4) / (posts - 1) - 0.08, 1.95, 0.03, glass, x, 1.54, z);
    noShadow(pane);
    pane.renderOrder = 2;
  }
  for (let i = 0; i < posts; i++) {
    const x = x0 + 0.2 + i * ((W - 0.4) / (posts - 1));
    addCyl(g, 0.03, 0.03, 2.02, chrome(), x, 1.56, z, 8);
  }
  // Handrail
  addCylX(g, 0.028, W - 0.15, chrome(), x0 + W / 2, 2.52, z);
  // Keep the mid rail low so tank cones read as full vessels above the bar
  addCylX(g, 0.022, W - 0.15, chrome(), x0 + W / 2, 1.15, z);
  // Staff opening frame at the right
  addBox(g, 0.1, 2.5, 0.12, steelDark(), 4.35, 1.25, z);
  addBox(g, 0.7, 0.08, 0.12, steelDark(), 4.7, 2.48, z);
}

function draftTaps(g, bar, n = 9) {
  const z = bar.z - bar.d * 0.28;
  const y = bar.h;
  const span = bar.w - 1.4;
  const x0 = bar.x - span / 2;
  // Drip tray
  addBox(g, span + 0.3, 0.04, 0.22, steelDark(), bar.x - 0.15, y + 0.02, z + 0.02);
  addBox(g, span + 0.26, 0.01, 0.16, chrome(), bar.x - 0.15, y + 0.045, z + 0.02);
  for (let i = 0; i < n; i++) {
    const x = x0 + (span * i) / (n - 1);
    const metal = i % 2 === 0 ? brass() : chrome();
    addCyl(g, 0.028, 0.032, 0.1, steelDark(), x, y + 0.08, z, 10);
    addCyl(g, 0.016, 0.016, 0.22, metal, x, y + 0.24, z, 8);
    // spout toward the customer (+Z)
    addCylZ(g, 0.012, 0.1, metal, x, y + 0.16, z + 0.06);
    // handle
    const handle = addBox(g, 0.05, 0.28, 0.045, i % 3 === 0 ? woodDark() : i % 3 === 1 ? woodMid() : toon('#2a3a4a'), x, y + 0.48, z);
    handle.rotation.x = -0.35;
    addCyl(g, 0.018, 0.018, 0.05, metal, x, y + 0.34, z, 8);
    // collar badge
    addCyl(g, 0.03, 0.03, 0.02, metal, x, y + 0.36, z, 10);
  }
}

function timberBar(g, bar) {
  const { x, z, w, d, h } = bar;
  // Body
  addBox(g, w, h - 0.08, d - 0.06, woodDark(), x, (h - 0.08) / 2, z);
  // Panelled front (+Z)
  addBox(g, w + 0.04, h - 0.1, 0.06, wood(), x, (h - 0.1) / 2, z + d / 2 - 0.02);
  const panels = 8;
  for (let i = 0; i < panels; i++) {
    const px = x - w / 2 + 0.3 + i * ((w - 0.6) / (panels - 1));
    addBox(g, 0.7, h - 0.28, 0.04, woodMid(), px, (h - 0.18) / 2, z + d / 2 + 0.01);
    addBox(g, 0.55, h - 0.42, 0.02, woodDark(), px, (h - 0.18) / 2, z + d / 2 + 0.025);
  }
  // Thick timber top
  addBox(g, w + 0.16, 0.08, d + 0.14, woodLight(), x, h - 0.02, z + 0.02);
  addBox(g, w + 0.1, 0.02, d + 0.08, woodMid(), x, h + 0.03, z + 0.02);
  // Brass footrail
  addCylX(g, 0.03, w - 0.2, brass(), x, 0.28, z + d / 2 + 0.1);
  for (const dx of [-w * 0.4, 0, w * 0.4]) {
    addCyl(g, 0.015, 0.015, 0.28, brass(), x + dx, 0.14, z + d / 2 + 0.1, 8);
  }
  // Backsplash toward tanks
  addBox(g, w - 0.2, 0.22, 0.06, woodDark(), x, h + 0.14, z - d / 2 + 0.04);
  draftTaps(g, bar, 9);
}

function flightPaddle(g, x, y, z, rotY = 0.15) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, 0.42, 0.018, 0.14, woodMid(), 0, 0, 0);
  addBox(grp, 0.1, 0.016, 0.05, woodDark(), -0.24, 0.002, 0);
  const beers = ['#e0a020', '#3a2214', '#f0d878', '#d87858'];
  for (let i = 0; i < 4; i++) {
    const gx = -0.12 + i * 0.1;
    addCyl(grp, 0.022, 0.02, 0.07, toon(beers[i], { transparent: true, opacity: 0.78 }), gx, 0.045, 0, 10);
    addCyl(grp, 0.024, 0.024, 0.012, foam(), gx, 0.08, 0, 10);
    addCyl(grp, 0.026, 0.026, 0.01, toon('#e8e0d0', { transparent: true, opacity: 0.35 }), gx, 0.086, 0, 10);
  }
  g.add(grp);
}

function oakBarrel(g, x, z) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.72, 18), woodMid());
  body.position.y = 0.42;
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);
  const bulge = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), wood());
  bulge.scale.set(1, 0.72, 1);
  bulge.position.y = 0.42;
  bulge.castShadow = true;
  grp.add(bulge);
  for (const y of [0.16, 0.42, 0.7]) {
    addCyl(grp, 0.41, 0.41, 0.035, steelDark(), 0, y, 0, 18);
  }
  // High-top
  addCyl(grp, 0.52, 0.52, 0.06, woodLight(), 0, 1.08, 0, 20);
  addCyl(grp, 0.54, 0.54, 0.02, woodDark(), 0, 1.05, 0, 20);
  g.add(grp);
  return grp;
}

function woodBench(g, x, z, rotY, len = 0.9) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  addBox(grp, len, 0.06, 0.28, woodMid(), 0, 0.46, 0);
  addBox(grp, 0.06, 0.46, 0.24, woodDark(), -len * 0.4, 0.23, 0);
  addBox(grp, 0.06, 0.46, 0.24, woodDark(), len * 0.4, 0.23, 0);
  addBox(grp, len - 0.08, 0.04, 0.05, wood(), 0, 0.28, 0.1);
  g.add(grp);
}

function edison(g, x, z, yAttach, drop = 0.95) {
  addCyl(g, 0.01, 0.01, drop, toon('#1a1410'), x, yAttach - drop / 2, z, 6);
  addCyl(g, 0.035, 0.04, 0.07, brass(), x, yAttach - drop, z, 10);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    toon('#fff1c4', { emissive: '#ffd48a', emissiveIntensity: 1 }),
  );
  bulb.position.set(x, yAttach - drop - 0.07, z);
  bulb.castShadow = false;
  bulb.userData.noShadow = true;
  g.add(bulb);
  // Cage
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ring = addBox(g, 0.008, 0.14, 0.008, brass(), x + Math.cos(a) * 0.07, yAttach - drop - 0.07, z + Math.sin(a) * 0.07);
    ring.lookAt(x, yAttach - drop - 0.07, z);
  }
}

function tapListBoard(g, x, y, z, rotY = 0, scale = 1) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const w = 1.55 * scale;
  const h = 1.05 * scale;
  addBox(grp, w, h, 0.06, woodDark(), 0, 0, 0);
  const mat = labelMat('', '#1c2418', '#f4e6b0', 1024, 768, 72, {
    align: 'left',
    padX: 56,
    fontSize: 64,
    gap: 78,
    border: '#c6a15a',
    borderWidth: 14,
    lines: [
      { text: 'TAPROOM', size: 92, color: '#f4e6b0', weight: 800 },
      { text: 'ON TAP', size: 70, color: '#e8c86a', weight: 800 },
      { text: '1  IPA          6.4%', size: 58, color: '#f6f0dc' },
      { text: '2  STOUT        5.8%', size: 58, color: '#f6f0dc' },
      { text: '3  PILSNER      4.9%', size: 58, color: '#f6f0dc' },
      { text: '4  SOUR         4.6%', size: 58, color: '#f6f0dc' },
    ],
  });
  const face = addBox(grp, w - 0.09, h - 0.09, 0.02, mat, 0, 0, 0.04);
  face.castShadow = false;
  g.add(grp);
}

function wallSign(g, x, y, z, rotY) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, 1.8, 0.42, 0.05, woodDark(), 0, 0, 0);
  addBox(grp, 1.7, 0.32, 0.02, labelMat('TAPROOM', '#3a2418', '#f0d090', 1024, 256, 140), 0, 0, 0.03);
  g.add(grp);
}

function brickDress(g, layout) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const tex = brickTexture('#8a4a3a', '#6e382c', '#d8cbb8');
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 3);
  const mat = toon('#ffffff', { map: tex });
  // Back wall brick wainscot / full brick behind tanks
  const back = addBox(g, W - 0.2, 2.85, 0.04, mat, 0, 1.45, -D / 2 + 0.1);
  back.receiveShadow = true;
  // Side brick dado
  const dado = brickTexture('#8a4a3a', '#6a382c', '#d8cbb8', 1024, 256);
  dado.wrapS = dado.wrapT = THREE.RepeatWrapping;
  dado.repeat.set(6, 1);
  const dadoMat = toon('#ffffff', { map: dado });
  addBox(g, 0.04, 1.15, D - 0.3, dadoMat, -W / 2 + 0.1, 0.62, 0);
  addBox(g, 0.04, 1.15, D - 0.3, dadoMat, W / 2 - 0.1, 0.62, 0);
  addBox(g, W - 0.3, 1.15, 0.04, dadoMat, 0, 0.62, D / 2 - 0.1);
}

function makeShell(layout) {
  const { height: H } = layout.meta.room;
  const floorMap = woodFloorTexture('#8a5a38', '#734a2c');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 6 });
  brickDress(g, layout);
  addWindowBay(g, layout, 'x+', 0.95, 2.45, -0.4, 3.15, { mullions: 4, outside: '#3a2e26' });
  addWindowBay(g, layout, 'z+', 0.95, 2.35, -4.6, -1.4, { mullions: 3, outside: '#3a2e26' });
  addDoor(g, layout, 'z+', 4.35, { color: '#3a2418' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  const a = layout.anchors;
  const { width: W, depth: D, height: H } = layout.meta.room;

  pipeRun(g, a.tanks.z);
  for (const x of a.tanks.xs) fermenter(g, x, a.tanks.z);
  glassPartition(g, layout);
  timberBar(g, a.bar);
  flightPaddle(g, -1.35, a.bar.h + 0.05, a.bar.z + 0.18, 0.18);
  flightPaddle(g, 0.85, a.bar.h + 0.05, a.bar.z + 0.2, -0.12);

  oakBarrel(g, a.barrelA.x, a.barrelA.z);
  oakBarrel(g, a.barrelB.x, a.barrelB.z);
  oakBarrel(g, a.barrelC.x, a.barrelC.z);
  // Benches face the barrel tops
  woodBench(g, a.barrelA.x - 0.85, a.barrelA.z, Math.PI / 2, 0.95);
  woodBench(g, a.barrelA.x + 0.85, a.barrelA.z, -Math.PI / 2, 0.95);
  woodBench(g, a.barrelB.x, a.barrelB.z + 0.85, 0, 0.95);
  woodBench(g, a.barrelB.x, a.barrelB.z - 0.85, Math.PI, 0.95);
  woodBench(g, a.barrelC.x - 0.85, a.barrelC.z, Math.PI / 2, 0.95);
  woodBench(g, a.barrelC.x + 0.85, a.barrelC.z, -Math.PI / 2, 0.95);

  // Left of the bar so the center tanks stay in view; a second board on the left wall.
  tapListBoard(g, -3.05, 1.92, a.glassZ + 0.08, 0, 0.92);
  tapListBoard(g, -W / 2 + 0.12, 1.85, 1.55, Math.PI / 2, 1.05);
  wallSign(g, -W / 2 + 0.1, 2.62, -1.55, Math.PI / 2);

  // Edison pendants over the bar (attach under beams)
  for (const x of [-2.3, 0.0, 2.3]) edison(g, x, a.bar.z, H - 0.28, 0.92);

  // Rubber mat in the service aisle
  const mat = addBox(g, 7.0, 0.02, 0.7, toon('#2a2420'), a.bar.x, 0.015, (a.bar.z + a.glassZ) / 2 - 0.05);
  noShadow(mat);
  mat.userData.receiveShadow = true;

  // Floor runner in front of the bar
  const runner = addBox(g, 7.4, 0.018, 1.15, toon('#4a3024'), a.bar.x, 0.016, -0.55);
  noShadow(runner);
  runner.userData.receiveShadow = true;

  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — brewery taproom · drag orbit · T toon · U unlit · 1 2 3 cameras',
});
