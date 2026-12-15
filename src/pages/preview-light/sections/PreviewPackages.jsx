import { useEffect, useState } from "react";
import Giant from "../../next/Giant";
import { TITLES } from "../../next/copy";
import { AutoRenewNote } from "../../../components/CancelLink";
import { StudentLine } from "../../../components/pricing/TopTiers";
import { buildWhatsAppUrl } from "../../../lib/whatsapp";
import { checkoutPath } from "../../../lib/siteCheckout";
import { PRICES } from "../../../content/prices.js";
import PackagesAnchor from "../../../components/PackagesAnchor";
import { seatLine } from "../../../content/seats.js";

/**
 * /preview-light packages (round 2, spec §4). A preview-only twin of the homepage's V1Pricing:
 * one card structure for all four packages, exact copy from the spec.
 *
 *   name + one line → price → numbers strip → «لمين هذي الباقة؟» → «داخل الباقة» → duration → CTA → seats → more
 *
 * DOM order = the phone order (الفردي العادي before الفردي المكثّف, then تميّز, أساس); on desktop
 * the المكثّف card is placed first through CSS `order`, as on the live page. No card is «recommended»;
 * the 3,100 card is the only navy one (it stays visually apart). The seat lines are the spec's
 * copy, rendered from src/content/seats.js (edit the numbers there; 0 hides the line).
 */
const fmt = (n) => n.toLocaleString("en-US");
const DUR = "مدة الحصة: من ساعة إلى ساعتين";
const GROUP_START_LINE = "المجموعة تبدأ عادةً خلال أسبوع أو أسبوعين";

const CARDS = [
  {
    id: "fardi", slug: "private", pkg: "fardi", name: "الفردي العادي", price: PRICES.fardi,
    desc: "تدريب خاص بوتيرة ثابتة، أنت ومدربك فقط.",
    nums: [["2", "حصة فردية بالأسبوع"], ["1", "جلسة ممارسة بالأسبوع"]],
    who: [
      "للموظف اللي يبي يقوّي إنجليزيه للشغل والمحادثة بجدول ثابت.",
      "للي يحضّر للآيلتس ويبي مدرب خاص.",
      "للي جدوله ما يسمح بأكثر من حصتين بالأسبوع.",
    ],
    inside: [
      "حصتين فرديتين بالأسبوع مع مدربك السعودي",
      "جلسة ممارسة بالأسبوع مع مرشد أكاديمي، تتكلم فيها إنجليزي بس",
      "منهج مخصّص على هدفك",
      "تصحيح لكتابتك وتسجيلات نطقك",
      "تدريب على المقابلات والعروض والاجتماعات",
      "تحضير الآيلتس داخل الباقة بنفس السعر",
      "المنصة كاملة طول اشتراكك",
    ],
    more: true,
  },
  {
    id: "intensive", slug: "intensive", pkg: "fardi_intensive", name: "الفردي المكثّف", price: PRICES.fardi_intensive, navy: true,
    desc: "أكثر ممارسة بالأسبوع وأسرع تقدّم، بجدول يمشي على وقتك.",
    nums: [["3", "حصص فردية بالأسبوع"], ["2", "جلسة ممارسة بالأسبوع"]],
    numsNote: "12 حصة فردية و8 جلسات ممارسة بالشهر",
    who: [
      "لأصحاب المناصب وأصحاب الأعمال اللي الإنجليزي جزء من شغلهم اليومي.",
      "للي يبي يتكلم إنجليزي تقريباً كل يوم، مو مرتين بالأسبوع.",
      "للي يبي منهج مبني على مجاله بالضبط، وجدول مرن حسب وقته.",
    ],
    inside: [
      "12 حصة فردية بالشهر مع مدربك السعودي",
      "8 جلسات ممارسة مع مرشد أكاديمي على نقاط ضعفك",
      "منهج مصمم لمجالك، يبدأ بجلسة تشخيص مطوّلة",
      "متابعة يومية وتصحيح لكتابتك ونطقك",
      "تحضير الآيلتس داخل الباقة بنفس السعر",
      "المنصة كاملة طول اشتراكك",
    ],
    more: true,
  },
  {
    id: "tamayuz", slug: "tamayuz", name: "تميّز", price: PRICES.tamayuz, group: true,
    desc: "قروب صغير، ومعه حصة خاصة كل أسبوع.",
    nums: [["2", "حصة جماعية بالأسبوع"], ["1", "حصة فردية بالأسبوع"]],
    solo: "4",
    who: [
      "للي يحب جو القروب، ويبي حصة خاصة يقوّي فيها نقاط ضعفه.",
      "للي يبي متابعة أقرب من القروب العادي.",
    ],
    inside: [
      "كل مزايا أساس",
      "4 حصص فردية شهرياً (حصة كل أسبوع)",
      "تقييم أسبوعي + خطة تطوير شخصية",
      "بنك أسئلة حصري + مكتبة دروس كاملة",
      "محتوى مسجّل ترجع له أي وقت",
    ],
  },
  {
    id: "asas", slug: "asas", name: "أساس", price: PRICES.asas, group: true,
    desc: "ابدأ مع قروب صغير وحصص مباشرة.",
    nums: [["2", "حصة جماعية بالأسبوع"], ["7", "طلاب كحد أقصى"]],
    solo: "—",
    who: [
      "للطلاب واللي يبي يبدأ بقروب صغير وميزانية أخف.",
      "للي يبي يبني أساسه خطوة خطوة مع مجموعة على مستواه.",
    ],
    inside: [
      "8 حصص جماعية شهرياً",
      "حد أقصى 7 طلاب في الكلاس",
      "المنصة التعليمية كاملة",
      "تقييم شهري + متابعة من المدرّب",
      "مجتمع طلاب داعم داخل المنصة",
    ],
  },
];

/* /private for one package, keeping the visitor's query string (UTM survives the hop) */
function privateHref(pkg, search) {
  const p = new URLSearchParams(search || "");
  p.set("pkg", pkg);
  return `/private?${p.toString()}`;
}

const COLLAPSE_AFTER = 4; // phones: «داخل الباقة» keeps its first 4 rows when a card has more than 5

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="rp-tick">
      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Card({ c, qs }) {
  const [open, setOpen] = useState(false);
  const collapsible = c.inside.length > COLLAPSE_AFTER + 1;
  const nameId = `rp-${c.id}-name`;
  const moreId = `rp-${c.id}-more`;
  const seats = seatLine(c.pkg || c.id, { group: !!c.group });
  return (
    <article
      id={`rp-${c.id}`}
      className={`rp-card rp-card--${c.id}${c.navy ? " is-navy" : ""}${c.group ? " is-group" : ""}${open ? " is-open" : ""}`}
      aria-labelledby={nameId}
    >
      <h3 id={nameId} className="rp-name">{c.name}</h3>
      <p className="rp-desc">{c.desc}</p>

      <div className="rp-price">
        <span className="rp-amount">{fmt(c.price)}</span>
        <span className="rp-cur">ر.س</span>
        <span className="rp-per">/ شهرياً</span>
      </div>

      <ul className="rp-nums">
        {c.nums.map(([n, label]) => (
          <li key={label}><b>{n}</b><span>{label}</span></li>
        ))}
      </ul>
      {c.numsNote ? <p className="rp-nums-note">{c.numsNote}</p> : null}
      {c.solo ? (
        <p className={`rp-solo${c.solo === "—" ? " is-none" : ""}`}>
          <span>حصص فردية بالشهر</span>
          <b>{c.solo}</b>
        </p>
      ) : null}

      <div className="rp-who">
        <h4>لمين هذي الباقة؟</h4>
        <ul>{c.who.map((w) => <li key={w}>{w}</li>)}</ul>
      </div>

      <h4 className="rp-inside-h">داخل الباقة</h4>
      <ul className="rp-inside" id={moreId}>
        {c.inside.map((t, i) => (
          <li key={t} className={collapsible && i >= COLLAPSE_AFTER ? "rp-extra" : undefined}><Tick /><span>{t}</span></li>
        ))}
      </ul>
      {collapsible ? (
        <button type="button" className="rp-expand" aria-expanded={open} aria-controls={moreId} onClick={() => setOpen((v) => !v)}>
          {open ? "إخفاء التفاصيل" : "شوف كل التفاصيل"}
        </button>
      ) : null}

      <p className="rp-dur">{DUR}</p>

      <a href={`${checkoutPath(c.slug)}?src=pricing`} className="rp-buy" data-cta={`buy_${c.slug}`}>
        اشترك في {c.name}
      </a>
      {seats ? <p className="rp-seats">{seats}</p> : null}
      {c.group ? <p className="rp-start">{GROUP_START_LINE}</p> : null}
      {c.more ? (
        <a href={privateHref(c.pkg, qs)} className="rp-more" data-cta={`pricing_private_${c.id}`}>
          اكتشف التجربة كاملة <span aria-hidden="true">←</span>
        </a>
      ) : null}
    </article>
  );
}

export default function PreviewPackages() {
  const [qs, setQs] = useState("");
  useEffect(() => { setQs(window.location.search); }, []);
  const [waHref, setWaHref] = useState("#");
  useEffect(() => { setWaHref(buildWhatsAppUrl("السلام عليكم، عندي استفسار عن الباقة المناسبة لي")); }, []);
  return (
    <section id="fx-pricing" className="fx-block fx-block--pricing rp">
      <PackagesAnchor />
      <div className="fx-block-head">
        <Giant lines={TITLES.pricing} className="fx-center-title" />
      </div>
      <div className="v1-container">
        <header className="rp-head">
          <p className="rp-intro">
            {`باقاتنا الشهرية تبدأ من ${fmt(PRICES.asas)} ريال للقروب، و${fmt(PRICES.fardi)} ريال للتدريب الفردي. تختار باقتك وتشترك مباشرة بمدى أو Apple Pay أو البطاقة.`}
          </p>
          <p className="rp-renew">يتجدد شهرياً، وتقدر توقف التجديد أي وقت.</p>
        </header>
        <div className="rp-grid">
          {CARDS.map((c) => <Card key={c.id} c={c} qs={qs} />)}
        </div>
        <AutoRenewNote className="rp-policy" />
        <p className="rp-foot">
          محتار أي باقة تناسبك؟ تكلّم مع د. علي مباشرة.{" "}
          <a href={waHref} target="_blank" rel="noopener noreferrer">تواصل عبر WhatsApp ↖</a>
        </p>
        <StudentLine style={{ color: "var(--text-secondary)" }} />
      </div>
    </section>
  );
}
