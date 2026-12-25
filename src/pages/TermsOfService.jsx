import React from 'react';
import Seo from "../components/Seo";
// inner-light P9: same text, headings, ids and links as before; only the frame and the styling changed.
import { LegalPage, Dates, LegalIdentity, EnglishVersion } from '../inner-light/legal';
import { LEGAL, LEGAL_DATES } from '../content/legal';

const H2 = (props) => <h2 {...props} />;
const P = (props) => <p {...props} />;
const Ul = (props) => <ul {...props} />;
const A = (props) => <a {...props} />;

export default function TermsOfService() {
  const effective = LEGAL_DATES.termsEffective;
  const updated = LEGAL_DATES.termsUpdated;
  return (
    <LegalPage path="/terms" chunk="TermsOfService" title="الشروط والأحكام" dates={<Dates effective={effective} updated={updated} />}>
      <Seo path="/terms" />

      <P>
        تُقدَّم خدمات {LEGAL.brandAr} ({LEGAL.brandEn}) من {LEGAL.nameAr} ({LEGAL.nameEn})، {LEGAL.crLabelAr}{' '}
        <span dir="ltr">{LEGAL.cr}</span>، {LEGAL.addressAr}. بيانات المنشأة كاملة في{' '}
        <A href="#legal-identity">آخر الصفحة</A>.
      </P>

      <H2>1. قبول الشروط</H2>
      <P>
        باشتراكك في أكاديمية طلاقة أو استخدامك لأيٍّ من خدماتها، فإنك توافق على الالتزام بهذه
        الشروط والأحكام. إذا لم توافق، يرجى عدم استخدام الخدمة.
      </P>

      <H2>2. وصف الخدمة</H2>
      <P>
        تقدّم الأكاديمية دورات إنجليزي أونلاين عبر كلاسات جماعية مصغّرة (بحد أقصى 7 طلاب لكل مجموعة)
        و/أو حصص فردية، وعدد الحصص الشهرية حسب الباقة المختارة كما هو موضّح في صفحة الأسعار. تُعقد الحصص عبر Google Meet
        في مواعيد محددة مسبقاً، وتشمل الخدمة: المنهج التعليمي، المواد المطبوعة والرقمية، المتابعة
        اليومية مع المدرب، والوصول إلى منصة Fluentia LMS.
      </P>

      <H2>3. التسجيل والحساب</H2>
      <Ul>
        <li>يجب تقديم معلومات صحيحة ومكتملة عند التسجيل.</li>
        <li>أنت مسؤول عن الحفاظ على سرية بيانات حسابك.</li>
        <li>من عمره أقل من 12 سنة يسجّله وليّ أمره.</li>
        <li>
          من عمره من 12 إلى 17 سنة يسجّل بنفسه بموافقة وليّ أمره، ويؤكد هذه الموافقة عند التسجيل. لا نطلب منه اسم وليّ
          الأمر ولا رقمه.
        </li>
        <li>من عمره 18 سنة فأكثر يسجّل بنفسه.</li>
      </Ul>

      <H2>4. الدفع والاشتراكات</H2>
      <Ul>
        <li>
          <strong>الاشتراك شهري ويُدفع مقدماً</strong>، ويبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه.
          بعض الباقات تُدفع دفعة وحدة لمدة محددة تذكرها صفحة الدفع.
        </li>
        <li>الأسعار معلنة بالريال السعودي (SAR) وشاملة لكل ما يخص الباقة المختارة.</li>
        <li>
          <strong>التجديد التلقائي:</strong> الاشتراك الشهري يتجدد تلقائياً كل شهر بنفس المبلغ، على البطاقة اللي دفعت
          فيها وتُحفظ بأمان لدى مُيسر، حتى تلغي التجديد. إتمام الدفع يعني موافقتك على ذلك.
        </li>
        <li>
          <strong>الاسترداد:</strong> المبالغ المدفوعة غير قابلة للاسترداد، إلا في الحالتين المذكورتين في سياسة الاشتراك
          (الخصم المكرر أو الخاطئ، والإنهاء الإداري).
        </li>
        <li>
          <strong>معالجة المدفوعات:</strong> تتم عبر بوابة الدفع {LEGAL.processorAr}، بمدى و Visa و Mastercard و Apple Pay.
          لا نخزّن بيانات بطاقتك لدينا.
        </li>
        <li>
          <strong>لا يوجد التزام طويل الأمد</strong> — تقدر تلغي التجديد بأي وقت من صفحة «الاشتراك والدفع» في حسابك، ويستمر
          وصولك لين نهاية الفترة المدفوعة.
        </li>
        <li>
          <strong>تغيير الباقة:</strong> الترقية أو التخفيض يسري من تاريخ التجديد القادم. لا يُعدَّل السعر في منتصف الشهر.
        </li>
      </Ul>
      <P>
        تفاصيل التجديد، وفشل الدفع، والإلغاء، والاسترداد في{' '}
        <A href="/subscription-policy">سياسة الاشتراك والإلغاء والاسترداد</A>.
      </P>

      <H2>5. سلوك الطالب</H2>
      <Ul>
        <li>احترام المدرب والزملاء في جميع الأوقات.</li>
        <li>الحضور في الوقت المحدد — الحصة لا تُعاد بسبب تأخرك.</li>
        <li>عدم تسجيل أو نشر محتوى الكلاسات.</li>
        <li>عدم مشاركة بيانات حسابك مع الآخرين.</li>
      </Ul>
      <P>يحق للأكاديمية إنهاء اشتراك أي طالب يُخلّ بهذه السلوكيات.</P>

      <H2>6. الملكية الفكرية</H2>
      <P>
        جميع المناهج والمواد والتسجيلات والفيديوهات والصوتيات المُقدّمة عبر الأكاديمية هي ملكية
        حصرية لأكاديمية طلاقة. لا يحق لك نسخها، إعادة توزيعها، أو نشرها علناً. الاستخدام مقصور على
        تعلّمك الشخصي.
      </P>

      <H2>7. إنهاء الخدمة</H2>
      <P>
        يحق للأكاديمية إنهاء أو تعليق اشتراك أي طالب في الحالات التالية: (أ) الإخلال بهذه الشروط،
        (ب) سلوك مسيء تجاه المدرب أو الزملاء، (ج) محاولة التلاعب في الدفع أو التسجيل. يُعاد المبلغ
        النسبي عن الفترة غير المستخدمة في حالات الإنهاء الإداري فقط.
      </P>
      <P>
        أما إلغاؤك أنت للاشتراك فتنظّمه <A href="/subscription-policy">سياسة الاشتراك والإلغاء والاسترداد</A>.
      </P>

      <H2>8. التنصل من الضمانات</H2>
      <P>
        نبذل قصارى جهدنا لتحقيق أفضل النتائج التعليمية لك، لكنّنا لا نضمن تحقيق مستوى معيّن أو
        درجة IELTS محددة. النتيجة تعتمد على التزامك، تطبيقك، وممارستك الشخصية.
      </P>

      <H2>9. تحديد المسؤولية</H2>
      <P>
        إلى الحد الأقصى الذي يسمح به القانون، لا تتحمل الأكاديمية أي مسؤولية عن أضرار غير مباشرة أو
        تبعية. مسؤوليتنا الكلية في أي حال من الأحوال لا تتجاوز قيمة الاشتراك المدفوع للشهر الحالي.
      </P>

      <H2>10. القانون الحاكم والاختصاص القضائي</H2>
      <P>
        تخضع هذه الشروط لأنظمة المملكة العربية السعودية، وأي نزاع ينشأ عنها يُحال إلى المحاكم
        المختصة في المملكة العربية السعودية.
      </P>

      <H2>11. التواصل</H2>
      <P>
        لأي استفسار بخصوص هذه الشروط:{' '}
        <a href={`mailto:${LEGAL.email}`}>
          {LEGAL.email}
        </a>{' '}
        ·{' '}
        <a href={`tel:${LEGAL.phone}`}>
          اتصال: <bdi dir="ltr">{LEGAL.phoneDisplay}</bdi>
        </a>
        . وللشكاوى والمقترحات: <A href="/complaints">سياسة الشكاوى والمقترحات</A>.
      </P>


      <H2 id="apps">12. تطبيقات طلاقة</H2>
      <P>
        تتيح الأكاديمية تطبيقات أصلية لأجهزة ماك وآيفون وآيباد إلى جانب منصّة الويب، وكلها واجهات للحساب نفسه وتخضع
        لهذه الشروط ولسياسة الخصوصية. التطبيقات لا تبيع شيئًا ولا تتضمن أي عملية دفع؛ الاشتراك وتجديده يُداران خارجها. يمكنك حذف حسابك من إعدادات التطبيق في أي وقت (انظر سياسة الخصوصية، المادة 14)، وقد نطلب تحديث
        التطبيق إلى إصدار أدنى مدعوم لمواصلة استخدامه.
      </P>

      <H2>13. بيانات المنشأة</H2>
      <LegalIdentity />

      {/* English section */}
      <EnglishVersion title="Terms & Conditions — Fluentia Academy">
          <p>
            <strong>Effective:</strong> {effective.en} · <strong>Last updated:</strong> {updated.en}
          </p>
          <p>
            Fluentia Academy is operated by {LEGAL.nameEn} ({LEGAL.nameAr}), CR / Unified National No. {LEGAL.cr},{' '}
            {LEGAL.addressEn}.
          </p>
          <p>
            By subscribing to Fluentia Academy you agree to these terms. The service provides online
            English instruction via small-group classes (max 7 students) and/or private sessions,
            totalling 8 training hours per month based on your chosen tier.
          </p>
          <p>
            <strong>Age and registration:</strong> a child under 12 is registered by a guardian. Anyone aged 12 to 17
            registers themselves with their guardian's consent and confirms that consent when registering; we do not ask
            for the guardian's name or phone number. Anyone aged 18 or over registers alone.
          </p>
          <p>
            <strong>Payment:</strong> monthly in advance, in Saudi Riyals (SAR); the subscription month starts on the
            payment date or the agreed start date; some packages are paid once for a fixed period stated on the payment
            page. Monthly subscriptions <strong>renew automatically every month for the same amount</strong> on the card
            you paid with (saved securely with Moyasar), until you cancel; completing the payment means you agree to this.
            <strong> Payments are non-refundable</strong>, except the two cases in the Subscription Policy (duplicate or
            erroneous charges, administrative termination). Payments are processed by {LEGAL.processorEn} (mada, Visa,
            Mastercard, Apple Pay); we do not store card details. No long-term commitment: cancel renewal at any time from
            the «Subscription &amp; payment» page in your account and keep access until the end of the paid period. Renewal, failed payments, cancellation and refunds are set out in
            the <a href="/subscription-policy">Subscription, Cancellation &amp; Refund Policy</a>.
          </p>
          <p>
            <strong>Conduct:</strong> respect trainers and peers, attend on time, do not record or
            share class content, do not share account credentials.
          </p>
          <p>
            <strong>Intellectual property:</strong> all curriculum and materials are proprietary to
            Fluentia Academy and for personal learning use only.
          </p>
          <p>
            <strong>Termination:</strong> we may terminate accounts that violate these terms; the unused portion is then
            refunded pro rata. Voluntary cancellation by you is covered by the Subscription Policy.{' '}
            <strong>No guarantee</strong> of specific IELTS band or CEFR level is made — outcomes
            depend on your commitment and practice.
          </p>
          <p>
            <strong>Liability:</strong> capped at the current month's subscription value.{' '}
            <strong>Governing law:</strong> Saudi Arabia; disputes are heard by the competent courts of the Kingdom
            of Saudi Arabia.
          </p>
          <p>
            <strong>Apps:</strong> the academy offers native apps for Mac, iPhone and iPad alongside the web
            platform; all are front doors to the same account under these terms and the privacy policy. The
            apps sell nothing and contain no payment flow; subscriptions and renewals are handled outside them.
            You can delete your account from the app's Settings at any time (privacy policy, section 14), and
            we may require an update to a minimum supported version to keep using an app.
          </p>
          <p>
            Contact:{' '}
            <a href={`mailto:${LEGAL.email}`}>
              {LEGAL.email}
            </a>{' '}
            · phone <span dir="ltr">{LEGAL.phoneDisplay}</span> · complaints and suggestions:{' '}
            <a href="/complaints">/complaints</a>
          </p>
          <LegalIdentity en />
      </EnglishVersion>
    </LegalPage>
  );
}
