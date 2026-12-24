/* ============================================================================
 * «أرسل نتيجتي» on the level-test result (funnel C4, 2026-12-24): every word around the box.
 * The server keeps a copy of this file (fluentia-lms supabase/functions/level-test-submit/site) and stores the
 * consent words FROM ITS COPY, never what a browser sends. So when a text here changes: change CONSENT_VERSION,
 * then in fluentia-lms run `node scripts/level-test/sync-from-site.mjs` and deploy level-test-submit FIRST.
 * ========================================================================== */
export const CONSENT_VERSION = '2026-12-24';

export function emailCopy(gender) {
  const f = gender === 'female';
  return {
    label: `${f ? 'تبين' : 'تبي'} نسخة من نتيجتك على إيميلك؟ (اختياري)`,
    note: 'نرسل لك نتيجتك بس، بدون رسائل إعلانية.',
    // a different choice, never ticked for them; while it is ticked the note above would be untrue
    news: 'أبي أخبار أكاديمية طلاقة وعروضها على إيميلي، وأقدر أوقفها متى ما أبي.',
    noteNews: 'نرسل لك نتيجتك، وأخبار الأكاديمية على نفس الإيميل.',
    button: f ? 'أرسلي نتيجتي' : 'أرسل نتيجتي',
    sending: 'نرسلها…',
    sent: ['أرسلنا نتيجتك إلى ', f ? '. إذا ما لقيتيها، شوفي البريد غير المرغوب.' : '. إذا ما لقيتها، شوف البريد غير المرغوب.'], // the address goes between
    invalid: f ? 'تأكدي من الإيميل وحاولي مرة ثانية.' : 'تأكد من الإيميل وحاول مرة ثانية.',
    failed: `ما قدرنا نرسلها الحين. نتيجتك محفوظة هنا، ${f ? 'حاولي' : 'حاول'} بعد شوي.`,
    limit: f ? 'وصلنا حد الإرسال لليوم. شوفي بريدك، أو حاولي بكرة.' : 'وصلنا حد الإرسال لليوم. شوف بريدك، أو حاول بكرة.',
    stopped: `هذا الإيميل موقّف رسائلنا، فما نقدر نرسل له. ${f ? 'اكتبي' : 'اكتب'} إيميل ثاني.`,
  };
}

/** The exact words a person agreed to, as stored with their address. */
export const consentText = (gender, news) => { const c = emailCopy(gender); return `${c.label} ${news ? c.noteNews : c.note} [${c.button}]`; };
export const newsText = (gender) => emailCopy(gender).news;
