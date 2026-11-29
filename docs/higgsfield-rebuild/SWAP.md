# Swapping `/` to the cinematic page — prepared, NOT applied

The new homepage lives at **fluentia.academy/preview** (noindex). Making it the
homepage is one line in `src/App.jsx`:

```diff
-const HOMEPAGE_VERSION = "dawn";
+const HOMEPAGE_VERSION = "cinema";
```

Push to `main`, and Cloudflare Pages deploys it. Rollback is the same line back to `"dawn"`.

## What that line does (dry-run 2026-11-24, built locally and reverted)

- `/` renders `src/pages/cinema-preview/CinemaPreview.jsx` with `seoPath="/"`, so it
  takes the homepage's own `PAGE_SEO["/"]` title, description, canonical and
  **index, follow** robots. `/preview` stays noindex.
- The prerender (`scripts/prerender-meta.mjs`) sees `data-route-chunk="CinemaPreview"`
  on the page root and puts the page CSS in the `<head>` of `index.html`, so the
  first paint at `/` is styled and the hero poster is the LCP, the same as at `/preview`.
- Tracking needs no change. App.jsx skips TikTok ViewContent only on `/preview*`,
  so at `/` it fires as it does today. GA4 `whatsapp_click` (with `cta_id`) and the
  TikTok Contact event come from the global WhatsApp listener (`main.jsx`). The booking
  CTAs go to `/start?src=site_home`, the same as the current homepage.
- **`/join` is not affected.** It renders `NextLanding` through its own route.
  In the dry-run, `dist/join.html` stayed byte-identical to production
  (hash-normalised diff: 0 lines).
- The current homepage is still reachable: set `"dawn"` again, or open `/home-v1` (pre-dawn).

## Before flipping it

1. ~~Fill every footage slot from the Higgsfield pack~~. Done 2026-11-24: `MEDIA` has
   no `null`, and hero / before / after / final have 16:9 cuts.
2. ~~Fill the two proof slots~~. Done 2026-11-29 (v2): the empty slots are gone; with one
   approved story (Malak) the section shows it as a wide feature. Add a story to
   `src/data/stories.js` and it appears automatically. Never invent one.
3. Get Ali's approval on `/preview`, on a phone and a laptop.
4. Run Lighthouse mobile on production `/preview`: LCP < 2.5 s, CLS < 0.05.
   v2 (2026-11-29): CLS 0, A11y 100; perf NOT yet measured cleanly — the Mac was at load ~30
   (the live `/` scored 48 in the same minute vs 92 normally) and the PSI daily quota was spent.
   Re-run when the machine is idle or PSI resets.

## v2.2 — expert-review pass (2026-11-29, commit 8d5c860)

Three reviewers (Arabic copy, premium design, SEO/GEO) approved /preview **with fixes**; all fixes shipped.

- **Parity, re-run as a dry-run swap build against live `/`:** same title, meta, canonical/hreflang,
  every JSON-LD block (plus a new `MobileApplication`), every absolute link (WhatsApp, email,
  Instagram, TikTok, student login) and every internal link except the old design's two font
  preloads. 1,633 words vs 1,463. FAQ visible text = FAQPage schema (landing-v2 items verbatim).
- `index.html` FAQ wording changed in both places (schema + `landing-v2/content.js`), so the
  *current* homepage carries the same polished FAQ today.
- Package CTAs send `/start?src=site_home&pkg=<id>`; `/start` stores the full landing URL on the lead.
- Still to do at swap time: a flat OG image for the new hero (the current OG image belongs to
  the dawn homepage); Lighthouse mobile on an idle machine (item 4).
