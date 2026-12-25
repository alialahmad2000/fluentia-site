/* «سجّل اهتمامك»: shown while a program is not on sale. Name and one way to reach them, saved in program_interest; nothing is sent. */
import { useId, useRef, useState } from "react";
import { interest } from "./player/api";
import { checkoutSrc, toWestern } from "../../lib/siteCheckout.js";
import { track } from "../../lib/track";
import "./interest.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** The field takes an email or a phone number and tells them apart. → { email } | { phone } | null */
export function readContact(raw) {
  const s = toWestern(raw).trim();
  if (s.includes("@")) return EMAIL.test(s) && s.length <= 200 ? { email: s.toLowerCase() } : null;
  const n = s.replace(/[\s().-]/g, "");
  return /^\+?\d{9,15}$/.test(n) ? { phone: n } : null;
}

export default function InterestForm({ program, name: title, from }) {
  const [name, setName] = useState(""), [contact, setContact] = useState(""), [hp, setHp] = useState(""); // hp: a field no person sees
  const [bad, setBad] = useState({}), [state, setState] = useState("idle"), [fail, setFail] = useState(null);
  const id = useId(), nameBox = useRef(null), contactBox = useRef(null), done = useRef(null);

  const send = async (e) => {
    e.preventDefault();
    if (state === "busy") return;
    const who = readContact(contact), wrong = {};
    if (name.trim().length < 2) wrong.name = "الاسم ناقص";
    if (!who) wrong.contact = "الإيميل أو رقم الجوال غير مكتمل";
    setBad(wrong); setFail(null);
    if (wrong.name || wrong.contact) { (wrong.name ? nameBox : contactBox).current?.focus(); return; }
    setState("busy");
    try {
      await interest(program, { name: name.trim().slice(0, 120), ...who, hp, source: checkoutSrc({ page: from }) });
      setState("done");
      track("program_interest", { program, source: from });
      requestAnimationFrame(() => done.current?.focus({ preventScroll: true }));
    } catch (err) { setFail(err.message); setState("idle"); }
  };

  if (state === "done") return (
    <div className="pi pi-done" role="status" tabIndex={-1} ref={done}>
      <p className="pi-t">وصل التسجيل</p>
      <p>لما يفتح الاشتراك في {title} نرسل السعر والرابط على {contact.includes("@") ? "الإيميل" : "الجوال"} المسجل.</p>
    </div>
  );
  return (
    <form className="pi" onSubmit={send} noValidate>
      <div className="pi-f">
        <label htmlFor={`${id}n`}>الاسم</label>
        <input id={`${id}n`} ref={nameBox} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} aria-invalid={!!bad.name} aria-describedby={bad.name ? `${id}ne` : undefined} />
        {bad.name && <p className="pi-e" id={`${id}ne`}>{bad.name}</p>}
      </div>
      <div className="pi-f">
        <label htmlFor={`${id}c`}>الإيميل أو رقم الجوال</label>
        <input id={`${id}c`} ref={contactBox} value={contact} onChange={(e) => setContact(e.target.value)} dir="ltr" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={200} aria-invalid={!!bad.contact} aria-describedby={bad.contact ? `${id}ce` : undefined} />
        {bad.contact && <p className="pi-e" id={`${id}ce`}>{bad.contact}</p>}
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} style={{ position: "absolute", insetInlineStart: "-9999px", width: 1, height: 1, opacity: 0 }} />
      {fail && <p className="pi-e" role="alert">{fail}</p>}
      <button type="submit" className="pi-go" aria-disabled={state === "busy" || undefined}>{state === "busy" ? "جاري التسجيل" : "سجّل اهتمامك"}</button>
      <p className="pi-n">بدون دفع وبدون التزام. نستخدمها للتواصل عن البرنامج فقط، حسب <a href="/privacy">سياسة الخصوصية</a>.</p>
    </form>
  );
}
