/* Level test: the save to `level-test-submit` failed → keep the lead through the same outage fallback /register uses
 * (functions/api/register-fallback.js). true only on HTTP 200; the caller fires the lead events only then. */
import { FALLBACK_ENDPOINT, TIMEOUT_MS } from "../../register/config";
import { newSubmissionId } from "../../register/submit";
import { getStoredRef, getVisitorId } from "../../utils/affiliateTracking";
import { getAttribution, touchPayload } from "../attribution";
import { needsGuardianConsent } from "../minorConsent";
import { timedFetch } from "../timedFetch";

/** The level test's goals → the ones the fallback accepts. The original goes in goal_detail. */
const GOAL_MAP = { work: "work", ielts: "ielts", step: "step", study: "other", travel: "conversation", confidence: "conversation" };

/** `submissionId`: the same id on a second try, so a first try that did arrive is not saved twice. */
export async function sendLevelTestFallback({ name, phone, goal, cefr, code, submissionId, age, minorConsent }) {
  try {
    let a = {};
    try { a = getAttribution(); } catch { /* none */ }
    const body = {
      submission_id: submissionId || newSubmissionId(),
      form_location: "level_test",
      name,
      phone,
      package: "unsure",
      goal: GOAL_MAP[goal],
      goal_detail: `نتيجة اختبار المستوى: ${code} · ${cefr}${goal ? ` (الهدف: ${goal})` : ""}`,
      path: "/level-test",
      utm_source: a.utm_source || undefined,
      utm_medium: a.utm_medium || undefined,
      utm_campaign: a.utm_campaign || undefined,
      ref_code: getStoredRef() || undefined,
      visitor_id: getVisitorId() || undefined,
      touch: touchPayload(),
      // 12 to 17: the approval travels with the entry (the server writes its time)
      extra: { level: cefr, from: "level_test", ...(needsGuardianConsent(age) ? { age: String(age), minor_consent: minorConsent === true } : {}) },
    };
    const res = await timedFetch(FALLBACK_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, TIMEOUT_MS);
    return res.status === 200;
  } catch {
    return false;
  }
}
