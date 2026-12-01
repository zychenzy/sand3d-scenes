import * as THREE from 'three';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

/** 4-step toon ramp; darkest stop stays near 0.42 so shade does not collapse to black. */
export function makeToonGradient(steps = 4) {
  const data = new Uint8Array(steps * 4);
  for (let i = 0; i < steps; i++) {
    const t = i / Math.max(1, steps - 1);
    const v = Math.round((0.42 + t * (1 - 0.42)) * 255);
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, steps, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export const toonGradient = makeToonGradient(4);
const materialBackup = new WeakMap();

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
      if (name.includes('light_tube') || name === 'bulb' || name.includes('bulb') || name.includes('shade')) {
        if (name.includes('bulb') || name.includes('light_tube')) {
          m.color.set('#fff4d8');
          m.emissive = new THREE.Color('#fff1c4');
          m.emissiveIntensity = 1;
        } else if (name.includes('shade') || name.includes('green_roof') || name.includes('end_cap')) {
          m.emissive = new THREE.Color('#ffc56a');
          m.emissiveIntensity = 0.62;
        }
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

export function textTexture(lines, opts = {}) {
  const w = opts.w ?? 1024;
  const h = opts.h ?? 512;
  const bg = opts.bg ?? '#1a1a1a';
  const fg = opts.fg ?? '#f4ead4';
  const font = opts.font ?? '700 120px "Noto Sans", Inter, sans-serif';
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  if (opts.border) {
    ctx.strokeStyle = opts.border;
    ctx.lineWidth = opts.borderW ?? 24;
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
  }
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const arr = Array.isArray(lines) ? lines : [lines];
  const fonts = opts.fonts || arr.map(() => font);
  const gap = opts.gap ?? 1.15;
  const sizes = fonts.map((f) => {
    const m = /([0-9.]+)px/.exec(f);
    return m ? parseFloat(m[1]) : 80;
  });
  const total = sizes.reduce((a, b) => a + b * gap, 0) - (sizes[sizes.length - 1] * (gap - 1));
  let y = h / 2 - total / 2;
  arr.forEach((line, i) => {
    ctx.font = fonts[i] || font;
    y += sizes[i] / 2;
    ctx.fillText(line, w / 2, y + (opts.dy || 0));
    y += sizes[i] / 2 + sizes[i] * (gap - 1);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function labelMat(lines, opts = {}) {
  const tex = textTexture(lines, opts);
  return toon('#ffffff', { map: tex, side: opts.side || THREE.FrontSide });
}

/**
 * Fully enclosed room. Interior volume is |x|<=W/2, |z|<=D/2, 0..H.
 * Walls/ceiling receive shadows but do not cast, so an interior key light can land on the floor.
 * Floor slab is thick and extends under the walls so no floating cutaway edge is visible.
 */
export function makeEnclosedShell(layout, extra = {}) {
  const g = new THREE.Group();
  g.name = 'shell';
  const { width: W, depth: D, height: H } = layout.meta.room;
  const s = layout.shell || {};
  const t = extra.wallT ?? 0.16;
  const floorT = extra.floorT ?? 0.24;
  const floorMat = toon(s.floorColor || '#c4b49a');
  const wallMat = toon(s.wallColor || '#efe6d4');
  const ceilMat = toon(s.ceilingColor || '#f3eee4');
  const trim = toon(s.woodColor || '#6a4e36');

  const floor = new THREE.Mesh(new THREE.BoxGeometry(W + t * 2 + 0.08, floorT, D + t * 2 + 0.08), floorMat);
  floor.position.y = -floorT / 2;
  noShadow(floor, true);
  g.add(floor);

  const wallH = H + 0.08;
  const wallY = wallH / 2 - 0.02;
  function wall(w, h, d, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, y, z);
    noShadow(m, true);
    g.add(m);
    return m;
  }
  wall(W + t * 2, wallH, t, 0, wallY, -D / 2 - t / 2);
  wall(W + t * 2, wallH, t, 0, wallY, D / 2 + t / 2);
  wall(t, wallH, D, -W / 2 - t / 2, wallY, 0);
  wall(t, wallH, D, W / 2 + t / 2, wallY, 0);

  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W + t * 2, 0.14, D + t * 2), ceilMat);
  ceil.position.set(0, H + 0.07, 0);
  noShadow(ceil, true);
  g.add(ceil);

  // Inner cornice + baseboard so wall/ceiling/floor returns read as finished.
  const coveY = H - 0.05;
  addBox(g, W - 0.02, 0.09, 0.1, trim, 0, coveY, -D / 2 + 0.05);
  addBox(g, W - 0.02, 0.09, 0.1, trim, 0, coveY, D / 2 - 0.05);
  addBox(g, 0.1, 0.09, D - 0.02, trim, -W / 2 + 0.05, coveY, 0);
  addBox(g, 0.1, 0.09, D - 0.02, trim, W / 2 - 0.05, coveY, 0);
  const base = extra.baseboardH ?? 0.12;
  addBox(g, W - 0.02, base, 0.06, trim, 0, base / 2, -D / 2 + 0.03);
  addBox(g, W - 0.02, base, 0.06, trim, 0, base / 2, D / 2 - 0.03);
  addBox(g, 0.06, base, D - 0.02, trim, -W / 2 + 0.03, base / 2, 0);
  addBox(g, 0.06, base, D - 0.02, trim, W / 2 - 0.03, base / 2, 0);

  return g;
}

export function materialCounts(root) {
  let toonN = 0;
  let basic = 0;
  let other = 0;
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.isMeshToonMaterial) toonN += 1;
      else if (m.isMeshBasicMaterial) basic += 1;
      else other += 1;
    }
  });
  return { toon: toonN, basic, other };
}

export async function boot(opts) {
  const statusEl = document.getElementById('status');
  const setStatus = (t) => { if (statusEl) statusEl.textContent = t; };
  let shadingMode = 'toon';

  window.__errors = window.__errors || [];
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.all([
        document.fonts.load('700 80px "Noto Sans"'),
        document.fonts.load('700 80px "Noto Sans CJK JP"'),
        document.fonts.load('700 120px "Noto Serif CJK JP"'),
        document.fonts.load('700 80px "BIZ UDPMincho"'),
        document.fonts.load('700 80px Inter'),
      ]);
    }
  } catch (err) {
    window.__errors.push(String(err && err.message ? err.message : err));
  }

  setStatus('loading layout…');
  const layout = await fetch('./layout.json').then((r) => r.json());

  const canvas = document.getElementById('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFHardShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const clear = (layout.shell && layout.shell.clearColor) || '#1c1814';
  renderer.setClearColor(clear, 1);

  const scene = new THREE.Scene();
  if (layout.shell?.fogNear && layout.shell?.fogFar) {
    scene.fog = new THREE.Fog(layout.shell.fogColor || clear, layout.shell.fogNear, layout.shell.fogFar);
  }

  const cam = layout.camera;
  const camera = new THREE.PerspectiveCamera(cam.fov, innerWidth / innerHeight, 0.08, 80);
  camera.position.set(...cam.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...cam.target);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minDistance = 0.8;
  controls.maxDistance = 16;
  controls.update();

  const hemi = layout.lights?.hemi || { sky: 0xfff0dd, ground: 0x5a6a58, intensity: 0.55 };
  scene.add(new THREE.HemisphereLight(hemi.sky, hemi.ground, hemi.intensity));
  const keySpec = layout.lights?.key || { color: 0xfff4e8, intensity: 1.15, position: [2.2, 2.8, 1.8] };
  const key = new THREE.DirectionalLight(keySpec.color, keySpec.intensity);
  key.position.set(...keySpec.position);
  key.target.position.set(...(keySpec.target || [0, 0, 0]));
  scene.add(key.target);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.3;
  key.shadow.camera.far = 28;
  const sw = keySpec.shadowSpan ?? 10;
  key.shadow.camera.left = -sw;
  key.shadow.camera.right = sw;
  key.shadow.camera.top = sw;
  key.shadow.camera.bottom = -sw;
  key.shadow.bias = -0.00035;
  key.shadow.normalBias = 0.03;
  scene.add(key);
  const fillSpec = layout.lights?.fill || { color: 0xb8c8e0, intensity: 0.28, position: [-3.5, 2.6, 2.2] };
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
        setStatus(msg);
        throw err;
      }
    })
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

  setStatus(opts.readyText || 'ready — drag orbit · T toon · U unlit · 1/2/3 cams');

  function setMode(mode) {
    shadingMode = mode;
    applyShading(shell, mode);
    applyShading(procedural, mode);
    applyShading(props, mode);
    const modeEl = document.getElementById('mode');
    if (modeEl) modeEl.textContent = mode.toUpperCase();
  }

  function applyCam(name) {
    let p = null;
    if (name === 'default') p = { position: layout.camera.position, target: layout.camera.target };
    else if (layout.cameraPresets && layout.cameraPresets[name]) p = layout.cameraPresets[name];
    if (!p) return;
    camera.position.set(...p.position);
    controls.target.set(...p.target);
    controls.update();
  }

  const params = new URLSearchParams(location.search);
  if (params.get('mode') === 'unlit') setMode('unlit');
  if (params.get('shot') === '1') {
    const hud = document.getElementById('hud');
    if (hud) hud.style.display = 'none';
  }
  const camKey = params.get('cam');
  if (camKey) applyCam(camKey);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'u' || e.key === 'U') setMode('unlit');
    if (e.key === 't' || e.key === 'T') setMode('toon');
    if (e.key === '1') applyCam('default');
    if (e.key === '2') applyCam('corner');
    if (e.key === '3') applyCam('close');
  });
  document.getElementById('btn-toon')?.addEventListener('click', () => setMode('toon'));
  document.getElementById('btn-unlit')?.addEventListener('click', () => setMode('unlit'));
  document.getElementById('btn-cam1')?.addEventListener('click', () => applyCam('default'));
  document.getElementById('btn-cam2')?.addEventListener('click', () => applyCam('corner'));
  document.getElementById('btn-cam3')?.addEventListener('click', () => applyCam('close'));

  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  window.__scene = { renderer, scene, camera, controls, setMode, applyCam, layout, shell, procedural, props };
  window.__cafe = window.__scene;
  window.__shadingMode = () => shadingMode;
  window.__materialCounts = () => ({ ...materialCounts(scene), mode: shadingMode });
  window.__bounds = (name) => {
    const obj = scene.getObjectByName(name);
    if (!obj) return null;
    const b = new THREE.Box3().setFromObject(obj);
    const size = b.getSize(new THREE.Vector3());
    const center = b.getCenter(new THREE.Vector3());
    return { min: b.min.toArray(), max: b.max.toArray(), size: size.toArray(), center: center.toArray() };
  };
  window.__ready = true;
  if (window.__errors && window.__errors.length) setStatus(window.__errors.join(' | '));

  function tick() {
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
}
