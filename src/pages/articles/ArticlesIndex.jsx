import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Seo from "../../components/Seo";
import { LightPage, Section, Crumbs } from "../../inner-light";
import { ARTICLES } from "../../content/articles";
import "./articles.css";

const SITE = "https://fluentia.academy";

/** /articles — light hub (inner-light P8): a lead article, then the rest in a grid. Same content, links and JSON-LD as before. */
export default function ArticlesIndex() {
  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "مقالات طلاقة",
    description: "مقالات عن تعلّم الإنجليزي للكبار، كسر الحاجز، والطريقة العلمية للتعلّم.",
    url: `${SITE}/articles`,
    inLanguage: "ar-SA",
    isPartOf: { "@id": `${SITE}/#website` },
  };

  return (
    <LightPage path="/articles" chunk="ArticlesIndex" className="ar">
      <Seo path="/articles" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(collectionLd)}</script>
      </Helmet>

      <Section tight className="ar-hub-head">
        <Crumbs sep="/" items={[{ href: "/", label: "الرئيسية" }, { label: "المقالات" }]} />
        <div className="ar-hub-t">
          <p className="il-eyebrow">المقالات</p>
          <h1 className="il-h1">مقالات طلاقة</h1>
          <p className="il-lead">كتابات صريحة عن تعلّم الإنجليزي للكبار — لماذا تتعثّر المحاولات، وكيف تكسر الحاجز فعلاً.</p>
          <Link to="/work-english" className="ar-pill">
            الإنجليزي للعمل: مصطلحات كل مجال
            <span aria-hidden="true">←</span>
          </Link>
        </div>
      </Section>

      <Section tight className="ar-hub-list">
        <ul className="ar-grid">
          {ARTICLES.map((a, i) => (
            <li key={a.slug} className={i === 0 ? "is-lead" : undefined}>
              <Link to={`/articles/${a.slug}`} className="ar-card">
                <span className="ar-card-e">{a.eyebrow}</span>
                <h2 className="ar-card-t">{a.title}</h2>
                <p className="ar-card-d">{a.description}</p>
                <span className="ar-card-go">اقرأ المقال <span aria-hidden="true">←</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </LightPage>
  );
}
