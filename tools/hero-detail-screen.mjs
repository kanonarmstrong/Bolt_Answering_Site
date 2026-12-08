// AFMBP-2777 — the home hero phone's Call detail screen (screen 3 of hero-phone.js) follows the app's
// updated design: Figma App file rquTOdqjFp5Q6qMN9U2aTk, node 2210:9643 ("Call Detail Screen, voicemail
// playing"), rebuilt as tools/hero-detail/screen.html with the node's own vectors and the site's Inter.
//
//   node tools/hero-detail-screen.mjs render   writes assets/hero-phone/s3-detail.webp (the screen, 804x1748 = 2x)
//                                              and assets/hero-phone/detail-urgent.svg (the node's Urgent pill)
//   node tools/hero-detail-screen.mjs check    proves the hero shows that screen: the files are what the generator
//                                              draws, hero-phone.js lays the pill where the node has it, the screen
//                                              carries the node's words and no placeholder text, and the running
//                                              phone shows it, pill and all, at desktop and phone sizes
//   NC=old_screen|old_pill_box|lorem|no_bump node tools/hero-detail-screen.mjs check   — negative controls (must FAIL)
//
// Re-render after any change to tools/hero-detail/ (e.g. the owner's words for the summary or the reply).
// OUT=<dir> also saves the phone at the Call detail screen (desktop + phone) as PNGs, for a look.
//
// Headless Chrome; nothing leaves the machine: Chrome resolves no host but 127.0.0.1, and the page's
// requests to any other host are answered locally (Fetch interception), as in tools/hero-first-frame.mjs.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const MODE = process.argv[2] || 'check';
const ROOT = new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const OUT = process.env.OUT || '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
const PORT = 20000 + Math.floor(Math.random() * 10000), DBG = 30000 + Math.floor(Math.random() * 10000);
const ORIGIN = `http://127.0.0.1:${PORT}`;

// The node's boxes, in screen points (get_metadata on 2210:9643).
const PILL = { x: 313.584, y: 131.67, w: 64.474, h: 26.591 };
const OLD_PILL = { x: 310.667, y: 119.333, w: 61, h: 26.333 }; // Website file 2648:1200, before AFMBP-2777
// Every word the node shows, verbatim (its summary and suggested reply are lorem ipsum, so not those).
const NODE_WORDS = ['Report Issue', '10:12am', 'Today', 'Basement Flooding', '123 Main Street, Ste. 600', 'Mia Wright', '(518)483-3820', 'Malone, NY 12953', 'Quick Reply', 'On my way', 'I’ll call you', 'Transcript', '0:28', '2:01'];
const LOREM = /\b(nonummy|euismod|tincidunt|laoreet|volutpat|nostrud|ullamcorper|lobortis|consequat|lorem|ipsum)\b/i;
// The screen before AFMBP-2777, from main at the time (2960d3f): NC=old_screen serves it.
const OLD_COMMIT = '2960d3f';

const MUTATE = {
  // The pill back where the old screen had it. The box check must fail.
  old_pill_box: (f, s) => (f.endsWith('hero-phone.js') ? s.replace(/var urgent = layer\(2, sDetail, \{[^}]*\}, "detail-urgent\.svg"\)/, `var urgent = layer(2, sDetail, { x: ${OLD_PILL.x}, y: ${OLD_PILL.y}, w: ${OLD_PILL.w}, h: ${OLD_PILL.h} }, "detail-urgent.svg")`) : s),
  // The node's placeholder summary. The no-placeholder check must fail.
  lorem: (f, s) => (f.endsWith('screen.html') ? s.replace(/(<p id="summary"[^>]*>)[^<]*/, '$1Nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat.') : s),
  // The screens' cache version not bumped: returning visitors would keep the old picture.
  no_bump: (f, s) => (f.endsWith('hero-phone.js') ? s.replace(/var V = "\?v=\d+"/, 'var V = "?v=3"') : s),
};
if (NC && NC !== 'old_screen' && !MUTATE[NC]) throw new Error(`unknown NC "${NC}"; one of old_screen, ${Object.keys(MUTATE).join(', ')}`);
const oldScreen = NC === 'old_screen' ? execFileSync('git', ['-C', ROOT, 'show', `${OLD_COMMIT}:assets/hero-phone/s3-detail.webp`], { maxBuffer: 1 << 26 }) : null;
const mutated = (f, s) => (NC && MUTATE[NC] ? MUTATE[NC](f, s) : s);

const srv = createServer((req, res) => {
  try {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][/\\])+/, '');
    let f = join(ROOT, p);
    if (statSync(f).isDirectory()) f = join(f, 'index.html');
    let body = readFileSync(f);
    if (oldScreen && f.endsWith('assets/hero-phone/s3-detail.webp')) body = oldScreen;
    if (/\.(html|js)$/.test(f)) body = Buffer.from(mutated(f, body.toString('utf8')));
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(PORT, '127.0.0.1');

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-herodetail-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--window-size=1280,900', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0, passed = 0;
const ok = (c, m) => { console.log(`  ${c ? 'PASS' : 'FAIL'} ${m}`); if (c) passed++; else bad++; };
const near = (a, b, tol) => Math.abs(a - b) <= tol;

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  ws.addEventListener('message', async (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); return; }
    if (msg.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = msg.params; const u = new URL(request.url);
    if (u.hostname === '127.0.0.1') return send('Fetch.continueRequest', { requestId }).catch(() => {});
    const reply = (body, type) => send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Content-Type', value: type }], body: Buffer.from(body).toString('base64') }).catch(() => {});
    if (u.hostname === 'bolt-staging.fly.dev') return reply('{"ok":true}', 'application/json');
    return reply('', 'text/plain'); // Google, Meta, Reddit, Streamable, anything else: nothing leaves
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result ? r.result.value : null; };
  const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { if ((await ev(expr).catch(() => false)) === true) return true; await sleep(100); } return false; };
  const frames = (n = 3) => ev(`new Promise(function(r){var i=${n};(function f(){if(--i<0)return r(1);requestAnimationFrame(f)})()})`);

  // The generator's screen at 2x, as PNG (base64): the base (no pill) or, with pill=1, all of it.
  async function drawScreen(pill) {
    await send('Emulation.setDeviceMetricsOverride', { width: 402, height: 874, deviceScaleFactor: 2, mobile: false });
    const nc = `${Date.now()}${Math.random().toString(36).slice(2, 8)}`; // this load's own mark: never read the page before it
    await send('Page.navigate', { url: `${ORIGIN}/tools/hero-detail/screen.html?pill=${pill ? 1 : 0}&nc=${nc}` });
    if (!(await until(`location.search.indexOf('nc=${nc}') >= 0 && document.readyState === 'complete' && document.body.getAttribute('data-ready') === '1' && Array.from(document.images).every(function(i){return i.complete && i.naturalWidth > 0})`))) throw new Error('generator page did not load');
    await frames(3);
    return (await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 402, height: 874, scale: 1 }, captureBeyondViewport: false })).data;
  }
  // Mean and share of pixels that differ between two images (base64 or URL), decoded in the page.
  const compare = (a, b) => ev(`(async function(){
    function load(s){var im=new Image();im.src=s;return im.decode().then(function(){return im})}
    var A=await load(${JSON.stringify(a)}),B=await load(${JSON.stringify(b)});
    if(A.naturalWidth!==B.naturalWidth||A.naturalHeight!==B.naturalHeight)return {size:false,a:[A.naturalWidth,A.naturalHeight],b:[B.naturalWidth,B.naturalHeight]};
    function px(im){var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,c.width,c.height).data}
    var p=px(A),q=px(B),sum=0,off=0,n=p.length/4;
    for(var i=0;i<p.length;i+=4){var d=Math.max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]));sum+=d;if(d>40)off++}
    return {size:true,w:A.naturalWidth,h:A.naturalHeight,mean:sum/n,offShare:off/n}
  })()`);

  if (MODE === 'render') {
    const png = await drawScreen(false);
    const webp = await ev(`(async function(){var im=new Image();im.src='data:image/png;base64,${png}';await im.decode();var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);return {w:c.width,h:c.height,d:c.toDataURL('image/webp',0.92)}})()`);
    ok(webp.w === 804 && webp.h === 1748, `screen drawn at ${webp.w}x${webp.h} px (402x874 points at 2x)`);
    const ink = await ev(`(async function(){var im=new Image();im.src='data:image/png;base64,${png}';await im.decode();var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var x=c.getContext('2d');x.drawImage(im,0,0);var d=x.getImageData(0,0,c.width,c.height).data,opaque=0,dark=0;for(var i=0;i<d.length;i+=4){if(d[i+3]===255)opaque++;if(d[i+3]===255&&d[i]<80&&d[i+1]<80&&d[i+2]<140)dark++}return {opaque:opaque/(d.length/4),dark:dark/(d.length/4)}})()`);
    ok(ink.opaque > 0.999 && ink.dark > 0.005, `the screen is painted: ${(ink.opaque * 100).toFixed(1)}% opaque, ${(ink.dark * 100).toFixed(2)}% dark ink (text, icons)`);
    const b = Buffer.from(webp.d.split(',')[1], 'base64');
    ok(b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP', 's3-detail.webp is WebP');
    writeFileSync(join(ROOT, 'assets/hero-phone/s3-detail.webp'), b);
    console.log(`    wrote assets/hero-phone/s3-detail.webp (${Math.round(b.length / 1024)} kB)`);
    writeFileSync(join(ROOT, 'assets/hero-phone/detail-urgent.svg'), readFileSync(join(ROOT, 'tools/hero-detail/pill-urgent.svg')));
    console.log('    wrote assets/hero-phone/detail-urgent.svg (the node\'s Urgent pill vector)');
  } else if (MODE === 'pillshot') {
    // OUT=<dir> node tools/hero-detail-screen.mjs pillshot: the whole screen, pill included, to set beside the node's
    // own render. Its own Chrome run: a second capture in the same run came out blank.
    if (!OUT) throw new Error('pillshot needs OUT=<dir>');
    mkdirSync(OUT, { recursive: true });
    const withPill = await drawScreen(true);
    writeFileSync(join(OUT, 'screen-with-pill-2x.png'), Buffer.from(withPill, 'base64'));
    console.log(`    saved ${join(OUT, 'screen-with-pill-2x.png')}`);
  } else {
    // 1. The generator: the node's words, verbatim, and no placeholder text anywhere on the screen.
    console.log('[generator]');
    const html = mutated(join(ROOT, 'tools/hero-detail/screen.html'), readFileSync(join(ROOT, 'tools/hero-detail/screen.html'), 'utf8'));
    const visible = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    for (const w of NODE_WORDS) ok(visible.includes(w), `the screen says "${w}" (the node's words)`);
    ok(!LOREM.test(visible), `no placeholder (lorem ipsum) text on the screen${LOREM.test(visible) ? `: "${visible.match(LOREM)[0]}"` : ''}`);
    ok(/2210:9643/.test(html), 'the generator names its node (App 2210:9643)');

    // 2. The files are what the generator draws now.
    console.log('[files]');
    const fresh = await drawScreen(false);
    const committed = 'data:image/webp;base64,' + (oldScreen || readFileSync(join(ROOT, 'assets/hero-phone/s3-detail.webp'))).toString('base64');
    const cmp = await compare('data:image/png;base64,' + fresh, committed);
    ok(cmp.size && cmp.w === 804 && cmp.h === 1748, `s3-detail.webp is 804x1748 px${cmp.size ? '' : ` (is ${cmp.b.join('x')})`}`);
    ok(cmp.size && cmp.mean < 1.5 && cmp.offShare < 0.002, `s3-detail.webp is the generator's screen (mean difference ${cmp.size ? cmp.mean.toFixed(2) : '-'}, ${cmp.size ? (cmp.offShare * 100).toFixed(2) : '-'}% of pixels off)`);
    ok(readFileSync(join(ROOT, 'assets/hero-phone/detail-urgent.svg')).equals(readFileSync(join(ROOT, 'tools/hero-detail/pill-urgent.svg'))), 'detail-urgent.svg is the node\'s Urgent pill');

    // 3. hero-phone.js lays them where the node does, under a new cache version.
    console.log('[hero-phone.js]');
    const js = mutated(join(ROOT, 'hero-phone.js'), readFileSync(join(ROOT, 'hero-phone.js'), 'utf8'));
    const m = js.match(/var urgent = layer\(2, sDetail, \{ x: ([\d.]+), y: ([\d.]+), w: ([\d.]+), h: ([\d.]+) \}, "detail-urgent\.svg"\)/);
    ok(!!m, 'the Urgent layer is the node\'s vector (detail-urgent.svg)');
    if (m) ok(near(+m[1], PILL.x, 0.01) && near(+m[2], PILL.y, 0.01) && near(+m[3], PILL.w, 0.01) && near(+m[4], PILL.h, 0.01), `the Urgent pill sits where the node has it (${m.slice(1).join(', ')}; node ${PILL.x}, ${PILL.y}, ${PILL.w}, ${PILL.h})`);
    ok(/slide\(2, "s3-detail\.webp"\)/.test(js), 'screen 3 is s3-detail.webp');
    const v = js.match(/var V = "\?v=(\d+)"/);
    ok(!!v && +v[1] >= 4, `the screens' cache version moved past v=3 (v=${v ? v[1] : '?'}), so returning visitors fetch the new screen`);
    const idx = readFileSync(join(ROOT, 'index.html'), 'utf8');
    const loads = [...idx.matchAll(/hero-phone\.js\?v=(\d+)/g)].map((x) => +x[1]);
    ok(loads.length === 2 && loads.every((n) => n >= 9), `index.html loads hero-phone.js?v=9 or later (${loads.join(', ')})`);

    // 4. The running phone shows it, at desktop and phone sizes.
    for (const [name, vp] of [['desktop', { width: 1440, height: 900, dpr: 1, mobile: false }], ['phone', { width: 390, height: 844, dpr: 3, mobile: true }]]) {
      console.log(`[hero ${name} ${vp.width}x${vp.height}]`);
      await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: vp.dpr, mobile: vp.mobile });
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
      const nc = `${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
      await send('Page.navigate', { url: `${ORIGIN}/?heroqa=1&bolt_qa=1&bolt_optout=1&nc=${nc}` });
      const up = await until(`location.search.indexOf('nc=${nc}') >= 0 && !!document.querySelector('.hero__media.hero__media--3d') && !!window.__heroPhoneQA && window.__heroPhoneQA.ready()[2] === true`, 30000);
      ok(up, 'the 3D phone took over and the Call detail screen loaded');
      if (!up) continue;
      // Screen 3's hold: 2 segments in, 1.75s into its 2s dwell (its 1s animation is done).
      const SEG = 2.45, HOLD = 2 * SEG + 1.75;
      await ev(`window.__heroPhoneQA.seek(${HOLD}), 1`); await frames(4); await sleep(150);
      const st = await ev(`(function(){
        var slides=[].slice.call(document.querySelectorAll('.heroPhone__screen .hp-slide'));
        var shown=slides.filter(function(s){return getComputedStyle(s).display!=='none'});
        var d=slides[2], u=d&&d.querySelector('.hp-layer'), cs=u&&getComputedStyle(u);
        return {shown:shown.map(function(s){return slides.indexOf(s)}), bg:d?d.style.backgroundImage:'', pill:u?{bg:u.style.backgroundImage,x:parseFloat(u.style.left),y:parseFloat(u.style.top),w:parseFloat(u.style.width),h:parseFloat(u.style.height),t:cs.transform,o:+cs.opacity}:null}
      })()`);
      ok(st.shown.length === 1 && st.shown[0] === 2, `only the Call detail screen shows at its hold (screens shown: ${st.shown.join(', ')})`);
      ok(/assets\/hero-phone\/s3-detail\.webp\?v=([4-9]|\d\d)/.test(st.bg), `the screen is the new s3-detail.webp (${st.bg})`);
      ok(!!st.pill && /detail-urgent\.svg\?v=/.test(st.pill.bg) && near(st.pill.x, PILL.x, 0.01) && near(st.pill.y, PILL.y, 0.01) && near(st.pill.w, PILL.w, 0.01) && near(st.pill.h, PILL.h, 0.01), `the Urgent pill is laid at the node's box (${st.pill ? [st.pill.x, st.pill.y, st.pill.w, st.pill.h].join(', ') : 'none'})`);
      ok(!!st.pill && st.pill.o === 1 && /^matrix\(1, 0, 0, 1, 0, 0\)$|^none$/.test(st.pill.t), `the pill has popped in and settled at its hold (opacity ${st.pill && st.pill.o}, ${st.pill && st.pill.t})`);
      // Mid-animation the pill is popping: proof the animation still runs on the new layer.
      await ev(`window.__heroPhoneQA.seek(${2 * SEG + 0.5 + 0.2}), 1`); await frames(2);
      const mid = await ev(`getComputedStyle(document.querySelectorAll('.heroPhone__screen .hp-slide')[2].querySelector('.hp-layer')).transform`);
      ok(mid !== 'none' && !/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(mid), `the pill pops in (0.2s into the screen's animation: ${mid})`);
      if (OUT) {
        await ev(`window.__heroPhoneQA.seek(${HOLD}), 1`); await frames(4); await sleep(150);
        const r = await ev(`(function(){var r=document.querySelector('.heroPhone').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height}})()`);
        const shot = (await send('Page.captureScreenshot', { format: 'png', clip: { ...r, scale: 1 }, captureBeyondViewport: true })).data;
        mkdirSync(OUT, { recursive: true });
        writeFileSync(join(OUT, `hero-detail-${name}.png`), Buffer.from(shot, 'base64'));
        console.log(`    saved ${join(OUT, `hero-detail-${name}.png`)}`);
      }
    }
  }
} catch (e) {
  console.log(`  FAIL ${e.message}`); bad++;
} finally {
  try { chrome.kill('SIGKILL'); } catch {}
  srv.close();
  await sleep(300);
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
console.log(`\n${passed} passed, ${bad} failed${NC ? ` (NC=${NC})` : ''}`);
process.exit(bad ? 1 : 0);
