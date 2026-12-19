// AFMBP-2740 — the home page's testimonial band (Figma: home 3027:2394, phone 3033:2722, master cards
// 3023:2279 Obie / 3023:2280 Young's / 3024:2298 Jamie), between the hero and the trust section. At every
// size in SIZES this proves:
//   - the page: hero, then the band, then the trust section (top-level sections, the band named
//     "testimonials" in section views); the page never scrolls sideways;
//   - the owner's rule "the hero phone and the testimonial cards must not overlap": with the band, the
//     hero's background and the phone's shadow hidden, the phone's lowest drawn pixel (the 3D phone or
//     its image) is 51-59px above the cards on a computer (the owner, AFMBP-2748: 2.5x Figma's 22) and
//     18-26px on tablets and phones (Figma's 22), with the row at rest and mid-slide; the cards stack
//     over the hero, so the phone's shadow passes under them;
//   - the band's background video (the owner, AFMBP-2756, built as AFMBP-2749's): Streamable wt9pys,
//     muted, no controls, first in the band and decorative (aria-hidden, tabindex -1, no title, no pointer
//     events), lazy, the band's only video; its box is the band's box: the cards with the same space above
//     and below them (the owner, AFMBP-2765: a bottom margin, the cards centered top to bottom), and the
//     16:9 frame covers it, centered on it (on the cards' middle too), at least 1px past each edge, and on
//     phones (up to 630px) it's zoomed in (the owner, AFMBP-2770), 250% since AFMBP-2787 (500% before): 2.5x the
//     size that covers the band, still centered (1x on computers and tablets); the band's
//     white (AFMBP-2754) under it until it plays; it lies under the hero and the cards over it (the band is
//     no layer of its own), and on a computer, where the phone hangs into the band, the phone draws over
//     the video (the video's box painted a test colour around the phone's lowest pixel);
//   - the hero fade (Figma 3030:2719): white from 17% to solid over 46px, solid for the hero's last 77px,
//     over the hero's background and under its phone; the band white around the cards (the videos,
//     which can't load here, hidden);
//   - the row: Figma's card (980x536) at 811.79/1920 of the width on a computer, 1632.72/1839 on a phone,
//     at least 560px between; the gap 7.292% of a card; on a computer the first card (each card in its
//     turn) starts under the left edge of the nav logo's 'b' (the owner, AFMBP-2748; within half a pixel:
//     the row stands on whole pixels) and nothing of the row shows left of it (a card leaving to the left
//     slides out there); on tablets and phones max(11px, 0.9375vw) from the left edge; at
//     1920 Figma's 812x444 cards at x 233 / 1104 / 1975, at 390 the phone frame's 346x189 at 11 / 382;
//   - each card, in Figma pixels of the card (u = card width / 980): photo under a 49% black overlay,
//     the corners' radius 50; the quote in Inter 46.667/58.333 at 83% white on Figma's three lines,
//     centered on x 490.32 and y 252.5, bold words at Figma's weights; stars 105x21 at y 359, centered
//     (gold, Young's white as drawn); the name in Inter 28.67 on y 418.5, the trade in weight 200; the
//     Instagram icon 26x26 at (352, 452), a link (at least a 24px target) to the pro's own page; the place
//     on (522, 465.5) in Inter 18.88; the logo where each card's Figma copy has it;
//   - on phones (up to 630px, where the cards take the phone frame's proportions) Figma's mobile card
//     instead (3033:2722, AFMBP-2743; its text is outlined, so sizes come from its glyphs): the quote in
//     Inter 51.64/64.78 centered on y 219.9; stars 219.85x43.97 at (380.07, 353.97); the name in Inter
//     31.72 on y 446.76, clear of the icon and the logo; the Instagram icon 72x72 at (74.8, 416.6); no
//     place line; each logo where the mobile card has it; Jamie's quote ends with a period there (the
//     mobile card has one, the computer card not);
//   - copy word for word (Jamie's "lets", the owner's fix), the trust heading 48-57px under the band
//     (Figma's 57 at 1920), and it reads "Why … Pros trust Bolt" (the owner capitalized "Pros", AFMBP-2775);
//     the line under it is the owner's copy word for word: "Takes calls and sorts real opportunities from spam
//     so nothing falls through the cracks and your business grows." ("Your assistant" dropped, AFMBP-2790);
//   - the band's title (the owner, AFMBP-2774; AFMBP-2854/2855, 12-14, Figma 3057:1015): the section's h2 (its label),
//     "What the Pros are saying...", on one line at every size, phones too: Inter Medium 40/33.8, letter-spacing -0.5,
//     navy, "Pros" in Permanent Marker 54, at most the size of the trust switcher's words as the page draws them
//     (AFMBP-2904, owner, 12-19), black, in its own letters (a capital and small capitals; the shared .marker class
//     uppercases), over the owner's yellow paint-brush stroke (Figma's vector, tilted -4.94deg). Its unit: on computers the
//     title is the trust heading's size (AFMBP-2904: 28-40px, / 40); on tablets 1 px of the band frame (the card's width /
//     811.79); on phones as large as fits between the nav
//     logo's 'b' and the nav's padding at the right, at most 28px type. Its 41-tall box starts at the cards' left edge on a
//     computer (the 'b' on tablets and phones), 108 above the cards; its letters' ink and the stroke's, each drawn
//     alone, within ~2.5 of its units of Figma's (measured on Figma's 1:1 render of the frame); the hero phone never draws
//     near it. On a computer it sits in the band's top space beside the phone; on tablets and phones the band's top
//     and bottom space each grow by its room (108), the cards stay centered, and the phone's lowest pixel is 18-26px
//     above the title (Figma's 22) instead of the cards;
//   - the title's legibility protector (the owner, AFMBP-2789; AFMBP-2854: resized to this title): in the video's layer
//     (under the hero, the title and the cards), a white 0.6 rounded rectangle blurred whole (578x111 of the title's units
//     from 23 left of its box and 17 above it, corners 26, blur 7), so its white fades out on all four sides: its solid part
//     (14 inside its edge) covers the title's ink and its stroke with a margin, white 0.6 under every letter; from there
//     out never rising and with no step, gone 28 out, before the cards; rounded corners; the navy letters 7:1 over the
//     wave's darkest pixel; not showing on the band's white;
//   - the trust cards (the owner, AFMBP-2748, AFMBP-2753 and AFMBP-2755): titles "For growth", "For busy
//     pros" and "For contractors" ("growth", "pros" and "contractors" in Permanent Marker, loaded, black: AFMBP-2856;
//     their strokes: tools/trust-phone-check.mjs),
//     the Sierra card's and the third card's text word for word; each card's text starts 24px under its
//     title, and on a computer, where the cards stand side by side, cards whose titles take as many lines
//     start their text level (a title wraps where its card is too narrow for it);
//   - the trust section's background video (the owner, AFMBP-2758): Streamable s8ny9j in place of the photo,
//     muted, no controls, first in the section and decorative (aria-hidden, tabindex -1, no title, no pointer
//     events), lazy, behind the heading and the cards (z -1); it takes no space (the section as tall with it as
//     without), its box is the section's, and the 16:9 frame covers it, centered, at least 1px past each edge
//     (one exactly the section's size left a white hairline in iPhone Safari); the section white under it;
//   - the loop: a copy of the three cards after them, hidden from screen readers and the Tab key
//     (aria-hidden, links tabindex -1, never tabbable) but not inert: half the time a copy is the card in
//     view, and it takes taps and swipes (AFMBP-2754).
// At FULL sizes it also drives the cards' animations (Element.getAnimations(): one per card, one clock):
//   - they wait until the band is on screen (390x844 loads with the band below the fold), run while it
//     is, and stop while it isn't; a mouse over the cards or keyboard focus holds them; tabbing to a
//     card's link shows that card;
//   - every 10ms of the 42s ring (AFMBP-2754): the six cards stand one card apart; each card holds 6s, then
//     they slide one card left over 1s, never backwards; a card only ever jumps (to the far right) while
//     out of sight, so nothing on screen jumps: the old row jumped back 3 cards at the end of each loop
//     (the owner's flicker); 21s on the row looks exactly like its start (screenshots compared);
//   - swiping (AFMBP-2754): on a computer the mouse dragged left shows the next card, right the one
//     before (card 1's: card 3, from the copies); the cards follow it; a flick is enough, a short slow pull
//     springs back; the loop restarts from the card in view (its turn from the start, held while the mouse
//     is over it); a copy in view swipes too; two fingers on a trackpad turn one card per swipe; up and
//     down scrolls the page; a drag that starts on a card's Instagram icon doesn't open it, a click does.
//     On a phone (touch, no hover) a finger does the same, a tap doesn't hold the cards, and a finger
//     moved up the cards scrolls the page;
//   - on computers the hero's title, line and button start on the nav logo's 'b', its phone where it was (AFMBP-2904);
//   - Reduce Motion: the cards never slide, they fade out, move while unseen and fade back in; a swipe
//     switches cards at once.
// Run: node tools/testimonials-check.mjs [siteRoot]     SHOTS=<dir> saves the band per size.
//      SIZES=1920x1080,390x844 runs only those.
//      NC=figmagap | tabletgap | under | nofade | graybg | narrow | figmastars | goldyoungs | lets |
//      quoteweight | iglink | trustgap | noloop | autostart | nohover | slidemotion | phonequote |
//      phoneplace | phoneig | phonebreak | period | noperiod | oldgap | edge | logobox | oldgrows |
//      growmarker | navymarks | oldpro | promarker | oldsierra | oldeasy | oldbiz | conmarker | noclip | overphone |
//      bandz | novideo | oldvideo | snippet | unmuted | eager | nobottom | thinbottom | videotop |
//      videoexact | nozoom | zoomall | zoom5 | zoomcorner | oldfigure | titlesize | notitle | oldtitle | twolines |
//      capspros | navypros | nostroke | levelstroke | strokelow | smalltitle | bigtitle | titlefont | titleedge | titlehigh |
//      titleroom | tightband | titlecards | trustold | lowpros | noguard | hardedge | thinfade |
//      faint | heavy | short | narrowguard | squared | widefade | graywhite | oldtrustline |
//      titlegap | oldrelax | seamjump | hoverall | noswipe | nowheel | inertcopy | norestart | noscroll |
//      trustnovideo | trustflow | trustunmuted | trusteager | trustphoto | trusttop | trustover | trustexact |
//      titlegrows | prosbig | switchersmall | heroleft | herocolumn | herophone
//      — negative controls on the SERVED copy; each must FAIL.
// Nothing leaves the machine: Chrome resolves no host but 127.0.0.1; every other request is answered locally.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { inflateSync } from 'node:zlib';

const ROOT = process.argv[2] ?? new URL('..', import.meta.url).pathname;
const NC = process.env.NC || '';
const SHOTS = process.env.SHOTS || '';
const SIZES = (process.env.SIZES || '2560x1300,1920x1080,1600x900,1440x900,1366x768,1280x800,1100x800,1025x768,1024x768,900x1000,768x1024,631x900,630x900,600x900,430x932,390x844,360x740,320x640')
  .split(',').map((s) => s.split('x').map(Number));
const FULL = new Set(['1440x900', '390x844']);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
// Negative controls: [served file, text, replacement].
// AFMBP-2790: the owner's trust line, word for word.
const TRUST_LINE = 'Takes calls and sorts real opportunities from spam so nothing falls through the cracks and your business grows.';
const MUTATE = {
  // The band at Figma's own place, 14px under the hero: on a computer the phone hangs 87px into it.
  figmagap: ['testimonials.css', '  --pt: 142px;', '  --pt: 14px;'],
  // On a computer the cards back at Figma's 22px under the phone (before the owner's 2.5x, AFMBP-2748).
  oldgap: ['testimonials.css', '  --pt: 142px;', '  --pt: 109px;'],
  // On a computer the first card back at the page's edge (max(11px, 0.9375vw)), not under the logo's 'b'.
  edge: ['testimonials.css', '@media (min-width: 1025px) {', '@media (min-width: 99999px) {'],
  // Under the logo's box instead of its 'b' (the logo image has 23 of 793 columns before the 'b'): 2-3px off.
  logobox: ['testimonials.css', ' + clamp(30px, 3.375vw, 42px) * 23 / 357), 1px); }', '), 1px); }'],
  // The first title before the owner's AFMBP-2755.
  oldgrows: ['index.html', '<h3 class="card__title">For <span class="marker brush brush--growth">growth</span></h3>', '<h3 class="card__title">Grows your <span class="marker">Business</span></h3>'],
  // "growth" in the title's own font, not Permanent Marker.
  growmarker: ['index.html', 'For <span class="marker brush brush--growth">growth</span>', 'For growth'],
  // The second title before the owner's AFMBP-2755.
  oldpro: ['index.html', '<h3 class="card__title">For busy <span class="marker brush brush--busypros">pros</span></h3>', '<h3 class="card__title">Sound like a <span class="marker">pro</span></h3>'],
  // "pros" in the title's own font, not Permanent Marker.
  promarker: ['index.html', 'For busy <span class="marker brush brush--busypros">pros</span>', 'For busy pros'],
  // The old Sierra card.
  oldsierra: ['index.html', 'Sierra is a warm, friendly professional 24/7 receptionist that takes late night calls, speaks over 70 languages (Spanish, Portuguese, etc.), and is always in a good mood.', 'Sierra is a warm, friendly female that speaks over 70 languages (Spanish, Portuguese, etc.). A professional 24/7 receptionist that will take late night calls and is always in a good mood.'],
  // The third title before the owner's AFMBP-2752.
  oldeasy: ['index.html', '<h3 class="card__title">For <span class="marker brush brush--contractors">contractors</span></h3>', '<h3 class="card__title">Easy. Simple.<span class="marker"></span></h3>'],
  // The third title before the owner's AFMBP-2753.
  oldbiz: ['index.html', '<h3 class="card__title">For <span class="marker brush brush--contractors">contractors</span></h3>', '<h3 class="card__title">For independent <span class="marker">businesses</span></h3>'],
  // "contractors" in the title's own font, not Permanent Marker.
  conmarker: ['index.html', 'For <span class="marker brush brush--contractors">contractors</span>', 'For contractors'],
  // The third card's text before the owner's AFMBP-2753.
  oldrelax: ['index.html', 'Tap for details while you recharge.</p>', 'Tap for details via text messages or app notifications while you relax with family and friends.</p>'],
  // The first card's marker word 1px larger: its one-line title is taller than the other two, so on a computer
  // (cards side by side; every title takes one line there since AFMBP-2755) their text no longer starts level.
  // (At 30px, as before AFMBP-2753, the old first title wrapped at 1440 and no card was left with as many lines
  // to compare.)
  titlesize: ['styles.css', '.card__title .marker{color:#000;letter-spacing:0;font-size:clamp(23px,1.9vw,26px)}', '.card__title .marker{color:#000;letter-spacing:0;font-size:clamp(23px,1.9vw,26px)}.trust__cards .card:first-child .card__title .marker{font-size:27px}'],
  // AFMBP-2856: the trust cards' marker words navy again.
  navymarks: ['styles.css', '.card__title .marker{color:#000;', '.card__title .marker{color:inherit;'],
  // The trust cards' text 20px under their titles, not 16.8 (AFMBP-2805).
  titlegap: ['styles.css', 'line-height:1.25;margin-bottom:16.8px;', 'line-height:1.25;margin-bottom:20px;'],
  // On a computer the row not cut at the 'b': the card that slid out shows at the left in every later turn.
  // AFMBP-2814: on phones the band's old space under the cards (the same as above them).
  fullbottom: ['testimonials.css', '--pb: round(calc(var(--pt) / 2), 1px); }', '--pb: var(--pt); }'],
  // AFMBP-2814: the halved space under the cards on every size (the owner's correction: phones only).
  halfall: ['testimonials.css', '  --pb: var(--pt);                  /* the space under the cards', '  --pb: calc(var(--pt) / 2);                  /* the space under the cards'],
  // AFMBP-2811: on a computer the row cut at the 'b' again: no card peeks in from the left.
  clipback: ['testimonials.css', '  @supports (width: round(1.5px, 1px)) {\n    .testimonials { --inset: round(calc(max(0px, (100% - 1620px) / 2) + var(--pad) + clamp(30px, 3.375vw, 42px) * 23 / 357), 1px); }\n  }\n}', '  @supports (width: round(1.5px, 1px)) {\n    .testimonials { --inset: round(calc(max(0px, (100% - 1620px) / 2) + var(--pad) + clamp(30px, 3.375vw, 42px) * 23 / 357), 1px); }\n  }\n  .testimonials__row { clip-path: inset(0 0 0 var(--inset)); }\n}'],
  // AFMBP-2811/2812: the old ring: the card at -1 (now the peek, in view) jumps straight to 5 at the turn.
  ringjump: ['testimonials.css', '  30.9524% { transform: translateX(calc(-1 * var(--step))); }\n  33.3323% { transform: translateX(calc(-2 * var(--step))); animation-timing-function: step-end; }\n  33.3333%, 47.619%', '  30.9524% { transform: translateX(calc(-1 * var(--step))); animation-timing-function: step-end; }\n  30.9534% { transform: translateX(calc(5 * var(--step))); }\n  33.3333%, 47.619%'],
  // AFMBP-2812: phones: the old gap between the cards (119.08 of a card).
  phonegap: ['testimonials.css', '--gap: round(var(--cw) * 70.28 / 1632.72, 1px);', '--gap: round(var(--cw) * 0.07292, 1px);'],
  // AFMBP-2812: phones: the first card back at the left (11px), not centered.
  phoneleft: ['testimonials.css', '--inset: round((100vw - var(--cw)) / 2, 1px); }', '--inset: round(max(11px, 0.9375vw), 1px); }'],
  // AFMBP-2811/2812: a dragged card wraps round through the peek at the left (in view) again.
  dragwrap: ['testimonials.js', '      if (o >= M - 2) o -= M;', '      if (o >= M - 1) o -= M;'],
  // The band's video over the hero: it hides the bottom of the hero phone.
  overphone: ['testimonials.css', '.testimonials__bg { position: absolute; inset: 0; z-index: 1;', '.testimonials__bg { position: absolute; inset: 0; z-index: 4;'],
  // The band a layer of its own over the hero: its white and its video hide the bottom of the hero phone.
  bandz: ['testimonials.css', '  position: relative;               /* no z-index: its white', '  position: relative; z-index: 3;   /* no z-index: its white'],
  // No background video: the band white only, as AFMBP-2754 left it.
  novideo: ['index.html', '<iframe class="testimonials__vidframe" tabindex="-1" title="" allow="autoplay; fullscreen" loading="lazy" src="https://streamable.com/e/wt9pys?autoplay=1&amp;muted=1&amp;nocontrols=1"></iframe>', ''],
  // The band's first video (AFMBP-2749's v0xyx2), not the owner's new one.
  oldvideo: ['index.html', 'https://streamable.com/e/wt9pys?', 'https://streamable.com/e/v0xyx2?'],
  // Streamable's own copy-paste embed as the owner sent it: a top-aligned 56.25% box, not cropped to the band, not muted.
  snippet: ['index.html', '<iframe class="testimonials__vidframe" tabindex="-1" title="" allow="autoplay; fullscreen" loading="lazy" src="https://streamable.com/e/wt9pys?autoplay=1&amp;muted=1&amp;nocontrols=1"></iframe>', '<div style="position:relative; width:100%; height:0px; padding-bottom:56.250%"><iframe allow="fullscreen;autoplay" allowfullscreen height="100%" src="https://streamable.com/e/wt9pys?autoplay=1&nocontrols=1" width="100%" style="border:none; width:100%; height:100%; position:absolute; left:0px; top:0px; overflow:hidden;"></iframe></div>'],
  // Not muted: browsers won't autoplay it.
  unmuted: ['index.html', 'wt9pys?autoplay=1&amp;muted=1&amp;nocontrols=1', 'wt9pys?autoplay=1&amp;nocontrols=1'],
  // No bottom margin (before the owner's AFMBP-2765): the cards at the bottom of the band.
  nobottom: ['testimonials.css', '  padding: var(--pt) 0 var(--pb);\n', '  padding: var(--pt) 0 0;\n'],
  // A bottom margin half the top one: the cards not centered top to bottom.
  thinbottom: ['testimonials.css', '  padding: var(--pt) 0 var(--pb);\n', '  padding: var(--pt) 0 calc(var(--pb) / 2);\n'],
  // The video's frame hung from the band's top edge, not centered on it.
  videotop: ['testimonials.css', 'position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);', 'position: absolute; left: 50%; top: 0; transform: translate(-50%, 0);'],
  // The video's frame exactly the band's size, not 1px past each edge (iPhone Safari's white hairline, AFMBP-2758).
  videoexact: ['testimonials.css', '  min-width: calc(100% + 2px); min-height: calc(100% + 2px);', '  min-width: 100%; min-height: 100%;'],
  // Phones without the zoom (before the owner's AFMBP-2770): the video at the size that covers the band.
  nozoom: ['testimonials.css', '  .testimonials__vidframe { transform: translate(-50%, -50%) scale(2.5); }\n', ''],
  // The zoom on every screen, computers too.
  zoomall: ['testimonials.css', '@media (max-width: 630px) {\n  .testimonials__vidframe { transform:', '@media (max-width: 100000px) {\n  .testimonials__vidframe { transform:'],
  // Back at 500% (AFMBP-2770's zoom, before the owner's AFMBP-2787 zoomed out 50%).
  zoom5: ['testimonials.css', 'transform: translate(-50%, -50%) scale(2.5); }', 'transform: translate(-50%, -50%) scale(5); }'],
  // Zoomed around the frame's top left corner, not the band's middle.
  zoomcorner: ['testimonials.css', 'transform: translate(-50%, -50%) scale(2.5); }', 'transform: translate(-50%, -50%) scale(2.5); transform-origin: 0 0; }'],
  // The trust section without its video (the photo gone, AFMBP-2758): white only.
  trustnovideo: ['index.html', '<iframe class="trust__vidframe" tabindex="-1" title="" allow="autoplay; fullscreen" loading="lazy" src="https://streamable.com/e/s8ny9j?autoplay=1&amp;muted=1&amp;nocontrols=1"></iframe>', ''],
  // The trust video in the section's flow, the owner's "do not change the height of the band" broken.
  trustflow: ['styles.css', '.trust__bg{position:absolute;inset:0;', '.trust__bg{position:relative;inset:0;'],
  // The trust video not muted: browsers won't autoplay it.
  trustunmuted: ['index.html', 's8ny9j?autoplay=1&amp;muted=1&amp;nocontrols=1', 's8ny9j?autoplay=1&amp;nocontrols=1'],
  // The trust video loaded with the page, not as it nears the screen.
  trusteager: ['index.html', ' loading="lazy" src="https://streamable.com/e/s8ny9j', ' src="https://streamable.com/e/s8ny9j'],
  // The photo back under the video (the owner replaced it).
  trustphoto: ['styles.css', '.trust{padding-bottom:clamp(40px,5vw,60px);position:relative;z-index:1;background:#fff}', ".trust{padding-bottom:clamp(40px,5vw,60px);position:relative;z-index:1;background:#fff url('assets/trust-bg.jpg') no-repeat center top;background-size:cover}"],
  // The trust video's frame hung from the section's top edge: its lower part uncovered.
  trusttop: ['styles.css', '.trust__vidframe{position:absolute;top:50%;', '.trust__vidframe{position:absolute;top:0;'],
  // The trust video's frame exactly the section's size, not 1px past each edge: in iPhone Safari it can round a
  // fraction of a pixel short and leave a white hairline above the next band (the owner's catch, AFMBP-2758).
  trustexact: ['styles.css', 'min-width:calc(100% + 2px);min-height:calc(100% + 2px);width:auto;height:auto;aspect-ratio:16/9;border:0;pointer-events:none}', 'min-width:100%;min-height:100%;width:auto;height:auto;aspect-ratio:16/9;border:0;pointer-events:none}'],
  // The trust video over the heading and the cards.
  trustover: ['styles.css', '.trust__bg{position:absolute;inset:0;z-index:-1;', '.trust__bg{position:absolute;inset:0;z-index:2;'],
  // Loaded with the page, not as it nears the screen.
  eager: ['index.html', ' loading="lazy" src="https://streamable.com/e/wt9pys', ' src="https://streamable.com/e/wt9pys'],
  // The last slide of the ring two cards long, so the loop's end jumps back a card on screen (the flicker's kind).
  seamjump: ['testimonials.css', '  83.3333%, 97.619% { transform: translateX(calc(1 * var(--step))); }\n  100% { transform: translateX(0); }\n}\n/* Reduce Motion', '  83.3333%, 97.619% { transform: translateX(calc(1 * var(--step))); }\n  100% { transform: translateX(calc(-1 * var(--step))); }\n}\n/* Reduce Motion'],
  // Hover holds the cards on phones too: a tap leaves the band hovered and stopped.
  hoverall: ['testimonials.css', '@media (hover: hover) and (pointer: fine) {\n  .testimonials.is-on:hover', '@media all {\n  .testimonials.is-on:hover'],
  // No swiping.
  noswipe: ['testimonials.js', '  if (!window.PointerEvent || !slides[0].getAnimations) return;', '  if (true) return;'],
  // No trackpad swipes.
  nowheel: ['testimonials.js', "  track.addEventListener('wheel',", "  track.addEventListener('nowheel',"],
  // The copies inert again (before AFMBP-2754): a copy in view takes no swipe or tap.
  inertcopy: ['testimonials.js', "    c.setAttribute('aria-hidden', 'true');\n", "    c.setAttribute('aria-hidden', 'true');\n    c.inert = true;\n"],
  // After a swipe the loop goes on from where it was, not from the start of the card in view.
  norestart: ['testimonials.js', '    startAt(k);\n    slides.forEach', '    slides.forEach'],
  // A finger moving up or down over the cards doesn't scroll the page.
  noscroll: ['testimonials.css', '  touch-action: pan-y;', '  touch-action: none;'],
  // Tablets and phones: the band's content (the title, AFMBP-2774) right under the hero, 11px nearer the phone.
  tabletgap: ['testimonials.css', '    .testimonials { --pt: round(calc(11px + var(--tr)), 1px); }', '    .testimonials { --pt: round(calc(0px + var(--tr)), 1px); }'],
  // AFMBP-2774: no band title.
  notitle: ['index.html', '    <h2 class="testimonials__title rv" id="testimonials-title">What the <span class="testimonials__pros brush brush--pros">Pros</span> are saying...</h2>\n', ''],
  // AFMBP-2854: the title's earlier words (AFMBP-2830), all Inter.
  oldtitle: ['index.html', 'What the <span class="testimonials__pros brush brush--pros">Pros</span> are saying...</h2>', 'What Pros are saying...</h2>'],
  // AFMBP-2854: "Pros" in capitals (the shared .marker class); in navy; without its stroke; the stroke level; 6 units low.
  capspros: ['testimonials.css', 'font-size: min(1.35em, calc(var(--sw) * 0.0855)); line-height: 0; color: #000; }', 'font-size: min(1.35em, calc(var(--sw) * 0.0855)); line-height: 0; color: #000; text-transform: uppercase; }'],
  navypros: ['testimonials.css', 'font-size: min(1.35em, calc(var(--sw) * 0.0855)); line-height: 0; color: #000; }', 'font-size: min(1.35em, calc(var(--sw) * 0.0855)); line-height: 0; }'],
  nostroke: ['testimonials.css', '  background-image: url("assets/brush/testimonials-pros.svg?v=1"); transform:', '  transform:'],
  levelstroke: ['testimonials.css', 'transform: rotate(-4.94deg); transform-origin: 50% 42.05%;', ''],
  strokelow: ['testimonials.css', '  left: -0.1893em; top: 1.1564em;', '  left: -0.1893em; top: 1.2675em;'],
  // AFMBP-2855: phones: the title back at 28px, in two lines.
  twolines: ['testimonials.css', '    --tt: min(calc(28px / 40), calc((100vw - var(--pad) - var(--tx)) / 536));\n    --pt: calc(32px + var(--tr)); --pb: calc(var(--pt) / 2);\n  }\n', '    --tt: calc(28px / 40);\n    --pt: calc(32px + var(--tr)); --pb: calc(var(--pt) / 2);\n  }\n  .testimonials__title { white-space: normal; width: calc(100vw - var(--pad) - var(--tx)); }\n'],
  // AFMBP-2855: phones: one line at 28px: past the screen's edge.
  bigtitle: ['testimonials.css', '    --tt: min(calc(28px / 40), calc((100vw - var(--pad) - var(--tx)) / 536));\n', '    --tt: calc(28px / 40);\n'],
  // AFMBP-2855: phones: the title at the cards' own unit (17px type at 390), not as large as fits.
  smalltitle: ['testimonials.css', '    --tt: min(calc(28px / 40), calc((100vw - var(--pad) - var(--tx)) / 536));\n', ''],
  // AFMBP-2904: computers: the title growing with the cards again (53px at 2560); "Pros" at 54 of the title's 40 again.
  titlegrows: ['testimonials.css', '  .testimonials { --tt: calc(clamp(28px, 3.1vw, 40px) / 40); }\n', ''],
  prosbig: ['testimonials.css', 'font-size: min(1.35em, calc(var(--sw) * 0.0855));', 'font-size: 1.35em;'],
  // AFMBP-2904: the trust switcher drawn smaller and "Pros" not following it.
  switchersmall: ['styles.css', '  width:clamp(350px,34vw,540px);', '  width:clamp(300px,29vw,460px);'],
  // AFMBP-2904: computers: the hero's copy off the nav logo's 'b' (at the nav's padding); the hero back in its 1280px column.
  heroleft: ['styles.css', '  .hero__copy{margin-left:calc(clamp(30px,3.375vw,42px) * 23 / 357)}\n', ''],
  herocolumn: ['styles.css', '  .hero__inner{max-width:1620px;padding-right:calc(var(--pad) + clamp(0px,(100% - 1280px) / 2,170px))}\n', ''],
  // AFMBP-2904: computers: the hero phone at the nav's right edge (it keeps its old place).
  herophone: ['styles.css', 'padding-right:calc(var(--pad) + clamp(0px,(100% - 1280px) / 2,170px))}', '}'],
  // The title 10% smaller than Figma's 40.
  titlefont: ['testimonials.css', '  font-size: calc(40 * var(--tt)); line-height: calc(33.8 * var(--tt)); font-weight: 500;', '  font-size: calc(36 * var(--tt)); line-height: calc(33.8 * var(--tt)); font-weight: 500;'],
  // The title at the page's left edge, not the cards'.
  titleedge: ['testimonials.css', '  position: absolute; z-index: 3; left: var(--tx); top: calc(var(--pt) - var(--tr));', '  position: absolute; z-index: 3; left: 0; top: calc(var(--pt) - var(--tr));'],
  // AFMBP-2806: phones: the band back at 11px under the hero.
  // (the whole-pixel declaration, round(), which Chrome takes; the plain one before it is the fallback)
  tightband: ['testimonials.css', '    .testimonials { --pt: round(calc(32px + var(--tr)), 1px); --pb:', '    .testimonials { --pt: round(calc(11px + var(--tr)), 1px); --pb:'],
  // AFMBP-2803: on tablets and phones the title back at the cards' edge (11px), not under the nav logo's 'b'.
  titlecards: ['testimonials.css', '@media (max-width: 768px) {\n  .testimonials { --tx: calc(var(--pad) + 36px * 23 / 357); }\n}', '@media (max-width: 768px) {\n  .testimonials { --tx: var(--inset); }\n}'],
  // The line 8.5 units above Figma's.
  titlehigh: ['testimonials.css', 'padding-top: calc(11.4 * var(--tt));', 'padding-top: calc(2.9 * var(--tt));'],
  // Tablets and phones without the title's room: the title up into the hero, the cards 11px under it.
  titleroom: ['testimonials.css', '    .testimonials { --pt: round(calc(11px + var(--tr)), 1px); }', '    .testimonials { --pt: 11px; }'],
  // AFMBP-2829: the trust heading back at its full space under the band (48px; 57 at 1920), not 70% of it.
  trustold: ['testimonials.css', 'padding-top: calc(0.7 * clamp(48px, 2.97vw, 57px)); }', 'padding-top: clamp(48px, 2.97vw, 57px); }'],
  // AFMBP-2789: no legibility protector behind the title.
  noguard: ['testimonials.css', '.testimonials__bg::after {', '.testimonials__bg::nothing {'],
  // The protector not blurred: a hard-edged box.
  hardedge: ['testimonials.css', '  filter: blur(calc(7 * var(--tt)));\n', ''],
  // Barely blurred: a near-hard edge (a fall of ~5 Figma px).
  thinfade: ['testimonials.css', 'filter: blur(calc(7 * var(--tt)));', 'filter: blur(calc(2 * var(--tt)));'],
  // Too faint to protect: white 0.45 (the letters under 7:1 over the wave's darkest pixel).
  faint: ['testimonials.css', '  background: rgba(255, 255, 255, 0.6);\n  filter: blur', '  background: rgba(255, 255, 255, 0.45);\n  filter: blur'],
  // Too strong: white 0.8, a box you see (the owner: not too visible).
  heavy: ['testimonials.css', '  background: rgba(255, 255, 255, 0.6);\n  filter: blur', '  background: rgba(255, 255, 255, 0.8);\n  filter: blur'],
  // Too short: the stroke's bottom past its solid part; too narrow (the title's earlier words): the last letters past it.
  short: ['testimonials.css', 'width: calc(578 * var(--tt)); height: calc(111 * var(--tt));', 'width: calc(578 * var(--tt)); height: calc(92 * var(--tt));'],
  narrowguard: ['testimonials.css', 'width: calc(578 * var(--tt)); height: calc(111 * var(--tt));', 'width: calc(474 * var(--tt)); height: calc(111 * var(--tt));'],
  // Square corners.
  squared: ['testimonials.css', '  border-radius: calc(26 * var(--tt));\n  background: rgba(255, 255, 255, 0.6);', '  border-radius: 0;\n  background: rgba(255, 255, 255, 0.6);'],
  // A fade twice as wide: still there 28 Figma px out, into the cards.
  widefade: ['testimonials.css', 'filter: blur(calc(7 * var(--tt)));', 'filter: blur(calc(15 * var(--tt)));'],
  // A grayish white: it shows on the band's white.
  graywhite: ['testimonials.css', '  background: rgba(255, 255, 255, 0.6);\n  filter: blur', '  background: rgba(244, 244, 248, 0.6);\n  filter: blur'],
  // The trust heading's "pros" lowercase again (the owner capitalized it, AFMBP-2775).
  lowpros: ['index.html', '<span class="th-word">Pros trust Bolt</span>', '<span class="th-word">pros trust Bolt</span>'],
  // AFMBP-2790: the trust line back to "Your assistant takes calls…" (the owner dropped "Your assistant").
  oldtrustline: ['index.html', '>Takes calls and sorts real opportunities from spam so nothing falls through the cracks and your business grows.</p>', '>Your assistant takes calls and sorts real opportunities from spam so nothing falls through the cracks and your business grows.</p>'],
  // The cards under the hero: the phone's shadow over them.
  under: ['testimonials.css', '.testimonials__row { position: relative; z-index: 3; }', '.testimonials__row { position: relative; z-index: 1; }'],
  // No fade at the hero's bottom.
  nofade: ['testimonials.css', '.hero:has(+ .testimonials) .hero__bg::after {', '.hero:has(+ .testimonials) .hero__bg::nothing {'],
  // The band on the hero's pale blue instead of white.
  graybg: ['testimonials.css', '  overflow: hidden; overflow: clip;', '  overflow: hidden; overflow: clip; background: #f9fbff;'],
  // Cards narrower than 560px on tablets.
  narrow: ['testimonials.css', '--cw: round(max(42.28vw, min(560px, 88.78vw)), 1px);', '--cw: round(max(42.28vw, min(480px, 88.78vw)), 1px);'],
  // The stars back at Figma's 15.5px left of center.
  figmastars: ['testimonials.css', 'left: calc(437.5 * var(--u)); top: calc(359 * var(--u));', 'left: calc(422 * var(--u)); top: calc(359 * var(--u));'],
  // Young's stars gold like the others (Figma draws them white).
  goldyoungs: ['index.html', 'assets/testimonials/stars-5-white.svg', 'assets/reviews/stars-5.svg'],
  // Jamie's quote back at Figma's "let's" (the owner: "fix lets").
  lets: ['index.html', 'Bolt lets me pause', 'Bolt let&rsquo;s me pause'],
  // "focus" and "not locked into a contract" at 600 like the other bold words.
  quoteweight: ['testimonials.css', '.tcard__quote .tcard__b7 { font-weight: 700; }', '.tcard__quote .tcard__b7 { font-weight: 600; }'],
  // Obie's link off by a character.
  iglink: ['index.html', 'href="https://www.instagram.com/obieandsons/"', 'href="https://www.instagram.com/obieandsons"'],
  // Obie's old figure (the owner changed it to $74,800, AFMBP-2768; it was $186,440, AFMBP-2751).
  oldfigure: ['index.html', 'project worth $74,800', 'project worth $186,440'],
  // The trust heading at its old 90px under the cards.
  trustgap: ['testimonials.css', '.testimonials + .trust .section__head { padding-top: calc(0.7 * clamp(48px, 2.97vw, 57px)); }', ''],
  // No copy of the cards: the ring has holes (empty space slides in).
  noloop: ['testimonials.js', '    track.appendChild(c);', ''],
  // The cards run from page load, on screen or not.
  autostart: ['testimonials.css', '  animation-play-state: paused;     /* testimonials.js', '  animation-play-state: running;     /* testimonials.js'],
  // A mouse over the cards doesn't hold them.
  nohover: ['testimonials.css', '  .testimonials.is-on:hover .tslide { animation-play-state: paused; }\n', ''],
  // Reduce Motion slides like everyone else.
  slidemotion: ['testimonials.css', '  .tslide { animation-name: testimonials-ring-fade;', '  .tslide { animation-name: testimonials-ring;'],
  // Phones: the quote at the computer card's size.
  phonequote: ['testimonials.css', '  .tcard__quote { top: calc(219.9 * var(--u)); font-size: calc(51.64 * var(--u));', '  .tcard__quote { top: calc(219.9 * var(--u)); font-size: calc(46.667 * var(--u));'],
  // Phones: the place line back.
  phoneplace: ['testimonials.css', '  .tcard__place { display: none; }', ''],
  // Phones: the Instagram icon at its computer place, next to the place line.
  phoneig: ['testimonials.css', '  .tcard__ig { left: calc(74.8 * var(--u));', '  .tcard__nothing { left: calc(74.8 * var(--u));'],
  // The phone card on tablets too.
  phonebreak: ['testimonials.css', '@media (max-width: 630px) {', '@media (max-width: 1024px) {'],
  // Jamie's period on computers too (only the mobile card has it).
  period: ['testimonials.css', '.tcard__phone { display: none; }', '.tcard__phone { display: inline; }'],
  // Jamie's period missing on phones.
  noperiod: ['index.html', '<span class="tcard__phone">.</span>', ''],
};
if (NC) {
  if (!MUTATE[NC]) throw new Error(`unknown NC "${NC}"; one of ${Object.keys(MUTATE).join(', ')}`);
  if (!readFileSync(join(ROOT, MUTATE[NC][0]), 'utf8').includes(MUTATE[NC][1])) throw new Error(`NC ${NC}: its text is no longer in ${MUTATE[NC][0]}`);
}

// What each card says (Figma's master cards, line by line), and where each card's Figma copy puts its logo
// (logo: the computer card; phoneLogo: the mobile card 3033:2722; phoneLines: where the mobile card's words differ).
// Obie's figure is the owner's, not Figma's: $74,800 (AFMBP-2768; it was $186,440 in AFMBP-2751, and Figma's $5,600 before that).
const CARDS = [
  { id: 'obie', lines: ['Bolt answered 10 calls last week', 'while I was on jobs. One turned', 'into a project worth $74,800.'],
    bold: [['project worth $74,800', '600']], name: 'Obie & Sons', trade: 'General Contracting', stars: 'assets/reviews/stars-5.svg',
    ig: 'https://www.instagram.com/obieandsons/', label: 'Obie & Sons General Contracting on Instagram', logo: [818.5, 402, 96.58], phoneLogo: [807.62, 391.73, 107.44] },
  { id: 'youngs', lines: ['It’s like a receptionist in my pocket.', 'It sorts real leads from spam and', 'helps me focus.'],
    bold: [['real leads', '600'], ['focus', '700']], name: 'Young’s', trade: 'Plumbing & Services', stars: 'assets/testimonials/stars-5-white.svg',
    ig: 'https://www.instagram.com/youngs_plumbingservices/', label: 'Young’s Plumbing & Services on Instagram', logo: [822.1, 398.4, 95.37], phoneLogo: [812.43, 388.11, 105.04] },
  { id: 'jamie', lines: ['I’m not locked into a contract and', 'Bolt lets me pause my account for', '30 days if work slows down'],
    phoneLines: ['I’m not locked into a contract and', 'Bolt lets me pause my account for', '30 days if work slows down.'],
    bold: [['not locked into a contract', '700']], name: 'Jamie Santiago', trade: 'Electric', stars: 'assets/reviews/stars-5.svg',
    ig: 'https://www.instagram.com/papi_the_electrician/', label: 'Jamie Santiago Electric on Instagram', logo: [836.75, 403.2, 96.58], phoneLogo: [826.48, 392.94, 106.84] },
];
// Where the rest sits, in Figma pixels of the card: the computer card (master cards) and the phone card (3033:2722,
// measured from its outlined glyphs; up to 630px, where the cards take the phone frame's proportions).
const DESK = { quote: { fs: 46.667, lh: 58.333, cy: 252.5, maxW: 776.7 }, stars: [437.5, 359, 105, 21], name: { fs: 28.67, cy: 418.5 }, ig: [352, 452, 26, 26] };
const PHONE = { quote: { fs: 51.64, lh: 64.78, cy: 219.9, maxW: 880 }, stars: [380.07, 353.97, 219.85, 43.97], name: { fs: 31.72, cy: 446.76 }, ig: [74.8, 416.6, 72, 72] };
const HOLD = 6000, SLIDE = 1000, TURN = HOLD + SLIDE, LOOP = 3 * TURN, RING = 6 * TURN;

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
  return { w, h, bpp, px, at: (x, y) => { const o = (y * w + x) * bpp; return [px[o], px[o + 1], px[o + 2]]; } };
}

// The nav logo's 'b': its stem's first column (at least half opaque) in the logo image, as a share of the
// image's width. On a computer the first card starts under it (AFMBP-2748).
const LOGO_FILE = 'assets/logo-wordmark.png';
const LOGO_INK = (() => {
  const { w, h, bpp, px } = decodePng(readFileSync(join(ROOT, LOGO_FILE)));
  if (bpp !== 4) throw new Error(`${LOGO_FILE}: want an RGBA image`);
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (px[(y * w + x) * 4 + 3] >= 128) return x / w;
  throw new Error(`${LOGO_FILE}: no ink`);
})();
// The band's background video (the owner, AFMBP-2756): their Streamable id, muted so it can autoplay (as the hero's).
const BAND_VIDEO = 'https://streamable.com/e/wt9pys?autoplay=1&muted=1&nocontrols=1';
// The trust section's background video (the owner, AFMBP-2758), muted so it can autoplay.
const TRUST_VIDEO = 'https://streamable.com/e/s8ny9j?autoplay=1&muted=1&nocontrols=1';
// The trust cards' words (the owner, AFMBP-2748; the third card's title and text AFMBP-2753; the first two
// titles AFMBP-2755).
const TRUST = {
  titles: ['For growth', 'For busy pros', 'For contractors'],
  marks: [[['growth', 'Permanent Marker', 'uppercase', 'rgb(0, 0, 0)']], [['pros', 'Permanent Marker', 'uppercase', 'rgb(0, 0, 0)']], [['contractors', 'Permanent Marker', 'uppercase', 'rgb(0, 0, 0)']]],
  sierra: 'Sierra is a warm, friendly professional 24/7 receptionist that takes late night calls, speaks over 70 languages (Spanish, Portuguese, etc.), and is always in a good mood.',
  contractors: 'You worked your ass off all day. The last thing you need is to sit behind a computer, listen to voicemails, and put information into an app. Get alerts for real opportunities. Tap for details while you recharge.',
};

const PROFILE = mkdtempSync(join(tmpdir(), 'cdp-2740-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--use-angle=metal', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0, good = 0;
const ok = (c, m) => { if (c) good++; else { bad++; console.log(`  FAIL ${m}`); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const f1 = (v) => (Math.round(v * 10) / 10).toString();

try {
  let t = null;
  for (let i = 0; i < 100 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json()).find((x) => x.type === 'page'); } catch {} if (!t) await sleep(150); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 1; const pending = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { const { res, rej } = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); } });
  const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(`page: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`); return r.result.value; };
  // The viewport as pixels, read in page coordinates.
  const view = async () => { const sy = await ev('scrollY'); const png = Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'); const im = decodePng(png); return { ...im, sy, png, doc: (x, y) => im.at(Math.round(x), Math.round(y - sy)) }; };
  const diffRows = (A, B, y0, y1) => { let n = 0; for (let y = Math.max(0, Math.round(y0)); y < Math.min(A.h, Math.round(y1)); y++) for (let x = 0; x < A.w; x++) { const a = A.at(x, y), b = B.at(x, y); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 60) n++; } return n; };
  const imagesIn = (sel) => ev(`Promise.all([...document.querySelectorAll('${sel}')].map((i) => i.complete && i.naturalWidth ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); })))`);
  const frames = () => ev('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
  await send('Page.enable'); await send('Runtime.enable');

  // Page helpers: the six cards, their animations (one clock: card 1's), where each stands (its own
  // transform: 0 = card 1's place), and the rects of things in Figma pixels of a card.
  const HELPERS = `(() => {
    // AFMBP-2846: the band's scroll-in (tools/reveal-seq-check.mjs tests it) shown and settled here, so the band's layout
    // and the row's motion are measured at rest.
    { const st = document.createElement('style'); st.textContent = '#testimonials .rv, #testimonials .rv-bg, #testimonials .rv-card { opacity: 1 !important; translate: none !important; transition: none !important; }'; document.head.append(st); }
    const sec = document.querySelector('section.testimonials'), track = sec && sec.querySelector('.testimonials__track');
    const slides = () => [...track.children];
    const anims = () => slides().map((s) => s.getAnimations()[0]);
    const anim = () => anims()[0];
    const setT = (t) => anims().forEach((a) => { if (a) a.currentTime = t; });
    const xs = () => slides().map((s) => new DOMMatrixReadOnly(getComputedStyle(s).transform).m41);
    const op = () => +getComputedStyle(slides()[0]).opacity;
    const rect = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height, r: b.right, b: b.bottom + scrollY }; };
    const textRun = (e) => { const g = document.createRange(); g.selectNodeContents(e); const rs = [...g.getClientRects()].filter((q) => q.width > 0);
      return { x: Math.min(...rs.map((q) => q.left)), r: Math.max(...rs.map((q) => q.right)), y: Math.min(...rs.map((q) => q.top)) + scrollY, b: Math.max(...rs.map((q) => q.bottom)) + scrollY }; };
    window.__t = { sec, track, slides, anims, anim, setT, xs, op, rect, textRun };
  })()`;

  // AFMBP-2854: the stroke under "Pros" is Figma's vector (3171:1477), byte for byte.
  const strokeSha = createHash('sha256').update(readFileSync(join(ROOT, 'assets/brush/testimonials-pros.svg'))).digest('hex');
  ok(strokeSha === '68fe83f78d103763fb89a9244229ecefd0715352280796f38557b25fb933a823', `assets/brush/testimonials-pros.svg is Figma's stroke, unchanged (sha256 ${strokeSha.slice(0, 12)}...)`);

  for (const [W, H] of SIZES) {
    const key = `${W}x${H}`;
    const desk = W >= 1025; // a computer: the hero phone hangs below the hero (testimonials.css, styles.css)
    console.log(`${key}`);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 769 });
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?bolt_qa=1&bolt_optout=1` });
    await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 400)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
    // The 3D phone fades in over its first frame once ready; either draws the same phone.
    await ev(`new Promise((r) => { const t0 = performance.now(); (function w() { const p = document.querySelector('.heroPhone'); if ((p && getComputedStyle(p).opacity === '1') || performance.now() - t0 > 6000) r(); else setTimeout(w, 100); })(); })`);
    await ev(HELPERS);

    // ---- the page around the band
    const pg = await ev(`(() => {
      const { sec } = __t;
      const top = [...document.querySelectorAll('section[class]')].filter((s) => !s.parentElement.closest('section') && !s.closest('.demo-backdrop'));
      const names = top.map((s) => String(s.className).split(/\\s+/)[0]);
      const i = top.indexOf(sec);
      const sw = document.documentElement.scrollWidth; sec.style.display = 'none'; const swWithout = document.documentElement.scrollWidth; sec.style.display = '';
      return { names, prev: i > 0 ? names[i - 1] : null, next: names[i + 1] || null, sw, swWithout, cw: document.documentElement.clientWidth,
        zBand: getComputedStyle(sec).zIndex, bandClip: getComputedStyle(sec).clipPath, zHero: getComputedStyle(document.querySelector('.hero')).zIndex,
        zRow: (() => { const e = sec.querySelector('.testimonials__row'); return e ? getComputedStyle(e).zIndex : null; })(),
        zBg: (() => { const e = sec.querySelector('.testimonials__bg'); return e ? getComputedStyle(e).zIndex : null; })(),
        bgBg: (() => { const e = sec.querySelector('.testimonials__bg'); return e ? getComputedStyle(e).backgroundColor : null; })(),
        bandBg: getComputedStyle(sec).backgroundColor, bodyBg: getComputedStyle(document.body).backgroundColor };
    })()`);
    ok(pg.prev === 'hero' && pg.next === 'trust', `${key}: the band sits between the hero and the trust section (sections: ${pg.names.join(', ')})`);
    ok(new Set(pg.names).size === pg.names.length, `${key}: every top-level section has its own name for section views (${pg.names.join(', ')})`);
    ok(pg.sw <= Math.max(pg.cw, pg.swWithout), `${key}: the band makes the page wider (${pg.sw}px with it, ${pg.swWithout}px without, the screen ${pg.cw}px)`);
    ok(pg.zBand === 'auto' && pg.bandClip === 'none' && +pg.zRow > +pg.zHero && pg.zBg !== null && +pg.zBg < +pg.zHero,
      `${key}: the band is no layer of its own (z ${pg.zBand}, clip ${pg.bandClip}): its white and its video (z ${pg.zBg}) lie under the hero, its cards over it (z ${pg.zRow} vs ${pg.zHero}), so the phone's shadow passes under them`);
    ok(pg.bandBg === 'rgb(255, 255, 255)' && pg.bgBg === 'rgba(0, 0, 0, 0)' && pg.bodyBg === 'rgb(255, 255, 255)', `${key}: the band is white #ffffff under its video, which shows it until it plays (AFMBP-2754/2756: band ${pg.bandBg}, video box ${pg.bgBg}; the page ${pg.bodyBg})`);

    // ---- the row and the cards, the row held at its start (the band on screen first: its images load)
    await ev(`scrollTo(0, __t.sec.getBoundingClientRect().top + scrollY - 100)`); await sleep(300);
    await imagesIn('section.testimonials img');
    await ev(`__t.anims().forEach((a) => { if (a) { a.pause(); a.currentTime = 0; } })`); await frames();
    const g = await ev(`(() => {
      const { sec, track, rect, textRun } = __t;
      const slides = [...track.children];
      const real = slides.slice(0, 3).map((li) => {
        const c = li.querySelector('.tcard'), cr = rect(c), u = cr.w / 980, cs = getComputedStyle(c);
        const rel = (e) => { const q = rect(e); return [(q.x - cr.x) / u, (q.y - cr.y) / u, q.w / u, q.h / u]; };
        const run = (e) => { const q = textRun(e); return { cx: ((q.x + q.r) / 2 - cr.x) / u, cy: ((q.y + q.b) / 2 - cr.y) / u, w: (q.r - q.x) / u }; };
        const quote = c.querySelector('.tcard__quote'), p = quote.querySelector('p'), qs = getComputedStyle(quote);
        const lines = []; let cur = []; for (const n of p.childNodes) { if (n.nodeName === 'BR') { lines.push(cur); cur = []; } else cur.push(n); } lines.push(cur);
        const lineRuns = lines.map((ns) => { const g = document.createRange(); g.setStartBefore(ns[0]); g.setEndAfter(ns[ns.length - 1]); const rs = [...g.getClientRects()].filter((q) => q.width > 0);
          const x = Math.min(...rs.map((q) => q.left)), r = Math.max(...rs.map((q) => q.right)), y = Math.min(...rs.map((q) => q.top)) + scrollY, b = Math.max(...rs.map((q) => q.bottom)) + scrollY;
          return { cx: ((x + r) / 2 - cr.x) / u, top: (y - cr.y) / u, bottom: (b - cr.y) / u, w: (r - x) / u }; });
        const name = c.querySelector('.tcard__name'), ig = c.querySelector('.tcard__ig'), place = c.querySelector('.tcard__place');
        const stars = c.querySelector('.tcard__stars'), logo = c.querySelector('.tcard__logo'), photo = c.querySelector('.tcard__photo');
        const before = getComputedStyle(ig, '::before');
        return {
          card: cr, u, radius: parseFloat(cs.borderTopLeftRadius) / u, overlay: getComputedStyle(c, '::after').backgroundColor, hidden: li.getAttribute('aria-hidden'), inert: li.inert,
          photo: { fit: getComputedStyle(photo).objectFit, rect: rel(photo), nat: photo.naturalWidth / photo.naturalHeight, ok: photo.complete && photo.naturalWidth > 0, alt: photo.alt },
          quote: { text: lines.map((ns) => ns.map((n) => (n.nodeType === 1 && getComputedStyle(n).display === 'none' ? '' : n.textContent)).join('')), bold: [...p.querySelectorAll('strong')].map((s) => [s.textContent, getComputedStyle(s).fontWeight]),
            fs: parseFloat(qs.fontSize) / u, lh: parseFloat(qs.lineHeight) / u, color: qs.color, weight: qs.fontWeight, family: qs.fontFamily, lines: lineRuns },
          stars: { rect: rel(stars), src: stars.getAttribute('src'), alt: stars.alt, ok: stars.complete && stars.naturalWidth > 0 },
          name: { text: name.firstChild.textContent.trim(), trade: name.querySelector('.tcard__light').textContent, run: run(name), fs: parseFloat(getComputedStyle(name).fontSize) / u,
            weight: getComputedStyle(name).fontWeight, tradeWeight: getComputedStyle(name.querySelector('.tcard__light')).fontWeight, color: getComputedStyle(name).color },
          ig: { rect: rel(ig), href: ig.getAttribute('href'), label: ig.getAttribute('aria-label'), target: ig.getAttribute('target'), tap: [parseFloat(before.width), parseFloat(before.height)],
            icon: ig.querySelector('img').getAttribute('src'), iconOk: ig.querySelector('img').naturalWidth > 0, hit: (() => { const q = ig.getBoundingClientRect(); const e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); const cx = q.left + q.width / 2, cy = q.top + q.height / 2; return cx < 0 || cx > innerWidth || cy < 0 || cy > innerHeight ? 'off screen' : !!(e && ig.contains(e)); })() },
          place: { text: place.textContent, shown: getComputedStyle(place).display !== 'none', run: getComputedStyle(place).display === 'none' ? null : run(place), fs: parseFloat(getComputedStyle(place).fontSize) / u, stateWeight: getComputedStyle(place.querySelector('.tcard__light')).fontWeight },
          logo: { rect: rel(logo), ok: logo.complete && logo.naturalWidth > 0, src: logo.getAttribute('src') },
        };
      });
      const clones = slides.slice(3).map((li, k) => ({ hidden: li.getAttribute('aria-hidden'), inert: li.inert, same: li.innerHTML.replace(/ tabindex="-1"/g, '').replace(/ rv--in/g, '') === slides[k].innerHTML.replace(/ rv--in/g, ''),
        tabbable: [...li.querySelectorAll('a')].some((a) => a.tabIndex !== -1) }));
      const all = slides.map((li) => rect(li.querySelector('.tcard')));
      const head = document.querySelector('.trust .section__head'), hs = getComputedStyle(head);
      const li = document.querySelector('header.nav .logo img'), lb = li.getBoundingClientRect();
      return { slides: slides.length, real, clones, all, band: rect(sec), hero: rect(document.querySelector('.hero')), headTop: rect(head).y + parseFloat(hs.paddingTop), vw: innerWidth,
        logo: { x: lb.left, w: lb.width, src: li.getAttribute('src') } };
    })()`);
    ok(g.slides === 6, `${key}: ${g.slides} cards in the row, want the 3 cards and their hidden copy (6)`);
    ok(g.clones.length === 3 && g.clones.every((c) => c.hidden === 'true' && !c.inert && c.same && !c.tabbable), `${key}: the copy of the cards is hidden from screen readers and the Tab key, takes taps (not inert), and matches them (${JSON.stringify(g.clones)})`);
    // Whole pixels: the row stands still on whole pixels and the loop closes exactly.
    // AFMBP-2812 (owner, Figma 3033:2722): on phones the gap is 70.28 of a 1632.72 card and the first card is centered.
    const cw = Math.round(Math.max(0.4228 * W, Math.min(560, 0.8878 * W))), gap = W <= 630 ? Math.round(cw * 70.28 / 1632.72) : Math.round(cw * 0.07292), inset = W <= 630 ? Math.round((W - cw) / 2) : Math.round(Math.max(11, 0.009375 * W));
    const c0 = g.all[0];
    ok(near(c0.w, cw, 0.02) && near(c0.h, cw * 536 / 980, 0.5), `${key}: card ${f1(c0.w)}x${f1(c0.h)}, want ${cw}x${f1(cw * 536 / 980)}`);
    // On a computer the first card starts under the left edge of the logo's 'b' (AFMBP-2748), on a whole pixel.
    const bx = g.logo.x + g.logo.w * LOGO_INK;
    if (desk) ok(g.logo.src === LOGO_FILE && near(c0.x, Math.round(c0.x), 0.02) && Math.abs(c0.x - bx) <= 0.5, `${key}: first card at x ${f1(c0.x)}, want the whole pixel nearest the logo's 'b' at x ${bx.toFixed(2)} (${g.logo.src})`);
    else ok(near(c0.x, inset, 0.02), `${key}: first card at x ${f1(c0.x)}, want ${inset}`);
    // At the ring's start the six cards stand at places 0 to 4 (cards 1-3, then the copies of 1 and 2) and the
    // copy of card 3 at -1, just gone at the left (AFMBP-2754).
    ok(g.all.length === 6 && g.all.every((c, k) => near(c.x, c0.x + [0, 1, 2, 3, 4, -1][k] * (cw + gap), 0.05) && near(c.y, c0.y, 0.5)), `${key}: cards ${gap}px apart in one row on whole pixels, the copy of card 3 at -1, the peek at the left on a computer and on phones (x ${g.all.map((c) => f1(c.x)).join(', ')})`);
    if (W === 1920) ok(near(c0.w, 812, 1) && near(c0.h, 444, 1) && [233, 1104, 1975].every((x, k) => near(g.all[k].x, x, 1.5)), `${key}: Figma's 812x444 cards, the first under the logo's 'b', at x 233 / 1104 / 1975 (have ${g.all.slice(0, 3).map((c) => f1(c.x)).join(' / ')})`);
    if (W === 390) ok(near(c0.w, 346, 1) && near(c0.h, 189, 1) && near(g.all[0].x, 22, 0.5) && near(g.all[1].x, 383, 0.5) && near(g.all[5].x, -339, 0.5), `${key}: the phone frame's 346x189 cards, card 1 centered at x 22 with 15px gaps: card 2 at 383, the peek at -339 (7px in view each side; AFMBP-2812) (have ${f1(g.all[0].x)} / ${f1(g.all[1].x)})`);
    // The owner's bottom margin (AFMBP-2765): as much band under the cards as above them (142px on a computer,
    // 11px on tablets and phones), so they sit centered top to bottom.
    // AFMBP-2774/2854: on tablets and phones that space grows by the band title's room: 108 of the title's units (its 41 +
    // Figma's 67 under it), on a whole pixel; on phones the band starts 32px under the hero (AFMBP-2806; 11px on tablets).
    // The title's unit: 1 px of the band frame (the card's width / 811.79); AFMBP-2855: on phones as large as fits on one
    // line from the nav logo's 'b' to the nav's padding at the right (the line is 536 units), at most 28px type (28 / 40).
    const navPad = Math.min(80, Math.max(20, 0.05 * W));
    const tu = cw / 811.79, phone = W <= 630, // AFMBP-2904 (owner, 12-19): on computers the title is the trust heading's size; "Pros" is Figma's 54 of the
      // title's 40, at most the size of the trust switcher's words: 55.2 of its image's 640px (all of them), at the size the
      // page draws that image.
      tt = phone ? Math.min(28 / 40, (W - 2 * navPad - 36 * 23 / 357) / 536) : W > 1024 ? Math.max(28, Math.min(0.031 * W, 40)) / 40 : tu,
      swFs = 55.2 * await ev(`(() => { const im = document.querySelector('.trust__heading .switcher-video'); return getComputedStyle(im).objectFit === 'cover' ? Math.max(im.offsetWidth / 640, im.offsetHeight / 360) : im.offsetWidth / 640; })()`),
      pf = Math.min(54 * tt, (phone ? Math.min(420, (W - 2 * navPad - 8) * 640 / 453) : Math.max(350, Math.min(0.34 * W, 540))) * 0.0855), pk = pf / tt / 54, tr = 108 * tt;
    const spaceAbove = c0.y - g.band.y, spaceBelow = g.band.y + g.band.h - (c0.y + c0.h), wantPad = desk ? 142 : Math.round((phone ? 32 : 11) + tr);
    // AFMBP-2814 (owner): on phones the space under the cards is half the space above them (it was the same, AFMBP-2765).
    const wantPadB = phone ? Math.round(wantPad / 2) : wantPad;
    ok(near(spaceAbove, wantPad, 0.5) && near(spaceBelow, wantPadB, 0.5), `${key}: ${f1(spaceAbove)}px of band above the cards and ${f1(spaceBelow)}px under them, want ${wantPad} above and ${wantPadB} under (${phone ? 'AFMBP-2814: half on phones' : 'the same: centered, AFMBP-2765'}${desk ? '' : `; ${phone ? '32 (AFMBP-2806)' : '11'} + the title's room, AFMBP-2774`})`);
    // AFMBP-2829 (owner, 12-11): 30% less space over the trust title: 70% of clamp(48px, 2.97vw, 57px).
    const want = 0.7 * Math.min(57, Math.max(48, 0.0297 * W)), bandEnd = g.band.y + g.band.h;
    ok(near(g.headTop - bandEnd, want, 1.5), `${key}: trust heading ${f1(g.headTop - bandEnd)}px under the band, want ${f1(want)}`);
    // ---- the band's title (AFMBP-2774, Figma 3057:1015) and the trust heading's "Pros" (AFMBP-2775)
    const bt = await ev(`(() => {
      const { sec, rect } = __t, ti = sec.querySelector(':scope > .testimonials__title'), pr = ti && ti.querySelector('.testimonials__pros');
      const th = [...document.querySelectorAll('.trust__heading .th-word')].pop();
      const tsub = document.querySelector('.trust .section__sub'), trustSub = tsub && tsub.textContent;
      if (!ti) return { trust: th && th.textContent, trustSub };
      const cs = getComputedStyle(ti), ps = pr && getComputedStyle(pr), bs = pr && getComputedStyle(pr, '::after');
      const g = document.createRange(); g.selectNodeContents(ti); const rs = [...g.getClientRects()].filter((q) => q.width > 0);
      return { tag: ti.tagName, id: ti.id, label: sec.getAttribute('aria-labelledby'), aria: sec.getAttribute('aria-label'), text: ti.textContent,
        pros: ps && { text: pr.textContent, family: ps.fontFamily.split(',')[0].replace(/["']/g, '').trim(), fs: parseFloat(ps.fontSize), fw: ps.fontWeight, color: ps.color, tt: ps.textTransform, ls: parseFloat(ps.letterSpacing), n: ti.querySelectorAll('span').length },
        stroke: bs && { content: bs.content, img: (bs.backgroundImage.match(/[^/]+\.svg/) || [null])[0], w: parseFloat(bs.width), h: parseFloat(bs.height), pe: bs.pointerEvents, tilt: bs.transform === 'none' ? 0 : (() => { const m = new DOMMatrix(bs.transform); return Math.atan2(m.b, m.a) * 180 / Math.PI; })() },
        box: rect(ti), lines: rs.map((q) => (q.top + q.bottom) / 2).sort((a, b) => a - b).reduce((n, t, i, a) => n + (i && t - a[i - 1] > 14 ? 1 : 0), 1), z: cs.zIndex, pos: cs.position, ws: cs.whiteSpace,
        fs: parseFloat(cs.fontSize), lh: parseFloat(cs.lineHeight), fw: cs.fontWeight, ls: parseFloat(cs.letterSpacing), pt: parseFloat(cs.paddingTop), color: cs.color, family: cs.fontFamily,
        trust: th && th.textContent, trustSub };
    })()`);
    ok(bt.trust === 'Pros trust Bolt', `${key}: the trust heading ends "${bt.trust}", want "Pros trust Bolt" (the owner capitalized "Pros", AFMBP-2775)`);
    ok(bt.trustSub === TRUST_LINE, `${key}: the trust line reads ${JSON.stringify(bt.trustSub)}, want the owner's ${JSON.stringify(TRUST_LINE)} (AFMBP-2790)`);
    ok(bt.tag === 'H2' && bt.id === 'testimonials-title' && bt.label === 'testimonials-title' && bt.aria === null && bt.text === 'What the Pros are saying...' && bt.pros && bt.pros.text === 'Pros' && bt.pros.n === 1,
      `${key}: the band's title ${JSON.stringify({ tag: bt.tag, id: bt.id, label: bt.label, aria: bt.aria, text: bt.text, pros: bt.pros && bt.pros.text })}, want the section's h2 (its label) "What the Pros are saying..." with "Pros" its marker word (AFMBP-2854)`);
    if (bt.tag) {
      ok(/^Inter\b/.test(bt.family) && bt.fw === '500' && near(bt.fs, 40 * tt, 0.05) && near(bt.lh, 33.8 * tt, 0.05) && near(bt.ls, -0.5 * tt, 0.02) && bt.color === 'rgb(24, 10, 83)',
        `${key}: title type Inter ${bt.fw} ${f1(bt.fs)}/${f1(bt.lh)}px, letter-spacing ${bt.ls.toFixed(2)}, ${bt.color}; want Figma's Inter 500 40/33.8 -0.5 navy at ${tt.toFixed(3)}${phone ? ' (AFMBP-2855: as large as fits on one line, at most 28px)' : ''}`);
      const P = bt.pros, K = bt.stroke;
      ok(P && P.family === 'Permanent Marker' && P.fw === '400' && near(P.fs, pf, 0.06) && P.fs <= swFs && P.color === 'rgb(0, 0, 0)' && P.tt === 'none' && near(P.ls, -0.5 * tt, 0.02),
        `${key}: "Pros" ${JSON.stringify(P)}, want Permanent Marker ${f1(pf)}px, no larger than the trust switcher's words (${f1(swFs)}px), black, in its own letters`);
      const trFs = await ev(`parseFloat(getComputedStyle(document.querySelector('.trust__heading')).fontSize)`);
      ok(W > 1024 ? near(bt.fs, trFs, 0.05) : bt.fs <= trFs + 0.05, `${key}: the title ${f1(bt.fs)}px beside the trust heading's ${f1(trFs)}px, want ${W > 1024 ? 'the same' : 'no larger'} (AFMBP-2904)`);
      ok(K && K.content === '""' && K.img === 'testimonials-pros.svg' && K.pe === 'none' && near(K.w, 134.575 * tt * pk, 0.5) && near(K.h, 26.012 * tt * pk, 0.3) && near(K.tilt, -4.94, 0.02),
        `${key}: the stroke under "Pros" ${JSON.stringify(K && { img: K.img, w: f1(K.w), h: f1(K.h), tilt: K.tilt.toFixed(2) })}, want Figma's vector, ${f1(134.575 * tt * pk)}x${f1(26.012 * tt * pk)}, tilted -4.94deg`);
      // AFMBP-2803: on tablets and phones too the title's box starts under the nav logo's 'b' (on a computer the cards do).
      ok(near(bt.box.x, desk ? c0.x : bx, 0.5) && near(bt.box.y, c0.y - tr, 0.5) && near(bt.box.h, 41 * tt, 0.5) && near(bt.pt, 11.4 * tt, 0.05) && bt.ws === 'nowrap' && bt.lines === 1 && bt.box.x + bt.box.w <= W - 11 && bt.z === '3' && bt.pos === 'absolute',
        `${key}: the title's box at (${f1(bt.box.x)}, ${f1(bt.box.y)}), ${f1(bt.box.w)}x${f1(bt.box.h)}, ${bt.lines} line(s), z ${bt.z}; want ${desk ? `at the cards' left edge ${f1(c0.x)}` : `under the nav logo's 'b' at ${f1(bx)}`}, ${f1(tr)}px above them (108 of its units), one line, on screen, over the video`);
      // Its ink, drawn alone (the cards, the band's video, the hero phone, the header hidden), against Figma's: the letters
      // without the stroke, then the stroke without the letters.
      const only = async (css) => { await ev(`(() => { const s = document.getElementById('__ink') || document.head.appendChild(Object.assign(document.createElement('style'), { id: '__ink' })); s.textContent = '.testimonials__row, .testimonials__bg, header, .floating-cta, .hero__media img, .heroPhone { visibility: hidden !important; } ' + ${JSON.stringify(css)}; })()`); await frames(); await sleep(120); return view(); };
      await ev(`scrollTo(0, ${Math.max(0, Math.floor(bt.box.y - 120))})`);
      const inkIn = (im, hit) => { let q = null; const px = []; for (let y = Math.max(Math.floor(bt.box.y - 30 * tt), im.sy); y < Math.min(Math.floor(c0.y - 2), im.sy + im.h); y++) for (let x = Math.max(0, Math.floor(bt.box.x - 12)); x < Math.min(W, Math.ceil(bt.box.x + 800 * tt)); x++) { if (hit(im.doc(x, y))) { px.push([x, y]); q = q ? [Math.min(q[0], x), Math.min(q[1], y), Math.max(q[2], x), Math.max(q[3], y)] : [x, y, x, y]; } } return { q, px }; };
      const letters = inkIn(await only('.testimonials__pros::after { visibility: hidden !important; }'), ([a, b, c]) => 765 - a - b - c >= 200), ink = letters.q;
      const stroke = inkIn(await only('.testimonials__title { color: transparent !important; } .testimonials__pros { color: transparent !important; }'), ([a, b, c]) => 765 - a - b - c >= 150);
      await ev(`document.getElementById('__ink').remove()`);
      // Figma's, in its px from the title's left and the first card's top: the letters (W's left, the P's top, the last dot, the
      // descenders of "saying") and the stroke.
      // AFMBP-2904: "Pros" and its stroke at pk of Figma's 54, from the same baseline (66.1 above the cards) and start (180.2).
      const FIG_INK = [1, Math.min(-95, -66.1 - 38.9 * pk), 531 - 122.6 * (1 - pk), -59], FIG_STROKE = [180.2 - 10.2 * pk, -66.1 + 4.1 * pk, 180.2 + 122.8 * pk, -66.1 + 32.1 * pk], rel = (q) => q && [(q[0] - bt.box.x) / tt, (q[1] - c0.y) / tt, (q[2] - bt.box.x) / tt, (q[3] - c0.y) / tt];
      const fu = rel(ink), su = rel(stroke.q), tol = Math.max(2.5, 1.6 / tt), tolR = Math.max(5, 2 / tt), tolS = Math.max(3.5, 2 / tt);   // (the stroke's dry ends thin out below a pixel at phone sizes)
      ok(fu && near(fu[0], FIG_INK[0], tol) && near(fu[1], FIG_INK[1], tol) && near(fu[2], FIG_INK[2], tolR) && near(fu[3], FIG_INK[3], tol),
        `${key}: the title's ink at [${fu ? fu.map(f1).join(', ') : 'none'}] of its units from the title's left and the first card's top, want Figma's [${FIG_INK.map(f1).join(', ')}] within ${f1(tol)} (right edge ${f1(tolR)})`);
      const yl = stroke.px.length ? stroke.px[Math.floor(stroke.px.length / 2)] : null;
      ok(su && near(su[0], FIG_STROKE[0], tolS) && near(su[1], FIG_STROKE[1], tolS) && near(su[2], FIG_STROKE[2], tolR) && near(su[3], FIG_STROKE[3], tolS),
        `${key}: the stroke's ink at [${su ? su.map(f1).join(', ') : 'none'}], want Figma's [${FIG_STROKE.map(f1).join(', ')}] within ${f1(tolS)} (${yl ? 'drawn' : 'not drawn'})`);
      // AFMBP-2855: on phones the whole line on screen, up to the nav's padding at the right.
      if (phone) ok(ink && ink[2] <= W - navPad + 1 && ink[2] >= Math.min(W - navPad, bx + 533 * 0.7) - 6, `${key}: the one-line title ends at x ${ink ? ink[2] : '-'}, inside the nav's padding (${f1(W - navPad)}) and as large as fits`);
      // AFMBP-2803 (owner): the title's ink starts where the nav logo's 'b' does, on phones and tablets as on a computer.
      ok(ink && Math.abs(ink[0] - bx) <= 1.5, `${key}: the title's ink starts at x ${ink ? ink[0] : '-'}, want the nav logo's 'b' at ${bx.toFixed(2)} (within 1.5px)`);
      if (ink) { const t2 = stroke.q || ink; bt.ink = [Math.min(ink[0], t2[0]), Math.min(ink[1], t2[1]), Math.max(ink[2], t2[2]), Math.max(ink[3], t2[3])]; bt.inkPx = letters.px; }
    }
    // ---- the hero (AFMBP-2904, the owner, 12-19, Figma 3036:2988): on computers its title, line and button start on the nav
    // logo's 'b' too, and its phone keeps its place (its right edge where the 1280px column's was).
    if (W > 1024) {
      const he = await ev(`(() => { const x = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.right]; }; return { title: x('.hero__title'), never: document.querySelector('.hero__never').offsetLeft + document.querySelector('.hero__never').offsetParent.getBoundingClientRect().left, line: x('.hero__lead'), button: x('.hero__copy .btn'), phone: x('.hero__media'), vw: document.documentElement.clientWidth }; })()`);
      ok(['title', 'line', 'button'].every((k) => near(he[k][0], bx, 0.6)) && near(he.never, bx, 1.1), `${key}: the hero's title, line and button start at x ${f1(he.title[0])}, ${f1(he.line[0])}, ${f1(he.button[0])} (NEVER's box ${f1(he.never)}), want the nav logo's 'b' at ${f1(bx)}`);
      const wantR = he.vw / 2 + Math.min(1280, he.vw) / 2 - navPad;
      ok(near(he.phone[1], wantR, 0.6), `${key}: the hero phone's column ends at x ${f1(he.phone[1])}, want ${f1(wantR)} (the 1280px column's right edge, as before)`);
    }
    // ---- the title's legibility protector (AFMBP-2789, the owner): a see-through white rounded rectangle in the video's
    // layer, on the title's place, so the wave of pixels never runs through its letters at full strength: one shape,
    // blurred whole, so its white fades out on all four sides with no line where the fade starts. Its solid part (14 of the
    // title's units inside its edge) covers the title's ink, its stroke too, with a margin; it's gone 14 outside its edge,
    // before the cards; white 0.6, which keeps the navy letters (and the black ones) 7:1 over the wave's darkest pixel; it
    // never shows on white; the hero (its phone and the phone's shadow), the title and the cards draw over it. AFMBP-2854:
    // resized to "What the Pros are saying...": 578x111 from 23 left of the title's box and 17 above it.
    if (bt.ink) {
      const pr = await ev(`(() => {
        const { sec } = __t, bg = sec.querySelector('.testimonials__bg'), ti = sec.querySelector('.testimonials__title');
        if (!bg || !ti) return null;
        const ps = getComputedStyle(bg, '::after'), b = bg.getBoundingClientRect();
        return { content: ps.content, pos: ps.position, pe: ps.pointerEvents, color: ps.backgroundColor, filter: ps.filter, shadow: ps.boxShadow,
          radii: [ps.borderTopLeftRadius, ps.borderTopRightRadius, ps.borderBottomRightRadius, ps.borderBottomLeftRadius].map(parseFloat),
          x: b.left + parseFloat(ps.left), y: b.top + scrollY + parseFloat(ps.top), w: parseFloat(ps.width), h: parseFloat(ps.height), bandY: b.top + scrollY,
          zBg: getComputedStyle(bg).zIndex, zTitle: getComputedStyle(ti).zIndex, zHero: getComputedStyle(document.querySelector('.hero')).zIndex };
      })()`);
      const bl = pr && /^blur\(([\d.]+)px\)$/.exec(pr.filter);
      ok(pr && pr.content === '""' && pr.pos === 'absolute' && pr.pe === 'none' && pr.color === 'rgba(255, 255, 255, 0.6)' && bl && near(+bl[1], 7 * tt, 0.05) && pr.shadow === 'none' && pr.radii.length === 4 && pr.radii.every((r) => near(r, 26 * tt, 0.05)),
        `${key}: the title's protector ${JSON.stringify(pr && { content: pr.content, pos: pr.pos, pe: pr.pe, color: pr.color, filter: pr.filter, shadow: pr.shadow, radii: pr.radii.map(f1) })}, want white 0.6 with corners of ${f1(26 * tt)}px, blurred ${f1(7 * tt)}px (26 and 7 title units), one shape (no shadow), no taps (AFMBP-2789)`);
      if (pr && pr.w > 0) {
        const ink = bt.ink, A = 153; // white 0.6 over black
        const co = { x: pr.x + 14 * tt, y: pr.y + 14 * tt, w: pr.w - 28 * tt, h: pr.h - 28 * tt }; // its solid part, 14 inside its edge
        ok(near(pr.x, bt.box.x - 23 * tt, 0.5) && near(pr.y, bt.box.y - 17 * tt, 0.5) && near(pr.w, 578 * tt, 0.5) && near(pr.h, 111 * tt, 0.5)
          && co.x <= ink[0] - 5 * tt && co.x + co.w >= ink[2] + 1 + 5 * tt && co.y <= ink[1] - 3 * tt && co.y + co.h >= ink[3] + 1 + 3 * tt,
          `${key}: the protector drawn at (${f1(pr.x)}, ${f1(pr.y)}), ${f1(pr.w)}x${f1(pr.h)}; its solid part past the title's ink (x ${ink[0]}-${ink[2]}, y ${ink[1]}-${ink[3]}) by ${f1((ink[0] - co.x) / tt)} / ${f1((co.x + co.w - ink[2] - 1) / tt)} title units left / right, ${f1((ink[1] - co.y) / tt)} / ${f1((co.y + co.h - ink[3] - 1) / tt)} above / under; want it drawn 578x111 of the title's units from 23 left of the title's box and 17 above it, its solid part (14 inside) at least 5 past the ink each side and 3 above and under`);
        ok(pr.zBg === '1' && +pr.zHero > +pr.zBg && +pr.zTitle > +pr.zHero && +pg.zRow > +pr.zHero,
          `${key}: the protector lies in the video's layer (z ${pr.zBg}): under the hero (z ${pr.zHero}: the phone and its shadow draw over it), the title (z ${pr.zTitle}) and the cards (z ${pg.zRow})`);
        // Drawn alone (the video, the title, the cards, the header and the hero phone hidden) over a paint of the video's box.
        const paint = async (fill) => {
          await ev(`(() => { const s = document.getElementById('__prot') || document.head.appendChild(Object.assign(document.createElement('style'), { id: '__prot' }));
            s.textContent = '.testimonials__vidframe, .testimonials__title, .testimonials__row, header, .floating-cta, .hero__media img, .heroPhone { visibility: hidden !important; } .testimonials__bg { background: ${fill} !important; }'; })()`);
          await ev(`scrollTo(0, ${Math.max(0, Math.floor(pr.y - 40))})`); await frames(); await sleep(120);
          return view();
        };
        const inBand = (y, k) => y >= pr.bandY && y < c0.y && y >= k.sy && y < k.sy + k.h;
        // Over black: white 0.6 (153, within 3) under every pixel of the title's letters: the wave behind them at 40%.
        const k = await paint('#000');
        let off = 0, n = 0, lo = 255, hi = 0;
        for (const [x, y] of bt.inkPx) { if (!inBand(y, k)) continue; const p = k.doc(x, y); n++; lo = Math.min(lo, ...p); hi = Math.max(hi, ...p); if (p.some((c) => Math.abs(c - A) > 3)) off++; }
        ok(n > 0 && off === 0, `${key}: over black the protector is ${lo}-${hi} under the title's letters (${off} of ${n} of their pixels off), want ${A} (white 0.6) under every one`);
        // From the solid part's edges outwards, through its middle: the white fades out on all four sides, never rising and
        // with no step (at most 1.6x the steepest step of a 7 title units blur: no line where the fade starts), from full
        // (95%) at the edge to nothing (at most 5 of 255) 28 title units out, its 90%-to-10% fall 8-28 title units wide;
        // inside the band, before the cards (the page's edge and the band's top may cut it: the hero's white lies past the top).
        const steep = A * 0.3989 / (7 * tt), maxStep = 1.6 * steep + 4, L = 28 * tt + 2;
        const xm = Math.round(co.x + co.w / 2), ym = Math.round(co.y + co.h / 2);
        const sides = [['left', Math.ceil(co.x), ym, -1, 0], ['right', Math.floor(co.x + co.w) - 1, ym, 1, 0], ['above', xm, Math.ceil(co.y), 0, -1], ['under', xm, Math.floor(co.y + co.h) - 1, 0, 1]];
        const prof = sides.map(([side, sx, sy, dx, dy]) => {
          const vals = []; let cut = '';
          for (let i = 0; ; i++) {
            const x = sx + dx * i, y = sy + dy * i;
            if (x < 0 || x >= W) { cut = 'the page edge'; break; }
            if (y < pr.bandY) { cut = "the band's top"; break; }
            if (y >= c0.y) { cut = 'the cards'; break; }
            if (y < k.sy || y >= k.sy + k.h) { cut = 'the screen'; break; }
            vals.push(k.doc(x, y)[0]); if (i - 1 >= L) break;
          }
          let rise = 0, drop = 0; for (let i = 1; i < vals.length; i++) { rise = Math.max(rise, vals[i] - vals[i - 1]); drop = Math.max(drop, vals[i - 1] - vals[i]); }
          const at90 = vals.findIndex((v) => v <= 0.9 * A), at10 = vals.findIndex((v) => v <= 0.1 * A), width = at90 >= 0 && at10 >= 0 ? (at10 - at90) / tt : null;
          const reached = vals.length - 2 >= L, endV = vals[vals.length - 1];
          const good = vals.length > 1 && vals[0] >= 0.95 * A && rise <= 2 && drop <= maxStep && (width === null || (width >= 8 && width <= 28))
            && (reached ? endV <= 5 : cut === 'the cards' ? endV <= 5 : cut === 'the page edge' || cut === "the band's top");
          return { side, good, first: vals[0], rise, drop: Math.round(drop), width: width === null ? null : f1(width), end: endV, out: f1((vals.length - 2) / tt), cut: reached ? '' : cut };
        });
        ok(prof.every((q) => q.good), `${key}: the protector's fade, solid part outwards, ${prof.map((q) => `${q.side} ${q.first}→${q.end} over ${q.out} title units${q.cut ? ` (to ${q.cut})` : ''}, steepest step ${q.drop}, rising ${q.rise}, 90-10% ${q.width ?? '-'}${q.good ? '' : ' ✗'}`).join('; ')}; want from at least ${Math.ceil(0.95 * A)} to at most 5 by 28 title units out (or the page edge or the band's top), never rising, no step over ${Math.round(maxStep)}, the fall 8-28 title units`);
        // Rounded: diagonally 14 title units out from each corner of the solid part the white is under 15% (a square corner keeps ~25%).
        const cv = [[co.x, co.y, -1, -1], [co.x + co.w, co.y, 1, -1], [co.x + co.w, co.y + co.h, 1, 1], [co.x, co.y + co.h, -1, 1]]
          .map(([cx, cy, sx, sy]) => { const x = Math.round(cx + sx * 14 * tt), y = Math.round(cy + sy * 14 * tt); return x >= 0 && x < W && inBand(y, k) ? k.doc(x, y)[0] : null; });
        ok(cv.some((c) => c !== null) && cv.every((c) => c === null || c <= 0.15 * A),
          `${key}: diagonally 14 title units out from the solid part's corners the white is ${cv.map((c) => c === null ? 'off the band' : c).join(' / ')} of 255, want under ${Math.round(0.15 * A)} (rounded; a square corner keeps ~${Math.round(0.25 * A)})`);
        // Legibility: over the wave's darkest pixel behind the title (rgb(35, 33, 48), the darkest seen in the video) the
        // protector's white leaves the title's navy at least 7:1 (WCAG's top grade; the marker words' black went with them, AFMBP-2830).
        const dk = await paint('rgb(35, 33, 48)'), pc = dk.doc(xm, ym);
        const lum = (c) => { const l = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
        const cr = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
        const cNavy = cr(pc, [24, 10, 83]);
        ok(cNavy >= 7, `${key}: over the wave's darkest pixel (35, 33, 48) the protector makes it rgb(${pc.join(', ')}): the title's navy at ${cNavy.toFixed(2)}:1, want at least 7:1`);
        // On the band's white (the video not playing yet) it doesn't show: white over white.
        const wv = await paint('transparent');
        let notWhite = 0, m = 0;
        for (let y = Math.floor(co.y - 30 * tt); y < Math.ceil(co.y + co.h + 30 * tt); y++) for (let x = Math.max(0, Math.floor(co.x - 30 * tt)); x < Math.min(W, Math.ceil(co.x + co.w + 30 * tt)); x++) {
          if (!inBand(y, wv)) continue; m++; if (wv.doc(x, y).some((c) => c < 254)) notWhite++;
        }
        ok(m > 0 && notWhite === 0, `${key}: on the band's white (no video) the protector doesn't show: ${notWhite} of ${m} pixels around the title not white`);
        await ev(`document.getElementById('__prot').remove()`); await frames();
      }
    }
    // ---- the band's background video (AFMBP-2756): Streamable wt9pys, cropped to the band, whose height doesn't change
    const vd = await ev(`(() => {
      const { sec } = __t, bg = sec.querySelector('.testimonials__bg'), f = bg && bg.querySelector('iframe');
      if (!bg || !f) return null;
      const r = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; };
      return { first: sec.firstElementChild === bg, hidden: bg.getAttribute('aria-hidden'), frames: bg.querySelectorAll('iframe').length, media: sec.querySelectorAll('iframe, video').length, src: f.getAttribute('src'),
        cls: f.className, tab: f.getAttribute('tabindex'), title: f.getAttribute('title'), allow: f.getAttribute('allow'), loading: f.getAttribute('loading'),
        pe: getComputedStyle(f).pointerEvents, band: r(sec), bg: r(bg), f: r(f), pad: parseFloat(getComputedStyle(sec).paddingTop), padB: parseFloat(getComputedStyle(sec).paddingBottom) };
    })()`);
    ok(vd && vd.first && vd.hidden === 'true' && vd.frames === 1 && vd.media === 1 && vd.src === BAND_VIDEO && vd.cls === 'testimonials__vidframe' && vd.tab === '-1' && vd.title === '' && /\bautoplay\b/.test(vd.allow) && vd.loading === 'lazy' && vd.pe === 'none',
      `${key}: the band's background video ${JSON.stringify(vd && { first: vd.first, hidden: vd.hidden, frames: vd.frames, media: vd.media, src: vd.src, tab: vd.tab, title: vd.title, allow: vd.allow, loading: vd.loading, pe: vd.pe })}, want ${BAND_VIDEO}, first in the band and its only video, decorative (aria-hidden, tabindex -1, empty title, no pointer events), lazy`);
    if (vd) {
      const same = (a, b) => ['x', 'y', 'w', 'h'].every((k) => near(a[k], b[k], 0.5));
      ok(same(vd.bg, vd.band) && near(vd.pad, wantPad, 0.01) && near(vd.padB, phone ? Math.round(vd.pad / 2) : vd.pad, 0.01) && near(vd.band.h, vd.pad + c0.h + vd.padB, 0.5),
        `${key}: the video's box is the band's (${f1(vd.bg.w)}x${f1(vd.bg.h)} at y ${f1(vd.bg.y)}, the band ${f1(vd.band.w)}x${f1(vd.band.h)} at y ${f1(vd.band.y)}): its top space ${f1(vd.pad)}px + the cards ${f1(c0.h)}px + ${phone ? 'half of it' : 'the same'} under them (${f1(vd.padB)}px, ${phone ? 'AFMBP-2814' : 'AFMBP-2765'})`);
      // Centered on the band, whose middle is the cards' middle (AFMBP-2765; the owner's place for the band's video
      // since AFMBP-2749), and at least 1px past each edge (an exact fit can leave a white hairline in iPhone Safari).
      const mid = vd.band.y + vd.band.h / 2, cmid = c0.y + c0.h / 2;
      ok(near(vd.f.w / vd.f.h, 16 / 9, 0.01) && vd.f.x <= vd.band.x - 0.75 && vd.f.x + vd.f.w >= vd.band.x + vd.band.w + 0.75 && vd.f.y <= vd.band.y - 0.75 && vd.f.y + vd.f.h >= vd.band.y + vd.band.h + 0.75
        && near(vd.f.x + vd.f.w / 2, vd.band.x + vd.band.w / 2, 0.5) && near(vd.f.y + vd.f.h / 2, mid, 0.5) && (phone || near(cmid, mid, 0.5)),
        `${key}: the 16:9 video (${f1(vd.f.w)}x${f1(vd.f.h)}) covers the band (${f1(vd.band.w)}x${f1(vd.band.h)}), at least 1px past each edge, its middle at y ${f1(vd.f.y + vd.f.h / 2)} on the band's ${f1(mid)} and the cards' ${f1(cmid)}: ${f1(vd.band.y - vd.f.y)}px cropped above the band, ${f1(vd.f.y + vd.f.h - vd.band.y - vd.band.h)}px below, ${f1(vd.band.x - vd.f.x)}px at each side`);
      // AFMBP-2770 (owner): on phones (up to 630px) zoomed in, 250% since AFMBP-2787 (500% before): 2.5x the 16:9
      // frame that covers the band (at least the band's size + 2px each way), around the band's middle (above); 1x on
      // computers and tablets.
      const zoom = W <= 630 ? 2.5 : 1, coverW = Math.max(vd.band.w + 2, (vd.band.h + 2) * 16 / 9);
      ok(near(vd.f.w, zoom * coverW, 1) && near(vd.f.h, zoom * coverW * 9 / 16, 1),
        `${key}: the video drawn ${(vd.f.w / coverW).toFixed(2)}x the size that covers the band (${f1(vd.f.w)}x${f1(vd.f.h)}; covering it: ${f1(coverW)}x${f1(coverW * 9 / 16)}), want ${zoom}x (AFMBP-2787: 250% on phones, up to 630px)`);
    }
    // The trust cards (AFMBP-2748). They slide in as they reach the screen (reveal.js): the row from offsets, the
    // text's place within its own card (which moves with it).
    const tc = await ev(`(() => {
      const cards = [...document.querySelectorAll('.trust .card')];
      return { font: [...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'Permanent Marker' && f.status === 'loaded'),
        side: cards.length === 3 && new Set(cards.map((c) => c.offsetTop)).size === 1,
        cards: cards.map((c) => { const t = c.querySelector('.card__title'), b = c.querySelector('.card__body');
          const tr = t.getBoundingClientRect(), cr = c.getBoundingClientRect();
          return { title: t.textContent, body: b.textContent, textTop: b.getBoundingClientRect().top - cr.top, titleTop: tr.top - cr.top, under: b.getBoundingClientRect().top - tr.bottom,
            // Lines: the title's height over its own line height (a line holding the larger marker word is a little taller, never 1.5 lines).
            lines: Math.round(tr.height / parseFloat(getComputedStyle(t).lineHeight)),
            marks: [...t.querySelectorAll('.marker')].filter((s) => s.textContent).map((s) => { const cs = getComputedStyle(s); return [s.textContent, cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), cs.textTransform, cs.color]; }) }; }) };
    })()`);
    ok(JSON.stringify(tc.cards.map((c) => c.title)) === JSON.stringify(TRUST.titles) && JSON.stringify(tc.cards.map((c) => c.marks)) === JSON.stringify(TRUST.marks) && tc.font,
      `${key}: trust card titles ${JSON.stringify(tc.cards.map((c) => c.title))}, marker words ${JSON.stringify(tc.cards.map((c) => c.marks))}, Permanent Marker loaded: ${tc.font}; want ${JSON.stringify(TRUST.titles)} with ${JSON.stringify(TRUST.marks)}`);
    ok(tc.cards[1] && tc.cards[1].body === TRUST.sierra, `${key}: the Sierra card reads "${tc.cards[1] && tc.cards[1].body}"`);
    ok(tc.cards[2] && tc.cards[2].body === TRUST.contractors, `${key}: the third card reads "${tc.cards[2] && tc.cards[2].body}"`);
    // ---- the trust section's background video (AFMBP-2758): s8ny9j in place of the photo, taking no space
    const tv = await ev(`(() => {
      const s = document.querySelector('section.trust'), bg = s && s.querySelector(':scope > .trust__bg'), f = bg && bg.querySelector('iframe');
      if (!bg || !f) return null;
      const r = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; };
      const h1 = s.getBoundingClientRect().height; bg.style.display = 'none'; const h0 = s.getBoundingClientRect().height; bg.style.display = '';
      return { first: s.firstElementChild === bg, hidden: bg.getAttribute('aria-hidden'), media: s.querySelectorAll('iframe, video').length, src: f.getAttribute('src'),
        cls: f.className, tab: f.getAttribute('tabindex'), title: f.getAttribute('title'), allow: f.getAttribute('allow'), loading: f.getAttribute('loading'),
        pe: getComputedStyle(f).pointerEvents, z: getComputedStyle(bg).zIndex, img: getComputedStyle(s).backgroundImage, color: getComputedStyle(s).backgroundColor,
        sec: r(s), bg: r(bg), f: r(f), h1, h0 };
    })()`);
    ok(tv && tv.first && tv.hidden === 'true' && tv.media === 1 && tv.src === TRUST_VIDEO && tv.cls === 'trust__vidframe' && tv.tab === '-1' && tv.title === '' && /\bautoplay\b/.test(tv.allow) && tv.loading === 'lazy' && tv.pe === 'none' && tv.z === '-1' && tv.img === 'none' && tv.color === 'rgb(255, 255, 255)',
      `${key}: the trust section's background video ${JSON.stringify(tv && { first: tv.first, hidden: tv.hidden, media: tv.media, src: tv.src, tab: tv.tab, title: tv.title, allow: tv.allow, loading: tv.loading, pe: tv.pe, z: tv.z, img: tv.img, color: tv.color })}, want ${TRUST_VIDEO}, first in the section and its only video, decorative, lazy, behind the heading and the cards (z -1), the photo gone, white under it`);
    if (tv) {
      const same = (a, b) => ['x', 'y', 'w', 'h'].every((k) => near(a[k], b[k], 0.5));
      ok(near(tv.h1, tv.h0, 0.01) && same(tv.bg, tv.sec), `${key}: the trust video takes no space: the section ${f1(tv.h1)}px tall with it, ${f1(tv.h0)}px without; its box is the section's (${f1(tv.bg.w)}x${f1(tv.bg.h)})`);
      ok(near(tv.f.w / tv.f.h, 16 / 9, 0.01) && tv.f.x <= tv.sec.x - 0.75 && tv.f.x + tv.f.w >= tv.sec.x + tv.sec.w + 0.75 && tv.f.y <= tv.sec.y - 0.75 && tv.f.y + tv.f.h >= tv.sec.y + tv.sec.h + 0.75
        && near(tv.f.x + tv.f.w / 2, tv.sec.x + tv.sec.w / 2, 0.5) && near(tv.f.y + tv.f.h / 2, tv.sec.y + tv.sec.h / 2, 0.5),
        `${key}: the 16:9 trust video (${f1(tv.f.w)}x${f1(tv.f.h)}) covers the section (${f1(tv.sec.w)}x${f1(tv.sec.h)}), centered and at least 1px past each edge: ${f1(tv.sec.y - tv.f.y)}px cropped above and below, ${f1(tv.sec.x - tv.f.x)}px at each side`);
    }
    // AFMBP-2805 (owner): the gap under the cards' titles 30% less: 16.8px (was 24).
    ok(tc.cards.length === 3 && tc.cards.every((c) => near(c.under, 16.8, 0.5) && near(c.titleTop, tc.cards[0].titleTop, 0.5)),
      `${key}: each trust card's title starts at the same place in its card (${tc.cards.map((c) => f1(c.titleTop)).join(' / ')}px) and its text 16.8px under it (${tc.cards.map((c) => f1(c.under)).join(' / ')}px)`);
    if (desk) {
      const pairs = [[0, 1], [0, 2], [1, 2]].filter(([a, b]) => tc.cards[a].lines === tc.cards[b].lines);
      ok(tc.side && pairs.every(([a, b]) => near(tc.cards[a].textTop, tc.cards[b].textTop, 0.5)),
        `${key}: the trust cards stand side by side (${tc.side}); titles take ${tc.cards.map((c) => c.lines).join(' / ')} lines, text starts ${tc.cards.map((c) => f1(c.textTop)).join(' / ')}px into each card; cards with as many title lines start level (${pairs.map(([a, b]) => `${a + 1}=${b + 1}`).join(', ') || 'none alike'})`);
    }

    // (phone, W <= 630, set above: the cards take the phone frame's proportions: Figma's mobile card (3033:2722))
    const P = phone ? PHONE : DESK;
    g.real.forEach((c, k) => {
      const e = CARDS[k], n = `${key} ${e.id}${phone ? ' (phone card)' : ''}`, tolY = Math.max(2.5, 1.2 / c.u); // text centers: 1.2px at tiny sizes (glyph metrics round to whole pixels)
      const r4 = (a, b, tol = 0.6) => a.every((v, i) => near(v, b[i], tol));
      const lines = phone && e.phoneLines ? e.phoneLines : e.lines, logo = phone ? e.phoneLogo : e.logo;
      ok(near(c.radius, 50, 0.6) && c.overlay === 'rgba(0, 0, 0, 0.49)' && !c.hidden && !c.inert, `${n}: radius ${f1(c.radius)}u (50), overlay ${c.overlay} (49% black), not hidden`);
      ok(c.photo.ok && c.photo.fit === 'cover' && r4(c.photo.rect, [0, 0, 980, 536]) && near(c.photo.nat, 980 / 536, 0.01) && c.photo.alt === '', `${n}: photo fills the card at Figma's crop (${JSON.stringify(c.photo)})`);
      ok(JSON.stringify(c.quote.text) === JSON.stringify(lines), `${n}: quote lines ${JSON.stringify(c.quote.text)}, want ${JSON.stringify(lines)}`);
      ok(JSON.stringify(c.quote.bold) === JSON.stringify(e.bold), `${n}: bold words ${JSON.stringify(c.quote.bold)}, want ${JSON.stringify(e.bold)}`);
      ok(near(c.quote.fs, P.quote.fs, 0.05) && near(c.quote.lh, P.quote.lh, 0.05) && c.quote.color === 'rgba(255, 255, 255, 0.83)' && c.quote.weight === '400' && /^Inter\b/.test(c.quote.family),
        `${n}: quote type ${f1(c.quote.fs)}/${f1(c.quote.lh)}u ${c.quote.weight} ${c.quote.color} ${c.quote.family.split(',')[0]}, want Inter ${P.quote.fs}/${P.quote.lh} 400 at 83% white`);
      const ql = c.quote.lines;
      ok(ql.length === 3 && ql.every((l) => near(l.cx, 490.32, 2)) && ql.every((l, i) => i === 0 || near(l.top - ql[i - 1].top, P.quote.lh, 0.8)) && near((ql[0].top + ql[2].bottom) / 2, P.quote.cy, 3) && ql.every((l) => l.w < P.quote.maxW),
        `${n}: quote lines centered on (490.32, ${P.quote.cy}) at ${P.quote.lh} apart, each narrower than ${P.quote.maxW} (lines ${ql.map((l) => `cx ${f1(l.cx)} top ${f1(l.top)} w ${f1(l.w)}`).join('; ')})`);
      ok(c.stars.ok && r4(c.stars.rect, P.stars) && c.stars.src === e.stars && c.stars.alt === 'Rated 5 out of 5', `${n}: stars ${c.stars.src} at [${c.stars.rect.map(f1)}]u, want ${e.stars} centered at [${P.stars.join(', ')}]`);
      ok(c.name.text === e.name && c.name.trade === e.trade && near(c.name.run.cx, 490, 2) && near(c.name.run.cy, P.name.cy, tolY) && near(c.name.fs, P.name.fs, 0.05) && c.name.weight === '400' && c.name.tradeWeight === '200' && c.name.color === 'rgb(255, 255, 255)',
        `${n}: name "${c.name.text}" + "${c.name.trade}" at (${f1(c.name.run.cx)}, ${f1(c.name.run.cy)})u ${f1(c.name.fs)}u ${c.name.weight}/${c.name.tradeWeight}, want "${e.name}" + "${e.trade}" on (490, ${P.name.cy}) Inter ${P.name.fs} 400/200 white`);
      ok(c.ig.href === e.ig && c.ig.label === e.label && c.ig.target === null && c.ig.iconOk && c.ig.icon === 'assets/testimonials/instagram.svg' && r4(c.ig.rect, P.ig) && c.ig.tap.every((v) => v >= 24) && c.ig.hit !== false,
        `${n}: Instagram link ${c.ig.href} "${c.ig.label}" at [${c.ig.rect.map(f1)}]u, target ${c.ig.tap.map(f1).join('x')}px, on top: ${c.ig.hit}; want ${e.ig} "${e.label}" at [${P.ig.join(', ')}], at least 24x24`);
      if (phone) {
        ok(!c.place.shown, `${n}: no place line (the mobile card has none)`);
        const nl = c.name.run.cx - c.name.run.w / 2, nr = c.name.run.cx + c.name.run.w / 2;
        ok(nl > P.ig[0] + P.ig[2] + 20 && nr < logo[0] - 20, `${n}: the name (${f1(nl)} to ${f1(nr)}u) clear of the icon (to ${f1(P.ig[0] + P.ig[2])}u) and the logo (from ${logo[0]}u)`);
      } else {
        ok(c.place.shown && c.place.text === 'Boston, Massachusetts' && near(c.place.run.cx, 522.2, 3) && near(c.place.run.cy, 465.5, tolY) && near(c.place.fs, 18.88, 0.05) && c.place.stateWeight === '200' && c.place.run.cx - c.place.run.w / 2 > 378 + 30,
          `${n}: place "${c.place.text}" ${c.place.shown ? `at (${f1(c.place.run.cx)}, ${f1(c.place.run.cy)})u ${f1(c.place.fs)}u` : 'hidden'}, want on (522.2, 465.5) Inter 18.88, clear of the icon`);
      }
      ok(c.logo.ok && r4(c.logo.rect, [logo[0], logo[1], logo[2], logo[2]]) && c.logo.src === `assets/testimonials/logo-${e.id}.webp`, `${n}: logo at [${c.logo.rect.map(f1)}]u, want [${logo.join(', ')}]`);
    });

    // ---- the hero phone never touches a card: its lowest drawn pixel, with everything else hidden
    const cardsTop = c0.y;
    const box = await ev(`(() => { const rs = [document.querySelector('.hero__media img'), document.querySelector('.heroPhone')].filter(Boolean).map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0);
      return { x: Math.min(...rs.map((b) => b.left)), r: Math.max(...rs.map((b) => b.right)), y: Math.min(...rs.map((b) => b.top)) + scrollY }; })()`);
    await ev(`(() => { const s = document.createElement('style'); s.id = '__scan'; s.textContent = 'section.testimonials, header, .floating-cta { visibility: hidden !important; } .hero__bg { display: none !important; } .hero__media img, .heroPhone { filter: none !important; }'; document.head.append(s); })()`);
    const x0 = Math.max(0, Math.floor(box.x - 30)), x1 = Math.min(W, Math.ceil(box.r + 30)), y0 = Math.floor(box.y - 10), y1 = Math.ceil(cardsTop + 12);
    await ev(`scrollTo(0, ${y0})`); await frames(); await sleep(150);
    const img = await view();
    let low = -1;
    for (let y = Math.min(y1, img.sy + img.h - 1); y >= Math.max(y0, img.sy) && low < 0; y--) for (let x = x0; x < x1; x++) { const [r, gg, b] = img.doc(x, y); if (Math.min(r, gg, b) < 200) { low = y; break; } }
    await ev(`document.getElementById('__scan').remove()`);
    // On tablets and phones the band's title comes first (AFMBP-2774): Figma's 22px is the phone's to the title.
    // AFMBP-2806 (owner): on phones the band starts 32px under the hero (was 11px): 21px more from the phone to the title.
    const wantGap = desk ? 55 : phone ? 43 : 22, gapTo = desk || !bt.box ? cardsTop : bt.box.y;
    ok(low > 0 && near(gapTo - low - 1, wantGap, 4), `${key}: the hero phone's lowest pixel at y ${low}, ${desk || !bt.box ? 'the cards' : "the band's title"} from y ${f1(gapTo)}: ${f1(gapTo - low - 1)}px apart, want ${wantGap - 4}-${wantGap + 4} (${desk ? "2.5x Figma's 22, AFMBP-2748" : phone ? "Figma's 22 + 21, AFMBP-2806" : 'Figma 22'})`);
    // The hero phone never draws within 6px of the title's ink (the band, title included, hidden: only the phone draws).
    if (bt.ink) {
      await ev(`(() => { const s = document.createElement('style'); s.id = '__scan2'; s.textContent = 'section.testimonials, header, .floating-cta { visibility: hidden !important; } .hero__bg { display: none !important; } .hero__media img, .heroPhone { filter: none !important; }'; document.head.append(s); })()`);
      await ev(`scrollTo(0, ${Math.max(0, bt.ink[1] - 150)})`); await frames(); await sleep(120);
      const pim = await view();
      let hits = 0;
      for (let y = bt.ink[1] - 6; y <= bt.ink[3] + 6; y++) for (let x = Math.max(0, bt.ink[0] - 6); x <= Math.min(W - 1, bt.ink[2] + 6); x++) { if (y < pim.sy || y >= pim.sy + pim.h) continue; const [r, gg, b] = pim.doc(x, y); if (Math.min(r, gg, b) < 200) hits++; }
      await ev(`document.getElementById('__scan2').remove()`);
      ok(hits === 0, `${key}: the hero phone draws ${hits} pixels within 6px of the band title's ink (x ${bt.ink[0]}-${bt.ink[2]}, y ${bt.ink[1]}-${bt.ink[3]}), want none`);
    }
    // On a computer the phone hangs into the band: it draws over the band's video (and its white). The video's box
    // painted magenta, the video and the cards hidden: 2px above the phone's lowest pixel its dark frame shows, 4px
    // below it the box.
    if (desk && low > 0) {
      await ev(`(() => { const s = document.createElement('style'); s.id = '__over'; s.textContent = '.testimonials__vidframe, .testimonials__row, header, .floating-cta { visibility: hidden !important; } .testimonials__bg { background: #ff00ff !important; } .hero__media img, .heroPhone { filter: none !important; }'; document.head.append(s); })()`);
      await ev(`scrollTo(0, ${Math.max(0, low - Math.floor(H / 2))})`); await frames(); await sleep(150);
      const im2 = await view();
      const mag = (p) => p[0] > 230 && p[1] < 40 && p[2] > 230;
      const line = (y) => { const out = []; for (let x = x0; x < x1; x++) out.push(im2.doc(x, y)); return out; };
      const dark = line(low - 2).filter((p) => Math.min(...p) < 120 && !mag(p)).length, magBelow = line(low + 4).filter(mag).length;
      ok(dark > 0 && magBelow > (x1 - x0) * 0.5, `${key}: the hero phone draws over the band's video: 2px above its lowest pixel ${dark} pixels of its dark frame, 4px below it ${magBelow} of ${x1 - x0} pixels the video's box`);
      await ev(`document.getElementById('__over').remove()`);
    }
    // Mid-slide the cards only move sideways.
    const mid = await ev(`(() => { const out = []; for (const t of [${HOLD + SLIDE / 2}, ${TURN + HOLD + SLIDE / 2}, ${2 * TURN + HOLD + SLIDE / 2}]) { __t.setT(t); out.push([...__t.track.children].map((li) => li.querySelector('.tcard').getBoundingClientRect().top + scrollY)); } __t.setT(0); return out.flat(); })()`);
    ok(mid.every((y) => near(y, cardsTop, 0.5)), `${key}: mid-slide the cards stay at y ${f1(cardsTop)} (have ${[...new Set(mid.map(f1))].join(', ')})`);

    // ---- the fade and the white band (the blocked videos hidden: the hero's own #f9fbff shows above the fade)
    await ev(`(() => { const s = document.createElement('style'); s.id = '__fade'; s.textContent = '.hero__vidframe, .testimonials__vidframe { visibility: hidden !important; } header, .floating-cta { visibility: hidden !important; } .hero__media img, .heroPhone { filter: none !important; }'; document.head.append(s); })()`);
    const fade = await ev(`(() => { const s = getComputedStyle(document.querySelector('.hero__bg'), '::after'); return { content: s.content, h: s.height, bottom: s.bottom, img: s.backgroundImage, pos: s.position }; })()`);
    ok(fade.pos === 'absolute' && fade.h === '123px' && fade.bottom === '0px' && /rgba\(255, 255, 255, 0\.17\) 0px, rgb\(255, 255, 255\) 46px/.test(fade.img), `${key}: hero fade ${JSON.stringify(fade)}, want 123px at the bottom, 17% white to white over 46px`);
    const heroB = g.hero.b, fy0 = Math.max(0, Math.floor(heroB - 200));
    await ev(`scrollTo(0, ${fy0})`); await frames(); await sleep(150);
    const fimg = await view();
    const px = (x, y) => fimg.doc(x, y);
    const white = (p) => p.every((v) => v >= 254);
    const solid = [heroB - 70, heroB - 30, heroB - 5].map((y) => px(3, y)), above = px(3, heroB - 190);
    ok(solid.every(white) && !white(above), `${key}: the hero's last 77px white (${JSON.stringify(solid)}), its background above the fade not (${JSON.stringify(above)})`);
    // (AFMBP-2811/2812: on a computer and on phones a card peeks in at the left, so the band's white is the gap left of card 1)
    const peekW = c0.x - gap, bandPts = [[peekW >= 3 ? Math.round(c0.x - gap / 2) : 3, (c0.y + c0.y + c0.h) / 2], [c0.x + c0.w + gap / 2, c0.y + 10], [c0.x + c0.w + gap / 2, c0.y + c0.h - 10], [3, heroB + 3]].filter(([x]) => x < W);
    ok(bandPts.every(([x, y]) => white(px(x, y))), `${key}: the band is white around the cards (${bandPts.map(([x, y]) => JSON.stringify(px(x, y))).join(' ')})`);
    // At card 2's turn card 1 has slid out to the left. AFMBP-2811/2812 (owner): on a computer and on phones it peeks
    // in at the left, from the page's edge to one gap before card 2 (Figma 3057:1015, 3033:2722); on tablets it's
    // off the screen.
    await ev(`__t.setT(${TURN})`); await frames(); await sleep(100);
    const timg = await view();
    const rowY = c0.y + c0.h / 2, wantPeek = desk || W <= 630;
    const t2x = await ev(`__t.track.children[1].querySelector('.tcard').getBoundingClientRect().left`);
    const t1r = await ev(`__t.track.children[0].querySelector('.tcard').getBoundingClientRect().right`);
    const inPeek = Math.max(0, Math.floor(peekW / 2)), inGap = Math.round(c0.x - gap / 2);
    if (wantPeek) ok(near(t2x, c0.x, 0.05) && near(t1r, peekW, 0.5) && peekW >= 3 && !white(timg.doc(inPeek, rowY)) && white(timg.doc(inGap, rowY)),
      `${key}: at card 2's turn it stands where card 1 stood (x ${f1(t2x)}, want ${f1(c0.x)}) and card 1 peeks in at the left to x ${f1(t1r)} (want ${f1(peekW)}: ${JSON.stringify(timg.doc(inPeek, rowY))} at x ${inPeek}, the gap's white at x ${inGap}: ${JSON.stringify(timg.doc(inGap, rowY))})`);
    else ok(near(t2x, c0.x, 0.05) && t1r <= 0.5 && white(timg.doc(3, rowY)), `${key}: at card 2's turn it stands where card 1 stood (x ${f1(t2x)}, want ${f1(c0.x)}) and card 1 is off the screen (its right edge at ${f1(t1r)})`);
    await ev(`__t.setT(0)`); await frames();
    await ev(`document.getElementById('__fade').remove()`);
    if (SHOTS) {
      mkdirSync(SHOTS, { recursive: true });
      const y = Math.max(0, Math.floor(g.hero.b - Math.min(H * 0.55, 420)));
      await ev(`scrollTo(0, ${y})`); await frames(); await sleep(250);
      const s = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(SHOTS, `band-${key}${NC ? `-NC-${NC}` : ''}.png`), Buffer.from(s.data, 'base64'));
    }

    if (!FULL.has(key)) continue;
    const step = cw + gap, L = 0; // one turn of the ring; the row's left edge on screen (the page's: AFMBP-2811, no cut at the 'b')
    const seen = (x) => c0.x + x + cw > L + 0.5 && c0.x + x < W - 0.5; // a card moved x from card 1's place shows on screen
    const load = async () => {
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?bolt_qa=1&bolt_optout=1` });
      await ev(`new Promise((r) => { const go = () => document.fonts.ready.then(() => setTimeout(r, 1200)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); })`);
      await ev(HELPERS);
    };
    // ---- the cards' motion
    await load();
    const s0 = await ev(`(() => { const as = __t.anims(), b = __t.sec.getBoundingClientRect(); return { seen: b.top < innerHeight && b.bottom > 0, on: __t.sec.classList.contains('is-on'),
      states: as.map((a) => a && a.playState), ts: as.map((a) => a && a.currentTime), names: as.map((a) => a && a.animationName), delays: as.map((a) => a && a.effect.getTiming().delay) }; })()`);
    ok(s0.names.length === 6 && s0.names.every((n) => n === 'testimonials-ring') && JSON.stringify(s0.delays) === JSON.stringify([0, -35000, -28000, -21000, -14000, -7000]),
      `${key}: the six cards each run testimonials-ring, each a turn (7s) behind the one before (${JSON.stringify(s0.names)}, delays ${JSON.stringify(s0.delays)})`);
    if (!s0.seen) ok(!s0.on && s0.states.every((st) => st === 'paused') && s0.ts.every((t) => t === 0), `${key}: below the fold the cards wait at the start (${JSON.stringify(s0)})`);
    await ev(`scrollTo(0, __t.sec.getBoundingClientRect().top + scrollY - 120)`); await sleep(400);
    const t1 = await ev('__t.anim().currentTime'); await sleep(1000);
    const s1 = await ev(`({ on: __t.sec.classList.contains('is-on'), states: __t.anims().map((a) => a.playState), ts: __t.anims().map((a) => a.currentTime) })`);
    ok(s1.on && s1.states.every((st) => st === 'running') && s1.ts[0] - t1 > 700 && s1.ts.every((t) => near(t, s1.ts[0], 1)),
      `${key}: on screen the cards run, on one clock (${JSON.stringify(s1)}, ${f1(s1.ts[0] - t1)}ms in a second)`);
    // A mouse over a card holds them.
    const cb = await ev(`(() => { const b = __t.slides()[0].querySelector('.tcard').getBoundingClientRect(); return { x: Math.max(5, b.left + 40), y: b.top + b.height / 2 }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cb.x, y: cb.y }); await sleep(150);
    const h1 = await ev('__t.anim().currentTime'); await sleep(600);
    const h2 = await ev(`({ t: __t.anim().currentTime, state: __t.anim().playState })`);
    ok(h2.state === 'paused' && near(h2.t, h1, 1), `${key}: a mouse over a card holds the cards (${JSON.stringify(h2)}, moved ${f1(h2.t - h1)}ms)`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 }); await sleep(300);
    ok((await ev('__t.anim().playState')) === 'running', `${key}: the cards run again once the mouse leaves`);
    // Tabbing to card 2's link shows card 2 and holds there; card 3 likewise.
    for (const k of [1, 2]) {
      const fk = await ev(`(() => { const a = __t.slides()[${k}].querySelector('.tcard__ig'); a.focus({ preventScroll: true }); return { focused: document.activeElement === a, t: __t.anim().currentTime, state: __t.anim().playState, x: __t.xs()[${k}] }; })()`);
      ok(fk.focused && near(fk.t, k * TURN, 20) && fk.state === 'paused' && near(fk.x, 0, 0.5), `${key}: focusing card ${k + 1}'s link shows card ${k + 1} and holds (${JSON.stringify(fk)}, want t ${k * TURN}, at card 1's place)`);
    }
    await ev('document.activeElement.blur()'); await sleep(100);
    ok((await ev('__t.anim().playState')) === 'running', `${key}: the cards run again once focus leaves`);
    // Off screen they stop (CSS only: before any script pause()).
    await ev(`scrollTo(0, document.documentElement.scrollHeight)`); await sleep(400);
    const off = await ev(`({ on: __t.sec.classList.contains('is-on'), states: __t.anims().map((a) => a.playState) })`);
    ok(!off.on && off.states.every((st) => st === 'paused'), `${key}: scrolled away, the cards stop (${JSON.stringify(off)})`);
    await ev(`scrollTo(0, __t.sec.getBoundingClientRect().top + scrollY - 120)`); await sleep(300);
    // Every 10ms of the 42s ring: where each card stands.
    const R = await ev(`(() => { const as = __t.anims(), out = []; as.forEach((a) => a.pause()); for (let t = 0; t <= ${RING}; t += 10) { const tt = Math.min(t, ${RING} - 0.01); as.forEach((a) => { a.currentTime = tt; }); out.push(__t.xs()); } __t.setT(0);
      return { out, kinds: __t.slides().map((s) => (s.querySelector('.tcard').className.match(/tcard--(\\w+)/) || [])[1]) }; })()`);
    ok(JSON.stringify(R.kinds) === JSON.stringify(['obie', 'youngs', 'jamie', 'obie', 'youngs', 'jamie']), `${key}: the ring is cards 1-3, then their copies (${R.kinds.join(', ')})`);
    const unspaced = R.out.filter((xs) => { const o = [...xs].sort((a, b) => a - b); return !o.every((x, i) => i === 0 || near(x - o[i - 1], step, 0.5)); }).length;
    ok(unspaced === 0, `${key}: at every moment of the ring the six cards stand one card (${step}px) apart (${unspaced} of ${R.out.length} moments not)`);
    let jumps = 0, jumpsSeen = 0, back = 0;
    for (let i = 1; i < R.out.length; i++) for (let k = 0; k < 6; k++) {
      const a = R.out[i - 1][k], b = R.out[i][k];
      if (Math.abs(b - a) > step / 2) { jumps++; if (seen(a) || seen(b)) jumpsSeen++; } else if (b > a + 0.01 && (seen(a) || seen(b))) back++;
    }
    ok(jumps === 6 && jumpsSeen === 0, `${key}: in a ring each card jumps once (to the far right), always out of sight: nothing on screen jumps (${jumps} jumps, ${jumpsSeen} on screen)`);
    ok(back === 0, `${key}: no card on screen ever moves right (${back} moments)`);
    const holds = R.out.filter((xs, i) => i * 10 < RING && (i * 10) % TURN <= HOLD);
    ok(holds.every((xs) => xs.every((x) => near(x / step, Math.round(x / step), 0.002))) && R.out.every((xs, i) => i * 10 >= RING || (i * 10) % TURN > HOLD || near(xs[Math.floor((i * 10) / TURN) % 6], 0, 0.05)),
      `${key}: each card holds 6s at card 1's place in turn (cards 1-3, then their copies), the others at whole places`);
    const mids = [0, 1, 2, 3, 4, 5].map((k) => R.out[(k * TURN + HOLD + SLIDE / 2) / 10][k] / step);
    ok(mids.every((m) => near(m, -0.5, 0.05)), `${key}: half way through each 1s slide the card leaving is half a card out (${mids.map(f1).join(', ')})`);
    // 21s on, the copies in view, the row looks exactly like its start.
    await imagesIn('section.testimonials img');
    const bb = await ev(`(() => { const c = __t.slides()[0].querySelector('.tcard').getBoundingClientRect(); return { y: c.top, h: c.height }; })()`);
    await ev(`(() => { const s = document.createElement('style'); s.id = '__seam'; s.textContent = '.testimonials__vidframe { visibility: hidden !important; }'; document.head.append(s); })()`);
    await ev(`__t.setT(0)`); await frames(); await sleep(100);
    const A = await view();
    await ev(`__t.setT(${LOOP})`); await frames(); await sleep(100);
    const B = await view();
    await ev(`__t.setT(0)`); await frames();
    await ev(`document.getElementById('__seam').remove()`);
    const d = diffRows(A, B, bb.y, bb.y + bb.h);
    if (SHOTS) { writeFileSync(join(SHOTS, `seam-${key}-start.png`), A.png); writeFileSync(join(SHOTS, `seam-${key}-21s.png`), B.png); }
    ok(d <= W * bb.h * 0.002, `${key}: 21s on (the copies in view) the row differs from its start in ${d} pixels`);

    // ---- Reduce Motion: no slide, a fade
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await load();
    const rm = await ev(`(() => { const as = __t.anims(), out = []; as.forEach((a) => a.pause()); for (let t = 0; t <= ${RING}; t += 10) { const tt = Math.min(t, ${RING} - 0.01); as.forEach((a) => { a.currentTime = tt; }); out.push([t, __t.xs(), __t.op()]); } __t.setT(0); return { names: as.map((a) => a.animationName), out }; })()`);
    const between = rm.out.filter(([, xs]) => xs.some((x) => Math.abs(x / step - Math.round(x / step)) > 0.002));
    const moves = rm.out.filter(([, xs], i) => i > 0 && xs.some((x, k) => !near(x, rm.out[i - 1][1][k], 0.01)));
    ok(rm.names.every((n) => n === 'testimonials-ring-fade') && between.length === 0, `${key} reduced motion: the cards only ever stand at their places (${rm.names[0]}; ${between.length} moments between places)`);
    ok(moves.length === 6 && moves.every(([tt]) => rm.out.find(([t2]) => t2 === tt - 10)[2] < 0.02), `${key} reduced motion: the cards move once a turn (6 times a ring), each time unseen (${JSON.stringify(moves.map(([tt]) => tt))})`);
    ok(rm.out.filter(([tt]) => tt < RING && tt % TURN <= HOLD).every(([, , o]) => near(o, 1, 0.001)) && rm.out.some(([, , o]) => o < 0.02), `${key} reduced motion: each card holds fully shown, the swap fades out and in`);

    // ---- swiping (AFMBP-2754). The phone size runs as a phone: touch, no hover.
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    const touch = !desk;
    if (touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await load();
    await ev(`scrollTo(0, __t.sec.getBoundingClientRect().top + scrollY - 120)`); await sleep(500);
    const media = await ev(`({ hover: matchMedia('(hover: hover) and (pointer: fine)').matches })`);
    ok(media.hover === !touch, `${key}: the ${touch ? 'phone has no' : 'computer has a'} mouse to hover with (${JSON.stringify(media)})`);
    // Every click on the page recorded (a link's opens nothing here).
    await ev(`(() => { window.__clicks = []; document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a'); __clicks.push({ ig: !!(a && a.matches('.tcard__ig')), prevented: e.defaultPrevented }); e.preventDefault(); }); })()`);
    const state = () => ev(`(() => { const xs = __t.xs(); return { k: xs.findIndex((x) => Math.abs(x) < 0.5), xs: xs.map((x) => Math.round(x * 10) / 10), t: Math.round(__t.anim().currentTime), state: __t.anim().playState, held: __t.sec.classList.contains('is-drag') }; })()`);
    // A point on card k: its left or right quarter (on the photo and quote), or its Instagram icon.
    const spot = (k, where) => ev(`(() => { const c = __t.slides()[${k}].querySelector('${where === 'ig' ? '.tcard__ig' : '.tcard'}').getBoundingClientRect();
      return '${where}' === 'ig' ? { x: Math.round(c.left + c.width / 2), y: Math.round(c.top + c.height / 2) } : { x: Math.round(c.left + c.width * ('${where}' === 'right' ? 0.75 : 0.25)), y: Math.round(c.top + c.height * 0.3) }; })()`);
    const press = (x, y) => (touch ? send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }) : send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 }));
    const moveTo = (x, y) => (touch ? send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }) : send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 }));
    const lift = (x, y) => (touch ? send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 }));
    // A swipe from p by dx in n moves, gapMs apart; mid() runs half way, still pressed.
    const swipe = async (p, dx, n = 10, gapMs = 16, mid) => {
      if (!touch) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
      await press(p.x, p.y);
      let r;
      for (let i = 1; i <= n; i++) { await moveTo(Math.round(p.x + (dx * i) / n), p.y); await sleep(gapMs); if (mid && i === n / 2) r = await mid(); }
      await lift(Math.round(p.x + dx), p.y);
      return r;
    };
    const settled = async () => { await sleep(700); return state(); };
    // Card k in view, its turn started over at the swipe: on a computer held there while the mouse is over it,
    // on a phone running on from the start of k's turn.
    const restarted = (s, k) => s.k === k && !s.held && (touch ? s.t - k * TURN >= 0 && s.t - k * TURN < 900 && s.state === 'running' : near(s.t, k * TURN, 2) && s.state === 'paused');
    const big = Math.round(0.4 * step);
    await ev('__t.setT(0)'); await frames();
    const follow = await swipe(await spot(0, 'right'), -big, 10, 16, state);
    ok(follow && follow.held && follow.xs[0] < -0.2 * big && follow.xs[0] > -0.6 * big, `${key}: mid-swipe the cards follow the ${touch ? 'finger' : 'mouse'} (card 1 moved ${follow && follow.xs[0]}px half way through a ${big}px swipe)`);
    let st = await settled();
    ok(restarted(st, 1), `${key}: swiped left, card 2 shows and the loop starts over from the start of its turn (${JSON.stringify(st)})`);
    if (!touch) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 }); await sleep(1000);
      st = await state();
      ok(st.k === 1 && st.state === 'running' && st.t - TURN > 700 && st.t - TURN < 1500, `${key}: the mouse gone, the loop runs on from the start of card 2's turn (${JSON.stringify(st)})`);
    }
    await swipe(await spot(1, 'left'), big); st = await settled();
    ok(restarted(st, 0), `${key}: swiped right, card 1 shows again, its turn from the start (${JSON.stringify(st)})`);
    await swipe(await spot(0, 'left'), big); st = await settled();
    ok(restarted(st, 5), `${key}: swiped right from card 1, card 3 shows (its copy), its turn from the start (${JSON.stringify(st)})`);
    // A flick turns a card; a short slow pull springs back.
    // (A flick: a short swipe, under 15% of a card, but quick: its moves sent back to back.)
    const flick = Math.round(0.12 * step);
    await swipe(await spot(5, 'right'), -flick, 3, 0); st = await settled();
    ok(restarted(st, 0), `${key}: a short quick flick left (${flick}px) shows the next card, card 1 (${JSON.stringify(st)})`);
    await swipe(await spot(0, 'right'), -24, 12, 50); st = await settled();
    ok(st.k === 0 && !st.held, `${key}: a short slow pull (24px) springs back to card 1 (${JSON.stringify(st)})`);
    // AFMBP-2811/2812: while the row is dragged no card jumps on screen: a card wraps round the ring only out of sight
    // (the card at -1 is the peek at the left, in view: it must slide on, not vanish to the far right).
    await ev('__t.setT(0)'); await frames();
    {
      const p0 = await spot(0, 'right'), total = -Math.round(0.6 * step), n = 20, popped = [];
      if (!touch) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p0.x, y: p0.y });
      await press(p0.x, p0.y);
      let prev = await ev('__t.xs()');
      for (let i = 1; i <= n; i++) {
        await moveTo(Math.round(p0.x + (total * i) / n), p0.y); await sleep(16);
        const xs = await ev('__t.xs()');
        for (let k = 0; k < 6; k++) if (Math.abs(xs[k] - prev[k]) > step / 2 && (seen(prev[k]) || seen(xs[k]))) popped.push([i, k, Math.round(prev[k]), Math.round(xs[k])]);
        prev = xs;
      }
      await lift(Math.round(p0.x + total), p0.y); await settled();
      ok(!popped.length, `${key}: dragged left by 0.6 of a card, no card jumps on screen: the peek at the left slides on, a card wraps round only out of sight${popped.length ? ` (move, card, from, to: ${JSON.stringify(popped)})` : ''}`);
    }
    // A copy in view swipes too.
    await ev(`__t.setT(${3 * TURN})`); await frames();
    await swipe(await spot(3, 'right'), -big); st = await settled();
    ok(restarted(st, 4), `${key}: card 1's copy in view, swiped left: card 2's copy shows (${JSON.stringify(st)})`);
    // A swipe that starts on a card's Instagram icon never opens it; a tap or click does (on a copy too).
    await ev('__t.setT(0)'); await frames();
    await swipe(await spot(0, 'ig'), big); st = await settled();
    const c1 = await ev('__clicks.splice(0)');
    ok(st.k === 5 && !c1.some((c) => c.ig && !c.prevented), `${key}: a swipe right that starts on card 1's Instagram icon shows card 3 (its copy) and doesn't open the link (${JSON.stringify(c1)}, ${JSON.stringify(st)})`);
    const ig2 = await spot(5, 'ig');
    if (touch) { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [ig2] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...ig2 }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...ig2, button: 'left', buttons: 1, clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...ig2, button: 'left', buttons: 0, clickCount: 1 }); }
    await sleep(300);
    const c2 = await ev('__clicks.splice(0)');
    ok(c2.some((c) => c.ig && !c.prevented), `${key}: a ${touch ? 'tap' : 'click'} on the Instagram icon of the card in view (card 3's copy) opens it (${JSON.stringify(c2)})`);
    await ev('document.activeElement && document.activeElement.blur()');
    if (!touch) {
      // Two fingers on a trackpad: one card per swipe, its momentum included.
      await ev('__t.setT(0)'); await frames();
      const wp = await spot(0, 'right');
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...wp });
      for (const dx of [12, 18, 24, 20, 14, 10, 8, 6, 4, 3, 2, 1, 1]) { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', ...wp, deltaX: dx, deltaY: 0 }); await sleep(16); }
      st = await settled();
      ok(restarted(st, 1), `${key}: two fingers swiped left on a trackpad show the next card, one card for the whole swipe (${JSON.stringify(st)})`);
      await sleep(300);
      for (const dx of [12, 18, 24, 20, 14, 10, 8, 6]) { await send('Input.dispatchMouseEvent', { type: 'mouseWheel', ...wp, deltaX: -dx, deltaY: 0 }); await sleep(16); }
      st = await settled();
      ok(restarted(st, 0), `${key}: two fingers swiped right show the card before (${JSON.stringify(st)})`);
      // Up and down over the cards scrolls the page and leaves the cards alone.
      const y0 = await ev('scrollY');
      await send('Input.dispatchMouseEvent', { type: 'mouseWheel', ...wp, deltaX: 0, deltaY: 200 }); await sleep(600);
      const vy = await ev('scrollY'); st = await state();
      ok(vy > y0 + 50 && st.k === 0, `${key}: the wheel down over the cards scrolls the page (${f1(y0)} -> ${f1(vy)}), card 1 stays (${JSON.stringify(st)})`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
    } else {
      // A tap doesn't hold the cards (a phone has no hover).
      const tp = await spot(Math.max(0, (await state()).k), 'right');
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(400); const ta = await state(); await sleep(500); const tb = await state();
      ok(ta.state === 'running' && tb.t - ta.t > 300, `${key}: a tap on a card doesn't hold the cards (${ta.state}, ${tb.t - ta.t}ms in half a second)`);
      // A finger moved up over the cards scrolls the page, the cards stay.
      const y0 = await ev('scrollY'), k0 = (await state()).k;
      await send('Input.synthesizeScrollGesture', { x: tp.x, y: tp.y, xDistance: 0, yDistance: -250, gestureSourceType: 'touch', speed: 800 });
      await sleep(300);
      const vy = await ev('scrollY'); st = await state();
      ok(vy > y0 + 100 && st.k === k0, `${key}: a finger moved up over the cards scrolls the page (${f1(y0)} -> ${f1(vy)}), card ${k0 + 1} stays (${JSON.stringify(st)})`);
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }
    if (!touch) {
      // Reduce Motion: a swipe switches cards at once, no glide.
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await load();
      await ev(`scrollTo(0, __t.sec.getBoundingClientRect().top + scrollY - 120)`); await sleep(400);
      await ev('__t.setT(0)'); await frames();
      await swipe(await spot(0, 'right'), -big);
      await frames(); st = await state();
      ok(st.k === 1 && !st.held && st.xs.every((x) => near(x / step, Math.round(x / step), 0.002)), `${key} reduced motion: a swipe shows the next card at once, no glide (${JSON.stringify(st)})`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    }
  }
  ws.close();
} catch (e) {
  bad++; console.log(`  FAIL ${e.stack || e}`);
} finally {
  chrome.kill('SIGKILL'); srv.close();
  await sleep(300); try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}
console.log(`${good} passed, ${bad} failed${NC ? ` (NC=${NC})` : ''}`);
process.exit(bad ? 1 : 0);
