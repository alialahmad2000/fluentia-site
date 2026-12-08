# SEO + GEO Phase A — baseline audit, 8 Dec 2026

Scope: https://fluentia.academy, read-only. 71 URLs crawled (70 in the sitemap + `/tour/unit`), each fetched as Googlebot, GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot (raw HTML, no JS), then rendered in Chrome for the rendering-gap test. Scripts in `scripts/seo/`; raw data `crawl.json`, `crawl.csv`, `render-gap.json`, `jsonld-check.json`, `robots-test.txt`, `extra-checks.txt`, `cloudflare-probe.json`; details in `cannibalization.md`, `brand-serp.md`, `lighthouse.md`.

## What is healthy (do not "fix")
- **Prerender works.** 69 of 71 pages ship their full text in the raw HTML (raw/rendered word ratio >= 0.85 everywhere except the two `/tour` URLs; the legal pages and `/verbs` have MORE text in raw HTML than rendered).
- **All five bot UAs get HTTP 200 and identical word counts on every page; zero Cloudflare challenge pages.** The earlier suspicion that the homepage had no JSON-LD is false: raw homepage HTML carries EducationalOrganization, WebSite, 5 Course, Service, FAQPage, MobileApplication, BreadcrumbList.
- 68 pages with JSON-LD, **0 parse errors, 0 ratings/reviews**. One Organization `@id` (`/#organization`) on all guide pages and `/en/about`. Canonical present and self-referencing on every page (one mismatch: `/mac/` vs `/mac`). One h1 per page (except the two `/tour` URLs). All 14 distinct og:image URLs return 200. Redirects are single-hop (http -> https 301, www 308, trailing slash 308). Real 404 status for unknown URLs. `llms.txt`, `llms-full.txt`, `/guide/*.md` mirrors, `security.txt` all serve.
- Lighthouse a11y 96-100, best-practices 96-100, CLS 0 on all 8 pages.

## P0 — fix first (Phase B)

1. **`robots.txt` blocks the whole `/work-english` section.** Line 34 `Disallow: /w` (meant for the `/w` ad-lead page) is a *prefix* rule, so it matches `/work-english` and all 11 profession pages (12 URLs, all in the sitemap, ~47 internal links). Verified with `scripts/seo/robots-test.mjs` (Google matching rules) and by Lighthouse's own "page is blocked from indexing" failure on `/work-english/medical`. Google and Bing may list these URLs without content or not at all; AI crawlers that obey robots.txt (all those named in our file) skip them. Fix: `Disallow: /w$` and `Disallow: /w/` (and `/w?`), then re-run the test. Highest value-for-effort item in the audit.
2. **`/tour` and `/tour/unit` are JS-only**: 0 words in raw HTML (171 / 223 words after render), no JSON-LD, no robots meta; `/tour` is in the sitemap, `/tour/unit` is not but is linked and has the same title/description as `/tour`. Per the programme rule, a page that depends on JS for its main content is P0. Options: add a static text block via the existing prerender pipeline (the route is served by `functions/tour/[[path]].js`), or noindex `/tour/unit` and drop `/tour` from the sitemap. Low commercial value, so the cheapest safe fix is acceptable.

## P1

3. **`/meeting` contradiction.** `public/_headers` sends `X-Robots-Tag: noindex, nofollow` for `/meeting`, but the page is in the sitemap, its meta says `index, follow`, it has FAQPage JSON-LD, and it is prerendered as an explainer (commit 3adf503). The header predates the explainer. Decide: remove the exact-path `/meeting` rule (keep `/meeting/*`) if the page should rank, or drop it from the sitemap/llms. Needs Ali's call only if he wants it hidden (NEEDS-ALI).
4. **IELTS fact conflict.** Brief (§1, Ali): IELTS only inside private packages. The live `/guide/ielts` and `llms-full.txt` say IELTS prep follows the chosen package «أساس 750، تميّز 1,500، التدريب الفردي 2,000...», i.e. group packages too. Needs reconciling; FACTS.md now records the brief's rule and flags the pages (Phase B/D3 fix list: `content/guide/ielts.md`, anything else that says IELTS in a group package).
5. **Brand/entity consistency (Phase C inputs).**
   - Only 36 of 71 titles end with «| أكاديمية طلاقة»; the rest use «| طلاقة», «| دليل طلاقة», «| مجلة طلاقة», or no brand; only 4 titles contain «Fluentia». No page carries the programme's required suffix «| أكاديمية طلاقة Fluentia Academy».
   - Article and journal JSON-LD embed their own inline `Organization` publisher and a `Person` author with no `@id` — they are not linked to `/#organization`. Founder node is `/#founder`, programme wants `#ali`. Organization has no `identifier` (unified number 7052299927 is published on the site), `sameAs` has only TikTok + Instagram (App Store id6830312311 exists in the code but is not in schema), no X profile, address has no street/postcode (site publishes 42362, short address DMPC3649).
   - Brand SERP (`brand-serp.md`): the exact Arabic brand returns the site #1-2 on a Bing-family probe but nothing on the other engine; for «Fluentia Academy» look-alike domains `fluentia-academy.com` and `fluentiaacademy.com` rank above us. `/start` (duplicate of `/join`) and `app.fluentia.academy/login` outrank `/about`.
6. **Cannibalization** (`cannibalization.md`): four `/articles/*` vs `/guide/*` pairs plus `/about` vs `/guide/about`. `/about` is a 515-word page with **0 internal inlinks**, no hreflang, while `/en/about`'s Arabic hreflang points at `/guide/about`.
7. **Hreflang is nearly absent.** Only `/careers` <-> `/en/careers` and `/en/about` <-> `/guide/about` are paired; every other `/guide/*` has only a self `ar-SA` + `x-default`; the 40-odd non-guide pages have none. (No English counterparts exist for most pages, so pairs are limited; fix = correct `/about` pair, make `x-default` consistent.)
8. **Performance** (`lighthouse.md`, mobile, simulated 4G): `/` perf 46, LCP 4.8 s, TBT 4.7 s (main-thread 11 s, ~223 KiB unused JS); `/private` perf 73, **LCP 7.7 s**; `/journal/first-ten-minutes` LCP 4.7 s; `/guide/pricing` 2.4 s (borderline), `/guide/` 2.2 s. Pass: `/join` 1.2 s, `/verbs` 1.6 s, `/work-english/medical` 1.3 s. CLS is 0 everywhere. Over the 2.5 s target and so in Phase B scope: `/`, `/private`, `/journal/*`.
9. **llms.txt gaps:** no founding year in `llms.txt` (present once in `llms-full.txt`), no mention of articles, `/work-english/*`, `/join`, `/meeting`, `/careers`; one dead entry `/guide/index` (308). Payment methods line (مدى، Visa، Mastercard، Apple Pay عبر مُيسر) is published in llms and policies while Ali's earlier notes show Moyasar was test-mode only: confirm live (NEEDS-ALI).
10. **Orphans / thin pages:** `/about` 0 inlinks; `/guide/online-english-saudi-arabia` 1; `/journal/adults-learn-differently` 1; `/stories` is only 128 words but indexable with `index, follow`; `/careers` 199, `/en/careers` 225, `/join` 223 words (conversion pages; acceptable but weak for search).
11. **404 page** returns a true 404 + `noindex`, but its raw HTML has **no visible text** (SPA shell), so crawlers and users without JS see nothing and no links to `/guide`, `/join`, `/level-test`.
12. **Sitemap:** one flat file (70 URLs); `lastmod` values are real-looking but only 14 distinct dates (date of last edit, not per-page git history); includes `/mac/` whose canonical is `/mac`, `/tour` (empty raw HTML) and `/meeting` (noindex header); no image entries; no sitemap index.

## P2

13. Titles over 60 chars: `/` (64), `/verbs` (74), and 8 of 8 `/articles/*` (64-80). Meta descriptions outside 110-165: `/about` 89, `/private` 86, `/partners/terms` 104, `/join` 215, `/meeting` 206, `/level-test` 186, `/journal` pieces 166-176, `/complaints` 168.
14. `/verbs`: 10,472 words in raw HTML vs 456 rendered: the full table is in the HTML but not shown at first paint. Not cloaking by intent (same content once expanded), but confirm it is visible after interaction so it cannot be read as hidden text.
15. `/level-test` goal chip reads «STEP أو IELTS» (`src/pages/level-test-v2/content.js:17`), which can imply STEP prep; wording on the results pages correctly disclaims equivalence. Reword in Phase B with the STEP honesty pass. `/guide/step` already says plainly that Fluentia offers no STEP programme.
16. Header: no `Last-Modified` on pages (Cloudflare Pages); `cache-control: max-age=0, must-revalidate`. Fine, noted for IndexNow/freshness work.
17. `/start` returns 200 with canonical `/join` and is being surfaced in search; `/mac/` has no robots meta (fine).

## Cloudflare findings
- AI bots: verified from the outside — HTTP 200, same HTML, no challenge for GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, Googlebot on all 71 pages. `robots.txt` is our own file (no Cloudflare "managed robots.txt" / Content-Signal block prepended).
- The `CLOUDFLARE_API_TOKEN` in this environment is valid for Pages and DNS (read) but **refused (403) for zone settings, bot management, rulesets, managed headers**; the AI Crawl Control endpoint returned 404 on the Free plan. Nothing could be read or changed (`cloudflare-probe.json`). Items for the manual list below.

## Search Console / Bing data
No Search Console or Bing Webmaster credential or export exists in the repo `.env` (only Supabase + OpenAI pixel keys), the environment, or connected tools. Skipped as instructed; NEEDS-ALI #3 earlier says Search Console is verified (sitemap resubmitted 2026-11-14), so the data exists in Ali's account.

## Manual list (Ali, Cloudflare dashboard / webmaster tools) — click steps
1. **Cloudflare -> fluentia.academy -> Caching -> Configuration -> Crawler Hints: On.** (Zone setting; the token cannot set it. Free plan has it.) Also **Speed -> Optimization -> IndexNow** if shown.
2. **Cloudflare -> Security -> Bots**: confirm "Block AI Bots" / "AI Labyrinth" are Off and "Bot Fight Mode" On is fine. Outside probes see no challenge today, so this is a confirmation only. (Dashboard path may read "Security -> Settings -> Bot traffic".)
3. **Cloudflare -> Security -> Settings -> "Manage your robots.txt" / AI Crawl Control**: leave managed robots.txt Off (our file is the only source).
4. **Google Search Console -> Performance -> Queries**: filter query contains «طلاقة» and export last 90 days (CSV) to `~/Downloads`, same for Pages; this is the missing baseline for the brand and cannibalization decisions. Also Settings -> Crawl stats to confirm Googlebot has been blocked from `/work-english`.
5. **Bing Webmaster Tools -> add fluentia.academy -> Import from Google Search Console -> submit sitemap**; then Settings -> API access -> note the IndexNow key page (Phase B creates our own key file).
6. Remaining manual items (GBP, Bing Places, Wikidata, social bios, outreach list) are in the final report (Phase F).
