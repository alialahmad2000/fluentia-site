import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import { LightPage, Section, Button, Crumbs, Faq } from "../../inner-light";
import { WORK_PAGES, WORK_HUB_PATH, WORK_ARTICLE_SLUGS, termCount, workPath } from "../../content/workEnglish";
import { ARTICLES } from "../../content/articles";
import { SITE } from "../../content/seo";
import { useTrialHref } from "../../lib/trialLink";
import { track } from "../../lib/track";
import "./work.css";

/* /work-english — the hub of the work-English cluster: every field glossary and
 * the work guides (interview, formal email, CV, work phrases). Internal links
 * from here are what tie the cluster together for search engines. */
export default function WorkEnglishHub() {
  const guides = WORK_ARTICLE_SLUGS.map((s) => ARTICLES.find((a) => a.slug === s)).filter(Boolean);
  const trialHref = useTrialHref({ source: "work_english_hub" });
  const url = `${SITE}${WORK_HUB_PATH}`;
  const HUB_UPDATED = "2026-12-08";
  const HUB_FAQ = [
    { q: "من وين أبدأ بمصطلحات الإنجليزي للعمل؟", a: `من صفحة مجالك: هنا ${WORK_PAGES.length} مجالاً مهنياً (الطب، التمريض، الصيدلة، المختبرات الطبية، المحاسبة، البنوك، الهندسة، تقنية المعلومات، التسويق، الموارد البشرية، والقانون)، وكل صفحة مرتبة حسب مواقف العمل الحقيقية.` },
    { q: "هل القوائم مجانية وأقدر أطبعها PDF؟", a: "نعم، كل القوائم مجانية وبدون حساب، وفي كل صفحة زر للطباعة أو الحفظ بصيغة PDF." },
    { q: "كيف أعرف نطق المصطلح؟", a: "في كل مصطلح وجملة زر تشغيل للنطق يعمل في المتصفحات التي تدعم النطق الصوتي." },
    { q: "كيف أعرف مستواي في الإنجليزي قبل ما أبدأ؟", a: "باختبار تحديد المستوى المجاني على الموقع: 26 سؤالاً ونحو 10 دقائق، ونتيجته على مقياس CEFR من Pre-A1 إلى C1." },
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
        <div className="we-hero-grid">
          <div>
            <p className="il-eyebrow">قوائم مجانية قابلة للطباعة</p>
            <h1 className="il-h1 we-h1">الإنجليزي للعمل: مصطلحات كل مجال بالإنجليزي مع الترجمة</h1>
            <p className="we-answer">
              أكاديمية طلاقة (<bdi dir="ltr">Fluentia Academy</bdi>) تجمع هنا مصطلحات {WORK_PAGES.length} مجالاً مهنياً بالإنجليزي مع الترجمة العربية ومثال لكل مصطلح وجمل جاهزة للعمل،
              والقوائم مجانية وقابلة للطباعة PDF. آخر تحديث {HUB_UPDATED}.
            </p>
          </div>
          <div className="we-intro">
            <p>
              في بيئات عمل كثيرة في المملكة تكون الإنجليزية لغة الملفات والاجتماعات والأنظمة، ولكل مجال
              مفرداته التي لا توجد في أي كتاب عام. هنا قوائم مصطلحات مرتبة حسب مواقف العمل الحقيقية،
              مع الترجمة ومثال لكل مصطلح، وجمل جاهزة، وأخطاء شائعة، وحوار قصير من يوم العمل.
            </p>
            <p>
              كل قائمة قابلة للطباعة أو الحفظ PDF، وفي كل صفحة نموذج وحدة على نص من المجال نفسه لمن أراد أن يرى
              المصطلحات مستخدمة في نص حقيقي.
            </p>
          </div>
        </div>
      </Section>

      <Section tight>
        <section className="we-sec">
          <h2 className="we-h2">اختيار المجال</h2>
          <ul className="we-grid">
            {WORK_PAGES.map((p) => (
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

        <section className="we-sec">
          <h2 className="we-h2">أدلة أكاديمية طلاقة للإنجليزي في العمل</h2>
          <ul className="we-list">
            <li><Link to="/guide/english-for-employees">دورة إنجليزي للموظفين أونلاين<small>الباقات والأسعار وما يناسب الموظف، مع روابط مصطلحات المجالات</small></Link></li>
            <li><Link to="/guide/workplace-english-phrases">جمل إنجليزية للعمل<small>جمل جاهزة للإيميل والاجتماعات والمكالمات</small></Link></li>
            <li><Link to="/guide/english-for-job-interviews">أسئلة مقابلة العمل بالإنجليزي وأجوبتها<small>15 سؤالاً بإجابات مترجمة، وطريقة STAR، وأسئلة مقابلات البنوك</small></Link></li>
            <li><a href="/emails">نماذج إيميلات العمل بالإنجليزي<small>16 موضوعاً بنماذج جاهزة للنسخ مع الترجمة العربية: إجازة، اعتذار، شكر، استقالة، تقديم وظيفة</small></a></li>
            <li><Link to="/level-test">اختبار تحديد مستوى إنجليزي مجاني<small>26 سؤالاً ونحو 10 دقائق</small></Link></li>
          </ul>
        </section>

        <aside className="we-cta">
          <h2>مصطلحات المجال في نص حقيقي</h2>
          <p>
            نموذج الوحدة نصّ إنجليزي من يوم العمل في المجال المختار، مع أسئلة عليه وتصحيح فوري بالعربية،
            على المنصّة بدون مدرّب ومن غير حساب.
          </p>
          <div className="links">
            <Button href={trialHref} cta="work_hub_cta" onClick={() => track("trial_click", { source: "work_english_hub" })}>
              شوف نموذج وحدة من مجالك ←
            </Button>
            <Button href="/level-test" variant="secondary">اختبار تحديد المستوى</Button>
          </div>
        </aside>

        <section className="we-sec">
          <h2 className="we-h2">أسئلة شائعة</h2>
          <div className="we-faq-wrap">
            <Faq items={HUB_FAQ.map(({ q, a }) => ({ q, a }))} />
          </div>
        </section>

        <p className="we-foot">أكاديمية طلاقة · آخر تحديث {HUB_UPDATED}</p>
        <nav className="il-backrow" aria-label="العودة"><a href="/">طلاقة</a><a href={WORK_HUB_PATH} aria-current="page">الإنجليزي للعمل ←</a></nav>
      </Section>
    </LightPage>
  );
}
