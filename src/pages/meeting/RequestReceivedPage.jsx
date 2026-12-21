/**
 * Old booking-style URLs (/book, /booking, /meeting, /interview, /schedule …) — 2026-11-25 (Ali, «لا حجز ذاتي»).
 * Nobody books a time with us by themselves any more, so these never show a slot list or a 404:
 * just the neutral note, and a way to leave info (the /join waiting-list application) or reach us on WhatsApp. noindex.
 */
import { Helmet } from "react-helmet-async";
// inner-light P9: on the light system (site header + footer, light tokens). Words, links, calls and states unchanged.
import { LightPage } from "../../inner-light";
import css from "../careers/careers.css?inline";

export default function RequestReceivedPage() {
  return (
    <LightPage path="/book" chunk="RequestReceivedPage">
    <div className="cr-root pl-page" dir="rtl" lang="ar" style={{ "--rise": 0.6 }}>
      <style>{css}</style>
      <Helmet htmlAttributes={{ lang: "ar", dir: "rtl" }}>
        <title>أكاديمية طلاقة</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="cr-flow pl-wrap">
        <div className="cr-card cr-done" role="status">
          <h2>شكرًا لاهتمامك</h2>
          <p className="cr-lead">إذا أرسلت بياناتك، فهي وصلتنا — بنراجعها ونتواصل معك قريب إن شاء الله.</p>
          <div className="cr-actions">
            <a className="cr-btn cr-btn-primary" href="/prices?src=request_received">اشترك الحين</a>
            <a className="cr-btn cr-btn-ghost" href="/">الصفحة الرئيسية</a>
          </div>
        </div>
      </div>
    </div>
    </LightPage>
  );
}
