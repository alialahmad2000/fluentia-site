# `/preview-light` — final report (LP5)

A private, light version of the live homepage at **https://fluentia.academy/preview-light**.
It renders the same component as `/` (`NextLanding dawn`) with a `.theme-light` wrapper, so every
section, line of copy, number, logo, link and CTA destination is the live one, in the live order.
Only the visual system changes. The route is `noindex, nofollow`, it is not linked from anywhere,
and it sends no tracking.

Detail per phase: `DISCOVERY.md` (LP1), `CONTRAST.md` (LP4); the phase log is in
`~/Downloads/FLUENTIA-LIGHT-PREVIEW-HANDOFF.md`.

---

## 1. Rules borrowed from the reference sites

Screenshots at 1440 px, taken 2026-12-13: [`references/`](references/). The measured values are in
DISCOVERY.md §6.

| # | Rule | Taken from | Reference shots |
|---|---|---|---|
| 1 | 8px grid. Section padding 96 (mobile 64), 128 for hero and closing. Content max 1232 px, gutters 32 / 20 | Stripe (container), Linear (128 sections), Notion (96–128) | [stripe-02](references/stripe-02-mid.jpg), [linear-02](references/linear-02-mid.jpg), [notion-02](references/notion-02-mid.jpg) |
| 2 | Display weight 500–700. H1 line-height ≥ 1.25 (Arabic marks), body 17–18 / 1.8. Secondary text is one grey step lighter | Stripe, Notion | [stripe-01](references/stripe-01-hero.jpg), [notion-01](references/notion-01-hero.jpg) |
| 3 | Borders, not shadows: 1px solid hairline, cards radius 12, chips 8, pill buttons | Notion cards (1px `rgba(0,0,0,.1)`, r12) | [notion-03](references/notion-03-mid.jpg), [notion-04](references/notion-04-mid.jpg) |
| 4 | Buttons 48 px (44 min), pill, solid fill, one primary per view. Secondary is an outline or a sunken fill | Apple, Notion, Linear (pill); Stripe (48 px) | [apple-01](references/apple-01-hero.jpg), [notion-01](references/notion-01-hero.jpg) |
| 5 | Nav 64–72 px, page-coloured with no border at the top. Once scrolled: solid white + 1px bottom hairline. No blur | Notion | [notion-01](references/notion-01-hero.jpg) |
| 6 | Logo strip: one row, equal optical height (~34 px), one single tone, even spacing, hairline above | Stripe | [stripe-01](references/stripe-01-hero.jpg) |
| 7 | Alternate page and sunken bands. At most one dark band | Apple (`#FFF` / `#F5F5F7`), Stripe (one navy band before the footer) | [apple-03](references/apple-03-mid.jpg), [stripe-04](references/stripe-04-mid.jpg) |
| 8 | Hierarchy by weight and grey, not colour: headline navy, second line grey, accent only on the primary action and one key word | Stripe (two-tone H1) | [stripe-01](references/stripe-01-hero.jpg) |
| 9 | **Not borrowed:** Stripe's gradient hero art, Linear's glow, Apple's translucent blurred nav (all break the FLAT rule) | — | [linear-01](references/linear-01-hero.jpg) |

## 2. Final tokens

Source: `src/pages/preview-light/tokens.css`. Everything is scoped to `.theme-light`, which only the
`/preview-light` root carries.

| Token | Spec start | Final | Changed? |
|---|---|---|---|
| `--bg-page` | `#FAF8F4` | `#FAF8F4` | — |
| `--bg-surface` | `#FFFFFF` | `#FFFFFF` | — |
| `--bg-sunken` | `#F3F0EA` | `#F3F0EA` | — |
| `--bg-inverse` | `#0F1B2D` | `#0F1B2D` | — (the one navy band: Final + Footer) |
| `--text-primary` | `#0F1B2D` | `#0F1B2D` | — |
| `--text-secondary` | `#4A5568` | `#4A5568` | — |
| `--text-muted` | `#718096` | **`#5F6B7E`** | yes |
| `--text-inverse` | `#FAF8F4` | `#FAF8F4` | — |
| `--border` | `#E6E1D8` | `#E6E1D8` | — |
| `--border-strong` | `#D4CEC2` | `#D4CEC2` | — |
| `--gold-cta` | `#F2B544` | `#F2B544` | — (fill only, navy text on it) |
| `--gold-text` | `#A8660F` | **`#9A5B0B`** | yes |
| `--sky` | `#1F7AC4` | **`#1B6EB0`** | yes |
| `--motif` (added) | — | `#EFEAE1` | flat logo motif (spec §4.2 value) |
| geometry (added) | — | `--radius-card 12px`, `--radius-pill 999px`, `--btn-h 48px`, `--wrap 1232px` | borrowed rules 1, 3, 4 |

**The three colour changes and why** (all found by the LP4 contrast audit; each start value failed AA on
`--bg-sunken #F3F0EA`, where the pricing, barrier, rail, stories and FAQ bands sit):

1. `--text-muted` `#718096` → `#5F6B7E`: it was 3.53:1 on sunken and 3.79:1 on the page, below 4.5 for
   body text. Now 4.75 and 5.09. It still reads as the grey second line of the giant titles.
2. `--gold-text` `#A8660F` → `#9A5B0B`: it was 4.04:1 on sunken. Now 4.76 on sunken, 5.11 on the page,
   5.42 on white. Same hue, one step darker.
3. `--sky` `#1F7AC4` → `#1B6EB0`: it was 3.98:1 on sunken. Now 4.73 on sunken, 5.38 on white.

Part 2 of `tokens.css` points the homepage's own variable sets (`--night-*`, `--cream-50`, `--dawn-*`,
`--fx-*`, `--v1-*`, `--flat-*`, `--jh-*`) at these tokens. The element-by-element colour map is in the
header of `src/pages/preview-light/sections.css`.

## 3. Hero headline: variant (b)

- **Chosen: (b).** The whole headline is navy, and only «الإنجليزية» is in `--gold-text`.
- **Why:** one gold word keeps gold scarce (rule 8) and gives the hero one clear focal point. It reads
  calmer and closer to Stripe/Apple at both sizes.
- **Rejected: (a)**, where the whole second line is gold. It reads heavier, and at 390 the gold line
  takes over the screen.
- Both can still be reviewed: `/preview-light?h=a` and `/preview-light?h=b` (b is the default).

| | 390 | 1440 |
|---|---|---|
| (b) chosen | [m390-01-fx-top](after/round-3/m390-01-fx-top.jpg) | [d1440-01-fx-top](after/round-3/d1440-01-fx-top.jpg) |

## 4. Contrast

Full table: **[CONTRAST.md](CONTRAST.md)**. It covers 51 text/background pairs measured in Chrome at 390
and 1440. **0 FAIL.** Two rows are measurement false positives (the plan-switch pill label sits on a
sibling navy pill); the real pairs are 16.6:1 and 16.3:1, and axe agrees.

## 5. axe + Lighthouse, `/` vs `/preview-light`

**These are local-build numbers.** The Cloudflare branch preview (`light-preview.fluentia-site.pages.dev`)
was unreachable from this Mac (every `*.pages.dev` URL timed out), so both pages were measured on a local
`npm run build`. It was served with Cloudflare-equivalent routing: `/` → `index.html`,
`/preview-light` → `preview-light.html`, both prerendered.

**axe-core** (re-run in LP5 on the branch build, 390 + 1440):

| page | serious / critical | moderate |
|---|---|---|
| `/` @390 | color-contrast ×1 (plan-switch price), label-content-name-mismatch ×1, scrollable-region-focusable ×1 | region ×2 |
| `/` @1440 | label-content-name-mismatch ×1, scrollable-region-focusable ×1 | region ×2 |
| `/preview-light` @390 | **0** | region ×2 (two footer `<p>`; `/` has the same) |
| `/preview-light` @1440 | **0** | region ×2 |

The `/` findings live in shared components (Stage/Rail/StoryCard/V1Pricing). They are not touched here
and are worth a separate fix on main.

**Lighthouse mobile** (LP4, 3 runs each):

| page | performance (runs) | median | accessibility | notes |
|---|---|---|---|---|
| `/` | 74 / 75 / 86 | **75** | 97 (color-contrast) | LCP 2.9–5.9 s (noisy) |
| `/preview-light` | 88 / 90 / 91 | **90** | **100** | LCP 2.86 s, TBT 106 ms, CLS 0 |

`/preview-light` is prerendered like `/` (LP4). As a client-only shell it scored 48 (LCP 7.8 s).

## 6. Copy issues on the live `/` (listed only, not fixed: copy is frozen)

1. The pricing foot link says «سياسة الاشتراك والإلغاء والاسترداد», and the line above it ends with the same
   link. It mentions refunds («الاسترداد»), which breaks the "never mention refunds" rule. The fix is in
   the shared pricing component.
2. No other hits in a scan of the rendered text, aria-labels and alts of `/` for: guarantee wording
   (ضمان/نضمن), Telegram, Arabic-Indic digits, Hijri dates, or the founder named without «د.».

## 7. Before (dark, live) vs after (light) — key screenshots

Before = live `fluentia.academy/` on 2026-12-13 (LP1, `before/`). After = LP4 round 3 (`after/round-3/`).

| section | 390 before | 390 after | 1440 before | 1440 after |
|---|---|---|---|---|
| Hero | [before](before/sec-m390-00.jpg) | [after](after/round-3/m390-01-fx-top.jpg) | [before](before/sec-d1440-00.jpg) | [after](after/round-3/d1440-01-fx-top.jpg) |
| Packages | [before](before/sec-m390-01.jpg) | [after](after/round-3/m390-02-fx-pricing.jpg) | [before](before/sec-d1440-01.jpg) | [after](after/round-3/d1440-02-fx-pricing.jpg) |
| Platform | [before](before/sec-m390-02.jpg) | [after](after/round-3/m390-03-fx-platform.jpg) | [before](before/sec-d1440-02.jpg) | [after](after/round-3/d1440-03-fx-platform.jpg) |
| Barrier | [before](before/sec-m390-03.jpg) | [after](after/round-3/m390-04-fx-barrier.jpg) | [before](before/sec-d1440-03.jpg) | [after](after/round-3/d1440-04-fx-barrier.jpg) |
| Stats | [before](before/sec-m390-04.jpg) | [after](after/round-3/m390-05-fx-stats.jpg) | [before](before/sec-d1440-04.jpg) | [after](after/round-3/d1440-05-fx-stats.jpg) |
| Stories | [before](before/sec-m390-09.jpg) | [after](after/round-3/m390-10-fx-stories.jpg) | [before](before/sec-d1440-09.jpg) | [after](after/round-3/d1440-10-fx-stories.jpg) |
| FAQ | [before](before/sec-m390-11.jpg) | [after](after/round-3/m390-12-fx-faq.jpg) | [before](before/sec-d1440-11.jpg) | [after](after/round-3/d1440-12-fx-faq.jpg) |
| Final + footer | [before](before/sec-m390-12.jpg) | [after](after/round-3/m390-13-fx-final.jpg) | [before](before/sec-d1440-12.jpg) | [after](after/round-3/d1440-13-fx-final.jpg) |
| Nav scrolled / menu | — | [nav](after/round-3/m390-90-nav-scrolled.jpg), [menu](after/round-3/m390-91-menu-open.jpg) | — | [nav](after/round-3/d1440-90-nav-scrolled.jpg) |
| Full page | [before](before/full-m390.jpg) | per-section (the pinned Stage stitches badly in full-page shots) | [before](before/full-d1440.jpg) | per-section |

Hero side by side, mobile:

<p><img src="before/sec-m390-00.jpg" width="300" alt="before, 390"> <img src="after/round-3/m390-01-fx-top.jpg" width="300" alt="after, 390"></p>

Hero side by side, desktop:

<p><img src="before/sec-d1440-00.jpg" width="440" alt="before, 1440"> <img src="after/round-3/d1440-01-fx-top.jpg" width="440" alt="after, 1440"></p>

## 8. Live `/` untouched — proof

- **Pixel gate**: `/` and `/preview` were rendered locally from `origin/main` and from the branch, with
  full-page Playwright at 390×844 and 1440×900 and pixelmatch. Every run gave **0 px** (LP2, LP3, LP4,
  and LP5 pre-merge on production builds).
- **What the branch changes in the homepage HTML** (`dist/index.html`, origin/main build vs branch build),
  all inert on `/`:
  1. The `/preview-light` tracking guard script. It returns at once on any other path.
  2. The main bundle hash (new route, new optional props).
  3. Inlined dawn/joinhome CSS literals became `var(--flat-*|--jh-*, <same literal>)`. Those variables are
     defined only in the preview-light chunk, so `/` resolves to the same literal.
  4. React `useId` ids changed (`:Re55:` → `:Re5l:`) because DawnHero's tree changed. The prerender and
     hydration come from the same build, so they still match.
- **Privacy of the route**: it is absent from `sitemap*.xml`, `llms.txt`, `llms-full.txt`, `robots.txt`
  and `_redirects`. `preview-light.html` has one robots meta, `noindex, nofollow`, and no hreflang. Its
  canonical and `og:url` point to itself, never to `/`. `_headers` adds `X-Robots-Tag: noindex, nofollow`.
  The path does appear in the shared JS bundles (router + SEO map) and in the guard's regex. That is
  unavoidable for a routed page, and none of it is a listing.

## 9. Decisions for Ali

1. **Moon** («بين الحصص»): it is a flat disc + a 1px horizon line. The critic called it dead space with a
   faint disc. Keep it, or drop the disc?
2. **Stories pull-quote**: the sky highlight on «حتى الكلمات…». Is that the one allowed sky accent?
3. **Packages**: the 3,100 intensive card is the only navy card (top tiers are off on `/`,
   `SHOW_TOP_TIERS=false`). Keep it?
4. **Two golds** in the PayBar and nav: the CTA fill `#F2B544` + the gold text `#9A5B0B`. Fine?
5. **KSU logo**: its plate and the marquee look uneven. This is at the asset level; a clean source logo
   would fix it.
6. Pricing rhythm and footer columns follow the live layout, unchanged.
7. **Live copy**: «الاسترداد» in the pricing policy link (see §6).
8. **Live `/` a11y** findings (see §5) are worth a separate fix on main.
