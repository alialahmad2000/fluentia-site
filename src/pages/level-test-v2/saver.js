/* ============================================================================
 * Level test v2 — saving the attempt without ever making anyone wait.
 * One request at a time. While it is on its way the newer states collapse into
 * one, so the newest state is what lands last. A save the network or the server
 * lost is not retried alone: what it carried goes with the next one.
 * ========================================================================== */

/** @param send (step, patch, opts) => Promise<{ ok } | { error, status? }> — never throws */
export function makeSaver(send) {
  let busy = null; // on its way
  let next = null; // the newest state, waiting for it
  let lost = {};   // carried by saves that did not arrive

  const failed = (r) => !!r?.error && (!r.status || r.status >= 500);

  const run = async () => {
    while (next) {
      busy = { step: next.step, patch: { ...lost, ...next.patch } };
      next = null;
      lost = {};
      const r = await send(busy.step, busy.patch);
      if (failed(r)) lost = { ...busy.patch, ...lost };
      busy = null;
    }
  };

  return {
    /** A new test: nothing of the old one may reach the new row. */
    forget() { next = null; lost = {}; },
    save(step, patch) {
      next = { step, patch: { ...next?.patch, ...patch } };
      if (!busy) run();
    },
    /** The page is being left: everything not confirmed yet goes out at once, in a request that outlives the page. */
    async now(step, patch) {
      const all = { ...lost, ...busy?.patch, ...next?.patch, ...patch };
      next = null;
      lost = {};
      const r = await send(step, all, { keepalive: true });
      if (failed(r)) lost = { ...all, ...lost };
    },
  };
}
