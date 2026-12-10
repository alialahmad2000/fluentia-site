/**
 * The one small-print line under every pay button (Ali 2026-12-10, Phase H). No consent checkbox anywhere: paying is the agreement.
 * monthly → adds the renewal sentence (the card is saved for the monthly renewal, server side). One-off items (full_fluency, the paid
 * meeting) leave it out and never save a card. Styles: .pay-terms in pages/apply/apply.css (every pay page imports it).
 */
const LINK = { target: '_blank', rel: 'noopener noreferrer' };

export default function PayTerms({ monthly = false, className = '' }) {
  return (
    <p className={`pay-terms${className ? ` ${className}` : ''}`} data-testid="pay-terms">
      إتمام الدفع يعني موافقتك على <a href="/terms" {...LINK}>الشروط</a> و<a href="/subscription-policy" {...LINK}>سياسة الاشتراك</a> و<a href="/privacy" {...LINK}>سياسة الخصوصية</a>، والمبالغ المدفوعة غير قابلة للاسترداد{monthly ? '، ويتجدد الاشتراك تلقائياً كل شهر بنفس المبلغ.' : '.'}
    </p>
  );
}
