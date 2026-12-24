/* «أرسل نتيجتي»: the result by email, only for who asks (funnel C4). Optional, at the end of the next-step card, and
 * nothing on the page waits for it. The server writes the email itself from the saved attempt; from here goes only the
 * address, whether news was ticked, and which version of these words was on screen. The address stays in this box:
 * never in a link, an event or the saved run (<bdi> and the input are masked in session replay). */
import React, { useRef, useState } from 'react';
import { CONSENT_VERSION, emailCopy } from './emailCopy';
import { sendResultEmail } from './api';

const looksRight = (s) => /^[^@\s,;<>"]+@[^@\s,;<>"]+\.[^@\s,;<>".]{2,}$/.test(s);

export default function ResultEmail({ gender, age, ready }) {
  const c = emailCopy(gender);
  const [email, setEmail] = useState('');
  const [news, setNews] = useState(false);
  const [state, setState] = useState(''); // '' | sending | sent | invalid | failed | limit | stopped
  const [sentTo, setSentTo] = useState('');
  const input = useRef(null);
  const busy = useRef(false);
  const minor = age != null && age !== '' && Number(age) < 18;
  const wrong = state === 'invalid' || state === 'stopped';

  const submit = async (e) => {
    e.preventDefault();
    if (busy.current) return;
    const to = email.trim();
    if (!looksRight(to)) { setState('invalid'); input.current?.focus(); return; }
    busy.current = true;
    setState('sending');
    const att = await ready(); // the attempt, once its result is saved with us
    const res = att ? await sendResultEmail(att, { email: to, news: news && !minor, consent: CONSENT_VERSION }) : null;
    const next = res?.ok ? 'sent' : { invalid_email: 'invalid', limit: 'limit', stopped: 'stopped' }[res?.error] || 'failed';
    if (next === 'sent') setSentTo(to);
    setState(next);
    busy.current = false;
    if (next === 'invalid' || next === 'stopped') input.current?.focus();
  };

  return (
    <form className="lt2-mail" onSubmit={submit} noValidate data-testid="lt2-mail">
      <label htmlFor="lt2-email">{c.label}</label>
      <p className="lt2-mail-note" id="lt2-email-note">{news && !minor ? c.noteNews : c.note}</p>
      <input id="lt2-email" ref={input} className="lt2-input" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
        dir="ltr" maxLength={200} enterKeyHint="send" value={email} readOnly={state === 'sending'}
        aria-invalid={wrong} aria-describedby={`${wrong ? 'lt2-email-msg ' : ''}lt2-email-note`}
        onChange={(e) => { setEmail(e.target.value); setState(''); }} />
      {!minor && state !== 'sent' && (
        <label className="lt2-check"><input type="checkbox" checked={news} disabled={state === 'sending'} onChange={(e) => setNews(e.target.checked)} /><span>{c.news}</span></label>
      )}
      <button type="submit" className="lt2-ghost" data-cta="level_test_email" aria-disabled={state === 'sending'}>{state === 'sending' ? c.sending : c.button}</button>
      <p id="lt2-email-msg" role="status" className={state === 'sent' ? 'lt2-mail-ok' : 'lt2-err'} data-state={state}>
        {state === 'sent' ? <>{c.sent[0]}<bdi dir="ltr">{sentTo}</bdi>{c.sent[1]}</> : c[state] && state !== 'sending' ? c[state] : ''}
      </p>
    </form>
  );
}
