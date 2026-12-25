/* A program as the page sells it now: the committed copy for the first paint and the built HTML, then the live row (sale switch, price, days, counts). */
import { useEffect, useState } from "react";
import { PROGRAMS } from "../../content/programsLive.js";
import { committedList, fetchPrograms } from "../../lib/programFacts.js";

const COMMITTED = committedList(PROGRAMS);
const EMPTY = { facts: {}, state: "off", price_sar: null, access_days: null };
export const committedProgram = (key) => COMMITTED.find((p) => p.key === key) || { key, ...EMPTY };

export function useProgram(key) {
  const [p, setP] = useState(() => committedProgram(key));
  useEffect(() => {
    let on = true;
    fetchPrograms({ timeoutMs: 8000 }).then((l) => {
      const live = l.find((x) => x.key === key);
      if (on && live) setP((old) => ({ ...live, facts: Object.keys(live.facts).length ? live.facts : old.facts }));
    }).catch(() => { /* the committed copy stays */ });
    return () => { on = false; };
  }, [key]);
  return { ...p, sells: p.state === "on" && p.price_sar > 0 };
}
