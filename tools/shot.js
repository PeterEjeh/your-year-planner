// Headless screenshot of the planner. Used by tools/shot.sh; needs Node 22+ (built-in WebSocket).
//   node tools/shot.js <theme> <screen> <width> <height> <out.png> [time] [extra query]
// Env: FULL=1 (capture the whole scrolling page), WAIT=ms (extra settle time, default 900),
//      NODEMO=1 (load my-planner.js instead of the demo), PLANNER_ROOT=dir (another copy of the app), EVAL=file.js (evaluate the file's
//      expression in the page and write the JSON result to <out>.eval.json), CHROME=/path/to/binary.
// Console messages, page errors and failed requests go to <out minus .png>.log.
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');

const [theme, screen, W, H, outArg, time, extra] = process.argv.slice(2);
if (!theme || !screen || !W || !H || !outArg) {
  console.error('usage: tools/shot.sh <meadow|blush|summit> <screen> <width> <height> <out.png> [dawn|day|golden|night] [extra query, e.g. today=2027-03-14]');
  process.exit(2);
}
const ROOT = process.env.PLANNER_ROOT ? path.resolve(process.env.PLANNER_ROOT) : path.resolve(__dirname, '..');
const out = path.resolve(outArg), logFile = out.replace(/\.png$/i, '') + '.log';
const width = +W, height = +H;

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const home = os.homedir(), base = path.join(home, 'Library/Caches/ms-playwright');
  const c = [];
  try {
    fs.readdirSync(base).filter(d => /^chromium_headless_shell-/.test(d)).sort().reverse().forEach(d => {
      c.push(path.join(base, d, 'chrome-headless-shell-mac-arm64/chrome-headless-shell'));
      c.push(path.join(base, d, 'chrome-headless-shell-mac-x64/chrome-headless-shell'));
      c.push(path.join(base, d, 'chrome-mac/headless_shell'));
    });
  } catch (e) { }
  c.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  return c.find(p => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
}

const q = new URLSearchParams();
if (!process.env.NODEMO) q.set('demo', '');
q.set('theme', theme);
if (screen && screen !== 'today') q.set('screen', screen);
if (time) q.set('time', time);
let url = 'file://' + path.join(ROOT, 'index.html') + '?' + q.toString().replace('demo=', 'demo');
if (extra) url += '&' + extra.replace(/^[?&]/, '');

const chrome = findChrome();
if (!chrome) { console.error('No headless Chrome found. Install one with: npx playwright install chromium-headless-shell'); process.exit(3); }
const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-shot-'));
const proc = spawn(chrome, ['--headless', '--remote-debugging-port=0', '--user-data-dir=' + udd, '--no-first-run', '--no-default-browser-check',
  '--allow-file-access-from-files', '--hide-scrollbars', '--force-device-scale-factor=1', '--disable-gpu', '--mute-audio',
  '--window-size=' + width + ',' + height, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let stderr = ''; proc.stderr.on('data', d => { stderr += d; });

const logs = [];
let done = false;
function finish(code, msg) {
  if (done) return; done = true;
  if (msg) console.error(msg);
  try { fs.writeFileSync(logFile, logs.join('\n') + (logs.length ? '\n' : '')); } catch (e) { }
  try { proc.kill('SIGKILL'); } catch (e) { }
  setTimeout(() => { try { fs.rmSync(udd, { recursive: true, force: true }); } catch (e) { } process.exit(code); }, 150);
}
setTimeout(() => finish(4, 'Timed out after 45s'), 45000);

function wsUrl() {
  return new Promise((res, rej) => {
    const t0 = Date.now();
    (function poll() {
      const m = stderr.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) return res(m[1]);
      try { const f = fs.readFileSync(path.join(udd, 'DevToolsActivePort'), 'utf8').split('\n'); if (f[1]) return res('ws://127.0.0.1:' + f[0] + f[1]); } catch (e) { }
      if (Date.now() - t0 > 15000) return rej(new Error('Chrome did not start: ' + stderr.slice(0, 400)));
      setTimeout(poll, 60);
    })();
  });
}

(async function main() {
  const ws = new WebSocket(await wsUrl());
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = {}, handlers = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend[m.id]) { const p = pend[m.id]; delete pend[m.id]; m.error ? p.j(new Error(m.error.message)) : p.r(m.result); }
    else if (m.method) handlers.forEach(h => h(m));
  };
  const send = (method, params, sessionId) => new Promise((r, j) => { const i = ++id; pend[i] = { r, j }; ws.send(JSON.stringify({ id: i, method, params: params || {}, sessionId })); });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  handlers.push(m => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.consoleAPICalled') {
      const txt = m.params.args.map(a => a.value !== undefined ? a.value : (a.description || a.type)).join(' ');
      logs.push('[console.' + m.params.type + '] ' + txt);
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      logs.push('[error] ' + ((d.exception && d.exception.description) || d.text) + (d.url ? ' (' + path.basename(d.url) + ':' + (d.lineNumber + 1) + ')' : ''));
    } else if (m.method === 'Log.entryAdded') {
      const e = m.params.entry; logs.push('[' + e.level + '] ' + e.text + (e.url ? ' ' + e.url : ''));
    }
  });
  await s('Runtime.enable'); await s('Log.enable'); await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 640 });
  await s('Page.navigate', { url });
  const evalJS = async expr => { const r = await s('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text); return r.result.value; };
  const t0 = Date.now();
  while (Date.now() - t0 < 12000) {
    let ok = false;
    try { ok = await evalJS("document.documentElement.classList.contains('ready') && document.fonts.status === 'loaded'"); } catch (e) { }
    if (ok) break;
    await new Promise(r => setTimeout(r, 120));
  }
  await new Promise(r => setTimeout(r, +(process.env.WAIT || 900)));
  if (process.env.FULL) {
    for (let k = 0; k < 3; k++) {
      const h = await evalJS("(function(){var m=document.getElementById('main');return m?Math.max(m.scrollHeight+(m.getBoundingClientRect().top||0),document.documentElement.scrollHeight):document.documentElement.scrollHeight})()");
      await s('Emulation.setDeviceMetricsOverride', { width, height: Math.min(16000, Math.max(height, Math.ceil(h))), deviceScaleFactor: 1, mobile: width < 640 });
      await new Promise(r => setTimeout(r, 250));
    }
  }
  if (process.env.EVAL) {
    const v = await evalJS(fs.readFileSync(process.env.EVAL, 'utf8'));
    fs.writeFileSync(out.replace(/\.png$/i, '') + '.eval.json', JSON.stringify(v));
  }
  const shot = await s('Page.captureScreenshot', { format: 'png' });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  const errs = logs.filter(l => /^\[(error|console\.error|console\.assert)\]/.test(l));
  console.log(out + (errs.length ? '  (' + errs.length + ' console error' + (errs.length > 1 ? 's' : '') + ', see ' + path.basename(logFile) + ')' : ''));
  finish(0);
})().catch(e => finish(1, String(e && e.stack || e)));
