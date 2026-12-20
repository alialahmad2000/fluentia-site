/**
 * inner-light — the legal pages' pieces on the light system (the dark ones stay in src/pages/_shared/legalText.jsx
 * for the pages not converted yet). Same text, ids and links as the dark versions.
 *
 *   <LegalPage path="/privacy" chunk="PrivacyPolicy" title="سياسة الخصوصية" dates={<Dates …/>}>…</LegalPage>
 */
import { LEGAL } from "../content/legal";
import { LightPage, Section, Prose } from "./index.jsx";
import { crumbs } from "./components.js";

/** «تاريخ السريان: … · آخر تحديث: …» under the H1. */
export const Dates = ({ effective, updated, en = false }) => (
  <p className="il-updated">
    {effective ? (
      <>
        {en ? "Effective: " : "تاريخ السريان: "}
        <time dateTime={effective.iso}>{en ? effective.en : effective.ar}</time>
        {" · "}
      </>
    ) : null}
    {en ? "Last updated: " : "آخر تحديث: "}
    <time dateTime={updated.iso}>{en ? updated.en : updated.ar}</time>
  </p>
);

/**
 * A legal/policy page: crumbs, the H1 and its dates, then the text in the reading column.
 * `endLine` is the small line the dark layout printed at the end of the text («© 2026 أكاديمية طلاقة»).
 */
export function LegalPage({ path, chunk, title, crumb, dates, children, endLine = "© 2026 أكاديمية طلاقة" }) {
  return (
    <LightPage path={path} chunk={chunk}>
      <Section width="read" className="il-legal">
        <div className="il-html-host" dangerouslySetInnerHTML={{ __html: crumbs([{ href: "/", label: "الرئيسية" }, { label: crumb || title }]) }} />
        <header className="il-legal-head">
          <h1 className="il-h1">{title}</h1>
          {dates}
        </header>
        <Prose>{children}</Prose>
        {endLine ? <p className="il-legal-end">{endLine}</p> : null}
      </Section>
    </LightPage>
  );
}

const Row = ({ k, children }) => (
  <div>
    <dt>{k}</dt>
    <dd>{children}</dd>
  </div>
);

/** Entity name AR/EN, CR, national address, contact — identical on every policy page. */
export function LegalIdentity({ en = false, id = en ? "legal-identity-en" : "legal-identity" }) {
  return (
    <section id={id} aria-label={en ? "Legal identity" : "بيانات المنشأة"} dir={en ? "ltr" : "rtl"} className="il-card il-legal-id">
      <p className="il-legal-id-h">{en ? "Legal identity" : "بيانات المنشأة"}</p>
      <dl className="il-rows">
        {en ? (
          <>
            <Row k="Legal name">{LEGAL.nameEn} ({LEGAL.nameAr}) — {LEGAL.typeEn}</Row>
            <Row k="Trading as">{LEGAL.brandEn} — {LEGAL.brandAr}</Row>
            <Row k="CR / Unified National No.">{LEGAL.cr}</Row>
            <Row k="National address">{LEGAL.addressEn} — short address {LEGAL.shortAddress}</Row>
            <Row k="Contact">
              <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
              {" · "}
              <a href={LEGAL.waLink} target="_blank" rel="noopener noreferrer">WhatsApp {LEGAL.whatsapp}</a>
            </Row>
          </>
        ) : (
          <>
            <Row k="الاسم النظامي">{LEGAL.nameAr} ({LEGAL.nameEn}) — {LEGAL.typeAr}</Row>
            <Row k="الاسم التجاري">{LEGAL.brandAr} — {LEGAL.brandEn}</Row>
            <Row k={LEGAL.crLabelAr}><span dir="ltr">{LEGAL.cr}</span></Row>
            <Row k="العنوان الوطني">{LEGAL.addressAr} — العنوان المختصر <span dir="ltr">{LEGAL.shortAddress}</span></Row>
            <Row k="التواصل">
              <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
              {" · "}
              <a href={LEGAL.waLink} target="_blank" rel="noopener noreferrer">
                واتساب <span dir="ltr">{LEGAL.whatsapp}</span>
              </a>
            </Row>
          </>
        )}
      </dl>
    </section>
  );
}

/** The English version, collapsed under the Arabic (a native <details>; the text is in the HTML). */
export const EnglishVersion = ({ title, children }) => (
  <details className="il-faq-item il-legal-en">
    <summary><span>English version</span></summary>
    <div className="il-faq-a il-prose" dir="ltr" lang="en">
      <h3>{title}</h3>
      {children}
    </div>
  </details>
);
