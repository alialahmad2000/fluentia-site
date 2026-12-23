/**
 * cleanUrl — private link tokens never reach an analytics or ad tool.
 *
 * The rules (which paths, which query keys) live in ONE place: public/t/fl-track.js (window.FL). Every event value goes through
 * them there; use these two only for an address sent somewhere else (our own functions). Without that file the answer is the
 * safest one: nothing.
 */
import { fl } from "./fl";

export function cleanUrl(url) {
  return fl()?.clean(url) || "";
}

export function cleanPath(path) {
  return fl()?.cleanPath(path) || "/";
}

/** One-way, stable id for a private reference (a payment's welcome link): the same payment always gives the same id. */
export async function hashedId(secret) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`fluentia:${secret}`));
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}
