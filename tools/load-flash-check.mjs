// AFMBP-2877 — no page flashes as it loads. Owner, 12-16: "fix the flash everywhere". As a page loads, Safari runs every
// CSS transition from the UNSTYLED page: on an iPhone the open phone menu showed for a moment and then slid away, and on
// the home and trade pages the words showed and faded out (AFMBP-2876). So a page holds all its transitions until it is
// styled: one line before its stylesheets (#still). Something then has to take it out, or its menus would snap open
// for good: reveal.js on the home and trade pages, the line after it on every other page.
// This proves that:
//   - every page of the site that links a stylesheet with a transition in it holds them before the first stylesheet,
//     and lets go of them (a new page without it fails here). The blog's pages are its builder's, so they are read from
//     tools/blog/lib/templates.mjs, as its next build will write them. Pages with only their own <style> in the head
//     (the legal pages, /start/) are styled before they have a body, so they have nothing to hold;
// and in Chrome, at 390x844 (a phone, touch) and 1440x900, with each page shown unstyled first, the way Safari has it:
//   - no transition runs as the page loads, besides the ones a script starts once the page is styled: the scroll-in's own
//     (parts reveal.js is showing) and the home page's live phones fading in over their drawn pictures;
//   - afterwards nothing holds them any more: the phone menu slides open, and the Trades menu fades in on a computer.
// How a page is shown unstyled first: Chrome draws nothing while a stylesheet is loading, so it never flashes. Here each
// stylesheet waits until the first part of the page is on the screen, and the page's end (its scripts) waits until
// the stylesheets are on it.
// Run: node tools/load-flash-check.mjs [siteRoot]     PAGES=support/index.html runs only that page.
//      NC=bare | NC=late | NC=stuck | NC=held | NC=blog — negative controls on the copy read and served; each must FAIL:
//        bare  = Support doesn't hold its transitions (its menu flashes);
//        late  = About holds them only after its stylesheets;
//        stuck = nothing lets go of them on a help article (its menu would snap open);
//        held  = reveal.js doesn't let go of them on the trade pages;
//        blog  = the blog's builder leaves the line out.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1; every other request is answered locally.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const ONLY = (process.env.PAGES || '').split(',').filter(Boolean);
const VIEWS = [{ name: 'phone 390', w: 390, h: 844, mobile: true }, { name: 'desktop 1440', w: 1440, h: 900, mobile: false }];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain' };
const HOLD = '<style id="still">*,*::before,*::after{transition:none !important}</style>';
const LET_GO = "<script>addEventListener('DOMContentLoaded', function () { var s = document.getElementById('still'); if (s && document.documentElement.offsetWidth >= 0) s.parentNode.removeChild(s); });</script>";
// Negative controls: [file, text, replacement] — each text must be in its file exactly once.
const MUTATE = {
  bare: [['support/index.html', `  ${HOLD}\n  ${LET_GO}\n`, '']],
  late: [['about/index.html', `  ${HOLD}\n`, ''], ['about/index.html', '</head>', `  ${HOLD}\n</head>`]],
  stuck: [['support/hca/disable-ios-spam-blockers/index.html', `  ${LET_GO}\n`, '']],
  held: [['reveal.js', 'still.parentNode.removeChild(still);', ';']],
  blog: [['tools/blog/lib/templates.mjs', '  ${STILL}\n', '']],
};
if (NC) {
  if (!MUTATE[NC]) throw new Error(`unknown NC "${NC}"; one of ${Object.keys(MUTATE).join(', ')}`);
  for (const [f, from] of MUTATE[NC]) {
    const n = readFileSync(join(ROOT, f), 'utf8').split(from).length - 1;
    if (n !== 1) throw new Error(`NC ${NC}: its text is in ${f} ${n} times, want exactly once`);
  }
}
/** A file as this run sees it: the real one, with this run's negative control applied. */
const read = (rel) => {
  let s = readFileSync(join(ROOT, rel), 'utf8');
  for (const [f, from, to] of NC ? MUTATE[NC] : []) if (f === rel) s = s.replace(from, () => to);
  return s;
};

let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log(`  FAIL ${m}`); } };

// 1. The pages: every hand-made one, then two as the blog's next build will write them (its home and its newest post).
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const rel = relative(ROOT, join(dir, e.name));
  if (e.isDirectory()) return /^(?:blog|tools|node_modules|\..*)$/.test(rel) ? [] : walk(join(dir, e.name));
  return e.name.endsWith('.html') ? [rel] : [];
});
const pages = new Map(walk(ROOT).sort().map((f) => [f, read(f)]));
{
  const tmp = mkdtempSync(join(tmpdir(), 'flash-2877-blog-'));
  try {
    for (const rel of ['support/index.html', 'hvac.html', 'tools/blog/lib/chrome.mjs', 'tools/blog/lib/templates.mjs', 'tools/blog/lib/util.mjs']) {
      mkdirSync(dirname(join(tmp, rel)), { recursive: true });
      writeFileSync(join(tmp, rel), read(rel));
    }
    const { readSiteChrome } = await import(pathToFileURL(join(tmp, 'tools/blog/lib/chrome.mjs')).href);
    const { layout } = await import(pathToFileURL(join(tmp, 'tools/blog/lib/templates.mjs')).href);
    const home = readFileSync(join(ROOT, 'blog/index.html'), 'utf8');
    const post = home.match(/<h2 class="article_title h2"><a href="\/(blog\/[a-z0-9-]+)\/">/)[1];
    for (const f of ['blog/index.html', `${post}/index.html`]) {
      const built = readFileSync(join(ROOT, f), 'utf8');
      const from = built.indexOf('<div class="main-wrapper">\n') + '<div class="main-wrapper">\n'.length, to = built.indexOf('\n    </div>\n  </div>\n\n  <footer');
      if (to < from) throw new Error(`couldn't find the content of ${f}`);
      pages.set(f, layout({ chrome: readSiteChrome(tmp), title: 'Blog', description: 'Blog', canonical: `https://www.boltanswering.com/${f.replace('index.html', '')}`, body: built.slice(from, to) }));
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

/** The stylesheets a page links, as paths in the repo. */
const sheets = (page, html) => [...html.matchAll(/<link rel="stylesheet" href="([^"?]+)[^"]*"/g)].filter((m) => !/^https?:/.test(m[1])).map((m) => (m[1].startsWith('/') ? m[1].slice(1) : normalize(join(dirname(page), m[1]))));
const held = [], nothing = [], MOVES = /transition(?:-[a-z]+)?\s*:/;
for (const [page, html] of pages) {
  const linked = sheets(page, html), own = [...html.replace(HOLD, '').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  if (!linked.length || ![...linked.map(read), ...own].some((css) => MOVES.test(css))) { nothing.push(page); continue; }
  held.push(page);
  const head = html.slice(0, html.indexOf('</head>')), at = head.indexOf(HOLD);
  ok(at > 0 && at < head.indexOf('<link rel="stylesheet"'), `${page}: holds its transitions before its first stylesheet (its #still)`);
  const script = /<script src="\/?reveal\.js\?v=\d+"><\/script>/.test(html);
  ok(script !== head.includes(LET_GO) && (script || head.indexOf(LET_GO) > at), `${page}: lets go of them once it is styled, in one place (reveal.js, or the line after #still)`);
}
for (const p of ['index.html', 'hvac.html', 'about/index.html', 'support/index.html', 'blog/index.html']) ok(held.includes(p), `${p} is read, and has transitions to hold (read: ${held.join(', ')})`);

// 2. In Chrome, unstyled first.
const PORT = 20000 + Math.floor(Math.random() * 10000), DBG = 30000 + Math.floor(Math.random() * 10000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let gate = {};
const LIMIT = 5000; // what waits for the page waits this long at most, so a stuck page fails its own order below instead of hanging
const signal = () => { let go; const p = new Promise((r) => { go = r; }); return { p: Promise.race([p, sleep(LIMIT)]), go }; };
const srv = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][/\\])+/, '').replace(/^\//, '');
  const rel = path === '' || path.endsWith('/') ? `${path}index.html` : path;
  if (pages.has(rel)) {
    // The stylesheets wait for the first part of the page to be on the screen, and the page's scripts for them.
    const html = pages.get(rel).replace(/<link rel="stylesheet" (href="[^"]*") ?\/?>/g, '<link rel="stylesheet" $1 media="print" onload="__sheet(this)" />');
    const scripts = html.search(/<script src="\/?pricing\.js/), cut = scripts > 0 ? scripts : html.lastIndexOf('</body>');
    gate = { painted: signal(), styled: signal() };
    const { styled } = gate;
    res.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store' });
    res.write(html.slice(0, cut));
    await styled.p;
    res.end(html.slice(cut));
    return;
  }
  let body;
  try {
    let f = join(ROOT, path);
    if (statSync(f).isDirectory()) f = join(f, 'index.html');
    body = readFileSync(f);
  } catch { res.writeHead(404); res.end(); return; }
  for (const [file, from, to] of NC ? MUTATE[NC] : []) if (path === file) body = Buffer.from(body.toString('utf8').replace(from, () => to));
  if (extname(path) === '.css' && gate.painted) await gate.painted.p;
  res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(PORT, '127.0.0.1');

// In the page: its first paint, its stylesheets one by one, and every transition that runs. It tells this script over
// Chrome's own channel (a binding): a request would wait behind the held stylesheets, as Chrome opens six at a time.
// SCRIPTED: what may move at load, once nothing is held (hero-phone.css and hiw-phone.css have the phones' fades).
const SCRIPTED = '.rv--in,.heroPhone,.hero__media img,.hiwphone__fallback';
const WATCH = `(() => { try { localStorage.setItem('bolt_qa', '1'); } catch (e) {}
  const F = window.__flash = { painted: 0, styled: 0, dcl: 0, want: 0, got: 0, log: [] };
  new PerformanceObserver((l) => { if (!F.painted && l.getEntries().some((e) => e.name === 'first-paint')) { F.painted = performance.now(); __signal('painted'); } }).observe({ type: 'paint', buffered: true });
  window.__sheet = (link) => { link.onload = null; link.media = 'all'; F.want = document.querySelectorAll('link[rel="stylesheet"][href^="/"],link[rel="stylesheet"]:not([href*=":"])').length;
    if (++F.got === F.want) { document.documentElement.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => { F.styled = performance.now(); __signal('styled'); })); } };
  addEventListener('DOMContentLoaded', () => { F.dcl = performance.now(); });
  document.addEventListener('transitionrun', (e) => { const t = e.target, c = typeof t.className === 'string' ? t.className : ''; F.log.push({ who: (c ? '.' + c.trim().split(/\\s+/).join('.') : t.tagName.toLowerCase()) + (e.pseudoElement || ''), what: e.propertyName, own: !document.getElementById('still') && t.matches('${SCRIPTED}') }); }, true);
})();`;

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-2877-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const CORS = [{ name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Access-Control-Allow-Headers', value: '*' }];
  ws.addEventListener('message', (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); return; }
    if (msg.method === 'Runtime.bindingCalled' && gate[msg.params.payload]) { gate[msg.params.payload].go(); return; }
    if (msg.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = msg.params;
    const done = () => {};
    if (new URL(request.url).hostname === '127.0.0.1') return send('Fetch.continueRequest', { requestId }).catch(done);
    if (request.method === 'OPTIONS') return send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: CORS }).catch(done);
    return send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [...CORS, { name: 'Content-Type', value: 'application/json' }], body: Buffer.from('{}').toString('base64') }).catch(done);
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Runtime.addBinding', { name: '__signal' });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: WATCH });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result ? r.result.value : null; };
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'none', buttons: 0, clickCount: 0 });

  for (const page of held.filter((p) => !ONLY.length || ONLY.includes(p))) {
    for (const v of VIEWS) {
      const tag = `${page} @ ${v.name}`;
      await send('Emulation.setDeviceMetricsOverride', { width: v.w, height: v.h, deviceScaleFactor: 1, mobile: v.mobile });
      await send('Emulation.setTouchEmulationEnabled', { enabled: v.mobile, maxTouchPoints: v.mobile ? 5 : 1 });
      if (!v.mobile) await mouse('mouseMoved', 5, v.h - 5);
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${page.replace(/index\.html$/, '')}?bolt_qa=1` });
      for (let i = 0; i < 100; i++) { if ((await ev('!!(window.__flash && __flash.dcl)')) === true) break; await sleep(100); }
      await sleep(1500);
      const f = await ev('({ ...__flash, left: !!document.getElementById("still") })');
      ok(f.painted && f.styled > f.painted && f.dcl > f.styled && f.got === f.want && f.styled < LIMIT - 500, `${tag}: this check's own order: shown unstyled, then styled, then its scripts, none of it by the ${LIMIT / 1000}s limit (${Math.round(f.painted)}, ${Math.round(f.styled)}, ${Math.round(f.dcl)} ms; ${f.got} of ${f.want} stylesheets)`);
      const flash = f.log.filter((x) => !x.own);
      ok(!flash.length, `${tag}: ${flash.length} transitions ran as it loaded: ${[...new Set(flash.map((x) => `${x.who} ${x.what}`))].slice(0, 8).join(', ')}`);
      ok(!f.left, `${tag}: its transitions are still held 1.5s after it loaded`);
      // Let go: the menu moves as it always did.
      if (!pages.get(page).includes('id="navToggle"')) continue;
      if (v.mobile) {
        const run = await ev(`new Promise((done) => { const m = document.getElementById('navMenu'); m.addEventListener('transitionrun', (e) => { if (e.target === m && e.propertyName === 'transform') done(getComputedStyle(m).transitionDuration); }); document.getElementById('navToggle').click(); setTimeout(() => done('none'), 2000); })`);
        ok(run === '0.3s', `${tag}: the phone menu slides open in 0.3s, got ${run}`);
      } else {
        const p = await ev(`(() => { const b = document.querySelector('.nav__dropdown-trigger').getBoundingClientRect(); window.__fade = new Promise((done) => { const m = document.querySelector('.nav__dropdown-menu'); m.addEventListener('transitionrun', (e) => { if (e.target === m && e.propertyName === 'opacity') done(getComputedStyle(m).transitionDuration); }); setTimeout(() => done('none'), 3000); }); return [b.left + b.width / 2, b.top + b.height / 2]; })()`);
        await mouse('mouseMoved', p[0], p[1]);
        const run = await ev('window.__fade');
        ok(run === '0.2s', `${tag}: the Trades menu fades in over 0.2s, got ${run}`);
      }
    }
  }
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(200); try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
console.log(`load-flash-check: ${good} passed, ${bad} failed${NC ? ` (NC=${NC})` : ''}; ${held.length} pages hold their transitions, ${nothing.length} have none to hold (${nothing.join(', ')})`);
process.exit(bad ? 1 : 0);
