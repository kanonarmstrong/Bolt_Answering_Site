// AFMBP-2780, AFMBP-2776 — the home page's "How bolt works" section, right under the "More jobs. Less hassle." band:
// its title (Figma Website 3061:1452's "How [logo] works") over Claude Design's spin phone (spin-phone.js, the owner's
// 12-09 handoff: one 3D phone spins to Calls, Call detail, Schedule and Customers; marker call-outs write on after
// each landing). At every size in SIZES this proves:
//   - it is the band's next section and the page's next shown section after it is pricing (nothing in between); it
//     stays under the band (whose 3D phone hangs over its top) and nothing in it reaches past the window;
//   - its heading reads "How Bolt works" (the logo's alt between the words), "How" Inter 500 navy and "works"
//     Permanent Marker black in its lowercase glyphs, the logo Figma's image, fading in like the other sections'
//     titles; the three parts' ink placed as in Figma's title; above the stage, its ink centered on the page; sized
//     "How" 28px on phones (smaller only to fit), Figma's size at the page's width on computers (never under 28px);
//   - computers: the band's 3D phone, hanging into the section's top, stays clear of the title's ink by 8px;
//   - the stage: 16px in from each side, at most 1920 wide, centered; as tall as the handoff's layout makes it
//     (computers, 1000px and wider: 60% of its width, 560-820; narrower: the phone's 1.12x its width, 360-600, plus a
//     band of 5x the call-outs' type above and below), reserved by the CSS before the script runs (nothing moves when
//     it does), decorative (aria-hidden), its phone drawn;
//   - each of the four screens, held after its call-outs are written: every call-out's words inside the stage, none
//     overlapping another or the phone (its display, with its frame), on phones none above the stage's top band;
//   - the words for screen readers and search: a visually hidden list of the four screens with every call-out's
//     words, the same words the phone writes;
//   - the background video's slot is there and empty (the owner's link is still to come).
// Once (1920x1080 unless noted), the spin phone itself:
//   - frames: at the handoff's ten check times (0.3 ... 20.5 s) the stage matches Claude Design's reference render
//     (reference/light-B-reference-render.mp4, cropped to the stage and kept at quarter size in tools/how-it-works/ref)
//     within a mean of 2.5 levels and 1% of pixels off by more than 40; the same time always draws the same frame;
//   - it starts only as the section nears the screen (no screen image fetched, no canvas before), animates only while
//     on screen (off screen its clock stops), and for reduced motion draws one still frame: the first screen, its
//     call-outs written, no wind;
//   - its screen images are the handoff's captures as 2x WebP (804x1748), at most 100 KB each, 600 KB together.
// Run: node tools/how-it-works-check.mjs [siteRoot]      SIZES=1440x900,390x844 runs only those.
//      NC=<name> mutates the SERVED copy (see MUTATE); each must FAIL.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1; every other request is answered empty here.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { inflateSync } from 'node:zlib';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SIZES = (process.env.SIZES || '2560x1300,1920x1080,1440x900,1280x800,1100x800,1000x800,999x800,768x1024,430x932,390x844,360x740,320x640')
  .split(',').map((s) => s.split('x').map(Number));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
// Figma's logo image (node 3068:990's fill), as committed.
const LOGO = 'assets/how-it-works-logo.png';
const LOGO_SHA = '3f9bfaffa4f183830a4fda5581d34427d4980ac0a3cb819db77d65a54664d4b8';
// Figma's title (the 1919-wide render of 3061:1452): its box (the logo's box: its words sit on one line with it) at
// 102, 687.698, 66.833 tall; the ink of each part [left, top, right, bottom], dark pixels.
const TITLE = { x: 102, y: 687.698, h: 66.833 };
const INK = { how: [106, 709, 212, 748], logo: [227, 688, 387, 754], works: [401, 700, 642, 750] };
const WIDE = 1000;      // the handoff's computer layout (call-outs beside the phone) from here up
// The handoff's check times and the screens' hold times (each screen's call-outs all written, before the wipe).
const REF_T = ['0.3', '0.9', '2.0', '3.0', '4.5', '6.6', '9.3', '12.4', '16.5', '20.5'];
const HOLD = [5.2, 11.0, 16.8, 22.6];
const SCREENS = ['calls', 'call-detail', 'schedule', 'customers'];

// Negative controls: [served file, text, replacement] or a list of them; each text must be in its file.
const MUTATE = {
  // The screen cycle 10% slower than the handoff's (6.4 s, not 5.8): its frames drift off the reference.
  cycle: ['spin-phone-spec.js', 'cycle: 5.8,', 'cycle: 6.4,'],
  // The phone leaning 8 degrees, not the hero's 16.7.
  lean: ['spin-phone.js', 'const LEAN = 16.656', 'const LEAN = 8'],
  // Started with the page, not as the section nears the screen.
  eager: ['spin-phone.js', 'if (stage) whenNear(stage, start)', 'if (stage) start()'],
  // Animating off screen too.
  always: ['spin-phone.js', 'const running = () => state.visible && !document.hidden', 'const running = () => !document.hidden'],
  // Reduced motion ignored.
  rmoff: ['spin-phone.js', 'rm: !!(rmq && rmq.matches)', 'rm: false'],
  // The call-outs crowding the phone: their words over its edge.
  crowd: ['spin-phone.js', 'const gapX = 20 //', 'const gapX = -90 //'],
  // The title back at Figma's bottom-left place over the stage on computers (where the phone's corner met it).
  titlelow: ['how-it-works.css', '.howitworks__title { padding-top: clamp(48px, 4.5vw, 72px); }', '.howitworks__title { position: absolute; left: calc(102 * var(--u)); bottom: calc(131.47 * var(--u)); padding: 0; text-align: left; }'],
  // No room over the title on computers: the band's phone reaches it.
  titletight: ['how-it-works.css', '.howitworks__title { padding-top: clamp(48px, 4.5vw, 72px); }', '.howitworks__title { padding-top: 8px; }'],
  // A call-out's words changed in the phone, not in the hidden list (or the other way round).
  copy: ['spin-phone-spec.js', 'text: "Qualifies |leads|"', 'text: "Qualifies |jobs|"'],
  // The stage's height not reserved by the CSS: the page jumps when the script runs.
  noreserve: ['how-it-works.css', '  height: calc(clamp(360px, (100cqw - 32px) * 1.12, 600px) + 2 * clamp(85px, (100cqw - 32px) * .28, 120px));\n', ''],
  // The stage full-bleed (no 16px sides): the call-outs' type and the frames no longer the handoff's.
  bleed: ['how-it-works.css', 'width: calc(100% - 32px); max-width: 1920px;', 'width: 100%; max-width: 1920px;'],
  // The old embedded phone video back behind the stage.
  oldvideo: ['index.html', '<div class="howitworks__bg" aria-hidden="true"></div>', '<div class="howitworks__bg" aria-hidden="true"><iframe class="howitworks__vidframe" tabindex="-1" title="" allow="autoplay; fullscreen" loading="lazy" src="https://streamable.com/e/mbeafi?autoplay=1&amp;muted=1&amp;nocontrols=1"></iframe></div>'],
  // The feature list shown on the page (it is for screen readers and search).
  shownlist: ['index.html', '<ul class="sr-only howitworks__feats">', '<ul class="howitworks__feats">'],
  // "works" in the .marker class's capitals, not Figma's lowercase glyphs.
  caps: ['how-it-works.css', 'letter-spacing: calc(-0.6583 * var(--tu)); text-transform: none; color: #000; }', 'letter-spacing: calc(-0.6583 * var(--tu)); color: #000; }'],
  // The logo without its alt text: the heading reads "How works".
  alt: ['index.html', 'alt="Bolt" width="554"', 'alt="" width="554"'],
  // The section over the band: the band's phone goes under it.
  over: ['how-it-works.css', 'position: relative; z-index: 0; container-type: inline-size;', 'position: relative; z-index: 5; container-type: inline-size;'],
  // Something between the band and the section.
  between: ['index.html', '  <!-- ===================== HOW BOLT WORKS ===================== -->', '  <section class="spacer" style="height:24px;background:#fff"></section>'],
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
  for (const [file, from, to] of MUT) if (f.endsWith('/' + file) || f === join(ROOT, file)) body = Buffer.from(body.toString('utf8').split(from).join(to));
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
// 4x4 block means (the reference frames are kept at quarter size, made the same way).
function quarter(im) {
  const w = Math.floor(im.w / 4), h = Math.floor(im.h / 4), out = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const p = im.at(x * 4 + i, y * 4 + j); r += p[0]; g += p[1]; b += p[2]; }
    const o = (y * w + x) * 3; out[o] = r / 16; out[o + 1] = g / 16; out[o + 2] = b / 16;
  }
  return { w, h, px: out };
}
function diffStats(q, ref) {
  let sum = 0, big = 0; const n = ref.w * ref.h;
  for (let y = 0; y < ref.h; y++) for (let x = 0; x < ref.w; x++) {
    const o = (y * q.w + x) * 3, a = ref.at(x, y);
    const d = (Math.abs(q.px[o] - a[0]) + Math.abs(q.px[o + 1] - a[1]) + Math.abs(q.px[o + 2] - a[2])) / 3;
    sum += d; if (d > 40) big++;
  }
  return { mean: sum / n, big: big / n };
}
// Does an axis-aligned box [x0, y0, x1, y1] meet a convex polygon (points in order)? Separating axes.
function boxMeetsPoly(b, poly) {
  const rect = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
  const axes = [[1, 0], [0, 1]];
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; axes.push([-(q[1] - p[1]), q[0] - p[0]]); }
  for (const [ax, ay] of axes) {
    const pr = (pts) => { let lo = Infinity, hi = -Infinity; for (const [x, y] of pts) { const v = x * ax + y * ay; lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
    const [a0, a1] = pr(rect), [p0, p1] = pr(poly);
    if (a1 < p0 || p1 < a0) return false;
  }
  return true;
}
const boxesMeet = (a, b) => !(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]);
// The phone's display quad (rest pose) grown about its centre to take in the frame around the display.
const grow = (q, k) => { const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4; return q.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); };

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-2776-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--use-angle=metal', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log(`  FAIL ${m}`); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const box = (q) => `[${q.map(f1).join(', ')}]`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The committed logo is Figma's image; the spin phone's screens are the handoff's captures, 2x WebP, light.
const logoSha = createHash('sha256').update(readFileSync(join(ROOT, LOGO))).digest('hex');
const webps = [];
for (const d of ['assets/spin-phone', 'assets/spin-phone/clean']) for (const f of readdirSync(join(ROOT, d))) if (/\.webp$/.test(f)) {
  const b = readFileSync(join(ROOT, d, f));
  // VP8 (lossy) frame header: width/height after the 3-byte start code
  const at = b.indexOf(Buffer.from([0x9d, 0x01, 0x2a]));
  webps.push({ f: `${d}/${f}`, bytes: b.length, w: at > 0 ? b.readUInt16LE(at + 3) & 0x3fff : 0, h: at > 0 ? b.readUInt16LE(at + 5) & 0x3fff : 0, riff: b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' });
}
// The spec's call-outs as plain words (the phone writes them; the hidden list must hold the same words).
const specSrc = readFileSync(join(ROOT, 'spin-phone-spec.js'), 'utf8');
const SPEC_WORDS = (NC === 'copy' ? specSrc.split(MUTATE.copy[1]).join(MUTATE.copy[2]) : specSrc).match(/text: "[^"]+"/g).map((s) => s.slice(7, -1).replace(/\|/g, '').replace(/\\n/g, ' '));

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { const { res, rej } = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); return; }
    if (d.method === 'Fetch.requestPaused') { const { requestId, request } = d.params; if (/^http:\/\/127\.0\.0\.1:/.test(request.url) && request.method === 'GET') send('Fetch.continueRequest', { requestId }).catch(() => {}); else send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: [], body: '' }).catch(() => {}); }
  });
  const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`page: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`); return r.result.value; };
  const frames = () => ev('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  await send('Page.enable'); await send('Runtime.enable'); await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  const shot = async (clip) => decodePng(Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip: { ...clip, scale: 1 } })).data, 'base64'));
  const load = async (W, H, path = '/?bolt_qa=1') => {
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}${path}` });
    await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 200)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
  };
  // Jump (the site scrolls smoothly), then wait for the section to hold still: a shot taken mid-scroll leaves the
  // part of the stage still below the window blank.
  const settle = () => ev(`new Promise((r) => { const s = document.querySelector('section.howitworks'); let last = null, same = 0; const t0 = performance.now(); (function w() { const y = s.getBoundingClientRect().top + ',' + scrollY; if (y === last) same++; else { same = 0; last = y; } if (same >= 6 || performance.now() - t0 > 4000) r(); else requestAnimationFrame(w); })(); })`);
  const toSection = async () => { await ev(`(() => { const s = document.querySelector('section.howitworks'); if (s) scrollTo({ top: Math.round(s.getBoundingClientRect().top + scrollY - Math.max(0, (innerHeight - s.getBoundingClientRect().height) / 2)), behavior: 'instant' }); })()`); await settle(); };
  const waitReady = async (ms = 15000) => { for (let i = 0; i < ms / 100; i++) { if (await ev('!!(window.__spinPhone && window.__spinPhone.ready)')) return true; await sleep(100); } return false; };
  const spinImgs = () => ev(`performance.getEntriesByType('resource').filter((e) => /\\/assets\\/spin-phone\\//.test(e.name)).length`);

  ok(logoSha === LOGO_SHA, `${LOGO} is Figma's logo image (sha256 ${logoSha.slice(0, 12)}…, want ${LOGO_SHA.slice(0, 12)}…)`);
  ok(webps.length === 9 && webps.every((x) => x.riff && x.w === 804 && x.h === 1748 && x.bytes <= 100 * 1024) && webps.reduce((s, x) => s + x.bytes, 0) <= 600 * 1024,
    `the spin phone's 9 screen images are WebP at 2x (804x1748), at most 100 KB each and 600 KB together (${webps.map((x) => `${x.f.split('/').pop()} ${x.w}x${x.h} ${Math.round(x.bytes / 1024)}KB`).join(', ')})`);

  // Everything about the section, in page pixels.
  const MEASURE = `(() => {
    const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, r: b.right + scrollX, b: b.bottom + scrollY }; };
    const sec = document.querySelector('section.howitworks'), band = document.querySelector('section#band');
    const shown = [...document.querySelectorAll('body > section, main > section')].filter((s) => getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 0);
    const i = shown.indexOf(sec);
    const h2 = sec && sec.querySelector('h2'), how = sec && sec.querySelector('.howitworks__how'), logo = sec && sec.querySelector('.howitworks__logo'), works = sec && sec.querySelector('.howitworks__works');
    const bg = sec && sec.querySelector('.howitworks__bg'), stage = sec && sec.querySelector('.hiw-stage'), feats = sec && sec.querySelector('.howitworks__feats');
    const cs = (e) => e && getComputedStyle(e);
    const said = (e) => [...e.childNodes].map((n) => n.nodeType === 3 ? n.textContent : n.tagName === 'IMG' ? ' ' + (n.getAttribute('alt') || '') + ' ' : said(n)).join('');
    const label = sec && document.getElementById(sec.getAttribute('aria-labelledby') || '');
    const vw = document.documentElement.clientWidth;
    const fr = feats && feats.getBoundingClientRect();
    return {
      vw, sec: R(sec), id: sec && sec.id, afterBand: !!band && band.nextElementSibling === sec, next: i >= 0 && shown[i + 1] ? shown[i + 1].className.split(' ')[0] : null,
      nextTop: i >= 0 && shown[i + 1] ? R(shown[i + 1]).y : null, secZ: cs(sec).zIndex, secPos: cs(sec).position, bandZ: band && cs(band).zIndex, bandPos: band && cs(band).position,
      label: label === h2, h2tag: h2 && h2.tagName, said: h2 && said(h2).replace(/\\s+/g, ' ').trim(),
      h2: R(h2), h2pt: h2 && parseFloat(cs(h2).paddingTop), h2pos: h2 && cs(h2).position, rv: h2 && h2.classList.contains('rv'), rvIn: h2 && h2.classList.contains('rv--in'), opacity: h2 && cs(h2).opacity,
      how: R(how), howText: how && how.textContent, howFont: how && { fam: cs(how).fontFamily, w: cs(how).fontWeight, fs: parseFloat(cs(how).fontSize), color: cs(how).color },
      works: R(works), worksText: works && works.textContent, worksFont: works && { fam: cs(works).fontFamily, fs: parseFloat(cs(works).fontSize), tt: cs(works).textTransform, color: cs(works).color },
      logo: R(logo), logoSrc: logo && new URL(logo.currentSrc || logo.src).pathname, logoNat: logo && [logo.naturalWidth, logo.naturalHeight], logoAlt: logo && logo.getAttribute('alt'),
      bgKids: bg ? bg.children.length : -1, bgHidden: bg && bg.getAttribute('aria-hidden'), bg: R(bg),
      stage: R(stage), stageHidden: stage && stage.getAttribute('aria-hidden'), canvases: stage ? stage.querySelectorAll('canvas').length : -1,
      feats: feats && { text: feats.textContent.replace(/\\s+/g, ' ').trim(), w: fr.width, h: fr.height, clip: cs(feats).clipPath, items: feats.querySelectorAll('li').length },
      // (inside the stage, the screen's carousel copies and sprites are clipped by the screen: its box is what counts)
      past: sec ? [...sec.querySelectorAll('*')].filter((e) => { if (e.closest('.howitworks__feats') || e.closest('svg') || (e.closest('.hiw-stage') && e !== stage)) return false; const b = e.getBoundingClientRect(); return b.width > 0 && (b.right > vw + 0.5 || b.left < -0.5); }).map((e) => e.className || e.tagName) : [],
      fonts: document.fonts.check('500 20px Inter') && document.fonts.check('20px "Permanent Marker"'),
    };
  })()`;

  // The ink of each title part: shown alone vs none shown (the shots are of the title's region only).
  const vis = (sel, v) => ev(`document.querySelectorAll('${sel}').forEach((e) => e.style.setProperty('visibility', '${v}', 'important'))`);
  const PARTS = { how: '.howitworks__how', logo: '.howitworks__logo', works: '.howitworks__works' };
  const inkOf = async (clip) => {
    await vis('.hiwphone', 'hidden');   // the band's 3D phone hangs into the room over the title and repaints
    for (const s of Object.values(PARTS)) await vis(s, 'hidden');
    await frames(); await sleep(60);
    const base = await shot(clip), out = {};
    for (const [k, s] of Object.entries(PARTS)) {
      await vis(s, 'visible'); await frames(); await sleep(60);
      const A = await shot(clip); await vis(s, 'hidden');
      let l = 1e9, tp = 1e9, r = -1, b = -1;
      for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
        const a = A.at(x, y), c = base.at(x, y);
        if (Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) > 90) { if (x < l) l = x; if (x > r) r = x; if (y < tp) tp = y; if (y > b) b = y; }
      }
      out[k] = r < 0 ? null : [clip.x + l, clip.y + tp, clip.x + r + 1, clip.y + b + 1];
    }
    for (const s of Object.values(PARTS)) await vis(s, '');
    await vis('.hiwphone', '');
    return out;
  };
  // The call-outs' words (each call-out's text, in page px) and the phone's display quad (rest pose, page px).
  const CALLOUTS = `(() => { const st = document.querySelector('.hiw-stage').getBoundingClientRect();
    const cos = [...document.querySelectorAll('.hiw-chalk g[data-co]')].filter((g) => g.style.display !== 'none').map((g) => {
      const ts = [...g.querySelectorAll('text')].map((t) => t.getBoundingClientRect()).filter((b) => b.width > 0);
      if (!ts.length) return { id: g.dataset.co, box: null };
      return { id: g.dataset.co, s: g.dataset.s, box: [Math.min(...ts.map((b) => b.left)) - st.left, Math.min(...ts.map((b) => b.top)) - st.top, Math.max(...ts.map((b) => b.right)) - st.left, Math.max(...ts.map((b) => b.bottom)) - st.top] };
    });
    return { cos, quad: window.__spinPhone.quad(), L: window.__spinPhone.layout, screen: document.querySelector('.hiw-stage').dataset.screen }; })()`;

  // ================= the section at every size =================
  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`, wide = W >= WIDE;
    await load(W, H);
    const before = await ev(`(() => { const h = document.querySelector('.howitworks__title'); return h ? getComputedStyle(h).opacity : null; })()`);
    ok(before === '0', `${key}: before the section is reached its title is hidden to fade in (opacity ${before}, want 0)`);
    // The stage's height is reserved by the CSS before the spin phone starts (the section is far below).
    const pre = await ev(`(() => { const s = document.querySelector('.hiw-stage'); return s && { h: s.getBoundingClientRect().height, w: s.getBoundingClientRect().width, started: s.children.length }; })()`);
    await ev(`(() => { const s = document.createElement('style'); s.textContent = 'header, .nav, .floating-cta { visibility: hidden !important; }'; document.head.append(s); })()`);
    await toSection();
    const ready = await waitReady();
    ok(ready, `${key}: the spin phone is built and its screens loaded once the section is on screen`);
    await ev(`new Promise((r) => { const t0 = performance.now(); (function w() { const h = document.querySelector('.howitworks__title'); if (!h || (h.classList.contains('rv--in') && getComputedStyle(h).opacity === '1') || performance.now() - t0 > 4000) r(); else requestAnimationFrame(w); })(); })`);
    await ev(`(() => { const i = document.querySelector('.howitworks__logo'); return !i || (i.complete && i.naturalWidth) ? 1 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); }); })()`);
    await ev('document.fonts.ready.then(() => 1)'); await frames();
    const M = await ev(MEASURE);
    if (!M.sec || !M.stage) { ok(false, `${key}: no section.howitworks or stage`); continue; }

    // Where it is, what it says.
    ok(M.id === 'how-it-works' && M.afterBand, `${key}: the section (#${M.id}) is the band's next section (${M.afterBand ? 'yes' : 'no'})`);
    ok(M.next === 'pricing' && near(M.nextTop, M.sec.b, 0.5), `${key}: the next shown section is ${M.next}, starting ${M.nextTop == null ? '-' : f1(M.nextTop - M.sec.b)}px after this one ends (want pricing, 0)`);
    ok(M.label && M.h2tag === 'H2' && M.said === 'How Bolt works', `${key}: the section is labelled by its heading, which reads "${M.said}" (want "How Bolt works")`);
    ok(M.howText === 'How' && M.worksText === 'works' && M.logoAlt === 'Bolt', `${key}: the parts are "${M.howText}", the logo (alt "${M.logoAlt}"), "${M.worksText}"`);
    ok(/^"?Inter/.test(M.howFont.fam) && M.howFont.w === '500' && M.howFont.color === 'rgb(24, 10, 83)', `${key}: "How" is Inter 500 navy (${M.howFont.fam.split(',')[0]} ${M.howFont.w} ${M.howFont.color})`);
    ok(/^"?Permanent Marker/.test(M.worksFont.fam) && M.worksFont.tt === 'none' && M.worksFont.color === 'rgb(0, 0, 0)', `${key}: "works" is Permanent Marker in its lowercase glyphs, black (${M.worksFont.fam.split(',')[0]}, text-transform ${M.worksFont.tt}, ${M.worksFont.color})`);
    ok(M.logoSrc === `/${LOGO}` && M.logoNat[0] === 554 && M.logoNat[1] === 230, `${key}: the logo is ${M.logoSrc} (${M.logoNat.join('x')}; want /${LOGO}, 554x230)`);
    ok(M.rv && M.rvIn && M.opacity === '1', `${key}: the title fades in once the section is on screen (rv ${M.rv}, shown ${M.rvIn}, opacity ${M.opacity})`);
    ok(M.fonts, `${key}: Inter and Permanent Marker are loaded`);
    ok(M.secPos === 'relative' && M.bandPos === 'relative' && +M.secZ < +M.bandZ, `${key}: the section (z ${M.secZ}) stays under the band (z ${M.bandZ}), whose phone hangs over it`);
    ok(!M.past.length && M.sec.x === 0 && near(M.sec.w, M.vw, 0.5), `${key}: the section is the window's width (${f1(M.sec.w)} of ${M.vw}) and nothing in it reaches past the window${M.past.length ? ` (${M.past.join(', ')})` : ''}`);
    ok(M.bgKids === 0 && M.bgHidden === 'true' && M.bg && near(M.bg.y, M.sec.y, 0.5) && near(M.bg.h, M.sec.h, 0.5), `${key}: the background video's slot covers the section and is empty for now (${M.bgKids} child(ren))`);
    ok(M.feats && M.feats.items === 4 && M.feats.w <= 1 && M.feats.h <= 1 && SPEC_WORDS.every((w) => M.feats.text.includes(w)) && SPEC_WORDS.length === 10,
      `${key}: a visually hidden list of the four screens holds every call-out's words (${M.feats ? `${M.feats.items} items, ${f1(M.feats.w)}x${f1(M.feats.h)}` : 'none'}; missing: ${M.feats ? SPEC_WORDS.filter((w) => !M.feats.text.includes(w)).join(' / ') || 'none' : 'all'})`);

    // The title: above the stage, its ink centered, its size.
    const tu = M.howFont.fs / 52.664, wantTu = wide ? Math.max(M.vw / 1919, 28 / 52.664) : Math.min(28 / 52.664, (M.vw - 40) / 546);
    ok(near(tu, wantTu, 0.002) && near(M.worksFont.fs, 76.362 * tu, 0.05), `${key}: "How" ${f1(M.howFont.fs)}px (want ${f1(52.664 * wantTu)}), "works" ${f1(M.worksFont.fs)}px (Figma's proportion)`);
    ok(M.h2pos === 'relative' && near(M.h2.y, M.sec.y, 0.5) && M.h2.b <= M.stage.y + 0.5, `${key}: the title tops the section, above the stage (title ${f1(M.h2.y - M.sec.y)}-${f1(M.h2.b - M.sec.y)}, stage from ${f1(M.stage.y - M.sec.y)})`);
    const wantPt = wide ? clamp(0.045 * M.vw, 48, 72) : clamp(0.08 * M.vw, 32, 48);
    ok(near(M.h2pt, wantPt, 0.5), `${key}: ${f1(M.h2pt)}px over the title (want ${f1(wantPt)})`);
    const lineY = M.h2.y + M.h2pt;
    const ink = await inkOf({ x: 0, y: Math.floor(M.h2.y), width: M.vw, height: Math.ceil(M.h2.h + 4) });
    const xs = Object.values(ink).filter(Boolean);
    if (xs.length === 3) {
      const L = Math.min(...xs.map((q) => q[0])), R = Math.max(...xs.map((q) => q[2]));
      ok(near((L + R) / 2, M.vw / 2, 1.5), `${key}: the title's ink is centered on the page (${f1(L)}-${f1(R)}, middle ${f1((L + R) / 2)}, want ${f1(M.vw / 2)})`);
      const cx = M.how.x;
      const tol = Math.max(2.2, 2 / tu);
      for (const k of Object.keys(INK)) {
        const q = ink[k], fig = [(q[0] - cx) / tu + TITLE.x, (q[1] - lineY) / tu + TITLE.y, (q[2] - cx) / tu + TITLE.x, (q[3] - lineY) / tu + TITLE.y], d = fig.map((v, j) => v - INK[k][j]);
        ok(d.every((v) => Math.abs(v) <= tol), `${key}: "${k}" ink placed as in Figma's title: ${box(fig)} (want ${box(INK[k])}, within ${f1(tol)}; off ${box(d)})`);
      }
      if (wide) {
        // The band's 3D phone hangs into the section's top: it must stay 8px clear of the title's ink.
        const T = Math.min(...xs.map((q) => q[1]));
        await ev(`(() => { const s = document.createElement('style'); s.id = '__mag'; s.textContent = '.howitworks > * { visibility: hidden !important; } .howitworks { background: #ff00ff !important; }'; document.head.append(s); })()`);
        await frames(); await sleep(80);
        const strip = await shot({ x: Math.floor(L), y: Math.floor(M.sec.y), width: Math.ceil(R - L), height: Math.max(1, Math.ceil(T - M.sec.y)) });
        await ev(`document.getElementById('__mag').remove()`);
        let low = -1;
        for (let y = 0; y < strip.h; y++) for (let x = 0; x < strip.w; x++) { const [r, g, b] = strip.at(x, y); if (!(r > 235 && g < 30 && b > 235)) low = y; }
        ok(T - (M.sec.y + low + 1) >= 8, `${key}: the band's phone (down to ${low + 1}px into the section over the title's width) stays ${f1(T - M.sec.y - low - 1)}px clear of the title's ink (want at least 8)`);
      }
    } else ok(false, `${key}: the title's three parts drawn (have ${Object.keys(ink).filter((k) => ink[k]).join(', ')})`);

    // The stage: size, place, reserved before the script runs.
    const SW = Math.min(M.vw - 32, 1920);
    let wantH;
    if (wide) wantH = Math.round(clamp(SW * 0.6, 560, 820));
    else { const fs = clamp(SW * 0.056, 17, 24), zone = Math.round(fs * 5); wantH = Math.round(clamp(SW * 1.12, 360, 600)) + 2 * zone; }
    ok(near(M.stage.w, SW, 0.6) && near(M.stage.x, (M.vw - SW) / 2, 0.6) && near(M.stage.h, wantH, 0.6) && near(M.stage.b, M.sec.b, 0.5), `${key}: the stage is ${f1(M.stage.w)}x${f1(M.stage.h)} at ${f1(M.stage.x)}, ending the section (want ${f1(SW)}x${wantH}, 16px sides, centered)`);
    ok(pre && pre.started === 0 && near(pre.h, wantH, 1.5), `${key}: the CSS reserves the stage's ${wantH}px before the spin phone starts (${pre ? `${f1(pre.h)}px, ${pre.started} layer(s) then` : 'no stage'}): nothing moves when it does`);
    ok(M.stageHidden === 'true' && M.canvases === 1, `${key}: the stage is decoration (aria-hidden ${M.stageHidden}) with its one phone canvas (${M.canvases})`);

    // Each screen, held after its call-outs are written: words inside the stage, clear of each other and of the phone.
    for (let s = 0; s < 4; s++) {
      await ev(`window.__spinPhone.setT(${HOLD[s]})`); await frames();
      const C = await ev(CALLOUTS);
      const phone = grow(C.quad, 1.045);
      const cos = C.cos, n = cos.length, want = wide ? (SCREENS[s] === 'calls' || SCREENS[s] === 'call-detail' ? 3 : 2) : 2;
      ok(C.screen === SCREENS[s] && n === want && cos.every((c) => c.box), `${key} ${SCREENS[s]}: its ${want} call-outs written (screen ${C.screen}, ${n} shown)`);
      const bx = cos.filter((c) => c.box);
      const out = bx.filter((c) => c.box[0] < -0.5 || c.box[2] > C.L.W + 0.5 || c.box[1] < -0.5 || c.box[3] > C.L.H + 0.5);
      ok(!out.length, `${key} ${SCREENS[s]}: every call-out's words inside the stage${out.length ? ` (out: ${out.map((c) => `${c.id} ${box(c.box)}`).join('; ')})` : ''}`);
      const hits = [];
      for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) if (boxesMeet(bx[i].box, bx[j].box)) hits.push(`${bx[i].id} / ${bx[j].id}`);
      ok(!hits.length, `${key} ${SCREENS[s]}: no call-out's words over another's${hits.length ? ` (${hits.join(', ')})` : ''}`);
      const onPhone = bx.filter((c) => boxMeetsPoly(c.box, phone));
      ok(!onPhone.length, `${key} ${SCREENS[s]}: no call-out's words over the phone${onPhone.length ? ` (${onPhone.map((c) => `${c.id} ${box(c.box)}`).join('; ')})` : ''}`);
    }
    await ev('window.__spinPhone.play()');
    console.log(`${key}: section ${f1(M.sec.w)}x${f1(M.sec.h)}, title ${box([M.h2.x, M.h2.y - M.sec.y, M.h2.w, M.h2.h])}, stage ${box([M.stage.x, M.stage.y - M.sec.y, M.stage.w, M.stage.h])}, next ${M.next}`);
  }

  // ================= the spin phone itself (1920x1080) =================
  if (!process.env.SIZES || process.env.SIZES.includes('1920x1080')) {
    console.log('spin phone: lazy start, clock, frames against the reference, reduced motion');
    await load(1920, 1080);
    // Nothing of it before the section nears the screen.
    const early = await ev(`(() => ({ layers: document.querySelector('.hiw-stage').children.length, api: !!window.__spinPhone }))()`);
    const earlyImgs = await spinImgs();
    ok(early.layers === 0 && !early.api && earlyImgs === 0, `lazy: at the page's top the spin phone has not started (${early.layers} layer(s), ${earlyImgs} screen image(s) fetched)`);
    await ev(`(() => { const s = document.createElement('style'); s.textContent = 'header, .nav, .floating-cta, .hiwphone { visibility: hidden !important; }'; document.head.append(s); })()`);
    await toSection();
    ok(await waitReady(), 'lazy: on reaching the section it starts and loads its screens');
    // The clock runs on screen and stops off it.
    await ev('window.__spinPhone.play()'); await sleep(300);
    const t0 = await ev('window.__spinPhone.t'); await sleep(700); const t1 = await ev('window.__spinPhone.t');
    ok(await ev('window.__spinPhone.running') && t1 - t0 > 0.4, `clock: on screen it runs (${(t1 - t0).toFixed(2)}s in 0.7s)`);
    await ev(`scrollTo({ top: 0, behavior: 'instant' })`); await settle(); await sleep(300);
    const t2 = await ev('window.__spinPhone.t'); await sleep(800); const t3 = await ev('window.__spinPhone.t');
    ok(!(await ev('window.__spinPhone.running')) && t3 === t2, `clock: off screen it stops (running ${await ev('window.__spinPhone.running')}, ${(t3 - t2).toFixed(2)}s in 0.8s)`);
    await toSection(); await sleep(400);
    ok(await ev('window.__spinPhone.running'), 'clock: back on screen it runs again');
    // Frames against Claude Design's reference render: the stage alone, the title out of the way.
    const st = await ev(`(() => { const r = document.querySelector('.hiw-stage').getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; })()`);
    ok(near(st.w, 1888, 0.5) && near(st.h, 820, 0.5), `frames: the stage is the reference's 1888x820 (${f1(st.w)}x${f1(st.h)})`);
    const quarterAt = async (tt) => { await ev(`window.__spinPhone.setT(${tt})`); await frames(); await sleep(40); return quarter(await shot({ x: st.x, y: st.y, width: 1888, height: 820 })); };
    for (const tt of REF_T) {
      const q = await quarterAt(tt), ref = decodePng(readFileSync(join(ROOT, 'tools/how-it-works/ref', `t${tt}.png`)));
      const d = diffStats(q, ref);
      ok(ref.w === q.w && ref.h === q.h && d.mean <= 2.5 && d.big <= 0.01, `frames: at ${tt}s the stage matches the reference render (mean ${d.mean.toFixed(2)} levels, ${(d.big * 100).toFixed(2)}% off by >40; want <= 2.5 and 1%)`);
    }
    const a1 = await quarterAt(9.3); await quarterAt(2.0); const a2 = await quarterAt(9.3);
    let same = 0; for (let i = 0; i < a1.px.length; i++) if (Math.abs(a1.px[i] - a2.px[i]) <= 1) same++;
    ok(same / a1.px.length > 0.999, `frames: the same time draws the same frame (${(same / a1.px.length * 100).toFixed(3)}% equal)`);
    await ev('window.__spinPhone.play()');

    // Reduced motion: one still frame, the first screen, its call-outs written, no wind.
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await load(1920, 1080);
    await ev(`(() => { const s = document.createElement('style'); s.textContent = 'header, .nav, .floating-cta, .hiwphone { visibility: hidden !important; }'; document.head.append(s); })()`);
    await toSection();
    ok(await waitReady(), 'reduced motion: the spin phone is built');
    await sleep(400);
    const rm = await ev(`(() => { const st = document.querySelector('.hiw-stage'); const shown = [...st.querySelectorAll('.hiw-chalk g[data-co]')].filter((g) => g.style.display !== 'none');
      const written = shown.length > 0 && shown.every((g) => { const ids = [...g.querySelectorAll('g[mask]')].map((m) => m.getAttribute('mask').slice(5, -1)); return ids.every((id) => { const r = document.getElementById(id).querySelector('rect'); return r && +r.getAttribute('width') > 0; }); });
      const wind = [...st.querySelectorAll('.hiw-amb > g')].slice(0, 2).map((g) => g.style.display);
      return { running: window.__spinPhone.running, screen: st.dataset.screen, shown: shown.map((g) => g.dataset.co), written, wind }; })()`);
    const r1 = quarter(await shot({ x: st.x, y: st.y, width: 1888, height: 820 })); await sleep(900); const r2 = quarter(await shot({ x: st.x, y: st.y, width: 1888, height: 820 }));
    let still = 0; for (let i = 0; i < r1.px.length; i++) if (Math.abs(r1.px[i] - r2.px[i]) <= 1) still++;
    ok(!rm.running && rm.screen === 'calls' && rm.shown.length === 3 && rm.written && rm.wind.every((d) => d === 'none') && still / r1.px.length > 0.999,
      `reduced motion: one still frame of the first screen, its call-outs written, no wind (${JSON.stringify(rm)}, ${(still / r1.px.length * 100).toFixed(3)}% unchanged over 0.9s)`);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  }
  console.log(bad ? `FAIL ${bad} of ${good + bad}` : `PASS ${good} checks`);
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300);
  rmSync(PROFILE, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
