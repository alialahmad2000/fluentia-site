/**
 * «إنجليزي العمل» (spec Part E): the ten employee pages link to each other. One list, read by the static guide
 * generator (scripts/build-guide.mjs) and by the React pages (/work-english and the CV article).
 * A page shows the nine others; what its own related list already links is not repeated in the small list.
 */
export const WORK_LINKS_HEAD = "إنجليزي العمل";

export const WORK_LINKS = [
  ["/business", "للشركات: تدريب الموظفين"],
  ["/guide/english-for-employees", "دورة إنجليزي للموظفين"],
  ["/work-english", "مصطلحات المجالات"],
  ["/emails", "نماذج إيميلات العمل"],
  ["/guide/english-work-emails", "كتابة إيميلات العمل"],
  ["/guide/english-for-job-interviews", "أسئلة مقابلة العمل"],
  ["/guide/self-introduction-interview", "عرّف عن نفسك في المقابلة"],
  ["/articles/سيرة-ذاتية-بالانجليزي", "السيرة الذاتية بالإنجليزي"],
  ["/guide/english-meetings-calls", "الاجتماعات والمكالمات"],
  ["/guide/workplace-english-phrases", "جمل إنجليزية للعمل"],
];

/** null when `path` is not one of the ten; else the [href, label] pairs still to be listed on it. */
export function workLinksFor(path, linked = []) {
  if (!WORK_LINKS.some(([href]) => href === path)) return null;
  return WORK_LINKS.filter(([href]) => href !== path && !linked.includes(href));
}
