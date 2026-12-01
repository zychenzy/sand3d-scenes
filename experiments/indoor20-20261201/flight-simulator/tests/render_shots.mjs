process.env.SCENE_NAME ||= 'flight-simulator';
process.env.CHROME_PROFILE ||= '/tmp/flight-simulator-chrome-8874';
process.env.HTTP_PORT ||= '8874';
process.env.CDP_PORT ||= '9894';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const sceneDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sceneName = process.env.SCENE_NAME || 'SCENE';
const httpPort = Number(process.env.HTTP_PORT || 8874);
const cdpPort = Number(process.env.CDP_PORT || 9894);
const width = 1680;
const height = 1050;
const shotsDir = resolve(sceneDir, 'shots');
const profile = process.env.CHROME_PROFILE || `/tmp/${sceneName}-chrome-8874`;

const shots = [
  { name: `${sceneName}_toon_default`, file: 'toon_default.png', query: 'shot=1', expect: 'toon' },
  { name: `${sceneName}_toon_corner`, file: 'toon_corner.png', query: 'shot=1&cam=corner', expect: 'toon' },
  { name: `${sceneName}_toon_close`, file: 'toon_close.png', query: 'shot=1&cam=close', expect: 'toon' },
  { name: `${sceneName}_unlit_default`, file: 'unlit_default.png', query: 'shot=1&mode=unlit', expect: 'unlit' },
];

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHttp() {
  const url = `http://127.0.0.1:${httpPort}/layout.json`;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* still booting */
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
      if (res && res.status >= 400 && !/favicon/i.test(res.url || '')) netErrors.push(`${res.status} ${res.url}`);
    } else if (msg.method === 'Network.loadingFailed') {
      const url = msg.params.requestId || '';
      const err = msg.params.errorText || 'failed';
      if (!/net::ERR_ABORTED/i.test(err)) netErrors.push(`fail ${err} ${url}`);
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
  return { send, logs, netErrors };
}

async function connectCdp() {
  for (let i = 0; i < 50; i++) {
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
      /* chrome still booting */
    }
    await wait(150);
  }
  throw new Error('chrome devtools did not start');
}

async function shoot(session, query) {
  const { send, logs } = session;
  const url = `http://127.0.0.1:${httpPort}/?${query}`;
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
        mats: window.__materialCounts ? window.__materialCounts() : null,
        mode: window.__shadingMode ? window.__shadingMode() : null
      })`,
      returnByValue: true,
    });
    state = result.result.value;
    if (state?.error) throw new Error(state.error);
    if (state?.errors?.length) throw new Error(state.errors.join(' | '));
    if (state?.ready) break;
  }
  if (!state?.ready) throw new Error('scene not ready: ' + JSON.stringify(state) + '\n' + logs.join('\n'));
  await wait(500);
  const png = await send('Page.captureScreenshot', { format: 'png' });
  return { png: png.data, status: state.status, mats: state.mats, mode: state.mode };
}

const server = spawn('python3', ['-m', 'http.server', String(httpPort), '--bind', '127.0.0.1'], {
  cwd: sceneDir,
  stdio: 'ignore',
});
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
  { stdio: 'ignore' }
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
    const { png, status, mats, mode } = await shoot(session, shot.query);
    const buf = Buffer.from(png, 'base64');
    await writeFile(resolve(shotsDir, shot.file), buf);
    if (shot.expect === 'toon') {
      if (!mats || mats.toon < 1 || mode !== 'toon') {
        throw new Error(`${shot.file} expected toon materials, got ${JSON.stringify(mats)} mode=${mode}`);
      }
    }
    if (shot.expect === 'unlit') {
      if (!mats || mats.toon !== 0 || mode !== 'unlit' || mats.basic < 1) {
        throw new Error(`${shot.file} expected 0 toon materials in unlit, got ${JSON.stringify(mats)} mode=${mode}`);
      }
    }
    report.push({ shot: shot.name, status, bytes: buf.length, mats, mode });
    console.log(`wrote ${resolve(shotsDir, shot.file)} (${buf.length} bytes) mats=${JSON.stringify(mats)}`);
  }
  const badLogs = session.logs.filter((line) => /error|exception/i.test(line) && !/favicon/i.test(line));
  if (badLogs.length) {
    console.error('console errors:', badLogs.join('\n'));
    exitCode = 1;
  }
  if (session.netErrors.length) {
    console.error('network errors:', session.netErrors.join('\n'));
    exitCode = 1;
  }
  if (exitCode === 0) console.log(`${sceneName} render ok — 0 console/page/404 errors, toon/unlit switch verified`);
  await writeFile(`/tmp/${sceneName}-render-report.json`, JSON.stringify({ report, logs: session.logs, netErrors: session.netErrors }, null, 2));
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
