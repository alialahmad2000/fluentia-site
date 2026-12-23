/* /tools/cv — the CV builder (static page, no framework). scripts/guide/cv-page.mjs bundles this with cv.css.
 * Rules: what the visitor types stays in this browser (localStorage) and is only ever written with textContent/value.
 * Events carry step ids and helper kinds, never typed text. No ad pixel is loaded on this page (data-no-ads), and
 * the whole app is blocked in PostHog's recording. */
import "./cv.css";
import { load, save, forget, emptyData, sampleData, hasContent, newItem, blanksIn, TEMPLATES, LIMITS, BLANK_RE, ARABIC_RE } from "./model.js";
import { buildCv, splitSkills } from "./document.js";
import { renderCv, el } from "./render.js";
import { FIELDS, WORK_TYPES, LEVELS } from "./phrases.js";
import { createExport } from "./export.js";

const STEPS = [
  { id: "contact", ar: "بيانات التواصل", hint: "اسمك وكيف يوصلون لك. لا تضيف صورة ولا رقم هوية ولا ديانة ولا حالة اجتماعية." },
  { id: "summary", ar: "النبذة المهنية", hint: "3 إلى 4 أسطر: تخصصك، خبرتك، وأقوى شيء عندك. اختر مجالك وابدأ من جملة جاهزة." },
  { id: "experience", ar: "الخبرة العملية", hint: "ابدأ بالأحدث. لكل وظيفة 3 إلى 5 نقاط، وكل نقطة تبدأ بفعل. ما عندك خبرة؟ اكتب التدريب التعاوني أو تخطّ الخطوة." },
  { id: "education", ar: "التعليم", hint: "من الأحدث إلى الأقدم. حديث التخرج يكتب المعدل إذا كان مرتفعاً." },
  { id: "skills", ar: "المهارات", hint: "مهارات محددة تقدر تثبتها: برامج وأنظمة ومهارات مجالك، مو صفات عامة." },
  { id: "certificates", ar: "الشهادات والدورات", hint: "الشهادات المهنية والدورات المهمة، مع السنة. ما عندك؟ تخطّ الخطوة." },
  { id: "languages", ar: "اللغات", hint: "اللغة ومستواك فيها بصدق، لأنهم ممكن يختبرونك في المقابلة." },
];

const root = document.getElementById("cv-app");
if (root) start(root);

function track(name, params) {
  try { if (window.flTrack) window.flTrack(name, params || {}); } catch (e) { /* measurement never breaks the tool */ }
}

function start(app) {
  const saved = load();
  let data = saved.data;
  let step = Math.min(Math.max(saved.step, 0), STEPS.length - 1);
  let view = "form";
  let zoom = "page";
  let storageOk = save(data, step);
  let started = false;
  let saveTimer = 0, drawTimer = 0;
  const openHelper = new Map(); // job id → { type, tense }

  const button = (cls, text, onClick) => {
    const b = el("button", cls, text);
    b.type = "button";
    if (onClick) b.addEventListener("click", onClick);
    return b;
  };
  /** Two taps for anything that destroys text (window.confirm is silent in some in-app browsers). */
  const armed = (btn, question, needsAsk, action) => {
    const label = btn.textContent;
    let on = false, timer = 0;
    btn.addEventListener("click", () => {
      if (!on && needsAsk()) {
        on = true;
        btn.textContent = question;
        btn.classList.add("is-armed");
        timer = setTimeout(() => { on = false; btn.textContent = label; btn.classList.remove("is-armed"); }, 6000);
        return;
      }
      clearTimeout(timer);
      on = false;
      btn.textContent = label;
      btn.classList.remove("is-armed");
      action();
    });
    return btn;
  };

  // ── saving + preview ──────────────────────────────────────────────────────
  const persist = () => { clearTimeout(saveTimer); storageOk = save(data, step); storageNote.hidden = storageOk; };
  const changed = () => {
    if (!started) { started = true; track("cv_start", { step: STEPS[step].id }); }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 250);
    clearTimeout(drawTimer);
    drawTimer = setTimeout(draw, 120);
    paintProgress();
    exporter.stale();
  };
  window.addEventListener("pagehide", persist);

  // ── shell ─────────────────────────────────────────────────────────────────
  app.textContent = "";
  const live = el("p", "cv-sr");
  live.setAttribute("aria-live", "polite");
  const say = (msg) => { live.textContent = ""; setTimeout(() => { live.textContent = msg; }, 30); };

  const bar = el("div", "cv-bar");
  bar.append(el("p", "cv-privacy", "اللي تكتبه يبقى في هذا المتصفح فقط، وما ينرسل لنا ولا لأي أحد."));
  const actions = el("div", "cv-bar-actions");
  const sampleBtn = armed(button("cv-chip", "عبّي بمثال"), "يمسح اللي كتبته، أكيد؟", () => hasContent(data) && !data.sample, () => {
    data = sampleData(data.template);
    openHelper.clear();
    exporter.reset();
    persist(); paintAll(); track("cv_sample");
    say("انعبّت الخانات بمثال");
  });
  const clearBtn = armed(button("cv-chip", "امسح كل شيء"), "متأكد؟ امسح الكل", () => hasContent(data), () => {
    const template = data.template;
    data = emptyData();
    data.template = template;
    openHelper.clear();
    exporter.reset();
    forget(); step = 0; persist(); paintAll(); track("cv_clear");
    say("انمسح كل شيء");
  });
  actions.append(sampleBtn, clearBtn);
  bar.append(actions);
  const storageNote = el("p", "cv-note cv-note--warn", "متصفحك ما يسمح بالحفظ (وضع التصفح الخاص مثلاً). كمّل عادي، بس لا تحدّث الصفحة ولا تقفلها قبل ما تخلص.");
  storageNote.hidden = storageOk;

  const switcher = el("div", "cv-switch");
  switcher.setAttribute("role", "group");
  switcher.setAttribute("aria-label", "التعبئة أو المعاينة");
  const toForm = button("cv-switch-btn", "التعبئة", () => go({ view: "form" }));
  const toPreview = button("cv-switch-btn", "المعاينة", () => go({ view: "preview" }));
  switcher.append(toForm, toPreview);

  const grid = el("div", "cv-grid");
  const formCol = el("div", "cv-formcol");
  const progress = el("div", "cv-progress");
  const card = el("section", "cv-card");
  const nav = el("div", "cv-nav");
  formCol.append(progress, card, nav);

  const previewCol = el("div", "cv-previewcol");
  const picker = el("div", "cv-templates");
  picker.setAttribute("role", "group");
  picker.setAttribute("aria-label", "شكل السيرة");
  const tplNote = el("p", "cv-tpl-note");
  const zoomBtn = button("cv-chip cv-zoom", "", () => { zoom = zoom === "page" ? "read" : "page"; draw(); });
  const status = el("div", "cv-status");
  const stage = el("div", "cv-stage");
  const paper = el("div", "cv-paper");
  stage.append(paper);
  const exportSlot = el("div", "cv-export");
  exportSlot.setAttribute("data-cv-export", "");
  const exporter = createExport({
    slot: exportSlot,
    pdfSrc: app.dataset.pdf,
    getData: () => data,
    goStep: (id) => go({ step: Math.max(0, STEPS.findIndex((s) => s.id === id)), view: "form" }),
    track,
  });
  const backToForm = button("il-btn il-btn--secondary il-btn--sm cv-back-form", "ارجع للتعبئة", () => go({ view: "form" }));
  previewCol.append(picker, tplNote, exportSlot, status, zoomBtn, stage, backToForm);
  grid.append(formCol, previewCol);
  app.append(bar, storageNote, switcher, grid, live);

  for (const tpl of TEMPLATES) {
    const b = button("cv-tpl", "", () => { data.template = tpl.id; persist(); draw(); exporter.stale(); track("cv_template", { template: tpl.id }); });
    const mini = el("span", `cv-mini cv-mini--${tpl.id}`);
    mini.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 6; i += 1) mini.append(el("i"));
    b.append(mini, el("span", "cv-tpl-name", tpl.ar));
    b.dataset.tpl = tpl.id;
    picker.append(b);
  }

  // ── navigation (the browser's back button goes back one step) ─────────────
  const state = () => ({ cv: { step, view } });
  const apply = (next, focus) => {
    const stepChanged = next.step !== undefined && next.step !== step;
    const viewChanged = next.view !== undefined && next.view !== view;
    if (next.step !== undefined) step = next.step;
    if (next.view !== undefined) view = next.view;
    persist();
    app.dataset.view = view;
    toForm.setAttribute("aria-pressed", String(view === "form"));
    toPreview.setAttribute("aria-pressed", String(view === "preview"));
    if (stepChanged) paintStep();
    draw();
    if (focus && (stepChanged || viewChanged)) {
      if (app.getBoundingClientRect().top < 0) switcher.offsetParent ? window.scrollTo(0, window.scrollY + app.getBoundingClientRect().top - 72) : app.scrollIntoView();
      const target = view === "form" ? card.querySelector(".cv-step-title") : previewCol.querySelector('.cv-tpl[aria-pressed="true"]');
      if (target) target.focus({ preventScroll: true });
    }
  };
  function go(next) {
    const before = `${step}/${view}`;
    apply(next, true);
    if (before === `${step}/${view}`) return;
    try { window.history.pushState(state(), ""); } catch (e) { /* some in-app browsers limit history */ }
    if (next.step !== undefined) track("cv_step", { step: STEPS[step].id });
    if (next.view === "preview") track("cv_preview");
  }
  window.addEventListener("popstate", (ev) => {
    const s = ev.state && ev.state.cv;
    if (s) apply(s, true);
  });

  // ── fields ────────────────────────────────────────────────────────────────
  let uid = 0;
  function field(obj, key, { label, hint, ex, area, max = 120, english = true, type = "text", inputmode, autocomplete = "off", onInput } = {}) {
    const wrap = el("div", "il-field cv-field");
    const id = `cv-f${(uid += 1)}`;
    const lab = el("label", "", label);
    lab.htmlFor = id;
    const input = el(area ? "textarea" : "input", "il-input");
    input.id = id;
    if (!area) input.type = type;
    if (inputmode) input.inputMode = inputmode;
    input.autocomplete = autocomplete;
    input.maxLength = max;
    if (english) { input.dir = "ltr"; input.lang = "en"; }
    if (ex) input.placeholder = ex;
    input.value = obj[key];
    wrap.append(lab, input);
    const notes = el("div", "cv-field-notes");
    notes.id = `${id}-n`;
    const described = [notes.id];
    if (hint) { const h = el("p", "cv-hint", hint); h.id = `${id}-h`; wrap.append(h); described.push(h.id); }
    input.setAttribute("aria-describedby", described.join(" "));
    wrap.append(notes);
    const check = () => {
      notes.textContent = "";
      if (english && ARABIC_RE.test(input.value)) notes.append(el("p", "cv-warn", "فيه حروف أو أرقام عربية، والسيرة بالإنجليزي. اكتبها بالإنجليزي عشان ما تطلع غلط."));
      const blanks = input.value.match(BLANK_RE);
      if (blanks) {
        const b = button("cv-blank-btn", "", () => selectBlank(input));
        const code = el("bdi", "", blanks[0]);
        code.dir = "ltr";
        b.append(`باقي ${blanks.length === 1 ? "فراغ" : blanks.length === 2 ? "فراغين" : `${blanks.length} فراغات`}، اضغط وعبّي: `, code);
        notes.append(b);
      }
      if (area) grow(input);
    };
    input.addEventListener("input", () => { obj[key] = input.value; check(); if (onInput) onInput(input); changed(); });
    check();
    wrap.input = input;
    return wrap;
  }
  const grow = (t) => { if (!t.offsetParent) return; t.style.height = "auto"; t.style.height = `${t.scrollHeight + 2}px`; };
  function selectBlank(input) {
    BLANK_RE.lastIndex = 0;
    const m = BLANK_RE.exec(input.value);
    BLANK_RE.lastIndex = 0;
    input.focus();
    if (m) try { input.setSelectionRange(m.index, m.index + m[0].length); } catch (e) { /* email-like inputs have no ranges */ }
  }
  const row = (...kids) => { const r = el("div", "cv-row"); r.append(...kids); return r; };

  // ── lists: add, delete, move ──────────────────────────────────────────────
  function listControls(list, i, name, redraw) {
    const items = data[list];
    const c = el("div", "cv-item-actions");
    const move = (to, dir) => {
      [items[i], items[to]] = [items[to], items[i]];
      changed(); redraw();
      const b = card.querySelector(`[data-item="${items[to].id}"] [data-move="${dir}"]:not([disabled])`) || card.querySelector(`[data-item="${items[to].id}"] [data-move]:not([disabled])`);
      if (b) b.focus();
      say("تغيّر الترتيب");
    };
    if (items.length > 1) {
      const up = button("cv-icon", "↑", () => move(i - 1, "up"));
      up.dataset.move = "up";
      up.setAttribute("aria-label", `ارفع ${name} فوق`);
      up.disabled = i === 0;
      const down = button("cv-icon", "↓", () => move(i + 1, "down"));
      down.dataset.move = "down";
      down.setAttribute("aria-label", `نزّل ${name} تحت`);
      down.disabled = i === items.length - 1;
      c.append(up, down);
    }
    const filled = () => Object.entries(items[i]).some(([k, v]) => k !== "id" && k !== "current" && (Array.isArray(v) ? v.some((x) => x.trim()) : String(v).trim()));
    c.append(armed(button("cv-del", "احذف"), "متأكد؟ احذف", filled, () => {
      items.splice(i, 1);
      changed(); redraw();
      const next = card.querySelector(".cv-add");
      if (next) next.focus();
      say("انحذف");
    }));
    return c;
  }
  function listStep(body, list, { itemName, addLabel, build }) {
    const wrap = el("div", "cv-items");
    body.append(wrap);
    const redraw = () => {
      wrap.textContent = "";
      data[list].forEach((item, i) => {
        const box = el("fieldset", "cv-item");
        box.dataset.item = item.id;
        const head = el("legend", "cv-item-head", `${itemName} ${i + 1}`);
        box.append(head, listControls(list, i, `${itemName} ${i + 1}`, redraw), ...build(item, redraw));
        wrap.append(box);
      });
      const add = button("cv-add", `＋ ${addLabel}`, () => {
        data[list].push(newItem[list]());
        changed(); redraw();
        const first = wrap.querySelector(`[data-item="${data[list][data[list].length - 1].id}"] .il-input`);
        if (first) first.focus();
      });
      if (data[list].length < LIMITS[list]) wrap.append(add);
      wrap.querySelectorAll("textarea").forEach(grow);
    };
    redraw();
    return redraw;
  }

  // ── steps ─────────────────────────────────────────────────────────────────
  function fieldSelect(label, onChange) {
    const wrap = el("div", "il-field cv-field");
    const id = `cv-f${(uid += 1)}`;
    const lab = el("label", "", label);
    lab.htmlFor = id;
    const sel = el("select", "il-input");
    sel.id = id;
    sel.append(new Option("اختر مجالك", ""));
    for (const f of FIELDS) sel.append(new Option(f.ar, f.id));
    sel.value = data.summary.field;
    sel.addEventListener("change", () => { data.summary.field = sel.value; changed(); onChange(); });
    wrap.append(lab, sel);
    return wrap;
  }

  const BUILD = {
    contact(body) {
      const c = data.contact;
      body.append(
        field(c, "name", { label: "الاسم الكامل", ex: "Sara Ahmed Alharbi", max: 80, autocomplete: "name", hint: "بالإنجليزي، مثل ما هو في جوازك." }),
        field(c, "title", { label: "المسمى الوظيفي", ex: "Accountant", max: 80, hint: "وظيفتك أو الوظيفة اللي تقدّم عليها." }),
        field(c, "city", { label: "المدينة", ex: "Riyadh, Saudi Arabia", max: 80 }),
        field(c, "phone", { label: "رقم الجوال", ex: "+966 5X XXX XXXX", max: 30, inputmode: "tel", autocomplete: "tel" }),
        field(c, "email", { label: "الإيميل", ex: "name@example.com", max: 80, inputmode: "email", autocomplete: "email", hint: "إيميل رسمي باسمك." }),
        field(c, "linkedin", { label: "LinkedIn (اختياري)", ex: "linkedin.com/in/your-name", max: 100, inputmode: "url" }),
      );
    },
    summary(body) {
      const area = field(data.summary, "text", { label: "النبذة (بالإنجليزي)", area: true, max: 900, ex: "Accountant with 3 years of experience in…", hint: "بدون ضمير I. عبّي الفراغات اللي بين الأقواس [ ] بمعلوماتك الصحيحة." });
      const starters = el("div", "cv-starters");
      const paint = () => {
        starters.textContent = "";
        const f = FIELDS.find((x) => x.id === data.summary.field);
        if (!f) return;
        for (const [key, label] of [["exp", "عندي خبرة"], ["grad", "حديث تخرج"]]) {
          const box = el("div", "cv-starter");
          const text = el("p", "cv-en", f[key]);
          text.dir = "ltr";
          text.lang = "en";
          const use = armed(button("cv-chip cv-chip--add", "استخدم هذي"), "يستبدل نبذتك، أكيد؟", () => !!data.summary.text.trim(), () => {
            data.summary.text = f[key];
            area.input.value = f[key];
            area.input.dispatchEvent(new Event("input"));
            selectBlank(area.input);
            track("cv_helper_insert", { type: "summary", field: f.id });
          });
          box.append(el("p", "cv-starter-h", label), text, use);
          starters.append(box);
        }
      };
      body.append(fieldSelect("مجالك", paint), starters, area);
      paint();
    },
    experience(body) {
      listStep(body, "experience", {
        itemName: "الوظيفة",
        addLabel: "أضف وظيفة",
        build: (job, redrawJobs) => {
          const end = field(job, "end", { label: "إلى", ex: "Feb 2023", max: 30 });
          const current = el("label", "cv-check");
          const box = el("input");
          box.type = "checkbox";
          box.checked = job.current;
          box.addEventListener("change", () => { job.current = box.checked; end.input.disabled = box.checked; const h = openHelper.get(job.id); if (h) h.tense = box.checked ? 1 : 0; changed(); paintHelper(); });
          end.input.disabled = job.current;
          current.append(box, el("span", "", "للحين أشتغل فيها"));

          const bullets = el("div", "cv-bullets");
          const paintBullets = () => {
            bullets.textContent = "";
            job.bullets.forEach((text, i) => {
              const proxy = { get v() { return job.bullets[i]; }, set v(x) { job.bullets[i] = x.replace(/\n/g, " "); } };
              const f = field(proxy, "v", { label: `النقطة ${i + 1}`, area: true, max: 300, ex: job.current ? "Prepare weekly reports for…" : "Prepared weekly reports for…" });
              f.classList.add("cv-bullet");
              f.input.rows = 2;
              f.input.addEventListener("keydown", (ev) => {
                if (ev.key !== "Enter" || ev.isComposing) return;
                ev.preventDefault();
                addBullet("", i + 1);
              });
              if (job.bullets.length > 1) {
                const del = armed(button("cv-del cv-bullet-del", "احذف"), "متأكد؟ احذف", () => !!job.bullets[i].trim(), () => {
                  job.bullets.splice(i, 1);
                  changed(); paintBullets();
                  (bullets.querySelectorAll("textarea")[Math.max(0, i - 1)] || addBtn).focus();
                });
                del.setAttribute("aria-label", `احذف النقطة ${i + 1}`);
                f.append(del);
              }
              bullets.append(f);
            });
            bullets.querySelectorAll("textarea").forEach(grow);
          };
          /** Put text in a new bullet (or the first empty one), focus it, select the first blank. */
          function addBullet(text, at) {
            let i = text ? job.bullets.findIndex((b) => !b.trim()) : -1;
            if (i < 0) {
              if (job.bullets.length >= LIMITS.bullets) { say("وصلت أقصى عدد من النقاط"); return; }
              i = at === undefined ? job.bullets.length : at;
              job.bullets.splice(i, 0, text);
            } else job.bullets[i] = text;
            changed(); paintBullets();
            const input = bullets.querySelectorAll("textarea")[i];
            if (BLANK_RE.test(text)) { BLANK_RE.lastIndex = 0; selectBlank(input); }
            else { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
            BLANK_RE.lastIndex = 0;
          }
          const addBtn = button("cv-add cv-add--sm", "＋ نقطة فاضية", () => addBullet(""));

          const helper = el("div", "cv-helper");
          const toggle = button("cv-helper-toggle", "جمل وأفعال جاهزة", () => {
            if (openHelper.has(job.id)) openHelper.delete(job.id);
            else openHelper.set(job.id, { type: "", tense: job.current ? 1 : 0 });
            paintHelper();
          });
          const panel = el("div", "cv-helper-panel");
          panel.id = `cv-help-${job.id}`;
          toggle.setAttribute("aria-controls", panel.id);
          helper.append(toggle, panel);
          function paintHelper() {
            const h = openHelper.get(job.id);
            toggle.setAttribute("aria-expanded", String(!!h));
            panel.hidden = !h;
            panel.textContent = "";
            if (!h) return;
            const refocus = (sel) => { paintHelper(); const n = panel.querySelector(sel); if (n) n.focus(); };
            panel.append(el("p", "cv-hint", "1. اختر نوع شغلك"));
            const types = el("div", "cv-chips");
            for (const w of WORK_TYPES) {
              const b = button("cv-chip", w.ar, () => { h.type = w.id; refocus(`[data-type="${w.id}"]`); });
              b.dataset.type = w.id;
              b.setAttribute("aria-pressed", String(h.type === w.id));
              types.append(b);
            }
            panel.append(types);
            const w = WORK_TYPES.find((x) => x.id === h.type);
            if (!w) return;
            if (job.current) {
              panel.append(el("p", "cv-hint", "زمن الفعل"));
              const tense = el("div", "cv-chips");
              for (const [n, label] of [[1, "مهمة مستمرة (مضارع)"], [0, "إنجاز خلص (ماضي)"]]) {
                const b = button("cv-chip", label, () => { h.tense = n; refocus(`[data-tense="${n}"]`); });
                b.dataset.tense = n;
                b.setAttribute("aria-pressed", String(h.tense === n));
                tense.append(b);
              }
              panel.append(tense);
            }
            const tense = job.current ? h.tense : 0;
            panel.append(el("p", "cv-hint", "2. اضغط جملة وعبّي فراغاتها"));
            for (const line of w.lines) {
              const b = button("cv-line", line[tense], () => { addBullet(line[tense]); track("cv_helper_insert", { type: "bullet", work: w.id }); say("انضافت النقطة"); });
              b.dir = "ltr";
              b.lang = "en";
              panel.append(b);
            }
            panel.append(el("p", "cv-hint", "أو ابدأ بفعل واكمل الجملة بنفسك"));
            const verbs = el("div", "cv-chips cv-chips--en");
            verbs.dir = "ltr";
            for (const v of w.verbs) verbs.append(button("cv-chip", v[tense], () => { addBullet(`${v[tense]} `); track("cv_helper_insert", { type: "verb", work: w.id }); }));
            panel.append(verbs);
          }
          paintBullets();
          paintHelper();
          return [
            field(job, "title", { label: "المسمى الوظيفي", ex: "Junior Accountant", max: 100 }),
            field(job, "employer", { label: "جهة العمل", ex: "Company name", max: 120 }),
            field(job, "city", { label: "المدينة", ex: "Jeddah", max: 60 }),
            row(field(job, "start", { label: "من", ex: "Jan 2022", max: 30 }), end),
            current,
            el("p", "cv-sub", "المهام والإنجازات"),
            bullets, addBtn, helper,
          ];
        },
      });
    },
    education(body) {
      listStep(body, "education", {
        itemName: "المؤهل",
        addLabel: "أضف مؤهل",
        build: (x) => [
          field(x, "degree", { label: "الدرجة والتخصص", ex: "Bachelor of Accounting", max: 120, hint: "Bachelor = بكالوريوس، Diploma = دبلوم، Master = ماجستير، High School Certificate = ثانوية" }),
          field(x, "school", { label: "الجامعة أو الجهة", ex: "King Saud University", max: 120 }),
          row(field(x, "city", { label: "المدينة", ex: "Riyadh", max: 60 }), field(x, "year", { label: "سنة التخرج", ex: "2024", max: 20, inputmode: "numeric" })),
          field(x, "note", { label: "المعدل أو مشروع التخرج (اختياري)", ex: "GPA: 4.5 / 5", max: 160 }),
        ],
      });
    },
    skills(body) {
      const area = field(data, "skills", { label: "مهاراتك (بالإنجليزي)", area: true, max: 900, ex: "Microsoft Excel, SAP, Financial reporting", hint: "افصل بين كل مهارة والثانية بفاصلة.", onInput: () => mark() });
      const chips = el("div", "cv-chips cv-chips--en");
      chips.dir = "ltr";
      const has = (s) => splitSkills(data.skills).some((x) => x.toLowerCase() === s.toLowerCase());
      const mark = () => chips.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(has(b.textContent))));
      const paint = () => {
        chips.textContent = "";
        const f = FIELDS.find((x) => x.id === data.summary.field);
        note.hidden = !f;
        for (const s of f ? f.skills : []) {
          chips.append(button("cv-chip", s, () => {
            const list = splitSkills(data.skills);
            data.skills = (has(s) ? list.filter((x) => x.toLowerCase() !== s.toLowerCase()) : [...list, s]).join(", ");
            area.input.value = data.skills;
            area.input.dispatchEvent(new Event("input"));
            if (has(s)) track("cv_helper_insert", { type: "skill", field: f.id });
          }));
        }
        mark();
      };
      const note = el("p", "cv-hint", "اضغط على المهارة عشان تنضاف. اختر بس اللي تعرفه فعلاً.");
      body.append(fieldSelect("اقتراحات حسب مجالك", paint), note, chips, area);
      paint();
    },
    certificates(body) {
      listStep(body, "certificates", {
        itemName: "الشهادة",
        addLabel: "أضف شهادة أو دورة",
        build: (x) => [
          field(x, "name", { label: "اسم الشهادة أو الدورة", ex: "Certified Management Accountant (CMA)", max: 140 }),
          row(field(x, "issuer", { label: "الجهة", ex: "IMA", max: 100 }), field(x, "year", { label: "السنة", ex: "2025", max: 20, inputmode: "numeric" })),
        ],
      });
    },
    languages(body) {
      const quick = el("div", "cv-chips");
      const redraw = listStep(body, "languages", {
        itemName: "اللغة",
        addLabel: "أضف لغة",
        build: (x) => {
          const wrap = el("div", "il-field cv-field");
          const id = `cv-f${(uid += 1)}`;
          const lab = el("label", "", "المستوى");
          lab.htmlFor = id;
          const sel = el("select", "il-input");
          sel.id = id;
          sel.dir = "ltr";
          sel.append(new Option("—", ""));
          for (const l of LEVELS) sel.append(new Option(l, l));
          sel.value = x.level;
          sel.addEventListener("change", () => { x.level = sel.value; changed(); });
          wrap.append(lab, sel);
          return [field(x, "name", { label: "اللغة", ex: "English", max: 40 }), wrap];
        },
      });
      for (const [name, level, label] of [["Arabic", "Native", "＋ العربية (لغتك الأم)"], ["English", "", "＋ الإنجليزية"]]) {
        quick.append(button("cv-chip cv-chip--add", label, () => {
          if (!data.languages.some((l) => l.name.trim().toLowerCase() === name.toLowerCase())) {
            data.languages.push({ ...newItem.languages(), name, level });
            changed(); redraw();
          }
          say("انضافت اللغة");
        }));
      }
      body.prepend(quick);
    },
  };

  const DONE = {
    contact: () => !!data.contact.name.trim(),
    summary: () => !!data.summary.text.trim(),
    experience: () => data.experience.some((x) => x.title.trim() || x.bullets.some((b) => b.trim())),
    education: () => data.education.some((x) => x.degree.trim() || x.school.trim()),
    skills: () => !!data.skills.trim(),
    certificates: () => data.certificates.some((x) => x.name.trim()),
    languages: () => data.languages.some((x) => x.name.trim()),
  };

  function paintProgress() {
    progress.querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("is-done", DONE[STEPS[i].id]());
    });
  }

  function paintStep() {
    const s = STEPS[step];
    progress.textContent = "";
    const count = el("p", "cv-count", `الخطوة ${step + 1} من ${STEPS.length}`);
    const dots = el("div", "cv-dots");
    STEPS.forEach((x, i) => {
      const b = button("cv-dot", "", () => go({ step: i }));
      b.setAttribute("aria-label", `الخطوة ${i + 1}: ${x.ar}`);
      if (i === step) b.setAttribute("aria-current", "step");
      b.append(el("span"));
      dots.append(b);
    });
    progress.append(count, dots);
    paintProgress();

    card.textContent = "";
    const h = el("h2", "cv-step-title", s.ar);
    h.tabIndex = -1;
    h.id = "cv-step-title";
    card.setAttribute("aria-labelledby", h.id);
    const body = el("div", "cv-step-body");
    card.append(h, el("p", "cv-step-hint", s.hint), body);
    BUILD[s.id](body);
    body.querySelectorAll("textarea").forEach(grow);

    nav.textContent = "";
    const last = step === STEPS.length - 1;
    const next = button("il-btn il-btn--primary cv-next", last ? "شوف سيرتك" : `التالي: ${STEPS[step + 1] ? STEPS[step + 1].ar : ""}`, () => {
      if (!last) return go({ step: step + 1 });
      track("cv_finish");
      if (window.matchMedia("(max-width: 1023px)").matches) return go({ view: "preview" });
      previewCol.scrollIntoView({ block: "start" });
      picker.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    });
    nav.append(next);
    if (step > 0) nav.append(button("il-btn il-btn--quiet il-btn--sm", "السابق", () => go({ step: step - 1 })));
  }

  // ── preview ───────────────────────────────────────────────────────────────
  const A4_W = 794, A4_H = 1123;
  function draw() {
    clearTimeout(drawTimer);
    const tpl = TEMPLATES.find((x) => x.id === data.template);
    picker.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tpl === tpl.id)));
    tplNote.textContent = tpl.note;
    const sheet = renderCv(buildCv(data), tpl.id);
    paper.textContent = "";
    paper.append(sheet);
    const fluid = zoom === "read" && window.matchMedia("(max-width: 1023px)").matches;
    paper.classList.toggle("is-fluid", fluid);
    stage.classList.toggle("is-fluid", fluid);
    zoomBtn.textContent = fluid ? "اعرض الصفحة كاملة" : "كبّر الخط للقراءة";
    zoomBtn.setAttribute("aria-pressed", String(fluid));

    status.textContent = "";
    if (data.sample) status.append(el("p", "cv-note cv-note--warn", "هذا مثال. امسحه أو بدّل كل معلومة فيه بمعلوماتك قبل ما ترسله لأي جهة."));
    const blanks = blanksIn(data);
    if (blanks.length) {
      const p = el("p", "cv-note cv-note--warn", `باقي ${blanks.length === 1 ? "فراغ واحد" : blanks.length === 2 ? "فراغين" : `${blanks.length} فراغات`} ما عبّيتها، وهي المظلّلة في السيرة.`);
      status.append(p);
    }
    fit(fluid);
  }
  function fit(fluid) {
    if (!stage.offsetWidth) return; // the preview is hidden (phones, form view): fitted when it shows
    paper.style.transform = "";
    stage.style.height = "";
    if (fluid) return;
    const scale = Math.min(1, stage.clientWidth / A4_W);
    const height = paper.offsetHeight;
    paper.style.transform = `scale(${scale})`;
    stage.style.height = `${Math.ceil(height * scale) + 2}px`;
    const pages = Math.ceil((height - 4) / A4_H);
    for (let n = 1; n < pages; n += 1) {
      const line = el("div", "cv-break");
      line.style.top = `${n * A4_H}px`;
      line.append(el("span", "", `هنا تقريباً تبدأ الصفحة ${n + 1}`));
      paper.append(line);
    }
    if (pages === 2) status.append(el("p", "cv-note", "سيرتك صارت صفحتين تقريباً. صفحة وحدة تكفي لحديث التخرج."));
    if (pages > 2) status.append(el("p", "cv-note cv-note--warn", "سيرتك أطول من صفحتين. اختصر النقاط الأقدم."));
  }
  let width = 0;
  const refit = () => { if (stage.offsetWidth !== width) { width = stage.offsetWidth; draw(); } };
  if ("ResizeObserver" in window) new ResizeObserver(() => window.requestAnimationFrame(refit)).observe(stage);
  else window.addEventListener("resize", refit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);

  function paintAll() { paintStep(); draw(); }

  app.dataset.view = view;
  toForm.setAttribute("aria-pressed", "true");
  toPreview.setAttribute("aria-pressed", "false");
  app.classList.add("is-ready");
  paintAll();
  try { window.history.replaceState(state(), ""); } catch (e) { /* see go() */ }
}
