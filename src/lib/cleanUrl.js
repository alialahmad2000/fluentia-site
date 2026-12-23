/**
 * cleanUrl — private link tokens never reach an analytics or ad tool.
 *
 * The rules (which paths, which query keys) live in ONE place: the head script that defines window.__fluClean,
 * __fluCleanPath and __fluPrivate. This file is the React side's door to them. Without the head script (tests, SSR) the
 * answer is the safest one: nothing.
 */
export function cleanUrl(url) {
  if (typeof window === "undefined" || typeof window.__fluClean !== "function") return "";
  return window.__fluClean(url);
}

export function cleanPath(path) {
  if (typeof window === "undefined" || typeof window.__fluCleanPath !== "function") return "/";
  return window.__fluCleanPath(path);
}

/** True when the address itself is private: the TikTok and OpenAI SDKs are not loaded here. */
export function isPrivateAddress() {
  if (typeof window === "undefined" || typeof window.__fluPrivate !== "function") return false;
  return !!window.__fluPrivate();
}

/** Any event value that is one of our own paths («/m/<token>», page_path, destination …) goes out cleaned. */
export function cleanProps(params) {
  const out = {};
  for (const [k, v] of Object.entries(params || {})) {
    if (typeof v !== "string") out[k] = v;
    else if (/^\/[^/]/.test(v) || v === "/") out[k] = cleanPath(v) + (/#/.test(v) ? `#${v.split("#")[1]}` : "");
    else if (/^https?:\/\//i.test(v)) out[k] = cleanUrl(v);
    else out[k] = v;
  }
  return out;
}

/** One-way, stable id for a private reference (a payment's welcome link): the same payment always gives the same id. */
export async function hashedId(secret) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`fluentia:${secret}`));
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}
