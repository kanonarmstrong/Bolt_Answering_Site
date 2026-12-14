// AFMBP-2780, AFMBP-2776 — the home page's "How bolt works" section, right under the "More jobs. Less hassle." band:
// its title (Figma Website 3061:1452's "How [logo] works") over Claude Design's spin phone (spin-phone.js, the owner's
// 12-09 handoff: one 3D phone spins to Calls, Call detail, Schedule and Customers; marker call-outs write on after
// each landing). At every size in SIZES this proves:
//   - it is the band's next section and the page's next shown section after it is pricing (nothing in between); it
//     stays under the band (whose 3D phone hangs over its top) and nothing in it reaches past the window;
//   - its heading reads "How Bolt works" (the logo's alt between the words), "How" and "works" Inter 500 navy (the
//     owner's 12-10 update of 3061:1452; "works" was Permanent Marker), the logo Figma's image, fading in like the
//     other sections' titles; the three parts' ink placed as in Figma's title; sized "How" 28px on phones (smaller
//     only to fit), Figma's size at the page's width on computers (never under 28px);
//   - AFMBP-2816: on phones (630px and narrower) the whole title is white (#ffffff: "How", "works" and the logo drawn
//     white), on tablets and computers navy; on phones, with no video (none loads here), the ground under its ink is
//     the section's top-row purple, the white readable on it (4.5:1 or more); AFMBP-2823: on phones the title is 85%
//     of its AFMBP-2802 size ("How" 29.75px, 85% of the smaller-to-fit size where that applies);
//   - AFMBP-2825/2826/2835 (owner, 12-11): the line under the title reads the owner's words with "Easy setup and let
//     Bolt cook." (four lines on computers, Figma's top and width); on phones it runs from the nav logo's 'b' to
//     the Menu button's right edge, centered; AFMBP-2842 (owner, 12-13: "make this gray"): the line is the hero line's
//     gray at every width, and on phones with no video the ground under its ink is the section's near-white (the purple
//     block behind the title stops at the title's box), where the gray reads 3:1 or more, like the hero line's own;
//   - AFMBP-2832/2833 (owner, 12-11): on phones the space from the line's last text line to the top of the phone as
//     drawn (its rounded corner's tip, at rest), and from the phone's bottom to the pricing section, are half what
//     they were (within 1.5px; tablets keep theirs); AFMBP-2834: the Customers call-outs read "Customer records" and
//     "Sorted customer list";
//   - computers: the title at Figma's bottom-left place (AFMBP-2824, the owner's 12-10 update of 3061:1452: 125 in,
//     the logo's bottom 244.53 above the section's, in Figma px of the page's width; "How" and "works" 40), over the
//     stage, its ink clear of the phone and of every call-out on every screen; phones: above the stage;
//   - AFMBP-2824: the line under the title (3128:1381), the owner's words, Inter 400 (its color: AFMBP-2842 above); computers
//     at Figma's place and size (27/32, 506 wide, three lines, its ink as in Figma's, clear of the phone
//     and of every call-out on every screen); narrower in the flow under the title at the hero line's size, on the
//     nav logo's 'b', 16px under the logo, the stage right after it;
//   - over the owner's moving mosaic: the title on the video itself (AFMBP-2813: no protector) and every
//     call-out's words on a blurred white 0.7 patch that covers them;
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
//   - its screen images are the handoff's captures as 2x WebP (804x1748), at most 100 KB each, 600 KB together.
// Run: node tools/how-it-works-check.mjs [siteRoot]      SIZES=1440x900,390x844 runs only those.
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
// Figma's title (the 1919-wide render of 3061:1452): its box (the logo's box: its words sit on one line with it) at
// 102, 687.698, 66.833 tall; the ink of each part [left, top, right, bottom], dark pixels.
// AFMBP-2776 (the owner's 12-10 update): "works" in Inter 500 53, navy; the title 10.6 Figma px higher.
// Phones and tablets keep these proportions (AFMBP-2802 sized them; AFMBP-2823: 15% smaller on phones).
const TITLE_N = { x: 102, y: 677.06, h: 66.867, bottom: 886.46 - 743.93 };
const INK_N = { how: [106, 698.23, 212, 737.23], logo: [227, 677.23, 387, 744.23], works: [401, 698.23, 547, 737.23] };
// AFMBP-2824 (the owner's later 12-10 update of 3061:1452, its 1920-wide render): computers: "How" and "works" Inter
// 500 40, the logo the same; the title's box 125 in, the logo's box from 575.06 (its bottom 641.93). The line under
// it (3128:1381): Inter 400 27/32, 506 wide, its box 125 in from 666.23; its three lines' ink together.
const TITLE_W = { x: 125, y: 575.06, h: 66.867, bottom: 886.46 - 641.93 };
const INK_W = { how: [128, 605, 209, 635], logo: [225, 575, 386, 642], works: [396, 605, 506, 635] };
// AFMBP-2826 (owner, 12-11): "better way" in double quotes, "a ton of additional work" (was "a ton of setup") and the last sentence, "Easy setup and
// let Bolt cook.", make it four lines: Figma's
// three lines' ink [126, 672, 617, 762] with a fourth 32 Figma px under them (the same top, left and width).
const SUB = { x: 125, y: 666.23, top: 886.46 - 666.23, w: 506, fs: 27, lh: 32, lines: 4, ink: [126, 672, 617, 794] };
const SUB_TEXT = 'This ain\u2019t another app that promises a \u201cbetter way\u201d but requires a ton of additional work and hours of filling out forms. Easy setup and let Bolt cook.';
// The owner's rule (12-10): the hero line's gray (#839393) over a light backdrop, the brand's ink (navy) where the
// gray doesn't read. Measured on the playing video: computers 2.4-2.9:1 (the hero line on its own 3.1:1), narrower
// 1.0-1.5:1.
// AFMBP-2825 (owner, 12-11): on phones white, tablets the ink. AFMBP-2842 (owner, 12-13: "make this gray"): the hero
// line's gray at every width.
const SUB_COLOR = 'rgb(131, 147, 147)', SUB_GRAY = [131, 147, 147];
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
  always: ['spin-phone.js', 'const running = () => state.visible && !document.hidden', 'const running = () => !document.hidden'],
  // Reduced motion ignored.
  rmoff: ['spin-phone.js', 'rm: !!(rmq && rmq.matches)', 'rm: false'],
  // The call-outs crowding the phone: their words over its edge.
  crowd: ['spin-phone.js', 'const gapX = 20 //', 'const gapX = -90 //'],
  // The title above the stage on computers too (Figma puts it at the bottom left).
  titletop: ['how-it-works.css', '.howitworks__title { position: absolute; left: calc(var(--ox) + 125 * var(--u)); bottom: calc(244.53 * var(--u)); padding: 0; text-align: left; }', '.howitworks__title { padding-top: 48px; }'],
  // The title moved right onto the phone on computers.
  titleright: ['how-it-works.css', 'left: calc(var(--ox) + 125 * var(--u)); bottom: calc(244.53 * var(--u));', 'left: calc(var(--ox) + 560 * var(--u)); bottom: calc(244.53 * var(--u));'],
  // AFMBP-2824: computers: the title back at its earlier place (102 in, the logo's bottom 142.53 up).
  titleold: ['how-it-works.css', 'left: calc(var(--ox) + 125 * var(--u)); bottom: calc(244.53 * var(--u));', 'left: calc(var(--ox) + 102 * var(--u)); bottom: calc(142.53 * var(--u));'],
  // AFMBP-2824: wider than 1920 the title and the line scale on with the page (into the call-outs at 2560).
  scaleon: ['how-it-works.css', ' --u: calc(min(100cqw, 1920px) / 1919); --ox: max(0px, (100cqw - 1920px) / 2); }', ' --ox: 0px; }'],
  // AFMBP-2824: computers: "How" and "works" back at 52.691 and 53 (not Figma's 40).
  words52: ['how-it-works.css', '  .howitworks__how, .howitworks__works { font-size: calc(40 * var(--tu)); }\n', ''],
  // AFMBP-2824: the line under the title missing.
  subgone: ['index.html', '      <p class="howitworks__sub rv">This ain&rsquo;t another app that promises a &ldquo;better way&rdquo; but requires a ton of additional work and hours of filling out forms. Easy setup and let Bolt cook.</p>\n', ''],
  // AFMBP-2826: the owner's earlier words, "a ton of setup" (now "a ton of additional work").
  subsetup: ['index.html', 'requires a ton of additional work and hours', 'requires a ton of setup and hours'],
  // AFMBP-2824: its words changed.
  subcopy: ['index.html', 'This ain&rsquo;t another app', 'This isn&rsquo;t another app'],
  // AFMBP-2824: narrower: smaller than the hero line.
  subsize: ['how-it-works.css', 'font-weight: 400; font-size: clamp(18px, 1.55vw, 27px); line-height: 1.48;', 'font-weight: 400; font-size: 16px; line-height: 1.48;'],
  // AFMBP-2842: narrower: the brand's ink again (not the hero line's gray).
  subnavy: ['how-it-works.css', 'line-height: 1.48; color: var(--gray);', 'line-height: 1.48; color: var(--navy);'],
  // AFMBP-2824: computers: the brand's ink, not the hero line's gray.
  subinkwide: ['how-it-works.css', 'line-height: calc(32 * var(--tu)); color: var(--gray);', 'line-height: calc(32 * var(--tu)); color: var(--navy);'],
  // AFMBP-2824: narrower: tight under the logo (no 16px).
  subgap: ['how-it-works.css', 'margin: calc(16px - clamp(8px, 2vw, 16px)) 0 0;\n  padding: 0 var(--navx)', 'margin: 0;\n  padding: 0 var(--navx)'],
  // AFMBP-2824: computers: the line 40 Figma px lower than Figma's.
  sublow: ['how-it-works.css', 'top: calc(100% - 220.23 * var(--u));', 'top: calc(100% - 180.23 * var(--u));'],
  // AFMBP-2813: a white protector behind the title again.
  titleprot: ['how-it-works.css', '.howitworks__how { font-size: calc(52.691 * var(--tu));', '.howitworks__title::before { content: ""; position: absolute; z-index: -1; inset: 0; background: #fff; }\n.howitworks__how { font-size: calc(52.691 * var(--tu));'],
  // AFMBP-2816: phones: the title navy again (not white).
  titlenavy: ['how-it-works.css', '  .howitworks__title { color: #ffffff; }\n', '  .howitworks__title { color: var(--navy); }\n'],
  // AFMBP-2816: phones: the logo left navy (only the words white).
  logonavy: ['how-it-works.css', '  .howitworks__logo { filter: brightness(0) invert(1); }\n', ''],
  // AFMBP-2816: no purple behind the title under the video: with no video the white title is on near-white.
  nofallback: ['how-it-works.css', '  .howitworks__head { background: linear-gradient(#7361a9, #7361a9) 0 0 / 100% calc(clamp(32px, 8vw, 48px) + 66.867 * var(--tu) + clamp(8px, 2vw, 16px)) no-repeat; }\n', ''],
  // AFMBP-2816: a pale purple behind the title under the video: with no video the white title barely reads.
  palefallback: ['how-it-works.css', '.howitworks__head { background: linear-gradient(#7361a9, #7361a9)', '.howitworks__head { background: linear-gradient(#c9c0ea, #c9c0ea)'],
  // AFMBP-2842: the purple block behind the line too again (AFMBP-2825's): with no video the gray line sits on purple.
  headline: ['how-it-works.css', '.howitworks__head { background: linear-gradient(#7361a9, #7361a9) 0 0 / 100% calc(', '.howitworks__head { background: linear-gradient(#7361a9, #7361a9) 0 0 / 100% 100% no-repeat, linear-gradient(#7361a9, #7361a9) 0 0 / 100% calc('],
  // AFMBP-2816: the title white on tablets too (on the video's yellow squares there).
  whitetablet: ['how-it-works.css', '@media (max-width: 630px) {\n  .howitworks__head', '@media (max-width: 999.98px) {\n  .howitworks__head'],
  // AFMBP-2816: the title white on computers too.
  whitewide: ['how-it-works.css', '@media (max-width: 630px) {\n  .howitworks__head', '@media all {\n  .howitworks__head'],
  // AFMBP-2826: the line without the owner's last sentence.
  subold: ['index.html', 'hours of filling out forms. Easy setup and let Bolt cook.</p>', 'hours of filling out forms.</p>'],
  // AFMBP-2842: narrower: no protector under the gray line (it vanishes on the video's squares).
  noprot: ['how-it-works.css', '  .howitworks__sub::before {\n    content: "";', '  .howitworks__sub::before {\n    content: none;'],
  // AFMBP-2842: a see-through protector (0.6, the testimonials title's): the gray still too faint on the squares.
  weakprot: ['how-it-works.css', 'border-radius: 18px; background: rgba(255, 255, 255, 0.95); filter: blur(5px);', 'border-radius: 18px; background: rgba(255, 255, 255, 0.6); filter: blur(5px);'],
  // AFMBP-2842: the protector reaching up over the white title.
  protover: ['how-it-works.css', 'top: -4px; bottom: -8px; left: max(0px, var(--navx) - 18px);', 'top: -40px; bottom: -8px; left: max(0px, var(--navx) - 18px);'],
  // AFMBP-2842: the line left above the stage (z 2): its protector's edge would wash over the phone and the call-outs.
  subz2: ['how-it-works.css', '  .howitworks__sub { z-index: 1; }\n', ''],
  // AFMBP-2842: phones: the line white again (AFMBP-2825's), not the hero line's gray.
  subwhitephone: ['how-it-works.css', '  .howitworks__sub { padding-right', '  .howitworks__sub { color: #ffffff; padding-right'],
  // AFMBP-2835: phones: the line left-aligned and to the 'b''s mirror on the right (not centered to the Menu button).
  subleft: ['how-it-works.css', 'padding-right: var(--pad); text-align: center; padding-bottom', 'padding-bottom'],
  // AFMBP-2832/2833: phones: the bands over and under the phone kept (the spaces not halved).
  gapfull: ['spin-phone.js', 'if (innerWidth <= 630) zone = Math.round(', 'if (innerWidth <= 0) zone = Math.round('],
  // AFMBP-2832: phones: the line's bottom padding kept (the space over the phone short of half).
  pbfull: ['how-it-works.css', "padding-bottom: calc((clamp(8px, 2vw, 16px) - 3.63px + 0.0076 * clamp(360px, (100cqw - 32px) * 1.12, 600px)) / 2); }", '}'],
  // AFMBP-2834: the Customers call-outs' old words (in the phone and the hidden list alike).
  custold: [['spin-phone-spec.js', 'text: "Customer |records|"', 'text: "Automatic customer\\n|records|"'], ['spin-phone-spec.js', 'text: "|Sorted| customer list"', 'text: "Automatic customer |sorting|"'], ['index.html', '<p>Customer records. Sorted customer list.</p>', '<p>Automatic customer records. Automatic customer sorting.</p>']],
  // AFMBP-2808: computers: the animation back at full size.
  fullsize: ['how-it-works.css', ' transform: scale(0.8); transform-origin: 50% 50%; }', ' }'],
  // AFMBP-2801: phones: the arrows back at full length.
  arrowfull: ['spin-phone.js', 'const ARROW_COMPACT = 0.5', 'const ARROW_COMPACT = 1'],
  // AFMBP-2802: phones: the title centered again (not on the nav logo's 'b').
  titlecenter: ['how-it-works.css', '  padding: clamp(32px, 8vw, 48px) 0 clamp(8px, 2vw, 16px) calc(var(--navx) - 4 * var(--tu)); text-align: left;\n', '  padding: clamp(32px, 8vw, 48px) calc(var(--pad) + 2 * var(--tu)) clamp(8px, 2vw, 16px) var(--pad); text-align: center;\n'],
  // AFMBP-2802: phones: the title at its old size ("How" 28px).
  title28: ['how-it-works.css', '--tu: min(calc(35px / 52.691),', '--tu: min(calc(28px / 52.691),'],
  // AFMBP-2823: phones: the title back at its AFMBP-2802 size (not 15% smaller).
  titlefull: ['how-it-works.css', '--tu: calc(0.85 * min(', '--tu: calc(1 * min('],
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
  // The stage's height not reserved by the CSS: the page jumps when the script runs.
  noreserve: ['how-it-works.css', '  height: calc(clamp(360px, (100cqw - 32px) * 1.12, 600px) + 2 * clamp(85px, (100cqw - 32px) * .28, 120px));\n', ''],
  // The stage full-bleed (no 16px sides): the call-outs' type and the frames no longer the handoff's.
  bleed: ['how-it-works.css', 'width: calc(100% - 32px); max-width: 1920px;', 'width: 100%; max-width: 1920px;'],
  // The feature list shown on the page (it is for screen readers and search).
  shownlist: ['index.html', '<ul class="sr-only howitworks__feats">', '<ul class="howitworks__feats">'],
  // The logo without its alt text: the heading reads "How works".
  alt: ['index.html', 'alt="Bolt" width="554"', 'alt="" width="554"'],
  // The section over the band: the band's phone goes under it.
  over: ['how-it-works.css', 'position: relative; z-index: 0; container-type: inline-size;', 'position: relative; z-index: 5; container-type: inline-size;'],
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
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const box = (q) => `[${q.map(f1).join(', ')}]`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// WCAG's contrast ratio of two sRGB colors ([r, g, b], 0-255).
const lumOf = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hex = (c) => (c ? '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('') : '-');

// The committed logo is Figma's image; the spin phone's screens are the handoff's captures, 2x WebP, light.
const logoSha = createHash('sha256').update(readFileSync(join(ROOT, LOGO))).digest('hex');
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
  const shot = async (clip) => decodePng(Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip: { ...clip, scale: 1 } })).data, 'base64'));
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
  ok(webps.length === 9 && webps.every((x) => x.riff && x.w === 804 && x.h === 1748 && x.bytes <= 100 * 1024) && webps.reduce((s, x) => s + x.bytes, 0) <= 600 * 1024,
    `the spin phone's 9 screen images are WebP at 2x (804x1748), at most 100 KB each and 600 KB together (${webps.map((x) => `${x.f.split('/').pop()} ${x.w}x${x.h} ${Math.round(x.bytes / 1024)}KB`).join(', ')})`);

  // Everything about the section, in page pixels.
  const MEASURE = `(() => {
    const R = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, r: b.right + scrollX, b: b.bottom + scrollY }; };
    const sec = document.querySelector('section.howitworks'), band = document.querySelector('section#band');
    const shown = [...document.querySelectorAll('body > section, main > section')].filter((s) => getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().height > 0);
    const i = shown.indexOf(sec);
    const h2 = sec && sec.querySelector('h2'), how = sec && sec.querySelector('.howitworks__how'), logo = sec && sec.querySelector('.howitworks__logo'), works = sec && sec.querySelector('.howitworks__works');
    const sub = sec && sec.querySelector('.howitworks__sub'), lead = document.querySelector('.hero__lead');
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
      h2: R(h2), h2pt: h2 && parseFloat(cs(h2).paddingTop), h2pos: h2 && cs(h2).position, rv: h2 && h2.classList.contains('rv'), rvIn: h2 && h2.classList.contains('rv--in'), opacity: h2 && cs(h2).opacity,
      how: R(how), howText: how && how.textContent, howFont: how && { fam: cs(how).fontFamily, w: cs(how).fontWeight, fs: parseFloat(cs(how).fontSize), color: cs(how).color },
      works: R(works), worksText: works && works.textContent, worksFont: works && { fam: cs(works).fontFamily, w: cs(works).fontWeight, fs: parseFloat(cs(works).fontSize), tt: cs(works).textTransform, color: cs(works).color },
      navLogo: R(document.querySelector('header.nav .logo img')), menu: R(document.querySelector('header.nav .nav__toggle')),
      sub: R(sub), subNext: !!sub && !!h2 && h2.nextElementSibling === sub, subText: sub && sub.textContent, subRv: sub && sub.classList.contains('rv'), subOpacity: sub && cs(sub).opacity,
      subFont: sub && { fam: cs(sub).fontFamily, w: cs(sub).fontWeight, fs: parseFloat(cs(sub).fontSize), lh: parseFloat(cs(sub).lineHeight), color: cs(sub).color, pos: cs(sub).position, pl: parseFloat(cs(sub).paddingLeft), pr: parseFloat(cs(sub).paddingRight), pb: parseFloat(cs(sub).paddingBottom), ta: cs(sub).textAlign },
      subZ: sub && cs(sub).zIndex,
      subProt: sub && (() => { const p = getComputedStyle(sub, '::before'); return { content: p.content, pos: p.position, z: p.zIndex, bg: p.backgroundColor, filter: p.filter, top: p.top, bottom: p.bottom, left: p.left, right: p.right }; })(),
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
    const before = await ev(`(() => { const h = document.querySelector('.howitworks__title'); return h ? getComputedStyle(h).opacity : null; })()`);
    ok(before === '0', `${key}: before the section is reached its title is hidden to fade in (opacity ${before}, want 0)`);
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
    // AFMBP-2816 (owner, 12-10): on phones (630px and narrower) the title is white (#ffffff); tablets and computers keep
    // it navy (wider, it sits on the video's yellow squares, where the white barely reads).
    const white = W <= 630, inkColor = white ? 'rgb(255, 255, 255)' : 'rgb(24, 10, 83)', inkName = white ? 'white (#ffffff)' : 'navy';
    ok(/^"?Inter/.test(M.howFont.fam) && M.howFont.w === '500' && M.howFont.color === inkColor, `${key}: "How" is Inter 500 ${inkName} (${M.howFont.fam.split(',')[0]} ${M.howFont.w} ${M.howFont.color})`);
    ok(/^"?Inter/.test(M.worksFont.fam) && M.worksFont.w === '500' && M.worksFont.tt === 'none' && M.worksFont.color === inkColor, `${key}: "works" is Inter 500 ${inkName} like "How" (the owner's 12-10 node; ${M.worksFont.fam.split(',')[0]} ${M.worksFont.w}, text-transform ${M.worksFont.tt}, ${M.worksFont.color})`);
    ok(M.logoSrc === `/${LOGO}` && M.logoNat[0] === 554 && M.logoNat[1] === 230, `${key}: the logo is ${M.logoSrc} (${M.logoNat.join('x')}; want /${LOGO}, 554x230)`);
    ok(M.rv && M.rvIn && M.opacity === '1', `${key}: the title fades in once the section is on screen (rv ${M.rv}, shown ${M.rvIn}, opacity ${M.opacity})`);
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

    // The title: its size; computers at Figma's bottom-left place over the stage, phones above the stage, centered.
    // AFMBP-2824: 1 Figma px = the section's width / 1919, at most 1920 / 1919: wider, the title and the line keep their
    // 1920 size and place beside the stage (--ox: the room either side of the 1920 the stage stops at).
    const u = Math.min(M.vw, 1920) / 1919, ox = wide ? Math.max(0, (M.vw - 1920) / 2) : 0;
    // AFMBP-2802: phones and tablets: 25% bigger ("How" 35px), the H's left edge on the nav logo's 'b' (its stem 23/357 of
    // the logo's height in), as much room at the right; smaller only to fit. AFMBP-2823 (owner, 12-10): phones (630px and
    // narrower): 85% of that at every width ("How" 29.75px), still on the 'b'.
    const navx = M.navLogo.x + M.navLogo.h * 23 / 357;
    // AFMBP-2824: computers: "How" and "works" Figma's 40 (the logo the same); narrower: the earlier 52.691 and 53.
    const T = wide ? TITLE_W : TITLE_N, IK = wide ? INK_W : INK_N, howU = wide ? 40 : 52.691, worksU = wide ? 40 : 53;
    const tu = M.howFont.fs / howU, wantTu = wide ? Math.max(u, 28 / 52.691) : (W <= 630 ? 0.85 : 1) * Math.min(35 / 52.691, (M.vw - 2 * navx) / 444);
    ok(near(tu, wantTu, 0.002) && near(M.worksFont.fs, worksU * tu, 0.05), `${key}: "How" ${f1(M.howFont.fs)}px (want ${f1(howU * wantTu)}), "works" ${f1(M.worksFont.fs)}px (Figma's ${worksU} to ${howU})`);
    if (wide) {
      ok(M.h2pos === 'absolute' && near(M.h2.x - M.sec.x, ox + T.x * u, 0.6) && near(M.sec.b - M.h2.b, T.bottom * u, 0.6) && near(M.h2.h, T.h * tu, 0.6) && M.h2pt === 0,
        `${key}: the title at Figma's bottom-left place: its box ${f1(M.h2.x - M.sec.x)} in, its bottom ${f1(M.sec.b - M.h2.b)} above the section's, ${f1(M.h2.h)} tall (want ${f1(ox + T.x * u)}, ${f1(T.bottom * u)}, ${f1(T.h * tu)})`);
    } else {
      ok(M.h2pos === 'relative' && near(M.h2.y, M.sec.y, 0.5) && M.h2.b <= M.stage.y + 0.5, `${key}: the title tops the section, above the stage (title ${f1(M.h2.y - M.sec.y)}-${f1(M.h2.b - M.sec.y)}, stage from ${f1(M.stage.y - M.sec.y)})`);
      const wantPt = clamp(0.08 * M.vw, 32, 48);
      ok(near(M.h2pt, wantPt, 0.5), `${key}: ${f1(M.h2pt)}px over the title (want ${f1(wantPt)})`);
    }
    const lineY = M.h2.y + M.h2pt;
    let titleInk = null;
    await ev('window.__spinPhone.setT(5.2)'); await frames();   // a held frame: the stage under the title must not move between the shots
    const ink = await inkOf({ x: 0, y: Math.floor(M.h2.y), width: M.vw, height: Math.ceil(M.h2.h + 4) });
    const xs = Object.values(ink).filter(Boolean);
    if (xs.length === 3) {
      const L = Math.min(...xs.map((q) => q[0])), R = Math.max(...xs.map((q) => q[2]));
      if (!wide) ok(Math.abs(L - navx) <= 1 && R <= M.vw - navx + 1, `${key}: the title's ink starts on the nav logo's 'b' (${f1(L)}-${f1(R)}, want from ${f1(navx)}, within 1px, and ending by ${f1(M.vw - navx)})`);
      // (computers: the screen loop below proves the ink clear of the phone and of every call-out)
      titleInk = [L - M.stage.x, Math.min(...xs.map((q) => q[1])) - M.stage.y, R - M.stage.x, Math.max(...xs.map((q) => q[3])) - M.stage.y];
      // AFMBP-2813 (owner): no protector behind the title (it had one since AFMBP-2776, solid since AFMBP-2802).
      const P = await ev(`(() => { const h = document.querySelector('.howitworks__title'), c = getComputedStyle(h, '::before'); return { content: c.content, bg: c.backgroundColor, w: c.width }; })()`);
      ok(P.content === 'none' || P.content === 'normal', `${key}: no protector behind the title's ink (::before ${JSON.stringify(P)})`);
      // AFMBP-2816: each part drawn in the title's color (its pixel that differs most from the ground: one it covers),
      // the logo too (drawn white on phones); on phones, with no video (none loads here), the ground under each part's
      // ink is the section's top-row purple, the white readable on it (4.5:1 or more).
      const want = white ? [255, 255, 255] : [24, 10, 83];
      const offBy = (c) => (c ? Math.max(...c.map((v, j) => Math.abs(v - want[j]))) : 255);
      ok(Object.keys(IK).every((k) => offBy(ink.px[k]) <= 8), `${key}: the title's parts are drawn ${inkName}: ${Object.keys(IK).map((k) => `${k} ${hex(ink.px[k])}`).join(', ')} (want ${hex(want)}, within 8 levels)`);
      if (white) {
        let lo = Infinity, at = null;
        for (const k of Object.keys(IK)) { const q = ink[k]; for (let y = q[1]; y < q[3]; y++) for (let x = q[0]; x < q[2]; x++) { const c = ink.base.at(x - ink.clip.x, y - ink.clip.y), v = contrast(want, c); if (v < lo) { lo = v; at = c; } } }
        ok(lo >= 4.5, `${key}: with no video the white title still reads: the ground under its ink ${hex(at)}, ${lo.toFixed(2)}:1 (want 4.5:1 or more)`);
      }
      const cx = M.how.x;
      // Chrome's Inter runs up to 2.5 Figma px wider than Figma's at 2560 (1.33x); on a solid white behind it
      // (AFMBP-2802) the letters' faintest edge pixels count as ink too (up to 3.2 at 1280).
      const tol = Math.max(3.5, 2 / tu);
      for (const k of Object.keys(IK)) {
        const q = ink[k], fig = [(q[0] - cx) / tu + T.x, (q[1] - lineY) / tu + T.y, (q[2] - cx) / tu + T.x, (q[3] - lineY) / tu + T.y], d = fig.map((v, j) => v - IK[k][j]);
        ok(d.every((v) => Math.abs(v) <= tol), `${key}: "${k}" ink placed as in Figma's title: ${box(fig)} (want ${box(IK[k])}, within ${f1(tol)}; off ${box(d)})`);
      }
    } else ok(false, `${key}: the title's three parts drawn (have ${Object.keys(ink).filter((k) => ink[k]).join(', ')})`);

    // AFMBP-2824 (owner, 12-10): the line under the title, the owner's words, Inter 400 in the brand's ink.
    let subInk = null;
    if (!M.sub || !M.subFont) ok(false, `${key}: the line under the title (.howitworks__sub) is there`);
    else {
      ok(M.subNext && M.subText === SUB_TEXT, `${key}: the line follows the title and reads the owner's words ("${M.subText}")`);
      const subColor = SUB_COLOR;
      ok(/^"?Inter/.test(M.subFont.fam) && M.subFont.w === '400' && M.subFont.color === subColor, `${key}: the line is Inter 400 in the hero line's gray at every width (AFMBP-2842) (${M.subFont.fam.split(',')[0]} ${M.subFont.w} ${M.subFont.color}; want ${subColor})`);
      ok(M.subRv && M.subOpacity === '1', `${key}: the line fades in after the title (rv ${M.subRv}, opacity ${M.subOpacity})`);
      if (wide) {
        ok(M.subProt && M.subProt.content === 'none' && M.subZ === '2', `${key}: computers: the line on the video itself, no protector (::before ${M.subProt && M.subProt.content}, z ${M.subZ}; want none, z 2)`);
        ok(M.subFont.pos === 'absolute' && near(M.sub.x - M.sec.x, ox + SUB.x * u, 0.6) && near(M.sec.b - M.sub.y, SUB.top * u, 0.6) && near(M.sub.w, SUB.w * tu, 0.6) && near(M.subFont.fs, SUB.fs * tu, 0.05) && near(M.subFont.lh, SUB.lh * tu, 0.05) && M.subLines === SUB.lines,
          `${key}: the line at Figma's place: its box ${f1(M.sub.x - M.sec.x)} in, its top ${f1(M.sec.b - M.sub.y)} above the section's bottom, ${f1(M.sub.w)} wide, ${f1(M.subFont.fs)}/${f1(M.subFont.lh)}px, ${M.subLines} lines (want ${f1(ox + SUB.x * u)}, ${f1(SUB.top * u)}, ${f1(SUB.w * tu)}, ${f1(SUB.fs * tu)}/${f1(SUB.lh * tu)}, ${SUB.lines})`);
        const si = await inkOf({ x: 0, y: Math.floor(M.sub.y), width: M.vw, height: Math.ceil(M.sub.h + 4) }, { sub: '.howitworks__sub' });
        if (si.sub) {
          const q = si.sub, fig = [(q[0] - M.sub.x) / tu + SUB.x, (q[1] - M.sub.y) / tu + SUB.y, (q[2] - M.sub.x) / tu + SUB.x, (q[3] - M.sub.y) / tu + SUB.y], d = fig.map((v, j) => v - SUB.ink[j]);
          // (a 491-Figma-px line: Chrome's Inter runs up to about 1% wider than Figma's)
          const tol2 = [Math.max(3.5, 2 / tu), Math.max(3.5, 2 / tu), Math.max(6, 2 / tu), Math.max(3.5, 2 / tu)];
          ok(d.every((v, j) => Math.abs(v) <= tol2[j]), `${key}: the line's ink placed as in Figma's: ${box(fig)} (want ${box(SUB.ink)}; off ${box(d)})`);
          subInk = [q[0] - M.stage.x, q[1] - M.stage.y, q[2] - M.stage.x, q[3] - M.stage.y];
        } else ok(false, `${key}: the line under the title drawn`);
      } else {
        ok(M.lead && near(M.subFont.fs, M.lead.fs, 0.01) && near(M.subFont.lh, M.lead.lh, 0.05), `${key}: the line is the hero line's size (${f1(M.subFont.fs)}/${f1(M.subFont.lh)}px; the hero's ${M.lead ? `${f1(M.lead.fs)}/${f1(M.lead.lh)}` : '-'})`);
        // AFMBP-2835 (owner, 12-11): on phones the line runs from the nav logo's 'b' to the Menu button's right edge,
        // centered (each of its lines' ink as far from the one edge as from the other, within 1px); tablets keep the
        // AFMBP-2824 box (the 'b' and its mirror), left-aligned.
        const phone = W <= 630, rEdge = phone ? (M.menu ? M.menu.r : NaN) : M.vw - navx;
        const offC = phone ? Math.max(...M.subTextX.map(([l, r]) => Math.abs((l - navx) - (rEdge - r)))) : 0;
        ok(M.subFont.pos === 'relative' && near(M.sub.x + M.subFont.pl, navx, 0.5) && near(M.sub.r - M.subFont.pr, rEdge, 0.5) && M.subFont.ta === (phone ? 'center' : 'start') && offC <= 1 && near(M.sub.y - M.logo.b, 16, 0.5) && near(M.stage.y, M.sub.b, 0.5),
          `${key}: the line under the title from the nav logo's 'b': its text box ${f1(M.sub.x + M.subFont.pl)}-${f1(M.sub.r - M.subFont.pr)} (want ${f1(navx)}-${f1(rEdge)}${phone ? ", the Menu button's right edge" : ''}), ${M.subFont.ta} (want ${phone ? 'center' : 'start'}${phone ? `, its lines centered: off by ${f1(offC)}` : ''}), ${f1(M.sub.y - M.logo.b)}px under the logo (want 16), the stage right after it (${f1(M.stage.y - M.sub.b)})`);
        if (phone) {
          // AFMBP-2842: with no video (none loads here) the ground under the gray line's ink is the section's near-white
          // (the purple block behind the title stops at the title's box): the gray reads like the hero line's own.
          const li = await inkOf({ x: 0, y: Math.floor(M.sub.y), width: M.vw, height: Math.ceil(M.sub.h + 2) }, { sub: '.howitworks__sub' });
          if (li.sub) {
            let lo = Infinity, at = null; const q = li.sub;
            for (let y = q[1]; y < q[3]; y++) for (let x = q[0]; x < q[2]; x++) { const c = li.base.at(x - li.clip.x, y - li.clip.y), v = contrast(SUB_GRAY, c); if (v < lo) { lo = v; at = c; } }
            ok(lo >= 3, `${key}: with no video the gray line reads: the ground under its ink ${hex(at)}, ${lo.toFixed(2)}:1 (want 3:1 or more, the hero line's own is 3.1)`);
          } else ok(false, `${key}: the line under the title drawn`);
        }
        // AFMBP-2842: narrower than computers the gray line has a soft white protector (white 0.95, blurred 5px) over the
        // video and under its text, covering the text with room, inside the section, short of the title above it; the
        // line sits in the stage's layer (z 1) so the phone and its call-outs draw over the protector's soft edge.
        const P = M.subProt;
        ok(P && P.content === '""' && P.pos === 'absolute' && P.z === '-1' && P.bg === 'rgba(255, 255, 255, 0.95)' && P.filter === 'blur(5px)' && M.subZ === '1',
          `${key}: the line's protector: ${P ? `${P.content} ${P.pos} z ${P.z} ${P.bg} ${P.filter}` : 'none'}, the line at z ${M.subZ} (want "" absolute z -1 rgba(255, 255, 255, 0.95) blur(5px), the line at z 1)`);
        if (P && P.content === '""' && M.subTextX.length) {
          const pl = M.sub.x + parseFloat(P.left), pr = M.sub.r - parseFloat(P.right), pt = M.sub.y + parseFloat(P.top), pb = M.sub.b - parseFloat(P.bottom);
          const tl = Math.min(...M.subTextX.map((a) => a[0])), tr = Math.max(...M.subTextX.map((a) => a[1]));
          ok((tl - pl >= 10 || pl <= M.sec.x + 0.5) && (pr - tr >= 10 || pr >= M.sec.x + M.vw - 0.5) && pl >= M.sec.x - 0.5 && pr <= M.sec.x + M.vw + 0.5 && M.sub.y - pt >= 0 && M.sub.y - pt <= 12 && pb - M.subLastB >= 8,
            `${key}: the protector ${f1(pl)}-${f1(pr)} x ${f1(pt)}-${f1(pb)} covers the line's text ${f1(tl)}-${f1(tr)} x ${f1(M.sub.y)}-${f1(M.subLastB)} with room (10px+ each side or the section's edge, 0-12px over its box, 8px+ under its last line), inside the section (0-${M.vw})`);
          // Over a ground the gray can't read on (the gray itself, the video's worst squares), the protector still makes it read.
          await ev(`(() => { const s = document.createElement('style'); s.id = 'k2842'; s.textContent = '.howitworks__bg { background: #839393 !important; } .howitworks__vidframe { visibility: hidden !important; }'; document.head.append(s); })()`);
          const clip = { x: 0, y: Math.floor(M.sub.y - 2), width: M.vw, height: Math.ceil(M.sub.h + 4) };
          await frames(); await sleep(60);
          const A = await shot(clip);
          await ev(`(() => { document.getElementById('k2842').textContent += ' .howitworks__sub { color: transparent !important; }'; })()`);
          await frames(); await sleep(60);
          const B = await shot(clip);
          await ev(`document.getElementById('k2842').remove()`); await frames();
          let lo = Infinity, at = null, n = 0;
          for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const a = A.at(x, y), b = B.at(x, y); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 60) { n++; const v = contrast(SUB_GRAY, b); if (v < lo) { lo = v; at = b; } } }
          ok(n > 200 && lo >= 2.85, `${key}: on the gray itself (the video's worst squares) the protector keeps the line readable: ${lo.toFixed(2)}:1 under its ink at ${hex(at)} (${n} ink px; want 2.85:1 or more)`);
        }
      }
    }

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
        const zone0 = Lo.zone0, over = Lo.zone - dTop, under = dBot - (Lo.zone + Lo.Hp);
        const lead = M.sub.b - M.subFont.pb - M.subLastB, pbOld = clamp(0.02 * M.vw, 8, 16);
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
      if (wide && titleInk) {
        const pad = [titleInk[0] - 6, titleInk[1] - 6, titleInk[2] + 6, titleInk[3] + 6];
        const tHits = bx.filter((c) => boxesMeet(c.box, pad)).map((c) => c.id);
        ok(!boxMeetsPoly(pad, phone) && !tHits.length, `${key} ${SCREENS[s]}: the title's ink (with 6px around it) clear of the phone and of every call-out${tHits.length ? ` (meets ${tHits.join(', ')})` : ''}${boxMeetsPoly(pad, phone) ? ' (meets the phone)' : ''}`);
      }
      if (wide && subInk) {
        // AFMBP-2824: the line under the title too.
        const pad = [subInk[0] - 6, subInk[1] - 6, subInk[2] + 6, subInk[3] + 6];
        const sHits = bx.filter((c) => boxesMeet(c.box, pad)).map((c) => c.id);
        ok(!boxMeetsPoly(pad, phone) && !sHits.length, `${key} ${SCREENS[s]}: the line's ink (with 6px around it) clear of the phone and of every call-out${sHits.length ? ` (meets ${sHits.join(', ')})` : ''}${boxMeetsPoly(pad, phone) ? ' (meets the phone)' : ''}`);
      } else if (wide) ok(false, `${key} ${SCREENS[s]}: the line's ink measured`);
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
    // (the title and, AFMBP-2824, the line under it hidden: the frames are the stage alone)
    await ev(`(() => { const s = document.createElement('style'); s.textContent = 'header, .nav, .floating-cta, .hiwphone, .howitworks__title, .howitworks__sub { visibility: hidden !important; }'; document.head.append(s); })()`);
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
  console.log(bad ? `FAIL ${bad} of ${good + bad}` : `PASS ${good} checks`);
  ws.close();
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300);
  rmSync(PROFILE, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
