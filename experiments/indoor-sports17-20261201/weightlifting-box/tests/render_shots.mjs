import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import pkg from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.js';

const { chromium } = pkg;
const sceneDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sceneName = basename(sceneDir);
const httpPort = Number(process.env.SHOT_PORT || 8892);
const cdpPort = Number(process.env.CDP_PORT || 9892);
const width = 1680;
const height = 1050;
const shotsDir = resolve(sceneDir, 'shots');

const shots = [
  { file: 'toon_default.png', query: 'shot=1&cam=default', expect: 'toon' },
  { file: 'toon_corner.png', query: 'shot=1&cam=corner', expect: 'toon' },
  { file: 'toon_close.png', query: 'shot=1&cam=close', expect: 'toon' },
  { file: 'unlit_default.png', query: 'shot=1&mode=unlit&cam=default', expect: 'unlit' },
];

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHttp() {
  const url = `http://127.0.0.1:${httpPort}/layout.json`;
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* booting */
    }
    await wait(150);
  }
  throw new Error('http server did not start on ' + httpPort);
}

const server = spawn('python3', ['-m', 'http.server', String(httpPort), '--bind', '127.0.0.1'], {
  cwd: sceneDir,
  stdio: 'ignore',
});

let exitCode = 0;
let browser;
try {
  await waitForHttp();
  browser = await chromium.launch({
    executablePath: '/home/box/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--hide-scrollbars',
      `--remote-debugging-port=${cdpPort}`,
    ],
  });
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(45000);
  const errors = [];
  const failed = [];
  page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error' && !/favicon|Failed to load resource: the server responded with a status of 404/i.test(text)) errors.push(text);
  });
  page.on('pageerror', (err) => errors.push(String(err && err.message ? err.message : err)));
  page.on('response', (res) => {
    const url = res.url();
    if (res.status() >= 400 && !/favicon/i.test(url)) failed.push(`${res.status()} ${url}`);
  });
  await mkdir(shotsDir, { recursive: true });
  const report = [];
  for (const shot of shots) {
    errors.length = 0;
    failed.length = 0;
    const url = `http://127.0.0.1:${httpPort}/?${shot.query}`;
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    let state = null;
    for (let i = 0; i < 100; i++) {
      await wait(200);
      state = await page.evaluate(() => ({
        ready: !!window.__ready,
        error: window.__bootError || null,
        errors: window.__errors || [],
        status: document.getElementById('status')?.textContent || '',
        counts: window.__countMaterials ? window.__countMaterials() : null,
        mode: window.__scene && window.__scene.mode,
        hud: document.getElementById('hud')?.style?.display || '',
      }));
      if (state?.error) throw new Error(state.error);
      if (state?.ready) break;
    }
    if (!state?.ready) throw new Error('scene not ready: ' + JSON.stringify(state));
    if (state.hud !== 'none') throw new Error('HUD was not hidden for shot capture');
    await wait(600);
    const counts = state.counts || { toon: -1, unlit: -1 };
    if (shot.expect === 'unlit' && counts.toon !== 0) {
      throw new Error(`unlit mode still has ${counts.toon} MeshToonMaterial(s)`);
    }
    if (shot.expect === 'toon' && counts.toon <= 0) {
      throw new Error(`toon mode has no MeshToonMaterial (counts=${JSON.stringify(counts)})`);
    }
    const pageErrors = (state.errors || []).filter((e) => e && !/favicon/i.test(String(e)));
    if (pageErrors.length) throw new Error('page errors: ' + pageErrors.join(' | '));
    if (errors.length || failed.length) {
      throw new Error(`console/network issues: ${JSON.stringify({ errors, failed })}`);
    }
    const dest = resolve(shotsDir, shot.file);
    await page.screenshot({ path: dest, type: 'png' });
    report.push({ shot: shot.file, counts, status: state.status, mode: state.mode });
    console.log(`wrote ${dest} counts=${JSON.stringify(counts)}`);
  }
  await writeFile(`/tmp/${sceneName}-render-report.json`, JSON.stringify({ report }, null, 2));
  console.log(`${sceneName} render ok — 0 console/page/404 errors, toon/unlit switch verified`);
} catch (err) {
  console.error(err);
  exitCode = 1;
} finally {
  if (browser) await browser.close().catch(() => {});
  server.kill('SIGTERM');
  await wait(300);
  try { server.kill('SIGKILL'); } catch {}
}
process.exit(exitCode);
