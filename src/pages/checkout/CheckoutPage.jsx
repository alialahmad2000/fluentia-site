import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { fireTikTokInitiateCheckout } from '../../lib/tiktokPixel';
import {
  CHECKOUT_PACKAGES, cachedCheckoutConfig, checkoutCall, checkoutSrc, fetchCheckoutConfig, isOneTime, loadMoyasar,
  priceUnit, saudiPhone, sarFromHalalas, soldOut,
} from '../../lib/siteCheckout';
import { putSigned } from '../apply/api';
import CheckoutMark from './CheckoutMark';
import PriorityForm from './PriorityForm';
import PayTerms from '../../components/PayTerms';
import '../apply/apply.css';
import './checkout.css';

/**
 * /checkout/<asas|tamayuz|private|intensive> — one screen: package, price (from the server), phone, pay.
 * Only the phone is asked before paying. The payment form (Apple Pay, mada, Visa, Mastercard) appears as soon as the
 * phone is valid. Paid is decided on the server (welcome page), never here.
 * Phase H (2026-12-10): no consent checkbox. One small-print line under the pay area (PayTerms) says paying = agreeing to the
 * terms + policies, no refunds, and (monthly) the automatic monthly renewal. Monthly packages always save the card (server side).
 * Flat: ja-* tokens + dc-* classes.
 * 2026-12-10 top tiers (elite, full-fluency): a one-time tier (server flag prices[slug].one_time) has no renewal consent and never
 * saves the card; a tier with prices[slug].transfer also offers «تحويل بنكي» (bank details from the config → receipt upload →
 * pending until an admin confirms). Seats 0 (or `start` → sold_out) → «المقعد محجوز» + the priority form.
 */
const ERR = {
  bad_phone: 'اكتب رقم جوال سعودي صحيح، مثل 0501234567.',
  too_many: 'حاولت أكثر من مرة. انتظر دقائق وجرّب من جديد.',
  already_paid: 'هذا الرقم دافع لهذه الباقة قبل. راسلنا على واتساب وننهيها لك.',
  card_unavailable: 'الدفع بالبطاقة غير متاح الحين. راسلنا على واتساب ونرتبها لك.',
  network: 'الاتصال انقطع. تأكد من النت وجرّب مرة ثانية.',
  bad_file: 'ارفع صورة الإيصال أو ملف PDF، حتى 10 ميغا.',
  not_open: 'هالطلب ما عاد مفتوح. حدّث الصفحة وابدأ من جديد.',
  not_uploaded: 'ما اكتمل رفع الإيصال. جرّب مرة ثانية.',
  upload_unavailable: 'ما قدرنا نجهّز رفع الإيصال. جرّب بعد شوي أو راسلنا على واتساب.',
  offer_expired: 'هالرابط انتهى. راسلنا على واتساب ونرسل لك رابط جديد.',
  offer_closed: 'هالرابط ما عاد يشتغل. راسلنا على واتساب ونرسل لك رابط جديد.',
  offer_changed: 'هالرابط يحتاج تحديث. راسلنا على واتساب ونرسل لك رابط جديد.',
  offer_not_found: 'هالرابط غير صحيح. راسلنا على واتساب ونرسل لك رابط جديد.',
  not_found: 'هالرابط غير صحيح. راسلنا على واتساب ونرسل لك رابط جديد.',
};
// WA-LINK (2026-12-10): a per-lead link made by our team, /checkout/<pkg>?o=<token> or /checkout/pay?o=<token> for an agreed
// monthly amount. The token is the only thing the page sends: name, phone, package and price come from the server.
const OFFER_RE = /^[0-9a-f]{32,128}$/;
const CUSTOM_META = { kind: 'group', label: 'اشتراكك الشهري في طلاقة', lines: ['المبلغ الشهري اللي اتفقنا عليه معك.', 'نفس المبلغ كل شهر، وتقدر توقف الاشتراك متى ما بغيت.'] };
const WA = '966558669974';
const RECEIPT_MAX = 10 * 1024 * 1024;
const RECEIPT_MIME = /^(image\/(jpeg|jpg|png|webp|heic|heif)|application\/pdf)$/;

export default function CheckoutPage() {
  const { pkg } = useParams();
  const [sp] = useSearchParams();
  const o = (sp.get('o') || '').trim();
  if (OFFER_RE.test(o) && (pkg === 'pay' || CHECKOUT_PACKAGES[pkg])) return <OfferGate key={o} o={o} />;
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

// The per-lead link: the server says what the link is for (state open|paid|expired|canceled|replaced|changed).
function OfferGate({ o }) {
  const [v, setV] = useState(null);
  useEffect(() => {
    let off = false;
    checkoutCall({ action: 'offer', o }).then((r) => { if (!off) setV(r && r.ok ? r : { found: false, failed: true }); });
    return () => { off = true; };
  }, [o]);
  if (!v) return <div style={{ minHeight: '100dvh' }} />;
  if (v.found && v.state === 'open' && v.gross_halalas) {
    const slug = v.custom ? 'pay' : v.package;
    const meta = v.custom ? CUSTOM_META : CHECKOUT_PACKAGES[v.package];
    if (meta) return <CheckoutScreen key={`o-${slug}`} slug={slug} meta={meta} offer={{ o, ...v }} />;
  }
  return <OfferNotice v={v} />;
}

function OfferNotice({ v }) {
  const paid = v.found && v.state === 'paid';
  const title = v.failed ? 'ما قدرنا نفتح الرابط' : paid ? 'هالرابط مدفوع' : v.found ? 'هالرابط انتهى' : 'الرابط غير صحيح';
  const body = v.failed ? 'تأكد من النت وحدّث الصفحة، أو راسلنا على واتساب.'
    : paid ? 'وصلتنا دفعتك، شكراً لك. إذا عندك أي سؤال راسلنا على واتساب.'
      : 'راسلنا على واتساب ونرسل لك رابط جديد.';
  const wa = `https://wa.me/${WA}?text=${encodeURIComponent(paid ? 'مرحباً، دفعت من رابط الدفع وعندي سؤال' : 'مرحباً، أبغى رابط دفع جديد')}`;
  return (
    <div className="ja dc" dir="rtl" lang="ar" data-route-chunk="CheckoutPage">
      <Helmet>
        <title>رابط الدفع | أكاديمية طلاقة</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <header className="ja-top">
        <div className="ja-wrap ja-top-in">
          <a href="/" className="ja-brand" aria-label="أكاديمية طلاقة، الصفحة الرئيسية"><CheckoutMark size={24} /><span>طلاقة</span></a>
        </div>
      </header>
      <main className="dc-main" id="main">
        <section className="dc-card" aria-labelledby="dc-h1">
          <h1 className="dc-h1" id="dc-h1">{title}</h1>
          <p className="ja-p">{body}</p>
          <div className="dc-actions">
            {v.failed
              ? <button type="button" className="ja-btn ja-btn--primary" onClick={() => window.location.reload()}>حدّث الصفحة</button>
              : <a className="ja-btn ja-btn--primary" href={wa} target="_blank" rel="noopener noreferrer">راسلنا على واتساب</a>}
          </div>
        </section>
      </main>
    </div>
  );
}

// a friendly first name from the CRM, only when it looks like a real name
const offerName = (n) => {
  const t = String(n || '').trim();
  return /^[\u0621-\u064Aa-zA-Z]{2,20}$/.test(t) && !/^(عميل|اختبار|تجربة|test)$/i.test(t) ? t : '';
};

function CheckoutScreen({ slug, meta, testKey, testPrice, offer }) {
  const [cfg, setCfg] = useState(() => cachedCheckoutConfig());
  const [phone, setPhone] = useState(() => (offer && offer.phone) || '');
  const [hp, setHp] = useState('');
  const [co, setCo] = useState(null); // the started checkout (server answer)
  const [method, setMethod] = useState('card'); // card | transfer (transfer only for a tier the server allows)
  const [gone, setGone] = useState(false); // start answered sold_out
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

  const price = testKey ? testPrice : offer ? { gross_halalas: offer.gross_halalas, label_ar: offer.custom ? meta.label : offer.label_ar } : (cfg && cfg.prices && cfg.prices[slug]);
  const gross = price ? price.gross_halalas : null;
  const seat = !offer && cfg && cfg.scarcity && cfg.scarcity[slug];
  const label = (price && price.label_ar) || meta.label;
  const oneTime = !testKey && !offer && isOneTime(slug, price);
  const canTransfer = !testKey && !offer && !!(price && price.transfer);
  const bank = (cfg && cfg.bank) || null;
  const top = !testKey && !offer && !!((price && price.top) || meta.top);
  const sold = !testKey && !offer && (gone || soldOut(slug, cfg));
  const hello = offer ? offerName(offer.name) : '';
  // «تدفع مرة وحدة وتوفر …»: both prices from the server, never a number in the code
  const saving = useMemo(() => {
    if (!meta.compareWith || !price || !cfg || !cfg.prices) return 0;
    const base = cfg.prices[meta.compareWith];
    const months = Number(price.months) || 0;
    if (!base || !base.gross_halalas || months < 2) return 0;
    const d = base.gross_halalas * months - price.gross_halalas;
    return d > 0 ? d : 0;
  }, [meta.compareWith, price, cfg]);
  const compareLabel = (meta.compareWith && cfg && cfg.prices && cfg.prices[meta.compareWith] && cfg.prices[meta.compareWith].label_ar) || '';

  // InitiateCheckout once per page open, as soon as the server price is known.
  useEffect(() => {
    if (initFired.current || gross == null) return;
    initFired.current = true;
    fireTikTokInitiateCheckout({ contentId: `fluentia_${slug}`, contentName: label, value: gross / 100, eventId: `dc_init_${slug}_${Date.now().toString(36)}` });
  }, [gross, slug, label]);

  const phoneOk = saudiPhone(phone);
  const ready = !!phoneOk && gross != null && !!cfg && cfg.ready !== false && !sold;

  // one-time tier: never save the card (the server says so too: start → save_card:false)
  const keepCard = !oneTime && !(co && co.save_card === false);

  const start = useCallback(async (ph) => {
    setBusy(true); setErr('');
    const r = offer
      ? await checkoutCall({ action: 'start', offer: offer.o, hp, src: checkoutSrc({ page: `checkout_offer_${slug}` }) })
      : await checkoutCall({ action: 'start', package: slug, phone: ph, consent: !oneTime, hp, src: checkoutSrc({ page: `checkout_${slug}` }), ...(testKey ? { test_key: testKey } : {}) });
    setBusy(false);
    if (r && r.error === 'sold_out') { setGone(true); return; }
    if (!r || !r.ok) { setErr(ERR[r && r.error] || 'ما قدرنا نبدأ الدفع. جرّب مرة ثانية أو راسلنا على واتساب.'); return; }
    setCo(r);
  }, [slug, hp, testKey, oneTime, offer]);

  // The payment form opens by itself once the phone is valid (one tap fewer).
  useEffect(() => {
    if (!ready || co || busy || err) return undefined;
    if (startedFor.current === phoneOk) return undefined;
    const t = setTimeout(() => { startedFor.current = phoneOk; start(phoneOk); }, 350);
    return () => clearTimeout(t);
  }, [ready, phoneOk, co, busy, err, start]);

  useEffect(() => {
    if (!co || method !== 'card' || !holder.current) return undefined;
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
        callback_url: `${window.location.origin}/checkout/welcome?cid=${encodeURIComponent(co.checkout_id)}&pkg=${slug}${testKey ? `&k=${testKey}` : ''}${offer ? `&o=${offer.o}` : ''}`,
        language: 'ar',
        methods: ['creditcard', 'applepay'],
        supported_networks: ['mada', 'visa', 'mastercard'],
        metadata: { guest_checkout_id: co.checkout_id, purpose: 'package' },
        credit_card: { save_card: keepCard },
        apple_pay: { country: 'SA', label: 'Fluentia Academy', validate_merchant_url: 'https://api.moyasar.com/v1/applepay/initiate',
          // Apple Pay card saving (Moyasar docs: apple_pay.save_card; tokenization is enabled on the live account, proven on the 1 SAR test). Paying = agreeing (PayTerms line).
          save_card: keepCard },
      });
    }).catch(() => { if (!cancelled) setErr('تعذّر تحميل نموذج الدفع. تأكد من اتصالك وحدّث الصفحة.'); });
    return () => { cancelled = true; el.innerHTML = ''; };
  }, [co, slug, label, testKey, method, keepCard, offer]);

  const edit = () => { setCo(null); startedFor.current = ''; setErr(''); setFailed(false); setMethod('card'); };
  const retry = () => { setFailed(false); setErr(''); startedFor.current = ''; setCo(null); };

  const wa = useMemo(() => `https://wa.me/${WA}?text=${encodeURIComponent(`مرحباً، واجهت مشكلة في الدفع لباقة ${label}`)}`, [label]);
  const locked = !!co || busy || !!offer;
  const waitText = !phoneOk ? 'اكتب رقم جوالك، ويظهر لك الدفع.' : err ? 'صحّح الخطأ وجرّب.' : 'لحظات…';

  return (
    <div className="ja dc" dir="rtl" lang="ar" data-route-chunk="CheckoutPage">
      {slug === 'test' || top || offer ? (
        // the hidden test page, and the top tiers (their link preview lives on /elite, not on the checkout)
        <Helmet>
          <title>{offer ? 'رابط الدفع | أكاديمية طلاقة' : `احجز مقعدك في ${label} | أكاديمية طلاقة`}</title>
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
        <section className={`dc-card${top ? ' dc-card--top' : ''}`} aria-labelledby="dc-h1">
          <p className="dc-kicker">{sold ? 'المقعد محجوز' : offer ? (hello ? `أهلاً ${hello}، هذا رابط الدفع الخاص فيك` : 'رابط الدفع الخاص فيك') : 'احجز مقعدك'}</p>
          <h1 className="dc-h1" id="dc-h1">{label}</h1>
          <ul className="dc-lines">
            {meta.lines.map((l) => <li key={l}>{l}</li>)}
            {saving > 0 && <li>{`تدفع مرة وحدة وتوفر ${sarFromHalalas(saving)} ريال مقارنة ب${compareLabel || 'النخبة'} ${Number(price.months)} شهور`}</li>}
          </ul>

          <div className="dc-price" aria-live="polite">
            {gross != null ? (
              <>
                <span className="dc-price-n" dir="ltr" data-testid="dc-price">{sarFromHalalas(gross)}</span>
                <span className="dc-price-u">{testKey ? 'ر.س / شهرياً' : priceUnit(slug, price)}</span>
              </>
            ) : cfg === false ? (
              <span className="dc-price-u">تعذّر تحميل السعر. حدّث الصفحة.</span>
            ) : (
              <span className="dc-skel" aria-busy="true" aria-label="جاري تحميل السعر" />
            )}
          </div>
          {sold ? <p className="dc-seat">المقعد محجوز هالفترة</p> : seat && seat.show && seat.text_ar ? <p className="dc-seat">{seat.text_ar}</p> : null}

          {sold ? (
            <PriorityForm slug={slug} label={label} src={`checkout_${slug}_soldout`} />
          ) : (
          <>
          {failed && (
            <div className="dc-warn" role="alert">
              <p>ما تمت عملية الدفع، وما انسحب منك أي مبلغ. جرّب مرة ثانية أو بطاقة ثانية، أو اختر التحويل البنكي إذا كان متاح.</p>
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
              {co && !offer && <button type="button" className="ja-link dc-edit" onClick={edit}>تعديل</button>}
            </div>
            <p className="dc-note" id="dc-phone-note">{offer ? 'رقمك اللي نتواصل معك عليه.' : 'عليه نوصلك ونرسل لك تفاصيل مقعدك.'}</p>

            <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)}
              style={{ position: 'absolute', insetInlineStart: '-9999px', width: 1, height: 1, opacity: 0 }} />

            {err && <p className="ja-err" role="alert">{err}</p>}
            {cfg && cfg.ready === false && !err && <p className="ja-err" role="alert">{ERR.card_unavailable}</p>}

            {co && canTransfer && (
              <div className="dc-methods" role="radiogroup" aria-label="طريقة الدفع">
                <button type="button" role="radio" aria-checked={method === 'card'} className="dc-method" onClick={() => { setMethod('card'); setErr(''); }}>مدى أو Apple Pay أو بطاقة</button>
                <button type="button" role="radio" aria-checked={method === 'transfer'} className="dc-method" onClick={() => { setMethod('transfer'); setErr(''); }}>تحويل بنكي</button>
              </div>
            )}

            <div className="dc-pay" aria-live="polite">
              {co && method === 'transfer' ? (
                <TransferPanel co={co} bank={bank} gross={gross} label={label} />
              ) : co ? (
                <div ref={holder} className="dc-moyasar" dir="ltr" lang="ar" data-testid="moyasar-holder" />
              ) : busy ? (
                <p className="dc-wait">نجهّز الدفع…</p>
              ) : (
                <p className="dc-wait">{waitText}</p>
              )}
            </div>
            <PayTerms monthly={!oneTime} />
            {canTransfer && !co && <p className="dc-note dc-center">تقدر تدفع بالبطاقة أو بتحويل بنكي.</p>}
          </form>
          </>
          )}

          <p className="dc-trust">{oneTime
            ? 'دفعة وحدة تغطي البرنامج كامل · بدون تجديد تلقائي · د. علي يتابعك بنفسه'
            : top ? 'اشتراك شهري بدون التزام · د. علي يتابعك بنفسه كل يوم'
              : 'اشتراك شهري بدون التزام · مدربين سعوديين يشرحون بالعربي · تقرير بعد كل حصة'}</p>
          {!sold && <p className="dc-secure">الدفع بمدى أو Apple Pay أو فيزا أو ماستركارد عبر صفحة مُيسّر الآمنة. بيانات بطاقتك ما تمر علينا.</p>}
        </section>
      </main>
    </div>
  );
}

/**
 * «تحويل بنكي» (a tier with prices[slug].transfer): the bank details from the config, then the receipt →
 * transfer_url (signed upload) → PUT → transfer_done. Pending until an admin confirms the money arrived; nothing is "paid" here.
 */
function TransferPanel({ co, bank, gross, label }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);
  const pick = (f) => {
    setErr('');
    if (!f) { setFile(null); return; }
    if (!RECEIPT_MIME.test((f.type || '').toLowerCase())) { setErr('ارفع صورة الإيصال أو ملف PDF.'); return; }
    if (f.size > RECEIPT_MAX) { setErr('الملف أكبر من 10 ميغا. لقطة الشاشة تكفي.'); return; }
    setFile(f);
  };
  const send = async () => {
    if (!file || busy) { if (!file) setErr('ارفع صورة إيصال التحويل.'); return; }
    setBusy(true); setErr('');
    try {
      const mime = (file.type || '').toLowerCase();
      const u = await checkoutCall({ action: 'transfer_url', checkout_id: co.checkout_id, mime, size: file.size });
      if (!u || !u.ok || !u.upload_url) { setErr(ERR[u && u.error] || ERR.upload_unavailable); return; }
      const ok = await putSigned(u.upload_url, file, mime);
      if (!ok) { setErr('ما اكتمل رفع الملف. تأكد من الاتصال وجرّب مرة ثانية.'); return; }
      const d = await checkoutCall({ action: 'transfer_done', checkout_id: co.checkout_id, path: u.path });
      if (!d || !d.ok) { setErr(ERR[d && d.error] || 'رفعنا الإيصال لكن ما تأكد الاستلام. راسلنا على واتساب ونرتبها.'); return; }
      setSent(true);
    } finally {
      setBusy(false);
    }
  };
  if (sent) {
    return (
      <div className="dc-sent" role="status">
        <p className="dc-ok"><span aria-hidden="true">✓</span> وصلنا الإيصال</p>
        <p className="dc-next">بنتأكد من وصول التحويل ونتواصل معك على واتساب خلال ساعات. د. علي بيتواصل معك بنفسه عشان نبني خطتك.</p>
        <p className="dc-note">مقعدك في {label} محجوز لك لين نأكد التحويل.</p>
      </div>
    );
  }
  const bk = bank || {};
  return (
    <div className="dc-xfer">
      <p className="dc-label">حوّل المبلغ على هذا الحساب، وبعدها ارفع الإيصال</p>
      {(bk.iban || bk.account_name) ? (
        <div className="ja-bank">
          {bk.account_name && <CopyRow label="اسم الحساب" value={bk.account_name} ltr={false} />}
          {bk.bank_name && <CopyRow label="البنك" value={bk.bank_name} ltr={false} />}
          {bk.iban && <CopyRow label="الآيبان" value={bk.iban} />}
          {gross != null && <CopyRow label="المبلغ (ريال)" value={String(gross / 100)} />}
        </div>
      ) : (
        <p className="dc-note">بيانات التحويل ما وصلت. حدّث الصفحة، أو راسلنا على واتساب ونرسلها لك.</p>
      )}
      {bk.note_ar ? <p className="dc-note">{bk.note_ar}</p> : null}
      <label className={`jm-file dc-file${file ? ' is-set' : ''}`}>
        <input type="file" accept="image/*,application/pdf" className="ja-sr" onChange={(e) => pick(e.target.files && e.target.files[0])} disabled={busy} />
        <span>{file ? file.name : 'اختر صورة الإيصال أو PDF'}</span>
        <span className="jm-file-btn">{file ? 'تغيير' : 'اختيار'}</span>
      </label>
      <p className="dc-note">صورة أو PDF، حتى 10 ميغا. لقطة شاشة من تطبيق البنك تكفي.</p>
      {err && <p className="ja-err" role="alert">{err}</p>}
      <button type="button" className="ja-btn ja-btn--primary ja-btn--big dc-submit" disabled={busy} onClick={send}>{busy ? 'نرسل الإيصال…' : 'أرسل الإيصال'}</button>
    </div>
  );
}

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* old browsers */ }
  try {
    const el = document.createElement('textarea');
    el.value = t; el.setAttribute('readonly', ''); el.style.position = 'absolute'; el.style.insetInlineStart = '-9999px';
    document.body.appendChild(el); el.select(); const ok = document.execCommand('copy'); document.body.removeChild(el); return ok;
  } catch { return false; }
}

function CopyRow({ label, value, ltr = true }) {
  const [done, setDone] = useState(false);
  return (
    <div className="ja-copy">
      <span className="ja-copy-label">{label}</span>
      <span className="ja-copy-value" dir={ltr ? 'ltr' : undefined}>{value}</span>
      <button type="button" className="ja-btn ja-btn--small" aria-label={`نسخ ${label}`}
        onClick={async () => { if (await copyText(value)) { setDone(true); setTimeout(() => setDone(false), 1800); } }}>
        {done ? 'تم النسخ' : 'نسخ'}
      </button>
    </div>
  );
}
