/**
 * The leadership job page body (/careers/<slug>, /en/careers/<slug>) and the leadership rows on /careers.
 * Presentation only: the form, the chat and every call stay in CareersPage, which passes the form in as `form`.
 * Block order is the spec's (§5.2). Nothing here may show pay or a trial length.
 */
import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { JOB_CONTENT, SHARED, INTAKE_LABEL } from "./jobsContent";
import { JOB_SLUGS, jobPath } from "./jobSlugs";
import { jobState, canApply } from "./jobStatus";

const SITE = "https://fluentia.academy";
const MONTHS = {
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
export function fmtDate(iso, lang) {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  return y && m && d ? `${d} ${MONTHS[lang][m - 1]} ${y}` : "";
}
const intakeOf = (jobs, slug) => (jobs?.[slug]?.intake === "now" || jobs?.[slug]?.intake === "early" ? jobs[slug].intake : JOB_CONTENT[slug].intake);
/** A job is listed unless the live status says it cannot take a new application. */
const listed = (jobs) => JOB_SLUGS.filter((s) => canApply(jobState(jobs, s)));

export function JobRows({ en, jobs, qs, exclude, headingId, heading }) {
  const L = en ? "en" : "ar";
  // nothing is listed while the status is unknown (undefined: no prerendered snapshot); a failed call (null) lists all
  const slugs = jobs === undefined ? [] : listed(jobs).filter((s) => s !== exclude);
  if (!slugs.length) return null;
  return (
    <section className="cr-jobs" aria-labelledby={headingId}>
      <h2 className="cr-sec-h" id={headingId}>{heading}</h2>
      <ul>
        {slugs.map((slug) => {
          const j = JOB_CONTENT[slug][L];
          const intake = intakeOf(jobs, slug);
          return (
            <li key={slug}>
              <a className="cr-job" href={`${jobPath(slug, en)}${qs}`}>
                <span className="cr-job-main">
                  <span className="cr-job-t">{j.title}</span>
                  <span className="cr-job-line">{j.line}</span>
                  <span className="cr-job-meta">
                    <span className={`cr-intake ${intake}`}>{INTAKE_LABEL[L][intake]}</span>
                    <span>{SHARED[L].place}</span>
                    <span>{en ? "Full-time or part-time" : "دوام كامل أو جزئي"}</span>
                  </span>
                </span>
                <span className="cr-job-go" aria-hidden="true">{en ? "→" : "←"}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** JobPosting: only an open «now» job, only from the live status, so closing a job removes it with no deploy. */
function JobLd({ slug, en, row }) {
  const L = en ? "en" : "ar";
  const j = JOB_CONTENT[slug][L];
  const s = SHARED[L];
  const li = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  const h = (ar, e) => `<h3>${en ? e : ar}</h3>`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: j.title,
    description: `<p>${j.line}</p><p>${j.why}</p>${en ? "<p>Fluent Arabic is required.</p>" : ""}${h("أول 90 يوم", "The first 90 days")}${li(j.days)}${h("المسؤوليات", "Responsibilities")}${li(j.does)}${h("الأساسيات", "Requirements")}${li(j.must)}${h("يزيدك قوة", "Good to have")}${li(j.plus)}<p>${s.place}. ${s.engagement}. ${s.perks} ${s.trial}</p><p>${s.about} ${s.establishment}, ${s.base}</p>`,
    datePosted: row.posted_date,
    validThrough: `${row.closing_date}T23:59:59+03:00`,
    employmentType: ["FULL_TIME", "PART_TIME"],
    hiringOrganization: { "@type": "Organization", name: en ? "Fluentia Academy" : "أكاديمية طلاقة", sameAs: SITE, logo: `${SITE}/logo-512.png` },
    identifier: { "@type": "PropertyValue", name: "Fluentia Academy", value: slug },
    directApply: true,
    workHours: j.hours,
    occupationalCategory: j.occupation,
    jobLocationType: "TELECOMMUTE",
    applicantLocationRequirements: { "@type": "Country", name: "Saudi Arabia" },
    url: `${SITE}${jobPath(slug, en)}`,
  };
  return <Helmet><script type="application/ld+json">{JSON.stringify(ld).replace(/</g, "\\u003c")}</script></Helmet>;
}

function CopyLink({ slug, en }) {
  const url = `${SITE}${jobPath(slug, en)}`;
  const [state, setState] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setState("ok"); } catch { setState("manual"); }
  };
  return (
    <section className="cr-share" aria-labelledby="cr-share-h">
      <h2 id="cr-share-h">{en ? "Know someone who fits? Send them the link" : "تعرف شخص مناسب؟ أرسل له الرابط"}</h2>
      <button type="button" className="cr-btn cr-btn-ghost" onClick={copy}>{en ? "Copy the link" : "انسخ الرابط"}</button>
      <p className="cr-hint" role="status">{state === "ok" ? (en ? "Link copied." : "انتسخ الرابط.") : ""}</p>
      {state === "manual" ? <input className="cr-share-url" readOnly dir="ltr" value={url} aria-label={en ? "Job link" : "رابط الوظيفة"} onFocus={(e) => e.target.select()} /> : null}
    </section>
  );
}

const STEPS_HOW = {
  ar: [
    ["بياناتك", "الاسم والجوال والبريد. السيرة الذاتية اختيارية."],
    ["محادثة كتابية", "صورة صريحة عن الدور، ثم أسئلة سريعة، وأسئلة عن خبرتك، وموقف من الشغل نفسه."],
    ["تسجيلان صوتيان", "كل واحد من 30 إلى 60 ثانية: تعريف بنفسك، ومهمة قصيرة من الدور."],
    ["أسئلة أخيرة وتعهّد", "توقعاتك، ثم تعهّد الالتزام بالفترة التجريبية توقّعه باسمك."],
    ["المراجعة", "الذكاء الاصطناعي يساعد في ترتيب الطلبات، والقرار يتخذه شخص. اللي يترشّح للمقابلة يوصله إيميل فيه الدعوة."],
  ],
  en: [
    ["Your details", "Name, phone and email. A CV is optional."],
    ["Written chat", "An honest picture of the role, then a few quick questions, questions about your experience and one situation from the job itself."],
    ["Two voice recordings", "30 to 60 seconds each: an introduction and a short task from the role."],
    ["Last questions and a pledge", "Your expectations, then a trial-period commitment you sign with your name."],
    ["Review", "AI helps sort applications and a person makes the decision. If you are shortlisted, you receive an email with an interview invitation."],
  ],
};

export default function JobView({ slug, en, jobs, qs, saved, busy, applying, onApply, onResume, form, formRef, notice, error }) {
  const L = en ? "en" : "ar";
  const j = JOB_CONTENT[slug][L];
  const s = SHARED[L];
  const state = jobState(jobs, slug);
  const open = canApply(state);
  const row = jobs?.[slug];
  const intake = intakeOf(jobs, slug);
  const general = `${en ? "/en/careers" : "/careers"}${qs ? `${qs}&` : "?"}role=general`;

  // phones: one fixed apply bar, only while neither the top button nor the form is on screen
  const topBtn = useRef(null);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    if (applying || !open || !topBtn.current || typeof IntersectionObserver === "undefined") { setBar(false); return undefined; }
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(topBtn.current);
    return () => io.disconnect();
  }, [applying, open]);

  const closedText = state === "paused"
    ? (en ? "Applications for this role are paused right now." : "التقديم على هذا الدور متوقف حاليًا.")
    : state === "hidden"
      ? (en ? "Applications for this role are not open right now." : "التقديم على هذا الدور غير متاح حاليًا.")
      : (en ? "Applications for this role have closed." : "انتهى التقديم على هذا الدور");

  const resumeBtn = saved ? (
    <button type="button" className="cr-btn cr-btn-ghost" disabled={busy} onClick={onResume}>{en ? "Continue my application" : "إكمال الطلب السابق"}</button>
  ) : null;
  const applyLabel = en ? "Apply for this role" : "التقديم على الوظيفة";
  const list = (items) => <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>;

  return (
    <div className="cr-jobpage" data-chat-hide={bar ? "" : undefined}>
      {state === "open" && intake === "now" && row?.posted_date && row?.closing_date ? <JobLd slug={slug} en={en} row={row} /> : null}

      <a className="cr-back" href={`${en ? "/en/careers" : "/careers"}${qs}`}><span aria-hidden="true">{en ? "← " : "→ "}</span>{en ? "All open roles" : "كل الوظائف"}</a>

      <header className="cr-jobhead">
        {open ? <p className={`cr-intake ${intake}`}>{INTAKE_LABEL[L][intake]}</p> : null}
        <h1>{j.title}</h1>
        {en ? <p className="cr-arabic-req">Fluent Arabic required</p> : null}
        <p className="cr-jobline">{j.line}</p>
        {open && intake === "early" ? <p className="cr-early">{s.earlyNote}</p> : null}
        <dl className="cr-factgrid">
          <div><dt>{en ? "Location" : "مكان العمل"}</dt><dd>{s.place}</dd></div>
          <div><dt>{en ? "Engagement" : "نوع التعاون"}</dt><dd>{s.engagement}</dd></div>
          <div><dt>{en ? "Official occupation" : "المهنة حسب التصنيف السعودي الموحد"}</dt><dd>{j.occupation}</dd></div>
          <div><dt>{en ? "Hours" : "ساعات العمل"}</dt><dd>{j.hours}</dd></div>
          {row?.posted_date ? <div><dt>{en ? "Applications open" : "فتح التقديم"}</dt><dd>{fmtDate(row.posted_date, L)}</dd></div> : null}
          <div><dt>{en ? "Last day to apply" : "آخر يوم للتقديم"}</dt><dd>{row?.closing_date ? fmtDate(row.closing_date, L) : intake === "now" ? (en ? "30 days from opening" : "30 يومًا من فتح التقديم") : (en ? "60 days from opening" : "60 يومًا من فتح التقديم")}</dd></div>
        </dl>
        <div className="cr-jobcta" ref={topBtn}>
          {open ? (
            <>
              <button type="button" className="cr-btn cr-btn-primary" onClick={onApply} aria-expanded={applying}>{applyLabel}</button>
              <p className="cr-hint">{en ? "Applying takes about 15 minutes" : "التقديم حوالي 15 دقيقة"}</p>
            </>
          ) : (
            <div className="cr-closed" role="status">
              <p><b>{closedText}</b></p>
              <a className="cr-btn cr-btn-ghost" href={general}>{en ? "Send a general application" : "أرسل تقديم عام"}</a>
            </div>
          )}
          {resumeBtn}
        </div>
      </header>

      <section className="cr-block"><h2>{en ? "Why this role exists" : "ليش الدور موجود"}</h2><p className="cr-why">{j.why}</p></section>

      <section className="cr-days" aria-labelledby="cr-days-h">
        <h2 id="cr-days-h">{en ? "The first 90 days" : "أول 90 يوم"}</h2>
        <ol>{j.days.map((d, i) => <li key={d}><span aria-hidden="true">{i + 1}</span><p>{d}</p></li>)}</ol>
      </section>

      <section className="cr-block"><h2>{en ? "Responsibilities" : "المسؤوليات"}</h2>{list(j.does)}</section>
      <section className="cr-block"><h2>{en ? "Requirements" : "الأساسيات"}</h2>{list(j.must)}<h3>{en ? "Good to have" : "يزيدك قوة"}</h3>{list(j.plus)}</section>
      <section className="cr-block"><h2>{en ? "This is not for you if" : "مو مناسب لك إذا"}</h2>{list(j.not)}</section>

      <section className="cr-block">
        <h2>{en ? "Pay, benefits and trial period" : "المقابل والمزايا، والفترة التجريبية"}</h2>
        <dl className="cr-terms">
          <div><dt>{en ? "Pay" : "المقابل"}</dt><dd>{s.pay}</dd></div>
          <div><dt>{en ? "Benefits" : "المزايا"}</dt><dd>{s.perks}</dd></div>
          <div><dt>{en ? "Before final acceptance" : "قبل القبول النهائي"}</dt><dd>{s.trial}</dd></div>
        </dl>
      </section>

      <section className="cr-block">
        <h2>{en ? "How to apply" : "كيف يتم التقديم"}</h2>
        <ol className="cr-howlist">{STEPS_HOW[L].map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol>
      </section>

      {notice ? <p className="cr-notice" role="status">{notice}</p> : null}
      {error && !applying ? <p className="cr-err cr-err-box" role="alert">{error}</p> : null}
      <div ref={formRef} tabIndex={-1} className="cr-formwrap">{open ? form : null}</div>

      <section className="cr-block"><h2>{en ? "About the academy" : "عن الأكاديمية"}</h2><p>{s.about}</p><p className="cr-base">{en ? "Registered establishment: " : "المنشأة: "}{s.establishment}</p><p className="cr-base">{en ? "Base: " : "المقر: "}{s.base}</p></section>

      <CopyLink slug={slug} en={en} />
      <JobRows en={en} jobs={jobs} qs={qs} exclude={slug} headingId="cr-other-h" heading={en ? "Other leadership roles" : "وظائف قيادية أخرى"} />

      {bar ? (
        <div className="cr-applybar">
          <span>{j.title}</span>
          <button type="button" className="cr-btn cr-btn-primary" onClick={onApply}>{en ? "Apply" : "قدّم الآن"}</button>
        </div>
      ) : null}
    </div>
  );
}
