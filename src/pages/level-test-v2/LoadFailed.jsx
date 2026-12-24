/* A file of the test did not arrive: weak network, or an old tab after a new version of the site. */
import React from 'react';

export default function LoadFailed({ onRetry = () => window.location.reload(), busy = false }) {
  return (
    <main className="lt2-wrap lt2-step">
      <h2>ما وصلت الأسئلة</h2>
      <p role="alert">الاتصال ضعيف أو انقطع. لو كنت في نص الاختبار، إجاباتك محفوظة على هذا الجهاز.</p>
      <div className="lt2-actions">
        <button type="button" className="lt2-cta is-block" onClick={onRetry} disabled={busy}>{busy ? 'نجهّز الأسئلة…' : 'نحاول مرة ثانية'}</button>
      </div>
    </main>
  );
}
