// The launcher for pages with no React (guides, articles): same button, and the panel is one script + one stylesheet
// fetched on the first tap. __CHAT_JS__ / __CHAT_CSS__ are filled in by scripts/guide/light-template.mjs.
import { installChatLauncher } from "./launcher";

let pending = null;
function loadPanel() {
  if (pending) return pending;
  const css = new Promise((ok, no) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = __CHAT_CSS__;
    l.onload = ok;
    l.onerror = no;
    document.head.appendChild(l);
  });
  const js = new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = __CHAT_JS__;
    s.onload = () => (window.FluentiaChat ? ok(window.FluentiaChat) : no(new Error("chat")));
    s.onerror = no;
    document.head.appendChild(s);
  });
  pending = Promise.all([js, css]).then(([panel]) => panel);
  pending.catch(() => { pending = null; });
  return pending;
}

installChatLauncher(loadPanel);
