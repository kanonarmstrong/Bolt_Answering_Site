// AFMBP-2327 — the owner's type + button pass, site-wide: on the home page, the five trade pages and
// the support page, at 1920x1080, 1440x900, 1024x768, 800x900 and 390x844:
//   - every trial button, reading "Start your free trial" (AFMBP-2548; before that "Start now", AFMBP-2537, and "Get started now", AFMBP-2482), (.btn--yellow: the header's, the pricing section's and,
//     on phones, the floating one) is the size of the page's "Talk to your new assistant" button
//     (.btn--blue; on a page without one, the home page's at the same width): the same width and
//     height, never wider (owner: "do not widen the buttons"), with its label 15% larger than the
//     Talk button's (AFMBP-2482; the floating one stays bold);
//   - the pricing line ("Our pros say it pays for itself…") is the hero line's gray, #839393 (AFMBP-2831; #180A53 before);
//   - home page: the band's subtitle ("See why pros hire our assistants…") is the pricing line's size;
//   - the header's trial button stays inside the header bar and the window; on phones the floating one
//     shows wherever the page has it (the support pages don't);
//   - AFMBP-2838 (owner, 12-11): every "Talk to your new assistant" button's words are bold (Inter 700), 22px from each
//     of its edges (within 0.6px: the button widens with them); the trial buttons keep their weight (500; the floating
//     one 700) and the Talk button's size;
//   - AFMBP-2837 (owner, 12-11): on phones the floating one's right edge is the Menu button's (within 0.5px), at 320, 390,
//     430, 630 and 768 wide;
//   - AFMBP-2907 (owner, 12-20: "keep it floating at the bottom ... across all pages where the button is today, including the
//     blog ... remain stationary / no longer slide up and down the screen"): on every page with it (the home page, the trade
//     pages, About, the blog's home, a post) the floating one stands 51px above the bottom of the screen from the first frame
//     it shows, and doesn't move by half a pixel in any frame while the page scrolls down and back up. The same holds under the
//     iPhone rule (drawn here by making its @supports true), which hangs it from the page's top edge at the height the screen
//     has with Safari's bar at its full size (svh): the bar shrinks and grows as the page scrolls, and what hangs from the
//     bottom edge rides along;
//   - on phones the floating one hides (can't be seen or tapped) while the pricing section's trial button
//     is on screen, even just its top edge, and is back once the page scrolls away from it (AFMBP-2348).
// Run: node tools/type-buttons-check.mjs [siteRoot]
//      NC=oldtrial | NC=nominwidth | NC=bandsub | NC=navysub | NC=nohide | NC=stuck | NC=oldlabel | NC=samefont | NC=widened |
//      NC=talkthin | NC=talkpad | NC=floatold | NC=floattop | NC=floatslide | NC=floatscroll | NC=floatiphone |
//      NC=floatblog — negative controls on
//      the SERVED copy; each must FAIL.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1; every other request is answered locally.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const PAGES = ['/', '/hvac.html', '/electrical.html', '/general-contractor.html', '/handyman.html', '/plumbing.html', '/support/'];
const SIZES = [[1920, 1080], [1440, 900], [1024, 768], [800, 900], [390, 844]];
const NAVY = 'rgb(24, 10, 83)';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
// Negative controls: [served file, text, replacement].
const MUTATE = {
  // The trial buttons back at their old 30px.
  oldtrial: ['styles.css', 'padding:0 22px;height:49px;min-width:calc(12.7em / 1.15 + 44px);box-shadow', 'padding:0 20px;height:30px;box-shadow'],
  // The trial buttons without the Talk button's width: their own label is narrower.
  nominwidth: ['styles.css', 'height:49px;min-width:calc(12.7em / 1.15 + 44px);box-shadow', 'height:49px;box-shadow'],
  // AFMBP-2482: the label back at the Talk button's size.
  samefont: ['styles.css', 'font-size:clamp(17.25px,1.61vw,18.4px);', 'font-size:clamp(15px,1.4vw,16px);'],
  // The bigger label widens the buttons (the minimum width still in the larger em).
  widened: ['styles.css', 'min-width:calc(12.7em / 1.15 + 44px)', 'min-width:calc(12.7em + 44px)'],
  // The band subtitle back at its old size.
  bandsub: ['styles.css', 'font-size:clamp(17px,1.35vw,25px);line-height:1.4;max-width:660px', 'font-size:clamp(16px,1.1vw,20px);line-height:1.4;max-width:660px'],
  // The pricing line back in navy (AFMBP-2831: the hero line's gray now).
  navysub: ['styles.css', '  color: var(--gray); /* "Our pros say', '  color: var(--navy); /* "Our pros say'],
  // AFMBP-2838: the Talk button's words back at weight 500.
  talkthin: ['styles.css', 'font-size:clamp(15px,1.4vw,16px);font-weight:700;\n  padding:0 22px;height:49px;', 'font-size:clamp(15px,1.4vw,16px);font-weight:700;\n  padding:0 22px;height:49px;font-weight:500;'],
  // AFMBP-2838: the Talk button a fixed width: its bold words crowd its edges.
  talkpad: ['styles.css', 'font-size:clamp(15px,1.4vw,16px);font-weight:700;\n  padding:0 22px;height:49px;', 'font-size:clamp(15px,1.4vw,16px);font-weight:700;\n  padding:0 22px;height:49px;width:220px;'],
  // AFMBP-2837: the floating button back 16px from the screen's right edge.
  floatold: ['styles.css', 'position:fixed;right:var(--pad);z-index:200;', 'position:fixed;right:16px;z-index:200;'],
  // AFMBP-2907: the floating button under the header again; climbing there at the top of a page (its old slide, by its
  // scroll position); left behind as the page scrolls; on iPhones riding Safari's bar (dvh); the blog with a rule of its own.
  floattop: ['styles.css', '    bottom:51px;\n', '    top:86px;\n'],
  floatslide: ['script.js', "  var cta = document.querySelector('.floating-cta');\n  var priced", "  var cta = document.querySelector('.floating-cta');\n  if (cta) { var go = function () { cta.style.transition = 'bottom .5s'; cta.style.bottom = scrollY > 24 ? '51px' : 'calc(100vh - 135px)'; }; go(); addEventListener('scroll', go); }\n  var priced"],
  floatscroll: ['styles.css', 'position:fixed;right:var(--pad);z-index:200;', 'position:absolute;right:var(--pad);z-index:200;'],
  floatiphone: ['styles.css', 'top:calc(100svh - 100px)', 'top:calc(100dvh - 100px)'],
  floatblog: ['blog/assets/css/blog.css', '/* Skip link sits before the site header', '@media (max-width: 768px) { body.blog-page .floating-cta { top: calc(100dvh - 100px); } }\n/* Skip link sits before the site header'],
  // The floating button no longer hides at the pricing section (before AFMBP-2348).
  nohide: ['script.js', "cta.classList.toggle('cta-hide', es[es.length - 1].isIntersecting);", 'void es;'],
  // The floating button hides and never comes back.
  stuck: ['script.js', "cta.classList.toggle('cta-hide', es[es.length - 1].isIntersecting);", "cta.classList.add('cta-hide');"],
  // AFMBP-2548: the home page's floating button keeps the old label.
  oldlabel: ['index.html', 'class="btn btn--yellow floating-cta">Start your free trial</a>', 'class="btn btn--yellow floating-cta">Start now</a>'],
};
if (NC) {
  if (!MUTATE[NC]) throw new Error(`unknown NC "${NC}"; one of ${Object.keys(MUTATE).join(', ')}`);
  if (!readFileSync(join(ROOT, MUTATE[NC][0]), 'utf8').includes(MUTATE[NC][1])) throw new Error(`NC ${NC}: its text is no longer in ${MUTATE[NC][0]}`);
}

// AFMBP-2907: the iPhone rule's condition, true in no Chrome; asIphone serves styles.css with it true.
const IPHONE = '(-webkit-touch-callout:none)';
let asIphone = false;

const PORT = 20000 + Math.floor(Math.random() * 10000), DBG = 30000 + Math.floor(Math.random() * 10000);
const srv = createServer((req, res) => {
  let f, body;
  try {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][/\\])+/, '');
    f = join(ROOT, p);
    if (statSync(f).isDirectory()) f = join(f, 'index.html');
    body = readFileSync(f);
  } catch { res.writeHead(404); res.end(); return; }
  if (NC && f.endsWith(MUTATE[NC][0])) body = Buffer.from(body.toString('utf8').replace(MUTATE[NC][1], MUTATE[NC][2]));
  if (asIphone && f === join(ROOT, 'styles.css')) body = Buffer.from(body.toString('utf8').split(IPHONE).join('(display:block)'));
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(PORT, '127.0.0.1');

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-2327-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--use-angle=metal', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log(`  FAIL ${m}`); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;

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
    if (msg.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = msg.params;
    // A request the page abandons (it navigates on) can't be answered any more; that must not take the run down.
    const done = () => {};
    if (new URL(request.url).hostname === '127.0.0.1') return send('Fetch.continueRequest', { requestId }).catch(done);
    if (request.method === 'OPTIONS') return send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: CORS }).catch(done);
    return send('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [...CORS, { name: 'Content-Type', value: 'application/json' }], body: Buffer.from('{}').toString('base64') }).catch(done);
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('bolt_qa','1')}catch(e){}" });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result ? r.result.value : null; };
  const STATE = `(() => {
    const shown = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const box = (e) => { const b = e.getBoundingClientRect(), c = getComputedStyle(e), g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect();
      return { cls: e.className, text: e.textContent.replace(/\\s+/g, ' ').trim(), w: b.width, h: b.height, top: b.top, bottom: b.bottom, right: b.right, fs: parseFloat(c.fontSize), fw: c.fontWeight, padL: t.left - b.left, padR: b.right - t.right }; };
    const trial = [...document.querySelectorAll('a.btn--yellow')].filter(shown).map(box);
    const talk = [...document.querySelectorAll('a.btn--blue')].filter(shown).map(box);
    const nav = document.querySelector('.nav'), nb = nav && nav.getBoundingClientRect();
    const pr = [...document.querySelectorAll('.section__sub')].find((p) => /pays for itself/.test(p.textContent));
    const sub = document.querySelector('.band__sub');
    const menu = document.querySelector('.nav__toggle'), mb = menu && menu.getBoundingClientRect();
    return { trial, talk, nav: nb && { top: nb.top, bottom: nb.bottom }, vw: innerWidth, hasFloat: !!document.querySelector('.floating-cta'), menuR: mb && mb.width > 0 ? mb.right : null,
      pricing: pr && { color: getComputedStyle(pr).color, fs: parseFloat(getComputedStyle(pr).fontSize) },
      bandSub: sub && { fs: parseFloat(getComputedStyle(sub).fontSize) } };
  })()`;
  const home = {}; // the home page's Talk button per width, for pages without one
  for (const page of PAGES) {
    for (const [w, h] of SIZES) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 768 });
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${page}?bolt_qa=1` });
      for (let i = 0; i < 100; i++) { if ((await ev("document.readyState === 'complete'")) === true) break; await sleep(100); }
      await ev('document.fonts.ready.then(() => true)');
      const S = await ev(STATE);
      const ref = S.talk[0] || home[w];
      if (page === '/' && S.talk[0]) home[w] = S.talk[0];
      const where = `${page} ${w}`;
      ok(ref, `${where}: no "Talk to your new assistant" button to compare with`);
      // (The support pages have only the header's trial button, which phones hide, and no floating one.)
      ok((S.trial.length >= 1 || (w <= 768 && !S.hasFloat)) && S.trial.every((b) => b.text.trim() === 'Start your free trial'), `${where}: ${S.trial.length} trial buttons shown (${S.trial.map((b) => b.text).join(' | ')})`);
      if (w > 768) ok(S.trial.some((b) => /nav__cta/.test(b.cls)), `${where}: the header's trial button isn't shown`);
      else if (S.hasFloat) ok(S.trial.some((b) => /floating-cta/.test(b.cls)), `${where}: the floating trial button isn't shown on a phone`);
      if (ref) for (const b of S.trial) {
        const which = /nav__cta/.test(b.cls) ? 'header' : /floating-cta/.test(b.cls) ? 'floating' : 'pricing';
        ok(near(b.w, ref.w, 0.6) && near(b.h, ref.h, 0.6) && near(b.fs, ref.fs * 1.15, 0.05) && (which === 'floating' ? b.fw === '700' : b.fw === '500'),
          `${where}: the ${which} trial button is ${b.w.toFixed(1)}x${b.h.toFixed(1)} at ${b.fs}px weight ${b.fw}; "Talk to your new assistant" is ${ref.w.toFixed(1)}x${ref.h.toFixed(1)} at ${ref.fs}px weight ${ref.fw}`);
      }
      // AFMBP-2838: the Talk buttons' words bold, 22px from each edge.
      for (const t of S.talk) ok(t.fw === '700' && near(t.padL, 22, 0.6) && near(t.padR, 22, 0.6), `${where}: "${t.text}" in weight ${t.fw} (want 700), its words ${t.padL.toFixed(1)}px / ${t.padR.toFixed(1)}px from the button's left / right edges (want 22 each)`);
      // AFMBP-2837: on phones the floating button's right edge is the Menu button's.
      const fl = S.trial.find((b) => /floating-cta/.test(b.cls));
      if (w <= 768 && fl) ok(S.menuR != null && near(fl.right, S.menuR, 0.5), `${where}: the floating trial button's right edge ${fl.right.toFixed(1)} (want the Menu button's, ${S.menuR != null ? S.menuR.toFixed(1) : 'none'})`);
      // The header's trial button stays inside the header bar and the window.
      const navCta = S.trial.find((b) => /nav__cta/.test(b.cls));
      if (navCta && S.nav) ok(navCta.top >= S.nav.top - 0.5 && navCta.bottom <= S.nav.bottom + 0.5 && navCta.right <= S.vw + 0.5, `${where}: the header's trial button spans y ${navCta.top.toFixed(1)}-${navCta.bottom.toFixed(1)}, right ${navCta.right.toFixed(1)}; the header bar is ${S.nav.top.toFixed(1)}-${S.nav.bottom.toFixed(1)} in a ${S.vw}px window`);
      if (page !== '/support/') ok(S.pricing && S.pricing.color === 'rgb(131, 147, 147)', `${where}: the pricing line ("Our pros say it pays for itself…") is ${S.pricing ? S.pricing.color : 'missing'}, want the hero line's gray #839393 (AFMBP-2831)`);
      if (page === '/') ok(S.bandSub && S.pricing && near(S.bandSub.fs, S.pricing.fs, 0.05), `${where}: the band subtitle is ${S.bandSub ? S.bandSub.fs : '?'}px, the pricing line ${S.pricing ? S.pricing.fs : '?'}px — want the same`);
      // AFMBP-2348: on phones the floating button gets out of the way of the pricing section's own trial
      // button: hidden and untappable while any of it is on screen, back once the page scrolls away.
      if (w <= 768 && S.hasFloat) {
        const FLOAT = `(() => {
          const f = document.querySelector('.floating-cta'), c = getComputedStyle(f), b = f.getBoundingClientRect();
          const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          const p = document.querySelector('#pricing a.btn--yellow'), pb = p && p.getBoundingClientRect();
          return { vis: c.visibility, op: parseFloat(c.opacity), onTop: !!hit && f.contains(hit), pOn: !!pb && pb.bottom > 0 && pb.top < innerHeight };
        })()`;
        const at = async (js) => { await ev(`(() => { ${js}; return true; })()`); await sleep(700); return ev(FLOAT); };
        const mid = await at("document.querySelector('#pricing a.btn--yellow').scrollIntoView({ block: 'center', behavior: 'instant' })");
        ok(mid.pOn && mid.vis === 'hidden' && mid.op === 0 && !mid.onTop, `${where}: with the pricing trial button on screen the floating one is ${mid.vis} at opacity ${mid.op}${mid.onTop ? ' and still tappable' : ''}; want it hidden`);
        const edge = await at("scrollTo(0, document.querySelector('#pricing a.btn--yellow').getBoundingClientRect().top + scrollY - innerHeight + 10)");
        ok(edge.pOn && edge.vis === 'hidden' && !edge.onTop, `${where}: with only the pricing button's top 10px on screen (where the floating one rests) it is ${edge.vis}; want it hidden`);
        const away = await at("scrollTo(0, Math.max(30, document.querySelector('#pricing').getBoundingClientRect().top + scrollY - 2 * innerHeight))");
        ok(!away.pOn && away.vis === 'visible' && away.op === 1 && away.onTop, `${where}: away from the pricing section the floating button is ${away.vis} at opacity ${away.op}${away.onTop ? '' : ', not tappable'}; want it back`);
      }
    }
    console.log(`${page}: ${SIZES.map(([w]) => w).join(', ')} checked`);
  }
  // AFMBP-2837, AFMBP-2907: on every page with the floating button, and on the home page at more phone widths: its place from the
  // first frame it shows, its right edge on the Menu button's, and the same place in every frame of a scroll down and back.
  const post = readdirSync(join(ROOT, 'blog')).sort().find((d) => !['assets', 'page', 'search'].includes(d) && existsSync(join(ROOT, 'blog', d, 'index.html')));
  const FLOATS = [...PAGES.filter((p) => p !== '/support/'), '/about/', '/blog/', `/blog/${post}/`];
  const served = (f) => { const t = readFileSync(join(ROOT, f), 'utf8'); return (NC && MUTATE[NC][0] === f ? t.replace(MUTATE[NC][1], MUTATE[NC][2]) : t).replace(/\/\*[\s\S]*?\*\//g, ''); };
  ok(/@supports \(-webkit-touch-callout:none\) and \(height:100svh\)\{\s*\.floating-cta\{bottom:auto;top:calc\(100svh - 100px\)\}\s*\}/.test(served('styles.css')), 'on iPhones the floating button hangs from the top edge at calc(100svh - 100px), which Safari\'s bar doesn\'t move');
  ok(!/\.floating-cta[^{}]*\{/.test(served('blog/assets/css/blog.css')), 'the blog has no rule of its own for the floating button (it would win over the iPhone one)');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { window.__cta = []; const f = () => { const e = document.querySelector('.floating-cta'); if (e) { const b = e.getBoundingClientRect(); if (b.width) window.__cta.push([b.top, b.bottom, b.right, scrollY]); } requestAnimationFrame(f); }; requestAnimationFrame(f); })()` });
  const still = async (page, w, h, phone) => {
    asIphone = phone;
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${page}?bolt_qa=1` });
    for (let i = 0; i < 100; i++) { if ((await ev("document.readyState === 'complete'")) === true) break; await sleep(100); }
    await ev('document.fonts.ready.then(() => true)'); await sleep(200);
    // down about two screens and back to the top in steps, a frame each, then the half second the old slide took
    const R = await ev(`(async () => { const tick = () => new Promise((r) => requestAnimationFrame(r)); document.documentElement.style.scrollBehavior = 'auto'; const far = Math.min(1600, document.documentElement.scrollHeight - innerHeight); for (let i = 1; i <= 25; i++) { scrollTo(0, far * i / 25); await tick(); } await new Promise((r) => setTimeout(r, 300)); for (let i = 24; i >= 0; i--) { scrollTo(0, far * i / 25); await tick(); } await new Promise((r) => setTimeout(r, 700));
      const q = window.__cta, f = (j) => [Math.min(...q.map((v) => v[j])), Math.max(...q.map((v) => v[j]))]; return { n: q.length, top: f(0), bottom: f(1), right: f(2), y: f(3), h: innerHeight, far, menu: document.querySelector('.nav__toggle').getBoundingClientRect().right }; })()`);
    const where = `${page} ${w}x${h}${phone ? ', the iPhone rule' : ''}`;
    ok(R.n > 40 && R.far > 200 && near(R.y[1], R.far, 1.5) && [R.bottom[0], R.bottom[1]].every((v) => near(v, R.h - 51, 0.5)) && R.top[1] - R.top[0] <= 0.5 && R.right.every((v) => near(v, R.menu, 0.5)),
      `${where}: in ${R.n} frames, from the first, scrolled down ${Math.round(R.y[1])}px and back, the floating trial button's bottom edge stays ${(R.h - R.bottom[1]).toFixed(1)}-${(R.h - R.bottom[0]).toFixed(1)}px above the screen's (want 51 throughout) and its right edge at ${R.right[0].toFixed(1)}-${R.right[1].toFixed(1)} (want the Menu button's ${R.menu.toFixed(1)})`);
  };
  for (const page of FLOATS) await still(page, 390, 664, false);
  for (const w of [320, 430, 630, 768]) await still('/', w, 844, false);
  for (const page of ['/', FLOATS[FLOATS.length - 1]]) await still(page, 390, 664, true);
  asIphone = false;
  console.log(`the floating button: ${FLOATS.length} pages checked while scrolling`);
  console.log(bad ? `FAIL ${bad} of ${good + bad}` : `PASS ${good} checks`);
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300);
  rmSync(PROFILE, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
