import { LEGAL, LEGAL_LINE_AR, LEGAL_LINE_EN, LEGAL_LINKS } from "../content/legal";
import { PAYMENT_MARKS } from "../content/paymentMarks";
import { SITE_FOOTER_LINKS } from "../content/siteNav";

/**
 * The legal block every public page ends with (Moyasar activation + Ministry of
 * Commerce criteria): the registered entity with its CR and address, links to
 * the four policies, and the accepted payment methods.
 *
 * Colour comes from the host footer (`currentColor`), so the block sits on any
 * ground — dark or paper. The badges are flat white chips: no glow, no gradient.
 *
 *   <LegalFooter />                — the whole block, centred (pages with no footer)
 *   <LegalLine /> <LegalLinks /> <PaymentBadges />  — pieces, for footers with their own layout
 */

const CSS = `
.lf-block{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;font-size:13px;line-height:1.9}
.lf-line{margin:0;opacity:.78;max-width:62ch}
.lf-links{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 18px;margin:0;padding:0;list-style:none}
.lf-links a{color:inherit;opacity:.85;text-decoration:none;font-size:13px}
.lf-links a:hover,.lf-links a:focus-visible{opacity:1;text-decoration:underline;text-underline-offset:3px}
.lf-pay{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin:0;padding:0;list-style:none}
.lf-pay li{display:flex;align-items:center;justify-content:center;height:28px;min-width:46px;padding:0 8px;background:#ffffff;border:1px solid rgba(15,23,42,.14);border-radius:6px}
.lf-pay svg{display:block;height:14px;width:auto}
.lf-pay .lf-mc svg{height:18px}
.lf-pay .lf-ap svg{height:20px}
.lf-pay-label{opacity:.7;font-size:12px}
@media (max-width:760px),(pointer:coarse){.lf-links a{display:inline-flex;align-items:center;min-height:44px}}
`;

export function LegalStyles() {
  return <style>{CSS}</style>;
}

/** «معهد الطلاقة والمعرفة · السجل التجاري (الرقم الوطني الموحد): 7052299927 · …» */
export function LegalLine({ en = false, className = "", style }) {
  return (
    <p className={`lf-line ${className}`} style={style} dir={en ? "ltr" : "rtl"} lang={en ? "en" : "ar"}>
      {en ? LEGAL_LINE_EN : LEGAL_LINE_AR}
    </p>
  );
}

export function LegalLinks({ en = false, className = "", style }) {
  return (
    <ul className={`lf-links ${className}`} style={style} aria-label={en ? "Legal" : "السياسات"}>
      {LEGAL_LINKS.map((l) => (
        <li key={l.href}>
          <a href={l.href}>{en ? l.en : l.ar}</a>
        </li>
      ))}
    </ul>
  );
}

/* Payment marks: src/content/paymentMarks.js (shared with the static /guide pages). */

export function PaymentBadges({ en = false, showLabel = true, className = "", style }) {
  const label = en ? "We accept" : "وسائل الدفع المقبولة";
  return (
    <div className={className} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "6px 12px", ...style }}>
      {showLabel ? <span className="lf-pay-label">{label}</span> : null}
      <ul className="lf-pay" aria-label={label} dir="ltr">
        {PAYMENT_MARKS.map((m) => (
          <li key={m.id} className={m.className || undefined} dangerouslySetInnerHTML={{ __html: m.svg }} />
        ))}
      </ul>
    </div>
  );
}

/** The whole block, centred. `en` switches the copy for English pages. */
/** The site's main pages as plain links (brand sitelinks 2026-12-19). Same look as LegalLinks. */
export function SiteLinks({ className = "", style }) {
  return (
    <nav aria-label="صفحات أكاديمية طلاقة" className={className} style={style}>
      <ul className="lf-links">
        {SITE_FOOTER_LINKS.map((l) => (
          <li key={l.href}><a href={l.href}>{l.label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

/** `siteLinks` — also list the main pages (about/legal pages, level test). Off by default: checkout keeps its footer. */
export default function LegalFooter({ en = false, className = "", style, siteLinks = false }) {
  return (
    <div className={`lf-block ${className}`} style={style} dir={en ? "ltr" : "rtl"}>
      <LegalStyles />
      {siteLinks && !en ? <SiteLinks /> : null}
      <LegalLinks en={en} />
      <PaymentBadges en={en} />
      <LegalLine en={en} />
    </div>
  );
}

export { LEGAL };
