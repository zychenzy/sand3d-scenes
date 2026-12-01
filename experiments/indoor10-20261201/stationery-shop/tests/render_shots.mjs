import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const sceneDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sceneName = basename(sceneDir);
const httpPort = Number(process.env.SHOT_PORT || 8873);
const cdpPort = Number(process.env.CDP_PORT || 9473);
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
  for (let i = 0; i < 50; i++) {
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

function cdp(ws) {
  let id = 0;
  const pending = new Map();
  const logs = [];
  const failed = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method === 'Runtime.consoleAPICalled') {
      const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      logs.push(`${msg.params.type}: ${text}`);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      logs.push(`exception: ${msg.params.exceptionDetails?.text || ''} ${msg.params.exceptionDetails?.exception?.description || ''}`);
    } else if (msg.method === 'Network.responseReceived') {
      const status = msg.params.response?.status;
      const url = msg.params.response?.url || '';
      if (status >= 400 && !/favicon/i.test(url)) failed.push(`${status} ${url}`);
    } else if (msg.method === 'Network.loadingFailed') {
      const url = msg.params.requestId || '';
      const err = msg.params.errorText || 'loadingFailed';
      if (!/favicon|net::ERR_ABORTED/i.test(err)) failed.push(`${err} ${url}`);
    }
  });
  function send(method, params = {}) {
    const msgId = ++id;
    return new Promise((resolvePromise, reject) => {
      const timer = setTimeout(() => reject(new Error(`cdp timeout ${method}`)), 30000);
      pending.set(msgId, (msg) => {
        clearTimeout(timer);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolvePromise(msg.result);
      });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }
  return { send, logs, failed };
}

async function connectCdp() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${cdpPort}/json/list`).then((r) => r.json());
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page?.webSocketDebuggerUrl) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((res, rej) => {
          ws.addEventListener('open', res);
          ws.addEventListener('error', rej);
        });
        return ws;
      }
    } catch {
      /* chrome still booting */
    }
    await wait(150);
  }
  throw new Error('chrome devtools did not start on ' + cdpPort);
}

async function shoot(session, query, expect) {
  const { send, logs, failed } = session;
  const url = `http://127.0.0.1:${httpPort}/?${query}`;
  logs.length = 0;
  failed.length = 0;
  await send('Page.navigate', { url });
  let state = null;
  for (let i = 0; i < 100; i++) {
    await wait(200);
    const result = await send('Runtime.evaluate', {
      expression: `({
        ready: !!window.__ready,
        error: window.__bootError || null,
        errors: window.__errors || [],
        status: document.getElementById('status')?.textContent || '',
        counts: window.__countMaterials ? window.__countMaterials() : null,
        mode: window.__scene && window.__scene.mode
      })`,
      returnByValue: true,
    });
    state = result.result.value;
    if (state?.error) throw new Error(state.error);
    if (state?.ready) break;
  }
  if (!state?.ready) throw new Error('scene not ready: ' + JSON.stringify(state) + '\n' + logs.join('\n'));
  await wait(500);
  const counts = state.counts || { toon: -1, unlit: -1 };
  if (expect === 'unlit' && counts.toon !== 0) {
    throw new Error(`unlit mode still has ${counts.toon} MeshToonMaterial(s)`);
  }
  if (expect === 'toon' && counts.toon <= 0) {
    throw new Error(`toon mode has no MeshToonMaterial (counts=${JSON.stringify(counts)})`);
  }
  const pageErrors = (state.errors || []).filter((e) => e && !/favicon/i.test(String(e)));
  if (pageErrors.length) throw new Error('page errors: ' + pageErrors.join(' | '));
  const png = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  return { png: png.data, status: state.status, counts, logs: logs.slice(), failed: failed.slice() };
}

const server = spawn('python3', ['-m', 'http.server', String(httpPort), '--bind', '127.0.0.1'], {
  cwd: sceneDir,
  stdio: 'ignore',
});
const profile = `/tmp/sand3d-chrome-${sceneName}-${httpPort}`;
const chrome = spawn(
  'google-chrome',
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--hide-scrollbars',
    `--window-size=${width},${height}`,
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

let exitCode = 0;
try {
  await waitForHttp();
  const ws = await connectCdp();
  const session = cdp(ws);
  await session.send('Page.enable');
  await session.send('Runtime.enable');
  await session.send('Network.enable');
  await session.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await mkdir(shotsDir, { recursive: true });
  const report = [];
  for (const shot of shots) {
    const { png, status, counts, logs, failed } = await shoot(session, shot.query, shot.expect);
    const buf = Buffer.from(png, 'base64');
    const dest = resolve(shotsDir, shot.file);
    await writeFile(dest, buf);
    const badLogs = logs.filter((line) => /error|exception/i.test(line) && !/favicon/i.test(line));
    if (badLogs.length || failed.length) {
      console.error(shot.file, 'console/network issues:', badLogs, failed);
      exitCode = 1;
    }
    report.push({ shot: shot.file, bytes: buf.length, status, counts, badLogs, failed });
    console.log(`wrote ${dest} (${buf.length} bytes) counts=${JSON.stringify(counts)}`);
  }
  await writeFile(`/tmp/${sceneName}-render-report.json`, JSON.stringify({ report }, null, 2));
  ws.close();
} catch (err) {
  console.error(err);
  exitCode = 1;
} finally {
  server.kill('SIGTERM');
  chrome.kill('SIGTERM');
  await wait(300);
  try { server.kill('SIGKILL'); } catch {}
  try { chrome.kill('SIGKILL'); } catch {}
}
process.exit(exitCode);
