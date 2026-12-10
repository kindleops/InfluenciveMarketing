// Worker entry: the OpenNext handler, plus a Cron Trigger that calls the
// outbox runner with the CRON_SECRET bearer token (the same contract as any
// other scheduler). Built by `opennextjs-cloudflare build`, bundled by wrangler.
import handler from "./.open-next/worker.js";

export default {
  fetch: handler.fetch,
  async scheduled(_controller, env, ctx) {
    const secret = env.CRON_SECRET ?? "";
    if (secret.length < 24) return;
    const req = new Request("https://worker.internal/api/internal/events/run", { headers: { authorization: `Bearer ${secret}` } });
    ctx.waitUntil(handler.fetch(req, env, ctx));
  },
};
