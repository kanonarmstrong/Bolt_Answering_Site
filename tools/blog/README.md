# Bolt blog (WordPress → boltanswering.com/blog)

You write in WordPress. When you publish, GitHub rebuilds the blog as plain, fast pages at
`https://www.boltanswering.com/blog/`, using the Benchy template in Bolt's colors. WordPress itself
stays out of search results; only the boltanswering.com pages are indexed.

```
WordPress (cms.boltanswering.com)  --publish-->  GitHub Actions "Blog"  --commit-->  GitHub Pages
        you write here                         tools/blog/build.mjs           boltanswering.com/blog
```

Built in for Google and AI search: article and breadcrumb structured data, FAQ structured data
(automatic when a post has an "FAQ" heading), canonical URLs, Open Graph cards, `sitemap.xml`,
`robots.txt` (all crawlers allowed, including AI), `llms.txt`, an RSS feed, responsive WebP images,
and an IndexNow ping to Bing on every change.

## One-time setup

GitHub checks WordPress for published posts every 5 minutes, so no GitHub token is needed. The
site's WordPress.com plan takes plugins (it runs on WordPress.com's plugin hosting), so install
the Bolt Blog Connector (step 6). Without it, a WordPress post link, which is what sharing plugins
such as Blog2Social post, opens the WordPress copy instead of boltanswering.com/blog.

1. **WordPress.com site** at `cms.boltanswering.com` (CNAME at Namecheap → the value WordPress.com
   gives you; then make it the primary domain).
2. **Privacy:** WordPress.com → Settings → General → Privacy → **Public** with **Discourage search
   engines** checked. Never **Private** or **Coming soon**: both block the build from reading posts.
3. **Delete the sample "Hello world!" post** (and anything else you don't want public). Every
   published post goes to boltanswering.com/blog.
4. **GitHub variable:** repo → Settings → Secrets and variables → Actions → Variables →
   `WP_BASE_URL` = `https://cms.boltanswering.com`. The build finds the WordPress.com API itself.
5. **Google Search Console and Bing Webmaster Tools:** add the site and submit
   `https://www.boltanswering.com/sitemap.xml`.
6. **Bolt Blog Connector** (AFMBP-2734): WordPress → Plugins → Add New Plugin → Upload Plugin →
   `bolt-blog-connector.zip` (a `bolt-blog-connector` folder holding
   `tools/blog/wordpress/bolt-blog-connector.php`) → Install Now → Activate. Settings → Bolt Blog:
   leave **Redirect visitors** on. Every WordPress link then forwards (301) to the same page on
   boltanswering.com/blog, keeping tracking tags such as `utm_source` and Facebook's `fbclid`;
   feeds go to the public feed. Logged-in users and previews are never forwarded. If a logged-out
   visit still shows the WordPress copy a few minutes later, clear the site's cache in WordPress.com.

**Publishing:** a post appears a few minutes after it is published (GitHub sometimes runs
schedules late). For an immediate rebuild: GitHub → Actions → "Blog" → Run workflow.

**Sharing:** until a post's page is on the site, a link to it has nowhere to land. Let social
shares (Blog2Social) go out at least 30 minutes after the post's own publish time.

**Optional, instant rebuilds:** Settings → Bolt Blog → paste a GitHub fine-grained token for this
repo only with "Contents: Read and write". Each publish then rebuilds the blog at once instead
of at the next 5-minute check.

## Writing a post that does well in search and AI answers

- **Title:** plain words a contractor would search for. If your editor shows WordPress.com's
  **SEO** panel (Jetpack), its **title** and **description** fields are used for search results;
  otherwise the post title and the **Excerpt** are.
- **Search description / Excerpt:** one or two sentences, ~150 characters, answering the question
  directly.
- **Featured image:** always set one, and fill in its **Alt text** in the Media Library. The build
  warns about any image missing alt text. Images are resized and converted automatically; upload the
  original.
- **Category:** pick one. Each category gets its own page.
- **FAQ:** add a heading named exactly **FAQ** (or "Frequently asked questions"), then each question
  as a smaller heading (or a bold line ending in "?") followed by its answer. That section is marked
  up so Google and AI assistants can show the answers directly.
- **Links between posts:** link to the other post's WordPress address as usual; the build rewrites it
  to the boltanswering.com address.
- Scripts, embeds, iframes and custom styles in post content are removed on purpose.

## Day to day

- **Publish / update / unpublish / trash** a post: the blog updates a few minutes later.
- **Nothing changed?** GitHub → Actions → "Blog" shows each run and its warnings. "Run workflow"
  rebuilds right away.
- **Drafts never appear** on the site. Only published posts are read.

## "Top 5 posts" (the right column)

The right column on every blog page, headed "Top 5 posts" (AFMBP-2731), lists the five most-read posts, ranked by all-time readers in
Google Analytics (AFMBP-2691): the people who opened each post at boltanswering.com/blog/<slug>/,
counted once each, so reloads don't count. The same five show on every page, the post being read
included. Ties go to the newer post. If fewer than five posts have readers, the newest of the rest
fill in.

- **Refresh:** once a day (13:40 UTC), and whenever you click Actions → "Blog" → Run workflow.
  Every other run reuses the saved order, `blog/.top-posts.json`. It holds post slugs only: this
  repo and its logs are public, so reader counts are never written anywhere.
- **Until it's connected** (no `GA4_SA_KEY` secret yet, or no post has a reader), the column says
  "Recent posts" and shows the newest posts, as before.
- **If a refresh fails** (a revoked key, a change at Google), the blog still publishes and the
  column keeps its last order. That run turns red, so GitHub emails you.

**One-time setup (about 5 minutes):** the build reads Google Analytics with a Google
service-account key that is read-only (scope `analytics.readonly`).

1. Google Cloud console → IAM & Admin → Service accounts → an account that already has Viewer
   access to the site's GA4 property (the one the Grafana "GA4" data source uses) → Keys → Add key
   → Create new key → JSON. A `.json` file downloads.
2. Run `node tools/blog/ga4-key-setup.mjs <that file>`. It checks the key can read the blog's
   Google Analytics, then saves it as the GitHub secret `GA4_SA_KEY` with the GitHub CLI. The key
   is never shown. Then delete the downloaded file.
3. Actions → "Blog" → Run workflow. The column switches to "Top 5 posts" a few minutes later.

To turn it off, delete the `GA4_SA_KEY` secret and `blog/.top-posts.json`. To revoke the key,
delete it from the service account's Keys tab.

## Importing drafts

`make-wxr.mjs` turns markdown drafts into a WordPress import file. They arrive as **drafts**:

```bash
node tools/blog/make-wxr.mjs --out bolt-drafts.xml --category "How Bolt Works" post1.md post2.md
```

Then in WordPress: Tools → Import → WordPress → upload `bolt-drafts.xml`. Front matter `title_tag`,
`meta_description`, `slug` and `category` are carried over. A file whose front matter starts with
`STATUS:` is skipped (use it for held posts).

## For developers

```bash
cd tools/blog && npm ci && npm test                         # tests
node tools/blog/build.mjs --fixtures tools/blog/fixtures/wp  # build sample posts (writes into the repo; don't commit the result)
WP_BASE_URL=https://cms.boltanswering.com node tools/blog/build.mjs
```

- `build.mjs` writes `blog/**`, `sitemap.xml`, `robots.txt`, `llms.txt`, and records what it wrote in
  `blog/.manifest.json`. Anything generated last time but not this time (an unpublished post) is
  deleted. Hand-made files are never touched.
- Every blog page uses the marketing site's own header, footer, `styles.css` and `script.js`, copied
  at build time from `support/index.html` (header, stylesheet links) and `hvac.html` (footer, scripts)
  by `lib/chrome.mjs`. Change the header or footer on the site and the next blog build picks it up.
- `lib/templates.mjs` puts the same two lines as on Support before the stylesheets (`#still`): they hold every
  CSS transition until the page is styled. Without them Safari shows the open phone menu as a page loads.
- `blog/assets/css/benchy.css` is generated by `prepare-assets.mjs` from the licensed Benchy template
  (recolored, re-fonted to Inter, and scoped to `.bchy`, the content between the site header and
  footer, so it never styles them). Put style changes in `blog/assets/css/blog.css`, scoped to `.bchy`
  and sized with `var(--bchy-rem)` rather than `rem`.
- The Benchy demo photos are not used or committed: they are stock images we don't have rights to
  publish.
- The IndexNow key is the `<32 hex>.txt` file at the repo root. It is public by design.
- "Top 5": `lib/top-posts.mjs` (the Google sign-in and report, the ranking, the saved order) and
  `ga4-key-setup.mjs` (the one-time key check and save). `TOP_POSTS_REFRESH=1 GA4_SA_KEY="$(cat
  key.json)"` makes a build refresh the order first (`GA4_PROPERTY_ID` overrides the property);
  the Blog workflow sets both only on its daily run and on Run workflow.
