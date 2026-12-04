// Reel soundtrack, synthesised from scratch: no samples, no voice, no licensed music.
// A quiet four-chord pad under the whole reel + small UI sounds on the cues the
// timeline hands over (tick = text lands, scratch = strike-through, whoosh = slide wipe,
// thump = punch / button). Output: 48 kHz stereo 16-bit WAV. Loudness is set later by
// ffmpeg loudnorm (two-pass), so absolute levels here only fix the balance.
import { writeFileSync } from "node:fs";

export const RATE = 48000;

// deterministic noise (same reel → same bytes)
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
}

const midi = (m) => 440 * 2 ** ((m - 69) / 12);
// A minor · F · C · G, voiced low and close
const CHORDS = [
  [45, 52, 57, 60, 64],
  [41, 48, 53, 57, 60],
  [48, 52, 55, 60, 64],
  [43, 50, 55, 59, 62],
];

/**
 * @param {number} dur seconds
 * @param {{t:number, kind:'tick'|'scratch'|'whoosh'|'thump'}[]} cues
 * @param {number[]} changes chord-change times (slide starts)
 */
export function synth(dur, cues, changes, seed = 7) {
  const n = Math.ceil(dur * RATE);
  const L = new Float32Array(n), R = new Float32Array(n);
  const noise = rng(seed);

  /* pad: one chord per slide, 0.8 s crossfades, slow breathing */
  const bounds = [0, ...changes.filter((t) => t > 0.5 && t < dur), dur];
  for (let k = 0; k < bounds.length - 1; k++) {
    const a = Math.max(0, bounds[k] - 0.4), b = Math.min(dur, bounds[k + 1] + 0.4);
    const notes = CHORDS[k % CHORDS.length];
    const i0 = Math.floor(a * RATE), i1 = Math.floor(b * RATE);
    for (const [v, m] of notes.entries()) {
      const f = midi(m), amp = 0.05 * (v === 0 ? 1.1 : 0.8), pan = (v / (notes.length - 1)) * 0.6 - 0.3;
      const det = 1 + (v % 2 ? 0.0012 : -0.0012);
      for (let i = i0; i < i1; i++) {
        const t = i / RATE;
        const env = Math.min(1, (t - a) / 0.8, (b - t) / 0.8) * (0.82 + 0.18 * Math.sin(2 * Math.PI * 0.12 * t + v));
        const s = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * det * 2 * t)) * amp * Math.max(0, env);
        L[i] += s * (1 - pan); R[i] += s * (1 + pan);
      }
    }
  }
  /* global fade in / out */
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const g = Math.min(1, t / 0.6, (dur - t) / 1.2);
    L[i] *= g; R[i] *= g;
  }

  const add = (t0, len, fn) => {
    const i0 = Math.max(0, Math.floor(t0 * RATE)), i1 = Math.min(n, Math.floor((t0 + len) * RATE));
    for (let i = i0; i < i1; i++) { const [l, r] = fn((i - i0) / RATE); L[i] += l; R[i] += r; }
  };
  for (const c of cues) {
    if (c.kind === "tick") {
      // soft wooden tick ~1.8 kHz, 50 ms
      add(c.t, 0.05, (t) => { const s = Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-t * 90) * 0.16; return [s, s]; });
    } else if (c.kind === "scratch") {
      // marker stroke: band-limited noise, 0.23 s
      let y = 0;
      add(c.t, 0.23, (t) => { y += 0.35 * (noise() - y); const s = y * 0.22 * Math.sin(Math.PI * (t / 0.23)); return [s * 0.9, s]; });
    } else if (c.kind === "whoosh") {
      // rising filtered noise, 0.8 s, peaking where the wipe lands
      let y = 0;
      add(c.t, 0.8, (t) => { const x = t / 0.8; const k = 0.04 + 0.3 * x; y += k * (noise() - y); const s = y * 0.3 * Math.sin(Math.PI * x) ** 2; return [s * (1 - 0.3 * x), s * (0.7 + 0.3 * x)]; });
    } else if (c.kind === "thump") {
      // low thump, 0.25 s, pitch falling 110 → 55 Hz
      let ph = 0;
      add(c.t, 0.25, (t) => { ph += (2 * Math.PI * (55 + 55 * Math.exp(-t * 18))) / RATE; const s = Math.sin(ph) * Math.exp(-t * 14) * 0.34; return [s, s]; });
    }
  }
  return { L, R, n };
}

export function writeWav(file, { L, R, n }) {
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak > 0.89 ? 0.89 / peak : 1;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
  }
  writeFileSync(file, buf);
}
