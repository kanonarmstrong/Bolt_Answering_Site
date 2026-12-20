// AFMBP-2780, AFMBP-2776 — the home page's "How bolt works" section, right under the "More jobs. Less hassle." band:
// its title (Figma Website 3061:1452's "How [logo] works") over Claude Design's spin phone (spin-phone.js, the owner's
// 12-09 handoff: one 3D phone spins to Calls, Call detail, Schedule and Customers; marker call-outs write on after
// each landing). At every size in SIZES this proves:
//   - it is the band's next section and the page's next shown section after it is pricing (nothing in between); it
//     stays under the band (whose 3D phone hangs over its top) and nothing in it reaches past the window;
//   - AFMBP-2857 (owner, 12-14: "a white container instead of any text protectors for the How Bolt Works title and
//     subtitle. I have also added an underline to the title", Figma 3061:1452's Box 3): the title and the line stand in
//     a white card: corners 10, the trust cards' shadow, over the stage (z 2). Computers and tablets: solid #fff: whatever is
//     behind it (the section painted a test color here), the ground under every letter and under the stroke is #fff. Phones
//     (AFMBP-2906, owner, 12-20: "make the container 12% transparent"): 12% of what is behind shows there, no more, no less,
//     and the words stay solid. No protector, no purple block, no white title is left on any size. It fades in with the
//     title; the line comes after;
//   - the card's place (AFMBP-2904, owner, 12-19, Figma 3061:1452): computers, its left edge on the nav logo's 'b', Figma's
//     532 x 236 with its bottom 135.46 above the section's (in Figma px of the page's width, at most 1920), smaller only
//     to stay 24px from the phone; from about 1730px its top is 481px down, under the "One-tap replies" call-out; below
//     1440 its type stops at 0.75 of Figma's and the line takes more lines (4 or 5), below 1200 it stands 28px above the
//     section's end; on every screen the card is clear of the phone and of every call-out's words. Narrower: 24-28px under the
//     band, above the phone and its call-outs: on phones as wide as the trust section's cards (AFMBP-2906), on tablets
//     page-wide, 12px or more from the screen's edges;
//   - its heading reads "How Bolt works" (the logo's alt between the words), "How" and "works" Inter 500 navy, the logo
//     Figma's image in navy, the three parts' ink placed as in Figma's title (computers: "How" and "works" 25, the logo
//     101 x 42), the logo's edges smooth (AFMBP-2905); tablets: the title starts on the nav logo's 'b', "How" 35px (AFMBP-2802);
//     phones (AFMBP-2906): the title and its stroke centered in the card, 76.5% of that size (AFMBP-2823's 85% less a tenth);
//     smaller only to fit;
//   - the stroke under the title: Figma's vector (the committed files' shas; computers have their own, AFMBP-2904),
//     computers: its ink where Figma draws it;
//     narrower: from the H to the last s; at every size under the logo and over the line;
//   - AFMBP-2824/2835/2857: the line under the title reads the owner's words (Figma 3171:1425), Inter 400 in Figma's
//     #707070 (4.5:1 or more on the card), on phones the trust cards' gray (AFMBP-2906); computers 21/32, three lines from 1440
//     up, its ink as in Figma's; narrower the hero line's size, 31px under the logo, no last line of one word; on phones it
//     is centered in the card, as far inside it as the trust cards' words are in theirs;
//   - AFMBP-2832/2833 (owner, 12-11): on phones the space from the line's last text line to the top of the phone as
//     drawn (its rounded corner's tip, at rest), and from the phone's bottom to the pricing section, are half what
//     they were (within 1.5px; tablets keep theirs); AFMBP-2834: the Customers call-outs read "Customer records" and
//     "Sorted customer list";
//   - over the owner's moving mosaic: every call-out's words on a blurred white 0.7 patch that covers them;
//   - the owner's background video (Streamable mbeafi): one frame, the owner's embed (muted, autoplay, no controls),
//     loaded as it nears the screen, decorative, 16:9 covering the section with 1px to spare, centered;
//   - the stage: 16px in from each side, at most 1920 wide, centered; as tall as the handoff's layout makes it
//     (computers, 1000px and wider: 60% of its width, 560-820; narrower: the phone's 1.12x its width, 360-600, plus a
//     band of 5x the call-outs' type above and below), reserved by the CSS before the script runs (nothing moves when
//     it does), decorative (aria-hidden), its phone drawn;
//   - each of the four screens, held after its call-outs are written: every call-out's words inside the stage, none
//     overlapping another or the phone (its display, with its frame), on phones none above the stage's top band;
//   - the words for screen readers and search: a visually hidden list of the four screens with every call-out's
//     words, the same words the phone writes;
// Once (1920x1080 unless noted), the spin phone itself:
//   - frames: at the handoff's ten check times (0.3 ... 20.5 s) the stage matches Claude Design's reference render
//     (reference/light-B-reference-render.mp4, cropped to the stage and kept at quarter size in tools/how-it-works/ref)
//     within a mean of 2.5 levels and 1% of pixels off by more than 40; the same time always draws the same frame;
//   - it starts only as the section nears the screen (no screen image fetched, no canvas before), animates only while
//     on screen (off screen its clock stops), and for reduced motion draws one still frame: the first screen, its
//     call-outs written, no wind;
//   - its screen images are the handoff's captures as 2x WebP (804x1748), at most 100 KB each, 600 KB together;
//   - without WebGL there is no phone: the card stays, in the page's flow, with room over and under it (AFMBP-2857).
// Run: node tools/how-it-works-check.mjs [siteRoot]      SIZES=1440x900,390x844 runs only those (FLAT=1: no WebGL too).
//      NC=<name> mutates the SERVED copy (see MUTATE); each must FAIL.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1; every other request is answered empty here.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { crc32, deflateSync, inflateSync } from 'node:zlib';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SIZES = (process.env.SIZES || '2560x1300,1920x1080,1440x900,1280x800,1100x800,1000x800,999x800,768x1024,430x932,390x844,360x740,320x640')
  .split(',').map((s) => s.split('x').map(Number));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
// Figma's logo image (node 3068:990's fill), as committed.
const LOGO = 'assets/how-it-works-logo.png';
const LOGO_SHA = '3f9bfaffa4f183830a4fda5581d34427d4980ac0a3cb819db77d65a54664d4b8';
// Figma's title. Phones and tablets keep the earlier frame's proportions (the 1919-wide render of 3061:1452, 12-10;
// AFMBP-2802 sized them, AFMBP-2823: 15% smaller on phones): its box (the logo's box: its words sit on one line with it)
// at 102, 677.06; the ink of each part [left, top, right, bottom], dark pixels.
const TITLE_N = { x: 102, y: 677.06, h: 66.833 };
const INK_N = { how: [106, 698.23, 212, 737.23], logo: [227, 677.23, 387, 744.23], works: [401, 698.23, 547, 737.23] };
// AFMBP-2857: computers: the card (3171:1415) and, in px of the card, the ink of everything in it (its 4x export): the
// title's parts, the stroke, the line's three lines together.
// AFMBP-2904 (owner, 12-19): the card under the nav logo's 'b', smaller, with new words (Figma's 1x export, +-1).
const CARD = { bottom: 135.46, w: 532, h: 236, r: 10, shadow: 'rgba(0, 0, 0, 0.24) 0px 3px 8px 0px' };
const TITLE_W = { x: 55, y: 37, h: 42 };
const INK_W = { how: [57, 51, 106, 69], logo: [119, 37, 220, 79], works: [233, 51, 300, 69] };
const BRUSH_INK = [55, 81, 302, 96];
const BRUSH = 'assets/brush/how-it-works-title.svg', BRUSH_SHA = '94043ddffdd09d21a070b9553fd9b86b4f9f9736abafcf4a4ea76347e577b40a';
const BRUSH_W = 'assets/brush/how-it-works-title-wide.svg', BRUSH_W_SHA = '4911ed5ddfd3870f689ac93b331ba5f4ba155ca24f942df9390b576481ad970e';
const SUB = { x: 55, y: 110, fs: 21, lh: 32, lines: 3, ink: [56, 118, 478, 202] };
// The owner's words (the card's, Figma 3171:1425, 12-19).
const SUB_TEXT = 'This ain\u2019t another app that promises less work but requires hours of setup and filling out forms. Easy setup and let Bolt cook.';
const SUB_COLOR = 'rgb(112, 112, 112)', SUB_GRAY = [112, 112, 112];
// AFMBP-2906 (owner, 12-20): phones: the card's white at 88% (12% see-through), the line in the trust cards' gray. PAINT: the test
// color the section is painted to see what shows through the card.
const GLASS = 0.88, PHONE_COLOR = 'rgb(131, 147, 147)', PHONE_GRAY = [131, 147, 147], PAINT = [200, 0, 200];
// AFMBP-2833: the leaning phone's body as drawn reaches this fraction of its band (Hp) past it below (spin-phone.js).
const PHONE_OVER_B = 0.0322;
const VIDEO = 'https://streamable.com/e/mbeafi?autoplay=1&muted=1&nocontrols=1';
const WIDE = 1000;      // the handoff's computer layout (call-outs beside the phone) from here up
// The handoff's check times and the screens' hold times (each screen's call-outs all written, before the wipe).
const REF_T = ['0.3', '0.9', '2.0', '3.0', '4.5', '6.6', '9.3', '12.4', '16.5', '20.5'];
// AFMBP-2834 (owner, 12-11: the Customers call-outs "Customer records" and "Sorted customer list"): t20.5.png, the one
// time those words are written, is remade from the build (REF_OUT=<dir> NC=fullsize SIZES=1920x1080): there main's
// frames matched Claude Design's at all ten times (0.6-0.9 levels, none off by more than 40) and the new frame differs
// from main's only in the two call-outs' words; the other nine are Claude Design's.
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
  always: ['spin-phone.js', 'const running = () => shown && state.visible && !document.hidden', 'const running = () => shown && !document.hidden'],
  // Reduced motion ignored.
  rmoff: ['spin-phone.js', 'rm: !!(rmq && rmq.matches)', 'rm: false'],
  // The call-outs crowding the phone: their words over its edge.
  crowd: ['spin-phone.js', 'const gapX = 20 //', 'const gapX = -90 //'],
  // AFMBP-2857: no card: the title and the line on the video itself again (AFMBP-2842's).
  cardgone: ['how-it-works.css', '  background: #fff; border-radius: 10px; box-shadow: 0 3px 8px rgba(0, 0, 0, 0.24);\n', ''],
  // Computers and tablets: a see-through card: the video's squares tint the ground under the words.
  cardglass: ['how-it-works.css', '  background: #fff; border-radius: 10px;', '  background: rgba(255, 255, 255, 0.9); border-radius: 10px;'],
  // Square corners; no shadow.
  cardsquare: ['how-it-works.css', 'background: #fff; border-radius: 10px;', 'background: #fff; border-radius: 0;'],
  cardflat: ['how-it-works.css', 'border-radius: 10px; box-shadow: 0 3px 8px rgba(0, 0, 0, 0.24);', 'border-radius: 10px;'],
  // The card under the stage: the phone's shadow and the call-outs' patches over it.
  cardunder: ['how-it-works.css', '  position: relative; z-index: 2; box-sizing: border-box;', '  position: relative; z-index: 0; box-sizing: border-box;'],
  // Computers: the card at Figma's own bottom on wide screens, where the page's section is shorter than the frame: over
  // the "One-tap replies" call-out.
  cardfigma: ['how-it-works.css', 'bottom: min(135.46 * var(--u), 339px - 236 * var(--tu));', 'bottom: calc(230 * var(--u));'],
  // AFMBP-2904: the card at the 1920 frame's own left (101), not under the nav logo's 'b'.
  cardclose: ['how-it-works.css', 'position: absolute; left: var(--navl);', 'position: absolute; left: calc(101 * var(--u));'],
  // AFMBP-2904: the card not kept off the phone where the nav stops growing (1920 and up).
  cardwide: ['how-it-works.css', '--tu: min(var(--u), calc((50cqw', '--tu: max(var(--u), calc((50cqw'],
  // No WebGL: the card keeps its place over a stage that isn't there (on computers the section has no height).
  flatgone: ['how-it-works.css', '.howitworks--flat .howitworks__head { position: relative; left: auto; bottom: auto;', '.howitworks--flat .howitworks__none { position: relative; left: auto; bottom: auto;'],
  // Wider than 1920 the card scales on with the page (into the call-outs at 2560).
  scaleon: [['how-it-works.css', '--u: calc(min(100cqw, 1920px) / 1919);', '--u: calc(100cqw / 1919);'], ['how-it-works.css', '--tu: min(var(--u), calc((50cqw', '--tu: max(var(--u), calc((50cqw']],
  // AFMBP-2906: phones: the card edge to edge; 8px from the screen's edges again, wider than the trust cards.
  cardbleed: ['how-it-works.css', '  .howitworks { --cm: var(--pad);', '  .howitworks { --cm: 0px;'],
  cardold: ['how-it-works.css', '  .howitworks { --cm: var(--pad);', '  .howitworks { --cm: 8px;'],
  // AFMBP-2906: phones: the card solid again; 20% see-through, not 12; its words see-through with it.
  cardsolid: ['how-it-works.css', 'padding-right: 22.4px; background: rgba(255, 255, 255, 0.88); }', 'padding-right: 22.4px; }'],
  cardthin: ['how-it-works.css', 'background: rgba(255, 255, 255, 0.88); }', 'background: rgba(255, 255, 255, 0.8); }'],
  cardfade: ['how-it-works.css', 'background: rgba(255, 255, 255, 0.88); }', 'background: #fff; opacity: 0.88 !important; }'],
  // Phones: the card's bottom padding pushes the phone down (the owner's halved space under the line lost).
  cardpush: ['how-it-works.css', 'margin: 28px var(--cm) calc(var(--cgap) - var(--cpb));', 'margin: 28px var(--cm) var(--cgap);'],
  // The card not fading in with the title: it stands there empty before the section plays.
  cardearly: [['index.html', '<div class="howitworks__head rv">', '<div class="howitworks__head">'], ['index.html', '<h2 class="howitworks__title" id="how-it-works-title">', '<h2 class="howitworks__title rv" id="how-it-works-title">']],
  // Phones: the title white on the purple block again (AFMBP-2816).
  titlewhite: ['how-it-works.css', '  .howitworks__sub { text-align: center; color: var(--gray); }\n', '  .howitworks__sub { text-align: center; color: var(--gray); }\n  .howitworks__title { color: #ffffff; }\n  .howitworks__logo { filter: brightness(0) invert(1); }\n  .howitworks__head { background: #7361a9; }\n'],
  // A soft protector behind the title again.
  titleprot: ['how-it-works.css', '.howitworks__how { font-size: calc(52.691 * var(--tu));', '.howitworks__title::before { content: ""; position: absolute; z-index: -1; inset: -8px; background: rgba(255, 255, 255, 0.95); filter: blur(5px); }\n.howitworks__how { font-size: calc(52.691 * var(--tu));'],
  // Computers: "How" and "works" at their 12-14 size (40, not Figma's 25).
  words52: ['how-it-works.css', '.howitworks__works { font-size: calc(25 * var(--tt));', '.howitworks__works { font-size: calc(40 * var(--tt));'],
  // Computers: the words' baseline where the 12-10 frame had it (6.93 above the logo's bottom).
  wordslow: ['how-it-works.css', 'vertical-align: calc(-9.9 * var(--tt));', 'vertical-align: calc(-2 * var(--tt));'],
  // No stroke under the title; the stroke not tilted; 10 Figma px too low; narrower: at the computers' length (short of the s).
  brushgone: ['how-it-works.css', '  background: url("assets/brush/how-it-works-title.svg?v=1") no-repeat 0 0 / 100% 100%;\n', ''],
  brushlevel: ['how-it-works.css', 'transform: rotate(-0.66deg); transform-origin: 50% 38.24%;', ''],
  brushlow: ['how-it-works.css', 'left: 0; top: calc(42.42 * var(--tt));', 'left: 0; top: calc(52.42 * var(--tt));'],
  brushshort: ['how-it-works.css', 'pointer-events: none; --bk: 1.1667;', 'pointer-events: none; --bk: 1;'],
  // The line missing; its 12-14 words; without its last sentence; in the hero line's gray (too light on white); smaller than the hero line.
  subgone: ['index.html', '      <p class="howitworks__sub rv">This ain&rsquo;t another app that promises less work but requires hours of setup and filling out forms. Easy setup and let Bolt cook.</p>\n', ''],
  subold: ['index.html', 'promises less work but requires hours of setup and filling out forms. Easy setup and let Bolt cook.</p>', 'promises a &lsquo;better way&rsquo; but requires hours of setup and filling out forms.</p>'],
  subcut: ['index.html', ' Easy setup and let Bolt cook.</p>', '</p>'],
  subgray: ['how-it-works.css', 'line-height: 1.48; color: #707070;', 'line-height: 1.48; color: var(--gray);'],
  subsize: ['how-it-works.css', 'font-weight: 400; font-size: clamp(18px, 1.55vw, 27px); line-height: 1.48;', 'font-weight: 400; font-size: 16px; line-height: 1.48;'],
  // Computers: the line's box 40 Figma px narrower: it breaks differently, in four lines.
  subnarrow: ['how-it-works.css', 'padding: calc(37 * var(--tu)) calc(37 * var(--tu))', 'padding: calc(37 * var(--tu)) calc(97 * var(--tu))'],
  // Narrower: the line tight under the logo (the stroke through its place).
  subgap: ['how-it-works.css', '  margin: 31px 0 0;\n', '  margin: 16px 0 0;\n'],
  // Phones: the line left-aligned; nearer the card's right edge than its left (AFMBP-2906: the trust cards' 22.4px at both);
  // in the card's #707070 again; "cook." alone on its last line.
  subleft: ['how-it-works.css', '  .howitworks__sub { text-align: center; color: var(--gray); }\n', '  .howitworks__sub { color: var(--gray); }\n'],
  subright: ['how-it-works.css', 'padding-left: 22.4px; padding-right: 22.4px;', 'padding-left: 22.4px; padding-right: 12px;'],
  subdark: ['how-it-works.css', '  .howitworks__sub { text-align: center; color: var(--gray); }\n', '  .howitworks__sub { text-align: center; }\n'],
  subwidow: ['how-it-works.css', '@media (max-width: 999.98px) { .howitworks__sub { text-wrap: pretty; } }\n', ''],
  // AFMBP-2832/2833: phones: the bands over and under the phone kept (the spaces not halved).
  gapfull: ['spin-phone.js', 'if (innerWidth <= 630) zone = Math.round(', 'if (innerWidth <= 0) zone = Math.round('],
  // AFMBP-2832: phones: the line's old space under it kept (the space over the phone short of half).
  pbfull: ['how-it-works.css', ' --cgap: calc((clamp(8px, 2vw, 16px) - 3.63px + 0.0076 * clamp(360px, (100cqw - 32px) * 1.12, 600px)) / 2); }', ' }'],
  // AFMBP-2834: the Customers call-outs' old words (in the phone and the hidden list alike).
  custold: [['spin-phone-spec.js', 'text: "Customer |records|"', 'text: "Automatic customer\\n|records|"'], ['spin-phone-spec.js', 'text: "|Sorted| customer list"', 'text: "Automatic customer |sorting|"'], ['index.html', '<p>Customer records. Sorted customer list.</p>', '<p>Automatic customer records. Automatic customer sorting.</p>']],
  // AFMBP-2808: computers: the animation back at full size.
  fullsize: ['how-it-works.css', ' transform: scale(0.8); transform-origin: 50% 50%; }', ' }'],
  // AFMBP-2801: phones: the arrows back at full length.
  arrowfull: ['spin-phone.js', 'const ARROW_COMPACT = 0.5', 'const ARROW_COMPACT = 1'],
  // AFMBP-2906: phones: the title and its stroke back at the left of the card.
  titleleft: ['how-it-works.css', '  .howitworks__title { margin: 0 auto; }\n', ''],
  // AFMBP-2802: tablets: the title centered (not on the nav logo's 'b').
  titlecenter: ['how-it-works.css', 'position: relative; width: max-content; margin: 0 0 0 calc(-4 * var(--tu));', 'position: relative; width: max-content; margin: 0 auto;'],
  // AFMBP-2802: tablets: the title at its old size ("How" 28px).
  title28: ['how-it-works.css', '--tu: min(calc(35px / 52.691),', '--tu: min(calc(28px / 52.691),'],
  // Phones: the title back at its AFMBP-2802 size; at its AFMBP-2823 size (AFMBP-2906: 10% smaller than that).
  titlefull: ['how-it-works.css', '--tu: calc(0.765 * min(', '--tu: calc(1 * min('],
  title85: ['how-it-works.css', '--tu: calc(0.765 * min(', '--tu: calc(0.85 * min('],
  // No white patch behind the call-outs' words.
  noprot: ['spin-phone.js', 'const PROT_ALPHA = 0.7', 'const PROT_ALPHA = 0'],
  // "works" back in Permanent Marker (the .marker class), not the owner's Inter.
  marker: ['index.html', '<span class="howitworks__works">works</span>', '<span class="marker howitworks__works">works</span>'],
  // No background video.
  novideo: ['index.html', '<iframe class="howitworks__vidframe" tabindex="-1" title="" allow="autoplay; fullscreen" loading="lazy" src="https://streamable.com/e/mbeafi?autoplay=1&amp;muted=1&amp;nocontrols=1"></iframe>', ''],
  // The video loaded with the page, not as it nears the screen.
  vidEager: ['index.html', 'loading="lazy" src="https://streamable.com/e/mbeafi', 'src="https://streamable.com/e/mbeafi'],
  // The embed with sound (no muted=1: browsers then refuse to autoplay it).
  sound: ['index.html', 'mbeafi?autoplay=1&amp;muted=1&amp;nocontrols=1', 'mbeafi?autoplay=1&amp;nocontrols=1'],
  // The video exactly the section's size (no 1px to spare: Safari can leave a hairline).
  exact: ['how-it-works.css', 'min-width: calc(100% + 2px); min-height: calc(100% + 2px);', 'min-width: 100%; min-height: 100%;'],
  // A call-out's words changed in the phone, not in the hidden list (or the other way round).
  copy: ['spin-phone-spec.js', 'text: "Qualifies |leads|"', 'text: "Qualifies |jobs|"'],
  // The stage's height not reserved by the CSS: the page jumps when the script runs (tablets: phones have their own rule).
  noreserve: ['how-it-works.css', '  height: calc(clamp(360px, (100cqw - 32px) * 1.12, 600px) + 2 * clamp(85px, (100cqw - 32px) * .28, 120px));\n', ''],
  // The stage full-bleed (no 16px sides): the call-outs' type and the frames no longer the handoff's.
  bleed: ['how-it-works.css', 'width: calc(100% - 32px); max-width: 1920px;', 'width: 100%; max-width: 1920px;'],
  // The feature list shown on the page (it is for screen readers and search).
  shownlist: ['index.html', '<ul class="sr-only howitworks__feats">', '<ul class="howitworks__feats">'],
  // AFMBP-2905: the logo cropped again: hard-edged at 1440.
  logocrop: ['how-it-works.css', '  vertical-align: calc(-7.43 * var(--tu));', '  object-fit: cover; vertical-align: calc(-7.43 * var(--tu));'],
  // The logo without its alt text: the heading reads "How works".
  alt: ['index.html', 'alt="Bolt" width="554"', 'alt="" width="554"'],
  // The section over the band: the band's phone goes under it.
  over: ['how-it-works.css', 'display: flow-root; position: relative; z-index: 0; container-type: inline-size;', 'display: flow-root; position: relative; z-index: 5; container-type: inline-size;'],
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
// AFMBP-2808: on computers the stage is drawn at 80% around its center (a CSS transform): its box on the page (the
// visual one, getBoundingClientRect) is 80% of its layout box, with the same center.
const layoutBox = (v, k) => { const w = v.w / k, h = v.h / k, cx = v.x + v.w / 2, cy = v.y + v.h / 2; return { x: cx - w / 2, y: cy - h / 2, w, h, r: cx + w / 2, b: cy + h / 2 }; };
// A reference frame drawn at k around its center on the board's color (bilinear), as the stage now draws it.
function scaleRef(ref, k, bg) {
  const cx = ref.w / 2, cy = ref.h / 2;
  const at = (x, y) => {
    const rx = cx + (x + 0.5 - cx) / k - 0.5, ry = cy + (y + 0.5 - cy) / k - 0.5;
    if (rx < 0 || ry < 0 || rx > ref.w - 1 || ry > ref.h - 1) return bg;
    const x0 = Math.floor(rx), y0 = Math.floor(ry), x1 = Math.min(x0 + 1, ref.w - 1), y1 = Math.min(y0 + 1, ref.h - 1), fx = rx - x0, fy = ry - y0;
    const a = ref.at(x0, y0), b = ref.at(x1, y0), c = ref.at(x0, y1), d = ref.at(x1, y1);
    return [0, 1, 2].map((i) => (a[i] * (1 - fx) + b[i] * fx) * (1 - fy) + (c[i] * (1 - fx) + d[i] * fx) * fy);
  };
  return { w: ref.w, h: ref.h, at };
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
// A quarter frame as a PNG (8-bit RGB): REF_OUT=<dir> writes each check time's frame there, to remake a reference
// when the owner changes what the stage draws (AFMBP-2834: the Customers call-outs' words).
function pngOf(q) {
  const row = 1 + q.w * 3, raw = Buffer.alloc(q.h * row);
  for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w * 3; x++) raw[y * row + 1 + x] = Math.max(0, Math.min(255, Math.round(q.px[y * q.w * 3 + x])));
  const chunk = (type, data) => { const t = Buffer.from(type, 'ascii'), len = Buffer.alloc(4), crc = Buffer.alloc(4); len.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(Buffer.concat([t, data])) >>> 0); return Buffer.concat([len, t, data, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(q.w, 0); ihdr.writeUInt32BE(q.h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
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
const offBy3 = (c, want) => (c ? Math.max(...c.map((v, j) => Math.abs(v - want[j]))) : 255);
let titleBottom = null;   // the stroke's lowest ink row, at the size being checked
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const box = (q) => `[${q.map(f1).join(', ')}]`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// WCAG's contrast ratio of two sRGB colors ([r, g, b], 0-255).
const lumOf = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => (c ? '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('') : '-');

// The committed logo is Figma's image; the spin phone's screens are the handoff's captures, 2x WebP, light.
const logoSha = createHash('sha256').update(readFileSync(join(ROOT, LOGO))).digest('hex');
const brushSha = createHash('sha256').update(readFileSync(join(ROOT, BRUSH))).digest('hex');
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
  // AFMBP-2904: a shot counts once two in a row are the same picture (at most 6). On a held page the first one after a change
  // can come back without a whole layer (the card, on a fast Mac: 0 of 8 runs clean, on the design before this one too); the
  // next one has it, and the frames Chrome presents to a visitor never lost it (over 600 in a row).
  const grab = async (clip) => (await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip: { ...clip, scale: 1 } })).data;
  const shot = async (clip) => { let a = await grab(clip); for (let i = 0; i < 5; i++) { const b = await grab(clip); if (b === a) break; a = b; } return decodePng(Buffer.from(a, 'base64')); };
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
  ok(brushSha === BRUSH_SHA, `${BRUSH} is Figma's stroke, unchanged (sha256 ${brushSha.slice(0, 12)}…, want ${BRUSH_SHA.slice(0, 12)}…)`);
  const brushWSha = createHash('sha256').update(readFileSync(join(ROOT, BRUSH_W))).digest('hex');
  ok(brushWSha === BRUSH_W_SHA, `${BRUSH_W} is Figma's stroke for the computers' title, unchanged (sha256 ${brushWSha.slice(0, 12)}…)`);
  ok(webps.length === 9 && webps.every((x) => x.riff && x.w === 804 && x.h === 1748 && x.bytes <= 100 * 1024) && webps.reduce((s, x) => s + x.bytes, 0) <= 600 * 1024,
    `the spin phone's 9 screen images are WebP at 2x (804x1748), at most 100 KB each and 600 KB together (${webps.map((x) => `${x.f.split('/').pop()} ${x.w}x${x.h} ${Math.round(x.bytes / 1024)}KB`).join(', ')})`);

  // Everything about the section, in page pixels.
  const MEASURE = `(() => {
    const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, r: b.right + scrollX, b: b.bottom + scrollY }; };
    const sec = document.querySelector('section.howitworks'), band = document.querySelector('section#band');
    const shown = [...document.querySelectorAll('body > section, main > section')].filter((s) => getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 0);
    const i = shown.indexOf(sec);
    const h2 = sec && sec.querySelector('h2'), how = sec && sec.querySelector('.howitworks__how'), logo = sec && sec.querySelector('.howitworks__logo'), works = sec && sec.querySelector('.howitworks__works');
    const sub = sec && sec.querySelector('.howitworks__sub'), lead = document.querySelector('.hero__lead'), head = sec && sec.querySelector('.howitworks__head');
    // what shows: an element's opacity times its ancestors' (the card fades in with everything in it)
    const shows = (e) => { let o = 1; for (let n = e; n && n !== sec; n = n.parentElement) o *= +getComputedStyle(n).opacity; return String(o); };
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
      h2: R(h2), h2pt: h2 && parseFloat(cs(h2).paddingTop), h2pos: h2 && cs(h2).position, opacity: h2 && shows(h2),
      trust: (() => { const c = document.querySelector('.trust__cards .card'), t = c && c.querySelector('.card__body'); return c && t ? { r: R(c), pl: parseFloat(cs(c).paddingLeft), pr: parseFloat(cs(c).paddingRight), gray: cs(t).color } : null; })(),
      subLast: sub ? (() => { const n = sub.firstChild, g = document.createRange(); let y = null, k = 0; for (const m of n.textContent.matchAll(/\\S+/g)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const t = g.getClientRects()[0].top; if (y === null || Math.abs(t - y) > 4) { y = t; k = 1; } else k++; } return k; })() : 0,
      card: R(head), cardHas: !!head && head.contains(h2) && head.contains(sub), cardRv: head && [...head.classList], h2Rv: h2 && h2.classList.contains('rv'),
      cardCs: head && { bg: cs(head).backgroundColor, img: cs(head).backgroundImage, r: cs(head).borderRadius, shadow: cs(head).boxShadow, z: cs(head).zIndex, pos: cs(head).position, filter: cs(head).filter },
      prots: [head, h2, sub].filter(Boolean).map((e) => getComputedStyle(e, '::before').content),
      brush: h2 && (() => { const b = getComputedStyle(h2, '::after'); return { content: b.content, img: b.backgroundImage, pos: b.position, pe: b.pointerEvents, w: parseFloat(b.width), h: parseFloat(b.height), left: parseFloat(b.left), top: parseFloat(b.top), tilt: b.transform === 'none' ? 0 : (() => { const m = new DOMMatrix(b.transform); return Math.atan2(m.b, m.a) * 180 / Math.PI; })() }; })(),
      logoFilter: logo && cs(logo).filter,
      how: R(how), howText: how && how.textContent, howFont: how && { fam: cs(how).fontFamily, w: cs(how).fontWeight, fs: parseFloat(cs(how).fontSize), color: cs(how).color },
      works: R(works), worksText: works && works.textContent, worksFont: works && { fam: cs(works).fontFamily, w: cs(works).fontWeight, fs: parseFloat(cs(works).fontSize), tt: cs(works).textTransform, color: cs(works).color },
      navLogo: R(document.querySelector('header.nav .logo img')), menu: R(document.querySelector('header.nav .nav__toggle')),
      sub: R(sub), subNext: !!sub && !!h2 && h2.nextElementSibling === sub, subText: sub && sub.textContent, subRv: sub && sub.classList.contains('rv'), subOpacity: sub && shows(sub),
      subFont: sub && { fam: cs(sub).fontFamily, w: cs(sub).fontWeight, fs: parseFloat(cs(sub).fontSize), lh: parseFloat(cs(sub).lineHeight), color: cs(sub).color, pos: cs(sub).position, pl: parseFloat(cs(sub).paddingLeft), pr: parseFloat(cs(sub).paddingRight), pb: parseFloat(cs(sub).paddingBottom), ta: cs(sub).textAlign },
      subLastB: sub ? (() => { const g = document.createRange(); g.selectNodeContents(sub); const rs = [...g.getClientRects()].filter((q) => q.width > 0); return rs.length ? Math.max(...rs.map((q) => q.bottom)) + scrollY : null; })() : null,
      subTextX: sub ? (() => { const g = document.createRange(); g.selectNodeContents(sub); const rs = [...g.getClientRects()].filter((q) => q.width > 0); return rs.map((q) => [q.left + scrollX, q.right + scrollX]); })() : [],
      subLines: sub ? (() => { const g = document.createRange(); g.selectNodeContents(sub); return new Set([...g.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size; })() : 0,
      lead: lead && { fs: parseFloat(cs(lead).fontSize), lh: parseFloat(cs(lead).lineHeight) },
      logo: R(logo), logoSrc: logo && new URL(logo.currentSrc || logo.src).pathname, logoNat: logo && [logo.naturalWidth, logo.naturalHeight], logoAlt: logo && logo.getAttribute('alt'),
      bgKids: bg ? bg.children.length : -1, bgHidden: bg && bg.getAttribute('aria-hidden'), bg: R(bg), bgpe: bg && cs(bg).pointerEvents,
      vid: (() => { const f = bg && bg.querySelector('iframe'); return f && { src: f.getAttribute('src'), lazy: f.getAttribute('loading'), tab: f.getAttribute('tabindex'), allow: f.getAttribute('allow'), pe: cs(f).pointerEvents, r: R(f) }; })(),
      stage: R(stage), stageScale: stage ? (() => { const t = getComputedStyle(stage).transform; return !t || t === 'none' ? 1 : new DOMMatrix(t).a; })() : 1,
      stageOrigin: stage && getComputedStyle(stage).transformOrigin, stageBox: stage && { w: stage.offsetWidth, h: stage.offsetHeight },
      stageHidden: stage && stage.getAttribute('aria-hidden'), canvases: stage ? stage.querySelectorAll('canvas').length : -1,
      feats: feats && { text: feats.textContent.replace(/\\s+/g, ' ').trim(), w: fr.width, h: fr.height, clip: cs(feats).clipPath, items: feats.querySelectorAll('li').length },
      // (inside the stage, the screen's carousel copies and sprites are clipped by the screen, and the background video
      // by its box (overflow hidden): those boxes are what count)
      past: sec ? [...sec.querySelectorAll('*')].filter((e) => { if (e.closest('.howitworks__feats') || e.closest('svg') || (e.closest('.hiw-stage') && e !== stage) || (e.closest('.howitworks__bg') && e !== bg)) return false; const b = e.getBoundingClientRect(); return b.width > 0 && (b.right > vw + 0.5 || b.left < -0.5); }).map((e) => e.className || e.tagName) : [],
      fonts: document.fonts.check('500 20px Inter') && document.fonts.check('20px "Permanent Marker"'),
    };
  })()`;

  // The ink of each title part: shown alone vs none shown (the shots are of the title's region only).
  const vis = (sel, v) => ev(`document.querySelectorAll('${sel}').forEach((e) => e.style.setProperty('visibility', '${v}', 'important'))`);
  const PARTS = { how: '.howitworks__how', logo: '.howitworks__logo', works: '.howitworks__works' };
  const inkOf = async (clip, parts = PARTS) => {
    await vis('.hiwphone', 'hidden');   // the band's 3D phone hangs into the room over the title and repaints
    for (const s of Object.values(parts)) await vis(s, 'hidden');
    await frames(); await sleep(60);
    const base = await shot(clip), out = {}, px = {};
    for (const [k, s] of Object.entries(parts)) {
      await vis(s, 'visible'); await frames(); await sleep(60);
      const A = await shot(clip); await vis(s, 'hidden');
      let l = 1e9, tp = 1e9, r = -1, b = -1, top = -1;
      for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
        const a = A.at(x, y), c = base.at(x, y), d = Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]);
        if (d > 90) { if (x < l) l = x; if (x > r) r = x; if (y < tp) tp = y; if (y > b) b = y; }
        if (d > top) { top = d; px[k] = a; }   // AFMBP-2816: the part's own color, where it differs most from its ground
      }
      out[k] = r < 0 ? null : [clip.x + l, clip.y + tp, clip.x + r + 1, clip.y + b + 1];
    }
    for (const s of Object.values(parts)) await vis(s, '');
    await vis('.hiwphone', '');
    // (not enumerable: the boxes stay the only values)
    return Object.defineProperties(out, { px: { value: px }, base: { value: base }, clip: { value: clip } });
  };
  // AFMBP-2857: the stroke's ink (a pseudo-element): the same shot with it and without it.
  const strokeInk = async (clip) => {
    await vis('.hiwphone', 'hidden'); await frames(); await sleep(60);
    const A = await shot(clip);
    await ev(`(() => { const s = document.createElement('style'); s.id = '__nobrush'; s.textContent = '.howitworks__title::after { visibility: hidden !important; }'; document.head.append(s); })()`); await frames(); await sleep(60);
    const B = await shot(clip);
    await ev(`document.getElementById('__nobrush').remove()`); await vis('.hiwphone', '');
    let l = 1e9, tp = 1e9, r = -1, b = -1, top = -1, px = null;
    for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const a = A.at(x, y), c = B.at(x, y), d = Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]); if (d > 90) { if (x < l) l = x; if (x > r) r = x; if (y < tp) tp = y; if (y > b) b = y; } if (d > top) { top = d; px = a; } }
    return r < 0 ? null : { box: [clip.x + l, clip.y + tp, clip.x + r + 1, clip.y + b + 1], px };
  };
  // The call-outs' words (each call-out's text, in page px) and the phone's display quad (rest pose, page px).
  const CALLOUTS = `(() => { const st = document.querySelector('.hiw-stage').getBoundingClientRect();
    const cos = [...document.querySelectorAll('.hiw-chalk g[data-co]')].filter((g) => g.style.display !== 'none').map((g) => {
      const ts = [...g.querySelectorAll('text')].map((t) => t.getBoundingClientRect()).filter((b) => b.width > 0);
      if (!ts.length) return { id: g.dataset.co, box: null };
      const pr = g.querySelector('rect.hiw-prot'), pb = pr && pr.getBoundingClientRect();
      return { id: g.dataset.co, s: g.dataset.s, box: [Math.min(...ts.map((b) => b.left)) - st.left, Math.min(...ts.map((b) => b.top)) - st.top, Math.max(...ts.map((b) => b.right)) - st.left, Math.max(...ts.map((b) => b.bottom)) - st.top],
        prot: pr && { box: [pb.left - st.left, pb.top - st.top, pb.right - st.left, pb.bottom - st.top], fill: pr.getAttribute('fill'), a: pr.getAttribute('fill-opacity'), op: getComputedStyle(pr).opacity, blur: !!(pr.getAttribute('filter') && document.querySelector(pr.getAttribute('filter').slice(4, -1) + ' feGaussianBlur')) } };
    });
    const arrows = Object.fromEntries(window.__spinPhone.callouts().map((c) => [c.id, { S: c.S, S0: c.S0, d: c.arrow }]));
    return { cos, arrows, quad: window.__spinPhone.quad(), L: window.__spinPhone.layout, screen: document.querySelector('.hiw-stage').dataset.screen }; })()`;

  // ================= the section at every size =================
  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`, wide = W >= WIDE;
    await load(W, H);
    const before = await ev(`(() => { const h = document.querySelector('.howitworks__head'); return h ? getComputedStyle(h).opacity : null; })()`);
    ok(before === '0', `${key}: before the section is reached its card, with the title in it, is hidden to fade in (opacity ${before}, want 0)`);
    // The stage's height is reserved by the CSS before the spin phone starts (the section is far below).
    const pre = await ev(`(() => { const s = document.querySelector('.hiw-stage'); return s && { h: s.offsetHeight, w: s.offsetWidth, started: s.children.length }; })()`);
    await ev(`(() => { const s = document.createElement('style'); s.textContent = 'header, .nav, .floating-cta { visibility: hidden !important; }'; document.head.append(s); })()`);
    await toSection();
    const ready = await waitReady();
    ok(ready, `${key}: the spin phone is built and its screens loaded once the section is on screen`);
    // (AFMBP-2846: the section's whole scroll-in, its background and stage too, over before anything is measured.)
    await ev(`new Promise((r) => { const t0 = performance.now(); (function w() { const hs = [...document.querySelectorAll('.howitworks .rv, .howitworks .rv-bg, .howitworks .rv-body')]; if (!hs.length || hs.every((h) => h.classList.contains('rv--in') && getComputedStyle(h).opacity === '1') || performance.now() - t0 > 4000) r(); else requestAnimationFrame(w); })(); })`);
    await ev(`(() => { const i = document.querySelector('.howitworks__logo'); return !i || (i.complete && i.naturalWidth) ? 1 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); }); })()`);
    await ev('document.fonts.ready.then(() => 1)'); await frames();
    const M = await ev(MEASURE);
    if (!M.sec || !M.stage) { ok(false, `${key}: no section.howitworks or stage`); continue; }

    // Where it is, what it says.
    ok(M.id === 'how-it-works' && M.afterBand, `${key}: the section (#${M.id}) is the band's next section (${M.afterBand ? 'yes' : 'no'})`);
    ok(M.next === 'pricing' && near(M.nextTop, M.sec.b, 0.5), `${key}: the next shown section is ${M.next}, starting ${M.nextTop == null ? '-' : f1(M.nextTop - M.sec.b)}px after this one ends (want pricing, 0)`);
    ok(M.label && M.h2tag === 'H2' && M.said === 'How Bolt works', `${key}: the section is labelled by its heading, which reads "${M.said}" (want "How Bolt works")`);
    ok(M.howText === 'How' && M.worksText === 'works' && M.logoAlt === 'Bolt', `${key}: the parts are "${M.howText}", the logo (alt "${M.logoAlt}"), "${M.worksText}"`);
    const inkColor = 'rgb(24, 10, 83)';
    ok(/^"?Inter/.test(M.howFont.fam) && M.howFont.w === '500' && M.howFont.color === inkColor, `${key}: "How" is Inter 500 navy (${M.howFont.fam.split(',')[0]} ${M.howFont.w} ${M.howFont.color})`);
    ok(/^"?Inter/.test(M.worksFont.fam) && M.worksFont.w === '500' && M.worksFont.tt === 'none' && M.worksFont.color === inkColor && M.logoFilter === 'none', `${key}: "works" is Inter 500 navy like "How", the logo as drawn (${M.worksFont.fam.split(',')[0]} ${M.worksFont.w}, text-transform ${M.worksFont.tt}, ${M.worksFont.color}; logo filter ${M.logoFilter})`);
    // AFMBP-2905: the logo's edges are smoothed: the pixels between its navy and the card's white are a quarter or so of the navy
    // ones; drawn cropped, Chrome didn't smooth it at some widths (1366, 1440, 1600, 1680) and they were 4-6%.
    if (M.logo) {
      await vis('.hiwphone', 'hidden'); await frames();
      const im = await shot({ x: Math.floor(M.logo.x), y: Math.floor(M.logo.y), width: Math.ceil(M.logo.w) + 1, height: Math.ceil(M.logo.h) + 1 }); await vis('.hiwphone', '');
      let navy = 0, soft = 0; for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const g = im.at(x, y)[1]; if (g < 30) navy++; else if (g < 235) soft++; }
      ok(navy > 200 && soft >= 0.12 * navy, `${key}: the logo's edges are smooth: ${soft} pixels between navy and white to ${navy} navy ones, ${Math.round(100 * soft / Math.max(1, navy))}% (want 12% or more)`);
    }
    ok(M.logoSrc === `/${LOGO}` && M.logoNat[0] === 554 && M.logoNat[1] === 230, `${key}: the logo is ${M.logoSrc} (${M.logoNat.join('x')}; want /${LOGO}, 554x230)`);
    ok(M.cardRv && M.cardRv.includes('rv') && M.cardRv.includes('rv--in') && !M.h2Rv && M.opacity === '1', `${key}: the card fades in with the title once the section is on screen (the card ${M.cardRv && M.cardRv.join(' ')}, the title's own fade ${M.h2Rv}, opacity ${M.opacity})`);
    ok(M.fonts, `${key}: Inter and Permanent Marker are loaded`);
    ok(M.secPos === 'relative' && M.bandPos === 'relative' && +M.secZ < +M.bandZ, `${key}: the section (z ${M.secZ}) stays under the band (z ${M.bandZ}), whose phone hangs over it`);
    ok(!M.past.length && M.sec.x === 0 && near(M.sec.w, M.vw, 0.5), `${key}: the section is the window's width (${f1(M.sec.w)} of ${M.vw}) and nothing in it reaches past the window${M.past.length ? ` (${M.past.join(', ')})` : ''}`);
    ok(M.bgKids === 1 && M.vid && M.vid.src === VIDEO && M.vid.lazy === 'lazy' && M.vid.tab === '-1' && /autoplay/.test(M.vid.allow || '') && M.vid.pe === 'none' && M.bgpe === 'none' && M.bgHidden === 'true',
      `${key}: the background is the owner's video, one frame, loaded as it nears the screen, decorative (${JSON.stringify(M.vid && { src: M.vid.src, lazy: M.vid.lazy, tab: M.vid.tab, pe: M.vid.pe })}, ${M.bgKids} child(ren))`);
    if (M.vid && M.vid.r && M.bg) {
      const F = M.vid.r, B = M.bg, o = [B.x - F.x, F.r - B.r, B.y - F.y, F.b - B.b];
      ok(near(B.y, M.sec.y, 0.5) && near(B.h, M.sec.h, 0.5) && near(F.w / F.h, 16 / 9, 0.01) && Math.min(...o) >= 0.9 && near(o[0], o[1], 0.6) && near(o[2], o[3], 0.6),
        `${key}: the video (16:9, ${f1(F.w)}x${f1(F.h)}) covers the section with 1px to spare, centered (past each side: ${o.map(f1).join(', ')})`);
    }
    ok(M.feats && M.feats.items === 4 && M.feats.w <= 1 && M.feats.h <= 1 && SPEC_WORDS.every((w) => M.feats.text.includes(w)) && SPEC_WORDS.length === 10,
      `${key}: a visually hidden list of the four screens holds every call-out's words (${M.feats ? `${M.feats.items} items, ${f1(M.feats.w)}x${f1(M.feats.h)}` : 'none'}; missing: ${M.feats ? SPEC_WORDS.filter((w) => !M.feats.text.includes(w)).join(' / ') || 'none' : 'all'})`);
    // AFMBP-2834 (owner, 12-11): the Customers screen's two call-outs in the owner's words.
    ok(SPEC_WORDS.includes('Customer records') && SPEC_WORDS.includes('Sorted customer list') && !SPEC_WORDS.some((w) => /Automatic customer/.test(w)),
      `${key}: the Customers call-outs read "Customer records" and "Sorted customer list" (${SPEC_WORDS.filter((w) => /ustomer/.test(w)).join(' | ')})`);

    // AFMBP-2824: 1 Figma px = the section's width / 1919, at most 1920 / 1919: wider, the card keeps its 1920 size and
    // place beside the stage (--ox: the room either side of the 1920 the stage stops at).
    const u = Math.min(M.vw, 1920) / 1919, phone = W <= 630;
    // AFMBP-2802: phones and tablets: "How" 35px, the H's left edge on the nav logo's 'b' (its stem 23/357 of the logo's
    // height in), as much room at the right; smaller only to fit. Phones (630px and narrower): 76.5% of that at every width
    // ("How" 26.8px): AFMBP-2823's 85% (owner, 12-10) less a tenth (AFMBP-2906, owner, 12-20), centered in the card.
    const navx = M.navLogo.x + M.navLogo.h * 23 / 357;
    // AFMBP-2824: computers: "How" and "works" Figma's 40 (the logo the same); narrower: the earlier 52.691 and 53.
    const T = wide ? TITLE_W : TITLE_N, IK = wide ? INK_W : INK_N, howU = wide ? 25 : 52.691, worksU = wide ? 25 : 53;
    // AFMBP-2904: computers: the card's unit (cu): the page's, less where the card would come within 24px of the phone's drawn
    // left side (25.65% of the stage's height from its middle); the type's (tu) the same, at least 0.75.
    const phoneL = M.vw / 2 - 0.2565 * clamp(Math.min(M.vw - 32, 1920) * 0.6, 560, 820), cu = Math.min(u, (phoneL - navx - 24) / CARD.w), small = wide && W < 1200;
    const tu = M.howFont.fs / howU, wantTu = wide ? Math.max(cu, 0.75) : (phone ? 0.765 : 1) * Math.min(35 / 52.691, (M.vw - 2 * navx) / 444);
    ok(near(tu, wantTu, 0.002) && near(M.worksFont.fs, worksU * tu, 0.05), `${key}: "How" ${f1(M.howFont.fs)}px (want ${f1(howU * wantTu)}), "works" ${f1(M.worksFont.fs)}px (Figma's ${worksU} to ${howU})`);

    // AFMBP-2857: the white card the title and the line stand in: its look, then its place.
    // AFMBP-2906: phones: its white at 88%.
    const C0 = M.card, K = M.cardCs, wantBg = phone ? `rgba(255, 255, 255, ${GLASS})` : 'rgb(255, 255, 255)';
    ok(C0 && M.cardHas && K.bg === wantBg && K.img === 'none' && K.r === '10px' && K.shadow === CARD.shadow && K.filter === 'none' && K.z === '2' && M.prots.every((c) => c === 'none' || c === 'normal'),
      `${key}: the title and the line in one white card (${wantBg}, corners 10, the trust cards' shadow, over the stage), no protector on either (${JSON.stringify(K)}, holds both ${M.cardHas}, ::before ${M.prots.join(' / ')})`);
    // (the stage's height on computers: 60% of its width, 560 to 820; the phone's drawn left side is 25.65% of it from the middle)
    const capY = clamp(0.02 * M.vw, 8, 16), cgap = phone ? (capY - 3.63 + 0.0076 * clamp((M.vw - 32) * 1.12, 360, 600)) / 2 : capY;
    if (wide) {
      const wantB = small ? 28 : Math.min(CARD.bottom * u, 339 - CARD.h * cu), padT = small ? 20 : T.y * cu, padL = small ? 18 : T.x * cu, padB = small ? 18 : 30 * cu;
      const wantH = padT + (T.h + 31 + SUB.lh * M.subLines) * tu + padB;
      ok(K.pos === 'absolute' && near(C0.x, navx, 0.6) && near(M.sec.b - C0.b, wantB, 0.6) && near(C0.w, CARD.w * cu, 0.6) && near(C0.h, wantH, 1) && C0.r <= phoneL - 23,
        `${key}: the card ${f1(C0.w)}x${f1(C0.h)}, ${f1(C0.x - M.sec.x)} in, its bottom ${f1(M.sec.b - C0.b)} above the section's (want ${f1(CARD.w * cu)}x${f1(wantH)}, ${f1(navx)}, ${f1(wantB)}: under the nav logo's 'b', Figma's size, 24px or more from the phone)`);
      ok(near(M.h2.x - C0.x, padL, 0.6) && near(M.h2.y - C0.y, padT, 0.6) && near(M.h2.h, T.h * tu, 0.6) && M.h2pt === 0,
        `${key}: the title at Figma's place in the card: ${f1(M.h2.x - C0.x)} in, ${f1(M.h2.y - C0.y)} down, ${f1(M.h2.h)} tall (want ${f1(padL)}, ${f1(padT)}, ${f1(T.h * tu)})`);
    } else {
      // AFMBP-2906: phones: the trust cards' own left and right edges.
      const cm = phone ? (M.trust ? M.trust.r.x : NaN) : Math.max(12, navx - 28), top = phone ? 24 : 28, pt = phone ? 22 : 28, pb = phone ? 20 : 24;
      ok(K.pos === 'relative' && near(C0.x, cm, 0.6) && near(C0.r, phone ? (M.trust ? M.trust.r.r : NaN) : M.vw - cm, 0.6) && near(C0.y - M.sec.y, top, 0.6) && near(M.h2.y - C0.y, pt, 0.6) && !!M.sub && near(C0.b - M.sub.b, pb, 0.6),
        `${key}: the card ${phone ? "as wide as the trust section's" : 'page-wide'}: ${f1(C0.x)} from the left, ${f1(M.vw - C0.r)} from the right, ${f1(C0.y - M.sec.y)} under the band, ${f1(M.h2.y - C0.y)} over the title, ${M.sub ? f1(C0.b - M.sub.b) : '-'} under the line (want ${f1(cm)}, ${f1(cm)}, ${top}, ${pt}, ${pb})`);
    }
    const lineY = M.h2.y; titleBottom = null;
    await ev('window.__spinPhone.setT(5.2)'); await frames();   // a held frame: the stage behind the card must not move between the shots
    // The section painted a color of no part of it: whatever shows through the card, or is missing from it, shows.
    await ev(`(() => { const s = document.createElement('style'); s.id = '__paint'; s.textContent = '#how-it-works, #how-it-works .hiw-stage { background: rgb(${PAINT}) !important; }'; document.head.append(s); })()`);
    const ink = await inkOf({ x: 0, y: Math.floor(M.h2.y), width: M.vw, height: Math.ceil(M.h2.h + 4) });
    const xs = Object.values(ink).filter(Boolean);
    // The ground under every ink pixel's box: the card's #fff (within 1 level); on phones that white at 88% over the paint (within 2).
    const ground = phone ? PAINT.map((v) => Math.round(255 * GLASS + v * (1 - GLASS))) : [255, 255, 255], gtol = phone ? 2 : 1, gsaid = phone ? `the card's white with 12% of what is behind it, ${hex(ground)} here` : "the card's #fff, whatever is behind it";
    const offGround = (im, clip, q) => { let n = 0, at = null; for (let y = q[1]; y < q[3]; y++) for (let x = q[0]; x < q[2]; x++) { const c = im.at(x - clip.x, y - clip.y); if (c.some((v, j) => Math.abs(v - ground[j]) > gtol)) { n++; at = c; } } return { n, at }; };
    if (xs.length === 3) {
      const L = Math.min(...xs.map((q) => q[0])), R = Math.max(...xs.map((q) => q[2]));
      if (!wide && !phone) ok(Math.abs(L - navx) <= 1 && R <= M.vw - navx + 1, `${key}: the title's ink starts on the nav logo's 'b' (${f1(L)}-${f1(R)}, want from ${f1(navx)}, within 1px, and ending by ${f1(M.vw - navx)})`);
      const want = [24, 10, 83], offBy = (c) => (c ? Math.max(...c.map((v, j) => Math.abs(v - want[j]))) : 255);
      ok(Object.keys(IK).every((k) => offBy(ink.px[k]) <= 8), `${key}: the title's parts are drawn navy: ${Object.keys(IK).map((k) => `${k} ${hex(ink.px[k])}`).join(', ')} (want ${hex(want)}, within 8 levels)`);
      const w = Object.keys(IK).map((k) => [k, offGround(ink.base, ink.clip, ink[k])]);
      ok(w.every(([, q]) => q.n === 0), `${key}: the ground under the title is ${gsaid} (${w.map(([k, q]) => `${k}: ${q.n} px off${q.n ? `, ${hex(q.at)}` : ''}`).join('; ')})`);
      const cx = M.how.x;
      // Chrome's Inter runs up to 2.5 Figma px wider than Figma's at 2560 (1.33x); on white the letters' faintest edge
      // pixels count as ink too (up to 3.2 at 1280).
      const tol = Math.max(3.5, 2 / tu);
      for (const k of Object.keys(IK)) {
        const q = ink[k], fig = [(q[0] - cx) / tu + T.x, (q[1] - lineY) / tu + T.y, (q[2] - cx) / tu + T.x, (q[3] - lineY) / tu + T.y], d = fig.map((v, j) => v - IK[k][j]);
        ok(d.every((v) => Math.abs(v) <= tol), `${key}: "${k}" ink placed as in Figma's title: ${box(fig)} (want ${box(IK[k])}, within ${f1(tol)}; off ${box(d)})`);
      }
      // AFMBP-2857: the stroke under the title.
      const bc = { x: 0, y: Math.floor(M.h2.y), width: M.vw, height: Math.ceil((M.sub ? M.sub.b : M.h2.b) - M.h2.y) }, si = await strokeInk(bc), B = M.brush;
      ok(B && B.content === '""' && B.pos === 'absolute' && B.pe === 'none' && (wide ? /\/assets\/brush\/how-it-works-title-wide\.svg/ : /\/assets\/brush\/how-it-works-title\.svg/).test(B.img) && near(B.w / B.h, wide ? 247.337 / 15.575 : 379.182 / 15.308, 0.05) && near(B.tilt, -0.66, 0.02) && si && offBy3(si.px, [252, 189, 17]) <= 12,
        `${key}: the stroke under the title: Figma's vector at its own proportions, tilted -0.66deg, in the brand's yellow (${JSON.stringify(B && { img: (B.img || '').split('/').pop(), w: f1(B.w), h: f1(B.h), tilt: B.tilt.toFixed(2) })}, drawn ${si ? hex(si.px) : 'nowhere'})`);
      if (si) {
        const b = si.box, logoB = ink.logo[3];
        if (wide) {
          const fig = [(b[0] - cx) / tu + T.x, (b[1] - lineY) / tu + T.y, (b[2] - cx) / tu + T.x, (b[3] - lineY) / tu + T.y], d = fig.map((v, j) => v - BRUSH_INK[j]);
          ok(d.every((v) => Math.abs(v) <= tol), `${key}: the stroke's ink where Figma draws it: ${box(fig)} (want ${box(BRUSH_INK)}, within ${f1(tol)}; off ${box(d)})`);
        } else ok(b[0] >= L - 6 * tu && b[0] <= L + 1 && b[2] >= R - 10 * tu && b[2] <= R + 4 * tu, `${key}: the stroke runs under the whole title, from the H to the last s: ${f1(b[0])}-${f1(b[2])} under the ink's ${f1(L)}-${f1(R)}`);
        // AFMBP-2906: phones: the title and its stroke centered in the card: the two together within 1px, each within 2.
        if (phone) {
          const mid = (C0.x + C0.r) / 2, o = [(Math.min(L, b[0]) + Math.max(R, b[2])) / 2 - mid, (L + R) / 2 - mid, (b[0] + b[2]) / 2 - mid];
          ok(Math.abs(o[0]) <= 1 && Math.abs(o[1]) <= 2 && Math.abs(o[2]) <= 2, `${key}: the title and its stroke centered in the card: ${f1(o[0])}px off its middle together, the title ${f1(o[1])}, the stroke ${f1(o[2])} (want within 1, 2 and 2)`);
        }
        ok(b[1] >= logoB + 1, `${key}: the stroke starts ${f1(b[1] - logoB)}px under the logo (want 1 or more)`);
        titleBottom = b[3];
      }
    } else ok(false, `${key}: the title's three parts drawn (have ${Object.keys(ink).filter((k) => ink[k]).join(', ')})`);

    // The line under the title, the owner's words (AFMBP-2857: the card's), Inter 400 in the card's gray.
    if (!M.sub || !M.subFont) ok(false, `${key}: the line under the title (.howitworks__sub) is there`);
    else {
      ok(M.subNext && M.subText === SUB_TEXT, `${key}: the line follows the title and reads the owner's words ("${M.subText}")`);
      ok(/^"?Inter/.test(M.subFont.fam) && M.subFont.w === '400' && M.subFont.color === (phone ? PHONE_COLOR : SUB_COLOR) && (!phone || (M.trust && M.trust.gray === M.subFont.color)), `${key}: the line is Inter 400 in ${phone ? `the trust cards' gray, ${PHONE_COLOR} (theirs ${M.trust && M.trust.gray})` : "Figma's #707070"} (${M.subFont.fam.split(',')[0]} ${M.subFont.w} ${M.subFont.color})`);
      ok(M.subRv && M.subOpacity === '1', `${key}: the line fades in after the title (rv ${M.subRv}, opacity ${M.subOpacity})`);
      const li = await inkOf({ x: 0, y: Math.floor(M.sub.y), width: M.vw, height: Math.ceil(M.sub.h + 2) }, { sub: '.howitworks__sub' });
      if (li.sub) {
        const q = li.sub, g = offGround(li.base, li.clip, q), cr = contrast(phone ? PHONE_GRAY : SUB_GRAY, [255, 255, 255]);
        // (phones: the trust cards' lighter gray is the owner's choice, AFMBP-2906: no floor there)
        ok(g.n === 0 && (phone || cr >= 4.5), `${key}: the ground under the line is ${gsaid} (${g.n} px off${g.n ? `, ${hex(g.at)}` : ''}): the gray at ${cr.toFixed(2)}:1 on white${phone ? '' : ' (want 4.5:1 or more)'}`);
        ok(titleBottom != null && q[1] - titleBottom >= 8, `${key}: the line's letters start ${titleBottom == null ? '-' : f1(q[1] - titleBottom)}px under the title's stroke (want 8 or more)`);
        if (wide) {
          // (from the title's box; where the type stopped shrinking, below 1440, the line breaks in more lines: only its start is Figma's)
          const full = M.subLines === SUB.lines, fig = [(q[0] - M.h2.x) / tu + T.x, (q[1] - M.h2.y) / tu + T.y, (q[2] - M.h2.x) / tu + T.x, (q[3] - M.h2.y) / tu + T.y], d = fig.map((v, j) => (j < 2 || full ? v - SUB.ink[j] : 0));
          // (a 499-Figma-px line: Chrome's Inter runs up to about 1% wider than Figma's)
          const t1 = Math.max(3.5, 2 / tu), tol2 = [t1, t1, Math.max(7, 2 / tu), t1];
          ok(near(M.subFont.fs, SUB.fs * tu, 0.05) && near(M.subFont.lh, SUB.lh * tu, 0.05) && (M.vw >= 1440 ? full : M.subLines <= 5) && d.every((v, j) => Math.abs(v) <= tol2[j]),
            `${key}: the line ${f1(M.subFont.fs)}/${f1(M.subFont.lh)}px in ${M.subLines} lines (want ${f1(SUB.fs * tu)}/${f1(SUB.lh * tu)}, ${SUB.lines} from 1440 up, at most 5 narrower), its ink placed as in Figma's card: ${box(fig)} (want ${box(SUB.ink)}; off ${box(d)})`);
        }
      } else ok(false, `${key}: the line under the title drawn`);
      if (!wide) {
        ok(M.lead && near(M.subFont.fs, M.lead.fs, 0.01) && near(M.subFont.lh, M.lead.lh, 0.05), `${key}: the line is the hero line's size (${f1(M.subFont.fs)}/${f1(M.subFont.lh)}px; the hero's ${M.lead ? `${f1(M.lead.fs)}/${f1(M.lead.lh)}` : '-'})`);
        // AFMBP-2906 (owner, 12-20): on phones the line is centered in the card (each of its lines' text as far from the one
        // edge as from the other, within 1px), as far inside it as the trust cards' words are in theirs (it ran from the nav
        // logo's 'b' to the Menu button, AFMBP-2835); tablets keep the AFMBP-2824 box (the 'b' and its mirror),
        // left-aligned. AFMBP-2832: the stage starts --cgap under it.
        const lEdge = phone ? C0.x + (M.trust ? M.trust.pl : NaN) : navx, rEdge = phone ? C0.r - (M.trust ? M.trust.pr : NaN) : M.vw - navx;
        const offC = phone ? Math.max(...M.subTextX.map(([l, r]) => Math.abs((l - lEdge) - (rEdge - r)))) : 0;
        ok(M.subLast >= 2, `${key}: the line's last line has ${M.subLast} word(s) (want 2 or more)`);
        ok(near(M.sub.x + M.subFont.pl, lEdge, 0.5) && near(M.sub.r - M.subFont.pr, rEdge, 0.5) && M.subFont.ta === (phone ? 'center' : 'start') && offC <= 1 && near(M.sub.y - M.logo.b, 31, 0.6) && near(M.stage.y, M.sub.b + cgap, 0.6),
          `${key}: the line under the title ${phone ? "in the card, the trust cards' padding at each side" : "from the nav logo's 'b'"}: its text box ${f1(M.sub.x + M.subFont.pl)}-${f1(M.sub.r - M.subFont.pr)} (want ${f1(lEdge)}-${f1(rEdge)}), ${M.subFont.ta} (want ${phone ? 'center' : 'start'}${phone ? `, its lines centered: off by ${f1(offC)}` : ''}), ${f1(M.sub.y - M.logo.b)}px under the logo (want 31), the stage ${f1(M.stage.y - M.sub.b)}px under it (want ${f1(cgap)})`);
      }
    }
    await ev(`document.getElementById('__paint').remove()`);

    // The stage: size, place, reserved before the script runs.
    const SW = Math.min(M.vw - 32, 1920);
    let wantH;
    if (wide) wantH = Math.round(clamp(SW * 0.6, 560, 820));
    else {
      const fs = clamp(SW * 0.056, 17, 24), zone0 = Math.round(fs * 5), Hp = Math.round(clamp(SW * 1.12, 360, 600));
      // AFMBP-2833: on phones the bands over and under the phone are cut so the space under it to the section's end halves.
      const zone = M.vw <= 630 ? Math.round((zone0 + PHONE_OVER_B * Hp) / 2) : zone0;
      wantH = Hp + 2 * zone;
    }
    const ks = M.stageScale, SL = layoutBox(M.stage, ks);
    ok(near(SL.w, SW, 0.6) && near(SL.x, (M.vw - SW) / 2, 0.6) && near(SL.h, wantH, 0.6) && near(SL.b, M.sec.b, 0.5) && near(M.stageBox.w, SW, 0.6) && near(M.stageBox.h, wantH, 0.6), `${key}: the stage is ${f1(SL.w)}x${f1(SL.h)} at ${f1(SL.x)}, ending the section (want ${f1(SW)}x${wantH}, 16px sides, centered)`);
    // AFMBP-2808 (owner): on computers the whole animation is 20% smaller, around the stage's center.
    const og = (M.stageOrigin || '').split(' ').map(parseFloat);
    ok(wide ? near(ks, 0.8, 0.001) && near(og[0], SW / 2, 0.6) && near(og[1], wantH / 2, 0.6) : ks === 1, `${key}: the animation drawn at ${ks} around (${M.stageOrigin}) (want ${wide ? `0.8 around the stage's center, ${f1(SW / 2)}px ${f1(wantH / 2)}px` : '1'})`);
    ok(pre && pre.started === 0 && near(pre.h, wantH, 1.5), `${key}: the CSS reserves the stage's ${wantH}px before the spin phone starts (${pre ? `${f1(pre.h)}px, ${pre.started} layer(s) then` : 'no stage'}): nothing moves when it does`);
    ok(M.stageHidden === 'true' && M.canvases === 1, `${key}: the stage is decoration (aria-hidden ${M.stageHidden}) with its one phone canvas (${M.canvases})`);

    // AFMBP-2832/2833 (owner, 12-11): narrower than computers, the spaces over and under the phone, measured on the phone
    // as drawn at rest (the canvas alone: its body's top and bottom rows, its rounded corners' tips): on phones half what
    // they were (the bands zone0 and the line's old padding), within 1.5px; on tablets the same as they were.
    if (!wide) {
      await ev(`window.__spinPhone.setT(${HOLD[0]})`); await frames();
      const Lo = await ev('window.__spinPhone.layout');
      await ev(`(() => { const s = document.createElement('style'); s.id = 'gl-only'; s.textContent = '.hiw-stage > :not(.hiw-gl), .floating-cta { visibility: hidden !important; } .hiw-gl { filter: none !important; }'; document.head.append(s); })()`);
      const y0 = await ev('scrollY'), sTop = M.stage.y, sH = M.stage.h, vh = H;
      const rowsDark = async (y, h) => { await ev(`scrollTo({ top: ${Math.max(0, Math.round(y - 4))}, behavior: 'instant' })`); await frames(); await sleep(80); const sy = await ev('scrollY'); const im = await shot({ x: 0, y: Math.max(y, sy), width: M.vw, height: h }); const rows = []; for (let yy = 0; yy < im.h; yy++) { let n = 0; for (let x = 0; x < im.w; x++) { const c = im.at(x, yy); if (c[0] + c[1] + c[2] < 150) n++; } if (n >= 2) rows.push(yy); } return rows; };
      const hh = Math.min(sH, vh - 8);
      const topRows = await rowsDark(sTop, hh), botRows = await rowsDark(sTop + sH - hh, hh);
      await ev(`document.getElementById('gl-only').remove(); scrollTo({ top: ${y0}, behavior: 'instant' })`); await frames();
      if (topRows.length && botRows.length && M.subLastB != null && M.nextTop != null) {
        const dTop = topRows[0], dBot = (sH - hh) + botRows[botRows.length - 1] + 1;   // stage px
        ok(sTop + dTop - C0.b >= 12, `${key}: the phone starts ${f1(sTop + dTop - C0.b)}px under the card (want 12 or more)`);
        const zone0 = Lo.zone0, over = Lo.zone - dTop, under = dBot - (Lo.zone + Lo.Hp);
        const lead = M.sub.b - M.subLastB, pbOld = clamp(0.02 * M.vw, 8, 16);
        const gapTop = sTop + dTop - M.subLastB, gapBot = M.nextTop - (sTop + dBot);
        const oldTop = pbOld + lead + zone0 - over, oldBot = zone0 - under, k = W <= 630 ? 0.5 : 1;
        ok(Math.abs(gapTop - k * oldTop) <= 1.5 && Math.abs(gapBot - k * oldBot) <= 1.5,
          `${key}: the space from the line's last text line to the phone's top ${f1(gapTop)}px (was ${f1(oldTop)}, want ${f1(k * oldTop)}) and from its bottom to the ${M.next} section ${f1(gapBot)}px (was ${f1(oldBot)}, want ${f1(k * oldBot)})${k < 1 ? ': half (AFMBP-2832/2833)' : ': as they were'}`);
      } else ok(false, `${key}: the phone drawn in the stage (rows ${topRows.length}/${botRows.length}), the line's last line and the next section measured`);
    }

    // Each screen, held after its call-outs are written: words inside the stage, clear of each other and of the phone.
    for (let s = 0; s < 4; s++) {
      await ev(`window.__spinPhone.setT(${HOLD[s]})`); await frames();
      const C = await ev(CALLOUTS);
      const phone = grow(C.quad.map(([x, y]) => [x * ks, y * ks]), 1.045);   // the stage's own px -> drawn (at ks)
      if (wide && s === 0) {
        // AFMBP-2808 (owner): the phone stays centered in the section, side to side and top to bottom.
        const qx = C.quad.reduce((a, p) => a + p[0], 0) / 4, qy = C.quad.reduce((a, p) => a + p[1], 0) / 4, px = SL.x + (SL.w - C.L.W * ks) / 2 + qx * ks, py = SL.y + (SL.h - C.L.H * ks) / 2 + qy * ks;
        ok(Math.abs(px - (M.sec.x + M.sec.w / 2)) <= 0.03 * M.sec.w && Math.abs(py - (M.sec.y + M.sec.h / 2)) <= 0.05 * M.sec.h, `${key}: the phone centered in the section (its screen's middle at ${f1(px - M.sec.x)}, ${f1(py - M.sec.y)} of ${f1(M.sec.w)}x${f1(M.sec.h)})`);
      }
      const cos = C.cos, n = cos.length, want = wide ? (SCREENS[s] === 'calls' || SCREENS[s] === 'call-detail' ? 3 : 2) : 2;
      ok(C.screen === SCREENS[s] && n === want && cos.every((c) => c.box), `${key} ${SCREENS[s]}: its ${want} call-outs written (screen ${C.screen}, ${n} shown)`);
      const bx = cos.filter((c) => c.box);
      const out = bx.filter((c) => c.box[0] < -0.5 || c.box[2] > C.L.W * ks + 0.5 || c.box[1] < -0.5 || c.box[3] > C.L.H * ks + 0.5);
      ok(!out.length, `${key} ${SCREENS[s]}: every call-out's words inside the stage${out.length ? ` (out: ${out.map((c) => `${c.id} ${box(c.box)}`).join('; ')})` : ''}`);
      const hits = [];
      for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) if (boxesMeet(bx[i].box, bx[j].box)) hits.push(`${bx[i].id} / ${bx[j].id}`);
      ok(!hits.length, `${key} ${SCREENS[s]}: no call-out's words over another's${hits.length ? ` (${hits.join(', ')})` : ''}`);
      // AFMBP-2857: the card clear of the phone and of every call-out's words, on every screen: 8px or more from the phone
      // (its display with its frame, square-cornered here: the drawn, rounded corner is further still), 14 from the words.
      {
        const st = [M.stage.x, M.stage.y], card = [C0.x - st[0], C0.y - st[1], C0.r - st[0], C0.b - st[1]], grown = (d) => [card[0] - d, card[1] - d, card[2] + d, card[3] + d];
        const cHits = bx.filter((c) => boxesMeet(c.box, grown(wide ? 14 : 6))).map((c) => c.id);
        const onP = wide && boxMeetsPoly(grown(8), phone);
        ok(!onP && !cHits.length, `${key} ${SCREENS[s]}: the card clear of the phone and of every call-out's words${cHits.length ? ` (meets ${cHits.join(', ')})` : ''}${onP ? ' (meets the phone)' : ''}`);
      }
      // AFMBP-2776: each call-out's words sit on their soft white patch (over the owner's moving mosaic).
      const badProt = bx.filter((c) => !(c.prot && c.prot.fill === '#fff' && c.prot.a === '0.7' && +c.prot.op === 1 && c.prot.blur && c.prot.box[0] <= c.box[0] - 4 && c.prot.box[1] <= c.box[1] - 2 && c.prot.box[2] >= c.box[2] + 4 && c.prot.box[3] >= c.box[3] + 2));
      ok(!badProt.length, `${key} ${SCREENS[s]}: every call-out's words on a blurred white 0.7 patch that covers them${badProt.length ? ` (${badProt.map((c) => `${c.id} ${JSON.stringify(c.prot)} vs ${box(c.box)}`).join('; ')})` : ''}`);
      const onPhone = bx.filter((c) => boxMeetsPoly(c.box, phone));
      if (wide) ok(!onPhone.length, `${key} ${SCREENS[s]}: no call-out's words over the phone${onPhone.length ? ` (${onPhone.map((c) => `${c.id} ${box(c.box)}`).join('; ')})` : ''}`);
      else {
        // AFMBP-2801 (owner): phones: every arrow half its old length (the words moved halfway to the point it marks,
        // over the phone if need be, on their patch), and no words over that point.
        const rs = bx.map((c) => {
          const a = C.arrows[c.id], nums = a && a.d ? a.d.match(/-?[\d.]+/g).map(Number) : null;
          if (!a || !a.S || !a.S0 || !nums || nums.length < 8) return { id: c.id, bad: 'no arrow data' };
          const E = [nums[nums.length - 2], nums[nums.length - 1]], ux = E[0] - a.S[0], uy = E[1] - a.S[1], ul = Math.hypot(ux, uy) || 1;
          const T = [E[0] + 3 * ux / ul, E[1] + 3 * uy / ul], l1 = Math.hypot(T[0] - a.S[0], T[1] - a.S[1]), l0 = Math.hypot(T[0] - a.S0[0], T[1] - a.S0[1]);
          const covers = T[0] >= c.box[0] - 2 && T[0] <= c.box[2] + 2 && T[1] >= c.box[1] - 2 && T[1] <= c.box[3] + 2;
          return { id: c.id, r: l1 / l0, l0, l1, covers };
        });
        const badR = rs.filter((q) => q.bad || !(q.r >= 0.45 && q.r <= 0.55));
        ok(!badR.length, `${key} ${SCREENS[s]}: every arrow half its old length (${rs.map((q) => q.bad ? `${q.id} ${q.bad}` : `${q.id} ${f1(q.l1)} of ${f1(q.l0)}px = ${q.r.toFixed(2)}`).join('; ')})`);
        const cov = rs.filter((q) => q.covers);
        ok(!cov.length, `${key} ${SCREENS[s]}: no call-out's words over the point its arrow marks${cov.length ? ` (${cov.map((q) => q.id).join(', ')})` : ''}`);
      }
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
    // (the card with the title and the line hidden: the frames are the stage alone)
    await ev(`(() => { const s = document.createElement('style'); s.textContent = 'header, .nav, .floating-cta, .hiwphone, .howitworks__head { visibility: hidden !important; }'; document.head.append(s); })()`);
    await toSection();
    ok(await waitReady(), 'lazy: on reaching the section it starts and loads its screens');
    // The clock runs on screen (AFMBP-2846: once its stage has shown, after the section's title) and stops off it.
    await ev(`new Promise((r) => { const st = document.querySelector('.hiw-stage'), t0 = performance.now(); (function w() { if (st.classList.contains('rv--in') || performance.now() - t0 > 4000) r(); else requestAnimationFrame(w); })(); })`);
    await ev('window.__spinPhone.play()'); await sleep(300);
    const t0 = await ev('window.__spinPhone.t'); await sleep(700); const t1 = await ev('window.__spinPhone.t');
    ok(await ev('window.__spinPhone.running') && t1 - t0 > 0.4, `clock: on screen it runs (${(t1 - t0).toFixed(2)}s in 0.7s)`);
    await ev(`scrollTo({ top: 0, behavior: 'instant' })`); await settle(); await sleep(300);
    const t2 = await ev('window.__spinPhone.t'); await sleep(800); const t3 = await ev('window.__spinPhone.t');
    ok(!(await ev('window.__spinPhone.running')) && t3 === t2, `clock: off screen it stops (running ${await ev('window.__spinPhone.running')}, ${(t3 - t2).toFixed(2)}s in 0.8s)`);
    await toSection(); await sleep(400);
    ok(await ev('window.__spinPhone.running'), 'clock: back on screen it runs again');
    // Frames against Claude Design's reference render: the stage alone, the title out of the way.
    const stv = await ev(`(() => { const e = document.querySelector('.hiw-stage'), r = e.getBoundingClientRect(), t = getComputedStyle(e).transform; return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, k: !t || t === 'none' ? 1 : new DOMMatrix(t).a }; })()`);
    const st = layoutBox(stv, stv.k);   // AFMBP-2808: drawn at 0.8: compare the stage's whole box with the reference shrunk to 0.8
    ok(near(st.w, 1888, 0.5) && near(st.h, 820, 0.5), `frames: the stage is the reference's 1888x820 (${f1(st.w)}x${f1(st.h)})`);
    const quarterAt = async (tt) => { await ev(`window.__spinPhone.setT(${tt})`); await frames(); await sleep(40); return quarter(await shot({ x: st.x, y: st.y, width: 1888, height: 820 })); };
    for (const tt of REF_T) {
      const q = await quarterAt(tt), ref = scaleRef(decodePng(readFileSync(join(ROOT, 'tools/how-it-works/ref', `t${tt}.png`))), stv.k, [249, 251, 255]);
      if (process.env.REF_OUT) writeFileSync(join(process.env.REF_OUT, `t${tt}.png`), pngOf(q));
      const d = diffStats(q, ref);
      // (drawn at 0.8, AFMBP-2808: the quarter-size reference resampled to 0.8 blurs by about half a level more: 3.0; the
      // controls that move the animation, cycle and lean, land at 32 and 8.5)
      const maxMean = stv.k === 1 ? 2.5 : 3.0;
      ok(ref.w === q.w && ref.h === q.h && d.mean <= maxMean && d.big <= 0.01, `frames: at ${tt}s the stage matches the reference render drawn at ${stv.k} (mean ${d.mean.toFixed(2)} levels, ${(d.big * 100).toFixed(2)}% off by >40; want <= ${maxMean} and 1%)`);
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
    ok((await ev(`getComputedStyle(document.querySelector('.howitworks__head')).opacity`)) === '1', 'reduced motion: the card shows at once');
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
  // ================= no WebGL: no phone, the card stays =================
  if (!process.env.SIZES || process.env.FLAT) {
    const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; })()` });
    for (const [W, H] of [[1440, 900], [768, 1024], [390, 844]]) {
      await load(W, H);
      await toSection();
      await ev(`new Promise((r) => { const t0 = performance.now(); (function w() { const s = document.querySelector('.howitworks'); if ((s.classList.contains('howitworks--flat') && getComputedStyle(s.querySelector('.howitworks__head')).opacity === '1') || performance.now() - t0 > 6000) r(); else setTimeout(w, 60); })(); })`);
      const F = await ev(`(() => { const s = document.querySelector('.howitworks'), c = s.querySelector('.howitworks__head'), st = s.querySelector('.hiw-stage'), b = (e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }; return { flat: s.classList.contains('howitworks--flat'), stage: st.getBoundingClientRect().height, sec: b(s), card: b(c), in: [...c.children].every((e) => { const q = e.getBoundingClientRect(), k = c.getBoundingClientRect(); return q.left >= k.left && q.right <= k.right && q.top >= k.top && q.bottom <= k.bottom; }), vw: document.documentElement.clientWidth }; })()`);
      const want = clamp(0.08 * W, 32, 48), over = F.card[1] - F.sec[1], under = F.sec[3] - F.card[3];
      ok(F.flat && F.stage === 0 && near(over, want, 0.6) && near(under, want, 0.6) && F.card[0] >= 8 && F.card[2] <= F.vw - 8 + 0.5 && F.in,
        `no WebGL ${W}x${H}: the card stands in the page with ${f1(want)}px over and under it, the title and the line in it (flat ${F.flat}, stage ${F.stage}px, ${f1(over)} / ${f1(under)}, from ${f1(F.card[0])} to ${f1(F.card[2])} of ${F.vw}, holds both ${F.in})`);
    }
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  }
  console.log(bad ? `FAIL ${bad} of ${good + bad}` : `PASS ${good} checks`);
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300);
  rmSync(PROFILE, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
