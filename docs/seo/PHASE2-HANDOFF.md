# SEO + GEO Phase 2 — HANDOFF

Spec: `docs/seo/PHASE2-PROGRAM.md` (copy of ~/Downloads/FLUENTIA-SEO-GEO-DEEP-PROGRAM.md). Read the section for your phase IN FULL before starting.

## Working rules (every phase)
- Worktree: `/Users/dr.ali/worktrees/seo-geo-p2`, branch `feat/seo-geo-p2` (private to this program). Work only here.
- Ship = `git fetch origin && git merge --no-edit origin/main && git push origin HEAD:main` (Cloudflare Pages auto-deploys `main` → fluentia.academy). Never force-push.
- **Stage precise paths. Never `git add -A` / `.` / `-u`** (the spec's sample uses `git add -A`: ignore that line; a hook blocks it).
- Commit message: `feat(seo/geo): phase 2 — <phase name>: <summary>`.
- Build locally (`npm run build`) to TEST the build gates before pushing (build-guide.mjs fails on fact drift / forbidden words / broken related slugs / JSON-LD drift). Pushing is the deploy.
- After push: verify production serves the new CONTENT (curl the page, grep a new string; SPA catch-all returns 200 for anything, so status is not proof). Cloudflare deploy takes a few minutes.
- Facts only from `docs/seo/FACTS.md`; unknowns → `docs/seo/NEEDS-ALI.md`. No invented numbers/reviews/ratings. No emojis, never mention Telegram, refunds only on policy pages.
- Design: additive only, flat solid colours (no glow/gradient/blur), no redesigns. Arabic = natural Saudi; brand in Arabic is «طلاقة». Gregorian dates, Western numerals.
- Do not touch fluentia-lms / app.fluentia.academy / crm. Do not change pixels, WhatsApp number, form fields, `/w`, payment flows. Never delete routes (301 or noindex).
- Prior art: `content/guide/*.md` → `scripts/build-guide.mjs` writes static `/guide/*`, llms.txt, llms-full.txt, sitemap entries, JSON-LD. `public/llms*.txt` were deleted on purpose: never hand-edit llms files. React SSR NUL-byte bug fixed in `src/entry-server.jsx`; BSD grep treats such pages as binary — parse HTML with Python/Node, not grep, when counting.
- **Routing:** read the repo `CLAUDE.md` + README "Routing" before adding any route or redirect. No catch-all in `_redirects`; rewrite targets extension-less; every new route must be classified in `scripts/cloudflare-routing.mjs` or the build fails. Deploy check: `npx wrangler pages deployment list --project-name fluentia-site` + content diff of production.
- Cloudflare API token got 403 on zone settings in Phase 1; try, and if refused add to the manual list.
- Supabase (phase D2 only): project `nmjexpuycmqcxuxljier`, SELECT only, aggregated output, no names/personal data. Never load-test or bulk-scan hot tables.

## Phases
| # | Phase | Spec § | Status |
|---|---|---|---|
| A | Deep baseline audit (read-only) + FACTS.md update | §1, §2 | DONE |
| B | Technical fixes (prerender, hreflang, cannibalization 301s, STEP honesty, split sitemaps, IndexNow, perf, 404) | §3 | TODO |
| C | Entity & brand (naming, Organization/Person schema, /about + /en/about, founder page, brand FAQ, wikidata json) | §4 | TODO |
| D1 | Keyword research (§5.1) + commercial pages 1–4 of §5.2 (best-academy, comparisons, prices, employees) | §5.1, §5.2 | TODO |
| D2 | Commercial pages 5–8 of §5.2 + original data asset §5.3 | §5.2, §5.3 | TODO |
| D3 | Upgrade every existing guide/work-english/articles page (§5.4) + free-tools schema (§5.5) + llms sync (§5.6) | §5.4–5.6 | TODO |
| E | Measurement: AI panel, weekly-check.mjs, agent registration, lead-source check | §6 | TODO |
| F | Final: §8 self-check across the site, IndexNow ping, re-crawl new/changed URLs, write `docs/seo/PHASE2-REPORT-DATA.md` (inputs for the §9 report: fixed issues, new URLs, bot results, NEEDS-ALI list, manual list with click steps, next 10 pages) | §8, §9 | TODO |

## Phase log
(each phase appends: what it did, files changed, commit hash, blockers)

### Phase A — DONE 2026-12-08
Did: wrote `scripts/seo/` (lib, crawl, render-gap, ldcheck, robots-test, cannibalization, extra-checks, cf-check, brand-serp, lighthouse-run.sh, lh-summary) and ran them against production; wrote `docs/seo/audit-2026-12/` (SUMMARY.md with P0/P1/P2 + manual list, cannibalization.md, brand-serp.md, lighthouse.md, raw crawl/render/jsonld/robots/cloudflare data). FACTS.md merged (new section 0 = brief facts + conflicts); NEEDS-ALI.md items 36-48 added. `npm run build` passes (24 guide pages).
Key findings (read SUMMARY.md first, Phase B works from it):
- P0: `robots.txt` `Disallow: /w` prefix-blocks all 12 `/work-english*` URLs. P0: `/tour` + `/tour/unit` JS-only (0 raw words).
- P1: `/meeting` noindex header vs sitemap; `/guide/ielts` says IELTS in group packages (brief: private only); titles lack the «| أكاديمية طلاقة Fluentia Academy» suffix (36/71 end with brand); article/journal JSON-LD publisher/author not linked to `/#organization`, founder id `#founder` not `#ali`; `/about` is an orphan (0 inlinks, no hreflang) and `/en/about` hreflang points to `/guide/about`; perf: `/` perf 46 (LCP 4.8 s, TBT 4.7 s), `/private` LCP 7.7 s, `/journal/*` LCP 4.7 s; 404 page has no static text; llms.txt has no founding year and omits articles/work-english/join; `/start` duplicates `/join` and is surfaced in search.
- Healthy: 69/71 pages prerendered (raw/rendered >= 0.85); all 5 bot UAs get 200 with identical text, no challenges; 0 JSON-LD errors; homepage JSON-LD present.
- Brand SERP (approximation): DuckDuckGo/Bing index puts the site #1 for «أكاديمية طلاقة»; WebSearch tool does not show it; look-alike domains fluentia-academy.com / fluentiaacademy.com outrank us for «Fluentia Academy».
- Cannibalization decisions in `cannibalization.md`: 301 articles -> guide for STEP, CEFR, from-zero; the interview and phrases pairs are NOT clear-cut (article is better for interviews: keep both and differentiate; phrases: decide after keywords).
Blockers: Cloudflare token gets 403 on zone settings/bot management/rulesets (manual list in SUMMARY.md); no Search Console data (NEEDS-ALI #48); Lighthouse raw JSON kept out of git (7 MB), `lighthouse.md` has the numbers. Playwright is not a repo dependency: `render-gap.mjs` needs `PW_MODULE=<path to playwright-core>`.
Re-run: `node scripts/seo/crawl.mjs && PW_MODULE=... node scripts/seo/render-gap.mjs && node scripts/seo/robots-test.mjs`.
Commit: see git log (`feat(seo/geo): phase 2 — phase A`).
