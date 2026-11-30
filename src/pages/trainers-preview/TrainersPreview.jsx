import Seo from "../../components/Seo";
import TrainersLive from "../../components/trainers/TrainersLive";
import "../cinema-preview/cinema.css";

/**
 * /preview/trainers — the live trainers section on its own, for review. PREVIEW ONLY:
 * noindex (meta here + X-Robots-Tag on /preview/* in public/_headers), not in the nav, not in the
 * sitemap, no TikTok ViewContent (App.jsx skips /preview*). The in-place version is
 * /preview/home-with-trainers. Report: docs/previews/TRAINERS-SECTION-PREVIEW-REPORT.md.
 */
export default function TrainersPreview() {
  return (
    <div className="cv tlp" dir="rtl" lang="ar" data-route-chunk="TrainersPreview">
      <Seo noindex />
      <header className="tlp-bar">
        <a className="tlp-brand" href="/">
          طلاقة
        </a>
        <span className="tlp-tag">معاينة — قسم المدربين</span>
      </header>
      <main>
        <TrainersLive />
      </main>
    </div>
  );
}
