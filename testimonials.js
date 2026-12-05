/* AFMBP-2740 — the testimonial band's row (testimonials.css). It closes the loop with a copy of the
   three cards (hidden from screen readers and the keyboard), and runs only while some of the band is
   on screen: it starts as a visitor reaches the band, and an unseen row never moves. Without this
   script the three cards stand still. Tabbing to a card's Instagram link shows that card first. */
(function () {
  var sec = document.getElementById('testimonials');
  var track = sec && sec.querySelector('.testimonials__track');
  if (!track) return;
  var cards = Array.prototype.slice.call(track.children);
  cards.forEach(function (li) {
    var c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.inert = true;
    c.querySelectorAll('a').forEach(function (a) { a.setAttribute('tabindex', '-1'); });
    track.appendChild(c);
  });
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
  sec.addEventListener('focusin', function (e) {
    var k = cards.indexOf(e.target.closest('.tslide'));
    var a = k >= 0 && track.getAnimations && track.getAnimations()[0];
    if (a) a.currentTime = k * 7000;   // the start of card k's turn; :focus-within holds it there
  });
})();
