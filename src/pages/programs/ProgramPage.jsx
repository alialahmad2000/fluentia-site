/**
 * /step and /ielts (and any later program): the page that sells a self-study program, filled from content/<key>.js.
 *
 * Price, access days, counts and the sale switch come from program_products_public (useProgram): while the switch is off or ready
 * every button is «سجّل اهتمامك» and the price card holds the form; when it is on they lead to /checkout/<key>. Nothing else changes.
 * The question in the first screen is the platform's own question component with its marking baked in. The free sample
 * (player/SamplePlayer.jsx) loads when somebody starts it.
 */
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Check, X } from "lucide-react";
import Seo from "../../components/Seo";
import { Crumbs, Faq, LightPage, Section, SectionHead } from "../../inner-light";
import { track, trackView } from "../../lib/track";
import { STEP, daysAr } from "./content/step.js";
import { IELTS } from "./content/ielts.js";
import { useProgram } from "./useProgram";
import { Question, Verdict } from "./player/Question";
import { Clip } from "./player/Sound";
import { sample } from "./player/api";
import InterestForm from "./InterestForm";
import ProgramBar from "./ProgramBar";
import "./player/player.css";
import "./program.css";

const loadPlayer = () => import("./player/SamplePlayer");
const SamplePlayer = lazy(loadPlayer);
const PAGES = { step: STEP, ielts: IELTS };
const SITE = "https://fluentia.academy", ORG = { "@id": `${SITE}/#organization` };
const sar = (n) => Number(n).toLocaleString("en-US");
const drills = (n) => (n === 1 ? "تمرين واحد" : n === 2 ? "تمرينين" : `${n} ${n <= 10 ? "تمارين" : "تمرين"}`);

/** The one button of the page, in both states. */
function Go({ c, p, at, className = "il-btn il-btn--primary", ...rest }) {
  const click = () => track(p.sells ? "program_buy_click" : "program_interest_click", { program: c.key, source: at, value: p.sells ? p.price_sar : undefined, currency: p.sells ? "SAR" : undefined });
  return <a className={className} href={p.sells ? `/checkout/${c.key}?src=${c.key}_${at}` : "#join"} data-cta={`${c.key}_${at}`} onClick={click} {...rest}>{p.sells ? "اشترك الآن" : "سجّل اهتمامك"}</a>;
}
const priceLine = (p) => (p.sells ? <><b>{sar(p.price_sar)} ريال</b> دفعة وحدة{p.access_days ? `، والوصول ${daysAr(p.access_days)}` : ""}</> : <><b>يفتح قريباً</b> دفعة وحدة بدون اشتراك شهري</>);

/** The platform's question, live: one tap marks it. */
function HeroQuestion({ c, onTap }) {
  const { q, fb, qHint, qWhere, tone } = c.hero, [v, setV] = useState(null), out = v && { ...fb, right: v === fb.answer };
  return (
    <div className="sp prg-phone" data-tone={tone} data-chat-hide={v ? "" : undefined}>
      <div className="sp-top" aria-hidden="true"><div className="sp-bar"><i style={{ transform: `scaleX(${v ? 0.4 : 0.25})` }} /></div></div>
      <div className="prg-phone__q">
        <p className="sp-where">{v ? qWhere : qHint}</p>
        {q.text && <p className="prg-phone__t" dir="ltr" lang="en">{q.text}</p>}
        <Question q={q} value={v} fb={out} locked={!!v} onPick={(k) => { setV(k); onTap(k === fb.answer); }} />
      </div>
      <div className="prg-phone__a" role="status">
        {out && <div className={`sp-panel ${out.right ? "is-ok" : "is-bad"}`}><div><Verdict q={q} fb={out} brief level="p" /><a className="prg-a" href="#try">أسئلة أكثر</a></div></div>}
      </div>
    </div>
  );
}

function Try({ c, p }) {
  const [kind, setKind] = useState(null), top = useRef(null), t = c.tryIt;
  const start = (k) => { setKind(k); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" })); track("program_sample_start", { program: c.key, variant: k }); };
  const close = () => { setKind(null); requestAnimationFrame(() => top.current?.focus({ preventScroll: true })); };
  const other = kind === "lesson" ? "set" : "lesson";
  const report = (name, x) => track(`program_sample_${name}`, { program: c.key, variant: kind, ...x });
  return (
    <Section id="try" labelledby="prg-try-h">
      <SectionHead id="prg-try-h" title={t.title} lead={t.lead} />
      <div className="prg-try sp" ref={top} tabIndex={-1} data-chat-hide={kind ? "" : undefined}>
        {kind ? (
          <Suspense fallback={<div className="sp-frame is-paper" data-tone={t[kind].tone}><div className="sp-top" /><div className="sp-body"><div className="sp-wait" role="status"><span className="il-sr">جاري التحميل</span><i /><i /><i /><i /></div></div></div>}>
            <SamplePlayer key={kind} program={c.key} kind={kind} first={t[kind].tone} parts={kind === "set" ? t.set.parts : undefined} say={kind === "set" ? t.set.say : undefined} onClose={close} onEvent={report}
              ending={<><Go c={c} p={p} at="sample" /><button type="button" className="sp-link" onClick={() => start(other)}>{t[other].again}</button></>} />
          </Suspense>
        ) : (
          <div className="prg-doors" onPointerEnter={loadPlayer} onFocus={loadPlayer}>
            {["set", "lesson"].map((k) => (
              <button type="button" className="prg-door" data-tone={t[k].tone} key={k} onClick={() => start(k)}>
                <span className="prg-door__t">{t[k].title}</span><span className="prg-door__d">{t[k].text}</span><span className="prg-door__go">{t[k].go}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}

function Weeks({ c }) {
  const [at, setAt] = useState(1), seen = useRef({}), { plan } = c;
  const open = (n) => { setAt(n); if (!seen.current[n]) { seen.current[n] = 1; track("program_week_open", { program: c.key, position: n }); } };
  return (
    <Section id="weeks" tone="sunken" labelledby="prg-weeks-h">
      <SectionHead id="prg-weeks-h" title={plan.title} lead={plan.lead} />
      <div className={`prg-path${plan.phases[0].to === 6 ? "" : " is-rows"}`} role="group" aria-label="أسابيع الخطة" style={{ "--cols": plan.phases.map((x) => `${x.to - x.from + 1}fr`).join(" ") }}>
        {plan.phases.map((ph) => (
          <div className="prg-path__p" key={ph.t} style={{ "--n": ph.to - ph.from + 1 }}>
            <p>{ph.t}</p>
            <div>{plan.weeks.filter((w) => w.n >= ph.from && w.n <= ph.to).map((w) => (
              <button type="button" key={w.n} aria-pressed={at === w.n} aria-controls={`week-${w.n}`} aria-label={`الأسبوع ${w.n}: ${w.title}`} onClick={() => open(w.n)}>{w.n}</button>
            ))}</div>
          </div>
        ))}
      </div>
      {plan.weeks.map((w) => (
        <article className="prg-week" id={`week-${w.n}`} key={w.n} hidden={at !== w.n} aria-label={`الأسبوع ${w.n}`}>
          <div className="prg-week__say">
            <p className="prg-week__n">الأسبوع {w.n}</p>
            <h3>{w.title}</h3>
            <p>{w.goal}</p>
            <p className="prg-week__with">{[w.sets && drills(w.sets), w.words && "كلمات الأسبوع", ...(w.tests || []).filter(Boolean)].filter(Boolean).join("، ")}</p>
            {(w.more || w.moreTests) && <p className="prg-week__with">زيادة لمن عنده وقت: {[w.more && drills(w.more), ...[w.moreTests || []].flat().map((t) => (typeof t === "string" ? t : "اختبار تجريبي إضافي"))].filter(Boolean).join("، ")}</p>}
          </div>
          {w.lessons.length > 0 && <ul>{w.lessons.map((l) => <li key={l.t}><b>{l.t}</b><span>{l.can}</span></li>)}</ul>}
        </article>
      ))}
      <div className="prg-near">
        <h3>{plan.nearTitle}</h3>
        <dl>{plan.near.map((r) => <div key={r.t}><dt>{r.t}</dt><dd>{r.d}</dd></div>)}</dl>
      </div>
    </Section>
  );
}

function Day({ c }) {
  return (
    <Section id="day" labelledby="prg-day-h">
      <SectionHead id="prg-day-h" title={c.day.title} lead={c.day.lead} />
      <ol className="prg-day" tabIndex={0} aria-label={c.day.title}>
        {c.day.shots.map((s, i) => (
          <li key={s.img}>
            <img src={`/images/programs/${c.key}-${s.img}-v1.webp`} width="640" height="1385" alt={s.alt} loading="lazy" decoding="async" />
            <h3><span>{i + 1}</span>{s.t}</h3><p>{s.d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Inside({ c, p }) {
  const i = c.inside, list = i.list(p.facts);
  return (
    <Section id="inside" tone="navy" labelledby="prg-in-h">
      <SectionHead id="prg-in-h" title={i.title} lead={i.split} />
      {list.length > 0 && <dl className="prg-in">{list.map((x) => <div key={x.u}><dt>{x.more && <small>أكثر من</small>}<b>{x.v}</b><span>{x.u}</span></dt><dd>{x.t}</dd></div>)}</dl>}
      <div className="prg-not">
        <h3>{i.notTitle}</h3>
        <ul>{i.not.map((t) => <li key={t}><X aria-hidden="true" />{t}</li>)}</ul>
        <p>{i.more.t} <a className="il-link" href={i.more.href}>{i.more.a}</a></p>
      </div>
    </Section>
  );
}

/** The words are in the page; the sound link is asked for only when the section comes near, so one tap plays it on iPhone. */
function DrAli({ c }) {
  const box = useRef(null), [src, setSrc] = useState(null), [bad, setBad] = useState(null), [near, setNear] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") { setNear(true); return undefined; }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); setNear(true); } }, { rootMargin: "600px 0px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  const load = () => {
    setBad(null);
    if (c.clip.src) { setSrc(c.clip.src); return; } // a clip of the page itself, when the free sample holds none
    sample(c.key).then((d) => {
      const b = (d.units || []).flatMap((u) => u.blocks || []).find((x) => x.type === "clip");
      if (b?.audio) setSrc(b.audio); else setBad("المقطع غير متاح الآن.");
    }).catch((e) => setBad(e.message));
  };
  useEffect(() => { if (near) load(); }, [near]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Section id="explain" tone="surface" labelledby="prg-clip-h">
      <SectionHead id="prg-clip-h" title={c.clip.title} lead={c.clip.lead} />
      <div className="sp prg-clip" data-tone={c.clip.tone} ref={box} onClickCapture={() => { if (bad) load(); }}>
        <Clip big words={c.clip.words} seconds={c.clip.seconds} src={src} bad={bad} onPlay={() => track("program_clip_play", { program: c.key })} />
      </div>
    </Section>
  );
}

function Price({ c, p, form }) {
  return (
    <Section id="join" tone="sunken" labelledby="prg-price-h">
      <div className="prg-price" ref={form}>
        <div className="prg-price__in">
          <h2 className="il-h2" id="prg-price-h">{p.sells ? c.price.title : "يفتح قريباً"}</h2>
          <p className="prg-price__l">{p.sells ? "يفتح مع الدفعة:" : "وش يفتح مع الاشتراك:"}</p>
          <ul>{c.price.opens.map((t) => <li key={t}><Check aria-hidden="true" />{t}</li>)}</ul>
        </div>
        <div className="prg-price__do">
          {p.sells ? (
            <>
              <p className="prg-price__n"><b>{sar(p.price_sar)}</b> ريال</p>
              <p>دفعة وحدة للبرنامج كامل، بدون تجديد تلقائي</p>
              {p.access_days && <p>الوصول {daysAr(p.access_days)} من يوم فتح البرنامج</p>}
              <Go c={c} p={p} at="card" className="il-btn il-btn--primary il-btn--block" />
              <p className="prg-price__s">الدفع بالبطاقة أو Apple Pay. إتمام الدفع يعني الموافقة على <a href="/terms">الشروط</a> و<a href="/subscription-policy">سياسة الاشتراك</a> و<a href="/privacy">سياسة الخصوصية</a>، والمبالغ المدفوعة غير قابلة للاسترداد.</p>
            </>
          ) : (
            <>
              <p className="prg-price__l">البرنامج جاهز للتجربة، والاشتراك فيه ما فتح. التسجيل هنا يوصّل خبر الافتتاح والسعر.</p>
              <InterestForm program={c.key} name={c.crumb} from={`${c.key}_page`} />
            </>
          )}
        </div>
      </div>
    </Section>
  );
}

function useSchema(c, p, faq) {
  return useMemo(() => [
    {
      "@context": "https://schema.org", "@type": "Course", "@id": `${SITE}${c.path}#course`, name: `${c.hero.name}، ${c.hero.rest}`, description: `${c.hero.line} ${c.hero.sub}`,
      url: `${SITE}${c.path}`, provider: ORG, inLanguage: ["ar", "en"], image: `${SITE}/og/${c.key}-v1.png`, educationalLevel: c.schema.level, about: c.schema.about,
      isAccessibleForFree: false, teaches: c.plan.phases.map((x) => x.t),
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: c.schema.workload, courseSchedule: { "@type": "Schedule", repeatFrequency: "Weekly", repeatCount: c.plan.weeks.length } },
      ...(p.sells ? { offers: { "@type": "Offer", price: String(p.price_sar), priceCurrency: "SAR", category: "Paid", availability: "https://schema.org/InStock", url: `${SITE}/checkout/${c.key}`, seller: ORG } } : {}),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "أكاديمية طلاقة", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: c.crumb, item: `${SITE}${c.path}` }] },
  ], [c, p, faq]);
}

export default function ProgramPage({ program = "step" }) {
  const c = PAGES[program], p = useProgram(program), hero = useRef(null), form = useRef(null);
  const faq = useMemo(() => c.faq({ facts: p.facts, days: p.access_days }), [c, p.facts, p.access_days]);
  const ld = useSchema(c, p, faq);
  useEffect(() => { trackView("program_view", { program: c.key }, { id: `program_${c.key}`, name: c.crumb }); }, [c]);

  return (
    <LightPage path={c.path} chunk="ProgramPage" className="prg">
      <Seo path={c.path} />
      <Helmet>{ld.map((x) => <script key={x["@type"]} type="application/ld+json">{JSON.stringify(x)}</script>)}</Helmet>

      <section className="prg-hero" aria-labelledby="prg-h1" ref={hero}>
        <div className="prg-hero__say">
          <Crumbs items={[{ href: "/", label: "الرئيسية" }, { label: c.crumb }]} />
          <h1 id="prg-h1"><span>{c.hero.name}</span> <em>{c.hero.rest}</em></h1>
          <p className="il-lead">{c.hero.line}</p>
          <p className="prg-hero__sub">{c.hero.sub}</p>
          <p className="prg-hero__p">{priceLine(p)}</p>
          <div className="prg-hero__do"><Go c={c} p={p} at="hero" /><a className="prg-a" href="#try">جرّب قبل ما تشترك</a></div>
        </div>
        <div className="prg-hero__show il-navy"><HeroQuestion c={c} onTap={(right) => track("program_hero_answer", { program: c.key, result: right ? "right" : "wrong" })} /></div>
      </section>

      <Try c={c} p={p} />
      <Weeks c={c} />
      <Day c={c} />
      <Inside c={c} p={p} />
      <DrAli c={c} />
      <Price c={c} p={p} form={form} />
      <Section id="faq" labelledby="prg-faq-h" width="read">
        <SectionHead id="prg-faq-h" title={c.faqTitle} />
        <Faq items={faq} level={3} label={c.faqTitle} />
        {c.more && <p className="prg-more"><span>{c.more.say}</span>{c.more.links.map(([href, label]) => <a key={href} className="prg-a" href={href}>{label}</a>)}</p>}
      </Section>
      <Section tone="navy" labelledby="prg-last-h" className="prg-last">
        <h2 className="il-h2" id="prg-last-h">{c.last.title}</h2>
        <p className="il-lead">{c.last.text}</p>
        <Go c={c} p={p} at="final" />
      </Section>

      <ProgramBar hero={hero} form={form} title={c.crumb} sections={[["#try", "التجربة"], ["#weeks", "الأسابيع"], ["#day", "يوم الدراسة"], ["#inside", "وش داخله"], ["#explain", "شرح د. علي"], ["#join", p.sells ? "السعر" : "التسجيل"], ["#faq", "الأسئلة"]]}
        go={(tab) => <Go c={c} p={p} at="bar" className="il-btn il-btn--primary il-btn--sm" tabIndex={tab} />} />
    </LightPage>
  );
}
