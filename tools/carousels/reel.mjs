#!/usr/bin/env node
/**
 * «مجلة طلاقة» carousel → 9:16 reel (TikTok / Reels / Shorts), in the issue-1 reel style:
 * the slides listed in the carousel's "reel" field, cover set as type, text arriving step by step
 * (fade + rise; headlines word by word; English runs always whole), strike-throughs drawn,
 * bottom-up wipes between slides, a synthesised pad + UI sounds. No voice of any kind.
 *
 *   node tools/carousels/reel.mjs 19                 # one reel → <out>/<carousel folder>/reel-9x16.mp4
 *   node tools/carousels/reel.mjs 19 20 21           # several, one after another (never in parallel)
 *   node tools/carousels/reel.mjs --plan 19 20       # timing only: steps, holds, total seconds
 *   options: --out <dir> (default ~/Downloads/fluentia-carousels) · --qa <dir> (contact sheet of the
 *            finished mp4 per reel) · --fps 30 · --crf 20
 *
 * Pacing: each text step holds max(2 s, 0.3 s × words + 1 s); the last step ≥ 2.6 s.
 * Output: 1080×1920, 30 fps, H.264 High yuv420p, AAC 48 kHz, −14 LUFS integrated, true peak ≤ −1 dBTP.
 * Frames are piped straight into ffmpeg (no frame dumps on disk). Needs ffmpeg on PATH + Chrome.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import os from "node:os";
import { docHTML } from "./lib/template.mjs";
import { lint } from "./lib/lint.mjs";
import { fontFaces, brandMark, imageLoader } from "./lib/assets.mjs";
import { folderName, planFor, issueOf } from "./lib/package.mjs";
import { synth, writeWav, RATE } from "./lib/audio.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
const flag = (k) => argv.includes(k);
const valued = new Set(["--out", "--qa", "--fps", "--crf"]);
const ids = argv.filter((a, i) => !a.startsWith("--") && !valued.has(argv[i - 1]));
const OUT = resolve(opt("--out") || join(os.homedir(), "Downloads", "fluentia-carousels"));
const QA = opt("--qa") ? resolve(opt("--qa")) : null;
const FPS = Number(opt("--fps") || 30);
const CRF = String(opt("--crf") || 20);

export const PARAMS = {
  perWord: 0.3, base: 1, min: 2, endHold: 2.6, // the pacing rule
  wipe: 0.3, lead: 0.45, rise: 0.4, lift: 28,   // motion
  safeTop: 190, safeBottom: 1590,               // text must stay inside this band
};

/* reel frame: the 9:16 slide with the footer pulled up into the safe band and no ghost numbers */
const REEL_CSS = `
.r916 { --ftY: 1586px; --ctB: 404px; }
.r916 .ghost { display: none; }
.r916 .myth .tr { padding-bottom: 404px; }
.r916 .prog { direction: rtl; }
.r916 .row.no .t, .r916.cv .pre.x { text-decoration: none; }
.r916.t-cta .read .t { display: none; } /* the article title stays in the caption: keeps the end card short */
section.s { will-change: clip-path; }
`;

/* ── content ── */
const plan = JSON.parse(readFileSync(join(HERE, "plan.json"), "utf8"));
const { JOURNAL } = await import(pathToFileURL(join(ROOT, "src/content/journal/index.js")).href);
const all = readdirSync(join(HERE, "content"))
  .filter((f) => /^\d+-.+\.json$/.test(f)).sort()
  .map((f) => ({ file: f, ...JSON.parse(readFileSync(join(HERE, "content", f), "utf8")) }));
for (const c of all) c.articleTitle = (JOURNAL.find((x) => x.slug === c.article) || {}).title;
const pick = all.filter((c) => ids.some((id) => c.id === id.padStart(2, "0") || c.file.startsWith(id)));
if (!pick.length) { console.error("usage: node tools/carousels/reel.mjs [--plan] <id> [<id>…]"); process.exit(1); }
const bad = pick.flatMap((c) => lint(c, planFor(issueOf(c, plan), plan))).filter((p) => p.level === "error");
if (bad.length) { for (const p of bad) console.log(`✗ ${p.id} ${p.msg}`); process.exit(1); }

/** the carousel cut down to its reel slides; the cover becomes a type cover (no photo, no shade) */
function reelCarousel(c) {
  const idx = c.reel || [1, c.slides.length];
  const slides = idx.map((k) => ({ ...c.slides[k - 1] }));
  const cv = slides[0];
  if (cv.type === "cover") {
    const tone = cv.variant === "type" ? cv.tone || "ink" : "ink";
    slides[0] = { ...cv, variant: "type", tone, image: undefined, duo: undefined, hs: cv.hs916 || cv.hs };
  }
  return { ...c, slides };
}

const css = fontFaces(ROOT) + "\n" + readFileSync(join(HERE, "lib/styles.css"), "utf8") + REEL_CSS;
const mark = brandMark(ROOT);
const imageFor = imageLoader(ROOT);
const runtime = readFileSync(join(HERE, "lib/reel-runtime.js"), "utf8");

let pw;
try { pw = await import("playwright-core"); } catch { pw = await import("playwright"); }
const chromium = pw.chromium || pw.default?.chromium;
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await chromium.launch({ headless: true, ...(existsSync(CHROME) ? { executablePath: CHROME } : {}) });
const BUILD = join(os.tmpdir(), "fluentia-reels-build");
mkdirSync(BUILD, { recursive: true });

const ff = (args, input) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-y", ...args], { encoding: "utf8", input, maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}\n${r.stderr.slice(-2000)}`);
  return r.stderr;
};

async function openReel(c) {
  const rc = reelCarousel(c);
  const html = docHTML(rc, { size: "9x16", mark, img: imageFor("9x16"), issue: issueOf(c, plan), articleTitle: c.articleTitle }, css)
    .replace("</body>", `<script>window.REEL_PARAMS=${JSON.stringify(PARAMS)}</script></body>`);
  const file = join(BUILD, `${c.id}-reel.html`);
  writeFileSync(file, html);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
  await page.evaluate(() => { document.body.classList.add("all"); return document.fonts.ready; });
  await page.waitForTimeout(1200);
  const fontsOk = await page.evaluate(() => document.fonts.check("800 40px Alexandria", "طلاقة") && document.fonts.check("500 40px Plex", "طلاقة"));
  if (!fontsOk) throw new Error(`${c.id}: fonts did not load`);
  await page.addScriptTag({ content: runtime });
  const tl = await page.evaluate(() => window.REEL.plan);
  return { page, tl, rc };
}

function loudnorm(raw, out) {
  const target = "I=-14:TP=-2:LRA=11"; // −2 in, so the AAC encode still lands ≤ −1 dBTP
  const m = ff(["-i", raw, "-af", `loudnorm=${target}:print_format=json`, "-f", "null", "-"]);
  const j = JSON.parse(m.slice(m.lastIndexOf("{"), m.lastIndexOf("}") + 1));
  ff(["-i", raw, "-af", `loudnorm=${target}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=${RATE}`, "-ar", String(RATE), out]);
}

function measure(mp4) {
  const e = ff(["-i", mp4, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const I = +(e.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop()?.match(/-?[\d.]+/)[0];
  const TP = +(e.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).pop()?.match(/-?[\d.]+/)[0];
  const pr = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,profile,pix_fmt,width,height,r_frame_rate,sample_rate:format=duration", "-of", "json", mp4], { encoding: "utf8" });
  const j = JSON.parse(pr.stdout);
  const v = j.streams.find((s) => s.width), a = j.streams.find((s) => s.sample_rate);
  return { I, TP, dur: +(+j.format.duration).toFixed(2), video: `${v.codec_name} ${v.profile} ${v.pix_fmt} ${v.width}x${v.height} ${v.r_frame_rate}`, audio: `${a.codec_name} ${a.sample_rate}` };
}

for (const c of pick) {
  const t0 = Date.now();
  const { page, tl, rc } = await openReel(c);
  const dur = tl.duration;
  if (flag("--plan")) {
    console.log(`${c.id} ${c.title}: ${dur.toFixed(1)} s · ${rc.slides.length} slides`);
    for (const s of tl.slides) console.log(`   slide ${s.i + 1} (${rc.slides[s.i].type}) ${s.start.toFixed(1)}–${s.end.toFixed(1)}  holds ${s.steps.map((x) => `${x.dur.toFixed(1)}s/${x.words}w`).join(" · ")}`);
    await page.close();
    continue;
  }
  // QA per slide on the final layout (safe band, flat fills, LTR English)
  const issues = [];
  for (let i = 0; i < rc.slides.length; i++) {
    const r = await page.evaluate((i) => window.REEL.check(i), i);
    for (const m of r.issues) issues.push(`slide ${i + 1}: ${m}`);
  }

  const dir = join(OUT, folderName(c));
  mkdirSync(dir, { recursive: true });
  const wav = join(BUILD, `${c.id}-raw.wav`), wavN = join(BUILD, `${c.id}-norm.wav`);
  writeWav(wav, synth(dur, tl.cues, tl.changes, Number(c.id)));
  loudnorm(wav, wavN);

  const mp4 = join(dir, "reel-9x16.mp4");
  const enc = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
    "-i", wavN,
    "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-profile:v", "high", "-preset", "medium", "-crf", CRF, "-pix_fmt", "yuv420p",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-c:a", "aac", "-b:a", "192k", "-ar", String(RATE), "-ac", "2",
    "-shortest", "-movflags", "+faststart", mp4], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => enc.on("close", (code) => (code === 0 ? ok() : no(new Error(`ffmpeg exited ${code}`)))));
  const write = (buf) => new Promise((ok) => (enc.stdin.write(buf) ? ok() : enc.stdin.once("drain", ok)));
  const frames = Math.ceil(dur * FPS);
  let last = null, lastSig = null, shots = 0;
  for (let f = 0; f < frames; f++) {
    const sig = await page.evaluate((t) => window.REEL.seek(t), f / FPS);
    if (sig !== lastSig || !last) { last = await page.screenshot({ type: "png" }); lastSig = sig; shots++; }
    await write(last);
  }
  enc.stdin.end();
  await done;
  await page.close();
  rmSync(wav, { force: true }); rmSync(wavN, { force: true });

  const m = measure(mp4);
  if (QA) {
    mkdirSync(QA, { recursive: true });
    // one frame per step, taken just before the next step lands (= what the viewer reads)
    const times = tl.slides.flatMap((s) => s.steps.map((x) => x.at + x.dur - 0.2)).filter((t) => t < m.dur);
    const sel = times.map((t) => `lt(prev_pts*TB\\,${t.toFixed(3)})*gte(pts*TB\\,${t.toFixed(3)})`).join("+");
    const cols = 6, rows = Math.ceil(times.length / cols);
    ff(["-i", mp4, "-vf", `select='${sel}',scale=270:-1,tile=${cols}x${rows}:padding=4:color=gray`, "-frames:v", "1", "-fps_mode", "passthrough", "-q:v", "3", join(QA, `${c.id}-sheet.jpg`)]);
  }
  const verdict = issues.length ? "CHECK" : "ok";
  console.log(`${verdict === "ok" ? "✓" : "!"} ${c.id} reel ${m.dur}s · ${m.video} · ${m.audio} · ${m.I} LUFS · TP ${m.TP} dBTP · ${shots}/${frames} unique frames · ${((Date.now() - t0) / 1000).toFixed(0)}s → ${mp4}`);
  for (const i of issues) console.log(`   ! ${i}`);
  writeFileSync(join(BUILD, `${c.id}-report.json`), JSON.stringify({ id: c.id, ...m, issues, steps: tl.slides }, null, 1));
}
await browser.close();
