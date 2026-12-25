// Entry for the static pages (bundled by scripts/build-guide.mjs into dist/assets/inner-light-<hash>.js, loaded with defer).
import { enhanceAll } from "./menu.js";
import { enhanceAllNavs } from "./nav.js";
import { enhanceSeats } from "./seats.js";
import { enhancePrograms } from "../programs-block/block.js";

enhanceAll();
enhanceAllNavs();
enhanceSeats();
enhancePrograms();
