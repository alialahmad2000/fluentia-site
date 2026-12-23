import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { HERO_TEST } from './src/content/heroTest.js'
import { EMAIL_PAGES } from './scripts/email-count.mjs'
import { trackHead, TRACK_MARK } from './scripts/track-asset.mjs'

const root = (p) => fileURLToPath(new URL(p, import.meta.url))

// /tour is a second page entry (tour.html) with its own CSS world: the student
// platform's components render there exactly as they do inside the LMS, clear of
// this site's global resets. In production vercel.json rewrites /tour/* to
// tour.html; this does the same for the dev server. Paths with a file extension
// (/tour/unit/cover.webp) are public assets and pass through untouched.
function tourEntryInDev() {
  return {
    name: 'tour-entry-dev',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const path = (req.url || '').split('?')[0]
        if (/^\/tour(\/|$)/.test(path) && !/\.[a-z0-9]+$/i.test(path)) req.url = '/tour.html'
        next()
      })
    },
  }
}

// index.html carries the hero A/B decision script; the HERO_TEST switch (src/content/heroTest.js) is written into it here.
function heroTestInHtml() {
  return {
    name: 'hero-test-in-html',
    transformIndexHtml: (html) => html.replace('__HERO_TEST__', HERO_TEST),
  }
}

// index.html and tour.html load the one measurement layer (public/t/fl-track.js) where the mark stands. `post`: the tag is
// written after vite has looked for scripts to bundle, so the public file stays as it is.
function trackInHtml() {
  return {
    name: 'fl-track-in-html',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => {
        if (!html.includes(TRACK_MARK)) throw new Error('fl-track mark missing in an html entry')
        return html.replace(TRACK_MARK, () => trackHead())
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), tourEntryInDev(), heroTestInHtml(), trackInHtml()],
  define: { __EMAIL_PAGES__: EMAIL_PAGES },
  build: {
    // dist/.vite/manifest.json: scripts/prerender-meta.mjs reads it to put a
    // prerendered route's lazy chunk (its CSS + JS) in that page's <head>, then
    // deletes it so it is never deployed.
    manifest: true,
    rollupOptions: {
      input: {
        main: root('./index.html'),
        tour: root('./tour.html'),
      },
      // inner-light (docs/inner-light): the light stylesheet is ONE cacheable assets/inner-light-<hash>.css that the
      // React pages (via the manifest) and the static guide pages (scripts/build-guide.mjs) both link.
      // ONLY il.css goes in the manual chunk: it has no imports, so the chunk is pure CSS. Listing the JS modules
      // here made Rollup move their shared dependencies (prices, whatsapp, track…) into the chunk, and then the
      // main entry, `/` included, loaded it (seen on the P1 preview, 2026-12-21).
      output: {
        manualChunks(id) {
          if (/[\\/]src[\\/]inner-light[\\/]il\.css$/.test(id)) return 'inner-light'
        },
      },
    },
  },
})
