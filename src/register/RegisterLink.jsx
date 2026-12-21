import { registerAttrObj } from "./attrs.js";

/** <RegisterLink pkg="private" from="prices_private" className="…">سجّل اهتمامك</RegisterLink>
 *  A real link (href=/register?…) that the global opener turns into the sheet; works without JS and in a new tab. */
export default function RegisterLink({ pkg, goal, from, level, detail, kind, plan, children, ...rest }) {
  return <a {...registerAttrObj({ pkg, goal, from, level, detail, kind, plan })} {...rest}>{children}</a>;
}
