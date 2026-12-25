/* ============================================================================
 * The next step after the level test (funnel C3, 2026-12-24).
 *
 *   recommend({ goal, lvl, age, gender, skills, confidence, paid, offer })
 *     → { rule, main, reason, alternative }
 *
 * Pure: same input, same output, no browser and no React, so the result email
 * (C4) can print the same words. The table and every text are section 4 and 5
 * of the funnel plan; the first rule that matches wins.
 *
 *   main         { id, heading, button, via, href } or, for «سجّل اهتمامك», { …, register: { pkg, goal } }
 *   reason       one or two sentences, right for this person
 *   note         the guardian line, under 12 only
 *   alternative  { id, lead, link, via, href | register } or null
 *
 * No price here, ever: the packages page has them.
 * Two reasons use the customers' own words (fluentia-lms docs/sales/customer-voice-2026-12/WORDS.md):
 * people write «أتكلم» and almost never «نقاط الضعف».
 * ========================================================================== */
import { fetchPrograms } from '../../lib/programFacts.js';

const SRC = 'src=level_test';
const LINKS = {
  asas: `/prices?${SRC}#rp-asas`,
  tamayuz: `/prices?${SRC}#rp-tamayuz`,
  intensive: `/prices?${SRC}#rp-intensive`,
  private: `/private?${SRC}`,
  compare: `/prices?${SRC}`,
  step_guide: '/guide/step',
};

/**
 * The page of each self-study program, by goal. EMPTY ON PURPOSE: today /ielts and /step are redirects to the guides.
 * → The programs job, phase W2, adds a line here on the day its page goes live: `step: '/step'`, `ielts: '/ielts'`.
 *   Nothing else is needed: the sale switch is read at run time below. recommend.test.mjs fails if a page is live and
 *   missing here, or listed here and still a redirect.
 */
export const PROGRAM_PAGES = { step: '/step', ielts: '/ielts' };

/** The program for this goal, only when its page is live AND its sale is on. Anything else, a failed read included → null. */
export async function programOffer(goal, { pages = PROGRAM_PAGES, read = fetchPrograms } = {}) {
  const page = Object.hasOwn(pages, goal) ? pages[goal] : null;
  if (!page) return null;
  try {
    const p = (await read()).find((x) => x.key === goal && x.state === 'on');
    return p ? { key: p.key, title: p.title, href: `${page}?${SRC}` } : null;
  } catch { return null; }
}

const PACKAGE = {
  asas: { name: 'أساس', button: ['شوف باقة أساس', 'شوفي باقة أساس'] },
  tamayuz: { name: 'تميّز', button: ['شوف باقة تميّز', 'شوفي باقة تميّز'] },
  private: { name: 'التدريب الفردي', button: ['شوف التدريب الفردي', 'شوفي التدريب الفردي'] },
  intensive: { name: 'التدريب الفردي المكثّف', button: ['شوف التدريب المكثّف', 'شوفي التدريب المكثّف'] },
};
const REGISTER = ['سجّل اهتمامك', 'سجّلي اهتمامك'];

/** [the question, the link], each for a man and a woman. */
const ALT = {
  asas: [['تبي القروب بدون حصص فردية؟', 'تبين القروب بدون حصص فردية؟'], ['شوف أساس', 'شوفي أساس']],
  tamayuz: [['تبي مع القروب حصة فردية كل أسبوع؟', 'تبين مع القروب حصة فردية كل أسبوع؟'], ['شوف تميّز', 'شوفي تميّز']],
  private_start: [['تفضّل مدرب خاص؟', 'تفضّلين مدرب خاص؟'], ['شوف التدريب الفردي', 'شوفي التدريب الفردي']],
  private_less: [['تبي عدد حصص أقل؟', 'تبين عدد حصص أقل؟'], ['شوف التدريب الفردي', 'شوفي التدريب الفردي']],
  intensive: [['تبي تتكلم إنجليزي تقريباً كل يوم؟', 'تبين تتكلمين إنجليزي تقريباً كل يوم؟'], ['شوف التدريب المكثّف', 'شوفي التدريب المكثّف']],
  ielts_program: [['تفضّل تذاكر لحالك؟', 'تفضّلين تذاكرين لحالك؟'], ['شوف برنامج IELTS الذاتي', 'شوفي برنامج IELTS الذاتي']],
  register: [['عندك سؤال قبل ما تقرر؟', 'عندك سؤال قبل ما تقررين؟'], REGISTER],
  compare: [['تبي تشوف الكل؟', 'تبين تشوفين الكل؟'], ['قارن بين الباقات', 'قارني بين الباقات']],
  step_guide: [['تبي تعرف عن اختبار STEP؟', 'تبين تعرفين عن اختبار STEP؟'], ['اقرأ دليل STEP', 'اقرئي دليل STEP']],
};
const ALT_LINK = { private_start: LINKS.private, private_less: LINKS.private };

const GROUP = ['8 حصص في الشهر مع قروب صغير', 'تبني أساسك خطوة خطوة.', 'تبنين أساسك خطوة خطوة.'];
const GUARDIAN = ['شوف التفاصيل مع ولي أمرك قبل الاشتراك.', 'شوفي التفاصيل مع ولي أمرك قبل الاشتراك.'];

/** The register form knows five goals; the test knows six. */
const REGISTER_GOAL = { work: 'work', ielts: 'ielts', step: 'step' };

export function recommend({ goal = '', lvl = 0, age = null, gender = '', skills = [], confidence = '', paid = false, offer = null } = {}) {
  const w = gender === 'female' ? 1 : 0;
  const years = Number(age);
  const under18 = years > 0 && years < 18; // which package fits
  const child = years > 0 && years < 12; // only a child needs the guardian (Ali)
  const exam = goal === 'ielts' || goal === 'step';
  const program = offer && offer.key === goal ? offer : null;

  const registerCtx = (pkg) => ({ pkg, goal: REGISTER_GOAL[goal] || 'conversation' });
  const out = (rule, main, reason, altId) => {
    const pkgForRegister = rule === '3' ? 'ielts' : 'unsure';
    const alt = altId ? { id: altId, lead: ALT[altId][0][w], link: ALT[altId][1][w], via: `${main.via}_alt` } : null;
    if (alt) {
      if (altId === 'register') alt.register = registerCtx(pkgForRegister);
      else alt.href = altId === 'ielts_program' ? program.href : ALT_LINK[altId] || LINKS[altId];
    }
    return { rule, main, reason, note: main && child ? GUARDIAN[w] : '', alternative: alt };
  };
  const pack = (id) => ({ id, heading: `الأنسب لك: ${PACKAGE[id].name}`, button: PACKAGE[id].button[w], via: `rec_${id}`, href: LINKS[id] });
  const register = (heading) => ({ id: 'register', heading, button: REGISTER[w], via: 'rec_register', register: registerCtx('unsure') });

  // 0. Already a student: nothing to sell.
  if (paid) return { rule: '0', main: null, reason: '', note: '', alternative: null };

  // 1. Under 18: an exam goes to a person and everything else to the simplest package.
  if (under18 && exam) return out('1a', register(child ? 'نرتّبها معك ومع ولي أمرك' : 'نرتّبها معك'), `${REGISTER[w]} ونتواصل ${child ? 'معكم' : 'معك'} ونوضّح طريقة التحضير لاختبارك.`, 'compare');
  if (under18) return out('1b', pack('asas'), `${GROUP[0]}، بحد أقصى 7 طلاب، ${GROUP[1 + w]}`, 'register');

  // 2. STEP: its own program, never a monthly package.
  if (goal === 'step') {
    if (program) return out('2', { id: 'step', heading: `الأنسب لك: ${program.title}`, button: ['شوف برنامج STEP', 'شوفي برنامج STEP'][w], via: 'rec_step', href: program.href }, 'هدفك STEP، وهذا البرنامج مخصّص له.', 'register');
    return out('2', register('التحضير لاختبار STEP'), `دورة STEP عندنا مستقلة عن الباقات الشهرية. ${REGISTER[w]} ونتواصل معك بتفاصيلها.`, 'step_guide');
  }

  // 3. IELTS lives inside private training.
  if (goal === 'ielts') {
    return out('3', pack('private'), lvl >= 3 ? 'هدفك IELTS، وتحضيره داخل الباقة مع مدرب خاص.' : 'نقوّي أساسك أول، ثم تحضير IELTS داخل نفس الباقة مع مدرب خاص.', program ? 'ielts_program' : 'register');
  }

  // 4. No goal: we do not guess.
  if (!goal) return out('4', register(['نساعدك تختار', 'نساعدك تختارين'][w]), `${confidence === 'low' ? '' : 'طلع مستواك، و'}باقي نعرف هدفك. ${REGISTER[w]} ونتواصل معك ونرشّح لك الأنسب.`, 'compare');

  // 5. From the very start.
  if (lvl <= 0) return out('5', pack('asas'), 'بدايتك من الأساسيات، وأساس يمشي معك فيها خطوة خطوة.', 'private_start');

  // 6. Work.
  if (goal === 'work') {
    if (lvl === 1) return out('6a', pack('intensive'), `هدفك الشغل، وهنا ${w ? 'تاخذين' : 'تاخذ'} تمرين أكثر: 12 حصة فردية و8 جلسات ممارسة في الشهر، بمنهج مبني على مجالك.`, 'private_less');
    return out('6b', pack('private'), 'هدفك الشغل، والمنهج هنا مبني عليه، مع تدريب على الاجتماعات والعروض والمقابلات.', 'intensive');
  }

  // 7. High levels: we have no group we could promise there.
  if (lvl >= 4) return out('7', pack('private'), `${lvl >= 5 ? 'مستواك متقدم' : 'مستواك فوق المتوسط'}، واللي باقي يختلف من شخص لشخص. عشان كذا المنهج هنا مخصّص على هدفك.`, 'register');

  // 8. «التواصل» is really the lowest one (the sentence says so), not only marked weak.
  if (useIsLowest(skills)) return out('8', pack('tamayuz'), `«التواصل» طلع أقل من باقي مهاراتك. تميّز يعطيك القروب، ومعه حصة فردية كل أسبوع ${w ? 'تتكلمين' : 'تتكلم'} فيها أكثر.`, 'asas');

  // 9. Everyone else.
  const speak = goal === 'confidence' ? `هدفك ${w ? 'تتكلمين' : 'تتكلم'} بثقة. ` : '';
  return out('9', pack('asas'), `${speak}${GROUP[0]} على مستواك، ${GROUP[1 + w]}`, 'tamayuz');
}

function useIsLowest(skills) {
  const list = Array.isArray(skills) ? skills : [];
  const use = list.find((s) => s.skill === 'use');
  return !!use && use.verdict === 'weak' && list.every((s) => s === use || s.rel > use.rel);
}

/* ─── Two real mistakes ──────────────────────────────────────────────────── */

/**
 * Two wrong answers from this test, the ones closest to the person's own level first, from two different skills when
 * possible. A question that needs its text or its recording to make sense comes last, and one whose question was cut
 * for storage never shows. `notes` is rationales.v2.json (question id → the bank's own short explanation).
 */
export function pickMistakes(trail, lvl, notes, n = 2) {
  const needsMore = (a) => a.skill === 'reading' || a.skill === 'listening';
  const far = (a) => (a.lvl <= lvl ? lvl - a.lvl : a.lvl - lvl + 0.5); // at the same distance, the easier one says more
  const seen = new Set();
  const wrong = (Array.isArray(trail) ? trail : [])
    .filter((a) => a && !a.correct && a.chosen && a.correct_text && a.stem && a.stem.length < 380 && notes[a.id] && !seen.has(a.id) && seen.add(a.id))
    .map((a, i) => ({ a, i }))
    .sort((x, y) => needsMore(x.a) - needsMore(y.a) || far(x.a) - far(y.a) || x.i - y.i)
    .map((x) => x.a);
  const picked = wrong.slice(0, 1);
  while (picked.length < n && picked.length < wrong.length) {
    const rest = wrong.filter((a) => !picked.includes(a));
    picked.push(rest.find((a) => !needsMore(a) && !picked.some((p) => p.skill === a.skill)) || rest[0]);
  }
  return picked.map((a) => ({ id: a.id, skill: a.skill, stem: a.stem, chosen: a.chosen, correct: a.correct_text, why: notes[a.id] }));
}
