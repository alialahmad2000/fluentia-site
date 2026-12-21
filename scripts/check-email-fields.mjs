#!/usr/bin/env node
/**
 * Fails when a [bracket] in content/emails/*.md has no field, Arabic label or Arabic-translation match.
 * `--dump` prints every template with the field each bracket got, for reading by eye.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEmailBlock } from "./guide/emails.mjs";
import { resolveTemplate, brackets, FIELDS } from "./guide/email-fields.mjs";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "content", "emails");
const dump = process.argv.includes("--dump");
const errors = [];
const used = new Set();
let templates = 0, en = 0, ar = 0, arKept = 0;
for (const file of readdirSync(DIR).filter((f) => f.endsWith(".md") && f !== "index.md").sort()) {
  const slug = file.slice(0, -3);
  let n = 0;
  for (const m of readFileSync(join(DIR, file), "utf8").matchAll(/^:::email[ \t]*\n([\s\S]*?)\n:::[ \t]*$/gm)) {
    n += 1;
    templates += 1;
    try {
      const b = parseEmailBlock(m[1].split("\n"), file);
      const r = resolveTemplate(slug, n, b);
      r.en.forEach((id) => used.add(id));
      en += r.en.length;
      ar += r.ar.length;
      arKept += r.ar.filter((x) => !x).length;
      if (dump) {
        const e = brackets(`${b.subject}\n${b.en}`), a = brackets(b.ar);
        console.log(`## ${slug}#${n}\n  EN ${e.map((x, i) => `[${x}]→${r.en[i]}`).join("  ")}\n  AR ${a.map((x, i) => `[${x}]→${r.ar[i] ?? "–"}`).join("  ")}`);
      }
    } catch (err) {
      errors.push(err.message);
    }
  }
}
const unused = Object.keys(FIELDS).filter((id) => !used.has(id));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`email fields: ${templates} templates, ${en} English and ${ar} Arabic placeholders mapped (${arKept} Arabic ones stay as written)${unused.length ? `; unused ids: ${unused.join(", ")}` : ""}`);
