// A fictional company website for the acceptance test's public audit.
// "Northwind Test Co." does not exist; this page is served on 127.0.0.1 only.
import http from "node:http";

const PORT = Number(process.env.TEST_SITE_PORT ?? 3199);

http
  .createServer((req, res) => {
    if (req.url === "/robots.txt") {
      res.setHeader("content-type", "text/plain");
      return res.end("User-agent: *\nAllow: /\nSitemap: http://127.0.0.1:" + PORT + "/sitemap.xml\n");
    }
    // A deliberately broken inquiry-alert webhook: the app must keep the
    // inquiry and tell operators that the alert failed.
    if (req.url === "/hook-fail") {
      req.resume();
      res.statusCode = 500;
      return res.end("simulated provider failure");
    }
    if (req.url === "/sitemap.xml") {
      res.setHeader("content-type", "application/xml");
      return res.end(`<?xml version="1.0"?><urlset><url><loc>http://127.0.0.1:${PORT}/</loc></url><url><loc>http://127.0.0.1:${PORT}/services</loc></url></urlset>`);
    }
    res.setHeader("content-type", "text/html; charset=utf-8");
    res.end(`<!doctype html>
<html><head><title>Northwind Test Co. — fictional property management (test fixture)</title>
<meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body>
<h1>Northwind Test Co.</h1>
<p>A fictional property management company used only in automated tests.</p>
<img src="/team.png"><img src="/building.png" alt="Building">
<a href="/contact">Contact us</a>
<script src="https://www.googletagmanager.com/gtm.js?id=GTM-TEST"></script>
</body></html>`);
  })
  .listen(PORT, "127.0.0.1", () => console.log(`test site on ${PORT}`));
