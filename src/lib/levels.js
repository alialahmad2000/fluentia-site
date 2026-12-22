// The one set of level names shown anywhere on the site (Round 2 D, N7, 2026-12-22).
// Mirrors src/lib/levels.js in fluentia-lms: change both together, with the DB rows.
// Levels are 0..5 (L0..L5); the number, code and CEFR never change, only what people read.
// Track names (تأسيس / تطوير) are not level names. Plain ESM: node scripts import it too.

export const LEVELS = [
  { n: 0, code: 'L0', cefr: 'Pre-A1', ar: 'التمهيدي', en: 'Foundation',
    canAr: 'يتعرّف على أساسيات الإنجليزي: الحروف والكلمات والعبارات اليومية البسيطة.',
    canEn: 'Recognises the basics of English: letters, words and simple everyday phrases.' },
  { n: 1, code: 'L1', cefr: 'A1', ar: 'المبتدئ', en: 'Beginner',
    canAr: 'يعرّف بنفسه ويسأل ويجاوب عن معلومات واحتياجات يومية بسيطة.',
    canEn: 'Introduces themselves and asks and answers about simple everyday information and needs.' },
  { n: 2, code: 'L2', cefr: 'A2', ar: 'الأساسي', en: 'Elementary',
    canAr: 'يتعامل مع المواقف اليومية المعتادة ويتكلم عن شغله وروتينه بجمل بسيطة.',
    canEn: 'Handles familiar everyday situations and talks about their work and routine in simple sentences.' },
  { n: 3, code: 'L3', cefr: 'B1', ar: 'المتوسط', en: 'Intermediate',
    canAr: 'يتصرّف في أغلب مواقف الشغل والسفر المعتادة ويشرح أفكاره وتجاربه.',
    canEn: 'Manages most common work and travel situations and explains their ideas and experiences.' },
  { n: 4, code: 'L4', cefr: 'B2', ar: 'فوق المتوسط', en: 'Upper-Intermediate',
    canAr: 'يناقش مواضيع متنوعة ويوضح وجهة نظره بمرونة في الاجتماعات والدراسة.',
    canEn: 'Discusses a range of topics and explains their point of view with flexibility in meetings and studies.' },
  { n: 5, code: 'L5', cefr: 'C1', ar: 'المتقدم', en: 'Advanced',
    canAr: 'يستخدم الإنجليزي بدقة ومرونة في المواقف المهنية والأكاديمية المعقدة.',
    canEn: 'Uses English accurately and flexibly in complex professional and academic situations.' },
]

/** Accepts 0..5, 'B1', 'pre_a1' or 'L3'. Null for anything else. */
export function levelOf(value) {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'number') return LEVELS[value] || null
  const v = String(value).trim()
  if (/^L?\d$/i.test(v)) return LEVELS[Number(v.replace(/^L/i, ''))] || null
  const c = v.toLowerCase().replace(/[^a-z0-9]/g, '')
  return LEVELS.find((l) => l.cefr.toLowerCase().replace(/[^a-z0-9]/g, '') === c) || null
}

export const levelName = (value, lang = 'ar') => levelOf(value)?.[lang === 'en' ? 'en' : 'ar'] ?? ''

/** «المتوسط · B1» */
export function levelLabel(value, lang = 'ar') {
  const l = levelOf(value)
  return l ? `${levelName(l.n, lang)} · ${l.cefr}` : ''
}

/** «المتوسط (B1)», for running text. */
export function levelInline(value, lang = 'ar') {
  const l = levelOf(value)
  return l ? `${levelName(l.n, lang)} (${l.cefr})` : ''
}

/** «مستواك: المتوسط (B1)», the level-test result line. */
export function levelResult(value) {
  const l = levelOf(value)
  return l ? `مستواك: ${l.ar} (${l.cefr})` : ''
}

export const levelCanDo = (value, lang = 'ar') => levelOf(value)?.[lang === 'en' ? 'canEn' : 'canAr'] ?? ''

export const CEFR_NOTE = 'متوافق مع مستويات CEFR'
