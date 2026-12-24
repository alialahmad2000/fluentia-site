/* «نزّل PDF» and «انسخ كنص», and the soft offer that follows. Never a gate: nothing here asks for anything.
 * Every line of feedback says what really happened. No event carries a typed value, and there is no <a> around the
 * file (GA4's automatic download tracking would read its name, which is the visitor's). */
import { el } from "./render.js";
import { buildCv } from "./document.js";
import { cleanDoc, plainText, fileName, blankCount, SECTION_AR, SECTION_STEP } from "./output.js";
import { hasContent } from "./model.js";

// browsers inside other apps: many of them cannot save a file and say nothing (same list as PdfDownload.jsx)
const IN_APP = /musical_ly|BytedanceWebview|TikTok|trill_|Instagram|FBAN|FBAV|Snapchat|\bLine\/|Twitter|LinkedInApp/i;
const count = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`);

let library = null;
function loadPdf(src) {
  if (window.flCvPdf) return Promise.resolve(window.flCvPdf);
  if (!library) {
    library = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => (window.flCvPdf ? resolve(window.flCvPdf) : reject(new Error("pdf script")));
      s.onerror = () => reject(new Error("pdf script"));
      document.head.append(s);
    }).catch((e) => { library = null; throw e; });
  }
  return library;
}

export function createExport({ slot, pdfSrc, getData, goStep, track }) {
  const embedded = IN_APP.test(navigator.userAgent);
  let version = 0, file = null, offered = false, busy = false;

  const button = (cls, text, onClick) => {
    const b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  };
  const primary = button("il-btn il-btn--primary cv-get", "نزّل PDF", () => start(false));
  const copyBtn = button("il-btn il-btn--secondary cv-copy", "انسخ كنص", copy);
  const row = el("div", "cv-export-row");
  row.append(primary, copyBtn);
  const status = el("div", "cv-export-status");
  status.setAttribute("role", "status");
  const cta = el("div", "cv-after");
  cta.hidden = true;
  slot.append(row, status, cta);

  const show = (...nodes) => { status.textContent = ""; status.append(...nodes); };
  const line = (text, cls) => el("p", `cv-note${cls ? ` ${cls}` : ""}`, text);
  const actions = (...kids) => { const d = el("div", "cv-export-actions"); d.append(...kids); return d; };

  function offer() {
    if (offered) return;
    offered = true;
    const link = (cls, href, text, target) => {
      const a = el("a", cls);
      a.href = href;
      a.append(el("span", "", text));
      a.addEventListener("click", () => track("cv_cta_click", { target }));
      return a;
    };
    cta.append(
      el("p", "cv-after-h", "التدريب الفردي يشمل تصحيح كتابي"),
      el("p", "cv-after-p", "مدربك يصحّح لك كتابتك ونطقك، وتتدرّب معه على المقابلات. وسيرتك لك، سواء اشتركت أو لا."),
      actions(link("il-btn il-btn--secondary il-btn--sm", "/private?src=tools_cv", "شوف التدريب الفردي", "private"), link("il-btn il-btn--quiet il-btn--sm", "/level-test?src=tools_cv", "اختبر مستواك مجاناً", "level_test")),
    );
    cta.hidden = false;
  }

  /** What the visitor should know before the file is made. */
  function issues() {
    const data = getData();
    const doc = buildCv(data);
    const clean = cleanDoc(doc);
    const list = [];
    let step = "";
    const add = (text, to) => { list.push(text); if (!step) step = to; };
    if (data.sample) add("هذي بيانات المثال، مو بياناتك.", "contact");
    if (!doc.name) add("ما كتبت اسمك.", "contact");
    const blanks = blankCount(doc);
    if (blanks === 1) add("فيه فراغ بين أقواس [ ] ما عبّيته، وبيطلع في الملف مثل ما هو.", "summary");
    else if (blanks) add(`${count(blanks, "", "فيه فراغين", "فراغات", "فراغ")} بين أقواس [ ] ما عبّيتها، وبتطلع في الملف مثل ما هي.`.replace(/^(\d)/, "فيه $1"), "summary");
    if (clean.arabic.length) add(`فيه حروف عربية في: ${[...new Set(clean.arabic.map((k) => SECTION_AR[k]))].join("، ")}. ما تنطبع في الملف، فاكتبها بالإنجليزي.`, SECTION_STEP[clean.arabic[0]]);
    if (clean.odd.length) add(`فيه رموز ما يطبعها خط الملف وبتنحذف: ${clean.odd.slice(0, 8).join(" ")}`, "contact");
    // the step of the first blank, not a guess
    if (blanks && step === "summary" && !/\[[^[\]\n]{1,60}\]/.test(data.summary.text)) {
      const at = doc.sections.find((s) => /\[[^[\]\n]{1,60}\]/.test(JSON.stringify(s.items.map((i) => Object.values(i)))));
      step = at ? SECTION_STEP[at.key] : "contact";
    }
    return { list, step, clean: clean.doc };
  }

  function start(anyway) {
    if (busy) return;
    if (!hasContent(getData())) {
      show(line("السيرة فاضية. اكتب اسمك وأي قسم أول، وبعدها نزّلها.", "cv-note--warn"));
      return;
    }
    const found = issues();
    if (!anyway && found.list.length) {
      const box = el("div", "cv-check-box");
      const ul = el("ul");
      for (const t of found.list) ul.append(el("li", "", t));
      const fix = button("il-btn il-btn--primary il-btn--sm", "ارجع أصلّحها", () => { show(); goStep(found.step); });
      const go = button("il-btn il-btn--quiet il-btn--sm cv-anyway", "نزّل على أي حال", () => start(true));
      box.append(el("p", "cv-check-h", "قبل التنزيل"), ul, actions(fix, go));
      show(box);
      fix.focus({ preventScroll: true });
      return;
    }
    make(found.clean);
  }

  async function make(doc) {
    const mine = (version += 1);
    const template = getData().template;
    busy = true;
    primary.disabled = true;
    primary.textContent = "جاري تجهيز الملف…";
    show();
    try {
      const lib = await loadPdf(pdfSrc);
      const out = await lib.make(doc, template);
      if (mine !== version) return; // the CV changed while we were drawing it
      file = { blob: out.blob, name: fileName(doc), pages: out.pages, template };
      ready();
    } catch (e) {
      if (mine !== version) return;
      show(line("ما قدرنا نجهّز الملف. تأكد من الاتصال وحاول مرة ثانية، أو انسخ سيرتك كنص والصقها في Word.", "cv-note--warn"));
    } finally {
      busy = false;
      primary.disabled = false;
      primary.textContent = "نزّل PDF";
    }
  }

  function save() {
    const url = URL.createObjectURL(file.blob);
    const a = document.createElement("a"); // never attached: the click stays here
    a.href = url;
    a.download = file.name;
    a.rel = "noopener";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    // the link is never attached, so the page listener does not see it; a fixed label: the file name holds the visitor's name
    try { if (window.flTrack) window.flTrack("file_download", { file_name: "cv.pdf" }, "Download", { content_id: "fluentia_file", content_name: "cv.pdf" }); } catch (e) { /* analytics only */ }
    track("cv_pdf_download", { template: file.template, pages: file.pages });
  }

  function ready() {
    const size = `${count(file.pages, "صفحة واحدة", "صفحتين", "صفحات", "صفحة")}، ${Math.round(file.blob.size / 1024)} كيلوبايت`;
    const kids = [];
    let share = null;
    try {
      const f = new File([file.blob], file.name, { type: "application/pdf" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) {
        share = button(`il-btn il-btn--sm ${embedded ? "il-btn--primary" : "il-btn--secondary"} cv-share`, "شارك الملف أو احفظه", async () => {
          try {
            await navigator.share({ files: [f] });
            track("cv_pdf_share", { template: file.template });
          } catch (e) {
            if (e && e.name !== "AbortError") show(...kids, line("ما فتحت المشاركة في هذا المتصفح. انسخ سيرتك كنص، أو افتح الصفحة في Safari أو Chrome.", "cv-note--warn"));
          }
        });
      }
    } catch (e) { /* no File constructor: no sharing */ }
    if (embedded) {
      kids.push(
        line(`ملفك جاهز (${size})، لكن متصفح هذا التطبيق غالباً لا يحفظ الملفات.`, "cv-note--warn"),
        ...(share ? [actions(share)] : []),
        line("أو انسخ سيرتك كنص، أو من قائمة التطبيق اختر «فتح في المتصفح». انتبه: اللي كتبته محفوظ هنا وما ينتقل معك، فانسخه أول."),
        actions(button("il-btn il-btn--quiet il-btn--sm cv-again", "جرّب التنزيل", save)),
      );
    } else {
      const done = line(`ملفك جاهز (${size}) وطلبنا من متصفحك ينزّله باسم `, "cv-note--ok");
      const name = el("bdi", "cv-file", file.name);
      name.dir = "ltr";
      done.append(name);
      kids.push(
        done,
        actions(button("il-btn il-btn--quiet il-btn--sm cv-again", "ما نزل؟ نزّله مرة ثانية", save), ...(share ? [share] : [])),
      );
    }
    show(...kids);
    offer();
    if (!embedded) save();
    else track("cv_pdf_inapp", { template: file.template });
  }

  async function copy() {
    if (!hasContent(getData())) {
      show(line("السيرة فاضية. اكتب فيها أول، وبعدها انسخها.", "cv-note--warn"));
      return;
    }
    const data = getData();
    const doc = buildCv(data);
    const text = plainText(doc);
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = oldCopy(text); }
    const blanks = blankCount(doc);
    const note = [blanks ? "فيه فراغات بين أقواس [ ] عبّيها قبل ما ترسله." : "", cleanDoc(doc).arabic.length ? "فيه حروف عربية، بدّلها بالإنجليزي قبل ما ترسله." : "", data.sample ? "وانتبه: هذي بيانات المثال." : ""].filter(Boolean).join(" ");
    const box = () => {
      const t = el("textarea", "il-input cv-copy-box");
      t.readOnly = true;
      t.dir = "ltr";
      t.lang = "en";
      t.rows = 10;
      t.value = text;
      t.setAttribute("aria-label", "نص السيرة");
      return t;
    };
    if (ok) {
      const reveal = button("il-btn il-btn--quiet il-btn--sm", "ما انلصق؟ اعرض النص", () => {
        const t = box();
        reveal.replaceWith(t);
        t.focus();
        t.select();
        t.scrollTop = 0;
      });
      show(line(`انتسخ النص. ${note}`.trim(), "cv-note--ok"), reveal);
      offer();
    } else {
      const t = box();
      show(line("متصفحك منع النسخ التلقائي. النص محدد تحت: اضغط عليه مطوّلاً واختر «نسخ».", "cv-note--warn"), t);
      t.focus();
      t.select();
      t.scrollTop = 0;
    }
    track("cv_text_copy", { result: ok ? "copied" : "manual" });
  }

  function oldCopy(text) {
    const t = document.createElement("textarea");
    t.value = text;
    t.readOnly = true;
    t.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.append(t);
    t.select();
    t.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    t.remove();
    return ok;
  }

  /** The CV changed: whatever was made or copied is out of date. */
  return {
    stale() {
      version += 1;
      if (!status.firstChild) return;
      const had = !!file;
      file = null;
      show(...(had ? [line("عدّلت السيرة أو شكلها. نزّلها من جديد عشان يطلع الملف محدّث.")] : []));
    },
    reset() { version += 1; file = null; show(); },
  };
}
