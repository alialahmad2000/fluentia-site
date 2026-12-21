# inner-light: components and how to opt a page in

The light system for every page except `/`. There is one source and two consumers:

- **React pages** (Vite + prerender): `import … from "../inner-light"` (src/inner-light/index.jsx).
- **Static pages** (scripts/build-guide.mjs, no React): the same HTML builders in `src/inner-light/*.js`, plus the
  light template in `scripts/guide/light-template.mjs`.

Both render **the same HTML strings** (shell.js, components.js, packages.js), so a component looks identical in
both systems. Styles live in one file, `src/inner-light/il.css`, which builds to the cacheable
`/assets/inner-light-<hash>.css`. Both systems link it, and nothing on `/` loads it.

The temporary component gallery at `/il-gallery` was **removed in P10** (route, `Gallery.jsx`, the CLIENT_ONLY_ROUTES
entry, the `public/_headers` block and the LIGHT_ROUTES entry). Every component is visible on the live pages listed
below.

> **Round 2 (2026-12-21):** the reading components (Lead, Callout, KeyPoint, Aside, PullQuote, Compare, StatStrip,
> SectionHeading), the hero standard, the type scale and the `:::` markdown blocks are documented in
> [`docs/review-round2/SYSTEM.md`](../review-round2/SYSTEM.md). Start there when you restructure a page.

## Files

| File | What it holds |
|---|---|
| `il.css` | Tokens and every component style, scoped under `.il` / `html.il-html`, with its own reset, so it cannot leak into `/`, the archives or the checkout. Declares the same font files `/` uses (Readex Pro, Kufam 800 from `/fonts`). |
| `shell.js` | `headerHtml({path, lang})`, `footerHtml({lang})`: the homepage nav (src/content/siteNav.js), the mobile menu, «اشترك الحين», and the footer with the legal line, policy links, payment marks, guide links and free tools. Also `esc`, `ICON`, `waLink`, `WA_NUMBER`, `WA_DISPLAY`. |
| `components.js` | HTML builders: section, sectionHead, crumbs, updated, button, registerButton, actions, pageHead, summaryCard, card, linkCards, steps, facts, ticks, rows, quote, note, callout, keyPoint, lead, aside, pullQuote, compare, table, faq, toc, ctaBand, field, logoStrip, and the text helpers sentences, paragraphs, answerHtml, heroLead. |
| `packages.js` | `packageCards(opts)`: the homepage package cards (same data: src/content/packagesSection.js ← homePackages.js + prices.js + seats.js). |
| `menu.js` | The header enhancer (solid-on-scroll, menu open/close animation, scroll lock, Esc, focus trap, back button closes). `menu-static.js` is its entry for the static pages. |
| `routes.js` | `LIGHT_ROUTES` (React routes that are light), `LIGHT_THEME_COLOR` `#FAF8F4`. |
| `index.jsx` | React: `LightPage` and the JSX components. |
| `legal.jsx` | React: `LegalPage`, `Dates`, `LegalIdentity`, `EnglishVersion` (the policy pages). |

## Opting a page in

### React page (4 steps)

1. Wrap the page in `<LightPage path="/x" chunk="FileBaseName">`. `chunk` is the name of the lazy() file
   (e.g. `PrivacyPolicy` for `pages/PrivacyPolicy.jsx`), so the prerender puts its CSS in `<head>` and there is no unstyled flash.
2. Add the path to `LIGHT_ROUTES` in `src/inner-light/routes.js`. `scripts/prerender-meta.mjs` then bakes
   `theme-color #FAF8F4`, `<html class="il-html">`, a light background style and the Kufam preload into the
   prerendered HTML. It **fails the build** if the page has no `data-route-chunk` or no inner-light CSS.
3. In `src/App.jsx`, give the route the light fallback: `<Suspense fallback={LightFallback}>`.
4. Keep `<Seo …/>` / Helmet exactly as before (content is frozen). Run parity with `--expect-light`.

```jsx
import { LightPage, Section, SectionHead, PageHead, Button, Faq, CtaBand, PackageCards, LogoStrip } from "../inner-light";

export default function Business() {
  return (
    <LightPage path="/business" chunk="Business">
      <Seo path="/business" />
      <Section width="wide">
        <PageHead
          crumbs={[{ href: "/", label: "الرئيسية" }, { label: "للشركات" }]}
          eyebrow="أكاديمية طلاقة · للشركات"
          title="…H1 unchanged…"
          lead="…"
          actions={<><Button href="/checkout/asas?src=business" cta="buy_business">اشترك الحين</Button>
                     <Button variant="secondary" {...registerAttrObj({ pkg: "unsure", from: "page" })}>سجّل اهتمامك</Button></>}
        />
      </Section>
      <Section tone="sunken">
        <SectionHead eyebrow="الباقات" title="…" />
        <PackageCards src="business" />
      </Section>
      <Section><LogoStrip /></Section>
      <Section width="read"><Faq items={[{ id: "price", q: "…", a: <p>…</p> }]} /></Section>
      <Section><CtaBand title="…" text="…" actions={<Button href="/prices">شوف الباقات</Button>} /></Section>
    </LightPage>
  );
}
```

An English LTR page: `<LightPage path="/en/x" lang="en" chunk="…">`. The header, footer and crumbs switch to English and LTR.

### Static page (build-guide)

Add `theme: light` to the page's frontmatter (`content/guide/*.md`). That's all. The head stays byte-identical
except for three changes: `<html class="il-html">`, `theme-color #FAF8F4`, and the inner-light stylesheet plus
`/assets/inner-light-menu-<hash>.js` (defer) instead of the inline guide.css. The body uses the shared header,
footer, crumbs, H1/updated, lead, contents list, prose, the same CTA (same words, links, `?src=`, `data-cta`) and
«صفحات ذات صلة» as link cards. Pages without `theme: light` come out byte-identical to before.

In P1 a light static page may use plain markdown only: paragraphs, h2/h3, lists, tables, callouts, the FAQ
section and how-to steps, with `cta: home` or `cta: private`. `{{slots}}`, `:::cards`, the hub (`index`), email
pages, press and `cta: intro` **fail the build** under `theme: light` until P2 adds their light versions in
`renderLight()` (scripts/build-guide.mjs) and `scripts/guide/light-template.mjs`.

To build any static page by hand from the builders:

```js
import { headerHtml, footerHtml } from "../../src/inner-light/shell.js";
import * as C from "../../src/inner-light/components.js";
import { packageCards } from "../../src/inner-light/packages.js";

const body = `${headerHtml({ path: "/business" })}
<main id="il-main" class="il-main">
  ${C.section(C.pageHead({ crumbsHtml: C.crumbs([{ href: "/", label: "الرئيسية" }, { label: "للشركات" }]), eyebrow: "…", h1: "…", lead: "…",
      actionsHtml: C.button({ href: "/checkout/asas?src=business", label: "اشترك الحين", cta: "buy_business" }) + C.registerButton({ ctx: { kind: "business", from: "business_page" }, label: "سجّل اهتمام جهتك" }) }), { flush: true })}
  ${C.section(C.sectionHead({ title: "الباقات" }) + packageCards({ src: "business" }), { tone: "sunken" })}
</main>
${footerHtml()}`;
// <body class="il"> … </body>, and in <head>: the inner-light CSS link, the menu script, theme-color #FAF8F4
```

Tracking on static pages works the same as today: include `trackScript` (scripts/guide/track-inline.mjs).
Package cards carry `.pk` and `a[data-pkg]`, and FAQ items carry `details.faq-item` with `id="faq-…"`.
React pages get the same events (`view_packages`, `package_cta_click`, `faq_open`) from `LightPage` itself.

## Components (React ↔ static)

`C.` = `import * as C from "src/inner-light/components.js"`. Every builder escapes plain-text props. Props named
`…Html` take trusted HTML.

| Component | React | Static | Notes |
|---|---|---|---|
| Page frame | `<LightPage path lang chunk>` | `headerHtml({path,lang})` + `<main id="il-main" class="il-main">` + `footerHtml({lang})` inside `<body class="il">` | Skip link, fixed header 68px, `main` is offset |
| Section | `<Section tone="page\|sunken\|surface\|navy" width="wide\|read" tight flush id labelledby>` | `C.section(html, {tone,width,tight,flush,id,labelledby})` | wide 1180px, read 690px, gutters 20→48px |
| Section heading | `<SectionHead eyebrow title lead level center id>` | `C.sectionHead({eyebrow,title,lead,level,center,id})` | |
| Page head | `<PageHead crumbs eyebrow title updated lead actions facts visual land center lang>` | `C.pageHead({crumbsHtml,eyebrow,h1,lead,updatedHtml,actionsHtml,factsHtml,visualHtml,land,center})` | One H1. Standard: SYSTEM.md |
| Breadcrumb | `<Crumbs items lang>` | `C.crumbs([{href,label},{label}], {lang})` | Last item = current page |
| Last updated | `<Updated iso lang>` | `C.updated("2026-12-18", {lang})` | «آخر تحديث: 18 ديسمبر 2026», Gregorian, Western numerals |
| Buttons | `<Button href variant="primary\|secondary\|quiet" size="sm" block cta external>` | `C.button({href,label,variant,size,block,cta,external,arrow})`, `C.registerButton({ctx,label,cta,variant,size,block})`, `C.actions(html)` | 48px (sm 44px) touch targets; `cta` → `data-cta` |
| Card | `<Card tone="navy\|sunken">` | `C.card({html,tone})` | Thin border, 16px radius, no shadow |
| Summary card | `<Summary title>` | `C.summaryCard({title,html})` | «الخلاصة» box at the top of an article |
| Link cards | `<LinkCards items=[{href,title,text,current}]>` | `C.linkCards(items)` | Related pages, hubs |
| Steps | `<Steps items=[{title,text}] row>` | `C.steps(items,{row})` | Numbered |
| Facts | `<Facts items=[{value,unit,label}]>` | `C.facts(items)` | Facts only from docs/seo/FACTS.md |
| Ticks | `<Ticks items>` | `C.ticks(["…"])` | |
| Rows | n/a | `C.rows([["key","valueHtml"]])` | dl key/value list |
| Quote | `<Quote text name role large>` | `C.quote({text,name,role,large})` | Real quotes only |
| Note | `<aside className="il-note">` | `C.note(html)` | Callout |
| Table | `<Table head rows label stack us>` | `C.table({head,rows,label,stack,us})` | Scrolls with a sticky first column on phones; `stack` turns rows into cards under 700px; `us` = highlighted column index |
| FAQ | `<Faq items=[{id,q,a:<p/>}] level>` | `C.faq([{id,q,a\|aHtml}],{level})` | Native `<details>`, answers in the HTML, `id="faq-<id>"` |
| In-page navigation | `<InPageNav items=[{id,text,label}]>`, `<NextSection next>`, `<HashLink id>`, `<SectionsLink count>`, `<Brief text>`, `<TopicCards items>` | `C.toc(items)`, `C.nextSection`, `C.hashLink`, `C.sectionsLink`, `C.brief`, `C.topicCards`, `C.midCta` | Rail ≥1080px, list + bar + sheet below it (`nav.js`). See `docs/review-round2/SYSTEM.md`, "In-page navigation" |
| CTA band | `<CtaBand title text actions sub>` | `C.ctaBand({title,text,actionsHtml,subHtml})` | Navy, flat |
| Form field | `<div className="il-field">` markup | `C.field({id,label,type,hint,error,required,options})` | Visible label, hint/error wired with aria-describedby |
| Package cards | `<PackageCards src only who fit more label>` | `packageCards({src,only,who,fit,more,label})` | See below |
| Logo strip | `<LogoStrip center caption eager>` | `C.logoStrip({center,caption,eager})` | The exact disclaimer from `/` (`C.LOGO_DISCLAIMER`) |
| Prose | `<Prose>` | `<div class="il-prose">` | Article text: h2/h3/p/ul/ol/table/note/links |
| Latin run | `<Lat>English</Lat>` | `<bdi class="il-lat" dir="ltr">…</bdi>` | Isolate Latin inside Arabic |
| Article layout | `<div className="il-doc">` head + toc + prose | same | Reading column + contents rail |

Other classes: `.il-eyebrow`, `.il-lead`, `.il-small`, `.il-muted`, `.il-accent`, `.il-link`, `.il-grid il-grid--2|3|4`,
`.il-split`, `.il-stack`, `.il-h1/.il-h2/.il-h3/.il-h4`.

### Package cards

```jsx
<PackageCards src="business" />                                    // all four, checkout links ?src=business
<PackageCards src="private" only={["fardi", "intensive"]} />        // a subset, in this order
<PackageCards src="adults" who={false} />                           // without «لمين هذي الباقة؟»
<PackageCards src="work" fit={{ fardi: ["…line…"] }} />            // replace one card's «who it fits» lines on this page
```

The names, prices, seat lines and copy are the homepage's. Buy links go to `/checkout/<slug>?src=<src>` with
`data-cta="buy_<slug>"` and `data-pkg`. The private cards also link «اكتشف التجربة كاملة ←» to
`/private?src=<src>&pkg=<id>` (`more={false}` hides it). Long «داخل الباقة» lists collapse on phones behind
«شوف كل التفاصيل», a CSS checkbox that needs no JS. **Never pass a page's old `?src=`: keep the one the page uses today.**

### Legal pages (React)

```jsx
import { LegalPage, Dates, LegalIdentity, EnglishVersion } from "../inner-light/legal";
<LegalPage path="/terms" chunk="Terms" title="الشروط والأحكام" dates={<Dates effective={…} updated={…} />}>
  <Seo path="/terms" />
  <h2 id="…">…</h2><p>…</p>
  <LegalIdentity />
  <EnglishVersion title="Terms — Fluentia Academy">…<LegalIdentity en /></EnglishVersion>
</LegalPage>
```

`/privacy` is the worked example (src/pages/PrivacyPolicy.jsx). The dark `LegalFooter` content (legal line, policy
links, payment marks) is in the light site footer, so don't add it again.

## Header and footer decisions

- The nav is the homepage's (src/content/siteNav.js) with the same labels. On inner pages, links go to real routes.
  «اشترك الحين» points to `/#fx-pricing` (the homepage packages section). The current page gets `aria-current="page"`.
- Mobile menu: a native `<details data-il-menu>`. **Without JS** it opens and closes (summary = the button) and
  every link works. **With JS** (`menu.js`; static pages load `/assets/inner-light-menu-<hash>.js`) you also get the
  animation, scroll lock, Esc, focus trap, focus return, the back button closing it, and the WhatsApp href with the
  homepage's prefilled text.
- Footer = the homepage footer plus what inner pages had that `/` lacks: guide core links (src/content/guideCore.js,
  which build-guide asserts equal to the frontmatter `section: core` pages), free tools, policies, payment marks and
  the registered entity line. No inner-page footer link was dropped.

## Rules the components already follow (don't undo them)

Flat colours only: no gradients, glows, blurs or shadows that read as glow. Kufam is used for Arabic headings only,
never a serif for Latin. Layout uses logical properties (RTL first). Touch targets are 44px or more. Reduced motion
is respected. Everything is visible without JS. Nothing scrolls sideways at 390px. Contrast is at least 4.5:1.
Content is frozen: components never add claims; text comes from the page.
