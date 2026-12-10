/* AFMBP-2740, AFMBP-2754 — the testimonial band's row (testimonials.css). It adds a copy of the three
   cards (hidden from screen readers and the Tab key, but not from fingers: half the time a copy is the
   card in view) to close the loop, and runs the row only while some of the band is on screen: it starts
   as a visitor reaches the band, and an unseen row never moves. Without this script the three cards
   stand still. Tabbing to a card's Instagram link shows that card first.
   Swiping (AFMBP-2754): a finger, the mouse or two fingers on a trackpad move the cards; left for the
   next card, right for the one before. The cards follow, settle on a card, and the loop starts over from
   that card: its full 6s, then on to the left. A drag never opens a card's link. */
(function () {
  var sec = document.getElementById('testimonials');
  var track = sec && sec.querySelector('.testimonials__track');
  if (!track) return;
  var cards = Array.prototype.slice.call(track.children);
  cards.forEach(function (li) {
    var c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('a').forEach(function (a) { a.setAttribute('tabindex', '-1'); });
    track.appendChild(c);
  });
  var slides = Array.prototype.slice.call(track.children);
  var M = slides.length;    // the ring's places: 6 (testimonials.css), one turn (7s) each
  var TURN = 7000;
  var started = false;
  var run = function (on) {
    if (on && !started) {
      started = true;
      // Off-page cards slide in later: load them all now, not when they arrive.
      track.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });
    }
    sec.classList.toggle('is-on', on);
  };
  if (!('IntersectionObserver' in window)) run(true);
  else new IntersectionObserver(function (es) { run(es[es.length - 1].isIntersecting); }, { threshold: 0 }).observe(sec);

  // Each card's animation (testimonials.css): one clock for all six, each card a turn behind the one before.
  var anims = function () { return slides.map(function (s) { return s.getAnimations ? s.getAnimations()[0] : null; }); };
  // The loop from the start of turn k: card k (0-5; 3-5 are the copies) in view for its full 6s.
  var startAt = function (k) {
    var t = (((k % M) + M) % M) * TURN;
    anims().forEach(function (a) { if (a) a.currentTime = t; });
  };
  var pressed = false;      // focus that comes with a press (the mouse on a link) is not the Tab key
  sec.addEventListener('focusin', function (e) {
    var k = cards.indexOf(e.target.closest('.tslide'));
    if (k >= 0 && !pressed) startAt(k);   // :focus-within holds it there
  });

  // ---- swiping
  if (!window.PointerEvent || !slides[0].getAnimations) return;
  // One step of the ring in pixels: --step, measured.
  var probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:absolute;left:0;top:0;width:var(--step);height:0;visibility:hidden;pointer-events:none';
  sec.appendChild(probe);
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var step = 1, p = 0, raf = 0, drag = null, wheel = null, swallow = false;
  // Where the ring stands, in turns from its start (0 to 6, fractional mid-slide), from card 1's place.
  var where = function () {
    var t = getComputedStyle(slides[0]).transform;
    var x = t && t !== 'none' ? new DOMMatrixReadOnly(t).m41 : 0;
    return (((-x / step) % M) + M) % M;
  };
  // Each card at its place on the ring at p (as the animation would put it), held there by an inline style.
  var draw = function () {
    for (var i = 0; i < M; i++) {
      var o = (((i - p) % M) + M) % M;
      if (o >= M - 2) o -= M;     // from -2 to M - 3: a card wraps only where it can't be seen (AFMBP-2811/2812: -1 peeks in)
      slides[i].style.setProperty('transform', 'translate3d(' + (o * step) + 'px, 0, 0)', 'important');
      slides[i].style.setProperty('opacity', '1', 'important');
    }
  };
  // Take the row from its animation, where it stands now (mid-slide too).
  var hold = function () {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (sec.classList.contains('is-drag')) return;   // still settling: p is where it stands
    step = probe.getBoundingClientRect().width || step;
    sec.classList.add('is-drag');                    // testimonials.css: the animations hold
    p = where();
    draw();
  };
  // Hand the row back to its animation at card k, from the start of k's turn.
  var release = function (k) {
    startAt(k);
    slides.forEach(function (s) { s.style.removeProperty('transform'); s.style.removeProperty('opacity'); });
    sec.classList.remove('is-drag');
  };
  // Glide from where the row stands to card k (no glide with Reduce Motion), then the loop restarts there.
  var settle = function (k) {
    var from = p, d = k - from, ms = reduce.matches ? 0 : Math.min(500, 250 + 250 * Math.abs(d)), t0 = 0;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (!ms || Math.abs(d) < 0.001) { p = k; draw(); release(k); return; }
    raf = requestAnimationFrame(function f(now) {
      if (!t0) t0 = now;
      var x = Math.min(1, (now - t0) / ms);
      p = from + d * (1 - Math.pow(1 - x, 3));
      draw();
      if (x < 1) raf = requestAnimationFrame(f);
      else { raf = 0; release(k); }
    });
  };

  track.addEventListener('pointerdown', function (e) {
    pressed = true;
    if (drag || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, on: false, card: e.target.closest('.tcard') };
  });
  track.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { drag = null; return; }   // up or down: the page scrolls
      if (Math.abs(dx) < 10) return;
      drag.on = true;
      try { (drag.card || track).setPointerCapture(e.pointerId); } catch (err) {}
      if (document.activeElement && track.contains(document.activeElement)) document.activeElement.blur();
      hold();
      // Follow from here, less the 10px it took to tell a swipe from a tap (a quick finger may already be far past).
      drag.p0 = p; drag.x0 += dx > 0 ? 10 : -10; dx = e.clientX - drag.x0;
      drag.v = (e.clientX - drag.x0) / Math.max(1, e.timeStamp - drag.t0); drag.lx = e.clientX; drag.lt = e.timeStamp;
    }
    var dt = e.timeStamp - drag.lt;
    if (dt > 0) { drag.v = 0.6 * ((e.clientX - drag.lx) / dt) + 0.4 * drag.v; drag.lx = e.clientX; drag.lt = e.timeStamp; }
    p = drag.p0 - dx / step;
    draw();
    if (e.cancelable) e.preventDefault();
  });
  var end = function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if (!d.on) return;                               // a tap: a link opens, nothing moves
    swallow = true; setTimeout(function () { swallow = false; }, 0);   // the click that ends this drag
    if (e.type === 'pointercancel') { settle(Math.round(p)); return; }
    var v = e.timeStamp - d.lt > 100 ? 0 : d.v;      // px/ms, negative = towards the left
    var moved = p - d.p0, k = Math.round(p);
    // Not past half a card: a flick, or a pull of more than 15% of a card, still turns it.
    if ((v < -0.3 || moved > 0.15) && k <= d.p0) k = Math.floor(d.p0) + 1;          // swiped left: the next card
    else if ((v > 0.3 || moved < -0.15) && k >= d.p0) k = Math.ceil(d.p0) - 1;      // swiped right: the one before
    settle(k);
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
  document.addEventListener('pointerup', function () { setTimeout(function () { pressed = false; }, 0); }, true);
  document.addEventListener('pointercancel', function () { pressed = false; }, true);
  track.addEventListener('click', function (e) { if (swallow) { e.preventDefault(); e.stopPropagation(); } }, true);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  // Two fingers sideways on a trackpad: one card per swipe (the swipe's momentum doesn't turn more).
  track.addEventListener('wheel', function (e) {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;   // up and down, or a pinch: the page's
    e.preventDefault();
    if (!wheel || e.timeStamp - wheel.t > 250) wheel = { sum: 0, done: false };
    wheel.t = e.timeStamp;
    if (wheel.done || drag) return;
    wheel.sum += e.deltaX * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    if (Math.abs(wheel.sum) >= 40) {
      wheel.done = true;
      hold();
      settle(wheel.sum > 0 ? Math.floor(p + 0.001) + 1 : Math.ceil(p - 0.001) - 1);
    }
  }, { passive: false });
})();
