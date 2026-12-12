// AFMBP-2782 / AFMBP-2783 — the pricing section, on every page that has it (home and the five trade pages: every page
// whose HTML has class="mchev__amt"). At every size in SIZES, on every such page, this proves:
//   - "30-Day Trial" is centered over "FREE" in the pricing band's green panel (the owner, AFMBP-2782), on computers
//     (the horizontal chevron, 769px and wider, where it sat at FREE's left edge) and on phones: the middle of its
//     drawn letters within 1px of the middle of FREE's (each part's ink: that part shown alone vs neither shown);
//     it stays one line, above FREE;
//   - "FREE" has not moved (the owner: "do not change the position of the word FREE"): on computers it starts at the
//     green panel's left padding (46px) and is left-aligned, on phones it spans the panel's padded width centered,
//     at its own size, line height and margins (56px / .9 / 2px 0 14px on phones, 66px / .85 / 2px 0 0 on computers);
//   - the pricing line ("Our pros say it pays for itself, but you can still try Bolt for free. Cancel anytime.": the
//     owner's words since AFMBP-2828) is the size of the
//     trust section's line ("Takes calls and sorts real opportunities...", .trust .section__sub: clamp(17px, 1.35vw, 25px),
//     found by its place, not its words, so a copy change can't hide it) and as wide a
//     box (940px at most; on phones the 'b'-to-Menu box, AFMBP-2835), in the hero line's gray (#839393, the owner,
//     AFMBP-2831; navy since AFMBP-2783 before); on the home page it equals the trust line's computed size,
//     and the band's subtitle ("See why pros hire our assistants...") stays the pricing line's size (AFMBP-2327).
// Run: node tools/pricing-trial-check.mjs [siteRoot]     SIZES=1440x900,390x844 / PAGES=index.html runs only those.
//      NC=<name> mutates the SERVED copy (see MUTATE); each must FAIL.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1 (pricing.js keeps its fallback numbers).
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { inflateSync } from 'node:zlib';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SIZES = (process.env.SIZES || '1920x1080,1440x900,1100x800,1024x768,769x1024,768x1024,430x932,390x844,360x740,320x640')
  .split(',').map((s) => s.split('x').map(Number));
const PAGES = (process.env.PAGES ? process.env.PAGES.split(',') : readdirSync(ROOT).filter((f) => f.endsWith('.html')))
  .filter((f) => readFileSync(join(ROOT, f), 'utf8').includes('class="mchev__amt"')).sort();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
const PRICING_LINE = 'Our pros say it pays for itself, but you can still try Bolt for free. Cancel anytime.';
const OLD_LINE = 'Our pros say it pays for itself, but you can still try Bolt for free.';
const GRAY = 'rgb(131, 147, 147)';
const PHONE = 630;   // the phone layout from here down
// "FREE" as it was before AFMBP-2782 (and must stay): [font-size, line-height, margin] on phones / computers.
const FREE_PHONE = ['56px', '50.4px', '2px 0px 14px'], FREE_DESK = ['66px', '56.1px', '2px 0px 0px'];
const DESK = 769;   // the horizontal chevron from here up

// Negative controls: [served file, text, replacement] or a list of them; each text must be in its file.
const MUTATE = {
  // Computers: the trial line back at FREE's left edge (before AFMBP-2782).
  leftdesk: ['styles.css', '.mchev__trial{grid-area:trial;align-self:end;font-size:21px;justify-self:center', '.mchev__trial{grid-area:trial;align-self:end;font-size:21px;justify-self:start'],
  // FREE moved: 10px further right.
  movefree: ['styles.css', '.mchev__free{font-size:56px;', '.mchev__free{margin-left:10px!important;font-size:56px;'],
  // FREE a little larger.
  bigfree: ['styles.css', '.mchev__free{grid-area:free;align-self:start;font-size:66px;', '.mchev__free{grid-area:free;align-self:start;font-size:70px;'],
  // The pricing line back at its old size (16-20px).
  oldsub: ['index.html', `<p class="section__sub rv">${PRICING_LINE}</p>`, `<p class="section__sub rv" style="font-size:clamp(16px,1.1vw,20px)">${PRICING_LINE}</p>`],
  // The pricing line in a narrower box: it wraps where the trust line's wouldn't.
  narrow: ['styles.css', '  color: var(--gray); /* "Our pros say', '  max-width: 680px; color: var(--gray); /* "Our pros say'],
  // AFMBP-2828: the line without the owner's "Cancel anytime".
  oldline: ['index.html', PRICING_LINE + '</p>', OLD_LINE + '</p>'],
  // AFMBP-2828: "Cancel anytime" without the owner's period.
  noperiod: ['index.html', 'Cancel anytime.</p>', 'Cancel anytime</p>'],
  // AFMBP-2831: the line back in navy (not the hero line's gray).
  navyline: ['styles.css', '  color: var(--gray); /* "Our pros say', '  color: var(--navy); /* "Our pros say'],
  // The band's subtitle left at its old size: no longer the pricing line's (AFMBP-2327).
  bandold: ['styles.css', '.band__sub{color:rgba(255,255,255,.5);font-size:clamp(17px,1.35vw,25px);', '.band__sub{color:rgba(255,255,255,.5);font-size:clamp(16px,1.1vw,20px);'],
};
// The trial line's box centered, not its letters: its ink nudge in styles.css (one line, marked) taken out.
{
  const m = readFileSync(join(ROOT, 'styles.css'), 'utf8').match(/[^\n]*\/\* AFMBP-2782 nudge \*\/[^\n]*\n/);
  if (m) MUTATE.boxonly = ['styles.css', m[0], ''];
}
if (NC && !(NC in MUTATE)) { console.error(`unknown NC ${NC}; one of: ${Object.keys(MUTATE).join(', ')}`); process.exit(2); }

const PORT = 20000 + Math.floor(Math.random() * 10000), DBG = 30000 + Math.floor(Math.random() * 10000);
let MUT = [];
const srv = createServer((req, res) => {
  let f, body;
  try {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][/\\])+/, '');
    f = join(ROOT, p);
    if (statSync(f).isDirectory()) f = join(f, 'index.html');
    body = readFileSync(f);
  } catch { res.writeHead(404); res.end(); return; }
  for (const [file, from, to] of MUT) if (f.endsWith(file)) body = Buffer.from(body.toString('utf8').split(from).join(to));
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(PORT, '127.0.0.1');

// A screenshot's pixels (PNG, 8-bit RGB or RGBA, not interlaced).
function decodePng(buf) {
  let i = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (i < buf.length) {
    const len = buf.readUInt32BE(i), type = buf.toString('ascii', i + 4, i + 8), d = buf.subarray(i + 8, i + 8 + len);
    i += 12 + len;
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (type === 'IDAT') idat.push(d);
  }
  const raw = inflateSync(Buffer.concat(idat)), bpp = ct === 6 ? 4 : 3, stride = w * bpp, px = Buffer.alloc(h * stride);
  let p = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[p++];
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0, b = y ? px[(y - 1) * stride + x] : 0, c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0;
      let v = raw[p++];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[y * stride + x] = v & 255;
    }
  }
  return { w, h, at: (x, y) => { const o = (y * w + x) * bpp; return [px[o], px[o + 1], px[o + 2]]; } };
}

if (NC) {
  MUT = Array.isArray(MUTATE[NC][0]) ? MUTATE[NC] : [MUTATE[NC]];
  for (const [file, from] of MUT) if (!readFileSync(join(ROOT, file), 'utf8').includes(from)) { console.error(`NC ${NC}: text not found in ${file}: ${from}`); process.exit(2); }
}

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-2782-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--use-angle=metal', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log(`  FAIL ${m}`); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const f2 = (v) => (Math.round(v * 100) / 100).toString();

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const { res, rej } = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); } });
  const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`page: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`); return r.result.value; };
  const frames = () => ev('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  await send('Page.enable'); await send('Runtime.enable');

  const MEASURE = `(() => {
    const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, r: b.right + scrollX, b: b.bottom + scrollY }; };
    const top = document.querySelector('.mchev__top'), trial = document.querySelector('.mchev__trial'), free = document.querySelector('.mchev__free');
    const cs = (e) => e && getComputedStyle(e);
    const subs = [...document.querySelectorAll('p')];
    const pl = subs.find((p) => /pays for itself/.test(p.textContent)), tl = document.querySelector('.trust .section__sub'), bs = document.querySelector('.band__sub');
    const lines = (e) => { const g = document.createRange(); g.selectNodeContents(e); return new Set([...g.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size; };
    return {
      vw: innerWidth, top: R(top), topPad: top && { l: parseFloat(cs(top).paddingLeft), r: parseFloat(cs(top).paddingRight) },
      trial: R(trial), trialText: trial && trial.textContent, trialLines: trial && lines(trial),
      free: R(free), freeText: free && free.textContent, freeCss: free && [cs(free).fontSize, cs(free).lineHeight, cs(free).margin, cs(free).textAlign],
      pl: pl && { text: pl.textContent, fs: parseFloat(cs(pl).fontSize), mw: cs(pl).maxWidth, color: cs(pl).color, lines: lines(pl) },
      tl: tl && { fs: parseFloat(cs(tl).fontSize) }, bs: bs && { fs: parseFloat(cs(bs).fontSize) },
      fonts: document.fonts.check('600 16px Inter') && document.fonts.check('20px "Permanent Marker"'),
    };
  })()`;
  // The page must hold still for the shots (a 1px scroll as something above settles moves everything).
  const settle = () => ev(`new Promise((r) => { const s = document.querySelector('.mchev__top'); let last = null, same = 0; const t0 = performance.now(); (function w() { const y = s.getBoundingClientRect().top + ',' + scrollY; if (y === last) same++; else { same = 0; last = y; } if (same >= 6 || performance.now() - t0 > 5000) r(); else setTimeout(w, 50); })(); })`);
  const vis = (sel, v) => ev(`document.querySelectorAll('${sel}').forEach((e) => e.style.setProperty('visibility', '${v}', 'important'))`);
  const PARTS = { trial: '.mchev__trial', free: '.mchev__free' };
  // Each part's ink: that part shown alone vs neither shown, inside clip (page px).
  const inkOnce = async (clip) => {
    const sy0 = await ev('scrollY');
    const shot = async () => decodePng(Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip: { ...clip, scale: 1 } })).data, 'base64'));
    for (const s of Object.values(PARTS)) await vis(s, 'hidden');
    await frames(); await sleep(60);
    const base = await shot(), out = {};
    for (const [k, s] of Object.entries(PARTS)) {
      await vis(s, 'visible'); await frames(); await sleep(60);
      const A = await shot(); await vis(s, 'hidden');
      let l = 1e9, tp = 1e9, r = -1, b = -1;
      for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
        const a = A.at(x, y), c = base.at(x, y);
        if (Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) > 90) { if (x < l) l = x; if (x > r) r = x; if (y < tp) tp = y; if (y > b) b = y; }
      }
      out[k] = r < 0 ? null : { l: clip.x + l, t: clip.y + tp, r: clip.x + r + 1, b: clip.y + b + 1 };
    }
    for (const s of Object.values(PARTS)) await vis(s, '');
    return (await ev('scrollY')) === sy0 ? out : null;
  };
  const inkOf = async (clip) => { for (let k = 0; k < 3; k++) { await settle(); const r = await inkOnce(clip); if (r) return r; } return {}; };

  for (const page of PAGES) {
    for (const [W, H] of SIZES) {
      const key = `${page} ${W}x${H}`, desk = W >= DESK;
      await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${page}?bolt_qa=1` });
      await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 200)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
      await ev(`(() => { const s = document.createElement('style'); s.textContent = 'header, .nav, .floating-cta { visibility: hidden !important; } .mchev__amt { animation: none !important; }'; document.head.append(s); })()`);
      await ev(`(() => { const c = document.querySelector('.mchev__top'); scrollTo(0, Math.round(c.getBoundingClientRect().top + scrollY - Math.max(0, (innerHeight - c.offsetHeight) / 2))); })()`);
      await ev(`new Promise((r) => { const t0 = performance.now(); (function w() { const e = document.querySelector('.pricing__chevron-wrap'); if (!e || (e.classList.contains('rv--in') && getComputedStyle(e).opacity === '1') || performance.now() - t0 > 4000) r(); else setTimeout(w, 50); })(); })`);
      await ev('document.fonts.ready.then(() => 1)'); await frames();
      const M = await ev(MEASURE);
      ok(M.fonts, `${key}: Inter and Permanent Marker are loaded`);

      // AFMBP-2783: the pricing line at the trust line's size.
      const want = Math.min(25, Math.max(17, 0.0135 * W));
      const wantMw = W <= PHONE ? 'none' : '940px';
      ok(M.pl && M.pl.text === PRICING_LINE && near(M.pl.fs, want, 0.05) && M.pl.mw === wantMw && M.pl.color === GRAY, `${key}: the pricing line reads "${M.pl ? M.pl.text : '?'}" (want the owner's, ending "Cancel anytime."), at ${M.pl ? f2(M.pl.fs) : '?'}px (want the trust line's clamp(17px, 1.35vw, 25px) = ${f2(want)}px), box up to ${M.pl ? M.pl.mw : '?'} (want ${wantMw}), ${M.pl ? M.pl.color : '?'} (want the hero line's gray ${GRAY}); ${M.pl ? M.pl.lines : '?'} line(s)`);
      if (page === 'index.html') {
        ok(M.tl && M.pl && near(M.pl.fs, M.tl.fs, 0.01), `${key}: the pricing line is the trust line's size (${M.pl ? f2(M.pl.fs) : '?'} vs ${M.tl ? f2(M.tl.fs) : '?'}px)`);
        ok(M.bs && M.pl && near(M.bs.fs, M.pl.fs, 0.01), `${key}: the band's subtitle stays the pricing line's size (${M.bs ? f2(M.bs.fs) : '?'} vs ${M.pl ? f2(M.pl.fs) : '?'}px)`);
      }

      // AFMBP-2782: FREE where it was.
      const F = M.free, T = M.top;
      const freeWant = desk ? FREE_DESK : FREE_PHONE;
      ok(M.freeText === 'FREE' && M.freeCss[0] === freeWant[0] && M.freeCss[1] === freeWant[1] && M.freeCss[2] === freeWant[2], `${key}: FREE keeps its size, line height and margins (${M.freeCss.slice(0, 3).join(' / ')}; want ${freeWant.join(' / ')})`);
      if (desk) ok(near(F.x, T.x + 46, 0.5) && near(M.topPad.l, 46, 0.01) && /^(left|start)$/.test(M.freeCss[3]), `${key}: FREE starts at the green panel's left padding (at ${f1(F.x - T.x)}px, want 46; text-align ${M.freeCss[3]})`);
      else ok(near(F.x, T.x + M.topPad.l, 0.5) && near(F.r, T.r - M.topPad.r, 0.5) && M.freeCss[3] === 'center', `${key}: FREE spans the green panel's padded width, centered (${f1(F.x - T.x)}-${f1(T.r - F.r)}px in from its sides, want ${f1(M.topPad.l)} and ${f1(M.topPad.r)}; text-align ${M.freeCss[3]})`);

      // AFMBP-2782: the trial line's letters centered over FREE's.
      ok(/^\d+-Day Trial$/.test(M.trialText) && M.trialLines === 1 && M.trial.b <= F.y + 1, `${key}: "${M.trialText}" is one line (${M.trialLines}) above FREE`);
      const clip = { x: Math.max(0, Math.floor(Math.min(M.trial.x, F.x) - 16)), y: Math.floor(M.trial.y - 8), width: Math.ceil(Math.max(M.trial.r, F.r) - Math.min(M.trial.x, F.x) + 32), height: Math.ceil(F.b - M.trial.y + 16) };
      clip.width = Math.min(clip.width, M.vw - clip.x);
      const ink = await inkOf(clip);
      const tc = ink.trial && (ink.trial.l + ink.trial.r) / 2, fc = ink.free && (ink.free.l + ink.free.r) / 2;
      ok(ink.trial && ink.free && near(tc, fc, 1.0), `${key}: the trial line's letters are centered over FREE's (middles ${ink.trial ? f1(tc) : '?'} and ${ink.free ? f1(fc) : '?'}: ${ink.trial && ink.free ? f1(tc - fc) : '?'}px apart, want within 1)`);
      console.log(`${key}: trial ink ${ink.trial ? `${f1(ink.trial.l)}-${f1(ink.trial.r)}` : '-'}, FREE ink ${ink.free ? `${f1(ink.free.l)}-${f1(ink.free.r)}` : '-'} (off ${ink.trial && ink.free ? f2(tc - fc) : '-'}); FREE box at ${f1(F.x - T.x)} in the panel; pricing line ${M.pl ? `${f2(M.pl.fs)}px, ${M.pl.lines} line(s)` : '-'}`);
    }
  }
  console.log(bad ? `FAIL ${bad} of ${good + bad}` : `PASS ${good} checks`);
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300);
  rmSync(PROFILE, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
