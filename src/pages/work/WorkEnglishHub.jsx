import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import { LightPage, Section, Button, Crumbs, Faq, Steps } from "../../inner-light";
import { WORK_PAGES, WORK_HUB_PATH, WORK_ARTICLE_SLUGS, termCount, workPath } from "../../content/workEnglish";
import { ARTICLES } from "../../content/articles";
import { SITE } from "../../content/seo";
import { WORK_LINKS_HEAD, workLinksFor } from "../../content/workLinks";
import { useTrialHref } from "../../lib/trialLink";
import { track } from "../../lib/track";
import HubPdfList from "./HubPdfList";
import { HUB_SECTORS, fieldsCount } from "./hubSectors";
import "./work.css";
import "./hub.css";

/* /work-english — the hub of the work-English cluster: every field glossary and
 * the work guides (interview, formal email, CV, work phrases). Internal links
 * from here are what tie the cluster together for search engines. */
export default function WorkEnglishHub() {
  const guides = WORK_ARTICLE_SLUGS.map((s) => ARTICLES.find((a) => a.slug === s)).filter(Boolean);
  const trialHref = useTrialHref({ source: "work_english_hub" });
  // «إنجليزي العمل»: the pages the guide cards below do not already link
  const work = workLinksFor(WORK_HUB_PATH, ["/guide/english-for-employees", "/guide/workplace-english-phrases", "/guide/english-for-job-interviews", "/emails"]);
  const url = `${SITE}${WORK_HUB_PATH}`;
  // a page opened on an address with #…: the content is rendered by script, so jump once the fonts have settled
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    let live = true;
    const y = window.scrollY;
    (document.fonts?.ready || Promise.resolve()).then(() => {
      if (live && Math.abs(window.scrollY - y) < 4) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    });
    return () => { live = false; };
  }, []);
  const HUB_UPDATED = "2026-12-08";
  const HUB_FAQ = [
    { q: "من وين أبدأ بمصطلحات الإنجليزي للعمل؟", a: `من صفحة مجالك: هنا ${WORK_PAGES.length} مجالاً مهنياً (الطب، التمريض، الصيدلة، المختبرات الطبية، المحاسبة، البنوك، الهندسة، تقنية المعلومات، التسويق، الموارد البشرية، والقانون)، وكل صفحة مرتبة حسب مواقف العمل الحقيقية.` },
    { q: "هل القوائم مجانية وأقدر أطبعها PDF؟", a: "نعم، كل القوائم مجانية وبدون حساب، وفي كل صفحة زر للطباعة أو الحفظ بصيغة PDF." },
    { q: "كيف أعرف نطق المصطلح؟", a: "في كل مصطلح وجملة زر تشغيل للنطق يعمل في المتصفحات التي تدعم النطق الصوتي." },
    { q: "كيف أعرف مستواي في الإنجليزي قبل ما أبدأ؟", a: "باختبار تحديد المستوى المجاني على الموقع: 26 سؤالاً وقرابة 15 دقيقة، ونتيجته على مقياس CEFR من Pre-A1 إلى C1." },
  ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HUB_FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "الإنجليزي للعمل — مصطلحات كل مجال بالإنجليزي",
    url,
    inLanguage: "ar-SA",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: WORK_PAGES.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE}${workPath(p.slug)}`,
        name: p.h1,
      })),
    },
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "الإنجليزي للعمل", item: url },
    ],
  };

  return (
    <LightPage path="/work-english" chunk="WorkEnglishHub" className="we">
      <Seo path={WORK_HUB_PATH} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(collectionLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
      </Helmet>

      <Section tight className="we-hero">
        <Crumbs sep="/" items={[{ href: "/", label: "الرئيسية" }, { label: "الإنجليزي للعمل" }]} />
        <header className="we-hub-head">
          <h1 className="il-h1 we-h1">الإنجليزي للعمل:{" "}<span className="sub">مصطلحات كل مجال بالإنجليزي مع الترجمة</span></h1>
          <p className="we-lead">مصطلحات مترجمة وجمل جاهزة، من الصحة والمال إلى الهندسة والتقنية والإدارة والقانون.</p>
          <ul className="we-facts">
            <li><b>{WORK_PAGES.length}</b> مجال</li>
            <li>مجاني</li>
            <li><bdi dir="ltr">PDF</bdi> قابل للطباعة</li>
          </ul>
          <div className="we-hub-actions">
            <Button href="#sectors">اختر مجالك</Button>
            <Button href="#pdf" variant="secondary">اطبع قائمة <bdi dir="ltr">PDF</bdi></Button>
          </div>
        </header>
        <nav id="sectors" className="we-tiles" aria-label="قطاعات العمل">
          <ul>
            {HUB_SECTORS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.anchor}`} onClick={() => track("work_sector_jump", { sector: s.id, page_path: WORK_HUB_PATH })}>
                  <b>{s.title}</b>
                  <span>{s.names.map((n, i) => <em key={n}>{i ? <i aria-hidden="true"> · </i> : null}{n}</em>)}</span>
                  <small>{fieldsCount(s.pages.length)} <i aria-hidden="true">↓</i></small>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Section>

      <Section tight className="we-body">
        <section className="we-sec we-choose">
          <h2 className="we-h2">اختيار المجال</h2>
          {HUB_SECTORS.map((s) => (
            <section key={s.id} id={s.anchor} className="we-sector" data-n={s.pages.length} aria-labelledby={`${s.anchor}-h`}>
              <div className="we-sector-head">
                <h3 id={`${s.anchor}-h`}>{s.title}</h3>
                {s.desc ? <p>{s.desc}</p> : null}
                <a className="we-sector-up" href="#sectors">كل القطاعات <span aria-hidden="true">↑</span></a>
              </div>
              <ul className="we-grid">
                {s.pages.map((p) => (
                  <li key={p.slug}>
                    <Link to={workPath(p.slug)} className="we-card">
                      <b>{p.field}</b>
                      <span>{p.description}</span>
                      <em>{termCount(p)} مصطلحاً ←</em>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>

        <section id="how" className="we-sec">
          <h2 className="we-h2">كيف تستخدم القوائم</h2>
          <div className="we-how">
            <Steps level={0} items={[
              { title: "اختيار المجال", text: "من قطاع العمل الحالي أو المستهدف، وكل مجال في صفحة مستقلة." },
              { title: "البدء بموقف من يوم العمل", text: "المصطلحات مقسّمة حسب المواقف، وفي كل صفحة بحث بالعربي أو الإنجليزي." },
              { title: "سماع النطق وحفظ القائمة", text: "زر تشغيل للنطق في المتصفحات التي تدعمه، وملف PDF جاهز لكل قائمة." },
            ]} />
            <div className="we-how-text">
              <p className="we-answer">
                أكاديمية طلاقة (<bdi dir="ltr">Fluentia Academy</bdi>) تجمع هنا <strong>مصطلحات {WORK_PAGES.length} مجالاً مهنياً</strong> بالإنجليزي مع الترجمة العربية ومثال لكل مصطلح وجمل جاهزة للعمل،
                والقوائم <strong>مجانية وقابلة للطباعة PDF</strong>. آخر تحديث <span className="we-nowrap">{HUB_UPDATED}</span>.
              </p>
              <div className="we-intro">
                <p>
                  في بيئات عمل كثيرة في المملكة تكون <strong>الإنجليزية لغة الملفات والاجتماعات والأنظمة</strong>، ولكل مجال
                  مفرداته التي لا توجد في أي كتاب عام. هنا قوائم مصطلحات مرتبة حسب مواقف العمل الحقيقية،
                  مع الترجمة ومثال لكل مصطلح، وجمل جاهزة، وأخطاء شائعة، وحوار قصير من يوم العمل.
                </p>
                <p>
                  كل قائمة قابلة للطباعة أو الحفظ PDF، وفي كل صفحة <strong>نموذج وحدة على نص من المجال نفسه</strong> لمن أراد أن يرى
                  المصطلحات مستخدمة في نص حقيقي.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="pdf" className="we-sec">
          <h2 className="we-h2">قوائم مجانية قابلة للطباعة<small>ملف <bdi dir="ltr">PDF</bdi> جاهز بتصميم طلاقة لكل مجال. الضغط على اسم المجال يحمّل ملفه.</small></h2>
          <HubPdfList />
        </section>

        <aside id="sample" className="we-cta we-cta--soft">
          <h2>مصطلحات المجال في نص حقيقي</h2>
          <p>
            نموذج الوحدة نصّ إنجليزي من يوم العمل في المجال المختار، مع أسئلة عليه وتصحيح فوري بالعربية،
            على المنصّة بدون مدرّب ومن غير حساب.
          </p>
          <div className="links">
            <Button href={trialHref} variant="secondary" cta="work_hub_cta" onClick={() => track("trial_click", { source: "work_english_hub" })}>
              شوف نموذج وحدة من مجالك ←
            </Button>
          </div>
        </aside>

        <section className="we-sec">
          <h2 className="we-h2">أسئلة شائعة</h2>
          <div className="we-faq-wrap">
            <Faq items={HUB_FAQ.map(({ q, a }) => ({ q, a }))} />
          </div>
        </section>

        <aside className="we-cta">
          <h2>الخطوة التالية: معرفة المستوى</h2>
          <p>اختبار تحديد المستوى المجاني: 26 سؤالاً وقرابة 15 دقيقة، ونتيجته على مقياس CEFR من Pre-A1 إلى C1.</p>
          <div className="links">
            <Button href="/level-test">اختبار تحديد المستوى</Button>
          </div>
        </aside>

        {guides.length ? (
          <section className="we-sec">
            <h2 className="we-h2">أدلة الإنجليزي في العمل</h2>
            <ul className="we-list">
              {guides.map((a) => (
                <li key={a.slug}>
                  <Link to={`/articles/${a.slug}`}>
                    {a.title}
                    <small>{a.description}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="we-sec" data-work-links="">
          <h2 className="we-h2">أدلة أكاديمية طلاقة للإنجليزي في العمل</h2>
          <ul className="we-list">
            <li><Link to="/guide/english-for-employees">دورة إنجليزي للموظفين أونلاين<small>الباقات والأسعار وما يناسب الموظف، مع روابط مصطلحات المجالات</small></Link></li>
            <li><Link to="/guide/workplace-english-phrases">جمل إنجليزية للعمل<small>جمل جاهزة للإيميل والاجتماعات والمكالمات</small></Link></li>
            <li><Link to="/guide/english-for-job-interviews">أسئلة مقابلة العمل بالإنجليزي وأجوبتها<small>15 سؤالاً بإجابات مترجمة، وطريقة STAR، وأسئلة مقابلات البنوك</small></Link></li>
            <li><a href="/emails">نماذج إيميلات العمل بالإنجليزي<small>{__EMAIL_PAGES__} موضوعاً بنماذج جاهزة للنسخ مع الترجمة العربية: إجازة، اعتذار، شكر، استقالة، تقديم وظيفة</small></a></li>
            <li><Link to="/level-test">اختبار تحديد مستوى إنجليزي مجاني<small>26 سؤالاً وقرابة 15 دقيقة</small></Link></li>
          </ul>
          <div className="il-jump il-worklinks we-work">
            <h3>{WORK_LINKS_HEAD}</h3>
            <ul>{work.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
          </div>
        </section>

        <p className="we-foot">أكاديمية طلاقة · آخر تحديث {HUB_UPDATED}</p>
        <nav className="il-backrow" aria-label="العودة"><a href="/">طلاقة</a><a href={WORK_HUB_PATH} aria-current="page">الإنجليزي للعمل ←</a></nav>
      </Section>
    </LightPage>
  );
}
