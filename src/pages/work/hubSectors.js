/* /work-english groups its fields by career sector (N12b): where someone in that line of work would look, not by
 * university faculty. `short` is the field's name on the sector tiles at the top. A field that is in no sector still
 * shows, under «مجالات أخرى», so a new data file can never vanish from the hub. */
import { WORK_PAGES } from "../../content/workEnglish";

const SECTORS = [
  {
    id: "health",
    title: "القطاع الصحي",
    desc: "للعمل في المستشفيات والعيادات والصيدليات والمختبرات.",
    fields: { medical: "الطب", nursing: "التمريض", pharmacy: "الصيدلة", "medical-lab": "المختبرات" },
  },
  {
    id: "business",
    title: "المال والأعمال",
    desc: "للمحاسبة والبنوك والتسويق: قيود وحسابات وعملاء وحملات.",
    fields: { accounting: "المحاسبة", banking: "البنوك", marketing: "التسويق" },
  },
  {
    id: "tech",
    title: "الهندسة والتقنية",
    desc: "لمواقع المشاريع وفرق التقنية: مخططات وفحص وأعطال وشبكات.",
    fields: { engineering: "الهندسة", it: "تقنية المعلومات" },
  },
  {
    id: "admin",
    title: "الإدارة والقانون",
    desc: "للموارد البشرية والشؤون القانونية: توظيف وعقود وسياسات وامتثال.",
    fields: { hr: "الموارد البشرية", legal: "القانون" },
  },
];

const placed = new Set(SECTORS.flatMap((s) => Object.keys(s.fields)));
const rest = WORK_PAGES.filter((p) => !placed.has(p.slug));
const all = rest.length
  ? [...SECTORS, { id: "other", title: "مجالات أخرى", desc: "", fields: Object.fromEntries(rest.map((p) => [p.slug, p.field])) }]
  : SECTORS;

export const HUB_SECTORS = all.map((s) => ({
  ...s,
  anchor: `sector-${s.id}`,
  pages: Object.keys(s.fields).map((slug) => WORK_PAGES.find((p) => p.slug === slug)).filter(Boolean),
  names: Object.values(s.fields),
}));

export const fieldsCount = (n) => (n === 1 ? "مجال واحد" : n === 2 ? "مجالان" : n <= 10 ? `${n} مجالات` : `${n} مجالاً`);
