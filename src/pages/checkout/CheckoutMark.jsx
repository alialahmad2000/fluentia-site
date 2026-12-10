import { MARK_BOX, MARK_PATHS } from '../../lib/brandMark';

const TONES = ['#7dd3fc', '#38bdf8', '#0ea5e9', '#0369a1'];

/** The feather-F in flat brand blues (same paint as the /join page header). */
export default function CheckoutMark({ size = 24 }) {
  const [x, y, w, h] = MARK_BOX;
  return (
    <svg width={size} height={size * (h / w)} viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true" focusable="false">
      {MARK_PATHS.map(([t, d], i) => <path key={i} d={d} fill={TONES[t]} />)}
    </svg>
  );
}
