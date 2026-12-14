// AFMBP-2846 (owner, 12-14: "the 'how bolt works' section needs to have the same load on scroll function as the other
// sections. ensure all sections have a load on scroll effect and that the backgrounds are loaded first, followed by the
// title and subtitle, and then the main content of the section is loaded at the end"; the recap's answers, 12-14: cards
// 0.3s apart left to right for the testimonials and the trust cards; the home page only; the email bar's field and
// button together) — the home page's scroll-in sequence (reveal.js), on a phone (390x844), a computer (1440x900) and a
// tall screen (1080x1920):
//   - at load only the hero plays: its background, then its title and subtitle, then the phone. Every section whose top
//     is below 85% of the screen is still hidden 7.5s later: no 6s timer shows it early (it made How Bolt works show
//     before anyone reached it);
//   - scrolled to, each section (and the email bar, the logo line and the footer) plays once, in order. First its
//     background (as the scroll lands), then its title and subtitle 0.3s later (120ms apart; the hero's own steps),
//     then its content once those are in (0.3s after the last). Cards come one after another, left to right (a stack:
//     top to bottom), 0.3s apart, each once it is on the screen (sideways out of sight: at once, unseen). The pricing
//     arrows wipe in from the left one after the other (0.35s apart, 0.6s each), and the trial button comes after
//     them. At the end everything shows: opacity 1, the arrows' mask gone, the colors at full;
//   - the How Bolt works spin phone starts its story as it shows (its clock at the story's start, not run on unseen);
//     the More jobs phone's video mounts only once the phone has shown. Also with the sequence slowed (reveal.js's
//     beats through its bolt_qa handle: the content 2.5s after the title), so each phone's window is wide;
//   - on a screen too tall for the footer's top to reach 85%, the footer still plays at the page's end;
//   - with a slow page (its hero image held 8s, so no 'load'), the sequences start by 3s;
//   - Reduce Motion: everything shows at once, on load;
//   - the trade pages keep their fades (hvac.html: no sequence, every .rv showing by 6.5s, the old safety net) until
//     the owner approves the home page's (AFMBP-2850);
//   - no script: the noscript style shows every new part.
// Run: node tools/reveal-seq-check.mjs [siteRoot]    SIZES=390x844 runs only those sizes (the slow page, Reduce Motion
//      and the trade page always run). NC=<name> mutates the SERVED copy (see MUTATE); each must FAIL.
//      REC=<dir> also saves the phone's and the computer's scroll-through as frames (CDP screencast) for the ticket.
// Nothing leaves the machine: every request not to 127.0.0.1 is answered locally (204).
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const REC = process.env.REC || '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };

// Negative controls: [served file, text, replacement] or a list of them; each text must be in its file.
const MUTATE = {
  // The old 6s safety net back: every section shows at 6s, scrolled to or not.
  net6: ['reveal.js', '    // ---- AFMBP-2846: the sequences ----', '    setTimeout(revealAll, 6000);\n    // ---- AFMBP-2846: the sequences ----'],
  // The title and subtitle with the background, not 0.3s after it.
  nobg: ['reveal.js', 'var t = bgs.length ? T.head : 0, last = t;', 'var t = 0, last = t;'],
  // The content with the title, not after it.
  bodyearly: ['reveal.js', 'var cur = heads.length ? last + T.headFade : t;', 'var cur = t;'],
  // The cards right to left.
  cardsrl: ['reveal.js', 'Math.abs(a.top - b.top) < 40 ? a.left - b.left : a.top - b.top', 'Math.abs(a.top - b.top) < 40 ? b.left - a.left : a.top - b.top'],
  // The cards 0.1s apart, not 0.3s.
  cardstep: ['reveal.js', 'cardStep: 300', 'cardStep: 100'],
  // The second pricing arrow not wiping (it shows with the first).
  nowipe: ['index.html', '<div class="mchev__bot rv-wipe">', '<div class="mchev__bot">'],
  // The spin phone's story running on unseen before the stage shows, and not restarted as it shows (either alone keeps
  // the start: held while hidden, or reset when shown).
  spinearly: [['spin-phone.js', 'const running = () => shown && state.visible', 'const running = () => state.visible'], ['spin-phone.js', 'if (!state.hold) state.t = t0; syncLoop()', 'syncLoop()']],
  // The More jobs video mounting before its phone shows.
  videoearly: ['hiw-phone.js', 'setEmbed(frontFacing && isInView && shown)', 'setEmbed(frontFacing && isInView)'],
  // No start at the page's end: on a tall screen the footer never plays.
  noend: ['reveal.js', 'if (top < trig || (end && top < vh)) { play(g); return false; }', 'if (top < trig) { play(g); return false; }'],
  // Armed only on 'load': a slow page keeps every section hidden.
  armslow: ['reveal.js', "else { window.addEventListener('load', armSeq); setTimeout(armSeq, T.arm); }", "else window.addEventListener('load', armSeq);"],
  // Reduce Motion plays the sequences instead of showing everything.
  reduceoff: ['reveal.js', 'if (reduce) { revealAll(); return; }', 'if (false) { revealAll(); return; }'],
  // The trade pages' safety net gone.
  legacy: ['reveal.js', 'if (heroItems.length || pending.length || upEls.length) {', 'if (false) {'],
};
if (NC && !MUTATE[NC]) { console.error(`unknown NC ${NC}; one of: ${Object.keys(MUTATE).join(', ')}`); process.exit(2); }
const MUT = NC ? (Array.isArray(MUTATE[NC][0]) ? MUTATE[NC] : [MUTATE[NC]]) : [];
for (const [file, from] of MUT) if (!readFileSync(join(ROOT, file), 'utf8').includes(from)) { console.error(`NC ${NC}: text not found in ${file}: ${from}`); process.exit(2); }

let slowHero = false;   // the slow-page case: the hero's image held 8s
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
  const go = () => { res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body); };
  if (slowHero && /\/assets\/hero-frame\//.test(req.url)) setTimeout(go, 8000); else go();
}).listen(PORT, '127.0.0.1');

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-revealseq-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log(`  FAIL ${msg}`); } };
const within = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
const r0 = (v) => (typeof v === 'number' ? Math.round(v) : String(v));

// In the page from its first line: every part's first moment showing (rv--in), with where it was then; each arrow's
// mask coming off (rv--done); the More jobs phone's video getting its address.
const PROBE = `(() => {
  const log = window.__rvlog = [], seen = new WeakSet(), done = new WeakSet(), vid = new WeakSet();
  const rec = (el, kind) => { const b = el.getBoundingClientRect(); log.push({ el, kind, t: performance.now(), l: b.left + scrollX, r: b.right + scrollX, top: b.top + scrollY }); };
  new MutationObserver((ms) => { for (const m of ms) { const el = m.target; if (!el.classList) continue;
    if (m.attributeName === 'class' && el.classList.contains('rv--in') && !seen.has(el)) { seen.add(el); rec(el, 'in'); }
    if (m.attributeName === 'class' && el.classList.contains('rv--done') && !done.has(el)) { done.add(el); rec(el, 'done'); }
    if (m.attributeName === 'src' && el.tagName === 'IFRAME' && el.getAttribute('src') && el.closest('.hiwphone') && !vid.has(el)) { vid.add(el); rec(el, 'video'); }
  } }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class', 'src'] });
  const SEQ = '.rv-bg,.rv-paint,.rv-body,.rv-card,.rv-wipe';
  const own = (g, sel) => [...g.querySelectorAll(sel)].filter((e) => e.closest('[data-seq]') === g);
  const kindOf = (e) => e.matches('.rv-card') ? 'card' : e.matches('.rv-wipe') ? 'wipe' : e.matches('.rv-body') ? 'body' : e.matches('.rv-paint') ? 'paint' : e.matches('.rv-bg') ? 'bg' : 'head';
  window.__rvq = () => [...document.querySelectorAll('[data-seq]')].map((g) => {
    const d = (e) => { const x = log.find((q) => q.el === e && q.kind === 'in'), y = log.find((q) => q.el === e && q.kind === 'done'), cs = getComputedStyle(e), b = e.getBoundingClientRect();
      return { cls: e.getAttribute('class'), kind: kindOf(e), rd: e.dataset.rd ?? null, at: x ? { t: x.t, l: x.l, r: x.r, top: x.top } : null, done: y ? y.t : null,
        op: cs.opacity, mask: cs.webkitMaskImage || cs.maskImage, rvbg: cs.getPropertyValue('--rvbg').trim(), top: b.top, l: b.left, r: b.right,
        tp: cs.transitionProperty.split(',').map((x) => x.trim()), td: cs.transitionDuration.split(',').map((x) => parseFloat(x)) }; };
    const b = g.getBoundingClientRect();
    return { name: g.id || g.getAttribute('class').split(' ')[0], seq: g.getAttribute('data-seq'), top: b.top,
      bgs: (g.matches('.rv-bg,.rv-paint') ? [g] : []).concat(own(g, '.rv-bg,.rv-paint')).map(d),
      heads: own(g, '.rv').filter((e) => !e.matches(SEQ)).map(d), body: own(g, '.rv-body,.rv-card,.rv-wipe').map(d) };
  });
  window.__rvvideo = () => { const v = log.find((q) => q.kind === 'video'); return v ? v.t : null; };
})()`;

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  let onFrame = null;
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
    if (d.method === 'Page.screencastFrame') { send('Page.screencastFrameAck', { sessionId: d.params.sessionId }).catch(() => {}); if (onFrame) onFrame(d.params); }
  });
  const ev = async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: PROBE });

  const motion = (rm) => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: rm ? 'reduce' : 'no-preference' }] });
  const size = (W, H) => send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
  const open = async (page, wait = true) => {
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${page}?bolt_qa=1&bolt_optout=1` });
    await ev(`new Promise((r) => { const go = () => r(); document.readyState !== 'loading' ? go() : addEventListener('DOMContentLoaded', go, { once: true }); })`);
    if (wait) await ev(`new Promise((r) => { const go = () => setTimeout(r, 200); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
  };
  const groups = () => ev('__rvq()');
  const shownAll = (G) => G.bgs.concat(G.heads, G.body).every((p) => p.at);
  const anyShown = (G) => G.bgs.concat(G.heads, G.body).some((p) => p.at);
  // Scroll so a point (a group's top, by default) lands at `at` of the screen's height; the page's time then.
  const scrollTo = (sel, at = 0.5, idx = 0) => ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(sel)})[${idx}]; const y = e.getBoundingClientRect().top + scrollY - innerHeight * ${at}; scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' }); return performance.now(); })()`);
  const SEL = { hero: '.hero', testimonials: '#testimonials', trust: '#trust', band: '#band', 'how-it-works': '#how-it-works', pricing: '#pricing', subscribe__form: '.subscribe__form', subscribe__brand: '.subscribe__brand', footer: '.footer' };

  // One group's plan, against what it did. ts: the page's time of the scroll that started it (null: not judged).
  const judge = (key, G, ts) => {
    const k = `${key} ${G.name}`;
    ok(shownAll(G) || G.body.some((p) => p.kind === 'card' && !p.at), `${k}: every part shows (${G.bgs.concat(G.heads, G.body).filter((p) => !p.at).map((p) => p.cls).join(' | ')} not)`);
    const bg0 = G.bgs.length ? Math.min(...G.bgs.map((p) => (p.at ? p.at.t : Infinity))) : null;
    const start = bg0 ?? Math.min(...G.heads.concat(G.body).map((p) => (p.at ? p.at.t : Infinity)));
    if (ts != null) ok(within(start - ts, -20, 300), `${k}: it starts as the scroll lands (${r0(start - ts)}ms after it; want 0-300)`);
    // The title and subtitle: 0.3s after the background (its own steps: data-rd, or 120ms apart).
    G.heads.forEach((p, i) => {
      const want = (G.bgs.length ? 300 : 0) + (p.rd != null ? +p.rd : i * 120);
      ok(p.at && within(p.at.t - start, want - 40, want + 160), `${k}: "${p.cls}" ${p.at ? r0(p.at.t - start) : '-'}ms after the background (want ${want}, +-)`);
    });
    const lastHead = G.heads.length ? Math.max(...G.heads.map((p) => (p.at ? p.at.t : -Infinity))) : (G.bgs.length ? start + 300 - 300 : start - 300);
    const bodyAt = G.heads.length ? lastHead + 300 : start + (G.bgs.length ? 300 : 0);
    // The content: plain parts once the title and subtitle are in; cards and arrows one after another.
    const wipes = G.body.filter((p) => p.kind === 'wipe');
    const cards = G.body.filter((p) => p.kind === 'card' && p.at);
    let afterWipes = false;
    for (const p of G.body) {
      if (p.kind === 'wipe') { afterWipes = true; continue; }
      if (p.kind !== 'body' || !p.at) continue;
      if (!afterWipes) ok(within(p.at.t - bodyAt, -40, 200), `${k}: "${p.cls}" comes once the title and subtitle are in (${r0(p.at.t - lastHead)}ms after the last; want 300)`);
      else { const lw = Math.max(...wipes.map((w) => (w.at ? w.at.t : -Infinity))); ok(within(p.at.t - lw, 560, 860), `${k}: "${p.cls}" comes after the arrows' wipe (${r0(p.at.t - lw)}ms after the last starts; want 600)`); }
    }
    if (wipes.length) {
      ok(wipes.length === 2 && wipes.every((w) => w.at) && within(wipes[0].at.t - bodyAt, -40, 200), `${k}: two arrows, the first wiping in once the title and subtitle are in (${wipes.length} arrows, ${wipes[0] && wipes[0].at ? r0(wipes[0].at.t - lastHead) : '-'}ms after the last; want 300)`);
      if (wipes.length === 2 && wipes[1].at) ok(within(wipes[1].at.t - wipes[0].at.t, 300, 520) && wipes[1].at.l >= wipes[0].at.l - 1, `${k}: the second arrow after the first, from the left (${r0(wipes[1].at.t - wipes[0].at.t)}ms; want 350; at ${r0(wipes[0].at.l)} then ${r0(wipes[1].at.l)})`);
      ok(wipes.every((w) => w.done && within(w.done - w.at.t, 600, 900) && w.mask === 'none'), `${k}: each arrow's mask comes off once its wipe ends (${wipes.map((w) => `${w.done ? r0(w.done - w.at.t) : '-'}ms, ${w.mask}`).join('; ')})`);
    }
    if (cards.length) {
      // Out of sight to the side when the cards came: shown at once, unseen. The rest in order: left to right along a
      // row, a row under another after it, 0.3s apart.
      const seen = cards.filter((p) => p.at.r > 0 && p.at.l < W_NOW);
      const unseen = cards.filter((p) => !(p.at.r > 0 && p.at.l < W_NOW));
      const first = seen.length ? Math.min(...seen.map((p) => p.at.t)) : null;
      ok(seen.length >= 1 && within(first - bodyAt, -40, 4000), `${k}: the first card once the title and subtitle are in (${first != null ? r0(first - lastHead) : '-'}ms after the last; want 300+)`);
      ok(unseen.every((p) => p.at.t <= (first ?? Infinity) + 60), `${k}: cards out of sight to the side show with the first, unseen (${unseen.map((p) => r0(p.at.t - (first ?? 0))).join(', ')})`);
      const byT = [...seen].sort((a, b) => a.at.t - b.at.t);
      const inOrder = byT.every((p, i) => i === 0 || (Math.abs(p.at.top - byT[i - 1].at.top) < 40 ? p.at.l > byT[i - 1].at.l : p.at.top > byT[i - 1].at.top));
      ok(inOrder, `${k}: the cards left to right (a stack top to bottom): ${byT.map((p) => `${r0(p.at.t - first)}ms at ${r0(p.at.l)},${r0(p.at.top)}`).join(' / ')}`);
      const gaps = byT.slice(1).map((p, i) => p.at.t - byT[i].at.t);
      ok(gaps.every((g) => g >= 260), `${k}: the cards 0.3s apart at least (${gaps.map(r0).join(', ')}ms)`);
      ok(gaps.every((g, i) => g <= 480 || byT[i + 1].stacked), `${k}: on the screen together, the cards 0.3s apart (${gaps.map(r0).join(', ')}ms)`);
    }
    // Each part really fades (or rises, or wipes): no rule of its own cancels the transition.
    const WANT = { bg: ['opacity', 0.4], body: ['opacity', 0.4], head: ['opacity', 0.3], card: ['opacity', 0.55], paint: ['--rvbg', 0.4], wipe: ['mask-position', 0.6] };
    const dur = (p, prop) => { const i = p.tp.findIndex((x) => x === prop || x === 'all' || (prop === 'mask-position' && x === '-webkit-mask-position')); return i < 0 ? 0 : p.td[i % p.td.length]; };
    const flat = G.bgs.concat(G.heads, G.body).filter((p) => p.at && Math.abs(dur(p, WANT[p.kind][0]) - WANT[p.kind][1]) > 0.01);
    ok(flat.length === 0, `${k}: every part fades in over its time (${flat.map((p) => `${p.cls}: ${p.tp.join(',')} ${p.td.join(',')}s`).join('; ')})`);
    // At the end: everything at full.
    const parts = G.bgs.concat(G.heads, G.body).filter((p) => p.at);
    ok(parts.every((p) => (p.kind === 'paint' ? p.rvbg === '1' : p.op === '1')), `${k}: at the end everything at full (${parts.filter((p) => (p.kind === 'paint' ? p.rvbg !== '1' : p.op !== '1')).map((p) => `${p.cls}: ${p.kind === 'paint' ? p.rvbg : p.op}`).join('; ')})`);
  };
  let W_NOW = 0;

  // ---- the noscript style shows every new part ----
  const home = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const nos = ([...home.matchAll(/<noscript><style>([^<]*)<\/style><\/noscript>/g)].map((m) => m[1]).find((x) => x.includes('.rv,.rv-up')) || '');
  ok(/\.rv-bg,\.rv-body,\.rv-card\{opacity:1 !important;translate:none !important\}/.test(nos) && /\.rv-paint\{--rvbg:1 !important\}/.test(nos) && /\.rv-wipe\{-webkit-mask-image:none !important;mask-image:none !important\}/.test(nos),
    `no script: the noscript style shows the backgrounds, the content, the cards, the colors and the arrows (${nos})`);

  const SIZES = (process.env.SIZES || '390x844,1440x900,1080x1920').split(',').map((x) => x.split('x').map(Number));
  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`;
    W_NOW = W;
    await size(W, H); await motion(false);
    // ---- at load: only the hero (and what is already above 85% of the screen) ----
    await open('index.html');
    await sleep(7500);
    let Gs = await groups();
    const hero = Gs.find((g) => g.seq === 'load');
    ok(hero && shownAll(hero), `${key}: at load the hero plays`);
    if (hero) judge(key, hero, null);
    const media = hero && hero.body.find((p) => p.cls.includes('hero__media'));
    ok(media && media.at && hero.heads.every((h) => h.at && h.at.t < media.at.t), `${key}: the hero's phone after its title and subtitle`);
    for (const G of Gs) {
      if (G.seq === 'load') continue;
      // (at load the page is at its top: G.top then is where it stands now, nothing scrolled)
      if (G.top >= 0.85 * H) ok(!anyShown(G), `${key} ${G.name}: below 85% of the screen at load, it's still hidden 7.5s later (${G.bgs.concat(G.heads, G.body).filter((p) => p.at).map((p) => p.cls).join(' | ')} showing)`);
      else ok(G.bgs.concat(G.heads).every((p) => p.at), `${key} ${G.name}: on the screen at load, it plays`);
    }
    // ---- scrolled to, each in turn ----
    for (const G0 of Gs) {
      if (G0.seq === 'load') continue;
      const before = (await groups()).find((g) => g.name === G0.name);
      if (anyShown(before)) continue;   // already started by an earlier scroll (judged below with the others)
      let ts, spinT = null;
      if (G0.name === 'how-it-works') {
        // The stage on the screen as the scroll lands; the spin phone's clock just after the stage shows.
        const r = await ev(`(async () => { const st = document.querySelector('.hiw-stage'); const y = st.getBoundingClientRect().top + scrollY - innerHeight * 0.6; scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' }); const ts = performance.now();
          await new Promise((res) => { const w = () => (st.classList.contains('rv--in') || performance.now() - ts > 4000 ? res() : requestAnimationFrame(w)); w(); });
          await new Promise((res) => setTimeout(res, 250)); return { ts, t: window.__spinPhone ? window.__spinPhone.t : null }; })()`);
        ts = r.ts; spinT = r.t;
      } else if (G0.name === 'band') {
        // Scrolled straight to where the phone faces front, so its video would mount before the phone shows.
        ts = await ev(`(() => { const m = document.querySelector('.hiwphone'), b = m.getBoundingClientRect(), vh = innerHeight; const y = b.top + scrollY - (vh - 0.62 * (vh + b.height)); scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' }); return performance.now(); })()`);
      } else ts = await scrollTo(SEL[G0.name] || `.${G0.name}`, 0.5);
      await sleep(2800);
      // Cards not on the screen yet (stacked on a phone): each scrolled to in turn.
      let G = (await groups()).find((g) => g.name === G0.name);
      for (let i = 0; i < G.body.length; i++) {
        if (G.body[i].kind !== 'card' || G.body[i].at) continue;
        const ci = G.body.slice(0, i + 1).filter((p) => p.kind === 'card').length - 1;
        await scrollTo(`${SEL[G0.name]} .rv-card`, 0.5, ci);
        await sleep(900);
        G = (await groups()).find((g) => g.name === G0.name);
        if (G.body[i].at) G.body[i].stacked = true;
      }
      judge(key, G, ts);
      if (G0.name === 'how-it-works') ok(typeof spinT === 'number' && within(spinT, 0.95, 1.6), `${key}: the spin phone's story starts as the stage shows (its clock at ${spinT == null ? '-' : spinT.toFixed(2)}s 250ms after; want the start, 1-1.6)`);
      if (G0.name === 'band') {
        await sleep(1500);
        const phone = (await groups()).find((g) => g.name === 'band').body.find((p) => p.cls.includes('hiwphone'));
        const vt = await ev('__rvvideo()');
        ok(phone && phone.at && vt != null && vt >= phone.at.t - 5, `${key}: the More jobs video mounts once its phone has shown (video ${vt == null ? 'never' : r0(vt - (phone && phone.at ? phone.at.t : 0)) + 'ms after the phone'})`);
      }
    }
    // Every group, at the end of the page.
    await ev(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
    await sleep(2500);
    Gs = await groups();
    for (const G of Gs) ok(G.seq === 'load' || shownAll(G) || G.body.some((p) => p.kind === 'card' && !p.at && p.top > H), `${key} ${G.name}: by the page's end it has played (${G.bgs.concat(G.heads, G.body).filter((p) => !p.at).map((p) => p.cls).join(' | ')} not showing)`);
    const foot = Gs.find((g) => g.name === 'footer');
    if (W === 1080) ok(foot && foot.top > 0.85 * H, `${key}: the footer's top (${foot && r0(foot.top)}) never reaches 85% of the screen (${r0(0.85 * H)}): the page's end starts it`);
    if (foot && shownAll(foot)) judge(key, foot, null);

    // ---- the two phones wait for their stage, with the sequence slowed (the content 2.5s after the title) ----
    if (W !== 1080) {
      await open('index.html');
      await ev('(window.__rvT.headFade = 2500, 1)');
      // The spin phone started (its stage near the screen, the section not yet in), then its stage on the screen at once.
      await ev(`(() => { const s = document.querySelector('#how-it-works'); scrollTo({ top: Math.max(0, Math.round(s.getBoundingClientRect().top + scrollY - innerHeight * 0.85 - 120)), behavior: 'instant' }); })()`);
      await sleep(1800);
      const sp = await ev(`(async () => { const st = document.querySelector('.hiw-stage'); const y = st.getBoundingClientRect().top + scrollY - innerHeight * 0.6; scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' }); const ts = performance.now();
        await new Promise((res) => { const w = () => (st.classList.contains('rv--in') || performance.now() - ts > 6000 ? res() : requestAnimationFrame(w)); w(); });
        const at = performance.now() - ts; await new Promise((res) => setTimeout(res, 250)); return { at, t: window.__spinPhone ? window.__spinPhone.t : null }; })()`);
      ok(sp.at > 2500 && typeof sp.t === 'number' && within(sp.t, 0.95, 1.6), `${key}: slowed, the stage shows at ${r0(sp.at)}ms and the spin phone's story starts then, not before (its clock ${sp.t == null ? '-' : sp.t.toFixed(2)}s 250ms after; want 1-1.6)`);
      await open('index.html');
      await ev('(window.__rvT.headFade = 2500, 1)');
      const bt = await ev(`(() => { const m = document.querySelector('.hiwphone'), b = m.getBoundingClientRect(), vh = innerHeight; const y = b.top + scrollY - (vh - 0.62 * (vh + b.height)); scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'instant' }); return performance.now(); })()`);
      await sleep(5000);
      const ph = (await groups()).find((g) => g.name === 'band').body.find((p) => p.cls.includes('hiwphone'));
      const vt2 = await ev('__rvvideo()');
      ok(ph && ph.at && ph.at.t - bt > 2500 && vt2 != null && vt2 >= ph.at.t - 5, `${key}: slowed, the More jobs phone shows at ${ph && ph.at ? r0(ph.at.t - bt) : '-'}ms and its video mounts after that (${vt2 == null ? 'never' : r0(vt2 - bt) + 'ms'})`);
    }

    // ---- the recording for the ticket ----
    if (REC && W !== 1080) {
      const dir = join(REC, key); mkdirSync(dir, { recursive: true });
      const list = [];
      await open('index.html', false);
      onFrame = (p) => { const n = list.length + 1; const f = `f${String(n).padStart(5, '0')}.jpg`; writeFileSync(join(dir, f), Buffer.from(p.data, 'base64')); list.push({ f, ts: p.metadata.timestamp }); };
      await send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 });
      await sleep(3000);
      for (const name of ['testimonials', 'trust', 'band', 'how-it-works', 'pricing', 'subscribe__form', 'footer']) {
        if (name === 'footer') await ev(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
        else await scrollTo(SEL[name], name === 'how-it-works' ? 0.35 : 0.55);
        await sleep(name === 'how-it-works' ? 4500 : 3000);
        if (W < 769 && name === 'trust') for (let i = 1; i < 3; i++) { await scrollTo('#trust .rv-card', 0.55, i); await sleep(1500); }
      }
      await send('Page.stopScreencast'); onFrame = null;
      writeFileSync(join(dir, 'frames.json'), JSON.stringify(list));
      console.log(`[rec] ${key}: ${list.length} frames in ${dir}`);
    }
  }

  // ---- a slow page: its hero image held 8s (no 'load'); the sequences start by 3s ----
  await size(1080, 1920); await motion(false);
  slowHero = true;
  await open('index.html', false);
  const t0 = await ev('performance.now()');
  await sleep(3800);
  const slow = (await groups()).find((g) => g.name === 'testimonials');
  const loaded = await ev('document.readyState');
  ok(loaded !== 'complete' && slow && slow.top < 0.85 * 1920 && slow.bgs.every((p) => p.at && p.at.t - t0 < 3600), `a slow page (no 'load' yet: ${loaded}): the testimonials on the screen start by 3s (${slow && slow.bgs[0] && slow.bgs[0].at ? r0(slow.bgs[0].at.t - t0) + 'ms' : 'not yet'})`);
  slowHero = false;
  await sleep(4500);

  // ---- Reduce Motion: everything at once, on load ----
  await size(1440, 900); await motion(true);
  await open('index.html');
  await sleep(300);
  const R = await ev(`(() => { const all = [...document.querySelectorAll('[data-seq] .rv, [data-seq] .rv-bg, [data-seq] .rv-body, [data-seq] .rv-card, [data-seq] .rv-wipe, [data-seq].rv-paint')];
    return { n: all.length, off: all.filter((e) => !e.classList.contains('rv--in') || (e.matches('.rv-paint') ? getComputedStyle(e).getPropertyValue('--rvbg').trim() !== '1' : getComputedStyle(e).opacity !== '1') || (e.matches('.rv-wipe') && !e.classList.contains('rv--done'))).map((e) => e.getAttribute('class')) }; })()`);
  ok(R.n > 30 && R.off.length === 0, `Reduce Motion: all ${R.n} parts show at once, on load (${R.off.slice(0, 6).join(' | ')}${R.off.length > 6 ? ' ...' : ''} not)`);
  await motion(false);

  // ---- the trade pages keep their fades (AFMBP-2850 waits on the owner) ----
  await open('hvac.html');
  await sleep(6600);
  const L = await ev(`({ seq: document.querySelectorAll('[data-seq]').length, rv: document.querySelectorAll('.rv').length, off: [...document.querySelectorAll('.rv')].filter((e) => !e.classList.contains('rv--in')).length })`);
  ok(L.seq === 0 && L.rv > 0 && L.off === 0, `hvac.html: no sequence, and every one of its ${L.rv} fades shows by 6.5s, as before (${L.seq} sequences, ${L.off} hidden)`);

  console.log(fail ? `\n${fail} FAILED, ${pass} passed${NC ? ` (negative control: ${NC})` : ''}` : `\nALL PASS (${pass} checks)${NC ? ` — negative control ${NC} did NOT bite` : ''}`);
} catch (e) {
  fail++;
  console.log(`  FAIL crashed: ${e.stack || e}`);
} finally {
  try { chrome.kill('SIGKILL'); } catch {}
  srv.close();
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
process.exit(fail ? 1 : 0);
