// AFMBP-2843 (owner, 12-13: "add a 'text protector' to "Pricing / Our pros say it pays for itself, but you can still try
// Bolt for free. Cancel anytime.") — every page with a pricing section (every page whose HTML has <section class="pricing"
// id="pricing">). At every size in SIZES, on each, this proves:
//   - one soft white protector sits behind the title and its line (.pricing .section__head::before): white 0.95, rounded,
//     blurred 8px, in the section's own layer above the background video (z -1, after it) and under the text;
//   - the head hugs its text (fit-content), and the protector covers the title's and the line's text with room (16px+
//     past each side or the section's edge, 12px+ over the title and under the line, at most 40px past the text's sides
//     where it isn't at an edge), never past the window's edges;
//   - over a ground the gray can't read on (the gray itself standing in for the video's worst squares; the video never
//     loads here; the trade pages' tilted capes phone, which pokes into the section by design, hidden), the gray line
//     reads 2.85:1 or more under its ink, the navy title 7:1 or more, and the protector's blur ends: 24px beside it
//     (where the window leaves room) the ground is the stand-in again.
// Run: node tools/pricing-protector-check.mjs [siteRoot]    SIZES=1440x900,390x844 / PAGES=index.html runs only those.
//      NC=<name> mutates the SERVED copy (see MUTATE); each must FAIL.
// Nothing leaves the machine: every request not to 127.0.0.1 is answered locally (204).
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { inflateSync } from 'node:zlib';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SIZES = (process.env.SIZES || '1920x1080,1440x900,1024x768,768x1024,390x844,320x640').split(',').map((s) => s.split('x').map(Number));
const PAGES = (process.env.PAGES ? process.env.PAGES.split(',') : readdirSync(ROOT).filter((f) => f.endsWith('.html')))
  .filter((f) => readFileSync(join(ROOT, f), 'utf8').includes('<section class="pricing" id="pricing"')).sort();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };

// Negative controls: [served file, text, replacement] or a list of them; each text must be in its file.
const P0 = 'content:"";position:absolute;z-index:-1;pointer-events:none;';
const BOX = 'top:calc(40px - 22px);bottom:calc(20px - 18px);left:max(0px,var(--pad) - 28px);right:max(0px,var(--pad) - 28px);';
const MUTATE = {
  // No protector: the gray line back on the video alone.
  noprot: ['styles.css', P0, 'content:none;position:absolute;z-index:-1;pointer-events:none;'],
  // A see-through protector (0.6, the testimonials title's): the gray still too faint on the video's squares.
  weak: ['styles.css', 'background:rgba(255,255,255,.95);filter:blur(8px);', 'background:rgba(255,255,255,.6);filter:blur(8px);'],
  // Too small: inside the text instead of around it.
  small: ['styles.css', BOX, 'top:calc(40px + 10px);bottom:calc(20px + 10px);left:max(0px,var(--pad) + 10px);right:max(0px,var(--pad) + 10px);'],
  // Past the window's edges (a sideways scroll on phones).
  wide: ['styles.css', BOX, 'top:calc(40px - 22px);bottom:calc(20px - 18px);left:-40px;right:-40px;'],
  // Under the video (z -2, below its layer): the video covers it.
  under: ['styles.css', P0, 'content:"";position:absolute;z-index:-2;pointer-events:none;'],
  // The head not hugging its text: on computers the protector spans the whole 1280 column.
  loose: ['styles.css', '.pricing .section__head{position:relative;width:fit-content}', '.pricing .section__head{position:relative}'],
};
if (NC && !MUTATE[NC]) { console.error(`unknown NC ${NC}; one of: ${Object.keys(MUTATE).join(', ')}`); process.exit(2); }
const MUT = NC ? (Array.isArray(MUTATE[NC][0]) ? MUTATE[NC] : [MUTATE[NC]]) : [];
for (const [file, from] of MUT) if (!readFileSync(join(ROOT, file), 'utf8').includes(from)) { console.error(`NC ${NC}: text not found in ${file}: ${from}`); process.exit(2); }

// A screenshot's pixels (PNG, 8-bit RGB or RGBA, not interlaced).
function decodePng(buf) {
  let i = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (i < buf.length) { const len = buf.readUInt32BE(i), type = buf.toString('ascii', i + 4, i + 8), d = buf.subarray(i + 8, i + 8 + len); i += 12 + len; if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (type === 'IDAT') idat.push(d); }
  const raw = inflateSync(Buffer.concat(idat)), bpp = ct === 6 ? 4 : 3, stride = w * bpp, px = Buffer.alloc(h * stride); let p = 0;
  for (let y = 0; y < h; y++) { const f = raw[p++]; for (let x = 0; x < stride; x++) { const a = x >= bpp ? px[y * stride + x - bpp] : 0, b = y ? px[(y - 1) * stride + x] : 0, c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0; let v = raw[p++]; if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } px[y * stride + x] = v & 255; } }
  return { w, h, at: (x, y) => { const o = (y * w + x) * bpp; return [px[o], px[o + 1], px[o + 2]]; } };
}
const lumOf = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => (c ? '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('') : '-');
const GRAY = [131, 147, 147], NAVY = [24, 10, 83];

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

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-pricingprot-'));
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

  const shot = async (clip) => decodePng(Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip: { ...clip, scale: 1 } })).data, 'base64'));
  const frames = () => ev('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  for (const [W, H] of SIZES) {
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
    for (const page of PAGES) {
      const key = `${page} ${W}x${H}`;
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${page}?bolt_qa=1&bolt_optout=1` });
      await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 300)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
      // (the reveal animations settled, the floating button out of the way)
      await ev(`(() => { const s = document.createElement('style'); s.textContent = '.rv, .rv-up { opacity: 1 !important; transform: none !important; transition: none !important; } .rv-bg, .rv-body, .rv-card { opacity: 1 !important; translate: none !important; transition: none !important; } .rv-paint { --rvbg: 1 !important; } .rv-wipe { -webkit-mask-image: none !important; mask-image: none !important; } .floating-cta { display: none !important; }'; document.head.append(s); })()`);
      await ev(`(() => { const h = document.querySelector('.pricing .section__head'); if (h) scrollTo({ top: Math.max(0, Math.round(h.getBoundingClientRect().top + scrollY - 120)), behavior: 'instant' }); })()`);
      await frames(); await sleep(150);
      const M = await ev(`(() => {
        const head = document.querySelector('.pricing .section__head'); if (!head) return null;
        const t = head.querySelector('.pricing__title'), l = head.querySelector('.section__sub');
        const R = (b) => ({ l: b.left + scrollX, t: b.top + scrollY, r: b.right + scrollX, b: b.bottom + scrollY });
        const rects = (e) => { if (!e) return []; const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].filter((q) => q.width > 0).map(R); };
        const p = getComputedStyle(head, '::before');
        return { vw: innerWidth, sw: document.documentElement.scrollWidth, head: R(head.getBoundingClientRect()), pos: getComputedStyle(head).position,
          prot: { content: p.content, pos: p.position, z: p.zIndex, pe: p.pointerEvents, bg: p.backgroundColor, filter: p.filter, radius: p.borderTopLeftRadius, top: parseFloat(p.top), right: parseFloat(p.right), bottom: parseFloat(p.bottom), left: parseFloat(p.left) },
          title: rects(t), line: rects(l) };
      })()`);
      if (!M) { ok(false, `${key}: the pricing head is there`); continue; }
      const P = M.prot;
      ok(M.pos === 'relative' && P.content === '""' && P.pos === 'absolute' && P.z === '-1' && P.pe === 'none' && P.bg === 'rgba(255, 255, 255, 0.95)' && P.filter === 'blur(8px)' && P.radius === '26px',
        `${key}: the protector: ${P.content} ${P.pos} z ${P.z} ${P.bg} ${P.filter} radius ${P.radius}, the head ${M.pos} (want "" absolute z -1 rgba(255, 255, 255, 0.95) blur(8px) 26px, the head relative)`);
      if (!M.title.length || !M.line.length) { ok(false, `${key}: the title and the line have text`); continue; }
      const B = { l: M.head.l + P.left, r: M.head.r - P.right, t: M.head.t + P.top, b: M.head.b - P.bottom };
      const T = { l: Math.min(...M.title.map((q) => q.l), ...M.line.map((q) => q.l)), r: Math.max(...M.title.map((q) => q.r), ...M.line.map((q) => q.r)), t: Math.min(...M.title.map((q) => q.t)), b: Math.max(...M.line.map((q) => q.b)) };
      const atL = B.l <= 0.5, atR = B.r >= M.vw - 0.5;
      ok((atL || (T.l - B.l >= 16 && T.l - B.l <= 40)) && (atR || (B.r - T.r >= 16 && B.r - T.r <= 40)) && T.t - B.t >= 12 && B.b - T.b >= 12 && B.l >= -0.5 && B.r <= M.vw + 0.5,
        `${key}: the protector ${f1(B.l)}-${f1(B.r)} x ${f1(B.t)}-${f1(B.b)} around the text ${f1(T.l)}-${f1(T.r)} x ${f1(T.t)}-${f1(T.b)}: 16-40px past each side or at the section's edge, 12px+ over and under, inside the ${M.vw}px window`);
      ok(M.sw === M.vw, `${key}: the page is ${M.sw}px wide in a ${M.vw}px window`);
      // Over the gray itself (the video's worst squares; the video never loads here), with the text and without it.
      await ev(`(() => { const s = document.createElement('style'); s.id = 'k2843'; s.textContent = '.pricing__bg { background: #839393 !important; } .pricing__vidframe, .tpcapes__phone { visibility: hidden !important; }'; document.head.append(s); })()`);
      const top = Math.max(0, Math.floor(Math.min(B.t, T.t) - 4)), clip = { x: 0, y: top, width: M.vw, height: Math.ceil(Math.max(B.b, T.b) + 60 - top) };
      await frames(); await sleep(80);
      const A = await shot(clip);
      await ev(`(() => { document.getElementById('k2843').textContent += ' .pricing .section__head > * { color: transparent !important; }'; })()`);
      await frames(); await sleep(80);
      const G = await shot(clip);
      await ev(`document.getElementById('k2843').remove()`);
      const inBox = (q, x, y) => x >= q.l && x < q.r && y >= q.t && y < q.b;
      let lo = Infinity, at = null, n = 0, tlo = Infinity, tn = 0;
      for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
        const a = A.at(x, y), g = G.at(x, y); if (Math.abs(a[0] - g[0]) + Math.abs(a[1] - g[1]) + Math.abs(a[2] - g[2]) <= 60) continue;
        const px = x + clip.x, py = y + clip.y;
        if (M.line.some((q) => inBox(q, px, py))) { n++; const v = contrast(GRAY, g); if (v < lo) { lo = v; at = g; } }
        else if (M.title.some((q) => inBox(q, px, py))) { tn++; tlo = Math.min(tlo, contrast(NAVY, g)); }
      }
      ok(n > 200 && lo >= 2.85, `${key}: on the gray itself the line reads ${lo.toFixed(2)}:1 at its worst ink pixel (${hex(at)}, ${n} ink px; want 2.85:1 or more)`);
      ok(tn > 50 && tlo >= 7, `${key}: and the navy title ${tlo.toFixed(2)}:1 (${tn} ink px; want 7:1 or more)`);
      // Beside it (where there's room: not on phones, where it spans the section), the stand-in shows again.
      const fx = B.l >= 40 ? Math.round(B.l - 24) : B.r <= M.vw - 40 ? Math.round(B.r + 24) : -1, fy = Math.round((B.t + B.b) / 2 - clip.y);
      if (fx >= 0) { const fc = G.at(fx, fy); ok(Math.abs(fc[0] - 131) + Math.abs(fc[1] - 147) + Math.abs(fc[2] - 147) <= 12, `${key}: the protector's blur ends: 24px beside it the ground is the stand-in again (${hex(fc)})`); }
      console.log(`${key}: protector ${f1(B.r - B.l)}x${f1(B.b - B.t)}, line ${lo.toFixed(2)}:1, title ${tlo.toFixed(2)}:1`);
    }
  }
  ws.close();
} finally {
  try { process.kill(chrome.pid); } catch {}
  srv.close(); await sleep(300);
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
console.log(`${fail ? 'FAIL' : 'PASS'} ${fail ? `${fail} of ${pass + fail}` : `${pass} checks`}${NC ? ` (NC=${NC})` : ''}`);
process.exit(fail ? 1 : 0);
