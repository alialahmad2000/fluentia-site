import CheckoutMark from './CheckoutMark';

/**
 * Checkout header (P5 redesign): small logo + a quiet «رجوع». No site nav, no footer links.
 * «رجوع» goes back in history when the visitor came from this site, else to `to` (the packages on the homepage; a program: its own page).
 * `end` replaces «رجوع» (the welcome page shows the call help link instead).
 */
export default function CoHeader({ end = null, to = '/#fx-pricing' }) {
  const back = (e) => {
    try {
      if (window.history.length > 1 && document.referrer && new URL(document.referrer).origin === window.location.origin) {
        e.preventDefault();
        window.history.back();
      }
    } catch { /* default link */ }
  };
  return (
    <header className="co-top">
      <div className="co-top-in">
        <a href="/" className="co-brand" aria-label="أكاديمية طلاقة، الصفحة الرئيسية"><CheckoutMark size={24} /><span>طلاقة</span></a>
        {end || (
          <a className="co-back" href={to} onClick={back}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6" /></svg>
            <span>رجوع</span>
          </a>
        )}
      </div>
    </header>
  );
}
