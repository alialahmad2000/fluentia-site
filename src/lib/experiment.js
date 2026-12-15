/**
 * experiment — the ONE place extra, experiment-level parameters join every analytics event.
 *
 * Homepage swap phase 3 ships this empty on purpose. Phase 4 (headline A/B test) returns
 * `{ hero_variant: "a" | "b" }` from here, and it then rides on:
 *   - every GA4 event sent through track() (src/lib/track.js: cta_click, whatsapp_click, ...)
 *   - every TikTok event sent through src/lib/tiktokPixel.js (ViewContent, Contact, ClickButton, ...)
 * so no call site changes. Keep it synchronous, cheap and exception-free (callers also wrap in try/catch).
 */
export function experimentParams() {
  return {};
}
