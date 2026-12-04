import React from 'react';
import { LEGAL } from '../../content/legal';

/**
 * Text primitives + the legal-identity block shared by the policy pages
 * (/subscription-policy, /complaints; /terms and /privacy use the block).
 * Same look as TermsOfService / PrivacyPolicy: dark ground, flat colours.
 */

export const LINK = { color: '#38bdf8', textDecoration: 'none' };

export const H1 = (props) => (
  <h1
    style={{
      fontFamily: "'Playfair Display', Georgia, serif",
      fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
      fontWeight: 900,
      color: '#f8fafc',
      margin: '0 0 0.5rem',
      lineHeight: 1.25,
    }}
    {...props}
  />
);

export const H2 = (props) => (
  <h2
    style={{ fontSize: '1.375rem', fontWeight: 800, color: '#38bdf8', marginTop: '2.25rem', marginBottom: '0.75rem' }}
    {...props}
  />
);

export const P = (props) => (
  <p style={{ fontSize: '1.0625rem', lineHeight: 1.9, color: '#cbd5e1', margin: '0 0 1rem' }} {...props} />
);

export const Ul = (props) => (
  <ul
    style={{ fontSize: '1.0625rem', lineHeight: 1.9, color: '#cbd5e1', paddingInlineStart: '1.5rem', margin: '0 0 1rem' }}
    {...props}
  />
);

export const Dates = ({ effective, updated, en = false }) => (
  <div style={{ fontSize: '0.875rem', color: '#7e8a9a', marginBottom: '2rem' }}>
    {effective ? (
      <>
        {en ? 'Effective: ' : 'تاريخ السريان: '}
        <time dateTime={effective.iso}>{en ? effective.en : effective.ar}</time>
        {' · '}
      </>
    ) : null}
    {en ? 'Last updated: ' : 'آخر تحديث: '}
    <time dateTime={updated.iso}>{en ? updated.en : updated.ar}</time>
  </div>
);

/** The English version, collapsed under the Arabic — same pattern as /privacy. */
export const EnglishVersion = ({ title, children }) => (
  <details
    style={{
      marginTop: '2.5rem',
      padding: '1rem 1.25rem',
      background: '#0b1526',
      border: '1px solid #16233a',
      borderRadius: '0.75rem',
    }}
  >
    <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#38bdf8', fontSize: '1rem' }}>English version</summary>
    <div
      dir="ltr"
      lang="en"
      style={{ marginTop: '1rem', fontSize: '1rem', lineHeight: 1.8, color: '#cbd5e1', fontFamily: "'Segoe UI', -apple-system, sans-serif" }}
    >
      <h3 style={{ color: '#f8fafc', fontSize: '1.25rem' }}>{title}</h3>
      {children}
    </div>
  </details>
);

const Row = ({ k, children }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 0.75rem', padding: '0.35rem 0', borderTop: '1px solid #16233a' }}>
    <dt style={{ color: '#7e8a9a', minWidth: '11rem' }}>{k}</dt>
    <dd style={{ margin: 0, color: '#e2e8f0', flex: '1 1 16rem' }}>{children}</dd>
  </div>
);

/** Entity name AR/EN, CR, national address, contact — identical on every policy page. */
export function LegalIdentity({ en = false, id = en ? 'legal-identity-en' : 'legal-identity' }) {
  return (
    <section
      id={id}
      aria-label={en ? 'Legal identity' : 'بيانات المنشأة'}
      dir={en ? 'ltr' : 'rtl'}
      style={{
        margin: '2rem 0',
        padding: '1.1rem 1.25rem',
        background: '#0b1526',
        border: '1px solid #16233a',
        borderRadius: '0.75rem',
        fontSize: '0.975rem',
        lineHeight: 1.8,
      }}
    >
      <div style={{ fontWeight: 800, color: '#f8fafc', marginBottom: '0.4rem' }}>{en ? 'Legal identity' : 'بيانات المنشأة'}</div>
      <dl style={{ margin: 0 }}>
        {en ? (
          <>
            <Row k="Legal name">{LEGAL.nameEn} ({LEGAL.nameAr}) — {LEGAL.typeEn}</Row>
            <Row k="Trading as">{LEGAL.brandEn} — {LEGAL.brandAr}</Row>
            <Row k="CR / Unified National No.">{LEGAL.cr}</Row>
            <Row k="National address">{LEGAL.addressEn} — short address {LEGAL.shortAddress}</Row>
            <Row k="Contact">
              <a href={`mailto:${LEGAL.email}`} style={LINK}>{LEGAL.email}</a>
              {' · '}
              <a href={LEGAL.waLink} target="_blank" rel="noopener noreferrer" style={LINK}>WhatsApp {LEGAL.whatsapp}</a>
            </Row>
          </>
        ) : (
          <>
            <Row k="الاسم النظامي">{LEGAL.nameAr} ({LEGAL.nameEn}) — {LEGAL.typeAr}</Row>
            <Row k="الاسم التجاري">{LEGAL.brandAr} — {LEGAL.brandEn}</Row>
            <Row k={LEGAL.crLabelAr}><span dir="ltr">{LEGAL.cr}</span></Row>
            <Row k="العنوان الوطني">{LEGAL.addressAr} — العنوان المختصر <span dir="ltr">{LEGAL.shortAddress}</span></Row>
            <Row k="التواصل">
              <a href={`mailto:${LEGAL.email}`} style={LINK}>{LEGAL.email}</a>
              {' · '}
              <a href={LEGAL.waLink} target="_blank" rel="noopener noreferrer" style={LINK}>
                واتساب <span dir="ltr">{LEGAL.whatsapp}</span>
              </a>
            </Row>
          </>
        )}
      </dl>
    </section>
  );
}
