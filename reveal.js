/* Text reveal animations for home + trade pages.
   - Hero: subtle opacity fade on load; per-element delays via data-rd.
   - Lower [data-reveal] sections: fade header -> subtitle -> body on scroll,
     staggered in DOM order (120ms steps). Fails open (never leaves text hidden).
     (Every section that shows has a sequence now, below; these two are left for the home page's hidden ones,
     #reviews and #how.)
   - AFMBP-2846 (owner, 12-14: "ensure all sections have a load on scroll effect and that the backgrounds are loaded
     first, followed by the title and subtitle, and then the main content of the section is loaded at the end"): on
     the home page, and on the trade pages since the owner approved it there (AFMBP-2850, 12-15), each section, or
     part of one, marked [data-seq] plays in that order. First its background
     (.rv-bg: its video or picture layer; .rv-paint: its own color, through --rvbg), 0.3s later its title and
     subtitle (.rv, 120ms apart), then, as those finish, its content (.rv-body). Cards (.rv-card) come one after
     another, left to right, 0.3s apart, each once it is on the screen (stacked on a phone: as you reach it). The
     pricing arrows (.rv-wipe) wipe in from the left, one after the other, and what follows them comes after that.
     Each plays once, when its top reaches 85% of the way down the screen (or the page's end); the hero
     ([data-seq="load"]) plays on load. No 6s timer shows a section early (it made How Bolt works show before anyone
     reached it). Instead each section's parts are all showing by the end of its own plan, and Reduce Motion, no
     script and print show everything at once. An element gets an "rv:in" event as it starts to show: the spin
     phone starts its story then, and the More jobs phone its video.
   - AFMBP-2850: a background that is a picture element (a trade page's hero; on phones a whole baked section) is
     waited for, so it fades in instead of popping in after its fade has run: until it has arrived, or 1.5s. */
(function () {
  // AFMBP-2876: the page is styled now (measuring it makes sure), so transitions can run: until here its #still held
  // them all. Without it Safari ran each one from the unstyled page as it loaded: every part showed, then faded out.
  var still = document.getElementById('still');
  if (still && document.documentElement.offsetWidth >= 0) still.parentNode.removeChild(still);
  // AFMBP-2846: the sequence's beats in ms (styles.css has the fades: .rv .3s; .rv-bg, .rv-body, .rv-paint .4s;
  // .rv-card .55s; .rv-wipe .6s).
  var T = { head: 300, headStep: 120, headFade: 300, cardStep: 300, wipeStep: 350, wipe: 600, spare: 1000, arm: 3000, pic: 1500 };
  // The checks' handle (bolt_qa=1 only): tools/reveal-seq-check.mjs slows a beat to widen a window it tests.
  if (/(^|[?&])bolt_qa=1(&|$)/.test(location.search)) window.__rvT = T;
  var SEQ = '.rv-bg,.rv-paint,.rv-body,.rv-card,.rv-wipe';
  var showEl = function (el) {
    if (el.classList.contains('rv--in')) return;
    el.classList.add('rv--in');
    try { el.dispatchEvent(new CustomEvent('rv:in')); } catch (e) {}
  };
  var done = function (el) { el.classList.add('rv--done'); };
  var revealAll = function () {
    document.querySelectorAll('.rv,' + SEQ).forEach(showEl);
    document.querySelectorAll('.rv-wipe').forEach(done);
    document.querySelectorAll('.rv-up').forEach(function (el) { el.classList.add('rv-up--in'); });
  };
  try {
    // Start reloads at the top so the on-scroll reveals actually play.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (reduce) { revealAll(); return; }
    var notSeq = function (el) { return !el.closest('[data-seq]'); };

    // Hero — fade in on load.
    var heroItems = [].filter.call(document.querySelectorAll('.hero .rv, .tphero .rv'), notSeq);
    heroItems.forEach(function (el) { el.style.transitionDelay = (el.dataset.rd || 0) + 'ms'; });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        heroItems.forEach(function (el) { el.classList.add('rv--in'); });
      });
    });

    // Lower sections — reveal (header -> subtitle -> body) once the section's top
    // has scrolled into the lower part of the viewport. Uses a live rect check so
    // it's correct regardless of when images finish laying out.
    var pending = [].filter.call(document.querySelectorAll('[data-reveal]'), function (s) { return !s.hasAttribute('data-seq'); });
    var revealSection = function (sec) {
      sec.querySelectorAll('.rv').forEach(function (el, i) {
        el.style.transitionDelay = (el.dataset.rd != null ? el.dataset.rd : i * 120) + 'ms';
        el.classList.add('rv--in');
      });
    };
    var check = function () {
      var trigger = window.innerHeight * 0.85;
      pending = pending.filter(function (sec) {
        if (sec.getBoundingClientRect().top < trigger) { revealSection(sec); return false; }
        return true;
      });
    };
    // Don't touch sections until the layout is final. Scroll/resize fire while
    // images are still loading and the page is momentarily short — running check()
    // then would see below-fold sections near the top and reveal them early. Wait
    // for 'load' (images done) + a double-rAF (layout flushed), THEN do the first
    // check and start listening for real scrolls.
    var arm = function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          check();
          window.addEventListener('scroll', check, { passive: true });
          window.addEventListener('resize', check);
        });
      });
    };
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', arm);

    // Slide-up-on-scroll for .rv-up (trust cards) — observed per element so each
    // reveals as it enters the viewport. Mobile: stacked cards appear one by one.
    // Desktop: the row enters together and CSS transition-delay staggers it L->R.
    var upEls = [].filter.call(document.querySelectorAll('.rv-up'), notSeq);
    if (upEls.length) {
      if ('IntersectionObserver' in window) {
        var upObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.classList.add('rv-up--in');
              upObserver.unobserve(e.target);
            }
          });
        }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
        upEls.forEach(function (el) { upObserver.observe(el); });
      } else {
        upEls.forEach(function (el) { el.classList.add('rv-up--in'); });
      }
    }

    // Safety net: reveal anything still hidden after 6s (the sections above; the sequences have their own).
    if (heroItems.length || pending.length || upEls.length) {
      setTimeout(function () {
        [].filter.call(document.querySelectorAll('.rv'), notSeq).forEach(function (el) { el.classList.add('rv--in'); });
        upEls.forEach(function (el) { el.classList.add('rv-up--in'); });
      }, 6000);
    }

    // ---- AFMBP-2846: the sequences ----
    var groups = [].slice.call(document.querySelectorAll('[data-seq]'));
    if (!groups.length) return;
    var own = function (g, sel) { return [].filter.call(g.querySelectorAll(sel), function (el) { return el.closest('[data-seq]') === g; }); };
    var later = function (fn, ms) { if (ms > 0) setTimeout(fn, ms); else fn(); };
    var triggerY = function () { return window.innerHeight * 0.85; };
    var atEnd = function () {
      var d = document.documentElement;
      return window.innerHeight + (window.pageYOffset || d.scrollTop || 0) >= d.scrollHeight - 2;
    };
    // Cards waiting for their turn (0.3s after the one before) or for the screen.
    var cardQs = [];
    var stepCards = function (q) {
      if (q.timer) { clearTimeout(q.timer); q.timer = 0; }
      while (q.k < q.els.length) {
        var now = performance.now();
        if (now < q.due - 4) { q.timer = setTimeout(function () { q.timer = 0; stepCards(q); }, q.due - now); return; }
        if (q.els[q.k].getBoundingClientRect().top >= triggerY() && !atEnd()) return;   // not on the screen yet: on with the scroll
        showEl(q.els[q.k]);
        q.k++;
        q.due = now + T.cardStep;
      }
    };
    var queueCards = function (run, t0) {
      var vw = document.documentElement.clientWidth || window.innerWidth;
      var seen = [];
      run.forEach(function (c) {
        var r = c.getBoundingClientRect();
        // Out of sight to the side (the testimonial row's other places): it shows unseen, with the first.
        if (r.width > 0 && r.right > 0 && r.left < vw) seen.push({ el: c, top: r.top, left: r.left });
        else later(function () { showEl(c); }, t0);
      });
      // Left to right along a row; a row under another (stacked on a phone) after it.
      seen.sort(function (a, b) { return Math.abs(a.top - b.top) < 40 ? a.left - b.left : a.top - b.top; });
      var q = { els: seen.map(function (s) { return s.el; }), k: 0, due: performance.now() + t0, timer: 0 };
      cardQs.push(q);
      stepCards(q);
    };
    // AFMBP-2850: fn once the pictures among these that show here (not the other layout's) have arrived, or by T.pic.
    // They are painted first, at 1% for two frames: Safari paints a picture only as it starts to show, and that work
    // swallowed most of the fade. With no transition while at it: one on top of another flashes the picture in Safari.
    var pictured = function (els, fn) {
      var pics = els.filter(function (el) { return el.tagName === 'IMG' && el.decode && el.offsetWidth; });
      if (!pics.length) { fn(); return; }
      var go = function () {
        if (!fn) return;
        pics.forEach(function (el) { el.style.transition = el.style.opacity = ''; });
        var f = fn;
        fn = null;
        f();
      };
      Promise.all(pics.map(function (el) { return el.decode().catch(function () {}); })).then(function () {
        if (!fn) return;
        pics.forEach(function (el) { el.style.transition = 'none'; el.style.opacity = '.01'; });
        requestAnimationFrame(function () { requestAnimationFrame(go); });
      });
      setTimeout(go, T.pic);
    };
    var play = function (g) {
      var bgs = own(g, '.rv-bg,.rv-paint');
      if (g.matches('.rv-bg,.rv-paint')) bgs.unshift(g);
      pictured(bgs, function () { run(g, bgs); });
    };
    var run = function (g, bgs) {
      var heads = own(g, '.rv').filter(function (el) { return !el.matches(SEQ); });
      var body = own(g, '.rv-body,.rv-card,.rv-wipe');
      bgs.forEach(showEl);
      var t = bgs.length ? T.head : 0, last = t;
      heads.forEach(function (el) {
        var at = t + (el.dataset.rd != null ? +el.dataset.rd : heads.indexOf(el) * T.headStep);
        if (at > last) last = at;
        later(function () { showEl(el); }, at);
      });
      // The content once the title and subtitle have come in: plain parts together; a run of cards or of arrows one
      // after the other (and what follows the arrows after them).
      var cur = heads.length ? last + T.headFade : t;
      for (var i = 0; i < body.length;) {
        var el = body[i];
        var kind = el.classList.contains('rv-card') ? 'rv-card' : el.classList.contains('rv-wipe') ? 'rv-wipe' : '';
        if (!kind) { (function (b, at) { later(function () { showEl(b); }, at); })(el, cur); i++; continue; }
        var run = [];
        while (i < body.length && body[i].classList.contains(kind)) run.push(body[i++]);
        if (kind === 'rv-card') { queueCards(run, cur); continue; }
        run.forEach(function (w, k) { later(function () { showEl(w); setTimeout(function () { done(w); }, T.wipe + 60); }, cur + k * T.wipeStep); });
        cur += (run.length - 1) * T.wipeStep + T.wipe;
      }
      // Fail-safe: by the end of its plan every part shows (cards not on the screen yet still wait for it).
      setTimeout(function () {
        bgs.concat(heads, body).forEach(function (el) {
          if (el.classList.contains('rv-card')) return;
          showEl(el);
          if (el.classList.contains('rv-wipe')) done(el);
        });
      }, cur + T.spare);
    };
    var waiting = groups.filter(function (g) {
      if (g.getAttribute('data-seq') !== 'load') return true;
      requestAnimationFrame(function () { requestAnimationFrame(function () { play(g); }); });
      return false;
    });
    var seqCheck = function () {
      var trig = triggerY(), end = atEnd(), vh = window.innerHeight;
      waiting = waiting.filter(function (g) {
        var top = g.getBoundingClientRect().top;
        if (top < trig || (end && top < vh)) { play(g); return false; }
        return true;
      });
      cardQs.forEach(function (q) { if (q.k < q.els.length && !q.timer) stepCards(q); });
    };
    // As above: the first check once the layout is final ('load'), or 3s in if 'load' is slow (a video embed that
    // won't finish loading must not keep the page's text hidden).
    var armed = false;
    var armSeq = function () {
      if (armed) return;
      armed = true;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          seqCheck();
          window.addEventListener('scroll', seqCheck, { passive: true });
          window.addEventListener('resize', seqCheck);
        });
      });
    };
    if (document.readyState === 'complete') armSeq();
    else { window.addEventListener('load', armSeq); setTimeout(armSeq, T.arm); }
  } catch (e) {
    revealAll();
  }
})();
