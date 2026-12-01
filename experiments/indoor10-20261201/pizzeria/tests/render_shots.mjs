import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sceneDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slug = path.basename(sceneDir);
const httpPort = Number(process.env.HTTP_PORT || 8871);
const cdpPort = Number(process.env.CDP_PORT || 9371);
const width = 1680;
const height = 1050;
const shotsDir = path.join(sceneDir, 'shots');
const outDir = process.env.SHOT_DIR || path.join('/tmp/indoor10-shots', slug);

const shots = [
  { name: `${slug}_toon_default`, file: 'toon_default.png', query: 'shot=1&dpr=1&cam=default' },
  { name: `${slug}_toon_corner`, file: 'toon_corner.png', query: 'shot=1&dpr=1&cam=corner' },
  { name: `${slug}_toon_close`, file: 'toon_close.png', query: 'shot=1&dpr=1&cam=close' },
  { name: `${slug}_unlit_default`, file: 'unlit_default.png', query: 'shot=1&dpr=1&mode=unlit&cam=default' },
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
  throw new Error('http server did not start');
}

function cdp(ws) {
  let id = 0;
  const pending = new Map();
  const logs = [];
  const netErrors = [];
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
      const res = msg.params.response;
      if (res && res.status >= 400 && !/favicon/i.test(res.url || '')) {
        netErrors.push(`${res.status} ${res.url}`);
      }
    } else if (msg.method === 'Network.loadingFailed') {
      const err = msg.params.errorText || 'failed';
      if (!/favicon|net::ERR_ABORTED/i.test(err)) netErrors.push(`failed ${err}`);
    }
  });
  function send(method, params = {}) {
    const msgId = ++id;
    return new Promise((resolvePromise, reject) => {
      const timer = setTimeout(() => reject(new Error(`cdp timeout ${method}`)), 45000);
      pending.set(msgId, (msg) => {
        clearTimeout(timer);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolvePromise(msg.result);
      });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }
  return { send, logs, netErrors };
}

async function connectCdp() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${cdpPort}/json/list`).then((r) => r.json());
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((res, rej) => {
          ws.addEventListener('open', res);
          ws.addEventListener('error', rej);
        });
        return ws;
      }
    } catch {
      /* chrome booting */
    }
    await wait(150);
  }
  throw new Error('chrome devtools did not start');
}

async function shoot(send, logs, query) {
  await send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/?${query}` });
  let state = null;
  for (let i = 0; i < 120; i++) {
    await wait(200);
    const result = await send('Runtime.evaluate', {
      expression: `({ ready: !!window.__shotReady, error: (window.__errors && window.__errors[0]) || null, status: document.getElementById('status')?.textContent || '', hud: document.getElementById('hud') ? getComputedStyle(document.getElementById('hud')).display : 'none' })`,
      returnByValue: true,
    });
    state = result.result.value;
    if (state?.error) throw new Error(state.error);
    if (state?.ready) break;
  }
  if (!state?.ready) throw new Error(`scene not ready: ${JSON.stringify(state)}\n${logs.join('\\n')}`);
  await wait(500);
  const audit = await send('Runtime.evaluate', {
    expression: `({ audit: window.__audit() })`,
    returnByValue: true,
  });
  const info = audit.result.value;
  if (!info?.audit) throw new Error(`audit failed ${JSON.stringify(audit)}`);
  if (info.audit.errors?.length) throw new Error(info.audit.errors.join(' | '));
  if (info.audit.nan) throw new Error(`non-finite meshes ${info.audit.nan}`);
  if (info.audit.meshes < 40) throw new Error(`too few meshes ${info.audit.meshes}`);
  if (query.includes('mode=unlit')) {
    if (info.audit.mode !== 'unlit') throw new Error('unlit shot is not unlit');
    if (info.audit.toon !== 0) throw new Error(`unlit still has ${info.audit.toon} toon materials`);
    if (info.audit.basic < 10) throw new Error('unlit materials missing');
  } else if (info.audit.toon < 10) {
    throw new Error('toon materials missing');
  }
  if (state.hud !== 'none') throw new Error(`HUD still visible: ${state.hud}`);
  const png = await send('Page.captureScreenshot', { format: 'png' });
  return { png: png.data, info };
}

const server = spawn('python3', ['-m', 'http.server', String(httpPort), '--bind', '127.0.0.1', '--directory', sceneDir], {
  stdio: 'ignore',
});
const chrome = spawn('google-chrome', [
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
  `--user-data-dir=/tmp/indoor10-chrome-${slug}`,
  '--no-first-run',
  'about:blank',
], { stdio: 'ignore' });

try {
  await waitForHttp();
  await wait(500);
  const ws = await connectCdp();
  const { send, logs, netErrors } = cdp(ws);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await mkdir(outDir, { recursive: true });
  await mkdir(shotsDir, { recursive: true });
  const report = [];
  for (const shot of shots) {
    const { png, info } = await shoot(send, logs, shot.query);
    const buf = Buffer.from(png, 'base64');
    if (buf.length < 20000) throw new Error(`${shot.name} is only ${buf.length} bytes`);
    await writeFile(path.join(outDir, `${shot.name}.png`), buf);
    await writeFile(path.join(shotsDir, shot.file), buf);
    report.push({ shot: shot.name, bytes: buf.length, audit: info.audit });
    console.log(`wrote ${path.join(shotsDir, shot.file)} (${buf.length} bytes) meshes=${info.audit.meshes} toon=${info.audit.toon} basic=${info.audit.basic} mode=${info.audit.mode}`);
  }
  const badLogs = logs.filter((line) => /error|exception/i.test(line) && !/favicon|deprecated|swiftshader/i.test(line));
  if (netErrors.length) {
    console.error('network errors:\\n' + netErrors.join('\\n'));
    process.exitCode = 1;
  }
  if (badLogs.length) {
    console.error(badLogs.join('\\n'));
    process.exitCode = 1;
  }
  await writeFile(path.join(outDir, 'report.json'), JSON.stringify({ report, logs, netErrors }, null, 2));
  if (!process.exitCode) console.log(`OK ${slug}: 0 console/page/404 errors`);
} finally {
  server.kill('SIGKILL');
  chrome.kill('SIGKILL');
}
