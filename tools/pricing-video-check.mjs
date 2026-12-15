// AFMBP-2827 (owner, 12-11: "Pricing sections on all pages: update the background with this new video"; Figma 3036:2898,
// the "Section - Pricing" frame's fill is that video, FILL) — every page with a pricing section (the home page and the
// five trade pages: every page whose HTML has <section class="pricing" id="pricing">). At every size in SIZES, on each,
// this proves:
//   - the section's first child is its background (.pricing__bg: decorative, aria-hidden) holding one iframe, the
//     owner's embed https://streamable.com/e/xi8ire?autoplay=1&muted=1&nocontrols=1 (muted, so browsers let it play on
//     its own), loaded as it nears the screen (loading=lazy), out of the Tab order (tabindex -1), with no title of its
//     own and no taps (pointer-events none);
//   - it takes no space: the section is as tall with the background as without it; the background covers the section's
//     box (absolute, inset 0, its overflow hidden) behind everything else in the section (z -1 in the section's own
//     layer: the section is positioned, z-index 1), so the title, the line, the chevron and the button take taps over it;
//   - the frame is 16:9 and covers the section like the trust section's video: centered both ways, at least 1px past
//     each edge (a frame exactly the section's size can leave a hairline in iPhone Safari);
//   - until it plays (here it never loads: Chrome resolves no host but 127.0.0.1) the section shows its off-white
//     (#f9fbff).
// Run: node tools/pricing-video-check.mjs [siteRoot]    SIZES=1440x900,390x844 / PAGES=index.html runs only those.
//      NC=<name> mutates the SERVED copy (see MUTATE); each must FAIL.
// Nothing leaves the machine: every request not to 127.0.0.1 is answered locally (204).
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SIZES = (process.env.SIZES || '1920x1080,1440x900,768x1024,390x844,320x640').split(',').map((s) => s.split('x').map(Number));
const PAGES = (process.env.PAGES ? process.env.PAGES.split(',') : readdirSync(ROOT).filter((f) => f.endsWith('.html')))
  .filter((f) => readFileSync(join(ROOT, f), 'utf8').includes('<section class="pricing" id="pricing"')).sort();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const VIDEO = 'https://streamable.com/e/xi8ire?autoplay=1&muted=1&nocontrols=1';
const OFFWHITE = 'rgb(249, 251, 255)';

// Negative controls: [served file, text, replacement] or a list of them; each text must be in its file.
const MUTATE = {
  // No background video on the home page.
  novideo: ['index.html', '<iframe class="pricing__vidframe" tabindex="-1" title="" allow="autoplay; fullscreen" loading="lazy" src="https://streamable.com/e/xi8ire?autoplay=1&amp;muted=1&amp;nocontrols=1"></iframe>', ''],
  // Another video (the trust section's).
  wrongvid: ['index.html', 'src="https://streamable.com/e/xi8ire?', 'src="https://streamable.com/e/s8ny9j?'],
  // With sound (no muted=1: browsers then refuse to start it on their own).
  sound: ['index.html', 'xi8ire?autoplay=1&amp;muted=1&amp;nocontrols=1', 'xi8ire?autoplay=1&amp;nocontrols=1'],
  // Loaded with the page, not as it nears the screen.
  eager: ['index.html', ' loading="lazy" src="https://streamable.com/e/xi8ire', ' src="https://streamable.com/e/xi8ire'],
  // In the Tab order.
  tabbable: ['index.html', '<iframe class="pricing__vidframe" tabindex="-1"', '<iframe class="pricing__vidframe"'],
  // In the flow: it takes the section's room.
  flow: ['styles.css', '.pricing__bg{position:absolute;inset:0;', '.pricing__bg{position:relative;inset:0;'],
  // Over the section's content (it takes the taps).
  over: ['styles.css', '.pricing__bg{position:absolute;inset:0;z-index:-1;', '.pricing__bg{position:absolute;inset:0;z-index:2;'],
  // Exactly the section's size: no pixel to spare.
  exact: ['styles.css', '.pricing__vidframe{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);min-width:calc(100% + 2px);min-height:calc(100% + 2px);', '.pricing__vidframe{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);min-width:100%;min-height:100%;'],
  // Pinned to the top-left, not centered.
  corner: ['styles.css', '.pricing__vidframe{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);', '.pricing__vidframe{position:absolute;top:0;left:0;transform:none;'],
  // The section not its own layer: the video goes behind the page.
  nolayer: ['styles.css', '.pricing{position:relative;z-index:1;background:var(--offwhite);', '.pricing{background:var(--offwhite);'],
};
if (NC && !MUTATE[NC]) { console.error(`unknown NC ${NC}; one of: ${Object.keys(MUTATE).join(', ')}`); process.exit(2); }
const MUT = NC ? (Array.isArray(MUTATE[NC][0]) ? MUTATE[NC] : [MUTATE[NC]]) : [];
for (const [file, from] of MUT) if (!readFileSync(join(ROOT, file), 'utf8').includes(from)) { console.error(`NC ${NC}: text not found in ${file}: ${from}`); process.exit(2); }

const PORT = 20000 + Math.floor(Math.random() * 10000), DBG = 30000 + Math.floor(Math.random() * 10000);
const srv = createServer((req, res) => {
  let f, body;
  try {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][/\\])+/, '');
    f = join(ROOT, p);
    if (statSync(f).isDirectory()) f = join(f, 'index.html');
    body = readFileSync(f);
  } catch { res.writeHead(404); res.end(); return; }
  for (const [file, from, to] of MUT) if (f === join(ROOT, file)) body = Buffer.from(body.toString('utf8').split(from).join(to));
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(PORT, '127.0.0.1');

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-pricingvideo-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log(`  FAIL ${msg}`); } };
const near = (a, b, t) => Math.abs(a - b) <= t;
const f1 = (v) => (typeof v === 'number' ? v.toFixed(1) : String(v));

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { const { res, rej } = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); return; }
    if (d.method === 'Fetch.requestPaused') {
      const { requestId, request } = d.params;
      if (/^http:\/\/127\.0\.0\.1:/.test(request.url)) send('Fetch.continueRequest', { requestId }, d.sessionId).catch(() => {});
      else send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: [], body: '' }, d.sessionId).catch(() => {});
    }
    if (d.method === 'Target.attachedToTarget') { const ss = d.params.sessionId; send('Fetch.enable', { patterns: [{ urlPattern: '*' }] }, ss).then(() => send('Runtime.runIfWaitingForDebugger', {}, ss)).catch(() => {}); }
  });
  const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });

  for (const [W, H] of SIZES) {
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
    for (const page of PAGES) {
      const key = `${page} ${W}x${H}`;
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${page}?bolt_qa=1&bolt_optout=1` });
      await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 300)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
      // (the reveal animations settled, the floating button out of the way of the taps)
      await ev(`(() => { const s = document.createElement('style'); s.textContent = '.rv, .rv-up { opacity: 1 !important; transform: none !important; transition: none !important; } .rv-bg, .rv-body, .rv-card { opacity: 1 !important; translate: none !important; transition: none !important; } .rv-paint { --rvbg: 1 !important; } .rv-wipe { -webkit-mask-image: none !important; mask-image: none !important; } .floating-cta { display: none !important; }'; document.head.append(s); })()`);
      const M = await ev(`(() => {
        const sec = document.querySelector('section.pricing'); if (!sec) return null;
        const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height }; };
        const cs = (e) => getComputedStyle(e), bg = sec.firstElementChild, f = bg && bg.querySelector('iframe');
        const hWith = sec.getBoundingClientRect().height; let hWithout = null;
        if (bg) { bg.style.setProperty('display', 'none', 'important'); hWithout = sec.getBoundingClientRect().height; bg.style.removeProperty('display'); }
        return { sec: R(sec), secPos: cs(sec).position, secZ: cs(sec).zIndex, secBg: cs(sec).backgroundColor, hWith, hWithout,
          bgCls: bg && bg.className, bgHidden: bg && bg.getAttribute('aria-hidden'), bgKids: bg ? bg.children.length : -1, bg: R(bg),
          bgCss: bg && { pos: cs(bg).position, z: cs(bg).zIndex, ov: cs(bg).overflow, pe: cs(bg).pointerEvents },
          vid: f && { cls: f.className, src: f.getAttribute('src'), lazy: f.getAttribute('loading'), tab: f.getAttribute('tabindex'), title: f.getAttribute('title'), allow: f.getAttribute('allow') || '', pe: cs(f).pointerEvents, r: R(f) },
          frames: sec.querySelectorAll('iframe').length };
      })()`);
      if (!M) { ok(false, `${key}: the pricing section is there`); continue; }
      // (AFMBP-2846: on the home page it also carries its scroll-in classes, reveal.js.)
      ok(M.bgCls.split(' ').filter((c) => !/^rv-|^rv$/.test(c)).join(' ') === 'pricing__bg' && M.bgHidden === 'true' && M.bgKids === 1 && M.frames === 1, `${key}: the section's first child is its decorative background holding one frame (${JSON.stringify({ cls: M.bgCls, hidden: M.bgHidden, kids: M.bgKids, frames: M.frames })})`);
      ok(M.vid && M.vid.src === VIDEO && M.vid.cls === 'pricing__vidframe' && M.vid.lazy === 'lazy' && M.vid.tab === '-1' && M.vid.title === '' && /\bautoplay\b/.test(M.vid.allow) && M.vid.pe === 'none',
        `${key}: the owner's video (Streamable xi8ire), muted, loaded as it nears the screen, out of the Tab order, no taps (${JSON.stringify(M.vid && { src: M.vid.src, lazy: M.vid.lazy, tab: M.vid.tab, title: M.vid.title, allow: M.vid.allow, pe: M.vid.pe })})`);
      ok(near(M.hWith, M.hWithout, 0.01), `${key}: it takes no space: the section ${f1(M.hWith)}px tall with it, ${f1(M.hWithout)}px without`);
      ok(M.secPos === 'relative' && M.secZ === '1' && M.bgCss && M.bgCss.pos === 'absolute' && M.bgCss.z === '-1' && M.bgCss.ov === 'hidden' && M.bgCss.pe === 'none'
        && near(M.bg.x, M.sec.x, 0.01) && near(M.bg.y, M.sec.y, 0.01) && near(M.bg.w, M.sec.w, 0.01) && near(M.bg.h, M.sec.h, 0.01),
        `${key}: the background covers the section's box behind its content (section ${M.secPos} z ${M.secZ}; background ${JSON.stringify(M.bgCss)} at ${f1(M.bg && M.bg.x)},${f1(M.bg && M.bg.y)} ${f1(M.bg && M.bg.w)}x${f1(M.bg && M.bg.h)} vs ${f1(M.sec.x)},${f1(M.sec.y)} ${f1(M.sec.w)}x${f1(M.sec.h)})`);
      if (M.vid) {
        const F = M.vid.r, o = [M.sec.x - F.x, M.sec.y - F.y, F.x + F.w - (M.sec.x + M.sec.w), F.y + F.h - (M.sec.y + M.sec.h)];
        ok(near(F.w / F.h, 16 / 9, 0.01) && o.every((v) => v >= 0.99) && near(o[0], o[2], 0.6) && near(o[1], o[3], 0.6),
          `${key}: the video (16:9, ${f1(F.w)}x${f1(F.h)}) covers the section with 1px to spare, centered (past each side: ${o.map(f1).join(', ')})`);
      }
      ok(M.secBg === OFFWHITE, `${key}: before the video plays (here, never) the section is off-white (${M.secBg}, want ${OFFWHITE})`);
      // The content takes taps over the video: each piece, brought on screen, is what a tap at its center finds.
      for (const [name, sel] of [['title', '.pricing__title'], ['line', '.pricing .section__sub'], ['chevron', '.pricing__chevron-wrap'], ['button', '.pricing__cta a']]) {
        const hit = await ev(`(() => { const e = document.querySelector('${sel}'); if (!e) return 'missing'; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
          const h = document.elementFromPoint(x, y); return !h ? 'nothing' : (e === h || e.contains(h)) ? 'ok' : (h.tagName + '.' + h.className); })()`);
        ok(hit === 'ok', `${key}: the ${name} takes a tap over the video (found ${hit})`);
      }
    }
  }
} finally {
  try { process.kill(chrome.pid); } catch {}
  srv.close(); await sleep(300);
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
console.log(`${fail ? 'FAIL' : 'PASS'} ${fail ? `${fail} of ${pass + fail}` : `${pass} checks`}${NC ? ` (NC=${NC})` : ''}`);
process.exit(fail ? 1 : 0);
