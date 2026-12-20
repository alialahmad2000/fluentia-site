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
| P0 | Discovery + baseline: extract the homepage design tokens and patterns → `DESIGN-SYSTEM.md`; every public route with its source file, system, layout and theme → `ROUTES.md`; parity tool `tools/inner-light/parity.mjs` + baseline of every public URL from production | sonnet | TODO |
| P1 | Shared light system for BOTH page systems: tokens, full homepage header + footer, section, button, card, package cards, table, FAQ accordion, breadcrumb, CTA band. One source of truth for React and the static generator. `/` unchanged | opus | TODO |
| P2 | Guide/article template rebuilt on it (all `/guide/*`, city, `/emails*`, press, ai, en pages), then `/adults` as a landing page (spec 3g) | sonnet | TODO |
| P3 | `/business` bespoke (3a) | sonnet | TODO |
| P4 | `/prices` bespoke (3f) | sonnet | TODO |
| P5 | `/private` premium (3d) | sonnet | TODO |
| P6 | `/about` (3c) + `/stories` (3b) | sonnet | TODO |
| P7 | `/level-test` (3e), visual layer only, one full live run | sonnet | TODO |
| P8 | Sweep A: `/work-english*`, `/articles*`, `/journal*`, `/verbs`, `/meeting`, `/executive`, `/partners*`, `/waves` | sonnet | TODO |
| P9 | Sweep B: `/careers` (ar/en + pledge/invite), legal pages, 404, `/elite`, `/i/:code`, `/m/:token`, booking pages, static pages in `public/` such as support, `/checkout/*` + welcome (visual layer only; payment logic untouched), plus anything else ROUTES.md marks dark | opus | TODO |
| P10 | Full production QA of every URL (spec Self-check), independent design critique, fixes, final re-check → `REPORT.md` | sonnet | TODO |

Out of scope: `/` itself, noindex archives (`/home-dark /home-v1 /join-v1 /classic /v1 /v2 /v4 /v5 /cine* /journey /ascent /aurora /legacy /preview* /start-v1 /level-test-v1 /join-classic`), `/tour`, app.fluentia.academy.

## Phase log
