import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Seo from '../../components/Seo';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { fireTikTokInitiateCheckout } from '../../lib/tiktokPixel';
import { track } from '../../lib/track';
import { fireTikTokStandard } from '../../lib/tiktokPixel';
import {
  CHECKOUT_PACKAGES, cachedCheckoutConfig, checkoutCall, checkoutSrc, checkoutTouch, checkoutRegisterProps, daysAr, fetchCheckoutConfig, fmtSar, isOneTime,
  loadMoyasar, priceUnit, sarFromHalalas, soldOut, staticPriceSar,
} from '../../lib/siteCheckout';
import PhoneField from '../../register/PhoneField';
import { ERR_INTL, HOME, readPhone } from '../../register/phone-intl';
import { rememberOrder, unfinishedOrder } from '../programs/order';
import { keepTry, lastTry } from '../../lib/payTry';
import { putSigned } from '../apply/api';
import { AfterPay, AskUs } from './AfterPay';
import CoHeader from './CoHeader';
import InviteRow, { useInviteCode } from './InviteCode';
import PriorityForm from './PriorityForm';
import PayTerms from '../../components/PayTerms';
import InterestForm from '../programs/InterestForm';
import NextSteps from '../programs/NextSteps';
import '../apply/apply.css';
import './checkout.css';
import './co.css';
import '../programs/checkout.css';

/**
 * /checkout/<asas|tamayuz|private|intensive> — one screen: package, price (from the server), phone, pay.
 * Only the phone is asked before paying. The payment form (Apple Pay, mada, Visa, Mastercard) opens on «متابعة إلى الدفع», and the
 * number is saved only then (2026-12-24, funnel C5: it used to start by itself 0.35 s after a valid number, so a typo became a
 * stranger's lead). A per-lead link still opens by itself: its number comes from the server. Paid is decided on the server.
 * Phase H (2026-12-10): no consent checkbox. One small-print line under the pay area (PayTerms) says paying = agreeing to the
 * terms + policies, no refunds, and (monthly) the automatic monthly renewal. Monthly packages always save the card (server side).
 * P5 redesign (2026-12-13): light flat page (co.css, built to docs/checkout/REFERENCES.md): summary on the start side, payment on the
 * end side, collapsible «تفاصيل الطلب» bar on mobile, invite code row (attribution only; sent to the server as invite_code).
 * 2026-12-10 top tiers (elite, full-fluency): a one-time tier (server flag prices[slug].one_time) has no renewal consent and never
 * saves the card; a tier with prices[slug].transfer also offers «تحويل بنكي» (bank details from the config → receipt upload →
 * pending until an admin confirms). Seats 0 (or `start` → sold_out) → «المقعد محجوز» + the priority form.
 * Backend down (2026-12-17, Supabase paused): the config call gives up after 6 s → the official price from the /prices
 * constants (src/content/prices.js) + one primary «سجّل اهتمامك» button. No phone field, no card form, no payment
 * marks in that state. One quiet retry in the background; if it answers, the normal checkout appears by itself. Every page
 * load tries the server first, so the normal flow comes back on its own when the backend is restored (no deploy).
 * Self-study programs (2026-12-24, meta.program: step, ielts): one payment, no invite code, no seat line, `start` carries program:true.
 * No price in a config that answered = the sale is off, and the page says so. After paying: ../programs/AfterPay.jsx.
 */
const ERR = {
  bad_phone: 'رقم الجوال لازم يكون سعودي، مثل 0501234567.',
  too_many: 'كثرت المحاولات، تقدر تجرب بعد دقائق.',
  already_paid: 'هذا الرقم دافع لهذه الباقة قبل. تقدر تسجّل اهتمامك ونتواصل معك وننهيها لك.',
  card_unavailable: 'الدفع بالبطاقة غير متاح الحين. تقدر تسجّل اهتمامك ونتواصل معك ونرتبها لك.',
  network: 'الاتصال انقطع. تقدر تتأكد من النت وتجرب مرة ثانية.',
  bad_file: 'المطلوب صورة الإيصال أو ملف PDF، حتى 10 ميغا.',
  not_open: 'هالطلب ما عاد مفتوح. لازم تحديث الصفحة والبدء من جديد.',
  not_uploaded: 'ما اكتمل رفع الإيصال. تقدر تعيد المحاولة.',
  upload_unavailable: 'ما قدرنا نجهّز رفع الإيصال. تقدر تعيد المحاولة بعد شوي أو تسجّل اهتمامك ونتواصل معك.',
  offer_expired: 'هالرابط انتهى. تقدر تسجّل اهتمامك ونرسل لك رابط جديد.',
  offer_closed: 'هالرابط ما عاد يشتغل. تقدر تسجّل اهتمامك ونرسل لك رابط جديد.',
  offer_changed: 'هالرابط يحتاج تحديث. تقدر تسجّل اهتمامك ونرسل لك رابط جديد.',
  offer_not_found: 'هالرابط غير صحيح. تقدر تسجّل اهتمامك ونرسل لك رابط جديد.',
  not_found: 'هالرابط غير صحيح. تقدر تسجّل اهتمامك ونرسل لك رابط جديد.',
};
const PROG_PAID = 'وصلتنا دفعة لهذا البرنامج من نفس الرقم قبل شوي. لو تسكّرت الصفحة قبل ما تكتمل بياناتك، راسلنا على hi@fluentia.academy ونفتح لك البرنامج.';
// WA-LINK (2026-12-10): a per-lead link made by our team, /checkout/<pkg>?o=<token> or /checkout/pay?o=<token> for an agreed
// monthly amount. The token is the only thing the page sends: name, phone, package and price come from the server.
const OFFER_RE = /^[0-9a-f]{32,128}$/;
const CUSTOM_META = { kind: 'group', label: 'اشتراكك الشهري في طلاقة', lines: ['المبلغ الشهري اللي اتفقنا عليه معك.', 'نفس المبلغ كل شهر، وتوقفه متى ما بغيت.'] };
function payFail(pkg, reason_code) {
  try { track('checkout_fail', { package: pkg, reason_code }); } catch { /* analytics only */ }
}
/** Listens only: a card form that passed its own checks disables its pay button while it sends; Apple Pay has its own button. */
function watchPay(el, onSubmit, onError) {
  let timers = [];
  let sent = 0;
  const submit = () => { if (Date.now() - sent > 3000) { sent = Date.now(); onSubmit(); } };
  const onForm = () => {
    timers.forEach(clearTimeout);
    let done = false;
    let failed = false;
    timers = [30, 120, 400, 1500, 4000].map((ms) => setTimeout(() => {
      const b = el.querySelector('button[type="submit"]');
      if (!b) return;
      const error = /(^|\s)bg-error(\s|$)/.test(b.className);
      if (!done && (b.disabled || error)) { done = true; submit(); }
      if (!failed && error) { failed = true; onError(); }
    }, ms));
  };
  const onClick = (e) => { if (e.target.closest && e.target.closest('apple-pay-button, [class*="apple-pay"]')) submit(); };
  el.addEventListener('submit', onForm, true);
  el.addEventListener('click', onClick, true);
  return () => { timers.forEach(clearTimeout); el.removeEventListener('submit', onForm, true); el.removeEventListener('click', onClick, true); };
}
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
  const body = v.failed ? 'تقدر تتأكد من النت وتحدّث الصفحة، أو تسجّل اهتمامك ونتواصل معك.'
    : paid ? 'وصلتنا دفعتك، شكراً لك. إذا عندك أي سؤال تقدر تسجّل اهتمامك ونتواصل معك.'
      : 'تقدر تسجّل اهتمامك ونرسل لك رابط جديد.';
  const regProps = checkoutRegisterProps('unsure', paid ? 'checkout_link_paid' : 'checkout_link_new');
  return (
    <div className="ja co" dir="rtl" lang="ar" data-route-chunk="CheckoutPage">
      <Helmet>
        <title>رابط الدفع | أكاديمية طلاقة</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <CoHeader />
      <main className="co-main co-main--narrow" id="main">
        <section className="co-notice" aria-labelledby="co-h1">
          <h1 className="co-notice-h" id="co-h1">{title}</h1>
          <p className="co-notice-p">{body}</p>
          {v.failed ? (
            <>
              <a className="co-btn co-btn--primary" {...regProps}>سجّل اهتمامك</a>
              <button type="button" className="co-link" onClick={() => window.location.reload()}>تحديث الصفحة</button>
            </>
          ) : <a className="co-btn" {...regProps}>سجّل اهتمامك</a>}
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

const Check = () => (
  <svg className="co-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
const Lock = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);

function CheckoutScreen({ slug, meta, testKey, testPrice, offer }) {
  const [cfg, setCfg] = useState(() => cachedCheckoutConfig());
  // { text: what stands in the input, iso: the chosen country, ok, value: what we send (05… or +…) }
  const [phone, setPhone] = useState(() => { const v = (offer && offer.phone) || ''; return { ...readPhone(v), text: v }; });
  const [touched, setTouched] = useState(false); // false | true (left the field) | 'press' (asked to go on)
  const [go, setGo] = useState(''); // the number the person confirmed with the button
  const [hp, setHp] = useState('');
  const [co, setCo] = useState(null); // the started checkout (server answer)
  const [method, setMethod] = useState('card'); // card | transfer (transfer only for a tier the server allows)
  const [gone, setGone] = useState(false); // start answered sold_out
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sumOpen, setSumOpen] = useState(false); // mobile «تفاصيل الطلب» bar, closed by default
  const [failed, setFailed] = useState(false);
  const [live, setLive] = useState(false); // React owns the page: before that a press would send the form the browser's way and reload it empty
  const [why, setWhy] = useState(''); // the bank's reason, brought back by the welcome page
  const holder = useRef(null);
  const phoneRef = useRef(null); // the field itself (PhoneField → phone-field.js)
  const typed = useRef(phone);
  const startedFor = useRef('');
  const initFired = useRef(false);
  const inv = useInviteCode();

  // After mount, because these pages are prerendered and the first render must match the HTML: a declined card and its reason, then the
  // number, which is what was typed before React was ready, or the one from the last try (a declined card, the back button).
  useEffect(() => {
    const was = lastTry('checkout');
    setLive(true);
    if (new URLSearchParams(window.location.search).get('failed') === '1') { setFailed(true); setWhy(was.why || ''); }
    const field = phoneRef.current;
    if (offer || !was.phone || typed.current.text) return;
    if (field) field.setValue(was.phone); // a «+…» number brings its country back
    else setPhone({ ...readPhone(was.phone), text: was.phone });
  }, [offer]);

  // Config: 6 s, then the fallback (cfg false) and ONE quiet retry; a late answer brings the normal checkout back by itself.
  useEffect(() => {
    let off = false;
    let t = 0;
    fetchCheckoutConfig().then((c) => {
      if (off) return;
      if (c) { setCfg(c); return; }
      setCfg(false);
      t = setTimeout(() => {
        fetchCheckoutConfig({ timeout: 15000 }).then((c2) => { if (!off && c2) setCfg(c2); });
      }, 3000);
    });
    return () => { off = true; clearTimeout(t); };
  }, []);

  const price = testKey ? testPrice : offer ? { gross_halalas: offer.gross_halalas, label_ar: offer.custom ? meta.label : offer.label_ar } : (cfg && cfg.prices && cfg.prices[slug]);
  const gross = price ? price.gross_halalas : null;
  const seat = !offer && cfg && cfg.scarcity && cfg.scarcity[slug];
  const label = (price && price.label_ar) || meta.label;
  const oneTime = !testKey && !offer && isOneTime(slug, price);
  const canTransfer = !testKey && !offer && !!(price && price.transfer);
  const prog = !testKey && !offer && !!meta.program;
  const closed = prog && !!cfg && !price; // the server answered and this program is not on sale
  const bank = (cfg && cfg.bank) || null;
  const top = !testKey && !offer && !!((price && price.top) || meta.top);
  const sold = !testKey && !offer && (gone || soldOut(slug, cfg));
  // backend unreachable: official static price + «سجّل اهتمامك», never a dead end (the test page has no fallback)
  const down = cfg === false && !testKey;
  const staticSar = down && gross == null ? staticPriceSar(slug) : null;
  const regBuy = useMemo(() => checkoutRegisterProps(slug, 'checkout_fallback'), [slug]);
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

  // A program paid for in a tab that closed: back to the step that is left (the server says whether there is one).
  useEffect(() => { if (prog) unfinishedOrder(slug).then((to) => { if (to) window.location.replace(to); }); }, [prog, slug]);

  // InitiateCheckout once per page open, as soon as the server price is known.
  useEffect(() => {
    if (initFired.current || gross == null) return;
    initFired.current = true;
    fireTikTokInitiateCheckout({ contentId: `fluentia_${slug}`, contentName: label, value: gross / 100, eventId: `dc_init_${slug}_${Date.now().toString(36)}` });
    // GA4 begin_checkout: same moment as TikTok InitiateCheckout (pay screen opened, server price known). `entry` = the ?src= the
    // button carried (pricing / prices / pricing_picker ...), so GA4 can tell `/` from `/prices`; hero_variant comes from track().
    try {
      const entry = (new URLSearchParams(window.location.search).get('src') || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
      track('begin_checkout', { currency: 'SAR', value: gross / 100, package: slug, package_name: label, items: [{ item_id: slug, item_name: label, price: gross / 100, quantity: 1 }], ...(entry ? { entry } : {}) });
    } catch { /* analytics only */ }
  }, [gross, slug, label]);

  const phoneOk = phone.ok ? phone.value : null;
  // a new number or another country: what was said about the last one no longer counts (the field also reports on «change»)
  const onPhone = (s) => {
    const same = s.text === typed.current.text && s.iso === typed.current.iso;
    typed.current = s;
    setPhone(s);
    if (!same) { setErr(''); setGo(''); }
  };
  // the stored invite code is checked first (a moment), so the very first start already carries it
  // a per-lead link sends no number (and shows none for a number from abroad): the server has it
  const ready = (!!offer || !!phoneOk) && gross != null && !!cfg && cfg.ready !== false && !sold && !inv.busy;

  // one-time tier: never save the card (the server says so too: start → save_card:false)
  const keepCard = !oneTime && !(co && co.save_card === false);

  const code = prog ? null : inv.applied;
  const start = useCallback(async (ph) => {
    setBusy(true); setErr('');
    keepTry('checkout', { ...(offer ? {} : { phone: ph }), why: '' });
    // a new try: «ما انسحب منك أي مبلغ» was about the last one, and must not come back with a reload or the back button
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.has('failed')) { u.searchParams.delete('failed'); window.history.replaceState(window.history.state, '', u.pathname + u.search); }
    } catch { /* fine */ }
    const invite = code ? { invite_code: code } : {};
    const r = offer
      ? await checkoutCall({ action: 'start', offer: offer.o, hp, ...invite, src: checkoutSrc({ page: `checkout_offer_${slug}` }), ...checkoutTouch() })
      : await checkoutCall({ action: 'start', package: slug, phone: ph, ...(prog ? { program: true } : {}), consent: !oneTime, hp, ...invite, src: checkoutSrc({ page: `checkout_${slug}` }), ...checkoutTouch(), ...(testKey ? { test_key: testKey } : {}) });
    setBusy(false);
    if (r && r.error === 'sold_out') { setGone(true); payFail(slug, 'sold_out'); return; }
    if (prog && r && r.error === 'already_paid') { const to = await unfinishedOrder(slug); if (to) { window.location.replace(to); return; } }
    if (!r || !r.ok) { payFail(slug, r && ERR[r.error] ? r.error : 'server'); setErr((r && r.error === 'bad_phone' && readPhone(ph).iso !== HOME && ERR_INTL) || (prog && r && r.error === 'already_paid' && PROG_PAID) || ERR[r && r.error] || 'ما قدرنا نبدأ الدفع. تقدر تعيد المحاولة أو تسجّل اهتمامك ونتواصل معك.'); return; }
    if (prog) rememberOrder(slug, r.ref);
    setCo(r);
  }, [slug, hp, testKey, oneTime, offer, code, prog]);

  // The invite code changed (applied / removed) after the payment form opened: the checkout record carries the code, so start again.
  useEffect(() => { setCo(null); startedFor.current = ''; }, [code]);

  // The payment form opens once the number is confirmed with the button (a per-lead link: by itself).
  useEffect(() => {
    if (!ready || co || busy || err) return undefined;
    if (!offer && go !== phoneOk) return undefined;
    const key = offer ? offer.o : phoneOk;
    if (startedFor.current === key) return undefined;
    const t = setTimeout(() => { startedFor.current = key; start(phoneOk); }, offer ? 350 : 0);
    return () => clearTimeout(t);
  }, [ready, phoneOk, co, busy, err, start, offer, go]);
  const proceed = () => {
    if (co || busy || offer) return;
    if (!phoneOk) { setTouched('press'); if (phoneRef.current) phoneRef.current.input.focus(); return; }
    startedFor.current = ''; setErr(''); setGo(phoneOk);
  };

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
    }).catch(() => { if (cancelled) return; payFail(slug, 'form_load'); setErr('تعذّر تحميل نموذج الدفع. تقدر تتأكد من اتصالك وتحدّث الصفحة.'); });
    return () => { cancelled = true; el.innerHTML = ''; };
  }, [co, slug, label, testKey, method, keepCard, offer]);

  // checkout_submit / checkout_fail: watched from outside the card form. The Moyasar config and its flow are not touched.
  const failSent = useRef(false);
  useEffect(() => { if (failed && !failSent.current) { failSent.current = true; payFail(slug, 'payment_failed'); } }, [failed, slug]);
  useEffect(() => {
    const el = holder.current;
    if (!co || method !== 'card' || !el) return undefined;
    return watchPay(el, () => {
      try {
        track('checkout_submit', { package: slug, value: co.amount_halalas / 100, currency: 'SAR' });
        fireTikTokStandard('AddPaymentInfo', { content_id: `fluentia_${slug}`, content_name: label, value: co.amount_halalas / 100, currency: 'SAR', fluentia_event: 'checkout_submit' });
      } catch { /* analytics only */ }
    }, () => payFail(slug, 'payment_failed'));
  }, [co, method, slug, label]);

  const edit = () => { setCo(null); setGo(''); startedFor.current = ''; setErr(''); setFailed(false); setMethod('card'); };
  const retry = () => { setFailed(false); setErr(''); startedFor.current = ''; setCo(null); };
  // after a declined card: straight to the card form with the same number (a per-lead link has its form open already)
  const again = () => { setFailed(false); if (!co) proceed(); };

  const regHelp = useMemo(() => checkoutRegisterProps(slug, 'checkout_help'), [slug]);
  const locked = !!co || busy || !!offer;
  const waitText = err ? 'لازم تصحيح الخطأ أولاً.' : 'لحظات…';
  const askGo = !offer && !err && !(phoneOk && go === phoneOk) && !(cfg && cfg.ready === false);
  const shown = gross != null ? sarFromHalalas(gross) : staticSar != null ? fmtSar(staticSar) : ''; // price on screen
  const total = shown ? `${shown} ر.س` : '';
  const phoneBad = (touched === 'press' || (touched && phone.text.trim() !== '')) && !phoneOk && !offer;
  const badPhone = phone.iso === HOME ? ERR.bad_phone : ERR_INTL;
  const unit = testKey ? 'ر.س / شهرياً' : priceUnit(slug, price);

  return (
    <div className={`ja co${top ? ' co--top' : ''}${prog ? ' co--prog' : ''}`} dir="rtl" lang="ar" data-route-chunk="CheckoutPage">
      {slug === 'test' || top || offer || prog ? (
        // the hidden test page, and the top tiers and programs (their link preview lives on their own page, not on the checkout)
        <Helmet>
          <title>{offer ? 'رابط الدفع | أكاديمية طلاقة' : prog ? `${label} | أكاديمية طلاقة` : `احجز مقعدك في ${label} | أكاديمية طلاقة`}</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
      ) : (
        // Same tags the prerendered HTML carries (src/content/seo.js), so hydration adopts them.
        <Seo path={`/checkout/${slug}`} />
      )}
      <CoHeader to={meta.page} />

      <main className="co-main" id="main">
        <div className="co-grid">
          <aside className={`co-sum${top ? ' co-sum--dark' : ''}`} aria-label="ملخص الطلب">
            <p className="co-kicker">{sold ? 'المقعد محجوز' : offer ? (hello ? `أهلاً ${hello}، هذا رابط الدفع الخاص فيك` : 'رابط الدفع الخاص فيك') : prog ? 'برنامج دراسة ذاتية' : (slug === 'private' || slug === 'intensive') ? 'ابدأ الحين' : 'احجز مقعدك'}</p>
            <h1 className="co-h1" id="co-h1">{label}</h1>

            <div className={`co-price${shown ? ' co-price--ok' : ''}`} aria-live="polite">
              {shown ? (
                <>
                  <span className="co-price-n" dir="ltr" data-testid="dc-price">{shown}</span>
                  <span className="co-price-u">{unit}</span>
                </>
              ) : down || closed ? null : (
                <span className="co-skel" aria-busy="true" aria-label="جاري تحميل السعر" />
              )}
            </div>
            {sold ? <p className="co-seat">المقعد محجوز هالفترة</p> : seat && seat.show && seat.text_ar ? <p className="co-seat" data-seats-view={slug} data-seats-left={seat.seats}>{seat.text_ar}</p> : !testKey && !offer && meta.kind === 'group' ? <p className="co-seat" aria-hidden="true">{"\u00a0"}</p> : null}

            <button type="button" className="co-bar" aria-expanded={sumOpen} aria-controls="co-det" onClick={() => setSumOpen((v) => !v)}>
              <span className="co-bar-l">
                <span>تفاصيل الطلب</span>
                <svg className="co-bar-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" /></svg>
              </span>
              <span className="co-bar-t">{shown ? <><span dir="ltr">{shown}</span> {unit}</> : null}</span>
            </button>

            <div className={`co-det${sumOpen ? ' is-open' : ''}`} id="co-det">
              <ul className="co-lines">
                {meta.lines.map((l) => <li key={l}><Check /><span>{l}</span></li>)}
                {prog && price && price.access_days ? <li><Check /><span>{`مدة الوصول ${daysAr(price.access_days)}، تبدأ من يوم فتح البرنامج لك`}</span></li> : null}
                {saving > 0 && <li><Check /><span>{`تدفع مرة وحدة وتوفر ${sarFromHalalas(saving)} ريال مقارنة ب${compareLabel || 'النخبة'} ${Number(price.months)} شهور`}</span></li>}
              </ul>
              {!testKey && !prog && <InviteRow inv={inv} />}
              {!closed && <div className="co-total">
                <span className="co-total-l">الإجمالي اليوم</span>
                <span className="co-total-n" dir="rtl">{total}</span>
              </div>}
              <p className="co-trust">{oneTime
                ? 'دفعة وحدة للبرنامج كامل · بدون تجديد تلقائي'
                : top ? 'اشتراك شهري بدون التزام · د. علي يتابعك بنفسه'
                  : 'اشتراك شهري، وتقدر تلغيه متى ما بغيت'}</p>
            </div>
          </aside>

          <section className="co-pay" aria-label="الدفع">
            {sold ? (
              <PriorityForm slug={slug} label={label} src={`checkout_${slug}_soldout`} />
            ) : closed ? (
              <div data-testid="dc-closed">
                <h2 className="co-soon-h">الاشتراك يفتح قريب</h2>
                <p className="co-soon-p">الاسم مع الإيميل أو الجوال، ونتواصل معك أول ما يفتح.</p>
                <InterestForm program={slug} name={label} from={`checkout_${slug}`} />
                {meta.page && <a className="co-soon-a" href={meta.page}>تفاصيل البرنامج، مع أسئلة ودرس للتجربة</a>}
              </div>
            ) : down ? (
              <div className="co-down" data-testid="dc-down">
                <p className="co-down-p">{prog ? 'الدفع من الصفحة متوقف مؤقتاً. تقدر ترجع بعد شوي، أو تسجّل اهتمامك ونتواصل معك.' : 'الدفع من الصفحة متوقف مؤقتاً. سجّل اهتمامك ونتواصل معك خلال 24 ساعة ونرسل لك رابط الدفع.'}</p>
                <a className="co-btn co-btn--primary" {...regBuy}
                  onClick={() => { try { track('checkout_register_fallback', { package: slug }); } catch { /* analytics only */ } }}>
                  سجّل اهتمامك
                </a>
              </div>
            ) : (
              <>
                {failed && (
                  <div className="co-alert" role="alert">
                    <p className="co-alert-h">ما تمت عملية الدفع</p>
                    <p className="co-alert-p">{why ? `${why} ` : ''}ما انسحب منك أي مبلغ. تقدر تعيد المحاولة أو تستخدم بطاقة ثانية{canTransfer ? '، أو تختار التحويل البنكي' : ''}.</p>
                    <button type="button" className="co-btn co-btn--small" onClick={again}>إعادة المحاولة</button>
                  </div>
                )}

                {/* the card form is a second form inside this one and its submit bubbles here: only our own counts */}
                <form className="co-form" onSubmit={(e) => { e.preventDefault(); if (e.target === e.currentTarget) proceed(); }} noValidate>
                  {/* a per-lead link to a number from abroad carries no number: nothing to show */}
                  {!(offer && !offer.phone) && (
                    <>
                      <label className="co-label" htmlFor="dc-phone">رقم الجوال</label>
                      <div className="co-phone-row">
                        <PhoneField
                          id="dc-phone" className="dc-pf" strayPlus apiRef={phoneRef} value={phone.ok ? phone.value : phone.text} iso={phone.iso}
                          onChange={onPhone} onBlur={() => setTouched((t) => t || true)}
                          readOnly={locked} invalid={!!((err && !phoneOk) || phoneBad)} describedBy="dc-phone-note"
                        />
                        {co && !offer && <button type="button" className="co-link" onClick={edit}>تعديل</button>}
                      </div>
                      {phoneBad
                        ? <p className="co-err" id="dc-phone-note" role="alert">{badPhone}</p>
                        : <p className="co-note" id="dc-phone-note">{offer ? 'رقمك اللي نتواصل معك عليه.' : prog ? 'نتواصل معك عليه لو احتاجت دفعتك شي.' : 'عليه نوصلك ونرسل لك تفاصيل مقعدك.'}</p>}
                    </>
                  )}

                  <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)}
                    style={{ position: 'absolute', insetInlineStart: '-9999px', width: 1, height: 1, opacity: 0 }} />

                  {err && (
                    <div className="co-alert" role="alert">
                      <p className="co-alert-p">{err}</p>
                      {phoneOk && <button type="button" className="co-btn co-btn--small" onClick={retry}>إعادة المحاولة</button>}
                      {!offer && <a className="co-help" {...regBuy}>أو سجّل اهتمامك ونتواصل معك</a>}
                    </div>
                  )}
                  {cfg && cfg.ready === false && !err && <p className="co-err" role="alert">{ERR.card_unavailable}</p>}

                  {co && canTransfer && (
                    <div className="co-methods" role="radiogroup" aria-label="طريقة الدفع">
                      <button type="button" role="radio" aria-checked={method === 'card'} className="co-method" onClick={() => { setMethod('card'); setErr(''); }}>مدى أو Apple Pay أو بطاقة</button>
                      <button type="button" role="radio" aria-checked={method === 'transfer'} className="co-method" onClick={() => { setMethod('transfer'); setErr(''); }}>تحويل بنكي</button>
                    </div>
                  )}

                  {prog && <p className="co-self">دراسة ذاتية: بدون مدرب، وبدون حصص مباشرة، وبدون تصحيح بشري.</p>}
                  <div className="co-payarea" aria-live="polite">
                    {co && method === 'transfer' ? (
                      <TransferPanel co={co} bank={bank} gross={gross} label={label} />
                    ) : co ? (
                      <div ref={holder} className="co-moy" dir="ltr" lang="ar" data-testid="moyasar-holder"
                        style={{ '--co-pay': `"ادفع ${sarFromHalalas(co.amount_halalas)} ر.س"`, '--co-paying': '"جاري الدفع…"', '--co-payfail': '"ما تمت العملية"' }} />
                    ) : busy ? (
                      <p className="co-wait">نجهّز الدفع…</p>
                    ) : askGo ? (
                      <button type={live ? 'submit' : 'button'} className="co-btn co-btn--primary co-go" data-cta="checkout_continue">متابعة إلى الدفع</button>
                    ) : (
                      <p className="co-wait">{waitText}</p>
                    )}
                  </div>
                  {/* under the button, not above it: above, the button falls behind the cookie bar on a phone */}
                  <AfterPay kind={testKey || prog ? '' : top ? 'top' : slug === 'pay' ? '' : meta.kind} monthly={!oneTime && !top} />
                  <PayTerms monthly={!oneTime} />
                  {prog && <NextSteps program={slug} />}
                  {canTransfer && !co && <p className="co-note co-center">تقدر تدفع بالبطاقة أو بتحويل بنكي.</p>}
                </form>

                <div className="co-assure">
                  <ul className="co-marks" aria-label="طرق الدفع">
                    <li>mada</li><li>Visa</li><li>Mastercard</li><li>Apple Pay</li>
                  </ul>
                  <p className="co-secure"><Lock /><span>بيانات بطاقتك ما تمر علينا</span></p>
                  <AskUs />
                  <a className="co-help" {...regHelp}>تحتاج مساعدة؟ سجّل اهتمامك</a>
                </div>
              </>
            )}
          </section>
        </div>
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
    if (!RECEIPT_MIME.test((f.type || '').toLowerCase())) { setErr('المطلوب صورة الإيصال أو ملف PDF.'); return; }
    if (f.size > RECEIPT_MAX) { setErr('الملف أكبر من 10 ميغا. لقطة الشاشة تكفي.'); return; }
    setFile(f);
  };
  const send = async () => {
    if (!file || busy) { if (!file) setErr('لازم ترفع صورة إيصال التحويل.'); return; }
    setBusy(true); setErr('');
    try {
      const mime = (file.type || '').toLowerCase();
      const u = await checkoutCall({ action: 'transfer_url', checkout_id: co.checkout_id, mime, size: file.size });
      if (!u || !u.ok || !u.upload_url) { setErr(ERR[u && u.error] || ERR.upload_unavailable); return; }
      const ok = await putSigned(u.upload_url, file, mime);
      if (!ok) { setErr('ما اكتمل رفع الملف. تقدر تتأكد من الاتصال وتعيد المحاولة.'); return; }
      const d = await checkoutCall({ action: 'transfer_done', checkout_id: co.checkout_id, path: u.path });
      if (!d || !d.ok) { setErr(ERR[d && d.error] || 'رفعنا الإيصال لكن ما تأكد الاستلام. تقدر تسجّل اهتمامك ونرتبها معك.'); return; }
      setSent(true);
    } finally {
      setBusy(false);
    }
  };
  if (sent) {
    return (
      <div className="co-sent" role="status">
        <p className="co-sent-h"><Check /> وصلنا الإيصال</p>
        <p className="co-sent-p">بنتأكد من وصول التحويل ونتواصل معك شخصياً خلال 24 ساعة. د. علي بيتواصل معك بنفسه عشان نبني خطتك.</p>
        <p className="co-note">مقعدك في {label} محجوز لك لين نأكد التحويل.</p>
      </div>
    );
  }
  const bk = bank || {};
  return (
    <div className="co-xfer">
      <p className="co-label">تحويل المبلغ على هذا الحساب، وبعده رفع الإيصال</p>
      {(bk.iban || bk.account_name) ? (
        <div className="ja-bank">
          {bk.account_name && <CopyRow label="اسم الحساب" value={bk.account_name} ltr={false} />}
          {bk.bank_name && <CopyRow label="البنك" value={bk.bank_name} ltr={false} />}
          {bk.iban && <CopyRow label="الآيبان" value={bk.iban} />}
          {gross != null && <CopyRow label="المبلغ (ريال)" value={String(gross / 100)} />}
        </div>
      ) : (
        <p className="co-note">بيانات التحويل ما وصلت. تقدر تحدّث الصفحة، أو تسجّل اهتمامك ونرسلها لك.</p>
      )}
      {bk.note_ar ? <p className="co-note">{bk.note_ar}</p> : null}
      <label className={`jm-file co-file${file ? ' is-set' : ''}`}>
        <input type="file" accept="image/*,application/pdf" className="ja-sr" onChange={(e) => pick(e.target.files && e.target.files[0])} disabled={busy} />
        <span>{file ? file.name : 'صورة الإيصال أو PDF'}</span>
        <span className="jm-file-btn">{file ? 'تغيير' : 'اختيار'}</span>
      </label>
      <p className="co-note">صورة أو PDF، حتى 10 ميغا. لقطة شاشة من تطبيق البنك تكفي.</p>
      {err && <p className="co-err" role="alert">{err}</p>}
      <button type="button" className="co-btn co-btn--primary" disabled={busy} onClick={send}>{busy ? 'نرسل الإيصال…' : 'أرسل الإيصال'}</button>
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
