// Shared render assets for the carousel PNGs (render.mjs) and the reels (reel.mjs):
// embedded fonts, the brand mark, and the journal plates.
import { readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { SIZES } from "./template.mjs";

export const b64 = (p) => readFileSync(p).toString("base64");

const AR = "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC";

/** @font-face rules with the site's own woff2 files inlined (Alexandria + IBM Plex Sans Arabic). */
export function fontFaces(ROOT) {
  const FONT = join(ROOT, "public/fonts");
  const face = (fam, file, w, range) =>
    `@font-face{font-family:"${fam}";font-weight:${w};font-style:normal;font-display:block;src:url(data:font/woff2;base64,${b64(join(FONT, file))}) format("woff2")${range ? `;unicode-range:${range}` : ""}}`;
  return [
    face("Alexandria", "alexandria-var-latin.woff2", "600 900"),
    face("Alexandria", "alexandria-var-arabic.woff2", "600 900", AR),
    ...[400, 500, 700].flatMap((w) => [face("Plex", `plex-arabic-${w}-latin.woff2`, w), face("Plex", `plex-arabic-${w}-arabic.woff2`, w, AR)]),
  ].join("\n");
}

/** The ف mark as inline SVG that follows currentColor. */
export const brandMark = (ROOT) =>
  readFileSync(join(ROOT, "public/brand/fluentia-mark.svg"), "utf8")
    .replace(/<\?xml[^>]*>\s*/, "")
    .replace(/fill="rgb\([^"]*\)"/g, 'fill="currentColor"')
    .replace(/<svg /, '<svg aria-hidden="true" ');

/** name → data: URI for a journal plate, picking the crop made for this frame size. */
export function imageLoader(ROOT) {
  const IMG = join(ROOT, "public/images/journal/gallery");
  const cache = new Map();
  return (size) => {
    const want = SIZES[size].img; // post | story
    return (name) => {
      if (!name) throw new Error("slide needs an image");
      const key = `${name}@${want}`;
      if (cache.has(key)) return cache.get(key);
      const cands = [join(IMG, `${name}-${want}.webp`), join(IMG, `${name}-w1920.webp`), join(IMG, `${name}.webp`), join(ROOT, name)];
      const f = cands.find((p) => existsSync(p) && statSync(p).isFile());
      if (!f) throw new Error(`image "${name}" not found (looked for ${cands.join(", ")})`);
      const ext = f.split(".").pop().replace("jpg", "jpeg");
      const uri = `data:image/${ext};base64,${b64(f)}`;
      cache.set(key, uri);
      return uri;
    };
  };
}
