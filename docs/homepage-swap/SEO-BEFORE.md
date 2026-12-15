# SEO-BEFORE — everything SEO on `/` today

Measured on production (`curl`, 2026-12-15) and cross-checked against the source at origin/main `9c66a57`.
Source of truth for the head of `/`: `index.html` (template, between `SOCIAL_META:START/END`) + `PAGE_SEO["/"]` in
`src/content/seo.js`, baked per route by `scripts/prerender-meta.mjs`. `<Seo>` (react-helmet-async) re-emits the same tags at runtime
(`NextLanding` renders `<Seo path={seoPath}>`).

## Head tags on `/` (live)

| Item | Value |
|---|---|
| `<title>` | `أكاديمية طلاقة Fluentia Academy \| إنجليزي أونلاين للكبار في السعودية` |
| meta description | `دورات إنجليزي أونلاين للكبار في السعودية مع مدربين ومدربات سعوديين: مجموعات صغيرة (7 طلاب) أو حصص فردية ومتابعة يومية. الحصص المباشرة من 780 إلى 3,100 ريال شهرياً.` (prices computed from `PRICES.asas` / `PRICES.fardi_intensive`) |
| meta robots | `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1` (from `index.html`; no `noindex`; no `X-Robots-Tag` header on `/`) |
| canonical | `https://fluentia.academy/` |
| keywords | `تعلم الإنجليزي, دورات إنجليزي أونلاين, IELTS السعودية, أكاديمية إنجليزي, كورس إنجليزي, مدرب إنجليزي سعودي, تعلم إنجليزي أونلاين` |
| author / geo | `Dr. Ali Alahmad — Fluentia Academy`; `geo.region=SA`, `geo.placename=Saudi Arabia` |
| Open Graph | `og:type=website`, `og:url=https://fluentia.academy/`, `og:title=أكاديمية طلاقة \| تعلّم إنجليزي تتكلّمه — لا تحفظه`, `og:description=أكاديمية أونلاين للكبار في السعودية — منهج علمي، مدرّبون أكاديميون، متابعة يومية، تقييم AI. الحصص المباشرة من 780 إلى 3,100 ريال شهرياً.`, `og:site_name=أكاديمية طلاقة — Fluentia Academy`, `og:locale=ar_SA` (+ `en_US` alternate) |
| OG image | `https://fluentia.academy/og/home-v2.png` (1200x630, png, alt «أكاديمية طلاقة (Fluentia Academy) — أكاديمية سعودية لتعليم الإنجليزي أونلاين»); `og:image:secure_url` too |
| Twitter | `summary_large_image`, `twitter:url`, `twitter:title` (= og title), `twitter:description=أكاديمية أونلاين للكبار في السعودية — منهج علمي ومتابعة شخصية حقيقية.`, `twitter:image` (= og image), alt `Fluentia Academy`. No `twitter:site/creator` on purpose |
| hreflang | none on `/` (site is Arabic-only; comment in `index.html`). `/about` ↔ `/en/about` and `/careers` ↔ `/en/careers` carry hreflang pairs |
| Search Console | `google-site-verification=OT_pza6-DGpRqBqRpW5jIryK64ctJ19toacNsphPdyU` |
| Icons / PWA | `/favicon.ico`, `/brand/app-tile-{96,192,180}.png`, `/site.webmanifest`, `theme-color #060e1c` (**dark**; the light homepage may want a light/neutral value — decision for Phase 3), `apple-mobile-web-app-title` |
| `<html>` | `lang="ar" dir="rtl"` |
| H1 | exactly 1 `<h1>` in the prerendered HTML of `/` and of `/preview-light` |

## `/preview-light` today (for the diff)

* Title `معاينة الصفحة الرئيسية الفاتحة | أكاديمية طلاقة Fluentia Academy`, same description as `/`, `robots=noindex, nofollow`, canonical `https://fluentia.academy/preview-light`, og/twitter title `معاينة الصفحة الرئيسية الفاتحة | أكاديمية طلاقة`.
* `X-Robots-Tag: noindex, nofollow` header (`public/_headers`).
* Prerendered (PAGE_SEO entry, noindex). Only **3** JSON-LD blocks are baked (Organization, Person, WebSite): the `HOME_JSONLD` block (Courses, Service, FAQPage, MobileApplication, BreadcrumbList) is stripped from every route except `/`. **Phase 3 must keep `/` as the route that receives them**: the prerender decides this by path, so check `scripts/prerender-meta.mjs` handles the page that now owns `/` (it does today because `/` is the key).

## Structured data on `/` (11 JSON-LD blocks, all parse as JSON)

All come from `index.html` (site-wide: first three; `HOME_JSONLD:START…END`: the rest).

| # | `@type` | Content | Issues vs the new page |
|---|---|---|---|
| 0 | `EducationalOrganization` (`#organization`) | name أكاديمية طلاقة, legalName معهد الطلاقة والمعرفة, address المدينة المنورة, phone/email, `slogan: "انجلش يبيض وجهك"`, description mentions «منصّة تعلّم من Pre-A1 إلى C1 … من 780 إلى 3,100» | `sameAs` contains the **App Store link** `https://apps.apple.com/sa/app/fluentia-academy/id6830312311` (app claim). **Guarded by the build**: `scripts/build-guide.mjs` fails if this block differs from `ORG_LD` in `scripts/guide/org.mjs`, so edit `org.mjs` and paste into `index.html` (and `APP_STORE_URL` there). |
| 1 | `Person` (`#ali`) | founder Dr. Ali Alahmad | Guarded against `PERSON_LD`. No change needed. |
| 2 | `WebSite` (`#website`) | url, name, `inLanguage ar-SA` | none |
| 3 | `Course` أساس — أكاديمية طلاقة | price 780 SAR; description ends «…مجتمع طلاقة داخل المنصة **والتطبيق**» | app mention. Generated from `coursesLd()` in `scripts/guide/org.mjs` (reads `src/pages/landing-v2/content.js`); build fails on drift. |
| 4 | `Course` تميّز — أكاديمية طلاقة | 1555 SAR | none besides drift guard |
| 5 | `Course` التدريب الفردي — أكاديمية طلاقة | 2070 SAR | Phase 3 spec wants the name «الفردي العادي». Edit `landing-v2/content.js` **and** `index.html` together. |
| 6 | `Course` التدريب الفردي المكثّف — أكاديمية طلاقة | 3100 SAR | name «الفردي المكثّف» in the spec |
| 7 | `Service` + `OfferCatalog` | 4 offers (780 / 1555 / 2070 / 3100) with names «أساس (Asas …)», «تميّز …», «التدريب الفردي …», «التدريب الفردي المكثّف …» | names need the same rename; **hand-written, not guarded** |
| 8 | `FAQPage` | 6 Q&A: كيف أشترك؟ / متى أبدأ بعد الاشتراك؟ / وش الفرق بين القروب والتدريب الفردي؟ / وش اللقاء المبدئي للتدريب الفردي؟ / هل تضمنون نتيجة؟ / وإذا ما ناسبني بعد الاشتراك؟ | Mirrors `HOME_FAQ` (`src/pages/next/JoinHome.jsx`), **not** the light page's FAQ (`FAQ_ITEMS` in `PreviewLight.jsx` rewrites 4 answers and adds «كم مدة الحصة؟», 7 items). It still says «**رسوم تأكيد الجدية** 53 ريال» (the spec bans that phrase) and one question is «هل تضمنون نتيجة؟» (the answer says no guarantee; the hard rules ban mentioning guarantees: confirm with Ali whether the approved light FAQ keeps it). **Hand-written, unguarded.** |
| 9 | `MobileApplication` (`#ios-app`) | iOS app, `apps.apple.com` URL, free | **delete / replace** (app claim). |
| 10 | `BreadcrumbList` | الرئيسية | none |

Tools for Phase 3 validation: `python3 -I` JSON parse of each `<script type="application/ld+json">` (all 11 parse today), plus a schema.org check.

## robots.txt (live == `public/robots.txt`)

One group for `*` and ~20 named crawlers (Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, Perplexity*, Claude*, anthropic-ai, Google-Extended, Applebot*, MistralAI-User, DuckAssistBot, Amazonbot, Meta-ExternalAgent, Bytespider, CCBot): `Allow: /`, `Disallow: /partners/submitted`, `/api/`, `/w$`, `/w?`, `/w/`. Design candidates (`/v1 /v2 /v4 /v5 /aurora /cine /preview-light /home-v1 …`) are **deliberately not disallowed** so the noindex can be read (they carry `X-Robots-Tag` in `_headers` + noindex meta): **`/home-dark` must follow the same pattern (no Disallow, noindex meta + header)**. `Sitemap: https://fluentia.academy/sitemap.xml`.

## sitemap.xml

Live `/sitemap.xml` is an index of `sitemap-pages.xml`, `sitemap-guide.xml`, `sitemap-journal.xml` (lastmod 2026-12-10/09). Source: `public/sitemap.xml` (flat, 48 `<loc>` entries: `/` first, then `/join /private /elite /waves /executive /meeting /stories /journal… /level-test /partners* /about /articles* /careers /en/careers /privacy /terms /subscription-policy /complaints /verbs /work-english* /mac/`), split by `scripts/build-sitemaps.mjs`, which **drops any path whose PAGE_SEO entry is `noindex`** and uses real lastmod from `scripts/seo-lastmod.json`. `/preview-light`, `/home-v1`, `/home-dark` are not in the source (confirm after the build). **`/join` is in the sitemap**: after Phase 2 turns it into a 301 it must come out of `public/sitemap.xml` (and `/start`, `/apply` are not in it).

## llms.txt / llms-full.txt

Generated by `scripts/build-guide.mjs` (`llmsHead()` + the guide pages; `public/llms.txt` does not exist), served with `Content-Type: text/plain` (`_headers`). 34 KB. Facts come from `PRICES` (`src/content/prices.js`, generated by `scripts/sync-prices.mjs`) and `packages()` in `scripts/guide/org.mjs`. App/waitlist mentions found live (4 lines with «تطبيق»):

1. «المتابعة والتواصل ومجتمع الطلاب كلها داخل منصّة طلاقة وتطبيقها.» (Key facts, المدرّبون)
2. «التطبيقات: تطبيق الآيفون (iOS): https://apps.apple.com/… وتطبيق للماك: /mac/ . والمنصّة تعمل على الويب من أي جهاز» (Key facts)
3. guide link «تطبيقات أم مدرس أم أكاديمية» (a comparison page `/guide/apps-vs-tutor-vs-academy`; this is about other apps, not a product claim: judge case by case)
4. footer line «[تطبيق طلاقة للآيفون](…) · [تطبيق طلاقة للماك](/mac/)»

No «قائمة الانتظار» in the live llms.txt. Package names/prices there come from `packages()` (check it uses the new names «الفردي العادي / الفردي المكثّف» in Phase 3). `/mac/` is also in the sitemap (a Mac-app page: outside the scope of "app claim on the homepage", but Ali asked for "no app claim anywhere": ask / decide in Phase 2).

## Other SEO surfaces touched by the swap

* `public/_headers` `/index.html  Cache-Control: no-cache` (the prerendered home); `/preview-light  X-Robots-Tag: noindex, nofollow` (becomes a 301).
* `vercel.json` mirror (rollback host) is generated by `npm run sync:rewrites`.
* `docs/seo/` holds the earlier SEO/GEO notes (`FACTS.md §00` is referenced by build-guide's RETIRED word list).
* `scripts/seo/weekly-check.mjs` / `scripts/seo/lighthouse-run.sh` are existing audit helpers.
