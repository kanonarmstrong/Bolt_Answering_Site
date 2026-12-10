/*
 * AFMBP-1786 — flow the price from the backend's single source to the marketing
 * site. Fetches GET /api/public/pricing (served from EZ-Answer: the published
 * version in the Pricing Control Center, else src/lib/plans.ts) and rewrites
 * every price in the page. The values baked into the HTML are the FALLBACK, so
 * the page is correct with no JS and if the fetch fails; the feed overrides
 * them when it loads.
 *
 * The pricing chevron is one HTML element (.mchev) reflowed by CSS — horizontal
 * on desktop, vertical on mobile — so every visible price flows from the feed on
 * both. There is no baked image left to regenerate. See PRICING.md.
 *
 * AFMBP-1903 — the promo LENGTH (.js-pm), the included allowances and the trial
 * length on every page that shows it follow the feed too, so a change made in
 * the control center reaches everything this site shows about the offer.
 *
 * Browser -> runs on load ; Node -> module.exports (pricing.test.mjs).
 */
(function (factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else if (typeof document !== 'undefined') {
    api.run(document);
    // Content built after the page loads (the sign-up offer card, AFMBP-2273)
    // asks for the latest numbers once its hooks are in the page.
    window.boltPricing = { reapply: function () { api.reapply(document); } };
  }
})(function () {
  'use strict';

  var FEED = 'https://bolt-staging.fly.dev/api/public/pricing';
  // AFMBP-2664 — GENERATED from the published Solo price by tools/pricing-sync.mjs
  // (the pricing-sync workflow runs it after every publish and every 15 minutes).
  // Do not edit by hand: the same run rewrites the prices baked into the six
  // pricing pages and the homepage's structured data to match, and
  // pricing.test.mjs pins them equal, so no-JS, feed-down and feed-up agree.
  var FALLBACK = {
    promoPriceUsd: 59,
    retailPriceUsd: 79,
    promoMonths: 3,
    trialDays: 30,
    perMinuteUsd: 0.12,
    perMessageUsd: 0.01,
    minutesIncluded: 400,
    messagesIncluded: 750
  };

  // AFMBP-1938: "1 month", "3 months" — the unit (and verb) agree with the count.
  function monthsWord(n) {
    return n === 1 ? 'month' : 'months';
  }

  function money(n) {
    return n === Math.round(n) ? '$' + n : '$' + n.toFixed(2);
  }

  // A number from the feed, else the fallback. 0 is a real value (a 0-day
  // trial is not a 30-day one), so this is not `||`.
  function num(v, d) {
    return typeof v === 'number' && isFinite(v) ? v : d;
  }

  function each(doc, sel, fn) {
    var list = doc.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) fn(list[i]);
  }

  // AFMBP-2525 — the homepage's structured data (JSON-LD) states the same offer
  // as the chevron, so search engines read the price the page shows. The JSON-LD
  // baked into index.html carries offerLd(FALLBACK) (pinned by pricing.test.mjs),
  // and apply() rewrites it from the feed like every other price on the page.
  function offerLd(p) {
    var promo = num(p.promoPriceUsd, FALLBACK.promoPriceUsd);
    var retail = num(p.retailPriceUsd, FALLBACK.retailPriceUsd);
    var months = num(p.promoMonths, FALLBACK.promoMonths);
    var days = num(p.trialDays, FALLBACK.trialDays);
    var minutes = num(p.minutesIncluded, FALLBACK.minutesIncluded);
    var messages = num(p.messagesIncluded, FALLBACK.messagesIncluded);
    var hasPromo = months > 0 && promo !== retail;
    var spec = [];
    var said = [];
    if (days > 0) {
      spec.push({ '@type': 'UnitPriceSpecification', name: 'Free trial', price: 0, priceCurrency: 'USD', unitCode: 'DAY', billingDuration: days });
      said.push(days + '-day free trial.');
    }
    if (hasPromo) {
      spec.push({ '@type': 'UnitPriceSpecification', name: 'Promo price', price: promo, priceCurrency: 'USD', unitCode: 'MON', billingDuration: months });
      said.push((days > 0 ? 'Then ' : '') + money(promo) + '/month for the first ' + (months === 1 ? 'month' : months + ' months') +
        ', and ' + money(retail) + '/month after that.');
    } else {
      said.push((days > 0 ? 'Then ' : '') + money(retail) + '/month.');
    }
    spec.push({ '@type': 'UnitPriceSpecification', name: 'Regular price', price: retail, priceCurrency: 'USD', unitCode: 'MON' });
    said.push('Includes ' + messages + ' messages and ' + minutes + ' minutes per cycle, then ' +
      money(num(p.perMinuteUsd, FALLBACK.perMinuteUsd)) + '/minute and ' + money(num(p.perMessageUsd, FALLBACK.perMessageUsd)) + '/message.');
    return {
      '@type': 'Offer',
      price: hasPromo ? promo : retail,
      priceCurrency: 'USD',
      url: 'https://app.boltanswering.com/signup',
      description: said.join(' '),
      priceSpecification: spec
    };
  }

  // The numbers last applied (the fallback, then the feed once it answers).
  var last = FALLBACK;

  function apply(doc, p) {
    last = p;
    var promo = money(num(p.promoPriceUsd, FALLBACK.promoPriceUsd));
    var retail = money(num(p.retailPriceUsd, FALLBACK.retailPriceUsd));
    var perMin = money(num(p.perMinuteUsd, FALLBACK.perMinuteUsd));
    var perMsg = money(num(p.perMessageUsd, FALLBACK.perMessageUsd));
    var months = num(p.promoMonths, FALLBACK.promoMonths);
    var days = num(p.trialDays, FALLBACK.trialDays);
    var minutes = num(p.minutesIncluded, FALLBACK.minutesIncluded);
    var messages = num(p.messagesIncluded, FALLBACK.messagesIncluded);

    // Visible mobile price.
    each(doc, '.mchev__amt', function (el) {
      el.textContent = promo;
    });

    // Visible promo length — the chevron's "for first N months" (a bare number
    // in a <span>, like the trial label below).
    each(doc, '.js-pm', function (el) {
      el.textContent = months;
    });
    each(doc, '.js-pm-unit', function (el) {
      el.textContent = monthsWord(months);
    });
    each(doc, '.js-pm-verb', function (el) {
      el.textContent = months === 1 ? 'is' : 'are';
    });

    // The retail price in running text (the sign-up offer's "($79 value)",
    // AFMBP-2273): a bare amount in a <span>.
    each(doc, '.js-retail', function (el) {
      el.textContent = retail;
    });

    // Visible trial length — the chevron's "N-Day Trial" label (a bare number in
    // a <p>, so a partial span is safe here).
    each(doc, '.js-td', function (el) {
      el.textContent = days;
    });

    // The trial buttons read "Start your free trial" (owner, 2026-11-10, AFMBP-2548; before: AFMBP-2537, AFMBP-2482): no
    // trial length in the label, so nothing to write there any more.

    // Mobile fine print (two lines).
    each(doc, '.mchev__fine', function (ul) {
      var li = ul.querySelectorAll('li');
      if (li[0]) {
        // AFMBP-2772 (owner): "After promo period, increases to $79 / month" ("price" dropped).
        li[0].textContent = 'After promo period, increases to ' + retail + ' / month';
      }
      if (li[1]) {
        // AFMBP-2810 (owner): "only $0.12 /minute and $0.01 /message" (was " / minute" and "/message").
        li[1].textContent = 'Includes ' + messages + ' messages and ' + minutes + ' minutes per cycle, and only ' +
          perMin + ' /minute and ' + perMsg + ' /message beyond budget';
      }
    });

    // Accessibility text: the chevron card's aria-label.
    var prefix = 'First ' + days + '-Day Trial FREE — Blocks spam calls, Flags urgent calls, ' +
      'Keeps customer info organized, Manages your schedule, Captures leads, ' +
      'Sends confirmations, Drafts quick text replies. New Bolt Pro Pricing: ';
    var priced = promo + ' per month for first ' + months + ' ' + monthsWord(months) + ', then ' + retail + '/month; ';
    var aria = prefix + priced + messages + ' messages and ' + minutes + ' minutes per cycle; ' +
      perMin + '/minute and ' + perMsg + '/message beyond budget.';
    each(doc, '.chev-mobile', function (el) {
      el.setAttribute('aria-label', aria);
    });

    // The homepage's structured data (AFMBP-2525): every node with an offer gets
    // the same offer the chevron shows. Bad JSON leaves the baked copy alone.
    each(doc, 'script.js-ld-offer', function (el) {
      try {
        var data = JSON.parse(el.textContent);
        var nodes = data['@graph'] || [data];
        for (var i = 0; i < nodes.length; i++) {
          if (nodes[i] && nodes[i].offers) nodes[i].offers = offerLd(p);
        }
        el.textContent = JSON.stringify(data);
      } catch (e) { /* keep the baked JSON-LD (the fallback offer) */ }
    });

    // AFMBP-2535 — the support page's FAQPage JSON-LD is the FAQ as shown. It is rebuilt from the
    // page after the numbers above are written (the pricing answer's trial length follows the
    // feed), so the structured data never says something the page doesn't. Bad JSON is left alone.
    each(doc, 'script.js-ld-faq', function (el) {
      try {
        var data = JSON.parse(el.textContent);
        var items = doc.querySelectorAll('.sup-faq__item');
        var main = [];
        for (var i = 0; i < items.length; i++) {
          var q = items[i].querySelector('summary');
          var a = items[i].querySelector('.sup-faq__a');
          if (!q || !a) continue;
          main.push({ '@type': 'Question', name: squash(q.textContent), acceptedAnswer: { '@type': 'Answer', text: squash(a.textContent) } });
        }
        if (main.length) {
          data.mainEntity = main;
          el.textContent = JSON.stringify(data);
        }
      } catch (e) { /* keep the baked FAQ JSON-LD */ }
    });
  }

  // Visible text as one line: what a reader sees, without the markup's line breaks and indents.
  function squash(t) {
    return String(t).replace(/\s+/g, ' ').trim();
  }

  function run(doc, fetchImpl) {
    var get = fetchImpl || (typeof fetch !== 'undefined' ? fetch : null);
    function go() {
      apply(doc, FALLBACK); // keep the page correct immediately (idempotent with the HTML)
      if (!get) return Promise.resolve();
      return get(FEED)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && j.plans && j.plans.solo) apply(doc, j.plans.solo); })
        .catch(function () { /* fallback already applied */ });
    }
    if (doc.readyState === 'loading') {
      doc.addEventListener('DOMContentLoaded', go);
      return Promise.resolve();
    }
    return go();
  }

  // Apply the latest numbers again, to hooks added since (AFMBP-2273).
  function reapply(doc) {
    apply(doc, last);
  }

  return { FEED: FEED, FALLBACK: FALLBACK, money: money, monthsWord: monthsWord, offerLd: offerLd, apply: apply, reapply: reapply, run: run };
});
