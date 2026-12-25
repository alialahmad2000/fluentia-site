/** What happens after paying for a self-study program: under the pay button (all of it) and on the welcome page (what is left). */
const STEPS = [
  ['الاسم والإيميل', 'خطوة وحدة بعد الدفع، وعلى الإيميل ينفتح الحساب.'],
  ['فتح البرنامج', 'من المتصفح مباشرة، في الجوال أو الكمبيوتر.'],
  ['تاريخ الاختبار والهدف', 'ومعها ساعات الأسبوع. تقدر تغيّرها بعدين.'],
  ['تحديد المستوى', 'منه تطلع الخطة، وفيها مهمة كل يوم.'],
];

export default function NextSteps({ from = 0, title = 'وش يصير بعد الدفع؟' }) {
  return (
    <section className="pn" aria-label={title}>
      <h2 className="pn-h">{title}</h2>
      <ol className="pn-l">{STEPS.slice(from).map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ol>
    </section>
  );
}
