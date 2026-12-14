// AFMBP-2150 — the phone demo after its readability redraw, beyond the first screen (that one
// is tools/demo-landing-check.mjs): the "We call you" form in its three states (Figma
// 2657:1639 empty, 2670:1317 filled, 2676:1272 incomplete), the Calling card (2442:1191), the
// shared success (2441:811) and the failure card with its help links (2676:1163), plus the
// "You call us" code on its card (2672:2064). Drives the real modal in headless Chrome with
// touch taps and real key events against a fake Bolt API, and checks:
//   - copy: each phone node's words, on a computer too since AFMBP-2600 (one responsive demo);
//   - the form: required phone + business name, optional email (blank is fine, a typed one
//     must be valid), Continue grey until a whole phone and a business name, the incomplete
//     state's message and flagged fields, values kept, focus on the first field to fix;
//   - nothing is sent for an invalid form; one tap (or a double tap) sends one code, one
//     verify, one call;
//   - phones: Enter/Done closes the keyboard and sends nothing; the focused field and its
//     message are scrolled into the visible area; a computer keeps Enter = Continue;
//   - Calling: the caller id the API returns, and the business the call answers as;
//   - success: the call's own transcript, counted once; the green CTA and its event;
//   - failure: iPhone / Android help articles (the support center's, never swapped), each
//     tap counted by platform; Continue places the call again;
//   - AFMBP-2773 (the owner hung up before talking and got the success card with an empty
//     transcript): a call that never connected (the server's failed "not answered", or 0 seconds)
//     and one the caller hung up before saying a word (its transcript in, no caller line) end on
//     the failure card, counted as demo_call_failed with the reason, never as finished or shown;
//     a call whose transcript is late keeps the Calling card up to 15s after it ends, then the
//     success card waits for the transcript as before;
//   - AFMBP-2791 (owner, 12-09: a call that connects and drops is no spam blocker): the call that
//     connected but ended before the caller spoke ends on the dropped-call card (3100:1056), not the
//     failure card: "OOPs!", "Looks like the call dropped." (semibold) and "Call again to complete
//     the demo!" at 18px, no help links, card 332x277 centred where the node puts it (238 down a 753
//     screen), "Call again" 253x49 at 33/194 (Inter Bold, the nodes' shadow), the cross at 304; Call
//     again places the call again (one more call, back to Calling); still counted as demo_call_failed
//     with reason caller_silent; a call that never connected keeps the failure card;
//   - AFMBP-2799 (owner, 12-10): a call the caller spoke in that then ended before the assistant hung up
//     (the recap's assistantHungUp false) gets the dropped-call card too, counted as demo_call_failed with
//     reason dropped; a finished demo (true) or one the server can't tell about (absent) is the success recap;
//   - AFMBP-2849 (owner, 12-14): "You call her" (the visitor calls in with a code) ends the same way: a call in
//     the caller hung up during the greeting, or that dropped before the assistant finished, ends on the
//     dropped-call card, counted as demo_call_failed with the reason and mode inbound, never as shown; a
//     0-second one on the call-in failure card; a late transcript keeps the how-to-call card up to 15s; a
//     finished demo is the success recap; "Call again" there gets a new code and shows how to call again
//     (no call placed to a number);
//   - "You call us": the card shows THIS session's code, the same after the page is hidden
//     and shown again, with no second code fetched.
// AFMBP-2596 (the owner's 11-12 update; nodes 2657:1639 empty, 2891:986 filled, 2894:1135 /
// 2894:1108 errors, 2670:1394 code, 2891:1072 Calling, 2441:811 success, 2676:1163 failure):
// a phone asks for the number only ("Phone number", the node's consent without email or
// marketing; the call answers as Bolt Home Services, AFMBP-2610), errors show under the
// field with the field outlined in red, the code card is "Enter the code" + boxes + Back, the
// Calling card is one line and the help line, the success card opens on the pitch with a blue
// "Start free 30-day trial", the failure card reads "OOPs!".
// AFMBP-2600 (owner, 2026-11-13: one responsive demo): a computer shows these same cards, number
// only, centred and scaled up as far as its screen's height allows (up to 125%); its Enter key
// still sends the form (checked in the desktop section).
// AFMBP-2597 (the owner's 11-13 update): every phone card draws the close button (the node's
// cross 304px in and 17px down, the code card's 319px, in a 44px tap target on top) and a tap
// on it closes the demo; every button is Inter Bold with the nodes' shadow; the help line is
// Inter 14; the success card opens on black "NEVER" in the marker with the node's yellow brush
// and "miss a job again", then "For less than $N per day, …" in grey 16px (N from the standard price, AFMBP-2720); the "You call us"
// card is 2891:1090: "Here’s how to call:" (AFMBP-2695, 11-24; "Sierra" from 11-22, "your assistant" before) and two numbered steps (the number a
// tap-to-dial link with this session's code, then the code), the help line, no rows or brush.
// Run: node tools/demo-mobile-check.mjs [siteRoot]
//      NC=loose_gate | NC=enter_submits | NC=no_keepvisible | NC=double_send | NC=phone_business |
//      NC=old_consent | NC=old_form_fields | NC=old_calling | NC=old_err_look |
//      NC=swap_help | NC=no_help_event | NC=old_inbound | NC=old_sub_size | NC=old_sub_color |
//      NC=old_dy | NC=old_recap_label | NC=recap_tall | NC=old_field_size |
//      NC=no_zoom_floor | NC=no_x | NC=code_x_off | NC=x_dead | NC=regular_btns | NC=flat_cta |
//      NC=old_success_pitch | NC=old_figure | NC=no_never | NC=big_help | NC=no_tel |
//      NC=answered_any | NC=silent_ok | NC=no_wait | NC=silent_spam | NC=drop_copy | NC=drop_tall |
//      NC=drop_btn | NC=dropped_ok | NC=dropped_any | NC=in_guard | NC=in_redial | NC=in_nomode — negative
//      controls on the SERVED copy only; each must FAIL.
// AFMBP-2576 (owner, 2026-11-12): the text in the form's three fields is 20% smaller: 16.8px on
// a phone (the node's 21px), 17.6px on a computer (22px), placeholders with it; where the phone
// card is scaled down (under 337px) the size on screen never drops under 16px.
// AFMBP-2274 (the nodes as updated 2026-10-16): the calling cards' rows read "Talk to the “…”
// receptionist" / "Tell her about your issue or project", the form's sub is #707070 at 18px,
// and the "You call us" card sits centred (.5px low) as 2672:2064 now puts it.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1, and every other request
// (Bolt's API, Meta, Google) is answered here.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { PER_DAY_TEXT, perDayAt } from './pricing-sync.mjs';

// Absolute, so a served file's path ends in '/<file>' and a negative control applies even when
// the root is given as '.' (a relative root left every NC unapplied: a false "did NOT bite").
const ROOT = resolve(process.argv[2] ?? new URL('..', import.meta.url).pathname);
// AFMBP-2720: the per-day figure follows the standard price; tools/pricing-sync.mjs writes it and
// these checks expect what it would write for the served checkout's pricing.js.
const DAY = perDayAt(ROOT);
const NC = process.env.NC || '';
const PORT = 20000 + Math.floor(Math.random() * 10000), DBG = 30000 + Math.floor(Math.random() * 10000);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };

const cut = (s, from, to) => { if (!s.includes(from)) throw new Error(`NC anchor missing: ${from}`); return s.split(from).join(to); };
const MUTATE = {
  // AFMBP-2773: a call of 0 seconds (never connected) treated as answered: the success card, empty.
  answered_any: ['demo.js', (x) => cut(x, "var never = d.durationSec === 0;", "var never = false;")],
  // AFMBP-2773: a call the caller never spoke in treated as a conversation: the success card.
  silent_ok: ['demo.js', (x) => cut(x, "var silent = (turns.length > 0 || d.transcriptReady === true) && !turns.some(function (t) { return !t.assistant; });", "var silent = false;")],
  // AFMBP-2773: no wait for a late transcript: the success card at once, with an empty transcript.
  no_wait: ['demo.js', (x) => cut(x, "Date.now() - endedAt < 15000", "Date.now() - endedAt < 0")],
  // AFMBP-2791: a call that connected and dropped before the caller spoke gets the spam-blocker card again.
  silent_spam: ['demo.js', (x) => cut(x, "return never ? onFailed() : renderCallDropped(!!opts.mode);", "return onFailed();")],
  // AFMBP-2849: the end-of-call rules for "She calls you" only again: a call in that never got going ends on the success card.
  in_guard: ['demo.js', (x) => cut(x, "            if (!recapShown) {\n              var never", "            if (!opts.mode && !recapShown) {\n              var never")],
  // AFMBP-2849: "Call again" after a call in places a call to a number (there is none: the visitor called in).
  in_redial: ['demo.js', (x) => cut(x, "btn.addEventListener('click', function () { if (inboundCall) callInAgain(); else placeCall(); });", "btn.addEventListener('click', function () { placeCall(); });")],
  // AFMBP-2849: a failed call in counted without its mode (reporting can't tell the two demos apart).
  in_nomode: ['demo.js', (x) => cut(x, "track('demo_call_failed', modeProps({ stage: 'call_status', reason: never ? 'not_answered'", "track('demo_call_failed', ({ stage: 'call_status', reason: never ? 'not_answered'")],
  // AFMBP-2799: a call that dropped after the caller spoke still ends on the success recap.
  dropped_ok: ['demo.js', (x) => cut(x, "var dropped = !never && !silent && d.assistantHungUp === false && turns.some(function (t) { return !t.assistant; });", "var dropped = false;")],
  // AFMBP-2799: any call the assistant didn't hang up treated as dropped, even when the server can't tell (null / absent).
  dropped_any: ['demo.js', (x) => cut(x, "d.assistantHungUp === false && turns.some", "d.assistantHungUp !== true && turns.some")],
  // AFMBP-2791: the dropped-call card's words not the node's.
  drop_copy: ['demo.js', (x) => cut(x, "h('p', {}, [h('b', { text: 'Looks like the call dropped.' })]),", "h('p', {}, [h('b', { text: 'The call dropped.' })]),")],
  // AFMBP-2791: the dropped-call card at the failure card's height (445, not the node's 277).
  drop_tall: ['demo.css', (x) => cut(x, '.demo-backdrop[data-screen="drop"]{--demo-w:332px;--demo-h:277px;', '.demo-backdrop[data-screen="drop"]{--demo-w:332px;--demo-h:445px;')],
  // AFMBP-2791: "Call again" where the failure card puts Continue (364 down), off the 277 card.
  drop_btn: ['demo.css', (x) => cut(x, '.demo-backdrop[data-screen="drop"] .demo-failcard__btn{top:194px}', '.demo-backdrop[data-screen="drop"] .demo-failcard__btn{top:364px}')],
  // Continue turns blue on anything typed again (the rule before AFMBP-2150).
  loose_gate: ['demo-format.js', (s) => cut(s, "return validPhone(str(v.phone)) && str(v.business).trim() !== '';", "return str(v.phone).trim() !== '' && str(v.business).trim() !== '';")],
  // Enter in a field sends the form on a phone too.
  enter_submits: ['demo.js', (s) => cut(s, 'if (isMobile()) phone.input.blur(); else btn.click();', 'btn.click();')],
  // The focused field is left wherever it is.
  no_keepvisible: ['demo.js', (s) => cut(s, '      if (hi + pad > bottom) backdrop.scrollTop', '      if (false) backdrop.scrollTop')],
  // A second tap on Continue before the first answers sends a second code.
  double_send: ['demo.js', (s) => cut(s, "      busy(btn, 'Sending…');\n      // has_email", "      // has_email")],
  // AFMBP-2596: the form sends an empty business name, which the server refuses (until EZ PR 1525).
  phone_business: ['demo.js', (s) => cut(s, 'state.business = PHONE_BUSINESS;', "state.business = '';")],
  // AFMBP-2596 / 2600: the consent's first line in the retired computer wording (shown and sent).
  old_consent: ['demo.js', (s) => cut(s, "'By providing your phone number and tapping “Continue”, you agree to (1) receive text '", "'By providing your phone number and/or email address and tapping “Continue”, you agree to (1) receive text '")],
  // AFMBP-2596 / 2600: the number field under another label.
  old_form_fields: ['demo.js', (s) => cut(s, "var phone = field('Phone number',", "var phone = field('What’s your phone number?',")],
  // AFMBP-2596: the Calling card's old line.
  old_calling: ['demo.js', (s) => cut(s, "['Calling from: ', numberEl]", "['Calling you now from ', numberEl]")],
  // AFMBP-2695: the three titles as before the owner's 11-24 update (each with Sierra in it).
  old_titles: ['demo.js', (s) => cut(cut(cut(s, "text: 'What number to call?'", "text: 'What number would you like Sierra to call?'"), "text: 'Here’s how to call:'", "text: 'Here’s how to call Sierra:'"), "['Calling from: ', numberEl]", "['Sierra is calling from: ', numberEl]")],
  // AFMBP-2695: "Calling from:" bold again.
  bold_calling: ['demo.css', (s) => cut(s, 'top:30.4px;width:264px;margin:0;font-size:21px;font-weight:400;', 'top:30.4px;width:264px;margin:0;font-size:21px;font-weight:600;')],
  // AFMBP-2695: the number back in the line, after the words (not centred on its own line).
  inline_number: ['demo.js', (s) => cut(s, "h('span', { class: 'demo-callcard__num', text: fmtDemoNumber(fromNumber) })", "h('span', { text: fmtDemoNumber(fromNumber) })")],
  // AFMBP-2695: the form card back 13px above the centre.
  old_form_dy: ['demo.css', (s) => cut(s, '--demo-h:535px;--demo-dx:-1.5px;--demo-dy:0px;', '--demo-h:535px;--demo-dx:-1.5px;--demo-dy:-13px;')],
  // AFMBP-2695: the field back where it sat before the 11-24 update (20px lower).
  old_form_spacing: ['demo.css', (s) => cut(s, '.demo-field--phone .demo-input{top:160.4px;', '.demo-field--phone .demo-input{top:180.4px;')],
  // AFMBP-2596: a field to fix back to the old pink, with no red outline.
  old_err_look: ['demo.css', (s) => cut(s, 'background:#ffefef;color:var(--navy);box-shadow:0 0 0 1.6px #f00', 'background:#fadddd;color:var(--navy)')],
  // AFMBP-2600: the You call us card without its steps.
  old_inbound: ['demo.js', (s) => cut(s, "h('div', { class: 'demo-ihow' }, [", "h('div', { class: 'demo-ihow', style: 'display:none' }, [")],
  // The form's sub at its old size (20px on 24px lines, the same centre).
  old_sub_size: ['demo.css', (s) => cut(s, 'top:75.4px;width:278px;max-width:none;margin:0;font-size:16px;line-height:19px;color:#707070;', 'top:75.4px;width:278px;max-width:none;margin:0;font-size:18px;line-height:22px;color:#707070;')],
  // The form's sub in its old light grey.
  old_sub_color: ['demo.css', (s) => cut(s, 'font-size:16px;line-height:19px;color:#707070;text-align:center;', 'font-size:16px;line-height:19px;color:#b8b6b9;text-align:center;')],
  // AFMBP-2695: the "You call us" card back where it sat until the 11-24 node centred it (32px low).
  old_dy: ['demo.css', (s) => cut(s, '--demo-h:215px;--demo-dx:-1.5px;--demo-dy:0px;', '--demo-h:215px;--demo-dx:-1.5px;--demo-dy:32px;')],
  // The iPhone and Android articles trade places.
  swap_help: ['demo.js', (s) => cut(cut(cut(s, "osLink('/support/hca/disable-ios-spam-blockers'", 'TMP_IOS'), "osLink('/support/hca/disable-android-spam-blockers'", "osLink('/support/hca/disable-ios-spam-blockers'"), 'TMP_IOS', "osLink('/support/hca/disable-android-spam-blockers'")],
  // A help-article tap is not counted.
  no_help_event: ['demo.js', (s) => cut(s, "a.addEventListener('click', function () { track('demo_help_clicked', { os: os }); });", '')],
  // AFMBP-2548: the end-of-call button keeps its old label.
  old_recap_label: ['demo.js', (s) => cut(s, "['Start free 30-day trial'])", "['Start your free trial'])")],
  // AFMBP-2576: the phone fields' text back at the node's 21px.
  old_field_size: ['demo.css', (s) => cut(s, 'color:var(--navy);font-size:18px;line-height:22px;', 'color:var(--navy);font-size:16.8px;line-height:22px;')],
  // AFMBP-2576: no floor where the card is scaled down: 16.8px x .94 = 15.8px on a 320px phone.
  no_zoom_floor: ['demo.css', (s) => cut(s, '  @media (max-width:316px){ .demo-backdrop[data-screen="phone"] .demo-input{font-size:19.4px} }', '')],
  // AFMBP-2548: the end-of-call button at 56px, not the node's 49.
  recap_tall: ['demo.css', (s) => cut(s, 'position:absolute;left:39.46px;top:559.46px;width:253px;max-width:none;height:49px;', 'position:absolute;left:39.46px;top:559.46px;width:253px;max-width:none;height:56px;')],
  // AFMBP-2597: the phone cards hide the close button again (all but the choice, as before).
  no_x: ['demo.css', (s) => cut(s, '.demo-backdrop[data-screen="code"] .demo-close{left:calc((100% - var(--demo-w)) / 2 + 303.496px)}', '.demo-backdrop[data-screen="code"] .demo-close{left:calc((100% - var(--demo-w)) / 2 + 303.496px)}\n  .demo-backdrop:is([data-screen="inbound-call"],[data-screen="inbound-fail"],[data-screen="phone"],[data-screen="code"],[data-screen="calling"],[data-screen="recap"],[data-screen="fail"]) .demo-close{display:none}')],
  // AFMBP-2597: the code card's cross where the other cards draw theirs (the node moved it in 15px).
  code_x_off: ['demo.css', (s) => cut(s, '+ 303.496px)}', '+ 288.496px)}')],
  // AFMBP-2597: the close button shows but does nothing.
  x_dead: ['demo.js', (s) => cut(s, "var close = h('button', { class: 'demo-close', 'aria-label': 'Close', onClick: closeModal }, [", "var close = h('button', { class: 'demo-close', 'aria-label': 'Close' }, [")],
  // AFMBP-2597: the phone form's Continue in regular Inter.
  regular_btns: ['demo.css', (s) => cut(s, 'font-size:22px;font-weight:700;line-height:21px;box-shadow:var(--demo-btn-shadow);', 'font-size:22px;font-weight:400;line-height:21px;box-shadow:var(--demo-btn-shadow);')],
  // AFMBP-2597: the success CTA without the nodes' shadow.
  flat_cta: ['demo.css', (s) => cut(s, 'background:var(--blue);color:#fff;font-size:21px;font-weight:700;line-height:21px;box-shadow:var(--demo-btn-shadow);', 'background:var(--blue);color:#fff;font-size:21px;font-weight:700;line-height:21px;box-shadow:none;')],
  // AFMBP-2597: the success pitch before the 11-13 update.
  old_success_pitch: ['demo.js', (s) => cut(s, `h('p', { class: 'demo-success-sub', text: '${PER_DAY_TEXT.success(DAY)}' })`, "h('p', { class: 'demo-success-sub', text: 'Bolt qualifies leads and books jobs for less than $4/day.' })")],
  // AFMBP-2720: the success pitch keeps a per-day figure the standard price no longer gives.
  old_figure: ['demo.js', (s) => cut(s, `text: '${PER_DAY_TEXT.success(DAY)}'`, `text: '${PER_DAY_TEXT.success(DAY + 1)}'`)],
  // AFMBP-2597: the success card without its title (as after the 11-12 update).
  no_never: ['demo.js', (s) => cut(s, "h('h2', { class: 'demo-success-title' }, [", "h('h2', { class: 'demo-success-title', style: 'display:none' }, [")],
  // AFMBP-2597: the form's help line at 15px, as before the 11-13 update.
  big_help: ['demo.css', (s) => cut(s, 'top:475.9px;width:249.5px;margin:0;font-size:14px;line-height:17px;', 'top:474.4px;width:249.5px;margin:0;font-size:15px;line-height:18px;')],
  // AFMBP-2597: the You call us card's number as plain words (no tap to dial).
  no_tel: ['demo.js', (s) => cut(s, "number = h('a', { class: 'demo-ihow__tel', href: s.telUri, text: s.numberDisplay });", "number = h('b', { class: 'demo-ihow__tel', text: s.numberDisplay });")],
};
if (NC && !MUTATE[NC]) throw new Error(`unknown NC "${NC}"; one of ${Object.keys(MUTATE).join(', ')}`);
// A missing anchor fails here, before anything runs: thrown while serving, it would 404 the
// file and fake a red run.
if (NC && MUTATE[NC][1](readFileSync(join(ROOT, MUTATE[NC][0]), 'utf8')) === readFileSync(join(ROOT, MUTATE[NC][0]), 'utf8')) throw new Error(`NC ${NC} leaves ${MUTATE[NC][0]} unchanged`);

const srv = createServer((req, res) => {
  try {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][/\\])+/, '');
    let f = join(ROOT, p);
    if (statSync(f).isDirectory()) f = join(f, 'index.html');
    let body = readFileSync(f);
    if (NC && f.endsWith('/' + MUTATE[NC][0])) body = Buffer.from(MUTATE[NC][1](body.toString('utf8')));
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(PORT, '127.0.0.1');

// ---- the fake Bolt API ----
const TRANSCRIPT = [
  { role: 'assistant', content: 'Hi, you’ve reached QA Test Co. How can I help?' },
  { role: 'user', content: 'My AC stopped blowing cold air.' },
  { role: 'assistant', content: 'Sorry to hear that. Let’s get someone out to you.' },
];
const api = {};
// sendDelayMs holds the code-send answer, so a second tap lands while the first is in flight.
const reset = () => Object.assign(api, { calls: [], events: [], sessions: 0, recap: { status: 'in_call', transcript: null }, callerId: '+14155550123', inState: 'waiting', inCallId: null, sendDelayMs: 0 });
reset();
function apiRespond(method, url, postData) {
  const p = new URL(url).pathname;
  let body = null; try { body = JSON.parse(postData || 'null'); } catch {}
  if (p === '/api/public/analytics/events') {
    for (const e of (body && body.events) || []) api.events.push({ type: e.event_type, data: e.event_data || {} });
    return [200, { ok: true }];
  }
  api.calls.push({ method, p, body });
  if (method === 'POST' && p === '/api/demo/inbound/session') {
    const n = ++api.sessions;
    return [200, { sessionId: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, code: String(4320 + n), number: '+18554973151', numberDisplay: '(855) 497-3151', telUri: `tel:+18554973151,,${4320 + n}`, expiresAt: new Date(Date.now() + 600000).toISOString() }];
  }
  if (/^\/api\/demo\/inbound\/session\//.test(p)) return [200, { state: api.inState, callId: api.inCallId }];
  if (p === '/api/demo/otp/send' || p === '/api/demo/otp/verify') return [200, { ok: true }];
  if (p === '/api/demo/token') return [200, { token: 'qa-token' }];
  if (p === '/api/demo/call') return [200, { callId: 'out-1', callerId: api.callerId }];
  if (/^\/api\/demo\/recap\//.test(p)) return [200, api.recap];
  return [200, {}];
}
const sent = (p) => api.calls.filter((c) => c.p === p);
const evs = (type, pred = () => true) => api.events.filter((e) => e.type === type && pred(e.data));
// AFMBP-2596: a phone's consent, word for word from 2657:1639 (no email, no marketing clause).
const CONSENT_M = 'By providing your phone number and tapping “Continue”, you agree to (1) receive text messages from Bolt Answering for (a) security verification and (2) automated phone calls from Bolt Answering\'s virtual assistant at the number provided. Message frequency may vary. Standard Message, Voice, and Data Rates may apply. Reply STOP to opt out. Reply HELP for help. In accordance with our Privacy Policy, we will not share mobile information with third parties for promotional or marketing purposes.';

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-2150-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log(`  FAIL ${m}`); } };

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const CORS = [{ name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Access-Control-Allow-Headers', value: '*' }, { name: 'Access-Control-Allow-Methods', value: '*' }];
  ws.addEventListener('message', (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); return; }
    if (msg.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = msg.params;
    const quiet = (p) => p.catch(() => {});
    if (new URL(request.url).hostname === '127.0.0.1') return quiet(send('Fetch.continueRequest', { requestId }));
    if (request.method === 'OPTIONS') return quiet(send('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: CORS }));
    const bolt = /bolt-staging\.fly\.dev$/.test(new URL(request.url).hostname);
    const [code, body] = bolt ? apiRespond(request.method, request.url, request.postData) : [200, {}];
    const answer = () => quiet(send('Fetch.fulfillRequest', { requestId, responseCode: code, responseHeaders: [...CORS, { name: 'Content-Type', value: 'application/json' }], body: Buffer.from(JSON.stringify(body)).toString('base64') }));
    return bolt && api.sendDelayMs && new URL(request.url).pathname === '/api/demo/otp/send' ? setTimeout(answer, api.sendDelayMs) : answer();
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  // QA visit (no Meta / Google), a controllable visibility state, and links held in place:
  // a tel: link or a new-tab help article is recorded, then not followed.
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: "try{localStorage.setItem('bolt_qa','1')}catch(e){}" +
      "Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return window.__vis||'visible'}});" +
      "Object.defineProperty(document,'hidden',{configurable:true,get:function(){return (window.__vis||'visible')==='hidden'}});" +
      "window.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a');if(!a)return;window.__clicks=(window.__clicks||[]).concat([{href:a.getAttribute('href'),target:a.getAttribute('target')}]);if(/^tel:/.test(a.getAttribute('href')||'')||a.getAttribute('target')==='_blank'||/signup/.test(a.getAttribute('href')||''))e.preventDefault();});",
  });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); return r.result ? r.result.value : null; };
  const load = async (path) => {
    await ev('try{sessionStorage.clear()}catch(e){}');
    await ev('window.__old = 1');
    await send('Page.navigate', { url: ORIGIN + path });
    for (let i = 0; i < 100; i++) { if ((await ev(`!window.__old && document.readyState === 'complete' && location.pathname + location.search === ${JSON.stringify(path)}`)) === true) break; await sleep(100); }
    await ev('document.fonts && document.fonts.ready.then(function(){return 1})');
    await sleep(700);
  };
  const screen = () => ev("(document.querySelector('.demo-backdrop.open')||{getAttribute:function(){return null}}).getAttribute('data-screen')");
  const waitScreen = async (want, ms = 6000) => { for (let i = 0; i < ms / 100; i++) { if ((await screen()) === want) return true; await sleep(100); } return false; };
  const box = (sel) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; var r=e.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2};})()`);
  const visible = (sel) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); if(!e) return false; var s=getComputedStyle(e); var r=e.getBoundingClientRect(); return s.display!=='none' && s.visibility!=='hidden' && r.width>0 && r.height>0;})()`);
  const text = (sel) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); return e ? e.innerText.replace(/\\s+/g,' ').trim() : null;})()`);
  const css = (sel, prop) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); return e ? getComputedStyle(e)[${JSON.stringify(prop)}] : null;})()`);
  const attr = (sel, a) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); return e ? e.getAttribute(${JSON.stringify(a)}) : null;})()`);
  const val = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).value`);
  let touch = false;
  const tap = async (sel, wait = 300) => {
    const b = await box(sel);
    if (!b) return false;
    if (touch) {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.cx, y: b.cy }] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: b.cx, y: b.cy, button: 'left', clickCount: 1 });
    }
    await sleep(wait);
    return true;
  };
  // Type into a field the way a person does: focus it, then insert the text (input events).
  const type = async (sel, s) => { await ev(`document.querySelector(${JSON.stringify(sel)}).focus(); 1`); await send('Input.insertText', { text: s }); await sleep(80); };
  const clear = (sel) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); e.value=''; e.dispatchEvent(new Event('input',{bubbles:true})); return 1;})()`);
  const enter = async () => {
    await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await send('Input.dispatchKeyEvent', { type: 'char', text: '\r', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(300);
  };
  const active = () => ev("(document.activeElement && document.activeElement.id) || (document.activeElement && document.activeElement.tagName)");
  const phone = async (h = 753) => {
    touch = true;
    await send('Emulation.setDeviceMetricsOverride', { width: 402, height: h, deviceScaleFactor: 3, mobile: true });
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  };
  const desktop = async () => {
    touch = false;
    await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  };
  const near = (a, b, tol = 0.05) => Math.abs(a - b) <= tol;
  // AFMBP-2597: the close button on the open card, card-relative, whether it is on top at its
  // centre, and whether it draws the node's cross.
  const closeAt = () => ev("(function(){var c=document.querySelector('.demo-backdrop.open .demo-card'), b=document.querySelector('.demo-backdrop.open .demo-close'); if(!c||!b) return {none:true}; var s=getComputedStyle(b); if(s.display==='none'||s.visibility==='hidden') return {hidden:true}; var cr=c.getBoundingClientRect(), r=b.getBoundingClientRect(); return {x:r.left-cr.left, y:r.top-cr.top, w:r.width, h:r.height, top:document.elementFromPoint(r.left+r.width/2, r.top+r.height/2)===b, art:/demo-m-close\\.svg/.test(getComputedStyle(b,'::before').backgroundImage)};})()");
  // The node's 13px cross at `gx` (card-relative), 17px down, centred in a 44px target.
  const closeFits = (c, gx) => !!c && near(c.x, gx - 15.504) && near(c.y, 1.497) && near(c.w, 44) && near(c.h, 44) && c.top === true && c.art === true;
  // AFMBP-2597: Inter Bold with the nodes' two shadows.
  const boldShadow = (sel) => ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; var c=getComputedStyle(e); return c.fontWeight+'|'+/rgba\\(0, 0, 0, 0\\.3\\) 0px 1px 2px 0px, rgba\\(0, 0, 0, 0\\.15\\) 0px 2px 6px 2px/.test(c.boxShadow);})()`);
  const cardRel = async (sel) => { const c = await box('.demo-backdrop.open .demo-card'), b = await box(sel); return b && { x: b.x - c.x, y: b.y - c.y, w: b.w, h: b.h }; };
  const flagged = () => ev("['demo-phone','demo-business','demo-email'].filter(function(id){var e=document.getElementById(id); return !!e && e.classList.contains('err') && e.getAttribute('aria-invalid')==='true' && e.getAttribute('aria-describedby')==='demo-formerr';})");
  const greyBtn = async () => (await attr('.demo-backdrop.open .demo-btn', 'aria-disabled')) === 'true' && (await ev("document.querySelector('.demo-backdrop.open .demo-btn').classList.contains('demo-btn--off')"));

  // ================= the form, empty (2657:1639 as updated 2026-11-12, AFMBP-2596) =================
  await phone();
  console.log('[phone] "We call you" form: the number only; copy, field, geometry, grey Continue');
  reset();
  await load('/hvac.html?talk=form');
  ok(await waitScreen('phone'), 'form: ?talk=form opens the form');
  ok((await text('.demo-h--form')) === 'What number to call?', `form: heading (${await text('.demo-h--form')})`);
  ok((await text('.demo-sub')) === 'We’ll send a one-time passcode before we make the call.', `form: sub (${await text('.demo-sub')})`);
  ok((await text('.demo-field--phone .demo-label')) === 'Phone number' && (await css('.demo-field--phone .demo-label', 'fontWeight')) === '700', `form: the node's label "Phone number", bold (${await text('.demo-field--phone .demo-label')})`);
  ok((await visible('#demo-phone')) && !(await visible('#demo-business')) && !(await visible('#demo-email')) && !(await visible('.demo-field--business .demo-label')) && !(await visible('.demo-field--email .demo-label')), 'form: the phone number is the one field (no business name or email field, no label for them)');
  ok((await attr('#demo-phone', 'placeholder')) === '(555) 555-1212', 'form: the phone placeholder');
  ok((await text('.demo-disclosure')) === CONSENT_M, `form: the node's consent, word for word (no email, no marketing clause) (${await text('.demo-disclosure')})`);
  ok((await attr('#demo-phone', 'type')) === 'tel' && (await attr('#demo-phone', 'inputmode')) === 'tel' && (await attr('#demo-phone', 'autocomplete')) === 'tel', 'form: phone opens the phone keypad, autofills a phone');
  ok((await attr('#demo-phone', 'enterkeyhint')) === 'done', 'form: the keyboard key reads "done" on a phone');
  ok((await ev("document.getElementById('demo-phone').required")) === true, 'form: the phone number is required');
  ok((await ev("(function(){var e=document.getElementById('demo-phone'), l=document.querySelector('label[for=demo-phone]'); return !!l && e.labels && e.labels[0]===l;})()")) === true, 'a11y: the field has its label');
  ok((await css('#demo-phone', 'fontSize')) === '18px' && (await css('.demo-field--phone .demo-label', 'fontSize')) === '15px' && (await css('.demo-backdrop.open .demo-btn', 'fontSize')) === '22px' && (await css('.demo-sub', 'fontSize')) === '16px' && (await css('.demo-h--form', 'fontSize')) === '21px' && (await css('.demo-h--form', 'fontWeight')) === '600', 'form: the node\'s sizes (18px field, 15px label, 22px Continue, 16px sub, Semi Bold 21px heading)');
  const fieldType = await ev("(function(){var e=document.getElementById('demo-phone'); return getComputedStyle(e).fontSize+'/'+getComputedStyle(e,'::placeholder').fontSize+'/'+getComputedStyle(e).lineHeight;})()");
  ok(fieldType === '18px/18px/22px', `form: the field and its placeholder at the node's 18px (${fieldType})`);
  ok((await css('.demo-sub', 'color')) === 'rgb(112, 112, 112)', `form: the sub in the node's #707070 (${await css('.demo-sub', 'color')})`);
  ok((await ev("getComputedStyle(document.querySelector('.demo-h--form'),'::after').content")) === 'none' && (await ev("getComputedStyle(document.querySelector('.demo-backdrop.open .demo-body'),'::before').content")) === 'none', 'form: no brush and no paintbrush watermark (the 11-12 node dropped both)');
  const fs = await cardRel('.demo-sub');
  ok(fs && near(fs.y, 76) && near(fs.h, 38), `form: the sub's two 19px lines where the node sets them (${JSON.stringify(fs)})`);
  // AFMBP-2695: the 11-24 title, one line at the node's 42/27, 255 wide.
  const ft = await cardRel('.demo-h--form');
  ok(ft && near(ft.x, 42) && near(ft.y, 27) && near(ft.w, 255) && near(ft.h, 24.95, 0.1), `form: the title on one line where the node sets it (${JSON.stringify(ft)})`);
  const fc = await box('.demo-backdrop.open .demo-card');
  ok(near(fc.w, 337) && near(fc.h, 535) && near(fc.y, 109), `form: card 337x535 where the node puts it, centred (${fc.w}x${fc.h} at ${fc.y})`);
  for (const [sel, x, y, w, h] of [['#demo-phone', 44, 161, 254, 36], ['.demo-backdrop.open .demo-btn', 45, 225, 253, 49], ['.demo-backdrop.open .demo-disclosure-wrap', 45, 289, 256, 143], ['.demo-backdrop.open .demo-help', 44, 476.5, 249.5, 17]]) {
    const b = await cardRel(sel);
    ok(b && near(b.x, x) && near(b.y, y) && near(b.w, w) && near(b.h, h), `form: ${sel} where it matches the node (${JSON.stringify(b)})`);
  }
  // Under 337px the card is scaled down (zoom .94, then .83 under 317px). There the field type
  // is set up where needed, so its size on screen stays at 16px or more (iOS zooms under 16).
  for (const [w, z] of [[402, 1], [375, 1], [337, 1], [336, 0.94], [320, 0.94], [317, 0.94], [316, 0.83], [280, 0.83]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: 700, deviceScaleFactor: 3, mobile: true });
    await sleep(150);
    const [f, zz] = await ev("(function(){var e=document.getElementById('demo-phone'); return [parseFloat(getComputedStyle(e).fontSize), e.currentCSSZoom];})()");
    ok(near(zz, z, 0.001) && f * zz >= 16 && (w > 316 ? f === 18 : f > 18), `form ${w}px: the field type on screen ${+(f * zz).toFixed(3)}px (${f}px x the card's zoom ${z}) never under 16px`);
  }
  await phone();
  await sleep(150);
  ok(await greyBtn(), 'form: Continue starts grey (aria-disabled, never disabled)');
  ok((await css('.demo-backdrop.open .demo-btn', 'backgroundColor')) === 'rgb(184, 182, 185)', `form: grey is the node's #b8b6b9 (${await css('.demo-backdrop.open .demo-btn', 'backgroundColor')})`);
  ok(!(await ev("document.querySelector('.demo-backdrop.open .demo-btn').disabled")), 'form: the grey Continue still takes a tap');

  console.log('[phone] Continue turns blue on a whole phone number (no business name to wait for)');
  await type('#demo-phone', '415555123');
  ok((await val('#demo-phone')) === '(415) 555-123' && (await greyBtn()), `gate: 9 digits keep Continue grey (${await val('#demo-phone')})`);
  await type('#demo-phone', '4');
  ok((await val('#demo-phone')) === '(415) 555-1234' && !(await greyBtn()), 'gate: the 10th digit turns it blue');
  await sleep(250);   // Continue fades between grey and blue (.15s)
  ok((await css('.demo-backdrop.open .demo-btn', 'backgroundColor')) === 'rgb(43, 127, 253)', 'gate: blue is the node\'s #2b7ffd (2891:986)');
  ok(sent('/api/demo/otp/send').length === 0, 'gate: nothing sent while typing');

  // ================= errors (2894:1135 / 2894:1108) =================
  console.log('[phone] errors: the line under the field, the field outlined in red, nothing sent');
  reset();
  await load('/hvac.html?talk=form');
  await waitScreen('phone');
  await ev('document.activeElement && document.activeElement.blur(); 1');
  await tap('.demo-backdrop.open .demo-btn');
  ok((await text('#demo-formerr')) === 'Please complete the form to continue' && (await visible('#demo-formerr')), `incomplete: the node's message, no full stop (${await text('#demo-formerr')})`);
  ok(JSON.stringify(await flagged()) === '["demo-phone"]', `incomplete: the phone field flagged (${JSON.stringify(await flagged())})`);
  ok((await css('#demo-phone', 'backgroundColor')) === 'rgb(255, 239, 239)' && /rgb\(255, 0, 0\) 0px 0px 0px 1\.6px/.test(await css('#demo-phone', 'boxShadow')), `incomplete: the field pink (#ffefef), outlined in red 1.6px, also with focus (${await css('#demo-phone', 'boxShadow')})`);
  ok((await css('#demo-formerr', 'color')) === 'rgb(255, 0, 0)' && (await css('#demo-formerr', 'fontSize')) === '10px', 'incomplete: the message red, 10px');
  const eb = await cardRel('#demo-formerr');
  ok(eb && near(eb.x, 45) && near(eb.y, 208), `incomplete: the message under the field, 11px under it as 2894:1135 puts it (${JSON.stringify(eb)})`);
  ok((await attr('#demo-formerr', 'role')) === 'alert', 'a11y: the message is announced');
  ok((await active()) === 'demo-phone', `incomplete: focus goes to the field to fix (${await active()})`);
  ok(sent('/api/demo/otp/send').length === 0, 'incomplete: no code sent, no call');
  await type('#demo-phone', '415555123');
  ok(JSON.stringify(await flagged()) === '[]' && !(await visible('#demo-formerr')), 'incomplete: typing in the flagged field clears its flag and the message');
  await ev('document.activeElement && document.activeElement.blur(); 1');
  await tap('.demo-backdrop.open .demo-btn');
  ok((await text('#demo-formerr')) === 'Please enter a valid US phone number' && JSON.stringify(await flagged()) === '["demo-phone"]' && (await val('#demo-phone')) === '(415) 555-123', `invalid: 9 digits -> the node's "Please enter a valid US phone number", the number kept (${await text('#demo-formerr')})`);
  ok(sent('/api/demo/otp/send').length === 0, 'invalid: nothing sent');

  // ================= Enter / Done on a phone =================
  console.log('[phone] Enter/Done closes the keyboard and sends nothing');
  reset();
  await load('/hvac.html?talk=form');
  await waitScreen('phone');
  await type('#demo-phone', '4155551234');
  await ev("document.getElementById('demo-phone').focus(); 1");
  await enter();
  ok((await active()) !== 'demo-phone', `enter: the field lets go of focus (the keyboard closes) (${await active()})`);
  ok(sent('/api/demo/otp/send').length === 0 && (await screen()) === 'phone', `enter: nothing sent, still the form (${sent('/api/demo/otp/send').length})`);

  // ================= the focused field above the keyboard =================
  console.log('[phone] the focused field and its message are scrolled into the visible area');
  await phone(220);   // the area left above an open keyboard on a short phone
  reset();
  await load('/hvac.html?talk=form');
  await waitScreen('phone');
  await ev('document.querySelector(".demo-backdrop").scrollTop = 0; document.activeElement && document.activeElement.blur(); 1');
  // Incomplete: the message ties to the phone field. (Continue sits under the fold here, so it is
  // clicked from the page rather than tapped on screen.)
  await ev("document.querySelector('.demo-backdrop.open .demo-btn').click(); 1");
  ok((await visible('#demo-formerr')) && (await attr('#demo-phone', 'aria-describedby')) === 'demo-formerr', 'keep visible: the message shows, tied to the phone field');
  // iOS Safari never scrolls the overlay for a field: focus without the browser's own scroll,
  // then let the visible area change, as the keyboard does.
  await ev("document.querySelector('.demo-backdrop').scrollTop = 0; document.getElementById('demo-phone').blur(); document.getElementById('demo-phone').focus({preventScroll:true}); window.visualViewport.dispatchEvent(new Event('resize')); 1");
  await sleep(450);
  const vh = await ev('window.visualViewport.height');
  const pf = await box('#demo-phone'), msg = await box('#demo-formerr');
  ok(pf && msg && msg.h > 0 && pf.y >= 0 && msg.y + msg.h <= vh, `keep visible: the field and the message tied to it both shown (${pf && msg && [pf.y.toFixed(1), (msg.y + msg.h).toFixed(1)]} of ${vh})`);
  await phone();

  // ================= one tap, one code, one call; the code card; Calling (2891:1072) =================
  console.log('[phone] a double tap sends one code (as Bolt Home Services, the phone consent); the code card; one verify, one call; Calling');
  reset();
  await load('/hvac.html?talk=form');
  await waitScreen('phone');
  await type('#demo-phone', '4155551234');
  await ev('document.activeElement && document.activeElement.blur(); 1');
  api.sendDelayMs = 800;
  await tap('.demo-backdrop.open .demo-btn', 120);
  await tap('.demo-backdrop.open .demo-btn', 1200);
  api.sendDelayMs = 0;
  ok(sent('/api/demo/otp/send').length === 1, `send: a second tap while the first is on its way sends nothing (${sent('/api/demo/otp/send').length})`);
  const sb = (sent('/api/demo/otp/send')[0] || {}).body || {};
  ok(sb.consentText === CONSENT_M && sb.phone === '+14155551234' && sb.businessName === 'Bolt Home Services' && !('email' in sb), `send: E.164 phone, the phone's consent as rendered, Bolt Home Services, no email key (${JSON.stringify({ phone: sb.phone, businessName: sb.businessName, email: 'email' in sb, consent: sb.consentText === CONSENT_M })})`);
  ok(evs('demo_details_submitted', (d) => d.has_email === false).length === 1, 'events: demo_details_submitted once, has_email false');
  let codeUp = false;
  for (let i = 0; i < 40 && !codeUp; i++) { codeUp = (await ev("!!document.querySelector('.demo-backdrop.open .demo-code input')")) === true; if (!codeUp) await sleep(100); }
  ok(codeUp && (await screen()) === 'code', 'send: the code card follows the one send');
  // The code card (2670:1394): "Enter the code", six boxes, Back; no Continue, no resend line, no help line.
  ok((await text('.demo-backdrop.open .demo-h')) === 'Enter the code' && (await visible('.demo-back')) && (await text('.demo-back')) === 'Back', `code: "Enter the code" and Back (${await text('.demo-backdrop.open .demo-h')})`);
  ok(!(await visible('.demo-backdrop.open .demo-btn')) && !(await visible('.demo-resend')) && !(await visible('.demo-backdrop.open .demo-help')) && !(await visible('.demo-backdrop.open .demo-sub')) && !(await visible('.demo-logo')), 'code: no Continue, resend line, help line, sub or logo on the phone card');
  const kx = await closeAt();
  ok(closeFits(kx, 319), `code: the close button where 2670:1394 draws its cross (319px in), on top (${JSON.stringify(kx)})`);
  const kc = await box('.demo-backdrop.open .demo-card');
  ok(near(kc.w, 352) && near(kc.h, 210) && near(kc.y, 246), `code: card 352x210 where the node puts it (${kc.w}x${kc.h} at ${kc.y})`);
  const bx = await ev("[].slice.call(document.querySelectorAll('.demo-code input')).map(function(i){var r=i.getBoundingClientRect();return [+(r.width).toFixed(2), +(r.height).toFixed(2)]})");
  ok(bx.length === 6 && bx.every(([w, h]) => near(w, 42.42) && near(h, 40.44)), `code: six 42.42x40.44 boxes (${JSON.stringify(bx)})`);
  await ev("document.querySelectorAll('.demo-code input')[0].focus(); 1");
  await send('Input.insertText', { text: '123456' });
  ok(await waitScreen('calling', 6000), 'call: the sixth digit checks the code -> the Calling card');
  await sleep(800);
  ok(sent('/api/demo/otp/verify').length === 1 && sent('/api/demo/token').length === 1 && sent('/api/demo/call').length === 1, `call: one verify, one token, one call (${['/api/demo/otp/verify', '/api/demo/token', '/api/demo/call'].map((p) => sent(p).length)})`);
  ok(((sent('/api/demo/token')[0] || {}).body || {}).businessName === 'Bolt Home Services', 'call: the call is set up as Bolt Home Services');
  ok((await text('.demo-callcard__m')) === 'Calling from: (415) 555-0123', `calling: the node's line with the caller id the API returned (${await text('.demo-callcard__m')})`);
  ok((await css('.demo-callcard__m', 'fontSize')) === '21px' && (await css('.demo-callcard__m', 'fontWeight')) === '400' && (await css('.demo-callcard__num', 'fontSize')) === '21px' && (await css('.demo-callcard__num', 'fontWeight')) === '600', 'calling: "Calling from:" in Inter 21px, no longer bold; the number in Semi Bold 21px (2891:1072, 11-24)');
  const cm = await cardRel('.demo-callcard__m'), cn = await cardRel('.demo-callcard__num');
  ok(cm && near(cm.x, 43) && near(cm.y, 31) && cn && near(cn.x + cn.w / 2, 169) && near(cn.y, 63) && near(cn.h, 24.95, 0.1), `calling: "Calling from:" at the node's 43/31, the number on its own line, centred on the node's 169, 63 down (${JSON.stringify({ cm, cn })})`);
  ok(!(await visible('.demo-callcard__head')) && !(await visible('.demo-callcard__expect')) && !(await visible('.demo-xm')) && !(await visible('.demo-callcard__list')), 'calling: no title, "What to expect" or rows (the 11-12 node dropped them)');
  ok((await visible('.demo-backdrop.open .demo-help')) && (await text('.demo-backdrop.open .demo-help')) === 'Need help? Contact support.' && (await css('.demo-backdrop.open .demo-help', 'fontSize')) === '14px', 'calling: the help line, Inter 14');
  const cx = await closeAt();
  ok(closeFits(cx, 304), `calling: the close button where 2891:1072 draws its cross, on top (${JSON.stringify(cx)})`);
  const cc = await box('.demo-backdrop.open .demo-card');
  ok(near(cc.w, 337) && near(cc.h, 151) && near(cc.y, 301), `calling: card 337x151 where the node puts it (${cc.w}x${cc.h} at ${cc.y})`);
  ok(evs('demo_call_placed', (d) => d.call_id === 'out-1').length === 1, 'events: demo_call_placed once');

  // ================= shared success (2441:811 as updated 2026-11-12) =================
  console.log('[phone] success: the call\'s transcript, counted once; the blue CTA');
  api.recap = { status: 'completed', transcript: TRANSCRIPT };
  ok(await waitScreen('recap', 8000), 'success: the completed call -> the success card');
  await sleep(3500);   // a few more status answers arrive: still counted once
  ok((await visible('.demo-success-never')) && (await text('.demo-success-never')) === 'NEVER' && (await visible('.demo-success-rest')) && (await text('.demo-success-rest')) === 'miss a job again', 'success: the node\'s title, "NEVER" and "miss a job again"');
  ok((await css('.demo-success-never', 'fontFamily')).includes('Permanent Marker') && (await css('.demo-success-never', 'color')) === 'rgb(0, 0, 0)' && /^matrix\(0\.995/.test(await css('.demo-success-never', 'transform')) && (await css('.demo-success-rest', 'fontWeight')) === '600' && (await css('.demo-success-rest', 'fontSize')) === '17.374px', `success: "NEVER" black in the marker and turned as the node turns it; "miss a job again" Inter Semi Bold 17.37 (${await css('.demo-success-never', 'transform')})`);
  ok(/demo-m-ul-success\.svg/.test(await ev("getComputedStyle(document.querySelector('.demo-success-title'),'::after').backgroundImage")), 'success: the node\'s yellow brush under "NEVER"');
  ok((await text('.demo-success-sub')) === PER_DAY_TEXT.success(DAY) && (await css('.demo-success-sub', 'fontSize')) === '16px' && (await css('.demo-success-sub', 'fontWeight')) === '400' && (await css('.demo-success-sub', 'color')) === 'rgb(112, 112, 112)', `success: the node's pitch, Inter 16 in grey (${await text('.demo-success-sub')})`);
  ok((await boldShadow('.demo-success-cta')) === '700|true', `success: the CTA in Inter Bold with the nodes' shadow (${await boldShadow('.demo-success-cta')})`);
  const sx = await closeAt();
  ok(closeFits(sx, 304), `success: the close button where 2441:811 draws its cross, on top (${JSON.stringify(sx)})`);
  ok((await text('.demo-success-tlabel')) === 'Transcript', `success: "Transcript" (${await text('.demo-success-tlabel')})`);
  ok(JSON.stringify(await ev("[].slice.call(document.querySelectorAll('.demo-chat .demo-bubble')).map(function(e){return e.innerText})")) === JSON.stringify(TRANSCRIPT.map((t) => t.content)), 'success: the call\'s own transcript, not the node\'s sample');
  ok((await text('.demo-success-cta')) === 'Start free 30-day trial' && (await css('.demo-success-cta', 'backgroundColor')) === 'rgb(43, 127, 253)' && (await css('.demo-success-cta', 'fontSize')) === '21px' && (await attr('.demo-success-cta', 'href')) === 'https://app.boltanswering.com/signup', `success: the node's blue "Start free 30-day trial" to sign-up (${await text('.demo-success-cta')})`);
  ok(!(await visible('.demo-success-trial')), 'success: no desktop "First 30 days" line');
  ok(evs('demo_transcript_shown', (d) => d.call_id === 'out-1').length === 1 && evs('demo_call_finished').length === 1, `events: demo_transcript_shown and demo_call_finished once each (${evs('demo_transcript_shown').length}, ${evs('demo_call_finished').length})`);
  await tap('.demo-success-cta');
  ok(evs('demo_trial_clicked', (d) => d.from === 'recap' && d.call_id === 'out-1').length === 1, 'events: the CTA tap counted once, from the recap');
  const sc = await box('.demo-backdrop.open .demo-card');
  ok(near(sc.w, 332) && near(sc.h, 633) && near(sc.y, 60), `success: card 332x633 where the node puts it (${sc.w}x${sc.h} at ${sc.y})`);

  // ================= failure + help (2676:1163 as updated 2026-11-12) =================
  console.log('[phone] failure: help articles, never swapped, each tap counted; Continue calls again');
  reset();
  await load('/hvac.html?talk=form');
  await waitScreen('phone');
  await type('#demo-phone', '4155551234');
  await ev('document.activeElement && document.activeElement.blur(); 1');
  await tap('.demo-backdrop.open .demo-btn', 600);
  await ev("document.querySelectorAll('.demo-code input')[0].focus(); 1");
  await send('Input.insertText', { text: '123456' });
  await waitScreen('calling', 6000);
  api.recap = { status: 'failed' };
  ok(await waitScreen('fail', 8000), 'failure: a failed call -> the failure card');
  ok((await text('.demo-failcard__title2')) === 'OOPs!' && (await text('.demo-failcard__body2')) === 'Sometimes Bolt calls get spam blocked. Here’s how to temporarily turn off spam blockers before you try again:', `failure: the node's copy (${await text('.demo-failcard__title2')} / ${await text('.demo-failcard__body2')})`);
  ok((await css('.demo-failcard__body2', 'fontSize')) === '18px' && (await css('.demo-failcard__title2', 'fontFamily')).includes('Permanent Marker'), 'failure: "OOPs!" in the marker, the words at 18px');
  const fcd = await box('.demo-backdrop.open .demo-card');
  ok(near(fcd.w, 332) && near(fcd.h, 445) && near(fcd.y, 154), `failure: card 332x445 where the node puts it (${fcd.w}x${fcd.h} at ${fcd.y})`);
  const links = await ev("[].slice.call(document.querySelectorAll('.demo-failcard__link')).map(function(a){return {href:a.getAttribute('href'),text:a.innerText.trim(),target:a.target,rel:a.rel,label:a.getAttribute('aria-label'),logo:(a.querySelector('img')||{}).getAttribute&&a.querySelector('img').getAttribute('src')}})");
  ok(links.length === 2 && links[0].href === '/support/hca/disable-ios-spam-blockers' && links[0].text === 'iPhones' && /iphone/.test(links[0].logo), `help: "iPhones" -> the iPhone article, with the Apple lockup (${JSON.stringify(links[0])})`);
  ok(links.length === 2 && links[1].href === '/support/hca/disable-android-spam-blockers' && links[1].text === 'Androids' && /android/.test(links[1].logo), `help: "Androids" -> the Android article, with the Android lockup (${JSON.stringify(links[1])})`);
  ok(links.every((l) => l.target === '_blank' && /noopener/.test(l.rel) && l.label && l.label.indexOf(l.text) === 0 && /spam blockers/.test(l.label)), 'help: new tab, noopener, a descriptive name that starts with the visible words');
  ok((await ev("[].slice.call(document.querySelectorAll('.demo-failcard__os')).every(function(i){return i.alt==='' && i.getAttribute('aria-hidden')==='true'})")), 'a11y: the lockups are decoration');
  await tap('.demo-failcard__link:nth-child(1)');
  await tap('.demo-failcard__link:nth-child(2)');
  ok(evs('demo_help_clicked', (d) => d.os === 'ios').length === 1 && evs('demo_help_clicked', (d) => d.os === 'android').length === 1, `events: each help tap counted once, by platform (${JSON.stringify(evs('demo_help_clicked').map((e) => e.data.os))})`);
  // `browser` (AFMBP-2565) rides on every event: a closed class like "ios_browser", never the user agent.
  ok(evs('demo_help_clicked').every((e) => Object.keys(e.data).filter((k) => !['os', 'trade', 'qa', 'attr', 'page', 'automated', 'browser'].includes(k)).length === 0 && /^(ios|android|desktop)_[a-z]+$/.test(e.data.browser)), 'events: the help event carries the platform only (no phone, email or business)');
  ok((await text('.demo-failcard__btn')) === 'Continue' && (await boldShadow('.demo-failcard__btn')) === '700|true', `failure: "Continue", Inter Bold with the nodes' shadow (${await boldShadow('.demo-failcard__btn')})`);
  const fx2 = await closeAt();
  ok(closeFits(fx2, 304), `failure: the close button where 2676:1163 draws its cross, on top (${JSON.stringify(fx2)})`);
  const before = sent('/api/demo/call').length;
  api.recap = { status: 'in_call', transcript: null };
  await tap('.demo-failcard__btn');
  ok(await waitScreen('calling', 6000), 'failure: Continue places the call again -> Calling');
  await sleep(500);
  ok(sent('/api/demo/call').length === before + 1, `failure: exactly one more call (${sent('/api/demo/call').length - before})`);

  // ================= AFMBP-2773: no conversation, no success card =================
  console.log('[phone] AFMBP-2773: never connected or the caller never spoke -> the failure card; a late transcript keeps Calling up to 15s');
  const callFor = async (recap) => {
    reset();
    await load('/hvac.html?talk=form');
    await waitScreen('phone');
    await type('#demo-phone', '4155551234');
    await ev('document.activeElement && document.activeElement.blur(); 1');
    await tap('.demo-backdrop.open .demo-btn', 600);
    await ev("document.querySelectorAll('.demo-code input')[0].focus(); 1");
    await send('Input.insertText', { text: '123456' });
    const up = await waitScreen('calling', 6000);
    api.recap = recap;
    return up;
  };
  const ASSISTANT_ONLY = [{ role: 'assistant', content: 'Hi, you’ve reached QA Test Co. How can I help?' }];
  // AFMBP-2791: a call that never connected keeps the failure card (spam blockers); one that connected
  // and ended before the caller spoke gets the dropped-call card (3100:1056).
  for (const [name, recap, reason, want] of [
    ['the server says not answered (no-answer)', { status: 'failed', error: 'not answered (no-answer)', durationSec: 0 }, 'not_answered', 'fail'],
    ['completed in 0 seconds (the phone never picked up; before the server change)', { status: 'completed', durationSec: 0, transcript: null }, 'not_answered', 'fail'],
    ['the caller hung up during the greeting (only the assistant spoke)', { status: 'completed', durationSec: 4, transcript: ASSISTANT_ONLY, transcriptReady: true }, 'caller_silent', 'drop'],
    ['nobody spoke (the transcript is in, empty)', { status: 'completed', durationSec: 2, transcript: [], transcriptReady: true }, 'caller_silent', 'drop'],
    // AFMBP-2799: the caller spoke, then the call ended before the assistant hung up (the server's assistantHungUp false).
    ['the caller spoke, then the call dropped before the assistant finished', { status: 'completed', durationSec: 30, transcript: TRANSCRIPT, transcriptReady: true, assistantHungUp: false }, 'dropped', 'drop'],
  ]) {
    const card = want === 'fail' ? 'the failure card (spam blockers)' : 'the dropped-call card';
    ok(await callFor(recap), `no conversation, ${name}: the Calling card first`);
    ok(await waitScreen(want, 8000), `no conversation, ${name}: ${card} (have ${await screen()})`);
    await sleep(3500);   // more answers would arrive: nothing changes, nothing more is counted
    const words = await text('.demo-failcard__body2');
    ok((await screen()) === want && (await text('.demo-failcard__title2')) === 'OOPs!' && (want === 'fail' ? /^Sometimes Bolt calls get spam blocked/.test(words) : words === 'Looks like the call dropped. Call again to complete the demo!'),
      `no conversation, ${name}: it stays on ${card} (${await screen()}: ${words})`);
    ok(evs('demo_call_failed', (d) => d.call_id === 'out-1' && d.reason === reason && d.stage === 'call_status').length === 1 && evs('demo_call_finished').length === 0 && evs('demo_transcript_shown').length === 0,
      `no conversation, ${name}: demo_call_failed once with reason ${reason}, no demo_call_finished or demo_transcript_shown (${JSON.stringify(api.events.filter((e) => /^demo_(call_failed|call_finished|transcript_shown)$/.test(e.type)).map((e) => [e.type, e.data.reason]))})`);
  }
  // AFMBP-2799: a conversation the assistant finished (it hung up) is the success recap, as is one the server can't
  // tell about yet (no assistantHungUp: an older server); neither counts as failed.
  for (const [name, extra] of [['the assistant hung up (the demo finished)', { assistantHungUp: true }], ['the server says nothing about it', {}]]) {
    ok(await callFor({ status: 'completed', durationSec: 60, transcript: TRANSCRIPT, transcriptReady: true, ...extra }), `conversation, ${name}: the Calling card first`);
    ok(await waitScreen('recap', 8000), `conversation, ${name}: the success recap (have ${await screen()})`);
    ok(evs('demo_call_failed').length === 0 && evs('demo_transcript_shown', (d) => d.call_id === 'out-1').length === 1, `conversation, ${name}: never counted as failed, its transcript shown once (${JSON.stringify(api.events.filter((e) => /^demo_(call_failed|transcript_shown)$/.test(e.type)).map((e) => [e.type, e.data.reason || '']))})`);
  }
  // Back to a dropped call for the card's own checks.
  ok(await callFor({ status: 'completed', durationSec: 2, transcript: [], transcriptReady: true }), 'dropped: the Calling card first');
  ok(await waitScreen('drop', 8000), `dropped: the dropped-call card (have ${await screen()})`);
  // AFMBP-2791: the dropped-call card itself (3100:1056), as the last case left it.
  console.log('[phone] AFMBP-2791: the dropped-call card (3100:1056)');
  ok((await screen()) === 'drop', `dropped: on the dropped-call card (have ${await screen()})`);
  const dcd = await box('.demo-backdrop.open .demo-card');
  ok(dcd && near(dcd.w, 332) && near(dcd.h, 277) && near(dcd.x, 35) && near(dcd.y, 238), `dropped: card 332x277 at 35/238, where the node puts it on a 753 screen (${JSON.stringify(dcd)})`);
  ok((await css('.demo-backdrop.open .demo-card', 'borderTopLeftRadius')) === '9.872px', `dropped: the node's 9.872 corners (${await css('.demo-backdrop.open .demo-card', 'borderTopLeftRadius')})`);
  const dt = await box('.demo-failcard__title2'), db2 = await box('.demo-failcard__body2'), dbtn = await box('.demo-failcard__btn');
  // The node's text box sits 37/34.236 into the card, turned .44deg from its top left: its axis-aligned
  // box tops out 248.836 x sin(.44deg) = 1.91px higher at the right end (32.32).
  const dtl = { left: await css('.demo-failcard__title2', 'left'), top: await css('.demo-failcard__title2', 'top'), tf: await css('.demo-failcard__title2', 'transform') };
  ok(dt && dtl.left === '37px' && dtl.top === '34.236px' && dtl.tf !== 'none' && near(dt.x - dcd.x, 37, 0.6) && near(dt.y - dcd.y, 34.236 - 248.836 * Math.sin(0.44 * Math.PI / 180), 0.3) && (await css('.demo-failcard__title2', 'fontSize')) === '25px' && (await css('.demo-failcard__title2', 'fontFamily')).includes('Permanent Marker'),
    `dropped: "OOPs!" in the marker at 25px, its box 37/34.236 into the card like the node, turned (${JSON.stringify(dtl)}; drawn box ${dt && (dt.x - dcd.x).toFixed(2)}/${dt && (dt.y - dcd.y).toFixed(2)})`);
  const dps = await ev("[].slice.call(document.querySelectorAll('.demo-failcard__body2 p')).map(function(p){var b=p.querySelector('b'), c=getComputedStyle(b||p); return {t:p.innerText.trim(), w:c.fontWeight, fs:c.fontSize, lh:getComputedStyle(p).lineHeight, y:p.getBoundingClientRect().top};})");
  ok(dps.length === 2 && dps[0].t === 'Looks like the call dropped.' && dps[0].w === '600' && dps[1].t === 'Call again to complete the demo!' && dps[1].w === '400' && dps.every((q) => q.fs === '18px' && q.lh === '22px'),
    `dropped: the node's words, the first line semibold, both 18px on 22px lines (${JSON.stringify(dps)})`);
  ok(db2 && near(db2.x - dcd.x, 37) && near(db2.w, 249) && near(db2.y - dcd.y, 89) && near(dps[1].y - dps[0].y, 34), `dropped: the words 37/89 into the card, 249 wide, the second line 12px under the first (${JSON.stringify({ x: db2 && db2.x - dcd.x, y: db2 && db2.y - dcd.y, w: db2 && db2.w, gap: dps[1].y - dps[0].y })})`);
  ok(dbtn && near(dbtn.x - dcd.x, 33) && near(dbtn.y - dcd.y, 194) && near(dbtn.w, 253) && near(dbtn.h, 49) && (await text('.demo-failcard__btn')) === 'Call again' && (await boldShadow('.demo-failcard__btn')) === '700|true' && (await css('.demo-failcard__btn', 'fontSize')) === '22px',
    `dropped: "Call again" 253x49 at 33/194, Inter Bold 22 with the nodes' shadow (${JSON.stringify(dbtn)} ${await boldShadow('.demo-failcard__btn')})`);
  ok((await ev("document.querySelectorAll('.demo-backdrop.open .demo-failcard__link, .demo-backdrop.open .demo-failcard__os').length")) === 0, 'dropped: no spam-blocker help links');
  const dx = await closeAt();
  ok(closeFits(dx, 304), `dropped: the close button where 3100:1056 draws its cross, on top (${JSON.stringify(dx)})`);
  const dBefore = sent('/api/demo/call').length;
  api.recap = { status: 'in_call', transcript: null };
  await tap('.demo-failcard__btn');
  ok(await waitScreen('calling', 6000), 'dropped: Call again places the call again -> Calling');
  await sleep(500);
  ok(sent('/api/demo/call').length === dBefore + 1, `dropped: exactly one more call (${sent('/api/demo/call').length - dBefore})`);
  // A real call whose transcript is late: Calling stays up for 15s after the end, then the success card waits for it.
  ok(await callFor({ status: 'completed', durationSec: 40, transcript: null, transcriptReady: false }), 'late transcript: the Calling card first');
  const lateT0 = Date.now();
  await sleep(9000);
  ok((await screen()) === 'calling', `late transcript: 9s after the call ended the Calling card is still up (have ${await screen()})`);
  ok(await waitScreen('recap', 12000), `late transcript: the success card after about 15s (${((Date.now() - lateT0) / 1000).toFixed(1)}s)`);
  ok((Date.now() - lateT0) >= 13000 && (await text('.demo-chat__empty')) === 'Your call transcript will appear here in a moment.', `late transcript: not before 13s (${((Date.now() - lateT0) / 1000).toFixed(1)}s), its transcript "will appear here in a moment"`);
  api.recap = { status: 'completed', durationSec: 40, transcript: TRANSCRIPT, transcriptReady: true };
  let lateShown = false;
  for (let i = 0; i < 60 && !lateShown; i++) { lateShown = (await ev("document.querySelectorAll('.demo-chat .demo-bubble').length")) === TRANSCRIPT.length; if (!lateShown) await sleep(150); }
  ok(lateShown && evs('demo_transcript_shown', (d) => d.call_id === 'out-1').length === 1 && evs('demo_call_failed').length === 0, `late transcript: it fills in when it lands, counted once, never as failed (${evs('demo_transcript_shown').length}, ${evs('demo_call_failed').length})`);

  // ================= "You call us": the code stays this session's =================
  // (Its call card is 2891:1090 since the 11-13 update, AFMBP-2597.)
  console.log('[phone] "You call us": this session\'s code, stable when the page comes back');
  reset();
  await load('/hvac.html?talk=1');
  ok(await waitScreen('choice'), 'inbound: choice');
  await sleep(300);
  ok(api.sessions === 1, `inbound: one code fetched (${api.sessions})`);
  await tap('.demo-choice__call');
  ok(await waitScreen('inbound-call'), 'inbound: the call card');
  ok((await text('.demo-ihow__h')) === 'Here’s how to call:', `inbound: the node's title, no name in it (11-24) (${await text('.demo-ihow__h')})`);
  ok((await visible('.demo-backdrop.open .demo-ihow__h')) && (await visible('.demo-backdrop.open .demo-ihow__list')) && (await visible('.demo-backdrop.open .demo-ihow__tel')), 'inbound: the title and the two steps show (not just in the page)');
  const steps = await ev("[].slice.call(document.querySelectorAll('.demo-backdrop.open .demo-ihow__list li')).map(function(l){return l.innerText.replace(/\\s+/g,' ').trim()})");
  ok(JSON.stringify(steps) === JSON.stringify(['Dial (855) 497-3151', 'Tap in this code: 4321']), `inbound: the two steps, with this session's number and code (${JSON.stringify(steps)})`);
  ok((await ev("[].slice.call(document.querySelectorAll('.demo-backdrop.open .demo-ihow__list li')).map(function(l){return getComputedStyle(l,'::before').content}).join('|')")) === 'counter(demo-ihow) "."|counter(demo-ihow) "."' && (await css('.demo-ihow__list li', 'color')) === 'rgb(112, 112, 112)', 'inbound: the steps numbered by a counter ("1." / "2."; the pixels were matched to the node), in grey');
  ok((await attr('.demo-ihow__tel', 'href')) === 'tel:+18554973151,,4321' && (await css('.demo-ihow__tel', 'color')) === 'rgb(24, 10, 83)' && (await css('.demo-ihow__list b', 'color')) === 'rgb(24, 10, 83)', `inbound: the number dials this session's line and code; number and code in navy (${await attr('.demo-ihow__tel', 'href')})`);
  ok(!(await visible('.demo-incall__digits')) && !(await visible('.demo-incall__expect')) && !(await visible('.demo-incall__dial')) && !(await visible('.demo-incall__list')) && (await ev("getComputedStyle(document.querySelector('.demo-backdrop.open .demo-body'),'::before').content")) === 'none', 'inbound: no big code, "What to expect", rows or paintbrush (the 11-13 node dropped them)');
  ok((await text('.demo-backdrop.open .demo-help')) === 'Need help? Contact support.' && (await css('.demo-backdrop.open .demo-help', 'fontSize')) === '14px', 'inbound: the help line, Inter 14');
  const ic = await box('.demo-backdrop.open .demo-card');
  ok(near(ic.w, 337) && near(ic.h, 215) && near(ic.y, 269), `inbound: card 337x215 where 2891:1090 puts it, centred (11-24) (${ic.w}x${ic.h} at ${ic.y})`);
  const ix = await closeAt();
  ok(closeFits(ix, 304), `inbound: the close button where 2891:1090 draws its cross, on top (${JSON.stringify(ix)})`);
  // A tap on the number is counted, from the card (navigation to tel: held back here).
  await ev("(function(){var a=document.querySelector('.demo-ihow__tel'); a.addEventListener('click', function(e){e.preventDefault()}, {once:true}); a.click(); return 1})()");
  await sleep(300);
  ok(evs('demo_inbound_call_tapped', (d) => d.from === 'card').length === 1, `inbound: a tap on the number counted once, from the card (${evs('demo_inbound_call_tapped').length})`);
  await ev("window.__vis='hidden'; document.dispatchEvent(new Event('visibilitychange')); 1");
  await sleep(300);
  await ev("window.__vis='visible'; document.dispatchEvent(new Event('visibilitychange')); 1");
  await sleep(800);
  ok((await text('.demo-backdrop.open .demo-ihow__code')) === '4321' && api.sessions === 1, `inbound: the same code after the page comes back, no second code (${await text('.demo-backdrop.open .demo-ihow__code')}, ${api.sessions})`);
  api.inState = 'connected'; api.inCallId = 'in-1'; api.recap = { status: 'completed', transcript: TRANSCRIPT };
  ok(await waitScreen('recap', 8000), 'inbound: the linked call ends on the same success card');
  ok((await text('.demo-success-sub')) === PER_DAY_TEXT.success(DAY) && (await text('.demo-success-cta')) === 'Start free 30-day trial', 'inbound: one shared success (same card, same copy)');
  await sleep(3500);
  ok(evs('demo_transcript_shown', (d) => d.call_id === 'in-1' && d.mode === 'inbound').length === 1, 'events: inbound success counted once, mode inbound');

  // ================= AFMBP-2849: "You call her" ends like "She calls you" =================
  console.log('[phone] AFMBP-2849: a call in that never got going ends on the dropped-call card; Call again = a new code');
  const inFor = async (recap) => {
    reset();
    await load('/hvac.html?talk=1');
    if (!(await waitScreen('choice'))) return false;
    await sleep(300);
    await tap('.demo-choice__call');
    if (!(await waitScreen('inbound-call'))) return false;
    api.inState = 'connected'; api.inCallId = 'in-1'; api.recap = recap;
    return true;
  };
  for (const [name, recap, reason] of [
    ['the caller hung up during the greeting (only the assistant spoke)', { status: 'completed', durationSec: 4, transcript: ASSISTANT_ONLY, transcriptReady: true }, 'caller_silent'],
    ['nobody spoke (the transcript is in, empty)', { status: 'completed', durationSec: 2, transcript: [], transcriptReady: true }, 'caller_silent'],
    ['the caller spoke, then the call dropped before the assistant finished', { status: 'completed', durationSec: 30, transcript: TRANSCRIPT, transcriptReady: true, assistantHungUp: false }, 'dropped'],
  ]) {
    ok(await inFor(recap), `call in, ${name}: the how-to-call card first`);
    ok(await waitScreen('drop', 8000), `call in, ${name}: the dropped-call card (have ${await screen()})`);
    await sleep(3500);   // more answers would arrive: nothing changes, nothing more is counted
    const words = await text('.demo-failcard__body2');
    ok((await screen()) === 'drop' && (await text('.demo-failcard__title2')) === 'OOPs!' && words === 'Looks like the call dropped. Call again to complete the demo!' && (await text('.demo-failcard__btn')) === 'Call again',
      `call in, ${name}: it stays on the dropped-call card, the node's words and "Call again" (${await screen()}: ${words})`);
    ok(evs('demo_call_failed', (d) => d.call_id === 'in-1' && d.reason === reason && d.stage === 'call_status' && d.mode === 'inbound').length === 1 && evs('demo_call_failed').length === 1 && evs('demo_transcript_shown').length === 0,
      `call in, ${name}: demo_call_failed once with reason ${reason} and mode inbound, never shown (${JSON.stringify(api.events.filter((e) => /^demo_(call_failed|transcript_shown)$/.test(e.type)).map((e) => [e.type, e.data.reason, e.data.mode]))})`);
  }
  // "Call again" after a call in: a new code (the line's next session) and how to call again; no call placed to a number.
  api.inState = 'waiting'; api.inCallId = null; api.recap = { status: 'in_call', transcript: null };
  await tap('.demo-failcard__btn', 600);
  ok(await waitScreen('inbound-call', 6000), `call in, Call again: the how-to-call card again (have ${await screen()})`);
  await sleep(500);
  ok(api.sessions === 2 && (await text('.demo-backdrop.open .demo-ihow__code')) === '4322' && (await attr('.demo-ihow__tel', 'href')) === 'tel:+18554973151,,4322' && sent('/api/demo/call').length === 0,
    `call in, Call again: a new code, 4322, in the tap-to-dial link too, and no call placed to a number (${api.sessions} codes, ${await text('.demo-backdrop.open .demo-ihow__code')}, ${sent('/api/demo/call').length} calls)`);
  // A 0-second call in: the call-in failure card ("OOPs! Something's wrong on our end."), as a failed one.
  ok(await inFor({ status: 'completed', durationSec: 0, transcript: null }), 'call in, 0 seconds: the how-to-call card first');
  ok(await waitScreen('inbound-fail', 8000), `call in, 0 seconds: the call-in failure card (have ${await screen()})`);
  await sleep(3500);
  ok(evs('demo_call_failed', (d) => d.call_id === 'in-1' && d.reason === 'not_answered' && d.mode === 'inbound').length === 1 && evs('demo_transcript_shown').length === 0,
    `call in, 0 seconds: demo_call_failed once (not_answered, mode inbound), never shown (${JSON.stringify(api.events.filter((e) => /^demo_(call_failed|transcript_shown)$/.test(e.type)).map((e) => [e.type, e.data.reason, e.data.mode]))})`);
  // A call in the assistant finished (it hung up): the success recap, never counted as failed.
  ok(await inFor({ status: 'completed', durationSec: 60, transcript: TRANSCRIPT, transcriptReady: true, assistantHungUp: true }), 'call in, finished: the how-to-call card first');
  ok(await waitScreen('recap', 8000), `call in, finished: the success recap (have ${await screen()})`);
  await sleep(3500);
  ok(evs('demo_call_failed').length === 0 && evs('demo_transcript_shown', (d) => d.call_id === 'in-1' && d.mode === 'inbound').length === 1, `call in, finished: never counted as failed, shown once (${JSON.stringify(api.events.filter((e) => /^demo_(call_failed|transcript_shown)$/.test(e.type)).map((e) => [e.type, e.data.reason]))})`);
  // A call in whose transcript is late: the how-to-call card stays up to 15s after the end, then the success card waits for it.
  ok(await inFor({ status: 'completed', durationSec: 40, transcript: null, transcriptReady: false }), 'call in, late transcript: the how-to-call card first');
  const inLateT0 = Date.now();
  await sleep(9000);
  ok((await screen()) === 'inbound-call', `call in, late transcript: 9s after the call ended the how-to-call card is still up (have ${await screen()})`);
  ok(await waitScreen('recap', 12000) && (Date.now() - inLateT0) >= 13000, `call in, late transcript: the success card after about 15s (${((Date.now() - inLateT0) / 1000).toFixed(1)}s)`);

  // ================= the close button on a phone card (AFMBP-2597) =================
  console.log('[phone] the close button on the form: a tap closes the demo, as the shade does');
  reset();
  await load('/hvac.html?talk=form');
  ok(await waitScreen('phone'), 'close: the form');
  const ffx = await closeAt();
  ok(closeFits(ffx, 304), `form: the close button where 2657:1639 draws its cross, on top (${JSON.stringify(ffx)})`);
  ok((await boldShadow('.demo-backdrop.open .demo-btn')) === '700|true' && (await css('.demo-backdrop.open .demo-help', 'fontSize')) === '14px', `form: Continue in Inter Bold with the nodes' shadow; the help line Inter 14 (${await boldShadow('.demo-backdrop.open .demo-btn')})`);
  await tap('.demo-backdrop.open .demo-close', 400);
  ok((await screen()) === null && evs('demo_closed').length === 1, `close: a tap on the form's close button closes the demo, demo_closed once (${JSON.stringify(evs('demo_closed').map((e) => e.data.step))})`);

  // ================= a computer (AFMBP-2600): the same cards, bigger =================
  // One responsive demo (owner, 2026-11-13): a computer shows the phone's form, Calling, success and
  // failure cards, scaled up as far as the screen's height allows (up to 125%, never below the
  // design size). Only the keyboard differs: Enter in the field sends (no "done" key).
  console.log('[desktop] the phone cards, scaled up; Enter = Continue');
  await desktop();
  reset();
  await load('/hvac.html?talk=form');
  ok(await waitScreen('phone'), 'desktop: the form');
  ok((await text('.demo-h--form')) === 'What number to call?' && (await text('.demo-sub')) === 'We’ll send a one-time passcode before we make the call.', `desktop: the phone form's heading and sub (${await text('.demo-h--form')} / ${await text('.demo-sub')})`);
  ok((await ev("!document.getElementById('demo-business') && !document.getElementById('demo-email')")) === true && (await text('.demo-field--phone .demo-label')) === 'Phone number', 'desktop: the number only, labelled "Phone number" (no business name, no email)');
  ok((await text('.demo-disclosure')) === CONSENT_M, 'desktop: the phone consent, the one sent');
  ok((await attr('#demo-phone', 'enterkeyhint')) === null, 'desktop: no "done" key hint');
  const dz = await ev("parseFloat(getComputedStyle(document.querySelector('.demo-backdrop.open')).getPropertyValue('--demo-zoom'))");
  const dcard = await box('.demo-backdrop.open .demo-card');
  const dWant = Math.round(Math.max(1, Math.min(1.25, (900 - 32) / 535)) * 1000) / 1000;
  ok(near(dz, dWant, 0.001) && near(dcard.w, 337 * dz, 0.6) && near(dcard.h, 535 * dz, 0.6) && near(dcard.x + dcard.w / 2, 640, 1), `desktop: the form card at ${(dz * 100).toFixed(1)}%, centred (${dcard.w.toFixed(1)}x${dcard.h.toFixed(1)} at ${dcard.x.toFixed(1)})`);
  await ev('document.activeElement && document.activeElement.blur(); 1');
  await tap('.demo-backdrop.open .demo-btn');
  ok((await text('#demo-formerr')) === 'Please complete the form to continue' && JSON.stringify(await flagged()) === '["demo-phone"]', `desktop incomplete: the phone's message, the number flagged (${await text('#demo-formerr')} ${JSON.stringify(await flagged())})`);
  ok(sent('/api/demo/otp/send').length === 0, 'desktop: nothing sent for an incomplete form');
  await type('#demo-phone', '4155551234');
  await ev("document.getElementById('demo-phone').focus(); 1");
  await enter();
  await sleep(500);
  ok(sent('/api/demo/otp/send').length === 1, `desktop: Enter in the field = Continue (${sent('/api/demo/otp/send').length})`);
  const db = (sent('/api/demo/otp/send')[0] || {}).body || {};
  ok(db.consentText === CONSENT_M && db.businessName === 'Bolt Home Services' && !('email' in db), `desktop send: the phone consent, Bolt Home Services, no email key (${JSON.stringify({ businessName: db.businessName, email: 'email' in db, consent: db.consentText === CONSENT_M })})`);
  await ev("document.querySelectorAll('.demo-code input')[0].focus(); 1");
  await send('Input.insertText', { text: '123456' });
  ok(await waitScreen('calling', 6000), 'desktop: Calling');
  ok((await text('.demo-callcard__m')) === 'Calling from: (415) 555-0123', `desktop: the phone Calling card's line (${await text('.demo-callcard__m')})`);
  api.recap = { status: 'failed' };
  ok(await waitScreen('fail', 8000), 'desktop: failure card');
  ok((await text('.demo-failcard__title2')) === 'OOPs!' && (await text('.demo-failcard__btn')) === 'Continue', 'desktop: the phone failure card ("OOPs!", Continue)');

  // The success card at four computer sizes: the phone card scaled up with its blue "Start free
  // 30-day trial", whole on screen (1366x700: the card at 105.5% fills the height exactly). A
  // window too short for it (1280x600) keeps the design size: the card starts at the top and the
  // shade scrolls down to its trial button.
  console.log('[desktop] success: the phone success card, scaled up, whole on screen (or scrolled to)');
  for (const [w, h] of [[1280, 900], [1920, 1080], [1366, 700], [1280, 600]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    reset();
    await load('/hvac.html?talk=form');
    ok(await waitScreen('phone'), `desktop ${w}x${h}: the form, for a call that completes`);
    await type('#demo-phone', '4155551234');
    await ev("document.getElementById('demo-phone').focus(); 1");
    await enter();
    await sleep(500);
    await ev("document.querySelectorAll('.demo-code input')[0].focus(); 1");
    await send('Input.insertText', { text: '123456' });
    ok(await waitScreen('calling', 6000), `desktop ${w}x${h}: Calling`);
    api.recap = { status: 'completed', transcript: TRANSCRIPT };
    ok(await waitScreen('recap', 8000), `desktop ${w}x${h}: the completed call -> the success card`);
    await sleep(400);
    const zs = Math.max(1, Math.min(1.25, (h - 32) / 633)), card = await box('.demo-backdrop.open .demo-card'), cta = await box('.demo-backdrop.open .demo-success-cta');
    ok(near(card.w, 332 * zs, 0.6) && near(card.h, 633 * zs, 0.6), `desktop ${w}x${h}: the success card at ${(zs * 100).toFixed(1)}% (${card.w.toFixed(1)}x${card.h.toFixed(1)})`);
    ok((await text('.demo-success-cta')) === 'Start free 30-day trial' && (await css('.demo-success-cta', 'backgroundColor')) === 'rgb(43, 127, 253)' && near(cta.h, 49 * zs, 0.6), `desktop ${w}x${h}: the blue "Start free 30-day trial", ${(49 * zs).toFixed(1)}px tall (${cta.h.toFixed(1)})`);
    if (633 + 32 <= h) {
      ok(card.y >= 0 && cta.y + cta.h <= h, `desktop ${w}x${h}: the whole card and its trial button on screen, no scrolling (card from ${card.y.toFixed(1)}, button to ${(cta.y + cta.h).toFixed(1)} of ${h})`);
    } else {
      ok(near(card.y, 16, 1), `desktop ${w}x${h}: too short for the card, it starts at the top (${card.y.toFixed(1)})`);
      await ev("(function(){var b=document.querySelector('.demo-backdrop.open'); b.scrollTop=b.scrollHeight; return 1})()");
      await sleep(200);
      const cta2 = await box('.demo-backdrop.open .demo-success-cta');
      ok(cta2.y >= 0 && cta2.y + cta2.h <= h, `desktop ${w}x${h}: the shade scrolls down to the whole trial button (${cta2.y.toFixed(1)} to ${(cta2.y + cta2.h).toFixed(1)} of ${h})`);
    }
  }

  console.log(bad ? `\n${bad} FAILED, ${good} passed${NC ? ` (negative control: ${NC})` : ''}` : `\nALL PASS (${good} checks)${NC ? ` — negative control ${NC} did NOT bite` : ''}`);
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300); rmSync(PROFILE, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
