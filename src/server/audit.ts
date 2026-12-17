import { allowedPrivateHosts, checkUrl, isBlockedAddress, isIP, resolveAll, safeFetch } from "./net/safeFetch";
import type { Db } from "./db";
import { id, json, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { emit } from "./events";
import { assertStaff } from "./crm";
import { deriveFindings } from "./audit-findings";
import type { AuditFinding, PassedCheck } from "./audit-findings";
import { SCAN_MAX_CHARS, linkRel, metaTag, scanHtml, tagsNamed, type ScannedPage } from "./html-scan";
import { sameSite } from "./net/site";

/**
 * Business audit — public digital presence only.
 *
 * What it does: reads robots.txt, then (if allowed) the homepage and the
 * sitemap: at most three requests, 10 seconds each, 2 MB each, with a
 * plain user agent. It observes markup, metadata, structured data, visible
 * conversion paths and publicly declared technology.
 *
 * What it never does: log in, submit forms, probe paths, scan ports, test
 * for vulnerabilities, follow more than three redirects, or fetch private,
 * loopback or link-local addresses (SSRF guard, re-checked on every hop).
 * Anything it can't see is listed as unknown, never guessed.
 */
export type Severity = "high" | "medium" | "low" | "info";
export type Area = "experience" | "search" | "technology" | "growth" | "accessibility" | "performance" | "operations";
export type Finding = { area: Area; severity: Severity; title: string; observation: string; evidence: string; implication: string; recommendation: string; confidence: "high" | "medium" };
export type AuditResult = {
  method: "public-v1";
  requestedUrl: string;
  finalUrl: string;
  fetchedAt: string;
  blocked?: string;
  http: { status: number; ms: number; bytes: number; https: boolean; headers: Record<string, string> };
  page: { title: string | null; description: string | null; canonical: string | null; lang: string | null; viewport: boolean; robotsMeta: string | null; h1: string[]; og: boolean; jsonLdTypes: string[]; images: number; imagesMissingAlt: number; forms: number; emailFields: number; phoneLinks: number; links: { internal: number; external: number }; scripts: number; stylesheets: number };
  robots: { found: boolean; disallowAll: boolean; sitemaps: string[] };
  sitemap: {
    found: boolean;
    url: string | null;
    /** <loc> entries in a <urlset>; null for an index. */
    urls: number | null;
    /** "index" for a <sitemapindex>, which lists sitemaps rather than pages. */
    kind?: "urlset" | "index" | null;
    /** Child sitemaps listed by an index. */
    sitemaps?: number | null;
    /** The HTTP status the sitemap read answered with, or null when it never answered. */
    status?: number | null;
    /** True when the address came from robots.txt. */
    declared?: boolean;
  };
  technology: { name: string; evidence: string }[];
  findings: Finding[];
  unknowns: string[];
  summary: string;
  /** Business Audit 2.0 (absent on audits stored before it): evidence-backed findings and passed checks. */
  analysis?: "audit-findings@2";
  detailed?: AuditFinding[];
  passed?: PassedCheck[];
};

const UA = "Mozilla/5.0 (compatible; PublicSiteAudit/1.0; read-only)";
const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT = 10_000;

/** Syntactic + DNS check used before queueing an audit. Connection-time checks happen in safeFetch. */
export async function assertPublicUrl(raw: string, privateHosts: string[] = allowedPrivateHosts()): Promise<URL> {
  const url = checkUrl(raw, privateHosts);
  if (privateHosts.includes(url.host)) return url;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) return url;
  const addrs = await resolveAll(host);
  if (!addrs.length) throw new Error("That domain does not resolve.");
  if (addrs.some(isBlockedAddress)) throw new Error("That address is not public.");
  return url;
}

/**
 * Limits for one audit. The defaults are the staff audit's; the public check
 * on /services/seo (src/server/seo-live-check.ts) passes tighter ones and
 * listens to each read as it finishes.
 */
export type AuditOptions = {
  timeoutMs?: number;
  maxBytes?: number;
  /** Stops every read still to come or in flight. */
  signal?: AbortSignal;
  /** Requests the whole audit may make, redirects included. */
  maxRequests?: number;
  /** host:port pairs allowed despite being private (see safeFetch); defaults to allowedPrivateHosts(). */
  privateHosts?: string[];
  /**
   * Read only the site itself: the homepage is "/" on the site's origin (after
   * robots.txt's redirects, when they stay on the same site), and a sitemap
   * declared in robots.txt is read only when it is on the same site.
   */
  sameSiteOnly?: boolean;
  /** Called after each of the three reads, in order, with what it found. */
  onRead?: (read: AuditRead) => void;
};
export type AuditRead =
  | { file: "robots"; ok: boolean; ms: number; status: number | null }
  | { file: "homepage"; ok: boolean; ms: number; status: number | null; bytes: number }
  | { file: "sitemap"; ok: boolean; ms: number; status: number | null; urls: number | null; kind: "urlset" | "index" | null; sitemaps: number | null };

/** One bounded, SSRF-guarded GET (see src/server/net/safeFetch.ts). */
async function get(url: URL, o: AuditOptions & { budget?: { left: number } } = {}): Promise<{ res: { status: number; ok: boolean; headers: Headers }; body: string; url: URL; ms: number }> {
  const r = await safeFetch(url, { timeoutMs: o.timeoutMs ?? TIMEOUT, maxBytes: o.maxBytes ?? MAX_BYTES, userAgent: UA, signal: o.signal, budget: o.budget, privateHosts: o.privateHosts });
  return { res: { status: r.status, ok: r.status >= 200 && r.status < 300, headers: new Headers(r.headers) }, body: r.body, url: r.url, ms: r.ms };
}

const metaContent = (doc: ScannedPage, key: string) => {
  const t = metaTag(doc, key);
  return t && "content" in t.attrs ? t.attrs.content : null;
};

const TECH: { name: string; test: RegExp }[] = [
  { name: "Next.js", test: /\/_next\/|__NEXT_DATA__/ },
  { name: "WordPress", test: /wp-content|wp-includes/ },
  { name: "Shopify", test: /cdn\.shopify\.com|Shopify\.theme/ },
  { name: "Squarespace", test: /squarespace\.com|static1\.squarespace/ },
  { name: "Wix", test: /wixstatic\.com|wix\.com/ },
  { name: "Webflow", test: /webflow\.(com|js|io)|data-wf-page/ },
  { name: "HubSpot", test: /js\.hs-scripts\.com|hs-analytics|hsforms/ },
  { name: "Google Tag Manager", test: /googletagmanager\.com\/gtm\.js/ },
  { name: "Google Analytics", test: /google-analytics\.com|gtag\/js/ },
  { name: "Meta Pixel", test: /connect\.facebook\.net\/[^"'\s<>]{0,200}fbevents/ },
  { name: "Intercom", test: /widget\.intercom\.io/ },
  { name: "Calendly", test: /calendly\.com/ },
  { name: "Stripe", test: /js\.stripe\.com/ },
  { name: "React", test: /react(-dom)?(\.production)?(\.min)?\.js|data-reactroot/ },
];

export function analyze(requestedUrl: string, finalUrl: string, fullHtml: string, http: AuditResult["http"], robots: AuditResult["robots"], sitemap: AuditResult["sitemap"]): AuditResult {
  // Everything below reads the scanned page or a bounded prefix, so the work is linear in SCAN_MAX_CHARS at most.
  const html = fullHtml.slice(0, SCAN_MAX_CHARS);
  const doc = scanHtml(html);
  const host = new URL(finalUrl).host;
  const title = doc.title?.text || null;
  const description = metaContent(doc, "description");
  const canonicalTag = linkRel(doc, "canonical");
  const h1 = doc.headings.filter((h) => h.level === 1).map((h) => h.text).filter(Boolean).slice(0, 5);
  const imgs = tagsNamed(doc, "img");
  const links = doc.anchors.map((a) => (a.tag.attrs.href ?? "").trim()).filter((l) => l && !l.startsWith("#"));
  let internal = 0;
  let external = 0;
  for (const l of links) {
    try {
      const u = new URL(l, finalUrl);
      if (!u.protocol.startsWith("http")) continue;
      if (sameSite(u.host, host)) internal++;
      else external++;
    } catch {}
  }
  const jsonLdTypes = doc.ldJson.flatMap((m) => {
    try {
      const v = JSON.parse(m.content);
      const arr = Array.isArray(v) ? v : v["@graph"] ?? [v];
      return arr.map((x: { "@type"?: string | string[] }) => [x["@type"]].flat()).flat().filter(Boolean) as string[];
    } catch {
      return [];
    }
  });
  const page: AuditResult["page"] = {
    title,
    description,
    canonical: canonicalTag ? (canonicalTag.attrs.href ?? null) : null,
    lang: doc.tags.find((t) => t.name === "html")?.attrs.lang?.trim() || null,
    viewport: metaTag(doc, "viewport") !== null,
    robotsMeta: metaContent(doc, "robots"),
    h1,
    og: Boolean(metaContent(doc, "og:title") || metaContent(doc, "og:image")),
    jsonLdTypes: [...new Set(jsonLdTypes)],
    images: imgs.length,
    // A bare or empty alt is valid: it marks a decorative image.
    imagesMissingAlt: imgs.filter((t) => !("alt" in t.attrs)).length,
    forms: tagsNamed(doc, "form").length,
    emailFields: tagsNamed(doc, "input").filter((t) => (t.attrs.type ?? "").trim().toLowerCase() === "email").length,
    phoneLinks: doc.tags.filter((t) => (t.attrs.href ?? "").trim().toLowerCase().startsWith("tel:")).length,
    links: { internal, external },
    scripts: tagsNamed(doc, "script").filter((t) => "src" in t.attrs).length,
    stylesheets: doc.tags.filter((t) => t.name === "link" && (t.attrs.rel ?? "").toLowerCase().split(/\s+/).includes("stylesheet")).length,
  };
  const generator = metaContent(doc, "generator");
  const technology = [
    ...TECH.filter((t) => t.test.test(html)).map((t) => ({ name: t.name, evidence: "Referenced in the page source" })),
    ...(generator ? [{ name: generator.split(/\s/)[0], evidence: `meta generator: ${generator}` }] : []),
    ...(http.headers["x-powered-by"] ? [{ name: http.headers["x-powered-by"], evidence: "X-Powered-By header" }] : []),
  ].filter((t, i, a) => a.findIndex((x) => x.name.toLowerCase() === t.name.toLowerCase()) === i);

  const F: Finding[] = [];
  const add = (f: Finding) => F.push(f);
  if (!http.https) add({ area: "technology", severity: "high", title: "Site served without HTTPS", observation: "The final address uses http.", evidence: finalUrl, implication: "Browsers mark the site not secure; forms expose what visitors type.", recommendation: "Serve every page over HTTPS and redirect http.", confidence: "high" });
  if (!title) add({ area: "search", severity: "high", title: "No page title", observation: "The homepage has no <title>.", evidence: "No <title> element found", implication: "Search results show an arbitrary label.", recommendation: "Write a specific title under 60 characters.", confidence: "high" });
  else if (title.length > 65) add({ area: "search", severity: "low", title: "Long page title", observation: `Title is ${title.length} characters.`, evidence: title, implication: "Likely truncated in search results.", recommendation: "Keep the title under about 60 characters.", confidence: "high" });
  if (!description) add({ area: "search", severity: "medium", title: "No meta description", observation: "No meta description on the homepage.", evidence: "meta[name=description] missing", implication: "Search engines write their own snippet.", recommendation: "Add a 110–160 character description that states the offer.", confidence: "high" });
  if (!page.canonical) add({ area: "search", severity: "low", title: "No canonical URL", observation: "No rel=canonical link.", evidence: "link[rel=canonical] missing", implication: "Duplicate URL variants can split signals.", recommendation: "Declare a canonical URL on every page.", confidence: "high" });
  if (page.robotsMeta && /noindex/i.test(page.robotsMeta)) add({ area: "search", severity: "high", title: "Homepage asks not to be indexed", observation: "meta robots contains noindex.", evidence: page.robotsMeta, implication: "The homepage will not appear in search.", recommendation: "Remove noindex unless intended.", confidence: "high" });
  if (robots.disallowAll) add({ area: "search", severity: "high", title: "robots.txt blocks all crawlers", observation: "Disallow: / for all user agents.", evidence: "robots.txt", implication: "Search engines are told not to crawl the site.", recommendation: "Allow crawling of public pages.", confidence: "high" });
  const unreadable = !sitemap.found && sitemap.status !== 404 && sitemap.status !== 410 && (sitemap.declared || sitemap.status != null);
  if (unreadable) add({ area: "search", severity: "low", title: "Sitemap could not be read", observation: `The sitemap${sitemap.declared ? " declared in robots.txt" : ""} ${sitemap.status == null ? "did not answer" : `answered ${sitemap.status}`} to this read.`, evidence: sitemap.url ?? "/sitemap.xml", implication: "Search engines may still read it; if they get the same answer, deeper pages are discovered more slowly.", recommendation: "Check in Search Console that the sitemap was fetched successfully.", confidence: "medium" });
  else if (!sitemap.found) add({ area: "search", severity: "low", title: "No sitemap found", observation: "No sitemap at /sitemap.xml or declared in robots.txt.", evidence: sitemap.url ?? "/sitemap.xml", implication: "Discovery of deeper pages is slower.", recommendation: "Publish an XML sitemap and reference it in robots.txt.", confidence: "medium" });
  if (h1.length === 0) add({ area: "search", severity: "medium", title: "No H1 heading", observation: "The homepage has no <h1>.", evidence: "No <h1> found", implication: "The page's main topic is unclear to search engines and screen readers.", recommendation: "Use one H1 that states what the business does.", confidence: "high" });
  if (h1.length > 1) add({ area: "search", severity: "low", title: "Several H1 headings", observation: `${h1.length} H1 headings.`, evidence: h1.join(" | ").slice(0, 200), implication: "A diluted main topic.", recommendation: "Keep one H1; use H2 for sections.", confidence: "high" });
  if (!page.jsonLdTypes.length) add({ area: "search", severity: "medium", title: "No structured data", observation: "No JSON-LD found.", evidence: "No application/ld+json scripts", implication: "Fewer rich results; less machine-readable context for search and AI answers.", recommendation: "Add Organization and, where relevant, LocalBusiness, Product or FAQ markup.", confidence: "high" });
  if (!page.og) add({ area: "growth", severity: "low", title: "No social preview metadata", observation: "No Open Graph title or image.", evidence: "og:title / og:image missing", implication: "Shared links render without a preview.", recommendation: "Add Open Graph and Twitter card tags.", confidence: "high" });
  if (!page.viewport) add({ area: "experience", severity: "high", title: "No mobile viewport", observation: "No meta viewport.", evidence: "meta[name=viewport] missing", implication: "Phones render a shrunken desktop page.", recommendation: "Add a responsive viewport and test on phones.", confidence: "high" });
  if (!page.lang) add({ area: "accessibility", severity: "medium", title: "Page language not declared", observation: "<html> has no lang attribute.", evidence: "html[lang] missing", implication: "Screen readers may mispronounce content.", recommendation: "Set lang on the html element.", confidence: "high" });
  if (page.imagesMissingAlt > 0) add({ area: "accessibility", severity: page.imagesMissingAlt > 5 ? "medium" : "low", title: "Images without alt text", observation: `${page.imagesMissingAlt} of ${page.images} images have no alt attribute.`, evidence: "img elements without alt", implication: "Images are invisible to screen readers and search.", recommendation: "Describe meaningful images; mark decorative ones alt=\"\".", confidence: "high" });
  if (page.forms === 0 && page.phoneLinks === 0 && !/calendly|book|schedule|contact|get started|request/i.test(doc.text.slice(0, 50_000))) add({ area: "growth", severity: "medium", title: "No visible conversion path on the homepage", observation: "No form, phone link or contact/booking call to action found.", evidence: "No <form>, tel: link or common CTA wording", implication: "Interested visitors have no obvious next step.", recommendation: "Give the homepage one clear primary action.", confidence: "medium" });
  if (http.ms > 1500) add({ area: "performance", severity: http.ms > 3000 ? "medium" : "low", title: "Slow server response", observation: `The homepage took ${(http.ms / 1000).toFixed(1)} s to download from our location.`, evidence: "Single request timing (lab, one sample)", implication: "Slow first byte delays everything else.", recommendation: "Check hosting, caching and a CDN. Confirm with field data.", confidence: "medium" });
  if (http.bytes > 1_000_000) add({ area: "performance", severity: "low", title: "Heavy HTML document", observation: `${Math.round(http.bytes / 1024)} KB of HTML.`, evidence: "Response size", implication: "Slower parsing, especially on phones.", recommendation: "Trim inline data and markup.", confidence: "high" });
  if (page.scripts > 25) add({ area: "performance", severity: "low", title: "Many script files", observation: `${page.scripts} external scripts.`, evidence: "script[src] count", implication: "More work on the main thread for every visit.", recommendation: "Audit third-party scripts and defer what isn't needed.", confidence: "medium" });
  if (!http.headers["strict-transport-security"] && http.https) add({ area: "technology", severity: "info", title: "No HSTS header", observation: "Strict-Transport-Security not sent.", evidence: "Response headers", implication: "Minor: first visits could be downgraded.", recommendation: "Send HSTS once HTTPS is stable everywhere.", confidence: "high" });

  const unknowns = [
    "Real-user performance (needs field data such as CrUX or analytics).",
    "Search rankings, traffic and conversions (need Search Console and analytics access).",
    "Pages other than the homepage (one page was read).",
    "Back-end systems, integrations and internal tools (not publicly observable).",
    "Operational processes and manual work (come from discovery, not the website).",
  ];
  const serious = F.filter((f) => f.severity === "high").length;
  const medium = F.filter((f) => f.severity === "medium").length;
  const summary = `Public read of ${finalUrl}: ${F.length} findings (${serious} high, ${medium} medium). ${technology.length ? `Publicly declared technology: ${technology.map((t) => t.name).join(", ")}.` : "No technology publicly declared."} One page, one sample; see unknowns.`;
  const fetchedAt = now();
  const v2 = deriveFindings({ html, scan: doc, finalUrl, fetchedAt, http, robots, sitemap });
  return { method: "public-v1", requestedUrl, finalUrl, fetchedAt, http, page, robots, sitemap, technology, findings: F, unknowns, summary, analysis: "audit-findings@2", detailed: v2.findings, passed: v2.passed };
}

/**
 * What a sitemap body is: a <urlset> lists pages, a <sitemapindex> lists
 * other sitemaps (WordPress SEO plugins serve one at /sitemap_index.xml).
 * Each pattern is a fixed-length match, so a read is one linear pass.
 */
export function readSitemap(body: string): Pick<AuditResult["sitemap"], "found" | "urls" | "kind" | "sitemaps"> {
  if (/<sitemapindex[\s>]/i.test(body)) return { found: true, kind: "index", urls: null, sitemaps: (body.match(/<sitemap[\s>]/gi) ?? []).length };
  if (/<urlset[\s>]/i.test(body)) return { found: true, kind: "urlset", urls: (body.match(/<loc[\s>]/gi) ?? []).length, sitemaps: null };
  return { found: false, kind: null, urls: null, sitemaps: null };
}

/** robots.txt is read for a few lines; this is more than any real one needs (crawlers stop at about 500 KB). */
const MAX_TEXT_FILE = 512 * 1024;

export async function auditWebsite(rawUrl: string, options: AuditOptions = {}): Promise<AuditResult> {
  const o = { ...options, budget: options.maxRequests ? { left: options.maxRequests } : undefined };
  let start = await assertPublicUrl(rawUrl, o.privateHosts);
  if (o.sameSiteOnly) start = new URL("/", start.origin);
  const origin = `${start.protocol}//${start.host}`;
  const robots: AuditResult["robots"] = { found: false, disallowAll: false, sitemaps: [] };
  const t0 = Date.now();
  let robotsStatus: number | null = null;
  try {
    const r = await get(new URL("/robots.txt", origin), o);
    robotsStatus = r.res.status;
    const body = r.body.slice(0, MAX_TEXT_FILE);
    if (r.res.ok && !/<html/i.test(body.slice(0, 200))) {
      robots.found = true;
      robots.sitemaps = [...body.matchAll(/^sitemap:[ \t]*(\S+)/gim)].map((m) => m[1]).slice(0, 5);
      const groups = body.split(/\n(?=user-agent:)/i);
      robots.disallowAll = groups.some((g) => /user-agent:[ \t]*\*/i.test(g) && /^disallow:[ \t]*\/[ \t]*\r?$/im.test(g));
    }
  } catch {}
  o.onRead?.({ file: "robots", ok: robots.found, ms: Date.now() - t0, status: robotsStatus });
  const base = { requestedUrl: rawUrl, finalUrl: start.toString(), http: { status: 0, ms: 0, bytes: 0, https: start.protocol === "https:", headers: {} }, robots };
  if (robots.disallowAll) {
    const empty = analyze(rawUrl, start.toString(), "", base.http, robots, { found: false, url: null, urls: null });
    return { ...empty, blocked: "robots.txt disallows crawling; the homepage was not fetched.", findings: empty.findings.filter((f) => f.title === "robots.txt blocks all crawlers"), summary: "robots.txt asks crawlers not to read this site, so the audit stopped there." };
  }
  const home = await get(start, o);
  o.onRead?.({ file: "homepage", ok: home.res.ok, ms: home.ms, status: home.res.status, bytes: Buffer.byteLength(home.body) });
  const headers: Record<string, string> = {};
  for (const k of ["server", "x-powered-by", "content-type", "cache-control", "strict-transport-security", "content-security-policy", "content-encoding", "x-robots-tag"]) {
    const v = home.res.headers.get(k);
    if (v) headers[k] = v.slice(0, 200);
  }
  const http = { status: home.res.status, ms: home.ms, bytes: Buffer.byteLength(home.body), https: home.url.protocol === "https:", headers };
  const declared = robots.sitemaps.find((u) => {
    if (!o.sameSiteOnly) return true;
    try {
      return sameSite(new URL(u).host, start.host);
    } catch {
      return false;
    }
  });
  const sitemap: AuditResult["sitemap"] = { found: false, url: declared ?? new URL("/sitemap.xml", origin).toString(), urls: null, kind: null, sitemaps: null, status: null, declared: Boolean(declared) };
  const t1 = Date.now();
  let sitemapStatus: number | null = null;
  try {
    const s = await get(new URL(sitemap.url!), o);
    sitemapStatus = s.res.status;
    sitemap.status = s.res.status;
    if (s.res.ok) Object.assign(sitemap, readSitemap(s.body));
  } catch {}
  o.onRead?.({ file: "sitemap", ok: sitemap.found, ms: Date.now() - t1, status: sitemapStatus, urls: sitemap.urls, kind: sitemap.kind ?? null, sitemaps: sitemap.sitemaps ?? null });
  if (!home.res.ok) throw new Error(`The homepage answered ${home.res.status}.`);
  return analyze(rawUrl, home.url.toString(), home.body, http, robots, sitemap);
}

/** Queue an audit for an opportunity. The event handler runs it. */
export async function requestAudit(db: Db, actor: Actor, oppId: string, url?: string) {
  if (actor.kind !== "system") assertStaff(actor, "audit.run");
  const o = await db.get<{ company_id: string; website: string | null }>("SELECT o.company_id, c.website FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.id = ?", [oppId]);
  if (!o) throw new Error("Opportunity not found.");
  const target = (url ?? o.website ?? "").trim();
  if (!target) throw new Error("No website on record to audit.");
  await assertPublicUrl(target);
  const auditId = id("aud");
  await db.tx(async (tx) => {
    await tx.run("INSERT INTO audits (id, opportunity_id, company_id, url, status, method, requested_by, requested_at) VALUES (?,?,?,?, 'queued', 'public-v1', ?, ?)", [auditId, oppId, o.company_id, target, actor.id, now()]);
    await record(tx, actor, { kind: "audit.requested", summary: `Public website audit queued for ${target}.`, opportunityId: oppId, companyId: o.company_id, entity: { kind: "audit", id: auditId } });
    await emit(tx, { type: "audit.requested", key: auditId, payload: { auditId }, correlationId: oppId, actorId: actor.id });
  });
  return auditId;
}

/** Event handler body: run a queued audit and store the result or the failure. */
export async function runQueuedAudit(db: Db, auditId: string) {
  const a = await db.get<{ id: string; url: string; status: string; opportunity_id: string; company_id: string }>("SELECT * FROM audits WHERE id = ?", [auditId]);
  if (!a || a.status === "completed" || a.status === "blocked") return "already finished";
  await db.run("UPDATE audits SET status = 'running' WHERE id = ?", [auditId]);
  try {
    const result = await auditWebsite(a.url);
    const status = result.blocked ? "blocked" : "completed";
    await db.tx(async (tx) => {
      await tx.run("UPDATE audits SET status = ?, completed_at = ?, summary = ?, result = ?, error = NULL WHERE id = ?", [status, now(), result.summary, JSON.stringify(result), auditId]);
      await record(tx, { kind: "system", id: null, name: "Audit engine" }, { kind: `audit.${status}`, summary: result.summary, opportunityId: a.opportunity_id, companyId: a.company_id, entity: { kind: "audit", id: auditId } });
      if (status === "completed") await emit(tx, { type: "audit.completed", key: auditId, payload: { auditId, opportunityId: a.opportunity_id }, correlationId: a.opportunity_id });
    });
    return result.summary;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await db.run("UPDATE audits SET status = 'failed', completed_at = ?, error = ? WHERE id = ?", [now(), msg.slice(0, 500), auditId]);
    await record(db, { kind: "system", id: null, name: "Audit engine" }, { kind: "audit.failed", summary: `Audit of ${a.url} failed: ${msg}`, opportunityId: a.opportunity_id, companyId: a.company_id });
    // A failed fetch is a result, not a retryable crash.
    return `failed: ${msg}`;
  }
}

export async function getAudit(db: Db, actor: Actor, auditId: string) {
  assertStaff(actor, "crm.read");
  const a = await db.get<{ id: string; opportunity_id: string; url: string; status: string; summary: string | null; result: string | null; error: string | null; requested_at: string; completed_at: string | null }>("SELECT * FROM audits WHERE id = ?", [auditId]);
  return a ? { ...a, result: json<AuditResult | null>(a.result, null) } : null;
}
