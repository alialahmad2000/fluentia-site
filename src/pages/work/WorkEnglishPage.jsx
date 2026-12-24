import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import NotFound from "../NotFound";
import { getWorkPage, termCount, workPath, WORK_HUB_PATH, WORK_PAGES } from "../../content/workEnglish";
import { workPageSeo, SITE } from "../../content/seo";
import { useTrialHref } from "../../lib/trialLink";
import { track } from "../../lib/track";
import { LightPage, Section, Button, Crumbs, Faq, NextSection, HashLink, Callout, readTime } from "../../inner-light";
import PdfDownload from "./PdfDownload";
import SectionBar from "./SectionBar";
import TermsBrowser from "./TermsBrowser";
import { GROUP_LABELS, splitTitle } from "./fieldLabels";
import "./work.css";
import "./field.css";

/* ============================================================================
 * /work-english/:slug — one field's work-English glossary.
 *
 * Built for the searches that actually happen: «مصطلحات <مجال> بالانجليزي»
 * + "pdf" / "مترجمة" / "مع النطق". So: terms grouped by real work situation with
 * Arabic and an example, a pronunciation button (device speech — optional, only
 * rendered where the browser has it), a ready-made PDF of the same content
 * (PdfDownload; the print stylesheet covers ⌘P), then phrases, mistakes, a dialogue, an FAQ, and the
 * door into «درسك الأول» for this field.
 *
 * Content is data (src/content/work-english/<slug>.js). No 2nd-person gendered
 * verbs in the template copy — the reader's gender is unknown.
 * ========================================================================== */

function useSpeech(field) {
  const [can, setCan] = useState(null); // null until the browser has answered: the button's place is kept, so nothing moves
  const counted = useRef(false);
  useEffect(() => {
    setCan(typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function");
  }, []);
  const say = (text) => {
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new window.SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.9;
      const voice = synth.getVoices().find((v) => /^en(-|_)(US|GB)/i.test(v.lang));
      if (voice) u.voice = voice;
      synth.speak(u);
      if (!counted.current) {
        counted.current = true;
        track("work_glossary_speak", { field });
      }
    } catch { /* speech is a nicety */ }
  };
  return { can, say };
}

function SayButton({ can, say, text }) {
  if (can === null) return <span className="we-say" aria-hidden="true" />;
  if (!can) return null;
  return (
    <button type="button" className="we-say" onClick={() => say(text)} aria-label={`تشغيل نطق ${text}`} title="النطق">
      <span aria-hidden>▶</span>
    </button>
  );
}

/** A line that mixes the two languages reads in the order of the one that carries it. */
function Mixed({ text }) {
  if (!/[\u0600-\u06FF]/.test(text)) return <span>{text}</span>;
  // Arabic outside brackets means an Arabic sentence, however many English words it quotes
  if (/[\u0600-\u06FF]/.test(text.replace(/\([^()]*\)/g, ""))) {
    // an Arabic sentence with English words or /sounds/ in it: right to left, each Latin run isolated
    const parts = text.split(/(\/[^/\u0600-\u06FF]+\/|[A-Za-z]+)/);
    return <span dir="rtl">{parts.map((s, i) => (i % 2 ? <bdi key={i} dir="ltr">{s}</bdi> : s))}</span>;
  }
  const parts = text.split(/(\([^()]*[\u0600-\u06FF][^()]*\))/);
  // a note in Arabic after the English sentence: its own line, not struck through with it
  return <span>{parts.map((s, i) => (i % 2 ? <bdi key={i} className="note" dir="rtl">{s}</bdi> : s))}</span>;
}

/** Every word of the page's data, for the read time. */
const wordsIn = (v) => (typeof v === "string" ? v.trim().split(/\s+/).filter(Boolean).length : v && typeof v === "object" ? Object.values(v).reduce((n, x) => n + wordsIn(x), 0) : 0);

export default function WorkEnglishPage() {
  const { slug } = useParams();
  const page = getWorkPage(slug);
  const { can, say } = useSpeech(slug);
  const trialHref = useTrialHref({ source: "work_english", job: page?.trialJob || undefined });

  if (!page) return <NotFound />;

  const url = `${SITE}${workPath(page.slug)}`;
  const nTerms = termCount(page);
  const related = WORK_PAGES.filter((p) => p.slug !== page.slug);

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "الإنجليزي للعمل", item: `${SITE}${WORK_HUB_PATH}` },
      { "@type": "ListItem", position: 3, name: page.field, item: url },
    ],
  };
  const termSetLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": `${url}#terms`,
    name: page.h1,
    inLanguage: ["en", "ar"],
    url,
    hasDefinedTerm: page.groups.flatMap((g) =>
      g.terms.map((t) => ({ "@type": "DefinedTerm", name: t.en, description: t.ar, inDefinedTermSet: `${url}#terms` })),
    ),
  };
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.h1,
    description: page.description,
    inLanguage: "ar-SA",
    datePublished: page.datePublished || page.dateModified, // no separate publish date in workEnglish.js: first-known date = last-modified
    dateModified: page.dateModified,
    author: { "@id": `${SITE}/#organization` },
    publisher: { "@id": `${SITE}/#organization` },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };
  const faqLd = page.faq?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: page.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }
    : null;

  // «التالي» at the end of each section, and the bar under the header (N12)
  const sections = [
    ...page.groups.map((g, i) => ({ id: `g-${i}`, text: g.title })),
    { id: "phrases", text: "جمل جاهزة" },
    { id: "mistakes", text: "أخطاء شائعة" },
    ...(page.dialogue ? [{ id: "dialogue", text: "حوار من العمل" }] : []),
    ...(page.faq?.length ? [{ id: "faq", text: "أسئلة شائعة" }] : []),
  ];
  const next = (id) => <NextSection next={sections[sections.findIndex((s) => s.id === id) + 1]} />;
  const bar = [
    { id: "terms", label: "المصطلحات" },
    { id: "phrases", label: "الجمل", rest: "الجاهزة" },
    { id: "mistakes", label: "الأخطاء", rest: "الشائعة" },
    ...(page.dialogue ? [{ id: "dialogue", label: "الحوار" }] : []),
    { id: "sample", label: "نموذج", rest: "وحدة" },
    ...(page.faq?.length ? [{ id: "faq", label: "أسئلة" }] : []),
  ];
  const [title, subtitle] = splitTitle(page.h1);
  const renderTerm = (t) => (
    <>
      <div className="we-en"><SayButton can={can} say={say} text={t.en} /><b>{t.en}</b></div>
      <div className="we-ar">{t.ar}</div>
      {t.ex ? (
        <div className="we-ex">
          <span className="e">{t.ex}</span>
          {t.exAr ? <span className="a">{t.exAr}</span> : null}
        </div>
      ) : null}
    </>
  );

  return (
    <LightPage path="/work-english" chunk="WorkEnglishPage" className="we we-field">
      <Seo entry={workPageSeo(page)} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
        <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
        <script type="application/ld+json">{JSON.stringify(termSetLd)}</script>
        {faqLd ? <script type="application/ld+json">{JSON.stringify(faqLd)}</script> : null}
      </Helmet>

      <Section tight className="we-hero">
        <Crumbs sep="/" items={[{ href: "/", label: "الرئيسية" }, { href: WORK_HUB_PATH, label: "الإنجليزي للعمل" }, { label: page.field }]} />
        <div className="we-top">
          <header>
            <h1 className="il-h1 we-h1">{title}{subtitle ? <>{" "}<span className="sub">{subtitle}</span></> : null}</h1>
            <p className="we-meta"><span>آخر تحديث {page.dateModified}</span><span>{readTime(wordsIn(page))}</span></p>
            <p className="we-lead">{nTerms} مصطلحاً مرتبة حسب مواقف العمل، ولكل مصطلح ترجمته العربية ومثال من المجال.</p>
            <div className="we-actions">
              <PdfDownload slug={page.slug} variant="primary" />
              <Button
                href={trialHref}
                variant="secondary"
                cta={`work_${page.slug}_top`}
                onClick={() => track("trial_click", { source: "work_english", field: page.slug, position: "top" })}
              >
                شوف نموذج وحدة من هذا المجال ←
              </Button>
            </div>
          </header>
          <div className="we-sheet-wrap">
            <div className="we-sheet">
              <div aria-hidden="true" data-nosnippet="">
                <div className="we-sheet-top"><b>{page.field}</b><span>من القائمة</span></div>
                <ul className="we-sheet-rows">
                  {page.groups[0].terms.slice(0, 3).map((t) => (
                    <li key={t.en}><span className="e">{t.en}</span><span className="a">{t.ar}</span></li>
                  ))}
                </ul>
              </div>
              <ul className="we-counts">
                <li><a href="#terms"><b>{nTerms}</b><span>مصطلحاً</span></a></li>
                <li><a href="#phrases"><b>{page.phrases.length}</b><span>جملة جاهزة</span></a></li>
                <li><a href="#mistakes"><b>{page.mistakes.length}</b><span>أخطاء شائعة</span></a></li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <SectionBar items={bar} />

      <Section tight className="we-doc-s">
        <div className="we-main">
        <div className="we-over">
          <Callout kind="summary">
            <p className="we-answer">
              تقدّم أكاديمية طلاقة (<bdi dir="ltr">Fluentia Academy</bdi>) في هذه الصفحة {nTerms} مصطلحاً في {page.field} بالإنجليزي مع الترجمة العربية ومثال لكل مصطلح،
              و{page.phrases.length} جملة جاهزة و{page.mistakes.length} أخطاء شائعة. القائمة مجانية وقابلة للطباعة بصيغة PDF، وبعدها نموذج وحدة على نص من
              المجال نفسه بدون حساب. آخر تحديث <span className="we-nowrap">{page.dateModified}</span>.
            </p>
          </Callout>
          <div className="we-intro">
            {page.intro.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>

        <TermsBrowser slug={page.slug} field={page.field} groups={page.groups} labels={GROUP_LABELS[page.slug] || []} renderTerm={renderTerm} renderNext={next} />

        <section id="phrases" className="we-sec">
          <h2 className="we-h2">جمل جاهزة للعمل<small>عبارات تُقال كما هي في مواقف {page.field} اليومية</small></h2>
          <ul className="we-phrases">
            {page.phrases.map((ph) => (
              <li key={ph.en} className="we-phrase">
                <div className="e"><span>{ph.en}</span><SayButton can={can} say={say} text={ph.en} /></div>
                <div className="a">{ph.ar}</div>
                {ph.when ? <div className="w">{ph.when}</div> : null}
              </li>
            ))}
          </ul>
          {next("phrases")}
        </section>

        <section id="mistakes" className="we-sec">
          <h2 className="we-h2">أخطاء شائعة عند المتحدثين بالعربية</h2>
          <div className="we-mistakes">
            {page.mistakes.map((m) => (
              <div key={m.wrong} className="we-mistake">
                <div className="row bad"><i aria-label="خطأ">✕</i><Mixed text={m.wrong} /></div>
                <div className="row good"><i aria-label="صحيح">✓</i><Mixed text={m.right} /></div>
                <p className="why">{m.why}</p>
              </div>
            ))}
          </div>
          {next("mistakes")}
        </section>

        {page.dialogue ? (
          <section id="dialogue" className="we-sec">
            <h2 className="we-h2">{page.dialogue.title}</h2>
            <div className="we-dialogue">
              {page.dialogue.context ? <p className="ctx">{page.dialogue.context}</p> : null}
              {page.dialogue.lines.map((l, i) => (
                <div key={i} className="we-line">
                  <div className="who">{l.who}</div>
                  <div className="e">{l.en}</div>
                  <div className="a">{l.ar}</div>
                </div>
              ))}
            </div>
            {next("dialogue")}
          </section>
        ) : null}

        <aside id="sample" className="we-cta">
          <h2>القائمة تُحفظ… والطلاقة تُبنى بالاستخدام</h2>
          <p>
            في نموذج الوحدة نصّ إنجليزي حقيقي من يوم العمل في {page.field}، ومصطلحاته، وأسئلة عليه،
            والتصحيح بالعربية في نفس اللحظة، بدون مدرّب ومن غير حساب. ولمعرفة المستوى بدقة قبل أي خطة،
            اختبار تحديد المستوى المجاني في قرابة 15 دقيقة.
          </p>
          <div className="links">
            <Button
              href={trialHref}
              cta={`work_${page.slug}_cta`}
              onClick={() => track("trial_click", { source: "work_english", field: page.slug, position: "bottom" })}
            >
              شوف نموذج وحدة من مجال {page.field} ←
            </Button>
            <Button href="/level-test" variant="secondary">اختبار تحديد المستوى</Button>
          </div>
        </aside>

        {page.faq?.length ? (
          <section id="faq" className="we-sec">
            <h2 className="we-h2">أسئلة شائعة</h2>
            <div className="we-faq-wrap">
              <Faq items={page.faq.map(({ q, a }) => ({ q, a }))} />
            </div>
          </section>
        ) : null}

        {/* Booking door for the reader who wants a plan, not just the glossary. */}
        <aside className="we-cta we-cta--soft">
          <h2>الخطوة الأولى: اشترك الحين</h2>
          <p>
            تختار باقتك وتدفع مباشرة، والمجموعة تبدأ عند اكتمالها، بلا تاريخ بدء ثابت. والتدريب الفردي تقدر تشترك فيه مباشرة، أو تبدأ بلقاء مبدئي رسومه 53 ريال تُخصم من أول شهر.
          </p>
          <div className="links">
            <Button href={`/prices?src=work_${page.slug}`} cta={`work_${page.slug}_book`}>شوف الباقات ←</Button>
            <Button href="/level-test" variant="secondary">اختبار تحديد المستوى</Button>
          </div>
        </aside>

        <section className="we-sec we-noprint">
          <h2 className="we-h2">أدلة ذات صلة</h2>
          <ul className="we-related">
            <li><Link to="/guide/english-for-employees">دورة إنجليزي للموظفين أونلاين</Link></li>
            <li><Link to="/guide/workplace-english-phrases">جمل إنجليزية للعمل</Link></li>
            <li><Link to="/guide/english-for-job-interviews">أسئلة مقابلة العمل بالإنجليزي وأجوبتها</Link></li>
            <li><Link to="/guide/english-work-emails">إيميلات العمل بالإنجليزي: 6 نماذج جاهزة</Link></li>
            <li><Link to="/level-test">اختبار تحديد مستوى إنجليزي مجاني</Link></li>
          </ul>
        </section>

        <section className="we-sec we-noprint">
          <h2 className="we-h2">مصطلحات مجالات أخرى بالإنجليزي</h2>
          <ul className="we-related">
            {related.map((p) => <li key={p.slug}><Link to={workPath(p.slug)}>{p.field}</Link></li>)}
          </ul>
        </section>

        <p className="we-foot">أكاديمية طلاقة · آخر تحديث {page.dateModified}</p>
        <nav className="il-backrow" aria-label="العودة"><a href="/">طلاقة</a><a href={WORK_HUB_PATH}>الإنجليزي للعمل ←</a></nav>
        </div>
      </Section>
    </LightPage>
  );
}
