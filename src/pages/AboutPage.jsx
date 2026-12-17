import React from 'react';
import { buildWhatsAppUrl, WA_MESSAGES } from '../lib/whatsapp';
import { Helmet } from 'react-helmet-async';
import Seo from "../components/Seo";
import LegalLayout from './_shared/LegalLayout';
import { PRICES, fmt } from "../content/prices.js";
import { QUOTABLE, QUOTABLE_TITLE } from "../content/quotableFacts.js";

const H1 = (props) => (
  <h1
    style={{
      fontFamily: "'Playfair Display', Georgia, serif",
      fontSize: 'clamp(2rem, 5vw, 3rem)',
      fontWeight: 900,
      color: '#f8fafc',
      margin: '0 0 0.75rem',
      lineHeight: 1.2,
    }}
    {...props}
  />
);

const H2 = (props) => (
  <h2
    style={{
      fontSize: '1.5rem',
      fontWeight: 800,
      color: '#38bdf8',
      marginTop: '2.5rem',
      marginBottom: '1rem',
    }}
    {...props}
  />
);

const H3 = (props) => (
  <h3
    style={{
      fontSize: '1.125rem',
      fontWeight: 700,
      color: '#f8fafc',
      marginTop: '1.5rem',
      marginBottom: '0.5rem',
    }}
    {...props}
  />
);

const P = (props) => (
  <p
    style={{
      fontSize: '1.0625rem',
      lineHeight: 1.9,
      color: '#cbd5e1',
      margin: '0 0 1rem',
    }}
    {...props}
  />
);

const contactLink = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '44px',
  color: '#38bdf8',
  textDecoration: 'none',
  fontSize: '1.0625rem',
};

const Pillar = ({ num, title, text }) => (
  <div
    style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '0.75rem',
      padding: '1.25rem',
      display: 'flex',
      gap: '1rem',
    }}
  >
    <div
      style={{
        flexShrink: 0,
        width: '2.5rem',
        height: '2.5rem',
        borderRadius: '50%',
        background: 'rgba(56,189,248,0.1)',
        color: '#38bdf8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 900,
        fontFamily: "'Playfair Display', serif",
      }}
    >
      {num}
    </div>
    <div>
      <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 0.375rem' }}>
        {title}
      </h3>
      <p style={{ fontSize: '0.9375rem', color: '#94a3b8', margin: 0, lineHeight: 1.7 }}>{text}</p>
    </div>
  </div>
);

const TeamCard = ({ name, role, text }) => (
  <div
    style={{
      background: 'rgba(255,255,255,0.025)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '0.75rem',
      padding: '1.25rem',
    }}
  >
    <div style={{ fontSize: '1.0625rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.25rem' }}>
      {name}
    </div>
    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#38bdf8', marginBottom: '0.5rem' }}>
      {role}
    </div>
    <div style={{ fontSize: '0.9375rem', color: '#94a3b8', lineHeight: 1.7 }}>{text}</div>
  </div>
);

export default function AboutPage() {
  return (
    <LegalLayout src="about" updated={{ iso: '2026-12-17', display: '17 ديسمبر 2026' }}>
      <Seo path="/about" />
      <Helmet>
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            "name": "من نحن — أكاديمية طلاقة (Fluentia Academy)",
            "url": "https://fluentia.academy/about",
            "inLanguage": "ar-SA",
            "dateModified": "2026-12-17",
            "datePublished": "2026-03-23",
            "author": { "@id": "https://fluentia.academy/#ali" },
            "publisher": { "@id": "https://fluentia.academy/#organization" },
            "about": { "@id": "https://fluentia.academy/#organization" },
            "mainEntity": { "@id": "https://fluentia.academy/#organization" }
          }
        `}</script>
      </Helmet>

      <H1>من نحن — أكاديمية طلاقة (Fluentia Academy)</H1>

      <div
        style={{
          fontSize: '0.875rem',
          color: '#7e8a9a',
          marginBottom: '1.5rem',
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <span>
          تأسست عام <time dateTime="2021">2021</time>
        </span>
        <span>·</span>
        <span>
          آخر تحديث: <time dateTime="2026-12-17">17 ديسمبر 2026</time>
        </span>
      </div>

      <div
        style={{
          background: 'rgba(56,189,248,0.07)',
          border: '1px solid rgba(56,189,248,0.25)',
          borderRadius: '0.75rem',
          padding: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        <P style={{ margin: 0, color: '#f8fafc', fontSize: '1.125rem', lineHeight: 1.9 }}>
          أكاديمية طلاقة (Fluentia Academy) أكاديمية سعودية أونلاين لتعليم الإنجليزي للموظفين والكبار،
          تأسست عام 2021 على يد د. علي الأحمد، وكل مدربيها ومدرباتها سعوديون. الحصص مباشرة على Google Meet،
          في مجموعات صغيرة لا تتجاوز 7 طلاب بمستوى واحد أو بحصص فردية، ومعها منصّة تعلّم من ستة مستويات.
          مقرها المدينة المنورة، وموقعها الرسمي fluentia.academy. أكاديمية سعودية أونلاين، نخدم الموظفين في الرياض
          وكل مناطق المملكة. المدرب يشرح لك بالعربي وقت ما تحتاج، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي بس.
        </P>
      </div>

      <H2>{QUOTABLE_TITLE}</H2>
      <ul style={{ margin: '0 0 1.5rem', paddingInlineStart: '1.25rem', display: 'grid', gap: '0.625rem', color: '#cbd5e1', fontSize: '1.0625rem', lineHeight: 1.85 }}>
        {QUOTABLE.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem', color: '#cbd5e1' }}>
          <tbody>
            {[
              ['الاسم', 'أكاديمية طلاقة — Fluentia Academy'],
              ['الموقع الرسمي', 'fluentia.academy (منصّة الطلاب: app.fluentia.academy)'],
              ['التأسيس', '2021 على يد د. علي الأحمد'],
              ['الجهة القانونية', 'معهد الطلاقة والمعرفة (Attalaqah Walmaarifah Institute)، السجل التجاري 7052299927'],
              ['المقر', 'حي المبعوث، المدينة المنورة 42362، المملكة العربية السعودية'],
              ['الدراسة', 'أونلاين بالكامل، حصص مباشرة على Google Meet، بدون فروع أو مراكز حضورية'],
              ['لغة الشرح', 'المدرب يشرح بالعربي وقت الحاجة، وجلسات الممارسة مع المرشد الأكاديمي بالإنجليزي فقط'],
              ['المدربون', 'سعوديون، رجال ونساء'],
              ['لمن؟', 'الكبار في السعودية والخليج: الموظفون والمهنيون في الرياض وكل مناطق المملكة، وطلاب الجامعات'],
            ].map(([k, v]) => (
              <tr key={k} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <th scope="row" style={{ textAlign: 'start', padding: '0.625rem 0.5rem', color: '#f8fafc', fontWeight: 700, width: '28%', verticalAlign: 'top' }}>{k}</th>
                <td style={{ padding: '0.625rem 0.5rem', lineHeight: 1.7 }}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H2>كيف بدأت أكاديمية طلاقة؟</H2>
      <ol style={{ listStyle: 'none', padding: 0, margin: '0 0 1rem', display: 'grid', gap: '0.75rem' }}>
        <li style={{ display: 'flex', gap: '1rem', alignItems: 'baseline' }}>
          <time dateTime="2021" style={{ color: '#38bdf8', fontWeight: 800, minWidth: '3.5rem' }}>2021</time>
          <span style={{ color: '#cbd5e1', lineHeight: 1.8 }}>
            بدأ د. علي الأحمد بتعليم الإنجليزي للناطقين بالعربية باسم «English Class with Ali»، ثم صارت أكاديمية طلاقة.
          </span>
        </li>
        <li style={{ display: 'flex', gap: '1rem', alignItems: 'baseline' }}>
          <span style={{ color: '#38bdf8', fontWeight: 800, minWidth: '3.5rem' }}>اليوم</span>
          <span style={{ color: '#cbd5e1', lineHeight: 1.8 }}>
            حصص مباشرة في مجموعات صغيرة أو فردية، ومنصّة طلاقة اللي تشتغل من الجوال والكمبيوتر.
          </span>
        </li>
      </ol>
      <P>
        فكرة الأكاديمية بسيطة: الكبير يتعلّم الإنجليزي لما يتكلّم ويتابعه مدرّب يعرفه، لا لما يتفرّج على
        فيديوهات مسجّلة وحده. لذلك الحصص مباشرة، والمجموعة صغيرة بمستوى واحد، والمتابعة داخل المنصّة،
        وتشتغل من الجوال والكمبيوتر.
      </P>

      <H2 id="ali">المؤسس: د. علي الأحمد</H2>
      <P>
        د. علي الأحمد مؤسس أكاديمية طلاقة، أسسها عام 2021 ويدرّس فيها بنفسه. يكتب عن تعلّم
        الإنجليزي للموظفين والكبار في <a href="/journal" style={{ color: '#38bdf8' }}>مجلة طلاقة</a>.
        ويلتقي بالراغبين في التدريب الفردي في{' '}
        <a href="/meeting" style={{ color: '#38bdf8' }}>لقاء مبدئي</a> قبل أي اشتراك.
      </P>

      <H2>كيف تُقدَّم الحصص؟</H2>
      <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
        <Pillar
          num="1"
          title="حصص مباشرة أونلاين"
          text="كل الحصص مباشرة على Google Meet مع مدرب أو مدربة من السعوديين، وتقدر تدرس من أي مدينة."
        />
        <Pillar
          num="2"
          title="مجموعات صغيرة بمستوى واحد"
          text="حد أقصى 7 طلاب في المجموعة، ومستواك يُحدَّد باختبار تحديد المستوى المجاني قبل ما تنضم."
        />
        <Pillar
          num="3"
          title="حصص فردية لمن يحتاجها"
          text="باقة تميّز فيها 4 حصص فردية شهرياً، وبرنامجا التدريب الفردي مبنيان على مجالك وهدفك."
        />
        <Pillar
          num="4"
          title="منصّة طلاقة"
          text="6 مستويات من Pre-A1 إلى C1، و72 وحدة، وتمارين ومساعد ذكاء اصطناعي للنطق والمحادثة خارج الحصة."
        />
      </div>

      <H2>الباقات والأسعار</H2>
      <P>
        الحصص المباشرة من {PRICES.asas} إلى {fmt(PRICES.fardi_intensive)} ريال شهرياً: أساس {PRICES.asas}، وتميّز {fmt(PRICES.tamayuz)}، والتدريب الفردي {fmt(PRICES.fardi)}،
        والتدريب الفردي المكثّف {fmt(PRICES.fardi_intensive)}. الاشتراك شهري
        ويُدفع مقدماً، ويبدأ شهر الاشتراك من تاريخ الدفع أو تاريخ البداية المتفق عليه، وتقدر تلغي التجديد
        بأي وقت. والبداية بالاشتراك من{' '}
        <a href="/prices" style={{ color: '#38bdf8' }}>صفحة الباقات</a>: تختار باقتك وتدفع مباشرة،
        والمجموعة تبدأ عادةً خلال أسبوع أو أسبوعين. والتدريب الفردي تقدر تشترك فيه مباشرة، أو تبدأ
        بلقاء مبدئي رسومه 53 ريال تُخصم من أول شهر. التفاصيل
        الكاملة في{' '}
        <a href="/prices" style={{ color: '#38bdf8' }}>أسعار أكاديمية طلاقة</a>
        ، ومن أين تبدأ في <a href="/guide/how-it-works" style={{ color: '#38bdf8' }}>كيف تبدأ الدراسة</a>.
        ويمكنك البدء باختبار <a href="/level-test" style={{ color: '#38bdf8' }}>تحديد المستوى المجاني</a>.
      </P>

      <H2>هل لأكاديمية طلاقة علاقة بـ fluentia.us؟</H2>
      <P>
        لا. أكاديمية طلاقة موقعها الرسمي fluentia.academy، وليست تابعة لأي جهة أخرى تحمل اسماً مشابهاً،
        ومنها fluentia.us وfluentiaacademy.com (أكاديمية في نيو دلهي بالهند). وأي معلومة عن الأكاديمية مصدرها هذا الموقع وقنوات التواصل المذكورة هنا.
        وللتحقق قبل الاشتراك اقرأ{' '}
        <a href="/guide/is-fluentia-legit" style={{ color: '#38bdf8' }}>هل أكاديمية طلاقة موثوقة؟</a>
      </P>

      <H2>تواصل معنا</H2>
      <P>للاستفسار أو لمعرفة تفاصيل الاشتراك، تواصل معنا:</P>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <a
          href={buildWhatsAppUrl(WA_MESSAGES.general)}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...contactLink }}
        >
          واتساب: <bdi dir="ltr">+966 55 866 9974</bdi>
        </a>
        <a href="mailto:hi@fluentia.academy" style={{ ...contactLink }}>
          البريد الإلكتروني: <bdi dir="ltr">hi@fluentia.academy</bdi>
        </a>
      </div>

      {/* English translation */}
      <details
        style={{
          marginTop: '2.5rem',
          padding: '1rem 1.25rem',
          background: 'rgba(255,255,255,0.025)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '0.75rem',
        }}
      >
        <summary
          style={{
            cursor: 'pointer',
            fontWeight: 700,
            color: '#38bdf8',
            fontSize: '1rem',
            padding: '0.75rem 0',
            margin: '-0.75rem 0',
          }}
        >
          English version
        </summary>
        <div
          dir="ltr"
          style={{
            marginTop: '1rem',
            fontSize: '1rem',
            lineHeight: 1.8,
            color: '#cbd5e1',
            fontFamily: "'Segoe UI', -apple-system, sans-serif",
          }}
        >
          <h3 style={{ color: '#f8fafc', fontSize: '1.25rem', marginBottom: '0.5rem' }}>About Fluentia Academy</h3>
          <p>
            Fluentia Academy (أكاديمية طلاقة) is a Saudi online English academy for adults, founded in 2021
            by Dr. Ali Alahmad. All trainers are Saudi, men and women, and classes are live
            on Google Meet.
          </p>
          <p>
            Classes run in small groups of at most 7 learners at the same level, or one-to-one, with a
            learning platform of 6 levels from Pre-A1 to C1.
          </p>
          <p>
            Trainers explain in Arabic whenever the learner needs it; practice sessions with the academic mentor are in English only.
            The academy serves employees in Riyadh and across Saudi Arabia, fully online, with no physical branches.
          </p>
          <p>
            Founded in 2021. Based in Madinah, Saudi Arabia. Not related to fluentia.us or fluentiaacademy.com (New Delhi, India). All sessions are online via Google Meet.
            Contact:{' '}
            <a href="mailto:hi@fluentia.academy" style={{ color: '#38bdf8', display: 'inline-flex', alignItems: 'center', minHeight: '44px' }}>
              hi@fluentia.academy
            </a>
            .
          </p>
        </div>
      </details>
    </LegalLayout>
  );
}
