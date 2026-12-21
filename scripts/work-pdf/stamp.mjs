/** What a built PDF was made from, so the site build can tell a PDF that is behind its content. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const OUT_DIR = "public/work-english/pdf";
export const STAMPS = "scripts/work-pdf/stamps.json";
export const fileName = (slug) => `fluentia-${slug}-terms.pdf`;
/** The field's data and the layout that prints it. */
export const stamp = (page) =>
  createHash("sha256").update(JSON.stringify(page)).update(readFileSync(join(HERE, "template.mjs"))).update(readFileSync(join(HERE, "pdf.css"))).digest("hex").slice(0, 16);
