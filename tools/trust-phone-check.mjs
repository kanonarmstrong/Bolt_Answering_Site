// AFMBP-2804 + AFMBP-2805 (owner, 12-10): the trust section's heading switcher on phones and the trust cards' spacing.
// AFMBP-2856 (owner, 12-14): the trust cards' marker words and their strokes. AFMBP-2906 (owner, 12-20): the cards see-through.
//
//   - AFMBP-2804: on phones (630px and narrower, where the heading takes three lines: "Why", the switcher, "Pros trust
//     Bolt") the switcher's words are 20% bigger: the animation (assets/switcher.webp, 640x360) drawn 420px wide
//     (scale 0.656; it covered the 350px slot at 0.547), smaller only where its widest word wouldn't fit the heading's
//     width with 4px to spare each side. Every frame of the animation is decoded here (ImageDecoder) and the union of
//     their ink, turned with the slot (-5deg), must stay inside the window and clear of "Why" and "Pros trust Bolt"
//     (their glyph boxes, 2px to spare): the widest word, "HARD WORKING", never covers them. Wider than 630px the
//     switcher is as before (the slot clamp(350px, 34vw, 540px) covered by the animation). Nothing reaches past the
//     window on any size.
//   - AFMBP-2805: the three trust cards' padding 30% less top and bottom, clamp(19.6px, 2.1vw, 33.6px) (was
//     clamp(28px, 3vw, 48px)), and 20% less at the sides, clamp(22.4px, 2.4vw, 38.4px); the gap under each card's
//     title 16.8px (was 24px), measured from the title's box to the text's; every card's words inside its padding.
//   - AFMBP-2856 ("I have added underlines and changed the color of the font in the trust section boxes", Figma
//     3036:2860): "growth", "pros" and "contractors" in black Permanent Marker with no letter-spacing, each over its own
//     yellow paint-brush stroke: Figma's three vectors (the committed files' shas), at their tilts; each stroke's ink,
//     drawn alone, where Figma draws it against its word's ink (within 2.5px of a 26px word, 4 at the dry right end), at
//     every size, and clear of the text under the title.
//   - AFMBP-2906 ("make the container 12% transparent (... Do this to the containers in the Trust section too)", for the
//     mobile site): on phones (630px and narrower) 12% of what is behind a card shows through its ground (the section
//     painted a test color here), no more, no less, and only through its ground: the card and its words stay at full
//     strength. Wider the cards are solid #f9fbff, as before.
//
// Run: node tools/trust-phone-check.mjs [siteRoot]    NC=<name> mutates the SERVED copy only (see MUTATE); each must FAIL.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1, and every other request is answered here (204).
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';

const ROOT = resolve(process.argv[2] ?? new URL('..', import.meta.url).pathname);
const NC = process.env.NC || '';
const SIZES = [[320, 640], [360, 740], [390, 844], [430, 932], [600, 900], [630, 900], [631, 900], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
// AFMBP-2856: each marker word's stroke: its file (and Figma's bytes), its tilt, and where its ink stands against the
// word's, in px of Figma's 26px word: [its left - the word's left, its right - the word's right, its top - the word's
// bottom, its bottom - the word's bottom] (Figma's exports: the first card's at 3x, the others' in the section at 1x).
const STROKES = [
  { word: 'growth', file: 'trust-growth.svg', sha: '54c70d3ae7f63d4987b6fb0bc261f0319baddff83868abce80d6f0c7f90113d1', tilt: -2.36, at: [-2.7, -2, 1.3, 14.3] },
  { word: 'pros', file: 'trust-pros.svg', sha: '964b08fd48c8a2c5d48ae0a46f81163a0bcb5c982c141a3477dab8e65f1a8077', tilt: -2.36, at: [-4.4, -0.8, 3, 12] },
  { word: 'contractors', file: 'trust-contractors.svg', sha: 'd594aa5bcc859666c71c7dc0ff8a6aa2691a2127e92f881e3db498cfe854810f', tilt: -0.62, at: [-1.4, -6, 1.9, 14.3] },
];
const MUTATE = {
  // AFMBP-2856: the words navy again; spaced again (the shared .marker class's 0.5px); a stroke missing, level, 6px low,
  // and another word's.
  navyword: ['styles.css', '.card__title .marker{color:#000;', '.card__title .marker{color:inherit;'],
  spaced: ['styles.css', '.card__title .marker{color:#000;letter-spacing:0;', '.card__title .marker{color:#000;'],
  nostroke: ['styles.css', 'background-image:url("assets/brush/trust-growth.svg?v=1");', ''],
  levelstroke: ['styles.css', 'transform:rotate(-2.36deg);transform-origin:50% 39.64%', 'transform:none'],
  lowstroke: ['styles.css', '.brush--contractors::after{left:-.064em;top:1.2064em;', '.brush--contractors::after{left:-.064em;top:1.4371em;'],
  wrongstroke: ['styles.css', 'assets/brush/trust-pros.svg', 'assets/brush/trust-growth.svg'],
  // The switcher at its old size on phones (the 350px slot's 0.547).
  small: ['styles.css', 'width:min(420px,(100vw - 2 * var(--pad) - 8px) * 640 / 453)', 'width:min(350px,(100vw - 2 * var(--pad) - 8px) * 640 / 453)'],
  // The lines around it pulled in further: its words over "Why" and "Pros trust Bolt".
  tight: ['styles.css', '.th-slot{width:100%;height:108px;margin:-24px 0}', '.th-slot{width:100%;height:108px;margin:-52px 0}'],
  // No room check: the switcher 20% bigger with no cap on narrow phones (its words past the window at 320).
  nocap: ['styles.css', 'width:min(420px,(100vw - 2 * var(--pad) - 8px) * 640 / 453)', 'width:420px'],
  // The cards' old padding.
  cardpad: ['styles.css', 'padding:clamp(19.6px,2.1vw,33.6px) clamp(22.4px,2.4vw,38.4px);', 'padding:clamp(28px,3vw,48px);'],
  // AFMBP-2906: phones: the cards solid again; 20% see-through, not 12; their words see-through with them. The see-through
  // ground on tablets and computers too.
  cardsolid: ['styles.css', '@media (max-width:630px){.card{background:rgba(249,251,255,.88)}}\n', ''],
  cardthin: ['styles.css', '.card{background:rgba(249,251,255,.88)}', '.card{background:rgba(249,251,255,.8)}'],
  cardfade: ['styles.css', '.card{background:rgba(249,251,255,.88)}', '.card{background:rgba(249,251,255,.88)}.card__body{opacity:.88}'],
  cardall: ['styles.css', '@media (max-width:630px){.card{background:rgba(249,251,255,.88)}}', '.card{background:rgba(249,251,255,.88)}'],
  // The old gap under the cards' titles.
  cardgap: ['styles.css', 'line-height:1.25;margin-bottom:16.8px;', 'line-height:1.25;margin-bottom:24px;'],
};
if (NC && !MUTATE[NC]) { console.error(`unknown NC ${NC}; one of: ${Object.keys(MUTATE).join(', ')}`); process.exit(2); }
const MUT = NC ? [MUTATE[NC]] : [];
for (const [file, from] of MUT) if (!readFileSync(join(ROOT, file), 'utf8').includes(from)) { console.error(`NC ${NC}: text not found in ${file}: ${from}`); process.exit(2); }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
const PORT = 20000 + Math.floor(Math.random() * 10000), DBG = 30000 + Math.floor(Math.random() * 10000);
const srv = createServer((req, res) => {
  let f, body;
  try {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][/\\])+/, '');
    f = join(ROOT, p); if (statSync(f).isDirectory()) f = join(f, 'index.html');
    body = readFileSync(f);
  } catch { res.writeHead(404); res.end(); return; }
  for (const [file, from, to] of MUT) if (f === join(ROOT, file)) body = Buffer.from(body.toString('utf8').split(from).join(to));
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body);
}).listen(PORT, '127.0.0.1');
const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-trustphone-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const near = (a, b, t) => Math.abs(a - b) <= t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const f1 = (v) => (Math.round(v * 10) / 10).toString();
let passed = 0, failed = 0;
const ok = (c, msg) => { if (c) passed++; else { failed++; console.log(`  FAIL ${msg}`); } };

try {
  let t = null; for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 1; const pend = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const { res, rej } = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); return; }
    if (d.method === 'Fetch.requestPaused') { const { requestId, request } = d.params; if (request.method === 'GET' && request.url.startsWith(`http://127.0.0.1:${PORT}/`)) send('Fetch.continueRequest', { requestId }).catch(() => {}); else send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: [], body: '' }).catch(() => {}); } });
  const send = (method, params = {}) => new Promise((res, rej) => { const i = id++; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });

  // The switcher's ink in every frame of its animation (image px), decoded once.
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?bolt_qa=1&bolt_optout=1` });
  await ev(`new Promise((r) => { document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }); })`);
  const INK = await ev(`(async () => {
    const src = document.querySelector('img.switcher-video').getAttribute('src');
    const data = await (await fetch(src)).arrayBuffer();
    const dec = new ImageDecoder({ data, type: 'image/webp' }); await dec.tracks.ready;
    const n = dec.tracks.selectedTrack.frameCount; let u = null, w = 0, h = 0;
    for (let i = 0; i < n; i++) {
      const { image } = await dec.decode({ frameIndex: i }); w = image.displayWidth; h = image.displayHeight;
      const c = new OffscreenCanvas(w, h), g = c.getContext('2d'); g.drawImage(image, 0, 0); image.close();
      const px = g.getImageData(0, 0, w, h).data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 40) { u = u ? [Math.min(u[0], x), Math.min(u[1], y), Math.max(u[2], x + 1), Math.max(u[3], y + 1)] : [x, y, x + 1, y + 1]; }
    }
    return { n, w, h, u };
  })()`);
  ok(INK.n >= 2 && INK.w === 640 && INK.h === 360 && INK.u, `the switcher is an animation of ${INK.n} frames, ${INK.w}x${INK.h}, ink in [${INK.u}] (want 640x360)`);
  console.log(`switcher: ${INK.n} frames, ink union [${INK.u.join(', ')}] of ${INK.w}x${INK.h}`);

  for (const q of STROKES) { const sha = createHash('sha256').update(readFileSync(join(ROOT, 'assets/brush', q.file))).digest('hex'); ok(sha === q.sha, `assets/brush/${q.file} is Figma's stroke, unchanged (sha256 ${sha.slice(0, 12)}..., want ${q.sha.slice(0, 12)}...)`); }

  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`, phone = W <= 630;
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?bolt_qa=1&bolt_optout=1&cb=${Date.now()}` });
    await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 200)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
    const M = await ev(`(() => {
      const vw = innerWidth, pad = parseFloat(getComputedStyle(document.querySelector('.section__head')).paddingLeft);
      const head = document.querySelector('.trust__heading'), slot = head.querySelector('.th-slot'), img = slot.querySelector('img.switcher-video');
      const sb = slot.getBoundingClientRect(), sw = slot.offsetWidth, sh = slot.offsetHeight, iw = img.offsetWidth, ih = img.offsetHeight, cs = getComputedStyle(img);
      const m = new DOMMatrix(getComputedStyle(slot).transform), ang = Math.atan2(m.b, m.a) * 180 / Math.PI;
      const words = [...head.querySelectorAll('.th-word')].map((w) => { const g = document.createRange(); g.selectNodeContents(w); return { t: w.textContent, rs: [...g.getClientRects()].filter((q) => q.width > 0).map((q) => [q.left, q.top, q.right, q.bottom]) }; });
      const cards = [...document.querySelectorAll('.trust__cards .card')].map((c) => {
        const s = getComputedStyle(c), ti = c.querySelector('.card__title'), bo = c.querySelector('.card__body'), cr = c.getBoundingClientRect(), tr = ti.getBoundingClientRect(), br = bo.getBoundingClientRect();
        return { pt: parseFloat(s.paddingTop), pb: parseFloat(s.paddingBottom), pl: parseFloat(s.paddingLeft), pr: parseFloat(s.paddingRight), mb: parseFloat(getComputedStyle(ti).marginBottom),
          gap: br.top - tr.bottom, card: [cr.left, cr.top, cr.right, cr.bottom], ti: [tr.left, tr.top, tr.right, tr.bottom], bo: [br.left, br.top, br.right, br.bottom] };
      });
      return { vw, pad, center: [sb.left + sb.width / 2, sb.top + sb.height / 2], sw, sh, iw, ih, fit: cs.objectFit, ang, words, cards,
        scrollW: document.documentElement.scrollWidth, slotStyle: { w: getComputedStyle(slot).width, h: getComputedStyle(slot).height } };
    })()`);

    // ---- AFMBP-2805: the trust cards
    const wantV = clamp(0.021 * W, 19.6, 33.6), wantS = clamp(0.024 * W, 22.4, 38.4);
    ok(M.cards.length === 3 && M.cards.every((c) => near(c.pt, wantV, 0.05) && near(c.pb, wantV, 0.05) && near(c.pl, wantS, 0.05) && near(c.pr, wantS, 0.05)),
      `${key}: the cards' padding ${M.cards.map((c) => `${f1(c.pt)}/${f1(c.pr)}/${f1(c.pb)}/${f1(c.pl)}`).join(', ')} (top/right/bottom/left), want ${f1(wantV)} top and bottom (30% less) and ${f1(wantS)} at the sides (20% less)`);
    ok(M.cards.every((c) => near(c.mb, 16.8, 0.05) && near(c.gap, 16.8, 0.5)), `${key}: under each card's title ${M.cards.map((c) => `${f1(c.gap)}px (margin ${f1(c.mb)})`).join(', ')}, want 16.8 (30% less than 24)`);
    ok(M.cards.every((c) => c.ti[0] >= c.card[0] + c.pl - 0.5 && c.bo[2] <= c.card[2] - c.pr + 0.5 && c.bo[3] <= c.card[3] - c.pb + 0.5),
      `${key}: every card's words inside its padding`);

    // ---- AFMBP-2804: the switcher
    ok(M.scrollW <= W, `${key}: nothing reaches past the window (page ${M.scrollW}px wide)`);
    const sTo = (x, y) => { const a = M.ang * Math.PI / 180, dx = x - M.sw / 2, dy = y - M.sh / 2; return [M.center[0] + dx * Math.cos(a) - dy * Math.sin(a), M.center[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
    let s, ix, iy;
    if (phone) {
      const wantW = Math.min(420, (W - 2 * M.pad - 8) * 640 / 453);
      ok(near(M.iw, wantW, 0.6) && near(M.ih, wantW * 9 / 16, 0.6) && M.fit === 'fill' && near(M.sw, W - 2 * M.pad, 0.6) && near(M.sh, 108, 0.5) && near(M.ang, -5, 0.05),
        `${key}: the switcher drawn ${f1(M.iw)}x${f1(M.ih)} (${M.fit}) in a ${f1(M.sw)}x${f1(M.sh)} slot turned ${f1(M.ang)}deg, want ${f1(wantW)} wide (scale ${(wantW / 640).toFixed(3)}; 420 = 20% over the old 350), the heading's width, 108 tall, -5deg`);
      if (W >= 360) ok(near(M.iw / 640, 1.2 * 350 / 640, 0.002), `${key}: the switcher's words 20% bigger than before (scale ${(M.iw / 640).toFixed(3)}, want ${(1.2 * 350 / 640).toFixed(3)})`);
      s = M.iw / 640; ix = (M.sw - M.iw) / 2; iy = (M.sh - M.ih) / 2;
    } else {
      // Wider: as before: the slot clamp(350px, 34vw, 540px) x clamp(90px, 9vw, 112px), covered by the animation.
      const sw = clamp(0.34 * W, 350, 540), sh = clamp(0.09 * W, 90, 112);
      ok(near(M.sw, sw, 0.6) && near(M.sh, sh, 0.6) && near(M.iw, sw, 0.6) && near(M.ih, sh, 0.6) && M.fit === 'cover', `${key}: the switcher as before: slot ${f1(M.sw)}x${f1(M.sh)} covered (${M.fit}), want ${f1(sw)}x${f1(sh)}`);
      s = Math.max(sw / 640, sh / 360); ix = (sw - 640 * s) / 2; iy = (sh - 360 * s) / 2;
    }
    // The ink union of every frame, turned with the slot, in page px.
    const u = INK.u, poly = [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]].map(([x, y]) => sTo(ix + x * s, iy + y * s));
    const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
    if (phone) {
      ok(Math.min(...xs) >= 0 && Math.max(...xs) <= W, `${key}: the switcher's widest word inside the window (x ${f1(Math.min(...xs))}-${f1(Math.max(...xs))} of ${W})`);
      // Separating axes: the turned ink against each word's glyph box (2px to spare).
      const meets = (r) => {
        const R = [r[0] - 2, r[1] - 2, r[2] + 2, r[3] + 2], rp = [[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]];
        const axes = [[1, 0], [0, 1]]; for (let i = 0; i < 4; i++) { const a = poly[i], b = poly[(i + 1) % 4]; axes.push([-(b[1] - a[1]), b[0] - a[0]]); }
        return axes.every(([ax, ay]) => { const p1 = poly.map((p) => p[0] * ax + p[1] * ay), p2 = rp.map((p) => p[0] * ax + p[1] * ay); return Math.max(...p1) >= Math.min(...p2) && Math.max(...p2) >= Math.min(...p1); });
      };
      const hits = M.words.flatMap((w) => w.rs.filter(meets).map((r) => `"${w.t}" [${r.map(f1).join(', ')}]`));
      ok(!hits.length, `${key}: in every frame the switcher's words stay clear of "Why" and "Pros trust Bolt"${hits.length ? ` (meets ${hits.join('; ')}; ink ${poly.map((p) => p.map(f1).join(',')).join(' ')})` : ''}`);
      const why = M.words[0].rs, pros = M.words[1].rs;
      ok(why.length && pros.length && Math.max(...why.map((r) => r[3])) <= Math.min(...ys) + 30 && Math.min(...pros.map((r) => r[1])) >= Math.max(...ys) - 30,
        `${key}: three lines: "Why" above the switcher, "Pros trust Bolt" under it`);
    }
  }
  // ---- AFMBP-2856: the marker words and their strokes, each drawn alone, at every size
  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`;
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?bolt_qa=1&bolt_optout=1&cb=${Date.now()}` });
    await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 200)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
    await ev(`(() => { const s = document.createElement('style'); s.id = '__only'; document.head.append(s); const t = document.createElement('style'); t.textContent = '.rv-card { opacity: 1 !important; translate: none !important; transition: none !important; } header, .floating-cta, .card__body { visibility: hidden !important; } .card__title { color: transparent !important; }'; document.head.append(t); })()`);
    // The dark (or yellow) pixels around card i's title on the screen: their box, in CSS px of the window.
    const ink = async (i, css) => {
      await ev(`(() => { document.getElementById('__only').textContent = ${JSON.stringify(css)}; return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); })()`); await sleep(60);
      const png = (await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })).data;
      return ev(`(async () => { const im = new Image(); im.src = 'data:image/png;base64,${png}'; await im.decode(); const c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const b = document.querySelectorAll('.trust__cards .card__title')[${i}].getBoundingClientRect(), x0 = Math.max(0, Math.floor(b.left - 14)), y0 = Math.floor(b.top - 10), w = Math.min(im.width - x0, Math.ceil(b.width + 28)), h = Math.ceil(b.height + 26), d = g.getImageData(x0, y0, w, h).data;
        let q = null; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (765 - d[o] - d[o + 1] - d[o + 2] >= 220) q = q ? [Math.min(q[0], x), Math.min(q[1], y), Math.max(q[2], x + 1), Math.max(q[3], y + 1)] : [x, y, x + 1, y + 1]; }
        return q && [q[0] + x0, q[1] + y0, q[2] + x0, q[3] + y0]; })()`);
    };
    // ---- AFMBP-2906: each card's ground over a section painted a test color, 8px inside its left edge, half way down; nothing
    // of the card but its ground lets the paint through (its own opacity, and its words', stays 1).
    const PAINT = [200, 0, 200], a = W <= 630 ? 0.88 : 1, want = [249, 251, 255].map((v, j) => Math.round(v * a + PAINT[j] * (1 - a)));
    for (let i = 0; i < 3; i++) {
      await ev(`(() => { document.getElementById('__only').textContent = '.trust { background: rgb(${PAINT}) !important; }'; document.querySelectorAll('.trust__cards .card')[${i}].scrollIntoView({ block: 'center', behavior: 'instant' }); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); })()`); await sleep(120);
      const png = (await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })).data;
      const g = await ev(`(async () => { const im = new Image(); im.src = 'data:image/png;base64,${png}'; await im.decode(); const c = new OffscreenCanvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
        const e = document.querySelectorAll('.trust__cards .card')[${i}], b = e.getBoundingClientRect(); let o = 1; for (const n of [e, ...e.querySelectorAll('*')]) o = Math.min(o, +getComputedStyle(n).opacity);
        return { px: [...x.getImageData(Math.round(b.left + 8), Math.round(b.top + b.height / 2), 1, 1).data].slice(0, 3), bg: getComputedStyle(e).backgroundColor, o }; })()`);
      ok(g.px.every((v, j) => Math.abs(v - want[j]) <= 2) && g.o === 1, `${key}: card ${i + 1}'s ground over rgb(${PAINT}) is rgb(${g.px}) (${g.bg}), its parts at opacity ${g.o}; want rgb(${want}), ${a === 1 ? 'solid' : '12% see-through'}, and 1`);
    }
    for (const [i, q] of STROKES.entries()) {
      await ev(`document.getElementById('__only').textContent = ''; document.querySelectorAll('.trust__cards .card__title')[${i}].scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(120);
      const m = await ev(`(() => { const t = document.querySelectorAll('.trust__cards .card__title')[${i}], w = t.querySelector('.marker'), s = getComputedStyle(w), b = getComputedStyle(w, '::after'), body = t.parentElement.querySelector('.card__body').getBoundingClientRect();
        const tilt = b.transform === 'none' ? 0 : (() => { const x = new DOMMatrix(b.transform); return Math.atan2(x.b, x.a) * 180 / Math.PI; })();
        return { word: w.textContent, fam: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), fs: parseFloat(s.fontSize), color: s.color, ls: s.letterSpacing === 'normal' ? 0 : parseFloat(s.letterSpacing), img: (b.backgroundImage.match(/[^/]+\\.svg/) || [null])[0], tilt, pe: b.pointerEvents, bodyTop: body.top, n: document.querySelectorAll('.trust__cards .brush').length }; })()`);
      ok(m.n === 3 && m.word === q.word && m.fam === 'Permanent Marker' && m.color === 'rgb(0, 0, 0)' && m.ls === 0 && m.img === q.file && near(m.tilt, q.tilt, 0.02) && m.pe === 'none',
        `${key}: "${m.word}" ${m.fam} ${m.color}, letter-spacing ${m.ls}, over ${m.img} tilted ${m.tilt.toFixed(2)}deg; want black Permanent Marker, 0, over ${q.file} tilted ${q.tilt}deg`);
      const word = await ink(i, '.trust__cards .card__title .marker { color: #000 !important; } .trust__cards .brush::after { visibility: hidden !important; }');
      const stroke = await ink(i, '.trust__cards .card__title .marker { color: transparent !important; }');
      const k = m.fs / 26, at = word && stroke && [(stroke[0] - word[0]) / k, (stroke[2] - word[2]) / k, (stroke[1] - word[3]) / k, (stroke[3] - word[3]) / k];
      ok(at && at.every((v, j) => Math.abs(v - q.at[j]) <= (j === 1 ? 4 : 2.5)), `${key}: the stroke under "${q.word}" stands [${at ? at.map(f1).join(', ') : 'nowhere'}] from its word's ink (left, right, top, bottom; px of a 26px word), want Figma's [${q.at.join(', ')}]`);
      ok(stroke && m.bodyTop - stroke[3] >= 4, `${key}: the stroke under "${q.word}" ends ${stroke ? f1(m.bodyTop - stroke[3]) : '-'}px over the text's box (want 4 or more)`);
    }
  }
  console.log(failed ? `FAIL ${failed} of ${passed + failed}${NC ? ` (negative control: ${NC})` : ''}` : `PASS ${passed} checks${NC ? ` (negative control ${NC} did NOT bite)` : ''}`);
  process.exitCode = failed ? 1 : NC ? 3 : 0;
} finally { try { process.kill(chrome.pid); } catch {} srv.close(); await sleep(300); try { rmSync(PROFILE, { recursive: true, force: true }); } catch {} }
