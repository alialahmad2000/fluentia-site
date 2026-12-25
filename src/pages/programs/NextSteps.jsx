/** What happens after paying for a self-study program: under the pay button (all of it) and on the welcome page (what is left). */
const STEPS = [
  ['الاسم والإيميل', 'خطوة وحدة بعد الدفع، وعلى الإيميل ينفتح الحساب.'],
  ['فتح البرنامج', 'من المتصفح مباشرة، في الجوال أو الكمبيوتر.'],
  ['تاريخ الاختبار والهدف', 'ومعها ساعات الأسبوع. تقدر تغيّرها بعدين.'],
  ['first', 'منه تطلع الخطة، وفيها مهمة كل يوم.'],
];
// the first test is called what the program itself calls it
const FIRST = { ielts: 'الاختبار التشخيصي' };

export default function NextSteps({ program, from = 0, title = 'وش يصير بعد الدفع؟' }) {
  return (
    <section className="pn" aria-label={title}>
      <h2 className="pn-h">{title}</h2>
      <ol className="pn-l">{STEPS.slice(from).map(([t, d]) => <li key={t}><b>{t === 'first' ? FIRST[program] || 'تحديد المستوى' : t}</b><span>{d}</span></li>)}</ol>
    </section>
  );
}
