// Shared helpers for the SEO audit scripts (no dependencies, Node 20+).
export const SITE = process.env.SEO_SITE || "https://fluentia.academy";
export const BOTS = {
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  GPTBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
  PerplexityBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  ClaudeBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
};

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Run fn over items with at most `limit` in flight. */
export async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k], k);
      }
    }),
  );
  return out;
}

/** Fetch following redirects manually; returns the chain and the final response body. */
export async function fetchChain(url, ua, max = 6) {
  const chain = [];
  let cur = url;
  for (let n = 0; n <= max; n++) {
    let res;
    try {
      res = await fetch(cur, { redirect: "manual", headers: { "user-agent": ua, accept: "text/html,*/*" } });
    } catch (e) {
      chain.push({ url: cur, status: 0, error: String(e.message || e) });
      return { chain, final: null };
    }
    const loc = res.headers.get("location");
    chain.push({ url: cur, status: res.status, location: loc || undefined });
    if (res.status >= 300 && res.status < 400 && loc) {
      cur = new URL(loc, cur).href;
      continue;
    }
    let body = "";
    const ct = res.headers.get("content-type") || "";
    if (/text|json|xml/.test(ct)) body = await res.text();
    else await res.arrayBuffer().catch(() => {});
    return { chain, final: { url: cur, status: res.status, headers: Object.fromEntries(res.headers), body, ct } };
  }
  return { chain, final: null };
}

export function visibleText(html) {
  return html
    .replace(/\0/g, "")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#?\w+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export const wordCount = (t) => (t ? t.split(/\s+/).filter(Boolean).length : 0);

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
  return m ? (m[2] ?? m[3]) : null;
};
const decode = (s) => (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

export function parseHtml(html, pageUrl) {
  html = html.replace(/\0/g, "");
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
  const metaBy = (key, val) => {
    const t = metas.find((m) => (attr(m, key) || "").toLowerCase() === val);
    return t ? decode(attr(t, "content")) : null;
  };
  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").trim() || null;
  const canonTag = links.find((l) => (attr(l, "rel") || "").toLowerCase() === "canonical");
  const hreflang = links
    .filter((l) => (attr(l, "rel") || "").toLowerCase() === "alternate" && attr(l, "hreflang"))
    .map((l) => ({ lang: attr(l, "hreflang"), href: attr(l, "href") }));
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => visibleText(m[1]));
  const ld = [];
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const j = JSON.parse(m[1]);
      const nodes = Array.isArray(j) ? j : j["@graph"] ? j["@graph"] : [j];
      for (const n of nodes) ld.push({ ok: true, type: [].concat(n["@type"] || "?").join("|") });
    } catch (e) {
      ld.push({ ok: false, type: "PARSE_ERROR" });
    }
  }
  const hrefs = new Set();
  for (const m of html.matchAll(/<a\b[^>]*\bhref\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
    const h = decode(m[2] ?? m[3]).trim();
    if (!h || /^(mailto:|tel:|javascript:|#|sms:|whatsapp:)/i.test(h)) continue;
    try {
      const u = new URL(h, pageUrl);
      u.hash = "";
      hrefs.add(u.href);
    } catch {}
  }
  const body = (html.match(/<body[\s\S]*<\/body>/i) || [html])[0];
  const text = visibleText(body);
  return {
    title,
    description: metaBy("name", "description"),
    canonical: canonTag ? attr(canonTag, "href") : null,
    robotsMeta: metaBy("name", "robots"),
    h1Count: h1s.length,
    h1: h1s[0] || null,
    ogImage: metaBy("property", "og:image"),
    ogTitle: metaBy("property", "og:title"),
    htmlLang: (html.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)/i) || [])[1] || null,
    hreflang,
    jsonld: ld,
    links: [...hrefs],
    text,
    words: wordCount(text),
    hasRootOnly: /<div id="root"><\/div>/.test(html),
  };
}
