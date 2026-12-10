import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { fireTikTokInitiateCheckout } from '../../lib/tiktokPixel';
import {
  CHECKOUT_PACKAGES, cachedCheckoutConfig, checkoutCall, checkoutSrc, fetchCheckoutConfig, loadMoyasar,
  saudiPhone, sarFromHalalas,
} from '../../lib/siteCheckout';
import CheckoutMark from './CheckoutMark';
import '../apply/apply.css';
import './checkout.css';

/**
 * /checkout/<asas|tamayuz|private|intensive> — one screen: package, price (from the server), phone, consent, pay.
 * Only the phone is asked before paying. The payment form (Apple Pay, mada, Visa, Mastercard) appears as soon as the
 * phone is valid and the renewal box is ticked. Paid is decided on the server (welcome page), never here.
 * Flat: ja-* tokens + dc-* classes.
 */
const ERR = {
  bad_phone: 'اكتب رقم جوال سعودي صحيح، مثل 0501234567.',
  consent_required: 'لازم توافق على التجديد التلقائي عشان تكمّل.',
  too_many: 'حاولت أكثر من مرة. انتظر دقائق وجرّب من جديد.',
  already_paid: 'هذا الرقم دافع لهذه الباقة قبل. راسلنا على واتساب وننهيها لك.',
  card_unavailable: 'الدفع بالبطاقة غير متاح الحين. راسلنا على واتساب ونرتبها لك.',
  network: 'الاتصال انقطع. تأكد من النت وجرّب مرة ثانية.',
};
const WA = '966558669974';

export default function CheckoutPage() {
  const { pkg } = useParams();
  if (pkg === 'test') return <TestGate />;
  const meta = CHECKOUT_PACKAGES[pkg];
  if (!meta) return <Navigate to="/" replace />;
  return <CheckoutScreen key={pkg} slug={pkg} meta={meta} />;
}

// Hidden admin-only 1 SAR package: it is not in CHECKOUT_PACKAGES, not in the config prices, not linked anywhere.
// The server decides: without the right key the page behaves exactly like an unknown package (redirect home).
const TEST_META = { kind: 'group', label: 'تجربة الدفع', lines: ['صفحة تجربة داخلية للإدارة، المبلغ ريال واحد.'] };
function TestGate() {
  const [sp] = useSearchParams();
  const k = (sp.get('k') || '').trim();
  const [st, setSt] = useState(/^[0-9a-f]{24,64}$/.test(k) ? 'wait' : 'bad');
  const [price, setPrice] = useState(null);
  useEffect(() => {
    if (st !== 'wait') return undefined;
    let off = false;
    checkoutCall({ action: 'test_check', key: k }).then((r) => {
      if (off) return;
      if (r && r.ok) { setPrice({ gross_halalas: r.gross_halalas, label_ar: r.label_ar }); setSt('ok'); } else setSt('bad');
    });
    return () => { off = true; };
  }, [st, k]);
  if (st === 'bad') return <Navigate to="/" replace />;
  if (st === 'wait') return <div style={{ minHeight: '100dvh' }} />;
  return <CheckoutScreen key="test" slug="test" meta={TEST_META} testKey={k} testPrice={price} />;
}

function CheckoutScreen({ slug, meta, testKey, testPrice }) {
  const [cfg, setCfg] = useState(() => cachedCheckoutConfig());
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState('');
  const [co, setCo] = useState(null); // the started checkout (server answer)
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [failed, setFailed] = useState(() => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('failed') === '1'));
  const holder = useRef(null);
  const startedFor = useRef('');
  const initFired = useRef(false);

  useEffect(() => {
    let off = false;
    fetchCheckoutConfig().then((c) => { if (!off) setCfg(c || false); });
    return () => { off = true; };
  }, []);

  const price = testKey ? testPrice : (cfg && cfg.prices && cfg.prices[slug]);
  const gross = price ? price.gross_halalas : null;
  const seat = cfg && cfg.scarcity && cfg.scarcity[slug];
  const label = (price && price.label_ar) || meta.label;
  const consentText = (cfg && cfg.consent_text) || 'أوافق على تجديد الاشتراك تلقائياً كل شهر، وأقدر ألغيه في أي وقت.';

  // InitiateCheckout once per page open, as soon as the server price is known.
  useEffect(() => {
    if (initFired.current || gross == null) return;
    initFired.current = true;
    fireTikTokInitiateCheckout({ contentId: `fluentia_${slug}`, contentName: label, value: gross / 100, eventId: `dc_init_${slug}_${Date.now().toString(36)}` });
  }, [gross, slug, label]);

  const phoneOk = saudiPhone(phone);
  const ready = !!phoneOk && consent && gross != null && !!cfg && cfg.ready !== false;

  const start = useCallback(async (ph) => {
    setBusy(true); setErr('');
    const r = await checkoutCall({ action: 'start', package: slug, phone: ph, consent: true, hp, src: checkoutSrc({ page: `checkout_${slug}` }), ...(testKey ? { test_key: testKey } : {}) });
    setBusy(false);
    if (!r || !r.ok) { setErr(ERR[r && r.error] || 'ما قدرنا نبدأ الدفع. جرّب مرة ثانية أو راسلنا على واتساب.'); return; }
    setCo(r);
  }, [slug, hp, testKey]);

  // The payment form opens by itself once phone + consent are both there (one tap fewer).
  useEffect(() => {
    if (!ready || co || busy || err) return undefined;
    if (startedFor.current === phoneOk) return undefined;
    const t = setTimeout(() => { startedFor.current = phoneOk; start(phoneOk); }, 350);
    return () => clearTimeout(t);
  }, [ready, phoneOk, co, busy, err, start]);

  useEffect(() => {
    if (!co || !holder.current) return undefined;
    let cancelled = false;
    const el = holder.current;
    loadMoyasar().then((Moyasar) => {
      if (cancelled || !el) return;
      el.innerHTML = '';
      const mount = document.createElement('div');
      el.appendChild(mount);
      Moyasar.init({
        element: mount,
        amount: co.amount_halalas,
        currency: 'SAR',
        description: co.description || label,
        publishable_api_key: co.publishable_key,
        callback_url: `${window.location.origin}/checkout/welcome?cid=${encodeURIComponent(co.checkout_id)}&pkg=${slug}${testKey ? `&k=${testKey}` : ''}`,
        language: 'ar',
        methods: ['creditcard', 'applepay'],
        supported_networks: ['mada', 'visa', 'mastercard'],
        metadata: { guest_checkout_id: co.checkout_id, purpose: 'package' },
        credit_card: { save_card: true },
        apple_pay: { country: 'SA', label: 'Fluentia Academy', validate_merchant_url: 'https://api.moyasar.com/v1/applepay/initiate',
          // Apple Pay card saving (Moyasar docs: apple_pay.save_card; tokenization is enabled on the live account, proven on the 1 SAR test). Consent is required before paying.
          save_card: true },
      });
    }).catch(() => { if (!cancelled) setErr('تعذّر تحميل نموذج الدفع. تأكد من اتصالك وحدّث الصفحة.'); });
    return () => { cancelled = true; el.innerHTML = ''; };
  }, [co, slug, label, testKey]);

  const edit = () => { setCo(null); startedFor.current = ''; setErr(''); setFailed(false); };
  const retry = () => { setFailed(false); setErr(''); startedFor.current = ''; setCo(null); };

  const wa = useMemo(() => `https://wa.me/${WA}?text=${encodeURIComponent(`مرحباً، واجهت مشكلة في الدفع لباقة ${label}`)}`, [label]);
  const locked = !!co || busy;

  return (
    <div className="ja dc" dir="rtl" lang="ar" data-route-chunk="CheckoutPage">
      {slug === 'test' ? (
        <Helmet>
          <title>{`احجز مقعدك في ${label} | أكاديمية طلاقة`}</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
      ) : (
        // Same tags the prerendered HTML carries (src/content/seo.js), so hydration adopts them.
        <Seo path={`/checkout/${slug}`} />
      )}
      <header className="ja-top">
        <div className="ja-wrap ja-top-in">
          <a href="/" className="ja-brand" aria-label="أكاديمية طلاقة، الصفحة الرئيسية"><CheckoutMark size={24} /><span>طلاقة</span></a>
          <a className="ja-top-help" href={wa} target="_blank" rel="noopener noreferrer">مساعدة على واتساب</a>
        </div>
      </header>

      <main className="dc-main" id="main">
        <section className="dc-card" aria-labelledby="dc-h1">
          <p className="dc-kicker">احجز مقعدك</p>
          <h1 className="dc-h1" id="dc-h1">{label}</h1>
          <ul className="dc-lines">
            {meta.lines.map((l) => <li key={l}>{l}</li>)}
          </ul>

          <div className="dc-price" aria-live="polite">
            {gross != null ? (
              <>
                <span className="dc-price-n" dir="ltr" data-testid="dc-price">{sarFromHalalas(gross)}</span>
                <span className="dc-price-u">ر.س / شهرياً</span>
              </>
            ) : cfg === false ? (
              <span className="dc-price-u">تعذّر تحميل السعر. حدّث الصفحة.</span>
            ) : (
              <span className="dc-skel" aria-busy="true" aria-label="جاري تحميل السعر" />
            )}
          </div>
          {seat && seat.show && seat.text_ar ? <p className="dc-seat">{seat.text_ar}</p> : null}

          {failed && (
            <div className="dc-warn" role="alert">
              <p>ما تمت عملية الدفع، وما انسحب منك أي مبلغ. جرّب مرة ثانية أو بطاقة ثانية.</p>
              <button type="button" className="ja-btn ja-btn--small" onClick={retry}>جرّب مرة ثانية</button>
            </div>
          )}

          <form className="dc-form" onSubmit={(e) => e.preventDefault()} noValidate>
            <label className="dc-label" htmlFor="dc-phone">رقم الجوال (واتساب)</label>
            <div className="dc-phone-row">
              <input
                id="dc-phone" className="ja-input dc-phone" dir="ltr" type="tel" inputMode="tel" autoComplete="tel-national"
                placeholder="05XXXXXXXX" value={phone} onChange={(e) => { setPhone(e.target.value.slice(0, 18)); setErr(''); }}
                readOnly={locked} aria-invalid={err && !phoneOk ? 'true' : undefined} aria-describedby="dc-phone-note"
              />
              {co && <button type="button" className="ja-link dc-edit" onClick={edit}>تعديل</button>}
            </div>
            <p className="dc-note" id="dc-phone-note">عليه نوصلك ونرسل لك تفاصيل مقعدك.</p>

            <label className="dc-consent" htmlFor="dc-consent">
              <input id="dc-consent" type="checkbox" checked={consent} disabled={locked} onChange={(e) => setConsent(e.target.checked)} required />
              <span>
                {consentText}{' '}
                <a href="/subscription-policy" target="_blank" rel="noopener noreferrer">سياسة الاشتراك</a>
              </span>
            </label>

            <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)}
              style={{ position: 'absolute', insetInlineStart: '-9999px', width: 1, height: 1, opacity: 0 }} />

            {err && <p className="ja-err" role="alert">{err}</p>}
            {cfg && cfg.ready === false && !err && <p className="ja-err" role="alert">{ERR.card_unavailable}</p>}

            <div className="dc-pay" aria-live="polite">
              {co ? (
                <div ref={holder} className="dc-moyasar" dir="ltr" lang="ar" data-testid="moyasar-holder" />
              ) : busy ? (
                <p className="dc-wait">نجهّز الدفع…</p>
              ) : (
                <p className="dc-wait">{!phoneOk ? 'اكتب رقم جوالك وفعّل الموافقة، ويظهر لك الدفع.' : !consent ? 'فعّل الموافقة على التجديد عشان يظهر الدفع.' : err ? 'صحّح الخطأ وجرّب.' : 'لحظات…'}</p>
              )}
            </div>
          </form>

          <p className="dc-trust">اشتراك شهري بدون التزام · مدربين سعوديين يشرحون بالعربي · تقرير بعد كل حصة</p>
          <p className="dc-secure">الدفع بمدى أو Apple Pay أو فيزا أو ماستركارد عبر صفحة مُيسّر الآمنة. بيانات بطاقتك ما تمر علينا.</p>
        </section>
      </main>
    </div>
  );
}
