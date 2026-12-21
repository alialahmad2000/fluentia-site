/** Build gate: every work-English field has its PDF, built from the current content. Fix: node scripts/work-pdf/build.mjs */
import { readFileSync, statSync } from "node:fs";
import { WORK_PAGES } from "../src/content/workEnglish.js";
import { OUT_DIR, STAMPS, fileName, stamp } from "./work-pdf/stamp.mjs";

const stamps = JSON.parse(readFileSync(STAMPS, "utf8"));
const behind = WORK_PAGES.filter((p) => {
  try {
    const file = readFileSync(`${OUT_DIR}/${fileName(p.slug)}`);
    return file.subarray(0, 5).toString() !== "%PDF-" || stamps[p.slug]?.source !== stamp(p) || stamps[p.slug]?.bytes !== statSync(`${OUT_DIR}/${fileName(p.slug)}`).size;
  } catch {
    return true;
  }
});
if (behind.length) {
  console.error(`check-work-pdf: missing or out of date: ${behind.map((p) => p.slug).join(", ")}\nRun: node scripts/work-pdf/build.mjs ${behind.map((p) => p.slug).join(" ")}`);
  process.exit(1);
}
console.log(`check-work-pdf: ${WORK_PAGES.length} PDFs match their content`);
