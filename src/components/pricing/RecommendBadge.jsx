/** «ننصح فيه»: the one recommendation on the ladder, on فردي مكثّف only. Flat chip, inline styles (any host). */
export default function RecommendBadge({ style }) {
  return (
    <span
      className="tt-rec"
      style={{ display: "inline-block", padding: "2px 10px", borderRadius: 999, background: "#ffb547", color: "#060914", fontSize: 13, fontWeight: 700, lineHeight: 1.6, whiteSpace: "nowrap", verticalAlign: "middle", width: "fit-content", alignSelf: "flex-start", ...style }}
    >
      ننصح فيه
    </span>
  );
}
