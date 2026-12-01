import * as THREE from 'three';
import {
  boot, toon, addBox, addCyl, noShadow, makeEnclosedShell, addWindowBay, addDoor,
  woodFloorTexture, labelMat,
} from './scene_lib.js';

const wood = () => toon('#3a3a38');
const woodMid = () => toon('#5a5854');
const black = () => toon('#1a1c1e');
const silver = () => toon('#c4c8cc');
const steel = () => toon('#8a9098');
const glass = () => toon('#d5e8f0', { transparent: true, opacity: 0.14, side: THREE.DoubleSide, emissive: '#f7fbfe', emissiveIntensity: 0.55, depthWrite: false });

function body(g, x, y, z, rotY = 0, color = '#1a1c1e', accent = '#c4c8cc') {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  addBox(grp, 0.22, 0.1, 0.14, toon(color), 0, 0.05, 0);
  addBox(grp, 0.1, 0.07, 0.1, toon(accent), 0, 0.12, -0.01);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.048, 0.12, 16), toon(accent));
  tube.rotation.x = Math.PI / 2;
  tube.position.set(0, 0.05, 0.13);
  tube.castShadow = true;
  grp.add(tube);
  const glassEl = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), toon('#7ec8e8', { transparent: true, opacity: 0.55, emissive: '#cfe8f4', emissiveIntensity: 0.3 }));
  glassEl.position.set(0, 0.05, 0.19);
  glassEl.castShadow = false;
  grp.add(glassEl);
  addCyl(grp, 0.012, 0.012, 0.04, toon('#2a2a28'), -0.08, 0.14, 0.02, 8);
  g.add(grp);
}

function lens(g, x, y, z, rotY = 0, len = 0.12, r = 0.035, color = '#2a2c30') {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, len, 14), toon(color));
  tube.rotation.x = Math.PI / 2;
  tube.position.z = len / 2;
  tube.castShadow = true;
  grp.add(tube);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.016, 14), silver());
  ring.rotation.x = Math.PI / 2;
  ring.position.z = len * 0.4;
  grp.add(ring);
  const glassEl = new THREE.Mesh(new THREE.CircleGeometry(r * 0.75, 16), toon('#7ec8e8', { transparent: true, opacity: 0.55, emissive: '#cfe8f4', emissiveIntensity: 0.3 }));
  glassEl.position.z = len + 0.002;
  glassEl.castShadow = false;
  grp.add(glassEl);
  g.add(grp);
}

function priceCard(g, x, y, z, rotY, text) {
  const m = addBox(g, 0.12, 0.07, 0.004, labelMat(text, '#f4efe4', '#1a120c', 256, 160, 64), x, y, z);
  m.rotation.y = rotY;
  m.castShadow = false;
}

function glassCase(g, x, z, seed) {
  // Framed glass vitrine facing the aisle (-X). Interior shelf of cameras/lenses + price cards.
  const w = 0.7, h = 1.15, d = 1.15;
  addBox(g, w, 0.08, d, wood(), x, 0.04, z);
  addBox(g, w, 0.06, d, woodMid(), x, h, z);
  addBox(g, 0.06, h - 0.08, d, wood(), x + w / 2 - 0.03, h / 2, z);
  addBox(g, w, h - 0.08, 0.06, wood(), x, h / 2, z - d / 2 + 0.03);
  addBox(g, w, h - 0.08, 0.06, wood(), x, h / 2, z + d / 2 - 0.03);
  // Back panel (against the wall)
  addBox(g, 0.04, h - 0.1, d - 0.08, toon('#d8d4cc'), x + w / 2 - 0.05, h / 2, z);
  // Interior shelves
  addBox(g, w - 0.12, 0.03, d - 0.12, woodMid(), x - 0.02, 0.42, z);
  addBox(g, w - 0.12, 0.03, d - 0.12, woodMid(), x - 0.02, 0.78, z);
  const strip = addBox(g, 0.03, 0.02, d - 0.16, toon('#f4fbff', { emissive: '#e8f4ff', emissiveIntensity: 0.85 }), x + 0.2, h - 0.08, z);
  noShadow(strip);
  // Glass front and a thin side pane
  const front = addBox(g, 0.012, h - 0.16, d - 0.1, glass(), x - w / 2 + 0.02, h / 2, z);
  noShadow(front); front.renderOrder = 2;
  addBox(g, 0.03, h - 0.12, 0.03, steel(), x - w / 2 + 0.02, h / 2, z - d / 2 + 0.06);
  addBox(g, 0.03, h - 0.12, 0.03, steel(), x - w / 2 + 0.02, h / 2, z + d / 2 - 0.06);
  addBox(g, 0.03, 0.03, d - 0.08, steel(), x - w / 2 + 0.02, 0.1, z);
  addBox(g, 0.03, 0.03, d - 0.08, steel(), x - w / 2 + 0.02, h - 0.06, z);
  addCyl(g, 0.012, 0.012, 0.18, steel(), x - w / 2 - 0.02, 0.65, z, 8);
  const face = -Math.PI / 2;
  // Top shelf
  body(g, x - 0.05, 0.81, z - 0.28, face + 0.1, seed % 2 ? '#1a1c1e' : '#c4c8cc', seed % 2 ? '#c4c8cc' : '#1a1c1e');
  body(g, x + 0.02, 0.81, z + 0.05, face, '#1a1c1e', '#c4c8cc');
  lens(g, x - 0.02, 0.84, z + 0.32, face, 0.16, 0.04, '#2a2c30');
  // Lower shelf
  body(g, x - 0.08, 0.45, z - 0.22, face - 0.12, '#1a1c1e', '#c4c8cc');
  lens(g, x, 0.48, z + 0.08, face, 0.14, 0.038, '#4a3a28');
  lens(g, x - 0.04, 0.48, z + 0.32, face, 0.11, 0.03, '#2a2c30');
  priceCard(g, x - 0.18, 0.88, z - 0.38, Math.PI / 2, '¥ 4,280');
  priceCard(g, x - 0.18, 0.88, z + 0.38, Math.PI / 2, '¥ 1,890');
  priceCard(g, x - 0.18, 0.54, z + 0.18, Math.PI / 2, '¥ 2,640');
}

function filmFridge(g) {
  // Against the back wall, door facing +Z into the shop
  const x = 2.2, z = -3.35;
  addBox(g, 0.7, 0.08, 0.58, steel(), x, 0.06, z);
  addBox(g, 0.7, 0.08, 0.58, toon('#1a3a5a'), x, 1.5, z);
  addBox(g, 0.7, 1.4, 0.06, toon('#c5d8e4'), x, 0.75, z - 0.26);
  addBox(g, 0.06, 1.4, 0.58, toon('#d0e4f0'), x - 0.32, 0.75, z);
  addBox(g, 0.06, 1.4, 0.58, toon('#d0e4f0'), x + 0.32, 0.75, z);
  const stocks = ['#c43a2a', '#f4e6b0', '#2a4a8a', '#1a1a16', '#e8e4dc', '#3a8a4a'];
  for (let row = 0; row < 4; row++) {
    const y = 0.22 + row * 0.32;
    addBox(g, 0.58, 0.025, 0.45, toon('#e8eef2'), x, y, z);
    for (let i = 0; i < 3; i++) {
      addBox(g, 0.12, 0.1, 0.08, toon(stocks[(row + i) % stocks.length]), x - 0.16 + i * 0.16, y + 0.06, z + 0.08);
    }
  }
  const door = addBox(g, 0.62, 1.36, 0.014, glass(), x, 0.78, z + 0.28);
  noShadow(door); door.renderOrder = 2;
  addBox(g, 0.04, 1.4, 0.03, steel(), x - 0.31, 0.78, z + 0.28);
  addBox(g, 0.04, 1.4, 0.03, steel(), x + 0.31, 0.78, z + 0.28);
  addBox(g, 0.62, 0.04, 0.03, steel(), x, 0.12, z + 0.28);
  addBox(g, 0.62, 0.04, 0.03, steel(), x, 1.46, z + 0.28);
  addCyl(g, 0.012, 0.012, 0.2, steel(), x + 0.22, 0.85, z + 0.32, 8);
  addBox(g, 0.32, 0.09, 0.02, labelMat('FILM  4°C', '#1a3a5a', '#e8f0ff', 512, 128, 56), x, 1.58, z + 0.3);
}

function checkout(g) {
  addBox(g, 1.55, 0.88, 0.7, wood(), 3.35, 0.44, -2.85);
  addBox(g, 1.6, 0.06, 0.74, woodMid(), 3.35, 0.91, -2.85);
  body(g, 3.85, 0.94, -2.7, Math.PI, '#1a1c1e', '#c4c8cc');
}

function hooksAndBags(g) {
  const x = -5.15;
  for (let i = 0; i < 5; i++) {
    const z = -2.15 + i * 0.35;
    addCyl(g, 0.015, 0.015, 0.06, steel(), x + 0.08, 1.85, z, 8);
    const bag = addBox(g, 0.08, 0.22, 0.16, toon(i % 2 ? '#2a2a28' : '#5a3a28'), x + 0.18, 1.68, z);
    bag.rotation.z = 0.15;
    addBox(g, 0.02, 0.08, 0.02, toon('#1a1a16'), x + 0.14, 1.82, z);
  }
  addBox(g, 0.04, 0.22, 0.9, labelMat('STRAPS / BAGS', '#2a2a28', '#f0e6b0', 768, 200, 56), x + 0.08, 2.15, -1.15);
}

function floorDressing(g) {
  // Modest bags / crate along the checkout and left wall, aisle stays clear
  const bag = (x, z, rot, col) => {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = rot;
    addBox(grp, 0.28, 0.18, 0.16, toon(col), 0, 0.1, 0);
    addBox(grp, 0.08, 0.04, 0.04, toon('#1a1a16'), 0, 0.2, 0);
    addBox(grp, 0.22, 0.04, 0.04, toon(col), 0, 0.22, 0);
    g.add(grp);
  };
  bag(2.15, -2.85, 0.3, '#2a2a28');
  bag(2.4, -2.65, -0.4, '#5a3a28');
  addBox(g, 0.4, 0.16, 0.28, toon('#3a3a38'), 1.35, 0.08, -3.25);
  addBox(g, 0.12, 0.08, 0.08, toon('#c43a2a'), 1.35, 0.2, -3.32);
  addBox(g, 0.12, 0.08, 0.08, toon('#f4e6b0'), 1.48, 0.2, -3.2);
  addBox(g, 0.12, 0.08, 0.08, toon('#2a4a8a'), 1.22, 0.2, -3.18);
}

function signage(g, layout) {
  const { width: W } = layout.meta.room;
  const grp = new THREE.Group();
  grp.position.set(W / 2 - 0.12, 2.55, -0.45);
  grp.rotation.y = -Math.PI / 2;
  addBox(grp, 2.6, 0.38, 0.06, wood(), 0, 0, 0);
  addBox(grp, 2.48, 0.3, 0.02, labelMat('CAMERAS & LENSES', '#1a1a1c', '#f0e6b0', 1400, 200, 80), 0, 0, 0.04);
  g.add(grp);
}

function deskDress(g, layout) {
  const d = layout.anchors.desk;
  body(g, d.x + 0.15, 0.76, d.z - 0.15, 0.6, '#1a1c1e', '#c4c8cc');
  lens(g, d.x + 0.05, 0.8, d.z + 0.2, 0.4, 0.12, 0.03);
  addBox(g, 0.16, 0.01, 0.12, toon('#e8e4dc'), d.x - 0.05, 0.765, d.z + 0.05);
  priceCard(g, d.x + 0.22, 0.82, d.z + 0.05, 0.4, 'TEST');
}

function makeShell(layout) {
  const floorMap = woodFloorTexture('#8a8680', '#6a6864');
  floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping;
  floorMap.repeat.set(6, 5);
  const g = makeEnclosedShell(layout, { floorMap, beamCount: 5 });
  addWindowBay(g, layout, 'z+', 0.95, 2.25, -3.4, -0.8, { mullions: 3, outside: '#3a3a38' });
  addWindowBay(g, layout, 'x-', 0.95, 2.2, 2.4, 1.15, { mullions: 2, outside: '#3a3a38' });
  addDoor(g, layout, 'z+', 3.7, { color: '#2a2a28' });
  return g;
}

function makeProcedural(layout) {
  const g = new THREE.Group();
  g.name = 'procedural';
  // Cases sit at the former vitrine positions, slightly proud of the wall
  glassCase(g, 4.15, -2.05, 0);
  glassCase(g, 4.15, -0.45, 1);
  glassCase(g, 4.15, 1.15, 2);
  filmFridge(g);
  checkout(g);
  hooksAndBags(g);
  signage(g, layout);
  deskDress(g, layout);
  floorDressing(g);
  const mat = addBox(g, 2.2, 0.02, 5.4, toon('#4a4a48'), 1.15, 0.015, -0.2);
  noShadow(mat); mat.userData.receiveShadow = true;
  return g;
}

boot({
  makeShell,
  makeProcedural,
  readyText: 'ready — cameras · T toon · U unlit · 1 2 3 cameras',
  afterProps(layout, { props }) {
    for (const node of props.children) {
      if (/^vitrine_/.test(node.name)) node.visible = false;
    }
  },
});
