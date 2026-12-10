/* SSRF guard for prospect-supplied URLs (src/server/net/safeFetch.ts). */
const http = require("http");
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function ssrf() {
  const { isBlockedAddress, checkUrl, safeFetch } = S("net/safeFetch");
  const blocked = [
    "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "255.255.255.255", "198.18.0.1",
    "::1", "::", "fe80::1", "fc00::1", "fd00:ec2::254", "ff02::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "::ffff:169.254.169.254", "::ffff:a9fe:a9fe", "::127.0.0.1",
    "64:ff9b::7f00:1", "64:ff9b::a9fe:a9fe", "2002:7f00:1::", "2002:c0a8:101::1", "2001:db8::1", "fec0::1", "not-an-ip",
  ];
  for (const ip of blocked) assert.equal(isBlockedAddress(ip), true, `${ip} must be blocked`);
  for (const ip of ["93.184.216.34", "8.8.8.8", "2606:4700:4700::1111", "::ffff:8.8.8.8", "64:ff9b::808:808", "2002:808:808::1"]) assert.equal(isBlockedAddress(ip), false, `${ip} is public`);
  // isIP is pure (no node:net) so it runs on Workers; same contract as node:net.
  const { isIP } = S("net/safeFetch");
  const nodeNet = require("node:net");
  for (const v of ["1.2.3.4", "255.255.255.255", "256.1.1.1", "01.2.3.4", "::1", "2001:db8::1", "::ffff:1.2.3.4", "fe80::1%eth0", "example.com", "1.2.3", "", ":::", "::", "1::2::3", "1:2:3:4:5:6:7:8", "1:2:3:4:5:6:7:8:9", "1:2:3:4:5:6:1.2.3.4", "::1.2.3.4:5", "fe80::1%", "gggg::1", "12345::1"]) assert.equal(isIP(v), nodeNet.isIP(v), `isIP(${JSON.stringify(v)})`);

  const refuse = ["ftp://example.com", "file:///etc/passwd", "http://user:pw@example.com", "http://localhost/", "http://foo.internal/", "http://metadata.google.internal/", "http://printer.local/", "http://127.0.0.1/", "http://[::1]/", "http://2130706433/", "http://0x7f000001/", "http://169.254.169.254/latest/meta-data/", "http://[::ffff:169.254.169.254]/", "https://example.com:8443/", "http://intranet/"];
  for (const u of refuse) assert.throws(() => checkUrl(u), /not public|Only|credentials|valid/, `${u} must be refused`);
  assert.equal(checkUrl("example.com").protocol, "https:");

  // Redirect to a private address is refused on the hop, even from an allowed test host.
  const site = http.createServer((req, res) => {
    if (req.url === "/to-metadata") { res.writeHead(302, { location: "http://169.254.169.254/latest/meta-data/" }); return res.end(); }
    if (req.url === "/to-loopback-port") { res.writeHead(302, { location: "http://127.0.0.1:9/" }); return res.end(); }
    if (req.url === "/loop") { res.writeHead(302, { location: "/loop" }); return res.end(); }
    if (req.url === "/big") { res.setHeader("content-type", "text/html"); res.end("x".repeat(3 * 1024 * 1024)); return; }
    if (req.url === "/binary") { res.setHeader("content-type", "application/octet-stream"); res.end(Buffer.alloc(1000)); return; }
    if (req.url === "/slow") { setTimeout(() => res.end("late"), 3000); return; }
    res.setHeader("content-type", "text/html");
    res.end("<title>ok</title>");
  });
  await new Promise((r) => site.listen(4598, "127.0.0.1", r));
  const prev = process.env.AUDIT_ALLOW_PRIVATE_HOSTS;
  process.env.AUDIT_ALLOW_PRIVATE_HOSTS = "127.0.0.1:4598";
  try {
    const ok = await safeFetch("http://127.0.0.1:4598/");
    assert.equal(ok.status, 200);
    assert.match(ok.body, /ok/);
    await assert.rejects(safeFetch("http://127.0.0.1:4598/to-metadata"), /not public/);
    await assert.rejects(safeFetch("http://127.0.0.1:4598/to-loopback-port"), /not public|ports/);
    await assert.rejects(safeFetch("http://127.0.0.1:4598/loop"), /Too many redirects/);
    const big = await safeFetch("http://127.0.0.1:4598/big", { maxBytes: 1024 * 1024 });
    assert.equal(big.truncated, true);
    assert.ok(big.body.length <= 1024 * 1024);
    const bin = await safeFetch("http://127.0.0.1:4598/binary");
    assert.equal(bin.body, "", "non-text bodies are never read");
    await assert.rejects(safeFetch("http://127.0.0.1:4598/slow", { timeoutMs: 500 }), /too long/);
    // Without the allow-list entry, the same host is refused.
    process.env.AUDIT_ALLOW_PRIVATE_HOSTS = "";
    await assert.rejects(safeFetch("http://127.0.0.1:4598/"), /not public|ports/);
  } finally {
    process.env.AUDIT_ALLOW_PRIVATE_HOSTS = prev;
    await new Promise((r) => site.close(r));
  }
};
