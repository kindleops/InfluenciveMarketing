/* The public audit's HTML reading (src/server/html-scan.ts, audit.ts, audit-findings.ts): real-world markup, and cost that grows linearly. */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const HTTP = (html) => ({ status: 200, ms: 200, bytes: html.length, https: true, headers: { "strict-transport-security": "max-age=31536000" } });
const ROBOTS = { found: true, disallowAll: false, sitemaps: [] };
const SITEMAP = { found: true, url: "https://www.example.org/sitemap.xml", urls: 4 };

module.exports = async function auditScan() {
  const { scanHtml, metaTag, SCAN_MAX_CHARS } = S("html-scan");
  const { analyze } = S("audit");
  const { registrableDomain, sameSite } = S("net/site");
  const run = (html, url = "https://www.example.org/") => analyze(url, url, html, HTTP(html), ROBOTS, SITEMAP);
  const ids = (r) => r.detailed.map((f) => f.id);

  // Attributes as browsers accept them: double, single, unquoted, bare; any case.
  const doc = scanHtml(`<META NAME=viewport CONTENT=width=device-width,initial-scale=1><img src='/a.png' ALT><img alt="" src=/b.png><img src=/c.png><a href=/x title='go'>x</a>`);
  assert.equal(metaTag(doc, "viewport").attrs.content, "width=device-width,initial-scale=1");
  assert.deepEqual(doc.tags.filter((t) => t.name === "img").map((t) => "alt" in t.attrs), [true, true, false]);

  // A minified page like example.com's: unquoted viewport and lang.
  const minimal = `<!doctype html><html lang=en><head><title>Example Domain</title><meta name=viewport content="width=device-width,initial-scale=1"><style>body{background:#eee}</style><body><div><h1>Example Domain</h1><p>This domain is for use in documentation examples.<p><a href=https://iana.org/domains/example>Learn more</a></div>`;
  const a = run(minimal, "https://example.com/");
  assert.equal(a.page.viewport, true);
  assert.equal(a.page.lang, "en");
  assert.ok(!ids(a).includes("mobile.viewport-missing"), "an unquoted viewport is read");
  assert.ok(!ids(a).includes("a11y.lang-missing"));

  // A portal like wikipedia.org's: decorative images with a bare alt, and hundreds of links to sibling subdomains.
  const langs = Array.from({ length: 300 }, (_, i) => `<a href="//l${i}.example.org/" lang=x${i}><bdi>Lang ${i}</bdi></a>`).join("");
  const portal = `<!DOCTYPE html><html lang="en" class=no-js><head><meta charset=utf-8><title>Example Portal</title><meta name=viewport content="initial-scale=1,user-scalable=yes"></head><body><main><h1><img class=logo src=/logo.png alt></h1>${Array.from({ length: 6 }, (_, i) => `<img src=/i${i}.svg alt width=20>`).join("")}<nav>${langs}</nav><a href="https://other.example.net/">Elsewhere</a></main></body></html>`;
  const b = run(portal);
  assert.equal(b.page.imagesMissingAlt, 0, "a bare alt marks a decorative image");
  assert.ok(!ids(b).includes("a11y.img-alt"));
  assert.ok(!ids(b).includes("nav.no-internal-links"), "links to sibling subdomains are links to the same site");
  assert.equal(b.page.links.internal, 300);
  assert.equal(b.page.links.external, 1);
  assert.ok(b.passed.some((p) => p.check === "Internal links present" && p.evidence.startsWith("300 links to pages on example.org")));

  // Real omissions are still found.
  const bare = `<html><head><title>Hi</title></head><body><img src=/a.png><a href="/x"></a><input type=text name=q></body></html>`;
  const c = run(bare);
  for (const id of ["mobile.viewport-missing", "a11y.lang-missing", "a11y.img-alt", "a11y.empty-links", "a11y.input-labels", "a11y.no-main", "a11y.h1-missing"]) assert.ok(ids(c).includes(id), id);
  // ...and their markup-level opposites pass.
  const ok = `<html lang=en><body><main><h1>Hi</h1><a href=/x aria-label=Home><svg><title>Home</title></svg></a><a href=/y><svg><title>Shop</title></svg></a><label>Search <input type=search></label><label for=e>Email</label><input id=e type=email></main></body></html>`;
  const d = run(ok);
  for (const id of ["a11y.empty-links", "a11y.input-labels", "a11y.no-main", "a11y.h1-missing"]) assert.ok(!ids(d).includes(id), id);
  assert.equal(d.page.emailFields, 1);
  // End tags written with whitespace close their element.
  assert.deepEqual(scanHtml(`<a href=/a>One</a\n><a href=/b>Two</a >`).anchors.map((x) => x.text), ["One", "Two"]);
  // Comments and scripts are not markup.
  assert.equal(scanHtml(`<!-- <img src=x> --><script>document.write("<img src=y>")</script><img src=z alt>`).tags.filter((t) => t.name === "img").length, 1);

  // Same site.
  assert.equal(registrableDomain("en.wikipedia.org"), "wikipedia.org");
  assert.equal(registrableDomain("www.bbc.co.uk:443"), "bbc.co.uk");
  assert.ok(sameSite("shop.example.com", "www.example.com"));
  assert.ok(!sameSite("example.com", "example.net"));
  assert.ok(!sameSite("a.github.io", "b.github.io"));

  // Cost: large, repetitive or unterminated markup is read in linear time and only up to SCAN_MAX_CHARS.
  const size = 1_500_000;
  const rep = (s) => s.repeat(Math.ceil(size / s.length)).slice(0, size);
  const hostile = { a: rep("<a "), img: rep("<img "), meta: rep("<meta name=x "), quote: '<a href="' + rep("x"), lt: rep("<"), comment: rep("<!-- "), script: rep("<script>"), title: rep("<title "), mixed: rep("<a href=x><img alt><h1>x</h2><label><input>"), attrs: "<a " + rep("x=y "), close: rep("</a "), ldjson: rep('<script type=application/ld+json>{"a":1}</script>'), pixel: rep("connect.facebook.net/") };
  for (const [name, html] of Object.entries(hostile)) {
    const t = performance.now();
    run(html);
    const ms = performance.now() - t;
    assert.ok(ms < 1000, `${name}: ${ms.toFixed(0)} ms`);
  }
  const doubled = (k) => {
    const t = performance.now();
    scanHtml(rep("<a href=x><img alt>").slice(0, k));
    return performance.now() - t;
  };
  doubled(100_000);
  assert.ok(doubled(SCAN_MAX_CHARS) < 12 * doubled(SCAN_MAX_CHARS / 4) + 20, "four times the input costs about four times as much");
  assert.equal(scanHtml(rep("<p>x</p>")).truncated, true);
};
