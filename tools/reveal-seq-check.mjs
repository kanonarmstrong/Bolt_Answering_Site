// AFMBP-2846 (owner, 12-14: "the 'how bolt works' section needs to have the same load on scroll function as the other
// sections. ensure all sections have a load on scroll effect and that the backgrounds are loaded first, followed by the
// title and subtitle, and then the main content of the section is loaded at the end"; the recap's answers, 12-14: cards
// 0.3s apart left to right for the testimonials and the trust cards; the email bar's field and button together) — the
// scroll-in sequence (reveal.js) of the home page and, since the owner approved it there ("if home page fade changes are
// approved, I want them back on the trades pages too"), of the five trade pages (AFMBP-2850), on a phone (390x844), a
// computer (1440x900) and a tall screen (1080x1920; of the trade pages, HVAC's only). The home page:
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
//   - the reviews section, which the owner hid (AFMBP-2410), shown again here, still has the fades from before the
//     sequences, with their 6s safety net;
//   - no script: the noscript style shows every new part.
// Each trade page:
//   - every section has a sequence, in the page's own order; at load only the hero plays, and no section's color or photo
//     shows before its turn;
//   - the hero: its color and picture, then the trade's name, the headline, the line and the button, then the dashboard.
//     The feature: its color, then the words and the button, then the phone. The video: one piece. The capes: the photo
//     and its dark, then the words, then the phone. Pricing, the email bar, the logo line and the footer: as at home.
//     On phones a section that is one baked picture (the hero, the capes, handyman's feature) fades in as one piece, at
//     once;
//   - at the end each section has the very color it had before the sequence (its rule without the fade);
//   - a hero whose picture is late waits for it, then fades it in (painted first, at 1%: Safari needs that to show the
//     fade; never dipping, so no flash); 1.5s at most; the other layout's picture is not waited for;
//   - Reduce Motion and no script, as at home.
// Every page: no transition runs until reveal.js finds it styled (its #still): as a page loads, Safari runs each one from
// the unstyled page, so every part showed for a moment and faded out before anything played. (Chrome doesn't, so this is
// held by the markup here; seen in Safari on an iPhone simulator, AFMBP-2876.)
// Run: node tools/reveal-seq-check.mjs [siteRoot]    SIZES=390x844 runs only those sizes, PAGES=home,hvac only those
//      pages (the slow page and Reduce Motion run with their page). NC=<name> mutates the SERVED copy (see MUTATE); each
//      must FAIL.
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
  // The old fades' safety net gone.
  legacy: ['reveal.js', 'if (heroItems.length || pending.length || upEls.length) {', 'if (false) {'],
  // ---- the trade pages (PAGES=hvac unless said) ----
  // The dashboard with the hero's background, before the words.
  tdash: ['hvac.html', 'tphero__dash--panel rv-body', 'tphero__dash--panel rv-bg'],
  // The feature's phone with its background, before the words.
  tphone: ['hvac.html', '<div class="tpfeat__media rv-body">', '<div class="tpfeat__media rv-bg">'],
  // The video with no scroll-in of its own.
  tvideo: ['hvac.html', '<section class="tpband tpband--video" data-seq>', '<section class="tpband tpband--video">'],
  // The feature's gray there from the start, not fading in.
  tcolor: ['styles.css', '  .tpfeat--gray.rv-paint{', '  .tpfeat--gray.rv-paintx{'],
  // The feature's gray a shade off once it has faded in.
  tshade: ['styles.css', 'rgb(174 178 181 / var(--rvbg)) 0%', 'rgb(174 178 190 / var(--rvbg)) 0%'],
  // The capes section drawing its photo itself again: it shows before the section plays.
  tphoto: ['hvac.html', `style="--capes-img:url('assets/hvac-capes-bg.webp')"`, `style="background-image:url('assets/hvac-capes-bg.webp');--capes-img:url('assets/hvac-capes-bg.webp')"`],
  // On phones the baked hero waiting for words that aren't there (PAGES=hvac SIZES=390x844).
  tbaked: ['hvac.html', '<img class="tphero__mobileimg rv-bg" ', '<img class="tphero__mobileimg rv-body" '],
  // The trade page's old noscript style: no script, no sections.
  tnoscript: ['hvac.html', '.rv-bg,.rv-body,.rv-card{opacity:1 !important;translate:none !important}', ''],
  // No hold on the transitions as the page loads: Safari flashes every part, then fades it out.
  nostill: ['hvac.html', '<style id="still">*,*::before,*::after{transition:none !important}</style>', ''],
  // The hold never taken off: nothing fades.
  stuck: ['reveal.js', 'still.parentNode.removeChild(still);', ';'],
  // The hero not waiting for its picture: the picture pops in after the fade has run.
  nowait: ['reveal.js', 'pictured(bgs, function () { run(g, bgs); });', 'run(g, bgs);'],
  // The picture not painted before its fade: in Safari most of the fade would not be seen.
  noprime: ['reveal.js', "pics.forEach(function (el) { el.style.transition = 'none'; el.style.opacity = '.01'; });", ''],
  // Waiting for as long as it takes.
  nocap: ['reveal.js', 'setTimeout(go, T.pic);', ''],
  // Waiting for the other layout's picture too.
  otherpic: ['reveal.js', " && el.decode && el.offsetWidth; });", " && el.decode; });"],
};
if (NC && !MUTATE[NC]) { console.error(`unknown NC ${NC}; one of: ${Object.keys(MUTATE).join(', ')}`); process.exit(2); }
const MUT = NC ? (Array.isArray(MUTATE[NC][0]) ? MUTATE[NC] : [MUTATE[NC]]) : [];
for (const [file, from] of MUT) if (!readFileSync(join(ROOT, file), 'utf8').includes(from)) { console.error(`NC ${NC}: text not found in ${file}: ${from}`); process.exit(2); }

let slowHero = false;   // the slow-page case: the hero's image held 8s
let held = null;        // the late-picture cases: { re, ms }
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
  if (slowHero && /\/assets\/hero-frame\//.test(req.url)) setTimeout(go, 8000);
  else if (held && held.re.test(req.url)) setTimeout(go, held.ms);
  else go();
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
        disp: e.getClientRects().length > 0, op: cs.opacity, mask: cs.webkitMaskImage || cs.maskImage, rvbg: cs.getPropertyValue('--rvbg').trim(), top: b.top, l: b.left, r: b.right,
        tp: cs.transitionProperty.split(',').map((x) => x.trim()), td: cs.transitionDuration.split(',').map((x) => parseFloat(x)) }; };
    const b = g.getBoundingClientRect();
    return { name: g.id || g.getAttribute('class').split(' ')[0], seq: g.getAttribute('data-seq'), top: b.top,
      bgs: (g.matches('.rv-bg,.rv-paint') ? [g] : []).concat(own(g, '.rv-bg,.rv-paint')).map(d),
      heads: own(g, '.rv').filter((e) => !e.matches(SEQ)).map(d), body: own(g, '.rv-body,.rv-card,.rv-wipe').map(d) };
  });
  // Each group's own color and picture as the browser computes them: now, and by its rules without the fade.
  window.__rvbase = () => [...document.querySelectorAll('[data-seq]')].map((g) => { const r = () => { const c = getComputedStyle(g); return c.backgroundImage + ' | ' + c.backgroundColor; };
    const now = r(), paint = g.classList.contains('rv-paint'); if (paint) g.classList.remove('rv-paint'); const base = r(); if (paint) g.classList.add('rv-paint'); return { name: g.id || g.getAttribute('class').split(' ')[0], now, base }; });
  // The phones' hero picture, frame by frame: its opacity, and whether its turn has come.
  const op = window.__rvop = [];
  (function frame() { const e = document.querySelector('.tphero__mobileimg'); if (e) op.push([performance.now(), +getComputedStyle(e).opacity, e.classList.contains('rv--in')]); if (performance.now() < 4000) requestAnimationFrame(frame); })();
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

  const TRADES = ['hvac', 'plumbing', 'handyman', 'electrical', 'general-contractor'];
  const PAGES = (process.env.PAGES || ['home', ...TRADES].join(',')).split(',');
  const SIZES = (process.env.SIZES || '390x844,1440x900,1080x1920').split(',').map((x) => x.split('x').map(Number));
  const HOME = PAGES.includes('home');

  // ---- the noscript style shows every new part ----
  for (const pg of PAGES) {
    const file = pg === 'home' ? 'index.html' : `${pg}.html`;
    let html = readFileSync(join(ROOT, file), 'utf8');
    for (const [f, from, to] of MUT) if (f === file) html = html.split(from).join(to);
    const still = html.indexOf('<style id="still">*,*::before,*::after{transition:none !important}</style>');
    ok(still > 0 && still < html.indexOf('<link rel="stylesheet"') && still < html.indexOf('</head>') && /<script src="reveal\.js\?v=\d+"><\/script>/.test(html), `${file}: no transition runs until reveal.js finds the page styled (its #still, before the stylesheets)`);
    const nos = ([...html.matchAll(/<noscript><style>([^<]*)<\/style><\/noscript>/g)].map((m) => m[1]).find((x) => x.includes('.rv,.rv-up')) || '');
    ok(/\.rv-bg,\.rv-body,\.rv-card\{opacity:1 !important;translate:none !important\}/.test(nos) && /\.rv-paint\{--rvbg:1 !important\}/.test(nos) && /\.rv-wipe\{-webkit-mask-image:none !important;mask-image:none !important\}/.test(nos),
      `${file}, no script: the noscript style shows the backgrounds, the content, the cards, the colors and the arrows (${nos})`);
  }

  for (const [W, H] of HOME ? SIZES : []) {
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
  if (HOME) {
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
  }

  // ---- Reduce Motion: everything at once, on load ----
  await size(1440, 900); await motion(true);
  for (const pg of PAGES) {
  const file = pg === 'home' ? 'index.html' : `${pg}.html`;
  await open(file);
  await sleep(300);
  const R = await ev(`(() => { const all = [...document.querySelectorAll('[data-seq] .rv, [data-seq] .rv-bg, [data-seq] .rv-body, [data-seq] .rv-card, [data-seq] .rv-wipe, [data-seq].rv-paint')];
    return { n: all.length, off: all.filter((e) => !e.classList.contains('rv--in') || (e.matches('.rv-paint') ? getComputedStyle(e).getPropertyValue('--rvbg').trim() !== '1' : getComputedStyle(e).opacity !== '1') || (e.matches('.rv-wipe') && !e.classList.contains('rv--done'))).map((e) => e.getAttribute('class')) }; })()`);
  ok(R.n > 25 && R.off.length === 0, `${file}, Reduce Motion: all ${R.n} parts show at once, on load (${R.off.slice(0, 6).join(' | ')}${R.off.length > 6 ? ' ...' : ''} not)`);
  }
  await motion(false);

  // ---- the reviews section, shown again (AFMBP-2410: the owner may bring it back), keeps the old fades ----
  if (HOME) {
    await open('index.html', false);
    await ev(`(() => { const s = document.createElement('style'); s.textContent = '#reviews { display: block !important; }'; document.head.append(s); })()`);
    const look = () => ev(`(() => { const r = document.querySelector('#reviews'), f = [...r.querySelectorAll('.rv')]; return { top: r.getBoundingClientRect().top, seq: r.matches('[data-seq]') || !!r.querySelector('[data-seq]'), rv: f.length, off: f.filter((e) => !e.classList.contains('rv--in')).length }; })()`);
    await sleep(4000);
    const L0 = await look();
    await sleep(3600);
    const L = await look();
    ok(!L.seq && L.rv > 0 && L0.top > 0.85 * 900 && L0.off === L0.rv && L.off === 0, `the reviews section, shown again: below the screen (${r0(L0.top)}) its ${L.rv} fade waits (${L0.off} hidden at 4s) and shows by 7.5s, the old safety net (${L.off} hidden)`);
  }

  // ==================== the trade pages (AFMBP-2850) ====================
  // Their sections, top to bottom: the pricing and the video swap places with the capes on three of them.
  const TAIL = ['subscribe__form', 'subscribe__brand', 'footer'];
  const VIDEO_FIRST = ['tphero', 'tpfeat', 'tpband', 'pricing', 'tpcapes', ...TAIL], CAPES_FIRST = ['tphero', 'tpfeat', 'tpcapes', 'pricing', 'tpband', ...TAIL];
  const ORDER = { hvac: VIDEO_FIRST, handyman: VIDEO_FIRST, plumbing: CAPES_FIRST, electrical: CAPES_FIRST, 'general-contractor': CAPES_FIRST };
  // On phones one baked picture is the whole section (plumbing's feature shows its live 3D phone and words: phone3d.css).
  const BAKED = { hvac: ['tphero', 'tpcapes'], plumbing: ['tphero', 'tpcapes'], handyman: ['tphero', 'tpfeat', 'tpcapes'], electrical: ['tphero', 'tpcapes'], 'general-contractor': ['tphero', 'tpcapes'] };
  // What a visitor sees of each section on a computer, by beat.
  const PARTS = {
    tphero: [/^(tphero |tphero__bg2 )/, /^(tphero__label|tphero__title|tphero__sub|btn) /, 4, /^tphero__dash /, 1],
    tpfeat: [/^tpfeat /, /^(tpfeat__title|tpfeat__sub|btn) /, 3, /^tpfeat__media /, 1],
    tpcapes: [/^(tpcapes|tpcapes__bg|tpcapes__overlay) /, /^(tpcapes__title|tpcapes__sub) /, 2, /^tpcapes__phone /, 1],
  };
  // No color and no picture of its own yet (white is the page's; the pricing section's off-white stays, as at home).
  const clear = (bg) => !bg.includes('url(') && (bg.match(/rgba?\([^)]*\)/g) || []).every((c) => /, 0\)$/.test(c) || ['rgb(255, 255, 255)', 'rgb(249, 251, 255)'].includes(c));
  for (const pg of PAGES.filter((x) => x !== 'home')) {
    for (const [W, H] of SIZES) {
      if (W === 1080 && pg !== 'hvac') continue;
      const key = `${pg} ${W}x${H}`, phone = W < 769;
      W_NOW = W;
      await size(W, H); await motion(false);
      await open(`${pg}.html`);
      // HVAC waits out the old 6s timer; the others (the same script) only the hero.
      await sleep(pg === 'hvac' ? 7500 : 2400);
      let Gs = await groups();
      ok(JSON.stringify(Gs.map((g) => g.name)) === JSON.stringify(ORDER[pg]), `${key}: every section plays, in the page's order (${Gs.map((g) => g.name).join(', ')})`);
      const bare = await ev(`[...document.querySelectorAll('body > section, body > footer')].filter((s) => !s.matches('[data-seq]') && !s.querySelector('[data-seq]')).map((s) => s.className)`);
      ok(bare.length === 0, `${key}: no section without a scroll-in (${bare.join(', ')})`);
      const base0 = await ev('__rvbase()');
      for (const G of Gs) {
        if (G.seq === 'load') { ok(G.name === 'tphero' && shownAll(G), `${key}: at load the hero plays`); judge(key, G, null); continue; }
        const b = base0.find((x) => x.name === G.name);
        if (G.top >= 0.85 * H) ok(!anyShown(G) && clear(b.now), `${key} ${G.name}: below 85% of the screen at load, nothing of it shows yet (${G.bgs.concat(G.heads, G.body).filter((p) => p.at).map((p) => p.cls).join(' | ')}; its own background ${b.now.slice(0, 90)})`);
        else ok(G.bgs.concat(G.heads).every((p) => p.at), `${key} ${G.name}: on the screen at load, it plays`);
      }
      // ---- scrolled to, each in turn ----
      for (const G0 of Gs) {
        if (G0.seq === 'load') continue;
        if (anyShown((await groups()).find((g) => g.name === G0.name))) continue;   // started by an earlier scroll (judged at the end)
        const ts = await scrollTo(SEL[G0.name] || `.${G0.name}`, 0.5);
        await sleep(G0.name === 'pricing' ? 2800 : 1900);
        judge(key, (await groups()).find((g) => g.name === G0.name), ts);
      }
      await ev(`scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })`);
      await sleep(2000);
      Gs = await groups();
      for (const G of Gs) ok(shownAll(G), `${key} ${G.name}: by the page's end it has played (${G.bgs.concat(G.heads, G.body).filter((p) => !p.at).map((p) => p.cls).join(' | ')} not showing)`);
      const foot = Gs.find((g) => g.name === 'footer');
      if (W === 1080) ok(foot && foot.top > 0.85 * H, `${key}: the footer's top (${foot && r0(foot.top)}) never reaches 85% of the screen (${r0(0.85 * H)}): the page's end starts it`);
      if (foot) judge(key, foot, null);
      // ---- what a visitor sees of each section, by beat ----
      for (const G of Gs) {
        const seen = (list) => list.filter((p) => p.disp).map((p) => p.cls), k = `${key} ${G.name}`;
        if (phone && BAKED[pg].includes(G.name)) {
          ok(seen(G.bgs).some((c) => c.startsWith(`${G.name}__mobileimg `)) && seen(G.heads.concat(G.body)).length === 0, `${k}: on phones the section is its one picture, in with the background (${seen(G.bgs).join(' | ')}; later: ${seen(G.heads.concat(G.body)).join(' | ') || 'nothing'})`);
        } else if (PARTS[G.name]) {
          const [bg, head, nh, body, nb] = PARTS[G.name], B = seen(G.bgs), Hs = seen(G.heads), C = seen(G.body);
          ok(B.length >= 1 && B.every((c) => bg.test(`${c} `)) && Hs.length === nh && Hs.every((c) => head.test(`${c} `)) && C.length === nb && C.every((c) => body.test(`${c} `)), `${k}: its background, then its words, then its picture (${B.join(' | ')}  >  ${Hs.join(' | ')}  >  ${C.join(' | ')})`);
        } else if (G.name === 'tpband') ok(G.body.length === 1 && G.bgs.length + G.heads.length === 0 && seen(G.body).length === 1, `${k}: the video is one piece`);
      }
      // ---- at the end, each section's own color is the one its rules give without the fade ----
      for (const b of await ev('__rvbase()')) ok(b.now === b.base, `${key} ${b.name}: its own color once it has played (${b.now.slice(0, 120)}; its rule ${b.base.slice(0, 120)})`);
    }
  }
  // ---- a hero whose picture is late ----
  if (PAGES.includes('hvac')) {
    const heroAt = async (pic) => ev(`(() => { const g = __rvq().find((x) => x.name === 'tphero'), m = g.bgs.find((p) => p.cls.includes(${JSON.stringify(pic)})), e = performance.getEntriesByType('resource').find((x) => /reveal\.js/.test(x.name)), i = performance.getEntriesByType('resource').find((x) => x.name.includes('hvac-hero-' + (${JSON.stringify(pic)} === 'mobileimg' ? 'mobile' : 'bg')));
      return { at: m && m.at ? m.at.t : null, js: e ? e.responseEnd : null, pic: i && i.responseEnd ? i.responseEnd : null }; })()`);
    await size(390, 844); await motion(false);
    held = { re: /hvac-hero-mobile/, ms: 1200 };
    await open('hvac.html', false); await sleep(3200);
    const a = await heroAt('mobileimg');
    ok(a.at != null && a.pic > a.js + 300 && within(a.at - a.pic, 0, 400), `a phone's hero picture 1.2s late: it's waited for, then fades in (in ${r0(a.at - a.pic)}ms after it arrived; the script ready at ${r0(a.js)}ms, the picture at ${r0(a.pic)}ms)`);
    const op = await ev('__rvop'), on = op.findIndex((x) => x[2]), painted = op.slice(0, Math.max(0, on)).filter((x) => x[1] > 0.005 && x[1] < 0.02).length;
    let top = 0, dip = 0; for (const [, v] of op) { top = Math.max(top, v); dip = Math.max(dip, top - v); }
    ok(on > 0 && painted >= 1 && dip <= 0.02 && op.slice(on).some((x) => x[1] > 0.1 && x[1] < 0.9) && op[op.length - 1][1] === 1, `it's painted at 1% first (${painted} frames), then fades up with no dip (${dip.toFixed(2)}): ${op.slice(Math.max(0, on - 3), on + 6).map((x) => x[1].toFixed(2)).join(' ')} ... ${op.length ? op[op.length - 1][1] : '-'}`);
    held = { re: /hvac-hero-mobile/, ms: 6000 };
    await open('hvac.html', false); await sleep(3200);
    const b = await heroAt('mobileimg');
    ok(b.at != null && b.pic == null && within(b.at - b.js, 1400, 2300), `a phone's hero picture 6s late: the hero starts without it 1.5s after the script (${b.at == null ? 'not yet' : r0(b.at - b.js) + 'ms'})`);
    await sleep(3500);
    await size(1440, 900);
    await open('hvac.html', false); await sleep(2000);
    const c = await heroAt('bg2');
    ok(c.at != null && within(c.at - c.js, 0, 900), `a computer, the phones' hero picture 6s late: not waited for (the hero starts ${c.at == null ? 'not yet' : r0(c.at - c.js) + 'ms after the script'})`);
    held = null;
    await sleep(4500);
  }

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
