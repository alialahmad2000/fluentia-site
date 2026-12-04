import { useEffect, useRef, useState } from 'react';

/**
 * A 30–60 s voice answer. iPhone Safari first: it records audio/mp4 only, so the
 * mime is feature-detected in that order. The blob goes straight to the signed
 * upload URL join-apply hands out (voice_url → PUT → voice_done); the page never
 * holds a storage key. Mic denied, no MediaRecorder, or the person would rather
 * not: «تخطي» moves on.
 */
const MIN_S = 30;
const MAX_S = 60;

function pickMime() {
  if (typeof window === 'undefined' || !window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
  const c = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
  return c.find((m) => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) || '';
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function Voice({ female, onUpload, onSkip, busy }) {
  const [phase, setPhase] = useState('idle'); // idle | rec | done | sending | denied | unsupported
  const [secs, setSecs] = useState(0);
  const [url, setUrl] = useState(null);
  const [err, setErr] = useState('');
  const rec = useRef(null);
  const chunks = useRef([]);
  const blob = useRef(null);
  const timer = useRef(null);
  const stream = useRef(null);
  const started = useRef(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder)) {
      setPhase('unsupported');
    }
    return () => {
      clearInterval(timer.current);
      try { stream.current && stream.current.getTracks().forEach((t) => t.stop()); } catch { /* gone */ }
    };
  }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const stop = () => {
    clearInterval(timer.current);
    try { if (rec.current && rec.current.state !== 'inactive') rec.current.stop(); } catch { /* already stopped */ }
  };

  const start = async () => {
    setErr('');
    let s;
    try {
      s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setPhase('denied');
      return;
    }
    stream.current = s;
    const mime = pickMime();
    let r;
    try { r = mime ? new MediaRecorder(s, { mimeType: mime }) : new MediaRecorder(s); } catch { setPhase('unsupported'); return; }
    chunks.current = [];
    r.ondataavailable = (e) => { if (e.data && e.data.size) chunks.current.push(e.data); };
    r.onstop = () => {
      const type = (r.mimeType || mime || 'audio/webm').split(';')[0];
      const b = new Blob(chunks.current, { type });
      blob.current = b;
      s.getTracks().forEach((t) => t.stop());
      setUrl(URL.createObjectURL(b));
      setPhase('done');
    };
    rec.current = r;
    r.start(250);
    started.current = Date.now();
    setSecs(0);
    setPhase('rec');
    timer.current = setInterval(() => {
      const n = Math.floor((Date.now() - started.current) / 1000);
      setSecs(n);
      if (n >= MAX_S) stop();
    }, 250);
  };

  const again = () => {
    if (url) URL.revokeObjectURL(url);
    setUrl(null);
    blob.current = null;
    setSecs(0);
    setPhase('idle');
  };

  const send = async () => {
    if (!blob.current) return;
    setPhase('sending');
    setErr('');
    const ok = await onUpload(blob.current, Math.min(MAX_S, Math.max(1, secs)));
    if (!ok) { setPhase('done'); setErr('ما وصل التسجيل. جرّب مرة ثانية، أو تخطّ هذه الخطوة.'); }
  };

  const left = Math.max(0, MAX_S - secs);
  const short = secs < MIN_S;

  return (
    <div className="ja-voice">
      {phase === 'unsupported' && (
        <p className="ja-note">المتصفح هذا ما يدعم التسجيل. {female ? 'تقدرين' : 'تقدر'} تتخطى هذه الخطوة، والمدرب يسمع صوتك في أول لقاء.</p>
      )}
      {phase === 'denied' && (
        <p className="ja-note" role="alert">ما وصلنا إذن الميكروفون. {female ? 'تقدرين' : 'تقدر'} تسمح له من إعدادات المتصفح وتحاول، أو تتخطى هذه الخطوة.</p>
      )}

      {(phase === 'idle' || phase === 'denied') && (
        <button type="button" className="ja-btn ja-btn--primary ja-rec-btn" onClick={start} disabled={busy}>
          <span className="ja-rec-dot" aria-hidden="true" /> {female ? 'ابدئي التسجيل' : 'ابدأ التسجيل'}
        </button>
      )}

      {phase === 'rec' && (
        <div className="ja-rec-live">
          <div className="ja-rec-clock" role="timer" aria-live="off">
            <span className="ja-rec-dot is-on" aria-hidden="true" />
            <span dir="ltr">{mmss(secs)}</span>
            <span className="ja-rec-max">/ {mmss(MAX_S)}</span>
          </div>
          <div className="ja-rec-track" aria-hidden="true">
            <span style={{ width: `${(secs / MAX_S) * 100}%` }} />
            <i style={{ insetInlineStart: `${(MIN_S / MAX_S) * 100}%` }} />
          </div>
          <p className="ja-hint">{short ? `${MIN_S - secs} ثانية وتقدر توقف` : `باقي ${left} ثانية، وقّف متى ما خلصت`}</p>
          <button type="button" className="ja-btn ja-btn--ghost" onClick={stop}>
            {short ? 'إيقاف مبكر' : 'إيقاف'}
          </button>
        </div>
      )}

      {(phase === 'done' || phase === 'sending') && (
        <div className="ja-rec-done">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio controls src={url || undefined} className="ja-audio" />
          <p className="ja-hint">مدة التسجيل {mmss(secs)}{short ? '. أقل من 30 ثانية، ولو تقدر تسجّل لين 30 يكون أوضح للمدرب.' : ''}</p>
          <div className="ja-row">
            <button type="button" className="ja-btn ja-btn--primary" onClick={send} disabled={phase === 'sending' || busy}>
              {phase === 'sending' ? 'نرسل…' : 'أرسل التسجيل'}
            </button>
            <button type="button" className="ja-btn ja-btn--ghost" onClick={again} disabled={phase === 'sending'}>
              سجّل من جديد
            </button>
          </div>
        </div>
      )}
      {err && <p className="ja-err" role="alert">{err}</p>}

      {phase !== 'rec' && phase !== 'sending' && (
        <button type="button" className="ja-link ja-skip" onClick={onSkip} disabled={busy}>
          تخطي هذه الخطوة
        </button>
      )}
    </div>
  );
}
