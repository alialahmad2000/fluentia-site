// The number of /emails/<slug> pages (content/emails/*.md without the index). Read by the vite configs
// (__EMAIL_PAGES__ on /work-english), so the card never goes stale when a page is added.
import { readdirSync } from "node:fs";

export const EMAIL_PAGES = readdirSync(new URL("../content/emails/", import.meta.url)).filter((f) => f.endsWith(".md") && f !== "index.md" && f !== "README.md").length;
