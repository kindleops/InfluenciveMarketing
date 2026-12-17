/* "Check your own site" on /services/seo (src/server/seo-live-check.ts): the flag, the limits, validation, and a real read. */
const http = require("http");
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function seoLiveCheck() {
  const { MemoryRateLimiter, admit, validateTarget, runLiveCheck, liveCheckEnabled, LIMITS } = S("seo-live-check");
  const prevFlag = process.env.SEO_LIVE_CHECK;
  const prevHosts = process.env.AUDIT_ALLOW_PRIVATE_HOSTS;
  try {
    // The flag: off unless exactly "on".
    for (const v of [undefined, "", "off", "true", "1", "ON "]) {
      if (v === undefined) delete process.env.SEO_LIVE_CHECK;
      else process.env.SEO_LIVE_CHECK = v;
      assert.equal(liveCheckEnabled(), false, `SEO_LIVE_CHECK=${JSON.stringify(v)} is off`);
      assert.equal(await admit(`k-${v}`, new MemoryRateLimiter()), "disabled");
    }
    process.env.SEO_LIVE_CHECK = "on";
    assert.equal(liveCheckEnabled(), true);

    // The limiter: a fixed window per key, then a fresh one.
    let now = 1_000;
    const lim = new MemoryRateLimiter(() => now);
    for (let i = 0; i < 3; i++) assert.equal(await lim.hit("a", 3, 1000), true);
    assert.equal(await lim.hit("a", 3, 1000), false);
    assert.equal(await lim.hit("b", 3, 1000), true, "keys are independent");
    now += 1000;
    assert.equal(await lim.hit("a", 3, 1000), true, "a new window");

    // Per address, then site-wide.
    const gates = new MemoryRateLimiter();
    for (let i = 0; i < LIMITS.perAddress; i++) assert.equal(await admit("visitor-1", gates), null);
    assert.equal(await admit("visitor-1", gates), "rate_limited");
    assert.equal(await admit("visitor-2", gates), null, "another address still gets in");
    const site = new MemoryRateLimiter();
    let busy = 0;
    for (let i = 0; i < LIMITS.site + 3; i++) if ((await admit(`v${i}`, site)) === "busy") busy++;
    assert.equal(busy, 3, "the site-wide window caps every address together");

    // Validation: never a private, local or odd address.
    process.env.AUDIT_ALLOW_PRIVATE_HOSTS = "";
    for (const bad of ["", "   ", "not a url", "ftp://example.com", "http://localhost/", "http://127.0.0.1/", "http://10.0.0.8/", "http://169.254.169.254/latest/meta-data/", "http://[::1]/", "http://user:pw@example.com/", "http://printer.local/", "https://example.com:8443/", "x".repeat(400) + ".com", 42, null]) {
      const r = await validateTarget(bad);
      assert.equal(r.ok, false, `${JSON.stringify(bad)} is refused`);
      assert.ok(["invalid_url", "not_public", "unreachable"].includes(r.error), `${JSON.stringify(bad)}: ${r.error}`);
    }
    assert.equal((await validateTarget("http://127.0.0.1/")).error, "not_public");
    assert.equal((await validateTarget("http://10.0.0.8:9999/")).error, "not_public");

    // A real read of a local site (allowed for tests only), reported read by read.
    const site2 = http.createServer((req, res) => {
      if (req.url === "/robots.txt") { res.setHeader("content-type", "text/plain"); return res.end("User-agent: *\nAllow: /\n"); }
      if (req.url === "/sitemap.xml") { res.setHeader("content-type", "application/xml"); return res.end("<urlset><url><loc>http://127.0.0.1:4597/</loc></url></urlset>"); }
      res.setHeader("content-type", "text/html");
      res.end('<!doctype html><html lang="en"><head><title>Fixture Roofing Co.</title><meta name="viewport" content="width=device-width"></head><body><h1>Fixture</h1><img src="/a.png"><a href="/contact">Contact us</a></body></html>');
    });
    await new Promise((r) => site2.listen(4597, "127.0.0.1", r));
    process.env.AUDIT_ALLOW_PRIVATE_HOSTS = "127.0.0.1:4597";
    try {
      const t = await validateTarget("http://127.0.0.1:4597/");
      assert.equal(t.ok, true);
      const reads = [];
      const r = await runLiveCheck(t.url, (x) => reads.push(x.file));
      assert.equal(r.ok, true);
      assert.deepEqual(reads, ["robots", "homepage", "sitemap"]);
      assert.equal(r.result.read.robots.found, true);
      assert.equal(r.result.read.homepage.title, "Fixture Roofing Co.");
      assert.equal(r.result.read.sitemap.urls, 1);
      assert.ok(r.result.findings.some((f) => /alt/i.test(f.title)), "the image without alt text is found");
      assert.ok(r.result.passed.some((p) => p.check === "Page title present"));
      assert.ok(r.result.unknown.length >= 3, "what a public read cannot see is listed as unknown");
      assert.ok(!JSON.stringify(r.result).includes("<body"), "no page markup is returned");
    } finally {
      await new Promise((r) => site2.close(r));
    }
    // A site that is not there is a named failure, not a crash.
    const gone = await runLiveCheck(new URL("http://127.0.0.1:4597/"));
    assert.equal(gone.ok, false);
    assert.ok(["unreachable", "timeout"].includes(gone.error));
  } finally {
    if (prevFlag === undefined) delete process.env.SEO_LIVE_CHECK;
    else process.env.SEO_LIVE_CHECK = prevFlag;
    process.env.AUDIT_ALLOW_PRIVATE_HOSTS = prevHosts ?? "";
  }
};
