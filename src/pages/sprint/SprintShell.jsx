import { LegalLine, LegalLinks, LegalStyles } from '../../components/LegalFooter';
import { MARK_BOX, MARK_PATHS } from '../../lib/brandMark';
import '../apply/apply.css';
import './sprint.css';

const WA = '966558669974';

function Mark({ size = 24 }) {
  const [bx, by, bw, bh] = MARK_BOX;
  const tones = ['#7dd3fc', '#38bdf8', '#0ea5e9', '#0369a1'];
  return (
    <svg width={size} height={size * (bh / bw)} viewBox={`${bx} ${by} ${bw} ${bh}`} aria-hidden="true" focusable="false">
      {MARK_PATHS.map(([t, d], i) => <path key={i} d={d} fill={tones[t]} />)}
    </svg>
  );
}

/** Shared frame for the sprint pages: the dark dawn .ja shell, header, footer. Flat. */
export default function SprintShell({ chunk, waText, children }) {
  const waHelp = `https://wa.me/${WA}?text=${encodeURIComponent(waText)}`;
  return (
    <div className="ja jx" dir="rtl" lang="ar" data-route-chunk={chunk}>
      <LegalStyles />
      <header className="ja-top">
        <div className="ja-wrap ja-top-in">
          <a href="/" className="ja-brand" aria-label="أكاديمية طلاقة، الصفحة الرئيسية">
            <Mark size={24} />
            <span>طلاقة</span>
          </a>
          <a className="ja-top-help" href={waHelp} target="_blank" rel="noopener noreferrer">مساعدة على واتساب</a>
        </div>
      </header>
      <main className="ja-wrap jx-main" id="main">{children}</main>
      <footer className="ja-foot">
        <div className="ja-wrap">
          <LegalLinks />
          <LegalLine />
        </div>
      </footer>
    </div>
  );
}
