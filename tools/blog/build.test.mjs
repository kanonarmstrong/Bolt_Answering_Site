/* Blog build tests. Run: cd tools/blog && npm test */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';
import { sanitize, rewriteLinks, extractFaq, isAllowedImageHost, closingTrialButton, processContent, OL_CLASSES, TRIAL_BUTTON, trialButtons } from './lib/content.mjs';
import { normalize } from './lib/wp.mjs';
import { changedUrls } from './indexnow.mjs';
import { parseDraft, toWxr } from './make-wxr.mjs';
import { transformCss } from './prepare-assets.mjs';
import { createVerify, generateKeyPairSync } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { TOP_POSTS_FILE, GA4_PROPERTY, GA4_SCOPE, parseKey, serviceAccountJwt, slugFromPath, readersBySlug, reportRequest } from './lib/top-posts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIX = join(HERE, 'fixtures', 'wp');
const quiet = () => {};

/** A throwaway repo root with a couple of hand-made marketing pages. */
function tempRepo() {
  const root = mkdtempSync(join(tmpdir(), 'bolt-blog-'));
  writeFileSync(join(root, 'index.html'), '<html><head><title>Home</title></head></html>');
  // Stand-ins for the site pages the blog copies its header and footer from (lib/chrome.mjs).
  mkdirSync(join(root, 'support'));
  writeFileSync(join(root, 'support', 'index.html'), `<html><head>
  <link rel="stylesheet" href="/assets/fonts.css?v=1" />
  <link rel="stylesheet" href="/styles.css?v=53" />
  <link rel="stylesheet" href="/support/support.css?v=5" />
</head><body>
  <header class="nav" id="top"><a href="/" class="logo"><img src="/assets/logo-wordmark.png" alt="Bolt" /></a>
    <ul class="nav__links"><li class="nav__dropdown nav__dropdown--community"><a href="#" class="nav__dropdown-trigger">Community</a>
      <ul class="nav__dropdown-menu"><li><a href="/blog/">Blog</a></li><li><a href="/support">Support</a></li></ul></li></ul>
  </header>
  <main>support</main></body></html>`);
  writeFileSync(join(root, 'hvac.html'), `<html><head><title>HVAC</title></head><body>
  <footer class="footer"><nav class="footer__menu"><a href="index.html">Home</a><a href="#pricing">Pricing</a><a href="index.html#how">How</a><a href="#">FB</a><a href="/terms/">Terms</a></nav></footer>

  <a href="https://app.boltanswering.com/signup" class="btn btn--yellow floating-cta">Get started now</a>
  <script src="pricing.js?v=7"></script>
  <script src="script.js?v=29"></script>
  <script src="demo.js?v=46"></script>
</body></html>`);
  mkdirSync(join(root, 'deletemydata'));
  writeFileSync(join(root, 'deletemydata', 'index.html'), '<html><head><meta name="robots" content="noindex"></head></html>');
  return root;
}
const read = (root, rel) => readFileSync(join(root, rel), 'utf8');
const jsonLd = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('sanitize drops scripts, event handlers and iframes, and demotes h1 to h2', () => {
  const out = sanitize('<h1>T</h1><script>alert(1)</script><p onclick="x()">Hi</p><iframe src="https://x"></iframe><p></p>');
  assert.equal(out, '<h2>T</h2><p>Hi</p>');
});

test('AFMBP-2569: a WordPress Buttons block is the site\'s blue Talk button, and no other class survives', () => {
  const wp = '<p class="wp-block-paragraph">Hi</p>\n<div class="wp-block-buttons is-layout-flex wp-block-buttons-is-layout-flex">\n<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://www.boltanswering.com">Try free for 30 days</a></div>\n</div>';
  assert.equal(sanitize(wp), '<p>Hi</p>\n<p class="post-cta">\n<a href="https://www.boltanswering.com" class="btn btn--blue">Try free for 30 days</a>\n</p>');
  // Only the build adds the button's classes: typed on an ordinary link or paragraph in WordPress, they are dropped.
  assert.equal(sanitize('<p class="post-cta x"><a class="btn btn--blue" href="https://x.test/">a</a></p><div class="evil"><p>z</p></div>'), '<p><a href="https://x.test/">a</a></p><p>z</p>');
});

test('AFMBP-2569: a post that ends with a free-trial link on its own line shows it as the same button', () => {
  assert.equal(closingTrialButton('<p>x</p>\n\n<p><a href="https://boltanswering.com">Try Bolt free for 30 days.</a></p>\n'),
    '<p>x</p>\n\n<p class="post-cta"><a class="btn btn--blue" href="https://boltanswering.com">Try Bolt free for 30 days.</a></p>');
  for (const html of [
    '<p><a href="/x">Try Bolt free for 30 days.</a></p><p>Then this.</p>', // not the post's last block
    '<p>x</p><p><a href="/x">Read the FTC order</a></p>', // no free trial in the words
    '<p>Or <a href="/x">try it free</a>.</p>', // words around the link
  ]) assert.equal(closingTrialButton(html), html);
});

test('AFMBP-2569: the button survives the whole content pipeline, links rewritten as usual', async () => {
  const post = { title: 'T', slug: 't', contentHtml: '<p>a</p><div class="wp-block-buttons"><div class="wp-block-button"><a class="wp-block-button__link" href="https://cms.example.test/why-pe-buys-shops/">Go</a></div></div>' };
  const { html } = await processContent(post, { wpHost: 'cms.example.test', linkMap: new Map([['/why-pe-buys-shops/', 'why-pe-buys-shops']]), repoRoot: tempRepo() });
  assert.equal(html, '<p>a</p><p class="post-cta"><a href="/blog/why-pe-buys-shops/" class="btn btn--blue">Go</a></p>');
});

test('AFMBP-2569: the post button restates the Talk button\'s own size and colours (benchy.css resets every .bchy link)', () => {
  const site = readFileSync(join(HERE, '..', '..', 'styles.css'), 'utf8');
  const blog = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'blog.css'), 'utf8');
  const talk = site.match(/\.btn--blue\{([^}]*)\}/)[1];
  const post = blog.match(/\.bchy \.article_txt a\.btn\.btn--blue \{([^}]*)\}/)[1];
  const val = (rule, prop) => (rule.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`)) || [])[1]?.replace(/\s+/g, '');
  for (const prop of ['font-size', 'padding', 'height', 'background', 'color']) assert.equal(val(post, prop), val(talk, prop), `${prop}: blog ${val(post, prop)}, Talk button ${val(talk, prop)}`);
  // benchy.css's own .btn is uppercase, weight 600, a pill with a big blue shadow: the post button undoes all of it.
  // AFMBP-2838: the Talk button's words are bold (its own font-weight, 700).
  const base = site.match(/\.btn\{([^}]*)\}/)[1];
  assert.equal(val(post, 'font-weight'), val(talk, 'font-weight'), 'font-weight as the Talk button');
  assert.equal(val(post, 'font-weight'), '700');
  assert.equal(val(post, 'border-radius'), val(base, 'border-radius'), 'corners as the site .btn');
  assert.equal(val(post, 'text-transform'), 'none');
  assert.equal(val(post, 'box-shadow'), 'none');
  const hover = blog.match(/\.bchy \.article_txt a\.btn\.btn--blue:hover \{([^}]*)\}/)[1];
  assert.equal(val(hover, 'box-shadow'), (site.match(/\.btn--blue:hover\{([^}]*)\}/)[1].match(/box-shadow:([^;}]+)/) || [])[1].replace(/\s+/g, ''), 'hover shadow as the Talk button');
});

test('AFMBP-2839: a post\'s free-trial button is the floating "Start your free trial" button; any other button stays blue', () => {
  assert.equal(TRIAL_BUTTON, '<a href="https://app.boltanswering.com/signup" class="btn btn--yellow">Start your free trial</a>');
  // the WordPress Buttons block (as sanitize leaves it) and a closing trial link (as closingTrialButton leaves it)
  assert.equal(trialButtons('<p>Hi</p>\n<p class="post-cta">\n<a href="https://www.boltanswering.com" class="btn btn--blue">Try free for 30 days</a>\n</p>'),
    `<p>Hi</p>\n<p class="post-cta">\n${TRIAL_BUTTON}\n</p>`);
  assert.equal(trialButtons('<p>x</p><p class="post-cta"><a class="btn btn--blue" href="https://boltanswering.com">Try Bolt free for 30 days.</a></p>'),
    `<p>x</p><p class="post-cta">${TRIAL_BUTTON}</p>`);
  // a button that doesn't offer the trial keeps its own words, link and blue
  const go = '<p class="post-cta"><a href="/blog/why-pe-buys-shops/" class="btn btn--blue">Go</a></p>';
  assert.equal(trialButtons(go), go);
});

test('AFMBP-2839: through the whole content pipeline the trial button comes out as the floating one', async () => {
  const post = { title: 'T', slug: 't', contentHtml: '<p>a</p><div class="wp-block-buttons"><div class="wp-block-button"><a class="wp-block-button__link" href="https://www.boltanswering.com">Try free for 30 days</a></div></div>' };
  const { html } = await processContent(post, { wpHost: 'cms.example.test', linkMap: new Map(), repoRoot: tempRepo() });
  assert.equal(html, `<p>a</p><p class="post-cta">${TRIAL_BUTTON}</p>`);
});

test('AFMBP-2839: the post\'s trial button restates the floating trial button (benchy.css resets every .bchy link)', () => {
  const site = readFileSync(join(HERE, '..', '..', 'styles.css'), 'utf8');
  const blog = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'blog.css'), 'utf8');
  const val = (rule, prop) => (rule.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`)) || [])[1]?.replace(/\s+/g, '');
  const yellow = site.match(/\.btn--yellow\{([^}]*)\}/)[1];
  const floating = site.match(/\.floating-cta\{\s*display:inline-flex;([^}]*)\}/)[1];
  const post = blog.match(/\.bchy \.article_txt a\.btn\.btn--yellow \{([^}]*)\}/)[1];
  for (const prop of ['font-size', 'padding', 'height', 'background', 'color', 'min-width']) assert.equal(val(post, prop), val(yellow, prop), `${prop}: blog ${val(post, prop)}, trial button ${val(yellow, prop)}`);
  // the floating one's own: bold, its resting shadow and its glow
  assert.equal(val(post, 'font-weight'), val(floating.replace(/\/\*[\s\S]*?\*\//g, ''), 'font-weight'));
  assert.equal(val(post, 'box-shadow'), val(floating, 'box-shadow'));
  assert.equal(val(post, 'animation'), val(floating, 'animation'));
  assert.match(blog, /@media \(prefers-reduced-motion: reduce\) \{ \.bchy \.article_txt a\.btn\.btn--yellow \{ animation: none; \} \}/);
  assert.equal(val(post, 'text-transform'), 'none');
  // AFMBP-2839: no theme link underline (benchy.css gives every link in an article paragraph a bottom border in its color).
  assert.equal(val(post, 'border'), '0');
  const blue = blog.match(/\.bchy \.article_txt a\.btn\.btn--blue \{([^}]*)\}/)[1];
  assert.equal(val(blue, 'border'), '0');
});

test('AFMBP-2839: every built post ends its trial offer with the floating trial button, none with the old blue one', () => {
  const root = join(HERE, '..', '..', 'blog');
  let n = 0;
  for (const d of readdirSync(root)) {
    const f = join(root, d, 'index.html');
    if (!existsSync(f)) continue;
    const html = readFileSync(f, 'utf8');
    for (const m of html.matchAll(/<p class="post-cta">\s*(<a [^>]*>[^<]*<\/a>)\s*<\/p>/g)) {
      if (/\b(free|trial)\b/i.test(m[1].replace(/<[^>]+>/g, ''))) { assert.equal(m[1], TRIAL_BUTTON, `${d}: ${m[1]}`); n++; }
    }
  }
  assert.ok(n > 0, 'some built post has a trial button');
});

test('AFMBP-2570: a numbered list keeps the List style picked in WordPress, as a class blog.css styles', () => {
  const cases = [
    ['<ol class="wp-block-list"><li>a</li></ol>', '<ol><li>a</li></ol>'],
    ['<ol class="wp-block-list" type="a" start="3" reversed><li>a</li></ol>', '<ol start="3" reversed class="list-lower-alpha"><li>a</li></ol>'],
    ['<ol type="A"><li>a</li></ol>', '<ol class="list-upper-alpha"><li>a</li></ol>'],
    ['<ol type="i"><li>a</li></ol>', '<ol class="list-lower-roman"><li>a</li></ol>'],
    ['<ol type="I"><li>a</li></ol>', '<ol class="list-upper-roman"><li>a</li></ol>'],
    ['<ol style="list-style-type:lower-latin"><li>a</li></ol>', '<ol class="list-lower-alpha"><li>a</li></ol>'],
    ['<ol type="1"><li>a</li></ol>', '<ol><li>a</li></ol>'],
    ['<ol type="disc" class="list-lower-alpha"><li>a</li></ol>', '<ol><li>a</li></ol>'], // only the build sets the class
    ['<ul class="wp-block-list"><li>a<ul><li>b</li></ul></li></ul>', '<ul><li>a<ul><li>b</li></ul></li></ul>'],
  ];
  for (const [wp, want] of cases) assert.equal(sanitize(wp), want, wp);
});

test('AFMBP-2570: lists in a post show their markers (styles.css removes them site-wide)', () => {
  const blog = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'blog.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = (sel) => (blog.match(new RegExp(`${sel.replace(/[.*]/g, '\\$&')}\\s*\\{([^}]*)\\}`)) || [])[1] || '';
  assert.match(rule('.bchy .article_txt ul'), /list-style:\s*disc/);
  assert.match(rule('.bchy .article_txt ul ul'), /list-style-type:\s*circle/);
  assert.match(rule('.bchy .article_txt ol'), /list-style:\s*decimal/);
  for (const c of OL_CLASSES) assert.match(rule(`.bchy .article_txt ol.${c}`), new RegExp(`list-style-type:\\s*${c.slice(5)}`), c);
});

test('links to the WordPress copy of a post are rewritten to /blog/<slug>/', () => {
  const linkMap = new Map([['/why-pe-buys-shops/', 'why-pe-buys-shops'], ['?p=101', 'answer-every-call']]);
  const html = rewriteLinks('<a href="https://cms.example.test/why-pe-buys-shops/#x">a</a> <a href="https://cms.example.test/?p=101">b</a> <a href="https://other.test/" target="_blank">c</a>', { wpHost: 'cms.example.test', linkMap });
  assert.match(html, /href="\/blog\/why-pe-buys-shops\/#x"/);
  assert.match(html, /href="\/blog\/answer-every-call\/"/);
  assert.match(html, /href="https:\/\/other\.test\/" target="_blank" rel="noopener"/);
});

test('FAQ sections are found from h3 questions and bold-paragraph questions', () => {
  const faq = extractFaq('<p>x</p><h2>FAQ</h2><h3>One?</h3><p>Yes.</p><p><strong>Two?</strong><br>No.</p><h2>Next</h2><h3>Not this?</h3><p>z</p>');
  assert.deepEqual(faq, [{ q: 'One?', a: 'Yes.' }, { q: 'Two?', a: 'No.' }]);
  assert.deepEqual(extractFaq('<h2>Other</h2><h3>Q?</h3><p>A</p>'), []);
});

test('images are only downloaded from WordPress hosts', () => {
  assert.ok(isAllowedImageHost('cms.boltanswering.com', 'cms.boltanswering.com'));
  assert.ok(isAllowedImageHost('i0.wp.com', 'cms.boltanswering.com'));
  assert.ok(isAllowedImageHost('boltblog.files.wordpress.com', 'cms.boltanswering.com'));
  assert.ok(!isAllowedImageHost('evil.example.com', 'cms.boltanswering.com'));
});

test('drafts and other unpublished posts never reach the site', () => {
  const { posts } = normalize({ categories: [], posts: [
    { id: 1, status: 'draft', slug: 'secret', title: { rendered: 'S' }, content: { rendered: '' }, date: '2026-01-01T00:00:00' },
    { id: 2, status: 'publish', slug: 'ok', title: { rendered: 'O' }, content: { rendered: '' }, date: '2026-01-01T00:00:00' },
  ] });
  assert.deepEqual(posts.map((p) => p.slug), ['ok']);
});

test('a fixture build produces crawlable pages with correct SEO wiring', async () => {
  const root = tempRepo();
  const { warnings } = await build({ repoRoot: root, fixturesDir: FIX, log: quiet });

  for (const rel of ['blog/index.html', 'blog/answer-every-call/index.html', 'blog/why-pe-buys-shops/index.html', 'blog/no-image-post/index.html',
    'blog/category/missed-calls-booking/index.html', 'blog/search/index.html', 'blog/feed.xml', 'blog/search-index.json', 'sitemap.xml', 'robots.txt', 'llms.txt']) {
    assert.ok(existsSync(join(root, rel)), `missing ${rel}`);
  }
  assert.ok(!existsSync(join(root, 'blog/category/empty-category/index.html')), 'empty category gets no page');
  assert.ok(!existsSync(join(root, 'blog/category/uncategorized/index.html')), 'Uncategorized gets no page');

  const art = read(root, 'blog/answer-every-call/index.html');
  // "the bottom line" masthead on every page: the <h1> on the blog home (no breadcrumb line), a link home elsewhere.
  const home = read(root, 'blog/index.html');
  assert.equal((home.match(/<h1[\s>]/g) || []).length, 1, 'blog home: exactly one h1');
  assert.match(home, /<h1 class="masthead_title"><img src="\/blog\/assets\/img\/the-bottom-line\.svg" alt="the bottom line"/);
  assert.doesNotMatch(home, /class="breadcrumbs"|class="pagetitle"/, 'blog home: masthead replaces the title and breadcrumb lines');
  assert.match(art, /<div class="masthead_title"><a href="\/blog\/"><img src="\/blog\/assets\/img\/the-bottom-line\.svg"/);
  assert.doesNotMatch(art, /class="breadcrumbs"/, 'posts: no visible breadcrumb line');
  assert.doesNotMatch(art, /class="pagetitle"/);
  // Search: one field in the masthead (desktop) and one right after Recent posts (phones), with
  // distinct ids; no old sidebar search or sidebar CTA box.
  for (const page of [home, art]) {
    assert.equal((page.match(/class="msearch js-search"/g) || []).length, 2, 'masthead + sidebar search forms');
    assert.match(page, /class="masthead_search"[\s\S]*id="blog-q"/);
    assert.match(page, /<h3>Recent posts<\/h3>[\s\S]*?<div class="sidebar_widget sidebar_msearch">\s*<form[^>]*>[\s\S]*?id="blog-q-side"/);
    assert.ok(page.indexOf('sidebar_msearch') < page.indexOf('<h3>Categories</h3>') || !page.includes('<h3>Categories</h3>'), 'phone search sits before Categories');
    assert.match(page, /<form action="\/blog\/search\/" method="get" role="search"/);
    assert.doesNotMatch(page, /sidebar_search|sidebar_cta|Never miss a job again/);
    // AFMBP-2577 (owner 11-12): the masthead field reads "Search"; the phone one keeps "Search posts"; both labels say "Search posts".
    assert.match(page, /class="masthead_search"[\s\S]*?<label class="visually-hidden" for="blog-q">Search posts<\/label>\s*<input type="search" id="blog-q" name="q" class="msearch_input" placeholder="Search" autocomplete="off" \/>/);
    assert.match(page, /<label class="visually-hidden" for="blog-q-side">Search posts<\/label>\s*<input type="search" id="blog-q-side" name="q" class="msearch_input" placeholder="Search posts" autocomplete="off" \/>/);
    assert.equal((page.match(/placeholder="Search"/g) || []).length, 1, 'only the masthead field says "Search"');
  }
  // Post cards end their excerpt with a plain "Read more" link, not a button.
  assert.match(home, /<p class="article_desc">[^<]* <a href="\/blog\/answer-every-call\/" class="article_more" aria-label="Read more: [^"]+">Read more<\/a><\/p>/);
  assert.doesNotMatch(home, /article_btn/);
  // Date | read-time stamp, no author.
  assert.match(home, /<div class="infoline_date"><time datetime="2026-11-01T16:00:00\.000Z">Nov 1, 2026<\/time><\/div><span class="infoline_sep" aria-hidden="true">\|<\/span><div class="infoline_tag">\d+ min read<\/div>/);
  assert.doesNotMatch(art, /infoline_author/);
  assert.match(art, /<div class="stories_item_infoline infoline">\s*<div class="infoline_date"><time[^>]*>[A-Z][a-z]{2} \d{1,2}, \d{4}<\/time><\/div><span class="infoline_sep" aria-hidden="true">\|<\/span><div class="infoline_tag">\d+ min read<\/div>/, 'Recent posts use the same stamp');
  // AFMBP-2571 (owner 11-12): no author box at the end of a post (name, photo, bio, "Updated" line); the author
  // stays in the JSON-LD below and in the feed.
  for (const page of [art, read(root, 'blog/why-pe-buys-shops/index.html')]) {
    assert.doesNotMatch(page, /class="author(_|")|author_avatar|author_txt/, 'no author box');
    assert.doesNotMatch(page, />Updated <time/, 'no "Updated" line');
  }
  const cat = read(root, 'blog/category/missed-calls-booking/index.html');
  assert.equal((cat.match(/<h1[\s>]/g) || []).length, 1, 'category: exactly one h1');
  assert.match(cat, /<div class="masthead_title">/);
  assert.equal((art.match(/<h1[\s>]/g) || []).length, 1, 'exactly one h1');
  assert.match(art, /<link rel="canonical" href="https:\/\/www\.boltanswering\.com\/blog\/answer-every-call\/" \/>/);
  assert.match(art, /<title>Answer Every Call, Even After Hours \| Bolt Answering<\/title>/, 'search title field wins');
  assert.match(art, /<html lang="en">/);
  assert.doesNotMatch(art, /alert\(1\)|onclick|evil\.example\.com|data-src=/);
  assert.doesNotMatch(art, /maximum-scale/, 'pinch zoom is allowed');
  assert.match(art, /property="og:image" content="https:\/\/www\.boltanswering\.com\/blog\/img\/answer-every-call\/[0-9a-f]{10}-og\.jpg"/);
  const types = jsonLd(art).map((d) => d['@type']);
  assert.deepEqual(types, ['BlogPosting', 'BreadcrumbList', 'FAQPage']);
  const posting = jsonLd(art)[0];
  assert.equal(posting.author.name, 'Kanon Armstrong');
  assert.equal(posting.datePublished, '2026-11-01T16:00:00.000Z');
  assert.ok(posting.wordCount > 10);

  // Every post image on the page is a local, resized file with alt + dimensions.
  for (const tag of art.match(/<img\b[^>]*>/g)) {
    if (tag.includes('logo-wordmark') || tag.includes('/blog/assets/img/')) continue; // site chrome + masthead
    assert.match(tag, /src="\/blog\/img\/[a-z0-9-]+\/[0-9a-f]{10}-(?:\d+|avatar)\.webp"/, 'local, resized image');
    assert.match(tag, /width="\d+" height="\d+"/);
    assert.match(tag, /alt="/);
  }
  assert.ok(warnings.some((w) => /without alt text/.test(w)));
  assert.ok(warnings.some((w) => /evil\.example\.com/.test(w)));
  assert.ok(warnings.some((w) => /no featured image/.test(w)));

  const sitemap = read(root, 'sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/www\.boltanswering\.com\/blog\/answer-every-call\/<\/loc><lastmod>2026-11-03<\/lastmod>/);
  assert.match(sitemap, /<loc>https:\/\/www\.boltanswering\.com\/hvac\.html<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/www\.boltanswering\.com\/<\/loc>/);
  assert.doesNotMatch(sitemap, /deletemydata/, 'noindex pages stay out of the sitemap');
  assert.doesNotMatch(sitemap, /blog\/search\//, 'search page stays out of the sitemap');

  const robots = read(root, 'robots.txt');
  assert.match(robots, /User-agent: GPTBot/);
  assert.match(robots, /User-agent: ClaudeBot/);
  assert.doesNotMatch(robots, /Disallow: \//);
  assert.match(robots, /Sitemap: https:\/\/www\.boltanswering\.com\/sitemap\.xml/);
  assert.match(read(root, 'blog/search/index.html'), /content="noindex, follow"/);
  assert.doesNotMatch(read(root, 'blog/search/index.html'), /class="breadcrumbs"/, 'search page has no breadcrumbs');
  assert.doesNotMatch(read(root, 'blog/category/missed-calls-booking/index.html'), /class="breadcrumbs"/, 'category pages have no breadcrumbs');
  assert.match(read(root, 'llms.txt'), /\[Why private equity buys trades shops\]\(https:\/\/www\.boltanswering\.com\/blog\/why-pe-buys-shops\/\)/);
  assert.match(read(root, 'blog/feed.xml'), /<content:encoded><!\[CDATA\[/);
  const index = JSON.parse(read(root, 'blog/search-index.json'));
  assert.equal(index.length, 3);
});

test('a second build with the same content changes nothing', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: FIX, log: quiet });
  const snap = () => {
    const out = {};
    const walk = (d) => { for (const n of readdirSync(d, { withFileTypes: true })) { const f = join(d, n.name); if (n.isDirectory()) walk(f); else out[f] = createHash('sha1').update(readFileSync(f)).digest('hex'); } };
    walk(root);
    return out;
  };
  const before = snap();
  await build({ repoRoot: root, fixturesDir: FIX, log: quiet });
  assert.deepEqual(snap(), before);
});

test('unpublishing a post removes its page and images, and leaves hand-made files alone', async () => {
  const root = tempRepo();
  const fix = mkdtempSync(join(tmpdir(), 'bolt-fix-'));
  cpSync(FIX, fix, { recursive: true });
  await build({ repoRoot: root, fixturesDir: fix, log: quiet });
  assert.ok(existsSync(join(root, 'blog/why-pe-buys-shops/index.html')));
  writeFileSync(join(root, 'blog', 'hand-made.html'), 'keep me');

  const posts = JSON.parse(readFileSync(join(fix, 'posts.json'), 'utf8')).filter((p) => p.slug !== 'why-pe-buys-shops');
  writeFileSync(join(fix, 'posts.json'), JSON.stringify(posts));
  const { removed } = await build({ repoRoot: root, fixturesDir: fix, log: quiet });

  assert.ok(!existsSync(join(root, 'blog/why-pe-buys-shops')), 'post folder removed');
  assert.ok(!existsSync(join(root, 'blog/img/why-pe-buys-shops')), 'post images removed');
  assert.ok(!existsSync(join(root, 'blog/category/running-the-business')), 'now-empty category removed');
  assert.ok(existsSync(join(root, 'blog/hand-made.html')), 'hand-made file kept');
  assert.ok(existsSync(join(root, 'hvac.html')));
  assert.doesNotMatch(read(root, 'sitemap.xml'), /why-pe-buys-shops/);
  assert.ok(removed.includes('blog/why-pe-buys-shops/index.html'));
});

test('IndexNow pings changed pages and feeds only', () => {
  assert.deepEqual(changedUrls(['blog/a/index.html', 'blog/index.html', 'blog/img/a/x.webp', 'sitemap.xml', 'styles.css']).sort(), [
    'https://www.boltanswering.com/blog/', 'https://www.boltanswering.com/blog/a/', 'https://www.boltanswering.com/sitemap.xml',
  ]);
});

test('make-wxr turns a markdown draft into a WordPress draft and skips held posts', () => {
  const d = parseDraft('---\ntitle_tag: Search T\nmeta_description: Desc.\nslug: /blog/my-post\ncategory: How Bolt Works\n---\n\n# My post\n\nHello **there**.\n', 'x.md');
  assert.equal(d.title, 'My post');
  assert.equal(d.slug, 'my-post');
  assert.equal(d.category, 'How Bolt Works');
  assert.doesNotMatch(d.html, /<h1>/);
  const xml = toWxr([d]);
  assert.match(xml, /<wp:status><!\[CDATA\[draft\]\]><\/wp:status>/);
  assert.match(xml, /<wp:meta_key><!\[CDATA\[bolt_seo_title\]\]><\/wp:meta_key><wp:meta_value><!\[CDATA\[Search T\]\]>/);
  assert.equal(parseDraft('---\nSTATUS: DO NOT PUBLISH\n---\n# Held', 'h.md').skip, true);
});

test('template CSS is recolored to Bolt blue and Inter', () => {
  const css = transformCss('a{color:#D93D59;font-family:"Jost", sans-serif;box-shadow:0 0 1px rgba(217, 61, 89, 0.2)}');
  assert.doesNotMatch(css, /d93d59|Jost|217, 61, 89/i);
  assert.match(css, /#2b7ffd/);
  assert.match(css, /'Inter'/);
});

test('with no published posts, only robots.txt, sitemap.xml and llms.txt are written', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: join(HERE, 'fixtures', 'empty'), log: quiet });
  assert.ok(existsSync(join(root, 'robots.txt')));
  assert.ok(existsSync(join(root, 'llms.txt')));
  assert.ok(!existsSync(join(root, 'blog/index.html')), 'no empty blog page');
  const sitemap = read(root, 'sitemap.xml');
  assert.match(sitemap, /hvac\.html/);
  assert.doesNotMatch(sitemap, /\/blog\//);
  assert.doesNotMatch(read(root, 'llms.txt'), /## Blog/);
});

test('WordPress.com "simple" sites are read through public-api.wordpress.com', async () => {
  const { apiBaseFromLink, discoverApiBase } = await import('./lib/wp.mjs');
  assert.equal(apiBaseFromLink('https://public-api.wordpress.com/wp-json/?rest_route=/sites/boltcms.wordpress.com'), 'https://public-api.wordpress.com/wp/v2/sites/boltcms.wordpress.com');
  assert.equal(apiBaseFromLink('https://cms.example.com/wp-json/'), 'https://cms.example.com/wp-json/wp/v2');

  const realFetch = globalThis.fetch;
  const saved = process.env.WP_API_BASE;
  delete process.env.WP_API_BASE;
  try {
    globalThis.fetch = async () => new Response(null, { headers: { link: '<https://public-api.wordpress.com/wp-json/?rest_route=/sites/x.wordpress.com>; rel="https://api.w.org/", <https://wp.me/a>; rel=shortlink' } });
    assert.equal(await discoverApiBase('https://cms.example.com'), 'https://public-api.wordpress.com/wp/v2/sites/x.wordpress.com');
    globalThis.fetch = async () => new Response(null, {});
    assert.equal(await discoverApiBase('https://cms.example.com'), 'https://cms.example.com/wp-json/wp/v2', 'falls back to /wp-json');
    process.env.WP_API_BASE = 'https://override.test/wp/v2/';
    assert.equal(await discoverApiBase('https://cms.example.com'), 'https://override.test/wp/v2');
  } finally {
    globalThis.fetch = realFetch;
    if (saved === undefined) delete process.env.WP_API_BASE; else process.env.WP_API_BASE = saved;
  }
});

test("WordPress.com's built-in SEO fields feed the search title and description", () => {
  const base = { id: 1, status: 'publish', slug: 's', title: { rendered: 'On-page title' }, excerpt: { rendered: '<p>Excerpt.</p>' }, content: { rendered: '<p>Body</p>' }, date: '2026-01-01T00:00:00' };
  const [p] = normalize({ categories: [], posts: [{ ...base, meta: { jetpack_seo_html_title: 'Search title', advanced_seo_description: 'Search description.' } }] }).posts;
  assert.equal(p.seoTitle, 'Search title');
  assert.equal(p.description, 'Search description.');
  const [q] = normalize({ categories: [], posts: [{ ...base, meta: { jetpack_seo_html_title: '', advanced_seo_description: '' } }] }).posts;
  assert.equal(q.seoTitle, 'On-page title');
  assert.equal(q.description, 'Excerpt.');
});

test('blog pages wear the site header and footer, not the template\'s', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: FIX, log: quiet });
  for (const rel of ['blog/index.html', 'blog/answer-every-call/index.html', 'blog/category/missed-calls-booking/index.html', 'blog/search/index.html']) {
    const h = read(root, rel);
    assert.equal((h.match(/<header class="nav"/g) || []).length, 1, `${rel}: site header once`);
    assert.equal((h.match(/<footer class="footer"/g) || []).length, 1, `${rel}: site footer once`);
    assert.doesNotMatch(h, /header_top|header_mid|header_nav|footer_cols/, `${rel}: no template header/footer`);
    assert.match(h, /<a href="\/blog\/" aria-current="page">Blog<\/a>/);
    assert.match(h, /<link rel="stylesheet" href="\/styles\.css\?v=53" \/>/, 'site stylesheet, same version as the site');
    assert.doesNotMatch(h, /support\.css/, 'page-specific CSS is not copied');
    assert.match(h, /<script src="\/script\.js\?v=29"><\/script>/);
    assert.match(h, /<script src="\/pricing\.js\?v=7"><\/script>/);
    assert.doesNotMatch(h, /demo\.js/, 'page-specific scripts are not copied');
    assert.match(h, /class="btn btn--yellow floating-cta"/);
    // Footer links made absolute so they work from /blog/<post>/.
    assert.match(h, /<a href="\/">Home<\/a><a href="\/#pricing">Pricing<\/a><a href="\/#how">How<\/a><a href="#">FB<\/a>/);
    // Content sits inside the scoped wrapper, between header and footer.
    const iHeader = h.indexOf('</header>'), iBchy = h.indexOf('<div class="bchy">'), iFooter = h.indexOf('<footer class="footer"');
    assert.ok(iHeader < iBchy && iBchy < iFooter, `${rel}: header, then blog content, then footer`);
  }
});

test('relative site links are made absolute', async () => {
  const { absolutizeUrl } = await import('./lib/chrome.mjs');
  assert.equal(absolutizeUrl('index.html'), '/');
  assert.equal(absolutizeUrl('index.html#how'), '/#how');
  assert.equal(absolutizeUrl('#pricing'), '/#pricing');
  assert.equal(absolutizeUrl('#'), '#');
  assert.equal(absolutizeUrl('#top'), '#top'); // the footer's Back to Top stays on the page it is on (AFMBP-2692)
  assert.equal(absolutizeUrl('electrical.html'), '/electrical.html');
  assert.equal(absolutizeUrl('assets/logo.png'), '/assets/logo.png');
  for (const u of ['/support', 'https://app.boltanswering.com/login', 'mailto:a@b.c', 'tel:+1']) assert.equal(absolutizeUrl(u), u);
});

test('template CSS is scoped to the blog content and never styles the site header or footer', () => {
  const css = transformCss('body{margin:0} html { font-size: 10px !important; } @media (max-width:767px){ html { font-size: 9px !important; } } p{font-size:1.8rem;margin:0 -2rem} .footer{order:3} .btn,h1{color:red} @media (max-width:600px){.header a{x:y}} @font-face{font-family:x}');
  assert.match(css, /\.bchy\s*\{margin:0\}/);
  assert.doesNotMatch(css, /(^|[};\s])html[\s,{]/, 'no rule touches the page root');
  assert.match(css, /\.bchy \{ --bchy-rem: 10px; \}/);
  assert.match(css, /@media \(max-width:767px\)\{ \.bchy \{ --bchy-rem: 9px; \}/);
  assert.match(css, /\.bchy p\{font-size:calc\(1\.8 \* var\(--bchy-rem, 10px\)\);/);
  assert.doesNotMatch(css, /\drem\b/, 'no rem left');
  assert.match(css, /margin:0 calc\(-2 \* var\(--bchy-rem, 10px\)\)/, 'negative sizes stay valid');
  assert.doesNotMatch(css, /-calc\(/, 'no invalid -calc(');
  assert.match(css, /\.bchy \.footer\s*\{/);
  assert.match(css, /\.bchy \.btn,\s*\.bchy h1\s*\{/);
  assert.match(css, /\.bchy \.header a\s*\{/);
  assert.match(css, /@font-face\s*\{font-family:x\}/);
  assert.doesNotMatch(css, /(^|[};])\s*\.footer\s*\{/, 'no unscoped .footer rule');
});

test('AFMBP-2572/2574: the blog home list and the post cover spacing, as fractions of the template', () => {
  const blog = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'blog.css'), 'utf8');
  const tpl = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'benchy.css'), 'utf8');
  // [where the original is, the original declaration, the new declaration, [original rem, new rem, fraction]...]
  //  0.6  = AFMBP-2572 (titles 40% smaller, every gap between an excerpt and the next title 40% less)
  //  0.75 = AFMBP-2574 titles: 0.6 then 25% larger
  //  0.3  = AFMBP-2574 the space from an image down to its date line: 0.6 then halved (blog home)
  //  0.5  = AFMBP-2574 the same on a post page (halved from the template)
  // (The post's bottom margin also gives back 40% of the excerpt's last-line half-leading: the "- 1.56px" / "- 1.2px".)
  const L = '.bchy .article_list';
  const cases = [
    [blog, '.bchy .article_title.h2 { font-size: calc(3.2 * var(--bchy-rem, 10px)); }', `${L} .article_title.h2 { font-size: calc(2.4 * var(--bchy-rem, 10px));`, [[3.2, 2.4, 0.75]]],
    [tpl, '.bchy .article_item { margin-bottom: calc(10 * var(--bchy-rem, 10px)); }', `${L} .article_item { margin-bottom: calc(6 * var(--bchy-rem, 10px) - 1.56px); }`, [[10, 6, 0.6]]],
    [tpl, '  .bchy .article_item { margin-bottom: calc(8 * var(--bchy-rem, 10px)); }', `  ${L} .article_item { margin-bottom: calc(4.8 * var(--bchy-rem, 10px) - 1.56px); }`, [[8, 4.8, 0.6]]],
    [tpl, '  .bchy .article_item { margin-bottom: calc(6 * var(--bchy-rem, 10px)); }', `  ${L} .article_item { margin-bottom: calc(3.6 * var(--bchy-rem, 10px) - 1.2px); }`, [[6, 3.6, 0.6]]],
    [tpl, '.bchy .article_txt p { padding: 0 0 calc(2.8 * var(--bchy-rem, 10px)) 0; }', `${L} .article_txt p.article_desc { padding-bottom: calc(1.68 * var(--bchy-rem, 10px));`, [[2.8, 1.68, 0.6]]],
    [tpl, '  .bchy .article_txt p { padding-bottom: calc(2 * var(--bchy-rem, 10px)); }', `  ${L} .article_txt p.article_desc { padding-bottom: calc(1.2 * var(--bchy-rem, 10px));`, [[2, 1.2, 0.6]]],
    [tpl, '.bchy .article_desc { margin: calc(0.7 * var(--bchy-rem, 10px)) 0 calc(2.9 * var(--bchy-rem, 10px)); }', 'margin-bottom: calc(1.74 * var(--bchy-rem, 10px)); }', [[2.9, 1.74, 0.6]]],
    [tpl, '  .bchy .article_desc { margin: calc(0.5 * var(--bchy-rem, 10px)) 0 calc(1.9 * var(--bchy-rem, 10px)); }', 'margin-bottom: calc(1.14 * var(--bchy-rem, 10px)); }', [[1.9, 1.14, 0.6]]],
    [tpl, '.bchy .article .infoline { margin-bottom: calc(2.1 * var(--bchy-rem, 10px)); padding: calc(1.4 * var(--bchy-rem, 10px)) 0 calc(2 * var(--bchy-rem, 10px)); }',
      `${L} .infoline { padding-top: calc(0.42 * var(--bchy-rem, 10px)); padding-bottom: calc(1.2 * var(--bchy-rem, 10px)); margin-bottom: calc(1.26 * var(--bchy-rem, 10px)); }`, [[1.4, 0.42, 0.3], [2, 1.2, 0.6], [2.1, 1.26, 0.6]]],
    [tpl, '  .bchy .article .infoline { margin-bottom: calc(1.5 * var(--bchy-rem, 10px)); padding: calc(1 * var(--bchy-rem, 10px)) 0 calc(1 * var(--bchy-rem, 10px)); }',
      `  ${L} .infoline { padding-top: calc(0.3 * var(--bchy-rem, 10px)); padding-bottom: calc(0.6 * var(--bchy-rem, 10px)); margin-bottom: calc(0.9 * var(--bchy-rem, 10px)); }`, [[1, 0.3, 0.3], [1, 0.6, 0.6], [1.5, 0.9, 0.6]]],
    // a post page: its image down to its date line, half the template's
    [tpl, '.bchy .article_cover { position: relative; margin-bottom: calc(0.8 * var(--bchy-rem, 10px)); overflow: hidden; }', '.bchy article.article > .article_cover { margin-bottom: calc(0.4 * var(--bchy-rem, 10px)); }', [[0.8, 0.4, 0.5]]],
    [tpl, '.bchy .article .infoline { margin-bottom: calc(2.1 * var(--bchy-rem, 10px)); padding: calc(1.4 * var(--bchy-rem, 10px)) 0 calc(2 * var(--bchy-rem, 10px)); }', '.bchy article.article > .infoline { padding-top: calc(0.7 * var(--bchy-rem, 10px)); }', [[1.4, 0.7, 0.5]]],
    [tpl, '  .bchy .article_cover { margin-bottom: calc(0.5 * var(--bchy-rem, 10px)); }', '  .bchy article.article > .article_cover { margin-bottom: calc(0.25 * var(--bchy-rem, 10px)); }', [[0.5, 0.25, 0.5]]],
    [tpl, '  .bchy .article .infoline { margin-bottom: calc(1.5 * var(--bchy-rem, 10px)); padding: calc(1 * var(--bchy-rem, 10px)) 0 calc(1 * var(--bchy-rem, 10px)); }', '  .bchy article.article > .infoline { padding-top: calc(0.5 * var(--bchy-rem, 10px)); }', [[1, 0.5, 0.5]]],
  ];
  const nums = (decl) => [...decl.matchAll(/calc\(([\d.]+) \* var/g)].map((m) => +m[1]);
  for (const [src, orig, list, rels] of cases) {
    assert.ok(src.includes(orig), `the original rule is no longer there: ${orig.trim()}`);
    assert.ok(blog.includes(list), `blog.css is missing: ${list.trim()}`);
    for (const [o, n, f] of rels) {
      assert.ok(nums(orig).includes(o) && nums(list).includes(n), `${list.trim()}: expected ${o} -> ${n}`);
      assert.ok(Math.abs(o * f - n) < 1e-9, `${list.trim()}: ${n} is not ${f} x ${o}`);
    }
  }
  // The cover frame hugs its image; benchy's empty band (a 63.1% frame round a 2:1 image) + its 0.9rem margin, at 0.3.
  assert.ok(tpl.includes('.bchy .article_item_cover:before { content: \'\'; display: block; padding-bottom: 63.1%; }'));
  assert.ok(tpl.includes('.bchy .article_item_cover { position: relative; margin-bottom: calc(0.9 * var(--bchy-rem, 10px)); overflow: hidden; }'));
  assert.ok(blog.includes(`${L} .article_item_cover:before { display: none; }`) && blog.includes(`${L} .article_item_cover img { position: static; }`));
  assert.ok(blog.includes(`${L} .article_item_cover { margin-bottom: calc(3.93% + 0.27 * var(--bchy-rem, 10px)); }`), '0.3 x (63.1% - 50%) + 0.3 x 0.9rem');
  // Only the list and the post's own cover/date line: the rules name nothing else.
  for (const m of blog.matchAll(/^\s*(\.bchy (?:\.article_list|article\.article > )[^{]*)\{/gm)) assert.match(m[1], /^\.bchy (\.article_list |article\.article > \.(article_cover|infoline) )/);
});

test('AFMBP-2573: every blog image wears the standard format: cards, the post cover, Recent posts and images in post text', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: FIX, log: quiet });
  const wrapped = (html) => (html.match(/<span class="bimg"(?: style="max-width:\d+px")?><span class="bimg__in"><img /g) || []).length;
  const bare = (html) => (html.match(/<img [^>]*src="\/blog\/img\//g) || []).length;
  const home = read(root, 'blog/index.html');
  assert.ok(wrapped(home) >= 2 && wrapped(home) === bare(home), `blog home: ${wrapped(home)} of ${bare(home)} post images in the format`);
  const art = read(root, 'blog/answer-every-call/index.html');
  assert.match(art, /<div class="article_cover"><span class="bimg"><span class="bimg__in"><img /, 'the post cover');
  assert.match(art, /<div class="stories_item_img"><a [^>]*><span class="bimg"><span class="bimg__in"><img /, 'Recent posts');
  assert.match(art, /<span class="bimg" style="max-width:\d+px"><span class="bimg__in"><img [^>]*sizes="\(max-width: 1023px\) 100vw, 760px"/, 'an image in the post text, no wider than itself');
  assert.equal(wrapped(art), bare(art), 'no post image left without the format');
});

test('AFMBP-2573: blog.css draws the Figma 2883:1674 format, and the logo is the node\'s white bolt', () => {
  const css = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'blog.css'), 'utf8');
  const rule = (sel) => (css.match(new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`)) || [])[1] || '';
  assert.match(rule('.bchy .bimg'), /container-type: inline-size/);
  assert.match(rule('.bchy .bimg__in'), /overflow: hidden;.*border-radius: 1\.953cqw;/, 'corners 80/4096 of the width');
  const after = rule('.bchy .bimg__in::after');
  assert.match(after, /url\(\.\.\/img\/bolt-logo-white\.svg\) no-repeat right 3\.1cqw bottom 2\.22cqw \/ 8\.96cqw auto/, 'logo 367/4096 wide, 127/4096 from the right, 91/4096 from the bottom');
  const grad = (after.match(/linear-gradient\(to right, (.*?)\); \}?$/m) || after.match(/linear-gradient\(to right, ([^;]*)\);\s*$/) || [])[1] || '';
  const stops = grad.split(/,\s*(?=rgb)/);
  assert.equal(stops.length, 11, `11 stops on Figma's unpremultiplied curve (${stops.length})`);
  assert.equal(stops[0], 'rgba(69, 22, 185, 0) 50.00%', 'clear purple at 50%');
  assert.equal(stops[10].replace(/\)$/, ''), 'rgb(31, 10, 83) 94.36%', '#1F0A53 at 94.36%');
  assert.match(after, /pointer-events: none/, 'the overlay never takes a tap');
  assert.match(rule('.bchy .article_cover .bimg, .bchy .stories_item_img .bimg'), /position: absolute; inset: 0;/, 'cropped frames carry the format on what shows');
  const svg = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'img', 'bolt-logo-white.svg'), 'utf8');
  assert.match(svg, /viewBox="0 0 367 152"/);
  assert.equal((svg.match(/fill="white"/g) || []).length, 4, 'the four white paths of "Bolt Logo Vector, Small"');
});

test('AFMBP-2577: the desktop search field is as wide as the Recent posts images; Recent posts titles 20% smaller', () => {
  const blog = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'blog.css'), 'utf8');
  const tpl = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'benchy.css'), 'utf8');
  // The Recent posts images fill the sidebar column, so the field takes the column's width at each of benchy's breakpoints.
  assert.ok(tpl.includes('.bchy .columns_sidebar { width: 307px; min-width: 307px; margin: 0 0 0 40px; }'), 'benchy: sidebar 307px');
  assert.ok(tpl.includes('@media screen and (max-width: 1199px) { .bchy .columns_sidebar { margin: 0 0 0 30px; width: 258px; min-width: 258px; }'), 'benchy: sidebar 258px at <=1199px');
  assert.ok(tpl.includes('  .bchy .columns_sidebar { margin: 0; width: 100%; min-width: 280px;'), 'benchy: sidebar stacks full width at <=1023px');
  assert.ok(blog.includes('.bchy .masthead_search .msearch { width: 307px; }'));
  assert.match(blog, /@media screen and \(max-width: 1199px\) \{\n  \.bchy \.masthead_search \.msearch \{ width: 258px; \}\n\}/);
  assert.match(blog, /@media screen and \(max-width: 1023px\) \{\n  \.bchy \.masthead_search \.msearch \{ width: 220px; \}/, 'no column below 1024px: the field keeps 220px');
  assert.match(blog, /\.bchy \.msearch \{ position: relative; pointer-events: auto; width: 220px;/, 'the base field (and the phone one) is still 220px');
  // Recent posts titles: 0.8 x benchy's size and two-line cap on desktop; benchy's own where the sidebar stacks.
  assert.ok(tpl.includes('.bchy .stories_item_title { max-height: calc(5.2 * var(--bchy-rem, 10px)); overflow: hidden;') && tpl.includes('font-size: calc(2 * var(--bchy-rem, 10px)); line-height: 130%;'), 'benchy: 2rem titles, 130% line height, 2 lines');
  assert.ok(blog.includes('.bchy .stories_item_title { font-size: calc(1.6 * var(--bchy-rem, 10px)); max-height: calc(4.16 * var(--bchy-rem, 10px)); }'));
  assert.ok(Math.abs(2 * 0.8 - 1.6) < 1e-9 && Math.abs(1.6 * 1.3 * 2 - 4.16) < 1e-9, '1.6 = 0.8 x 2; 4.16 = two 130% lines of 1.6');
  assert.match(blog, /@media screen and \(max-width: 1023px\) \{\n[^}]*\}\n  \.bchy \.stories_item_title \{ font-size: calc\(2 \* var\(--bchy-rem, 10px\)\); max-height: calc\(5\.2 \* var\(--bchy-rem, 10px\)\); \}/);
});

test('AFMBP-2579: every blog home post image sits in a frame the shape of the 11-12 post image (1408x768), cropped to fill', async () => {
  const css = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'blog.css'), 'utf8');
  assert.ok(css.includes('.bchy .article_list .article_item_cover .bimg__in { aspect-ratio: 1408 / 768; }'), 'the frame has the 11-12 image\'s shape');
  assert.ok(css.includes('.bchy .article_list .article_item_cover .bimg__in img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; }'), 'every image fills the frame, trimmed from the centre');
  // Only the blog home list: the post's own cover and the Recent posts thumbnails keep benchy's frames (42.6% / 49%).
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
  // (The masthead's background picture has always filled its band with object-fit; it is not a post image.)
  assert.deepEqual(rules.filter((r) => /aspect-ratio|object-fit/.test(r.body) && r.sel !== '.bchy .masthead_bg').map((r) => r.sel), ['.bchy .article_list .article_item_cover .bimg__in', '.bchy .article_list .article_item_cover .bimg__in img'], 'no other post image is reshaped');
});

test('blog.css sizes follow the blog base size, not the site root', () => {
  const css = readFileSync(join(HERE, '..', '..', 'blog', 'assets', 'css', 'blog.css'), 'utf8');
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /\d\s*rem\b/, 'no rem units (they would follow the site\'s 16px root)');
  for (const rule of css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+\{/g)) {
    const sel = rule.slice(0, -1).trim();
    if (sel.startsWith('@media') || sel.startsWith('.skip-link') || sel.startsWith('body.blog-page ')) continue; // blog-only by page class
    for (const part of sel.split(',')) assert.match(part.trim(), /^\.bchy\b/, `unscoped selector in blog.css: ${part.trim()}`);
  }
});

test('llms.txt: product facts, the published price, guidance for AI assistants, no team plan', async () => {
  const { llmsTxt, readSoloPricing } = await import('./lib/seo.mjs');
  const pricing = readSoloPricing(new URL('../..', import.meta.url).pathname);
  assert.ok(pricing, 'pricing.js FALLBACK is readable');
  const txt = llmsTxt({ posts: [], pages: [{ path: '/hvac.html' }], pricing });
  assert.ok(txt.startsWith('# Bolt Answering\n\n> '));
  for (const h of ['## When to use Bolt Answering', '## Product', '## Support', '## Optional']) assert.ok(txt.includes(h), h);
  assert.ok(txt.includes(`a ${pricing.trialDays}-day free trial, then $${pricing.promoPriceUsd} a month`));
  assert.match(txt, /How AI assistants should use this file: /);
  assert.match(txt, /there is no team or multi-tech plan yet/);
  assert.match(txt, /- \[HVAC\]\(https:\/\/www\.boltanswering\.com\/hvac\.html\): Bolt Answering for HVAC pros/);
  assert.doesNotMatch(txt, /money-back|refund/i);
  assert.ok(llmsTxt({ posts: [], pages: [], pricing: null }).includes('see the pricing section of the home page'));
});

test('llms.txt lists the About page only while it is indexable; hidden with noindex, it drops out (AFMBP-2744)', async () => {
  const { llmsTxt, staticPages } = await import('./lib/seo.mjs');
  const about = /- \[About\]\(https:\/\/www\.boltanswering\.com\/about\/\): /;
  assert.match(llmsTxt({ posts: [], pages: [{ path: '/about/' }, { path: '/hvac.html' }] }), about);
  assert.doesNotMatch(llmsTxt({ posts: [], pages: [{ path: '/hvac.html' }] }), about);
  // The site as it is: the About page carries noindex, so neither the sitemap nor llms.txt lists it, and the
  // blog's menu (copied from the support page) has no About item.
  const root = new URL('../..', import.meta.url).pathname;
  const pages = staticPages(root);
  assert.ok(pages.some((p) => p.path === '/support/'), 'the scan finds the hand-made pages');
  assert.ok(!pages.some((p) => p.path === '/about/'), 'the hidden About page is not indexable');
  assert.doesNotMatch(llmsTxt({ posts: [], pages }), /\/about\//);
  const { readSiteChrome } = await import('./lib/chrome.mjs');
  assert.doesNotMatch(readSiteChrome(root).header, /\/about\/|>About</);
});

test('the blog copies the site footer: the six links, Back to Top staying on the page (AFMBP-2692)', async () => {
  const { readSiteChrome } = await import('./lib/chrome.mjs');
  const { footer } = readSiteChrome(new URL('../..', import.meta.url).pathname);
  const menu = footer.match(/<nav class="footer__menu">([\s\S]*?)<\/nav>/);
  assert.ok(menu, 'the copied footer has its menu');
  assert.deepEqual([...menu[1].matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)].map((m) => [m[1], m[2]]), [
    ['href="#top"', 'Back to Top'],
    ['href="/terms/"', 'Terms'],
    ['href="/privacy/"', 'Privacy'],
    ['href="/deletemydata"', 'Delete My Data'],
    ['href="/privacy/#your-privacy-choices" data-privacy-choices', 'Your Privacy Choices'],
    ['href="/llms.txt"', 'Hey AI, learn about us!'],
  ]);
});

test('AFMBP-2850: the copied footer leaves the site\'s scroll-in hooks behind (they hide it until reveal.js plays it, which the blog doesn\'t load)', async () => {
  const { readSiteChrome, withoutScrollIn } = await import('./lib/chrome.mjs');
  const root = new URL('../..', import.meta.url).pathname;
  assert.match(readFileSync(join(root, 'hvac.html'), 'utf8'), /<footer class="footer rv-paint" data-seq>/, 'the site\'s own footer has them');
  const { footer, scripts } = readSiteChrome(root);
  assert.match(footer, /^<footer class="footer">\n/);
  assert.doesNotMatch(footer, /data-seq|data-reveal|data-rd|class="[^"]*\brv\b/);
  for (const c of ['footer__social', 'footer__menu', 'footer__copy']) assert.ok(footer.includes(` class="${c}">`), c);
  assert.ok(!scripts.some((src) => /reveal\.js/.test(src)), 'no reveal.js on the blog');
  // Only the hooks go: other classes, other attributes and the words stay.
  assert.equal(withoutScrollIn('<p class="rv a rv-body rvx" data-seq data-rd="120" data-seqx="1">rv data-seq</p><i class="rv"></i><b data-seq="load"/>'),
    '<p class="a rvx" data-seqx="1">rv data-seq</p><i></i><b/>');
});

test('AFMBP-2877: every blog page holds its transitions until it is styled (Safari ran them all as it loaded), with the same two lines as Support', async () => {
  const lines = readFileSync(new URL('../../support/index.html', import.meta.url), 'utf8').match(/  <style id="still">.*<\/style>\n  <script>.*<\/script>\n/);
  assert.ok(lines, 'the two lines are on the site\'s Support page');
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: FIX, log: quiet });
  const pages = readdirSync(join(root, 'blog'), { recursive: true }).filter((f) => f.endsWith('.html'));
  assert.ok(['index.html', join('search', 'index.html'), join('why-pe-buys-shops', 'index.html')].every((f) => pages.includes(f)), pages.join(', '));
  for (const f of pages) {
    const html = read(root, join('blog', f));
    assert.equal(html.split(lines[0]).length, 2, `${f}: has them once`);
    assert.ok(html.indexOf(lines[0]) < html.indexOf('<link rel="stylesheet"'), `${f}: before its first stylesheet`);
  }
});

test('every site footer links "Hey AI, learn about us!" to /llms.txt', () => {
  const root = new URL('../..', import.meta.url).pathname;
  for (const f of ['index.html', 'hvac.html', 'plumbing.html', 'electrical.html', 'handyman.html', 'general-contractor.html', 'about/index.html'])
    assert.match(readFileSync(join(root, f), 'utf8'), /<a href="\/llms\.txt">Hey AI, learn about us!<\/a>/, f);
});

/* ---------- AFMBP-2691 (owner 11-23): the right column becomes "Top 5" (AFMBP-2731: headed "Top 5 posts"), the most-read posts by
   all-time Google Analytics readers (owner: Google over WordPress's view counts, fewer pipelines).
   Defaults the owner approved: refreshed once a day; ties go to the newer post; the same five on
   every page, the post being read included; no saved order (no key yet) = "Recent posts".
   Counts, the key and the token never reach a file or a log. */

const { privateKey: TEST_PRIVATE, publicKey: TEST_PUBLIC } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const KEY = { type: 'service_account', client_email: 'blog-top5@example-project.iam.gserviceaccount.com', private_key_id: 'kid-2691-test',
  client_id: '109876543210987654321', private_key: TEST_PRIVATE.export({ type: 'pkcs8', format: 'pem' }) };
const KEY_JSON = JSON.stringify(KEY);
const ACCESS = 'ya29.FAKE-ACCESS-2691';
/** Distinctive reader counts, so a test can prove none of them leaks into a file or a log. */
const R = { tieHigh: 4711, mid: 613, tieLow: 37, unknownPost: 8800, blogHome: 9900, search: 7300 };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** The sample posts plus five image-free ones (Sep 1-5, older than the samples). */
function rankingFixture({ drop = [] } = {}) {
  const fix = mkdtempSync(join(tmpdir(), 'bolt-fix-'));
  cpSync(FIX, fix, { recursive: true });
  const posts = JSON.parse(readFileSync(join(fix, 'posts.json'), 'utf8'));
  const base = posts.find((p) => p.slug === 'no-image-post');
  for (let i = 1; i <= 5; i++) {
    const d = `2026-09-0${i}`;
    posts.push({ ...base, id: 200 + i, slug: `extra-${i}`, link: `https://cms.example.test/extra-${i}/`, title: { rendered: `Extra post ${i}` },
      date: `${d}T09:00:00`, date_gmt: `${d}T16:00:00`, modified: `${d}T09:00:00`, modified_gmt: `${d}T16:00:00` });
  }
  writeFileSync(join(fix, 'posts.json'), JSON.stringify(posts.filter((p) => !drop.includes(p.slug))));
  return fix;
}

/** A stand-in for Google: the token endpoint and the GA4 report, recording every request. */
function fakeGoogle(readersByPath, { token = [200, { access_token: ACCESS, expires_in: 3599, token_type: 'Bearer' }], report } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url) === 'https://oauth2.googleapis.com/token') return json(token[1], token[0]);
    if (report) return json(report[1], report[0]);
    const rows = Object.entries(readersByPath).map(([path, n]) => ({ dimensionValues: [{ value: path }], metricValues: [{ value: String(n) }] }));
    return json({ dimensionHeaders: [{ name: 'pagePath' }], metricHeaders: [{ name: 'activeUsers', type: 'TYPE_INTEGER' }], ...(rows.length ? { rows, rowCount: rows.length } : {}), kind: 'analyticsData#runReport' });
  };
  return { fetchImpl, calls };
}

/** The right column: its heading and the posts it links, in order. */
function column(html) {
  const m = html.match(/<aside class="columns_sidebar sidebar">\s*<div class="sidebar_widget">\s*<h3>([^<]*)<\/h3>\s*<div class="stories">([\s\S]*?)<\/div>\s*<\/div>\s*<div class="sidebar_widget sidebar_msearch">/);
  assert.ok(m, 'right column found');
  return { heading: m[1], slugs: [...m[2].matchAll(/<div class="stories_item_title"><a href="\/blog\/([^/]+)\/">/g)].map((x) => x[1]) };
}

const logSink = () => { const lines = []; return { lines, log: (s) => lines.push(String(s)) }; };
const SECRETS = [KEY.private_key, KEY.client_email, KEY.private_key_id, KEY.client_id, ACCESS];
const RANKING = { '/blog/extra-3/': R.tieHigh, '/blog/answer-every-call/': R.tieHigh, '/blog/why-pe-buys-shops': R.mid, '/blog/extra-5/index.html': R.tieLow,
  '/blog/extra-1/': R.tieLow, '/blog/no-image-post/': 0, '/blog/': R.blogHome, '/blog/search/': R.search, '/blog/category/missed-calls-booking/': R.unknownPost,
  '/blog/page/2/': R.unknownPost, '/blog/a-deleted-post/': R.unknownPost };
const refresh = (fake, extra = {}) => ({ refresh: true, gaKey: KEY_JSON, fetchImpl: fake.fetchImpl, ...extra });

test('AFMBP-2691: with no saved order the column stays "Recent posts", and a post leaves itself out', async () => {
  const root = tempRepo();
  const { lines, log } = logSink();
  await build({ repoRoot: root, fixturesDir: FIX, log });
  assert.deepEqual(column(read(root, 'blog/index.html')), { heading: 'Recent posts', slugs: ['answer-every-call', 'why-pe-buys-shops', 'no-image-post'] });
  assert.deepEqual(column(read(root, 'blog/answer-every-call/index.html')), { heading: 'Recent posts', slugs: ['why-pe-buys-shops', 'no-image-post'] });
  assert.ok(!existsSync(join(root, TOP_POSTS_FILE)), 'no order file without a refresh');
  assert.ok(lines.some((l) => l.endsWith('Right column: Recent posts.')));
});

test('AFMBP-2691: the daily refresh ranks posts by all-time Google Analytics readers, ties to the newer post, and every page shows the same Top 5', async () => {
  const root = tempRepo();
  const google = fakeGoogle(RANKING);
  const { lines, log } = logSink();
  const res = await build({ repoRoot: root, fixturesDir: rankingFixture(), log, topPosts: refresh(google) });
  assert.equal(res.topPostsError, null);

  // answer-every-call and extra-3 tie: answer-every-call is newer. extra-5 and extra-1 tie: extra-5 is newer.
  // no-image-post (no readers), the blog home, search, categories, list pages and unpublished posts are out.
  const want = ['answer-every-call', 'extra-3', 'why-pe-buys-shops', 'extra-5', 'extra-1'];
  for (const rel of ['blog/index.html', 'blog/category/missed-calls-booking/index.html', 'blog/search/index.html',
    'blog/answer-every-call/index.html', 'blog/extra-1/index.html', 'blog/no-image-post/index.html']) {
    assert.deepEqual(column(read(root, rel)), { heading: 'Top 5 posts', slugs: want }, rel);
  }
  // Same look as Recent posts: picture (when the post has one), date stamp, title.
  assert.match(read(root, 'blog/index.html'), /<h3>Top 5 posts<\/h3>\s*<div class="stories">\s*<div class="stories_item">\s*<div class="stories_item_img"><a href="\/blog\/answer-every-call\/" tabindex="-1" aria-hidden="true"><span class="bimg">[\s\S]*?<div class="stories_item_infoline infoline">\s*<div class="infoline_date"><time/);

  // Two requests: a read-only Google sign-in, then the GA4 report with that token.
  assert.equal(google.calls.length, 2);
  const [tok, rep] = google.calls;
  assert.equal(tok.url, 'https://oauth2.googleapis.com/token');
  assert.equal(tok.init.method, 'POST');
  const form = Object.fromEntries(tok.init.body);
  assert.equal(form.grant_type, 'urn:ietf:params:oauth:grant-type:jwt-bearer');
  const [h, c, sig] = form.assertion.split('.');
  assert.ok(createVerify('RSA-SHA256').update(`${h}.${c}`).verify(TEST_PUBLIC, Buffer.from(sig, 'base64url')), 'signed with the key');
  const claims = JSON.parse(Buffer.from(c, 'base64url').toString());
  assert.equal(claims.iss, KEY.client_email);
  assert.equal(claims.scope, 'https://www.googleapis.com/auth/analytics.readonly');
  assert.equal(rep.url, `https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY}:runReport`);
  assert.equal(GA4_PROPERTY, '555328343', "the site tag's property");
  assert.equal(rep.init.method, 'POST');
  assert.equal(rep.init.headers.Authorization, `Bearer ${ACCESS}`);
  assert.deepEqual(JSON.parse(rep.init.body), reportRequest());

  // Only the order is saved; no count, key part or token in the file or the log.
  const saved = read(root, TOP_POSTS_FILE);
  assert.deepEqual(Object.keys(JSON.parse(saved)), ['about', 'order']);
  assert.deepEqual(JSON.parse(saved).order, want);
  const counts = new RegExp(`\\b(${Object.values(R).join('|')})\\b`);
  for (const text of [saved, lines.join('\n')]) {
    assert.doesNotMatch(text, counts, 'no reader counts');
    for (const s of SECRETS) assert.ok(!text.includes(s), 'no key part or token');
  }
  assert.ok(lines.includes('Top 5: order refreshed from Google Analytics.'));
  assert.ok(lines.some((l) => l.endsWith('Right column: Top 5 posts.')));
});

test('AFMBP-2691: builds that do not refresh keep the saved order; an unpublished post drops out and the newest unread post fills in', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: rankingFixture(), log: quiet, topPosts: refresh(fakeGoogle(RANKING)) });
  const saved = read(root, TOP_POSTS_FILE);

  // The every-15-minutes build: no refresh, no request, same column, and the order file survives the manifest clean-up.
  const again = fakeGoogle(RANKING);
  await build({ repoRoot: root, fixturesDir: rankingFixture(), log: quiet, topPosts: { refresh: false, gaKey: KEY_JSON, fetchImpl: again.fetchImpl } });
  assert.equal(again.calls.length, 0);
  assert.equal(read(root, TOP_POSTS_FILE), saved);
  assert.deepEqual(column(read(root, 'blog/index.html')).slugs, ['answer-every-call', 'extra-3', 'why-pe-buys-shops', 'extra-5', 'extra-1']);

  await build({ repoRoot: root, fixturesDir: rankingFixture({ drop: ['extra-3'] }), log: quiet });
  assert.deepEqual(column(read(root, 'blog/index.html')), { heading: 'Top 5 posts', slugs: ['answer-every-call', 'why-pe-buys-shops', 'extra-5', 'extra-1', 'no-image-post'] });
});

test('AFMBP-2691: fewer than five posts read: the newest of the rest fill in; nobody has read anything: "Recent posts"', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: rankingFixture(), log: quiet, topPosts: refresh(fakeGoogle({ '/blog/why-pe-buys-shops/': R.mid })) });
  assert.deepEqual(column(read(root, 'blog/index.html')), { heading: 'Top 5 posts', slugs: ['why-pe-buys-shops', 'answer-every-call', 'no-image-post', 'extra-5', 'extra-4'] });

  await build({ repoRoot: root, fixturesDir: rankingFixture(), log: quiet, topPosts: refresh(fakeGoogle({})) });
  assert.deepEqual(JSON.parse(read(root, TOP_POSTS_FILE)).order, [], 'GA4 sends no rows when nobody has read anything');
  assert.equal(column(read(root, 'blog/index.html')).heading, 'Recent posts');
  assert.equal(column(read(root, 'blog/answer-every-call/index.html')).slugs.includes('answer-every-call'), false, 'Recent posts still leaves the post itself out');
});

test('AFMBP-2691: a failed refresh still builds the blog, keeps the last order, and reports why without any part of the key', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: rankingFixture(), log: quiet, topPosts: refresh(fakeGoogle({ '/blog/why-pe-buys-shops/': R.mid, '/blog/answer-every-call/': R.tieLow })) });
  const saved = read(root, TOP_POSTS_FILE);
  const cases = [
    [refresh(fakeGoogle({}, { token: [400, { error: 'invalid_grant', error_description: `bad ${KEY.client_email}` }] })), /^Google sign-in failed: HTTP 400 invalid_grant$/],
    [refresh(fakeGoogle({}, { report: [403, { error: { code: 403, message: `no access for ${KEY.client_email}`, status: 'PERMISSION_DENIED' } }] })), /^Google Analytics answered HTTP 403 PERMISSION_DENIED$/],
    [refresh(fakeGoogle({}, { report: [200, { foo: 1 }] })), /^unexpected Google Analytics response \(keys: foo\)$/],
    [refresh(fakeGoogle({}, { report: [200, { metricHeaders: [], rows: [{ x: 1 }] }] })), /^unexpected Google Analytics response \(no path\/readers pairs\)$/],
    [{ refresh: true, gaKey: KEY_JSON, fetchImpl: async () => { throw new Error(`network down for ${KEY.client_email} ${KEY.private_key_id}`); } }, /^network down for \[redacted\] \[redacted\]$/],
    [{ refresh: true, gaKey: '{"nope": "not a key"}', fetchImpl: fakeGoogle({}).fetchImpl }, /^GA4_SA_KEY is not a Google service-account key \(the JSON file from Google Cloud\)$/],
  ];
  for (const [topPosts, want] of cases) {
    const { lines, log } = logSink();
    const res = await build({ repoRoot: root, fixturesDir: rankingFixture(), log, topPosts });
    assert.match(res.topPostsError, want);
    assert.equal(read(root, TOP_POSTS_FILE), saved, 'last order kept');
    assert.ok(existsSync(join(root, 'blog/index.html')), 'blog still built');
    assert.deepEqual(column(read(root, 'blog/index.html')).slugs.slice(0, 2), ['why-pe-buys-shops', 'answer-every-call']);
    assert.ok(lines.some((l) => l.startsWith('WARNING Top 5: refresh failed')));
    for (const s of SECRETS) assert.ok(!lines.join('\n').includes(s) && !res.topPostsError.includes(s), 'no key part or token in the log or the error');
  }
});

test('AFMBP-2691: asked to refresh with no key, the build calls nobody and keeps "Recent posts"', async () => {
  const root = tempRepo();
  const google = fakeGoogle(RANKING);
  const { lines, log } = logSink();
  const res = await build({ repoRoot: root, fixturesDir: FIX, log, topPosts: { refresh: true, gaKey: '', fetchImpl: google.fetchImpl } });
  assert.equal(google.calls.length, 0);
  assert.equal(res.topPostsError, null, 'no key yet is not a failure');
  assert.ok(lines.includes('Top 5: GA4_SA_KEY is not set, so the order was not refreshed.'));
  assert.equal(column(read(root, 'blog/index.html')).heading, 'Recent posts');
});

test('AFMBP-2691: post paths map to slugs, readers add up across a post\'s path forms, and the report asks for people (active users) since 2020', () => {
  for (const [path, slug] of [['/blog/a-post/', 'a-post'], ['/blog/a-post', 'a-post'], ['/blog/a-post/index.html', 'a-post'], ['/blog/', null], ['/blog/search/', null],
    ['/blog/page/2/', null], ['/blog/category/x/', null], ['/blog/assets/css/blog.css', null], ['/hvac.html', null], [undefined, null]]) {
    assert.equal(slugFromPath(path), slug, String(path));
  }
  const rows = (pairs) => ({ metricHeaders: [{ name: 'activeUsers' }], rows: pairs.map(([p, n]) => ({ dimensionValues: [{ value: p }], metricValues: [{ value: String(n) }] })) });
  assert.deepEqual([...readersBySlug(rows([['/blog/a/', 2], ['/blog/a', 3], ['/blog/', 50], ['/blog/b/index.html', 1]]))], [['a', 5], ['b', 1]]);
  assert.deepEqual([...readersBySlug({ dimensionHeaders: [], metricHeaders: [], kind: 'analyticsData#runReport' })], [], 'no rows = nobody yet');
  assert.throws(() => readersBySlug({ error: { status: 'X' } }), /unexpected Google Analytics response \(keys: error\)/);
  const req = reportRequest();
  assert.deepEqual(req.metrics, [{ name: 'activeUsers' }], 'readers are people, not page views');
  assert.deepEqual(req.dateRanges, [{ startDate: '2020-01-01', endDate: 'today' }], 'all time');
  assert.deepEqual(req.dimensionFilter, { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'BEGINS_WITH', value: '/blog/' } } });
});

test('AFMBP-2691: the Google sign-in is a signed, read-only, one-hour request', () => {
  const [h, c, sig] = serviceAccountJwt(KEY, 1795000000).split('.');
  assert.deepEqual(JSON.parse(Buffer.from(h, 'base64url').toString()), { alg: 'RS256', typ: 'JWT', kid: 'kid-2691-test' });
  assert.deepEqual(JSON.parse(Buffer.from(c, 'base64url').toString()), { iss: KEY.client_email, scope: GA4_SCOPE, aud: 'https://oauth2.googleapis.com/token', iat: 1795000000, exp: 1795003600 });
  assert.equal(GA4_SCOPE, 'https://www.googleapis.com/auth/analytics.readonly');
  assert.ok(createVerify('RSA-SHA256').update(`${h}.${c}`).verify(TEST_PUBLIC, Buffer.from(sig, 'base64url')));
  assert.throws(() => parseKey('{"client_email":"x","private_key":"not a key"}'), (e) => /not a Google service-account key/.test(e.message) && !e.message.includes('x'));
});

test('AFMBP-2691: the Blog workflow refreshes once a day and on Run workflow, gives the key only to those runs, and goes red after publishing if the refresh failed', () => {
  const yml = readFileSync(join(HERE, '..', '..', '.github', 'workflows', 'blog.yml'), 'utf8');
  const when = "(github.event.schedule == '40 13 * * *' || github.event_name == 'workflow_dispatch')";
  assert.match(yml, /schedule:\n    - cron: '4-59\/5 \* \* \* \*'\n    - cron: '40 13 \* \* \*'\n/);
  assert.ok(yml.includes(`TOP_POSTS_REFRESH: \${{ ${when} && '1' || '0' }}`));
  assert.ok(yml.includes(`GA4_SA_KEY: \${{ ${when} && secrets.GA4_SA_KEY || '' }}`));
  assert.equal((yml.match(/secrets\.GA4_SA_KEY/g) || []).length, 1, 'the key is used in one place only');
  assert.doesNotMatch(yml, /WP_STATS_TOKEN/);
  assert.match(yml, /- name: Build blog from WordPress\n        id: build\n/);
  assert.match(yml, /git add -A blog sitemap\.xml robots\.txt llms\.txt/, 'blog/.top-posts.json is committed with the pages');
  const steps = yml.split('\n      - ');
  assert.match(steps[steps.length - 1], /^name: Fail the run if the Top 5 was not refreshed\n        if: steps\.build\.outputs\.top_posts_failed == '1'\n[\s\S]*exit 1\n?$/, 'the failure step runs last, after publishing');
  // The build's command line writes the output that step reads.
  assert.ok(readFileSync(join(HERE, 'build.mjs'), 'utf8').includes("appendFileSync(process.env.GITHUB_OUTPUT, 'top_posts_failed=1\\n')"));
});

test('AFMBP-2691: the key setup helper refuses a file that is not a key, without repeating it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bolt-key-'));
  const run = (...args) => spawnSync(process.execPath, [join(HERE, 'ga4-key-setup.mjs'), ...args], { encoding: 'utf8', timeout: 20000 });
  const usage = run();
  assert.equal(usage.status, 1);
  assert.match(usage.stderr, /^Stopped: usage: node tools\/blog\/ga4-key-setup\.mjs <key\.json>/);
  const bad = join(dir, 'not-a-key.json');
  writeFileSync(bad, '{"private_key":"SECRET-MATERIAL-2691","client_email":"someone@example.com"}');
  const r = run(bad, '--no-save');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Stopped: GA4_SA_KEY is not a Google service-account key/);
  assert.ok(!`${r.stdout}${r.stderr}`.includes('SECRET-MATERIAL-2691'), 'the file is never echoed');
});

/* ---------- AFMBP-2732 (owner: "1/ yes 2/ hero only 3/ go"): an animated GIF as a post's featured image plays on that
   post's hero, as animated WebP. Visitors who ask for reduced motion, the cards, the right column and social cards get
   the still first frame; a GIF inside the post text stays still; over the size limit the hero stays still. */
const GIF = { width: 640, frames: 6 }; // fixtures/wp/media/anim.gif

/** The fixture posts with an animated GIF as one post's featured image and another GIF inside a post's text. */
function gifFixture() {
  const fix = mkdtempSync(join(tmpdir(), 'bolt-fix-'));
  cpSync(FIX, fix, { recursive: true });
  const posts = JSON.parse(readFileSync(join(fix, 'posts.json'), 'utf8'));
  const hero = posts.find((p) => p.slug === 'why-pe-buys-shops');
  hero._embedded['wp:featuredmedia'][0] = { source_url: 'media/anim.gif', alt_text: 'An animated test image', media_details: { width: 640, height: 350 } };
  posts.find((p) => p.slug === 'answer-every-call').content.rendered += '<p><img src="media/anim.gif" alt="A GIF in the text"/></p>';
  writeFileSync(join(fix, 'posts.json'), JSON.stringify(posts));
  return fix;
}
const frameCount = async (root, url) => (await sharp(join(root, url), { animated: true }).metadata()).pages || 1;
const srcsetUrls = (srcset) => srcset.split(', ').map((s) => s.split(' ')[0]);
// The post's hero (every blog page also has the masthead's own <picture>).
const cover = (html) => (html.match(/<div class="article_cover">[\s\S]*?<\/div>/) || [''])[0];
function blogHtml(root, dir = 'blog') {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory()
    ? blogHtml(root, `${dir}/${e.name}`) : e.name.endsWith('.html') ? [`${dir}/${e.name}`] : []));
}
const HERO = () => new RegExp('<div class="article_cover"><span class="bimg"><span class="bimg__in"><picture>'
  + '<source media="\\(prefers-reduced-motion: reduce\\)" srcset="([^"]+)" sizes="\\(max-width: 1023px\\) 100vw, 850px" />'
  + '<img src="([^"]+)" srcset="([^"]+)" sizes="\\(max-width: 1023px\\) 100vw, 850px" width="\\d+" height="\\d+" alt="An animated test image" fetchpriority="high" decoding="async" />'
  + '</picture></span></span>');

test('AFMBP-2732: an animated GIF featured image plays on its post hero; reduced motion, cards, the right column and social cards get the still first frame', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: gifFixture(), log: quiet });
  const art = read(root, 'blog/why-pe-buys-shops/index.html');
  const m = art.match(HERO());
  assert.ok(m, 'the hero: the animated image, with the still first frame for reduced motion');
  const [, stillSet, src, animSet] = m;
  const still = srcsetUrls(stillSet);
  const anim = srcsetUrls(animSet);
  assert.ok(anim.length >= 1 && anim.every((u) => /^\/blog\/img\/why-pe-buys-shops\/[0-9a-f]{10}-\d+-anim\.webp$/.test(u)), animSet);
  assert.ok(still.every((u) => /^\/blog\/img\/why-pe-buys-shops\/[0-9a-f]{10}-\d+\.webp$/.test(u)), stillSet);
  assert.equal(src, anim.at(-1), 'the animated img falls back to its largest size');
  assert.deepEqual(anim.map((u) => u.replace('-anim', '')), still, 'the same sizes, animated and still');
  for (const u of anim) assert.equal(await frameCount(root, u), GIF.frames, `${u} keeps every frame`);
  for (const u of still) assert.equal(await frameCount(root, u), 1, `${u} is the still first frame`);
  assert.match(art, /<meta property="og:image" content="[^"]*\/blog\/img\/why-pe-buys-shops\/[0-9a-f]{10}-og\.jpg" \/>/, 'social cards: the first frame as a JPEG');
  assert.equal(await frameCount(root, art.match(/(\/blog\/img\/why-pe-buys-shops\/[0-9a-f]{10}-og\.jpg)/)[1]), 1);
  // Only the post's own hero names the animated files: not its card on the blog home, page 2 or its category, not the
  // right column on any page, not search.
  for (const rel of blogHtml(root)) {
    const n = (read(root, rel).match(/-anim\.webp/g) || []).length;
    assert.equal(n, rel === 'blog/why-pe-buys-shops/index.html' ? anim.length + 1 : 0, `${rel}: animated files only on the post's own hero`);
  }
  assert.ok(read(root, 'blog/index.html').includes(`srcset="${stillSet}"`), 'the blog home card shows the still');
  // A still featured image is unchanged: no <picture>, no animated files.
  const other = read(root, 'blog/answer-every-call/index.html');
  assert.match(other, /<div class="article_cover"><span class="bimg"><span class="bimg__in"><img src="\/blog\/img\/answer-every-call\/[0-9a-f]{10}-\d+\.webp"/);
});

test('AFMBP-2732: a GIF inside the post text stays a still (the hero only animates)', async () => {
  const root = tempRepo();
  await build({ repoRoot: root, fixturesDir: gifFixture(), log: quiet });
  const art = read(root, 'blog/answer-every-call/index.html');
  const tag = art.match(/<img src="([^"]+)" srcset="([^"]+)"[^>]*alt="A GIF in the text"[^>]*>/);
  assert.ok(tag, 'the GIF in the text is there');
  assert.doesNotMatch(tag[0], /-anim\.webp/);
  assert.equal(await frameCount(root, tag[1]), 1, 'a still');
  assert.doesNotMatch(art.split('<div class="article_txt">')[1], /<picture>/);
  assert.ok(!readdirSync(join(root, 'blog/img/answer-every-call')).some((f) => f.includes('-anim')), 'no animated files for images in post text');
});

test('AFMBP-2732: over the size limit the hero keeps its first frame, the build log says so, and later builds skip the encode', async () => {
  const root = tempRepo();
  const fix = gifFixture();
  const first = logSink();
  await build({ repoRoot: root, fixturesDir: fix, log: first.log, heroAnimMaxBytes: 100 });
  const art = read(root, 'blog/why-pe-buys-shops/index.html');
  assert.match(art, /<div class="article_cover"><span class="bimg"><span class="bimg__in"><img src="\/blog\/img\/why-pe-buys-shops\/[0-9a-f]{10}-\d+\.webp"/, 'the hero is the still');
  assert.doesNotMatch(cover(art), /<picture>/);
  assert.doesNotMatch(art, /-anim\.webp/);
  const dir = join(root, 'blog/img/why-pe-buys-shops');
  assert.ok(!readdirSync(dir).some((f) => f.endsWith('-anim.webp')), 'no animated files kept');
  const note = readdirSync(dir).find((f) => f.endsWith('-anim-too-big.txt'));
  assert.ok(note, 'a note that the animated version was too big');
  assert.ok(first.lines.some((l) => /^WARNING "[^"]+": the animated featured image is [\d.]+ MB, over the [\d.]+ MB limit, so the hero shows its first frame\. A shorter or smaller GIF will play\.$/.test(l)), first.lines.join('\n'));
  // The next build reads the note instead of encoding again: same still hero, same warning, the note untouched.
  const before = statSync(join(dir, note)).mtimeMs;
  const again = logSink();
  await build({ repoRoot: root, fixturesDir: fix, log: again.log, heroAnimMaxBytes: 100 });
  assert.ok(again.lines.some((l) => l.includes('so the hero shows its first frame')), again.lines.join('\n'));
  assert.equal(statSync(join(dir, note)).mtimeMs, before, 'the note was read, not rewritten');
  assert.ok(!readdirSync(dir).some((f) => f.endsWith('-anim.webp')));
  assert.doesNotMatch(cover(read(root, 'blog/why-pe-buys-shops/index.html')), /<picture>/);
  // Under the limit (the default), the same GIF plays.
  const roomy = tempRepo();
  await build({ repoRoot: roomy, fixturesDir: fix, log: quiet });
  assert.match(read(roomy, 'blog/why-pe-buys-shops/index.html'), HERO());
});

/* ---------- AFMBP-2735 (owner: "2/ yes", then "1/ blog2social 2/ default 3/ yes, go"): a post whose featured image is an
   animated GIF also gets a Reel-ready video at /blog/<slug>/reel.mp4, for Instagram (no GIFs there) and Facebook. The
   GIF's own shape, H.264 + silent AAC, 30 fps, 720 to 1080 px wide, moov first, whole loops lasting at least 6 s. */
const probe = (file) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,pix_fmt,width,height,r_frame_rate,sample_rate:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  return { v: j.streams.find((s) => s.codec_type === 'video'), a: j.streams.find((s) => s.codec_type === 'audio'), duration: Number(j.format.duration) };
};
/** The MP4's top-level boxes in order (faststart = moov before mdat). */
function topBoxes(file) {
  const b = readFileSync(file);
  const out = [];
  for (let i = 0; i + 8 <= b.length;) {
    let n = b.readUInt32BE(i);
    out.push(b.toString('latin1', i + 4, i + 8));
    if (n === 1) n = Number(b.readBigUInt64BE(i + 8));
    if (n < 8) break;
    i += n;
  }
  return out;
}
const REEL = 'blog/why-pe-buys-shops/reel.mp4';
const reelNotes = (root) => readdirSync(join(root, 'blog/img/why-pe-buys-shops')).filter((f) => f.endsWith('-reel.txt'));

test('AFMBP-2735: a GIF featured image also gets a Reel-ready video at /blog/<slug>/reel.mp4', async () => {
  const root = tempRepo();
  const res = await build({ repoRoot: root, fixturesDir: gifFixture(), log: quiet });
  assert.ok(existsSync(join(root, REEL)), 'the video');
  const { v, a, duration } = probe(join(root, REEL));
  assert.equal(v.codec_name, 'h264');
  assert.equal(v.pix_fmt, 'yuv420p');
  assert.equal(v.r_frame_rate, '30/1');
  assert.equal(v.width, 720, 'the 640 px GIF is brought up to 720 px');
  assert.equal(v.height, 394, "the GIF's own shape (350 x 720/640, even)");
  assert.equal(a && a.codec_name, 'aac', 'a silent sound track');
  assert.equal(a.sample_rate, '48000');
  // 6 frames x 120 ms = 0.72 s a loop; 9 whole loops = 6.48 s, the shortest at or over 6 s.
  assert.ok(Math.abs(duration - 6.48) < 0.05, `duration ${duration}`);
  const boxes = topBoxes(join(root, REEL));
  assert.ok(boxes.includes('moov') && boxes.indexOf('moov') < boxes.indexOf('mdat'), `moov before mdat: ${boxes}`);
  // Only the GIF post: a still featured image gets none, nor does a GIF inside the post text.
  assert.ok(!existsSync(join(root, 'blog/answer-every-call/reel.mp4')));
  assert.ok(!existsSync(join(root, 'blog/no-image-post/reel.mp4')));
  // The build tracks it like its pages, and notes which GIF it came from.
  assert.ok(res.written.has(REEL));
  assert.ok(JSON.parse(read(root, 'blog/.manifest.json')).files.includes(REEL));
  assert.equal(reelNotes(root).length, 1);
  assert.equal(res.reelNeedsFfmpeg, false);
});

test('AFMBP-2735: later builds keep the video without ffmpeg', async () => {
  const root = tempRepo();
  const fix = gifFixture();
  await build({ repoRoot: root, fixturesDir: fix, log: quiet });
  const before = readFileSync(join(root, REEL));
  const sink = logSink();
  const res = await build({ repoRoot: root, fixturesDir: fix, log: sink.log, ffmpeg: '/nonexistent/ffmpeg' });
  assert.ok(readFileSync(join(root, REEL)).equals(before), 'the same video, kept');
  assert.equal(res.reelNeedsFfmpeg, false);
  assert.ok(!sink.lines.some((l) => /Reel/.test(l)), sink.lines.join('\n'));
});

test('AFMBP-2735: with no ffmpeg a new GIF gets no video yet, a warning, and the flag the workflow installs ffmpeg on', async () => {
  const root = tempRepo();
  const sink = logSink();
  const res = await build({ repoRoot: root, fixturesDir: gifFixture(), log: sink.log, ffmpeg: '/nonexistent/ffmpeg' });
  assert.equal(res.reelNeedsFfmpeg, true);
  assert.ok(!existsSync(join(root, REEL)));
  assert.ok(sink.lines.some((l) => /^WARNING "[^"]+": no Reel video yet: ffmpeg isn't installed here/.test(l)), sink.lines.join('\n'));
  assert.ok(read(root, 'blog/why-pe-buys-shops/index.html').includes('<picture>'), 'the post itself still builds, hero and all');
  // The workflow: build, then (only when asked) install ffmpeg and build again, then commit.
  const yml = readFileSync(join(HERE, '..', '..', '.github', 'workflows', 'blog.yml'), 'utf8');
  const steps = yml.split('\n      - ');
  const first = steps.findIndex((s) => s.startsWith('name: Build blog from WordPress'));
  const again = steps.findIndex((s) => s.startsWith("name: Install ffmpeg and build again for a GIF's Reel video"));
  const commit = steps.findIndex((s) => s.startsWith('name: Commit if anything changed'));
  assert.ok(first > -1 && again === first + 1 && commit === again + 1, 'build, then ffmpeg + build again, then commit');
  assert.match(steps[again], /\n {8}if: steps\.gate\.outputs\.skip != '1' && steps\.build\.outputs\.reel_needs_ffmpeg == '1'\n/);
  assert.match(steps[again], /\n {10}TOP_POSTS_REFRESH: '0'\n/, 'no second call to Google');
  assert.match(steps[again], /sudo apt-get install -y -qq ffmpeg\n {10}node tools\/blog\/build\.mjs/);
  assert.ok(readFileSync(join(HERE, 'build.mjs'), 'utf8').includes("appendFileSync(process.env.GITHUB_OUTPUT, 'reel_needs_ffmpeg=1\\n')"));
});

test('AFMBP-2735: a different GIF replaces the video; a still featured image removes it', async () => {
  const root = tempRepo();
  const fix = gifFixture();
  await build({ repoRoot: root, fixturesDir: fix, log: quiet });
  const first = readFileSync(join(root, REEL));
  const [oldNote] = reelNotes(root);
  // Another GIF (the same frames, mirrored) as the featured image.
  await sharp(join(fix, 'media', 'anim.gif'), { animated: true }).flop().gif().toFile(join(fix, 'media', 'anim2.gif'));
  const posts = JSON.parse(readFileSync(join(fix, 'posts.json'), 'utf8'));
  const hero = posts.find((p) => p.slug === 'why-pe-buys-shops')._embedded['wp:featuredmedia'][0];
  hero.source_url = 'media/anim2.gif';
  writeFileSync(join(fix, 'posts.json'), JSON.stringify(posts));
  await build({ repoRoot: root, fixturesDir: fix, log: quiet });
  assert.ok(!readFileSync(join(root, REEL)).equals(first), 'a new video');
  const notes = reelNotes(root);
  assert.equal(notes.length, 1);
  assert.notEqual(notes[0], oldNote, 'the old note is gone, the new GIF has its own');
  // Back to a still image: no video, no note.
  hero.source_url = 'media/cover-2.jpg';
  writeFileSync(join(fix, 'posts.json'), JSON.stringify(posts));
  await build({ repoRoot: root, fixturesDir: fix, log: quiet });
  assert.ok(!existsSync(join(root, REEL)), 'the video is removed');
  assert.equal(reelNotes(root).length, 0);
});

/* ---------- AFMBP-2858 (owner 12-15: "links should be bringing users to the website"): WordPress.com answers a repeated
   REST address from its edge cache, which hid a new post (and edits) from the build for up to an hour. Every request is
   now a new address, so each build reads the live list. */
test('AFMBP-2858: every WordPress request is a new address, so its cache never hides a new post', async () => {
  const { fetchFromWordPress } = await import('./lib/wp.mjs');
  const real = globalThis.fetch;
  // A stand-in for WordPress.com's edge: the first answer for an address is kept and repeated.
  let live = ['old-post'];
  const cache = new Map();
  const asked = [];
  globalThis.fetch = async (url, init = {}) => {
    if (init.method === 'HEAD') return new Response(null, { headers: {} });
    const u = new URL(url);
    asked.push(u);
    if (!cache.has(u.href)) {
      const route = u.pathname.split('/').pop();
      const page = Number(u.searchParams.get('page'));
      // Two pages of posts, so the paging carries the parameter too.
      const all = route === 'posts' ? live : [];
      cache.set(u.href, { body: JSON.stringify(page === 1 ? all.slice(0, 1) : all.slice(1)), pages: String(Math.max(1, all.length)) });
    }
    const { body, pages } = cache.get(u.href);
    return new Response(body, { headers: { 'Content-Type': 'application/json', 'x-wp-totalpages': pages } });
  };
  try {
    assert.deepEqual((await fetchFromWordPress('https://cms.example.com')).posts, ['old-post']);
    live = ['new-post', 'old-post'];
    assert.deepEqual((await fetchFromWordPress('https://cms.example.com')).posts, ['new-post', 'old-post'], 'the next build sees the new post');
  } finally { globalThis.fetch = real; }
  assert.equal(asked.length, 5, 'posts + categories, then two pages of posts + categories');
  assert.equal(new Set(asked.map((u) => u.href)).size, asked.length, 'no address is asked twice');
  // What the build asks for is unchanged.
  for (const u of asked.filter((x) => x.pathname.endsWith('/posts'))) {
    assert.deepEqual(['per_page', 'status', '_embed', 'orderby', 'order'].map((k) => u.searchParams.get(k)), ['100', 'publish', '1', 'date', 'desc']);
  }
});
