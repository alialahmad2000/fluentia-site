/* The three public calls a program's page makes (fluentia-lms supabase/functions/program-learn): sample, marking, interest. No account. */
import { SUPABASE_ANON, SUPABASE_URL } from "../../../lib/supabasePublic.js";
import { timedFetch } from "../../../lib/timedFetch.js";

const OFFLINE = "ما فيه اتصال بالإنترنت. نفس الزر يحاول مرة ثانية.";
const BUSY = "تعذّر الاتصال الآن. نفس الزر يحاول مرة ثانية.";

/** → the answer, or throws an Error whose message can be shown. */
export async function learn(body, ms = 15000) {
  let r, out;
  try {
    r = await timedFetch(`${SUPABASE_URL}/functions/v1/program-learn`, {
      method: "POST", headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}`, "Content-Type": "application/json" }, body: JSON.stringify(body),
    }, ms);
    out = await r.json();
  } catch {
    throw new Error(typeof navigator !== "undefined" && navigator.onLine === false ? OFFLINE : BUSY);
  }
  if (!r.ok || out?.error) throw new Error(out?.message_ar || BUSY);
  return out;
}

const kept = {};
/** The sample of a program, read once per visit (its sound links live four hours). */
export function sample(program) {
  const old = kept[program];
  if (old && Date.now() - old.at < 3 * 3600_000) return old.p;
  const p = learn({ action: "sample", program }).catch((e) => { delete kept[program]; throw e; });
  kept[program] = { at: Date.now(), p };
  return p;
}
export const mark = (program, question, given) => learn({ action: "sample", program, question, given });
export const interest = (program, who) => learn({ action: "interest", program, ...who });
