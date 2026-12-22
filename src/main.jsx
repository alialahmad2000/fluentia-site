// Tajawal — Arabic display + body
import '@fontsource/tajawal/300.css';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import '@fontsource/tajawal/800.css';
import '@fontsource/tajawal/900.css';

// Readex Pro — Arabic body fallback + variable axis
import '@fontsource-variable/readex-pro';

// Inter — Latin numbers + technical labels
import '@fontsource-variable/inter';

// New fonts for /v2 landing (Modern Cinematic)
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/500.css";
import "@fontsource/tajawal/700.css";
import "@fontsource/tajawal/800.css";
import "@fontsource/tajawal/900.css";
import "@fontsource/readex-pro/300.css";
import "@fontsource/readex-pro/400.css";
import "@fontsource/readex-pro/500.css";
import "@fontsource/readex-pro/600.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";

// V1 landing fonts (/v1 Obsidian Azure) — Alexandria display
import "@fontsource/alexandria/300.css";
import "@fontsource/alexandria/500.css";
import "@fontsource/alexandria/600.css";
import "@fontsource/alexandria/700.css";
import "@fontsource/alexandria/800.css";
import "@fontsource/aref-ruqaa/400.css"; // founder signature only

// Cairo + Cormorant Garamond (tour rooms, verbs, /next, /v5)
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";

// Landing design tokens
import './styles/landing-tokens.css';

// Premium design tokens (deprecated — kept for legacy /v1 route)
import './styles/fresh-tokens.deprecated.css';
import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import './styles/typography.css'
import App from './App.jsx'
import { captureRefFromUrl } from './utils/affiliateTracking'
import { captureAttribution, getAttribution } from './lib/attribution'
import { installPortalLinks } from './lib/portal'
import { installWhatsAppClickTracking } from './lib/track'
import { installRegisterOpener } from './register/open'
import { installChatLauncher } from './chat/launcher'

// Capture affiliate ref code on first load
captureRefFromUrl()
// Remember where this visitor came from before any navigation drops the query
// string, and count every WhatsApp tap (the site's main conversion path).
captureAttribution()
installWhatsAppClickTracking()
installRegisterOpener()
// «راسلنا»: only the button ships with the page; the panel is its own chunk, loaded on the first tap.
installChatLauncher(() => import('./chat/panel'))
installPortalLinks(getAttribution) // no-op while the join portal switch is off (src/lib/portal.js)

const tree = (
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
)

// Routes listed in src/content/seo.js / articles / work-english ship with their
// markup already inside #root (scripts/prerender-meta.mjs), stamped with the path
// it was rendered for. Hydrate only when that stamp matches THIS path — anything
// else (the app shell, a stale cache) is rendered from scratch.
const rootEl = document.getElementById('root')
let here = window.location.pathname
try { here = decodeURIComponent(here) } catch { /* keep raw */ }
if (rootEl.hasChildNodes() && rootEl.dataset.prerendered === here) {
  ReactDOM.hydrateRoot(rootEl, tree, {
    onRecoverableError(err) {
      // A mismatch is recovered by client rendering that subtree; log, don't crash.
      if (typeof console !== 'undefined') console.warn('[hydrate]', err?.message || err)
    },
  })
} else {
  rootEl.textContent = ''
  ReactDOM.createRoot(rootEl).render(tree)
}
