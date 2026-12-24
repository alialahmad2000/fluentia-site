// The «راسلنا» panel (vanilla DOM, loaded on the first tap; React pages and static pages use the same file).
// Honesty rule: a message is drawn as sent only after the server, or the fallback store, has said it is saved.
// Everything a person or the team typed is rendered with textContent, never as HTML.
import "./chat.css";
import { ENDPOINT, FALLBACK, STORE_KEY, load, save } from "./config";
import { STRINGS, TOPICS, STUDENT_TOPIC } from "./strings";
import { parseContact, isQaContact } from "./contact-field";
import { CONTACT, telHref } from "../lib/contact";
import { lockScroll, unlockScroll, popOverlayEntry } from "../lib/scrollLock";
import { track } from "../lib/track";
import { getAttribution, touchPayload } from "../lib/attribution";
import { getVisitorId } from "../utils/affiliateTracking";

let ui = null; // the open panel

// ---- small helpers ----
function el(tag, cls, text, attrs) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
const newToken = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const newId = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

/** One POST. Network trouble, a timeout or a 5xx come back as {net:true}. */
async function call(body, url = ENDPOINT) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal });
    const json = await res.json().catch(() => null);
    if (!json || res.status >= 500) return { ok: false, error: "server_error", net: true };
    return json;
  } catch {
    return { ok: false, error: "network", net: true };
  } finally {
    clearTimeout(timer);
  }
}

function when(at, t) {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return "";
  const h = d.getHours();
  const time = `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${h < 12 ? t.am : t.pm}`;
  return d.toDateString() === new Date().toDateString() ? time : `${d.getDate()}/${d.getMonth() + 1} · ${time}`;
}

/** Forget the thread, keep what the person told us about themselves. */
const fresh = (s, extra) => ({ contact: s.contact, leads: s.leads, ...extra });

function build(lang) {
  const t = STRINGS[lang];
  const layer = el("div", "fc-layer", null, { dir: lang === "en" ? "ltr" : "rtl", lang });
  const scrim = el("div", "fc-scrim");
  const dialog = el("div", "fc-dialog", null, { role: "dialog", "aria-labelledby": "fc-title", tabindex: "-1" });

  const head = el("div", "fc-head");
  const titles = el("div");
  titles.append(el("h2", "fc-title", t.title, { id: "fc-title" }), el("p", "fc-sub", t.sub));
  const x = el("button", "fc-x", null, { type: "button", "aria-label": t.close });
  x.innerHTML = '<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg>';
  head.append(titles, x);

  const scroll = el("div", "fc-scroll");
  const list = el("div", "fc-list", null, { role: "log", "aria-live": "polite", "aria-relevant": "additions" });
  const after = el("div", "fc-after");

  // add-email (phone-only threads)
  const emailBox = el("div", "fc-email");
  const emailOpen = el("button", "fc-link", t.addEmail, { type: "button" });
  const emailForm = el("form", "fc-emailform", null, { novalidate: "" });
  const emailInput = el("input", "fc-input", null, { type: "email", autocomplete: "email", dir: "ltr", "aria-label": t.email, placeholder: "name@example.com", maxlength: "200" });
  const emailSave = el("button", "fc-btn", t.save, { type: "submit" });
  const emailErr = el("p", "fc-fielderr", null, { role: "alert" });
  emailForm.append(emailInput, emailSave, emailErr);
  emailForm.hidden = true;
  emailBox.append(emailOpen, emailForm);

  const closed = el("div", "fc-closed");
  const newChat = el("button", "fc-btn fc-btn--line", t.newChat, { type: "button" });
  closed.append(el("p", "fc-sys", t.closed), newChat);
  after.append(emailBox, closed);

  // first send: where do we reply?
  const contact = el("form", "fc-contact", null, { novalidate: "" });
  const contactInput = el("input", "fc-input", null, { type: "text", id: "fc-contact", autocomplete: "on", autocapitalize: "none", autocorrect: "off", spellcheck: "false", dir: "ltr", maxlength: "200" });
  const contactErr = el("p", "fc-fielderr", null, { id: "fc-contact-err", role: "alert" });
  const nameInput = el("input", "fc-input", null, { type: "text", id: "fc-name", autocomplete: "name", dir: "auto", maxlength: "80" });
  const submit = el("button", "fc-btn", t.submit, { type: "submit" });
  const edit = el("button", "fc-link", t.edit, { type: "button" });
  contact.append(el("h3", "fc-h", t.whereTitle), el("label", "fc-label", t.contact, { for: "fc-contact" }), contactInput, contactErr,
    el("label", "fc-label", t.name, { for: "fc-name" }), nameInput, submit, edit);

  const topics = el("div", "fc-topics", null, { role: "group", "aria-label": t.topics });
  t.topicLabels.forEach((label, i) => topics.append(el("button", "fc-chip", label, { type: "button", "data-topic": TOPICS[i], "aria-pressed": "false" })));
  const support = el("a", "fc-support", t.support, { href: "https://app.fluentia.academy", target: "_blank", rel: "noopener" });
  scroll.append(list, after, contact, topics, support);

  const error = el("div", "fc-error", null, { role: "alert" });
  const composer = el("form", "fc-composer", null, { novalidate: "" });
  const input = el("textarea", "fc-text", null, { rows: "1", maxlength: "2000", placeholder: t.placeholder, "aria-label": t.placeholder, dir: "auto" });
  const hp = el("input", "fc-hp", null, { type: "text", name: "fc_company", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
  const send = el("button", "fc-send", null, { type: "submit", "aria-label": t.send });
  send.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  composer.append(input, hp, send);

  dialog.append(head, scroll, error, composer);
  layer.append(scrim, dialog);
  return { t, lang, layer, scrim, dialog, x, scroll, list, emailBox, emailOpen, emailForm, emailInput, emailSave, emailErr, closed, newChat,
    contact, contactInput, contactErr, nameInput, submit, edit, topics, support, error, composer, input, hp, send };
}

export function open({ trigger, linkToken, setDot, onClose } = {}) {
  if (ui) {
    if (linkToken) ui.useLink(linkToken);
    ui.dialog.focus();
    return;
  }
  const lang = /^\/en(\/|$)/.test(location.pathname) ? "en" : "ar";
  const v = build(lang);
  const { t, input } = v;
  const small = window.matchMedia("(max-width: 759px)");
  const vv = window.visualViewport;
  let server = null; // {thread, messages}
  let step = "compose", busy = false, sending = null, notice = "", timer = 0, gen = 0, locked = false, pushed = false, gone = false;
  let activity = Date.now();

  const state = () => load();
  const draftText = () => input.value;
  if (state().draft) input.value = state().draft;
  const c = state().contact;
  if (c) { v.contactInput.value = c.value || ""; v.nameInput.value = c.name || ""; }

  // ---- errors ----
  function showError(text, { call: withCall, retry } = {}) {
    v.error.replaceChildren();
    if (!text) return;
    const p = el("p", null, text);
    v.error.append(p);
    if (withCall || retry) {
      const row = el("div", "fc-error-row");
      if (retry) { const b = el("button", "fc-link", t.retry, { type: "button" }); b.onclick = retry; row.append(b); }
      if (withCall) {
        const a = el("a", "fc-link", `${t.call} `, { href: telHref() });
        a.append(el("bdi", null, CONTACT.phoneDisplay, { dir: "ltr" }));
        row.append(a);
      }
      v.error.append(row);
    }
  }
  const failText = (r) => (r.error === "rate_limited" ? t.rate : r.error === "bad_message" ? t.badMessage : t.fail);
  const showFail = (r) => showError(failText(r), { call: r.error !== "bad_message" });

  // ---- drawing ----
  const nodes = new Map();
  function drawList(items) {
    const keep = new Set();
    let prev = null;
    for (const it of items) {
      const sig = `${it.key}|${it.cls}|${it.meta || ""}`;
      let n = nodes.get(sig);
      if (!n) {
        if (it.cls === "sys") n = el("p", "fc-sys", it.text);
        else {
          n = el("div", `fc-msg fc-msg--${it.cls}`);
          if (it.cls === "team") n.append(el("span", "fc-who", t.team));
          n.append(el("p", "fc-bubble", it.text, { dir: "auto" }));
          if (it.meta) n.append(el("span", "fc-meta", it.meta));
        }
        nodes.set(sig, n);
      }
      keep.add(sig);
      const at = prev ? prev.nextSibling : v.list.firstChild;
      if (n !== at) v.list.insertBefore(n, at);
      prev = n;
    }
    for (const [sig, n] of nodes) if (!keep.has(sig)) { n.remove(); nodes.delete(sig); }
  }

  let lastCount = -1;
  function render() {
    if (gone) return;
    const s = state();
    const items = [];
    const msgs = (server && server.messages) || [];
    const known = new Set(msgs.map((m) => m.client_message_id));
    for (const m of msgs) items.push({ key: m.id, cls: m.from === "team" ? "team" : "me", text: m.body, meta: when(m.at, t) });
    for (const m of s.fb || []) if (!known.has(m.cmid)) items.push({ key: m.cmid, cls: "me", text: m.body, meta: when(m.at, t) });
    const hasEmail = server ? server.thread.has_email : s.contact?.kind === "email";
    const first = items.findIndex((i) => i.cls === "me");
    if (first >= 0 && (s.phase === "live" || s.phase === "fallback")) items.splice(first + 1, 0, { key: "got", cls: "sys", text: hasEmail ? t.gotEmail : t.gotPhone });
    if (sending) items.push({ key: "sending", cls: "me fc-msg--pending", text: sending, meta: t.sending });
    if (step === "contact") items.push({ key: "draft", cls: "me fc-msg--pending", text: draftText().trim(), meta: busy ? t.sending : t.notSent });
    if (s.phase === "live" && !server && !items.length) items.push({ key: "loading", cls: "sys", text: t.loading });
    if (notice) items.push({ key: notice, cls: "sys", text: notice });
    drawList(items);

    const started = s.phase === "live" || s.phase === "fallback";
    v.emailBox.hidden = !(s.phase === "live" && server && !server.thread.has_email);
    v.closed.hidden = !(s.phase === "live" && server?.thread.status === "closed");
    v.contact.hidden = step !== "contact";
    v.composer.hidden = step === "contact";
    v.topics.hidden = started || step === "contact";
    v.support.hidden = started || s.topic !== STUDENT_TOPIC;
    for (const b of v.topics.children) b.setAttribute("aria-pressed", String(b.dataset.topic === s.topic));
    v.submit.disabled = busy;
    v.submit.textContent = busy ? t.sending : t.submit;
    v.send.disabled = busy || !input.value.trim();
    v.layer.classList.toggle("is-started", started || step === "contact");
    if (items.length !== lastCount) {
      lastCount = items.length;
      v.scroll.scrollTop = step === "contact" ? 0 : v.scroll.scrollHeight;
    }
    // a conversation longer than the panel can be scrolled from the keyboard
    if (v.scroll.scrollHeight > v.scroll.clientHeight + 1) v.scroll.setAttribute("tabindex", "0");
    else v.scroll.removeAttribute("tabindex");
    // a control that was just hidden takes the focus with it: keep it in the panel
    if (v.dialog.isConnected && document.activeElement === document.body) v.dialog.focus({ preventScroll: true });
  }
  const grow = () => {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight + 2, 132)}px`;
  };

  // ---- server answers ----
  function apply(r) {
    server = { thread: r.thread, messages: r.messages || [] };
    const s = state();
    s.phase = "live";
    s.threadId = r.thread.id;
    const known = new Set(server.messages.map((m) => m.client_message_id));
    s.fb = (s.fb || []).filter((m) => !known.has(m.cmid));
    if (!s.fb.length) delete s.fb;
    const team = server.messages.filter((m) => m.from === "team").pop();
    if (team && team.id !== s.seenTeam && !document.hidden) {
      s.seenTeam = team.id;
      activity = Date.now();
      track("chat_reply_seen", { page: location.pathname });
    }
    save(s);
    setDot?.(false);
    if (r.unread > 0 && !document.hidden) call({ action: "mark_read", token: s.token });
    render();
  }

  function dropThread(text) {
    const s = state();
    server = null;
    save(fresh(s, { draft: text || undefined, topic: s.topic }));
  }

  function leadEvents(r, s, contactInfo, via) {
    const key = r ? r.thread.id : s.token.slice(0, 8);
    track("chat_first_message", { page: location.pathname, topic: s.topic || "none", contact_type: contactInfo.kind, via });
    if (!r || !r.first_message || isQaContact(contactInfo) || (s.leads || []).includes(key)) return;
    s.leads = [...(s.leads || []), key].slice(-20);
    track("generate_lead", { form_location: "site_chat", page: location.pathname });
  }

  /** First message of a thread (or a further one while the thread only exists in the fallback store). */
  async function startWith(text, contactInfo) {
    let s = state();
    if (s.phase === "live") return sendLive(text);
    const firstTime = s.phase !== "fallback";
    s.token = s.token || newToken();
    if (!s.pending || s.pending.body !== text) s.pending = { cmid: newId(), body: text };
    s.contact = contactInfo;
    save(s);
    const { token, pending } = s;
    busy = true;
    gen++;
    showError("");
    if (!firstTime) { sending = text; input.value = ""; grow(); }
    render();
    const attr = getAttribution();
    const payload = {
      client_message_id: pending.cmid, message: text, [contactInfo.kind]: contactInfo.value, name: contactInfo.name || "",
      topic: s.topic || "", page: location.pathname.slice(0, 300), language: lang, visitor_id: String(getVisitorId() || "").slice(0, 100),
      utm: Object.fromEntries(Object.entries(attr).filter(([k, val]) => k.startsWith("utm_") && val)), touch: touchPayload(), hp: v.hp.value,
    };
    let r = await call({ action: "start", token, ...payload });
    let stored = false;
    if (r.net) {
      try {
        const fb = await call({ v: 1, token_hash: await sha256(token), ...payload, received_at: new Date().toISOString() }, FALLBACK);
        stored = fb.ok === true;
        if (!stored) r = fb.error === "rate_limited" ? fb : r;
      } catch { /* no SubtleCrypto: the honest failure below */ }
    }
    busy = false;
    sending = null;
    gen++;
    if (gone && !r.ok && !stored) return;
    s = state();
    if (s.token && s.token !== token) return render(); // the other tab moved on
    s.token = token;
    s.contact = contactInfo;
    if (r.ok || stored) {
      delete s.pending;
      delete s.draft;
      step = "compose";
      if (firstTime) { input.value = ""; grow(); }
      if (r.ok) {
        s.phase = "live";
        s.threadId = r.thread.id;
        if (firstTime) leadEvents(r, s, contactInfo, "site");
        save(s);
        apply(r);
      } else {
        s.phase = "fallback";
        s.fb = [...(s.fb || []), { cmid: payload.client_message_id, body: text, at: new Date().toISOString() }];
        if (firstTime) leadEvents(null, s, contactInfo, "fallback");
        save(s);
        render();
      }
      activity = Date.now();
      if (!small.matches) input.focus({ preventScroll: true });
      schedule();
      return;
    }
    if (!firstTime) { input.value = input.value ? `${text}\n${input.value}` : text; grow(); }
    if (r.error === "bad_token") { delete s.token; save(s); }
    if (r.error === "bad_contact") { render(); v.contactErr.textContent = t.badContact; v.contactInput.focus(); return; }
    render();
    showFail(r);
  }

  async function sendLive(text) {
    const s = state();
    if (!s.pending || s.pending.body !== text) s.pending = { cmid: newId(), body: text };
    save(s);
    busy = true;
    gen++;
    sending = text;
    input.value = "";
    grow();
    showError("");
    render();
    const r = await call({ action: "send", token: s.token, client_message_id: s.pending.cmid, message: text, hp: v.hp.value });
    busy = false;
    sending = null;
    gen++;
    activity = Date.now();
    const now = state();
    if (r.ok) {
      delete now.pending;
      delete now.draft;
      save(now);
      apply(r);
    } else {
      input.value = input.value ? `${text}\n${input.value}` : text;
      grow();
      if (r.error === "invalid_token") {
        dropThread(input.value);
        step = "contact";
        render();
        return;
      }
      now.draft = input.value;
      save(now);
      render();
      showFail(r);
    }
    schedule();
  }

  // ---- polling: 6 s while open and visible, 30 s after two quiet minutes ----
  function schedule() {
    clearTimeout(timer);
    if (gone) return;
    const s = state();
    if (!s.token || (s.phase !== "live" && s.phase !== "fallback")) return;
    timer = setTimeout(poll, s.phase === "fallback" || Date.now() - activity > 120000 ? 30000 : 6000);
  }
  async function poll() {
    clearTimeout(timer);
    const s = state();
    if (gone || document.hidden || !s.token || !s.phase) return;
    if (busy) return schedule();
    const mine = gen;
    const r = await call({ action: "fetch", token: s.token });
    if (gone || mine !== gen || state().token !== s.token) return schedule();
    if (r.ok) {
      if (!server && s.phase === "live") showError("");
      apply(r);
    } else if (r.error === "invalid_token" && s.phase === "live") {
      // (a thread still waiting in the fallback store answers this too: its token is never dropped)
      dropThread(input.value);
      render();
    } else if (!server && s.phase === "live") showError(t.loadFail, { call: true, retry: poll });
    schedule();
  }

  // ---- the link from the reply email ----
  async function useLink(linkToken) {
    const bad = () => { notice = t.expired; render(); };
    if (!/^[0-9a-f]{64}$/.test(linkToken)) return bad();
    const token = newToken();
    busy = true;
    gen++;
    notice = t.loading;
    showError("");
    render();
    const r = await call({ action: "link", link_token: linkToken, token });
    busy = false;
    gen++;
    notice = "";
    if (r.ok) {
      save(fresh(state(), { token, phase: "live", threadId: r.thread.id }));
      step = "compose";
      apply(r);
      schedule();
    } else if (r.net || r.error === "rate_limited") {
      render();
      showError(r.net ? t.loadFail : t.rate, { call: true, retry: () => useLink(linkToken) });
    } else bad();
  }

  // ---- events ----
  input.addEventListener("input", () => {
    const s = state();
    s.draft = input.value;
    save(s);
    activity = Date.now();
    grow();
    v.send.disabled = busy || !input.value.trim();
  });
  input.addEventListener("keydown", (e) => {
    // Enter sends with a real keyboard; on a phone it makes a new line, as in every messenger.
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && window.matchMedia("(pointer: fine)").matches) {
      e.preventDefault();
      v.composer.requestSubmit ? v.composer.requestSubmit() : v.send.click();
    }
  });
  v.composer.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    if (text.length > 2000) return showError(t.badMessage);
    notice = "";
    const s = state();
    if (s.phase === "live") return sendLive(text);
    if (s.phase === "fallback" && s.contact) return startWith(text, s.contact);
    s.draft = input.value;
    save(s);
    showError("");
    step = "contact";
    render();
    v.contactInput.focus({ preventScroll: true });
    v.contact.scrollIntoView({ block: "nearest" });
  });
  v.contact.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    const parsed = parseContact(v.contactInput.value);
    v.contactErr.textContent = parsed ? "" : t.badContact;
    v.contactInput.setAttribute("aria-invalid", String(!parsed));
    if (!parsed) return v.contactInput.focus();
    const text = input.value.trim();
    if (!text) { step = "compose"; render(); input.focus(); return; }
    startWith(text, { ...parsed, name: v.nameInput.value.trim() });
  });
  v.contactInput.addEventListener("input", () => { v.contactErr.textContent = ""; v.contactInput.removeAttribute("aria-invalid"); });
  v.edit.onclick = () => { step = "compose"; showError(""); render(); grow(); input.focus(); };
  v.topics.addEventListener("click", (e) => {
    const b = e.target.closest("[data-topic]");
    if (!b) return;
    const s = state();
    s.topic = s.topic === b.dataset.topic ? undefined : b.dataset.topic;
    save(s);
    render();
  });
  v.emailOpen.onclick = () => { v.emailForm.hidden = false; v.emailOpen.hidden = true; v.emailInput.focus(); v.emailForm.scrollIntoView({ block: "nearest" }); };
  v.emailForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const parsed = parseContact(v.emailInput.value);
    v.emailErr.textContent = parsed?.kind === "email" ? "" : t.badEmail;
    if (parsed?.kind !== "email") return v.emailInput.focus();
    v.emailSave.disabled = true;
    const r = await call({ action: "add_email", token: state().token, email: parsed.value });
    v.emailSave.disabled = false;
    if (r.ok) { notice = t.emailAdded; apply(r); }
    else if (r.error === "has_email") { notice = t.emailHas; if (server) server.thread.has_email = true; render(); }
    else v.emailErr.textContent = r.error === "bad_contact" ? t.badEmail : r.error === "rate_limited" ? t.rate : t.fail;
  });
  v.newChat.onclick = () => {
    server = null;
    notice = "";
    step = "compose";
    input.value = "";
    save(fresh(state()));
    clearTimeout(timer);
    showError("");
    render();
    grow();
    input.focus();
  };

  // ---- layout, focus, closing ----
  const fit = () => {
    if (!vv) return;
    v.layer.style.setProperty("--fc-vh", `${Math.round(vv.height)}px`);
    v.layer.style.setProperty("--fc-top", `${Math.round(vv.offsetTop)}px`);
    v.layer.classList.toggle("has-keyboard", window.innerHeight - vv.height > 140);
  };
  const mode = () => {
    if (small.matches && !locked) { lockScroll(); locked = true; }
    if (!small.matches && locked) { unlockScroll(); locked = false; }
  };
  // Wider than a phone the page behind the dim holds still too. A scroll lock would drop the scrollbar and shift the
  // layout, so the wheel, a finger drag and the scroll keys are stopped unless something in the panel can take them.
  const canScroll = (from, dy) => {
    for (let n = from; n && n !== v.layer; n = n.parentElement) {
      if (n.scrollHeight - n.clientHeight < 2 || !/auto|scroll/.test(getComputedStyle(n).overflowY)) continue;
      if (dy < 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
    }
    return false;
  };
  let touchY = 0;
  const hold = (e) => {
    if (small.matches || e.ctrlKey || e.touches?.length > 1) return; // phones are locked already; pinch and zoom pass
    const y = e.touches?.[0].clientY;
    const dy = e.type === "wheel" ? e.deltaY : e.type === "touchmove" ? touchY - y : 0;
    if (y !== undefined) touchY = y;
    if (dy && !canScroll(e.target, dy)) e.preventDefault();
  };
  for (const type of ["wheel", "touchstart", "touchmove"]) v.layer.addEventListener(type, hold, { passive: false });
  const SCROLL_KEYS = { ArrowUp: -1, PageUp: -1, Home: -1, ArrowDown: 1, PageDown: 1, End: 1, " ": 1 };
  const onKey = (e) => {
    if (e.key === "Escape" && !e.isComposing) { e.preventDefault(); e.stopPropagation(); close(); return; }
    const dir = SCROLL_KEYS[e.key];
    if (dir && !small.matches && !e.target.closest?.(e.key === " " ? "input,textarea,button,a" : "input,textarea")) {
      if (!canScroll(e.target, e.key === " " && e.shiftKey ? -1 : dir)) e.preventDefault();
      return;
    }
    if (e.key !== "Tab" || e.ctrlKey || e.metaKey) return;
    // every step is ours: Safari's own Tab skips buttons and would walk out to the page under the dim
    const f = [...v.dialog.querySelectorAll('button,a[href],input:not(.fc-hp),textarea,.fc-scroll[tabindex="0"]')].filter((n) => !n.disabled && n.getClientRects().length);
    if (!f.length) return;
    e.preventDefault();
    const i = f.indexOf(document.activeElement);
    f[i < 0 ? (e.shiftKey ? f.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  };
  const onVisible = () => { if (!document.hidden) poll(); };
  const onStorage = (e) => {
    if (e.key !== STORE_KEY) return;
    const s = state();
    if (!s.token || (server && s.threadId !== server.thread.id)) server = null;
    if (s.phase === "live") { if (step === "contact") { step = "compose"; } poll(); }
    render();
  };
  const onPop = () => close(true);

  function close(fromBack) {
    if (gone) return;
    gone = true;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("popstate", onPop);
    vv?.removeEventListener("resize", fit);
    vv?.removeEventListener("scroll", fit);
    small.removeEventListener?.("change", mode);
    document.removeEventListener("keydown", onKey, true);
    if (locked) unlockScroll();
    v.layer.remove();
    ui = null;
    if (pushed && fromBack !== true) popOverlayEntry("fcOpen");
    onClose?.(trigger);
  }

  v.x.onclick = () => close();
  v.scrim.onclick = (e) => { if (e.detail < 2) close(); }; // not the second half of a double-click on «راسلنا»
  document.addEventListener("keydown", onKey, true); // on the document: Esc works wherever the focus has gone
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("storage", onStorage);
  vv?.addEventListener("resize", fit);
  vv?.addEventListener("scroll", fit);
  small.addEventListener?.("change", mode);

  v.dialog.setAttribute("aria-modal", "true");
  document.body.appendChild(v.layer);
  fit();
  mode();
  if (small.matches) {
    // the phone's back gesture closes the sheet
    try { window.history.pushState({ ...(window.history.state || {}), fcOpen: true }, ""); pushed = true; window.addEventListener("popstate", onPop); } catch { /* fine */ }
  }
  ui = { dialog: v.dialog, useLink, close };
  render();
  grow();
  requestAnimationFrame(() => v.layer.classList.add("is-in"));
  // No keyboard popping up over the panel on a phone.
  (small.matches ? v.dialog : input).focus({ preventScroll: true });
  track("chat_open", { page: location.pathname });
  if (linkToken) useLink(linkToken);
  else poll();
}
