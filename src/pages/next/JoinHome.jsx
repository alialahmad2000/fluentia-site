import { useEffect, useState } from "react";
import { BuyRow } from "../checkout/BuyButton";
import TopTiers from "../../components/pricing/TopTiers";
import Giant from "./Giant";
import { V1FAQ } from "../v1/V1Closing";
import { HOME_BOOKING } from "../../lib/booking";
import { SUPABASE_URL, SUPABASE_ANON } from "../../utils/tracking";
import { CTA_LABEL } from "./copy";
import { MEETING_FEE_SAR, MEETING_HOST, MEETING_MINUTES } from "../../content/paidMeeting";

/**
 * The homepage's waiting-list sections (join system, 2026-12-04): how joining
 * works, group vs private, what you get, how the queue works (with the real
 * open cohorts when there are any), and the FAQ. Flat: solid fills and
 * hairlines only — no gradient, glow or blur.
 *
 * HOME_FAQ is the visible FAQ on `/` AND the FAQPage JSON-LD in index.html
 * (between HOME_JSONLD markers). Change one, change the other.
 */

export const HOME_FAQ = [
  {
    q: "كيف أشترك؟",
    a: "تختار باقتك من الباقات فوق وتضغط «اشترك الحين»، وتدفع بمدى أو Apple Pay أو فيزا وماستركارد. بعد الدفع تكمّل بياناتك ويتواصل معك فريقنا لتسكينك على مستواك ووقتك.",
  },
  {
    q: "متى أبدأ بعد الاشتراك؟",
    a: "القروب عندنا صغير: 7 طلاب كحد أقصى، ومدرّب يعرف كل واحد فيهم، فالمجموعة تبدأ عادةً خلال أسبوع أو أسبوعين. والتدريب الفردي نرتّب معك موعد أول حصة حسب جدولك.",
  },
  {
    q: "وش الفرق بين القروب والتدريب الفردي؟",
    a: `القروب: 8 حصص جماعية شهرياً مباشرة على Google Meet، مع 7 طلاب كحد أقصى على نفس مستواك. الفردي: حصص لك وحدك مع مدرّبك ومواعيد حسب جدولك، ويبدأ بلقاء مبدئي قصير مع ${MEETING_HOST} يحدد الخطة.`,
  },
  {
    q: "وش اللقاء المبدئي للتدريب الفردي؟",
    a: `لقاء أونلاين ${MEETING_MINUTES} مع ${MEETING_HOST} على Google Meet: يسمع إنجليزيك، ويفهم هدفك ووقتك، ويقترح عليك الخطة. قبله رسوم تأكيد الجدية ${MEETING_FEE_SAR} ريال بالبطاقة (مدى أو Apple Pay أو فيزا وماستركارد) أو بتحويل بنكي، وتُخصم من أول شهر عند اشتراكك. ووقت اللقاء نحدده نحن حسب الأوقات اللي تكتبها، ويوصلك على الإيميل والواتساب.`,
  },
  {
    q: "هل تضمنون نتيجة؟",
    a: "لا نضمن نتيجة، لأن النتيجة تعتمد على ممارستك. اللي نلتزم فيه: مدرّب يعرفك ويتابعك، مسار مبني على مستواك وهدفك، وجودة الحصص والمتابعة. واللي نطلبه منك: 3 إلى 5 ساعات أسبوعياً، والاستمرار 3 أشهر على الأقل حتى تشوف فرق حقيقي.",
  },
  {
    q: "وإذا ما ناسبني بعد الاشتراك؟",
    a: "الاشتراك شهري بلا التزام طويل. إذا قررت التوقف، توقف في نهاية الشهر وما يتجدد.",
  },
];

const HOW = [
  { k: "الطلب", t: "أسئلة قصيرة عن هدفك ووقتك، تقريباً 5 دقائق، وبدون أي دفع." },
  { k: "المستوى", t: "اختبار مستوى سريع داخل الطلب، ونأكده مع المدرّب في أول لقاء." },
  { k: "التسكين", t: "مقعد في قروب على مستواك ووقتك، أو مكانك في القائمة برقم حقيقي إذا ما فيه مقعد الحين." },
  { k: "المدرّب", t: "مدرّب سعودي ثابت يعرفك بالاسم، وحصص مباشرة على Google\u00a0Meet." },
  { k: "المتابعة", t: "متابعة من مدرّبك بين الحصص، ومنصة تقيس تقدّمك من Pre-A1 إلى C1." },
];

const LANES = [
  {
    id: "group",
    name: "قروب صغير",
    sub: "الأنسب لأغلب الطلاب",
    pts: [
      "7 طلاب كحد أقصى في القروب",
      "8 حصص جماعية شهرياً، مباشرة على Google\u00a0Meet",
      "قروب على مستواك، بعد الساعة 8 بالليل",
      "تبدأ المجموعة عادةً خلال أسبوع أو أسبوعين من الاشتراك",
    ],
  },
  {
    id: "private",
    name: "تدريب فردي",
    sub: "لهدف محدد أو جدول ما يركب مع قروب",
    pts: [
      "حصص لك وحدك مع مدرّبك",
      "مواعيد حسب جدولك",
      `يبدأ بلقاء مبدئي مع ${MEETING_HOST}، ${MEETING_MINUTES}`,
      "يناسب IELTS والإنجليزي للشغل والمحادثة",
    ],
  },
];

const GET = [
  { k: "حصص مباشرة", t: "مع مدرّبك على Google\u00a0Meet، مو فيديوهات مسجلة." },
  { k: "منصة طلاقة", t: "دروس وتمارين بين الحصص، وتصحيح لنطقك وكتابتك." },
  { k: "من جوالك أو كمبيوترك", t: "المنصة تشتغل من الجوال والكمبيوتر: الحصص، الواجبات، وتقدّمك." },
  { k: "متابعة مستمرة", t: "مدرّب يتابعك بين الحصص، مو بس وقت الحصة." },
];

const QUEUE = [
  { k: "رقم حقيقي", t: "بعد الطلب تشوف رقمك في القائمة، والترتيب بالدور حسب مستواك ووقتك." },
  { k: "48 ساعة", t: "أول ما ينفتح مقعد يوصلك رابط على واتساب، وعندك 48 ساعة تأكد فيها مقعدك." },
  { k: "رابط الدعوة", t: "كل شخص ينضم من رابطك ويدفع، تتقدم 3 مراكز في القائمة." },
];

const WINDOWS = { morning: "الصباح", afternoon: "العصر", evening: "المساء", night: "الليل", flexible: "أي وقت" };
const fmtDay = (iso) => {
  const d = new Date(String(iso).length === 10 ? `${iso}T12:00:00+03:00` : iso);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Riyadh" }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
};

/** «كيف تنضم» — application → level → placement → trainer → follow-up. */
export function HowJoin() {
  return (
    <section id="fx-how-join" className="fx-block jh" aria-labelledby="jh-how-h">
      <div className="fx-block-head">
        <Giant id="jh-how-h" lines={[{ text: "كيف", tone: "cream" }, { text: "تنضم", tone: "sky" }]} className="fx-center-title" />
        <p className="jh-lede">الانضمام بالدور، وكل خطوة واضحة من البداية.</p>
      </div>
      <ol className="jh-wrap jh-steps">
        {HOW.map((s, i) => (
          <li key={s.k} className="jh-step">
            <span className="jh-num" aria-hidden="true">{i + 1}</span>
            <h3 className="jh-h3">{s.k}</h3>
            <p className="jh-p">{s.t}</p>
          </li>
        ))}
      </ol>
      <div className="jh-wrap jh-cta-row">
        <a href={`${HOME_BOOKING.split("?")[0]}?src=site_home_how`} className="fx-btn fx-btn--primary">
          {CTA_LABEL}
        </a>
      </div>
    </section>
  );
}

/* Pay-first homepage (2026-12-13): «كيف تنضم» and «كيف تمشي القائمة» describe the waiting-list application, which is no longer
   the main path (the packages sit under the hero, «اشترك الحين» → /checkout). Hidden, not deleted — set true to bring them back.
   The waiting list itself stays reachable at join.fluentia.academy (a small link under the hero). */
export const SHOW_WAITLIST_SECTIONS = false;

/* Phase K (2026-12-10): the packages render ONCE on `/`, in #fx-pricing (V1Pricing: top tiers, ladder, badge, buttons, student line).
   The lane cards here were a second copy; hidden, not deleted — set true to bring them back (and pass tops={false} to Pricing in NextLanding). */
const SHOW_LANE_PRICES = false;

/** «قروب أو فردي» + «وش تاخذ».
 *  `getItems` (optional, /preview-light only): replaces the «وش تاخذ» cards; default = the live GET list. */
export function GroupPrivate({ getItems = GET, copy = null } = {}) {
  /* `copy` (/preview-light only): { lede?, privatePts?, meet? }. Null = the live copy, untouched. */
  const lanes = copy && copy.privatePts ? LANES.map((l) => (l.id === "private" ? { ...l, pts: copy.privatePts } : l)) : LANES;
  return (
    <section id="fx-lanes" className="fx-block jh" aria-labelledby="jh-lanes-h">
      <div className="fx-block-head">
        <Giant id="jh-lanes-h" lines={[{ text: "قروب", tone: "cream" }, { text: "أو فردي", tone: "gold" }]} className="fx-center-title" />
        <p className="jh-lede">{(copy && copy.lede) || "المسار اللي يناسب هدفك ووقتك موجود، ونسكّنك على مستواك بعد الاشتراك."}</p>
      </div>
      {/* the price ladder, most expensive first: the two top tiers, then 1:1 (المكثّف, فردي), then groups (تميّز, أساس) */}
      {SHOW_LANE_PRICES ? (
        <div className="jh-wrap" style={{ marginTop: 48 }}>
          <TopTiers src="site_home_top" />
        </div>
      ) : null}
      <div className="jh-wrap jh-lanes" style={SHOW_LANE_PRICES ? { marginTop: 0 } : undefined}>
        {[...lanes].reverse().map((l) => (
          <article key={l.id} className={`jh-lane jh-lane--${l.id}`}>
            <h3 className="jh-lane-name">{l.name}</h3>
            <p className="jh-lane-sub">{l.sub}</p>
            <ul className="jh-list">
              {l.pts.map((p) => <li key={p}>{p}</li>)}
            </ul>
            {SHOW_LANE_PRICES ? <BuyRow slugs={l.id === "group" ? ["tamayuz", "asas"] : ["intensive", "private"]} recommend="intensive" src="site_home_lane" /> : null}
          </article>
        ))}
      </div>
      <div className="jh-wrap">
        {copy && copy.meet ? (
          <aside className="jh-meet jh-meet--optional" aria-labelledby="jh-meet-h">
            <div className="jh-meet-main">
              <h3 id="jh-meet-h" className="jh-h3">{copy.meet.title}</h3>
              {copy.meet.lines.map((t) => (
                <p key={t} className="jh-p">{t}</p>
              ))}
            </div>
            <p className="jh-meet-fee">
              <span>{copy.meet.feeLabel}</span>
              <strong><span className="jh-meet-n">{MEETING_FEE_SAR}</span> ريال</strong>
              <span>{copy.meet.feeNote}</span>
            </p>
            <a href="/meeting" data-cta="meeting_info" className="jh-meet-link">كيف يمشي اللقاء المبدئي</a>
          </aside>
        ) : (
        <aside className="jh-meet" aria-labelledby="jh-meet-h">
          <div className="jh-meet-main">
            <h3 id="jh-meet-h" className="jh-h3">اللقاء المبدئي للتدريب الفردي</h3>
            <p className="jh-p">{MEETING_MINUTES} مع {MEETING_HOST} على Google{"\u00a0"}Meet. نحن نحدد الوقت حسب الأوقات اللي تكتبها، ويوصلك على الإيميل والواتساب.</p>
          </div>
          <p className="jh-meet-fee">
            <span>رسوم تأكيد الجدية</span>
            <strong><span className="jh-meet-n">{MEETING_FEE_SAR}</span> ريال</strong>
            <span>تُخصم من أول شهر عند اشتراكك</span>
          </p>
          <a href="/meeting" data-cta="meeting_info" className="jh-meet-link">كيف يمشي اللقاء المبدئي</a>
        </aside>
        )}
      </div>
      <h3 className="jh-wrap jh-sub-h">وش تاخذ في الحالتين</h3>
      <ul className="jh-wrap jh-get">
        {getItems.map((g) => (
          <li key={g.k}>
            <strong>{g.k}</strong>
            <span>{g.t}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * «كيف تمشي القائمة» — and the open cohorts, only when join_public_cohorts()
 * returns any (it is `[]` most days; an empty block would read as «closed»).
 */
export function WaitlistHow() {
  const [cohorts, setCohorts] = useState([]);
  useEffect(() => {
    if (!SUPABASE_URL || !SUPABASE_ANON) return undefined;
    let live = true;
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    fetch(`${SUPABASE_URL}/rest/v1/rpc/join_public_cohorts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` },
      body: "{}",
      signal: ctl ? ctl.signal : undefined,
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (live && Array.isArray(rows)) setCohorts(rows.filter((c) => c && c.start_date).slice(0, 6));
      })
      .catch(() => {});
    return () => {
      live = false;
      if (ctl) ctl.abort();
    };
  }, []);

  return (
    <section id="fx-queue" className="fx-block jh" aria-labelledby="jh-queue-h">
      <div className="fx-block-head">
        <Giant id="jh-queue-h" lines={[{ text: "كيف تمشي", tone: "cream" }, { text: "القائمة", tone: "ice" }]} className="fx-center-title" />
        <p className="jh-lede">ما نبيع مقاعد أكثر من اللي نقدر نتابعه. الدور واضح، وما يتقدم أحد إلا بالدعوات.</p>
      </div>
      <div className="jh-wrap jh-queue">
        {QUEUE.map((q) => (
          <div key={q.k} className="jh-q">
            <strong className="jh-q-k">{q.k}</strong>
            <p className="jh-p">{q.t}</p>
          </div>
        ))}
      </div>
      {cohorts.length ? (
        <div className="jh-wrap jh-cohorts" aria-labelledby="jh-coh-h">
          <h3 id="jh-coh-h" className="jh-sub-h">قروبات تبدأ قريباً</h3>
          <ul className="jh-coh-list">
            {cohorts.map((c, i) => (
              <li key={`${c.start_date}-${c.level}-${c.time_window}-${i}`} className="jh-coh">
                <span className="jh-coh-level" dir="ltr">{c.level_label || c.level}</span>
                <span>{fmtDay(c.start_date)}</span>
                <span className="jh-coh-win">{WINDOWS[c.time_window] || ""}</span>
              </li>
            ))}
          </ul>
          <a href={`${HOME_BOOKING.split("?")[0]}?src=site_home_cohorts`} className="fx-btn fx-btn--primary">
            {CTA_LABEL}
          </a>
        </div>
      ) : null}
    </section>
  );
}

/** The FAQ on `/`: same component as before, the waiting-list questions. `items` (/preview-light only) = another list. */
export function HomeFaq({ items = HOME_FAQ, closed = false, footerLink = null } = {}) {
  return (
    <section id="fx-faq" className="fx-block fx-block--faq">
      <div className="fx-block-head">
        <Giant lines={[{ text: "أسئلة", tone: "cream" }, { text: "صريحة", tone: "ice" }]} className="fx-center-title" />
      </div>
      <V1FAQ data={{ items }} embedded closed={closed} footerLink={footerLink} />
    </section>
  );
}
