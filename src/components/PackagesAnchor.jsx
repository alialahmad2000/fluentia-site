/**
 * `/#packages` landing spot. The packages section keeps its own id (`fx-pricing`, PRICING_ID in lib/payFirst.js,
 * used by every in-site link); this zero-size, out-of-flow marker at the top of the section makes the public
 * short anchor `/#packages` work too (the waitlist routes 301 there). No layout or visual effect.
 */
export default function PackagesAnchor() {
  return <span id="packages" aria-hidden="true" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} />;
}
