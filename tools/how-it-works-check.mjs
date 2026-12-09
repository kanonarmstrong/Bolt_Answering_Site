// AFMBP-2780 — the home page's "How bolt works" section (Figma Website 3036:2859, the section's frame 3061:1452),
// right under the "More jobs. Less hassle." band. At every size in SIZES this proves:
//   - it is the band's next section and the page's next shown section after it is pricing (nothing in between);
//   - its heading reads "How Bolt works" (the logo's alt text between the words), its parts in Inter 500 navy and
//     Permanent Marker black in its lowercase glyphs, the logo the Figma image (assets/how-it-works-logo.png), and
//     it fades in like the other sections' titles once the section is on screen;
//   - the owner's video: one frame, the owner's Streamable embed (mbeafi, muted, autoplay, no controls), loaded as
//     it nears the screen, decorative (aria-hidden, not focusable, takes no clicks), 16:9, covering its box with
//     1px to spare on each side and centered both ways, nothing over it (the owner took Figma's 20% shade off,
//     AFMBP-2788): the frame is all its box holds;
//   - 861px and wider (where the band's phone hangs over the section, as in Figma): the section has the Figma
//     frame's shape (1919 x 886) at the page's width, the video covers it all, the title's box is Figma's
//     (102, 687.7, logo-tall) and the ink of "How", the logo and "works" lands where Figma's does (scaled), within
//     max(2.2 Figma px, 2 px);
//   - 860px and narrower (the owner's phone layout): the video zoomed in: a square box the page's width that it
//     covers top to bottom, its crop showing every word and arrow the video draws (CALLOUTS, with 1% to spare), the
//     section nothing but that square, right under the band (AFMBP-2786: no white strip); the title over the video
//     in the square's bottom-right corner (its letters 3.6% of the square in from the right and the bottom), sized
//     with the square (1 Figma px = the square / 933.6: "How" 22px at 390), its three parts placed as in Figma's
//     title, and its top below everything the video draws under it over the whole loop (SKY), by 2% of the square;
//   - the section stays under the band (the band's phone is drawn over it) and nothing in it reaches past the window.
// Run: node tools/how-it-works-check.mjs [siteRoot]      SIZES=1440x900,390x844 runs only those.
//      NC=<name> mutates the SERVED copy (see MUTATE); each must FAIL.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1 (the video's frame stays empty).
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { inflateSync } from 'node:zlib';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SIZES = (process.env.SIZES || '2560x1300,1920x1080,1919x1000,1728x1000,1440x900,1366x768,1280x800,1025x768,1024x768,900x1000,861x900,860x900,768x1024,630x900,430x932,390x844,360x740,320x640')
  .split(',').map((s) => s.split('x').map(Number));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
// The owner's embed (their snippet's src), as the page must load it.
const VIDEO = 'https://streamable.com/e/mbeafi?autoplay=1&muted=1&nocontrols=1';
// Figma's logo image (node 3068:990's fill), as committed.
const LOGO = 'assets/how-it-works-logo.png';
const LOGO_SHA = '3f9bfaffa4f183830a4fda5581d34427d4980ac0a3cb819db77d65a54664d4b8';
// Figma's frame and title, in its pixels: the frame 1919 x 886; the title's box (the logo's box: its words sit on
// one line with it) at 102, 687.698, 66.833 tall; the ink of each part [left, top, right, bottom] (the 1919-wide
// render of 3061:1452, dark pixels).
const FRAME = { w: 1919, h: 886 };
const TITLE = { x: 102, y: 687.698, h: 66.833 };
const INK = { how: [106, 709, 212, 748], logo: [227, 688, 387, 754], works: [401, 700, 642, 750] };
// Where the video's words and arrows reach, as shares of its width, over its whole loop (frames 0.25 s apart, its
// phone's spins included; dark or callout-blue ink): the phone layout's square crop must show all of it.
const CALLOUTS = [0.2672, 0.7859], SPARE = 0.01;
// The lowest the video draws anything (its phone's outline and screen, the words and arrows: dark or callout-blue ink)
// over its whole loop, in the phone layout's square, per 10px band of a 390px square (band i = x 10i..10i+9), as y
// in px of that square (0: nothing): frames 0.25 s apart, the crop the CSS gives (24.68%-80.64% of the video's width).
const SKY = [0, 169.0, 167.9, 180.9, 210.2, 211.2, 211.2, 211.2, 299.0, 304.4, 307.7, 318.5, 321.8, 325.0, 327.2, 329.3, 330.4,
  331.5, 331.5, 329.3, 318.5, 284.9, 280.6, 289.2, 289.2, 288.2, 288.2, 288.2, 288.2, 287.1, 242.7, 234.0, 234.0, 235.1, 235.1,
  230.8, 230.8, 225.3, 0];
const sky = (x0, x1, S) => { let m = 0; for (let i = 0; i < SKY.length; i++) if (10 * (i + 1) * S / 390 > x0 && 10 * i * S / 390 < x1) m = Math.max(m, SKY[i] * S / 390); return m; };
const pct = (v) => `${(v * 100).toFixed(1)}%`;
const WIDE = 861;       // from here up, Figma's frame (the band's computer layout starts here too)

// Negative controls: [served file, text, replacement] or a list of them; each text must be in its file.
const MUTATE = {
  // No video.
  novideo: ['index.html', '<iframe class="howitworks__vidframe" tabindex="-1" title="" allow="autoplay; fullscreen" loading="lazy" src="https://streamable.com/e/mbeafi?autoplay=1&amp;muted=1&amp;nocontrols=1"></iframe>', ''],
  // The embed with sound (no muted=1: browsers then refuse to autoplay it).
  sound: ['index.html', 'mbeafi?autoplay=1&amp;muted=1&amp;nocontrols=1', 'mbeafi?autoplay=1&amp;nocontrols=1'],
  // Loaded with the page, not as it nears the screen.
  eager: ['index.html', 'loading="lazy" src="https://streamable.com/e/mbeafi', 'src="https://streamable.com/e/mbeafi'],
  // The owner's snippet pasted as is: a 16:9 box in the flow, so the section grows and the title sits under it.
  snippet: ['index.html', '<iframe class="howitworks__vidframe" tabindex="-1" title="" allow="autoplay; fullscreen" loading="lazy" src="https://streamable.com/e/mbeafi?autoplay=1&amp;muted=1&amp;nocontrols=1"></iframe>', '<div style="position:relative; width:100%; height:0px; padding-bottom:56.250%"><iframe allow="fullscreen;autoplay" allowfullscreen height="100%" src="https://streamable.com/e/mbeafi?autoplay=1&muted=1&nocontrols=1" width="100%" style="border:none; width:100%; height:100%; position:absolute; left:0px; top:0px; overflow:hidden;"></iframe></div>'],
  // Figma's 20% black shade back over the video (before the owner's AFMBP-2788).
  shade: ['index.html', 'nocontrols=1"></iframe>', 'nocontrols=1"></iframe><div class="howitworks__shade" style="position:absolute;inset:0;background:rgba(0,0,0,.2)"></div>'],
  // The section in the video's own shape (16:9) on a computer: taller than Figma's frame.
  ratio: ['how-it-works.css', 'aspect-ratio: 1919 / 886; overflow: hidden;', 'aspect-ratio: 16 / 9; overflow: hidden;'],
  // The frame exactly the section's size (no 1px to spare: Safari can leave a hairline).
  exact: ['how-it-works.css', 'min-width: calc(100% + 2px); min-height: calc(100% + 2px);', 'min-width: 100%; min-height: 100%;'],
  // "works" in the .marker class's capitals, not Figma's lowercase glyphs.
  caps: ['how-it-works.css', 'letter-spacing: calc(-0.6583 * var(--tu)); text-transform: none; color: #000; }', 'letter-spacing: calc(-0.6583 * var(--tu)); color: #000; }'],
  // The title at a fixed 76px from the left (Figma's 102 at 1440) instead of scaling with the page.
  left: ['how-it-works.css', 'left: calc(102 * var(--u));', 'left: 76px;'],
  // The title at Figma's size whatever the page's width.
  fixed: ['how-it-works.css', '--tu: var(--u); }', '--tu: 1px; }'],
  // The nav's wordmark in place of Figma's logo image.
  logo: ['index.html', 'src="assets/how-it-works-logo.png?v=1"', 'src="assets/logo-wordmark.png"'],
  // The logo standing on the words' baseline (Figma: its bottom 7.43 below it).
  base: ['how-it-works.css', 'vertical-align: calc(-7.43 * var(--tu));', 'vertical-align: baseline;'],
  // "works" 10 Figma px further right.
  gap: ['how-it-works.css', '--hiw-mr: 12.6;', '--hiw-mr: 22.6;'],
  // Phones get the computer layout: the title over the video at Figma's scale.
  overlay: ['how-it-works.css', '@media (min-width: 861px) {', '@media (min-width: 0px) {'],
  // Phones: the whole 16:9 video, not zoomed in.
  whole: ['how-it-works.css', '.howitworks__bg { position: relative; overflow: hidden; aspect-ratio: 1 / 1;', '.howitworks__bg { position: relative; overflow: hidden; aspect-ratio: 16 / 9;'],
  // Phones: the square crop at the video's middle: the ends of the right-hand words are cut.
  midcrop: ['how-it-works.css', 'transform: translate(-52.66%, -50%);', 'transform: translate(-50%, -50%);'],
  // Phones: a closer crop (4:5): side words cut.
  closer: ['how-it-works.css', '.howitworks__bg { position: relative; overflow: hidden; aspect-ratio: 1 / 1;', '.howitworks__bg { position: relative; overflow: hidden; aspect-ratio: 4 / 5;'],
  // Phones: the title back above the video, on a white strip under the band (before AFMBP-2786).
  strip: ['how-it-works.css', 'position: absolute; z-index: 1; right: calc(3.6cqw + 8.9 * var(--tu)); bottom: 3.6cqw; margin: 0;', 'position: static; padding: 32px 20px 20px; text-align: center; margin: 0;'],
  // Phones: the title in the bottom-left corner.
  leftcorner: ['how-it-works.css', 'right: calc(3.6cqw + 8.9 * var(--tu)); bottom: 3.6cqw;', 'left: 3.6cqw; bottom: 3.6cqw;'],
  // Phones: the title raised into the video's phone.
  high: ['how-it-works.css', 'right: calc(3.6cqw + 8.9 * var(--tu)); bottom: 3.6cqw;', 'right: calc(3.6cqw + 8.9 * var(--tu)); bottom: 16cqw;'],
  // Phones: the title at its old phone size ("How" 28px), not sized with the square.
  bigtitle: ['how-it-works.css', '--tu: calc(100cqw / 933.6); }', '--tu: calc(28px / 52.664); }'],
  // The logo without its alt text: the heading reads "How works".
  alt: ['index.html', 'alt="Bolt" width="554"', 'alt="" width="554"'],
  // The section over the band: the band's phone goes under it.
  over: ['how-it-works.css', '.howitworks { position: relative; z-index: 0;', '.howitworks { position: relative; z-index: 5;'],
  // Something between the band and the section.
  between: ['index.html', '  <!-- ===================== HOW BOLT WORKS ===================== -->', '  <section class="spacer" style="height:24px;background:#fff"></section>'],
  // The title with no reveal: shown before the section is reached (the other sections' titles fade in).
  noreveal: ['index.html', '<h2 class="howitworks__title rv"', '<h2 class="howitworks__title"'],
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

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-2780-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--use-angle=metal', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log(`  FAIL ${m}`); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const box = (q) => `[${q.map(f1).join(', ')}]`;

// The committed logo is Figma's image.
const logoSha = createHash('sha256').update(readFileSync(join(ROOT, LOGO))).digest('hex');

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

  ok(logoSha === LOGO_SHA, `${LOGO} is Figma's logo image (sha256 ${logoSha.slice(0, 12)}…, want ${LOGO_SHA.slice(0, 12)}…)`);

  // Everything about the section, in page pixels.
  const MEASURE = `(() => {
    const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, r: b.right + scrollX, b: b.bottom + scrollY }; };
    const sec = document.querySelector('section.howitworks'), band = document.querySelector('section#band');
    const shown = [...document.querySelectorAll('body > section, main > section')].filter((s) => getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 0);
    const i = shown.indexOf(sec);
    const h2 = sec && sec.querySelector('h2'), how = sec && sec.querySelector('.howitworks__how'), logo = sec && sec.querySelector('.howitworks__logo'), works = sec && sec.querySelector('.howitworks__works');
    const bg = sec && sec.querySelector('.howitworks__bg'), fr = bg ? [...bg.querySelectorAll('iframe')] : [], kids = bg ? [...bg.children].map((e) => e.tagName + (e.className ? '.' + String(e.className).split(' ')[0] : '')) : [];
    const cs = (e) => e && getComputedStyle(e);
    // The heading's text as a screen reader gets it: text, and each image's alt.
    const said = (e) => [...e.childNodes].map((n) => n.nodeType === 3 ? n.textContent : n.tagName === 'IMG' ? ' ' + (n.getAttribute('alt') || '') + ' ' : said(n)).join('');
    const label = sec && document.getElementById(sec.getAttribute('aria-labelledby') || '');
    const all = sec ? [...sec.querySelectorAll('*')].filter((e) => !e.closest('.howitworks__bg') || e.classList.contains('howitworks__bg')) : [];
    const vw = document.documentElement.clientWidth;   // the page's width (a wider page, as at 360px today, widens innerWidth)
    return {
      vw, sy: scrollY, sec: R(sec), id: sec && sec.id, afterBand: !!band && band.nextElementSibling === sec, next: i >= 0 && shown[i + 1] ? shown[i + 1].className.split(' ')[0] : null,
      nextTop: i >= 0 && shown[i + 1] ? R(shown[i + 1]).y : null, secZ: cs(sec).zIndex, secPos: cs(sec).position, bandZ: band && cs(band).zIndex, bandPos: band && cs(band).position,
      secOverflow: cs(sec).overflowX, bgOverflow: bg && cs(bg).overflowX, bandB: band && R(band).b,
      label: label === h2, h2tag: h2 && h2.tagName, said: h2 && said(h2).replace(/\\s+/g, ' ').trim(), firstChild: sec && sec.firstElementChild === h2,
      h2: R(h2), h2pad: h2 && { l: parseFloat(cs(h2).paddingLeft), r: parseFloat(cs(h2).paddingRight), t: parseFloat(cs(h2).paddingTop), b: parseFloat(cs(h2).paddingBottom) }, h2pos: h2 && cs(h2).position,
      rv: h2 && h2.classList.contains('rv'), rvIn: h2 && h2.classList.contains('rv--in'), opacity: h2 && cs(h2).opacity,
      how: R(how), howText: how && how.textContent, howFont: how && { fam: cs(how).fontFamily, w: cs(how).fontWeight, fs: parseFloat(cs(how).fontSize), ls: parseFloat(cs(how).letterSpacing), color: cs(how).color },
      works: R(works), worksText: works && works.textContent, worksFont: works && { fam: cs(works).fontFamily, w: cs(works).fontWeight, fs: parseFloat(cs(works).fontSize), tt: cs(works).textTransform, color: cs(works).color },
      logo: R(logo), logoSrc: logo && new URL(logo.currentSrc || logo.src).pathname, logoNat: logo && [logo.naturalWidth, logo.naturalHeight], logoAlt: logo && logo.getAttribute('alt'), logoFit: logo && cs(logo).objectFit,
      bg: R(bg), bgHidden: bg && bg.getAttribute('aria-hidden'), frames: fr.length, frame: R(fr[0]), src: fr[0] && fr[0].getAttribute('src'), lazy: fr[0] && fr[0].getAttribute('loading'),
      tab: fr[0] && fr[0].getAttribute('tabindex'), allow: fr[0] && fr[0].getAttribute('allow'), fpe: fr[0] && cs(fr[0]).pointerEvents, bgpe: bg && cs(bg).pointerEvents,
      kids, over: bg ? [...sec.querySelectorAll('*')].filter((e) => !e.closest('.howitworks__bg') && !e.closest('h2') && e !== bg).map((e) => e.tagName) : [],
      past: all.filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.right > vw + 0.5 || b.left < -0.5); }).map((e) => e.className || e.tagName),
      fonts: document.fonts.check('500 20px Inter') && document.fonts.check('20px "Permanent Marker"'),
    };
  })()`;

  // The ink of each title part: shown alone vs none shown (the shots are of the title's region only).
  const vis = (sel, v) => ev(`document.querySelectorAll('${sel}').forEach((e) => e.style.setProperty('visibility', '${v}', 'important'))`);
  const PARTS = { how: '.howitworks__how', logo: '.howitworks__logo', works: '.howitworks__works' };
  // The page must hold still: a 1px scroll (scroll anchoring as something above settles) moves everything.
  const settle = () => ev(`new Promise((r) => { const s = document.querySelector('section.howitworks'); let last = null, same = 0; const t0 = performance.now(); (function w() { const y = s.getBoundingClientRect().top + ',' + scrollY; if (y === last) same++; else { same = 0; last = y; } if (same >= 6 || performance.now() - t0 > 5000) r(); else setTimeout(w, 50); })(); })`);
  const inkOf = async (clip) => {
    for (let k = 0; k < 3; k++) { await settle(); const r = await inkOnce(clip); if (r) return r; }
    return {};
  };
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
      out[k] = r < 0 ? null : [clip.x + l, clip.y + tp, clip.x + r + 1, clip.y + b + 1];
    }
    for (const s of Object.values(PARTS)) await vis(s, '');
    return (await ev('scrollY')) === sy0 ? out : null;
  };

  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`, wide = W >= WIDE;
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?bolt_qa=1` });
    await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 200)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
    // Before the section is reached its title waits to fade in, like the other sections' titles.
    const before = await ev(`(() => { const h = document.querySelector('.howitworks__title'); return h ? getComputedStyle(h).opacity : null; })()`);
    ok(before === '0', `${key}: before the section is reached its title is hidden to fade in (opacity ${before}, want 0)`);
    await ev(`(() => { const s = document.createElement('style'); s.textContent = 'header, .nav, .floating-cta, .hiwphone { visibility: hidden !important; }'; document.head.append(s); })()`);
    await ev(`(() => { const s = document.querySelector('section.howitworks'); if (s) scrollTo(0, Math.round(s.getBoundingClientRect().top + scrollY - Math.max(0, (innerHeight - s.getBoundingClientRect().height) / 2))); })()`);
    await ev(`new Promise((r) => { const t0 = performance.now(); (function w() { const h = document.querySelector('.howitworks__title'); if (!h || (h.classList.contains('rv--in') && getComputedStyle(h).opacity === '1') || performance.now() - t0 > 4000) r(); else setTimeout(w, 50); })(); })`);
    await ev(`(() => { const i = document.querySelector('.howitworks__logo'); return !i || (i.complete && i.naturalWidth) ? 1 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); }); })()`);
    await ev('document.fonts.ready.then(() => 1)'); await frames();
    const M = await ev(MEASURE);
    if (!M.sec) { ok(false, `${key}: no section.howitworks`); continue; }
    const u = M.sec.w / FRAME.w;

    // Where it is, what it says.
    ok(M.id === 'how-it-works' && M.afterBand, `${key}: the section (#${M.id}) is the band's next section (${M.afterBand ? 'yes' : 'no'})`);
    ok(M.next === 'pricing' && near(M.nextTop, M.sec.b, 0.5), `${key}: the next shown section is ${M.next}, starting ${M.nextTop == null ? '-' : f1(M.nextTop - M.sec.b)}px after this one ends (want pricing, 0)`);
    ok(M.label && M.h2tag === 'H2' && M.said === 'How Bolt works', `${key}: the section is labelled by its heading, which reads "${M.said}" (want "How Bolt works")`);
    ok(M.howText === 'How' && M.worksText === 'works' && M.logoAlt === 'Bolt', `${key}: the parts are "${M.howText}", the logo (alt "${M.logoAlt}"), "${M.worksText}"`);
    ok(/^"?Inter/.test(M.howFont.fam) && M.howFont.w === '500' && M.howFont.color === 'rgb(24, 10, 83)', `${key}: "How" is Inter 500 navy (${M.howFont.fam.split(',')[0]} ${M.howFont.w} ${M.howFont.color})`);
    ok(/^"?Permanent Marker/.test(M.worksFont.fam) && M.worksFont.tt === 'none' && M.worksFont.color === 'rgb(0, 0, 0)', `${key}: "works" is Permanent Marker in its lowercase glyphs, black (${M.worksFont.fam.split(',')[0]}, text-transform ${M.worksFont.tt}, ${M.worksFont.color})`);
    ok(M.logoSrc === `/${LOGO}` && M.logoNat[0] === 554 && M.logoNat[1] === 230 && M.logoFit === 'cover', `${key}: the logo is ${M.logoSrc} (${M.logoNat.join('x')}, object-fit ${M.logoFit}; want /${LOGO}, 554x230, cover)`);
    ok(M.rv && M.rvIn && M.opacity === '1', `${key}: the title fades in once the section is on screen (rv ${M.rv}, shown ${M.rvIn}, opacity ${M.opacity})`);
    ok(M.fonts, `${key}: Inter and Permanent Marker are loaded`);

    // The video.
    ok(M.frames === 1 && M.src === VIDEO, `${key}: one video frame, the owner's embed (${M.frames} frame(s), src ${M.src})`);
    ok(M.lazy === 'lazy' && M.tab === '-1' && M.bgHidden === 'true' && /autoplay/.test(M.allow || '') && M.fpe === 'none' && M.bgpe === 'none', `${key}: the video loads as it nears the screen and is decorative (loading ${M.lazy}, tabindex ${M.tab}, aria-hidden ${M.bgHidden}, allow "${M.allow}", pointer-events ${M.fpe}/${M.bgpe})`);
    const F = M.frame, B = M.bg;
    if (F && B) {
      const oL = B.x - F.x, oR = F.r - B.r, oT = B.y - F.y, oB = F.b - B.b;
      if (wide) ok(near(F.w / F.h, 16 / 9, 0.01) && Math.min(oL, oR, oT, oB) >= 0.9 && near(oL, oR, 0.6) && near(oT, oB, 0.6), `${key}: the video (16:9, ${f1(F.w)}x${f1(F.h)}) covers its box with 1px to spare, centered (past each side: ${[oL, oR, oT, oB].map(f1).join(', ')})`);
      else {
        // The square shows a window of the video's width: every word and arrow must be in it.
        const vl = oL / F.w, vr = (oL + B.w) / F.w;
        ok(near(F.w / F.h, 16 / 9, 0.01) && Math.min(oL, oR, oT, oB) >= 0.9 && near(oT, oB, 0.6) && vl <= CALLOUTS[0] - SPARE && vr >= CALLOUTS[1] + SPARE,
          `${key}: the video (16:9, ${f1(F.w)}x${f1(F.h)}) covers its box top to bottom with 1px to spare (past each side: ${[oL, oR, oT, oB].map(f1).join(', ')}) and shows ${pct(vl)}-${pct(vr)} of its width (want every word and arrow, ${pct(CALLOUTS[0])}-${pct(CALLOUTS[1])}, with ${pct(SPARE)} to spare)`);
      }
    } else ok(false, `${key}: no video frame or box`);
    ok(M.kids.length === 1 && M.kids[0] === 'IFRAME.howitworks__vidframe' && !M.over.length, `${key}: nothing over the video but the title: its box holds only the frame (${M.kids.join(', ')}; want IFRAME.howitworks__vidframe, no shade: AFMBP-2788)${M.over.length ? `; other layers ${M.over.join(', ')}` : ''}`);

    // Under the band; nothing past the window.
    ok(M.secPos === 'relative' && M.bandPos === 'relative' && +M.secZ < +M.bandZ, `${key}: the section (z ${M.secZ}) stays under the band (z ${M.bandZ}), whose phone hangs over it`);
    ok(!M.past.length && M.sec.x === 0 && near(M.sec.w, M.vw, 0.5), `${key}: the section is the window's width (${f1(M.sec.w)} of ${M.vw}) and nothing in it reaches past the window${M.past.length ? ` (${M.past.join(', ')})` : ''}`);

    const tolF = (tu) => Math.max(2.2, 2 / tu);
    const clipAround = (q) => ({ x: Math.max(0, Math.floor(q.x - 12)), y: Math.floor(q.y - 12), width: Math.min(M.vw, Math.ceil(q.w + 24)), height: Math.ceil(q.h + 24) });
    if (wide) {
      // Figma's frame at the page's width.
      ok(M.secOverflow === 'hidden' && near(M.sec.h, M.sec.w * FRAME.h / FRAME.w, 0.6), `${key}: the section is ${f1(M.sec.w)}x${f1(M.sec.h)}, Figma's frame's shape (want ${f1(M.sec.w * FRAME.h / FRAME.w)} tall), and crops the video`);
      ok(near(B.x, M.sec.x, 0.5) && near(B.y, M.sec.y, 0.5) && near(B.w, M.sec.w, 0.5) && near(B.h, M.sec.h, 0.5), `${key}: the video's box is the section (${box([B.x - M.sec.x, B.y - M.sec.y, B.w, B.h])})`);
      const want = [TITLE.x * u, TITLE.y * u, TITLE.h * u];
      ok(M.h2pos === 'absolute' && near(M.h2.x - M.sec.x, want[0], 0.6) && near(M.h2.y - M.sec.y, want[1], 0.6) && near(M.h2.h, want[2], 0.6), `${key}: the title's box is at ${box([M.h2.x - M.sec.x, M.h2.y - M.sec.y])}, ${f1(M.h2.h)} tall (want Figma's ${box(want.slice(0, 2))}, ${f1(want[2])})`);
      ok(near(M.howFont.fs, 52.664 * u, 0.05) && near(M.worksFont.fs, 76.362 * u, 0.05), `${key}: "How" ${f1(M.howFont.fs)}px, "works" ${f1(M.worksFont.fs)}px (want Figma's 52.664 and 76.362 at ${u.toFixed(4)}px each)`);
      const ink = await inkOf(clipAround(M.h2));
      for (const k of Object.keys(INK)) {
        const q = ink[k], fig = q && q.map((v, j) => (v - (j % 2 ? M.sec.y : M.sec.x)) / u), d = fig && fig.map((v, j) => v - INK[k][j]);
        ok(fig && d.every((v) => Math.abs(v) <= tolF(u)), `${key}: "${k}" ink at ${fig ? box(fig) : 'nowhere'} in Figma px (want ${box(INK[k])}, within ${f1(tolF(u))}; off ${d ? box(d) : '-'})`);
      }
    } else {
      // AFMBP-2786: the section is the square video right under the band; the title over it, bottom-right.
      const S = B.w, tu = M.howFont.fs / 52.664, wantTu = S / 933.6;
      ok(near(tu, wantTu, 0.002) && near(M.worksFont.fs, 76.362 * tu, 0.05), `${key}: "How" ${f1(M.howFont.fs)}px (want ${f1(52.664 * wantTu)}: 1 Figma px = the square / 933.6), "works" ${f1(M.worksFont.fs)}px (Figma's proportion)`);
      ok(M.h2pos === 'absolute' && near(B.x, 0, 0.5) && near(B.w, M.vw, 0.5) && near(B.h, B.w, 0.6) && near(B.y, M.sec.y, 0.5) && near(M.sec.b, B.b, 0.5) && near(M.bandB, M.sec.y, 0.5),
        `${key}: the section is the square video (${box([B.x, B.y - M.sec.y, B.w, B.h])}, section ${f1(M.sec.h)} tall), right under the band (the band ends at ${f1(M.bandB)}, the section starts at ${f1(M.sec.y)}): no strip; the title ${M.h2pos} over it`);
      ok(M.bgOverflow === 'hidden', `${key}: the video's box crops the video (overflow ${M.bgOverflow})`);
      const cx = M.how.x, cy = M.h2.y;   // Figma's title box starts where "How" does; the heading's box is the logo's
      ok(near(M.h2.h, TITLE.h * tu, 0.6), `${key}: the title's line is the logo's height (${f1(M.h2.h)}, want ${f1(TITLE.h * tu)})`);
      const ink = await inkOf(clipAround(M.h2));
      const xs = Object.values(ink).filter(Boolean);
      const L = Math.min(...xs.map((q) => q[0])), R = Math.max(...xs.map((q) => q[2])), T = Math.min(...xs.map((q) => q[1])), Bo = Math.max(...xs.map((q) => q[3]));
      ok(xs.length === 3 && near(B.r - R, 0.036 * S, 1.5) && near(B.b - Bo, 0.036 * S, 1.5), `${key}: the title's letters sit in the square's bottom-right corner, ${f1(B.r - R)}px in from its right and ${f1(B.b - Bo)}px from its bottom (want 3.6% of the square: ${f1(0.036 * S)})`);
      const low = sky(L - B.x, R - B.x, S), top = T - B.y;
      ok(xs.length === 3 && top - low >= 0.02 * S, `${key}: the title's top (${pct(top / S)} of the square) is below everything the video draws over it over its whole loop (lowest ${pct(low / S)}, the phone's tip): ${f1(top - low)}px clear, want at least ${f1(0.02 * S)} (2% of the square)`);
      for (const k of Object.keys(INK)) {
        const q = ink[k], fig = q && [(q[0] - cx) / tu + TITLE.x, (q[1] - cy) / tu + TITLE.y, (q[2] - cx) / tu + TITLE.x, (q[3] - cy) / tu + TITLE.y], d = fig && fig.map((v, j) => v - INK[k][j]);
        ok(fig && d.every((v) => Math.abs(v) <= tolF(tu)), `${key}: "${k}" ink placed as in Figma's title: ${fig ? box(fig) : 'nowhere'} (want ${box(INK[k])}, within ${f1(tolF(tu))}; off ${d ? box(d) : '-'})`);
      }
    }
    console.log(`${key}: section ${f1(M.sec.w)}x${f1(M.sec.h)}, title ${box([M.h2.x - M.sec.x, M.h2.y - M.sec.y, M.h2.w, M.h2.h])}, video box ${box([B.x - M.sec.x, B.y - M.sec.y, B.w, B.h])}, next ${M.next}`);
  }
  console.log(bad ? `FAIL ${bad} of ${good + bad}` : `PASS ${good} checks`);
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300);
  rmSync(PROFILE, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
