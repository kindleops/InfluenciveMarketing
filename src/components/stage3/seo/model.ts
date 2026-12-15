/*
 * Search audit model: one fictional property, varnholt-facilities.example,
 * 24 URLs. Copied and extended from the site's SearchAudit demonstration
 * engine so this flagship never edits shared files. Every figure the
 * workspace shows (coverage, link equity, depths, redirect chains, query
 * splits, before/after verification) is computed from the tables below, so
 * the numbers always agree. Nothing here predicts rankings or traffic.
 */

export const HOST = "varnholt-facilities.example";

export type IssueId = "canonical" | "orphan" | "broken" | "lcp" | "schema" | "thin";
export type Tpl = "home" | "service" | "location" | "blog" | "product" | "utility";
export type State = "indexed" | "noindex" | "canonical" | "duplicate" | "notfound" | "redirect" | "discovered";
export type Tone = "ok" | "warn" | "err" | "idle";
export type Fx = Record<IssueId, boolean>;
export type Intent = "Informational" | "Commercial" | "Transactional" | "Navigational";

export type Url = {
  p: string;
  t: Tpl;
  code: 200 | 301 | 404;
  d: number | null;
  inl: number;
  st: State;
  par: number | null;
  ms: number;
  canon?: string;
};

const u = (p: string, t: Tpl, code: Url["code"], d: number | null, inl: number, st: State, par: number | null, ms: number, canon?: string): Url => ({ p, t, code, d, inl, st, par, ms, canon });

/** The 24 URLs in crawl (breadth-first) order. Hubs sit in the header navigation of every HTML page. */
export const U: Url[] = [
  u("/", "home", 200, 0, 21, "indexed", null, 182),
  u("/services/", "service", 200, 1, 21, "indexed", 0, 164),
  u("/locations/", "location", 200, 1, 21, "indexed", 0, 151),
  u("/blog/", "blog", 200, 1, 21, "indexed", 0, 143),
  u("/products/", "product", 200, 1, 21, "indexed", 0, 158),
  u("/services/hvac-maintenance/", "service", 200, 2, 6, "indexed", 1, 231, "/services/hvac/"),
  u("/services/electrical-compliance/", "service", 200, 2, 5, "indexed", 1, 219),
  u("/services/fire-safety-inspection/", "service", 200, 2, 5, "indexed", 1, 224),
  u("/services/planned-maintenance/", "service", 200, 2, 4, "indexed", 1, 236),
  u("/locations/leeds/", "location", 200, 2, 3, "indexed", 2, 188),
  u("/locations/manchester/", "location", 200, 2, 2, "indexed", 2, 179),
  u("/locations/sheffield/", "location", 200, 2, 2, "indexed", 2, 183),
  u("/locations/york/", "location", 200, 2, 1, "duplicate", 2, 171),
  u("/locations/bradford/", "location", 200, 2, 1, "canonical", 2, 169, "/locations/leeds/"),
  u("/blog/ppm-checklist/", "blog", 200, 2, 3, "indexed", 3, 197),
  u("/blog/fire-door-regulations/", "blog", 200, 2, 3, "indexed", 3, 192),
  u("/blog/hvac-energy-costs/", "blog", 200, 2, 2, "indexed", 3, 201),
  u("/products/asset-tracker/", "product", 200, 2, 3, "indexed", 4, 214),
  u("/products/compliance-portal/", "product", 200, 2, 2, "indexed", 4, 209, "http://varnholt-facilities.example/products/compliance-portal"),
  u("/services/hvac/", "service", 301, 3, 2, "redirect", 16, 38),
  u("/blog/hvac-energy-costs/?utm_source=newsletter", "blog", 200, 3, 1, "canonical", 14, 196, "/blog/hvac-energy-costs/"),
  u("/blog/legionella-risk-guide/", "blog", 404, 3, 2, "notfound", 14, 41),
  u("/thank-you/", "utility", 200, 3, 1, "noindex", 18, 97),
  u("/services/legionella-risk-assessment/", "service", 200, null, 0, "discovered", null, 226),
];
export const N = U.length;
export const ORPHAN = 23;
export const NONE: Fx = { canonical: false, orphan: false, broken: false, lcp: false, schema: false, thin: false };

export const STATE: Record<State, { label: string; short: string; tone: Tone }> = {
  indexed: { label: "Indexable, indexed", short: "Indexed", tone: "ok" },
  noindex: { label: "Excluded by noindex", short: "Noindex", tone: "idle" },
  canonical: { label: "Alternate page with canonical", short: "Canonicalised", tone: "idle" },
  duplicate: { label: "Duplicate, search engine chose another canonical", short: "Duplicate", tone: "warn" },
  notfound: { label: "Not found (404)", short: "404", tone: "err" },
  redirect: { label: "Page with redirect", short: "Redirect", tone: "idle" },
  discovered: { label: "Discovered, currently not indexed", short: "Not indexed", tone: "warn" },
};

export function stateOf(k: number, fx: Fx): State {
  if (k === 12) return fx.thin ? "indexed" : "duplicate";
  if (k === 13) return !fx.canonical ? "canonical" : fx.thin ? "indexed" : "duplicate";
  if (k === ORPHAN) return fx.orphan || fx.broken ? "indexed" : "discovered";
  if (k === 21) return fx.broken ? "redirect" : "notfound";
  return U[k].st;
}
export const codeOf = (k: number, fx: Fx): 200 | 301 | 404 => (k === 21 && fx.broken ? 301 : U[k].code);
export const isHtml = (k: number, fx: Fx) => codeOf(k, fx) === 200;

/* ---- Internal link graph --------------------------------------------------- */

const NAV = [0, 1, 2, 3, 4];
/** Body links that complete each page's measured inlink count (example crawl). */
const BODY_CANDIDATES: Record<Tpl, number[]> = {
  home: [],
  service: [5, 6, 7, 8, 14, 15, 16, 17],
  location: [9, 10, 11, 12, 13, 0],
  blog: [14, 15, 16, 5, 7, 8],
  product: [17, 18, 14, 16],
  utility: [],
};

/** Directed links source → target as crawled, given which fixes are live. */
export function linksOf(fx: Fx): [number, number][] {
  const out: [number, number][] = [];
  const add = (a: number, b: number) => {
    if (a !== b && !out.some(([x, y]) => x === a && y === b)) out.push([a, b]);
  };
  const html = U.map((_, k) => k).filter((k) => isHtml(k, NONE));
  // Header navigation on every HTML page.
  for (const s of html) for (const t of NAV) add(s, t);
  // Tree (discovery) links and body links up to the measured inlink count.
  for (let k = 5; k < N; k++) {
    const x = U[k];
    if (x.par == null || k === 19 || k === 21) continue;
    add(x.par, k);
    for (const c of BODY_CANDIDATES[x.t]) {
      if (out.filter(([, t]) => t === k).length >= x.inl) break;
      if (c !== k && isHtml(c, NONE)) add(c, k);
    }
  }
  // Links to the 404 and through the redirect.
  if (!fx.broken) {
    add(14, 21);
    add(8, 21);
    add(16, 19);
    add(15, 19);
  } else {
    add(14, ORPHAN);
    add(8, ORPHAN);
    add(16, 5);
    add(15, 5);
  }
  if (fx.orphan) {
    add(1, ORPHAN);
    add(8, ORPHAN);
  }
  return out;
}

/** Redirect targets (a redirect passes what it receives on to its target). */
export const redirectTarget = (k: number, fx: Fx): number | null => (k === 19 ? 5 : k === 21 && fx.broken ? ORPHAN : null);

export type Graph = {
  links: [number, number][];
  inl: number[];
  outl: number[];
  /** Internal link equity (PageRank over crawled links), scaled so the strongest page is 100. */
  eq: number[];
  /** Equity rank among HTML pages, 1 = most. */
  rank: number[];
  /** Equity arriving at a 404, per 100 units in circulation. */
  dead: number;
  depth: (number | null)[];
};

export function graphOf(fx: Fx): Graph {
  const links = linksOf(fx);
  const inl = U.map((_, k) => links.filter(([, t]) => t === k).length);
  const outl = U.map((_, k) => links.filter(([s]) => s === k).length);
  // PageRank, damping 0.85. 404s are sinks (equity is lost there); redirects forward.
  const dmp = 0.85;
  let pr = U.map(() => 1 / N);
  let lost = 0;
  for (let it = 0; it < 60; it++) {
    const next = U.map(() => (1 - dmp) / N);
    lost = 0;
    for (const [s, t] of links) {
      const share = (dmp * pr[s]) / outl[s];
      const r = redirectTarget(t, fx);
      if (codeOf(t, fx) === 404) lost += share;
      else if (r != null) next[r] += share;
      else next[t] += share;
    }
    pr = next;
  }
  const total = pr.reduce((a, b) => a + b, 0) + lost;
  const top = Math.max(...pr.filter((_, k) => isHtml(k, fx)));
  const eq = pr.map((v, k) => (isHtml(k, fx) ? Math.round((v / top) * 1000) / 10 : 0));
  const order = U.map((_, k) => k).filter((k) => isHtml(k, fx)).sort((a, b) => eq[b] - eq[a]);
  const rank = U.map((_, k) => order.indexOf(k) + 1);
  // Click depth by breadth-first search over links from the home page.
  const depth: (number | null)[] = U.map(() => null);
  depth[0] = 0;
  const q = [0];
  while (q.length) {
    const s = q.shift()!;
    if (!isHtml(s, fx)) continue;
    for (const [a, b] of links) {
      if (a !== s || depth[b] != null) continue;
      depth[b] = (depth[s] as number) + 1;
      q.push(b);
    }
  }
  return { links, inl, outl, eq, rank, dead: Math.round((lost / total) * 1000) / 10, depth };
}

/* ---- Issues ----------------------------------------------------------------- */

export type Issue = {
  id: IssueId;
  code: string;
  title: string;
  short: string;
  lens: string;
  impact: number;
  effort: number;
  severity: "err" | "warn";
  why: string;
  urls: [number, string][];
  found: string;
  diff: string;
  file: string;
  verify: string;
};

export const ISSUES: Issue[] = [
  {
    id: "canonical", code: "SEO-01", title: "Canonical conflicts", short: "Canonical", lens: "Canonical conflicts", impact: 4, effort: 1, severity: "err",
    why: "Three pages declare a canonical that redirects or names a different page, so the preferred-URL signal contradicts the page itself.",
    urls: [[5, "canonical → /services/hvac/, which 301s back here"], [13, "canonical → /locations/leeds/"], [18, "canonical → http:// variant, two redirect hops"]],
    found: `<!-- GET /services/hvac-maintenance/ · 200 -->
<link rel="canonical" href="https://${HOST}/services/hvac/">
<!-- GET /services/hvac/ → 301 → /services/hvac-maintenance/ -->`,
    file: "content/*.md · src/lib/seo.ts",
    diff: `--- a/content/services/hvac-maintenance.md
+++ b/content/services/hvac-maintenance.md
-canonical: /services/hvac/
+canonical: /services/hvac-maintenance/
--- a/content/locations/bradford.md
+++ b/content/locations/bradford.md
-canonical: /locations/leeds/
+canonical: /locations/bradford/
--- a/content/products/compliance-portal.md
+++ b/content/products/compliance-portal.md
-canonical: http://${HOST}/products/compliance-portal
+canonical: /products/compliance-portal/
--- a/src/lib/seo.ts
+++ b/src/lib/seo.ts
+// build check: canonical must be a 200, self-referencing https URL
+assertCanonical(page, await resolveUrl(page.canonical));`,
    verify: "Each canonical resolves to a 200 and names its own page.",
  },
  {
    id: "orphan", code: "SEO-02", title: "Orphan service page", short: "Orphan", lens: "Orphan page", impact: 4, effort: 2, severity: "err",
    why: "The legionella service page is listed only in the sitemap. No internal link reaches it, so it has no click path and almost no link equity.",
    urls: [[ORPHAN, "in sitemap.xml · 0 inlinks · no click depth"]],
    found: `<!-- sitemap.xml -->
<url><loc>https://${HOST}/services/legionella-risk-assessment/</loc></url>
<!-- crawl graph: 0 of 22 HTML pages link here -->`,
    file: "content/services/_hub.json",
    diff: `--- a/content/services/_hub.json
+++ b/content/services/_hub.json
   "/services/planned-maintenance/",
+  "/services/legionella-risk-assessment/"
 ]
--- a/content/services/planned-maintenance.md
+++ b/content/services/planned-maintenance.md
 related:
   - /services/fire-safety-inspection/
+  - /services/legionella-risk-assessment/`,
    verify: "The page is reachable from /services/ at click depth 2.",
  },
  {
    id: "broken", code: "SEO-03", title: "Broken and redirected links", short: "Links", lens: "Broken links", impact: 3, effort: 1, severity: "err",
    why: "Four links point at a 404 or through a redirect. Each costs a crawl request and sends visitors to a dead end or an extra hop.",
    urls: [[14, "→ /blog/legionella-risk-guide/ (404)"], [8, "→ /blog/legionella-risk-guide/ (404)"], [16, "→ /services/hvac/ (301)"], [15, "→ /services/hvac/ (301)"]],
    found: `<a href="/blog/legionella-risk-guide/">legionella guide</a>  <!-- 404 -->
<a href="/services/hvac/">HVAC maintenance</a>  <!-- 301 -->`,
    file: "src/worker/redirects.ts · content/blog/*.md",
    diff: `--- a/src/worker/redirects.ts
+++ b/src/worker/redirects.ts
 export const REDIRECTS: Record<string, string> = {
   "/services/hvac/": "/services/hvac-maintenance/",
+  "/blog/legionella-risk-guide/": "/services/legionella-risk-assessment/",
 };
--- a/content/blog/ppm-checklist.md
+++ b/content/blog/ppm-checklist.md
-See our [legionella guide](/blog/legionella-risk-guide/).
+See [legionella risk assessment](/services/legionella-risk-assessment/).
--- a/content/blog/hvac-energy-costs.md
+++ b/content/blog/hvac-energy-costs.md
-[HVAC maintenance](/services/hvac/)
+[HVAC maintenance](/services/hvac-maintenance/)`,
    verify: "No internal link resolves to a 404 or a 301.",
  },
  {
    id: "lcp", code: "SEO-04", title: "Slow LCP on the service template", short: "LCP", lens: "Slow LCP", impact: 3, effort: 3, severity: "warn",
    why: "The service hero is a 1.9 MB JPEG, lazy-loaded above the fold and discovered late. Template p75 LCP is 3.6 s, in the needs-improvement band.",
    urls: [1, 5, 6, 7, 8, ORPHAN].map((k) => [k, "service template · LCP p75 3.6 s"] as [number, string]),
    found: `<img src="/img/hero-hvac.jpg" loading="lazy"
     alt="Engineer servicing a rooftop unit">
<!-- 1.9 MB JPEG · no width/height · no preload -->`,
    file: "src/templates/service.tsx",
    diff: `--- a/src/templates/service.tsx
+++ b/src/templates/service.tsx
-<img src={hero.jpg} loading="lazy" alt={hero.alt} />
+<img
+  src={hero.avif1280}
+  srcSet={\`\${hero.avif640} 640w, \${hero.avif1280} 1280w\`}
+  sizes="(max-width: 900px) 100vw, 1280px"
+  width={1280} height={640}
+  fetchPriority="high"
+  alt={hero.alt}
+/>`,
    verify: "Lab LCP on the service template under 2.5 s; field data confirms over 28 days.",
  },
  {
    id: "schema", code: "SEO-05", title: "Missing structured data", short: "Schema", lens: "Structured data", impact: 2, effort: 2, severity: "warn",
    why: "Location pages mark up only WebPage and posts carry no Article markup. Valid markup makes pages eligible for rich results; it does not secure them.",
    urls: [...[9, 10, 11, 12, 13].map((k) => [k, "WebPage only · no LocalBusiness"] as [number, string]), ...[14, 15, 16].map((k) => [k, "no Article markup"] as [number, string])],
    found: `<script type="application/ld+json">
{"@context":"https://schema.org","@type":"WebPage","name":"Leeds"}
</script>`,
    file: "src/templates/location.tsx · post.tsx",
    diff: `--- a/src/templates/location.tsx
+++ b/src/templates/location.tsx
-const jsonLd = { "@context": "https://schema.org", "@type": "WebPage", name: city };
+const jsonLd = {
+  "@context": "https://schema.org",
+  "@type": "LocalBusiness",
+  name: \`Varnholt Facilities, \${city}\`,
+  url: canonical,
+  telephone: office.phone,
+  address: { "@type": "PostalAddress", addressLocality: city, addressCountry: "GB" },
+};
--- a/src/templates/post.tsx
+++ b/src/templates/post.tsx
+const jsonLd = articleLd(post); // Article: headline, author, dates`,
    verify: "Every location validates as LocalBusiness; every post as Article.",
  },
  {
    id: "thin", code: "SEO-06", title: "Thin location pages", short: "Thin", lens: "Thin pages", impact: 3, effort: 4, severity: "warn",
    why: "York and Bradford are short and near-identical to Leeds. The search engine folds York into Leeds, so Leeds answers York searches.",
    urls: [[12, "142 words · 0.91 similarity to /locations/leeds/"], [13, "138 words · 0.93 similarity to /locations/leeds/"]],
    found: `<h1>Facilities management in York</h1>
<p>We provide facilities management in York and the
   surrounding area. Contact us for a quote.</p>`,
    file: "content/locations/york.md · bradford.md",
    diff: `--- a/content/locations/york.md
+++ b/content/locations/york.md
 title: Facilities management in York
+sites_served: 14        # from the operations register
+response: 4h reactive, next-day planned
+engineers_based: 3
+## Sites we maintain in York
+## Compliance calendar for York offices
+## Accreditations held by the York team`,
    verify: "Each location page carries facts no other page has; similarity under 0.5.",
  },
];
export const ISSUE = Object.fromEntries(ISSUES.map((x) => [x.id, x])) as Record<IssueId, Issue>;
export const prio = (x: Issue) => x.impact * (6 - x.effort);
export const ORDER: IssueId[] = [...ISSUES].sort((a, b) => prio(b) - prio(a)).map((x) => x.id);

export const issuesAt = (k: number, fx: Fx) => ISSUES.filter((x) => !fx[x.id] && x.urls.some(([n]) => n === k));

/* ---- Per-URL page facts (fictional) ---------------------------------------- */

type Facts = { title: string; desc: string; h1: string; words: number };
export const FACTS: Facts[] = [
  { title: "Varnholt Facilities | Planned and Reactive Facilities Maintenance", desc: "Planned maintenance, compliance inspections and reactive repairs for offices, schools and light-industrial sites across Yorkshire and the North West.", h1: "Facilities maintenance for the North of England", words: 640 },
  { title: "Facilities Services | Varnholt Facilities", desc: "HVAC maintenance, electrical compliance, fire safety inspection and planned preventative maintenance, delivered by directly employed engineers.", h1: "Services", words: 410 },
  { title: "Our Locations | Varnholt Facilities", desc: "Offices in Leeds, Manchester, Sheffield, York and Bradford, each with engineers based locally for reactive call-outs.", h1: "Locations", words: 260 },
  { title: "Guides and Insights | Varnholt Facilities", desc: "Practical guides on compliance, maintenance planning and running commercial buildings efficiently.", h1: "Guides", words: 180 },
  { title: "Software for Facilities Teams | Varnholt Facilities", desc: "Asset tracking and a compliance portal for estates teams that need every certificate and inspection in one place.", h1: "Products", words: 320 },
  { title: "HVAC Maintenance Contracts | Varnholt Facilities", desc: "Planned HVAC maintenance contracts for commercial buildings: quarterly servicing, F-gas compliance and a four-hour reactive response.", h1: "HVAC maintenance contracts", words: 1180 },
  { title: "Commercial EICR and Electrical Compliance | Varnholt Facilities", desc: "EICR testing, remedial works and certification for commercial premises, scheduled around your occupancy.", h1: "Electrical compliance", words: 1040 },
  { title: "Fire Safety Inspection for Commercial Buildings | Varnholt", desc: "Fire door, alarm and emergency lighting inspections with digital certificates and a remedial schedule.", h1: "Fire safety inspection", words: 990 },
  { title: "Planned Preventative Maintenance (PPM) | Varnholt Facilities", desc: "A planned preventative maintenance programme built from your asset register, with every task logged and evidenced.", h1: "Planned preventative maintenance", words: 1260 },
  { title: "Facilities Management in Leeds | Varnholt Facilities", desc: "Facilities maintenance in Leeds from engineers based at our Kirkstall office, covering planned and reactive work.", h1: "Facilities management in Leeds", words: 760 },
  { title: "Facilities Management in Manchester | Varnholt Facilities", desc: "Planned maintenance and compliance inspections for Manchester offices, schools and warehouses.", h1: "Facilities management in Manchester", words: 690 },
  { title: "Facilities Management in Sheffield | Varnholt Facilities", desc: "Reactive repairs and planned maintenance across Sheffield and South Yorkshire.", h1: "Facilities management in Sheffield", words: 655 },
  { title: "Facilities Management in York | Varnholt Facilities", desc: "We provide facilities management in York and the surrounding area. Contact us for a quote.", h1: "Facilities management in York", words: 142 },
  { title: "Facilities Management in Bradford | Varnholt Facilities", desc: "We provide facilities management in Bradford and the surrounding area. Contact us for a quote.", h1: "Facilities management in Bradford", words: 138 },
  { title: "Planned Preventative Maintenance Checklist (Free Template) | Varnholt", desc: "A room-by-room PPM checklist for commercial buildings, with inspection intervals for HVAC, electrical, water and fire systems.", h1: "The planned preventative maintenance checklist", words: 2140 },
  { title: "Fire Door Regulations for Commercial Buildings, Explained | Varnholt", desc: "What the fire door regulations require of building owners, how often doors must be checked, and what an inspection records.", h1: "Fire door regulations, explained", words: 1870 },
  { title: "Commercial HVAC Energy Costs: Where the Money Goes | Varnholt", desc: "How servicing, controls and set-points change the running cost of commercial heating and cooling.", h1: "Commercial HVAC energy costs", words: 1650 },
  { title: "Asset Tracker for Facilities Teams | Varnholt Facilities", desc: "Track every asset, its service history and its next inspection date in one register your engineers update on site.", h1: "Asset tracker", words: 830 },
  { title: "Compliance Management Portal | Varnholt Facilities", desc: "Certificates, inspections and remedial actions for every site, with reminders before anything lapses.", h1: "Compliance portal", words: 880 },
  { title: "", desc: "", h1: "", words: 0 },
  { title: "Commercial HVAC Energy Costs: Where the Money Goes | Varnholt", desc: "How servicing, controls and set-points change the running cost of commercial heating and cooling.", h1: "Commercial HVAC energy costs", words: 1650 },
  { title: "", desc: "", h1: "", words: 0 },
  { title: "Thank You | Varnholt Facilities", desc: "", h1: "Thanks, we have your request", words: 60 },
  { title: "Legionella Risk Assessment for Commercial Buildings | Varnholt", desc: "Legionella risk assessments, water hygiene monitoring and written schemes of control for commercial premises.", h1: "Legionella risk assessment", words: 1120 },
];

/* ---- Canonical resolution --------------------------------------------------- */

export type Hop = { url: string; code: number };
export function canonicalChain(k: number, fx: Fx): { declared: string | null; hops: Hop[]; verdict: string; tone: Tone } {
  const x = U[k];
  if (!isHtml(k, fx)) return { declared: null, hops: [], verdict: "Not an HTML page; no canonical to read.", tone: "idle" };
  const fixedCanon = fx.canonical && [5, 13, 18].includes(k);
  if (!x.canon || fixedCanon) return { declared: x.p, hops: [{ url: x.p, code: 200 }], verdict: "Self-referencing and resolves to a 200.", tone: "ok" };
  if (k === 5) return { declared: x.canon, hops: [{ url: "/services/hvac/", code: 301 }, { url: "/services/hvac-maintenance/", code: 200 }], verdict: "Canonical points to a redirect that loops back to this page.", tone: "err" };
  if (k === 13) return { declared: x.canon, hops: [{ url: "/locations/leeds/", code: 200 }], verdict: "Canonical names a different page (Leeds), so Bradford is dropped.", tone: "err" };
  if (k === 18) return { declared: x.canon, hops: [{ url: `http://${HOST}/products/compliance-portal`, code: 301 }, { url: `https://${HOST}/products/compliance-portal`, code: 301 }, { url: "/products/compliance-portal/", code: 200 }], verdict: "Resolves only after two redirect hops (http → https → trailing slash).", tone: "err" };
  return { declared: x.canon, hops: [{ url: x.canon, code: 200 }], verdict: "Parameter variant canonicalised to the clean URL, as intended.", tone: "ok" };
}

/* ---- Raw HTML vs rendered DOM ----------------------------------------------- */

export type HtmlRow = { raw: string | null; ren: string | null; note?: string };
const esc = (s: string) => s.replace(/"/g, "&quot;");
const RELATED: Record<Tpl, number[]> = { service: [6, 7, 8], blog: [5, 15, 8], location: [], home: [], product: [17, 18], utility: [] };

export function htmlRows(k: number, fx: Fx): HtmlRow[] {
  const x = U[k];
  const f = FACTS[k];
  if (!isHtml(k, fx)) {
    const target = k === 19 ? "/services/hvac-maintenance/" : "/services/legionella-risk-assessment/";
    if (codeOf(k, fx) === 301) return [{ raw: `HTTP/2 301`, ren: `HTTP/2 301` }, { raw: `location: ${target}`, ren: `location: ${target}` }, { raw: "content-length: 0", ren: "(nothing to render)" }];
    return [{ raw: "HTTP/2 404", ren: "HTTP/2 404" }, { raw: "content-type: text/html", ren: "content-type: text/html" }, { raw: "<h1>Page not found</h1>", ren: "<h1>Page not found</h1>" }];
  }
  const canon = canonicalChain(k, fx).declared ?? x.p;
  const rows: HtmlRow[] = [
    { raw: "<head>", ren: "<head>" },
    { raw: `  <title>${f.title}</title>`, ren: `  <title>${f.title}</title>` },
  ];
  if (f.desc) rows.push({ raw: `  <meta name="description" content="${esc(f.desc.slice(0, 44))}…">`, ren: `  <meta name="description" content="${esc(f.desc.slice(0, 44))}…">` });
  rows.push({ raw: `  <link rel="canonical" href="${canon}">`, ren: `  <link rel="canonical" href="${canon}">` });
  if (k === 22) rows.push({ raw: `  <meta name="robots" content="noindex">`, ren: `  <meta name="robots" content="noindex">` });
  if (x.t === "location") {
    const t = fx.schema ? "LocalBusiness" : "WebPage";
    rows.push({ raw: `  <script type="application/ld+json">{"@type":"${t}"}</script>`, ren: `  <script type="application/ld+json">{"@type":"${t}"}</script>` });
  }
  if (x.t === "blog" && fx.schema) rows.push({ raw: `  <script type="application/ld+json">{"@type":"Article"}</script>`, ren: `  <script type="application/ld+json">{"@type":"Article"}</script>` });
  if (x.t === "product") rows.push({ raw: null, ren: `  <script type="application/ld+json">{"@type":"SoftwareApplication"}</script>`, note: "injected by app.js" });
  rows.push({ raw: "</head>", ren: "</head>" });
  rows.push({ raw: "<body>", ren: "<body>" });
  rows.push({ raw: `  <nav>5 links: / /services/ /locations/ /blog/ /products/</nav>`, ren: `  <nav>5 links: / /services/ /locations/ /blog/ /products/</nav>` });
  rows.push({ raw: `  <h1>${f.h1}</h1>`, ren: `  <h1>${f.h1}</h1>` });
  if (x.t === "service" && k !== 1) {
    rows.push(fx.lcp
      ? { raw: `  <img src="hero-1280.avif" fetchpriority="high" width="1280">`, ren: `  <img src="hero-1280.avif" fetchpriority="high" width="1280">` }
      : { raw: `  <img src="hero.jpg" loading="lazy">`, ren: `  <img src="hero.jpg" loading="lazy">`, note: "LCP element, lazy" });
  }
  rows.push({ raw: `  <main>${f.words.toLocaleString("en-GB")} words</main>`, ren: `  <main>${f.words.toLocaleString("en-GB")} words</main>` });
  const rel = RELATED[x.t].filter((r) => r !== k);
  const extra = k === 8 && fx.orphan ? [ORPHAN] : [];
  if (rel.length || extra.length) {
    rows.push({ raw: `  <section id="related"></section>`, ren: `  <section id="related">` , note: "filled by app.js" });
    for (const r of [...rel, ...extra]) rows.push({ raw: null, ren: `    <a href="${U[r].p}">` });
    rows.push({ raw: null, ren: "  </section>" });
  }
  rows.push({ raw: `  <script src="/app.js" defer></script>`, ren: `  <script src="/app.js" defer></script>` });
  rows.push({ raw: "</body>", ren: "</body>" });
  return rows;
}

/* ---- Structured data -------------------------------------------------------- */

export function schemaOf(k: number, fx: Fx): { type: string | null; where: "raw" | "rendered" | null; props: [string, boolean][]; verdict: string; tone: Tone } {
  const x = U[k];
  if (!isHtml(k, fx)) return { type: null, where: null, props: [], verdict: "No document to mark up.", tone: "idle" };
  if (x.t === "location" && k !== 2) {
    if (fx.schema) return { type: "LocalBusiness", where: "raw", props: [["name", true], ["address", true], ["telephone", true], ["url", true], ["parentOrganization", false]], verdict: "Valid LocalBusiness. The branch details are now machine-readable; whether a search engine shows them is its decision.", tone: "ok" };
    return { type: "WebPage", where: "raw", props: [["name", true], ["address", false], ["telephone", false], ["url", false]], verdict: "Only WebPage. The page describes a branch but says nothing a search engine can read as one.", tone: "warn" };
  }
  if (x.t === "blog" && k !== 3) {
    if (fx.schema) return { type: "Article", where: "raw", props: [["headline", true], ["author", true], ["datePublished", true], ["dateModified", true]], verdict: "Valid Article markup in the server response.", tone: "ok" };
    return { type: null, where: null, props: [["headline", false], ["author", false], ["datePublished", false]], verdict: "No Article markup on a dated guide.", tone: "warn" };
  }
  if (x.t === "product" && k !== 4) return { type: "SoftwareApplication", where: "rendered", props: [["name", true], ["applicationCategory", true], ["operatingSystem", true]], verdict: "Present only after JavaScript runs, so a crawler reads it only if and when it renders the page.", tone: "warn" };
  if (k === 0) return { type: "Organization", where: "raw", props: [["name", true], ["url", true], ["logo", true], ["sameAs", true]], verdict: "Organization markup in the server response.", tone: "ok" };
  return { type: null, where: null, props: [], verdict: "No markup expected for this template.", tone: "idle" };
}

/* ---- SERP preview ------------------------------------------------------------ */

/** Rough pixel width of a title at 20 px Arial-like type (heuristic, labelled as an estimate). */
export function titlePx(t: string) {
  let w = 0;
  for (const ch of t) w += /[ilIj.,'|!:;]/.test(ch) ? 4.6 : /[mwMW]/.test(ch) ? 15.5 : /[A-Z]/.test(ch) ? 12.6 : ch === " " ? 5.6 : 9.6;
  return Math.round(w);
}
export const TITLE_MAX = 600;

/* ---- Core Web Vitals (p75, example field sample) ---------------------------- */

export const LCP: Record<Tpl, number> = { home: 2.1, service: 3.6, location: 2.3, blog: 1.9, product: 2.4, utility: 1.6 };
export const LCP_AFTER = 2.2;
export const lcpOf = (k: number, fx: Fx) => (U[k].t === "service" && fx.lcp ? LCP_AFTER : LCP[U[k].t]);

/* ---- Link health summary (computed; used for verification) ------------------ */

export function health(fx: Fx) {
  const g = graphOf(fx);
  const html = U.map((_, k) => k).filter((k) => isHtml(k, fx));
  const to = (code: number) => g.links.filter(([, t]) => codeOf(t, fx) === code).length;
  return {
    g,
    rows: [
      ["Orphan pages", html.filter((k) => k !== 0 && g.inl[k] === 0).length],
      ["Links to a 404", to(404)],
      ["Links through a redirect", to(301)],
      ["Canonical conflicts", fx.canonical ? 0 : 3],
      ["Pages without click path", g.depth.filter((d, k) => d == null && isHtml(k, fx)).length],
      ["Duplicate or folded pages", U.filter((_, k) => stateOf(k, fx) === "duplicate" || (k === 13 && stateOf(k, fx) === "canonical")).length],
      ["Max click depth", Math.max(...g.depth.map((d) => d ?? 0))],
    ] as [string, number][],
  };
}

/* ---- Query export (example, 28 days) ---------------------------------------- */

export type QRow = { page: number; imp: number; clicks: number; pos: number };
export type Query = { q: string; intent: Intent; cluster: string; rows: QRow[]; intended?: number; by?: IssueId[]; note?: string };
export const QUERIES: Query[] = [
  { q: "varnholt facilities", intent: "Navigational", cluster: "Brand", rows: [{ page: 0, imp: 1240, clicks: 610, pos: 1.2 }] },
  { q: "hvac maintenance contract leeds", intent: "Commercial", cluster: "HVAC", rows: [{ page: 5, imp: 2100, clicks: 51, pos: 8.4 }, { page: 16, imp: 800, clicks: 7, pos: 14.9 }], intended: 5, by: ["canonical"], note: "The service page and a guide take turns. The service page's canonical loop weakens the one that should win." },
  { q: "commercial hvac energy costs", intent: "Informational", cluster: "HVAC", rows: [{ page: 16, imp: 2300, clicks: 69, pos: 7.3 }], intended: 16 },
  { q: "fire door inspection regulations", intent: "Informational", cluster: "Fire safety", rows: [{ page: 15, imp: 3800, clicks: 152, pos: 6.1 }, { page: 7, imp: 600, clicks: 3, pos: 19.4 }], intended: 15 },
  { q: "fire safety inspection manchester", intent: "Transactional", cluster: "Fire safety", rows: [{ page: 7, imp: 740, clicks: 11, pos: 9.8 }, { page: 10, imp: 310, clicks: 2, pos: 16.4 }], intended: 10, note: "A local-intent query split between the national service page and the Manchester page. Link the two and give the location page the service detail." },
  { q: "commercial eicr inspection", intent: "Commercial", cluster: "Compliance", rows: [{ page: 6, imp: 1600, clicks: 22, pos: 12.8 }], intended: 6 },
  { q: "legionella risk assessment", intent: "Commercial", cluster: "Compliance", rows: [{ page: 14, imp: 90, clicks: 0, pos: 31.5 }], intended: ORPHAN, by: ["orphan", "broken"], note: "A checklist post answers a service query because the service page has no internal links and is not indexed." },
  { q: "compliance management portal", intent: "Commercial", cluster: "Compliance", rows: [{ page: 18, imp: 960, clicks: 7, pos: 13.1 }], intended: 18, by: ["canonical"] },
  { q: "planned preventative maintenance checklist", intent: "Informational", cluster: "Planned maintenance", rows: [{ page: 14, imp: 5400, clicks: 81, pos: 11.6 }, { page: 8, imp: 1300, clicks: 4, pos: 21.7 }], intended: 14, note: "Informational intent belongs to the checklist. The service page should link to it, not compete with it." },
  { q: "facilities management york", intent: "Transactional", cluster: "Locations", rows: [{ page: 9, imp: 260, clicks: 1, pos: 18.3 }], intended: 12, by: ["thin"], note: "York is folded into Leeds, so the Leeds page answers York searches and converts poorly." },
];
export const MATRIX_PAGES = [0, 5, 16, 15, 7, 10, 6, ORPHAN, 18, 14, 8, 9, 12];
export const INTENTS: Intent[] = ["Informational", "Commercial", "Transactional", "Navigational"];

/* ---- Display helpers ------------------------------------------------------- */

export const fmt = (n: number) => n.toLocaleString("en-GB");
export const TPL: Record<Tpl, string> = { home: "Home", service: "Service", location: "Location", blog: "Guide", product: "Product", utility: "Utility" };
/** Short label relative to the hub, used on the architecture graph. */
export function shortLabel(k: number) {
  const p = U[k].p;
  if (k <= 4) return p;
  const x = U[k];
  if (x.d === 2 || k === ORPHAN) return p.replace(/^\/[^/]+/, "");
  return p.length > 30 ? p.slice(0, 28) + "…" : p;
}
