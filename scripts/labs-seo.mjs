#!/usr/bin/env node
/*
 * MIT licence · Copyright (c) 2026 Ascervon
 *
 * Search and preview-performance checks for the Labs pages (F-18D §9,
 * docs/labs/29-RESOURCE-PAGES.md §11). Everything runs against a running
 * Labs dev server (HANDOFF §1), because Labs pages exist only there: the
 * script reads the HTML a crawler would receive, not the source.
 *
 *   node scripts/labs-seo.mjs --check   [--base URL]
 *       Content quality: every page in the SEO manifest has a unique title
 *       (60 characters or fewer, as it will read at /labs), a unique
 *       description (70 to 160 characters), a canonical URL on the future
 *       /labs path, one h1, BreadcrumbList JSON-LD that parses, every JSON-LD
 *       block parses, robots noindex while under /preview, and no two
 *       descriptions that are near duplicates. Then a crawl from the Labs
 *       home following links in the server HTML: every manifest page must be
 *       reachable in at most three clicks, and every Labs page the crawl
 *       finds must be in the manifest (no orphans, no unlisted pages).
 *       Exit 1 on any failure.
 *   node scripts/labs-seo.mjs --images  [--base URL]
 *       Preview images in Chromium at desktop (1440 by 900) and phone (390 by
 *       844). Fails when an <img> has no width and height, when the largest
 *       image in the first screen (the likely LCP element) is lazy and not
 *       preloaded, or when an eager image sits more than one screen below the
 *       first. Warns for other lazy images in the first screen and eager ones
 *       within a screen below it: Chromium starts fetching lazy images
 *       1250 to 2500 px before they scroll in, so near the fold the
 *       attribute matters little.
 *   node scripts/labs-seo.mjs --lcp     [--base URL] [--runs 3] [--out file.json] [--paths a,b]
 *       Largest Contentful Paint in Chromium, desktop (no CPU slowdown,
 *       40 ms latency, 10 Mbit/s) and phone (390 by 844, CPU slowed by a
 *       factor of four, 150 ms latency, 1.6 Mbit/s down; the Lighthouse
 *       mobile profile). Cold cache per run; each page is loaded once first
 *       so the dev server has compiled it. Prints the median and writes all
 *       runs to --out.
 *   node scripts/labs-seo.mjs --lastmod
 *       Writes src/content/labs/lastmod.generated.json: for every page in the
 *       manifest, the date of the last git commit touching its source paths.
 *       The sitemap proposal reads it (src/app/preview/labs/_site/seo.ts).
 *
 * The manifest of pages comes from the gated route /preview/labs/seo.json
 * (src/app/preview/labs/seo.json/route.labs.ts), which reads the same table
 * the pages use for their metadata.
 *
 * --base defaults to http://127.0.0.1:3102. No dependencies beyond the
 * repository's Playwright (for --images and --lcp).
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BASE = opt("--base", "http://127.0.0.1:3102").replace(/\/$/, "");
const mode = ["--check", "--images", "--lcp", "--lastmod"].find((m) => args.includes(m)) ?? "--check";

/* ---------- shared ---------- */

async function get(path) {
  const res = await fetch(BASE + path, { redirect: "manual" });
  return { status: res.status, location: res.headers.get("location"), text: res.status === 200 ? await res.text() : "" };
}

async function manifest() {
  const r = await get("/preview/labs/seo.json");
  if (r.status !== 200) throw new Error(`GET /preview/labs/seo.json returned ${r.status}. Is the Labs dev server running at ${BASE}?`);
  return JSON.parse(r.text);
}

const decode = (s) =>
  s
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&rsquo;/g, "’")
    .replace(/&amp;/g, "&");

function attr(tag, name) {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return m ? decode(m[1]) : null;
}

/** The parts of a page's HTML a crawler reads for these checks. */
function readHtml(html) {
  const head = html.slice(0, html.indexOf("</head>") > 0 ? html.indexOf("</head>") : html.length);
  const title = decode(/<title>([^<]*)<\/title>/.exec(head)?.[1] ?? "");
  const metas = [...head.matchAll(/<meta\s[^>]*>/g)].map((m) => m[0]);
  const meta = (key, val) => {
    const tag = metas.find((t) => attr(t, key) === val);
    return tag ? attr(tag, "content") : null;
  };
  const canonical = [...head.matchAll(/<link\s[^>]*>/g)].map((m) => m[0]).find((t) => attr(t, "rel") === "canonical");
  // Script bodies are skipped when counting headings and links.
  const body = html.replace(/<script\b[\s\S]*?<\/script>/g, "");
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const main = /<main\b[\s\S]*<\/main>/.exec(body)?.[0] ?? "";
  const words = decode(main.replace(/<style\b[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ")).split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
  const links = [...body.matchAll(/<a\s[^>]*href="([^"]*)"[^>]*>/g)].map((m) => decode(m[1]));
  return {
    title,
    description: meta("name", "description"),
    robots: meta("name", "robots"),
    ogTitle: meta("property", "og:title"),
    ogUrl: meta("property", "og:url"),
    ogImage: meta("property", "og:image"),
    twitterCard: meta("name", "twitter:card"),
    canonical: canonical ? attr(canonical, "href") : null,
    words,
    h1: (body.match(/<h1[\s>]/g) ?? []).length,
    ld,
    links,
  };
}

/* ---------- --check ---------- */

/** Word shingles of three, for near-duplicate descriptions (Jaccard similarity). */
function shingles(s) {
  const w = s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const out = new Set();
  for (let i = 0; i + 2 < w.length; i++) out.add(w.slice(i, i + 3).join(" "));
  return out;
}
function jaccard(a, b) {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  const union = a.size + b.size - inter;
  return union ? inter / union : 0;
}
/** At or above this share of shared three-word runs, two descriptions are flagged as near duplicates. */
const NEAR_DUPLICATE = 0.3;

async function check() {
  const m = await manifest();
  const errors = [];
  const warnings = [];
  const pages = m.pages;
  const seen = new Map();
  const titles = new Map();
  const descriptions = [];
  const serviceLinks = new Set();
  const PREVIEW_MARK = m.previewTitleMark; // " (local preview)", stripped to read the title as it will be at /labs

  for (const p of pages) {
    const r = await get(p.path);
    if (r.status !== 200) {
      errors.push(`${p.path}: HTTP ${r.status}`);
      continue;
    }
    const h = readHtml(r.text);
    seen.set(p.path, h);
    const where = p.path;
    const title = PREVIEW_MARK && h.title.endsWith(PREVIEW_MARK) ? h.title.slice(0, -PREVIEW_MARK.length) : h.title;
    if (title !== p.fullTitle) errors.push(`${where}: rendered title "${title}" differs from the manifest's "${p.fullTitle}"`);
    if (title.length > 60) errors.push(`${where}: title is ${title.length} characters (60 at most): "${title}"`);
    if (titles.has(title)) errors.push(`${where}: title "${title}" repeats ${titles.get(title)}`);
    titles.set(title, where);
    const d = h.description ?? "";
    if (!d) errors.push(`${where}: no meta description`);
    else if (d.length < 70 || d.length > 160) errors.push(`${where}: description is ${d.length} characters (70 to 160): "${d}"`);
    descriptions.push({ where, d });
    if (!h.canonical) errors.push(`${where}: no canonical link`);
    else {
      const path = new URL(h.canonical).pathname;
      if (path.startsWith("/preview")) errors.push(`${where}: canonical ${h.canonical} is a preview path`);
      if (path !== p.canonicalPath) errors.push(`${where}: canonical path ${path}, expected ${p.canonicalPath}`);
    }
    if (h.ogUrl !== h.canonical) errors.push(`${where}: og:url ${h.ogUrl} differs from the canonical ${h.canonical}`);
    if (!h.ogTitle) errors.push(`${where}: no og:title`);
    if (!h.twitterCard) errors.push(`${where}: no twitter:card`);
    if (p.path.startsWith("/preview/") && !/noindex/.test(h.robots ?? "")) errors.push(`${where}: under /preview without robots noindex (robots: ${h.robots})`);
    if (h.h1 !== 1) errors.push(`${where}: ${h.h1} h1 elements (exactly one expected)`);
    const parsed = [];
    for (const raw of h.ld) {
      try {
        parsed.push(JSON.parse(raw));
      } catch (e) {
        errors.push(`${where}: JSON-LD does not parse (${e.message})`);
      }
    }
    const nodes = parsed.flatMap((x) => (Array.isArray(x) ? x : x["@graph"] ?? [x]));
    const crumbs = nodes.find((n) => n["@type"] === "BreadcrumbList");
    if (!crumbs) errors.push(`${where}: no BreadcrumbList JSON-LD`);
    else {
      const items = crumbs.itemListElement ?? [];
      if (!items.length || items.some((it, i) => it.position !== i + 1 || !it.name || !it.item)) errors.push(`${where}: BreadcrumbList items malformed`);
      const last = items[items.length - 1]?.item;
      if (last && new URL(last).pathname !== p.publicPath) errors.push(`${where}: last breadcrumb ${last} is not the page's public path ${p.publicPath}`);
    }
    for (const n of nodes) {
      for (const banned of ["aggregateRating", "review", "offers"]) if (n[banned]) errors.push(`${where}: JSON-LD ${n["@type"]} carries ${banned}`);
      if (JSON.stringify(n).includes("/preview/")) errors.push(`${where}: JSON-LD ${n["@type"]} contains a /preview URL`);
    }
    if (h.words < m.thinWords && p.indexable) warnings.push(`${where}: thin, ${h.words} words of text in <main> (below ${m.thinWords}); needs more explanation before release`);
    const hrefs = new Set(h.links.map((x) => (x.startsWith(BASE) ? x.slice(BASE.length) : x).split(/[?#]/)[0]));
    for (const must of p.mustLink) if (!hrefs.has(must)) errors.push(`${where}: does not link to ${must}`);
    for (const svc of [...hrefs].filter((x) => x.startsWith("/services/"))) serviceLinks.add(svc);
  }

  // Every service a Labs page links to must be a live page of the main site.
  for (const svc of serviceLinks) {
    const r = await get(svc);
    if (r.status !== 200) errors.push(`service link ${svc} returns ${r.status}`);
  }

  // Near-duplicate descriptions across pages.
  const sh = descriptions.map((x) => ({ ...x, s: shingles(x.d) }));
  let closest = { sim: 0, a: "", b: "" };
  for (let i = 0; i < sh.length; i++)
    for (let j = i + 1; j < sh.length; j++) {
      const sim = jaccard(sh[i].s, sh[j].s);
      if (sim > closest.sim) closest = { sim, a: sh[i].where, b: sh[j].where };
      if (sim >= NEAR_DUPLICATE) errors.push(`near-duplicate descriptions (${sim.toFixed(2)}): ${sh[i].where} and ${sh[j].where}`);
    }
  const descSeen = new Map();
  for (const { where, d } of descriptions) {
    if (descSeen.has(d)) errors.push(`${where}: description repeats ${descSeen.get(d)}`);
    descSeen.set(d, where);
  }

  // Crawl from the home page, following <a href> in the server HTML.
  const isLabsPage = (href) => href.startsWith("/preview/labs") && !href.startsWith("/preview/labs/files/") && !href.includes("#");
  const norm = (href) => href.split("?")[0].replace(/\/$/, "") || "/";
  const depth = new Map([["/preview/labs", 0]]);
  const queue = ["/preview/labs"];
  const htmlOf = new Map([...seen].map(([k, v]) => [k, v]));
  while (queue.length) {
    const at = queue.shift();
    const d = depth.get(at);
    if (d >= 3) continue;
    let h = htmlOf.get(at);
    if (!h) {
      const r = await get(at);
      if (r.status !== 200) continue;
      h = readHtml(r.text);
      htmlOf.set(at, h);
    }
    for (const raw of h.links) {
      const href = raw.startsWith(BASE) ? raw.slice(BASE.length) : raw;
      if (!href.startsWith("/") || !isLabsPage(href)) continue;
      const n = norm(href);
      if (!depth.has(n)) {
        depth.set(n, d + 1);
        queue.push(n);
      }
    }
  }
  const inManifest = new Set(pages.map((p) => p.path));
  for (const p of pages) {
    if (!depth.has(p.path)) errors.push(`${p.path}: not reachable from /preview/labs in three clicks (orphan)`);
  }
  for (const [path] of depth) {
    if (inManifest.has(path) || m.notPages.some((x) => path === x || path.startsWith(x + "/"))) continue;
    const r = await get(path);
    if (r.status === 200) errors.push(`${path}: a Labs page linked from the site but missing from the SEO manifest`);
  }

  const maxDepth = Math.max(...pages.map((p) => depth.get(p.path) ?? 99));
  const listed = pages.filter((p) => p.indexable).length;
  console.log(`${pages.length} pages checked: ${listed} indexable and in the sitemap at release, ${pages.length - listed} kept out of it (personal, print versions, the example site's inner pages).`);
  console.log(`Crawl from /preview/labs: deepest manifest page at ${maxDepth} click(s); ${depth.size} Labs URLs found.`);
  console.log(`Closest pair of descriptions: ${closest.sim.toFixed(2)} (${closest.a} and ${closest.b}); near duplicate at ${NEAR_DUPLICATE}.`);
  for (const w of warnings) console.log(`warning: ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`);
    console.error(`${errors.length} error(s).`);
    process.exit(1);
  }
  console.log("SEO check passed.");
}

/* ---------- browser helpers ---------- */

async function browser() {
  const { chromium } = await import("playwright");
  return chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM || "/opt/pw-browsers/chromium" });
}

const PROFILES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, cpu: 1, net: { latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (10 * 1024 * 1024) / 8 } },
  phone: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    cpu: 4,
    net: { latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 },
  },
};

async function newPage(b, profile, { throttle }) {
  const p = PROFILES[profile];
  const ctx = await b.newContext({ viewport: p.viewport, deviceScaleFactor: p.deviceScaleFactor, isMobile: p.isMobile, hasTouch: p.hasTouch });
  const page = await ctx.newPage();
  if (throttle) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, ...p.net });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: p.cpu });
  }
  return { ctx, page };
}

/* ---------- --images ---------- */

async function images() {
  const m = await manifest();
  const b = await browser();
  const problems = [];
  const notes = [];
  const report = [];
  for (const profile of ["desktop", "phone"]) {
    for (const p of m.pages) {
      const { ctx, page } = await newPage(b, profile, { throttle: false });
      await page.goto(BASE + p.path, { waitUntil: "load", timeout: 120000 });
      await page.waitForTimeout(800);
      const res = await page.evaluate(() => {
        const vh = innerHeight;
        const preloads = [...document.querySelectorAll('link[rel="preload"][as="image"]')].map((l) => l.getAttribute("href") || l.getAttribute("imagesrcset") || "");
        return {
          preloads,
          imgs: [...document.images].map((img) => {
            const r = img.getBoundingClientRect();
            const style = getComputedStyle(img);
            const shown = r.width > 1 && r.height > 1 && style.visibility !== "hidden" && style.display !== "none";
            return {
              src: (img.currentSrc || img.src).replace(location.origin, ""),
              w: img.getAttribute("width"),
              h: img.getAttribute("height"),
              loading: img.getAttribute("loading") || "auto",
              priority: img.getAttribute("fetchpriority") || "auto",
              top: Math.round(r.top + scrollY),
              area: Math.round(r.width * r.height),
              shown,
              above: shown && r.top < vh && r.bottom > 0,
            };
          }),
          vh,
        };
      });
      const shown = res.imgs.filter((i) => i.shown);
      const lead = shown.filter((i) => i.above).sort((a, b2) => b2.area - a.area)[0] ?? null;
      for (const i of shown) {
        if (!i.w || !i.h) problems.push(`${profile} ${p.path}: ${i.src} has no width/height attributes`);
        if (i !== lead && i.above && i.loading === "lazy") notes.push(`${profile} ${p.path}: ${i.src} is in the first screen but lazy`);
        if (!i.above && i.loading !== "lazy") {
          if (i.top > 2 * res.vh) problems.push(`${profile} ${p.path}: ${i.src} is more than a screen below the first (top ${i.top}) but eager`);
          else if (i.top > res.vh) notes.push(`${profile} ${p.path}: ${i.src} is just below the first screen (top ${i.top}) but eager`);
        }
      }
      if (lead && lead.loading === "lazy" && !res.preloads.some((x) => x && lead.src.includes(x.split(" ")[0])))
        problems.push(`${profile} ${p.path}: the largest first-screen image ${lead.src} is lazy and not preloaded`);
      report.push({ profile, path: p.path, images: shown.length, aboveFold: shown.filter((i) => i.above).length, lazy: shown.filter((i) => i.loading === "lazy").length, lead: lead ? { src: lead.src, loading: lead.loading, priority: lead.priority } : null });
      await ctx.close();
    }
  }
  await b.close();
  const out = opt("--out", null);
  if (out) writeFileSync(out, JSON.stringify({ base: BASE, report, problems, notes }, null, 2));
  for (const r of report) if (r.images) console.log(`${r.profile.padEnd(7)} ${r.path}  images ${r.images}, first screen ${r.aboveFold}, lazy ${r.lazy}${r.lead ? `, largest first-screen ${r.lead.src.split("/").pop()} (${r.lead.loading}, fetchpriority ${r.lead.priority})` : ""}`);
  for (const x of notes) console.log(`warning: ${x}`);
  if (problems.length) {
    for (const x of problems) console.error(`problem: ${x}`);
    process.exit(1);
  }
  console.log("Image check passed.");
}

/* ---------- --lcp ---------- */

const LCP_PATHS = ["/preview/labs", "/preview/labs/explore", "/preview/labs/ui", "/preview/labs/ui/optical-glass", "/preview/labs/kits/fenholm"];

async function lcp() {
  const paths = opt("--paths", null)?.split(",") ?? LCP_PATHS;
  const runs = Number(opt("--runs", "3"));
  const b = await browser();
  // Warm the dev server so compilation is not measured.
  {
    const { ctx, page } = await newPage(b, "desktop", { throttle: false });
    for (const path of paths) await page.goto(BASE + path, { waitUntil: "load", timeout: 180000 });
    await ctx.close();
  }
  const results = [];
  for (const profile of ["desktop", "phone"]) {
    for (const path of paths) {
      const samples = [];
      for (let i = 0; i < runs; i++) {
        const { ctx, page } = await newPage(b, profile, { throttle: true });
        await page.addInitScript(() => {
          window.__lcp = [];
          new PerformanceObserver((list) => {
            for (const e of list.getEntries())
              window.__lcp.push({ t: e.startTime, size: e.size, el: e.element ? e.element.tagName.toLowerCase() + (e.element.className && typeof e.element.className === "string" ? "." + e.element.className.split(" ")[0] : "") : null, url: e.url || null });
          }).observe({ type: "largest-contentful-paint", buffered: true });
        });
        await page.goto(BASE + path, { waitUntil: "load", timeout: 240000 });
        await page.waitForTimeout(3000);
        const entries = await page.evaluate(() => window.__lcp);
        const last = entries[entries.length - 1] ?? null;
        samples.push(last ? { ms: Math.round(last.t), element: last.el, url: last.url ? last.url.replace(BASE, "") : null } : { ms: null });
        await ctx.close();
      }
      const sorted = samples.map((s) => s.ms).filter((x) => x != null).sort((a, b2) => a - b2);
      const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
      results.push({ profile, path, median, samples });
      console.log(`${profile.padEnd(7)} ${path.padEnd(34)} LCP median ${median} ms  runs ${samples.map((s) => s.ms).join(", ")}  element ${samples[samples.length - 1].element ?? "?"}${samples[samples.length - 1].url ? " " + samples[samples.length - 1].url : ""}`);
    }
  }
  await b.close();
  const out = opt("--out", null);
  if (out) writeFileSync(out, JSON.stringify({ base: BASE, date: new Date().toISOString(), runs, profiles: PROFILES, results }, null, 2));
}

/* ---------- --lastmod ---------- */

async function lastmod() {
  const m = await manifest();
  const out = {};
  for (const p of m.pages) {
    const sources = p.sources.filter(Boolean);
    const log = execFileSync("git", ["log", "-1", "--date=short", "--", ...sources], { cwd: ROOT, encoding: "utf8" });
    out[p.path] = /^Date:\s+(\S+)/m.exec(log)?.[1] ?? null;
  }
  const file = join(ROOT, "src/content/labs/lastmod.generated.json");
  const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
  const text = JSON.stringify({ $comment: "Generated by node scripts/labs-seo.mjs --lastmod: the date of the last git commit touching each Labs page's sources. Read by the sitemap proposal (src/app/preview/labs/_site/seo.ts).", pages: sorted }, null, 2) + "\n";
  writeFileSync(file, text);
  console.log(`Wrote ${Object.keys(sorted).length} dates to src/content/labs/lastmod.generated.json`);
  void readFileSync;
}

const run = { "--check": check, "--images": images, "--lcp": lcp, "--lastmod": lastmod }[mode];
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
