import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { track } from "../lib/track";
import { Helmet } from "react-helmet-async";
import { LightPage, Section } from "../inner-light";

/**
 * NotFound — the catch-all route.
 *
 * Before this, an unknown URL rendered NOTHING under a 200 with the homepage's
 * title and canonical: a blank page for a person, and a soft-404 that looked
 * like a duplicate homepage to Google. Vercel's SPA rewrite still answers 200
 * (a real 404 status needs a per-route rewrite list), so the page says
 * noindex and gives the visitor the three places they most likely wanted.
 *
 * inner-light P9: on the light system (header, footer, tokens). Same words, links and head tags as before.
 */
export default function NotFound() {
  const seen = useRef(false);
  useEffect(() => { if (!seen.current) { seen.current = true; track("not_found"); } }, []);
  return (
    <LightPage path="/404" chunk="NotFound" className="il-404">
      <Helmet>
        <title>الصفحة غير موجودة | أكاديمية طلاقة</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <Section width="read" className="il-404-sec">
        <div className="il-404-card">
          <p className="il-404-code" aria-hidden="true"><bdi dir="ltr">404</bdi></p>
          <h1 className="il-h1">ما لقينا هذي الصفحة</h1>
          <p className="il-lead">ربما تغيّر الرابط أو انكتب بشكل مختلف. لكن الطريق للبداية مفتوح:</p>
          <div className="il-actions il-404-actions">
            <a className="il-btn il-btn--primary" href="/#fx-pricing"><span>اشترك الحين</span></a>
            <Link className="il-btn il-btn--secondary" to="/level-test"><span>أو اختبر مستواك مجاناً</span></Link>
          </div>
          <p className="il-404-more">
            <Link className="il-link" to="/">الصفحة الرئيسية</Link>
            <Link className="il-link" to="/articles">المقالات</Link>
          </p>
        </div>
      </Section>
    </LightPage>
  );
}
