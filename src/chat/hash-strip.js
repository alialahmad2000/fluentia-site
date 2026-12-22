// The reply email links to /#chat=<token>. This runs as the FIRST script of the page, before any analytics or pixel reads
// the address: it moves the token into a variable and leaves a bare #chat. index.html carries a hand copy; the static
// pages take this string (scripts/guide/light-template.mjs).
export const HASH_STRIP = `<script>(function(w){function g(){try{var m=/^#chat=([^&]*)/.exec(location.hash);if(!m)return;w.__chatLink=m[1];history.replaceState(history.state,"",location.pathname+location.search+"#chat")}catch(e){}}g();w.addEventListener("hashchange",g,true);w.addEventListener("popstate",g,true)})(window)</script>`;
