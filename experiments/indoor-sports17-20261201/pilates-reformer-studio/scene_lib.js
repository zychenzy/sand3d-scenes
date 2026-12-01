import * as THREE from 'three';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

/** 4-step toon ramp; darkest stop sits near 0.42 so shade does not crush to black. */
export function makeToonGradient(steps = 4, darkest = 0.42) {
  const data = new Uint8Array(steps * 4);
  for (let i = 0; i < steps; i++) {
    const t = i / Math.max(steps - 1, 1);
    const v = Math.round((darkest + (1 - darkest) * t) * 255);
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, steps, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export const toonGradient = makeToonGradient(4, 0.42);
const materialBackup = new WeakMap();

export function colorFrom(value, fallback = 0xaaaaaa) {
  if (value == null) return new THREE.Color(fallback);
  if (value.isColor) return value.clone();
  return new THREE.Color(value);
}

function colorFromMaterial(mat) {
  if (!mat) return new THREE.Color(0xaaaaaa);
  if (mat.color && mat.color.isColor) return mat.color.clone();
  return new THREE.Color(0xaaaaaa);
}

export function toToonMaterial(src) {
  const color = colorFromMaterial(src);
  const m = new THREE.MeshToonMaterial({
    color,
    gradientMap: toonGradient,
    map: src && src.map ? src.map : null,
    side: (src && src.side) || THREE.FrontSide,
    transparent: !!(src && src.transparent),
    opacity: src && src.opacity != null ? src.opacity : 1,
    depthWrite: !(src && src.depthWrite === false),
    emissive: src && src.emissive && src.emissive.isColor ? src.emissive.clone() : new THREE.Color(0x000000),
    emissiveIntensity: src && src.emissiveIntensity != null ? src.emissiveIntensity : 1,
  });
  if (src && src.polygonOffset) {
    m.polygonOffset = true;
    m.polygonOffsetFactor = src.polygonOffsetFactor;
    m.polygonOffsetUnits = src.polygonOffsetUnits;
  }
  return m;
}

export function toUnlitMaterial(src) {
  const color = colorFromMaterial(src);
  const glow = src && src.emissive && src.emissive.isColor ? src.emissive : null;
  if (glow && (src.emissiveIntensity || 0) > 0.15 && glow.r + glow.g + glow.b > 0.04) {
    color.lerp(glow, Math.min(1, src.emissiveIntensity));
  }
  const m = new THREE.MeshBasicMaterial({
    color,
    map: src && src.map ? src.map : null,
    side: (src && src.side) || THREE.FrontSide,
    transparent: !!(src && src.transparent),
    opacity: src && src.opacity != null ? src.opacity : 1,
    depthWrite: !(src && src.depthWrite === false),
  });
  if (src && src.polygonOffset) {
    m.polygonOffset = true;
    m.polygonOffsetFactor = src.polygonOffsetFactor;
    m.polygonOffsetUnits = src.polygonOffsetUnits;
  }
  return m;
}

export function applyShading(root, mode) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    if (!materialBackup.has(obj)) materialBackup.set(obj, mats.map((m) => m));
    const originals = materialBackup.get(obj);
    const next = originals.map((src) => (mode === 'toon' ? toToonMaterial(src) : toUnlitMaterial(src)));
    obj.material = Array.isArray(obj.material) ? next : next[0];
    if (obj.userData && obj.userData.noShadow) {
      obj.castShadow = false;
      obj.receiveShadow = !!obj.userData.receiveShadow;
    }
  });
}

export function countMaterials(root) {
  let toon = 0;
  let unlit = 0;
  let other = 0;
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.isMeshToonMaterial) toon += 1;
      else if (m.isMeshBasicMaterial) unlit += 1;
      else other += 1;
    }
  });
  return { toon, unlit, other };
}

export function prepareAsset(scene, targetHeight) {
  const outer = new THREE.Group();
  outer.add(scene);
  scene.updateWorldMatrix(true, true);
  let box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  box.getSize(size);
  const s = targetHeight / (size.y || 1e-6);
  scene.scale.setScalar(s);
  scene.updateWorldMatrix(true, true);
  box = new THREE.Box3().setFromObject(scene);
  const center = box.getCenter(new THREE.Vector3());
  scene.position.x += -center.x;
  scene.position.z += -center.z;
  scene.position.y += -box.min.y;
  scene.updateWorldMatrix(true, true);
  return outer;
}

export function toon(color, opts = {}) {
  const m = new THREE.MeshToonMaterial({
    color,
    gradientMap: toonGradient,
    map: opts.map || null,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.side || THREE.FrontSide,
    depthWrite: opts.depthWrite !== false,
    emissive: new THREE.Color(opts.emissive || 0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? (opts.emissive ? 1 : 0),
  });
  if (opts.polygonOffset) {
    m.polygonOffset = true;
    m.polygonOffsetFactor = opts.polygonOffsetFactor ?? -1;
    m.polygonOffsetUnits = opts.polygonOffsetUnits ?? -1;
  }
  return m;
}

export function markLamps(root) {
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const name = (obj.name || '').toLowerCase();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m || !m.color) continue;
      if (name.includes('light_tube') || name === 'bulb' || name.includes('bulb')) {
        m.color.set('#fff4d8');
        m.emissive = new THREE.Color('#fff1c4');
        m.emissiveIntensity = 1;
      } else if (name.includes('green_roof') || name.includes('end_cap') || name === 'shade') {
        m.emissive = new THREE.Color('#ffc56a');
        m.emissiveIntensity = 0.62;
      }
    }
  });
}

export function addBox(g, w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

export function addCyl(g, rTop, rBot, h, mat, x, y, z, seg = 16) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

export function noShadow(mesh, receive = false) {
  mesh.castShadow = false;
  mesh.userData.noShadow = true;
  mesh.userData.receiveShadow = receive;
  mesh.receiveShadow = receive;
  return mesh;
}

export function addCylX(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

export function addCylZ(g, r, len, mat, x, y, z, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

export function canvasTexture(draw, width = 512, height = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

const labelCache = new Map();

export function labelMat(text, bg, fg, cw = 512, ch = 256, font = 72, extra) {
  const key = [text, bg, fg, cw, ch, font, extra && extra.align, extra && extra.lines && extra.lines.join(';')].join('|');
  if (labelCache.has(key)) return labelCache.get(key);
  const tex = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = fg;
    ctx.textAlign = (extra && extra.align) || 'center';
    ctx.textBaseline = 'middle';
    if (extra && extra.lines && extra.lines.length) {
      const size = extra.fontSize || font;
      const gap = extra.gap || size * 1.15;
      const start = h / 2 - ((extra.lines.length - 1) * gap) / 2;
      extra.lines.forEach((line, i) => {
        ctx.font = `${line.weight || 700} ${line.size || size}px Inter, ui-sans-serif, system-ui, sans-serif`;
        ctx.fillStyle = line.color || fg;
        const x = ctx.textAlign === 'left' ? (extra.padX || 28) : ctx.textAlign === 'right' ? w - (extra.padX || 28) : w / 2;
        ctx.fillText(line.text, x, start + i * gap + (line.dy || 0));
      });
    } else {
      ctx.font = `700 ${font}px Inter, ui-sans-serif, system-ui, sans-serif`;
      const x = ctx.textAlign === 'left' ? 28 : w / 2;
      ctx.fillText(text, x, h / 2 + font * 0.04);
    }
    if (extra && extra.border) {
      ctx.strokeStyle = extra.border;
      ctx.lineWidth = extra.borderWidth || 8;
      ctx.strokeRect(6, 6, w - 12, h - 12);
    }
  }, cw, ch);
  const mat = toon('#ffffff', { map: tex });
  labelCache.set(key, mat);
  return mat;
}

export function woodFloorTexture(a = '#c9a06a', b = '#b28952', w = 1024, h = 1024) {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, width, height);
    const plank = 46;
    for (let y = 0; y < height; y += plank) {
      ctx.fillStyle = y % (plank * 2) === 0 ? b : a;
      ctx.fillRect(0, y, width, plank - 3);
      ctx.fillStyle = 'rgba(60,30,10,0.18)';
      ctx.fillRect(0, y + plank - 3, width, 3);
      for (let x = (y / plank) % 2 === 0 ? 0 : 180; x < width; x += 280) {
        ctx.fillStyle = 'rgba(80,40,16,0.12)';
        ctx.fillRect(x, y, 3, plank - 3);
      }
    }
  }, w, h);
}

export function brickTexture(a = '#8a4a3a', b = '#6e382c', mortar = '#d8cbb8', w = 1024, h = 512) {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, width, height);
    const bh = 36;
    const bw = 78;
    for (let row = 0, y = 0; y < height; row++, y += bh) {
      const off = row % 2 ? bw / 2 : 0;
      for (let x = -bw; x < width + bw; x += bw) {
        const jitter = ((row * 13 + Math.floor(x)) % 5) - 2;
        ctx.fillStyle = (row + Math.floor((x + off) / bw)) % 2 === 0 ? a : b;
        ctx.fillRect(x + off + 2, y + 2, bw - 5, bh - 5);
        if (jitter) {
          ctx.fillStyle = 'rgba(0,0,0,0.08)';
          ctx.fillRect(x + off + 2, y + 2, 6, bh - 5);
        }
      }
    }
  }, w, h);
}

/**
 * Fully enclosed interior: four finished walls, thick foundation slab,
 * complete ceiling with optional beams, and exterior plugs behind any openings
 * so cameras inside never see a pale void around a floating floor.
 */
export function makeEnclosedShell(layout, extra = {}) {
  const g = new THREE.Group();
  g.name = 'shell';
  const { width: W, depth: D, height: H } = layout.meta.room;
  const s = layout.shell || {};
  const wallT = extra.wallT ?? 0.18;
  const floorT = extra.floorT ?? 0.42;
  const foundH = extra.foundH ?? 0.38;
  const ceilT = extra.ceilT ?? 0.16;
  const floorMat = toon(s.floorColor || '#c4a06a');
  const wallMat = toon(s.wallColor || '#efe6d4');
  const wallOuter = toon(s.wallOuter || s.brickColor || '#6e3f34');
  const ceilMat = toon(s.ceilingColor || '#f3eee4');
  const foundMat = toon(s.foundColor || '#4a3428');
  const wood = toon(s.woodColor || '#5c3b2c');

  const slabW = W + wallT * 2;
  const slabD = D + wallT * 2;
  const floor = addBox(g, slabW, floorT, slabD, floorMat, 0, -floorT / 2, 0);
  floor.castShadow = false;
  floor.receiveShadow = true;

  // Foundation skirt so the slab reads as a built room, not a floating wafer.
  addBox(g, slabW + 0.12, foundH, 0.2, foundMat, 0, -floorT - foundH / 2 + 0.02, -slabD / 2 - 0.04);
  addBox(g, slabW + 0.12, foundH, 0.2, foundMat, 0, -floorT - foundH / 2 + 0.02, slabD / 2 + 0.04);
  addBox(g, 0.2, foundH, slabD + 0.12, foundMat, -slabW / 2 - 0.04, -floorT - foundH / 2 + 0.02, 0);
  addBox(g, 0.2, foundH, slabD + 0.12, foundMat, slabW / 2 + 0.04, -floorT - foundH / 2 + 0.02, 0);

  if (extra.floorMap) {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.04, 0.02, D - 0.04),
      toon('#ffffff', { map: extra.floorMap, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    );
    board.position.set(0, 0.011, 0);
    board.receiveShadow = true;
    noShadow(board);
    board.userData.receiveShadow = true;
    g.add(board);
  }

  function wallBox(w, h, d, x, y, z, mat) {
    const m = addBox(g, w, h, d, mat, x, y, z);
    m.receiveShadow = true;
    return m;
  }

  const wallH = H + floorT * 0.35;
  const wallY = wallH / 2 - floorT * 0.15;

  // Back (-Z) and front (+Z)
  wallBox(slabW, wallH, wallT, 0, wallY, -D / 2 - wallT / 2, extra.backMat || wallMat);
  wallBox(slabW, wallH, wallT, 0, wallY, D / 2 + wallT / 2, extra.frontMat || wallMat);
  // Left (-X) and right (+X)
  wallBox(wallT, wallH, D, -W / 2 - wallT / 2, wallY, 0, extra.leftMat || wallMat);
  wallBox(wallT, wallH, D, W / 2 + wallT / 2, wallY, 0, extra.rightMat || wallMat);

  // Outer brick/plaster skin so returns read as finished walls, not paper-thin cutaways.
  const skin = 0.04;
  wallBox(slabW + skin, wallH, skin, 0, wallY, -D / 2 - wallT - skin / 2, wallOuter);
  wallBox(slabW + skin, wallH, skin, 0, wallY, D / 2 + wallT + skin / 2, wallOuter);
  wallBox(skin, wallH, D + wallT, -W / 2 - wallT - skin / 2, wallY, 0, wallOuter);
  wallBox(skin, wallH, D + wallT, W / 2 + wallT + skin / 2, wallY, 0, wallOuter);

  // Full ceiling — covers the whole inner volume and lands on the wall plates.
  const ceil = addBox(g, slabW, ceilT, slabD, ceilMat, 0, H + ceilT / 2, 0);
  ceil.castShadow = false;
  ceil.receiveShadow = true;
  // Inner soffit plate so the ceiling plane is clearly over the room.
  const soffit = addBox(g, W - 0.08, 0.06, D - 0.08, toon(s.soffitColor || s.ceilingColor || '#f7f1e6'), 0, H - 0.03, 0);
  soffit.castShadow = false;

  // Cornice returns at the wall/ceiling junction.
  const cornice = toon(s.corniceColor || s.woodColor || '#5c3b2c');
  addBox(g, W, 0.08, 0.1, cornice, 0, H - 0.08, -D / 2 + 0.05);
  addBox(g, W, 0.08, 0.1, cornice, 0, H - 0.08, D / 2 - 0.05);
  addBox(g, 0.1, 0.08, D, cornice, -W / 2 + 0.05, H - 0.08, 0);
  addBox(g, 0.1, 0.08, D, cornice, W / 2 - 0.05, H - 0.08, 0);

  // Baseboards
  addBox(g, W - 0.1, 0.12, 0.06, wood, 0, 0.06, -D / 2 + 0.04);
  addBox(g, W - 0.1, 0.12, 0.06, wood, 0, 0.06, D / 2 - 0.04);
  addBox(g, 0.06, 0.12, D - 0.1, wood, -W / 2 + 0.04, 0.06, 0);
  addBox(g, 0.06, 0.12, D - 0.1, wood, W / 2 - 0.04, 0.06, 0);

  const beams = extra.beams !== false;
  if (beams) {
    const beamMat = toon(s.beamColor || s.woodColor || '#4a3024');
    const count = extra.beamCount ?? 5;
    for (let i = 0; i < count; i++) {
      const z = -D / 2 + 0.55 + (i * (D - 1.1)) / Math.max(count - 1, 1);
      addBox(g, W - 0.2, 0.16, 0.18, beamMat, 0, H - 0.2, z);
    }
    // Longitudinal ridge beam
    addBox(g, 0.2, 0.14, D - 0.3, beamMat, 0, H - 0.3, 0);
  }

  return g;
}

export function addWindowBay(g, layout, side, y0, y1, t0, t1, opts = {}) {
  const { width: W, depth: D } = layout.meta.room;
  const s = layout.shell || {};
  const wood = toon(s.woodColor || '#5c3b2c');
  const glass = toon(opts.glassColor || '#cfe4ee', {
    transparent: true,
    opacity: opts.opacity ?? 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const outside = toon(opts.outside || s.outsideColor || '#6a5a48');
  const wallT = 0.18;
  let cx, cz, rotY = 0;
  let span, axis;
  if (side === 'x+') {
    cx = W / 2 - 0.02;
    cz = (t0 + t1) / 2;
    span = t1 - t0;
    axis = 'z';
    rotY = -Math.PI / 2;
  } else if (side === 'x-') {
    cx = -W / 2 + 0.02;
    cz = (t0 + t1) / 2;
    span = t1 - t0;
    axis = 'z';
    rotY = Math.PI / 2;
  } else if (side === 'z+') {
    cz = D / 2 - 0.02;
    cx = (t0 + t1) / 2;
    span = t1 - t0;
    axis = 'x';
    rotY = Math.PI;
  } else {
    cz = -D / 2 + 0.02;
    cx = (t0 + t1) / 2;
    span = t1 - t0;
    axis = 'x';
    rotY = 0;
  }
  const h = y1 - y0;
  const midY = (y0 + y1) / 2;
  const pane = axis === 'z'
    ? addBox(g, 0.03, h, span - 0.08, glass, cx, midY, cz)
    : addBox(g, span - 0.08, h, 0.03, glass, cx, midY, cz);
  noShadow(pane);
  pane.renderOrder = 3;

  const mullions = opts.mullions ?? 3;
  for (let i = 0; i <= mullions; i++) {
    const t = t0 + ((t1 - t0) * i) / mullions;
    if (axis === 'z') addBox(g, 0.07, h + 0.08, 0.07, wood, cx, midY, t);
    else addBox(g, 0.07, h + 0.08, 0.07, wood, t, midY, cz);
  }
  if (axis === 'z') {
    addBox(g, 0.08, 0.07, span, wood, cx, y0, cz);
    addBox(g, 0.08, 0.07, span, wood, cx, y1, cz);
    addBox(g, 0.16, 0.08, span + 0.1, wood, cx + (side === 'x+' ? -0.08 : 0.08), y0 - 0.02, cz);
  } else {
    addBox(g, span, 0.07, 0.08, wood, cx, y0, cz);
    addBox(g, span, 0.07, 0.08, wood, cx, y1, cz);
    addBox(g, span + 0.1, 0.08, 0.16, wood, cx, y0 - 0.02, cz + (side === 'z+' ? -0.08 : 0.08));
  }

  // Exterior plug immediately outside the glass so the view is not a pale void.
  const plug = axis === 'z'
    ? addBox(g, 0.06, h + 0.2, span + 0.2, outside, cx + (side === 'x+' ? 0.28 : -0.28), midY, cz)
    : addBox(g, span + 0.2, h + 0.2, 0.06, outside, cx, midY, cz + (side === 'z+' ? 0.28 : -0.28));
  noShadow(plug);
  return { cx, cz, rotY };
}

export function addDoor(g, layout, side, xOrZ, opts = {}) {
  const { width: W, depth: D } = layout.meta.room;
  const s = layout.shell || {};
  const wood = toon(opts.color || s.woodColor || '#4a3024');
  const brass = toon('#c6a15a');
  const w = opts.w ?? 0.92;
  const h = opts.h ?? 2.18;
  let x, z, rotY = 0;
  if (side === 'z+') {
    x = xOrZ;
    z = D / 2 - 0.06;
    rotY = Math.PI;
  } else if (side === 'z-') {
    x = xOrZ;
    z = -D / 2 + 0.06;
  } else if (side === 'x+') {
    x = W / 2 - 0.06;
    z = xOrZ;
    rotY = -Math.PI / 2;
  } else {
    x = -W / 2 + 0.06;
    z = xOrZ;
    rotY = Math.PI / 2;
  }
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  addBox(grp, w + 0.1, h + 0.1, 0.08, wood, 0, (h + 0.1) / 2, 0);
  addBox(grp, w - 0.08, h - 0.16, 0.04, toon(opts.panel || '#6a4632'), 0, h / 2, 0.03);
  addBox(grp, w * 0.36, h * 0.32, 0.03, toon(opts.inset || '#3a281c'), 0, h * 0.62, 0.05);
  addBox(grp, w * 0.36, h * 0.32, 0.03, toon(opts.inset || '#3a281c'), 0, h * 0.28, 0.05);
  addCyl(grp, 0.022, 0.022, 0.06, brass, w * 0.32, 1.05, 0.07, 10);
  g.add(grp);
  return grp;
}

export async function boot(opts) {
  const statusEl = document.getElementById('status');
  const setStatus = (t) => { if (statusEl) statusEl.textContent = t; };
  let shadingMode = 'toon';
  window.__errors = window.__errors || [];
  window.__bootError = null;

  try {
    setStatus('loading layout…');
    const layout = await fetch('./layout.json').then((r) => {
      if (!r.ok) throw new Error(`layout.json ${r.status}`);
      return r.json();
    });

    const canvas = document.getElementById('c');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFHardShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const clear = (layout.shell && layout.shell.clearColor) || '#5a4a3c';
    renderer.setClearColor(clear, 1);

    const scene = new THREE.Scene();
    const fogCol = (layout.shell && layout.shell.fogColor) || clear;
    if (layout.shell?.fog !== false) {
      scene.fog = new THREE.Fog(fogCol, layout.shell?.fogNear ?? 22, layout.shell?.fogFar ?? 48);
    }

    const cam = layout.camera;
    const camera = new THREE.PerspectiveCamera(cam.fov, innerWidth / innerHeight, 0.05, 140);
    camera.position.set(...cam.position);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...cam.target);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 0.8;
    controls.maxDistance = 32;
    controls.update();

    const hemi = layout.lights?.hemi || { sky: 0xfff0dd, ground: 0x5a6a58, intensity: 0.55 };
    scene.add(new THREE.HemisphereLight(hemi.sky, hemi.ground, hemi.intensity));
    const keySpec = layout.lights?.key || { color: 0xfff4e8, intensity: 1.2, position: [5.5, 10, 4.5] };
    const key = new THREE.DirectionalLight(keySpec.color, keySpec.intensity);
    key.position.set(...keySpec.position);
    key.target.position.set(...(keySpec.target || [0, 0.2, 0]));
    scene.add(key.target);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = keySpec.shadowNear ?? 0.5;
    key.shadow.camera.far = keySpec.shadowFar ?? 36;
    const sw = keySpec.shadowSpan ?? 12;
    key.shadow.camera.left = -sw;
    key.shadow.camera.right = sw;
    key.shadow.camera.top = sw;
    key.shadow.camera.bottom = -sw;
    key.shadow.bias = -0.00035;
    key.shadow.normalBias = 0.03;
    scene.add(key);
    const fillSpec = layout.lights?.fill || { color: 0xb8c8e0, intensity: 0.32, position: [-5, 6, 3] };
    const fill = new THREE.DirectionalLight(fillSpec.color, fillSpec.intensity);
    fill.position.set(...fillSpec.position);
    scene.add(fill);
    if (layout.lights?.points) {
      for (const p of layout.lights.points) {
        const pl = new THREE.PointLight(p.color || 0xffd8a8, p.intensity ?? 0.5, p.distance ?? 12, p.decay ?? 2);
        pl.position.set(...p.position);
        scene.add(pl);
      }
    }

    const shell = opts.makeShell(layout);
    scene.add(shell);
    applyShading(shell, shadingMode);

    const procedural = opts.makeProcedural ? opts.makeProcedural(layout) : new THREE.Group();
    scene.add(procedural);
    applyShading(procedural, shadingMode);

    const loader = new GLTFLoader();
    const prototypes = {};
    const kinds = Object.keys(layout.assets || {});
    setStatus(`loading ${kinds.length} GLBs…`);
    await Promise.all(
      kinds.map(async (kind) => {
        const spec = layout.assets[kind];
        try {
          const gltf = await loader.loadAsync(spec.glb);
          const prepared = prepareAsset(gltf.scene, spec.targetHeight);
          if (spec.tint) {
            prepared.traverse((obj) => {
              if (!obj.isMesh || !obj.material) return;
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              for (const m of mats) if (m && m.color) m.color.set(spec.tint);
            });
          }
          markLamps(prepared);
          applyShading(prepared, shadingMode);
          prototypes[kind] = prepared;
        } catch (err) {
          const msg = `${kind} failed (${spec.glb}): ${err && err.message ? err.message : err}`;
          window.__errors.push(msg);
          window.__bootError = msg;
          setStatus(msg);
          throw err;
        }
      }),
    );

    const props = new THREE.Group();
    props.name = 'props';
    scene.add(props);
    for (const inst of layout.instances || []) {
      const proto = prototypes[inst.kind];
      if (!proto) continue;
      const node = proto.clone(true);
      applyShading(node, shadingMode);
      node.position.set(inst.position[0], inst.position[1], inst.position[2]);
      if (inst.rotationY) node.rotation.y = inst.rotationY;
      if (Array.isArray(inst.scale)) {
        if (inst.scale.length === 3) node.scale.multiply(new THREE.Vector3(...inst.scale));
        else node.scale.multiplyScalar(inst.scale[0]);
      } else if (inst.scale) node.scale.multiplyScalar(inst.scale);
      node.name = inst.id;
      props.add(node);
    }

    if (opts.afterProps) opts.afterProps(layout, { scene, shell, procedural, props });

    setStatus(opts.readyText || 'ready — drag orbit · T toon · U unlit · 1 2 3 cameras');

    function setMode(mode) {
      shadingMode = mode;
      applyShading(shell, mode);
      applyShading(procedural, mode);
      applyShading(props, mode);
      const modeEl = document.getElementById('mode');
      if (modeEl) modeEl.textContent = mode.toUpperCase();
    }

    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'unlit') setMode('unlit');
    if (params.get('shot') === '1' || params.get('hud') === '0') {
      const hud = document.getElementById('hud');
      if (hud) hud.style.display = 'none';
    }
    const presets = { ...(layout.cameraPresets || {}), ...(opts.cameraPresets || {}) };
    if (!presets.default) {
      presets.default = { position: cam.position, target: cam.target, fov: cam.fov };
    }
    function applyCam(p) {
      camera.position.set(...p.position);
      controls.target.set(...p.target);
      if (p.fov) {
        camera.fov = p.fov;
        camera.updateProjectionMatrix();
      }
      controls.update();
    }
    const camKey = params.get('cam');
    if (camKey && presets[camKey]) applyCam(presets[camKey]);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'u' || e.key === 'U') setMode('unlit');
      if (e.key === 't' || e.key === 'T') setMode('toon');
      if (e.key === '1') applyCam(presets.default);
      if (e.key === '2' && presets.corner) applyCam(presets.corner);
      if (e.key === '3' && presets.close) applyCam(presets.close);
    });
    document.getElementById('btn-toon')?.addEventListener('click', () => setMode('toon'));
    document.getElementById('btn-unlit')?.addEventListener('click', () => setMode('unlit'));
    document.getElementById('btn-default')?.addEventListener('click', () => applyCam(presets.default));
    document.getElementById('btn-corner')?.addEventListener('click', () => presets.corner && applyCam(presets.corner));
    document.getElementById('btn-close')?.addEventListener('click', () => presets.close && applyCam(presets.close));

    window.addEventListener('resize', () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    });

    window.__scene = { renderer, scene, camera, controls, setMode, layout, applyCam, get mode() { return shadingMode; } };
    window.__cafe = window.__scene;
    window.__countMaterials = () => countMaterials(scene);
    window.__ready = true;
    if (window.__errors && window.__errors.length) setStatus(window.__errors.join(' | '));

    function tick() {
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    }
    tick();
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    window.__bootError = msg;
    window.__errors.push(msg);
    setStatus(msg);
    throw err;
  }
}
