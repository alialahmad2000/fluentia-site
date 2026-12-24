/**
 * «تقديم عام» / General application (N16): the third path beside the two named jobs, for someone exceptional in their
 * own field. Contract: fluentia-lms docs/hiring-bot/API.md («تقديم عام»). Role "general" + field / field_other / why /
 * links on `start`; everything after that is the same flow as the other two. Nothing here runs at import time
 * (the page is prerendered). Everything a person types is rendered by React as text, never as HTML.
 */
import { useEffect, useState } from "react";

/** The role as the rest of the page needs it (top bar, form, CV rule). It is not a job title. */
export const GENERAL = { id: "general", title: "تقديم عام", cvRequired: false };
export const GENERAL_EN = { id: "general", title: "General application", cvRequired: false };

export const GEN_FIELDS = [
  ["marketing_content", "التسويق والمحتوى", "Marketing & content"],
  ["design", "التصميم", "Design"],
  ["video", "المونتاج والفيديو", "Video & editing"],
  ["programming", "البرمجة والتقنية", "Programming & tech"],
  ["sales", "المبيعات", "Sales"],
  ["customer_service", "خدمة العملاء", "Customer service"],
  ["operations", "الإدارة والعمليات", "Management & operations"],
  ["other", "أخرى", "Other"],
];
/** The keys `start` can reject by name; their message belongs next to the field, not only above the button. */
export const GEN_ERR_KEYS = ["field", "field_other", "why", "links"];
const MAX_LINKS = 5;
const WHY_MIN = 10;
const WHY_MAX = 1500;

/** What the card and the form keep about a general draft (this device only). */
export const genKeep = (x) => (x?.field ? { field: x.field, field_other: x.field_other || "", why: x.why || "", links: x.links || [] } : {});

/** Same rule as the server's cleanLink: a bare "behance.net/x" gets https://; http/https only, a real domain, no
 *  user:password, no IP address, 300 characters at most. "" = empty, null = not a link we accept. */
export function cleanLink(raw) {
  let s = String(raw || "").trim();
  if (!s) return "";
  if (/\s/.test(s)) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s) || /^[a-z0-9.-]+\.[a-z]{2,}:\d+/i.test(s)) s = `https://${s.replace(/^\/+/, "")}`;
  try {
    const u = new URL(s);
    if (!["http:", "https:"].includes(u.protocol) || u.username || u.password || !/\.[a-z0-9-]{2,}$/i.test(u.hostname) || /^[\d.]+$/.test(u.hostname)) return null;
    return u.href.length <= 300 ? u.href : null;
  } catch { return null; }
}

export function genState(saved, initialField) {
  return {
    field: initialField || saved?.field || "",
    other: saved?.field_other || "",
    why: saved?.why || "",
    links: saved?.links?.length ? [...saved.links] : [""],
  };
}

const otherText = (s) => String(s || "").replace(/[<>«»`{}[\]\\]/g, " ").replace(/\s+/g, " ").trim();

export function genErrors(v, en, gd) {
  const pick = (both, m, f) => (gd === "m" ? m : gd === "f" ? f : both);
  const x = {};
  if (!v.field) x.field = en ? "Please choose your field" : pick("اختر/ي المجال", "اختر المجال", "اختاري المجال");
  if (v.field === "other" && otherText(v.other).length < 2) x.field_other = en ? "Please type your field" : pick("اكتب/ي مجالك", "اكتب مجالك", "اكتبي مجالك");
  if (v.why.trim().length < WHY_MIN) {
    x.why = en ? `Tell us a little more, at least ${WHY_MIN} characters`
      : pick(`اكتب/ي لنا أكثر شوي، ${WHY_MIN} أحرف على الأقل`, `اكتب لنا أكثر شوي، ${WHY_MIN} أحرف على الأقل`, `اكتبي لنا أكثر شوي، ${WHY_MIN} أحرف على الأقل`);
  }
  if (v.links.some((l) => cleanLink(l) === null)) {
    x.links = en ? "One of the links is not valid. It should look like https://example.com/work"
      : "فيه رابط غير صحيح. شكل الرابط الصحيح مثل: https://example.com/work";
  }
  return x;
}

export function genPayload(v) {
  return {
    field: v.field,
    ...(v.field === "other" ? { field_other: v.other.replace(/\s+/g, " ").trim() } : {}),
    why: v.why.trim(),
    links: [...new Set(v.links.map(cleanLink).filter(Boolean))],
  };
}

const Err = ({ id, children }) => (children ? <p className="cr-err" id={id} role="alert">{children}</p> : null);

/** Field → why → links, at the top of the form: the person's work comes before their contact details. */
export function GeneralFields({ en, v, setV, errs, clearErr, saved }) {
  const set = (k, val, errKey = k) => { setV((p) => ({ ...p, [k]: val })); clearErr(errKey); };
  const setLink = (i, val) => set("links", v.links.map((l, j) => (j === i ? val : l)));
  const changedField = saved?.field && v.field && (saved.field !== v.field || (v.field === "other" && otherText(saved.field_other) !== otherText(v.other)));
  const linkBad = (l) => !!errs.links && (cleanLink(l) === null || (!v.links.some((x) => cleanLink(x) === null) && !!l.trim()));
  return (
    <>
      <fieldset className="cr-field cr-gen-fields" aria-describedby={errs.field ? "cr-field-e" : undefined}>
        <legend>{en ? "Your field" : "مجالك"}</legend>
        <div className="cr-gen-grid">
          {GEN_FIELDS.map(([id, ar, label]) => (
            <label key={id} className={`cr-seg-i${v.field === id ? " on" : ""}`}>
              <input type="radio" name="cr-field" value={id} checked={v.field === id} onChange={() => set("field", id)}
                aria-invalid={errs.field ? "true" : "false"} />
              <span>{en ? label : ar}</span>
            </label>
          ))}
        </div>
        <Err id="cr-field-e">{errs.field}</Err>
        {changedField ? <p className="cr-hint" role="status">{en
          ? "Choosing a different field starts a new application instead of the unfinished one."
          : "اختيار مجال مختلف يبدأ طلبًا جديدًا بدل الطلب غير المكتمل."}</p> : null}
      </fieldset>

      {v.field === "other" ? (
        <div className="cr-field">
          <label htmlFor="cr-field_other">{en ? "Type your field" : "وش مجالك بالضبط؟"}</label>
          <input id="cr-field_other" value={v.other} maxLength={80} dir="auto" onChange={(e) => set("other", e.target.value, "field_other")}
            aria-invalid={errs.field_other ? "true" : "false"} aria-describedby={errs.field_other ? "cr-field_other-e" : undefined}
            placeholder={en ? "e.g. Accounting" : "مثلًا: المحاسبة"} />
          <Err id="cr-field_other-e">{errs.field_other}</Err>
        </div>
      ) : null}

      <div className="cr-field">
        <label htmlFor="cr-why">{en ? "Why are you exceptional at it?" : "وش اللي يميّزك فيه؟"}</label>
        <textarea id="cr-why" rows={5} maxLength={WHY_MAX} dir="auto" value={v.why} onChange={(e) => set("why", e.target.value)}
          aria-invalid={errs.why ? "true" : "false"} aria-describedby={`cr-why-h${errs.why ? " cr-why-e" : ""}`} />
        <p className="cr-hint cr-gen-count" id="cr-why-h">
          <span>{en ? "Two or three lines are enough: what you made, and what sets your work apart." : "سطرين أو ثلاثة تكفي: وش سويت، ووش يفرق شغلك عن غيرك."}</span>
          <bdi dir="ltr">{v.why.length} / {WHY_MAX}</bdi>
        </p>
        <Err id="cr-why-e">{errs.why}</Err>
      </div>

      <fieldset className="cr-field cr-gen-links" aria-describedby={errs.links ? "cr-links-e" : "cr-links-h"}>
        <legend>{en ? "Links to your work (optional)" : "روابط أعمالك (اختيارية)"}</legend>
        {v.links.map((l, i) => (
          <div className="cr-gen-link" key={i}>
            <input id={`cr-link-${i}`} type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} dir="ltr" maxLength={300}
              value={l} placeholder="https://" onChange={(e) => setLink(i, e.target.value)}
              aria-label={en ? `Link ${i + 1}` : `الرابط ${i + 1}`} aria-invalid={linkBad(l) ? "true" : "false"}
              aria-describedby={errs.links ? "cr-links-e" : undefined} />
            {v.links.length > 1 ? (
              <button type="button" className="cr-gen-x" aria-label={en ? `Remove link ${i + 1}` : `حذف الرابط ${i + 1}`}
                onClick={() => set("links", v.links.filter((_, j) => j !== i))}>×</button>
            ) : null}
          </div>
        ))}
        <p className="cr-hint" id="cr-links-h">{en ? "A portfolio, a profile or a sample, up to 5 links." : "معرض أعمال أو حساب أو عيّنة من شغلك، إلى 5 روابط."}</p>
        <Err id="cr-links-e">{errs.links}</Err>
        {v.links.length < MAX_LINKS ? (
          <button type="button" className="cr-gen-add" onClick={() => set("links", [...v.links, ""])}>{en ? "+ Add another link" : "+ إضافة رابط آخر"}</button>
        ) : null}
      </fieldset>
    </>
  );
}

/** The invitation under the two job cards. Picking a field opens the form with it already chosen. */
export function GeneralPanel({ en, on, picked, saved, busy, onApply, onResume, arrow }) {
  // the prerendered page has no JavaScript state: buttons only do something once it has loaded
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <section className={`cr-open${on ? " on" : ""}`} aria-labelledby="cr-open-h">
      <div className="cr-open-copy">
        <h2 id="cr-open-h">
          {en ? <><span>Don't see your role?</span> <span>Send a general application</span></> : <><span>ما لقيت وظيفتك؟</span> <span>قدّم تقديم عام</span></>}
        </h2>
        <p>{en
          ? "If you're exceptional at something the listed roles don't cover, this is the place, and we'd like to meet your work. It isn't a specific vacancy: we keep your application on file and come back to it when we need someone in your field."
          : "إذا عندك شي تتميّز فيه وما تغطيه الوظائف المعلنة، هذا مكانه، ونحب نتعرّف على شغلك. مو وظيفة محددة: نحتفظ بطلبك ونرجع له لما نحتاج أحد في مجالك."}</p>
        <ul className="cr-open-meta">
          {(en
            ? ["A short chat with questions on your field", "Two voice notes, one of them a task from your field", "Links to your work and a CV are optional"]
            : ["محادثة قصيرة بأسئلة على مجالك", "تسجيلان صوتيان، واحد منهم مهمة من مجالك", "روابط أعمالك والسيرة الذاتية اختيارية"]
          ).map((m) => <li key={m}>{m}</li>)}
        </ul>
      </div>
      <div className="cr-open-pick">
        <p className="cr-open-q" id="cr-open-q">{en ? "What's your field?" : "وش مجالك؟"}</p>
        <div className="cr-open-fields" role="group" aria-labelledby="cr-open-q">
          {GEN_FIELDS.map(([id, ar, label]) => (
            <button key={id} type="button" aria-pressed={on && picked === id} disabled={!ready} onClick={() => onApply(id)}>{en ? label : ar}</button>
          ))}
        </div>
        <button type="button" className="cr-btn cr-btn-primary cr-open-go" disabled={!ready} onClick={() => onApply("")} aria-expanded={on}>
          {en ? "Start a general application" : "التقديم العام"} {arrow}
        </button>
        {saved ? (
          <div className="cr-open-saved">
            <p>{en ? "You have an unfinished general application." : "عندك تقديم عام غير مكتمل."}</p>
            <button type="button" disabled={busy} onClick={onResume}>{en ? "Continue my application" : "إكمال الطلب السابق"}</button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
