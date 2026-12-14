// AFMBP-2741 — the home hero phone's frame (the metal edge plus the black border around the screen) is half as thick
// as the shared phone look's, and the app screens still meet the frame: no gap anywhere around the screen.
//
//   node tools/hero-phone-frame-check.mjs                     desktop (1280 wide, 2x) and phone (390 wide, 3x)
//   NC=full_frame|gap node tools/hero-phone-frame-check.mjs   negative controls on the SERVED hero-phone.js; each must FAIL
//
// How it measures. At each size the hero is rendered twice, both times with only the phone showing, the phone's display
// surface (under the screens) painted pure green and the screen DOM painted solid magenta (its content hidden):
//   1. the hero as served;
//   2. the same page with the shared look's frame put back: the reference, i.e. the frame before AFMBP-2741.
// - No gap: the green display surface doesn't show (20 pixels at most, for edge smoothing; a 1 px gap along one edge
//   is over a thousand). The display surface is exactly the hole in the frame, so green anywhere means the screens stop
//   short of the frame there (an edge or a corner).
// - Half as thick: along 41 lines across each long side and 21 across each end, the distance from the screen's edge to
//   the phone's outline; hero / reference must be 0.43-0.57 on every side.
//
// Sealed like tools/hero-first-frame.mjs: Chrome resolves no host but 127.0.0.1, and the page's requests to any other
// host (Google, Meta, Streamable, Bolt's API) are answered locally. Captures are saved to the OS temp dir.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
const PORT = 20000 + Math.floor(Math.random() * 10000), DBG = 30000 + Math.floor(Math.random() * 10000);
const ORIGIN = `http://127.0.0.1:${PORT}`;

// Instrumentation, inserted just before the body is sized (so a frame put back also resizes the body, as it did).
const SIZE_LINE = '    CFG.faceAspect = faceAspectForScreen(CFG, CFG.screenAspect)';
const PAINT = 'screenColor: "#00ff00", screenSheen: 0';
const RENDERS = {
  hero: `    Object.assign(CFG, { ${PAINT} })\n`,
  reference: `    Object.assign(CFG, { bevelPercent: PHONE_LOOK.bevelPercent, bezelPercent: PHONE_LOOK.bezelPercent, ${PAINT} })\n`,
};
// Negative controls: [find, replace] on the served hero-phone.js. A control that doesn't land exits 2.
const MUTATE = {
  // The frame as thick as before: the hero equals the reference.
  full_frame: ['        bevelPercent: PHONE_LOOK.bevelPercent / 2,\n        bezelPercent: PHONE_LOOK.bezelPercent / 2,\n', ''],
  // The screens 1% short of the display on every side: a gap between them and the frame.
  gap: ['        screen.style.transform = quadMatrix3d(SCREEN_W, SCREEN_H, q)',
    '        var gx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, gy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4\n' +
    '        q = q.map(function (p) { return [gx + (p[0] - gx) * 0.99, gy + (p[1] - gy) * 0.99] })\n' +
    '        screen.style.transform = quadMatrix3d(SCREEN_W, SCREEN_H, q)'],
};
if (NC && !MUTATE[NC]) throw new Error(`unknown NC "${NC}"; one of ${Object.keys(MUTATE).join(', ')}`);
{
  const src = readFileSync(join(ROOT, 'hero-phone.js'), 'utf8');
  if (!src.includes(SIZE_LINE)) { console.log(`hero-phone.js no longer has the line this check hooks into:\n${SIZE_LINE}`); process.exit(2); }
  if (NC && !src.includes(MUTATE[NC][0])) { console.log(`negative control ${NC} did not land (its text is gone from hero-phone.js)`); process.exit(2); }
}

let render = 'hero';
const srv = createServer((req, res) => {
  try {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][/\\])+/, '');
    let f = join(ROOT, p);
    if (statSync(f).isDirectory()) f = join(f, 'index.html');
    let body = readFileSync(f);
    if (p === '/hero-phone.js') {
      let s = body.toString('utf8');
      if (NC) s = s.replace(MUTATE[NC][0], MUTATE[NC][1]);
      body = Buffer.from(s.replace(SIZE_LINE, RENDERS[render] + SIZE_LINE));
    }
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(PORT, '127.0.0.1');

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-heroframe-width-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--window-size=1280,900', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
const ok = (c, m) => { console.log(`  ${c ? 'PASS' : 'FAIL'} ${m}`); if (!c) bad++; };

// Runs in the page on the captured PNG (window.__shot). Magenta = the screens, alpha = the phone's outline.
const MEASURE = `(async function (dpr) {
  var im = new Image(); im.src = 'data:image/png;base64,' + window.__shot; await im.decode();
  var W = im.naturalWidth, H = im.naturalHeight, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0); var D = cx.getImageData(0, 0, W, H).data;
  function magenta(o) { return D[o + 3] > 200 && D[o] > 200 && D[o + 2] > 200 && D[o + 1] < 90 }
  // The display surface renders lit, about rgb(0,124,0): count every pixel where green clearly leads.
  var n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, shows = 0;
  for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
    var o = (j * W + i) * 4, r = D[o], g = D[o + 1], b = D[o + 2], a = D[o + 3];
    if (magenta(o)) { n++; sx += i; sy += j; sxx += i * i; syy += j * j; sxy += i * j }
    if (a > 100 && g - Math.max(r, b) > 60) shows++;
  }
  if (!n) return { error: 'no screen found in the capture' };
  // The screen's long axis (u) and short axis (v), from its moments; the phone stands tilted in the hero.
  var mx = sx / n, my = sy / n, cxx = sxx / n - mx * mx, cyy = syy / n - my * my, cxy = sxy / n - mx * my;
  var th = 0.5 * Math.atan2(2 * cxy, cxx - cyy), ux = Math.cos(th), uy = Math.sin(th);
  if (uy < 0) { ux = -ux; uy = -uy }
  var vx = -uy, vy = ux, e = { u0: 1e9, u1: -1e9, v0: 1e9, v1: -1e9 }, s = { u0: 1e9, u1: -1e9, v0: 1e9, v1: -1e9 };
  for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
    var o = (j * W + i) * 4, pu = (i - mx) * ux + (j - my) * uy, pv = (i - mx) * vx + (j - my) * vy;
    if (magenta(o)) { e.u0 = Math.min(e.u0, pu); e.u1 = Math.max(e.u1, pu); e.v0 = Math.min(e.v0, pv); e.v1 = Math.max(e.v1, pv) }
    if (D[o + 3] > 128) { s.u0 = Math.min(s.u0, pu); s.u1 = Math.max(s.u1, pu); s.v0 = Math.min(s.v0, pv); s.v1 = Math.max(s.v1, pv) }
  }
  function at(i, j, k) { return i < 0 || j < 0 || i >= W || j >= H ? 0 : D[(j * W + i) * 4 + k] }
  function sample(X, Y, k) {
    var i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j;
    return at(i, j, k) * (1 - fx) * (1 - fy) + at(i + 1, j, k) * fx * (1 - fy) + at(i, j + 1, k) * (1 - fx) * fy + at(i + 1, j + 1, k) * fx * fy;
  }
  // From inside the screen outward: where it stops being magenta, then where the phone ends (CSS px between them).
  function frame(X, Y, dx, dy) {
    var left = null;
    for (var t = 0; t < 6000; t += 0.25) {
      var x = X + dx * t, y = Y + dy * t;
      if (left === null) { if ((sample(x, y, 0) + sample(x, y, 2)) / 2 - sample(x, y, 1) < 128) left = t }
      else if (sample(x, y, 3) < 128) return (t - left) / dpr;
    }
    return null;
  }
  function median(a) { a = a.filter(function (v) { return v != null }).sort(function (p, q) { return p - q }); return a.length ? a[a.length >> 1] : null }
  function name(dx, dy) { return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'bottom' : 'top') }
  var out = {}, L = e.u1 - e.u0, Wd = e.v1 - e.v0;
  [[vx, vy], [-vx, -vy]].forEach(function (d) { var a = []; for (var k = 0; k <= 40; k++) { var t = e.u0 + L * (0.2 + 0.6 * k / 40); a.push(frame(mx + ux * t, my + uy * t, d[0], d[1])) } out[name(d[0], d[1])] = median(a) });
  [[ux, uy], [-ux, -uy]].forEach(function (d) { var a = []; for (var k = 0; k <= 20; k++) { var t = e.v0 + Wd * (0.2 + 0.6 * k / 20); a.push(frame(mx + vx * t, my + vy * t, d[0], d[1])) } out[name(d[0], d[1])] = median(a) });
  return { frame: out, shows: shows,
    screen: { long: L / dpr, short: Wd / dpr }, phone: { long: (s.u1 - s.u0) / dpr, short: (s.v1 - s.v0) / dpr } };
})`;

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  ws.addEventListener('message', (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); return; }
    if (msg.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = msg.params;
    if (new URL(request.url).hostname === '127.0.0.1') return send('Fetch.continueRequest', { requestId }).catch(() => {});
    send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Content-Type', value: 'text/plain' }], body: '' }).catch(() => {});
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result ? r.result.value : null; };
  const until = async (expr, ms = 25000) => { const end = Date.now() + ms; while (Date.now() < end) { if ((await ev(expr).catch(() => false)) === true) return true; await sleep(100); } return false; };
  const frames = (n = 3) => ev(`new Promise(function(r){var i=${n};(function f(){if(--i<0)return r(1);requestAnimationFrame(f)})()})`);
  const HIDE = 'html,body{background:transparent!important}body *{visibility:hidden!important}.hero__media,.hero__media *{visibility:visible!important}' +
    '.hero__media img{opacity:0!important;transition:none!important}.heroPhone{filter:none!important;transition:none!important}.hero__bg{display:none!important}' +
    '.heroPhone__screen *{visibility:hidden!important}.heroPhone__screen{background:#ff00ff!important}';

  async function capture(which, vname, view) {
    render = which;
    await send('Emulation.setDeviceMetricsOverride', { width: view.width, height: view.height, deviceScaleFactor: view.dpr, mobile: !!view.mobile });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    await send('Page.navigate', { url: `${ORIGIN}/?heroqa=1&bolt_qa=1&bolt_optout=1&nc=${Date.now()}` });
    // (AFMBP-2846: the phone shows after the hero's title, reveal.js; captured once it has.)
    if (!(await until("!!document.querySelector('.hero__media.hero__media--3d') && !!window.__heroPhoneQA && window.__heroPhoneQA.ready()[0] === true && getComputedStyle(document.querySelector('.hero__media')).opacity === '1'"))) return null;
    await ev(`(function(){document.querySelector('.hero__media').scrollIntoView({block:'center'});var s=document.createElement('style');s.textContent=${JSON.stringify(HIDE)};document.head.appendChild(s);return 1})()`);
    await ev('window.__heroPhoneQA.seek(0), 1');
    await frames(4); await sleep(250); await frames(2);
    const r = await ev("(function(){var r=document.querySelector('.heroPhone').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height}})()");
    const png = (await send('Page.captureScreenshot', { format: 'png', clip: { ...r, scale: 1 }, captureBeyondViewport: false })).data;
    writeFileSync(join(tmpdir(), `hero-frame-check-${vname}-${which}.png`), Buffer.from(png, 'base64'));
    await ev(`window.__shot=${JSON.stringify(png)}, 1`);
    return ev(`${MEASURE}(${view.dpr})`);
  }

  const VIEWS = { desktop: { width: 1280, height: 900, dpr: 2 }, phone: { width: 390, height: 844, dpr: 3, mobile: true } };
  const px = (v) => (v == null ? '?' : v.toFixed(2));
  for (const [vname, view] of Object.entries(VIEWS)) {
    console.log(`[${vname}] ${view.width} CSS px wide at ${view.dpr}x${NC ? ` (negative control: ${NC})` : ''}`);
    const hero = await capture('hero', vname, view);
    const ref = await capture('reference', vname, view);
    ok(!!hero && !hero.error && !!ref && !ref.error, `3D phone took over and its screen was found (hero ${hero?.error || 'ok'}, reference ${ref?.error || 'ok'})`);
    if (!hero || hero.error || !ref || ref.error) continue;
    ok(hero.shows <= 20, `no gap between the screens and the frame: ${hero.shows} pixels of the display surface show (limit 20; before AFMBP-2741: ${ref.shows})`);
    for (const side of ['left', 'right', 'top', 'bottom']) {
      const a = hero.frame[side], b = ref.frame[side], q = a != null && b ? a / b : null;
      ok(q != null && q >= 0.43 && q <= 0.57, `${side} frame ${px(a)} px, before ${px(b)} px: ${q == null ? '?' : Math.round(q * 100)}% (limits 43-57%)`);
    }
    console.log(`    phone ${hero.phone.short.toFixed(1)} x ${hero.phone.long.toFixed(1)} px (before ${ref.phone.short.toFixed(1)} x ${ref.phone.long.toFixed(1)}); screen ${hero.screen.short.toFixed(1)} x ${hero.screen.long.toFixed(1)} px (before ${ref.screen.short.toFixed(1)} x ${ref.screen.long.toFixed(1)})`);
  }
  console.log(`  (captures saved to ${tmpdir()}/hero-frame-check-*.png)`);
  console.log(bad ? `\n${bad} FAILED${NC ? ` (negative control: ${NC})` : ''}` : `\nALL PASS${NC ? ` — negative control ${NC} did NOT bite` : ''}`);
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300); rmSync(PROFILE, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
