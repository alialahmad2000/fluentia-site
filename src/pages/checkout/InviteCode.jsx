import { useEffect, useState } from 'react';
import { clearStoredRef, rememberInviteRef } from '../../utils/affiliateTracking';
import { getRefCode } from '../../lib/whatsapp';
import { cleanInviteCode, validateInviteCode } from '../../lib/siteCheckout';

/**
 * Invite code (attribution only, no discount). A code stored from ?ref= (cookie + localStorage, 60 days) is validated on the
 * server and applied by itself; a code that is not valid is dropped silently. The buyer never sees anything about the code's owner.
 * The server alone decides what counts (start re-validates), this is only the buyer's side.
 */
const MSG = {
  invalid: 'الكود غير صحيح، تأكد منه',
  throttled: 'حاولت أكثر من مرة. انتظر دقائق وجرّب من جديد.',
  error: 'ما قدرنا نتحقق من الكود الحين. جرّب بعد شوي.',
};

export function useInviteCode() {
  const [applied, setApplied] = useState('');
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [st, setSt] = useState('idle'); // idle | checking | invalid | throttled | error
  const [auto, setAuto] = useState(() => !!cleanInviteCode(getRefCode() || ''));

  useEffect(() => {
    const stored = cleanInviteCode(getRefCode() || '');
    if (!stored) { setAuto(false); return undefined; }
    let off = false;
    validateInviteCode(stored).then((r) => {
      if (off) return;
      if (r === 'valid') setApplied(stored);
      setAuto(false);
    });
    return () => { off = true; };
  }, []);

  const apply = async () => {
    const c = cleanInviteCode(text);
    if (!c || st === 'checking') return;
    setSt('checking');
    const r = await validateInviteCode(c);
    if (r === 'valid') { rememberInviteRef(c); setApplied(c); setSt('idle'); setOpen(false); setText(''); } else setSt(r);
  };
  const remove = () => { clearStoredRef(); setApplied(''); setText(''); setSt('idle'); setOpen(false); };

  return { applied, open, setOpen, text, setText: (v) => { setText(cleanInviteCode(v)); if (st !== 'checking') setSt('idle'); }, st, apply, remove, busy: auto || st === 'checking' };
}

const TagIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" /><circle cx="7.5" cy="7.5" r="1" />
  </svg>
);

export default function InviteRow({ inv }) {
  if (inv.applied) {
    return (
      <div className="co-code" data-testid="invite-row">
        <div className="co-chip" role="status">
          <TagIcon />
          <span className="co-chip-t">تم تطبيق الكود</span>
          <span className="co-chip-c" dir="ltr">{inv.applied}</span>
          <button type="button" className="co-chip-x" onClick={inv.remove} aria-label="إزالة الكود">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      </div>
    );
  }
  if (!inv.open) {
    return (
      <div className="co-code" data-testid="invite-row">
        <button type="button" className="co-code-link" onClick={() => inv.setOpen(true)}>عندك كود دعوة؟</button>
      </div>
    );
  }
  const bad = inv.st === 'invalid' || inv.st === 'throttled' || inv.st === 'error';
  return (
    <div className="co-code" data-testid="invite-row">
      <label className="co-code-label" htmlFor="co-code">كود الدعوة</label>
      <div className="co-code-row">
        <input
          id="co-code" className="co-code-in" dir="ltr" type="text" inputMode="text" autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false}
          placeholder="اكتب الكود" maxLength={12} value={inv.text} autoFocus
          onChange={(e) => inv.setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); inv.apply(); } }}
          aria-invalid={bad ? 'true' : undefined} aria-describedby={bad ? 'co-code-msg' : undefined}
        />
        <button type="button" className="co-code-btn" onClick={inv.apply} disabled={!inv.text || inv.st === 'checking'}>{inv.st === 'checking' ? 'لحظات…' : 'تطبيق'}</button>
      </div>
      {bad && <p className="co-code-err" id="co-code-msg" role="alert">{MSG[inv.st]}</p>}
    </div>
  );
}
