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
 *       block parses, robots noindex while under /preview, no forbidden
 *       property at any depth of the JSON-LD, and no two descriptions that
 *       are near duplicates. A page marked ready with too little text fails;
 *       one marked not ready is a warning. Then a crawl from the Labs home
 *       following links in the server HTML: every manifest page must be
 *       reachable in at most three clicks, and every Labs page the crawl
 *       finds must be in the manifest (no orphans, no unlisted pages). Then
 *       the release checks below. Exit 1 on any failure.
 *   node scripts/labs-seo.mjs --release [--base URL]
 *       Release mode on its own: the manifest route builds the SEO helper a
 *       second time with the route base flipped to the public one (/labs),
 *       with the catalogue's release dates, with every resource released and
 *       with every other one released. Every page must resolve; no
 *       metadata, structured data, link or sitemap URL may contain /preview;
 *       robots and canonicals must be the release ones; and no page that a
 *       partial release publishes may link to one it does not.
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
 * The manifest of pages comes from the gated route <LABS_ROUTE_BASE>/seo.json
 * (src/app/preview/labs/seo.json/route.labs.ts), which reads the same table
 * the pages use for their metadata.
 *
 * --base defaults to http://127.0.0.1:3000, the dev server in HANDOFF §1.
 * The manifest is found under LABS_ROUTE_BASE, read from
 * src/labs/static-path.ts. No dependencies beyond the repository's
 * Playwright (for --images and --lcp).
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
const BASE = opt("--base", "http://127.0.0.1:3000").replace(/\/$/, "");
const mode = ["--check", "--release", "--images", "--lcp", "--lastmod"].find((m) => args.includes(m)) ?? "--check";
/** The one route-base constant, read from its source so this script never repeats it. */
const ROUTE_BASE = /export const LABS_ROUTE_BASE = "([^"]+)"/.exec(readFileSync(join(ROOT, "src/labs/static-path.ts"), "utf8"))?.[1];
if (!ROUTE_BASE) throw new Error("LABS_ROUTE_BASE not found in src/labs/static-path.ts");

/* ---------- shared ---------- */

async function get(path) {
  const res = await fetch(BASE + path, { redirect: "manual" });
  return { status: res.status, location: res.headers.get("location"), text: res.status === 200 ? await res.text() : "" };
}

async function manifest(query = "") {
  const url = `${ROUTE_BASE}/seo.json${query}`;
  const r = await get(url);
  if (r.status !== 200) throw new Error(`GET ${url} returned ${r.status}. Is the Labs dev server running at ${BASE}?`);
  return JSON.parse(r.text);
}

/** A URL's path, or null (with the reason in `errors`) when it does not parse. */
function pathOf(url, where, what, errors) {
  try {
    return new URL(url, BASE).pathname;
  } catch {
    errors.push(`${where}: ${what} "${url}" is not a valid URL`);
    return null;
  }
}

/** True when a string names a /preview path (not merely a word such as "previews"). */
const PREVIEW_PATH = /\/preview(?=[/?#]|$)/;

/** Every object and every string inside a JSON value, at any depth. */
function walk(value, visit, at = "") {
  if (Array.isArray(value)) value.forEach((v, i) => walk(v, visit, `${at}[${i}]`));
  else if (value && typeof value === "object") {
    visit.object?.(value, at);
    for (const [k, v] of Object.entries(value)) walk(v, visit, at ? `${at}.${k}` : k);
  } else if (typeof value === "string") visit.string?.(value, at);
}

/** Properties no Labs structured data may carry, at any depth (doc 22 §7): no ratings, reviews, offers or prices. */
const BANNED_LD = ["aggregateRating", "review", "reviews", "offers", "price", "priceSpecification"];
function ldProblems(node) {
  const out = [];
  walk(node, {
    object: (o, at) => {
      for (const k of BANNED_LD) if (k in o) out.push(`carries ${k}${at ? ` at ${at}` : ""}`);
    },
    string: (s, at) => {
      if (PREVIEW_PATH.test(s)) out.push(`has a /preview URL at ${at || "the top"}: ${s}`);
    },
  });
  return out;
}

const decode = (s) =>
  s
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&rsquo;/g, "’")
    .replace(/&amp;/g, "&");

/**
 * A small tag reader: every start tag of one name, with its attributes in any
 * order, quoted with double quotes, single quotes or not at all. Attribute
 * names are lower-cased and values decoded. Enough for the head and links of
 * server HTML; not a full HTML parser.
 */
const TAG = (name) => new RegExp(`<${name}\\b((?:[^>"']|"[^"]*"|'[^']*')*)>`, "gi");
const ATTR = /([^\s"'=<>\/`]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function attrsOf(source) {
  const out = new Map();
  for (const m of source.matchAll(ATTR)) {
    const key = m[1].toLowerCase();
    if (!out.has(key)) out.set(key, decode(m[2] ?? m[3] ?? m[4] ?? ""));
  }
  return out;
}
const tags = (html, name) => [...html.matchAll(TAG(name))].map((m) => ({ attrs: attrsOf(m[1]), end: m.index + m[0].length }));

/** The parts of a page's HTML a crawler reads for these checks. */
function readHtml(html) {
  const headEnd = html.search(/<\/head\s*>/i);
  const head = headEnd > 0 ? html.slice(0, headEnd) : html;
  const title = decode(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(head)?.[1]?.trim() ?? "");
  const metas = tags(head, "meta").map((t) => t.attrs);
  const meta = (key, val) => metas.find((a) => (a.get(key) ?? "").toLowerCase() === val)?.get("content") ?? null;
  const canonical = tags(head, "link").find((t) => (t.attrs.get("rel") ?? "").toLowerCase().split(/\s+/).includes("canonical"));
  // JSON-LD bodies, whatever the order and quoting of the script's attributes.
  const ld = [];
  for (const m of html.matchAll(/<script\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/script\s*>/gi)) if ((attrsOf(m[1]).get("type") ?? "").toLowerCase() === "application/ld+json") ld.push(m[2]);
  // Script and style bodies are skipped when counting headings, words and links.
  const body = html.replace(/<script\b[\s\S]*?<\/script\s*>/gi, "").replace(/<style\b[\s\S]*?<\/style\s*>/gi, " ");
  const main = /<main\b[\s\S]*<\/main\s*>/i.exec(body)?.[0] ?? "";
  const words = decode(main.replace(/<[^>]+>/g, " ")).split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
  const links = tags(body, "a").flatMap((t) => (t.attrs.has("href") ? [t.attrs.get("href")] : []));
  return {
    title,
    description: meta("name", "description"),
    robots: meta("name", "robots"),
    ogTitle: meta("property", "og:title"),
    ogUrl: meta("property", "og:url"),
    ogImage: meta("property", "og:image"),
    twitterImage: meta("name", "twitter:image"),
    twitterCard: meta("name", "twitter:card"),
    canonical: canonical ? (canonical.attrs.get("href") ?? null) : null,
    /** Every meta content and link href in the head, for the no-/preview rule once the base is public. */
    headValues: [...metas.map((a) => a.get("content") ?? ""), ...tags(head, "link").map((t) => t.attrs.get("href") ?? "")],
    words,
    h1: tags(body, "h1").length,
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
  for (const c of m.consistency) errors.push(`route base: ${c}`);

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
      const path = pathOf(h.canonical, where, "canonical", errors);
      if (path?.startsWith("/preview")) errors.push(`${where}: canonical ${h.canonical} is a preview path`);
      if (path && path !== p.canonicalPath) errors.push(`${where}: canonical path ${path}, expected ${p.canonicalPath}`);
    }
    if (h.ogUrl !== h.canonical) errors.push(`${where}: og:url ${h.ogUrl} differs from the canonical ${h.canonical}`);
    if (!h.ogTitle) errors.push(`${where}: no og:title`);
    if (!h.twitterCard) errors.push(`${where}: no twitter:card`);
    if (!h.ogImage || !h.twitterImage) errors.push(`${where}: no og:image or twitter:image`);
    // Served from a public base, no meta tag may point into /preview (release mode checks the same before the move).
    if (!m.routeBase.startsWith("/preview/")) for (const v of h.headValues) if (PREVIEW_PATH.test(v)) errors.push(`${where}: a head tag points into /preview: ${v}`);
    if (p.path.startsWith("/preview/") && !/noindex/i.test(h.robots ?? "")) errors.push(`${where}: under /preview without robots noindex (robots: ${h.robots})`);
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
      const lastPath = last ? pathOf(last, where, "last breadcrumb", errors) : null;
      if (lastPath && lastPath !== p.publicPath) errors.push(`${where}: last breadcrumb ${last} is not the page's public path ${p.publicPath}`);
    }
    for (const n of nodes) for (const problem of ldProblems(n)) errors.push(`${where}: JSON-LD ${n["@type"]} ${problem}`);
    if (h.words < m.thinWords && p.indexable) {
      const thin = `${where}: thin, ${h.words} words of text in <main> (below ${m.thinWords})`;
      if (p.ready) errors.push(`${thin}, but marked ready; write more, or set ready: false in src/content/labs/seo.ts`);
      else warnings.push(`${thin}; marked not ready, so kept out of the sitemap until it has a real paragraph`);
    }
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
  const home = m.routeBase;
  const isLabsPage = (href) => (href === home || href.startsWith(`${home}/`) || href.startsWith(`${home}?`)) && !href.startsWith(`${home}/files/`) && !href.includes("#");
  const norm = (href) => href.split("?")[0].replace(/\/$/, "") || "/";
  const depth = new Map([[home, 0]]);
  const queue = [home];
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
    if (!depth.has(p.path)) errors.push(`${p.path}: not reachable from ${home} in three clicks (orphan)`);
  }
  for (const [path] of depth) {
    if (inManifest.has(path) || m.notPages.some((x) => path === x || path.startsWith(x + "/"))) continue;
    const r = await get(path);
    if (r.status === 200) errors.push(`${path}: a Labs page linked from the site but missing from the SEO manifest`);
  }

  const maxDepth = Math.max(...pages.map((p) => depth.get(p.path) ?? 99));
  const listed = pages.filter((p) => p.indexable).length;
  console.log(
    `${pages.length} pages checked: ${listed} indexable, ${pages.length - listed} not (favourites, print versions, checkout, library, the example site's inner pages); ${m.sitemap.atRelease.length} in the sitemap at a full release (indexable and ready).`,
  );
  console.log(`Crawl from ${home}: deepest manifest page at ${maxDepth} click(s); ${depth.size} Labs URLs found.`);
  console.log(`Closest pair of descriptions: ${closest.sim.toFixed(2)} (${closest.a} and ${closest.b}); near duplicate at ${NEAR_DUPLICATE}.`);
  await releaseChecks(m, errors);
  for (const w of warnings) console.log(`warning: ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`);
    console.error(`${errors.length} error(s).`);
    process.exit(1);
  }
  console.log("SEO check passed.");
}

/* ---------- release mode ---------- */

/**
 * The helper built for the public base, in the dev server's process (the
 * manifest route's ?mode=release): with the catalogue's release dates, with
 * everything released, and with every other resource released.
 */
async function releaseChecks(m, errors) {
  const publicBase = m.publicBase;
  const inLabs = (path) => path === publicBase || path.startsWith(`${publicBase}/`);
  for (const which of ["catalogue", "all", "some"]) {
    const r = await manifest(`?mode=release&released=${which}`);
    const tag = `release (${which})`;
    if (r.error) {
      errors.push(`${tag}: ${r.error}`);
      continue;
    }
    if (r.routeBase !== publicBase) errors.push(`${tag}: built for ${r.routeBase}, expected ${publicBase}`);
    const live = new Set(r.pages.filter((p) => p.live).map((p) => p.publicPath));
    const routeToPublic = (href) => (href === r.routeBase || href.startsWith(`${r.routeBase}/`) ? publicBase + href.slice(r.routeBase.length) : href);
    /** A Labs page path a released page refers to must be released too (files are not pages). */
    const mustBeLive = (where, what, url) => {
      const path = pathOf(url, where, what, errors);
      if (!path || !inLabs(path) || path.startsWith(`${publicBase}/files/`)) return;
      if (!live.has(path.replace(/\/$/, "") || "/")) errors.push(`${where}: ${what} ${url} is not published in this release`);
    };
    let resolved = 0;
    for (const p of r.pages) {
      const where = `${tag} ${p.publicPath}`;
      if (p.error) {
        errors.push(`${where}: does not resolve: ${p.error}`);
        continue;
      }
      resolved++;
      const md = p.metadata;
      for (const [part, value] of [["metadata", md], ["JSON-LD", p.jsonLd], ["links", p.links]])
        walk(value, { string: (s, at) => PREVIEW_PATH.test(s) && errors.push(`${where}: ${part} ${at} has a /preview URL: ${s}`) });
      if (md.alternates?.canonical !== p.publicPath) errors.push(`${where}: canonical ${md.alternates?.canonical}, expected ${p.publicPath}`);
      if (md.openGraph?.url !== md.alternates?.canonical) errors.push(`${where}: og:url ${md.openGraph?.url} differs from the canonical`);
      if (/\(local preview\)/.test(md.title?.absolute ?? "")) errors.push(`${where}: title still carries the preview mark`);
      // Indexable and published: no robots rule. Checkout and library: noindex, nofollow. Everything else: noindex, follow.
      const robots = JSON.stringify(md.robots ?? null);
      const listedPage = p.indexable && (p.live || !["pro", "product"].includes(p.kind));
      if (p.nofollow) {
        if (!(md.robots?.index === false && md.robots?.follow === false)) errors.push(`${where}: expected noindex, nofollow at every stage; got ${robots}`);
      } else if (listedPage) {
        if (md.robots) errors.push(`${where}: indexable but sends robots ${robots}`);
      } else if (!(md.robots?.index === false && md.robots?.follow === true)) errors.push(`${where}: expected noindex, follow; got ${robots}`);
      for (const img of [...(md.openGraph?.images ?? []).map((i) => i.url), ...(md.twitter?.images ?? [])]) {
        const path = pathOf(img, where, "social image", errors);
        if (path && !path.startsWith(`${publicBase}/files/`) && !path.startsWith("/_next/")) errors.push(`${where}: social image ${img} is outside ${publicBase}/files and the build's static files`);
      }
      for (const n of p.jsonLd) for (const problem of ldProblems(n)) errors.push(`${where}: JSON-LD ${n["@type"]} ${problem}`);
      if (!p.live) continue;
      // A published page may refer only to published pages: ItemLists, breadcrumbs, related, collection and index links.
      walk(p.jsonLd, { string: (s, at) => /^(https?:)?\//.test(s) && mustBeLive(where, `JSON-LD ${at}`, s) });
      const l = p.links;
      for (const x of [...l.related, ...l.collections, ...(l.index ? [l.index] : [])]) mustBeLive(where, "link", routeToPublic(x.href));
    }
    const neverListed = new Set(r.pages.filter((p) => p.nofollow || !p.indexable).map((p) => p.publicPath));
    for (const p of r.pages)
      if (!p.error && p.live)
        walk(p.jsonLd, {
          object: (o) => {
            // Checkout, library and other unindexable pages never appear in an ItemList.
            // ItemList entries carry url; breadcrumb entries carry item and may end at the page itself.
            if (o["@type"] === "ListItem" && typeof o.url === "string") {
              const path = pathOf(o.url, `${tag} ${p.publicPath}`, "ItemList entry", errors);
              if (path && neverListed.has(path)) errors.push(`${tag} ${p.publicPath}: ItemList names ${path}, which is never listed`);
            }
          },
        });
    for (const u of r.sitemap) {
      const sp = pathOf(u.url, `${tag} sitemap`, "URL", errors);
      if (sp && neverListed.has(sp)) errors.push(`${tag}: sitemap lists ${sp}, which is never listed`);
      if (PREVIEW_PATH.test(u.url)) errors.push(`${tag}: sitemap URL ${u.url} is a preview URL`);
      mustBeLive(`${tag} sitemap`, "URL", u.url);
    }
    console.log(`Release mode (${which}, base ${r.routeBase}): ${resolved} of ${r.pages.length} pages resolve, ${live.size} published, sitemap ${r.sitemap.length} URL(s).`);
  }
}

async function releaseOnly() {
  const m = await manifest();
  const errors = [];
  await releaseChecks(m, errors);
  if (errors.length) {
    for (const e of errors) console.error(`error: ${e}`);
    console.error(`${errors.length} error(s).`);
    process.exit(1);
  }
  console.log("Release check passed.");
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

const LCP_PATHS = ["", "/explore", "/ui", "/ui/optical-glass", "/kits/fenholm"].map((rel) => ROUTE_BASE + rel);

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
    // No sources, no date: `git log --` with no paths would date the whole repository.
    const log = sources.length ? execFileSync("git", ["log", "-1", "--date=short", "--", ...sources], { cwd: ROOT, encoding: "utf8" }) : "";
    out[p.rel] = /^Date:\s+(\S+)/m.exec(log)?.[1] ?? null;
  }
  const file = join(ROOT, "src/content/labs/lastmod.generated.json");
  const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
  const text = JSON.stringify({ $comment: "Generated by node scripts/labs-seo.mjs --lastmod: the date of the last git commit touching each Labs page's sources, by path relative to the Labs base. Read by the sitemap proposal (src/app/preview/labs/_site/seo.ts).", pages: sorted }, null, 2) + "\n";
  writeFileSync(file, text);
  console.log(`Wrote ${Object.keys(sorted).length} dates to src/content/labs/lastmod.generated.json`);
}

const run = { "--check": check, "--release": releaseOnly, "--images": images, "--lcp": lcp, "--lastmod": lastmod }[mode];
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
