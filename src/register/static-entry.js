// Bundled (esbuild IIFE) for the static pages that load no React. Loaded lazily by the tiny opener on the first [data-register] click.
import { openSheet } from "./sheet";
import { contextFromElement, inferContext } from "./open";
import { captureAttribution } from "../lib/attribution";

try { captureAttribution(); } catch { /* storage blocked: the sheet must still open */ }

window.FluentiaRegister = {
  contextFromElement,
  open(opts) { return openSheet({ ...inferContext(location.pathname), ...(opts || {}) }); },
};
