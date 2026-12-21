import { LightPage, Section, Button, Crumbs } from '../../inner-light'
import Seo from '../../components/Seo'
import './partners.css'
import '../sprint/sprint.css'

export default function PartnersTerms() {
  return (
    <LightPage path="/partners/terms" chunk="PartnersTerms" className="pt sx">
      <Seo path="/partners/terms" />
      <Section tight className="sx-hero" labelledby="pt-terms-h">
        <Crumbs items={[{ href: '/', label: 'الرئيسية' }, { href: '/partners', label: 'برنامج الشركاء' }, { label: 'الشروط والأحكام' }]} />
        <h1 className="il-h1" id="pt-terms-h">شروط وأحكام برنامج شركاء طلاقة</h1>
        <p className="il-lead">آخر تحديث: أبريل 2026</p>
      </Section>
      <Section tight width="read" className="sx-sec">
        <div className="il-prose pt-terms">
      <Block title="1. التعريف بالبرنامج">
        برنامج شركاء طلاقة ("البرنامج") هو برنامج تسويق بالعمولة تديره أكاديمية طلاقة لتعليم اللغة الإنجليزية ("الأكاديمية"). يتيح البرنامج للأفراد المعتمدين ("الشريك") كسب عمولة عن كل طالب ينضم للأكاديمية عبر رابط الإحالة الخاص بالشريك.
      </Block>

      <Block title="2. العمولة">
        <ul>
          <li>العمولة ثابتة: <strong>100 ريال سعودي</strong> عن كل طالب مؤكد (enrollment واحد = عمولة واحدة).</li>
          <li>لا توجد نسبة مئوية ولا تتغير العمولة حسب الباقة.</li>
          <li>العمولة لمرة واحدة فقط لكل طالب — لا توجد عمولات متكررة.</li>
        </ul>
      </Block>

      <Block title="3. متى تُستحق العمولة؟">
        <ul>
          <li>تُستحق العمولة فقط بعد أن يُسدد الطالب أول دفعة مالية — التسجيل وحده لا يكفي.</li>
          <li>تمر العمولة بفترة حماية مدتها <strong>14 يوماً</strong> من تاريخ أول دفعة.</li>
          <li>بعد انتهاء فترة الحماية، تصبح العمولة مؤكدة وجاهزة للصرف.</li>
        </ul>
      </Block>

      <Block title="4. الدفع">
        <ul>
          <li>يتم الدفع شهرياً في <strong>اليوم الخامس</strong> من كل شهر ميلادي عن عمولات الشهر السابق المؤكدة.</li>
          <li>الحد الأدنى للصرف: <strong>200 ريال</strong>. إذا كان الرصيد أقل، يُرحّل للشهر التالي.</li>
          <li>طرق الدفع المتاحة: تحويل بنكي (IBAN) أو STC Pay.</li>
          <li>العملة: ريال سعودي (SAR) فقط.</li>
        </ul>
      </Block>

      <Block title="5. تتبع الإحالات (Attribution)">
        <ul>
          <li>يُمنح كل شريك رابط إحالة فريد بالصيغة: <code>fluentia.academy/?ref=CODE</code></li>
          <li>مدة تتبع الرابط (Cookie): <strong>30 يوماً</strong> من آخر نقرة.</li>
          <li>في حال تعدد المسوّقين: يُحتسب التسجيل <strong>للنقرة الأولى</strong> (First-click attribution).</li>
        </ul>
      </Block>

      <Block title="6. الممارسات المحظورة">
        <ul>
          <li><strong>ممنوع</strong> المزايدة على الكلمات المفتاحية "Fluentia" أو "طلاقة" أو "فلوينشا" في Google Ads أو TikTok Ads أو أي منصة إعلانية (حماية العلامة التجارية).</li>
          <li><strong>ممنوع</strong> إرسال رسائل مزعجة (Spam) عبر الإيميل أو الواتساب أو أي قناة.</li>
          <li><strong>ممنوع</strong> استخدام قوائم بريد إلكتروني مشتراة.</li>
          <li><strong>ممنوع</strong> نشر ادعاءات مضللة أو وعود كاذبة عن الأكاديمية.</li>
          <li><strong>ممنوع</strong> إحالة نفسك أو أفراد عائلتك المباشرين (الدرجة الأولى).</li>
          <li><strong>ممنوع</strong> أن يكون الشريك طالباً نشطاً في الأكاديمية في نفس الوقت (تعارض مصالح).</li>
        </ul>
      </Block>

      <Block title="7. الإنهاء والإيقاف">
        <ul>
          <li>يحق للأكاديمية إيقاف أو إنهاء عضوية أي شريك يخالف هذه الشروط دون إنذار مسبق.</li>
          <li>في حال الإنهاء، تُصرف العمولات المؤكدة غير المدفوعة فقط.</li>
          <li>العمولات المعلقة (في فترة الحماية) تُلغى عند الإنهاء.</li>
        </ul>
      </Block>

      <Block title="8. التسجيل اليدوي">
        إذا تم تسجيل طالب يدوياً (خارج النظام الإلكتروني)، لا تُحتسب العمولة إلا إذا ثبت أن رابط الإحالة كان المصدر الفعلي للتواصل.
      </Block>

      <Block title="9. الخصوصية">
        يلتزم الشريك بعدم مشاركة أي بيانات شخصية للطلاب أو المتقدمين تصل إليه عبر البرنامج. أي انتهاك للخصوصية يُعد سبباً للإنهاء الفوري.
      </Block>

      <Block title="10. التعديلات">
        يحق للأكاديمية تعديل هذه الشروط في أي وقت مع إشعار الشركاء عبر البريد الإلكتروني قبل 30 يوماً من سريان التعديلات.
      </Block>

      <Block title="11. القانون الحاكم">
        تخضع هذه الشروط لأنظمة وقوانين المملكة العربية السعودية. أي نزاع يُحل ودياً أولاً، وفي حال تعذر ذلك يُحال إلى الجهات القضائية المختصة في المملكة.
      </Block>
        </div>
        <p className="sx-actions"><Button href="/partners#apply">قدّم طلبك الآن</Button></p>
      </Section>
    </LightPage>
  )
}

function Block({ title, children }) {
  return (
    <>
      <h2>{title}</h2>
      {typeof children === 'string' ? <p>{children}</p> : children}
    </>
  )
}
