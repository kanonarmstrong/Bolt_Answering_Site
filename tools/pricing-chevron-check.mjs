// AFMBP-2766 / AFMBP-2767 — the pricing chevron: the pricing band's one HTML block (.chev-mobile.mchev, horizontal
// on computers and tablets, 769px and wider, vertical on phones), on every page that has it (home and the five
// trade pages: every page whose HTML has class="mchev__amt", as tools/pricing-sync.mjs finds them). At every size in
// SIZES, on every such page, this proves:
//   - the monthly price (.mchev__amt, the figure the pricing feed writes, "$59") glows white and pulses (the owner,
//     AFMBP-2766): one endless 2s animation (mchev-glow) on the figure, running; at its dim point (0s) a faint white
//     glow, at its bright point (1s) one at least 4x as strong (each shadow's opacity x blur, summed); every shadow
//     white; nothing else in the price line glows ("/ mo. for first 3 months" has no shadow); the figure's glow, at
//     its widest, lies inside the navy panel's shape (its clip-path), so it's never cut;
//   - Reduce Motion: no animation on the figure, a steady white glow (between the dim and the bright point);
//   - the two fine-print lines (.mchev__fine) 20% larger (the owner, AFMBP-2767): 15px on computers and tablets
//     (12.5px before), 12.6px on phones (10.5px before); their words as the pricing feed's fallback writes them
//     ("After promo period, price increases to …", "Includes … beyond budget"); every line of both inside the
//     navy panel's shape (clip-path included: the phone card's rounded point, the computer chevron's notch and
//     point); the chevron never makes the page scroll sideways (the page as wide with it as without it, or no
//     wider than the window).
// Run: node tools/pricing-chevron-check.mjs [siteRoot]     SHOTS=<dir> saves the chevron at its dim and bright point.
//      SIZES=1440x900,390x844 runs only those; PAGES=index.html,hvac.html only those pages.
//      NC=noglow | nopulse | glowline | rmpulse | yellowglow | finedesk | finephone — negative controls on the
//      SERVED copy; each must FAIL.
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
const RM_SIZES = new Set(['1440x900', '390x844']); // Reduce Motion is checked at one computer and one phone size
const PAGES = (process.env.PAGES ? process.env.PAGES.split(',') : readdirSync(ROOT).filter((f) => f.endsWith('.html')))
  .filter((f) => readFileSync(join(ROOT, f), 'utf8').includes('class="mchev__amt"')).sort();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
// Negative controls: [served file, text, replacement].
const MUTATE = {
  // No glow at all (before AFMBP-2766).
  noglow: ['styles.css', '.mchev__amt{text-shadow:0 0 .05em rgba(255,255,255,.5),0 0 .15em rgba(255,255,255,.25);animation:mchev-glow 2s ease-in-out infinite}', '.mchev__amt{}'],
  // A steady glow everywhere: no pulse.
  nopulse: ['styles.css', 'animation:mchev-glow 2s ease-in-out infinite}', 'animation:none}'],
  // The whole price line glows, not only the figure.
  glowline: ['styles.css', '.mchev__price{font-size:15px;font-weight:400}', '.mchev__price{font-size:15px;font-weight:400;text-shadow:0 0 .2em rgba(255,255,255,.6)}'],
  // Reduce Motion pulses like everyone else.
  rmpulse: ['styles.css', '  .mchev__amt{animation:none;text-shadow:', '  .mchev__amt{text-shadow:'],
  // The glow's bright point yellow, not white.
  yellowglow: ['styles.css', '50%{text-shadow:0 0 .05em #fff,0 0 .15em #fff,', '50%{text-shadow:0 0 .05em #fff,0 0 .15em #ffc800,'],
  // Computers: the fine print back at 12.5px.
  finedesk: ['styles.css', '  .mchev__fine{margin-top:16px;font-size:15px;max-width:560px}', '  .mchev__fine{margin-top:16px;font-size:12.5px;max-width:560px}'],
  // Phones: the fine print back at 10.5px.
  finephone: ['styles.css', 'display:inline-block;margin:12px auto 0;font-size:12.6px;', 'display:inline-block;margin:12px auto 0;font-size:10.5px;'],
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
  // The viewport (the chevron in view, centered where it fits) when the RUNNING glow reaches a point of its 2s cycle
  // (0 = dim, 1000 = bright): headless Chrome doesn't repaint a paused glow after a seek, so screenshots wait for it.
  const shotAt = async (name, target) => {
    if (!SHOTS) return;
    await ev(`new Promise((r) => { const a = document.querySelector('.mchev__amt').getAnimations()[0], t0 = performance.now(); if (!a) return r();
      (function w() { const t = ((a.currentTime % 2000) + 2000) % 2000; if (Math.min(Math.abs(t - ${target}), Math.abs(t - ${target} - 2000), Math.abs(t - ${target} + 2000)) < 40 || performance.now() - t0 > 5000) r(); else requestAnimationFrame(w); })(); })`);
    writeFileSync(join(SHOTS, name), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  };

  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`, desk = W >= 769;
    console.log(key);
    for (const page of PAGES) {
      const at = `${key} ${page}`;
      await load(page, W, H, false);
      const live = await read(null);
      if (page === 'index.html') { await shotAt(`chevron-${key}-dim.png`, 0); await shotAt(`chevron-${key}-bright.png`, 1000); }
      ok(live.n === 1 && live.name === 'mchev-glow' && live.dur === 2000 && live.iter === 'Infinity' && live.playing === 'running',
        `${at}: the price's glow: ${live.n} animation(s) ${live.name} ${live.dur}ms x ${live.iter} (${live.playing}), want one endless 2s mchev-glow, running`);
      const dim = await read(0), lo = shadows(dim.shadow);
      const bright = await read(1000), hi = shadows(bright.shadow);
      ok(white(lo) && white(hi) && strength(lo) > 0 && strength(hi) >= 4 * strength(lo) && dim.color === 'rgb(255, 255, 255)',
        `${at}: the price glows white and pulses: dim ${f1(strength(lo))} (${dim.shadow}), bright ${f1(strength(hi))} (${bright.shadow}), want white shadows, bright at least 4x dim; the figure ${dim.color}`);
      ok(dim.others.every((s) => s === 'none'), `${at}: only the figure glows: the rest of the price line's shadows ${JSON.stringify(dim.others)}`);
      // The glow at its widest (the bright point's largest blur) inside the panel's shape.
      const g = Math.max(0, ...hi.map((s) => s.blur)), A = bright.amt;
      const corners = [[A.x - g, A.y - g], [A.x + A.w + g, A.y - g], [A.x - g, A.y + A.h + g], [A.x + A.w + g, A.y + A.h + g]];
      ok(corners.every(([x, y]) => inPanel(bright.bot, desk, x, y)), `${at}: the figure's glow (${f1(A.w)}x${f1(A.h)} at ${f1(A.x)},${f1(A.y)}, +${f1(g)}px) inside the navy panel (${f1(bright.bot.w)}x${f1(bright.bot.h)} at ${f1(bright.bot.x)},${f1(bright.bot.y)})`);
      // The fine print (AFMBP-2767).
      const want = desk ? '15px' : '12.6px';
      ok(dim.fineFs === want && dim.lines.length === 2 && dim.lines.every((l) => l.fs === want), `${at}: the fine print ${dim.fineFs} (lines ${dim.lines.map((l) => l.fs).join(', ')}), want ${want}`);
      ok(dim.lines.length === 2 && /^After promo period, price increases to \$\d[\d,.]* \/ month$/.test(dim.lines[0].text) && /^Includes \d+ messages and \d+ minutes per cycle, and only \$[\d.]+ \/ minute and \$[\d.]+\/message beyond budget$/.test(dim.lines[1].text),
        `${at}: the fine print's words: ${JSON.stringify(dim.lines.map((l) => l.text))}`);
      const outside = dim.lines.flatMap((l) => l.rects).filter((q) => ![[q.x, q.y], [q.r, q.y], [q.x, q.b], [q.r, q.b]].every(([x, y]) => inPanel(dim.bot, desk, x, y)));
      ok(dim.lines.length === 2 && outside.length === 0, `${at}: every line of the fine print inside the navy panel (${dim.lines.map((l) => l.rects.length).join(' + ')} lines; outside: ${JSON.stringify(outside.map((q) => [f1(q.x), f1(q.y), f1(q.r), f1(q.b)]))})`);
      ok(dim.sw <= Math.max(dim.cw, dim.swWithout), `${at}: the page ${dim.sw}px wide with the chevron, ${dim.swWithout}px without it, in a ${dim.cw}px window: want the chevron to add no sideways scroll`);
      if (RM_SIZES.has(key)) {
        await load(page, W, H, true);
        const rm = await read(null), steady = shadows(rm.shadow);
        ok(rm.n === 0 && white(steady) && strength(steady) > strength(lo) && strength(steady) < strength(hi),
          `${at} Reduce Motion: ${rm.n} animation(s) on the price, its glow ${f1(strength(steady))} (${rm.shadow}), want none and a steady white glow between the dim ${f1(strength(lo))} and the bright ${f1(strength(hi))}`);
      }
    }
  }
  ws.close();
} catch (e) { bad++; console.log(`  FAIL ${e.stack || e}`); } finally {
  chrome.kill('SIGKILL'); srv.close(); await sleep(300); try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
console.log(`${good} passed, ${bad} failed${NC ? ` (NC=${NC})` : ''}`);
process.exit(bad ? 1 : 0);
