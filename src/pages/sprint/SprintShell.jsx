import { LightPage } from '../../inner-light';
import './sprint.css';

/** Shared frame for the sprint pages (/waves, /executive) — the light system's LightPage (inner-light P8). `waText` is kept for callers. */
export default function SprintShell({ path, chunk, children }) {
  return <LightPage path={path} chunk={chunk} className="sx">{children}</LightPage>;
}
