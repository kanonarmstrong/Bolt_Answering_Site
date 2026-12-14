// AFMBP-2766 / AFMBP-2767 / AFMBP-2769 — the pricing chevron: the pricing band's one HTML block (.chev-mobile.mchev,
// horizontal on computers and tablets, 769px and wider, vertical on phones), on every page that has it (home and the
// five trade pages: every page whose HTML has class="mchev__amt", as tools/pricing-sync.mjs finds them). At every size
// in SIZES, on every such page, this proves:
//   - the monthly price (.mchev__amt, the figure the pricing feed writes, "$59") glows white and pulses (the owner,
//     AFMBP-2766): one endless animation (mchev-glow) on the figure, running; at its dim point (0s) a faint white
//     glow, at its bright point (half way) one at least 4x as strong (each shadow's opacity x blur, summed); every
//     shadow white; nothing else in the price line glows ("/ mo. for first 3 months" has no shadow); the figure's
//     glow, at its widest, lies inside the navy panel's shape (its clip-path), so it's never cut;
//   - the glow at half strength, the pulse at half speed (the owner, AFMBP-2769): one pulse every 4s (2s before);
//     the glow's strength pinned at the dim point (0.0305em), the bright point (0.49em) and in Reduce Motion
//     (0.1535em), the values that give off half the light AFMBP-2766's did (0.0625em, 1.17em, 0.345em: halving each
//     shadow's opacity left 58% of the light, the shadows overlap near the figure); and at the Reduce Motion sizes
//     that light measured: the figure drawn still with each glow (a paused glow isn't repainted after a seek in
//     headless Chrome), its light = each pixel's value (the mean of R, G and B) above the same pixel with no glow,
//     summed over a box .9em around the figure: 0.47-0.53 of AFMBP-2766's glow's at the dim point, the bright
//     point and in Reduce Motion;
//   - Reduce Motion: no animation on the figure, a steady white glow (between the dim and the bright point);
//   - the two fine-print lines (.mchev__fine) 20% larger (the owner, AFMBP-2767): 15px on computers and tablets
//     (12.5px before), 12.6px on phones (10.5px before); their words as the pricing feed's fallback writes them
//     ("After promo period, increases to …", AFMBP-2772, "Includes … beyond budget"); every line of both inside the
//     navy panel's shape (clip-path included: the phone card's rounded point, the computer chevron's notch and
//     point); the chevron never makes the page scroll sideways (the page as wide with it as without it, or no
//     wider than the window).
// Run: node tools/pricing-chevron-check.mjs [siteRoot]     SHOTS=<dir> saves the chevron at its dim and bright point.
//      SIZES=1440x900,390x844 runs only those; PAGES=index.html,hvac.html only those pages.
//      NC=noglow | nopulse | glowline | rmpulse | yellowglow | finedesk | finephone | fastpulse | fullglow |
//      halfopacity | dimfull | rmfull | oldfine — negative controls on the SERVED copy; each must FAIL.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1, so the pricing feed (GET /api/public/pricing)
// never answers and pricing.js keeps its fallback numbers.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SHOTS = process.env.SHOTS || '';
const SIZES = (process.env.SIZES || '1920x1080,1440x900,1100x800,1024x768,769x1024,768x1024,430x932,390x844,360x740')
  .split(',').map((s) => s.split('x').map(Number));
const RM_SIZES = new Set(['1440x900', '390x844']); // Reduce Motion (and the glow's light) at one computer and one phone size
const PERIOD = 4000; // the glow's pulse, ms (AFMBP-2769; 2000 in AFMBP-2766)
// AFMBP-2766's glow, for the light the current one is measured against (half of it, AFMBP-2769).
const GLOW_2766 = {
  dim: '0 0 .05em rgba(255,255,255,.5),0 0 .15em rgba(255,255,255,.25)',
  bright: '0 0 .05em #fff,0 0 .15em #fff,0 0 .3em rgba(255,255,255,.9),0 0 .5em rgba(255,255,255,.7),0 0 .7em rgba(255,255,255,.5)',
  rm: '0 0 .05em #fff,0 0 .15em rgba(255,255,255,.8),0 0 .35em rgba(255,255,255,.5)',
};
const LINE_DIM = '  0%,100%{text-shadow:0 0 .05em rgba(255,255,255,.25),0 0 .15em rgba(255,255,255,.12)}';
const LINE_BRIGHT = '  50%{text-shadow:0 0 .05em rgba(255,255,255,.42),0 0 .15em rgba(255,255,255,.42),0 0 .3em rgba(255,255,255,.38),0 0 .5em rgba(255,255,255,.29),0 0 .7em rgba(255,255,255,.21)}';
const LINE_RM = '  .mchev__amt{animation:none;text-shadow:0 0 .05em rgba(255,255,255,.45),0 0 .15em rgba(255,255,255,.36),0 0 .35em rgba(255,255,255,.22)}';
const PAGES = (process.env.PAGES ? process.env.PAGES.split(',') : readdirSync(ROOT).filter((f) => f.endsWith('.html')))
  .filter((f) => readFileSync(join(ROOT, f), 'utf8').includes('class="mchev__amt"')).sort();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
// Negative controls: [served file, text, replacement].
const MUTATE = {
  // No glow at all (before AFMBP-2766).
  noglow: ['styles.css', '.mchev__amt{text-shadow:0 0 .05em rgba(255,255,255,.25),0 0 .15em rgba(255,255,255,.12);animation:mchev-glow 4s ease-in-out infinite}', '.mchev__amt{}'],
  // A steady glow everywhere: no pulse.
  nopulse: ['styles.css', 'animation:mchev-glow 4s ease-in-out infinite}', 'animation:none}'],
  // The whole price line glows, not only the figure.
  glowline: ['styles.css', '.mchev__price{font-size:15px;font-weight:400}', '.mchev__price{font-size:15px;font-weight:400;text-shadow:0 0 .2em rgba(255,255,255,.6)}'],
  // Reduce Motion pulses like everyone else.
  rmpulse: ['styles.css', '  .mchev__amt{animation:none;text-shadow:', '  .mchev__amt{text-shadow:'],
  // The glow's bright point yellow, not white.
  yellowglow: ['styles.css', '50%{text-shadow:0 0 .05em rgba(255,255,255,.42),0 0 .15em rgba(255,255,255,.42),', '50%{text-shadow:0 0 .05em rgba(255,255,255,.42),0 0 .15em rgba(255,200,0,.42),'],
  // Computers: the fine print back at 12.5px.
  finedesk: ['styles.css', '  .mchev__fine{margin-top:16px;font-size:15px;max-width:560px}', '  .mchev__fine{margin-top:16px;font-size:12.5px;max-width:560px}'],
  // Phones: the fine print back at 10.5px.
  finephone: ['styles.css', 'display:inline-block;margin:12px auto 0;font-size:12.6px;', 'display:inline-block;margin:12px auto 0;font-size:10.5px;'],
  // The pulse back at AFMBP-2766's speed: once every 2s.
  fastpulse: ['styles.css', 'animation:mchev-glow 4s ease-in-out infinite}', 'animation:mchev-glow 2s ease-in-out infinite}'],
  // The fine print's first line as it was before the owner's AFMBP-2772 ("price increases to").
  oldfine: ['pricing.js', "'After promo period, increases to '", "'After promo period, price increases to '"],
  // The bright point back at AFMBP-2766's full glow.
  fullglow: ['styles.css', LINE_BRIGHT, `  50%{text-shadow:${GLOW_2766.bright}}`],
  // The bright point with every shadow at half AFMBP-2766's opacity: 58% of its light, not half.
  halfopacity: ['styles.css', LINE_BRIGHT, '  50%{text-shadow:0 0 .05em rgba(255,255,255,.5),0 0 .15em rgba(255,255,255,.5),0 0 .3em rgba(255,255,255,.45),0 0 .5em rgba(255,255,255,.35),0 0 .7em rgba(255,255,255,.25)}'],
  // The dim point back at AFMBP-2766's glow.
  dimfull: ['styles.css', LINE_DIM, `  0%,100%{text-shadow:${GLOW_2766.dim}}`],
  // Reduce Motion's steady glow back at AFMBP-2766's.
  rmfull: ['styles.css', LINE_RM, `  .mchev__amt{animation:none;text-shadow:${GLOW_2766.rm}}`],
};
if (NC) {
  if (!MUTATE[NC]) throw new Error(`unknown NC "${NC}"; one of ${Object.keys(MUTATE).join(', ')}`);
  if (!readFileSync(join(ROOT, MUTATE[NC][0]), 'utf8').includes(MUTATE[NC][1])) throw new Error(`NC ${NC}: its text is no longer in ${MUTATE[NC][0]}`);
}
if (!PAGES.length) throw new Error('no page with the pricing chevron (class="mchev__amt")');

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
  res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(PORT, '127.0.0.1');

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-2766-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--use-angle=metal', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log(`  FAIL ${m}`); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const f1 = (v) => (Math.round(v * 10) / 10).toString();
// A computed text-shadow as a list of { r, g, b, a, blur } (Chrome writes "rgba(255, 255, 255, 0.35) 0px 0px 4.6px, …").
const shadows = (s) => (s && s !== 'none' ? s.split(/,(?![^(]*\))/).map((part) => {
  const c = part.match(/rgba?\(([^)]+)\)/), n = (c ? c[1] : '0,0,0,0').split(',').map(Number), px = part.replace(/rgba?\([^)]+\)/, '').trim().split(/\s+/).map(parseFloat);
  return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1, blur: px[2] || 0 };
}) : []);
const strength = (list) => list.reduce((t, s) => t + s.a * s.blur, 0);
// Shadows with no opacity (Chrome may pad a shorter list while it animates between keyframes) don't count.
const white = (list) => { const seen = list.filter((s) => s.a > 0); return seen.length > 0 && seen.every((s) => s.r === 255 && s.g === 255 && s.b === 255); };
// Is (x, y) inside the navy panel's clip shape? b = the panel's box (viewport px), desk: the computer chevron's
// polygon (styles.css: 0 0, 100%-46px 0, 100% 50%, 100%-46px 100%, 0 100%, 46px 50%); else the phone card's
// #mchevBot path in its box's fractions, conservatively (its curve bulges outward of these straight lines).
const inPanel = (b, desk, x, y) => {
  const u = (x - b.x) / b.w, v = (y - b.y) / b.h;
  if (u < 0 || u > 1 || v < 0 || v > 1) return false;
  if (desk) {
    const half = b.h / 2, d = Math.abs(y - (b.y + half)) / half; // 0 at the middle, 1 at the top or bottom edge
    return x - b.x >= 46 * (1 - d) && b.x + b.w - x >= 46 * d; // the notch at the left, the point at the right
  }
  const side = Math.min(u, 1 - u); // distance from the nearer side, in fractions of the width
  if (v <= 0.86) return true;
  if (v <= 0.965) return side >= 0.1 * (v - 0.86) / 0.105;
  return side >= 0.1 + 0.4 * (v - 0.965) / 0.035;
};

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const { res, rej } = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); } });
  const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`page: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable');
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });

  const load = async (page, W, H, rm) => {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: rm ? 'reduce' : 'no-preference' }] });
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${page === 'index.html' ? '' : page}?bolt_qa=1&bolt_optout=1` });
    await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 300)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
    // The band in view, its slide-in (reveal) over.
    await ev(`(() => { const c = document.querySelector('.chev-mobile'); scrollTo(0, c.getBoundingClientRect().top + scrollY - Math.max(0, (innerHeight - c.offsetHeight) / 2)); })()`);
    await sleep(1400);
    // (AFMBP-2846: on the home page the arrows wipe in after the title: their masks off, everything at full, first.)
    await ev(`new Promise((r) => { const t0 = performance.now(); (function w() { const done = [...document.querySelectorAll('.rv-wipe')].every((e) => e.classList.contains('rv--done')) && [...document.querySelectorAll('#pricing .rv, #pricing .rv-body')].every((e) => getComputedStyle(e).opacity === '1'); if (done || performance.now() - t0 > 5000) setTimeout(r, 150); else requestAnimationFrame(w); })(); })`);
  };
  // What the page shows of the chevron. t: the glow's time to seek (ms), or null to leave it running.
  const read = (t) => ev(`(() => {
    const amt = document.querySelector('.mchev__amt'), price = document.querySelector('.mchev__price'), bot = document.querySelector('.mchev__bot'), fine = document.querySelector('.mchev__fine');
    const an = amt.getAnimations(), a = an.find((x) => x.animationName === 'mchev-glow');
    const playing = a ? a.playState : null;
    if (a && ${t === null ? 'false' : 'true'}) { a.pause(); a.currentTime = ${t === null ? 0 : t}; }
    const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
    const lines = [...fine.querySelectorAll('li')].map((li) => { const g = document.createRange(); g.selectNodeContents(li);
      return { text: li.textContent, fs: getComputedStyle(li).fontSize, rects: [...g.getClientRects()].filter((q) => q.width > 0).map((q) => ({ x: q.left, y: q.top, r: q.right, b: q.bottom })) }; });
    const others = [price, ...price.querySelectorAll('span:not(.mchev__amt)')].map((e) => getComputedStyle(e).textShadow);
    return { n: an.length, name: a ? a.animationName : null, dur: a ? a.effect.getTiming().duration : null, iter: a ? String(a.effect.getTiming().iterations) : null, playing,
      shadow: getComputedStyle(amt).textShadow, color: getComputedStyle(amt).color, fsAmt: parseFloat(getComputedStyle(amt).fontSize), amt: box(amt), bot: box(bot),
      others, fineFs: getComputedStyle(fine).fontSize, lines, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      swWithout: (() => { const w = document.querySelector('.pricing__chevron-wrap'), d = w.style.display; w.style.display = 'none'; const v = document.documentElement.scrollWidth; w.style.display = d; return v; })() };
  })()`);
  // The viewport (the chevron in view, centered where it fits) when the RUNNING glow reaches a point of its cycle
  // (0 = dim, PERIOD / 2 = bright): headless Chrome doesn't repaint a paused glow after a seek, so screenshots wait for it.
  const shotAt = async (name, target) => {
    if (!SHOTS) return;
    await ev(`new Promise((r) => { const a = document.querySelector('.mchev__amt').getAnimations()[0], t0 = performance.now(); if (!a) return r();
      (function w() { const t = ((a.currentTime % ${PERIOD}) + ${PERIOD}) % ${PERIOD}; if (Math.min(Math.abs(t - ${target}), Math.abs(t - ${target} - ${PERIOD}), Math.abs(t - ${target} + ${PERIOD})) < 40 || performance.now() - t0 > ${PERIOD + 3000}) r(); else requestAnimationFrame(w); })(); })`);
    writeFileSync(join(SHOTS, name), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  };
  // AFMBP-2769: the light a glow gives off. The figure drawn still with a shadow (its animation off, the shadow
  // inline: a paused glow isn't repainted after a seek), shot in a box .9em around it; light = the sum over the box
  // of each pixel's value (the mean of R, G and B) above the same pixel with no shadow. Ends with a reload's worth
  // of inline styles on the figure: call it last on a page.
  const boxOf = () => ev(`(() => { const a = document.querySelector('.mchev__amt'), b = a.getBoundingClientRect(), m = 0.9 * parseFloat(getComputedStyle(a).fontSize);
    return { x: Math.floor(b.left + scrollX - m), y: Math.floor(b.top + scrollY - m), width: Math.ceil(b.width + 2 * m), height: Math.ceil(b.height + 2 * m), scale: 1 }; })()`);
  const stillShot = async (shadow, clip) => {
    await ev(`new Promise((r) => { const a = document.querySelector('.mchev__amt'); a.style.animation = 'none'; a.style.textShadow = ${JSON.stringify(shadow)}; requestAnimationFrame(() => requestAnimationFrame(r)); })`);
    return (await send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: false })).data;
  };
  const lightOf = (png, base) => ev(`(async () => {
    const px = async (b64) => { const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' })),
      cv = new OffscreenCanvas(bmp.width, bmp.height), x = cv.getContext('2d'); x.drawImage(bmp, 0, 0); return x.getImageData(0, 0, bmp.width, bmp.height).data; };
    const a = await px(${JSON.stringify(png)}), b = await px(${JSON.stringify(base)}); if (a.length !== b.length) return -1;
    let s = 0; for (let k = 0; k < a.length; k += 4) { const d = (a[k] + a[k + 1] + a[k + 2] - b[k] - b[k + 1] - b[k + 2]) / 3; if (d > 0) s += d; } return s; })()`);
  // The current glow's light over AFMBP-2766's, and whether the figure held still (the no-glow shot taken twice).
  const halfLight = async (now, then) => {
    const clip = await boxOf(), none = await stillShot('none', clip), a = await lightOf(await stillShot(now, clip), none), b = await lightOf(await stillShot(then, clip), none);
    const again = await lightOf(await stillShot('none', clip), none);
    return { ratio: b > 0 ? a / b : NaN, still: again === 0, a: Math.round(a), b: Math.round(b) };
  };
  const inHalf = (r) => r.still && r.ratio >= 0.47 && r.ratio <= 0.53;
  const fmtLight = (r) => `${Number.isFinite(r.ratio) ? r.ratio.toFixed(3) : r.ratio} (${r.a} of ${r.b}${r.still ? '' : ', THE FIGURE MOVED between shots'})`;

  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`, desk = W >= 769;
    console.log(key);
    for (const page of PAGES) {
      const at = `${key} ${page}`;
      await load(page, W, H, false);
      const live = await read(null);
      if (page === 'index.html') { await shotAt(`chevron-${key}-dim.png`, 0); await shotAt(`chevron-${key}-bright.png`, PERIOD / 2); }
      ok(live.n === 1 && live.name === 'mchev-glow' && live.dur === PERIOD && live.iter === 'Infinity' && live.playing === 'running',
        `${at}: the price's glow: ${live.n} animation(s) ${live.name} ${live.dur}ms x ${live.iter} (${live.playing}), want one endless ${PERIOD / 1000}s mchev-glow, running`);
      const dim = await read(0), lo = shadows(dim.shadow);
      const bright = await read(PERIOD / 2), hi = shadows(bright.shadow);
      ok(white(lo) && white(hi) && strength(lo) > 0 && strength(hi) >= 4 * strength(lo) && dim.color === 'rgb(255, 255, 255)',
        `${at}: the price glows white and pulses: dim ${f1(strength(lo))} (${dim.shadow}), bright ${f1(strength(hi))} (${bright.shadow}), want white shadows, bright at least 4x dim; the figure ${dim.color}`);
      ok(dim.others.every((s) => s === 'none'), `${at}: only the figure glows: the rest of the price line's shadows ${JSON.stringify(dim.others)}`);
      // AFMBP-2769: the glow at half strength, in em (each shadow's opacity x blur, summed, over the figure's size).
      const em = (list) => strength(list) / dim.fsAmt;
      ok(near(em(lo), 0.0305, 0.002) && near(em(hi), 0.49, 0.01),
        `${at}: the glow's strength: dim ${em(lo).toFixed(4)}em, bright ${em(hi).toFixed(3)}em, want 0.0305em and 0.49em (half the light of AFMBP-2766's 0.0625em and 1.17em)`);
      // The glow at its widest (the bright point's largest blur) inside the panel's shape.
      const g = Math.max(0, ...hi.map((s) => s.blur)), A = bright.amt;
      const corners = [[A.x - g, A.y - g], [A.x + A.w + g, A.y - g], [A.x - g, A.y + A.h + g], [A.x + A.w + g, A.y + A.h + g]];
      ok(corners.every(([x, y]) => inPanel(bright.bot, desk, x, y)), `${at}: the figure's glow (${f1(A.w)}x${f1(A.h)} at ${f1(A.x)},${f1(A.y)}, +${f1(g)}px) inside the navy panel (${f1(bright.bot.w)}x${f1(bright.bot.h)} at ${f1(bright.bot.x)},${f1(bright.bot.y)})`);
      // The fine print (AFMBP-2767).
      const want = desk ? '15px' : '12.6px';
      ok(dim.fineFs === want && dim.lines.length === 2 && dim.lines.every((l) => l.fs === want), `${at}: the fine print ${dim.fineFs} (lines ${dim.lines.map((l) => l.fs).join(', ')}), want ${want}`);
      ok(dim.lines.length === 2 && /^After promo period, increases to \$\d[\d,.]* \/ month$/.test(dim.lines[0].text) && /^Includes \d+ messages and \d+ minutes per cycle, and only \$[\d.]+ \/minute and \$[\d.]+ \/message beyond budget$/.test(dim.lines[1].text),
        `${at}: the fine print's words: ${JSON.stringify(dim.lines.map((l) => l.text))}`);
      const outside = dim.lines.flatMap((l) => l.rects).filter((q) => ![[q.x, q.y], [q.r, q.y], [q.x, q.b], [q.r, q.b]].every(([x, y]) => inPanel(dim.bot, desk, x, y)));
      ok(dim.lines.length === 2 && outside.length === 0, `${at}: every line of the fine print inside the navy panel (${dim.lines.map((l) => l.rects.length).join(' + ')} lines; outside: ${JSON.stringify(outside.map((q) => [f1(q.x), f1(q.y), f1(q.r), f1(q.b)]))})`);
      ok(dim.sw <= Math.max(dim.cw, dim.swWithout), `${at}: the page ${dim.sw}px wide with the chevron, ${dim.swWithout}px without it, in a ${dim.cw}px window: want the chevron to add no sideways scroll`);
      if (RM_SIZES.has(key)) {
        // AFMBP-2769: the light, measured (last on this page load: it leaves inline styles on the figure).
        const ld = await halfLight(dim.shadow, GLOW_2766.dim), lb = await halfLight(bright.shadow, GLOW_2766.bright);
        ok(inHalf(ld) && inHalf(lb), `${at}: the glow gives off half the light AFMBP-2766's did: ${fmtLight(ld)} of it at the dim point, ${fmtLight(lb)} at the bright point, want 0.47-0.53`);
        await load(page, W, H, true);
        const rm = await read(null), steady = shadows(rm.shadow);
        ok(rm.n === 0 && white(steady) && strength(steady) > strength(lo) && strength(steady) < strength(hi),
          `${at} Reduce Motion: ${rm.n} animation(s) on the price, its glow ${f1(strength(steady))} (${rm.shadow}), want none and a steady white glow between the dim ${f1(strength(lo))} and the bright ${f1(strength(hi))}`);
        ok(near(strength(steady) / rm.fsAmt, 0.1535, 0.005), `${at} Reduce Motion: the steady glow's strength ${(strength(steady) / rm.fsAmt).toFixed(4)}em, want 0.1535em (half the light of AFMBP-2766's 0.345em)`);
        const lr = await halfLight(rm.shadow, GLOW_2766.rm);
        ok(inHalf(lr), `${at} Reduce Motion: the steady glow gives off ${fmtLight(lr)} of the light AFMBP-2766's did, want 0.47-0.53`);
      }
    }
  }
  ws.close();
} catch (e) { bad++; console.log(`  FAIL ${e.stack || e}`); } finally {
  chrome.kill('SIGKILL'); srv.close(); await sleep(300); try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
console.log(`${good} passed, ${bad} failed${NC ? ` (NC=${NC})` : ''}`);
process.exit(bad ? 1 : 0);
