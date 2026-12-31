import { Fragment, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { LightPage, Section, Button, Crumbs, Faq, InPageNav, NextSection, HashLink, SectionsLink } from "../../inner-light";
import { getArticle } from "../../content/articles";
import { articleSeo } from "../../content/seo";
import { WORK_LINKS_HEAD, workLinksFor } from "../../content/workLinks";
import Seo from "../../components/Seo";
import CookieRoom from "../../components/CookieRoom";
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

/** The quiet CTA between two sections, for the articles that have no CTA box of their own. Same links as the page's end. */
function MidCta({ slug }) {
  return (
    <aside aria-label="الخطوة التالية" className="il-mid">
      <p>تبغى تعرف من وين تبدأ؟ اختبار تحديد المستوى مجاني ويأخذ قرابة 15 دقيقة.</p>
      <div className="il-actions">
        <Button href="/level-test" cta="article_mid_level">اختبر مستواك مجاناً</Button>
        <Button href={`/prices?src=article_${encodeURIComponent(slug)}`} cta="article_mid_prices" variant="secondary">شوف الباقات</Button>
      </div>
    </aside>
  );
}

/** A ready-to-copy English sample (line breaks kept). The button appears only once JS runs, and never fails silently. */
function Sample({ block }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState("");
  useEffect(() => setReady(true), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(block.text);
      setState("done");
    } catch {
      const area = document.createElement("textarea");
      area.value = block.text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      area.remove();
      setState(ok ? "done" : "fail");
    }
  };
  return (
    <figure className="ar-sample">
      <h3>{block.name}</h3>
      <pre dir="ltr" lang="en">{block.text}</pre>
      <figcaption>{block.note}</figcaption>
      {ready ? <button type="button" className="ar-copy" onClick={copy}>{state === "done" ? "تم النسخ" : "انسخ النموذج"}</button> : null}
      <p role="status" className="ar-copy-msg">{state === "fail" ? "تعذّر النسخ: حدّد النص وانسخه يدوياً" : ""}</p>
    </figure>
  );
}

function Block({ block, id }) {
  if (block.type === "h2") return <h2 id={id}>{block.text}<HashLink id={id} /></h2>;
  if (block.type === "sample") return <Sample block={block} />;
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

  // in-page navigation (N15): body sections s1, s2 … (`nav` on a block = a shorter name), then the FAQ and the sources
  const h2At = article.body.map((b, i) => (b.type === "h2" ? i : -1)).filter((i) => i >= 0);
  // A section added later carries its own `id`, so the numbered anchors before and after it never move.
  let numbered = 0;
  const h2Ids = h2At.map((i) => article.body[i].id || `s${(numbered += 1)}`);
  const sections = [
    ...h2At.map((i, k) => ({ id: h2Ids[k], text: article.body[i].text, label: article.body[i].nav })),
    ...(article.faq?.length ? [{ id: "art-faq", text: "أسئلة شائعة" }] : []),
    ...(article.sources?.length ? [{ id: "art-src", text: "مصادر وأرقام للتحقق", label: "المصادر" }] : []),
  ];
  const midAt = !article.cta && h2At.length >= 6 ? h2At[Math.round(h2At.length / 2)] : -1;
  const next = (id) => sections[sections.findIndex((s) => s.id === id) + 1];
  // «إنجليزي العمل» (the CV article only): what «صفحات ذات صلة» does not already link
  const work = workLinksFor(`/articles/${article.slug}`, (article.related || []).map((r) => r.href));

  return (
    <LightPage path="/articles" chunk="ArticlePage" className="ar" nav>
      <Seo entry={articleSeo(article)} />
      <CookieRoom />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbLd)}</script>
        {faqLd ? <script type="application/ld+json">{JSON.stringify(faqLd)}</script> : null}
      </Helmet>

      <Section tight className="ar-art">
        <div className="il-doc ar-doc">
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
          <SectionsLink count={sections.length} />
          {article.answer ? <p className="ar-answer">{article.answer}</p> : null}
        </header>

        <InPageNav items={sections} />

        <div className="ar-main" data-il-read>
        <div className="il-prose ar-body">
          {article.body.map((block, i) => (
            <Fragment key={i}>
              {h2At.indexOf(i) > 0 ? <NextSection next={sections[h2At.indexOf(i)]} /> : null}
              {i === midAt ? <MidCta slug={article.slug} /> : null}
              {article.cta && i === ctaTopAt ? <CtaBox box={article.cta.top} money={article.cta.money} slug={article.slug} pos="top" /> : null}
              {article.tool && i === article.body.findIndex((b) => b.type === "sample") ? (
                <div className="ar-tool">
                  <p>{article.tool.text}</p>
                  <Button href={article.tool.href} cta="article_cv_tool" variant="secondary">{article.tool.label}</Button>
                </div>
              ) : null}
              <Block block={block} id={h2Ids[h2At.indexOf(i)]} />
            </Fragment>
          ))}
          {h2At.length ? <NextSection next={sections[h2At.length]} /> : null}
        </div>

        {article.faq?.length ? (
          <section aria-labelledby="art-faq" className="ar-sec">
            <h2 id="art-faq" className="il-h2 ar-h2">أسئلة شائعة</h2>
            <Faq items={article.faq.map(({ q, a }) => ({ q, a }))} />
            <NextSection next={next("art-faq")} />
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
          <nav aria-labelledby="art-rel" className="ar-sec" data-work-links={work ? "" : undefined}>
            <h2 id="art-rel" className="il-h2 ar-h2 ar-h2--s">صفحات ذات صلة</h2>
            <ul className="ar-links">
              {article.related.map((r) => (
                <li key={r.href}><a href={r.href}>{r.label}</a></li>
              ))}
              <li><a href="/level-test">اختبار تحديد مستوى إنجليزي مجاني</a></li>
            </ul>
            {work ? (
              <div className="il-jump il-worklinks ar-work">
                <h3>{WORK_LINKS_HEAD}</h3>
                <ul>{work.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
              </div>
            ) : null}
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
          <p className="ar-end-link"><a href="/level-test">أو البدء باختبار تحديد المستوى المجاني، قرابة 15 دقيقة ←</a></p>
          {article.guide ? <p className="ar-end-link"><a href={article.guide.href}>{article.guide.label} ←</a></p> : null}
          <nav className="il-backrow" aria-label="العودة"><a href="/"><bdi>Fluentia</bdi></a><a href="/articles">المقالات ←</a></nav>
        </div>
        </div>
        </div>
      </Section>
    </LightPage>
  );
}
