import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Privacy-first cookie consent banner (custom, zero dependencies).
 * Persists choice under localStorage key "fluentia_cookie_consent_v1".
 * Dispatches window event "fluentia-consent-updated" with { essential, analytics, marketing }
 * so the app (or future refactor) can conditionally load GA4 / TikTok Pixel.
 *
 * index.html (and tour.html) read the stored choice BEFORE any tag runs and set
 * Google Consent Mode v2 defaults + TikTok holdConsent()/grantConsent() from it;
 * index.html also listens for "fluentia-consent-updated" and applies a new
 * choice at once. No choice yet = analytics and marketing denied.
 *
 * Re-open: dispatch window event "fluentia-open-cookie-settings" (the button on
 * /privacy does) to show the banner again with the toggles open.
 */

const STORAGE_KEY = 'fluentia_cookie_consent_v1';

// English pages (/en/…, e.g. /en/careers): same banner in English, LTR. Arabic text below is unchanged.
const TXT = {
  ar: { title: 'نحن نقدّر خصوصيتك', slim: 'نستخدم ملفات تعريف الارتباط للتشغيل والتحليلات والإعلانات. ',
    policy: 'سياسة الخصوصية', ess: 'الضرورية', essSub: 'لتشغيل الموقع — لا يمكن تعطيلها', on: 'مفعّلة', ana: 'التحليلية',
    mkt: 'التسويقية', mktSub: 'TikTok Pixel و Google Ads و OpenAI Ads', save: 'حفظ الخيارات', back: 'رجوع', all: 'قبول الكل',
    essOnly: 'الضروري فقط', custom: 'تخصيص' },
  en: { title: 'We value your privacy', slim: 'We use cookies to run the site, for analytics and for ads. ',
    body: 'We use essential cookies to run the site, and optional ones for analytics and ads. Choose what you allow, or read our',
    policy: 'privacy policy', ess: 'Essential', essSub: 'Needed to run the site — always on', on: 'On', ana: 'Analytics',
    mkt: 'Marketing', mktSub: 'TikTok Pixel, Google Ads and OpenAI Ads', save: 'Save choices', back: 'Back', all: 'Accept all',
    essOnly: 'Essential only', custom: 'Customise' },
};

const defaultConsent = {
  essential: true,     // always on
  analytics: false,
  marketing: false,
  decidedAt: null,
};

function readConsent() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeConsent(consent) {
  const payload = { ...consent, decidedAt: new Date().toISOString() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* ignore quota / privacy mode */
  }
  window.dispatchEvent(new CustomEvent('fluentia-consent-updated', { detail: payload }));
  return payload;
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [choices, setChoices] = useState(defaultConsent);
  // /join (paid TikTok traffic): the same choices in a slim bar. The full card
  // covered a third of a phone screen — half the lead form under the hero.
  // /start («مستشار طلاقة» chat): the composer and the contact card live at the
  // bottom of a full-screen chat, so the slim bar sits at the TOP there instead.
  const { pathname } = useLocation();
  const onEn = /^\/en(\/|$)/.test(pathname);
  const t = onEn ? TXT.en : TXT.ar;
  // /en/careers: the hiring chat's composer sits at the bottom too → slim bar that steps aside while typing.
  const onCareersEn = /^\/en\/careers\/?$/.test(pathname);
  // /checkout/*: slim bar at the BOTTOM (the header, price and summary stay uncovered) that steps aside while a field is focused.
  const onCheckout = /^\/checkout(\/|$)/.test(pathname);
  const onChat = /^\/start\/?$/.test(pathname);
  const compact = onChat || onCheckout || onCareersEn || /^\/join\/?$/.test(pathname);
  // …and steps aside while a lead form is on screen or being filled, so it
  // never sits over the submit button. Hidden, not dismissed: nothing is written.
  const [overForm, setOverForm] = useState(false);
  const dialogRef = useRef(null);

  // Decide whether to show the banner
  useEffect(() => {
    const existing = readConsent();
    if (existing) return; // user already chose
    // Show it with its own fonts already loaded: a fixed banner whose text
    // reflows when Tajawal arrives counts as a layout shift (it was the
    // largest one on the level test). Capped, so a slow font never hides it.
    let alive = true;
    const t = setTimeout(() => {
      const sample = 'ملفات الارتباط Cookies';
      const fonts = document.fonts && document.fonts.load
        ? Promise.all(['400', '700', '800'].map((w) => document.fonts.load(`${w} 15px Tajawal`, sample))).catch(() => {})
        : Promise.resolve();
      Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => { if (alive) setVisible(true); });
    }, 1000);
    return () => { alive = false; clearTimeout(t); };
  }, []);

  // «إعدادات ملفات تعريف الارتباط» (on /privacy): change a choice already made.
  useEffect(() => {
    const open = () => {
      const existing = readConsent();
      if (existing) setChoices({ ...defaultConsent, ...existing, essential: true });
      setShowCustomize(true);
      setVisible(true);
    };
    window.addEventListener('fluentia-open-cookie-settings', open);
    return () => window.removeEventListener('fluentia-open-cookie-settings', open);
  }, []);

  useEffect(() => {
    if (!compact || !visible) { setOverForm(false); return undefined; }
    let raf = 0;
    const check = () => {
      raf = 0;
      const vh = window.innerHeight;
      // The chat's input is always on screen, so there only focus counts (typing → keyboard up).
      const forms = document.querySelectorAll(onCheckout ? '.co-form, .co-code' : onChat ? '.adv-compose, .adv-card' : onCareersEn ? '.cr-composer, .cr-form, .cr-card' : '#join-form, #join-form-bottom');
      const inView = !onChat && !onCheckout && !onCareersEn && [...forms].some((f) => {
        const r = f.getBoundingClientRect();
        return r.top < vh && r.bottom > 0;
      });
      const focused = [...forms].some((f) => f.contains(document.activeElement));
      setOverForm(inView || focused);
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    document.addEventListener('focusin', later);
    document.addEventListener('focusout', later);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', later);
      window.removeEventListener('resize', later);
      document.removeEventListener('focusin', later);
      document.removeEventListener('focusout', later);
    };
  }, [compact, onChat, onCareersEn, visible]);

  // Keyboard: Escape = reject all
  useEffect(() => {
    if (!visible) return;
    const onKey = (e) => {
      if (e.key === 'Escape') handleEssentialOnly();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const closeAfter = (consent) => {
    writeConsent(consent);
    setVisible(false);
    setShowCustomize(false);
  };

  const handleAcceptAll = () =>
    closeAfter({ essential: true, analytics: true, marketing: true });

  const handleEssentialOnly = () =>
    closeAfter({ essential: true, analytics: false, marketing: false });

  const handleSaveCustom = () =>
    closeAfter({ ...choices, essential: true });

  if (!visible || (overForm && !showCustomize)) return null;
  const slim = compact && !showCustomize;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-labelledby="fluentia-cookie-title"
      aria-describedby="fluentia-cookie-body"
      dir={onEn ? 'ltr' : 'rtl'}
      lang={onEn ? 'en' : undefined}
      style={{
        position: 'fixed',
        insetInlineStart: '1rem',
        insetInlineEnd: '1rem',
        ...(onChat && slim
          ? { top: 'calc(env(safe-area-inset-top, 0px) + 0.5rem)' }
          : { bottom: slim ? '0.5rem' : '1rem' }),
        zIndex: 9999,
        maxWidth: '560px',
        marginInlineStart: 'auto',
        marginInlineEnd: 'auto',
        background: '#060e1c',
        border: '1px solid rgba(56,189,248,0.25)',
        borderRadius: '1rem',
        padding: slim ? '0.75rem 0.875rem' : '1.25rem',
        fontFamily: onEn ? "'Inter', 'Segoe UI', system-ui, sans-serif" : "'Tajawal', 'Segoe UI', sans-serif",
        color: '#e2e8f0',
        animation: 'fluentiaCookieIn 0.4s ease-out',
      }}
    >
      <style>{`
        @keyframes fluentiaCookieIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .flu-cookie-btn {
          font-family: 'Tajawal', sans-serif;
          font-size: 0.9375rem;
          font-weight: 700;
          padding: 0.625rem 1rem;
          border-radius: 0.625rem;
          border: 1px solid transparent;
          cursor: pointer;
          transition: all 0.2s;
        }
        .flu-cookie-btn-primary {
          background: #38bdf8;
          color: #060e1c;
        }
        .flu-cookie-btn-primary:hover { background: #7dd3fc; }
        .flu-cookie-btn-secondary {
          background: rgba(255,255,255,0.05);
          color: #e2e8f0;
          border-color: rgba(255,255,255,0.1);
        }
        .flu-cookie-btn-secondary:hover { background: rgba(255,255,255,0.08); }
        .flu-cookie-btn-ghost {
          background: transparent;
          color: #94a3b8;
        }
        .flu-cookie-btn-ghost:hover { color: #38bdf8; }
        .flu-cookie-slim .flu-cookie-btn { padding: 0.5rem 0.875rem; font-size: 0.875rem; min-height: 40px; }
        .flu-cookie-toggle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.625rem 0.75rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 0.5rem;
          margin-bottom: 0.5rem;
        }
      `}</style>

      <h2
        id="fluentia-cookie-title"
        style={slim ? { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', margin: 0 } : {
          fontSize: '1rem',
          fontWeight: 800,
          color: '#f8fafc',
          margin: '0 0 0.5rem',
        }}
      >
        {t.title}
      </h2>
      <p
        id="fluentia-cookie-body"
        style={{
          fontSize: slim ? '0.8125rem' : '0.9375rem',
          lineHeight: 1.7,
          color: '#cbd5e1',
          margin: slim ? '0 0 0.5rem' : '0 0 1rem',
        }}
      >
        {slim ? t.slim : onEn ? <>{t.body}{' '}</> : <>
        نستخدم ملفات تعريف الارتباط الضرورية لتشغيل الموقع، وملفات اختيارية للتحليلات والإعلانات.
        تحكّم في خياراتك، أو اقرأ{' '}
        </>}
        <a
          href="/privacy"
          style={{ color: '#38bdf8', textDecoration: 'underline' }}
        >
          {t.policy}
        </a>
        .
      </p>

      {showCustomize && (
        <div style={{ marginBottom: '1rem' }}>
          <div className="flu-cookie-toggle">
            <div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#f8fafc' }}>
                {t.ess}
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#7e8a9a' }}>
                {t.essSub}
              </div>
            </div>
            <span style={{ fontSize: '0.8125rem', color: '#38bdf8', fontWeight: 700 }}>
              {t.on}
            </span>
          </div>

          <label className="flu-cookie-toggle" style={{ cursor: 'pointer' }}>
            <div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#f8fafc' }}>
                {t.ana}
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#7e8a9a' }}>
                Google Analytics
              </div>
            </div>
            <input
              type="checkbox"
              checked={choices.analytics}
              onChange={(e) =>
                setChoices((c) => ({ ...c, analytics: e.target.checked }))
              }
              style={{ width: 18, height: 18, accentColor: '#38bdf8' }}
            />
          </label>

          <label className="flu-cookie-toggle" style={{ cursor: 'pointer' }}>
            <div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#f8fafc' }}>
                {t.mkt}
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#7e8a9a' }}>
                {t.mktSub}
              </div>
            </div>
            <input
              type="checkbox"
              checked={choices.marketing}
              onChange={(e) =>
                setChoices((c) => ({ ...c, marketing: e.target.checked }))
              }
              style={{ width: 18, height: 18, accentColor: '#38bdf8' }}
            />
          </label>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          justifyContent: 'flex-start',
        }}
        className={slim ? 'flu-cookie-slim' : undefined}
      >
        {showCustomize ? (
          <>
            <button className="flu-cookie-btn flu-cookie-btn-primary" onClick={handleSaveCustom}>
              {t.save}
            </button>
            <button
              className="flu-cookie-btn flu-cookie-btn-ghost"
              onClick={() => setShowCustomize(false)}
            >
              {t.back}
            </button>
          </>
        ) : (
          <>
            <button className="flu-cookie-btn flu-cookie-btn-primary" onClick={handleAcceptAll}>
              {t.all}
            </button>
            <button
              className="flu-cookie-btn flu-cookie-btn-secondary"
              onClick={handleEssentialOnly}
            >
              {t.essOnly}
            </button>
            <button
              className="flu-cookie-btn flu-cookie-btn-ghost"
              onClick={() => setShowCustomize(true)}
            >
              {t.custom}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
