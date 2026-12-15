# TRACKING-BEFORE — everything that measures on `/` today

Source of truth: `index.html` (inline tag scripts, served for every route), `src/App.jsx`, `src/lib/{track,tiktokPixel,openaiPixel,attribution,portal}.js`,
`src/utils/{tracking,affiliateTracking}.js`, `src/components/CookieBanner.jsx`, `src/main.jsx`. Read from the code at origin/main `9c66a57`.

## 1. Tags and IDs

| Tag | ID | Loaded how | Consent rule |
|---|---|---|---|
| Google tag (GA4) | `G-19G2SJ1WYL` | `gtag('config', …)` queued in `dataLayer` at parse time; `gtag/js?id=G-19G2SJ1WYL` is injected by `window.__afterLoad` after the window `load` event **and** the first `pointerdown/keydown/scroll/touchstart`, or 5 s after load (7 s on `/level-test`) | Consent Mode v2: `analytics_storage` / `ad_*` default **denied** unless the stored choice says granted; `wait_for_update: 500`; `url_passthrough: true`; `ads_data_redaction` true while marketing not granted. With analytics denied GA4 still gets cookieless pings. |
| Google Ads | `AW-9314838750` | same `gtag('config', 'AW-9314838750')` | conversions `gtag('event','conversion',{send_to:'AW-9314838750', value:1.0, currency:'SAR'})` on leads (not on `/` CTAs) |
| TikTok Pixel | `D79DFR3C77UA3HU6E70G` | `ttq` stub in `index.html`; `ttq.load(...)`+`ttq.page()` via `window.__loadTikTok`, run by `__atLoad` (window `load`, no interaction wait) **only if marketing consent is already stored**; otherwise `ttq.holdConsent()` and the SDK (~160 KB) is not downloaded | On `fluentia-consent-updated`: marketing yes → `grantConsent()` + load; no → `revokeConsent()` |
| OpenAI (ChatGPT) Ads pixel | `%VITE_OPENAI_PIXEL_ID%` (build env var `VITE_OPENAI_PIXEL_ID`) | `oaiq("init",{pixelId, oppref?})` immediately (queue); SDK `bzrcdn.openai.com/sdk/oaiq.min.js` only after marketing consent via `__atLoad` | `oaiq("consent", ok)` on updates; `?oppref=` kept 30 days in `localStorage flu_oppref`; `?oaiq_debug=1` turns debug on; cookie `fluentia_mkt_consent=1|0` (domain `.fluentia.academy`) mirrors the choice to app.fluentia.academy |

## 2. Events that fire on `/` today

There are **no per-CTA custom events on `/`** except WhatsApp. The hero «شوف الباقات», the package «اشترك الحين» buttons, the final CTA etc. are plain links with a `data-cta` attribute (no handler fires an event), and the conversion events happen later on `/checkout/<pkg>`. This matters for Phase 3/4: «every event that fired on the old `/` must fire on the new `/` with the same names» is a short list; and «hero_variant on every CTA/purchase-start event» means new events will have to be **added** for CTA clicks (or hero_variant attached to the existing ones).

| Where | Event (platform) | Params | Trigger / file |
|---|---|---|---|
| Landing | GA4 `page_view` (automatic from `gtag('config','G-19G2SJ1WYL')` in `index.html`) | default | fires once at gtag.js load (the first view is not repeated by React: `firstView` ref in `App.jsx`) |
| In-app navigation | GA4 `config` with `page_path` | `page_path` | `App.jsx` `useEffect([location])`, skipped on first render |
| App mount (every route except `^/preview(/|$)`) | TikTok `ViewContent` | `content_name:'Fluentia Landing Page'`, `content_category:'education'`, `content_type:'product'`, `content_id:'fluentia_landing'`, `value:750`, `currency:'SAR'` | `fireTikTokViewContent()` in `App.jsx` (once). **Note: the regex does not match `/preview-light`** (`/preview-light` ≠ `/preview` followed by `/`), so on the light preview ViewContent is called and only the `[preview]` guard in `index.html` stops it. |
| Landing | TikTok `page` (PageView) | – | `ttq.page()` right after `ttq.load` (only with marketing consent) |
| Landing + every in-app nav | OpenAI `page_viewed` | `{type:'contents', contents:[{id:<path>, name:<document.title>, content_type:'page'}]}` (`trackOpenAIPageView`) | `App.jsx`, 250 ms after the path changes |
| Any `<a href>` to `wa.me/`, `api.whatsapp.com/`, `chat.whatsapp.com/`, `whatsapp://` | GA4 `whatsapp_click` | `cta_id` (nearest `[data-cta]`, else nearest `section[id]/[data-section]/footer/header/nav` id, else `page`), `page_path`, `link_text` (≤60 chars), `source` (`utm_source` or `direct`), `medium`, `campaign` | `installWhatsAppClickTracking()` (`src/lib/track.js`, called from `src/main.jsx`): one delegated capture-phase click listener |
| same click | TikTok `Contact` | `content_id: fluentia_wa_<cta>` (≤64), `content_name:'WhatsApp conversation'`, `content_type:'product'` | `fireTikTokContact` |
| same click, only for `wa.me/<number>` links | OpenAI `lead_created` `{type:'customer_action'}` | – | `trackOpenAILead()` (debounced, returns event id) |
| Same click | rewrites a bare `wa.me` link to carry `?text=السلام عليكم، وصلت لكم من موقع طلاقة وأبي أستفسر. (المصدر: …)` | | `withSourceText()` |
| Package cards (V1Pricing) | GA4 `pricing_tier_switch` | `tier_id` | only when the visitor switches tier in the (non-pay-first) tier tabs. Not present in the pay-first cards |
| `/checkout/<pkg>` (after the buy button) | TikTok `InitiateCheckout` | `content_id fluentia_<slug>`, `content_name`, `value`, `currency SAR`, `event_id dc_init_…` | `CheckoutPage.jsx` (not on `/`) |
| `/checkout/welcome` | TikTok `CompletePayment` (hashed email/phone, identify first) | | `WelcomePage.jsx`, once per verified payment |

Events on other pages that share infrastructure (unchanged by the swap): `/w` (`generate_lead` method `whatsapp_redirect`, TikTok `Lead`+`SubmitForm`, Ads conversion, OpenAI lead), lead forms (`saveLead` → `generate_lead` + `conversion` + TikTok `SubmitForm/Lead/CompleteRegistration` with hashed PII), level-test v2 (`level_test_*` events, `generate_lead` category `level_test`), `/join` apply flow (`join_start`, `join_step`, `join_level`, `join_ask`, `join_outcome`), stories (`story_open`, `story_cta_click`), work-English/verbs events.

### CTA map for Phase 3 (`data-cta` values on the dark `/` → the light page)

Old `/` (DawnHero non-r2, Header, Closing, PhoneSection, V1Pricing, PayBar): `nav_subscribe`, `hero_see_packages`, `hero_waitlist` (waiting-list link, to be dropped), `platform_subscribe`, `final_subscribe`, `menu_whatsapp`, `header_subscribe_*` (SiteHeader), `pricing_private_<tier>`, `buy_<slug>` (BuyButton, V1Pricing), `trial_band`.
Light page (`/preview-light`): `hero_see_packages` (hero «شوف الباقات»), `nav_subscribe`, `steps_packages` (كيف تبدأ؟), `platform_subscribe`, `final_subscribe`, `buy_<slug>` ×4 (`buy_private`, `buy_intensive`, `buy_tamayuz`, `buy_asas`) with href `/checkout/<slug>?src=pricing`, `pricing_private_<id>` («مزيد»), the WhatsApp «محتار أي باقة تناسبك؟» (inside `PreviewPackages`, section id fallback), «اختبر مستواك مجاناً» (`/level-test?src=site_home`, **no `data-cta`**), meeting booking (`/join/meeting` flow is a different page). So the same `data-cta` names already exist; the only click event they feed today is `whatsapp_click` (`cta_id`).

## 3. UTM / attribution capture and persistence

* `captureAttribution()` (`src/lib/attribution.js`, called from `src/main.jsx`, **independent of the page**): reads `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` + click ids (`gclid`→google/cpc, `ttclid`→tiktok/paid, …) + referrer (search engines, AI assistants such as chatgpt/copilot, social) and stores a **first touch** in `localStorage["flu_attr_first"]` and a **last touch** in `sessionStorage["flu_attr_last"]`; also `sessionStorage utm_source`. `/journal*` reads get a `journal` source.
* `captureRefFromUrl()` (`src/utils/affiliateTracking.js`): `?ref=CODE` → cookie/localStorage `flu_ref` (60 days) + visitor id; used by `buildWhatsAppUrl()` («رمز الإحالة»), lead rows (`ref_code`, `affiliate_id`).
* `?oppref=` (OpenAI Ads click id): `index.html` stores `flu_oppref` for 30 days.
* Query strings are carried to `join.fluentia.academy` by `toPortal()`, to checkout by the cards' `?src=pricing` plus `qs` in `privateHref(...)`, and through `_redirects` (Pages keeps the query on 301).

## 4. WhatsApp link logic

`src/lib/whatsapp.js`: number `966558669974`, `buildWhatsAppUrl(msg)` = `https://wa.me/966558669974?text=<msg + "(رمز الإحالة: CODE)">`. The home's WhatsApp links are built in effects after mount (`Header.jsx` menu: `WA_MESSAGES.general`; `V1Pricing` and `PreviewPackages`: «السلام عليكم، عندي استفسار عن الباقة المناسبة لي»), then the delegated click handler adds the source text if the link has none and fires the three events above.

## 5. Consent / cookie banner

`src/components/CookieBanner.jsx` (rendered by `AppShell` in `App.jsx`, so on every route including `/`). Storage `localStorage["fluentia_cookie_consent_v1"] = {essential:true, analytics, marketing, decidedAt}`; fires `window` event `fluentia-consent-updated` (detail = the object). No choice = analytics + marketing **denied**. Full card on `/`; a compact bar on `/join`, `/start`, `/checkout/*`, `/en/careers`. Buttons «قبول الكل / الضروري فقط / تخصيص»; reopen by dispatching `fluentia-open-cookie-settings` (button on `/privacy`). The banner's marketing text names «TikTok Pixel و Google Ads و OpenAI Ads». **The swap must not change any of this.**

## 6. The `[preview]` suppression (what Phase 3 removes for `/`)

`index.html`, first inline `<script>` (comment «/preview-light (private light preview …)»): `if (!/^\/preview-light(\/|$)/.test(location.pathname)) return;` then sets `window.__previewNoTrack = true` and replaces `dataLayer` (push logs `[preview] would fire: gtag …`), `__afterLoad` / `__atLoad` (the gtag.js / TikTok / OpenAI script loaders become loggers that never load anything), `ttq` (every method logs) and `oaiq` with console loggers via `Object.defineProperty(... set: noop)`. Nothing leaves the browser.
Phase 3 notes: (a) the guard is a path test, so once `/preview-light` 301s to `/` it simply never matches; delete or retarget the block to `/home-dark`. (b) For `/home-dark` the same regex idea works: `^\/home-dark(\/|$)`. (c) `index.html` is the template of **every** page, so the guard must stay path-scoped. (d) `grep __previewNoTrack src` to check no component reads the flag.

## 7. Other scripts / pixels

No GTM, no Meta pixel, no Hotjar/Clarity found in `index.html`. `tour.html` has its own copy of the tag block (the `/tour` app). `src/lib/openaiPixel.js` exports `trackOpenAILead`, `trackOpenAIAppointment`, `trackOpenAIRegistration`, `trackOpenAIPageView`.

## 8. How to capture "before" requests in Phase 5

Playwright on `https://fluentia.academy/` with consent pre-seeded in `localStorage` (`fluentia_cookie_consent_v1={"essential":true,"analytics":true,"marketing":true}`) and `page.on('request')` filtered on `google-analytics.com|googletagmanager.com|analytics.tiktok.com|business-api.tiktok.com|bzrcdn.openai.com`; click every `[data-cta]`. The WhatsApp events can only be asserted on the `dataLayer` / network, since the link opens `wa.me` in a new tab.
