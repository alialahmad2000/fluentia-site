# Tracking after the swap (Phase 3)

`/` now serves the light page. Everything TRACKING-BEFORE.md lists for the old `/` fires unchanged (same names, same
params, same consent rules, banner untouched): GA4 `page_view` + `config` page_path, TikTok `ViewContent` / `page`,
OpenAI `page_viewed` / `lead_created`, GA4 `whatsapp_click` + TikTok `Contact`. Suppression now applies to `/home-dark`
(old dark page, noindex) and `/preview*` only: the `[preview]` guard in `index.html` matches `^/home-dark(/|$)`, and the
TikTok ViewContent skip in `App.jsx` matches `^/(preview|home-dark)(/|$)`.

## New events (homepage `/` only; src/lib/track.js `onCtaClick`)

GA4 `cta_click` params: `cta_id`, `cta_text` (<=60), `destination` (path + hash, never the query), `page_path`, `source`,
`medium`, `campaign`. TikTok `ClickButton` with `content_id = fluentia_cta_<cta_id>`, `content_name = "CTA click"`.
`whatsapp_click` / `Contact` keep their old behaviour for WhatsApp links (no `cta_click` is added for them).

| cta_id | Where | Event |
|---|---|---|
| `hero_see_packages` | hero «شوف الباقات» (to #fx-pricing) | cta_click + ClickButton |
| `nav_subscribe` | header «اشترك الحين» | same |
| `steps_packages` | steps strip link | same |
| `platform_subscribe` | platform section CTA | same |
| `final_subscribe` | final CTA «اشترك» | same |
| `buy_private`, `buy_intensive`, `buy_tamayuz`, `buy_asas` | «اشترك في …» on each package card (to /checkout/<slug>) | same |
| `pricing_private_fardi`, `pricing_private_intensive` | private pricing rows | same |
| `hero_level_test` (2 links), `final_level_test` | «اختبر مستواك مجاناً» (to /level-test) | same |
| `meeting_info` (2 links) | meeting booking links (to /meeting) | same |
| `student_budget` | student-budget link | same |
| `packages_whatsapp` | «محتار أي باقة تناسبك؟» WhatsApp link | `whatsapp_click` + `Contact` (old path) |
| `menu_whatsapp` | menu WhatsApp link | `whatsapp_click` + `Contact` (old path) |

A link qualifies when it sits inside `[data-cta]` or its href matches `/level-test|/meeting|/checkout|/private` or
`#fx-pricing|#packages`. Add a `data-cta="<id>"` attribute to give a new CTA its id (nothing visible changes).

## Phase 4 hook (A/B test)

`src/lib/experiment.js` `experimentParams()` returns `{}` today. It is merged into every GA4 `track()` event and spread into
TikTok `Contact`, `ViewContent` and `ClickButton`. Phase 4 sets `hero_variant` there, one place, nothing else to touch.

## Defer-on-/ guarantees (scripts/prerender-meta.mjs `DEFER_MAIN_ROUTES` has "/")

The app bundle starts on `load` / first touch / 8 s, not from the head (LCP). To not lose signals:

1. Hold-and-replay covers every tracked CTA, not just WhatsApp: a tap before the bundle runs on a WhatsApp link, a
   `/level-test|/meeting|/checkout|/private` link or anything inside `[data-cta]` is held, the bundle is started at once,
   and the tap is replayed after it ran (waiting while a placeholder `href="#"` is still unfilled), so the normal listeners fire.
2. Attribution: an inline script writes `localStorage.flu_attr_raw = {s: search, r: referrer, p: path, at}` at parse time
   whenever the URL has a query or the referrer is external. `captureAttribution()` (src/lib/attribution.js) turns a stash
   from an earlier page into a first touch on the next boot. A visitor who leaves after ~1 s still has their utm/ttclid kept.

Local Playwright results (dist served locally, main bundle delayed 1.5 s, tap ~200 ms after DOMContentLoaded):
hero_see_packages, nav_subscribe, final_subscribe: `cta_click` in dataLayer; packages_whatsapp: `whatsapp_click`;
buy_asas, meeting_info, hero_level_test, final_level_test: TikTok `ClickButton` request observed (5 of 6 runs for the
level-test links; the miss is the TikTok SDK not yet loaded when the page navigated away, the same race any page has).
Bounce test: `/?utm_source=tiktok&ttclid=...` left after 1 s -> `flu_attr_raw` present; next visit -> `flu_attr_first` set
with `utm_source=tiktok`, `click_id_type=ttclid`.
