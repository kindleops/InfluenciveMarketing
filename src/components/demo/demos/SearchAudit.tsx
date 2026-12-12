"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Metric, Segmented, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./seo.module.css";

/*
 * Search: an example technical audit of one fictional B2B site,
 * northgate-facilities.example. A crawler walks 24 URLs; the site map, the
 * index coverage, the issue list, the query export and the opportunity
 * model are all computed from the same tables below, so every count adds
 * up. The visitor applies fixes; the re-crawl and the illustrative model
 * recalculate from exactly those fixes. Nothing here predicts rankings.
 */

type Tab = "crawl" | "links" | "coverage" | "vitals" | "issues" | "queries" | "gaps" | "model";
type IssueId = "canonical" | "orphan" | "broken" | "lcp" | "schema" | "thin";
type Tpl = "home" | "service" | "location" | "blog" | "product" | "utility";
type State = "indexed" | "noindex" | "canonical" | "duplicate" | "notfound" | "redirect" | "discovered";
type Intent = "Navigational" | "Informational" | "Commercial" | "Transactional";
type Fx = Record<IssueId, boolean>;

const STEPS: (Step & { detail: string; tab: Tab })[] = [
  { id: "crawl", label: "Crawl the site", detail: "24 URLs · smartphone", ms: 5200, tab: "crawl" },
  { id: "links", label: "Map internal links", detail: "depth, inlinks, orphans", ms: 3600, tab: "links" },
  { id: "index", label: "Classify coverage", detail: "indexed vs excluded", ms: 3400, tab: "coverage" },
  { id: "vitals", label: "Core Web Vitals", detail: "per template, p75", ms: 3400, tab: "vitals" },
  { id: "issues", label: "Rank the issues", detail: "impact × ease", ms: 3800, tab: "issues" },
  { id: "queries", label: "Read query data", detail: "28-day export", ms: 3400, tab: "queries" },
  { id: "gaps", label: "Compare competitors", detail: "content gaps", ms: 3400, tab: "gaps" },
  { id: "fix", label: "Apply the fixes", detail: "six diffs", ms: 6600, tab: "issues" },
  { id: "recrawl", label: "Re-crawl and verify", detail: "same 24 URLs", ms: 3800, tab: "coverage" },
  { id: "model", label: "Model the opportunity", detail: "illustrative only", ms: 4200, tab: "model" },
];
const S = { crawl: 0, links: 1, index: 2, vitals: 3, issues: 4, queries: 5, gaps: 6, fix: 7, recrawl: 8, model: 9 } as const;
const TAB_STEP: Record<Tab, number> = { crawl: 0, links: 1, coverage: 2, vitals: 3, issues: 4, queries: 5, gaps: 6, model: 9 };
const HOST = "northgate-facilities.example";

/* ---- The site: 24 URLs in crawl (breadth-first) order -------------------- */

type Url = { p: string; t: Tpl; code: 200 | 301 | 404; d: number | null; inl: number; st: State; par: number | null; ms: number; canon?: string };
const u = (p: string, t: Tpl, code: Url["code"], dd: number | null, inl: number, st: State, par: number | null, ms: number, canon?: string): Url => ({ p, t, code, d: dd, inl, st, par, ms, canon });
// Hubs are in the header navigation of all 22 HTML pages, so each has 21 inlinks.
const U: Url[] = [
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
  u("/products/compliance-portal/", "product", 200, 2, 2, "indexed", 4, 209, "http://northgate-facilities.example/products/compliance-portal"),
  u("/services/hvac/", "service", 301, 3, 2, "redirect", 16, 38),
  u("/blog/hvac-energy-costs/?utm_source=newsletter", "blog", 200, 3, 1, "canonical", 14, 196, "/blog/hvac-energy-costs/"),
  u("/blog/legionella-risk-guide/", "blog", 404, 3, 2, "notfound", 14, 41),
  u("/thank-you/", "utility", 200, 3, 1, "noindex", 18, 97),
  u("/services/legionella-risk-assessment/", "service", 200, null, 0, "discovered", null, 226),
];
const ORPHAN = 23;
const EXTRA_EDGES: [number, number][] = [[8, 21], [15, 19]]; // second links to the 404 and to the redirect
const NONE: Fx = { canonical: false, orphan: false, broken: false, lcp: false, schema: false, thin: false };

const STATE: Record<State, { label: string; tone: Tone }> = {
  indexed: { label: "Indexed", tone: "ok" },
  noindex: { label: "Excluded by noindex", tone: "idle" },
  canonical: { label: "Alternate page with canonical", tone: "idle" },
  duplicate: { label: "Duplicate, other canonical chosen", tone: "warn" },
  notfound: { label: "Not found (404)", tone: "err" },
  redirect: { label: "Page with redirect", tone: "idle" },
  discovered: { label: "Discovered, not indexed", tone: "warn" },
};
const STATES = Object.keys(STATE) as State[];

// What the crawler sees once fixes are live (it judges indexability; the search engine decides indexing).
function stateOf(k: number, fx: Fx): State {
  if (k === 12) return fx.thin ? "indexed" : "duplicate";
  if (k === 13) return !fx.canonical ? "canonical" : fx.thin ? "indexed" : "duplicate";
  if (k === ORPHAN) return fx.orphan || fx.broken ? "indexed" : "discovered";
  if (k === 21) return fx.broken ? "redirect" : "notfound";
  return U[k].st;
}
const orphanSources = (fx: Fx) => [...new Set([...(fx.orphan ? [1, 8] : []), ...(fx.broken ? [14, 8] : [])])];
const inlinksOf = (k: number, fx: Fx) => (k === ORPHAN ? orphanSources(fx).length : (k === 19 || k === 21) && fx.broken ? 0 : U[k].inl);
const depthOf = (k: number, fx: Fx) => (k === ORPHAN ? (fx.orphan ? 2 : fx.broken ? 3 : null) : U[k].d);
const codeOf = (k: number, fx: Fx) => (k === 21 && fx.broken ? 301 : U[k].code);

/* ---- Map geometry (radial, by click depth) -------------------------------- */

const CX = 200, CY = 165, SX = 1.3;
const R = [0, 58, 112, 150];
const ANGLE = [0, -140, -30, 70, 140, -170, -150, -130, -110, -70, -50, -30, -10, 10, 50, 70, 90, 130, 150, 98, 43, 57, 157, -90];
const RING = [0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3];
const r1 = (n: number) => Math.round(n * 10) / 10;
const POS = ANGLE.map((a, k) => [r1(CX + R[RING[k]] * SX * Math.cos((a * Math.PI) / 180)), r1(CY + R[RING[k]] * Math.sin((a * Math.PI) / 180))]);
const HUB_LABEL: [number, string, number, number][] = [[1, "services", -12, -10], [2, "locations", 12, -8], [3, "blog", 10, 4], [4, "products", -12, 14]];

/* ---- Issues --------------------------------------------------------------- */

type Issue = { id: IssueId; title: string; impact: number; effort: number; why: string; urls: [number, string][]; found: string; diff: string; model: string };
const ISSUES: Issue[] = [
  {
    id: "canonical", title: "Canonical conflicts", impact: 4, effort: 1,
    why: "Three pages declare a canonical that redirects or names a different page, so the preferred-URL signal contradicts the page itself.",
    urls: [[5, "canonical → /services/hvac/ (301)"], [13, "canonical → /locations/leeds/"], [18, "canonical → http:// variant (301)"]],
    found: `<!-- GET /services/hvac-maintenance/ · 200 -->
<head>
  <title>HVAC Maintenance Contracts | Northgate Facilities</title>
  <link rel="canonical" href="https://${HOST}/services/hvac/">
</head>
<!-- GET /services/hvac/ → 301 → /services/hvac-maintenance/ -->`,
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
    model: "2 queries",
  },
  {
    id: "orphan", title: "Orphan service page", impact: 4, effort: 2,
    why: "The legionella service page is only listed in the sitemap. No internal link reaches it, so it has no click path and little internal link equity.",
    urls: [[ORPHAN, "in sitemap.xml · 0 inlinks · no click depth"]],
    found: `<!-- sitemap.xml -->
<url><loc>https://${HOST}/services/legionella-risk-assessment/</loc></url>
<!-- crawl graph: 0 of 22 HTML pages link here -->
<!-- index status: Discovered, currently not indexed -->`,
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
    model: "1 query (shared)",
  },
  {
    id: "broken", title: "Broken and redirected links", impact: 3, effort: 1,
    why: "Four pages link to a 404 or through a redirect. Each one costs a crawl request and sends visitors to a dead end or an extra hop.",
    urls: [[14, "→ /blog/legionella-risk-guide/ (404)"], [8, "→ /blog/legionella-risk-guide/ (404)"], [16, "→ /services/hvac/ (301)"], [15, "→ /services/hvac/ (301)"]],
    found: `<!-- /blog/ppm-checklist/ and /services/planned-maintenance/ -->
<a href="/blog/legionella-risk-guide/">legionella guide</a>  <!-- 404 -->
<!-- /blog/hvac-energy-costs/ and /blog/fire-door-regulations/ -->
<a href="/services/hvac/">HVAC maintenance</a>  <!-- 301 -->`,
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
    model: "1 query (shared)",
  },
  {
    id: "lcp", title: "Slow LCP on service template", impact: 3, effort: 3,
    why: "The service hero image is a 1.9 MB JPEG, lazy-loaded above the fold and discovered late. Template p75 LCP is 3.6 s, in the needs-improvement band.",
    urls: [1, 5, 6, 7, 8, ORPHAN].map((k) => [k, "service template · LCP p75 3.6 s"] as [number, string]),
    found: `<!-- service template · LCP element: hero image -->
<img src="/img/hero-hvac.jpg" loading="lazy"
     alt="Engineer servicing a rooftop unit">
<!-- 1.9 MB JPEG · no width/height · no preload -->`,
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
    model: "not modelled",
  },
  {
    id: "schema", title: "Missing structured data", impact: 2, effort: 2,
    why: "Location pages mark up only WebPage and posts carry no Article markup. Valid markup makes pages eligible for rich results; it does not secure them.",
    urls: [...[9, 10, 11, 12, 13].map((k) => [k, "WebPage only · no LocalBusiness"] as [number, string]), ...[14, 15, 16].map((k) => [k, "no Article markup"] as [number, string])],
    found: `<!-- /locations/leeds/ · structured data found -->
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"WebPage","name":"Leeds"}
</script>`,
    diff: `--- a/src/templates/location.tsx
+++ b/src/templates/location.tsx
-const jsonLd = { "@context": "https://schema.org", "@type": "WebPage", name: city };
+const jsonLd = {
+  "@context": "https://schema.org",
+  "@type": "LocalBusiness",
+  name: \`Northgate Facilities, \${city}\`,
+  url: canonical,
+  telephone: office.phone, // e.g. +44 113 496 0000
+  address: { "@type": "PostalAddress", addressLocality: city, addressCountry: "GB" },
+  parentOrganization: { "@id": "https://${HOST}/#org" },
+};
--- a/src/templates/post.tsx
+++ b/src/templates/post.tsx
+const jsonLd = articleLd(post); // Article: headline, author, dates`,
    model: "not modelled",
  },
  {
    id: "thin", title: "Thin location pages", impact: 3, effort: 4,
    why: "York and Bradford are short and near-identical to Leeds. The search engine folds York into Leeds, so Leeds ranks for York searches.",
    urls: [[12, "142 words · 91% similar to /locations/leeds/"], [13, "138 words · 93% similar to /locations/leeds/"]],
    found: `<!-- /locations/york/ (same text on /locations/bradford/) -->
<h1>Facilities management in York</h1>
<p>We provide facilities management in York and the
   surrounding area. Contact us for a quote.</p>`,
    diff: `--- a/content/locations/york.md
+++ b/content/locations/york.md
 title: Facilities management in York
+sites_served: 14        # from the operations register
+response: 4h reactive, next-day planned
+engineers_based: 3
+## Sites we maintain in York
+## Compliance calendar for York offices
+## Accreditations held by the York team`,
    model: "1 query",
  },
];
const ISSUE = Object.fromEntries(ISSUES.map((x) => [x.id, x])) as Record<IssueId, Issue>;
const prio = (x: Issue) => x.impact * (6 - x.effort);
const ORDER = [...ISSUES].sort((a, b) => prio(b) - prio(a)).map((x) => x.id);

/* ---- Core Web Vitals (p75, example field sample) ------------------------- */

const CWV: { t: Tpl; lcp: number; inp: number; cls: number }[] = [
  { t: "home", lcp: 2.1, inp: 140, cls: 0.04 },
  { t: "service", lcp: 3.6, inp: 150, cls: 0.03 },
  { t: "location", lcp: 2.3, inp: 190, cls: 0.07 },
  { t: "blog", lcp: 1.9, inp: 120, cls: 0.05 },
  { t: "product", lcp: 2.4, inp: 170, cls: 0.06 },
];
const LCP_AFTER = 2.2; // lab run of the service template after the image fix
const pagesOf = (t: Tpl) => U.filter((x) => x.t === t && x.code === 200).length;

/* ---- Queries (Search Console–style export, last 28 days, example) -------- */

type Query = { q: string; intent: Intent; page: number; clicks: number; imp: number; pos: number; by?: IssueId[]; band?: [number, number] };
const QUERIES: Query[] = [
  { q: "northgate facilities", intent: "Navigational", page: 0, clicks: 610, imp: 1240, pos: 1.2 },
  { q: "hvac maintenance contract leeds", intent: "Commercial", page: 5, clicks: 58, imp: 2900, pos: 8.4, by: ["canonical"], band: [5, 7] },
  { q: "planned preventative maintenance checklist", intent: "Informational", page: 14, clicks: 81, imp: 5400, pos: 11.6 },
  { q: "fire door inspection regulations", intent: "Informational", page: 15, clicks: 152, imp: 3800, pos: 6.1 },
  { q: "commercial eicr inspection", intent: "Commercial", page: 6, clicks: 22, imp: 1600, pos: 12.8 },
  { q: "facilities management york", intent: "Transactional", page: 9, clicks: 1, imp: 260, pos: 18.3, by: ["thin"], band: [7, 11] },
  { q: "legionella risk assessment", intent: "Commercial", page: 14, clicks: 0, imp: 90, pos: 31.5, by: ["orphan", "broken"], band: [9, 15] },
  { q: "compliance management portal", intent: "Commercial", page: 18, clicks: 7, imp: 960, pos: 13.1, by: ["canonical"], band: [8, 11] },
  { q: "commercial hvac energy costs", intent: "Informational", page: 16, clicks: 69, imp: 2300, pos: 7.3 },
  { q: "fire safety inspection manchester", intent: "Transactional", page: 7, clicks: 11, imp: 740, pos: 9.8 },
];
const INTENTS: ("All" | Intent)[] = ["All", "Informational", "Commercial", "Transactional", "Navigational"];

/* ---- Competitors (fictional) ---------------------------------------------- */

const GAPS: { topic: string; vol: number; us: number | null; a: number | null; b: number | null; kind: string; fix?: IssueId }[] = [
  { topic: "legionella risk assessment", vol: 2400, us: 31.5, a: 4, b: 7, kind: "Page exists, unlinked", fix: "orphan" },
  { topic: "planned preventative maintenance checklist", vol: 1900, us: 11.6, a: 5, b: 9, kind: "Improve existing" },
  { topic: "fire risk assessment for offices", vol: 1600, us: null, a: 8, b: 5, kind: "No page (content gap)" },
  { topic: "commercial eicr cost", vol: 1300, us: null, a: 6, b: 3, kind: "No page (content gap)" },
  { topic: "fire door inspection regulations", vol: 1100, us: 6.1, a: 9, b: 14, kind: "Ahead" },
  { topic: "hvac maintenance contract", vol: 720, us: 8.4, a: 4, b: 6, kind: "Canonical conflict", fix: "canonical" },
  { topic: "facilities management york", vol: 590, us: 18.3, a: 3, b: 12, kind: "Thin page", fix: "thin" },
];

/* ---- The illustrative model ------------------------------------------------ */

// Assumed CTR (in %) by position: a generic curve for illustration, not measured on this site.
const CURVE: [number, number][] = [[1, 27], [2, 15], [3, 10], [4, 7], [5, 5], [6, 4], [7, 3.2], [8, 2.6], [9, 2.2], [10, 1.9], [15, 0.9], [20, 0.5], [30, 0.2], [40, 0.1]];
function ctr(pos: number) {
  if (pos <= 1) return CURVE[0][1];
  for (let k = 1; k < CURVE.length; k++) {
    const [x1, y1] = CURVE[k - 1], [x2, y2] = CURVE[k];
    if (pos <= x2) return y1 + ((y2 - y1) * (pos - x1)) / (x2 - x1);
  }
  return 0.1;
}
const modelRows = (fx: Fx) =>
  QUERIES.filter((q) => q.by?.some((id) => fx[id])).map((q) => {
    const [best, worst] = q.band!;
    const now = ctr(q.pos);
    return { q, now, lo: Math.round((q.imp * (ctr(worst) - now)) / 100), hi: Math.round((q.imp * (ctr(best) - now)) / 100) };
  });
const X = (pos: number) => r1(34 + ((Math.sqrt(pos) - 1) / (Math.sqrt(35) - 1)) * 316);
const Y = (c: number) => r1(126 - Math.sqrt(c / 28) * 108); // square-root scale so the low end stays readable
const curvePath = (a: number, b: number) => {
  const pts: string[] = [];
  for (let x = a; x <= b + 1e-9; x += 0.25) pts.push(`${X(x)},${Y(ctr(x))}`);
  return "M" + pts.join(" L");
};
const CURVE_D = curvePath(1, 35);

/* ---- Small parts ----------------------------------------------------------- */

const fmt = (n: number) => n.toLocaleString("en-GB");
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");
const TPL: Record<Tpl, string> = { home: "Home", service: "Service", location: "Location", blog: "Blog", product: "Product", utility: "Utility" };
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

function Diff({ text, reveal = 1 }: { text: string; reveal?: number }) {
  const lines = text.split("\n");
  const shown = reveal >= 1 ? lines.length : portion(lines.length, reveal);
  return (
    <pre className={s.diff} tabIndex={0} aria-label="Fix as a code diff">
      <code>
        {lines.map((l, k) => (
          <span key={k} data-k={l.startsWith("---") || l.startsWith("+++") ? "file" : l[0] === "+" ? "add" : l[0] === "-" ? "del" : undefined} data-hidden={k >= shown ? "" : undefined}>{l}{"\n"}</span>
        ))}
      </code>
    </pre>
  );
}

function Gauge({ v, good, poor, max, unit }: { v: number; good: number; poor: number; max: number; unit: string }) {
  const tone: Tone = v <= good ? "ok" : v <= poor ? "warn" : "err";
  return (
    <div className={s.gauge} data-tone={tone}>
      <b>{v}{unit}</b>
      <span className={s.track} aria-hidden="true">
        <i data-z="ok" style={{ width: `${(good / max) * 100}%` }} /><i data-z="warn" style={{ width: `${((poor - good) / max) * 100}%` }} /><i data-z="err" />
        <em style={{ left: `${Math.min(1, v / max) * 100}%` }} />
      </span>
      <span className={d.sr}>{tone === "ok" ? "good" : tone === "warn" ? "needs improvement" : "poor"}</span>
    </div>
  );
}

function Pending({ step, go }: { step: number; go: (i: number) => void }) {
  return (
    <div className={s.pending}>
      <p>{`Runs at step ${step + 1}: ${STEPS[step].label.toLowerCase()}.`}</p>
      <button type="button" className={d.btn} onClick={() => go(step)}>{`Go to step ${step + 1}`}</button>
    </div>
  );
}

function Pips({ n, label }: { n: number; label: string }) {
  return (
    <span className={s.pips} aria-label={`${label} ${n} of 5`}>
      {[1, 2, 3, 4, 5].map((k) => (
        <i key={k} data-on={k <= n ? "" : undefined} />
      ))}
    </span>
  );
}

/* ---- Component ------------------------------------------------------------- */

export default function SearchAudit() {
  const sim = useSimulation(STEPS);
  const [picked, setPicked] = useState<{ tab: Tab; at: number } | null>(null);
  const [sel, setSel] = useState(5);
  const [issuePick, setIssuePick] = useState<{ id: IssueId; at: number } | null>(null);
  const [evPick, setEvPick] = useState<{ v: "urls" | "found" | "fix"; at: number } | null>(null);
  const [sort, setSort] = useState<"priority" | "impact" | "effort">("priority");
  const [intent, setIntent] = useState<"All" | Intent>("All");
  const [ov, setOv] = useState<Partial<Fx>>({});
  const [assume, setAssume] = useState(false);

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const tab: Tab = picked && picked.at === i ? picked.tab : step.tab;

  // Fixes: the simulation applies them in priority order at the fix step; the visitor can override any.
  const fixCursor = i > S.fix ? 6 : i === S.fix ? p * 6 : 0;
  const fx = Object.fromEntries(ISSUES.map((x) => [x.id, ov[x.id] ?? fixCursor >= ORDER.indexOf(x.id) + 1])) as Fx;
  const live = i >= S.recrawl ? fx : NONE; // the crawler only sees fixes after the re-crawl
  const toggleFix = (id: IssueId) => setOv({ ...ov, [id]: !fx[id] });

  const applying = ORDER[Math.min(5, Math.floor(p * 6))];
  const issueId: IssueId = issuePick && issuePick.at === i ? issuePick.id : i === S.fix ? applying : (issuePick?.id ?? ORDER[0]);
  const issue = ISSUE[issueId];
  const ev = evPick && evPick.at === i ? evPick.v : i >= S.fix ? "fix" : "found";
  const diffReveal = i === S.fix && issueId === applying && !(issuePick && issuePick.at === i) ? clamp01(p * 6 - ORDER.indexOf(issueId)) : 1;

  const crawled = i > S.crawl ? U.length : portion(U.length, p);
  const classified = i >= S.index;
  const openIssues = (k: number) => (i >= S.issues ? ISSUES.filter((x) => !live[x.id] && x.urls.some(([n]) => n === k)) : []);

  const runAudit = () => (setOv({}), setPicked(null), setIssuePick(null), setEvPick(null), setAssume(false), sim.replay());
  const openIssue = (id: IssueId) => {
    setIssuePick({ id, at: i });
    setPicked({ tab: "issues", at: i });
    if (i < S.issues) sim.go(S.issues);
  };

  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? "Audit complete" : `Paused · step ${i + 1}`;
  const nApplied = ISSUES.filter((x) => fx[x.id]).length;
  const tabs: { id: Tab; label: string; badge?: string }[] = [
    { id: "crawl", label: "Crawl", badge: `${crawled}` },
    { id: "links", label: "Links" },
    { id: "coverage", label: "Coverage" },
    { id: "vitals", label: "Vitals" },
    { id: "issues", label: "Issues", badge: i >= S.issues ? (i >= S.fix ? `${nApplied}/6` : "6") : undefined },
    { id: "queries", label: "Queries" },
    { id: "gaps", label: "Gaps" },
    { id: "model", label: "Model" },
  ];

  /* ---- Map ---- */
  const nodeTone = (k: number): Tone => (!classified ? (U[k].code === 200 ? "info" : U[k].code === 301 ? "idle" : "err") : STATE[stateOf(k, live)].tone);
  const edges: [number, number][] = [
    ...U.flatMap((x, k) => (x.par == null ? [] : [[x.par, k] as [number, number]])),
    ...EXTRA_EDGES,
    ...orphanSources(live).map((src) => [src, ORPHAN] as [number, number]),
  ].filter(([, t]) => !((t === 19 || t === 21) && live.broken));
  const onNodeKey = (e: KeyboardEvent, k: number) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSel(k));
  const su = U[sel];
  const selIssues = ISSUES.filter((x) => x.urls.some(([n]) => n === sel));
  const cwv = CWV.find((c) => c.t === su.t);

  /* ---- Derived tables ---- */
  const cov = (fx2: Fx) => STATES.map((st) => U.filter((_, k) => stateOf(k, fx2) === st).length);
  const covBefore = cov(NONE);
  const covAfter = cov(fx);
  const rows = QUERIES.filter((q) => intent === "All" || q.intent === intent);
  const tClicks = rows.reduce((n, q) => n + q.clicks, 0);
  const tImp = rows.reduce((n, q) => n + q.imp, 0);
  const tPos = tImp ? rows.reduce((n, q) => n + q.pos * q.imp, 0) / tImp : 0;
  const mrows = modelRows(fx);
  const lo = mrows.reduce((n, r) => n + r.lo, 0);
  const hi = mrows.reduce((n, r) => n + r.hi, 0);
  const sorted = [...ISSUES].sort((a, b) => (sort === "impact" ? b.impact - a.impact : sort === "effort" ? a.effort - b.effort : 0) || prio(b) - prio(a));
  const linkStats = (fx2: Fx) => {
    const html = U.map((_, k) => k).filter((k) => codeOf(k, fx2) === 200);
    const depths = U.map((_, k) => depthOf(k, fx2));
    return [
      ["Orphan pages", html.filter((k) => inlinksOf(k, fx2) === 0).length],
      ["Links to a 404", U.reduce((n, _, k) => n + (codeOf(k, fx2) === 404 ? inlinksOf(k, fx2) : 0), 0)],
      ["Links to a redirect", U.reduce((n, _, k) => n + (codeOf(k, fx2) === 301 ? inlinksOf(k, fx2) : 0), 0)],
      ["Max click depth", Math.max(...depths.map((x) => x ?? 0))],
      ["Unreachable by links", depths.filter((x) => x == null).length],
    ] as [string, number][];
  };
  const depthBins = (fx2: Fx) => [0, 1, 2, 3, null].map((dv) => U.filter((_, k) => depthOf(k, fx2) === dv).length);
  const recrawled = i >= S.recrawl;

  return (
    <DemoFrame
      label="Search audit demonstration: crawl, coverage, issues, fixes and an illustrative opportunity model"
      title="search-audit"
      path={[HOST, recrawled ? "re-crawl" : "crawl 1"]}
      status={status}
      tone={sim.playing ? "run" : sim.done ? "ok" : "idle"}
      sim={sim}
      note="Simulation · fictional site and example data · not a forecast"
      toolbar={
        <>
          <div className={s.addr}><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg><code>https://{HOST}/</code></div>
          <span className={s.chips}><span>Smartphone crawler</span><span>JS rendered</span><span>robots.txt respected</span></span>
          <button type="button" className={`${d.btn} ${s.run}`} data-primary="" onClick={runAudit}>{sim.playing ? "Restart audit" : "Run audit"}</button>
        </>
      }
    >
      <ol className={s.phases} aria-label="Audit sequence">
        {STEPS.map((st, k) => (
          <li key={st.id} data-state={k < i || (k === i && !sim.playing) ? "done" : k === i ? "now" : "next"}>
            <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined}>
              <span className={s.phN}>{String(k + 1).padStart(2, "0")}</span><span className={s.phT}>{st.label}</span>
              <i style={{ "--p": k < i ? 1 : k === i ? p : 0 } as CSSProperties} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>

      <div className={s.grid}>
        <div className={s.left}>
          <div className={s.mapBox}>
            <div className={s.mapHead}>
              <span>Site architecture</span>
              <span>{`${crawled}/24 URLs · ${recrawled ? "after fixes" : "as found"}`}</span>
            </div>
            <svg className={s.map} viewBox="0 0 400 330" role="group" aria-label={`Site architecture of ${HOST}: ${crawled} of 24 URLs crawled, arranged by click depth. Select a URL to inspect it.`} data-step={step.id}>
              {[1, 2, 3].map((r) => (
                <g key={r} className={s.ring}>
                  <ellipse cx={CX} cy={CY} rx={R[r] * SX} ry={R[r]} />
                  <text x={CX - R[r] * SX + 4} y={CY + 3}>{`d${r}`}</text>
                </g>
              ))}
              {edges.map(([a, b]) => (
                <line key={`${a}-${b}`} className={s.edge} x1={POS[a][0]} y1={POS[a][1]} x2={POS[b][0]} y2={POS[b][1]}
                  data-hidden={Math.max(a, b) >= crawled ? "" : undefined}
                  data-tone={i >= S.links && (U[b].code !== 200 || b === ORPHAN) ? (b === ORPHAN ? "ok" : U[b].code === 404 ? "err" : "warn") : undefined} />
              ))}
              <text className={s.orphanTag} x={POS[ORPHAN][0] + 14} y={POS[ORPHAN][1] + 4} data-hidden={crawled < 24 ? "" : undefined}>{depthOf(ORPHAN, live) == null ? "sitemap only" : "now linked"}</text>
              {HUB_LABEL.map(([k, t, dx, dy]) => (
                <text key={t} className={s.hubTag} x={POS[k][0] + dx} y={POS[k][1] + dy} textAnchor={dx < 0 ? "end" : "start"} data-hidden={k >= crawled ? "" : undefined}>{`/${t}`}</text>
              ))}
              {U.map((x, k) => {
                const inl = inlinksOf(k, live);
                const flagged = openIssues(k).length > 0;
                const staged = i === S.fix && ISSUES.some((is) => fx[is.id] && is.urls.some(([n]) => n === k));
                return (
                  <g key={x.p} className={s.node} role="button" tabIndex={k < crawled ? 0 : -1}
                    aria-label={`${x.p}, ${codeOf(k, live)}${classified ? `, ${STATE[stateOf(k, live)].label}` : ""}`}
                    aria-pressed={sel === k} data-tone={nodeTone(k)} data-hidden={k >= crawled ? "" : undefined} data-sel={sel === k ? "" : undefined}
                    data-orphan={k === ORPHAN && inl === 0 ? "" : undefined} onClick={() => setSel(k)} onKeyDown={(e) => onNodeKey(e, k)}>
                    <circle className={s.hit} cx={POS[k][0]} cy={POS[k][1]} r={17} />
                    {(flagged || staged) && <circle className={s.flag} data-staged={staged ? "" : undefined} cx={POS[k][0]} cy={POS[k][1]} r={r1(4.5 + Math.sqrt(inl) * 1.1 + 4)} />}
                    <circle className={s.dot} cx={POS[k][0]} cy={POS[k][1]} r={r1(k === 0 ? 9 : 3.5 + Math.sqrt(inl) * 1.1)} />
                  </g>
                );
              })}
            </svg>
            <div className={s.legend} aria-hidden="true">
              <span data-tone="ok">indexed</span><span data-tone="warn">needs attention</span><span data-tone="err">404</span><span data-tone="idle">excluded / redirect</span>
              <span data-ring="">open issue</span>
            </div>
          </div>

          <div className={s.insp} aria-label="Selected URL" role="group">
            <div className={s.inspHead}>
              <code title={su.p}>{su.p}</code><span className={s.code} data-tone={codeOf(sel, live) === 200 ? "ok" : codeOf(sel, live) === 301 ? "idle" : "err"}>{codeOf(sel, live)}</span>
            </div>
            <dl className={s.facts}>
              <div><dt>Template</dt><dd>{TPL[su.t]}</dd></div><div><dt>Click depth</dt><dd>{depthOf(sel, live) ?? "none (sitemap only)"}</dd></div>
              <div><dt>Inlinks</dt><dd>{inlinksOf(sel, live)}</dd></div>
              <div><dt>Coverage</dt><dd data-tone={classified ? STATE[stateOf(sel, live)].tone : undefined}>{classified ? STATE[stateOf(sel, live)].label : "not classified yet"}</dd></div>
              <div><dt>Canonical</dt><dd>{su.canon && !(live.canonical && [5, 13, 18].includes(sel)) ? su.canon : su.code === 200 ? "self" : "—"}</dd></div>
              <div><dt>LCP p75</dt><dd>{cwv && su.code === 200 ? `${su.t === "service" && live.lcp ? `${LCP_AFTER} s (lab)` : `${cwv.lcp} s`}` : "—"}</dd></div>
            </dl>
            <div className={s.inspIssues}>
              {sel >= crawled ? (
                <span className={s.muted}>Not crawled yet.</span>
              ) : i < S.issues ? (
                <span className={s.muted}>Issues are ranked at step {S.issues + 1}.</span>
              ) : selIssues.length === 0 ? (
                <span className={s.muted}>No issues on this URL.</span>
              ) : (
                selIssues.map((x) => (
                  <button key={x.id} type="button" className={s.issueChip} data-tone={live[x.id] ? "ok" : "warn"} onClick={() => openIssue(x.id)}>{live[x.id] ? "✓ " : ""}{x.title}</button>
                ))
              )}
            </div>
          </div>
        </div>

        <div className={s.main}>
          <Tabs label="Audit views" tabs={tabs} value={tab} onChange={(t) => setPicked({ tab: t, at: i })} />
          <div className={s.panel} role="tabpanel" tabIndex={0} aria-label={tabs.find((t) => t.id === tab)?.label}>
            {i < TAB_STEP[tab] ? (
              <Pending step={TAB_STEP[tab]} go={sim.go} />
            ) : tab === "crawl" ? (
              <div className={s.view}>
                <div className={s.metrics}>
                  <Metric label="Crawled" value={`${crawled}/24`} delta="list + sitemap seed" />
                  <Metric label="200 OK" value={U.slice(0, crawled).filter((x) => x.code === 200).length} tone="ok" delta="HTML pages" />
                  <Metric label="3xx" value={U.slice(0, crawled).filter((x) => x.code === 301).length} tone="idle" delta="redirects" />
                  <Metric label="4xx" value={U.slice(0, crawled).filter((x) => x.code === 404).length} tone="err" delta="not found" />
                </div>
                <p className={s.seed}><code>GET /robots.txt 200</code> <code>GET /sitemap.xml 200 · 20 URLs</code> <code>UA: smartphone · 2 req/s</code></p>
                <div className={s.scroll} tabIndex={0} role="region" aria-label="Crawled URLs">
                  <table className={s.tbl}>
                    <thead><tr><th>Code</th><th>URL</th><th>Template</th><th className={s.num}>Depth</th><th className={s.num}>Inlinks</th><th className={s.num}>ms</th></tr></thead>
                    <tbody>
                      {U.map((x, k) => (
                        <tr key={x.p} data-hidden={k >= crawled ? "" : undefined} data-sel={sel === k ? "" : undefined}>
                          <td><span className={s.code} data-tone={x.code === 200 ? "ok" : x.code === 301 ? "idle" : "err"}>{x.code}</span></td>
                          <td><button type="button" className={s.urlBtn} onClick={() => setSel(k)} tabIndex={k >= crawled ? -1 : 0}>{x.p}</button></td><td>{TPL[x.t]}</td>
                          <td className={s.num}>{x.d ?? "—"}</td><td className={s.num}>{x.inl}</td><td className={s.num}>{x.ms}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === "links" ? (
              <div className={`${s.view} ${s.links}`}>
                <div>
                  <h4 className={s.h}>Pages by click depth{recrawled ? " · after re-crawl" : ""}</h4>
                  <ul className={s.bars}>
                    {depthBins(live).map((n, k) => (
                      <li key={k}><span>{k < 4 ? `depth ${k}` : "unlinked"}</span><i style={{ "--w": n / 24 } as CSSProperties} data-tone={k === 4 && n ? "warn" : undefined} /><b>{n}</b></li>
                    ))}
                  </ul>
                  <p className={s.sum}>Total {depthBins(live).reduce((a, b) => a + b, 0)} URLs · hubs sit in the header navigation of every page.</p>
                </div>
                <div>
                  <h4 className={s.h}>Internal link health</h4>
                  <table className={s.tbl}>
                    <thead><tr><th>Check</th><th className={s.num}>Found</th>{recrawled && <th className={s.num}>After</th>}</tr></thead>
                    <tbody>
                      {linkStats(NONE).map(([k, v], n) => {
                        const after = linkStats(live)[n][1];
                        return (
                          <tr key={k}>
                            <td>{k}</td><td className={s.num} data-tone={v && k !== "Max click depth" ? "warn" : undefined}>{v}</td>
                            {recrawled && <td className={s.num} data-tone={after < v ? "ok" : undefined}>{after}</td>}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <p className={s.note}>The red edges on the map are links into the 404; amber edges go through a redirect. The orphan sits outside the rings: it is reachable only from the sitemap.</p>
                </div>
              </div>
            ) : tab === "coverage" ? (
              <div className={s.view}>
                {[["Found (Search Console–style export)", covBefore], ...(recrawled ? [["After fixes (crawler indexability check)", covAfter]] : [])].map(([label, counts]) => (
                  <div key={label as string} className={s.stackWrap}>
                    <span className={s.h}>{label as string}</span>
                    <div className={s.stack} role="img" aria-label={`${label}: ${STATES.map((st, k) => `${(counts as number[])[k]} ${STATE[st].label}`).join(", ")}`}>
                      {STATES.map((st, k) => (counts as number[])[k] > 0 && <i key={st} data-tone={STATE[st].tone} style={{ flexGrow: (counts as number[])[k] }} />)}
                    </div>
                  </div>
                ))}
                <div className={s.scroll} tabIndex={0} role="region" aria-label="Index coverage">
                  <table className={s.tbl}>
                    <thead><tr><th>Status / reason</th><th>Example</th><th className={s.num}>Found</th>{recrawled && <th className={s.num}>After</th>}</tr></thead>
                    <tbody>
                      {STATES.map((st, k) => {
                        const ex = U.findIndex((_, n) => stateOf(n, NONE) === st);
                        return (
                          <tr key={st}>
                            <td><span className={s.dotKey} data-tone={STATE[st].tone} />{STATE[st].label}</td><td className={s.mono}>{ex >= 0 ? U[ex].p : "—"}</td>
                            <td className={s.num}>{covBefore[k]}</td>
                            {recrawled && (
                              <td className={s.num} data-tone={covAfter[k] !== covBefore[k] ? (st === "indexed" ? "ok" : "info") : undefined}>{covAfter[k]}</td>
                            )}
                          </tr>
                        );
                      })}
                      <tr className={s.total}>
                        <td>Total crawled</td><td /><td className={s.num}>{covBefore.reduce((a, b) => a + b, 0)}</td>
                        {recrawled && <td className={s.num}>{covAfter.reduce((a, b) => a + b, 0)}</td>}
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className={s.note}>{recrawled ? "After: a list-mode re-crawl of the same 24 URLs. It shows what the pages now signal; whether and when they are indexed is decided by the search engine." : "Indexed plus every exclusion reason adds up to the 24 URLs crawled."}</p>
              </div>
            ) : tab === "vitals" ? (
              <div className={s.view}>
                <p className={s.thresh}><span>LCP good ≤ 2.5 s · poor &gt; 4.0 s</span><span>INP good ≤ 200 ms · poor &gt; 500 ms</span><span>CLS good ≤ 0.1 · poor &gt; 0.25</span></p>
                <div className={s.scroll} tabIndex={0} role="region" aria-label="Core Web Vitals by template">
                  <table className={`${s.tbl} ${s.vitals}`}>
                    <thead><tr><th>Template</th><th className={s.num}>Pages</th><th>LCP</th><th>INP</th><th>CLS</th></tr></thead>
                    <tbody>
                      {CWV.map((c) => {
                        const after = c.t === "service" && live.lcp;
                        return (
                          <tr key={c.t}>
                            <td>{TPL[c.t]}</td><td className={s.num}>{pagesOf(c.t)}</td>
                            <td>
                              <Gauge v={after ? LCP_AFTER : c.lcp} good={2.5} poor={4} max={6} unit=" s" />
                              {c.t === "service" && <small className={s.was}>{after ? `was ${c.lcp} s · lab re-test` : "hero image, lazy-loaded"}</small>}
                            </td>
                            <td><Gauge v={c.inp} good={200} poor={500} max={700} unit=" ms" /></td><td><Gauge v={c.cls} good={0.1} poor={0.25} max={0.4} unit="" /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className={s.note}>p75 of an example 28-day field sample per template; the utility page is excluded. A lab re-test confirms a fix early; field data needs about 28 days to reflect it.</p>
              </div>
            ) : tab === "issues" ? (
              <div className={`${s.view} ${s.issues}`}>
                <div className={s.issueBar}>
                  <Segmented
                    label="Sort issues"
                    value={sort}
                    onChange={setSort}
                    options={[
                      { id: "priority", label: "Priority" },
                      { id: "impact", label: "Impact" },
                      { id: "effort", label: "Least effort" },
                    ]}
                  />
                  <span className={s.formula}>priority = impact × (6 − effort)</span>
                </div>
                <div className={s.issueList}>
                  <table className={s.tbl}>
                    <thead><tr><th>Issue</th><th className={s.num}>URLs</th><th>Impact</th><th>Effort</th><th className={s.num}>Score</th><th>Fix</th></tr></thead>
                    <tbody>
                      {sorted.map((x) => (
                        <tr key={x.id} data-sel={x.id === issueId ? "" : undefined}>
                          <td>
                            <button type="button" className={s.issueBtn} onClick={() => setIssuePick({ id: x.id, at: i })} aria-pressed={x.id === issueId}>
                              {x.title}
                              <small data-tone={live[x.id] ? "ok" : fx[x.id] ? "info" : "idle"}>{live[x.id] ? "verified in re-crawl" : fx[x.id] ? "fix staged" : "open"}</small>
                            </button>
                          </td>
                          <td className={s.num}>{x.urls.length}</td><td><Pips n={x.impact} label="Impact" /></td><td><Pips n={x.effort} label="Effort" /></td>
                          <td className={s.num}><b className={s.score}>{prio(x)}</b></td>
                          <td><button type="button" role="switch" aria-checked={fx[x.id]} aria-label={`Apply fix: ${x.title}`} className={s.switch} onClick={() => toggleFix(x.id)}><i /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className={s.evidence} aria-label={`Evidence: ${issue.title}`} role="group">
                  <div className={s.evHead}>
                    <p>
                      <b>{issue.title}.</b> {issue.why}
                    </p>
                  </div>
                  <Tabs
                    size="sm"
                    label="Evidence"
                    value={ev}
                    onChange={(v) => setEvPick({ v, at: i })}
                    tabs={[
                      { id: "urls", label: "Affected URLs", badge: `${issue.urls.length}` },
                      { id: "found", label: "Found in HTML" },
                      { id: "fix", label: "Fix (diff)" },
                    ]}
                  />
                  <div className={s.evBody}>
                    {ev === "urls" ? (
                      <ul className={s.affected}>
                        {issue.urls.map(([k, note]) => (
                          <li key={k}><button type="button" className={s.urlBtn} onClick={() => setSel(k)}>{U[k].p}</button><span>{note}</span></li>
                        ))}
                      </ul>
                    ) : ev === "found" ? (
                      <CodeView code={issue.found} lang="ts" label="Offending markup" wrap />
                    ) : (
                      <Diff text={issue.diff} reveal={diffReveal} />
                    )}
                  </div>
                </div>
              </div>
            ) : tab === "queries" ? (
              <div className={s.view}>
                <div className={s.issueBar}>
                  <Segmented label="Search intent" value={intent} onChange={setIntent} options={INTENTS.map((x) => ({ id: x, label: x === "Informational" ? "Info" : x === "Transactional" ? "Transact." : x === "Navigational" ? "Nav." : x }))} />
                  <span className={s.formula}>last 28 days · example export</span>
                </div>
                <div className={s.scroll} tabIndex={0} role="region" aria-label="Search queries">
                  <table className={`${s.tbl} ${s.queries}`}>
                    <thead>
                      <tr><th>Query</th><th>Intent</th><th>Landing page</th><th className={s.num}>Clicks</th><th className={s.num}>Impr.</th><th className={s.num}>CTR</th><th className={s.num}>Pos.</th></tr>
                    </thead>
                    <tbody>
                      {rows.map((q) => (
                        <tr key={q.q} data-sel={q.by?.some((id) => fx[id]) ? "" : undefined}>
                          <td>{q.q}</td><td><span className={s.intent} data-i={q.intent}>{q.intent}</span></td>
                          <td><button type="button" className={s.urlBtn} onClick={() => setSel(q.page)}>{U[q.page].p}</button></td><td className={s.num}>{fmt(q.clicks)}</td>
                          <td className={s.num}>{fmt(q.imp)}</td><td className={s.num}>{pct(q.clicks, q.imp)}</td><td className={s.num}>{q.pos.toFixed(1)}</td>
                        </tr>
                      ))}
                      <tr className={s.total}>
                        <td colSpan={3}>
                          Total · {rows.length} {rows.length === 1 ? "query" : "queries"}
                        </td>
                        <td className={s.num}>{fmt(tClicks)}</td><td className={s.num}>{fmt(tImp)}</td><td className={s.num}>{pct(tClicks, tImp)}</td>
                        <td className={s.num}>{tPos.toFixed(1)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className={s.note}>CTR = clicks ÷ impressions. Total position is weighted by impressions. Two queries land on the wrong page: York searches reach Leeds, and legionella searches reach a checklist post.</p>
              </div>
            ) : tab === "gaps" ? (
              <div className={s.view}>
                <div className={s.metrics}>
                  <Metric label="Topics compared" value={GAPS.length} delta="example keyword set" />
                  <Metric label="Competitor top 10, us not" value={GAPS.filter((g) => (g.a! <= 10 || g.b! <= 10) && (g.us == null || g.us > 10)).length} tone="warn" delta="opportunities" />
                  <Metric label="No page at all" value={GAPS.filter((g) => g.us == null).length} tone="err" delta="content gaps" />
                  <Metric label="Ahead of both" value={GAPS.filter((g) => g.us != null && g.us < (g.a ?? 99) && g.us < (g.b ?? 99)).length} tone="ok" delta="defend" />
                </div>
                <div className={s.scroll} tabIndex={0} role="region" aria-label="Keyword gaps">
                  <table className={s.tbl}>
                    <thead>
                      <tr><th>Topic</th><th className={s.num}>Searches/mo</th><th className={s.num}>This site</th><th className={s.num}>corewell-fm</th><th className={s.num}>brightline-fm</th><th>Gap</th></tr>
                    </thead>
                    <tbody>
                      {GAPS.map((g) => (
                        <tr key={g.topic}>
                          <td>{g.topic}</td><td className={s.num}>{fmt(g.vol)}</td>
                          <td className={s.num} data-tone={g.us == null ? "err" : g.us <= 10 ? "ok" : "warn"}>{g.us ?? "—"}</td><td className={s.num}>{g.a ?? "—"}</td>
                          <td className={s.num}>{g.b ?? "—"}</td>
                          <td>
                            {g.fix ? (
                              <button type="button" className={s.issueChip} data-tone={fx[g.fix] ? "ok" : "warn"} onClick={() => openIssue(g.fix!)}>{g.kind}</button>
                            ) : (
                              <span className={s.muted}>{g.kind}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className={s.note}>Fictional competitors on example domains. Search volumes are example estimates; positions are averages over the same 28 days. Content gaps need new pages, so the model leaves them out.</p>
              </div>
            ) : (
              <div className={`${s.view} ${s.model}`}>
                <div className={s.issueBar}>
                  <span className={s.illus}>Illustrative model, not a forecast</span>
                  <button type="button" className={d.btn} aria-expanded={assume} onClick={() => setAssume(!assume)}>{assume ? "Show the curve" : "Show assumptions"}</button>
                </div>
                <div className={s.modelGrid}>
                  <ul className={s.fixList} aria-label="Fixes in the model">
                    {ORDER.map((id) => (
                      <li key={id}>
                        <button type="button" role="switch" aria-checked={fx[id]} className={s.fixRow} onClick={() => toggleFix(id)}>
                          <span className={s.switch} aria-hidden="true"><i /></span><span>{ISSUE[id].title}<small>{ISSUE[id].model}</small></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className={s.modelMain}>
                    {assume ? (
                      <ul className={s.assume}>
                        <li>Clicks added = impressions × (CTR at modelled position − CTR at current position).</li>
                        <li>Impressions are held at the last 28 days. A higher position usually brings more; the model ignores that, so it leans low.</li>
                        <li>The CTR curve is a generic assumption, not measured on this site. Points, linear between: <code>{CURVE.filter(([x]) => [1, 3, 5, 10, 20, 30].includes(x)).map(([x, y]) => `${x} → ${y}%`).join(" · ")}</code></li>
                        <li>Position bands are analyst assumptions per query, chosen for illustration. They are not predictions.</li>
                        <li>A query counts once even when two fixes affect it (legionella: orphan page and broken links).</li>
                        <li>Not modelled: Core Web Vitals and structured data (no position change assumed), and content gaps (pages not yet written).</li>
                        <li>Search engines decide rankings. Changes take weeks to be re-crawled and reflected, and other sites change too.</li>
                      </ul>
                    ) : (
                      <svg className={s.chart} viewBox="0 0 360 150" role="img" aria-label={`Assumed CTR by position curve with ${mrows.length} modelled queries moving from their current position into an assumed band.`}>
                        {[0, 1, 5, 10, 25].map((c) => (
                          <g key={c} className={s.axis}>
                            <line x1={34} x2={350} y1={Y(c)} y2={Y(c)} />
                            <text x={28} y={Y(c) + 3} textAnchor="end">
                              {c}%
                            </text>
                          </g>
                        ))}
                        {[1, 2, 3, 5, 10, 20, 30].map((x) => (
                          <text key={x} className={s.axisX} x={X(x)} y={142} textAnchor="middle">{x}</text>
                        ))}
                        <path className={s.curve} d={CURVE_D} />
                        {mrows.map(({ q }) => {
                          const n = QUERIES.indexOf(q) + 1;
                          return (
                            <g key={q.q}>
                              <path className={s.band} d={curvePath(q.band![0], q.band![1])} />
                              <line className={s.move} x1={X(q.pos)} y1={Y(ctr(q.pos))} x2={X(q.band![1])} y2={Y(ctr(q.band![1]))} />
                              <circle className={s.now} cx={X(q.pos)} cy={Y(ctr(q.pos))} r={3} />
                              <text className={s.qn} x={X(q.pos)} y={Y(ctr(q.pos)) - 7} textAnchor="middle">
                                Q{n}
                              </text>
                            </g>
                          );
                        })}
                        <text className={s.axisX} x={350} y={22} textAnchor="end">
                          assumed CTR by position · √ scales
                        </text>
                      </svg>
                    )}
                    <div className={s.scroll} tabIndex={0} role="region" aria-label="Striking-distance queries">
                      <table className={s.tbl}>
                        <thead><tr><th>Query</th><th className={s.num}>Pos.</th><th className={s.num}>Band</th><th className={s.num}>Impr.</th><th className={s.num}>+Clicks</th></tr></thead>
                        <tbody>
                          {mrows.length === 0 && (
                            <tr>
                              <td colSpan={5} className={s.muted}>
                                No modelled fix applied. Switch one on.
                              </td>
                            </tr>
                          )}
                          {mrows.map((r) => (
                            <tr key={r.q.q}>
                              <td>
                                <b className={s.qnum}>Q{QUERIES.indexOf(r.q) + 1}</b> {r.q.q}
                              </td>
                              <td className={s.num}>{r.q.pos.toFixed(1)}</td>
                              <td className={s.num}>
                                {r.q.band![0]}–{r.q.band![1]}
                              </td>
                              <td className={s.num}>{fmt(r.q.imp)}</td>
                              <td className={s.num}>
                                {r.lo}–{r.hi}
                              </td>
                            </tr>
                          ))}
                          <tr className={s.total}>
                            <td colSpan={4}>Illustrative range, per 28 days</td>
                            <td className={s.num}>
                              {lo}–{hi}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className={d.sr}>The view follows the current step; choose a tab, a URL on the map or an issue to look around. All data is fictional.</p>
    </DemoFrame>
  );
}
