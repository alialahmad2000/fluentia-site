/* Level test v2 — the result. Level first (sun meter) with what it means in real life and how sure we are, then two
 * real mistakes from this very test, then ONE next step chosen by recommend.js, then the longer reading: what the level
 * means, skills, the first four weeks. No prices, no slot picker, no booking.
 * The recommendation shows in every state: saving, saved, not saved, opened again, retake, under 18.
 * 2026-11-25 (Ali): the result goes to «طلبات بانتظار قرارك» (v2_contact / v2_request → lt_request) and Ali proposes a
 * time himself. 2026-12-24 (funnel C3): the page ended with «بنتواصل معك» and nothing to press. */
import React, { useEffect, useRef, useState } from 'react';
import SunMeter from './SunMeter';
import { CARD_LINE, CONF_AR, CONF_NOTE, LEVEL_COPY, g, goalAr, planFor } from './content';
import { SKILL_AR } from './engine';
import { CEFR_NOTE, levelCanDo } from '../../lib/levels.js';
import { requestReview, resultFields, saveOffer, submitContact } from './api';
import { ltEvent, trackBookClick, trackContact } from './events';
import { PROGRAM_PAGES, pickMistakes, programOffer, recommend } from './recommend';
import ResultEmail from './ResultEmail';
import { SaveFailed } from '../../lib/leads/LevelTestSaveNotice';
import { sendLevelTestFallback } from '../../lib/leads/levelTestFallback';
import { CONSENT_ERROR, CONSENT_ERROR_F, needsGuardianConsent } from '../../lib/minorConsent';
import MinorConsent from './MinorConsent';
import { drawShareCard } from './shareCard';
import { openRegister, registerHref } from '../../register/open';

const VERDICT = { strong: 'أقوى عندك', weak: 'تحتاج شغل', even: 'متوازنة' };
const FROM = 'level_test';
/** «متوازنة» also means «too few questions to say»: its bar stays by the middle line, so the bar and the word agree. */
const barWidth = (s) => (s.verdict === 'even' ? Math.min(68, Math.max(32, s.rel)) : s.rel);

/** The bank's own short explanations, asked for while the visitor types the phone number. Offline → no mistakes section. */
let notesOnce = null;
export const loadNotes = () => {
  notesOnce ??= import('./rationales.v2.json').then((m) => m.default || m).catch(() => { notesOnce = null; return {}; });
  return notesOnce;
};

/** English inside an Arabic sentence keeps its own direction, so «please?» does not lose its question mark to the other side. */
const isolate = (text) => text.split(/('?[A-Za-z](?:[A-Za-z0-9 '’.,?!/+=-]*[A-Za-z0-9?!])?(?: ?\.\.\.)?)/).map((x, i) => (i % 2 ? <bdi key={i} lang="en" dir="ltr">{x}</bdi> : x));

export default function ResultView({ run, setRun, ensureAtt, onRetake, reopened = false }) {
  const r = run.result;
  const k = run.gender === 'female' ? 'f' : 'm';
  const t = (m, f) => g(run.gender, m, f);
  const copy = LEVEL_COPY[r.lvl];
  const attId = run.att?.id || 'local';
  const [shareMsg, setShareMsg] = useState('');
  const heading = useRef(null);
  const next = useRef(null);
  const cur = useRef(run);
  cur.current = run;
  /** Changes this test only: an answer that comes back after «أعد الاختبار» must not touch the new one. */
  const patch = (d) => setRun((s) => (s.done && s.seed === run.seed ? { ...s, ...d } : s));

  /* ─── Is the result with us? Normal save first, then the /register outage fallback, once each per try ─── */
  const saved = !!(run.contacted || run.fallbackSent);
  // A test finished on an older page, 12 to 17, never sent: the result shows, and it is sent once the box is ticked.
  const [refused, setRefused] = useState(false);
  const askConsent = !saved && ((needsGuardianConsent(run.age) && !run.minorConsent) || refused);
  const [consent, setConsent] = useState(false);
  const [consentErr, setConsentErr] = useState('');
  const [saving, setSaving] = useState(!saved && !askConsent);
  const [again, setAgain] = useState(false); // the visitor asked for another try: the button stays where it was pressed
  const busy = useRef(null); // the save on its way: a second caller waits for the same one
  const save = (given = false) => { busy.current ??= saveOnce(given === true).finally(() => { busy.current = null; }); return busy.current; };
  /** Tells whether the attempt itself was saved (the fallback only passes the phone number on). */
  const saveOnce = async (given) => {
    const s = cur.current;
    const agreed = given || !!s.minorConsent;
    if (needsGuardianConsent(s.age) && !agreed) { setSaving(false); return false; } // nothing leaves the device before the box
    setSaving(true);
    const att = await ensureAtt();
    const res = att ? await submitContact(att, { phone: s.phone, goal: s.goal || null, age: s.age || null, minor_consent: agreed, name: s.name, ...resultFields(r), answers: s.trail }) : null;
    if (res?.error === 'minor_consent_required') { setRefused(true); setSaving(false); return false; }
    if (given) { setRefused(false); patch({ minorConsent: true }); }
    const ok = !!res?.ok;
    const viaFallback = !ok && !s.fallbackSent && await sendLevelTestFallback({ name: s.name, phone: s.phone, goal: s.goal, age: s.age, minorConsent: agreed, cefr: r.level.cefr, code: r.level.code, submissionId: s.fallbackId });
    if (ok || viaFallback) {
      // the first confirmed save counts the lead, unless an earlier one already did
      if (!s.leadTracked) trackContact({ attempt: att?.id || 'local', phone: s.phone, result: r });
      patch({ leadTracked: true, ...(ok ? { contacted: true, contactPending: false } : { fallbackSent: true }) });
    }
    if (att && (ok || !reopened)) requestReview(att); // idempotent: one open request per lead
    setSaving(false);
    return ok;
  };
  /** The email is written from the saved attempt, so the attempt comes first. */
  const readyToMail = async () => (cur.current.contacted || await save() ? ensureAtt() : null);

  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    heading.current?.focus({ preventScroll: true });
    if (!reopened) ltEvent('level_test_result_view', { attempt: attId, level: r.level.cefr });
    if (!run.contacted) save(); // it failed on the last screen (network): try once more, quietly
    else if (!reopened) ensureAtt().then((att) => att && requestReview(att));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The connection came back: one quiet try, without waiting for the button.
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    if (saved) return undefined;
    const onOnline = () => { saveRef.current(); };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [saved]);

  /* ─── Two real mistakes, and the next step ─── */
  const [notes, setNotes] = useState(null);
  useEffect(() => { loadNotes().then(setNotes); }, []);
  const mistakes = notes ? pickMistakes(run.trail, r.lvl, notes) : [];

  const [offer, setOffer] = useState(() => (Object.hasOwn(PROGRAM_PAGES, run.goal) ? undefined : null)); // undefined = asking whether its sale is on
  useEffect(() => { if (offer === undefined) programOffer(run.goal).then(setOffer); }, [offer, run.goal]);
  const rec = recommend({ goal: run.goal, lvl: r.lvl, age: run.age, gender: run.gender, skills: r.skills, confidence: r.confidence, paid: run.paid, offer });
  const sentFrom = run.registered; // the via of the button whose form was sent
  const mainSent = !!rec.main?.register && sentFrom === rec.main.via;
  const altSent = !!rec.alternative?.register && sentFrom === rec.alternative.via;

  // The form opens with the level, and the name and phone they already gave. Only a form that was really sent changes this page.
  const formDone = useRef(null);
  const stopListening = () => { if (formDone.current) document.removeEventListener('rg:done', formDone.current); formDone.current = null; };
  useEffect(() => stopListening, []);
  const register = (x) => {
    stopListening();
    formDone.current = () => { stopListening(); patch({ registered: x.via }); };
    document.addEventListener('rg:done', formDone.current);
    openRegister({ ...x.register, from: FROM, level: r.level.cefr, name: run.name || undefined, phone: run.phone || undefined, returnTo: next.current })
      .catch(() => { window.location.href = formHref(x); });
  };
  const formHref = (x) => registerHref({ ...x.register, from: FROM, level: r.level.cefr });
  /** One link for both kinds: a page of ours, or the register form (its own page if the sheet cannot load). */
  const link = (x, className, text) => (
    <a className={className} href={x.href || formHref(x)} data-cta={`level_test_${x.via}`}
      onClick={(e) => {
        trackBookClick({ attempt: attId, via: x.via });
        ensureAtt().then((att) => att && saveOffer(att, x.via));
        if (x.register && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); register(x); }
      }}>{text}</a>
  );

  const share = async () => {
    setShareMsg('');
    try {
      const blob = await drawShareCard({ level: r.level, name: r.level.ar, life: CARD_LINE[r.lvl] });
      const file = new File([blob], `fluentia-level-${r.level.cefr}.png`, { type: 'image/png' });
      const url = 'https://fluentia.academy/level-test?utm_source=share&utm_medium=level_test&utm_campaign=result';
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `مستواي في الإنجليزي ${r.level.cefr}. اختبر مستواك مجاناً: ${url}` });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
        setShareMsg('حفظنا صورة النتيجة على جهازك.');
      }
      ltEvent('level_test_share', { attempt: attId, level: r.level.cefr });
    } catch (e) {
      if (e?.name !== 'AbortError') setShareMsg('ما قدرنا نجهّز الصورة على هذا المتصفح.');
    }
  };

  return (
    <main className="lt2-wrap lt2-result lt2-enter">
      <header className="lt2-bar" style={{ paddingBlock: 0 }}>
        <a className="lt2-brand" href="/" aria-label="طلاقة: الصفحة الرئيسية"><span>طلاقة</span></a>
        <span className={`lt2-badge is-${r.confidence}`}>{CONF_AR[r.confidence]}</span>
      </header>

      <section className="lt2-card" aria-labelledby="lt2-res-h">
        <p className="lt2-hello">{run.name ? `${run.name}، هذي نتيجتك` : 'هذي نتيجتك'}</p>
        <SunMeter lvl={r.lvl} title={`مستواك ${r.level.cefr} على مقياس من ما قبل A1 إلى C1`} />
        <h1 className="lt2-level-result" id="lt2-res-h" tabIndex={-1} ref={heading}>
          <span>مستواك:</span> {r.level.ar} <bdi dir="ltr">({r.level.cefr})</bdi>
        </h1>
        {reopened && <p className="lt2-kept">هذي نتيجتك المحفوظة على هذا الجهاز.</p>}
        <p className="lt2-cando">المتعلّم في هذا المستوى {levelCanDo(r.lvl)}</p>
        <p className="lt2-cefr-note">{CEFR_NOTE}</p>
        <p className="lt2-life">{copy.life[k]}</p>
        <p className="lt2-life" style={{ color: 'var(--il-ink-2)', fontSize: 14.5 }}>مسار {r.level.track} · المستوى {r.level.code}</p>
      </section>

      <div className="lt2-notes">
        <p style={{ margin: 0, color: 'var(--il-ink-2)' }}>{CONF_NOTE[r.confidence]}</p>
        {r.borderline && r.alt && (
          <p className="lt2-border">نتيجتك على الحد بين {r.level.cefr} و{r.alt.cefr}. المدرب يحسم أيهما أنسب للبداية.</p>
        )}
        {r.listeningSkipped && <p className="lt2-border">{t('تخطيت الاستماع', 'تخطيتي الاستماع')}، فالنتيجة محسوبة من القواعد والمفردات والقراءة.</p>}
      </div>

      {mistakes.length > 0 && (
        <section aria-labelledby="lt2-miss" data-testid="lt2-mistakes">
          <h2 className="lt2-h3" id="lt2-miss">من أخطائك في هذا الاختبار</h2>
          <ul className="lt2-miss">
            {mistakes.map((m) => (
              <li key={m.id}>
                {(m.skill === 'reading' || m.skill === 'listening') && <p className="lt2-miss-skill">{SKILL_AR[m.skill]}</p>}
                <p className="lt2-miss-stem" lang="en" dir="ltr">{m.stem}</p>
                <dl>
                  <div><dt>إجابتك</dt><dd className="is-no"><bdi lang="en" dir="ltr">{m.chosen}</bdi></dd></div>
                  <div><dt>الصحيح</dt><dd className="is-yes"><bdi lang="en" dir="ltr">{m.correct}</bdi></dd></div>
                </dl>
                <p className="lt2-miss-why">{isolate(m.why)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* The next step. The email box ends this card, never for someone who paid (rec.main is null). */}
      <section className="lt2-card lt2-nx" aria-labelledby="lt2-next" data-testid="lt2-rec" data-rule={rec.rule} aria-busy={offer === undefined}>
        <div className="lt2-save" role="status">
          {askConsent && !saving ? null
            : saving && !saved ? <p>نحفظ نتيجتك…</p>
            : !saved ? <p className="lt2-border" data-testid="lt2-unsaved"><SaveFailed /></p>
            : rec.main && !mainSent && <p data-testid="lt2-saved">{rec.main.register ? 'وصلتنا نتيجتك.' : 'وصلتنا نتيجتك، وبنتواصل معك على جوالك.'}</p>}
        </div>
        {askConsent && !saving && (
          <div data-testid="lt2-consent">
            <MinorConsent checked={consent} onChange={(v) => { setConsent(v); setConsentErr(''); }} invalid={!!consentErr} errorId="lt2-consent-err" />
            {consentErr && <p className="lt2-err" id="lt2-consent-err" role="alert">{consentErr}</p>}
            <button type="button" className="lt2-ghost" onClick={() => { if (consent) save(true); else setConsentErr(t(CONSENT_ERROR, CONSENT_ERROR_F)); }}>{t('أرسل نتيجتي', 'أرسلي نتيجتي')}</button>
          </div>
        )}
        {!saved && !(askConsent && !saving) && (!saving || again) && (
          <button type="button" className="lt2-ghost" aria-disabled={saving} onClick={() => { setAgain(true); save(); }}>{t('حاول مرة ثانية', 'حاولي مرة ثانية')}</button>
        )}
        {offer !== undefined && (
          <>
            <h2 id="lt2-next" tabIndex={-1} ref={next}>{!rec.main ? 'اشتراكك مسجّل عندنا' : mainSent ? 'وصلنا طلبك' : rec.main.heading}</h2>
            <p className="lt2-nx-why">{!rec.main ? 'نتيجتك تساعدنا نجهّز بدايتك، وبنتواصل معك على جوالك.' : mainSent ? 'بنتواصل معك على جوالك.' : rec.reason}</p>
            {rec.note && !mainSent && <p className="lt2-nx-note">{rec.note}</p>}
            {rec.main && !mainSent && link(rec.main, 'lt2-cta is-block', rec.main.button)}
            {altSent ? <p className="lt2-nx-alt" role="status">وصلنا طلبك. بنتواصل معك على جوالك.</p>
              : rec.alternative && <p className="lt2-nx-alt"><span>{rec.alternative.lead}</span> {link(rec.alternative, 'lt2-link', rec.alternative.link)}</p>}
            {rec.main && <ResultEmail gender={run.gender} age={run.age} ready={readyToMail} />}
          </>
        )}
      </section>

      <section aria-labelledby="lt2-mean">
        <h2 className="lt2-h3" id="lt2-mean">وش يعني هذا المستوى</h2>
        <p style={{ margin: 0, color: 'var(--il-ink-2)' }}>{copy.meaning[k]}</p>
      </section>

      {r.skills.length > 1 && (
        <section aria-labelledby="lt2-skills">
          <h2 className="lt2-h3" id="lt2-skills">مهاراتك مقارنة بمستواك أنت</h2>
          <ul className="lt2-bars">
            {r.skills.map((s) => (
              <li key={s.skill}>
                <span>{s.ar}</span>
                <span className={`lt2-track${s.verdict === 'strong' ? ' is-strong' : ''}`} role="img" aria-label={`${s.ar}: ${VERDICT[s.verdict]}`}><span style={{ width: `${barWidth(s)}%` }} /></span>
                <span className={`lt2-verdict is-${s.verdict}`}>{VERDICT[s.verdict]}</span>
              </li>
            ))}
          </ul>
          <p className="lt2-hint" style={{ textAlign: 'start', marginTop: 10 }}>الخط في المنتصف هو مستواك العام. الشريط الأطول يعني مهارة أقوى من باقي مهاراتك.</p>
        </section>
      )}

      <section aria-labelledby="lt2-plan">
        <h2 className="lt2-h3" id="lt2-plan">أول 4 أسابيع{run.goal ? ` (هدفك: ${goalAr(run.goal)})` : ''}</h2>
        <ul className="lt2-plan">
          {planFor(r.lvl, run.goal, run.gender).map((p) => <li key={p}><b aria-hidden="true">·</b><span>{p}</span></li>)}
        </ul>
      </section>

      <div className="lt2-row" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="lt2-ghost" onClick={share}>{t('شارك نتيجتك', 'شاركي نتيجتك')}</button>
        <button type="button" className="lt2-link" onClick={onRetake}>{t('أعد الاختبار', 'أعيدي الاختبار')}</button>
      </div>
      {shareMsg && <p className="lt2-hint" role="status">{shareMsg}</p>}
      <p className="lt2-hint">النتيجة تقدير مبدئي على مقياس CEFR، وليست شهادة رسمية ولا تعادل درجة في STEP أو IELTS.</p>
    </main>
  );
}
