/* This network cannot reach the 172.66.x addresses *.pages.dev resolves to, but any Cloudflare
 * edge serves the host by SNI. Send pages.dev traffic through fluentia.academy's own edge IP.
 * Import for the side effect (node fetch) and pass CHROMIUM_ARGS to Playwright. */
import dns from "node:dns";
const { address: EDGE } = await dns.promises.lookup("fluentia.academy", { family: 4 });
const original = dns.lookup;
dns.lookup = function (host, options, callback) {
  if (!/\.pages\.dev$/.test(host)) return original.call(dns, host, options, callback);
  const cb = typeof options === "function" ? options : callback;
  const all = typeof options === "object" && options?.all;
  process.nextTick(() => (all ? cb(null, [{ address: EDGE, family: 4 }]) : cb(null, EDGE, 4)));
};
export const CHROMIUM_ARGS = [`--host-resolver-rules=MAP *.pages.dev ${EDGE}`];
