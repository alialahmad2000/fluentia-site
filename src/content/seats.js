/**
 * Open seats per package: THE ONE PLACE to change the numbers shown on the packages section
 * (the seat line under each «اشترك في …» button). Hand-edited, unlike prices.js, which is generated
 * from the DB price table (scripts/sync-prices.mjs); seats are not in that table, so they live next to it.
 *
 *   fardi            التدريب الفردي   (individual: "باقي … هالشهر")
 *   fardi_intensive  التدريب الفردي المكثّف  (individual: "باقي … هالشهر")
 *   tamayuz          تميّز           (group: "القروب الجاي باقي فيه …")
 *   asas             أساس            (group: "القروب الجاي باقي فيه …")
 *
 * Set a value to 0 (or remove the key) to hide that package's seat line. Edit, `npm run build`, push to main.
 */
export const SEATS = {
  fardi: 2,
  fardi_intensive: 1,
  tamayuz: 3,
  asas: 4,
};

/** "مقعد واحد" / "مقعدين" / "3 مقاعد" (3-10) / "12 مقعد" (11+). */
function seatsPhrase(n) {
  if (n === 1) return "مقعد واحد";
  if (n === 2) return "مقعدين";
  if (n <= 10) return `${n} مقاعد`;
  return `${n} مقعد`;
}

/** The Arabic seat line for a package, or null (hide the line) when its value is 0 / missing. */
export function seatLine(key, { group = false } = {}) {
  const n = Math.floor(Number(SEATS[key]));
  if (!Number.isFinite(n) || n <= 0) return null;
  return group ? `القروب الجاي باقي فيه ${seatsPhrase(n)}` : `باقي ${seatsPhrase(n)} هالشهر`;
}

/** Phase 2 (big update): «باقي {n} مقاعد من أصل 7 في القروب الجاي» for the two group packages; null hides the line. */
export function groupSeatsLine(key) {
  const n = Math.floor(Number(SEATS[key]));
  if (!Number.isFinite(n) || n <= 0) return null;
  return `باقي ${seatsPhrase(n)} من أصل 7 في القروب الجاي`;
}
