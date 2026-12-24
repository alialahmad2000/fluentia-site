# Homepage hero headline A/B test

| | Headline | Where |
|---|---|---|
| **A** | تكلم إنجليزي بثقة في اجتماعاتك وشغلك | default; prerendered HTML, crawlers, no-JS |
| **B** | انجلش يبيض وجهك (+ line «في الاجتماع، والمقابلة، والسفر.») | the former `?h=b` hero |

## How it works
- `index.html` has a tiny inline script in the head. On `/` it picks a variant (50/50, `Math.random`), stores it in `localStorage.flu_hero_variant`
  (try/catch everywhere; if storage is blocked the choice still holds for that page view) and sets `<html data-hero="a|b">` before first paint.
- The hero markup contains BOTH headlines (`data-hv="a"` = the `<h1>`, `data-hv="b"` = a `role=heading aria-level=1`); a 1-line head `<style>` shows one.
  So the prerendered HTML is right with no JS, there is no flicker, no CLS and nothing for hydration to reconcile.
- `?h=a` / `?h=b` force a variant and persist it (so `/preview-light?h=b` -> 301 -> `/?h=b` lands on B). Bots (Googlebot, Lighthouse, link previews...) and no-JS visitors get A and are not stored. Other pages only READ the stored variant.
- `hero_variant: "a"|"b"` is attached to: GA4 `page_view` (gtag `set` default parameter + user property, in `index.html`), every `track()` event (`cta_click`, `whatsapp_click`),
  the direct `generate_lead` / `conversion` events, and every TikTok event (`ViewContent`, `ClickButton`, `Contact`) through `src/lib/experiment.js`. Event names and other params are unchanged.

## Pin a winner / end the test (one value)
`src/content/heroTest.js`: `export const HERO_TEST = "ab"` -> `"a"` or `"b"`, push to `main`. Everyone then sees that headline (old assignments and `?h=` are ignored)
and events keep carrying `hero_variant` so reports stay comparable. After a few weeks you may delete the unused headline and this config.

## Where Ali sees results in GA4
1. One-time, Admin -> Data display -> **Custom definitions** -> Create custom dimension (create BOTH):
   - Dimension name `Hero variant`, **Scope: Event**, event parameter `hero_variant`  (use for event reports)
   - Dimension name `Hero variant (user)`, **Scope: User**, user property `hero_variant`  (use to follow a visitor across later visits)
   Data starts filling from the moment the dimension is created (not backfilled); allow ~24 h for it to show in reports.
2. Reports -> Engagement -> **Events**: add a secondary dimension `Hero variant` -> compare `page_view`, `cta_click`, `whatsapp_click`, `generate_lead`.
3. Conversion comparison per variant: Explore -> Free form: rows = `Hero variant`, columns/values = Sessions (or Users), `cta_click` event count, `whatsapp_click`,
   `generate_lead`, Key events. Or Reports -> Engagement -> Conversions, secondary dimension `Hero variant`.
   Rate = event count / `page_view` (or Sessions) per row; compare A vs B only when each has several hundred sessions.
4. TikTok: Events Manager -> the pixel -> events carry the `hero_variant` property (visible in event details / test events). For ad reporting use the GA4 view.
- Quick check without GA4: open `/?h=a` or `/?h=b` in the browser, DevTools -> Application -> Local Storage `flu_hero_variant`; or Network `collect?...ep.hero_variant=b`.

## Layout changes during the test
- **2026-12-22, hero stage** (release date = the day `feat/hero-stage` reaches `main`; write it here if later): the first screen of `/` got a new layout for BOTH variants
  (copy column + interactive speaking stage, `docs/hero-stage/`). Headlines, copy, links, `data-cta` values and the 50/50 split are unchanged.
  Compare A and B only within the same layout period; do not add numbers from before and after. One new event: `hero_scene_select {scene}`.
- **2026-12-24, hero paragraph** (funnel C6, `docs/funnel/WORDS-APPLIED.md` item 1): the paragraph under BOTH headlines has new words on the same day.
  It is one line longer on phones under 396px, so the start button sits about 30px lower there. Headlines, links, `data-cta` values and the split are unchanged.
  Do not add numbers from before and after this date.
