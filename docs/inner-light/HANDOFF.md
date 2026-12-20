# Inner pages → light homepage system: HANDOFF

**Spec (source of truth, read in full first):** `~/Downloads/fluentia-inner-pages-light-redesign.md`
Started 2026-12-20. An orchestrator runs ONE fresh subagent per phase, in order. Each phase updates this file.

## Where to work
- Private worktree: `~/worktrees/inner-light`, branch `feat/inner-light` (cut from origin/main f8bdcbf). `node_modules` is a symlink to the shared tree (never stage it).
- Never work in `~/projects/fluentia-site` or another worktree. Another branch, `feat/step-page` (`~/worktrees/step-site`), may later add a STEP page: not our concern.
- Read the repo `CLAUDE.md` + `README.md` (routing model!) and `docs/homepage-swap/HANDOFF.md` when relevant.

## What we know
- Light homepage `/` = `src/pages/preview-light/PreviewLight.jsx` + `tokens.css` + `sections.css` (scope `.theme-light`), over `src/pages/next/NextLanding.jsx` + `Header.jsx`. Packages = `src/pages/preview-light/sections/PreviewPackages.jsx`. theme-color `#FAF8F4`.
- TWO page systems:
  1. **Static guide generator** `scripts/build-guide.mjs` + `scripts/guide/*` (`guide.css`, `packages-html.mjs`, `faq-html.mjs`, `cta-boxes.mjs`, `emails.mjs`…) from `content/guide/*.md` and `content/emails/*.md`. Makes `/business /prices /adults /riyadh /academy /english-course-online /press /en/press /ai /en/about /guide/* /emails*`. theme-color `#0a1020` today.
  2. **React routes**, prerendered by `scripts/prerender-meta.mjs` (SEO in `src/content/seo.js`). Makes `/about /stories /private /level-test /executive /meeting /partners /waves /elite /verbs /careers /work-english* /articles* /journal* /checkout/*` and the legal pages. theme-color `#060e1c` today.
- Packages/prices data: `src/content/prices.js` (generated, don't edit), `seats.js`, `siteNav.js`, `packagesSection.js`.

## Rules for every phase
- **Never run `vite build` / `npm run build` locally** (forbidden by the spec). The Vite DEV server and `node scripts/build-guide.mjs`-style single scripts are fine, if they work without a dist.
- **Prove on a Cloudflare branch preview before main:** commit → `git push origin feat/inner-light` → wait for the preview build (`npx wrangler pages deployment list --project-name fluentia-site`; the alias is likely `https://feat-inner-light.fluentia-site.pages.dev`) → screenshots + parity check there → then ship.
- **Ship:** `git fetch origin && git rebase origin/main` (or merge) → `git push origin HEAD:main`, fast-forward only, never force. After a rebase the branch itself may need `--force-with-lease`. Then confirm production serves the new CONTENT (HTTP 200 proves nothing) and `#root` renders.
- **Never `git add -A` / `.` / `-u`** (the spec's command is overridden, a hook blocks it). Stage precise paths. Commit message: `<phase>: <summary>`, ending with any attribution line your own instructions give.
- **Homepage `/` must stay pixel-identical.** If you extract shared pieces from it, prove `/` unchanged (390 and 1440 screenshots, before/after).
- **Content is frozen:** title, meta, canonical, OG, JSON-LD, H1/H2/H3 text, FAQ wording, body text, links, `?src=`, checkout URLs, the WhatsApp number and prefilled texts, pixels/analytics, sitemap, redirects. Order and styling may change. Run the P0 parity tool on every touched page.
- Flat solid colours only: no gradients, glows, blurs, neon, coloured blobs, gradient buttons. Accent colours from the homepage tokens only. No serif Latin in headings. No emojis.
- Copy: no new claims, no guarantees, accreditation, free trial class, volume discount, refund wording, start dates or payment fees. Founder is always «د. علي», never «علي» alone. Brand in Arabic = طلاقة. Academic mentors = «مرشدين أكاديميين». No Telegram, no app claims, no «VIP». Never show 208/260/312. «النخبة» and «الطلاقة الكاملة» only where they already appear. Package names: keep whatever the live homepage cards and the page itself already use. Western numerals, Gregorian dates. UI strings are natural Saudi Arabic; pages in English (`/en/*`) stay English and LTR.
- Any mockup with sample data must be visibly a sample («مثال»), like the existing sample report.
- RTL: logical properties; isolate Latin runs (`<bdi>` / `dir="ltr"`). Mobile first at 390px, 44px touch targets, safe areas, old Safari (<16.4: no regex lookbehind), `prefers-reduced-motion`. Content must be visible without JS (reveal animations must never leave text hidden).
- No horizontal page scroll. Text contrast ≥ 4.5:1.
- QA in Playwright must BLOCK analytics hosts (TikTok, Google tag/analytics, OpenAI pixel) so test visits do not pollute ads data. Never submit real leads, forms or payments, except the single level-test run described in P7.
- **SEE your work:** screenshot desktop 1440 and mobile 390, open the PNGs, criticise honestly against Stripe/Linear/Apple level, fix, repeat (at least 2 rounds on bespoke pages). Judge full-page shots AND viewport crops.
- Keep screenshots out of git. One heavy process at a time; kill your dev servers and browsers at the end. Put complex shell into a script file.
- Update this file at the end: mark the phase DONE, with what was done, files, commit hashes, reusable things for later phases, blockers.

## Phases
| # | Phase | Model | Status |
|---|---|---|---|
| P0 | Discovery + baseline: extract the homepage design tokens and patterns → `DESIGN-SYSTEM.md`; every public route with its source file, system, layout and theme → `ROUTES.md`; parity tool `tools/inner-light/parity.mjs` + baseline of every public URL from production | sonnet | DONE |
| P1 | Shared light system for BOTH page systems: tokens, full homepage header + footer, section, button, card, package cards, table, FAQ accordion, breadcrumb, CTA band. One source of truth for React and the static generator. `/` unchanged | opus | DONE |
| P2 | Guide/article template rebuilt on it (all `/guide/*`, city, `/emails*`, press, ai, en pages), then `/adults` as a landing page (spec 3g) | sonnet | DONE (728f05d) |
| P3 | `/business` bespoke (3a) | sonnet | DONE (see P3 log) |
| P4 | `/prices` bespoke (3f) | sonnet | TODO |
| P5 | `/private` premium (3d) | sonnet | TODO |
| P6 | `/about` (3c) + `/stories` (3b) | sonnet | TODO |
| P7 | `/level-test` (3e), visual layer only, one full live run | sonnet | TODO |
| P8 | Sweep A: `/work-english*`, `/articles*`, `/journal*`, `/verbs`, `/meeting`, `/executive`, `/partners*`, `/waves` | sonnet | TODO |
| P9 | Sweep B: `/careers` (ar/en + pledge/invite), legal pages, 404, `/elite`, `/i/:code`, `/m/:token`, booking pages, static pages in `public/` such as support, `/checkout/*` + welcome (visual layer only; payment logic untouched), plus anything else ROUTES.md marks dark | opus | TODO |
| P10 | Full production QA of every URL (spec Self-check), independent design critique, fixes, final re-check → `REPORT.md` | sonnet | TODO |

Out of scope: `/` itself, noindex archives (`/home-dark /home-v1 /join-v1 /classic /v1 /v2 /v4 /v5 /cine* /journey /ascent /aurora /legacy /preview* /start-v1 /level-test-v1 /join-classic`), `/tour`, app.fluentia.academy.

## Phase log

### P0 — DONE (2026-12-20)
Delivered: `DESIGN-SYSTEM.md`, `ROUTES.md`, `tools/inner-light/parity.mjs`, `tools/inner-light/shot.mjs`, baseline.
- **Baseline**: `docs/inner-light/baseline/` (130 URLs from production sitemaps + checkout/support/status extras, 14 redirects, 2 non-HTML hashes; 3.9 MB, in repo). Taken 2026-12-20 from https://fluentia.academy.
- **Parity**: `node tools/inner-light/parity.mjs compare docs/inner-light/baseline <baseUrl> [paths…] [--expect-light] [--quiet]` (exit 1 on any FAIL). Re-snapshot: `… snapshot <baseUrl> <outDir>`. Proven: prod vs baseline = 130 clean; a tampered copy fails (title, JSON-LD, h1 count, canonical, missing heading/link/text). Hosts `*.pages.dev`/preview are normalised to `ORIGIN`. Reordering tolerated; text/link/heading *moved* into header/footer = WARN; removed = FAIL. Use `--expect-light` on pages that should have `theme-color #FAF8F4`.
- **Screenshots**: `node tools/inner-light/shot.mjs <baseUrl> <outDir> [paths…] [--widths 390,1440] [--no-images]`. Playwright is not a project dependency; shot.mjs finds it via `$PLAYWRIGHT_DIR`, `./node_modules`, then `~/projects/fluentia-lms/node_modules/playwright` (v1.60, matches cached chromium-1223), then the npx cache. Blocks analytics/pixel hosts. Baselines: `~/worktrees/_inner-light-shots/before/` (`/ /business /stories /about /private /level-test /prices /adults`, 390 + 1440, `report.json`). The `/` ones are P1's proof that the homepage did not change.
- **Cloudflare preview**: branch `feat/inner-light` DID build: `wrangler pages deployment list --project-name fluentia-site` shows Preview / `feat/inner-light` / `09b942c` → `https://c903e59f.fluentia-site.pages.dev` (per-deploy URL; branch alias is presumably `https://feat-inner-light.fluentia-site.pages.dev`, unverified). **Waiting**: poll that command (`--json` ignores format, parse the table) until a row with your commit sha appears (~2-6 min); each push makes a new hash URL. **Caveat**: from this Mac every `*.pages.dev` host (even the production alias) timed out in TLS, so content of the preview was NOT fetched and `parity compare <preview>` was not run. If it still times out in your session, verify previews through `npx wrangler pages deployment list` + the Cloudflare dashboard link and run parity after merge against `https://fluentia.academy`.
- **Findings / contradictions**:
  0. **ORCHESTRATOR UPDATE (supersedes the preview caveat above):** previews ARE reachable. `tools/inner-light/pages-dev-route.mjs` routes `*.pages.dev` through the site's own Cloudflare IP, and both tools use it. Alias confirmed: `https://feat-inner-light.fluentia-site.pages.dev`. curl: add `--connect-to ::104.21.32.1:443`. So parity + screenshots on the preview are REQUIRED before shipping to main. Check that the preview is YOUR commit first (wrangler list).
  0b. **Finding 1 below is wrong:** «ما يعني» is normal Saudi negation. The disclaimer is correct; reuse it verbatim.
  1. Logo disclaimer on `/` reads «وهذا **ما** يعني شراكة أو اعتماد منها» (`PreviewLight.jsx:40`): almost certainly missing «لا». Not changed (frozen content); needs Ali's decision.
  2. Live navy package card is `fardi` (التدريب الفردي), not the 3,100 intensive (stale comments in `sections.css`).
  3. Dark/other pages the handoff table misses: `/mac/` (static, P9), `/status` (third dark `#0a0e1a`, P9); `/careers/pledge|invite`, `/m/:token`, booking pages are already light but in warm `#fbf6ee` (P9 = re-skin). See ROUTES.md.
  4. The "light system" is the old dark page overridden by `.theme-light` CSS (inlined `?inline` strings), so P1 cannot just import it: see DESIGN-SYSTEM.md §0.
  5. The spec says `git add -A` + push to main; handoff rules override it (precise paths, branch only).
  6. `shot.mjs`: 2 console errors on `/` are Supabase `ERR_NAME_NOT_RESOLVED` from this sandbox, not a page bug. `/business`, `/prices`, `/adults` report 2 gradients each (guide.css), `/private` 59 gradients + 83 shadows: P2/P5 targets.

### P1 — DONE (2026-12-21)
Delivered: the shared light system in `src/inner-light/` + `scripts/guide/light-template.mjs`. **Read `COMPONENTS.md` first** (usage in both systems, copy-paste examples, how to opt a page in).
- **One source, two systems.** HTML builders (`shell.js` header/footer, `components.js`, `packages.js`) are used verbatim by React (`index.jsx` wraps them; `LightPage`, JSX `Section/PageHead/Button/Faq/CtaBand/Prose/Lat`) and by build-guide. One stylesheet `il.css` → `/assets/inner-light-<hash>.css` (Vite manual chunk = **il.css only**: listing the JS modules there made Rollup pull shared deps in and `/` loaded the chunk; caught on the preview, fixed in 14733dd). Scope `.il` + `html.il-html`; own reset; same font files as `/` (Readex Pro, Kufam 800 from `/fonts`).
- **Opt-in.** React: `<LightPage path chunk>` + path in `src/inner-light/routes.js` LIGHT_ROUTES (prerender-meta then bakes theme-color #FAF8F4, `html.il-html`, light bg style, Kufam preload; it throws if the page lacks `data-route-chunk` or the inner-light CSS) + `fallback={LightFallback}` in App.jsx. Static: frontmatter `theme: light`. Unconverted pages are untouched: build-guide output for every other page was diffed byte-identical against origin/main's generator.
- **Proof pages:** `/privacy` (React, via `legal.jsx` LegalPage/Dates/LegalIdentity/EnglishVersion) and `/guide/how-it-works` (static). Remaining legal pages (terms, subscription-policy, complaints, about's legal bits) still use the dark `_shared/LegalLayout.jsx`; they convert by copying PrivacyPolicy.jsx's pattern (P9).
- **Header decisions:** homepage nav (siteNav.js) with real routes, current page `aria-current`; «اشترك الحين» → `/#fx-pricing`. Mobile menu = native `<details>` (works with no JS), enhanced by `menu.js` (static pages: `/assets/inner-light-menu-<hash>.js`, esbuild-bundled by build-guide). **Footer** = homepage footer + what inner pages had that `/` lacks: guide core links (`src/content/guideCore.js`, build-guide asserts it equals the frontmatter core pages), free tools, policy links, payment marks, entity line. So `/privacy` parity shows WARN "moved to header/footer" for the old in-page LegalFooter links: expected, nothing removed.
- **Static template limits (P2's job):** `theme: light` currently FAILS the build for `{{slots}}`, `:::cards`, the hub (`index`), email pages, press and `cta: intro`. Extend `renderLight()` in build-guide.mjs + `light-template.mjs`. The light CTA mirrors `ctaBox` through the shared `ctaParts()` (same words/links/`?src=`/`data-cta`).
- **Gallery:** `/il-gallery` (client-only, noindex meta + `_headers` X-Robots-Tag, not in sitemap, unlinked) shows every component with «مثال» data. **P10 must remove it**: route + `InnerLightGallery` in App.jsx, `src/inner-light/Gallery.jsx`, its CLIENT_ONLY_ROUTES entry in `scripts/cloudflare-routing.mjs`, the `/il-gallery` block in `public/_headers`, and `/il-gallery` in LIGHT_ROUTES.
- **Verification (preview 5f78a8b0 = 14733dd, then production):** Cloudflare build green. Parity: all 130 baseline URLs 0 FAILED (129 clean, `/privacy` WARN as above); `--expect-light` passes for both proof pages. `/` pixel-identical to a production shot taken the same way at 390 and 1440 (full page, reduced motion; the 1440 hero has a band that alternates between two frames in production itself: prod-vs-prod diff = the same 83,041 px band). The P0 `before/` viewport shots land at varying scroll offsets (shot.mjs returns to top with smooth scroll), so use full-page shots for pixel checks. `/`, `/terms`, `/app-shell` do not reference any inner-light asset. Converted pages: no gradient/glow/blur/overflow at 390/1440; mobile menu keyboard test (Tab to menu, Enter, focus trapped, Esc closes, focus returns) passes on both systems, and with JS off the menu opens and its links work. Console errors only = blocked analytics + Supabase DNS from this sandbox.
- **Note for P2+:** `node_modules` in the worktree is a symlink; build-guide can be tested locally with a throwaway `dist/` (copy `src/inner-light/il.css` to `dist/assets/inner-light-TEST.css`, write a minimal `dist/sitemap.xml`), then delete `dist/`. Never stage it.
- **Production (main = 14733dd, deploy 920a3684):** serves the new content: `/privacy` + `/guide/how-it-works` have `html.il-html`, theme-color #FAF8F4, `/assets/inner-light-Dg4hFgzp.css` (200 text/css); `/privacy` `#root` renders (hydrated, no page errors); `/il-gallery` sends `X-Robots-Tag: noindex, nofollow`. Parity on fluentia.academy: 130 URLs 0 FAILED. `/` full-page 390 + 1440: 0 px difference from the pre-ship shot. Menu keyboard and no-JS tests pass on both proof pages.


## P2 log (guide generator on the light system) — DONE
- Commits: ffb9e2f, a710c9c, 728f05d (on main). Every `content/guide/*.md` + `content/emails/*.md` has `theme: light`, EXCEPT `business.md` and `pricing.md` (still dark: the dark path in build-guide.mjs stays until P3/P4; `{{packages}}` still fails under light).
- New `scripts/guide/light-slots.mjs` (faq accordion, hub, emails hub, email/intro CTA bands, `lightBtn`); `light-template.mjs` now has `standardMain` / `landingMain` / `lightPage`; build-guide `renderBlocksLight` + `lightSlot`. Slot markup keeps the old class names (em-*, ih-*, cbx, bars, press stage) because the inline scripts hook them; they are restyled in a "static guide slots" section of il.css.
- Packages: pages with a packages table get homepage package cards once, in a sunken band before the CTA (src `guide_<slug>`); not on press, ai, hub. The packages table stays in the text.
- `/adults`: frontmatter `layout: landing` -> poster hero (two actions, facts strip from numbers already in the body), feature cards for the first `ul`, numbered flow for the `ol`, jump links (keeps the `/adults#sN` anchors), packages band with the table under it, FAQ accordion, CTA.
- Trackers: `trackScript` only where the dark page had it (faq slot pages, `:::` cards); the new package cards on other guide pages have no tracker.
- Checks: llms.txt, llms-full.txt, sitemap.xml and the .md mirrors byte-identical to before; JSON-LD identical on all 81 pages. Preview parity: 81 static URLs --expect-light -> only /business and /prices fail (intentionally dark); all 130 baseline URLs 0 FAILED, 1 pre-existing warn (/privacy, header/footer links).

### Orchestrator review of P2 (2026-12-21), assigned to P3 as a first small task
Live `/adults` at 1440 (scroll 0 and 700):
1. ~200 px dead band between the hero's last-updated line and «في هذه الصفحة» (`.il-land-top` is 928 px tall; the bottom padding or a min-height is too generous). Tighten it to the section rhythm the homepage uses.
2. Axis mismatch: the hero text's right edge is at x≈1310, but the body column (contents chips, H2s, cards) ends at x≈1100. On a landing-style page, the body should share the hero's right edge, or the hero should share the body's grid. Pick one axis, and check the other P2 page types for the same issue.
3. Gap: the new package cards on guide pages have no click tracking (P2 note). Check what the homepage package cards fire and copy that exactly. If the homepage fires nothing on them, leave it.


## P3 log (/business bespoke B2B page) — DONE
- Commits: 3c3cedb + follow-up (opacity floor on the reveal) on feat/inner-light, then main. `content/guide/business.md` now `theme: light` + `layout: business`; new `scripts/guide/light-business.mjs` (`businessMain`, builds from the page's own markdown blocks by H2 order: steps, hr, price, learn, report, sched, measure, quote, FAQ; it throws if a section is missing); `renderLight()` has a `layout: business` branch; CSS = "/business" block at the end of `il.css` (`il-bz-*`).
- Layout: hero with a sample HR report card (data only from the page's own sample table, tagged «مثال», aria-hidden), logo strip with the exact disclaimer, contents chips, 5-step timeline (horizontal >=1000px, vertical line on phones), 3 feature cards with icons, the sample report as a product table (attendance dots + unit bar computed from the table's own numbers over the 72 units), the four homepage package cards once + the comparison table, 5 learn cards, the team schedule as chips, before/during/after cards + the no-guarantee note, navy quote panel (form link + the exact prefilled WhatsApp link taken from the markdown), FAQ accordion (7 Qs, answers in HTML), shared CTA (53 SAR line) + related. Title/meta/canonical/OG/JSON-LD untouched (head reused).
- Reveal motion: `animation-timeline: view()` only under `prefers-reduced-motion: no-preference`, opacity floor .6 so content is never hidden (a full-page screenshot with 0 opacity went blank in round 1).
- P2 review fixes: `.il-land-top` bottom padding removed and hero/body paddings tightened (dead band ~200 -> ~75 px); landing body column now starts at the hero's inline-start edge (`.il-land-prose`/`.il-jump` no longer centred, text capped at 760 for readability, cards use the full width); package-card tracking: `trackScript` (view_packages + package_cta_click, same events the homepage fires) is now included on every light page that renders package cards.
- Notes for later phases: bold-lead colons / leading commas that are visually hidden stay in the DOM via `.il-bz-vh` (keeps parity text). Preview alias `feat-inner-light.fluentia-site.pages.dev` can lag the latest deploy: check the per-deployment hash URL from `wrangler pages deployment list`. `pricing.md` is the last dark static page; its `{{packages}}` slot still fails under light (P4). The `business` pattern (section finder by H2 order + custom template) is reusable for P4/P5.

### Orchestrator review of P3 (2026-12-21): for P10
- `/business` at 390: the hero eyebrow sits ~8 px under the sticky header. The top padding of the static landing hero on mobile is too tight (compare the homepage hero's top spacing). Check every `il-land-top`/bespoke hero at 390.
