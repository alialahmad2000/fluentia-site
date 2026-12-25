import { useEffect, useRef } from "react";
import { enhancePrograms, programsHtml } from "./block.js";

/* The homepage's «برامج ذاتية» section, right under the monthly packages. The HTML never changes after the first render: enhancePrograms owns it from there. */
const HTML = { __html: programsHtml("home") };

export default function ProgramsBlock() {
  const ref = useRef(null);
  useEffect(() => enhancePrograms(ref.current), []);
  return (
    <section id="programs" ref={ref} className="pgb" aria-labelledby="programs-h">
      <div className="pgb-in" dangerouslySetInnerHTML={HTML} />
    </section>
  );
}
