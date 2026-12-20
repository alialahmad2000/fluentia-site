import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { getStoredRef, getVisitorId } from './utils/affiliateTracking';
import { buildWhatsAppUrl, WA_MESSAGES } from './lib/whatsapp';
import { fireTikTokLeadEvents, fireTikTokViewContent } from './lib/tiktokPixel';
import { trackOpenAILead, trackOpenAIPageView } from './lib/openaiPixel';
import CookieBanner from './components/CookieBanner';
import BuyButton from './pages/checkout/BuyButton';

import { getSource } from './utils/tracking';
import { experimentParams } from './lib/experiment';
const PartnersLanding = lazy(() => import('./pages/partners/PartnersLanding'));
const PartnersSubmitted = lazy(() => import('./pages/partners/PartnersSubmitted'));
const PartnersTerms = lazy(() => import('./pages/partners/PartnersTerms'));
const StartPage = lazy(() => import('./pages/StartPage'));
const AdvisorChat = lazy(() => import('./pages/start/AdvisorChat'));
const JoinPage = lazy(() => import('./pages/join/JoinPage'));
const JoinApply = lazy(() => import('./pages/apply/JoinApply.legacy'));
const CheckoutPage = lazy(() => import('./pages/checkout/CheckoutPage'));
const WelcomePage = lazy(() => import('./pages/checkout/WelcomePage'));
const MeetingPayRoute = lazy(() => import('./pages/apply/MeetingPayRoute'));
const CareersPage = lazy(() => import('./pages/careers/CareersPage'));
const CareersPledgePage = lazy(() => import('./pages/careers/CareersPledgePage'));
const CareersInvitePage = lazy(() => import('./pages/careers/CareersInvitePage'));
const MeetingConfirmPage = lazy(() => import('./pages/meeting/MeetingConfirmPage'));
const RequestReceivedPage = lazy(() => import('./pages/meeting/RequestReceivedPage'));
const MeetingExplainer = lazy(() => import('./pages/meeting/MeetingExplainer'));
const WavesPage = lazy(() => import('./pages/sprint/WavesPage'));
const ExecutivePage = lazy(() => import('./pages/executive/ExecutivePage'));
const InvitePage = lazy(() => import('./pages/invite/InvitePage'));
const PrivatePage = lazy(() => import('./pages/private/PrivatePage'));
const ElitePage = lazy(() => import('./pages/elite/ElitePage'));
const StoriesPage = lazy(() => import('./pages/stories/StoriesPage'));
const JournalIndex = lazy(() => import('./pages/journal/JournalIndex'));
const JournalArticle = lazy(() => import('./pages/journal/JournalArticle'));
const HomePreviewChooser = lazy(() => import('./pages/landing-preview/Chooser'));
const CinemaPreview = lazy(() => import('./pages/cinema-preview/CinemaPreview'));
const HomePreviewA = lazy(() => import('./pages/landing-preview/a/PreviewA'));
const HomePreviewB = lazy(() => import('./pages/landing-preview/b/PreviewB'));
const HomePreviewC = lazy(() => import('./pages/landing-preview/c/PreviewC'));
const NextLanding = lazy(() => import('./pages/next/NextLanding'));
const PreviewLight = lazy(() => import('./pages/preview-light/PreviewLight'));
const HomeDark = lazy(() => import('./pages/next/HomeDark.legacy'));
const AscentLanding = lazy(() => import('./pages/ascent/AscentLanding'));
const JourneyLanding = lazy(() => import('./pages/journey/JourneyLanding'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
// inner-light (docs/inner-light): the light inner-page system. A converted route gets the light fallback below
// and is listed in src/inner-light/routes.js. /il-gallery = the component gallery (noindex, unlinked; P10 removes it).
const InnerLightGallery = lazy(() => import('./inner-light/Gallery'));
const LightFallback = <div style={{minHeight:'100vh',background:'#FAF8F4'}} />;
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
import LegalFooter from './components/LegalFooter';
import { PRICES, fmt } from './content/prices.js';
const SubscriptionPolicy = lazy(() => import('./pages/SubscriptionPolicy'));
const ComplaintsPolicy = lazy(() => import('./pages/ComplaintsPolicy'));
const WhatsAppRedirect = lazy(() => import('./pages/WhatsAppRedirect'));
const ArticlesIndex = lazy(() => import('./pages/articles/ArticlesIndex'));
const ArticlePage = lazy(() => import('./pages/articles/ArticlePage'));
const AuroraHero = lazy(() => import('./pages/aurora/AuroraHero'));
const V1Landing = lazy(() => import('./pages/v1/V1Landing'));
const V5Landing = lazy(() => import('./pages/v5/V5Landing'));
// /cine — the same landing with the 3D cinematic hero backdrop (candidate).
const LevelTestPage = lazy(() => import('./pages/level-test/LevelTestPage'));
const LevelTestV2 = lazy(() => import('./pages/level-test-v2/LevelTestV2'));
// /v2 is a superseded homepage kept reachable; it was eager-imported and put
// ~124 kB into the main chunk that every visitor to / downloads.
const LandingV2 = lazy(() => import('./pages/LandingV2'));
const NotFound = lazy(() => import('./pages/NotFound'));
const WorkEnglishHub = lazy(() => import('./pages/work/WorkEnglishHub'));
const WorkEnglishPage = lazy(() => import('./pages/work/WorkEnglishPage'));
const VerbsPage = lazy(() => import('./pages/verbs/VerbsPage'));

/* Branded chunk-loading screen for the candidate pages (pulsing real mark) */
/*
 * LAUNCH SWITCH (2026-09-27): the cinematic /next page is the homepage and the
 * TikTok /join page. Rollback is one line each — set to "classic" and push:
 *   HOME_VARIANT "classic" → / renders the V5 homepage again (it stays at /classic)
 *   JOIN_VARIANT "classic" → /join renders the v2 join page again (it stays at /join-classic)
 */
const HOME_VARIANT = "next";
/*
 * HOMEPAGE_VERSION (2026-11-14): "dawn" = the «الفجر» colour system + first screen.
 * Rollback is this one line: set "v1" and push. The page as it was before stays
 * at /home-v1 (noindex, not in the sitemap) either way.
 * HOMEPAGE_VERSION (2026-12-15, homepage swap phase 3): "light" = the approved LIGHT homepage (pages/preview-light/PreviewLight,
 * the former /preview-light) now lives at `/`. ROLLBACK = ONE LINE: set HOMEPAGE_VERSION = "dawn" and push; `/` renders the dark
 * «الفجر» page again. That page is also always reachable at /home-dark (noindex, nofollow, untracked, unlinked). The light page
 * is a wrapper over the same NextLanding, so nothing else has to move.
 * "cinema" (prepared 2026-11-24, NOT live): `/` renders the Higgsfield page that is
 * reviewed at /preview — docs/higgsfield-rebuild/SWAP.md. /join never changes.
 */
const HOMEPAGE_VERSION = "light";
const JOIN_VARIANT = "next";
/*
 * LEVEL_TEST_VERSION (2026-11-14): "v2" = the multistage level test with the
 * sun-meter result, CRM lead and lead hand-off. Rollback is this one
 * line: set "v1" and push. v1 stays at /level-test-v1 (noindex) either way.
 */
const LEVEL_TEST_VERSION = "v2";
/*
 * JOIN_VERSION / START_VERSION (2026-12-04): "apply" = «انضم لقائمة الانتظار», the
 * application (pages/apply/JoinApply, edge function join-apply) at /join, /apply
 * and /start. Rollback is one line each — set "v1" and push:
 *   JOIN_VERSION  "v1" → /join renders the TikTok campaign page again (frozen at /join-v1, noindex)
 *   START_VERSION "v1" → /start renders «مستشار طلاقة» AdvisorChat again (frozen at /start-v1, noindex)
 * /apply always renders the application.
 */
const JOIN_VERSION = "apply";
/*
 * WAITLIST_LIVE (2026-12-15, homepage swap phase 2): the waiting-list application is REMOVED from the site.
 * /join, /apply and /start (all three rendered JoinApply) 301 to /#packages with the query string kept
 * (REDIRECTS in scripts/cloudflare-routing.mjs is what answers on Cloudflare; the <Navigate> below does the same
 * for dev/preview). The component is kept as pages/apply/JoinApply.legacy.jsx. To bring the application back:
 * WAITLIST_LIVE = true here, delete the three `/join` `/apply` `/start` rules from REDIRECTS, re-add their PAGE_SEO
 * entries (seo.js WAITLIST_LEGACY_SEO) and the /join line in public/sitemap.xml.
 */
const WAITLIST_LIVE = false;
function WaitlistToPackages() {
  const { search } = useLocation();
  return <Navigate to={{ pathname: '/', search, hash: '#packages' }} replace />;
}
const START_VERSION = "apply";
const APPLY_FALLBACK = <div style={{minHeight:'100vh',background:'#060914'}} />;

const NEXT_FALLBACK = <div style={{ minHeight: '100vh', background: '#050b16' }} />;
const JOIN_CLASSIC_FALLBACK = <div style={{ minHeight: '100vh', background: '#060e1c' }} />;

/** /next was the preview URL of today's homepage: one canonical URL, query kept. */
function NextToHome() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: '/', search, hash }} replace />;
}

const VFallback = (
  <div style={{ minHeight: '100vh', background: '#04070e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <style>{`@keyframes vfb-pulse { 0%,100% { opacity: .35; transform: scale(.96); } 50% { opacity: .9; transform: scale(1); } }`}</style>
    <img src="/brand/fluentia-mark.svg" alt="" width="56" height="70" style={{ animation: 'vfb-pulse 1.6s ease-in-out infinite' }} />
  </div>
);

/* ─── UTM Source ─── shared with every other lead form (AI assistants, «دليل طلاقة», organic search) */

/* ─── WhatsApp ─── */
const buildWA = (data) => buildWhatsAppUrl(
  `السلام عليكم، أبي أعرف تفاصيل الاشتراك\n` +
  `الاسم: ${data.name || "—"}\n` +
  `العمر: ${data.age || "—"}\n` +
  `المسار: ${data.path || "—"}\n` +
  `الباقة: ${data.pkg || "—"}\n` +
  `الهدف: ${data.goal || "—"}\n` +
  (data.startDate ? `موعد البداية: ${data.startDate}\n` : "") +
  (data.ieltsTarget ? `الدرجة المستهدفة IELTS: ${data.ieltsTarget}\n` : "") +
  (data.level ? `مستوى تقريبي: ${data.level}\n` : "") +
  `المصدر: ${getSource()}`
);
const TT = "https://www.tiktok.com/@fluentia_";
const IG = "https://www.instagram.com/fluentia__";

/* ─── Static Colors (don't change with theme) ─── */
const SKY = "#38bdf8";
const SKY_L = "#7dd3fc";
const GOLD = "#fbbf24";
const NAVY = "#1a2d50";
const RED = "#ef4444";
const GREEN = "#4ade80";

/* ─── Save Lead to Supabase (with affiliate attribution) ─── */
const SUPABASE_URL = 'https://nmjexpuycmqcxuxljier.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tamV4cHV5Y21xY3h1eGxqaWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxMjU2MTgsImV4cCI6MjA4ODcwMTYxOH0.Lznjnw2Pmrr04tFjQD6hRfWp-12JlRagZaCmo59KG8A';

async function saveLead({ name, phone, email, path, pkg, goal, source }) {
  try {
    const refCode = getStoredRef();
    let affiliateId = null;
    if (refCode) {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/affiliates?ref_code=eq.${refCode}&status=eq.approved&select=id&limit=1`, {
        headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` }
      });
      const affs = await res.json();
      if (affs?.[0]?.id) affiliateId = affs[0].id;
    }
    const p = new URLSearchParams(window.location.search);
    await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON,
        Authorization: `Bearer ${SUPABASE_ANON}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        name: name || null,
        phone: phone || null,
        email: email || null,
        path: path || null,
        pkg: pkg || null,
        goal: goal || null,
        source: source || null,
        utm_source: p.get('utm_source') || null,
        utm_medium: p.get('utm_medium') || null,
        utm_campaign: p.get('utm_campaign') || null,
        ref_code: refCode || null,
        affiliate_id: affiliateId,
        first_click_at: refCode ? new Date().toISOString() : null,
        visitor_id: getVisitorId(),
      }),
    });
  } catch (e) { /* silent — don't break the form */ }
}

/* ─── Data ─── */
const reviews = [
  { n: "الجوهرة", r: "ثالث ثانوي", t: "ما كنت أتكلم ولا أقرأ والحين أقدر أتكلم وأقرأ بأقل من ١٠ دقايق!", tag: "قصة نجاح" },
  { n: "ليان", r: "جامعة الملك سعود", t: "نتعلم كل المهارات الأربع والشرح بالقرامر ماشي خطوه بخطوه والفعاليات رهيبة!", tag: "القرامر" },
  { n: "الهنوف", r: "English Level 2", t: "فرق كبير بين مستواي بالبداية واللحين! متابعة دائماً والمجموعة بسيطة.", tag: "تقدم سريع" },
  { n: "هوازن", r: "دورة IELTS", t: "الدكتور علي يتميّز بأسلوبه الراقي والمحفّز. مثال في المهنية والتمكن العلمي.", tag: "IELTS" },
  { n: "مها", r: "طالبة تمريض", t: "كتاب الـGrammar رهيب! والمصطلحات مره كويسه. بإذن الله نهكر اللغه!", tag: "القرامر" },
];
// slug = the direct-checkout package (src/pages/checkout); طلاقة has none, so it keeps only the form button.
const pkgs = [
  // ═══ القسم 1: للبداية والمرونة ═══
  { id:2, slug:"asas", section:"starter", nm:"أساس", sub:"للبداية مع الكلاسات الجماعية", pr:PRICES.asas, pop:false, prem:false, seats:5, f:[
    {t:"8 كلاسات جماعية شهرياً",sub:"ساعة - ساعتين لكل كلاس",ok:1,hl:1},{t:"وصول كامل للمنصة التعليمية",ok:1},{t:"7 طلاب كحد أقصى",ok:1},{t:"التمارين والأنشطة التفاعلية",ok:1},{t:"مجتمع طلاب داعم داخل المنصة",ok:1},{t:"تقييم شهري",ok:1},{t:"متابعة يومية مع المدرب",ok:0},{t:"حصص فردية",ok:0}
  ], cta:"ابدأ الآن", note:"بدون التزام · دفع شهري"},
  // ═══ القسم 2: للجدية والتمكّن ═══
  { id:3, section:"serious", nm:"طلاقة", sub:"نتائج حقيقية بتكلفة معقولة", pr:1100, pop:false, prem:false, seats:3, f:[
    {t:"8 كلاسات جماعية شهرياً",ok:1},{t:"7 طلاب كحد أقصى",ok:1},{t:"مواد شاملة + تمارين تفاعلية",ok:1},{t:"تقييم كل أسبوعين",sub:"ضعف التقدم",ok:1,hl:1},{t:"مدربك يصحح أخطاءك يومياً",ok:1,hl:1},{t:"دروس مسجلة ترجعلها أي وقت",ok:1,hl:1},{t:"حصة فردية شهرية مع مدربك",ok:1,hl:1},{t:"تقرير شهري — تشوف تطورك بالأرقام",ok:1,hl:1}
  ], cta:"ابدأ الآن", note:"بدون التزام · دفع شهري"},
  { id:4, slug:"tamayuz", section:"serious", nm:"تميّز", sub:"نتائج مكثفة وسريعة", pr:PRICES.tamayuz, pop:false, prem:false, seats:2, f:[
    {t:"8 كلاسات جماعية شهرياً",ok:1},{t:"7 طلاب كحد أقصى",ok:1},{t:"مواد حصرية + بنك أسئلة كامل",ok:1},{t:"تقييم أسبوعي",sub:"4× أسرع تقدماً",ok:1,hl:1},{t:"متابعة مكثفة + ملاحظات شخصية يومياً",ok:1,hl:1},{t:"مكتبة دروس مسجلة غير محدودة",ok:1,hl:1},{t:"4 حصص فردية شهرياً",sub:"حصة كل أسبوع",ok:1,hl:1},{t:"تقرير أسبوعي + خطة تطوير شخصية",ok:1,hl:1}
  ], cta:"ابدأ الآن", note:"بدون التزام · دفع شهري"},
  { id:5, slug:"private", section:"serious", nm:"التدريب الشخصي المباشر", sub:"الأفضل إطلاقاً — VIP", pr:fmt(PRICES.fardi), priceNote:"حصتان فرديتان + جلسة ممارسة أسبوعياً", pop:false, prem:true, seats:1, f:[
    {t:"كل مميزات باقة تميّز",ok:1},{t:"حصتان فرديتان + جلسة ممارسة أسبوعياً",sub:"الجلسة مع المرشد الأكاديمي",ok:1,hl:1},{t:"مدرب شخصي مخصص لك",ok:1,hl:1},{t:"تواصل مباشر مع مدربك 24/7",ok:1,hl:1},{t:"تدريب على مقابلات العمل بالإنجليزي",ok:1,hl:1},{t:"تدريب على العروض التقديمية",ok:1,hl:1},{t:"تدريب على التحدث أمام الجمهور",ok:1,hl:1},{t:"خطة دراسية شخصية حسب هدفك",ok:1,hl:1}
  ], cta:"ابدأ الآن", note:"بدون التزام · دفع شهري"},
];
const fqs = [
  {q:"وش يصير بعد ما أسجّل بياناتي؟",a:"فريقنا يتواصل معك على واتساب — نفهم مستواك وأهدافك ووقتك، ونرشّح لك المسار والباقة المناسبة. بدون التزام."},
  {q:"متى تبدأ الدورات؟",a:"نعتمد الأشهر الميلادية — الكورسات تبدأ مع بداية كل شهر. ومع ذلك تقدر تنضم بأي وقت والمدرب يعوّضك."},
  {q:"هل أقدر أدخل IELTS مباشرة؟",a:"دورة IELTS مصممة لمن عنده أساس متين. إذا مستواك مبتدئ ننصحك تبدأ بالتأسيس أو التطوير أولاً — وبعدها تنتقل لـ IELTS بجاهزية كاملة."},
  {q:"كم عدد الطلاب بالكلاس؟",a:"حد أقصى 7 طلاب فقط. مو 20 أو 30 مثل المعاهد الثانية."},
  {q:"جربت دورات قبل وما استفدت — ليش عندكم بيختلف؟",a:"لأننا ندرس كل طالب بشكل فردي، نفهم شخصيته، ونحطه بالقروب اللي يناسبه. المدرب يتابعك يومياً. والمحتوى مصمم بعناية علمية."},
];
/* ─── Hooks ─── */
function useVis(th=0.1){const r=useRef(null);const[v,setV]=useState(false);useEffect(()=>{const e=r.current;if(!e)return;const o=new IntersectionObserver(([x])=>{if(x.isIntersecting)setV(true)},{threshold:th});o.observe(e);return()=>o.disconnect()},[th]);return[r,v]}
function Reveal({children,d=0,y=50,style={}}){const[r,v]=useVis();return React.createElement("div",{ref:r,style:{opacity:v?1:0,transform:v?"translateY(0)":`translateY(${y}px)`,transition:`all 0.8s cubic-bezier(0.16,1,0.3,1) ${d}s`,...style}},children)}
function NumUp({target,suffix=""}){const[r,v]=useVis();const[val,setVal]=useState(0);useEffect(()=>{if(!v)return;let s=0;const step=Math.max(1,Math.floor(target/40));const id=setInterval(()=>{s+=step;if(s>=target){setVal(target);clearInterval(id)}else setVal(s)},30);return()=>clearInterval(id)},[v,target]);return React.createElement("span",{ref:r},val+suffix)}


/* ─── Adaptive CEFR Placement Test ─── */
const questionBank = {
  preA1: [
    { skill: "vocab", q: "What does \"book\" mean in Arabic?", opts: [{ t: "قلم", correct: false },{ t: "كتاب", correct: true },{ t: "باب", correct: false },{ t: "كرسي", correct: false }] },
    { skill: "vocab", q: "Choose the color:", opts: [{ t: "Table", correct: false },{ t: "Blue", correct: true },{ t: "Run", correct: false },{ t: "Big", correct: false }] },
    { skill: "grammar", q: "I ___ a student.", opts: [{ t: "are", correct: false },{ t: "is", correct: false },{ t: "am", correct: true },{ t: "be", correct: false }] },
  ],
  A1: [
    { skill: "grammar", q: "She ___ to school every day.", opts: [{ t: "go", correct: false },{ t: "goes", correct: true },{ t: "going", correct: false },{ t: "gone", correct: false }] },
    { skill: "grammar", q: "They ___ from Saudi Arabia.", opts: [{ t: "is", correct: false },{ t: "am", correct: false },{ t: "are", correct: true },{ t: "be", correct: false }] },
    { skill: "vocab", q: "What's the opposite of \"hot\"?", opts: [{ t: "warm", correct: false },{ t: "cold", correct: true },{ t: "big", correct: false },{ t: "fast", correct: false }] },
    { skill: "context", q: "Someone says \"How are you?\" — what do you reply?", opts: [{ t: "I am 25 years old.", correct: false },{ t: "My name is Ali.", correct: false },{ t: "I'm fine, thanks.", correct: true },{ t: "Yes, please.", correct: false }] },
  ],
  A2: [
    { skill: "grammar", q: "Yesterday I ___ to the market with my friend.", opts: [{ t: "go", correct: false },{ t: "goes", correct: false },{ t: "went", correct: true },{ t: "going", correct: false }] },
    { skill: "grammar", q: "This car is ___ than that one.", opts: [{ t: "fast", correct: false },{ t: "faster", correct: true },{ t: "fastest", correct: false },{ t: "more fast", correct: false }] },
    { skill: "vocab", q: "\"I was exhausted after the trip\" means I was very:", opts: [{ t: "happy", correct: false },{ t: "hungry", correct: false },{ t: "tired", correct: true },{ t: "angry", correct: false }] },
    { skill: "context", q: "You're late for a meeting. What's the best thing to say?", opts: [{ t: "Hi, I late. Bye.", correct: false },{ t: "Sorry I'm late, there was traffic.", correct: true },{ t: "Traffic bad too much.", correct: false },{ t: "Late me yes sorry.", correct: false }] },
  ],
  B1: [
    { skill: "grammar", q: "I ___ lived in Riyadh for 5 years.", opts: [{ t: "am", correct: false },{ t: "was", correct: false },{ t: "have", correct: true },{ t: "did", correct: false }] },
    { skill: "grammar", q: "If it rains tomorrow, I ___ at home.", opts: [{ t: "stay", correct: false },{ t: "will stay", correct: true },{ t: "stayed", correct: false },{ t: "would stay", correct: false }] },
    { skill: "reading", q: "\"Sarah decided to postpone the meeting due to her illness.\" — Sarah:", opts: [{ t: "cancelled the meeting forever", correct: false },{ t: "moved the meeting to another time", correct: true },{ t: "went to the meeting sick", correct: false },{ t: "didn't attend because of work", correct: false }] },
    { skill: "vocab", q: "Choose the best word: \"Despite the rain, we ___ our trip.\"", opts: [{ t: "cancelled", correct: false },{ t: "enjoyed", correct: true },{ t: "forgot", correct: false },{ t: "bought", correct: false }] },
  ],
  B2: [
    { skill: "grammar", q: "The report ___ by the manager yesterday.", opts: [{ t: "was written", correct: true },{ t: "wrote", correct: false },{ t: "is writing", correct: false },{ t: "has written", correct: false }] },
    { skill: "grammar", q: "If I ___ more time, I would travel the world.", opts: [{ t: "have", correct: false },{ t: "had", correct: true },{ t: "will have", correct: false },{ t: "would have", correct: false }] },
    { skill: "reading", q: "\"The policy was implemented despite widespread opposition from the public.\" — The policy was:", opts: [{ t: "cancelled because people disagreed", correct: false },{ t: "applied even though many people disagreed", correct: true },{ t: "popular with everyone", correct: false },{ t: "discussed but not enforced", correct: false }] },
    { skill: "vocab", q: "\"She tends to procrastinate before important deadlines.\" — She usually:", opts: [{ t: "works hard early", correct: false },{ t: "delays doing things", correct: true },{ t: "forgets deadlines", correct: false },{ t: "asks for help", correct: false }] },
  ],
  C1: [
    { skill: "grammar", q: "Rarely ___ such dedication in a young employee.", opts: [{ t: "I have seen", correct: false },{ t: "have I seen", correct: true },{ t: "I saw", correct: false },{ t: "did I see", correct: false }] },
    { skill: "reading", q: "\"Had the board anticipated the market downturn, they would have diversified their portfolio.\" — This means:", opts: [{ t: "The board predicted the downturn and diversified", correct: false },{ t: "The board failed to predict the downturn and didn't diversify", correct: true },{ t: "The board is currently diversifying", correct: false },{ t: "Diversification caused the downturn", correct: false }] },
    { skill: "vocab", q: "\"His argument was compelling but ultimately flawed.\" — The argument was:", opts: [{ t: "boring and wrong", correct: false },{ t: "convincing but had mistakes", correct: true },{ t: "perfect and accepted", correct: false },{ t: "rejected immediately", correct: false }] },
    { skill: "context", q: "In a formal email declining a job offer, which phrase is most appropriate?", opts: [{ t: "No thanks, I don't want it.", correct: false },{ t: "After careful consideration, I must respectfully decline.", correct: true },{ t: "I changed my mind, sorry.", correct: false },{ t: "Maybe next time, not now.", correct: false }] },
  ],
};

const CEFR_ORDER = ["preA1", "A1", "A2", "B1", "B2", "C1"];

const CEFR_TO_FLUENTIA = {
  preA1: { level: "L0", name: "ما قبل الخطوة الأولى", track: "تأسيس", cefr: "Pre-A1", altLevel: "L1", altName: "الخطوة الأولى" },
  A1:    { level: "L1", name: "الخطوة الأولى",        track: "تأسيس", cefr: "A1",     altLevel: "L2", altName: "بداية الثقة" },
  A2:    { level: "L2", name: "بداية الثقة",           track: "تأسيس", cefr: "A2",     altLevel: "L1", altName: "الخطوة الأولى" },
  B1:    { level: "L3", name: "صار يتكلم",             track: "تطوير", cefr: "B1",     altLevel: "L2", altName: "بداية الثقة" },
  B2:    { level: "L4", name: "ثقة كاملة",             track: "تطوير", cefr: "B2",     altLevel: "L3", altName: "صار يتكلم" },
  C1:    { level: "L5", name: "جاهز للعالم",           track: "تطوير متقدم", cefr: "C1", altLevel: "L4", altName: "ثقة كاملة" },
};

function pickQuestion(level, seenIds) {
  const questions = questionBank[level] || [];
  const unseen = questions.filter((_, i) => !seenIds.has(`${level}_${i}`));
  if (unseen.length === 0) return null;
  const q = unseen[Math.floor(Math.random() * unseen.length)];
  const idx = questions.indexOf(q);
  return { ...q, level, id: `${level}_${idx}` };
}

function nextLevel(history) {
  if (history.length === 0) return "A2";
  const last = history[history.length - 1];
  const lastIdx = CEFR_ORDER.indexOf(last.level);
  const climbing = history.every(h => h.correct);
  if (climbing) {
    if (lastIdx >= CEFR_ORDER.length - 1) return null;
    return CEFR_ORDER[lastIdx + 1];
  }
  const descending = history.every(h => !h.correct);
  if (descending) {
    if (lastIdx <= 0) return null;
    return CEFR_ORDER[lastIdx - 1];
  }
  const levelCounts = {};
  history.forEach(h => { levelCounts[h.level] = (levelCounts[h.level] || 0) + 1; });
  if (levelCounts[last.level] >= 2) return null;
  return last.level;
}

function calculatePlacement(history) {
  const levelStats = {};
  history.forEach(h => {
    if (!levelStats[h.level]) levelStats[h.level] = { correct: 0, total: 0 };
    levelStats[h.level].total++;
    if (h.correct) levelStats[h.level].correct++;
  });
  let finalCefr = "preA1";
  for (let i = CEFR_ORDER.length - 1; i >= 0; i--) {
    const level = CEFR_ORDER[i];
    const stats = levelStats[level];
    if (stats && stats.correct / stats.total >= 0.5) { finalCefr = level; break; }
  }
  if (!history.some(h => h.correct)) finalCefr = "preA1";
  const skills = { grammar: { c: 0, t: 0 }, vocab: { c: 0, t: 0 }, reading: { c: 0, t: 0 }, context: { c: 0, t: 0 } };
  history.forEach(h => { if (skills[h.skill]) { skills[h.skill].t++; if (h.correct) skills[h.skill].c++; } });
  const skillNames = { grammar: "القواعد", vocab: "المفردات", reading: "فهم النص", context: "السياق" };
  const strengths = [], weaknesses = [];
  Object.keys(skills).forEach(k => {
    const s = skills[k]; if (s.t === 0) return;
    const ratio = s.c / s.t;
    if (ratio >= 0.6) strengths.push(skillNames[k]);
    else if (ratio < 0.5) weaknesses.push(skillNames[k]);
  });
  return { cefr: finalCefr, fluentia: CEFR_TO_FLUENTIA[finalCefr], strengths, weaknesses, totalQuestions: history.length, correctAnswers: history.filter(h => h.correct).length };
}

/* ─── Adaptive Quiz Component ─── */
function Quiz({ onClose }) {
  const [history, setHistory] = useState([]);
  const [currentQ, setCurrentQ] = useState(() => pickQuestion("A2", new Set()));
  const [done, setDone] = useState(false);
  const [result, setResult] = useState(null);

  const seenIds = new Set(history.map(h => h.id));
  const skillLabels = { grammar: "قواعد", vocab: "مفردات", reading: "فهم نص", context: "سياق" };

  const handleAnswer = (opt) => {
    const newHistoryItem = { level: currentQ.level, skill: currentQ.skill, correct: opt.correct, id: currentQ.id };
    const newHistory = [...history, newHistoryItem];
    setHistory(newHistory);
    const maxQuestions = 10, minQuestions = 6;
    let nextLvl = nextLevel(newHistory);
    const shouldStop = newHistory.length >= maxQuestions || (newHistory.length >= minQuestions && nextLvl === null) || nextLvl === null;
    if (shouldStop) { setResult(calculatePlacement(newHistory)); setDone(true); return; }
    const newSeenIds = new Set(newHistory.map(h => h.id));
    let nextQ = pickQuestion(nextLvl, newSeenIds);
    if (!nextQ) { for (const alt of CEFR_ORDER) { nextQ = pickQuestion(alt, newSeenIds); if (nextQ) break; } }
    if (!nextQ || newHistory.length >= maxQuestions) { setResult(calculatePlacement(newHistory)); setDone(true); return; }
    setCurrentQ(nextQ);
  };

  const estimatedTotal = 8;
  const progressPct = Math.min(100, Math.round(((history.length + 1) / estimatedTotal) * 100));

  const buildResultWA = () => {
    if (!result) return "";
    const f = result.fluentia;
    const strengthsText = result.strengths.length > 0 ? result.strengths.join(" · ") : "متوازن";
    const weaknessesText = result.weaknesses.length > 0 ? result.weaknesses.join(" · ") : "—";
    const msg =
      `السلام عليكم، سويت اختبار تحديد المستوى في موقعكم\n\n` +
      `النتيجة:\n` +
      `• المستوى الأنسب: ${f.cefr} · ${f.level} (${f.name})\n` +
      `• المستوى البديل: ${f.altLevel} (${f.altName})\n` +
      `• المسار: ${f.track}\n` +
      `• نقاط القوة: ${strengthsText}\n` +
      `• يحتاج تحسين في: ${weaknessesText}\n\n` +
      `أبي أعرف تفاصيل الاشتراك`;
    return buildWhatsAppUrl(msg);
  };

  return (
    <div style={{position:"fixed",inset:0,zIndex:2000,background:"rgba(6,14,28,0.95)",backdropFilter:"blur(20px)",display:"flex",alignItems:"center",justifyContent:"center",padding:"20px"}} onClick={onClose}>
      <div style={{background:"var(--popup)",border:"1px solid rgba(56,189,248,0.15)",borderRadius:"24px",padding:"36px 28px",maxWidth:"520px",width:"100%",maxHeight:"90vh",overflowY:"auto",position:"relative"}} onClick={e=>e.stopPropagation()}>
        <button onClick={onClose} style={{position:"absolute",top:"16px",left:"16px",background:"none",border:"none",color:"var(--t3)",fontSize:"1.5rem",cursor:"pointer"}}>✕</button>

        {!done ? (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px"}}>
              <span style={{fontSize:"1rem",color:SKY,fontWeight:700}}>اختبار ذكي لتحديد مستواك</span>
              <span style={{fontSize:"0.75rem",color:"#556677"}}>سؤال {history.length + 1}</span>
            </div>
            <div style={{background:"rgba(255,255,255,0.04)",borderRadius:"100px",height:"4px",marginBottom:"10px"}}>
              <div style={{width:progressPct+"%",height:"100%",background:SKY,borderRadius:"100px",transition:"width 0.4s"}}/>
            </div>
            <div style={{fontSize:"0.75rem",color:"#556677",marginBottom:"20px",lineHeight:1.6}}>الاختبار يتكيّف مع إجاباتك — كل سؤال يعتمد على السابق لتحديد مستواك بدقة</div>
            <div style={{display:"inline-block",padding:"3px 10px",borderRadius:"100px",background:"rgba(56,189,248,0.08)",color:SKY,fontSize:"0.75rem",fontWeight:700,marginBottom:"12px"}}>{skillLabels[currentQ.skill]}</div>
            <p style={{fontSize:"1.0625rem",fontWeight:700,color:"#fff",lineHeight:1.7,marginBottom:"24px",whiteSpace:"pre-line",direction:currentQ.q.match(/[a-zA-Z]/)?"ltr":"rtl",textAlign:currentQ.q.match(/[a-zA-Z]/)?"left":"right"}}>{currentQ.q}</p>
            <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
              {currentQ.opts.map((o,i)=>(
                <button key={i} onClick={()=>handleAnswer(o)} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.06)",borderRadius:"14px",padding:"14px 18px",textAlign:o.t.match(/[a-zA-Z]/)?"left":"right",direction:o.t.match(/[a-zA-Z]/)?"ltr":"rtl",color:"#ccd",fontSize:"1rem",cursor:"pointer",transition:"all 0.3s",fontFamily:"'Tajawal',sans-serif"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(56,189,248,0.06)";e.currentTarget.style.borderColor="rgba(56,189,248,0.2)"}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.borderColor="rgba(255,255,255,0.06)"}}>{o.t}</button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:"2.625rem",marginBottom:"12px"}}>🎯</div>
            <div style={{fontSize:"1rem",color:"#889",marginBottom:"6px"}}>مستواك التقريبي</div>
            <div style={{fontSize:"2.25rem",fontWeight:900,color:SKY,marginBottom:"4px",fontFamily:"'Playfair Display',serif"}}>{result.fluentia.cefr}</div>
            <div style={{fontSize:"1rem",color:"#aab",marginBottom:"4px"}}>{result.fluentia.level} · {result.fluentia.name}</div>
            <div style={{fontSize:"0.875rem",color:"#778899",marginBottom:"20px"}}>مسار <span style={{color:GOLD,fontWeight:700}}>{result.fluentia.track}</span></div>

            <div style={{padding:"12px 16px",borderRadius:"12px",background:"rgba(148,163,184,0.06)",border:"1px solid rgba(148,163,184,0.12)",marginBottom:"16px"}}>
              <div style={{fontSize:"0.75rem",color:"#778899",marginBottom:"2px"}}>المستوى البديل (إذا المجموعة الأنسب غير متاحة)</div>
              <div style={{fontSize:"1rem",color:"#cbd5e1",fontWeight:600}}>{result.fluentia.altLevel} · {result.fluentia.altName}</div>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"20px"}}>
              <div style={{padding:"12px",borderRadius:"12px",background:"rgba(74,222,128,0.05)",border:"1px solid rgba(74,222,128,0.15)",textAlign:"right"}}>
                <div style={{fontSize:"0.75rem",color:"#4ade80",fontWeight:700,marginBottom:"4px"}}>✓ نقاط القوة</div>
                <div style={{fontSize:"0.875rem",color:"#aab",lineHeight:1.6}}>{result.strengths.length > 0 ? result.strengths.join(" · ") : "متوازن"}</div>
              </div>
              <div style={{padding:"12px",borderRadius:"12px",background:"rgba(251,191,36,0.05)",border:"1px solid rgba(251,191,36,0.15)",textAlign:"right"}}>
                <div style={{fontSize:"0.75rem",color:GOLD,fontWeight:700,marginBottom:"4px"}}>○ تحتاج تحسين</div>
                <div style={{fontSize:"0.875rem",color:"#aab",lineHeight:1.6}}>{result.weaknesses.length > 0 ? result.weaknesses.join(" · ") : "—"}</div>
              </div>
            </div>

            <div style={{padding:"14px",borderRadius:"12px",background:"rgba(56,189,248,0.04)",border:"1px solid rgba(56,189,248,0.1)",marginBottom:"20px"}}>
              <p style={{fontSize:"0.875rem",color:"#aab",lineHeight:1.8,margin:0}}>هذا تقييم مبدئي بناءً على {result.totalQuestions} أسئلة. فريقنا يراجع نتيجتك ويتواصل معك قريب إن شاء الله لتحديد مستواك بدقة أكبر ورسم خطة واضحة.</p>
            </div>

            <a href={buildResultWA()} target="_blank" rel="noopener noreferrer" onClick={()=>{if(window.gtag)window.gtag('event','conversion',{'send_to':'AW-9314838750','value':1.0,'currency':'SAR'})}} style={{display:"inline-block",background:SKY,color:"#060e1c",padding:"14px 32px",borderRadius:"60px",fontSize:"1.0625rem",fontWeight:800,fontFamily:"'Tajawal',sans-serif"}}>ابدأ الآن ←</a>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Registration Form ─── */
function RegForm({pkg:initPkg,path:initPath,onClose}){
  const[step,setStep]=useState(initPath&&initPkg?3:initPath?2:initPkg?2:1);
  const[form,setForm]=useState({name:"",age:"",goal:"",ieltsTarget:"",path:initPath||"",pkg:initPkg||"",level:"",startDate:""});
  const u=(k,v)=>setForm({...form,[k]:v});
  // Save to Google Sheets + open WhatsApp
  const send=async()=>{if(!form.name){alert("اكتب اسمك");return}
    const utmRaw=new URLSearchParams(window.location.search).get("utm_source")||sessionStorage.getItem("utm_source")||"";
    // Auto-save to Google Sheets (silent)
    try{const sheetData={...form,utm:utmRaw,date:new Date().toLocaleString("ar-SA")};
    fetch("https://script.google.com/macros/s/YOUR_SHEET_ID/exec",{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/json"},body:JSON.stringify(sheetData)}).catch(()=>{})}catch(e){}
    // TikTok Pixel — unified helper (SHA-256 hashing + identify-before-track).
    // Note: main RegForm does not collect phone/email — the helper will simply
    // fire events without user_data in that case. All /start submissions do
    // carry phone and get full EMQ via fireLeadTracking in utils/tracking.js.
    const eventId=`lead_${Date.now()}_${Math.random().toString(36).substring(2,9)}`;
    await fireTikTokLeadEvents({
      value:PRICES.asas,
      currency:'SAR',
      contentName:'Fluentia Registration',
      contentCategory:form.path||'general',
      contentId:'fluentia_lead_form',
      eventIdBase:eventId,
    });
    // TikTok Events API (server-side, non-blocking)
    try{['Lead','CompleteRegistration'].forEach(ev=>fetch('https://nmjexpuycmqcxuxljier.supabase.co/functions/v1/tiktok-events-api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event_name:ev,event_id:eventId,external_id:form.name||'',url:window.location.href,user_agent:navigator.userAgent,value:PRICES.asas,currency:'SAR'})}).then(r=>r.json()).then(r=>console.log('[TikTok Events API]',ev,r)).catch(()=>{}))}catch(e){}
    // Google Analytics + Ads conversion
    if(window.gtag){window.gtag('event','generate_lead',{event_category:'registration',event_label:form.path||'general',value:1});window.gtag('event','conversion',{'send_to':'AW-9314838750','value':1.0,'currency':'SAR'})}
    // Save lead to Supabase (with affiliate attribution, non-blocking)
    saveLead({name:form.name,phone:null,email:null,path:form.path,pkg:form.pkg,goal:form.goal,source:utmRaw||'regform'});
    trackOpenAILead();
    window.open(buildWA(form),"_blank");onClose()};
  const pickPath=(p)=>{u("path",p);setStep(2)};
  const pickPkg=(p)=>{u("pkg",p);setStep(3)};
  const paths=[
    {id:"تأسيس",icon:"📗",title:"تأسيس",desc:"من الصفر — بناء أساس متين",recPkg:"طلاقة أو تميّز",color:SKY},
    {id:"تطوير",icon:"📘",title:"تطوير",desc:"عندك أساس — تبي ترفع مستواك",recPkg:"طلاقة أو تميّز",color:SKY_L},
    {id:"IELTS",icon:"📙",title:"IELTS",desc:"تدريب مكثف على الاختبار",recPkg:`دورة IELTS (${fmt(PRICES.fardi)} ر.س)`,color:GOLD,warn:"ينصح بأساس متين قبل الدخول"},
  ];
  const pkgOpts=form.path==="IELTS"?[{nm:"IELTS",pr:fmt(PRICES.fardi),desc:"تدريب مكثف + اختبارات تجريبية + حصص فردية",color:"#ef4444"}]:[
    {nm:"أساس",pr:fmt(PRICES.asas),desc:"8 كلاسات + منصة",color:"#64748b"},
    {nm:"طلاقة",pr:"1,100",desc:"+ متابعة يومية + حصة فردية شهرية",color:SKY},
    {nm:"تميّز",pr:fmt(PRICES.tamayuz),desc:"+ 4 حصص فردية شهرياً",color:GOLD},
    {nm:"التدريب الشخصي المباشر",pr:fmt(PRICES.fardi),desc:"VIP · حصتان فرديتان + جلسة ممارسة أسبوعياً",color:"#a855f7",badge2:"💎 VIP"},
  ];
  return(
    <div style={{position:"fixed",inset:0,zIndex:2000,background:"rgba(6,14,28,0.95)",backdropFilter:"blur(20px)",display:"flex",alignItems:"center",justifyContent:"center",padding:"20px"}} onClick={onClose}>
      <div style={{background:"var(--popup)",border:"1px solid var(--card-b)",borderRadius:"24px",padding:"32px 26px",maxWidth:"480px",width:"100%",maxHeight:"90vh",overflowY:"auto",position:"relative"}} onClick={e=>e.stopPropagation()}>
        <button onClick={onClose} style={{position:"absolute",top:"16px",left:"16px",background:"none",border:"none",color:"var(--t3)",fontSize:"1.5rem",cursor:"pointer"}}>✕</button>
        {/* Progress */}
        <div style={{display:"flex",gap:"4px",marginBottom:"24px"}}>{[1,2,3].map(s=>(<div key={s} style={{flex:1,height:"3px",borderRadius:"100px",background:step>=s?SKY:"var(--card-b)",transition:"all 0.3s"}}/>))}</div>

        {/* Step 1: اختر المسار */}
        {step===1&&(<div>
          <div style={{textAlign:"center",marginBottom:"20px"}}><div style={{fontSize:"1.125rem",fontWeight:800,color:"var(--t1)"}}>اختر مسارك</div><div style={{fontSize:"0.875rem",color:"var(--t3)",marginTop:"4px"}}>الخطوة 1 من 3</div></div>
          <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
            {paths.map(p=>(<button key={p.id} onClick={()=>pickPath(p.id)} style={{display:"flex",alignItems:"center",gap:"14px",padding:"18px 16px",borderRadius:"14px",border:"1px solid var(--card-b)",background:"var(--card)",cursor:"pointer",textAlign:"right",fontFamily:"'Tajawal',sans-serif",transition:"all 0.3s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=p.color+"44";e.currentTarget.style.background="var(--card-h)"}} onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--card-b)";e.currentTarget.style.background="var(--card)"}}>
              <span style={{fontSize:"1.75rem"}}>{p.icon}</span>
              <div style={{flex:1}}><div style={{fontSize:"1.0625rem",fontWeight:700,color:p.color}}>{p.title}</div><div style={{fontSize:"0.875rem",color:"var(--t3)",marginTop:"2px"}}>{p.desc}</div>{p.warn&&<div style={{fontSize:"0.75rem",color:GOLD,marginTop:"4px"}}>⚠️ {p.warn}</div>}</div>
              <span style={{color:"var(--t4)",fontSize:"1.125rem"}}>←</span>
            </button>))}
          </div>
        </div>)}

        {/* Step 2: اختر الباقة */}
        {step===2&&(<div>
          <div style={{textAlign:"center",marginBottom:"16px"}}><div style={{fontSize:"1.125rem",fontWeight:800,color:"var(--t1)"}}>اختر باقتك</div><div style={{fontSize:"0.875rem",color:"var(--t3)",marginTop:"4px"}}>الخطوة 2 من 3 · مسار: <span style={{color:SKY}}>{form.path}</span></div></div>
          <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
            {pkgOpts.map(p=>(<button key={p.nm} onClick={()=>pickPkg(p.nm)} style={{padding:"18px 16px",borderRadius:"14px",border:p.pop?"2px solid "+SKY+"44":p.badge2?"2px solid "+GOLD+"33":"1px solid var(--card-b)",background:p.pop?"var(--sky-bg)":p.badge2?"rgba(251,191,36,0.04)":"var(--card)",cursor:"pointer",textAlign:"right",fontFamily:"'Tajawal',sans-serif",position:"relative",transition:"all 0.3s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=p.color+"44"}} onMouseLeave={e=>{e.currentTarget.style.borderColor=p.pop?SKY+"44":p.badge2?GOLD+"33":"var(--card-b)"}}>
              {p.pop&&<span style={{position:"absolute",top:"-8px",right:"16px",background:SKY,color:"#060e1c",padding:"2px 10px",borderRadius:"100px",fontSize:"0.75rem",fontWeight:800}}>{p.badge}</span>}
              {p.badge2&&<span style={{position:"absolute",top:"-8px",right:"16px",background:GOLD,color:"#060e1c",padding:"2px 10px",borderRadius:"100px",fontSize:"0.75rem",fontWeight:800}}>{p.badge2}</span>}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div><div style={{fontSize:"1.0625rem",fontWeight:700,color:p.color}}>باقة {p.nm}</div><div style={{fontSize:"0.75rem",color:"var(--t3)",marginTop:"3px"}}>{p.desc}</div>
                {p.loss&&<div style={{fontSize:"0.75rem",color:RED,marginTop:"6px",opacity:0.7}}>⚠ {p.loss}</div>}
                </div>
                <div style={{textAlign:"left"}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.375rem",fontWeight:900,color:"var(--t1)"}}>{p.pr}</div><div style={{fontSize:"0.75rem",color:"var(--t4)"}}>ر.س/شهرياً</div></div>
              </div>
            </button>))}
          </div>
          <button onClick={()=>setStep(1)} style={{marginTop:"14px",background:"none",border:"none",color:"var(--t3)",fontSize:"0.875rem",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>→ رجوع للمسارات</button>
        </div>)}

        {/* Step 3: بياناتك + اختبار اختياري */}
        {step===3&&(<div>
          <div style={{textAlign:"center",marginBottom:"16px"}}>
            <div style={{fontSize:"1.125rem",fontWeight:800,color:"var(--t1)"}}>بياناتك</div>
            <div style={{fontSize:"0.875rem",color:"var(--t3)",marginTop:"4px"}}>الخطوة 3 من 3</div>
            <div style={{marginTop:"8px",display:"flex",justifyContent:"center",gap:"6px",flexWrap:"wrap"}}>
              {form.path&&<span style={{padding:"3px 10px",borderRadius:"100px",background:"var(--sky-bg)",color:SKY,fontSize:"0.75rem",fontWeight:700}}>{form.path}</span>}
              {form.pkg&&<span style={{padding:"3px 10px",borderRadius:"100px",background:"rgba(251,191,36,0.08)",color:GOLD,fontSize:"0.75rem",fontWeight:700}}>باقة {form.pkg}</span>}
            </div>
          </div>
          <div style={{marginBottom:"12px"}}><label style={{fontSize:"0.875rem",color:"var(--t3)",fontWeight:600,display:"block",marginBottom:"5px"}}>اسمك *</label><input value={form.name} onChange={e=>u("name",e.target.value)} placeholder="الاسم الأول" style={{width:"100%",padding:"11px 14px",borderRadius:"12px",border:"1px solid var(--card-b)",background:"var(--card)",color:"var(--t1)",fontSize:"1rem",fontFamily:"'Tajawal',sans-serif",outline:"none"}}/></div>
          <div style={{marginBottom:"12px"}}><label style={{fontSize:"0.875rem",color:"var(--t3)",fontWeight:600,display:"block",marginBottom:"5px"}}>عمرك</label><div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>{["15-18","18-22","22-30","30+"].map(a=>(<button key={a} onClick={()=>u("age",a)} style={{padding:"7px 14px",borderRadius:"100px",border:form.age===a?"1px solid "+SKY:"1px solid var(--card-b)",background:form.age===a?"var(--sky-bg)":"var(--card)",color:form.age===a?SKY:"var(--t2)",fontSize:"0.875rem",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>{a}</button>))}</div></div>
          <div style={{marginBottom:"12px"}}><label style={{fontSize:"0.875rem",color:"var(--t3)",fontWeight:600,display:"block",marginBottom:"5px"}}>هدفك</label><div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>{["أكاديمي","وظيفة","IELTS","ابتعاث","تطوير شخصي","أخرى"].map(g=>(<button key={g} onClick={()=>u("goal",g)} style={{padding:"7px 12px",borderRadius:"100px",border:form.goal===g?"1px solid "+SKY:"1px solid var(--card-b)",background:form.goal===g?"var(--sky-bg)":"var(--card)",color:form.goal===g?SKY:"var(--t2)",fontSize:"0.75rem",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>{g}</button>))}</div></div>
          {(form.goal==="IELTS"||form.path==="IELTS")&&(<div style={{marginBottom:"12px"}}><label style={{fontSize:"0.875rem",color:"var(--t3)",fontWeight:600,display:"block",marginBottom:"5px"}}>الدرجة المستهدفة IELTS</label><div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>{["5.5","6","6.5","7","7.5+","ما حددت"].map(d=>(<button key={d} onClick={()=>u("ieltsTarget",d)} style={{padding:"7px 12px",borderRadius:"100px",border:form.ieltsTarget===d?"1px solid "+GOLD:"1px solid var(--card-b)",background:form.ieltsTarget===d?"rgba(251,191,36,0.1)":"var(--card)",color:form.ieltsTarget===d?GOLD:"var(--t2)",fontSize:"0.75rem",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>{d}</button>))}</div></div>)}

          {/* متى تبي تبدأ */}
          <div style={{marginBottom:"14px"}}><label style={{fontSize:"0.875rem",color:"var(--t3)",fontWeight:600,display:"block",marginBottom:"5px"}}>متى تبي تبدأ؟</label>
            <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
              <button onClick={()=>u("startDate","هالشهر — أبي أبدأ فوراً")} style={{padding:"10px 14px",borderRadius:"12px",border:form.startDate.includes("هالشهر")?"1px solid #4ade80":"1px solid var(--card-b)",background:form.startDate.includes("هالشهر")?"rgba(74,222,128,0.08)":"var(--card)",color:form.startDate.includes("هالشهر")?GREEN:"var(--t2)",fontSize:"0.875rem",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",textAlign:"right"}}>
                <span style={{fontWeight:700}}>🔥 هالشهر — أبي أبدأ فوراً!</span>
                <div style={{fontSize:"0.75rem",color:"var(--t3)",marginTop:"3px"}}>نحسب لك من تاريخ تسجيلك وما يفوتك شيء</div>
              </button>
              <div style={{display:"flex",gap:"6px"}}>
                <button onClick={()=>u("startDate","الشهر الجاي")} style={{flex:1,padding:"8px 12px",borderRadius:"10px",border:form.startDate==="الشهر الجاي"?"1px solid "+SKY:"1px solid var(--card-b)",background:form.startDate==="الشهر الجاي"?"var(--sky-bg)":"var(--card)",color:form.startDate==="الشهر الجاي"?SKY:"var(--t2)",fontSize:"0.75rem",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>الشهر الجاي</button>
                <button onClick={()=>u("startDate","لاحقاً — أبي أستفسر بس")} style={{flex:1,padding:"8px 12px",borderRadius:"10px",border:form.startDate.includes("لاحقاً")?"1px solid "+GOLD:"1px solid var(--card-b)",background:form.startDate.includes("لاحقاً")?"rgba(251,191,36,0.06)":"var(--card)",color:form.startDate.includes("لاحقاً")?GOLD:"var(--t2)",fontSize:"0.75rem",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>لاحقاً — أبي أستفسر</button>
              </div>
            </div>
          </div>

          {form.level&&(<div style={{marginBottom:"14px",padding:"12px",borderRadius:"12px",background:"rgba(74,222,128,0.06)",border:"1px solid rgba(74,222,128,0.15)"}}>
            <div style={{fontSize:"0.875rem",color:"#4ade80",fontWeight:700}}>✓ مستواك التقريبي: {form.level}</div>
          </div>)}

          <button onClick={send} style={{width:"100%",padding:"14px",borderRadius:"14px",background:SKY,color:"#060e1c",fontSize:"1.0625rem",fontWeight:800,border:"none",cursor:"pointer",marginTop:"6px",fontFamily:"'Tajawal',sans-serif"}}>أرسل عبر واتساب ←</button>
          <button onClick={()=>setStep(2)} style={{display:"block",margin:"10px auto 0",background:"none",border:"none",color:"var(--t3)",fontSize:"0.875rem",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>→ رجوع</button>
        </div>)}
      </div>
    </div>
  );
}

/* ─── Main ─── */
function HomePage(){
  const[hC,setHC]=useState(null);const[scr,setScr]=useState(false);const[tI,setTI]=useState(0);const[fO,setFO]=useState(null);const[prob,setProb]=useState(null);const sRef=useRef(null);
  const[showQuiz,setShowQuiz]=useState(false);const[showReg,setShowReg]=useState(null);
  const[dark,setDark]=useState(true);const[mobileMenu,setMobileMenu]=useState(false);
  const[loading,setLoading]=useState(true);
  useEffect(()=>{setTimeout(()=>setLoading(false),600)},[]);
  const[visitors,setVisitors]=useState(null);
  useEffect(()=>{fetch("https://api.counterapi.dev/v1/fluentia-academy/page-visits/up").then(r=>r.json()).then(d=>{if(d&&d.count)setVisitors(d.count)}).catch(()=>{})},[]);
  const[mousePos,setMousePos]=useState({x:0,y:0});const[scrollPct,setScrollPct]=useState(0);const[scrollY,setScrollY]=useState(0);
  const[spShow,setSpShow]=useState(false);const[spIdx,setSpIdx]=useState(0);
  const spData=[
    {n:"محمد",c:"الرياض",g:"m"},{n:"نورة",c:"جدة",g:"f"},{n:"فهد",c:"الدمام",g:"m"},{n:"ريم",c:"الرياض",g:"f"},
    {n:"عبدالله",c:"مكة",g:"m"},{n:"سارة",c:"الخبر",g:"f"},{n:"خالد",c:"الرياض",g:"m"},{n:"لمى",c:"جدة",g:"f"},
    {n:"تركي",c:"الطائف",g:"m"},{n:"هيا",c:"الرياض",g:"f"},{n:"سلطان",c:"أبها",g:"m"},{n:"دانة",c:"الدمام",g:"f"},
    {n:"بندر",c:"جدة",g:"m"},{n:"العنود",c:"الرياض",g:"f"},{n:"ماجد",c:"مكة",g:"m"},{n:"رهف",c:"الخبر",g:"f"},
    {n:"يزيد",c:"الرياض",g:"m"},{n:"أصايل",c:"جدة",g:"f"},{n:"راكان",c:"الدمام",g:"m"},{n:"غادة",c:"مكة",g:"f"},
  ];
  useEffect(()=>{const h=()=>{setScr(window.scrollY>60);setScrollY(window.scrollY);const docH=document.documentElement.scrollHeight-window.innerHeight;setScrollPct(docH>0?(window.scrollY/docH)*100:0)};window.addEventListener("scroll",h);const mm=(e)=>setMousePos({x:e.clientX,y:e.clientY});window.addEventListener("mousemove",mm);return()=>{window.removeEventListener("scroll",h);window.removeEventListener("mousemove",mm)}},[]);
  useEffect(()=>{const i=setInterval(()=>setTI(p=>(p+1)%reviews.length),5000);return()=>clearInterval(i)},[]);
  useEffect(()=>{const c=sRef.current;if(!c||!c.children[tI])return;const ch=c.children[tI];c.scrollTo({left:ch.offsetLeft-c.offsetWidth/2+ch.offsetWidth/2,behavior:"smooth"})},[tI]);
  useEffect(()=>{const t1=setTimeout(()=>{setSpShow(true);setTimeout(()=>setSpShow(false),5000)},30000);const iv=setInterval(()=>{setSpIdx(p=>(p+1)%spData.length);setSpShow(true);setTimeout(()=>setSpShow(false),5000)},50000);return()=>{clearTimeout(t1);clearInterval(iv)}},[]);
  const mx={maxWidth:"1200px",margin:"0 auto",padding:"0 28px"};
  const smartCTA = scrollY < 1500 ? "ابدأ الآن ←" : scrollY < 3000 ? "اختر باقتك وابدأ ←" : "لسا متردد؟ بدون التزام ←";
  const openReg=(pkg,path)=>setShowReg({pkg,path});
  const goPrice=()=>{const el=document.getElementById("pricing");if(el)el.scrollIntoView({behavior:"smooth"})};
  // Section navigation
  const navSections=[{id:"problem",label:"هل هذا أنت؟"},{id:"personas",label:"لمن الدورة"},{id:"different",label:"ليش مختلفين"},{id:"reviews",label:"آراء الطلاب"},{id:"journey",label:"رحلتك معنا"},{id:"paths",label:"المسارات"},{id:"pricing",label:"الباقات"},{id:"faq",label:"أسئلة شائعة"}];
  const[activeSection,setActiveSection]=useState("");
  const[showSections,setShowSections]=useState(false);
  useEffect(()=>{const h=()=>{let current="";navSections.forEach(s=>{const el=document.getElementById(s.id);if(el&&window.scrollY>=el.offsetTop-300)current=s.id});setActiveSection(current)};window.addEventListener("scroll",h);return()=>window.removeEventListener("scroll",h)},[]);
  // Preserve UTM across SPA navigation
  useEffect(()=>{const p=new URLSearchParams(window.location.search).get("utm_source");if(p)sessionStorage.setItem("utm_source",p)},[]);

  return(
<div style={{minHeight:"100vh",overflowX:"hidden",direction:"rtl"}}>
<style>{`
@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800;900&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap');
*{margin:0;padding:0;box-sizing:border-box;font-family:'Tajawal',sans-serif}
html{scroll-behavior:smooth}::selection{background:rgba(56,189,248,0.25)}
a{text-decoration:none;color:inherit}.hide-sb::-webkit-scrollbar{display:none}

/* ═══ CSS VARIABLES ═══ */
:root{
  --bg:#060e1c;--bg2:#0a1225;--bg3:#0f1b33;
  --popup:#0a1225;
  --card:rgba(255,255,255,0.015);--card-b:rgba(255,255,255,0.04);--card-h:rgba(255,255,255,0.03);
  --t1:#f8fafc;--t2:#8899aa;--t3:#556677;--t4:#334455;
  --sky-bg:rgba(56,189,248,0.06);--sky-b:rgba(56,189,248,0.12);
  --red-bg:rgba(239,68,68,0.02);--red-b:rgba(239,68,68,0.15);
  --divider:rgba(56,189,248,0.04);
  --glow:rgba(56,189,248,0.08);
  --nav-bg:rgba(6,14,28,0.92);
  --sticky-bg:rgba(6,14,28,0.95);
  --grain:0.03;
  --shadow:rgba(0,0,0,0.3);
  --marquee-c:#334455;
  --progress-shadow:rgba(56,189,248,0.5);
  --cursor-glow:rgba(56,189,248,0.04);
  --glass:rgba(255,255,255,0.02);--glass-b:rgba(255,255,255,0.06);--glass-blur:blur(12px);
}
.light{
  --bg:#f8fafc;--bg2:#eef2f7;--bg3:#e2e8f0;
  --popup:#ffffff;
  --card:rgba(26,45,80,0.03);--card-b:rgba(26,45,80,0.08);--card-h:rgba(26,45,80,0.06);
  --t1:#1a2d50;--t2:#4a5568;--t3:#718096;--t4:#a0aec0;
  --sky-bg:rgba(56,189,248,0.08);--sky-b:rgba(56,189,248,0.15);
  --red-bg:rgba(239,68,68,0.04);--red-b:rgba(239,68,68,0.2);
  --divider:rgba(26,45,80,0.06);
  --glow:rgba(56,189,248,0.12);
  --nav-bg:rgba(248,250,252,0.85);
  --sticky-bg:rgba(248,250,252,0.9);
  --grain:0.015;
  --shadow:rgba(0,0,0,0.08);
  --marquee-c:#a0aec0;
  --progress-shadow:rgba(56,189,248,0.3);
  --cursor-glow:rgba(56,189,248,0.06);
  --glass:rgba(255,255,255,0.5);--glass-b:rgba(26,45,80,0.08);--glass-blur:blur(16px);
}

@keyframes glow{0%,100%{filter:blur(60px) brightness(1)}50%{filter:blur(80px) brightness(1.3)}}
@keyframes drift{0%{transform:translate(0,0)}33%{transform:translate(30px,-20px)}66%{transform:translate(-20px,15px)}100%{transform:translate(0,0)}}
@keyframes pulse2{0%,100%{box-shadow:0 0 0 0 rgba(37,211,102,0.5)}70%{box-shadow:0 0 0 18px rgba(37,211,102,0)}}
@keyframes textShine{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
@keyframes borderGlow{0%,100%{border-color:rgba(56,189,248,0.15)}50%{border-color:rgba(56,189,248,0.4)}}
@keyframes rgbBorder{0%{border-color:rgba(56,189,248,0.3)}33%{border-color:rgba(125,211,252,0.3)}66%{border-color:rgba(251,191,36,0.2)}100%{border-color:rgba(56,189,248,0.3)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes stickyIn{0%{transform:translateY(-100%)}100%{transform:translateY(0)}}
@keyframes loadPulse{0%,100%{opacity:0.4;transform:scale(0.95)}50%{opacity:1;transform:scale(1.05)}}
@keyframes loadFade{0%{opacity:1}60%{opacity:1}100%{opacity:0;pointer-events:none}}
@keyframes aurora{0%{transform:rotate(0deg) scale(1.5)}25%{transform:rotate(90deg) scale(1.8)}50%{transform:rotate(180deg) scale(1.5)}75%{transform:rotate(270deg) scale(1.8)}100%{transform:rotate(360deg) scale(1.5)}}
@keyframes orbFloat1{0%{transform:translate(0,0) scale(1)}33%{transform:translate(60px,-40px) scale(1.1)}66%{transform:translate(-30px,30px) scale(0.9)}100%{transform:translate(0,0) scale(1)}}
@keyframes orbFloat2{0%{transform:translate(0,0) scale(1)}33%{transform:translate(-50px,30px) scale(1.15)}66%{transform:translate(40px,-20px) scale(0.85)}100%{transform:translate(0,0) scale(1)}}
@keyframes orbFloat3{0%{transform:translate(0,0)}50%{transform:translate(30px,40px)}100%{transform:translate(0,0)}}
@keyframes headingShine{0%{background-position:200% center}100%{background-position:-200% center}}
.shine-heading{background:linear-gradient(90deg,var(--t1) 0%,var(--t1) 40%,#38bdf8 50%,var(--t1) 60%,var(--t1) 100%);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:headingShine 6s linear infinite}
/* Animated emojis */
@keyframes wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}
@keyframes spin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
.emoji-wiggle{display:inline-block;animation:wiggle 2s ease-in-out infinite}
.emoji-bounce{display:inline-block;animation:bounce 2s ease-in-out infinite}
.emoji-pulse{display:inline-block;animation:pulse 2s ease-in-out infinite}
.emoji-spin{display:inline-block;animation:spin 4s linear infinite}
/* Micro-interactions */
@keyframes checkPop{0%{transform:scale(0)}50%{transform:scale(1.3)}100%{transform:scale(1)}}
@keyframes buttonPulse{0%{box-shadow:0 0 0 0 rgba(56,189,248,0.4)}100%{box-shadow:0 0 0 12px rgba(56,189,248,0)}}
button:active{transform:scale(0.97) !important}
/* Mobile responsive */
@media(max-width:768px){
  .desktop-nav{display:none !important}
  .mobile-burger{display:flex !important}
  .mobile-menu{display:flex !important}
}
@media(min-width:769px){
  .mobile-burger{display:none !important}
  .mobile-menu{display:none !important}
  .mobile-sections-btn{display:none !important}
}
/* Dot navigator */
.dot-nav{position:fixed;left:16px;top:50%;transform:translateY(-50%);z-index:997;display:flex;flex-direction:column;gap:10px}
.dot-nav .dot{width:6px;height:6px;border-radius:50%;background:var(--t4);cursor:pointer;transition:all 0.3s;position:relative}
.dot-nav .dot:hover,.dot-nav .dot.active{width:8px;height:8px;background:var(--t1)}
.dot-nav .dot.active{background:#38bdf8;box-shadow:0 0 8px rgba(56,189,248,0.4)}
.dot-nav .dot .dot-label{position:absolute;right:18px;top:50%;transform:translateY(-50%);background:var(--popup);border:1px solid var(--card-b);border-radius:8px;padding:4px 10px;font-size:11px;font-weight:600;color:var(--t1);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity 0.2s;font-family:'Tajawal',sans-serif}
.dot-nav .dot:hover .dot-label{opacity:1}
@media(max-width:768px){.dot-nav{display:none}.mobile-sections-btn{display:flex !important}}
/* Color accent sections */
.accent-red{--section-accent:239,68,68}.accent-sky{--section-accent:56,189,248}.accent-gold{--section-accent:251,191,36}.accent-purple{--section-accent:167,139,250}.accent-green{--section-accent:74,222,128}
body::after{content:'';position:fixed;inset:0;pointer-events:none;z-index:9999;opacity:var(--grain);background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
section{position:relative}
section+section::before{content:'';display:block;height:1px;background:linear-gradient(90deg,transparent,var(--divider),var(--divider),transparent);margin:0 auto;max-width:600px}
`}</style>

{/* LOADING SCREEN */}
{loading&&<div style={{position:"fixed",inset:0,zIndex:99999,background:"#060e1c",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",animation:"loadFade 1.5s ease forwards"}}>
  <div style={{animation:"loadPulse 1.2s ease-in-out infinite"}}>
    <span style={{fontFamily:"'Playfair Display',serif",fontSize:"2.625rem",fontWeight:900,color:"#fff"}}><span style={{color:SKY}}>F</span>luentia</span>
  </div>
  <div style={{marginTop:"20px",width:"120px",height:"3px",borderRadius:"100px",background:"rgba(255,255,255,0.06)",overflow:"hidden"}}><div style={{width:"100%",height:"100%",background:`linear-gradient(90deg,transparent,${SKY},transparent)`,animation:"textShine 1s linear infinite",backgroundSize:"200% 100%"}}/></div>
</div>}

<div className={dark?"":"light"} style={{background:"var(--bg)",color:"var(--t1)",transition:"background 0.5s,color 0.5s"}}>

{showQuiz&&<Quiz onClose={()=>setShowQuiz(false)}/>}
{showReg&&<RegForm pkg={showReg.pkg} path={showReg.path} onClose={()=>setShowReg(null)}/>}


{/* PROGRESS BAR */}
<div style={{position:"fixed",top:0,left:0,right:0,zIndex:9990,height:"3px",background:"transparent",pointerEvents:"none"}}><div style={{height:"100%",width:scrollPct+"%",background:`linear-gradient(90deg,${SKY},${SKY_L},${GOLD})`,borderRadius:"0 4px 4px 0",transition:"width 0.1s",boxShadow:"0 0 10px var(--progress-shadow)"}}/></div>

{/* SPOTLIGHT */}
<div style={{position:"fixed",left:mousePos.x-250,top:mousePos.y-250,width:"500px",height:"500px",borderRadius:"50%",background:`radial-gradient(circle,var(--cursor-glow),transparent 50%)`,pointerEvents:"none",zIndex:1,transition:"left 0.15s,top 0.15s",mixBlendMode:"screen"}}/>

{/* STICKY CTA */}
{scr&&<div style={{position:"fixed",top:"56px",left:0,right:0,zIndex:998,background:"var(--sticky-bg)",backdropFilter:"var(--glass-blur) saturate(1.5)",borderBottom:"1px solid var(--glass-b)",padding:"8px 20px",animation:"stickyIn 0.3s",display:"flex",alignItems:"center",justifyContent:"center",gap:"16px",flexWrap:"wrap"}}>
  <span style={{fontSize:"1rem",color:"var(--t2)",fontWeight:600}}>بدون التزام · دفع شهري · الحصص المباشرة من {PRICES.asas} ر.س</span>
  <button onClick={goPrice} style={{background:SKY,color:"#060e1c",padding:"6px 18px",borderRadius:"100px",fontSize:"0.875rem",fontWeight:800,border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",transition:"all 0.3s"}}>{smartCTA}</button>
</div>}

{/* SOCIAL PROOF */}
<div style={{position:"fixed",bottom:"90px",left:"22px",zIndex:998,transform:spShow?"translateX(0)":"translateX(-120%)",opacity:spShow?1:0,transition:"all 0.5s cubic-bezier(0.16,1,0.3,1)",background:"var(--glass)",backdropFilter:"var(--glass-blur) saturate(1.5)",border:"1px solid var(--glass-b)",borderRadius:"14px",padding:"12px 18px",display:"flex",alignItems:"center",gap:"10px",boxShadow:"0 10px 30px var(--shadow)"}}>
  <div style={{width:"32px",height:"32px",borderRadius:"50%",background:`linear-gradient(135deg,${SKY},${NAVY})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",color:"#fff"}}>✓</div>
  <div><div style={{fontSize:"0.875rem",color:"var(--t1)",fontWeight:700}}>{spData[spIdx].n} من {spData[spIdx].c}</div><div style={{fontSize:"0.75rem",color:SKY}}>{spData[spIdx].g==="f"?"توها سجّلت":"توه سجّل"} — قبل {[3,7,12,18,25,8,15,22,5,11,20,9,14,6,17,10,23,4,16,19][spIdx]} دقيقة</div></div>
</div>


{/* 2. NAV */}
<nav style={{position:"sticky",top:0,zIndex:1000,background:scr?"var(--nav-bg)":"transparent",backdropFilter:scr?"var(--glass-blur) saturate(1.5)":"none",borderBottom:scr?"1px solid var(--glass-b)":"none",transition:"all 0.5s",padding:"14px 28px"}}>
  <div style={{...mx,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
    <span style={{fontFamily:"'Playfair Display',serif",fontSize:"1.75rem",fontWeight:900,color:"var(--t1)"}}><span style={{color:SKY}}>F</span>luentia</span>
    {/* Desktop nav */}
    <div className="desktop-nav" style={{display:"flex",alignItems:"center",gap:"16px"}}>
      <a href="#pricing" style={{color:"var(--t2)",fontSize:"1rem",fontWeight:500}}>الباقات</a>
      <button onClick={()=>setShowQuiz(true)} style={{color:"var(--t2)",fontSize:"1rem",fontWeight:500,background:"none",border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>اختبر مستواك</button>
      <a href="/partners" style={{display:"flex",alignItems:"center",gap:"6px",color:"#D4AF37",fontSize:"1rem",fontWeight:600,fontFamily:"'Tajawal',sans-serif"}}>🤝 كن شريكاً <span style={{fontSize:"0.75rem",background:"rgba(212,175,55,0.15)",color:"#D4AF37",padding:"2px 8px",borderRadius:"100px"}}>جديد</span></a>
      <button onClick={()=>setDark(!dark)} style={{background:"var(--card)",border:"1px solid var(--card-b)",borderRadius:"50%",width:"32px",height:"32px",cursor:"pointer",fontSize:"1.0625rem",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.3s"}}>{dark?"☀️":"🌙"}</button>
      <a href="https://app.fluentia.academy" target="_blank" rel="noopener noreferrer" style={{color:"var(--t2)",fontSize:"1rem",fontWeight:500,padding:"6px 14px",borderRadius:"100px",border:"1px solid var(--card-b)",transition:"all 0.3s"}}>دخول الطلاب</a>
      <button onClick={goPrice} style={{background:SKY,color:"#060e1c",padding:"8px 20px",borderRadius:"100px",fontSize:"1rem",fontWeight:800,border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>ابدأ الآن</button>
    </div>
    {/* Mobile hamburger */}
    <div className="mobile-burger" style={{display:"none",alignItems:"center",gap:"10px"}}>
      <button onClick={()=>setDark(!dark)} style={{background:"var(--card)",border:"1px solid var(--card-b)",borderRadius:"50%",width:"32px",height:"32px",cursor:"pointer",fontSize:"1rem",display:"flex",alignItems:"center",justifyContent:"center"}}>{dark?"☀️":"🌙"}</button>
      <button onClick={()=>setMobileMenu(!mobileMenu)} style={{background:"none",border:"none",cursor:"pointer",fontSize:"1.375rem",color:"var(--t1)",display:"flex",alignItems:"center",fontFamily:"'Tajawal',sans-serif"}}>{mobileMenu?"✕":"☰"}</button>
    </div>
  </div>
  {/* Mobile menu dropdown */}
  <div className="mobile-menu" style={{display:"none",flexDirection:"column",gap:"12px",paddingTop:mobileMenu?"20px":"0",maxHeight:mobileMenu?"300px":"0",overflow:"hidden",transition:"all 0.4s ease"}}>
    <a href="#pricing" onClick={()=>setMobileMenu(false)} style={{color:"var(--t2)",fontSize:"1.0625rem",fontWeight:600,padding:"8px 0",borderBottom:"1px solid var(--card-b)"}}>الباقات والأسعار</a>
    <button onClick={()=>{setShowQuiz(true);setMobileMenu(false)}} style={{color:"var(--t2)",fontSize:"1.0625rem",fontWeight:600,background:"none",border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",padding:"8px 0",borderBottom:"1px solid var(--card-b)",textAlign:"right"}}>📊 اختبر مستواك</button>
    <a href="https://app.fluentia.academy" target="_blank" rel="noopener noreferrer" style={{color:"var(--t2)",fontSize:"1.0625rem",fontWeight:500,padding:"8px 0",borderBottom:"1px solid var(--card-b)",textAlign:"right",display:"block"}}>دخول الطلاب</a>
    <a href="/partners" onClick={()=>setMobileMenu(false)} style={{display:"flex",alignItems:"center",gap:"8px",color:"#D4AF37",fontSize:"1.0625rem",fontWeight:600,padding:"8px 0",borderBottom:"1px solid var(--card-b)",fontFamily:"'Tajawal',sans-serif"}}>🤝 كن شريكاً <span style={{fontSize:"0.75rem",background:"rgba(212,175,55,0.15)",color:"#D4AF37",padding:"2px 8px",borderRadius:"100px"}}>جديد</span></a>
    <button onClick={()=>{goPrice();setMobileMenu(false)}} style={{background:SKY,color:"#060e1c",padding:"12px 20px",borderRadius:"14px",fontSize:"1.0625rem",fontWeight:800,border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",marginTop:"4px"}}>ابدأ الآن ←</button>
  </div>
</nav>

{/* 3. HERO */}
<section style={{minHeight:"90vh",display:"flex",alignItems:"center",position:"relative",padding:"60px 28px",overflow:"hidden"}}>
  {/* Aurora */}
  <div style={{position:"absolute",top:"-50%",left:"-25%",width:"150%",height:"200%",background:"conic-gradient(from 0deg at 50% 50%,transparent 0deg,rgba(56,189,248,0.04) 60deg,transparent 120deg,rgba(125,211,252,0.03) 180deg,transparent 240deg,rgba(251,191,36,0.02) 300deg,transparent 360deg)",animation:"aurora 30s linear infinite",pointerEvents:"none",opacity:dark?1:0.3}}/>
  {/* Orb 1 - Sky */}
  <div style={{position:"absolute",top:"10%",right:"15%",width:"350px",height:"350px",borderRadius:"50%",background:"radial-gradient(circle,rgba(56,189,248,0.1),transparent 65%)",animation:"orbFloat1 18s ease-in-out infinite",pointerEvents:"none",transform:`translateY(${scrollY*0.12}px)`}}/>
  {/* Orb 2 - Purple */}
  <div style={{position:"absolute",top:"50%",left:"5%",width:"250px",height:"250px",borderRadius:"50%",background:"radial-gradient(circle,rgba(167,139,250,0.06),transparent 65%)",animation:"orbFloat2 22s ease-in-out infinite",pointerEvents:"none",transform:`translateY(${scrollY*-0.08}px)`}}/>
  {/* Orb 3 - Gold */}
  <div style={{position:"absolute",bottom:"15%",right:"30%",width:"200px",height:"200px",borderRadius:"50%",background:"radial-gradient(circle,rgba(251,191,36,0.05),transparent 65%)",animation:"orbFloat3 15s ease-in-out infinite",pointerEvents:"none",transform:`translateY(${scrollY*-0.1}px)`}}/>
  {/* Orb 4 - Sky small */}
  <div style={{position:"absolute",top:"60%",right:"60%",width:"150px",height:"150px",borderRadius:"50%",background:"radial-gradient(circle,rgba(56,189,248,0.06),transparent 65%)",animation:"orbFloat2 20s ease-in-out infinite 5s",pointerEvents:"none"}}/>
  {/* Grid dots */}
  <div style={{position:"absolute",inset:0,backgroundImage:`radial-gradient(var(--divider) 1px,transparent 1px)`,backgroundSize:"40px 40px",pointerEvents:"none",transform:`translateY(${scrollY*0.05}px)`}}/>
  {/* Floating particles */}
  {[...Array(8)].map((_,i)=>(<div key={i} style={{position:"absolute",width:i%2===0?"3px":"2px",height:i%2===0?"3px":"2px",borderRadius:"50%",background:i%3===0?SKY:i%3===1?"rgba(125,211,252,0.4)":"rgba(251,191,36,0.3)",top:(10+i*11)+"%",left:(5+i*12)+"%",animation:`float ${4+i*0.7}s ease-in-out infinite ${i*0.5}s`,pointerEvents:"none",opacity:0.6}}/>))}
  <div style={{...mx,width:"100%",position:"relative",zIndex:1}}>
    <div style={{maxWidth:"700px"}}>
      <Reveal><div style={{display:"inline-block",padding:"6px 18px",marginBottom:"28px",border:"1px solid var(--sky-b)",borderRadius:"100px",color:SKY,fontSize:"0.875rem",fontWeight:700}}>أكاديمية سعودية متخصصة</div></Reveal>
      <Reveal d={0.1} y={80}><h1 style={{fontSize:"clamp(2.625rem,8vw,4.75rem)",fontWeight:900,lineHeight:1.05,marginBottom:"24px",color:"var(--t1)",letterSpacing:"-2px",textShadow:dark?"0 0 80px rgba(56,189,248,0.2)":"none"}}>تكلّم<br/><span style={{background:`linear-gradient(135deg,${SKY},${SKY_L},#fff,${SKY})`,backgroundSize:"300% 100%",animation:"textShine 4s linear infinite",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",filter:dark?"drop-shadow(0 0 30px rgba(56,189,248,0.3))":"none"}}>إنجليزي</span><br/>بطلاقة<span style={{color:SKY}}>.</span></h1></Reveal>
      <Reveal d={0.2}><p style={{fontSize:"1.125rem",color:"var(--t2)",lineHeight:2,marginBottom:"36px",maxWidth:"460px",fontWeight:300}}>مدربون ومدربات سعوديون · كلاسات لايف · حد أقصى <span style={{color:SKY,fontWeight:700}}>٧</span> طلاب<br/>3 مسارات: تأسيس · تطوير · IELTS</p></Reveal>
      <Reveal d={0.3}><div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
        <button onClick={goPrice} style={{display:"inline-flex",alignItems:"center",gap:"8px",background:SKY,color:"#060e1c",padding:"16px 32px",borderRadius:"60px",fontSize:"1.0625rem",fontWeight:800,border:"none",cursor:"pointer",boxShadow:"0 0 40px rgba(56,189,248,0.15)",fontFamily:"'Tajawal',sans-serif"}}>ابدأ الآن ←</button>
        <button onClick={()=>setShowQuiz(true)} style={{display:"inline-flex",alignItems:"center",border:"1px solid var(--sky-b)",background:"var(--sky-bg)",color:SKY,padding:"16px 24px",borderRadius:"60px",fontSize:"1rem",fontWeight:600,cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>📊 اكتشف مستواك بـ 2 دقيقة</button>
      </div></Reveal>
      <Reveal d={0.5}><div style={{display:"flex",gap:"40px",marginTop:"56px"}}>
        {[{n:7,s:"",l:"طالب كحد أقصى"},{n:100,s:"+",l:"طالب وطالبة"}].map((s,i)=>(<div key={i}><div style={{fontFamily:"'Playfair Display',serif",fontSize:"2.125rem",fontWeight:900,color:"var(--t1)",lineHeight:1}}>{React.createElement(NumUp,{target:s.n,suffix:s.s})}</div><div style={{fontSize:"0.875rem",color:"var(--t3)",marginTop:"4px"}}>{s.l}</div></div>))}
        <div><div style={{fontFamily:"'Playfair Display',serif",fontSize:"2.125rem",fontWeight:900,color:"var(--t1)",lineHeight:1}}>4.9</div><div style={{fontSize:"0.875rem",color:"var(--t3)",marginTop:"4px"}}>تقييم ⭐</div></div>
      </div></Reveal>
    </div>
  </div>
</section>

{/* 4. "هل هذا أنت؟" */}
<section id="problem" style={{padding:"80px 28px",background:`linear-gradient(180deg,var(--bg),var(--bg2))`}}>
  <div style={mx}>
    <Reveal><div style={{textAlign:"center",marginBottom:"44px"}}><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.75rem,4vw,2.75rem)",fontWeight:900,color:"var(--t1)",textShadow:dark?"0 0 60px rgba(56,189,248,0.15)":"none"}}>هل هذا <span style={{color:RED}}>أنت</span>؟</span><p style={{color:"var(--t3)",fontSize:"1rem",marginTop:"8px"}}>اضغط على اللي يشبه وضعك</p></div></Reveal>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:"12px"}}>
      {[
        {icon:"💸",cls:"emoji-wiggle",title:"دفعت آلاف بمعهد وما استفدت",desc:"محتوى قديم. 30 طالب بالكلاس. طلعت بالكاد تعرف تطلب من مطعم.",ans:"درسنا نظام المعاهد الكبرى ووفرنا أفضل منه — بمحتوى حي، و7 طلاب بس، ومدرب سعودي يتابعك يومياً."},
        {icon:"📱",cls:"emoji-bounce",title:"جربت دورة مسجلة وما تطورت",desc:"كملت الدورة بس ما عندك ثقة تتكلم ولا تقدر تستخدم اللي تعلمته.",ans:"عندنا كل شيء لايف — مدربك يسمعك ويصححك فوراً. وتتمرن مع زملاء حقيقيين."},
        {icon:"😰",cls:"emoji-pulse",title:"تستحي تتكلم بالكلاس",desc:"المعلم ما يفهمك. تحس إنك الوحيد اللي ضعيف.",ans:"ندرس شخصيتك ونحطك بقروب يناسبك. مدربك يعرف كيف يشجعك بدون ما يحرجك."},
        {icon:"🎯",cls:"emoji-spin",title:"تبي IELTS بس ما تعرف تبدأ",desc:"الوظيفة أو الابتعاث يطلب 6.5 ومستواك ما يوصلها.",ans:"نحدد مستواك بدقة ونرسم لك خطة واضحة. مدربون متخصصين بالـ IELTS."},
      ].map((item,i)=>(
        <Reveal key={i} d={i*0.08}><div onClick={()=>setProb(prob===i?null:i)} style={{background:prob===i?"var(--sky-bg)":"var(--card)",border:prob===i?"1px solid var(--sky-b)":"1px solid var(--card-b)",borderRadius:"18px",padding:"26px 22px",cursor:"pointer",transition:"all 0.4s"}}>
          <div style={{fontSize:"1.625rem",marginBottom:"8px"}}><span className={item.cls}>{item.icon}</span></div>
          <h3 style={{fontSize:"1.0625rem",fontWeight:700,color:prob===i?SKY:"var(--t1)",marginBottom:"6px",transition:"color 0.3s"}}>{item.title}</h3>
          <p style={{fontSize:"0.875rem",color:"var(--t3)",lineHeight:1.8}}>{item.desc}</p>
          <div style={{maxHeight:prob===i?"250px":"0",overflow:"hidden",transition:"max-height 0.5s ease"}}>
            <div style={{marginTop:"14px",padding:"14px",borderRadius:"12px",background:"var(--sky-bg)",border:"1px solid var(--sky-b)"}}>
              <div style={{fontSize:"0.75rem",color:SKY,fontWeight:700,marginBottom:"4px"}}>الحل عندنا:</div>
              <p style={{fontSize:"0.875rem",color:"var(--t2)",lineHeight:1.9}}>{item.ans}</p>
            </div>
          </div>
        </div></Reveal>))}
    </div>
    <Reveal d={0.4}><p style={{textAlign:"center",marginTop:"28px",color:SKY,fontSize:"1.0625rem",fontWeight:700}}>إذا أي واحد من هذول أنت — أنت بالمكان الصح ✓</p></Reveal>
  </div>
</section>

{/* 5. 3 شخصيات */}
<section id="personas" style={{padding:"80px 28px"}}><div style={mx}>
  <Reveal><div style={{textAlign:"center",marginBottom:"44px"}}><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.75rem,4vw,2.75rem)",fontWeight:900,color:"var(--t1)"}}>لمن هذي <span style={{color:SKY}}>الدورة</span>؟</span></div></Reveal>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:"14px"}}>
    {[{icon:"🎓",cls:"emoji-bounce",title:"طالب جامعي",desc:"مواد الإنجليزي صعبة والمعدل يتأثر.",result:"خلال فصل: تفهم المحاضرات وتشارك بثقة."},{icon:"💼",cls:"emoji-wiggle",title:"خريج أو موظف",desc:"تبي وظيفة تطلب IELTS أو ترقية.",result:"خلال 3-6 شهور: تجتاز IELTS وتدخل المقابلات بثقة."},{icon:"🔄",cls:"emoji-spin",title:"محروق من تجارب سابقة",desc:"جربت معاهد ودورات ودفعت مبالغ — وما تغيرت.",result:"من أول شهر: تحس بالفرق. المشكلة ما كانت فيك."}].map((item,i)=>(
      <Reveal key={i} d={i*0.1}><div style={{background:"var(--card)",border:"1px solid var(--card-b)",borderRadius:"20px",padding:"28px 24px",height:"100%",display:"flex",flexDirection:"column"}}>
        <div style={{fontSize:"2rem",marginBottom:"12px"}}><span className={item.cls}>{item.icon}</span></div>
        <h3 style={{fontSize:"1.125rem",fontWeight:800,color:"var(--t1)",marginBottom:"6px"}}>{item.title}</h3>
        <p style={{fontSize:"0.875rem",color:"var(--t3)",lineHeight:1.8,marginBottom:"14px",flex:1}}>{item.desc}</p>
        <div style={{padding:"12px",borderRadius:"12px",background:"var(--sky-bg)",border:"1px solid var(--sky-b)"}}>
          <div style={{fontSize:"0.75rem",color:SKY,fontWeight:700,marginBottom:"3px"}}>النتيجة المتوقعة:</div>
          <p style={{fontSize:"0.875rem",color:"var(--t2)",lineHeight:1.8}}>{item.result}</p>
        </div>
      </div></Reveal>))}
  </div>
</div></section>

{/* 6. مو للجميع */}
<section style={{padding:"60px 28px"}}><div style={{...mx,maxWidth:"750px"}}><Reveal>
  <div style={{textAlign:"center",padding:"44px 32px",borderRadius:"24px",border:"2px solid var(--red-b)",background:"var(--red-bg)"}}>
    <div style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.375rem,3.5vw,2.125rem)",fontWeight:900,color:"var(--t1)",marginBottom:"18px"}}>Fluentia <span style={{color:RED}}>مو لكل أحد</span></div>
    <p style={{color:"var(--t3)",fontSize:"1rem",lineHeight:2,marginBottom:"20px"}}>ما نقبل كل من يتقدم. نبحث عن طلاب عندهم:</p>
    <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"8px",marginBottom:"20px"}}>
      {["إرادة حقيقية","التزام بالحضور","احترام لزملائهم"].map((item,i)=>(<span key={i} style={{padding:"6px 14px",borderRadius:"100px",background:"var(--sky-bg)",border:"1px solid var(--sky-b)",color:SKY_L,fontSize:"0.875rem",fontWeight:600}}>✓ {item}</span>))}
    </div>
    <p style={{color:"var(--t3)",fontSize:"1rem",lineHeight:1.9,fontStyle:"italic"}}>إذا تبي مكان تدفع وتنام فيه — مو هنا.<br/>إذا تبي مكان يغيّر مستواك — <span style={{color:SKY,fontWeight:700}}>رحّبنا فيك.</span></p>
  </div>
</Reveal></div></section>

{/* 7. نحطّك بالمكان الصح */}
<section style={{padding:"80px 28px"}}><div style={{...mx,maxWidth:"900px"}}>
  <Reveal><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.75rem,4vw,2.75rem)",fontWeight:900,color:"var(--t1)"}}>نحطّك <span style={{color:SKY}}>بالمكان الصح</span></span><p style={{color:"var(--t3)",fontSize:"1rem",marginTop:"8px"}}>مو بس نعلمك — نفهمك.</p></Reveal>
  <div style={{display:"flex",flexDirection:"column",gap:"2px",marginTop:"32px"}}>
    {[{s:"1",t:"نفهم شخصيتك",d:"هل تستحي تسأل؟ تحتاج تشجيع؟ تحب المنافسة أو الهدوء؟",i:"🧠"},{s:"2",t:"نختار قروبك بعناية",d:"طلاب شخصياتهم تتناغم معك. ما فيه متنمر ولا كسول.",i:"👥"},{s:"3",t:"ندرّب مدربك عليك",d:"يعرف إنك تستحي تقول ما فهمت — فيتأكد بطريقة ذكية بدون إحراج.",i:"🎯"},{s:"4",t:"النتيجة: نخبة النخبة",d:"طلاب متميزين ومتعاونين ومتفاعلين. وأنت واحد منهم.",i:"⭐"}].map((item,i)=>(
      <Reveal key={i} d={i*0.1}><div style={{display:"flex",gap:"18px",padding:"24px 20px",background:i===3?"var(--sky-bg)":"var(--card)",border:"1px solid var(--card-b)",borderRadius:"14px",alignItems:"flex-start"}}>
        <div style={{width:"40px",height:"40px",borderRadius:"10px",background:"var(--sky-bg)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.25rem",flexShrink:0}}>{item.i}</div>
        <div><div style={{fontSize:"0.75rem",color:SKY,fontWeight:700,marginBottom:"3px"}}>الخطوة {item.s}</div><h3 style={{fontSize:"1.0625rem",fontWeight:700,color:"var(--t1)",marginBottom:"4px"}}>{item.t}</h3><p style={{fontSize:"0.875rem",color:"var(--t3)",lineHeight:1.8}}>{item.d}</p></div>
      </div></Reveal>))}
  </div>
</div></section>

{/* 8. ليش مختلفين */}
<section id="different" style={{padding:"80px 28px"}}><div style={mx}>
  <Reveal><div style={{display:"flex",alignItems:"baseline",gap:"12px",marginBottom:"44px"}}><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.75rem,4vw,2.75rem)",fontWeight:900,color:"var(--t1)"}}>ليش <span style={{color:SKY}}>مختلفين</span>؟</span><div style={{flex:1,height:"1px",background:`linear-gradient(90deg,var(--divider),transparent)`}}/></div></Reveal>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:"2px"}}>
    {[{n:"01",t:"خلال 3 شهور تتكلم بثقة",d:"التركيز على السبيكنج من أول يوم.",c:SKY},{n:"02",t:"مدربك معك يومياً",d:"يصحح أخطاءك ويتابع تقدمك كل يوم.",c:GOLD},{n:"03",t:"محتوى بدقة علمية",d:"مصمم بخبرة نفسية وعصبية ولغوية.",c:"#a78bfa"},{n:"04",t:"تشوف تطورك بالأرقام",d:"تقييمات دورية وتقارير تقدم حقيقية.",c:"#f472b6"}].map((item,i)=>(
      <Reveal key={i} d={i*0.08}><div style={{background:"var(--card)",border:"1px solid var(--card-b)",padding:"32px 24px",position:"relative",overflow:"hidden",transition:"all 0.4s",borderRadius:"2px"}} onMouseEnter={e=>{e.currentTarget.style.background="var(--card-h)";e.currentTarget.style.borderColor=item.c+"33"}} onMouseLeave={e=>{e.currentTarget.style.background="var(--card)";e.currentTarget.style.borderColor="var(--card-b)"}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:"2.5rem",fontWeight:900,color:item.c,opacity:0.1,position:"absolute",top:"10px",left:"14px"}}>{item.n}</div>
        <h3 style={{fontSize:"1.0625rem",fontWeight:800,color:"var(--t1)",marginBottom:"6px",position:"relative"}}>{item.t}</h3>
        <p style={{fontSize:"1rem",color:"var(--t3)",lineHeight:1.8,position:"relative"}}>{item.d}</p>
      </div></Reveal>))}
  </div>
</div></section>

{/* ═══ LMS — نظام التعلم الذكي ═══ */}
<section style={{padding:"80px 28px",position:"relative"}}><div style={mx}>
  <Reveal><div style={{textAlign:"center",marginBottom:"12px"}}><span style={{display:"inline-block",padding:"5px 14px",borderRadius:"100px",border:"1px solid var(--sky-b)",color:SKY,fontSize:"0.75rem",fontWeight:700}}>✦ حصرياً في طلاقة</span></div></Reveal>
  <Reveal d={0.1}><h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.5rem,4vw,2.5rem)",fontWeight:900,color:"var(--t1)",textAlign:"center",marginBottom:"12px",letterSpacing:"-0.5px",lineHeight:1.3}}>مدرب شخصي <span style={{color:SKY}}>+</span> نظام ذكي <span style={{color:SKY}}>=</span> نتائج <span style={{color:GOLD}}>مضاعفة</span></h2></Reveal>
  <Reveal d={0.15}><p style={{textAlign:"center",color:"var(--t3)",fontSize:"1rem",maxWidth:"460px",margin:"0 auto 44px",lineHeight:1.9}}>نظام تعلم متكامل يدعم مدربك — مش يستبدله. التكنولوجيا أداة تضاعف النتائج.</p></Reveal>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:"12px"}}>
    {[
      {icon:"📋",t:"واجبات أسبوعية ذكية",d:"النظام يصمم لك تمارين تناسب مستواك ومدربك يتابع تقدمك",c:SKY},
      {icon:"📊",t:"تقارير تقدّم بالأرقام",d:"تشوف تطورك الحقيقي أسبوع بأسبوع",c:SKY_L},
      {icon:"🤖",t:"مساعد ذكاء اصطناعي",d:"يساعدك تتمرن أي وقت — والمدرب يراجع ويوجّه",c:"#a78bfa"},
      {icon:"📱",t:"كل شي في مكان واحد",d:"واجبات، درجات، حضور، تقييمات المدرب",c:"#f472b6"},
      {icon:"🏆",t:"نظام تحفيز وإنجازات",d:"نقاط، شارات، مستويات تخليك ملتزم",c:GOLD},
      {icon:"📈",t:"لوحة تحكم شخصية",d:"تعرض رحلتك كاملة من أول يوم",c:GREEN},
    ].map((f,i)=>(
      <Reveal key={i} d={i*0.07}><div style={{background:"var(--card)",border:"1px solid var(--card-b)",borderRadius:"18px",padding:"28px 22px",transition:"all 0.4s",cursor:"default"}} onMouseEnter={e=>{e.currentTarget.style.background="var(--card-h)";e.currentTarget.style.borderColor=f.c+"40";e.currentTarget.style.transform="translateY(-3px)"}} onMouseLeave={e=>{e.currentTarget.style.background="var(--card)";e.currentTarget.style.borderColor="var(--card-b)";e.currentTarget.style.transform="translateY(0)"}}>
        <div style={{width:"44px",height:"44px",borderRadius:"12px",background:"var(--sky-bg)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.25rem",marginBottom:"16px"}}>{f.icon}</div>
        <h3 style={{fontSize:"1.0625rem",fontWeight:800,color:"var(--t1)",marginBottom:"6px"}}>{f.t}</h3>
        <p style={{fontSize:"0.875rem",color:"var(--t3)",lineHeight:1.9}}>{f.d}</p>
      </div></Reveal>))}
  </div>
  <Reveal d={0.4}><div style={{maxWidth:"620px",margin:"36px auto 0",textAlign:"center",padding:"16px 22px",borderRadius:"14px",background:"var(--sky-bg)",border:"1px solid var(--sky-b)"}}>
    <p style={{color:"var(--t2)",fontSize:"1rem",lineHeight:1.9}}>✦ <span style={{color:"var(--t1)",fontWeight:700}}>المدرب هو الأساس دائماً</span> — التكنولوجيا تدعم رحلتك، مش تستبدل العلاقة الشخصية مع مدربك.</p>
  </div></Reveal>
</div></section>

{/* MARQUEE */}
<div style={{overflow:"hidden",padding:"14px 0",borderTop:"1px solid var(--divider)",borderBottom:"1px solid var(--divider)"}}><div style={{display:"flex",animation:"marquee 20s linear infinite",width:"fit-content"}}>{Array(2).fill(["قرامر","سبيكنج","ريدنج","رايتنج","IELTS","نطق","مفردات","محادثة"]).flat().map((w,i)=>(<span key={i} style={{padding:"0 22px",fontSize:"1rem",color:"var(--marquee-c)",fontWeight:700,whiteSpace:"nowrap"}}>{w} <span style={{color:SKY,margin:"0 6px",opacity:0.4}}>·</span></span>))}</div></div>

{/* 9. المقارنة */}
<section style={{padding:"80px 28px"}}><div style={{...mx,maxWidth:"900px"}}><Reveal><div style={{borderRadius:"20px",overflow:"hidden",border:"1px solid var(--sky-b)"}}>
  <div style={{background:"var(--sky-bg)",padding:"18px",textAlign:"center"}}><span style={{fontFamily:"'Playfair Display',serif",fontSize:"1.125rem",fontWeight:900,color:"var(--t1)"}}>Fluentia مقابل <span style={{color:RED}}>المعاهد التقليدية</span></span></div>
  <div style={{padding:"4px"}}>{[
    {f:"السعر",us:`${fmt(PRICES.asas)} — ${fmt(PRICES.fardi_intensive)}`,them:"2,000 — 7,000+"},{f:"عدد الطلاب",us:"7 كحد أقصى",them:"15 — 30"},{f:"متابعة يومية",us:"✓ مباشرة",them:"✕"},{f:"المدرب",us:"سعودي متخصص",them:"غالباً غير سعودي"},{f:"فهم الشخصية",us:"✓ تقييم + قروب مناسب",them:"✕ عشوائي"},{f:"حصص فردية",us:"✓ مشمولة",them:"200+ ريال إضافي"},{f:"الالتزام",us:"شهري",them:"فصلي/سنوي"},
  ].map((r,i)=>(<div key={i} style={{display:"grid",gridTemplateColumns:"1.2fr 1fr 1fr",gap:"4px",padding:"11px 14px",background:i%2===0?"var(--card)":"transparent",borderRadius:"6px"}}><div style={{fontSize:"0.875rem",color:"var(--t2)",fontWeight:600}}>{r.f}</div><div style={{fontSize:"0.875rem",color:SKY,fontWeight:700,textAlign:"center"}}>{r.us}</div><div style={{fontSize:"0.875rem",color:RED,textAlign:"center",opacity:0.6}}>{r.them}</div></div>))}</div>
</div></Reveal></div></section>

{/* 10.5 الأرقام تتكلم */}
<section style={{padding:"60px 28px"}}><div style={{...mx,maxWidth:"900px"}}>
  <Reveal><div style={{textAlign:"center",marginBottom:"40px"}}><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.5rem,4vw,2.25rem)",fontWeight:900,color:"var(--t1)"}}>الأرقام <span style={{color:GOLD}}>تتكلم</span></span></div></Reveal>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:"16px"}}>
    {[
      {n:93,s:"%",label:"حسّوا بفرق خلال أول شهر",color:SKY},
      {n:100,s:"+",label:"طالب وطالبة سجّلوا معنا",color:SKY_L},
      {n:7,s:"",label:"طلاب فقط بكل كلاس",color:GOLD},
      {n:4.9,s:"",label:"تقييم من طلابنا",color:GREEN,noCount:true},
    ].map((item,i)=>(
      <Reveal key={i} d={i*0.1}><div style={{textAlign:"center",padding:"28px 16px",background:"var(--card)",border:"1px solid var(--card-b)",borderRadius:"18px"}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:"2.25rem",fontWeight:900,color:item.color,lineHeight:1,marginBottom:"8px"}}>{item.noCount?item.n+item.s:React.createElement(NumUp,{target:item.n,suffix:item.s})}</div>
        <div style={{fontSize:"0.875rem",color:"var(--t3)",lineHeight:1.6}}>{item.label}</div>
      </div></Reveal>))}
  </div>
</div></section>


{/* 11. آراء الطلاب */}
<section id="reviews" style={{padding:"80px 0",overflow:"hidden"}}>
  <div style={{...mx,marginBottom:"36px"}}><Reveal><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.75rem,4vw,2.5rem)",fontWeight:900,color:"var(--t1)"}}>آراء <span style={{color:"#f472b6"}}>طلابنا</span></span></Reveal></div>
  <div ref={sRef} className="hide-sb" style={{display:"flex",gap:"14px",overflowX:"auto",padding:"0 28px 16px",scrollSnapType:"x mandatory"}}>{reviews.map((rv,i)=>(
    <div key={i} onClick={()=>setTI(i)} style={{minWidth:"270px",maxWidth:"310px",flex:"0 0 auto",scrollSnapAlign:"center",background:tI===i?"var(--sky-bg)":"var(--card)",border:tI===i?"1px solid var(--sky-b)":"1px solid var(--card-b)",borderRadius:"18px",padding:"26px 20px",cursor:"pointer",transition:"all 0.4s"}}>
      <div style={{display:"inline-block",padding:"3px 10px",borderRadius:"100px",background:"var(--sky-bg)",color:SKY,fontSize:"0.75rem",fontWeight:700,marginBottom:"12px"}}>{rv.tag}</div>
      <p style={{color:"var(--t2)",fontSize:"1rem",lineHeight:2,marginBottom:"18px",minHeight:"60px"}}>"{rv.t}"</p>
      <div style={{borderTop:"1px solid var(--card-b)",paddingTop:"10px",display:"flex",alignItems:"center",gap:"10px"}}>
        <div style={{width:"28px",height:"28px",borderRadius:"50%",background:`linear-gradient(135deg,${SKY},${NAVY})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.75rem",fontWeight:800,color:"#fff"}}>{rv.n[0]}</div>
        <div><div style={{fontSize:"0.875rem",fontWeight:700,color:"var(--t1)"}}>{rv.n}</div><div style={{fontSize:"0.75rem",color:"var(--t3)"}}>{rv.r}</div></div>
      </div>
    </div>))}</div>
  <div style={{display:"flex",justifyContent:"center",gap:"5px",marginTop:"16px"}}>{reviews.map((_,i)=>(<div key={i} onClick={()=>setTI(i)} style={{width:tI===i?"24px":"7px",height:"4px",borderRadius:"100px",cursor:"pointer",transition:"all 0.4s",background:tI===i?SKY:"var(--card-b)"}}/>))}</div>
</section>

{/* 11.5 اكتشف مستواك */}
<section style={{padding:"60px 28px"}}><div style={{...mx,maxWidth:"700px"}}><Reveal>
  <div style={{background:"var(--sky-bg)",border:"2px solid var(--sky-b)",borderRadius:"24px",padding:"40px 32px",textAlign:"center",position:"relative",overflow:"hidden"}}>
    <div style={{position:"absolute",top:"-50px",right:"-50px",width:"200px",height:"200px",borderRadius:"50%",background:`radial-gradient(circle,var(--glow),transparent)`,pointerEvents:"none"}}/>
    <div style={{fontSize:"3rem",marginBottom:"16px"}}>📊</div>
    <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.375rem,3.5vw,2rem)",fontWeight:900,color:"var(--t1)",marginBottom:"12px"}}>اكتشف مستواك بـ <span style={{color:SKY}}>دقيقتين</span></h3>
    <p style={{color:"var(--t3)",fontSize:"1rem",lineHeight:1.8,marginBottom:"8px"}}>6 أسئلة سريعة — قرامر + فهم + مواقف حياتية</p>
    <p style={{color:"var(--t4)",fontSize:"1rem",marginBottom:"24px"}}>تعرف مستواك + المسار المناسب + الباقة الأنسب لك</p>
    <button onClick={()=>setShowQuiz(true)} style={{display:"inline-flex",alignItems:"center",gap:"8px",background:SKY,color:"#060e1c",padding:"14px 36px",borderRadius:"60px",fontSize:"1.0625rem",fontWeight:800,border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",boxShadow:"0 0 30px rgba(56,189,248,0.15)"}}>ابدأ الاختبار الآن ←</button>
    <div style={{marginTop:"12px",fontSize:"0.75rem",color:"var(--t4)"}}>مجاني 100% · النتيجة فورية</div>
  </div>
</Reveal></div></section>

{/* 12. قبل × بعد */}
<section style={{padding:"60px 28px"}}><div style={{...mx,maxWidth:"900px"}}>
  <Reveal><div style={{textAlign:"center",marginBottom:"36px"}}><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.5rem,4vw,2.25rem)",fontWeight:900,color:"var(--t1)"}}>قبل <span style={{color:RED}}>×</span> بعد <span style={{color:SKY}}>Fluentia</span></span></div></Reveal>
  {[{name:"الجوهرة",p:"6 شهور",b:"ما أعرف أقرأ ولا أتكلم",a:"قراءتها قريبة من المتحدثين الأصليين",bL:"مبتدئ",aL:"متقدم",pr:90},{name:"الهنوف",p:"3 شهور",b:"مستوى ضعيف",a:"فرق واضح وتقرأ أشياء أكاديمية",bL:"مبتدئ",aL:"متوسط+",pr:70}].map((s,i)=>(
    <Reveal key={i} d={i*0.1}><div style={{background:"var(--card)",border:"1px solid var(--card-b)",borderRadius:"18px",padding:"24px 20px",marginBottom:"12px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px",flexWrap:"wrap",gap:"6px"}}><span style={{fontSize:"1rem",fontWeight:700,color:"var(--t1)"}}>{s.name}</span><span style={{fontSize:"0.75rem",color:SKY,fontWeight:600,background:"var(--sky-bg)",padding:"3px 10px",borderRadius:"100px"}}>{s.p}</span></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:"10px",alignItems:"center"}}>
        <div style={{textAlign:"center"}}><div style={{fontSize:"0.75rem",color:RED,fontWeight:700}}>قبل</div><div style={{fontSize:"0.875rem",color:"var(--t2)",lineHeight:1.6,marginTop:"4px"}}>{s.b}</div></div>
        <div style={{fontSize:"1.375rem",color:SKY}}>→</div>
        <div style={{textAlign:"center"}}><div style={{fontSize:"0.75rem",color:SKY,fontWeight:700}}>بعد</div><div style={{fontSize:"0.875rem",color:"var(--t1)",lineHeight:1.6,fontWeight:600,marginTop:"4px"}}>{s.a}</div></div>
      </div>
      <div style={{marginTop:"14px",background:"var(--card)",borderRadius:"100px",height:"4px",overflow:"hidden"}}><div style={{width:s.pr+"%",height:"100%",background:`linear-gradient(90deg,${SKY},${SKY_L})`,borderRadius:"100px"}}/></div>
    </div></Reveal>))}
</div></section>


{/* 13. رحلتك معنا */}
<section id="journey" style={{padding:"80px 28px"}}><div style={{...mx,maxWidth:"750px"}}>
  <Reveal><div style={{textAlign:"center",marginBottom:"40px"}}><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.75rem,4vw,2.5rem)",fontWeight:900,color:"var(--t1)"}}>رحلتك <span style={{color:GREEN}}>معنا</span></span></div></Reveal>
  <div style={{position:"relative",paddingRight:"36px"}}>
    <div style={{position:"absolute",right:"14px",top:0,bottom:0,width:"2px",background:`linear-gradient(180deg,${SKY},transparent)`}}/>
    {[{s:"اليوم",t:"نتواصل معك",d:"فريقنا يتواصل معك على واتساب، يعرف هدفك ومستواك ووقتك، ويرشّح لك المسار والباقة المناسبة.",i:"🤝",c:SKY},{s:"أسبوع 1",t:"تنضم لقروبك",d:"7 طلاب مختارين بعناية.",i:"🚀",c:SKY_L},{s:"شهر 1",t:"تحس بالفرق",d:"القرامر يتوضح. تبدأ تكوّن جمل.",i:"💡",c:"#a78bfa"},{s:"شهر 3",t:"تتكلم بثقة",d:"محادثات حقيقية وقراءة وكتابة.",i:"💪",c:GOLD},{s:"شهر 6+",t:"طلاقة حقيقية",d:"جاهز لـ IELTS أو الوظيفة.",i:"🎯",c:GREEN}].map((item,i)=>(
      <Reveal key={i} d={i*0.08}><div style={{position:"relative",marginBottom:"28px",paddingRight:"28px"}}>
        <div style={{position:"absolute",right:"-36px",top:"2px",width:"26px",height:"26px",borderRadius:"50%",background:"var(--bg)",border:"2px solid "+item.c,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.875rem",zIndex:1}}>{item.i}</div>
        <div style={{fontSize:"0.75rem",color:item.c,fontWeight:700}}>{item.s}</div>
        <div style={{fontSize:"1.0625rem",fontWeight:800,color:"var(--t1)",marginBottom:"3px"}}>{item.t}</div>
        <div style={{fontSize:"0.875rem",color:"var(--t3)",lineHeight:1.8}}>{item.d}</div>
      </div></Reveal>))}
  </div>
</div></section>

{/* 14. المدرّب */}
<section style={{padding:"60px 28px"}}><div style={{...mx,maxWidth:"700px"}}><Reveal>
  <div style={{display:"flex",gap:"20px",alignItems:"center",padding:"32px 24px",background:"var(--card)",border:"1px solid var(--card-b)",borderRadius:"20px",flexWrap:"wrap"}}>
    <div style={{width:"70px",height:"70px",borderRadius:"50%",background:`linear-gradient(135deg,${SKY},${NAVY})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.75rem",flexShrink:0}}>👨‍🏫</div>
    <div style={{flex:1,minWidth:"220px"}}>
      <div style={{fontSize:"0.75rem",color:SKY,fontWeight:700,marginBottom:"3px"}}>أكاديمية طلاقة</div>
      <h3 style={{fontSize:"1.125rem",fontWeight:800,color:"var(--t1)",marginBottom:"6px"}}>فريق طلاقة</h3>
      <p style={{fontSize:"0.875rem",color:"var(--t3)",lineHeight:1.9}}>منهج Fluentia: وجهة لتعلّم الإنجليزية بدقة علمية وجودة لا تقبل التنازل.</p>
    </div>
  </div>
</Reveal></div></section>

{/* 15. المسارات */}
<section id="paths" style={{padding:"60px 28px"}}><div style={mx}>
  <Reveal><div style={{textAlign:"center",marginBottom:"16px"}}><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.75rem,4vw,2.75rem)",fontWeight:900,color:"var(--t1)"}}>حدد <span style={{color:SKY}}>مسارك</span></span></div>
  <div style={{textAlign:"center",marginBottom:"40px"}}><div style={{display:"inline-flex",gap:"24px",flexWrap:"wrap",justifyContent:"center"}}>
    <div style={{padding:"10px 20px",borderRadius:"12px",background:"var(--sky-bg)",border:"1px solid var(--sky-b)"}}><div style={{fontSize:"1rem",fontWeight:800,color:SKY,marginBottom:"2px"}}>المسار = وش تتعلم</div><div style={{fontSize:"0.75rem",color:"var(--t3)"}}>تأسيس من الصفر؟ تطوير؟ IELTS؟</div></div>
    <div style={{padding:"10px 20px",borderRadius:"12px",background:"rgba(251,191,36,0.06)",border:"1px solid rgba(251,191,36,0.12)"}}><div style={{fontSize:"1rem",fontWeight:800,color:GOLD,marginBottom:"2px"}}>الباقة = كيف تتعلم</div><div style={{fontSize:"0.75rem",color:"var(--t3)"}}>كم متابعة؟ كم حصة فردية؟</div></div>
  </div></div></Reveal>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:"14px"}}>
    {[
      {icon:"📗",title:"تأسيس",desc:"تبدأ من الصفر وتبني أساس متين",who:"ما عندك أساس أو أساسك ضعيف جداً",rec:"طلاقة أو تميّز",recNote:"تحتاج متابعة يومية وحصص فردية",color:SKY,path:"تأسيس"},
      {icon:"📘",title:"تطوير",desc:"عندك أساس وتبي ترفع مستواك",who:"تفهم شوي بس تبي تتكلم وتكتب بثقة",rec:"طلاقة أو تميّز",recNote:"حسب السرعة اللي تبيها",color:SKY_L,path:"تطوير"},
      {icon:"📙",title:"IELTS",desc:"تدريب مكثف على الاختبار",who:"عندك أساس متين وجاهز تتدرب",rec:"دورة IELTS المخصصة",recNote:`${fmt(PRICES.fardi)} ريال شهرياً`,color:GOLD,path:"IELTS"},
    ].map((item,i)=>(
      <Reveal key={i} d={i*0.1}><div style={{background:"var(--card)",border:"1px solid var(--card-b)",borderRadius:"20px",padding:"28px 24px",height:"100%",display:"flex",flexDirection:"column"}}>
        <div style={{fontSize:"2rem",marginBottom:"10px"}}>{item.icon}</div>
        <h3 style={{fontSize:"1.125rem",fontWeight:800,color:item.color,marginBottom:"6px"}}>{item.title}</h3>
        <p style={{fontSize:"1rem",color:"var(--t2)",lineHeight:1.8,marginBottom:"12px"}}>{item.desc}</p>
        <div style={{fontSize:"0.75rem",color:"var(--t3)",marginBottom:"12px"}}>مناسب لك إذا: <span style={{color:"var(--t2)"}}>{item.who}</span></div>
        <div style={{padding:"12px",borderRadius:"12px",background:"var(--sky-bg)",border:"1px solid var(--sky-b)",marginBottom:"16px",flex:1}}>
          <div style={{fontSize:"0.75rem",color:SKY,fontWeight:700,marginBottom:"3px"}}>الباقة المقترحة:</div>
          <div style={{fontSize:"1rem",color:"var(--t1)",fontWeight:700}}>{item.rec}</div>
          <div style={{fontSize:"0.75rem",color:"var(--t3)",marginTop:"2px"}}>{item.recNote}</div>
        </div>
        {item.path==="IELTS"&&<div style={{padding:"10px",borderRadius:"10px",background:"rgba(251,191,36,0.04)",border:"1px solid rgba(251,191,36,0.1)",marginBottom:"14px"}}><p style={{fontSize:"0.75rem",color:GOLD,lineHeight:1.7}}>⚠️ ينصح بأساس متين قبل دخول مسار IELTS. إذا مستواك مبتدئ ابدأ بالتأسيس أولاً.</p></div>}
        <a href="#pricing" style={{display:"block",width:"100%",padding:"12px",borderRadius:"12px",background:"var(--sky-bg)",border:"1px solid var(--sky-b)",color:SKY,fontSize:"1rem",fontWeight:700,cursor:"pointer",fontFamily:"'Tajawal',sans-serif",textAlign:"center"}}>شوف الباقات المناسبة ↓</a>
      </div></Reveal>))}
  </div>
</div></section>

{/* 16. PRICING */}
{(()=>{
  const C={sk:SKY,sl:SKY_L,gd:GOLD,nd:"var(--bg2)",nb:"var(--bg)"};
  const renderPackageCard=(pk,idx)=>{const isH=hC===pk.id,isP=pk.pop,isPr=pk.prem;const ac=isP?C.sk:isPr?C.gd:"var(--t3)";const isStarter=pk.section==="starter";return(
    <Reveal key={pk.id} d={idx*0.08} style={{flex:isStarter?"1 1 320px":"1 1 300px",maxWidth:isStarter?"380px":"340px",minWidth:"260px",display:"flex"}}>
      <div onMouseEnter={()=>setHC(pk.id)} onMouseLeave={()=>setHC(null)} style={{width:"100%",borderRadius:"20px",overflow:"hidden",background:"var(--glass)",backdropFilter:"var(--glass-blur)",border:isP?"2px solid "+C.sk+"44":isPr?"2px solid "+C.gd+"33":"1px solid var(--glass-b)",transform:isP?"scale(1.04)":isH?"scale(1.02)":"scale(1)",transition:"all 0.4s",boxShadow:isP?"0 25px 60px rgba(56,189,248,0.06), 0 0 0 1px rgba(56,189,248,0.1)":isPr?"0 25px 60px rgba(251,191,36,0.04)":isH?"0 15px 40px var(--shadow)":"none",animation:isP?"rgbBorder 4s ease-in-out infinite":isPr?"rgbBorder 4s ease-in-out infinite 2s":"none",display:"flex",flexDirection:"column"}}>
        {isPr&&<div style={{background:C.gd,color:"#060e1c",textAlign:"center",padding:"9px",fontSize:"0.75rem",fontWeight:800}}>💎 الأفضل إطلاقاً · VIP 💎</div>}
        <div style={{padding:"26px 22px",flex:1,display:"flex",flexDirection:"column"}}>
          <div style={{fontSize:"0.75rem",fontWeight:700,color:ac,marginBottom:"3px"}}>{pk.sub}</div>
          <h3 style={{fontSize:"1.375rem",fontWeight:900,color:"var(--t1)",marginBottom:"4px"}}>{pk.nm}</h3>
          {pk.seats&&!pk.slug&&<span style={{display:"inline-block",width:"fit-content",marginBottom:"12px",fontSize:"0.75rem",fontWeight:700,color:RED,background:"rgba(239,68,68,0.1)",padding:"3px 8px",borderRadius:"100px"}}>باقي {pk.seats} مقاعد</span>}
          <div style={{display:"flex",alignItems:"baseline",gap:"6px",marginBottom:"20px",paddingBottom:"16px",borderBottom:"1px solid var(--card-b)"}}>
            {typeof pk.pr==='string'?(<><span style={{fontSize:"2rem",fontWeight:800,color:"#f8fafc",lineHeight:1}}>{pk.pr}</span><span style={{color:"#94a3b8",fontSize:"1rem"}}>ر.س / شهرياً</span></>):(<><span style={{fontFamily:"'Playfair Display',serif",fontSize:"2.625rem",fontWeight:900,color:"var(--t1)",lineHeight:1}}>{pk.pr.toLocaleString()}</span><span style={{color:"var(--t3)",fontSize:"1.0625rem"}}>ريال / شهرياً</span></>)}
          </div>
          {pk.priceNote&&<div style={{fontSize:"0.75rem",color:"#64748b",marginTop:"-14px",marginBottom:"14px"}}>* {pk.priceNote}</div>}
          <div style={{flex:1,marginBottom:"18px"}}>{pk.f.map((ft,i)=>(<div key={i} style={{display:"flex",alignItems:"flex-start",gap:"8px",marginBottom:"8px",opacity:ft.ok?1:0.4}}>
            <span style={{fontSize:"0.875rem",color:ft.ok?(ft.hl?ac:GREEN):RED,flexShrink:0,marginTop:"2px"}}>{ft.ok?"✓":"✗"}</span>
            <div><span style={{fontSize:"0.875rem",color:ft.ok?"var(--t2)":"var(--t4)",fontWeight:ft.hl?600:300,textDecoration:ft.ok?"none":"line-through"}}>{ft.t}</span>{ft.sub&&<div style={{fontSize:"0.75rem",color:ft.hl?ac:"var(--t4)",marginTop:"1px"}}>{ft.sub}</div>}</div>
          </div>))}</div>
          {pk.slug&&<BuyButton slug={pk.slug} src="legacy_home" className="dcb-card"/>}
          <button onClick={()=>openReg(pk.nm,"")} style={{display:"block",textAlign:"center",width:"100%",padding:"13px",marginTop:pk.slug?"10px":0,borderRadius:"14px",fontSize:"1rem",fontWeight:800,background:pk.slug?"transparent":isP?C.sk:isPr?C.gd:"var(--card-h)",color:pk.slug?"var(--t2)":isP||isPr?"#060e1c":"var(--t2)",border:pk.slug?"1px solid var(--glass-b)":"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>{pk.cta||"ابدأ مجاناً"}</button>
          <div style={{textAlign:"center",marginTop:"6px",color:"var(--t3)",fontSize:"0.75rem",lineHeight:1.5}}>{pk.note}</div>
        </div>
      </div>
    </Reveal>)};
  return(
<section id="pricing" style={{padding:"80px 28px",background:`linear-gradient(180deg,${C.nd},${C.nb})`}}>
  <div style={mx}>
    <Reveal>
      <div style={{textAlign:"center",marginBottom:"48px"}}>
        <span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.875rem,5vw,3rem)",fontWeight:900,color:"#fff",display:"block",marginBottom:"10px"}}>اختر <span style={{color:C.sk}}>باقتك</span></span>
        <p style={{color:"#778899",fontSize:"1.0625rem",maxWidth:"520px",marginInline:"auto",lineHeight:1.7}}>5 باقات في قسمين — اختر اللي يناسب وضعك وهدفك</p>
      </div>
    </Reveal>

    {/* ─── القسم الأول: للبداية والمرونة ─── */}
    <Reveal><div style={{textAlign:"right",maxWidth:"1100px",margin:"0 auto 20px"}}>
      <div style={{display:"inline-flex",alignItems:"center",gap:"10px",padding:"6px 16px",borderRadius:"100px",background:"rgba(148,163,184,0.08)",border:"1px solid rgba(148,163,184,0.15)"}}>
        <span style={{width:"6px",height:"6px",borderRadius:"50%",background:"#94a3b8"}}/>
        <span style={{fontSize:"1rem",fontWeight:700,color:"#cbd5e1"}}>للبداية والمرونة</span>
      </div>
    </div></Reveal>
    <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"18px",maxWidth:"1100px",margin:"0 auto 56px",alignItems:"stretch"}}>
      {pkgs.filter(p=>p.section==="starter").map((pk,idx)=>renderPackageCard(pk,idx))}
    </div>

    {/* ─── القسم الثاني: للجدية والتمكّن ─── */}
    <Reveal><div style={{textAlign:"right",maxWidth:"1100px",margin:"0 auto 20px"}}>
      <div style={{display:"inline-flex",alignItems:"center",gap:"10px",padding:"6px 16px",borderRadius:"100px",background:"rgba(56,189,248,0.08)",border:"1px solid rgba(56,189,248,0.2)"}}>
        <span style={{width:"6px",height:"6px",borderRadius:"50%",background:C.sk}}/>
        <span style={{fontSize:"1rem",fontWeight:700,color:C.sl}}>للجدية والتمكّن</span>
      </div>
    </div></Reveal>
    <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"18px",maxWidth:"1200px",margin:"0 auto",alignItems:"stretch"}}>
      {pkgs.filter(p=>p.section==="serious").map((pk,idx)=>renderPackageCard(pk,idx))}
    </div>

    {/* ─── IELTS ─── */}
    <div style={{display:"flex",justifyContent:"center",marginTop:"32px"}}>
      <Reveal d={0.2} style={{flex:"0 1 400px",display:"flex"}}>
        <div style={{width:"100%",borderRadius:"20px",overflow:"hidden",background:"var(--glass)",backdropFilter:"var(--glass-blur)",border:"1px solid rgba(239,68,68,0.2)",display:"flex",flexDirection:"column"}}>
          <div style={{background:`linear-gradient(135deg,${RED},#dc2626)`,color:"#fff",textAlign:"center",padding:"9px",fontSize:"0.75rem",fontWeight:800,letterSpacing:"1px"}}>🎯 مسار IELTS المتخصص</div>
          <div style={{padding:"26px 22px",flex:1,display:"flex",flexDirection:"column"}}>
            <h3 style={{fontSize:"1.375rem",fontWeight:900,color:"var(--t1)",marginBottom:"4px"}}>دورة IELTS</h3>
            <div style={{display:"flex",alignItems:"baseline",gap:"6px",marginBottom:"20px",paddingBottom:"16px",borderBottom:"1px solid var(--card-b)"}}>
              <span style={{fontFamily:"'Playfair Display',serif",fontSize:"2.375rem",fontWeight:900,color:"var(--t1)",lineHeight:1}}>{fmt(PRICES.fardi)}</span>
              <span style={{color:"var(--t3)",fontSize:"0.75rem"}}>ر.س/شهرياً</span>
            </div>
            <div style={{flex:1,marginBottom:"18px"}}>{["تدريب مباشر على المهارات الأربع","استراتيجيات حل الأسئلة وإدارة الوقت","اختبارات تجريبية مكثفة","حصص فردية + متابعة يومية","تقارير أسبوعية بتقدمك"].map((ft,i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"8px"}}><span style={{fontSize:"0.875rem",color:GOLD}}>✓</span><span style={{fontSize:"0.875rem",color:"var(--t2)",fontWeight:600}}>{ft}</span></div>))}</div>
            <div style={{padding:"10px",borderRadius:"10px",background:"rgba(251,191,36,0.04)",border:"1px solid rgba(251,191,36,0.1)",marginBottom:"14px"}}><p style={{fontSize:"0.75rem",color:GOLD,lineHeight:1.7}}>⚠️ يُنصح بأساس متين قبل الدخول.</p></div>
            <button onClick={()=>openReg("IELTS","IELTS")} style={{display:"block",textAlign:"center",width:"100%",padding:"13px",borderRadius:"14px",fontSize:"1rem",fontWeight:800,background:`linear-gradient(135deg,${RED},#dc2626)`,color:"#fff",border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>ابدأ الآن — IELTS ←</button>
          </div>
        </div>
      </Reveal>
    </div>

    {/* ─── مقارنة مختصرة ─── */}
    <Reveal d={0.2}><div style={{maxWidth:"900px",margin:"56px auto 0",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:"16px"}}>
      <div style={{background:"rgba(56,189,248,0.04)",border:"1px solid rgba(56,189,248,0.15)",borderRadius:"16px",padding:"22px 24px"}}>
        <div style={{fontSize:"1rem",color:C.sk,fontWeight:700,marginBottom:"6px"}}>🌟 ليش تميّز؟</div>
        <p style={{color:"#aabbcc",fontSize:"1rem",lineHeight:1.8,margin:0}}>لأنها توازن مثالي — نتائج مكثفة بسعر معقول. 4 حصص فردية مجدولة شهرياً + متابعة أسبوعية = تقدم ملموس في أقل وقت.</p>
      </div>
      <div style={{background:"rgba(251,191,36,0.04)",border:"1px solid rgba(251,191,36,0.2)",borderRadius:"16px",padding:"22px 24px"}}>
        <div style={{fontSize:"1rem",color:C.gd,fontWeight:700,marginBottom:"6px"}}>💎 ليش التدريب الشخصي المباشر هي الأفضل إطلاقاً؟</div>
        <p style={{color:"#aabbcc",fontSize:"1rem",lineHeight:1.8,margin:0}}>تختار مدربك بنفسك، حصص فردية غير محدودة بوتيرة عالية، تدريب على مقابلات العمل والعروض والتحدث أمام الجمهور. للي يبي نتائج سريعة لأهداف محددة.</p>
      </div>
    </div></Reveal>

    {/* Bottom note */}
    <div style={{textAlign:"center",marginTop:"36px",color:"#667788",fontSize:"1rem"}}>جميع الباقات: دفع شهري بدون التزام · إمكانية تغيير الباقة في أي وقت</div>
  </div>
</section>
)})()}

{/* 17. FAQ */}
<section id="faq" style={{padding:"80px 28px"}}><div style={{...mx,maxWidth:"680px"}}>
  <Reveal><span style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.75rem,4vw,2.5rem)",fontWeight:900,color:"var(--t1)",display:"block",marginBottom:"32px"}}>أسئلة <span style={{color:SKY}}>شائعة</span></span></Reveal>
  {fqs.map((f,i)=>(<Reveal key={i} d={i*0.04}><div onClick={()=>setFO(fO===i?null:i)} style={{borderBottom:"1px solid var(--card-b)",cursor:"pointer",padding:"16px 0"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"14px"}}><span style={{fontSize:"1rem",fontWeight:600,color:fO===i?SKY:"var(--t1)",transition:"color 0.3s"}}>{f.q}</span><span style={{color:SKY,fontSize:"1.125rem",transition:"transform 0.3s",transform:fO===i?"rotate(45deg)":"rotate(0)",flexShrink:0}}>+</span></div>
    <div style={{maxHeight:fO===i?"250px":"0",overflow:"hidden",transition:"max-height 0.4s ease"}}><p style={{color:"var(--t3)",fontSize:"1rem",lineHeight:1.9,paddingTop:"10px"}}>{f.a}</p></div>
  </div></Reveal>))}
</div></section>

{/* 18. FINAL CTA */}
<section style={{padding:"100px 28px",textAlign:"center",position:"relative"}}>
  <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:"350px",height:"350px",borderRadius:"50%",background:`radial-gradient(circle,var(--glow),transparent 60%)`,animation:"glow 5s ease-in-out infinite",pointerEvents:"none"}}/>
  <Reveal>
    <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(1.875rem,6vw,3.125rem)",fontWeight:900,color:"var(--t1)",marginBottom:"16px",letterSpacing:"-1px",lineHeight:1.1}}>كل يوم تأخره<br/><span style={{color:SKY}}>يبعدك عن هدفك</span></h2>
    <p style={{color:"var(--t3)",fontSize:"1.0625rem",lineHeight:1.8,marginBottom:"32px",maxWidth:"400px",marginInline:"auto"}}>الباقي عليك خطوة وحدة — اختر باقتك وابدأ.<br/>بدون أي التزام. الدفع شهري.</p>
    <button onClick={goPrice} style={{display:"inline-flex",alignItems:"center",gap:"8px",background:SKY,color:"#060e1c",padding:"16px 40px",borderRadius:"60px",fontSize:"1.125rem",fontWeight:800,boxShadow:"0 0 60px rgba(56,189,248,0.12)",border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif"}}>اختر باقتك الآن ←</button>
    <div style={{marginTop:"12px",color:"var(--t3)",fontSize:"0.875rem"}}>+966 55 866 9974</div>
  </Reveal>
</section>

{/* PARTNERS BANNER */}
<section style={{position:"relative",padding:"60px 28px",overflow:"hidden",background:"linear-gradient(135deg,#92400e,#b45309,#d97706)"}}>
  <div style={{position:"absolute",inset:0,opacity:0.1,backgroundImage:"radial-gradient(circle at 20% 50%, white 0%, transparent 50%), radial-gradient(circle at 80% 50%, white 0%, transparent 50%)"}}/>
  <div style={{...mx,position:"relative",textAlign:"center",color:"#fff"}}>
    <div style={{display:"inline-flex",alignItems:"center",gap:"8px",background:"rgba(255,255,255,0.15)",backdropFilter:"blur(8px)",padding:"6px 16px",borderRadius:"100px",fontSize:"1rem",marginBottom:"16px",fontFamily:"'Tajawal',sans-serif"}}>
      <span>✨</span><span>برنامج جديد</span>
    </div>
    <h2 style={{fontSize:"clamp(1.625rem,5vw,2.875rem)",fontWeight:900,marginBottom:"12px",fontFamily:"'Tajawal',sans-serif",lineHeight:1.2}}>اربح 100 ريال عن كل طالب</h2>
    <p style={{fontSize:"clamp(1rem,2.5vw,1.25rem)",color:"rgba(255,255,255,0.9)",marginBottom:"28px",maxWidth:"550px",marginInline:"auto",lineHeight:1.7,fontFamily:"'Tajawal',sans-serif"}}>انضم لبرنامج شركاء طلاقة. شارك رابطك الخاص واحصل على عمولة شهرية عن كل طالب ينضم عبرك.</p>
    <a href="/partners" style={{display:"inline-flex",alignItems:"center",gap:"8px",background:"#fff",color:"#92400e",fontWeight:800,padding:"14px 32px",borderRadius:"100px",fontSize:"1.0625rem",boxShadow:"0 10px 40px rgba(0,0,0,0.2)",transition:"transform 0.2s",fontFamily:"'Tajawal',sans-serif"}} onMouseEnter={e=>e.currentTarget.style.transform="scale(1.05)"} onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}>اعرف أكثر عن البرنامج ←</a>
  </div>
</section>

{/* FOOTER */}
<footer style={{padding:"40px 28px 24px",borderTop:"1px solid var(--divider)",background:"var(--bg2)",marginTop:"40px"}}>
  <div style={{maxWidth:"1100px",margin:"0 auto"}}>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"28px",marginBottom:"28px"}}>
      <div>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:"1.5rem",fontWeight:900,color:"var(--t1)",marginBottom:"10px"}}>
          <span style={{color:SKY}}>F</span>luentia
        </div>
        <p style={{fontSize:"0.875rem",color:"var(--t3)",lineHeight:1.7,maxWidth:"260px",fontFamily:"'Tajawal',sans-serif",margin:0}}>
          أكاديمية طلاقة — تعلَّم الإنجليزي مع مدربين ومدربات سعوديين محترفين في مجموعات صغيرة.
        </p>
      </div>
      <div>
        <div style={{fontSize:"0.875rem",fontWeight:800,color:"var(--t2)",marginBottom:"10px",fontFamily:"'Tajawal',sans-serif"}}>الأكاديمية</div>
        <ul style={{listStyle:"none",padding:0,margin:0,display:"flex",flexDirection:"column",gap:"8px"}}>
          <li><a href="/" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>الرئيسية</a></li>
          <li><a href="/about" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>من نحن</a></li>
          <li><a href="/partners" style={{color:"#D4AF37",fontSize:"0.875rem",textDecoration:"none",fontWeight:600,fontFamily:"'Tajawal',sans-serif"}}>برنامج الشركاء</a></li>
          <li><a href="https://app.fluentia.academy" target="_blank" rel="noopener noreferrer" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>منصة الطلاب</a></li>
        </ul>
      </div>
      <div>
        <div style={{fontSize:"0.875rem",fontWeight:800,color:"var(--t2)",marginBottom:"10px",fontFamily:"'Tajawal',sans-serif"}}>قانوني</div>
        <ul style={{listStyle:"none",padding:0,margin:0,display:"flex",flexDirection:"column",gap:"8px"}}>
          <li><a href="/privacy" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>سياسة الخصوصية</a></li>
          <li><a href="/terms" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>الشروط والأحكام</a></li>
          <li><a href="/subscription-policy" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>سياسة الاشتراك والإلغاء والاسترداد</a></li>
          <li><a href="/complaints" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>الشكاوى والمقترحات</a></li>
          <li><a href="/partners/terms" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>شروط الشركاء</a></li>
        </ul>
      </div>
      <div>
        <div style={{fontSize:"0.875rem",fontWeight:800,color:"var(--t2)",marginBottom:"10px",fontFamily:"'Tajawal',sans-serif"}}>تواصل</div>
        <ul style={{listStyle:"none",padding:0,margin:0,display:"flex",flexDirection:"column",gap:"8px"}}>
          <li><a href={buildWhatsAppUrl(WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>WhatsApp</a></li>
          <li><a href="mailto:hi@fluentia.academy" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none",fontFamily:"'Tajawal',sans-serif"}}>hi@fluentia.academy</a></li>
          <li><a href={TT} target="_blank" rel="noopener noreferrer" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none"}}>TikTok</a></li>
          <li><a href={IG} target="_blank" rel="noopener noreferrer" style={{color:"var(--t3)",fontSize:"0.875rem",textDecoration:"none"}}>Instagram</a></li>
        </ul>
      </div>
    </div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:"20px",borderTop:"1px solid var(--divider)",flexWrap:"wrap",gap:"10px"}}>
      <span style={{color:"var(--t4)",fontSize:"0.75rem",fontFamily:"'Tajawal',sans-serif"}}>© 2026 أكاديمية طلاقة. جميع الحقوق محفوظة.</span>
      <span style={{color:"var(--t4)",fontSize:"0.75rem",display:"flex",gap:"12px",alignItems:"center",flexWrap:"wrap",fontFamily:"'Tajawal',sans-serif"}}>
        {visitors&&<span style={{direction:"ltr"}}>👁 {visitors.toLocaleString()}</span>}
      </span>
    </div>
    <LegalFooter style={{marginTop:"18px",color:"var(--t4)"}} />
  </div>
</footer>

{/* BACK TO TOP */}
{scrollY>600&&<button onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} style={{position:"fixed",bottom:"22px",right:"22px",zIndex:999,width:"42px",height:"42px",borderRadius:"50%",background:"var(--glass)",border:"1px solid var(--glass-b)",backdropFilter:"var(--glass-blur)",display:"flex",alignItems:"center",justifyContent:"center",color:SKY,fontSize:"1.125rem",cursor:"pointer",transition:"all 0.3s",boxShadow:"0 4px 15px var(--shadow)"}}>↑</button>}

{/* DOT NAVIGATOR (desktop) */}
{scrollY>400&&<div className="dot-nav">{navSections.map(s=>(
  <div key={s.id} className={"dot"+(activeSection===s.id?" active":"")} onClick={()=>{const el=document.getElementById(s.id);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})}}>
    <span className="dot-label">{s.label}</span>
  </div>
))}</div>}

{/* MOBILE SECTIONS MENU */}
{scrollY>400&&<>
  <button className="mobile-sections-btn" onClick={()=>setShowSections(!showSections)} style={{position:"fixed",bottom:"82px",right:"22px",zIndex:999,width:"42px",height:"42px",borderRadius:"50%",background:"var(--glass)",border:"1px solid var(--glass-b)",backdropFilter:"var(--glass-blur)",display:"none",alignItems:"center",justifyContent:"center",color:SKY,fontSize:"1.0625rem",cursor:"pointer",boxShadow:"0 4px 15px var(--shadow)"}}>☰</button>
  {showSections&&<div className="mobile-sections-btn" onClick={()=>setShowSections(false)} style={{position:"fixed",bottom:"130px",right:"22px",zIndex:999,background:"var(--popup)",border:"1px solid var(--glass-b)",backdropFilter:"var(--glass-blur)",borderRadius:"16px",padding:"12px 6px",display:"none",flexDirection:"column",gap:"2px",boxShadow:"0 10px 30px var(--shadow)",maxHeight:"60vh",overflowY:"auto"}}>
    {navSections.map(s=>(<button key={s.id} onClick={()=>{const el=document.getElementById(s.id);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});setShowSections(false)}} style={{background:activeSection===s.id?"var(--sky-bg)":"transparent",border:"none",borderRadius:"10px",padding:"10px 16px",fontSize:"1rem",fontWeight:activeSection===s.id?700:500,color:activeSection===s.id?SKY:"var(--t2)",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",textAlign:"right",whiteSpace:"nowrap",transition:"all 0.2s"}}>{s.label}</button>))}
  </div>}
</>}

{/* MINI CHAT */}
<div style={{position:"fixed",bottom:"80px",left:"22px",zIndex:999,display:"flex",alignItems:"center",gap:"8px",opacity:scrollY>400?1:0,transform:scrollY>400?"translateX(0)":"translateX(-20px)",transition:"all 0.4s",pointerEvents:scrollY>400?"auto":"none"}}>
  <a href={buildWhatsAppUrl(WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" style={{background:"var(--glass)",backdropFilter:"var(--glass-blur)",border:"1px solid var(--glass-b)",borderRadius:"100px",padding:"8px 16px",fontSize:"0.875rem",color:"var(--t1)",fontWeight:600,boxShadow:"0 4px 15px var(--shadow)",display:"flex",alignItems:"center",gap:"6px",fontFamily:"'Tajawal',sans-serif"}}>
    <span style={{fontSize:"1rem"}}>💬</span> محتاج مساعدة؟
  </a>
</div>

{/* FLOATING WA */}
<a href={buildWhatsAppUrl(WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" style={{position:"fixed",bottom:"22px",left:"22px",zIndex:999,width:"52px",height:"52px",borderRadius:"50%",background:"linear-gradient(135deg,#25D366,#128C7E)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:"1.375rem",animation:"pulse2 2s infinite"}}>💬</a>

</div>{/* end theme container */}
</div>)}


/* ═══════════════════════════════════════════════════════════════
   APP ROUTER
   ═══════════════════════════════════════════════════════════════ */

function AppRoutes(){
  const location = useLocation();

  // index.html's gtag('config') already sends the landing page_view; this effect
  // only reports in-app navigations after it (it used to send the first one twice).
  const firstView = useRef(true);
  useEffect(() => {
    if (firstView.current) { firstView.current = false; return; }
    if (window.gtag) {
      window.gtag('config', 'G-19G2SJ1WYL', {
        page_path: location.pathname,
        ...experimentParams(),
      });
    }
  }, [location]);

  useEffect(() => {
    // Fire TikTok ViewContent on initial page load (upper-funnel signal).
    // No PII at this stage — goes through the helper so all ttq.track
    // calls in src/ live in src/lib/tiktokPixel.js.
    // Not on the homepage previews (/preview*) nor the private dark homepage (/home-dark): PageView only there
    // (index.html's own guard silences /home-dark too). `/` and everything else fires. Phase 3: the old pattern
    // did not match /preview-light, so the light preview relied on the guard alone.
    if (/^\/(preview|home-dark)(\/|$)/.test(window.location.pathname)) return;
    fireTikTokViewContent();
  }, []); // empty dependency array = fire once on mount

  // OpenAI Ads pixel page_viewed: the landing view AND every in-app navigation
  // (the oaiq snippet in index.html sends none by itself). Keyed on the path, so a
  // query/hash change on the same page is not a new view. A short wait lets the
  // page's <Helmet> title land first; a redirect that leaves at once sends nothing.
  useEffect(() => {
    const path = location.pathname;
    const t = setTimeout(() => trackOpenAIPageView(path, document.title), 250);
    return () => clearTimeout(t);
  }, [location.pathname]);

  return(
    <Routes>
      <Route path="/v2" element={<Suspense fallback={VFallback}><LandingV2 /></Suspense>} />
      <Route path="/aurora" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#070b14'}} />}><AuroraHero /></Suspense>} />
      <Route path="/legacy" element={<HomePage />} />
      {/* Homepage = the cinematic landing (HOME_VARIANT). The V5 "Dawn Stage"
          homepage it replaced stays at /classic (noindex) for rollback. */}
      <Route path="/" element={HOMEPAGE_VERSION === "cinema"
        ? <Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><CinemaPreview seoPath="/" /></Suspense>
        : HOMEPAGE_VERSION === "light"
        ? <Suspense fallback={<div style={{ minHeight: '100vh', background: '#FAF8F4' }} />}><PreviewLight /></Suspense>
        : HOME_VARIANT === "next"
        ? <Suspense fallback={NEXT_FALLBACK}><NextLanding seoPath="/" dawn={HOMEPAGE_VERSION === "dawn"} /></Suspense>
        : <Suspense fallback={VFallback}><V5Landing /></Suspense>} />
      {/* The homepage as it was before «الفجر» (2026-11-14), frozen for comparison and rollback. */}
      <Route path="/home-v1" element={<Suspense fallback={NEXT_FALLBACK}><NextLanding seoPath="/home-v1" /></Suspense>} />
      {/* The dark «الفجر» homepage as it was until 2026-12-15 (homepage swap phase 3): rollback target, noindex + nofollow
          (meta via PAGE_SEO, X-Robots-Tag in public/_headers), unlinked, not in the sitemap, tracking suppressed
          (the /home-dark guard in index.html). */}
      <Route path="/home-dark" element={<Suspense fallback={NEXT_FALLBACK}><HomeDark /></Suspense>} />
      {/* /preview-light became / (301 at the edge with the query string kept, scripts/cloudflare-routing.mjs; this covers dev). */}
      <Route path="/preview-light" element={<NextToHome />} />
      <Route path="/classic" element={<Suspense fallback={VFallback}><V5Landing /></Suspense>} />
      {/* «مستشار طلاقة» — the AI admissions chat (admissions-bot edge function). The old
          form it replaced stays reachable at /start/form, linked at the bottom of the chat. */}
      <Route path="/start" element={!WAITLIST_LIVE ? <WaitlistToPackages /> : START_VERSION === "apply"
        ? <Suspense fallback={APPLY_FALLBACK}><JoinApply seoPath="/start" /></Suspense>
        : <Suspense fallback={<div style={{minHeight:'100vh',background:'#050b16'}} />}><AdvisorChat /></Suspense>} />
      <Route path="/start-v1" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#050b16'}} />}><AdvisorChat seoPath="/start-v1" /></Suspense>} />
      <Route path="/apply" element={!WAITLIST_LIVE ? <WaitlistToPackages /> : <Suspense fallback={APPLY_FALLBACK}><JoinApply seoPath="/apply" /></Suspense>} />
      <Route path="/start/form" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0A0A0A'}} />}><StartPage /></Suspense>} />
      {/* /join = the waiting-list application (canonical); /start (Google Ads, TikTok bio) and /apply render the same page. */}
      <Route path="/join" element={!WAITLIST_LIVE ? <WaitlistToPackages /> : JOIN_VERSION === "apply"
        ? <Suspense fallback={APPLY_FALLBACK}><JoinApply seoPath="/join" /></Suspense>
        : JOIN_VARIANT === "next"
        ? <Suspense fallback={NEXT_FALLBACK}><NextLanding campaign seoPath="/join" /></Suspense>
        : <Suspense fallback={JOIN_CLASSIC_FALLBACK}><JoinPage /></Suspense>} />
      {/* The TikTok campaign page as it was before the waiting list (2026-12-04), frozen. noindex. */}
      {/* «اللقاء المبدئي المدفوع» (lane P): transfer + receipt + email, then the time Ali sets. noindex, client-only. */}
      <Route path="/join/meeting/:token" element={<Suspense fallback={APPLY_FALLBACK}><MeetingPayRoute /></Suspense>} />
      <Route path="/join-v1" element={<Suspense fallback={NEXT_FALLBACK}><NextLanding campaign seoPath="/join-v1" /></Suspense>} />
      <Route path="/join-classic" element={<Suspense fallback={JOIN_CLASSIC_FALLBACK}><JoinPage /></Suspense>} />
      <Route path="/careers" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#060914'}} />}><CareersPage /></Suspense>} />
      <Route path="/en/careers" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#060914'}} />}><CareersPage lang="en" /></Suspense>} />
      {/* «تعهّد الالتزام بالفترة التجريبية» behind a link (2026-11-22): sign it, or the applicant's read-only copy. noindex. */}
      <Route path="/careers/pledge/:token" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><CareersPledgePage /></Suspense>} />
      <Route path="/en/careers/pledge/:token" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><CareersPledgePage lang="en" /></Suspense>} />
      {/* Ali's interview invitation (2026-11-25): applicants never book themselves — they confirm the ONE time Ali set. noindex. */}
      <Route path="/careers/invite/:token" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><CareersInvitePage /></Suspense>} />
      <Route path="/en/careers/invite/:token" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><CareersInvitePage lang="en" /></Suspense>} />
      {/* 2026-11-25 «لا حجز ذاتي»: confirm the ONE time Ali proposed (single-use token). noindex. */}
      {/* 2026-12-10 direct «احجز مقعدك»: one-screen card checkout + the post-payment registration. noindex, client-only. */}
      <Route path="/checkout/welcome" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#060914'}} />}><WelcomePage /></Suspense>} />
      <Route path="/checkout/:pkg" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#060914'}} />}><CheckoutPage /></Suspense>} />
      <Route path="/m/:token" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><MeetingConfirmPage /></Suspense>} />
      {/* Old booking-style URLs never show slots or a 404 — just the neutral note. */}
      <Route path="/book" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/book/:rest" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/booking" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/booking/:rest" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      {/* 2026-12-06: /meeting explains the private lane's initial meeting (prerendered, indexable). /meeting/* and /meetings keep the note. */}
      {/* 2026-12-09 (Sprint 100K P5): December waves with live seats, and the executive/Teams program + contact form. Prerendered, indexable. */}
      <Route path="/waves" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#060914'}} />}><WavesPage /></Suspense>} />
      <Route path="/executive" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#060914'}} />}><ExecutivePage /></Suspense>} />
      <Route path="/meeting" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#060914'}} />}><MeetingExplainer /></Suspense>} />
      <Route path="/meeting/:rest" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/meetings" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/interview" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/interview/:rest" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/schedule" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/schedule/:rest" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      <Route path="/appointment" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#fbf6ee'}} />}><RequestReceivedPage /></Suspense>} />
      {/* v1.4 P8 — a personal invite link (fluentia.academy/i/<code>). With the iPhone app installed iOS opens
          the app (public/.well-known/apple-app-site-association); everyone else lands here. noindex. */}
      <Route path="/i/:code" element={<Suspense fallback={<div style={{minHeight:'100dvh',background:'#0b1024'}} />}><InvitePage /></Suspense>} />
      <Route path="/private" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><PrivatePage /></Suspense>} />
      {/* 2026-12-10 top tiers: «الطلاقة الكاملة» + «برنامج النخبة» (prerendered, indexable, never advertised). */}
      <Route path="/elite" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0d1f1a'}} />}><ElitePage /></Suspense>} />
      {/* «قصص طلابنا» — every story (src/data/stories.js); ?s=<id> opens the viewer. */}
      <Route path="/stories" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#050b16'}} />}><StoriesPage /></Suspense>} />
      {/* /next → / (301 at the edge, scripts/cloudflare-routing.mjs; this covers in-app links). */}
      <Route path="/next" element={<NextToHome />} />
      {/* «الصعود» — scroll-driven mountain ascent preview (noindex, unlinked, not in the sitemap). / is unchanged. */}
      <Route path="/ascent" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#dfe8f1'}} />}><AscentLanding /></Suspense>} />
      {/* «رحلة صوتك» landing preview (noindex, unlinked, not in the sitemap). / is unchanged. */}
      <Route path="/journey" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#050b16'}} />}><JourneyLanding /></Suspense>} />
      {/* Adaptive CEFR placement exam. /test is the short alias for ads and bios. */}
      <Route path="/level-test" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060914'}} />}>{LEVEL_TEST_VERSION === "v2" ? <LevelTestV2 /> : <LevelTestPage />}</Suspense>} />
      <Route path="/level-test-v1" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#04070e'}} />}><LevelTestPage seoPath="/level-test-v1" /></Suspense>} />
      <Route path="/test" element={<Navigate to="/level-test" replace />} />
      <Route path="/partners" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><PartnersLanding /></Suspense>} />
      <Route path="/partners/submitted" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><PartnersSubmitted /></Suspense>} />
      <Route path="/partners/terms" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><PartnersTerms /></Suspense>} />
      <Route path="/about" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><AboutPage /></Suspense>} />
      <Route path="/articles" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0a0e1a'}} />}><ArticlesIndex /></Suspense>} />
      <Route path="/articles/:slug" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0a0e1a'}} />}><ArticlePage /></Suspense>} />
      {/* «مجلة طلاقة» — art-directed long-form articles (src/content/journal/). */}
      <Route path="/journal" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#f4f4f4'}} />}><JournalIndex /></Suspense>} />
      {/* Homepage visual-direction previews — noindex, client-rendered (src/pages/landing-preview/routes.js). / is unchanged. */}
      {/* /preview = the cinematic homepage candidate (Higgsfield footage; noindex, prerendered; docs/higgsfield-rebuild/). */}
      <Route path="/preview" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><CinemaPreview /></Suspense>} />
      <Route path="/preview/directions" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0a0d16'}} />}><HomePreviewChooser /></Suspense>} />
      <Route path="/preview/a" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060a1c'}} />}><HomePreviewA /></Suspense>} />
      <Route path="/preview/b" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#f6f1e7'}} />}><HomePreviewB /></Suspense>} />
      <Route path="/preview/c" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#080b14'}} />}><HomePreviewC /></Suspense>} />
      <Route path="/journal/:slug" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0b0b0c'}} />}><JournalArticle /></Suspense>} />
      {/* «الإنجليزي للعمل» — field glossaries for «مصطلحات <مجال> بالانجليزي» searches */}
      <Route path="/work-english" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0a0e1a'}} />}><WorkEnglishHub /></Suspense>} />
      <Route path="/work-english/:slug" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0a0e1a'}} />}><WorkEnglishPage /></Suspense>} />
      {/* «الأفعال الشاذة» — free public irregular-verbs reference + trainer (prerendered, indexable). */}
      <Route path="/verbs" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#050b16'}} />}><VerbsPage /></Suspense>} />
      <Route path="/privacy" element={<Suspense fallback={LightFallback}><PrivacyPolicy /></Suspense>} />
      <Route path="/il-gallery" element={<Suspense fallback={LightFallback}><InnerLightGallery /></Suspense>} />
      <Route path="/terms" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><TermsOfService /></Suspense>} />
      <Route path="/subscription-policy" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><SubscriptionPolicy /></Suspense>} />
      <Route path="/complaints" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><ComplaintsPolicy /></Suspense>} />
      <Route path="/w" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#0a1225'}} />}><WhatsAppRedirect /></Suspense>} />
      <Route path="/v1" element={<Suspense fallback={VFallback}><V1Landing /></Suspense>} />
      {/* /v4 = same page, fresh path — /v1 was 308-redirected to / for months and
          browsers cache permanent redirects, so some visitors can't reach /v1 */}
      <Route path="/v4" element={<Suspense fallback={VFallback}><V1Landing /></Suspense>} />
      <Route path="/v5" element={<Suspense fallback={VFallback}><V5Landing /></Suspense>} />
      <Route path="/cine" element={<Suspense fallback={VFallback}><V5Landing cinematic="band" /></Suspense>} />
      {/* /cine2 — the film owns the frame (the Higgsfield composition). */}
      <Route path="/cine2" element={<Suspense fallback={VFallback}><V5Landing cinematic="film" /></Suspense>} />
      {/* Unknown URLs rendered a blank page under the homepage's canonical. */}
      <Route path="*" element={<Suspense fallback={<div style={{minHeight:'100vh',background:'#060e1c'}} />}><NotFound /></Suspense>} />
    </Routes>
  );
}

/** Everything under the router. Shared by the browser (BrowserRouter, below) and
 *  the build-time prerender (src/entry-server.jsx, StaticRouter) so both render
 *  the identical tree — hydration depends on it. */
export function AppShell(){
  return(
    <>
      <AppRoutes />
      <CookieBanner />
    </>
  );
}

export default function App(){
  return(
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
