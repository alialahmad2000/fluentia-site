import PriorityForm from "../../pages/checkout/PriorityForm";
import "../../pages/apply/apply.css"; // .ja-input / .ja-btn used by PriorityForm; restyled under .tt-prio (topTiers.css)

/**
 * Lazy chunk for the top-tier band: loaded only when a seat is taken (server seats 0) AND the visitor taps
 * «احجز أولويتك للفترة الجاية», so the homepage never ships the form or its CSS up front.
 */
export default function TopTierPriority({ slug, label, src }) {
  return <PriorityForm slug={slug} label={label} src={src} id={`priority-${slug}`} />;
}
