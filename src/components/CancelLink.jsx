import { AUTO_RENEW_NOTE_AR, CANCEL_ANYTIME, SUBSCRIPTION_POLICY_PATH } from "../content/legal";

/**
 * Pricing copy helpers (Moyasar + Ministry of Commerce): every «إلغاء بأي وقت»
 * links to /subscription-policy, and the packages carry the auto-renewal line.
 * Prices, package names and layout are untouched — these only wrap text.
 */

const LINK = { color: "inherit", textDecoration: "underline", textUnderlineOffset: "3px", textDecorationThickness: "1px" };

/** Returns `text` with each «إلغاء بأي وقت» turned into a link to the policy. */
export function linkCancel(text, style) {
  if (typeof text !== "string" || !text.includes(CANCEL_ANYTIME)) return text;
  return text.split(CANCEL_ANYTIME).flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a key={`cancel-${i}`} href={SUBSCRIPTION_POLICY_PATH} style={{ ...LINK, ...style }}>
            {CANCEL_ANYTIME}
          </a>,
          part,
        ],
  );
}

/** «الاشتراك شهري ويتجدد تلقائياً، وتقدر تلغي التجديد بأي وقت.» + link. Sits under the packages. */
export function AutoRenewNote({ className, style }) {
  return (
    <p className={className} style={style}>
      {AUTO_RENEW_NOTE_AR}{" "}
      <a href={SUBSCRIPTION_POLICY_PATH} style={LINK}>
        سياسة الاشتراك والإلغاء والاسترداد
      </a>
    </p>
  );
}
