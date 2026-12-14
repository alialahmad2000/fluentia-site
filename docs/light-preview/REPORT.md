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

---

## Polish 1 (Ali's review, 2026-12-14)

Spec: Ali's 9 decisions after reviewing the production preview. Built in phase PL1 (commit `3739dcc`),
shipped to `main` in PL2. Copy is unchanged; `/` and `/preview` are untouched (gate below).

Crops are in `after/polish-1/crops/`. In each crop **left = before** (round 0, the LP5 build) and
**right = after** (round 3, final); crops 07 and 09 are stacked, **top = before**. Full per-section shots
for every round: `after/polish-1/round-{0,1,2,3}/` (390 + 1440, every section, nav, menu).

### P1. Moon removed, gap closed

The flat beige disc and its horizon line above «مكتبة طلاقة» are gone (`.fx-moon {display:none}`, mask,
min-height and shadow cleared). The «بين الحصص» section shrank from 1,351 to 434 px tall at 1440. No other
decorative shape is left; the faint F in the final band is the logo motif.

<p><img src="after/polish-1/crops/01-moon-between-d1440.jpg" width="880" alt="moon, before | after"></p>

### P2. One accent system: navy + gold

Every sky/azure token now resolves to navy. Emphasis words are `--gold-text` `#9A5B0B`: the story quote
«حتى الكلمات…» and its «» mark, the barrier strongs «الحاجز / المسار / المدرّب», the hero card price.
Plain links are navy + underline («اكتشف التجربة كاملة», «تواصل عبر WhatsApp», «كلّمنا», cookie links,
«كل القصص», the lane meet link). Focus rings, the eyebrow dash, the podcast now-word, the story avatar,
the menu and the navy-band underlines are navy too. Inside the dark device screens, every showcase hue
(gold/coral/violet/ice) is now the one CTA gold. A colour scan of the build finds no blue anywhere except
the payment marks (mada/Visa/Mastercard).

<p><img src="after/polish-1/crops/04-barrier-d1440.jpg" width="880" alt="barrier, before | after"></p>
<p><img src="after/polish-1/crops/06-stories-quote-d1440.jpg" width="880" alt="stories quote, before | after"></p>

### P3. Headings: all navy, one gold word

Every `.fx-giant` heading is navy; the grey second half is gone. One word per heading is `--gold-text`,
like the hero. The copy and the emphasis spans are unchanged (heading span structure identical to `/`).

| heading | gold word | note |
|---|---|---|
| اختر مسارك | مسارك | |
| العائق ليس أنت | أنت | |
| الأرقام كما هي | **الأرقام** | the first word: «هي» alone is a weak emphasis |
| بين الحصص | الحصص | |
| كيف نُزيله / كيف تبدأ / كيف تنضم / القائمة | last word | stage, rail, lanes |
| قروب أو فردي | فردي | |
| قصص طلابنا | طلابنا | |
| أسئلة صريحة | صريحة | |
| لنبدأ الآن (navy band) | الآن | `--gold-cta` `#F2B544` (9.44:1); `#9A5B0B` would be 2.9:1 on navy |

Single-line titles (the platform card, «هل طلاقة مناسبة لك؟») stay all navy.

<p><img src="after/polish-1/crops/05-stats-d1440.jpg" width="880" alt="stats heading, before | after"></p>
<p><img src="after/polish-1/crops/10-final-d1440.jpg" width="880" alt="final band, before | after"></p>

### P4. Packages: 3,100 is the only navy card

- 3,100 (المكثّف) stays the one navy card. Its gold label, link and icons became `#C3CCD8` / `#FAF8F4`;
  only the «ننصح فيه» tag is gold.
- 2,070 is calmer: transparent, a `--border-strong` line, no shadow, muted checks.
- أساس + تميّز are one calm transparent secondary row. تميّز lost its lift (`margin-top`) and white fill.

<p><img src="after/polish-1/crops/02-pricing-cards-ctas-d1440.jpg" width="880" alt="pricing 1440, before | after"></p>
<p><img src="after/polish-1/crops/03-pricing-m390.jpg" width="600" alt="pricing 390, before | after"></p>

### P5. Exactly two golds

Only `#F2B544` (`--gold-cta`: fills, plus the 2 emphasis words on navy/dark) and `#9A5B0B` (`--gold-text`:
text, icons, the hero 87% ring stroke) are rendered. `#ffb547`, `#fbbf24` and `#f2c14e` are gone, including
inside the device screens. Every «اشترك الحين» (nav, hero, 4 card buttons, platform card, final, mobile
menu, PayBar) measures `#F2B544` fill / `#0F1B2D` label, with the same hover.

### P6. Logos strip

- **KSU**: a new clean transparent mark, `public/brand/entities/ink/ksu.webp` 152×56 (+@2x), in the same
  ink tone `#4A5568` as the others; the grey plate is gone. Source SVG `assets/ksu-ink.svg`, from
  ar.wikipedia «ملف:شعار_جامعة_الملك_سعود.svg». Licence: non-free / fair-use logo, KSU trademark (there is
  no Commons SVG).
- **Marquee** (platform section): now the plateless ink set, per-logo optical heights (moi 40, mc 30,
  ksu 34, moj 34, kau 40 px), through a preview-only prop (`NextLanding marqueeLogos` → `PhoneSection logos`
  → `Marquee`; default `null` = live behaviour).
- The horizontal scrollbar track is hidden (`scrollbar-width:none` + `::-webkit-scrollbar`); the strip
  still animates.

<p><img src="after/polish-1/crops/07-logos-ksu-d1440.jpg" width="880" alt="logos 1440, top before, bottom after"></p>
<p><img src="after/polish-1/crops/08-logos-ksu-m390.jpg" width="600" alt="logos 390, before | after"></p>

### P7. Even whitespace

Pricing, fit, FAQ, stories and platform now end on the same `var(--fx-sec-end)`. Framer reveals that start
at `opacity:0` are forced visible under `prefers-reduced-motion` (in the prerendered HTML too), so no
section waits on an animation to appear.

| gaps between sections | 1440 | 390 |
|---|---|---|
| round 0 | up to 1,290 px (pricing → platform), 991 px (stories → fit) | uneven |
| round 3 | 220 / 202 / 188 / 170 / 210 / 169 / 195 / 205 / 169 / 199 px | 81–134 px |

### P8. Wheel trap fixed

`.theme-light .fx-panel {overscroll-behavior:auto}`: once the reading card reaches its end, the wheel
scrolls the page. Playwright wheel-scroll at 1440 on the build: 144 steps, reached the bottom, 37 steps over
the panel, 0 stuck (round 0 stuck at y = 6,960).

<p><img src="after/polish-1/crops/12-stage-d1440.jpg" width="880" alt="library reading card (the wheel-trap panel), before | after"></p>

### P9. Nav login AA

«دخول الطلاب» is `--text-secondary` `#4A5568` at opacity 1: 7.09:1 on the page, 7.53:1 on white.

<p><img src="after/polish-1/crops/09-nav-login-d1440.jpg" width="880" alt="nav login, top before, bottom after"></p>
<p><img src="after/polish-1/crops/11-footer-d1440.jpg" width="880" alt="footer, before | after"></p>

### Polish 1 numbers (round 3, production build served locally)

| check | result |
|---|---|
| axe 390 + 1440 | 0 serious/critical (moderate `region` ×2 only, as in LP4) |
| Lighthouse mobile ×3 | perf 87 / 87 / 77, median **87** (round 0: 77 / 79 / 89, median 79); a11y **100**; TBT 0; CLS 0; LCP 3.30–4.88 s |
| Text diff vs `/` (1440 + 390) | text 334 / 309 lines, hrefs 59, alts 19, heading span structure 9, strong/b/em 24: all **identical** |
| Wheel-scroll 1440 | never stuck |
| Taps < 44 px at 390 | 2, both inside the phone demo (`hs-word`, `hs-speak`), same as `/` (which has 5) |
| Contrast | 37 changed pairs, 0 real fails (`CONTRAST.md`) |
| Console | only the localhost `site-checkout` CORS line (not present on production) |
| Gate `/` | 390: 0 px; 1440: 0 px beyond the noise floor (44 px, origin/main vs itself) |
| Gate `/preview` | 0 px / 0 px |

### Open for Ali after Polish 1

1. **KSU logo** is a non-free, fair-use mark (KSU trademark, from ar.wikipedia). Fine for a «our students
   work/study at» strip, but it is their trademark.
2. Gold words: «الأرقام» (not «هي») in «الأرقام كما هي», «فردي» in «قروب أو فردي». «الآن» uses the CTA gold
   because it sits on navy.
3. **Live `/` has the same reading-card wheel trap** (`.fx-panel {overscroll-behavior: contain}`). Polish 1
   fixed it only on the preview; `/` needs a one-line fix on main if wanted.
4. The hero 87% ring stroke is now gold-text (CTA gold was 1.8:1 on white). The stat «+» signs are muted
   grey (one gold per block).
5. Kept on purpose: the payment brand marks, the green/red «مناسبة / ليست مناسبة» status headings in the fit
   section, and the dark app UI inside the phone mock-ups (its accents are now the one gold).
6. The marquee logos are now plateless (no white boxes), like the hero logo row.
7. Still open from §9: the live «الاسترداد» link, and the live `/` a11y fixes.

## Round 2 (Ali + outside CRO review, 2026-12-14)

Spec: `fluentia-light-preview-round2-prompt.md` §1-§16. Built in phases R1 (`3914d6f`), R2 (`85b94cb`),
R3 (`72b6fac`), R4 (`b91c34d`), shipped to `main` in R5. Live `/` and `/preview` are untouched: every
shared-component change is an additive prop whose default is the live behaviour (gate below).

Crops are in `after/round2/crops/`: **left = before** (polish-1 round 3), **right = after** (round 2 round 3).
Per-section shots for every round: `after/round2/round-{1,2,3}/` (390 + 1440; `?h=b` hero top; sticky bar), and
the phase shots in `after/round2/r1/`, `r2/`, `r3/`.

### R-1. Hero (§1)

New eyebrow, H1 with gold «بثقة», sub line, ONE gold button «شوف الباقات», quiet link «اختبر مستواك مجاناً»,
trust line and the caption «طلابنا يعملون ويدرسون في:» above the logos. `?h=b` is «انجلش يبيض وجهك» (gold
«يبيض وجهك»); `?h=a` is gone. The old «شاهد المنصة» and waitlist links are removed.

<p><img src="after/round2/crops/01-hero-d1440.jpg" width="880" alt="hero desktop, before | after"></p>
<p><img src="after/round2/crops/02-hero-m390.jpg" width="880" alt="hero mobile, before | after"></p>

### R-2. Waitlist removed from the preview (§2)

No «قائمة الانتظار» text or link renders anywhere on the preview (text and link scan, desktop and open mobile
menu). The live site is not touched; see «Live places that still link to the waitlist» below.

### R-3. No app claim (§3)

«تطبيق الآيفون» is gone. A «المنصة على جوالك» card sits in «وش تاخذ في الحالتين». The row «مجتمع طلاب داعم داخل
المنصة» dropped «والتطبيق».

### R-4. Packages (§4)

New component `PreviewPackages.jsx`: four cards with the same structure, the new names, intro + renew line,
exact card copy, numbers strip, «لمين هذي الباقة؟», only the 3,100 card is navy, no «VIP» / «ننصح فيه», mobile
order 2,070 before 3,100 (DOM order = phone order, desktop reorders with CSS), «شوف كل التفاصيل» collapse on
phones for cards with more than 5 rows, §4.5 foot line. The تميّز «4 حصص فردية» row is a sunken fill with a
2 px navy outline (R4: it competed with the CTA).

<p><img src="after/round2/crops/03-packages-d1440.jpg" width="880" alt="packages desktop, before | after"></p>
<p><img src="after/round2/crops/04-packages-m390.jpg" width="880" alt="packages mobile, before | after"></p>

### R-5. Initial meeting is optional (§5)

Lanes private bullet, the meeting block (three exact lines), «رسوم حجز اللقاء», the FAQ meeting answer and the
«الفرق» answer all say it is optional and that one can subscribe directly. «رسوم تأكيد الجدية» and «يبدأ بلقاء
مبدئي» have 0 hits.

### R-6. «كيف تبدأ؟» (§6)

Three steps and a «شوف الباقات» link to `#fx-pricing`. Placed after the stories (final order §13: hero,
packages, stories, كيف تبدأ؟, platform, barrier, stats, group-or-private, fit, FAQ, final CTA).

### R-7. Platform sections merged (§7)

Four sections became one, «تعلّمك ما يوقف بعد الحصة» (gold «ما يوقف», id `fx-platform` kept for the nav): four
features on real recordings (novel, podcast and speak mp4 play only while on screen, poster only under reduced
motion; «مشاهد» = SceneLive, tap to load), the small line, then the logos marquee with the caption «بعض طلابنا
يعملون أو يدرسون في هذه الجهات». The word-tap demo and the «وأكثر» rail did not fit a 4-up grid without new
copy, so they were dropped. The stray «اشترك الحين» button is gone.

<p><img src="after/round2/crops/06-platform-d1440.jpg" width="880" alt="platform desktop, before | after"></p>
<p><img src="after/round2/crops/07-platform-m390.jpg" width="880" alt="platform mobile, before | after"></p>

### R-8. Student stories (§8)

Moved directly after the packages. Malak's video story is the lead, unchanged; three flat text cards (initial
letter avatar, no stars, no photos) follow. All three are **verbatim from git history** (generated by script,
not retyped), found with `git log -p -S`:

| student | context line | commit | file | line |
|---|---|---|---|---|
| الجوهرة | ثالث ثانوي | `3559e8d` (2026-03-24) | `src/App.jsx`, `reviews` array | 32 |
| الهنوف | English Level 2 | `3559e8d` | `src/App.jsx` | 34 |
| لمى | جامعة الملك عبدالعزيز | `3559e8d` | `src/App.jsx` | 38 |

الجوهرة and لمى also appear in `2f996a7` `src/pages/StartPage.jsx` (`TESTIMONIALS`). None was missing, nothing was
left out. **الجوهرة keeps the original Arabic-Indic «١٠» exactly as written** (verbatim rule; it differs from the
Western-numeral convention elsewhere, Ali may want to decide). Data file: `sections/testimonials.js`.

<p><img src="after/round2/crops/05-stories-d1440.jpg" width="880" alt="stories, before | after"></p>

### R-9. «العائق ليس أنت» (§9)

Three short rows, one line each, without the «الحاجز / المسار / المدرّب» prefixes (shared `Barrier` got a `rows`
prop, default = live).

<p><img src="after/round2/crops/08-barrier-d1440.jpg" width="880" alt="barrier, before | after"></p>

### R-10. «هل طلاقة مناسبة لك؟» (§10)

Eyebrow «قبل الاشتراك», one-line intro, the five «مناسبة» bullets kept, three «ليست مناسبة» bullets
(Duolingo/YouTube/ChatGPT, «20+ طالب» and «شهادة سريعة» lines removed). Shared `FitFaq` got a `fit` prop.

<p><img src="after/round2/crops/11-whofor-d1440.jpg" width="880" alt="fit, before | after"></p>

### R-11. FAQ (§11)

«كم مدة الحصة؟» added after «كيف أشترك؟»; the answers of «متى أبدأ» and «وش الفرق» use the new package names;
«هل تضمنون نتيجة؟» and «وإذا ما ناسبني؟» unchanged.

<p><img src="after/round2/crops/12-faq-d1440.jpg" width="880" alt="FAQ, before | after"></p>

### R-12. Copy fixes (§12)

«نسكّنك على مستواك» became «نحدد مستواك ونوجّهك للمسار المناسب بعد الاشتراك» (lanes lede, via `LANES_COPY`); the
final CTA sub and the FAQ «كيف أشترك؟» tail read «…عشان نحدد مستواك ونرتب أول حصة.» (new `finalSub` /
`fitData` props, null = live). Logos caption is visible above the strip.

<p><img src="after/round2/crops/13-final-d1440.jpg" width="880" alt="final CTA, before | after"></p>

### R-13. Stats never `+0` (§12)

Preview-only `PreviewStats`: real values are in the prerendered HTML (`dist/preview-light.html` has 12,000 /
8,700 / 7,900 / 500 and no `fx-stat-n">0`), so no-JS, reduced motion and crawlers see the final numbers. A count-up
runs only when ≥60% on screen, starting at 20% of the value, so it can never show `+0`; slow scroll (25 px steps)
confirmed.

<p><img src="after/round2/crops/09-stats-d1440.jpg" width="880" alt="stats, before | after"></p>

### R-14. Mobile (§14)

Footer bottom padding 74 px + safe-area under 900 px and `scroll-padding-bottom` (the sticky bar is 65 px), so
the bar never covers the last footer content, card CTAs or fields. Taps under 44 px at 390: 0. The numbers strip
reads at 390.

<p><img src="after/round2/crops/10-lanes-d1440.jpg" width="880" alt="lanes (group or private), before | after"></p>

### Connective lines added (not given verbatim by the spec)

R1: «إخفاء التفاصيل» (collapse toggle); «حصص فردية بالشهر» row label on تميّز/أساس (4 highlighted / —); «حصص
فردية بالأسبوع» style labels; dropped «والتطبيق» from the أساس row.
R2: FAQ «الفرق» answer ends «وتقدر تشترك مباشرة، أو تبدأ بلقاء مبدئي اختياري مع د. علي قبل الاشتراك.»; FAQ meeting
answer reworded around the spec facts (optional, 15-20 min, 53 SAR deducted, subscribe directly).
R3: «كيف أشترك؟» answer says «تضغط زر الاشتراك» (card CTAs are «اشترك في …»); FAQ answers add «(أساس وتميّز)» and
«(الفردي العادي والفردي المكثّف)»; lanes lede «المسار اللي يناسب هدفك ووقتك موجود، ونحدد مستواك ونوجّهك للمسار
المناسب بعد الاشتراك.»

### Live places that still link to the waitlist (not touched)

- Live hero (`DawnHero.jsx`, live branch): «أو التقديم على قائمة الانتظار» to `join.fluentia.academy/?src=site&cta=site_home_hero`. Live `/` renders exactly this one link.
- `Header.jsx` menu CTA `toPortal("/join?src=site_menu")` (only on `/home-v1` and `/join`).
- `copy.js` `CTA_LABEL` «انضم لقائمة الانتظار» (`/home-v1`, `/join-v1`).
- `V1Pricing` `JOIN_LABEL` + `WAITLIST_LINE` (non-pay hosts: `/private`, `/start`, `/join`, `/home-v1`).
- `landing-v2/PricingSection.jsx`, `StoriesProvider.jsx`, `lib/booking.js`, `pages/apply/*` (the /join application),
  `pages/sprint/WavesPage.jsx`, `App.jsx` routes, `content/seo.js`.
- JSON-LD / FAQ schema on the preview still use the old wording («والتطبيق», old answers): structured data, left by spec.

### Round 2 numbers (R4, local production builds; base = origin/main `3bc3395`)

| check | result |
|---|---|
| axe 390 + 1440, main + `?h=b` | 0 serious/critical (round 1 found one serious `scrollable-region-focusable` on the «مشاهد» subtitle strip, fixed); moderate `region` ×2 only |
| Lighthouse mobile ×3, same session | a11y **100** everywhere. Perf: round 2 74/71/79 and 89/75/71 (median ~75); polish-1 build 76/87/76 (median 76); live `/` 71/80/72 (median 72). TBT 0, CLS 0.009, LCP 3.2-7.8 s (noisy) |
| Rendered-text grep (main + `?h=b`, 390 + 1440, menu open) | 0 for VIP, ننصح فيه, قائمة الانتظار, تطبيق, Duolingo, رسوم تأكيد الجدية, +0, مدربين أجانب, نسكّن, تسكين, Telegram, competitor names, تجربة/حصة تجريبية, «يبدأ بلقاء مبدئي». Intended hits only: «الاسترداد» in the policy link, «هل تضمنون نتيجة؟», «مجاناً» for the level test, fit bullet «تعلّم مجاني بالكامل» |
| Seat lines | «باقي مقعدين هالشهر» (الفردي العادي), «باقي مقعد واحد هالشهر» (المكثّف), «القروب الجاي باقي فيه 3 مقاعد» (تميّز), «… 4 مقاعد» (أساس) |
| Wheel-scroll 1440 | 111 steps, reached the bottom, 0 stuck |
| Taps < 44 px at 390 | 0 |
| Overflow-x | none (390, 1440, main + `?h=b`) |
| Console | only the localhost `site-checkout` CORS + ERR_FAILED; 0 other errors |
| Gate `/` | 390: 0 px; 1440: 0 px beyond noise (one flaky run 44 px = A-vs-A noise 44; re-runs PASS) |
| Gate `/preview` | 390: 0 px; 1440: 0 px |

### Open for Ali after Round 2

1. **Seat lines are static copy** in `PreviewPackages.jsx` (the live `V1Pricing`/`BuyButton` reads the server
   scarcity config). They must be wired or synced to the live pricing config before the preview replaces `/`.
   The card CTAs are plain anchors to `/checkout/<slug>?src=pricing` with no sold-out handling.
2. **Performance note:** the recorded polish-1 median 87 was taken on a quieter machine. Side by side on the same
   loaded machine, round 2 (median ~75) is within noise of polish-1 (~76) and not worse than live `/` (~72). Re-measure
   on an idle machine or on the production URL before the swap.
3. `AutoRenewNote` («الاشتراك شهري ويتجدد تلقائياً…» + policy link) is kept under the cards for legal and repeats
   the new renew line a little; Ali may drop it.
4. «الجوهرة» keeps the Arabic-Indic «١٠» of the original (verbatim rule).
5. The live `/` still has the waitlist link (list above) and the reading-card wheel trap.
6. JSON-LD / FAQ schema still say «والتطبيق» and the old answers.
7. Left alone by R4 (live-shared or a design call): display-font ligature clumping in «صريحة» / «كما هي»; the gold
   3-line Malak aside quote (polish-1 decision); the big F watermark behind the hero phone and under the final CTA
   (~260 px of dead navy under the final CTA on mobile); ~170 px empty under the hero content at 1440 (live hero
   min-height); green/red fit headings (kept in polish-1); the `?h=b` desktop hero differs only by headline.
8. Word-tap demo and the «وأكثر» rail were dropped from the merged platform section (no room without new copy).
