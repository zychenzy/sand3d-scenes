import * as THREE from 'three';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

/** Four hard toon steps. Darkest stop stays at 0.42 so wood and felt do not crush to black. */
export const TOON_STOPS = [0.42, 0.64, 0.82, 1];

export function makeToonGradient(stops = TOON_STOPS) {
  const data = new Uint8Array(stops.length * 4);
  for (let i = 0; i < stops.length; i++) {
    const v = Math.round(Math.min(1, Math.max(0, stops[i])) * 255);
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, stops.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export const toonGradient = makeToonGradient();
const materialBackup = new WeakMap();

function colorFromMaterial(mat) {
  if (!mat) return new THREE.Color(0xcccccc);
  if (mat.color && mat.color.isColor) return mat.color.clone();
  return new THREE.Color(0xcccccc);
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

/** True unlit: MeshBasicMaterial only — no toon ramp and no lights. */
export function toUnlitMaterial(src) {
  const color = colorFromMaterial(src);
  const glow = src && src.emissive && src.emissive.isColor ? src.emissive : null;
  if (glow && (src.emissiveIntensity || 0) > 0.12 && glow.r + glow.g + glow.b > 0.04) {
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
    if (obj.userData.keepBasic || obj.userData.isMirror) {
      obj.castShadow = false;
      obj.receiveShadow = false;
      return;
    }
    if (obj.userData.noShadow) {
      obj.castShadow = false;
      obj.receiveShadow = obj.userData.receiveShadow !== false;
    } else {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    if (!materialBackup.has(obj)) materialBackup.set(obj, mats.map((m) => m));
    const originals = materialBackup.get(obj);
    const next = originals.map((src) => (mode === 'toon' ? toToonMaterial(src) : toUnlitMaterial(src)));
    obj.material = Array.isArray(obj.material) ? next : next[0];
  });
}

export function markLamps(root) {
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const name = (obj.name || '').toLowerCase();
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    if (name.includes('light_tube') || name === 'bulb' || name.includes('bulb')) {
      obj.userData.keepBasic = true;
      obj.material = new THREE.MeshBasicMaterial({ color: 0xfff6d8 });
      return;
    }
    for (const m of mats) {
      if (!m || !m.color) continue;
      if (name === 'shade' || name.includes('green_roof') || name.includes('end_cap')) {
        m.emissive = new THREE.Color('#ffc56a');
        m.emissiveIntensity = 0.48;
      }
    }
  });
}

export function liftCrushed(root) {
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m || !m.color || !m.color.isColor) continue;
      const sum = m.color.r + m.color.g + m.color.b;
      if (sum < 0.09) m.color.set('#3a3632');
    }
  });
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

export function basic(color, opts = {}) {
  const m = new THREE.MeshBasicMaterial({
    color,
    map: opts.map || null,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.side || THREE.FrontSide,
    depthWrite: opts.depthWrite !== false,
  });
  return m;
}

export function addBox(g, w, h, d, mat, x, y, z) {
  if (![w, h, d, x, y, z].every(Number.isFinite) || w === 0 || h === 0 || d === 0) return null;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(w), Math.abs(h), Math.abs(d)), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}

export function addCyl(g, rTop, rBot, h, mat, x, y, z, segs = 20, open = false) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, open), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}

export function addSphere(g, r, mat, x, y, z, segs = 20) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, segs, segs), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}

export function asColor(c) {
  return new THREE.Color(c || '#ffffff');
}

export function canvasTexture(draw, w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function labelTexture(lines, opts = {}) {
  const w = opts.w || 1024;
  const h = opts.h || 512;
  const bg = opts.bg || '#1a1a1a';
  const fg = opts.fg || '#f7f1e6';
  const fontFamily = opts.fontFamily || '"Noto Serif CJK SC", "Noto Sans CJK SC", "Noto Sans", serif';
  const pad = opts.pad ?? 0.12;
  return canvasTexture((ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (opts.border) {
      ctx.strokeStyle = opts.border;
      ctx.lineWidth = opts.borderWidth || Math.max(8, w * 0.02);
      ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
    }
    const arr = Array.isArray(lines) ? lines : [String(lines)];
    const usable = h * (1 - pad * 2);
    const lineH = usable / arr.length;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    arr.forEach((line, i) => {
      const weight = line.weight || opts.weight || '700';
      const size = line.size || Math.round(lineH * (line.scale || opts.scale || 0.62));
      ctx.font = `${weight} ${size}px ${line.fontFamily || fontFamily}`;
      ctx.fillStyle = line.color || fg;
      const text = line.text != null ? line.text : line;
      const y = h * pad + lineH * (i + 0.5);
      ctx.fillText(text, w / 2, y + size * 0.04);
    });
  }, w, h);
}


export function quiet(mesh, receive = true) {
  if (!mesh) return mesh;
  mesh.castShadow = false;
  mesh.userData.noShadow = true;
  mesh.userData.receiveShadow = receive;
  return mesh;
}

/**
 * Full enclosed interior: four finished walls, complete ceiling, skirting, cornice,
 * optional beams and windows. Walls and ceiling do not cast shadows so the interior
 * key light is not crushed. Window `along0`/`along1` are in world X for front/back
 * walls and world Z for left/right walls.
 */
export function makeEnclosedRoom(g, layout, mats, opts = {}) {
  const { width: W, depth: D, height: H } = layout.meta.room;
  const halfW = W / 2;
  const halfD = D / 2;
  const wallT = opts.wallT ?? 0.14;
  const floorMat = mats.floor;
  const wallMat = mats.wall;
  const trimMat = mats.trim;
  const ceilMat = mats.ceiling;
  const dadoMat = mats.dado || trimMat;
  const glassMat = mats.glass;

  const floor = addBox(g, W, 0.1, D, floorMat, 0, -0.05, 0);
  quiet(floor, true);
  if (opts.planks) {
    const { a, b, step = 0.22, widthInset = 0.28 } = opts.planks;
    let i = 0;
    for (let z = -halfD + 0.14; z < halfD - 0.1; z += step) {
      quiet(addBox(g, W - widthInset, 0.012, step - 0.02, i % 2 ? a : b, 0, 0.012, z), true);
      i += 1;
    }
  }
  if (opts.tiles) {
    const { a, b, size = 0.36 } = opts.tiles;
    let xi = 0;
    for (let x = -halfW + size / 2 + 0.12; x < halfW - 0.12; x += size) {
      let zi = 0;
      for (let z = -halfD + size / 2 + 0.12; z < halfD - 0.12; z += size) {
        quiet(addBox(g, size - 0.012, 0.01, size - 0.012, ((xi + zi) % 2 ? a : b), x, 0.014, z), true);
        zi += 1;
      }
      xi += 1;
    }
  }

  function segmentsFor(length, openings) {
    const y0 = 0;
    const y1 = H;
    const segs = [];
    const half = length / 2;
    if (!openings.length) {
      segs.push({ along0: -half, along1: half, y0, y1 });
      return segs;
    }
    const ys = [y0, y1];
    for (const o of openings) ys.push(o.y0, o.y1);
    const yCuts = [...new Set(ys)].sort((a, b) => a - b);
    for (let i = 0; i < yCuts.length - 1; i++) {
      const ya = yCuts[i];
      const yb = yCuts[i + 1];
      const covering = openings.filter((o) => o.y0 < yb - 1e-6 && o.y1 > ya + 1e-6);
      if (!covering.length) {
        segs.push({ along0: -half, along1: half, y0: ya, y1: yb });
        continue;
      }
      const cuts = [-half, half];
      for (const o of covering) cuts.push(o.along0, o.along1);
      cuts.sort((a, b) => a - b);
      for (let k = 0; k < cuts.length - 1; k++) {
        const a = cuts[k];
        const b = cuts[k + 1];
        const blocked = covering.some((o) => o.along0 <= a + 1e-6 && o.along1 >= b - 1e-6);
        if (!blocked && b - a > 0.02) segs.push({ along0: a, along1: b, y0: ya, y1: yb });
      }
    }
    return segs;
  }

  function addWorldBox(ww, hh, dd, mat, x, y, z) {
    return quiet(addBox(g, ww, hh, dd, mat, x, y, z), false);
  }

  function buildWall(name, alongAxis, length, thickPos, openings) {
    const groupStart = g.children.length;
    const segs = segmentsFor(length, openings);
    for (const s of segs) {
      const alongC = (s.along0 + s.along1) / 2;
      const y = (s.y0 + s.y1) / 2;
      const h = s.y1 - s.y0;
      const w = s.along1 - s.along0;
      if (alongAxis === 'x') addWorldBox(w, h, wallT, wallMat, alongC, y, thickPos);
      else addWorldBox(wallT, h, w, wallMat, thickPos, y, alongC);
    }
    const inward = alongAxis === 'x' ? (thickPos < 0 ? 1 : -1) : (thickPos < 0 ? 1 : -1);
    for (const o of openings) {
      const ww = o.along1 - o.along0;
      const hh = o.y1 - o.y0;
      const alongC = (o.along0 + o.along1) / 2;
      const yc = (o.y0 + o.y1) / 2;
      const frame = 0.05;
      if (alongAxis === 'x') {
        const z = thickPos + inward * 0.02;
        if (glassMat) addWorldBox(ww - 0.04, hh - 0.04, 0.03, glassMat, alongC, yc, thickPos);
        addWorldBox(frame, hh, 0.06, trimMat, o.along0, yc, z);
        addWorldBox(frame, hh, 0.06, trimMat, o.along1, yc, z);
        addWorldBox(ww, frame, 0.06, trimMat, alongC, o.y0, z);
        addWorldBox(ww, frame, 0.06, trimMat, alongC, o.y1, z);
        addWorldBox(0.04, hh, 0.05, trimMat, alongC, yc, z);
        if (opts.sill !== false) addWorldBox(ww + 0.1, 0.05, 0.14, trimMat, alongC, o.y0 + 0.01, thickPos + inward * 0.08);
        if (opts.curtains && mats.curtain) {
          const ch = hh * 0.92;
          addWorldBox(0.1, ch, 0.03, mats.curtain, o.along0 + 0.08, o.y1 - ch / 2 - 0.02, thickPos + inward * 0.08);
          addWorldBox(0.1, ch, 0.03, mats.curtain, o.along1 - 0.08, o.y1 - ch / 2 - 0.02, thickPos + inward * 0.08);
        }
      } else {
        const x = thickPos + inward * 0.02;
        if (glassMat) addWorldBox(0.03, hh - 0.04, ww - 0.04, glassMat, thickPos, yc, alongC);
        addWorldBox(0.06, hh, frame, trimMat, x, yc, o.along0);
        addWorldBox(0.06, hh, frame, trimMat, x, yc, o.along1);
        addWorldBox(0.06, frame, ww, trimMat, x, o.y0, alongC);
        addWorldBox(0.06, frame, ww, trimMat, x, o.y1, alongC);
        addWorldBox(0.05, hh, 0.04, trimMat, x, yc, alongC);
        if (opts.sill !== false) addWorldBox(0.14, 0.05, ww + 0.1, trimMat, thickPos + inward * 0.08, o.y0 + 0.01, alongC);
        if (opts.curtains && mats.curtain) {
          const ch = hh * 0.92;
          addWorldBox(0.03, ch, 0.1, mats.curtain, thickPos + inward * 0.08, o.y1 - ch / 2 - 0.02, o.along0 + 0.08);
          addWorldBox(0.03, ch, 0.1, mats.curtain, thickPos + inward * 0.08, o.y1 - ch / 2 - 0.02, o.along1 - 0.08);
        }
      }
    }
    void name;
    void groupStart;
  }

  const wins = opts.windows || [];
  const ofWall = (wall) => wins.filter((w) => w.wall === wall);
  buildWall('wall-back', 'x', W, -halfD + wallT / 2, ofWall('back'));
  buildWall('wall-front', 'x', W, halfD - wallT / 2, ofWall('front'));
  buildWall('wall-left', 'z', D, -halfW + wallT / 2, ofWall('left'));
  buildWall('wall-right', 'z', D, halfW - wallT / 2, ofWall('right'));

  const dadoH = opts.dadoH ?? 0.92;
  const skirtH = 0.1;
  const inset = wallT + 0.03;
  // front / back skirts (run along X)
  for (const z of [-halfD + inset, halfD - inset]) {
    addWorldBox(W - 0.36, skirtH, 0.045, dadoMat, 0, skirtH / 2, z);
    if (opts.dado !== false) {
      addWorldBox(W - 0.36, dadoH, 0.03, dadoMat, 0, dadoH / 2, z);
      addWorldBox(W - 0.36, 0.04, 0.04, trimMat, 0, dadoH, z);
    }
  }
  // left / right skirts (run along Z)
  for (const x of [-halfW + inset, halfW - inset]) {
    addWorldBox(0.045, skirtH, D - 0.36, dadoMat, x, skirtH / 2, 0);
    if (opts.dado !== false) {
      addWorldBox(0.03, dadoH, D - 0.36, dadoMat, x, dadoH / 2, 0);
      addWorldBox(0.04, 0.04, D - 0.36, trimMat, x, dadoH, 0);
    }
  }

  const lid = addBox(g, W - 0.12, 0.1, D - 0.12, ceilMat, 0, H - 0.05, 0);
  quiet(lid, false);
  const corniceY = H - 0.14;
  addWorldBox(W - 0.2, 0.08, 0.08, trimMat, 0, corniceY, -halfD + 0.22);
  addWorldBox(W - 0.2, 0.08, 0.08, trimMat, 0, corniceY, halfD - 0.22);
  addWorldBox(0.08, 0.08, D - 0.2, trimMat, -halfW + 0.22, corniceY, 0);
  addWorldBox(0.08, 0.08, D - 0.2, trimMat, halfW - 0.22, corniceY, 0);

  if (opts.beams !== false) {
    const axis = opts.beamAxis || 'x';
    const count = opts.beamCount ?? 5;
    const beamMat = mats.beam || trimMat;
    if (axis === 'x') {
      const span = D - 0.55;
      for (let i = 0; i < count; i++) {
        const z = -span / 2 + (i + 0.5) * (span / count);
        addWorldBox(W - 0.36, 0.14, 0.16, beamMat, 0, H - 0.18, z);
      }
    } else {
      const span = W - 0.55;
      for (let i = 0; i < count; i++) {
        const x = -span / 2 + (i + 0.5) * (span / count);
        addWorldBox(0.16, 0.14, D - 0.36, beamMat, x, H - 0.18, 0);
      }
    }
  }
  return g;
}

export async function boot(opts) {
  const statusEl = document.getElementById('status');
  const setStatus = (t) => { if (statusEl) statusEl.textContent = t; };
  let shadingMode = 'toon';
  window.__errors = window.__errors || [];

  setStatus('loading layout…');
  const layout = await fetch('./layout.json').then((r) => r.json());
  const params = new URLSearchParams(location.search);
  const canvas = document.getElementById('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  const dprCap = params.get('dpr') ? Number(params.get('dpr')) : 1.25;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprCap));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const clear = (layout.shell && layout.shell.clearColor) || '#d9d0c2';
  renderer.setClearColor(clear, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(layout.shell?.fogColor || clear, layout.shell?.fogNear ?? 18, layout.shell?.fogFar ?? 42);
  const cam = layout.camera;
  const camera = new THREE.PerspectiveCamera(cam.fov, innerWidth / innerHeight, 0.08, 80);
  camera.position.set(...cam.position);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...cam.target);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 0.9;
  controls.maxDistance = 11;
  controls.update();

  const hemi = layout.lights?.hemi || { sky: '#fff4e6', ground: '#8d7c68', intensity: 0.55 };
  scene.add(new THREE.HemisphereLight(asColor(hemi.sky), asColor(hemi.ground), hemi.intensity));
  const keySpec = layout.lights.key;
  const key = new THREE.DirectionalLight(asColor(keySpec.color), keySpec.intensity);
  key.position.set(...keySpec.position);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = keySpec.far ?? 28;
  const ext = keySpec.extent ?? 9;
  key.shadow.camera.left = -ext;
  key.shadow.camera.right = ext;
  key.shadow.camera.top = ext;
  key.shadow.camera.bottom = -ext;
  key.shadow.bias = -0.0012;
  key.shadow.normalBias = 0.06;
  scene.add(key);
  const fillSpec = layout.lights.fill;
  const fill = new THREE.DirectionalLight(asColor(fillSpec.color), fillSpec.intensity);
  fill.position.set(...fillSpec.position);
  scene.add(fill);
  for (const p of layout.lights.points || []) {
    const pl = new THREE.PointLight(asColor(p.color), p.intensity ?? 0.4, p.distance ?? 6, 2);
    pl.position.set(...p.position);
    scene.add(pl);
  }

  const shell = opts.makeShell(layout);
  scene.add(shell);
  const procedural = opts.makeProcedural ? opts.makeProcedural(layout) : new THREE.Group();
  scene.add(procedural);
  applyShading(shell, shadingMode);
  applyShading(procedural, shadingMode);

  const loader = new GLTFLoader();
  const prototypes = {};
  const kinds = Object.keys(layout.assets || {});
  setStatus(`loading ${kinds.length} GLBs…`);
  for (const kind of kinds) {
    const spec = layout.assets[kind];
    try {
      let res = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          res = await fetch(spec.glb);
          if (!res.ok) throw new Error(`HTTP ${res.status} ${spec.glb}`);
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          await new Promise((r) => setTimeout(r, 80 * (attempt + 1)));
        }
      }
      if (!res || lastErr) throw lastErr;
      const buf = await res.arrayBuffer();
      const dir = spec.glb.replace(/[^/]+$/, '');
      const gltf = await loader.parseAsync(buf, dir);
      const prepared = prepareAsset(gltf.scene, spec.targetHeight);
      if (spec.tint) {
        prepared.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) if (m && m.color) m.color.set(spec.tint);
        });
      }
      liftCrushed(prepared);
      if (opts.prepareKind) opts.prepareKind(kind, prepared);
      markLamps(prepared);
      applyShading(prepared, shadingMode);
      prototypes[kind] = prepared;
    } catch (err) {
      const msg = `${kind} failed (${spec.glb}): ${err && err.message ? err.message : err}`;
      window.__errors.push(msg);
      throw err;
    }
  }


  const props = new THREE.Group();
  props.name = 'props';
  scene.add(props);
  for (const inst of layout.instances || []) {
    if (inst.skipLoad) continue;
    const proto = prototypes[inst.kind];
    if (!proto) continue;
    const node = proto.clone(true);
    applyShading(node, shadingMode);
    node.position.set(inst.position[0], inst.position[1], inst.position[2]);
    if (inst.rotationY) node.rotation.y = inst.rotationY;
    node.name = inst.id;
    node.userData.kind = inst.kind;
    node.userData.zone = inst.zone || '';
    props.add(node);
  }
  if (opts.dress) opts.dress(layout, props, prototypes);

  function setMode(mode) {
    shadingMode = mode;
    applyShading(shell, mode);
    applyShading(procedural, mode);
    applyShading(props, mode);
    const modeEl = document.getElementById('mode');
    if (modeEl) modeEl.textContent = mode.toUpperCase();
  }

  function applyCam(p) {
    if (!p) return;
    camera.position.set(...p.position);
    controls.target.set(...p.target);
    if (p.fov) {
      camera.fov = p.fov;
      camera.updateProjectionMatrix();
    }
    controls.update();
  }

  if (params.get('mode') === 'unlit') setMode('unlit');
  if (params.get('shot') === '1' || params.get('hud') === '0') {
    const hud = document.getElementById('hud');
    if (hud) hud.style.display = 'none';
  }
  const camKey = params.get('cam');
  if (camKey === 'default') applyCam(layout.camera);
  else if (camKey && layout.cameraPresets && layout.cameraPresets[camKey]) {
    applyCam(layout.cameraPresets[camKey]);
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'u' || e.key === 'U') setMode('unlit');
    if (e.key === 't' || e.key === 'T') setMode('toon');
    if (e.key === '1') applyCam(layout.camera);
    if (e.key === '2') applyCam(layout.cameraPresets?.corner);
    if (e.key === '3') applyCam(layout.cameraPresets?.close);
  });
  document.getElementById('btn-toon')?.addEventListener('click', () => setMode('toon'));
  document.getElementById('btn-unlit')?.addEventListener('click', () => setMode('unlit'));
  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  function boundsOf(name) {
    const obj = scene.getObjectByName(name);
    if (!obj) return null;
    const box = new THREE.Box3().setFromObject(obj);
    return {
      min: [box.min.x, box.min.y, box.min.z],
      max: [box.max.x, box.max.y, box.max.z],
    };
  }

  function audit() {
    let nan = 0;
    let meshes = 0;
    let toonCount = 0;
    let basicCount = 0;
    scene.traverse((obj) => {
      if (!obj.isMesh) return;
      meshes += 1;
      const p = obj.getWorldPosition(new THREE.Vector3());
      if (![p.x, p.y, p.z].every(Number.isFinite)) nan += 1;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        if (m.isMeshToonMaterial) toonCount += 1;
        if (m.isMeshBasicMaterial) basicCount += 1;
      }
    });
    return {
      nan,
      meshes,
      toon: toonCount,
      basic: basicCount,
      mode: shadingMode,
      errors: window.__errors.slice(),
    };
  }

  window.__bounds = boundsOf;
  window.__audit = audit;
  window.__scene = { renderer, scene, camera, controls, setMode, applyCam, layout };
  window.__ready = true;
  setStatus(window.__errors.length ? window.__errors.join(' | ') : (opts.readyText || 'ready — drag orbit · T toon · U unlit · 1/2/3 cams'));

  let frames = 0;
  function tick() {
    controls.update();
    if (opts.onFrame) opts.onFrame(renderer, scene, camera);
    renderer.render(scene, camera);
    frames += 1;
    if (frames >= 3) window.__shotReady = true;
    requestAnimationFrame(tick);
  }
  tick();
}
