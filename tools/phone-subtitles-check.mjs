// AFMBP-2835 (owner, 12-11: "On mobile: ensure all subtitle text shares the same left and right margins and is
// centrally aligned with the titles ... The left and right margins are marked by the left edge of the 'b' in the bolt
// logo and the right edge of the 'menu' button in the top menu nav bar") — on phones (630px and narrower), on the home
// page and the five trade pages, at every size in SIZES, every subtitle shown (the hero's line, the trust, band, How
// Bolt works and pricing lines; the trade pages' feature line and pricing line) proves that:
//   - its text box runs from the nav logo's 'b' (the logo's left edge plus the stem's place, 23 of its 357 rows' height
//     in) to the Menu button's right edge, within 0.5px;
//     (the How Bolt works line stands in its card, AFMBP-2906, owner, 12-20, which is as wide as the trust section's: its
//     text box runs between the trust cards' own text edges, a little further in);
//   - its text is centered: each of its lines' text as far from the one edge as from the other, within 1px;
//   - and the page shows the ones expected (5 on the home page, 2 on a trade page: their hero and capabilities copy are
//     images on phones; on handyman's the feature section is one too, so 1).
// At 768x1024 (a tablet, not a phone) the rule is off: the band's line keeps its old box (edge to edge, 660px at most,
// centered).
// Run: node tools/phone-subtitles-check.mjs [siteRoot]    SIZES=390x844 / PAGES=index.html runs only those.
//      NC=<name> mutates the SERVED copy (see MUTATE); each must FAIL.
// Nothing leaves the machine: every request not to 127.0.0.1 is answered locally (204).
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SIZES = (process.env.SIZES || '320x640,360x740,390x844,430x932,630x900,768x1024').split(',').map((s) => s.split('x').map(Number));
const PAGES = (process.env.PAGES || 'index.html,electrical.html,general-contractor.html,handyman.html,hvac.html,plumbing.html').split(',');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const SUBS = '.hero__lead, .section__sub, .band__sub, .howitworks__sub, .tpfeat__sub, .tphero__sub, .tpcapes__sub';
// (handyman's feature section is a baked image on phones, its line in the picture: one live subtitle there)
const WANT_N = { 'index.html': 5, 'handyman.html': 1 };   // every other page: 2
const PHONE = 630;

// Negative controls: [served file, text, replacement] or a list of them; each text must be in its file.
const MUTATE = {
  // The band's line edge to edge again (its copy has no side padding on phones).
  bandedge: ['hiw-phone.css', '  .band__sub { margin: 0 var(--pad) 0 calc(var(--pad) + 36px * 23 / 357); max-width: none; text-align: center; }\n', ''],
  // The hero's and the sections' lines from the nav's padding, not the 'b'.
  fromnav: ['styles.css', '  .hero__lead,.section__sub{margin-left:calc(36px * 23 / 357);', '  .hero__lead,.section__sub{margin-left:0;'],
  // The How Bolt works line left-aligned again.
  hbwleft: ['how-it-works.css', '  .howitworks__sub { text-align: center; color: var(--gray); }\n', '  .howitworks__sub { color: var(--gray); }\n'],
  // The How Bolt works line nearer its card's right edge than the trust cards' words are to theirs; its card 8px from the
  // screen's edges again (before AFMBP-2906).
  hbwright: ['how-it-works.css', 'padding-left: 22.4px; padding-right: 22.4px;', 'padding-left: 22.4px; padding-right: 12px;'],
  hbwwide: ['how-it-works.css', '  .howitworks { --cm: var(--pad);', '  .howitworks { --cm: 8px;'],
  // The trade pages' feature line back inside its copy's padding.
  featin: ['styles.css', '  .tpfeat__sub{margin-left:calc(36px * 23 / 357 - var(--pad));margin-right:calc(-1 * var(--pad));max-width:none;text-align:center}\n', ''],
  // The rule on tablets too.
  tablet: ['hiw-phone.css', '@media (max-width: 630px) {\n  .band__sub { margin: 0 var(--pad)', '@media (max-width: 999px) {\n  .band__sub { margin: 0 var(--pad)'],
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

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-phonesubs-'));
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
      await ev(`(() => { const s = document.createElement('style'); s.textContent = '.rv, .rv-up { opacity: 1 !important; transform: none !important; transition: none !important; } .rv-bg, .rv-body, .rv-card { opacity: 1 !important; translate: none !important; transition: none !important; } .rv-paint { --rvbg: 1 !important; } .rv-wipe { -webkit-mask-image: none !important; mask-image: none !important; }'; document.head.append(s); })()`);
      const M = await ev(`(() => {
        const logo = document.querySelector('header.nav .logo img'), lb = logo.getBoundingClientRect(), menu = document.querySelector('header.nav .nav__toggle'), mb = menu && menu.getBoundingClientRect();
        const subs = [...document.querySelectorAll(${JSON.stringify(SUBS)})].filter((e) => e.offsetParent && e.getBoundingClientRect().width > 0).map((e) => {
          const b = e.getBoundingClientRect(), cs = getComputedStyle(e), g = document.createRange(); g.selectNodeContents(e);
          const rows = new Map(); for (const q of g.getClientRects()) { if (!q.width) continue; const k = Math.round(q.top); const r = rows.get(k); rows.set(k, r ? [Math.min(r[0], q.left), Math.max(r[1], q.right)] : [q.left, q.right]); }
          return { cls: e.className.split(' ')[0], sec: (e.closest('section') || e).className.split(' ')[0], l: b.left + parseFloat(cs.paddingLeft), r: b.right - parseFloat(cs.paddingRight), ta: cs.textAlign, lines: [...rows.values()], text: e.textContent.trim().slice(0, 30) };
        });
        const tc = document.querySelector('.trust__cards .card'), tb = tc && tc.getBoundingClientRect(), ts = tc && getComputedStyle(tc);
        return { card: tc && [tb.left + parseFloat(ts.paddingLeft), tb.right - parseFloat(ts.paddingRight)], b: lb.left + lb.height * 23 / 357, menuR: mb ? mb.right : null, menuShown: !!mb && mb.width > 0, subs };
      })()`);
      if (W > PHONE) {
        const band = M.subs.find((s) => s.cls === 'band__sub');
        const wantL = Math.max(0, (W - 660) / 2);
        if (page === 'index.html') ok(band && near(band.l, wantL, 0.5), `${key}: not a phone: the band's line keeps its old box, edge to edge up to 660px, centered (from ${band ? f1(band.l) : '-'}, want ${f1(wantL)})`);
        continue;
      }
      const want = WANT_N[page] ?? 2;
      ok(M.menuShown && M.subs.length === want, `${key}: the Menu button shows and ${M.subs.length} subtitles show (want ${want}: ${M.subs.map((s) => s.cls).join(', ')})`);
      for (const s of M.subs) {
        const inCard = s.cls === 'howitworks__sub', [eL, eR] = inCard ? M.card || [NaN, NaN] : [M.b, M.menuR];
        const off = Math.max(0, ...s.lines.map(([l, r]) => Math.abs((l - eL) - (eR - r))));
        ok(near(s.l, eL, 0.5) && near(s.r, eR, 0.5) && s.ta === 'center' && off <= 1,
          `${key}: ${s.cls} [${s.sec}] "${s.text}...": its text box ${f1(s.l)}-${f1(s.r)} (want ${inCard ? `the trust cards' text edges, ${f1(eL)} to ${f1(eR)}` : `the nav logo's 'b' ${f1(eL)} to the Menu button's right edge ${f1(eR)}`}), ${s.ta} (want center), its lines centered between them: off by ${f1(off)} (want 1 or less)`);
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
