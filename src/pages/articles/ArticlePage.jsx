import { Fragment } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Container, EyebrowLabel, Reveal, PrimaryCTA } from "../../components/landing";
import { getArticle } from "../../content/articles";
import { articleSeo } from "../../content/seo";
import Seo from "../../components/Seo";
import LegalFooter from "../../components/LegalFooter";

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

function ArticleBar() {
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        borderBottom: "1px solid var(--lp-border-subtle)",
        background: "var(--lp-bg-overlay)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
      }}
    >
      <Container
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBlock: "var(--lp-space-md)",
        }}
      >
        <Link
          to="/"
          dir="ltr"
          style={{
            textDecoration: "none",
            fontFamily: "var(--lp-font-display)",
            fontWeight: 800,
            fontSize: "var(--lp-body-l)",
            color: "var(--lp-text-strong)",
          }}
        >
          <span style={{ color: "var(--lp-amber)" }}>F</span>luentia
        </Link>
        <Link
          to="/articles"
          style={{
            textDecoration: "none",
            color: "var(--lp-text-muted)",
            fontSize: "var(--lp-body-s)",
            fontWeight: 500,
          }}
        >
          المقالات ←
        </Link>
      </Container>
    </div>
  );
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
    <span style={{ display: "block", flex: 1, minWidth: 0 }}>
      <span dir="ltr" style={{ display: "block", textAlign: "left", color: "var(--lp-text-strong)", fontFamily: "var(--lp-font-num)", fontWeight: 500 }}>
        {en}
      </span>
      <span style={{ display: "block", color: "var(--lp-text-muted)", marginTop: 4 }}>{ar}</span>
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
      <a key={m.index} href={m[2]} style={{ color: "var(--lp-amber-bright)", textUnderlineOffset: 3 }}>
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Page-matched CTA box: flat solid surface, one amber edge, two plain links (no gradient, glow or shadow). */
function CtaBox({ box, money, slug, pos }) {
  const btn = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    padding: "10px 22px",
    borderRadius: 999,
    fontWeight: 700,
    fontSize: "var(--lp-body)",
    textDecoration: "none",
  };
  return (
    <aside
      aria-label={box.h}
      data-cta-box={pos}
      style={{
        margin: "var(--lp-space-2xl) 0",
        padding: "clamp(18px, 3vw, 28px)",
        background: "var(--lp-bg-elevated)",
        border: "1px solid var(--lp-border-subtle)",
        borderInlineStart: "4px solid var(--lp-amber)",
        borderRadius: "var(--lp-radius-card)",
      }}
    >
      <p style={{ margin: 0, fontFamily: "var(--lp-font-display)", fontSize: "var(--lp-h3)", fontWeight: 800, color: "var(--lp-text-strong)", lineHeight: 1.5 }}>{box.h}</p>
      <p style={{ margin: "var(--lp-space-sm) 0 0", fontSize: "var(--lp-body-l)", color: "var(--lp-text)", lineHeight: 1.85 }}>{box.p}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--lp-space-sm)", marginTop: "var(--lp-space-md)" }}>
        <a href={`/level-test?src=article_${encodeURIComponent(slug)}_${pos}`} data-cta={`article_level_${pos}`} style={{ ...btn, background: "var(--lp-amber)", color: "#1a1204" }}>
          اختبر مستواك مجاناً
        </a>
        <a href={money.href} data-cta={`article_money_${pos}`} style={{ ...btn, background: "transparent", color: "var(--lp-text-strong)", border: "1px solid var(--lp-border-amber)" }}>
          {money.label}
        </a>
      </div>
    </aside>
  );
}

function Block({ block }) {
  if (block.type === "h2") {
    return (
      <h2
        style={{
          fontFamily: "var(--lp-font-display)",
          fontSize: "var(--lp-h2)",
          fontWeight: 800,
          color: "var(--lp-text-strong)",
          lineHeight: 1.3,
          letterSpacing: "-0.01em",
          margin: 0,
          marginTop: "var(--lp-space-2xl)",
          marginBottom: "var(--lp-space-md)",
        }}
      >
        {block.text}
      </h2>
    );
  }
  if (block.type === "quote") {
    return (
      <blockquote
        style={{
          margin: "var(--lp-space-xl) 0",
          padding: "var(--lp-space-lg) var(--lp-space-xl)",
          borderInlineStart: "4px solid var(--lp-amber)",
          background: "rgba(251,191,36,0.06)",
          borderRadius: "var(--lp-radius-card)",
          fontFamily: "var(--lp-font-display)",
          fontSize: "var(--lp-h3)",
          fontWeight: 600,
          color: "var(--lp-text-strong)",
          lineHeight: 1.6,
        }}
      >
        {block.text}
      </blockquote>
    );
  }
  if (block.type === "list") {
    return (
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: "var(--lp-space-md) 0",
          display: "flex",
          flexDirection: "column",
          gap: "var(--lp-space-md)",
        }}
      >
        {block.items.map((it, i) => (
          <li
            key={i}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "var(--lp-space-md)",
              fontSize: "var(--lp-body-l)",
              color: "var(--lp-text)",
              lineHeight: 1.85,
            }}
          >
            <span
              aria-hidden
              style={{
                flexShrink: 0,
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: "rgba(251,191,36,0.12)",
                border: "1px solid var(--lp-border-amber)",
                color: "var(--lp-amber-bright)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--lp-font-num)",
                fontWeight: 800,
                fontSize: 13,
                marginTop: 4,
              }}
            >
              {i + 1}
            </span>
            <PairOrText text={it} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p
      style={{
        fontSize: "var(--lp-body-l)",
        color: "var(--lp-text)",
        lineHeight: 1.9,
        margin: 0,
        marginBottom: "var(--lp-space-lg)",
      }}
    >
      <RichText text={block.text} />
    </p>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const article = getArticle(slug);

  if (!article) {
    return (
      <div className="lp-scope" style={{ minHeight: "100vh" }}>
        <Helmet>
          <title>المقال غير موجود | أكاديمية طلاقة</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <ArticleBar />
        <Container style={{ paddingBlock: "var(--lp-space-4xl)", textAlign: "center" }}>
          <h1 style={{ fontSize: "var(--lp-h1)", color: "var(--lp-text-strong)" }}>
            لم نجد هذا المقال
          </h1>
          <p style={{ color: "var(--lp-text-muted)", marginTop: "var(--lp-space-md)" }}>
            ربما تغيّر الرابط.{" "}
            <Link to="/articles" style={{ color: "var(--lp-amber-bright)" }}>
              تصفّح كل المقالات
            </Link>
            .
          </p>
        </Container>
      </div>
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
    <div className="lp-scope" style={{ minHeight: "100vh" }}>
      <Seo entry={articleSeo(article)} />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
        {faqLd ? <script type="application/ld+json">{JSON.stringify(faqLd)}</script> : null}
      </Helmet>

      <ArticleBar />

      <article style={{ paddingBlock: "var(--lp-space-3xl)" }}>
        <Container text>
          <Reveal>
            <nav aria-label="مسار التنقل" style={{ fontSize: "var(--lp-body-s)", color: "var(--lp-text-faint)", marginBottom: "var(--lp-space-md)" }}>
              <a href="/" style={{ color: "inherit" }}>الرئيسية</a> <span aria-hidden>/</span>{" "}
              <a href="/articles" style={{ color: "inherit" }}>المقالات</a> <span aria-hidden>/</span>{" "}
              <span>{article.seoTitle || article.title}</span>
            </nav>
            <EyebrowLabel>{article.eyebrow}</EyebrowLabel>
            <h1
              style={{
                fontFamily: "var(--lp-font-display)",
                fontSize: "var(--lp-display-2)",
                fontWeight: 800,
                color: "var(--lp-text-strong)",
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
                margin: 0,
                marginBottom: "var(--lp-space-md)",
              }}
            >
              {article.title}
            </h1>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "var(--lp-space-sm)",
                alignItems: "center",
                color: "var(--lp-text-faint)",
                fontSize: "var(--lp-body-s)",
                marginBottom: "var(--lp-space-2xl)",
              }}
            >
              <span style={{ color: "var(--lp-amber-bright)", fontWeight: 600 }}>
                د. علي الأحمد
              </span>
              <span aria-hidden>·</span>
              <time dateTime={article.datePublished}>{formatDate(article.datePublished)}</time>
              <span aria-hidden>·</span>
              <span>{article.readingMinutes} دقائق قراءة</span>
              {article.dateModified ? (
                <>
                  <span aria-hidden>·</span>
                  <span>آخر تحديث <time dateTime={updatedIso}>{formatDate(updatedIso)}</time></span>
                </>
              ) : null}
            </div>
            {article.answer ? (
              <p
                style={{
                  margin: "0 0 var(--lp-space-2xl)",
                  padding: "var(--lp-space-lg) var(--lp-space-xl)",
                  borderInlineStart: "4px solid var(--lp-amber)",
                  background: "var(--lp-bg-elevated)",
                  borderRadius: "var(--lp-radius-card)",
                  fontSize: "var(--lp-body-l)",
                  lineHeight: 1.9,
                  color: "var(--lp-text-strong)",
                }}
              >
                {article.answer}
              </p>
            ) : null}
          </Reveal>

          <Reveal delay={0.08}>
            <div>
              {article.body.map((block, i) => (
                <Fragment key={i}>
                  {article.cta && i === ctaTopAt ? <CtaBox box={article.cta.top} money={article.cta.money} slug={article.slug} pos="top" /> : null}
                  <Block block={block} />
                </Fragment>
              ))}
            </div>
          </Reveal>

          {article.faq?.length ? (
            <section aria-labelledby="art-faq">
              <h2 id="art-faq" style={{ fontFamily: "var(--lp-font-display)", fontSize: "var(--lp-h2)", fontWeight: 800, color: "var(--lp-text-strong)", margin: "var(--lp-space-2xl) 0 var(--lp-space-md)" }}>
                أسئلة شائعة
              </h2>
              {article.faq.map(({ q, a }) => (
                <details key={q} style={{ borderBottom: "1px solid var(--lp-border-subtle)", padding: "var(--lp-space-md) 0" }}>
                  <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: "var(--lp-body-l)", color: "var(--lp-text-strong)", lineHeight: 1.7 }}>{q}</summary>
                  <p style={{ margin: "var(--lp-space-sm) 0 0", fontSize: "var(--lp-body-l)", color: "var(--lp-text)", lineHeight: 1.9 }}>{a}</p>
                </details>
              ))}
            </section>
          ) : null}

          {article.sources?.length ? (
            <section aria-labelledby="art-src">
              <h2 id="art-src" style={{ fontFamily: "var(--lp-font-display)", fontSize: "var(--lp-h3)", fontWeight: 800, color: "var(--lp-text-strong)", margin: "var(--lp-space-2xl) 0 var(--lp-space-md)" }}>
                مصادر وأرقام للتحقق
              </h2>
              <ul style={{ margin: 0, paddingInlineStart: "1.2em", color: "var(--lp-text)", lineHeight: 1.9, fontSize: "var(--lp-body)" }}>
                {article.sources.map((s) => (
                  <li key={s.href}>
                    {s.text} <a href={s.href} style={{ color: "var(--lp-amber-bright)" }}>{s.label}</a>. {s.note}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {article.related?.length ? (
            <nav aria-labelledby="art-rel">
              <h2 id="art-rel" style={{ fontFamily: "var(--lp-font-display)", fontSize: "var(--lp-h3)", fontWeight: 800, color: "var(--lp-text-strong)", margin: "var(--lp-space-2xl) 0 var(--lp-space-md)" }}>
                صفحات ذات صلة
              </h2>
              <ul style={{ margin: 0, paddingInlineStart: "1.2em", lineHeight: 2, fontSize: "var(--lp-body-l)" }}>
                {article.related.map((r) => (
                  <li key={r.href}><a href={r.href} style={{ color: "var(--lp-amber-bright)" }}>{r.label}</a></li>
                ))}
                <li><a href="/level-test" style={{ color: "var(--lp-amber-bright)" }}>اختبار تحديد مستوى إنجليزي مجاني</a></li>
              </ul>
            </nav>
          ) : null}

          {article.cta ? <CtaBox box={article.cta.end} money={article.cta.money} slug={article.slug} pos="end" /> : null}

          {/* End CTA */}
          <Reveal delay={0.1}>
            <div
              style={{
                marginTop: "var(--lp-space-3xl)",
                padding: "clamp(24px, 4vw, 44px)",
                background:
                  "linear-gradient(135deg, var(--lp-bg-elevated), var(--lp-bg-raised))",
                border: "1px solid var(--lp-border-amber)",
                borderRadius: "var(--lp-radius-lg)",
                boxShadow: "var(--lp-shadow-card)",
              }}
            >
              <h2
                style={{
                  fontFamily: "var(--lp-font-display)",
                  fontSize: "var(--lp-h3)",
                  fontWeight: 800,
                  color: "var(--lp-text-strong)",
                  margin: 0,
                  marginBottom: "var(--lp-space-sm)",
                }}
              >
                الخطوة الأولى: اشترك الحين
              </h2>
              <p
                style={{
                  fontSize: "var(--lp-body)",
                  color: "var(--lp-text-muted)",
                  lineHeight: 1.8,
                  margin: 0,
                  marginBottom: "var(--lp-space-lg)",
                }}
              >
                تختار باقتك وتدفع مباشرة، والمجموعة تبدأ عند اكتمالها، بلا تاريخ بدء ثابت. والتدريب الفردي تقدر تشترك فيه مباشرة، أو تبدأ بلقاء مبدئي رسومه 53 ريال تُخصم من أول شهر.
              </p>
              {/* Plain <a>: the prerendered page must work before hydration. */}
              <PrimaryCTA href={`/prices?src=article_${encodeURIComponent(article.slug)}`} data-cta="article_book">
                شوف الباقات
                <span aria-hidden style={{ fontSize: "1.1em" }}>
                  ←
                </span>
              </PrimaryCTA>
              {/* The free placement test stays as the lighter second step for a
                  reader who is still deciding. */}
              <p style={{ margin: "var(--lp-space-md) 0 0", fontSize: "var(--lp-body)" }}>
                <a href="/level-test" style={{ color: "var(--lp-amber-bright)" }}>
                  أو البدء باختبار تحديد المستوى المجاني — نحو 10 دقائق ←
                </a>
              </p>
              {article.guide ? (
                <p style={{ margin: "var(--lp-space-md) 0 0", fontSize: "var(--lp-body)" }}>
                  <a href={article.guide.href} style={{ color: "var(--lp-amber-bright)" }}>
                    {article.guide.label} ←
                  </a>
                </p>
              ) : null}
            </div>
          </Reveal>
        </Container>
      </article>
      <footer style={{ padding: '28px 20px 36px', borderTop: '1px solid rgba(148,163,184,.18)', color: '#94a3b8' }}><LegalFooter /></footer>
    </div>
  );
}
