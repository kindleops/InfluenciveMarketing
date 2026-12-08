import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { Db } from "./db";
import { id, json, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { emit } from "./events";
import { assertStaff } from "./crm";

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
  sitemap: { found: boolean; url: string | null; urls: number | null };
  technology: { name: string; evidence: string }[];
  findings: Finding[];
  unknowns: string[];
  summary: string;
};

const UA = "Mozilla/5.0 (compatible; PublicSiteAudit/1.0; read-only)";
const MAX_BYTES = 2 * 1024 * 1024;
const TIMEOUT = 10_000;

function privateAddress(ip: string) {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("ff") || v.startsWith("::ffff:127.") || v.startsWith("::ffff:10.") || v.startsWith("::ffff:192.168.");
}

/** Hosts allowed despite resolving privately: tests and local development only. */
const allowedPrivate = () => (process.env.NODE_ENV === "production" && !process.env.AUDIT_TEST_MODE ? [] : (process.env.AUDIT_ALLOW_PRIVATE_HOSTS ?? "").split(",").map((s) => s.trim()).filter(Boolean));

export async function assertPublicUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new Error("That is not a valid web address.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Only http and https addresses can be audited.");
  if (url.username || url.password) throw new Error("Addresses with credentials are not audited.");
  if (url.port && !["80", "443", ""].includes(url.port) && !allowedPrivate().includes(url.host)) throw new Error("Only standard web ports are audited.");
  if (allowedPrivate().includes(url.host)) return url;
  const addrs = isIP(url.hostname) ? [{ address: url.hostname }] : await lookup(url.hostname, { all: true }).catch(() => []);
  if (!addrs.length) throw new Error("That domain does not resolve.");
  if (addrs.some((a) => privateAddress(a.address))) throw new Error("That address is not public.");
  return url;
}

async function get(url: URL, hops = 0): Promise<{ res: Response; body: string; url: URL; ms: number }> {
  await assertPublicUrl(url.toString());
  const started = Date.now();
  const res = await fetch(url, { redirect: "manual", headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml,text/plain,application/xml;q=0.9" }, signal: AbortSignal.timeout(TIMEOUT) });
  if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
    if (hops >= 3) throw new Error("Too many redirects.");
    return get(new URL(res.headers.get("location")!, url), hops + 1);
  }
  const reader = res.body?.getReader();
  let bytes = 0;
  const chunks: Uint8Array[] = [];
  if (reader) {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
  }
  return { res, body: Buffer.concat(chunks).toString("utf8"), url, ms: Date.now() - started };
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1] ?? null;
const metaContent = (html: string, key: string) => {
  const tag = html.match(new RegExp(`<meta[^>]+(?:name|property)\\s*=\\s*["']${key}["'][^>]*>`, "i"))?.[0];
  return tag ? attr(tag, "content") : null;
};
const textOf = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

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
  { name: "Meta Pixel", test: /connect\.facebook\.net\/[^"']*fbevents/ },
  { name: "Intercom", test: /widget\.intercom\.io/ },
  { name: "Calendly", test: /calendly\.com/ },
  { name: "Stripe", test: /js\.stripe\.com/ },
  { name: "React", test: /react(-dom)?(\.production)?(\.min)?\.js|data-reactroot/ },
];

export function analyze(requestedUrl: string, finalUrl: string, html: string, http: AuditResult["http"], robots: AuditResult["robots"], sitemap: AuditResult["sitemap"]): AuditResult {
  const head = html.slice(0, 200_000);
  const host = new URL(finalUrl).host;
  const title = textOf(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "") || null;
  const description = metaContent(head, "description");
  const canonicalTag = head.match(/<link[^>]+rel\s*=\s*["']canonical["'][^>]*>/i)?.[0];
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => textOf(m[1])).filter(Boolean).slice(0, 5);
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const links = [...html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#]+)["']/gi)].map((m) => m[1]);
  let internal = 0;
  let external = 0;
  for (const l of links) {
    try {
      const u = new URL(l, finalUrl);
      if (u.protocol.startsWith("http")) u.host === host ? internal++ : external++;
    } catch {}
  }
  const jsonLdTypes = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].flatMap((m) => {
    try {
      const v = JSON.parse(m[1]);
      const arr = Array.isArray(v) ? v : v["@graph"] ?? [v];
      return arr.map((x: { "@type"?: string | string[] }) => [x["@type"]].flat()).flat().filter(Boolean) as string[];
    } catch {
      return [];
    }
  });
  const page: AuditResult["page"] = {
    title,
    description,
    canonical: canonicalTag ? attr(canonicalTag, "href") : null,
    lang: head.match(/<html[^>]*\blang\s*=\s*["']([^"']+)["']/i)?.[1] ?? null,
    viewport: /<meta[^>]+name\s*=\s*["']viewport["']/i.test(head),
    robotsMeta: metaContent(head, "robots"),
    h1,
    og: Boolean(metaContent(head, "og:title") || metaContent(head, "og:image")),
    jsonLdTypes: [...new Set(jsonLdTypes)],
    images: imgs.length,
    imagesMissingAlt: imgs.filter((t) => !/\balt\s*=/i.test(t)).length,
    forms: (html.match(/<form\b/gi) ?? []).length,
    emailFields: (html.match(/<input[^>]+type\s*=\s*["']email["']/gi) ?? []).length,
    phoneLinks: (html.match(/href\s*=\s*["']tel:/gi) ?? []).length,
    links: { internal, external },
    scripts: (html.match(/<script\b[^>]*\bsrc\s*=/gi) ?? []).length,
    stylesheets: (html.match(/<link[^>]+rel\s*=\s*["']stylesheet["']/gi) ?? []).length,
  };
  const generator = metaContent(head, "generator");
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
  if (!sitemap.found) add({ area: "search", severity: "low", title: "No sitemap found", observation: "No sitemap at /sitemap.xml or declared in robots.txt.", evidence: sitemap.url ?? "/sitemap.xml", implication: "Discovery of deeper pages is slower.", recommendation: "Publish an XML sitemap and reference it in robots.txt.", confidence: "medium" });
  if (h1.length === 0) add({ area: "search", severity: "medium", title: "No H1 heading", observation: "The homepage has no <h1>.", evidence: "No <h1> found", implication: "The page's main topic is unclear to search engines and screen readers.", recommendation: "Use one H1 that states what the business does.", confidence: "high" });
  if (h1.length > 1) add({ area: "search", severity: "low", title: "Several H1 headings", observation: `${h1.length} H1 headings.`, evidence: h1.join(" | ").slice(0, 200), implication: "A diluted main topic.", recommendation: "Keep one H1; use H2 for sections.", confidence: "high" });
  if (!page.jsonLdTypes.length) add({ area: "search", severity: "medium", title: "No structured data", observation: "No JSON-LD found.", evidence: "No application/ld+json scripts", implication: "Fewer rich results; less machine-readable context for search and AI answers.", recommendation: "Add Organization and, where relevant, LocalBusiness, Product or FAQ markup.", confidence: "high" });
  if (!page.og) add({ area: "growth", severity: "low", title: "No social preview metadata", observation: "No Open Graph title or image.", evidence: "og:title / og:image missing", implication: "Shared links render without a preview.", recommendation: "Add Open Graph and Twitter card tags.", confidence: "high" });
  if (!page.viewport) add({ area: "experience", severity: "high", title: "No mobile viewport", observation: "No meta viewport.", evidence: "meta[name=viewport] missing", implication: "Phones render a shrunken desktop page.", recommendation: "Add a responsive viewport and test on phones.", confidence: "high" });
  if (!page.lang) add({ area: "accessibility", severity: "medium", title: "Page language not declared", observation: "<html> has no lang attribute.", evidence: "html[lang] missing", implication: "Screen readers may mispronounce content.", recommendation: "Set lang on the html element.", confidence: "high" });
  if (page.imagesMissingAlt > 0) add({ area: "accessibility", severity: page.imagesMissingAlt > 5 ? "medium" : "low", title: "Images without alt text", observation: `${page.imagesMissingAlt} of ${page.images} images have no alt attribute.`, evidence: "img elements without alt", implication: "Images are invisible to screen readers and search.", recommendation: "Describe meaningful images; mark decorative ones alt=\"\".", confidence: "high" });
  if (page.forms === 0 && page.phoneLinks === 0 && !/calendly|book|schedule|contact|get started|request/i.test(textOf(html).slice(0, 50_000))) add({ area: "growth", severity: "medium", title: "No visible conversion path on the homepage", observation: "No form, phone link or contact/booking call to action found.", evidence: "No <form>, tel: link or common CTA wording", implication: "Interested visitors have no obvious next step.", recommendation: "Give the homepage one clear primary action.", confidence: "medium" });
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
  return { method: "public-v1", requestedUrl, finalUrl, fetchedAt: now(), http, page, robots, sitemap, technology, findings: F, unknowns, summary };
}

export async function auditWebsite(rawUrl: string): Promise<AuditResult> {
  const start = await assertPublicUrl(rawUrl);
  const origin = `${start.protocol}//${start.host}`;
  const robots: AuditResult["robots"] = { found: false, disallowAll: false, sitemaps: [] };
  try {
    const r = await get(new URL("/robots.txt", origin));
    if (r.res.ok && !/<html/i.test(r.body.slice(0, 200))) {
      robots.found = true;
      robots.sitemaps = [...r.body.matchAll(/^sitemap:\s*(\S+)/gim)].map((m) => m[1]).slice(0, 5);
      const groups = r.body.split(/\n(?=user-agent:)/i);
      robots.disallowAll = groups.some((g) => /user-agent:\s*\*/i.test(g) && /^disallow:\s*\/\s*$/im.test(g));
    }
  } catch {}
  const base = { requestedUrl: rawUrl, finalUrl: start.toString(), http: { status: 0, ms: 0, bytes: 0, https: start.protocol === "https:", headers: {} }, robots };
  if (robots.disallowAll) {
    const empty = analyze(rawUrl, start.toString(), "", base.http, robots, { found: false, url: null, urls: null });
    return { ...empty, blocked: "robots.txt disallows crawling; the homepage was not fetched.", findings: empty.findings.filter((f) => f.title === "robots.txt blocks all crawlers"), summary: "robots.txt asks crawlers not to read this site, so the audit stopped there." };
  }
  const home = await get(start);
  const headers: Record<string, string> = {};
  for (const k of ["server", "x-powered-by", "content-type", "cache-control", "strict-transport-security", "content-security-policy", "content-encoding"]) {
    const v = home.res.headers.get(k);
    if (v) headers[k] = v.slice(0, 200);
  }
  const http = { status: home.res.status, ms: home.ms, bytes: Buffer.byteLength(home.body), https: home.url.protocol === "https:", headers };
  const sitemap: AuditResult["sitemap"] = { found: false, url: robots.sitemaps[0] ?? new URL("/sitemap.xml", origin).toString(), urls: null };
  try {
    const s = await get(new URL(sitemap.url!));
    if (s.res.ok && /<(urlset|sitemapindex)/i.test(s.body)) {
      sitemap.found = true;
      sitemap.urls = (s.body.match(/<loc>/gi) ?? []).length;
    }
  } catch {}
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
