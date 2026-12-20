/**
 * /il-gallery — every inner-light component on one page, for the agents building P2–P9 and for review.
 * noindex (meta + X-Robots-Tag), unlinked, client-only (scripts/cloudflare-routing.mjs). P10 removes it.
 * Every value here is sample text, marked «مثال»; real pages take their copy from their own content files.
 */
import { Helmet } from "react-helmet-async";
import Seo from "../components/Seo";
import {
  LightPage, Section, SectionHead, PageHead, Card, Summary, Button, Faq, CtaBand, Prose, Lat,
  PackageCards, LogoStrip, LinkCards, Steps, Facts, Ticks, Quote, Table, Toc, Html,
} from "./index.jsx";
import { field, waButton, rows, note } from "./components.js";

const SAMPLE = "مثال";

export default function InnerLightGallery() {
  return (
    <LightPage path="/il-gallery" chunk="Gallery">
      <Seo noindex />
      <Helmet><title>inner-light — معرض المكوّنات (مثال)</title></Helmet>

      <Section tight>
        <PageHead
          crumbs={[{ href: "/", label: "الرئيسية" }, { label: "معرض المكوّنات" }]}
          eyebrow={`${SAMPLE} · عنوان صغير`}
          title={<>عنوان الصفحة <span className="il-accent">بكلمة بارزة</span></>}
          updated="2026-12-21"
          lead="سطر تمهيدي يشرح الصفحة في جملة أو جملتين. كل النصوص في هذه الصفحة أمثلة فقط."
          actions={<>
            <Button href="/#fx-pricing" cta="gallery_primary">زر أساسي</Button>
            <Button href="/prices" variant="secondary">زر ثانوي</Button>
            <Button href="/guide/faq" variant="quiet">رابط هادئ</Button>
          </>}
        />
      </Section>

      <Section tone="surface" labelledby="g-btn">
        <SectionHead id="g-btn" eyebrow="الأزرار" title="الأزرار والروابط" lead="أساسي واحد في كل مقطع. واتساب أبيض بإطار." />
        <div className="il-actions">
          <Button href="#">اشترك الحين</Button>
          <Button href="#" variant="secondary">شوف الباقات</Button>
          <Html html={waButton({ text: "مثال", cta: "gallery_wa" })} />
          <Button href="#" variant="quiet">رابط هادئ</Button>
          <Button href="#" size="sm">زر صغير</Button>
          <Button disabled>معطّل</Button>
        </div>
        <p className="il-small il-muted" style={{ marginTop: 16 }}>
          نص فيه كلمة لاتينية <Lat>IELTS 6.5</Lat> ورقم <Lat>+966 55 866 9974</Lat> داخل جملة عربية.
        </p>
      </Section>

      <Section labelledby="g-cards">
        <SectionHead id="g-cards" eyebrow="البطاقات" title="بطاقات وملخص" />
        <div className="il-stack">
          <Summary title="الخلاصة (مثال)">
            <p>الجواب المباشر أولاً، في سطرين أو ثلاثة، قبل التفاصيل.</p>
          </Summary>
          <div className="il-grid il-grid--3">
            <Card><h3 className="il-h3">بطاقة بيضاء</h3><p className="il-muted">إطار رفيع، بلا ظل.</p></Card>
            <Card tone="sunken"><h3 className="il-h3">بطاقة غائرة</h3><p className="il-muted">على خلفية أغمق قليلاً.</p></Card>
            <Card tone="navy"><h3 className="il-h3">بطاقة كحلية</h3><p>للتمييز النادر فقط.</p></Card>
          </div>
          <LinkCards label="روابط (مثال)" items={[
            { href: "/prices", title: "الأسعار والباقات", text: "بطاقة رابط: عنوان وسطر." },
            { href: "/private", title: "التدريب الفردي", text: "السهم يتبع اتجاه الصفحة." },
            { href: "/guide/faq", title: "الأسئلة الشائعة" },
          ]} />
        </div>
      </Section>

      <Section tone="sunken" labelledby="g-steps">
        <SectionHead id="g-steps" eyebrow="الخطوات والأرقام" title="خطوات، حقائق، قائمة" />
        <div className="il-split">
          <Steps items={[
            { title: "الخطوة الأولى (مثال)", text: "وصف قصير للخطوة." },
            { title: "الخطوة الثانية", text: "وصف قصير للخطوة." },
            { title: "الخطوة الثالثة", text: "وصف قصير للخطوة." },
          ]} />
          <div className="il-stack">
            <Facts items={[{ value: "4", unit: "أسابيع", label: "رقم (مثال)" }, { value: "60", unit: "دقيقة", label: "رقم آخر" }, { value: "8", label: "رقم ثالث" }]} />
            <Ticks items={["سطر بعلامة صح (مثال)", "سطر ثانٍ", "سطر ثالث"]} />
          </div>
        </div>
      </Section>

      <Section labelledby="g-quote">
        <SectionHead id="g-quote" eyebrow="اقتباس" title="بطاقة اقتباس" />
        <div className="il-grid il-grid--2">
          <Quote text="كلام الشخص بنصّه، بلا إعادة صياغة. (مثال)" name="اسم (مثال)" role="الصفة" />
          <Quote large text="اقتباس كبير لمقطع واحد. (مثال)" name="اسم (مثال)" />
        </div>
      </Section>

      <Section tone="surface" labelledby="g-table">
        <SectionHead id="g-table" eyebrow="الجداول" title="جدول يعمل على الجوال" lead="الأول يتمرر داخل إطاره مع تثبيت العمود الأول، والثاني يتحول إلى بطاقات." />
        <div className="il-stack">
          <Table label="مقارنة (مثال)" us={1}
            head={["", "طلاقة (مثال)", "بديل أ", "بديل ب"]}
            rows={[["حجم المجموعة", "صغير", "كبير", "فردي"], ["المتابعة", "أسبوعية", "لا", "حسب الطلب"], ["المدة", "4 أسابيع", "مفتوحة", "مفتوحة"]]} />
          <Table label="جدول مكدّس (مثال)" stack
            head={["الباقة", "الحصص", "المدة"]}
            rows={[["أ (مثال)", "8", "4 أسابيع"], ["ب (مثال)", "12", "4 أسابيع"]]} />
        </div>
      </Section>

      <Section labelledby="g-faq" width="read">
        <SectionHead id="g-faq" eyebrow="الأسئلة" title="أسئلة شائعة" lead="details/summary أصلي: الجواب في الصفحة ويعمل بلا JavaScript." />
        <Faq items={[
          { id: "g1", q: "سؤال أول (مثال)؟", a: "جواب قصير ومباشر." },
          { id: "g2", q: "سؤال ثانٍ أطول قليلاً حتى يلتف على سطرين في الجوال (مثال)؟", a: <p>جواب فيه <a className="il-link" href="/prices">رابط</a>.</p> },
          { id: "g3", q: "سؤال ثالث (مثال)؟", a: "جواب." },
        ]} />
      </Section>

      <Section tone="sunken" labelledby="g-pk">
        <SectionHead id="g-pk" center eyebrow="الباقات" title="بطاقات الباقات" lead="نفس بيانات وتصميم بطاقات الرئيسية. هنا: الأربع، ثم الفرديتين فقط بلا «لمين هذي الباقة؟»." />
        <div className="il-stack">
          <PackageCards src="il_gallery" />
          <PackageCards src="il_gallery" only={["fardi", "intensive"]} who={false} />
        </div>
      </Section>

      <Section labelledby="g-logos">
        <SectionHead id="g-logos" center eyebrow="الجهات" title="شريط الجهات" />
        <LogoStrip center />
      </Section>

      <Section tone="surface" labelledby="g-prose">
        <SectionHead id="g-prose" eyebrow="المقالة" title="نص المقالة وفهرسها" />
        <div className="il-doc">
          <Toc items={[{ id: "p1", text: "عنوان فرعي أول" }, { id: "p2", text: "عنوان فرعي ثانٍ" }]} />
          <Prose>
            <h2 id="p1">عنوان فرعي أول (مثال)</h2>
            <p>فقرة نص بطول قراءة مريح. <a href="/guide/faq">رابط داخل النص</a> وكلمة <bdi dir="ltr">present perfect</bdi> داخل الجملة.</p>
            <ul><li>نقطة أولى</li><li>نقطة ثانية</li></ul>
            <h3>عنوان ثالث المستوى</h3>
            <ol><li>خطوة</li><li>خطوة</li></ol>
            <Html html={note("<p>ملاحظة جانبية داخل المقالة (مثال).</p>")} />
            <h2 id="p2">عنوان فرعي ثانٍ</h2>
            <blockquote><p>اقتباس داخل النص (مثال).</p></blockquote>
            <Html html={rows([["البند (مثال)", "القيمة"], ["بند آخر", "قيمة أخرى"]])} />
          </Prose>
        </div>
      </Section>

      <Section labelledby="g-form" width="read">
        <SectionHead id="g-form" eyebrow="النماذج" title="حقول النموذج" lead="عرض فقط: هذا النموذج لا يُرسل شيئاً." />
        <form onSubmit={(e) => e.preventDefault()} className="il-stack" aria-label="نموذج مثال">
          <Html html={field({ id: "g-name", label: "الاسم (مثال)", autocomplete: "off", hint: "كما تحب أن نناديك." })} />
          <Html html={field({ id: "g-phone", label: "رقم الجوال (مثال)", type: "tel", dir: "ltr", error: "رسالة خطأ (مثال)." })} />
          <Html html={field({ id: "g-goal", label: "الهدف (مثال)", type: "select", options: [["", "اختر"], ["work", "العمل"], ["study", "الدراسة"]] })} />
          <Html html={field({ id: "g-note", label: "ملاحظة (مثال)", type: "textarea" })} />
        </form>
      </Section>

      <Section width="read">
        <CtaBand title="شريط الدعوة (مثال)" text="سطر واحد قبل الأزرار."
          actions={<><Button href="/#fx-pricing">اشترك الحين</Button><Html html={waButton({ text: "مثال", cta: "gallery_cta_wa" })} /></>}
          sub={<a href="/level-test">رابط صغير تحت الأزرار</a>} />
      </Section>
    </LightPage>
  );
}
