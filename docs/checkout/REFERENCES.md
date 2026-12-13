# Checkout references (P1)

Studied 2026-12-13 in Playwright Chromium at 1440 and 390 (computed styles read from the DOM, not eyeballed).
Screenshots: `~/Downloads/fluentia-checkout-redesign/refs/` (raw probes: `probe*.json`).

## What was captured, what was blocked
| Reference | Result |
|---|---|
| checkout.stripe.dev (Full page demo, incl. promotion code applied state, Apple Pay, form fields) | Captured, styles read from the embedded-checkout iframe. The "Add promotion code" link itself was not clickable in the demo (the demo shows SAVE10 already applied as a chip), so the open pattern below is the applied state plus Stripe's known behaviour. |
| Shopify store checkout | NOT captured. checkout.shopify.com is "Store unavailable", and allbirds.com redirected the add-to-cart + /checkout automation back to the home page. No Shopify numbers are used below; the Shopify patterns (collapsible mobile summary, summary on the start side) are taken from the spec and Stripe, which uses the same layout. |
| apple.com/shop/bag | Captured, but the bag is empty without a session. Used only for type and calm (17px SF, #1d1d1f, 1px hairlines, 980px content column). |
| Masterclass /plans | BLOCKED by Cloudflare "Just a moment..." challenge. Not bypassed. |
| Duolingo /super | Captured. |
| Preply | Captured (the tutor search page; no plan page exists, price is per tutor). |
| Babbel /prices | Captured. |

## Where price and buy button sit (pricing pages)
- Babbel: plan cards are the first thing under the 40px headline, ~y 410 of 1440x900. Price 16px/600 inside the card, then one full-width "Get started" (44px tall). Highlighted card = 2px accent border + tinted fill, the other card is white with an outline button. Fine print under the cards, features list below. Steps to pay: 1 click to the plan, then checkout.
- Duolingo: three-column plan comparison under a 62px headline at ~y 640; one white 50px CTA repeated after every section (4 times). No price shown on the page at all, the CTA is the offer ("start my 1 week free").
- Preply: no plan page; the CTA "Get started" is 56px tall at the top of the hero, price (16px/600, e.g. "$30") only appears per tutor.
- Common: the buy button is visible without scrolling or after one short block; ONE primary style per page; nothing but the buy path competes.

## The 14 rules we build to

Numbers are from computed styles. "Stripe" = embedded checkout inner frame.

1. **Two columns, summary first.** Stripe desktop: summary column and payment column, ~380px wide form column, content width ~ 380px inside the pane. Fluentia: container max 1040px, two columns of equal weight (summary on the start side = right in RTL, payment on the end side), column gap 64px, page padding 24px. No site nav, no footer links.
2. **Spacing scale 4/8/12/16/24/32/48 only.** Stripe uses 12px control padding, 16px between rows. Fluentia: 12px inside controls, 16px between fields, 24px between groups, 32 between sections, 48 above the first block. Nothing else (no 10, 14, 18, 22).
3. **Type scale: 12 / 14 / 16 / 24 / 32.** Stripe: line labels 14px/500, amounts 14px/500 and total 14px/600 (muted rgba(26,26,26,0.65) for names), inputs and currency buttons 16px, FX note 12px at 60% black. Fluentia: price number 32px/700 (the largest thing on the page), labels 14px muted, body and inputs 16px (also stops iOS zoom), small print 12-13px. Tabular figures on every amount.
4. **Text colours are two values, not many.** Stripe: text rgba(26,26,26,0.9), secondary 0.65, tertiary 0.6. Fluentia: primary ink, one muted grey, nothing else; prices and total use primary ink, never the accent.
5. **Hairline borders.** Stripe: 1px, selected state rgb(26,26,26) (full ink), unselected rgba(26,26,26,0.1); Stripe's divider colour on the demo chrome is #d8dee4. Fluentia: 1px `#d8dee4`-class neutral for inputs and summary dividers; the selected or focused state darkens to ink, it does not glow.
6. **Radius 6px.** Stripe: buttons, inputs, currency toggles, the Hide chip are all 6px; the demo cards are 10px. Babbel/Duolingo use pill/16px, which is exactly the "templated" look to avoid. Fluentia: 6px controls, 8px summary panel, nothing above 10.
7. **Inputs 44px tall at minimum (Stripe 44), we use 48.** Stripe inputs: 44px, padding 8px 12px, 16px text, grouped fields share one border with only the outer corners rounded (6px 6px 0 0 / 0 0 6px 6px). Fluentia: 48px, padding 12px 16px, stacked card fields grouped the same way; the phone field is a normal single field.
8. **Pay button is big, flat, full width.** Stripe: Pay button 55px tall, 6px radius, solid fill, full column width (378px desktop / 337px mobile), 16px text. Apple Pay button directly above it, same 55px, same width, black, same radius. Fluentia: pay button 52-56px, solid darkest navy `#060914` fill with white text, no gradient, no shadow. Apple Pay (black, official) is 52-56px and comes first; divider "أو ادفع بالبطاقة" between them.
9. **Apple Pay first, card second.** Stripe order top to bottom: express wallets (Link, Apple Pay), "or" divider, email, card, address, Pay. Fluentia: Apple Pay, divider, phone, card fields, Pay, small print, method marks, Moyasar line.
10. **Promo / invite code is a quiet link that expands inline.** Stripe: a text row "Add promotion code" in the summary under Subtotal; once applied it becomes a grey chip (rgba(26,26,26,0.05) fill, 6px radius, 40px tall, tag icon + code) with a negative amount on the same row and the % beneath in 12px. Fluentia: «عندك كود دعوة؟» as a 14px link in the summary; click reveals a 44px field + «تطبيق» button on one row; applied = same grey chip with a remove x and the line «تم تطبيق الكود»; no amount changes (attribution only); invalid = 12-14px message under the field in the error colour.
11. **Summary: line items, hairline, total.** Stripe: item row, hairline, Subtotal (14px/500), discount row, hairline, "Total due" (14px/600) right-aligned amounts. Fluentia: package name + «شهرياً», 3-4 include lines (16px/1.6), hairline, total row with the amount at 24px/700. Summary surface is flat very light neutral (not white-on-white cards with shadows).
12. **Mobile: summary collapses into a bar, form is full width.** Stripe mobile: a 339px-wide stack, 24px side padding (page 390, content 337-339), summary shown above with a "Hide" toggle (40px tall, 14px, grey chip). Fluentia: one column, 16px side padding minimum (24 preferred), top bar «تفاصيل الطلب» + total, closed by default, 48px tall, tap target full width; Apple Pay first; Pay button reachable without scrolling past the card fields.
13. **No decoration.** Across all references the actual payment step has no gradients, glows or illustrations; Duolingo/Babbel put their decoration on the marketing pages only. Fluentia checkout: flat solid fills, no shadows (or one neutral 0 1px 2px at 6% black), no emoji, no icons beyond lock, check, x, chevron, tag. Transitions 150ms for focus/hover/loading only.
14. **Pricing on the homepage: cards right after the hero, one primary button.** Babbel puts plan cards ~410px from the top with one primary CTA per card and the recommended card marked by a border, not a badge pile; Duolingo repeats one CTA after every section. Fluentia (P6): packages directly after the hero, «اشترك الحين» is the only filled button on each card, price 32px/700, small muted line under it for the start-time note.

## Fluentia's own tokens (from fluentia-site)
Sources: `src/styles/dawn-tokens.css` (homepage «الفجر»), `src/styles/typography.css`, `src/pages/apply/apply.css` and `src/pages/checkout/checkout.css` (checkout currently maps `--ja-*` to the night palette).

| Token | Value | Use |
|---|---|---|
| Darkest navy | `#060914` (night-950) | page base today; **pay button fill** and ink for the redesign. (typography.css body fallback is `#060e1c`; `--ink` in some pages is `#060e1c`/`#0a1a33`.) |
| Navy alt | `#0b1024` (night-900), `#18204a` (indigo-800) | dark sections; not for checkout surfaces |
| Sky | `#38bdf8` (sky-400), `#bae6fd` (sky-200) | brand, links; focus ring colour candidate is the navy instead (spec: accent = navy) |
| Dawn | `#ffb547` (dawn-400), `#ff8a4c` | current checkout CTA fill; NOT used in the redesign (one accent only = navy) |
| Cream / sand | `#f6f1e8` (cream-50), `#f3ece0` (sand-100), paper `#f3efe6` / `#fffdf8` | closest existing warm light neutrals; summary surface can use `#f6f1e8`-family only if it stays flat, else a cool `#f6f7f9` |
| Greys that exist | `--ink-2 #33455f`, `--ink-3 #6b7a90`, `--ds-text-tertiary #6b6557`, apply muted `#b8bdd3` (on dark) | muted text on light: `#6b7a90` is the nearest existing token |
| Error | `#ff8f80` on night (apply.css); light-surface error not defined yet, use `#b42318`-class | to be added in P5 |
| Hairline on light | none defined | add `#d8dee4` (Stripe's value) as `--co-line` in P5 |
| Arabic font | **Tajawal** (`--font-body`, 17px base, line-height 1.8), headings in checkout use **Kufam** 800 with Tajawal fallback; Latin display Playfair Display | checkout: Tajawal for everything, Kufam only for the package name at most; amounts in `system-ui` with `font-variant-numeric: tabular-nums` as the current checkout already does |
| Radius today | 14px (apply.css `--ja-radius`), 12px controls, 999px pills | redesign goes to 6px, 8px panel |

Current live checkout problems vs the rules: dark-blue full-page surface, 12-14px radii, pill seat badge, dawn-gold CTA, 3px accent top border on cards. All replaced in P5.
