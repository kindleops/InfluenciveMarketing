/* "Check your own site" on /services/seo (src/server/seo-live-check.ts): the flag, the limits, validation, scope and a real read. */
const http = require("http");
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const PORT = 4597;
const ORIGIN = `http://127.0.0.1:${PORT}`;

module.exports = async function seoLiveCheck() {
  const { MemoryRateLimiter, admit, validateTarget, runLiveCheck, liveCheckEnabled, liveCheckPrivateHosts, clientAddress, runningChecks, LIMITS } = S("seo-live-check");
  const saved = Object.fromEntries(["SEO_LIVE_CHECK", "AUDIT_TEST_MODE", "AUDIT_ALLOW_PRIVATE_HOSTS", "SEO_CHECK_E2E_HOSTS", "E2E_RUN_ID"].map((k) => [k, process.env[k]]));
  const set = (k, v) => (v === undefined ? delete process.env[k] : (process.env[k] = v));
  try {
    // The flag: off unless exactly "on".
    for (const v of [undefined, "", "off", "true", "1", "ON "]) {
      set("SEO_LIVE_CHECK", v);
      assert.equal(liveCheckEnabled(), false, `SEO_LIVE_CHECK=${JSON.stringify(v)} is off`);
      assert.deepEqual(await admit(`k-${v}`, new MemoryRateLimiter()), { ok: false, error: "disabled" });
    }
    set("SEO_LIVE_CHECK", "on");
    assert.equal(liveCheckEnabled(), true);

    // The limiter: a fixed window per key, then a fresh one.
    let now = 1_000;
    const lim = new MemoryRateLimiter(() => now);
    for (let i = 0; i < 3; i++) assert.equal(await lim.hit("a", 3, 1000), true);
    assert.equal(await lim.hit("a", 3, 1000), false);
    assert.equal(await lim.hit("b", 3, 1000), true, "keys are independent");
    now += 1000;
    assert.equal(await lim.hit("a", 3, 1000), true, "a new window");

    // Per address, then site-wide; each admission holds a slot until released.
    const gates = new MemoryRateLimiter();
    for (let i = 0; i < LIMITS.perAddress; i++) {
      const g = await admit("visitor-1", gates);
      assert.equal(g.ok, true);
      g.release();
    }
    assert.equal((await admit("visitor-1", gates)).error, "rate_limited");
    const other = await admit("visitor-2", gates);
    assert.equal(other.ok, true, "another address still gets in");
    other.release();
    const site = new MemoryRateLimiter();
    let busy = 0;
    for (let i = 0; i < LIMITS.site + 3; i++) {
      const g = await admit(`v${i}`, site);
      if (g.ok) g.release();
      else if (g.error === "busy") busy++;
    }
    assert.equal(busy, 3, "the site-wide window caps every address together");
    assert.equal(runningChecks(), 0, "every slot was released");

    // Concurrency: slots are taken before anything is awaited, so simultaneous requests cannot all get in.
    const many = await Promise.all(Array.from({ length: LIMITS.concurrent + 3 }, (_, i) => admit(`c${i}`, new MemoryRateLimiter())));
    assert.equal(many.filter((g) => g.ok).length, LIMITS.concurrent);
    assert.ok(many.filter((g) => !g.ok).every((g) => g.error === "busy"));
    for (const g of many) if (g.ok) g.release();
    assert.equal(runningChecks(), 0);

    // The visitor address: Cloudflare's header first, never the first x-forwarded-for hop.
    const H = (o) => new Headers(o);
    assert.equal(clientAddress(H({ "cf-connecting-ip": "198.51.100.7", "x-forwarded-for": "203.0.113.1" })), "198.51.100.7");
    assert.equal(clientAddress(H({ "x-forwarded-for": "203.0.113.1, 198.51.100.9" })), "198.51.100.9", "the hop the nearest proxy appended");
    assert.equal(clientAddress(H({})), "unknown");

    // Private hosts: the staff audit's test allowlist never applies here; the e2e switch needs a suite run and loopback.
    set("AUDIT_TEST_MODE", "1");
    set("AUDIT_ALLOW_PRIVATE_HOSTS", `127.0.0.1:${PORT}`);
    set("E2E_RUN_ID", undefined);
    set("SEO_CHECK_E2E_HOSTS", `127.0.0.1:${PORT}`);
    assert.deepEqual(liveCheckPrivateHosts(), [], "no suite run, no private hosts");
    set("E2E_RUN_ID", "domain-test");
    set("SEO_CHECK_E2E_HOSTS", `127.0.0.1:${PORT}, 10.0.0.8:80, printer.local:${PORT}`);
    assert.deepEqual(liveCheckPrivateHosts(), [`127.0.0.1:${PORT}`], "loopback entries only");
    set("SEO_CHECK_E2E_HOSTS", undefined);
    assert.deepEqual(liveCheckPrivateHosts(), []);
    assert.equal((await validateTarget(`${ORIGIN}/`)).ok, false, "the audit's allowlist is ignored by the public check");

    // Validation: never a private, local or odd address; unresolvable and private read the same.
    for (const bad of ["", "   ", "not a url", "ftp://example.com", "http://localhost/", "http://127.0.0.1/", "http://10.0.0.8/", "http://169.254.169.254/latest/meta-data/", "http://[::1]/", "http://user:pw@example.com/", "http://printer.local/", "https://example.com:8443/", "https://no-such-host-qz7k3.invalid/", "x".repeat(400) + ".com", 42, null]) {
      const r = await validateTarget(bad);
      assert.equal(r.ok, false, `${JSON.stringify(bad)} is refused`);
      assert.ok(["invalid_url", "cannot_check"].includes(r.error), `${JSON.stringify(bad)}: ${r.error}`);
    }
    assert.equal((await validateTarget("http://127.0.0.1/")).error, "cannot_check");
    assert.equal((await validateTarget("https://no-such-host-qz7k3.invalid/")).error, "cannot_check");
    assert.equal((await validateTarget("not a url")).error, "invalid_url");

    // A real read of a local fixture site (the e2e switch), reported read by read.
    const seen = [];
    let mode = "normal";
    const fixture = http.createServer((req, res) => {
      seen.push(req.url);
      if (mode === "loop") {
        res.statusCode = 302;
        res.setHeader("location", `/hop${seen.length}`);
        return res.end();
      }
      if (mode === "slow") return setTimeout(() => res.end("late"), 3000);
      if (req.url === "/robots.txt") {
        res.setHeader("content-type", "text/plain");
        return res.end("User-agent: *\nAllow: /\nSitemap: https://elsewhere.example/sitemap.xml?probe=1\n");
      }
      if (req.url === "/sitemap.xml") {
        res.setHeader("content-type", "application/xml");
        return res.end(`<urlset><url><loc>${ORIGIN}/</loc></url></urlset>`);
      }
      res.setHeader("content-type", "text/html");
      res.end('<!doctype html><html lang=en><head><title>Fixture Roofing Co.</title><meta name=viewport content=width=device-width,initial-scale=1></head><body><h1>Fixture</h1><img src=/a.png><img src=/b.png alt><a href=/contact>Contact us</a></body></html>');
    });
    await new Promise((r) => fixture.listen(PORT, "127.0.0.1", r));
    set("SEO_CHECK_E2E_HOSTS", `127.0.0.1:${PORT}`);
    try {
      // The address is reduced to its site: path and query are dropped.
      const t = await validateTarget(`${ORIGIN}/private/path?probe=1#x`);
      assert.equal(t.ok, true);
      assert.equal(t.url.toString(), `${ORIGIN}/`);
      const reads = [];
      const r = await runLiveCheck(t.url, (x) => reads.push(x.file));
      assert.equal(r.ok, true, JSON.stringify(r));
      assert.deepEqual(reads, ["robots", "homepage", "sitemap"]);
      assert.deepEqual(seen, ["/robots.txt", "/", "/sitemap.xml"], "only the site's own robots.txt, homepage and sitemap; the off-site sitemap is not read");
      assert.equal(r.result.read.homepage.title, "Fixture Roofing Co.");
      assert.equal(r.result.read.sitemap.urls, 1);
      assert.ok(!r.result.findings.some((f) => f.id === "mobile.viewport-missing"), "an unquoted viewport is read");
      const alt = r.result.findings.find((f) => f.id === "a11y.img-alt");
      assert.ok(alt && alt.evidence.startsWith("1 of 2"), "a bare alt counts as alt text");
      assert.ok(r.result.passed.some((p) => p.check === "Page title present"));
      assert.ok(r.result.unknown.length >= 3, "what a public read cannot see is listed as unknown");
      assert.ok(!JSON.stringify(r.result).includes("<body"), "no page markup is returned");

      // A small, fixed number of requests per check, redirects included.
      seen.length = 0;
      mode = "loop";
      const looped = await runLiveCheck(t.url);
      assert.equal(looped.ok, false);
      assert.ok(seen.length <= LIMITS.maxRequests, `${seen.length} requests`);

      // When the visitor goes away the reads stop, and the check settles promptly.
      seen.length = 0;
      mode = "slow";
      const leave = new AbortController();
      const started = Date.now();
      setTimeout(() => leave.abort(), 300);
      const stopped = await runLiveCheck(t.url, () => {}, leave.signal);
      assert.deepEqual(stopped, { ok: false, error: "stopped" });
      assert.ok(Date.now() - started < 1500, `stopped after ${Date.now() - started} ms`);
      assert.equal(seen.length, 1, "nothing more was requested after the visitor left");
    } finally {
      await new Promise((r) => fixture.close(r));
    }
    // A site that is not there is a named failure, not a crash.
    const gone = await runLiveCheck(new URL(`${ORIGIN}/`));
    assert.equal(gone.ok, false);
    assert.ok(["unreachable", "timeout"].includes(gone.error), gone.error);
  } finally {
    for (const [k, v] of Object.entries(saved)) set(k, v);
  }
};
