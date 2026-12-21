# Package brochures (no prices)

Four A4 PDF brochures, one per package. They are sent to prospective students (WhatsApp is not used for registration; see src/lib/contact.js).

| Package | File | Public URL |
|---|---|---|
| أساس | `out/fluentia-asas.pdf` | https://fluentia.academy/packages/fluentia-asas.pdf |
| تميّز | `out/fluentia-tamayuz.pdf` | https://fluentia.academy/packages/fluentia-tamayuz.pdf |
| التدريب الفردي | `out/fluentia-private.pdf` | https://fluentia.academy/packages/fluentia-private.pdf |
| التدريب الفردي المكثّف | `out/fluentia-intensive.pdf` | https://fluentia.academy/packages/fluentia-intensive.pdf |

The site links to none of these files on purpose.

## Edit → rebuild

- **Words:** `src/content.mjs` is the only place copy lives. No prices, «ريال», discounts, refunds, guarantees, installments, Telegram, TOEFL or STEP, ever.
- **Layout:** `src/render.mjs` (page builders) and `src/brochure.css` (flat colours only: no gradients, glows or shadows).
- **Build:** `PLAYWRIGHT_DIR=~/projects/fluentia-lms node brochures/build.mjs [asas|tamayuz|private|intensive]`
  writes `src/<slug>.html`, `out/fluentia-<slug>.pdf`, and a copy in `public/packages/`.
  Fonts come from `public/fonts` and the logo from `public/brand/fluentia-mark.svg`, and both are embedded in the PDF.

## QA before shipping

```bash
for f in brochures/out/*.pdf; do pdftotext "$f" - | grep -E 'ريال|ر\.س|SAR|[0-9]{3,}' | grep -v fluentia.academy; done   # must print nothing
pdftoppm -r 70 -png brochures/out/fluentia-asas.pdf /tmp/asas   # look at every page
```
