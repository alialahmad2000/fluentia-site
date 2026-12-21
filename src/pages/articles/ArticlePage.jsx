import { Fragment } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { LightPage, Section, Button, Crumbs, Faq } from "../../inner-light";
import { getArticle } from "../../content/articles";
import { articleSeo } from "../../content/seo";
import Seo from "../../components/Seo";
import "./articles.css";

const SITE = "https://fluentia.academy";

function formatDate(iso) {
  try {
    // -u-nu-latn: Arabic month names with Western digits («13 سبتمبر 2026»), like every other page.
    return new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

/** A list item written "English sentence — المعنى بالعربية" (the work guides use
 *  this for every sample). As one RTL run the dash and the English wrap into the
 *  Arabic unpredictably on a phone, so the English gets its own LTR line and the
 *  Arabic sits under it. Anything else renders as plain text. */
const ARABIC = /[\u0600-\u06FF]/;
function PairOrText({ text }) {
  const at = text.indexOf(" — ");
  const en = at > 0 ? text.slice(0, at).replace(/\u200E/g, "").trim() : "";
  if (!en || ARABIC.test(en)) return <span>{text}</span>;
  const ar = text.slice(at + 3).trim();
  return (
    <span className="ar-pair">
      <span dir="ltr" className="ar-pair-en">{en}</span>
      <span className="ar-pair-ar">{ar}</span>
    </span>
  );
}

/** Inline [label](href) links inside a paragraph (used by the in-text money-page links). */
const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;
function RichText({ text }) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <a key={m.index} href={m[2]}>{m[1]}</a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Page-matched CTA box: flat solid surface, one gold edge, two plain links (no gradient, glow or shadow). */
function CtaBox({ box, money, slug, pos }) {
  return (
    <aside aria-label={box.h} data-cta-box={pos} className="ar-cta">
      <p className="ar-cta-h">{box.h}</p>
      <p className="ar-cta-p">{box.p}</p>
      <div className="ar-cta-row">
        <Button href={`/level-test?src=article_${encodeURIComponent(slug)}_${pos}`} cta={`article_level_${pos}`}>اختبر مستواك مجاناً</Button>
        <Button href={money.href} cta={`article_money_${pos}`} variant="secondary">{money.label}</Button>
      </div>
    </aside>
  );
}

function Block({ block }) {
  if (block.type === "h2") return <h2>{block.text}</h2>;
  if (block.type === "quote") return <blockquote className="ar-quote">{block.text}</blockquote>;
  if (block.type === "list") {
    return (
      <ol className="ar-list">
        {block.items.map((it, i) => (
          <li key={i}>
            <span className="ar-n" aria-hidden="true">{i + 1}</span>
            <PairOrText text={it} />
          </li>
        ))}
      </ol>
    );
  }
  return <p><RichText text={block.text} /></p>;
}

export default function ArticlePage() {
  const { slug } = useParams();
  const article = getArticle(slug);

  if (!article) {
    return (
      <LightPage path="/articles" chunk="ArticlePage" className="ar">
        <Helmet>
          <title>المقال غير موجود | أكاديمية طلاقة</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <Section width="read">
          <h1 className="il-h1">لم نجد هذا المقال</h1>
          <p className="ar-nf">ربما تغيّر الرابط. <Link to="/articles">تصفّح كل المقالات</Link>.</p>
        </Section>
      </LightPage>
    );
  }

  const url = `${SITE}/articles/${article.slug}`;
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    inLanguage: "ar-SA",
    datePublished: article.datePublished,
    dateModified: article.dateModified || article.datePublished,
    author: { "@id": `${SITE}/#organization` },
    publisher: { "@id": `${SITE}/#organization` },
    image: `${SITE}/og/home-v3.png`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: (article.keywords || []).join(", "),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "المقالات", item: `${SITE}/articles` },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ],
  };

  const faqLd = article.faq?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: article.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }
    : null;
  const updatedIso = article.dateModified || article.datePublished;
  // First third: before the first h2 that starts at or after a third of the body.
  const ctaTopAt = article.cta
    ? (() => {
        const from = Math.floor(article.body.length / 3);
        const k = article.body.findIndex((b, i) => i >= from && b.type === "h2");
        return k === -1 ? from : k;
      })()
    : -1;

  return (
    <LightPage path="/articles" chunk="ArticlePage" className="ar">
      <Seo entry={articleSeo(article)} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
        {faqLd ? <script type="application/ld+json">{JSON.stringify(faqLd)}</script> : null}
      </Helmet>

      <Section width="read" tight className="ar-art">
        <Crumbs sep="/" items={[{ href: "/", label: "الرئيسية" }, { href: "/articles", label: "المقالات" }, { label: article.seoTitle || article.title }]} />
        <header className="ar-head">
          <p className="il-eyebrow">{article.eyebrow}</p>
          <h1 className="il-h1 ar-h1">{article.title}</h1>
          <div className="ar-meta">
            <span className="ar-by">د. علي الأحمد</span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.datePublished}>{formatDate(article.datePublished)}</time>
            <span aria-hidden="true">·</span>
            <span>{article.readingMinutes} دقائق قراءة</span>
            {article.dateModified ? (
              <>
                <span aria-hidden="true">·</span>
                <span>آخر تحديث <time dateTime={updatedIso}>{formatDate(updatedIso)}</time></span>
              </>
            ) : null}
          </div>
          {article.answer ? <p className="ar-answer">{article.answer}</p> : null}
        </header>

        <div className="il-prose ar-body">
          {article.body.map((block, i) => (
            <Fragment key={i}>
              {article.cta && i === ctaTopAt ? <CtaBox box={article.cta.top} money={article.cta.money} slug={article.slug} pos="top" /> : null}
              <Block block={block} />
            </Fragment>
          ))}
        </div>

        {article.faq?.length ? (
          <section aria-labelledby="art-faq" className="ar-sec">
            <h2 id="art-faq" className="il-h2 ar-h2">أسئلة شائعة</h2>
            <Faq items={article.faq.map(({ q, a }) => ({ q, a }))} />
          </section>
        ) : null}

        {article.sources?.length ? (
          <section aria-labelledby="art-src" className="ar-sec">
            <h2 id="art-src" className="il-h2 ar-h2 ar-h2--s">مصادر وأرقام للتحقق</h2>
            <ul className="ar-links ar-src">
              {article.sources.map((s) => (
                <li key={s.href}>
                  {s.text} <a href={s.href}>{s.label}</a>. {s.note}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {article.related?.length ? (
          <nav aria-labelledby="art-rel" className="ar-sec">
            <h2 id="art-rel" className="il-h2 ar-h2 ar-h2--s">صفحات ذات صلة</h2>
            <ul className="ar-links">
              {article.related.map((r) => (
                <li key={r.href}><a href={r.href}>{r.label}</a></li>
              ))}
              <li><a href="/level-test">اختبار تحديد مستوى إنجليزي مجاني</a></li>
            </ul>
          </nav>
        ) : null}

        {article.cta ? <CtaBox box={article.cta.end} money={article.cta.money} slug={article.slug} pos="end" /> : null}

        <div className="ar-end">
          <h2 className="il-h2 ar-h2 ar-h2--s">الخطوة الأولى: اشترك الحين</h2>
          <p>
            تختار باقتك وتدفع مباشرة، والمجموعة تبدأ عند اكتمالها، بلا تاريخ بدء ثابت. والتدريب الفردي تقدر تشترك فيه مباشرة، أو تبدأ بلقاء مبدئي رسومه 53 ريال تُخصم من أول شهر.
          </p>
          <div className="ar-end-row">
            <Button href={`/prices?src=article_${encodeURIComponent(article.slug)}`} cta="article_book">شوف الباقات ←</Button>
          </div>
          <p className="ar-end-link"><a href="/level-test">أو البدء باختبار تحديد المستوى المجاني — نحو 10 دقائق ←</a></p>
          {article.guide ? <p className="ar-end-link"><a href={article.guide.href}>{article.guide.label} ←</a></p> : null}
          <nav className="il-backrow" aria-label="العودة"><a href="/"><bdi>Fluentia</bdi></a><a href="/articles">المقالات ←</a></nav>
        </div>
      </Section>
    </LightPage>
  );
}
