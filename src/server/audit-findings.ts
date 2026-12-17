/**
 * Business Audit 2.0 — evidence-backed findings from the three pages the
 * public audit already reads (robots.txt, the homepage, the sitemap). No
 * extra requests.
 *
 * Every finding carries the exact evidence (a snippet of the markup and a
 * selector-style locator), the URL it was observed on and when, a severity,
 * the business impact, one concrete action, a confidence, whether a person
 * must verify it before relying on it, and whether it is a fact (directly
 * observed) or an estimate (inferred from one sample or a heuristic).
 *
 * A check that finds nothing produces a "passed" line with its evidence, not
 * a generic recommendation. Anything the audit cannot see stays out.
 */
import { hasRole, linkRel, metaTag, scanHtml, tagsNamed, type ScannedPage } from "./html-scan";
import { registrableDomain, sameSite } from "./net/site";
import type { AuditResult } from "./audit";

export type FindingCategory = "metadata" | "mobile" | "navigation" | "conversion" | "accessibility" | "indexability" | "structured_data" | "technology" | "security" | "performance";
export type AuditFinding = {
  id: string;
  category: FindingCategory;
  title: string;
  severity: "high" | "medium" | "low" | "info";
  evidence: { snippet: string; selector: string };
  sourceUrl: string;
  observedAt: string;
  impact: string;
  action: string;
  confidence: "high" | "medium" | "low";
  verificationRequired: boolean;
  basis: "fact" | "estimate";
};
export type PassedCheck = { category: FindingCategory; check: string; evidence: string; sourceUrl: string };

export const CATEGORY_LABEL: Record<FindingCategory, string> = {
  metadata: "Metadata",
  mobile: "Mobile",
  navigation: "Navigation",
  conversion: "Conversion paths",
  accessibility: "Accessibility signals",
  indexability: "Sitemap and indexability",
  structured_data: "Structured data",
  technology: "Public technology",
  security: "Transport security",
  performance: "Performance (one sample)",
};

export type FindingsInput = {
  html: string;
  /** The page as scanned (src/server/html-scan.ts); scanned here when absent. */
  scan?: ScannedPage;
  finalUrl: string;
  fetchedAt: string;
  http: { status: number; ms: number; bytes: number; https: boolean; headers: Record<string, string> };
  robots: { found: boolean; disallowAll: boolean; sitemaps: string[] };
  sitemap: AuditResult["sitemap"];
};

const clip = (s: string, n = 220) => {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
const meta = (p: ScannedPage, key: string) => metaTag(p, key)?.raw ?? null;
const attrOf = (p: ScannedPage, key: string, name: string) => metaTag(p, key)?.attrs[name] ?? null;

const CTA = /\b(contact|book|schedule|get started|request|quote|demo|talk to|call us|sign up|start|buy|shop|enquire|inquire|apply)\b/i;

export function deriveFindings(i: FindingsInput): { findings: AuditFinding[]; passed: PassedCheck[] } {
  const F: AuditFinding[] = [];
  const P: PassedCheck[] = [];
  const html = i.html;
  const doc = i.scan ?? scanHtml(html);
  const page = i.finalUrl;
  let origin = page;
  try {
    origin = new URL(page).origin;
  } catch {}
  const robotsUrl = `${origin}/robots.txt`;
  const at = i.fetchedAt;
  const add = (f: Omit<AuditFinding, "observedAt" | "sourceUrl"> & { sourceUrl?: string }) => F.push({ sourceUrl: page, observedAt: at, ...f });
  const pass = (category: FindingCategory, check: string, evidence: string, sourceUrl = page) => P.push({ category, check, evidence: clip(evidence, 160), sourceUrl });
  const haveHtml = html.trim().length > 0;

  /* ---- Indexability: robots, meta robots, header, canonical, sitemap ---- */
  if (i.robots.disallowAll)
    add({ id: "index.robots-disallow-all", category: "indexability", title: "robots.txt blocks all crawlers", severity: "high", evidence: { snippet: "User-agent: *\nDisallow: /", selector: "robots.txt › group for User-agent: *" }, sourceUrl: robotsUrl, impact: "Search engines are asked not to crawl any page, so the site cannot earn search traffic.", action: "Remove the site-wide Disallow for public pages; keep disallows only for private paths.", confidence: "high", verificationRequired: false, basis: "fact" });
  else if (i.robots.found) pass("indexability", "robots.txt allows crawling", "No site-wide Disallow for User-agent: *", robotsUrl);
  else add({ id: "index.robots-missing", category: "indexability", title: "No robots.txt", severity: "info", evidence: { snippet: "No robots.txt was returned (missing, not 200, or HTML).", selector: "/robots.txt" }, sourceUrl: robotsUrl, impact: "Crawlers fall back to defaults and no sitemap location is declared.", action: "Publish a robots.txt that allows public pages and declares the sitemap.", confidence: "medium", verificationRequired: true, basis: "fact" });

  if (haveHtml) {
    const robotsTag = meta(doc, "robots");
    const robotsVal = attrOf(doc, "robots", "content");
    if (robotsVal && /noindex/i.test(robotsVal))
      add({ id: "index.meta-noindex", category: "indexability", title: "Homepage asks not to be indexed", severity: "high", evidence: { snippet: clip(robotsTag!), selector: 'head › meta[name="robots"]' }, impact: "The homepage will be removed from or kept out of search results.", action: "Remove noindex from the homepage unless hiding it is intended.", confidence: "high", verificationRequired: false, basis: "fact" });
    else pass("indexability", "Homepage is indexable", robotsTag ? clip(robotsTag) : 'No meta[name="robots"] restriction');
  }
  const xRobots = i.http.headers["x-robots-tag"];
  if (xRobots && /noindex/i.test(xRobots))
    add({ id: "index.header-noindex", category: "indexability", title: "X-Robots-Tag header blocks indexing", severity: "high", evidence: { snippet: `X-Robots-Tag: ${clip(xRobots, 120)}`, selector: "HTTP response header" }, impact: "Search engines drop the page regardless of the markup.", action: "Remove noindex from the X-Robots-Tag header for public pages.", confidence: "high", verificationRequired: false, basis: "fact" });

  if (haveHtml) {
    const canonLink = linkRel(doc, "canonical");
    const canonTag = canonLink?.raw;
    if (!canonTag)
      add({ id: "index.canonical-missing", category: "indexability", title: "No canonical URL declared", severity: "low", evidence: { snippet: 'No <link rel="canonical"> in <head>.', selector: 'head › link[rel="canonical"]' }, impact: "URL variants (tracking parameters, trailing slashes, http/https) can split ranking signals.", action: "Declare a canonical URL on every page, pointing to its preferred address.", confidence: "high", verificationRequired: false, basis: "fact" });
    else {
      const href = canonLink!.attrs.href || null;
      let canonHost: string | null = null;
      try {
        canonHost = href ? new URL(href, page).host : null;
      } catch {}
      const pageHost = (() => {
        try {
          return new URL(page).host;
        } catch {
          return null;
        }
      })();
      if (canonHost && pageHost && canonHost.replace(/^www\./, "") !== pageHost.replace(/^www\./, ""))
        add({ id: "index.canonical-other-host", category: "indexability", title: "Canonical points to a different domain", severity: "medium", evidence: { snippet: clip(canonTag), selector: 'head › link[rel="canonical"]' }, impact: "Search engines are told another domain is the original, so this one may not rank.", action: "Confirm the canonical domain is intended; otherwise point it at this site.", confidence: "high", verificationRequired: true, basis: "fact" });
      else pass("indexability", "Canonical URL declared", clip(canonTag));
    }
  }

  const sm = i.sitemap;
  const smUrl = sm.url ?? "/sitemap.xml";
  if (sm.found && sm.kind === "index") {
    if (!sm.sitemaps)
      add({ id: "index.sitemap-empty", category: "indexability", title: "Sitemap index lists no sitemaps", severity: "medium", evidence: { snippet: "<sitemapindex> found with no <sitemap> entries", selector: "sitemapindex › sitemap" }, sourceUrl: smUrl, impact: "The index gives search engines nothing to follow.", action: "Generate the index from the site's real sitemaps.", confidence: "high", verificationRequired: false, basis: "fact" });
    else pass("indexability", "XML sitemap index found", `Index of ${sm.sitemaps} sitemap${sm.sitemaps === 1 ? "" : "s"}`, smUrl);
  } else if (sm.found) {
    if (!sm.urls)
      add({ id: "index.sitemap-empty", category: "indexability", title: "Sitemap lists no URLs", severity: "medium", evidence: { snippet: "<urlset> found with 0 <loc> entries", selector: "urlset › loc" }, sourceUrl: smUrl, impact: "The sitemap gives search engines nothing to discover.", action: "Generate the sitemap from the site's real pages.", confidence: "high", verificationRequired: false, basis: "fact" });
    else pass("indexability", "XML sitemap found", `${sm.urls} <loc> entries`, smUrl);
  }
  if (sm.found) {
    if (i.robots.found && !i.robots.sitemaps.length)
      add({ id: "index.sitemap-undeclared", category: "indexability", title: "Sitemap not declared in robots.txt", severity: "info", evidence: { snippet: "robots.txt has no Sitemap: line", selector: "robots.txt › Sitemap" }, sourceUrl: robotsUrl, impact: "Crawlers that do not guess /sitemap.xml will not find it.", action: `Add "Sitemap: ${i.sitemap.url}" to robots.txt.`, confidence: "high", verificationRequired: false, basis: "fact" });
  } else if (!i.robots.disallowAll && sm.declared && (sm.status === 404 || sm.status === 410)) {
    add({ id: "index.sitemap-declared-missing", category: "indexability", title: "Declared sitemap not found", severity: "low", evidence: { snippet: `${smUrl} answered ${sm.status} (declared in robots.txt)`, selector: "robots.txt › Sitemap" }, sourceUrl: smUrl, impact: "Crawlers follow the Sitemap line to nothing, so deeper pages are discovered more slowly.", action: "Publish the sitemap at that address, or correct the Sitemap line in robots.txt.", confidence: "high", verificationRequired: false, basis: "fact" });
  } else if (!i.robots.disallowAll && (sm.declared || (sm.status != null && sm.status !== 404 && sm.status !== 410))) {
    // There is a sitemap (robots.txt says so, or the server answered other than "not found"); this read just could not use it.
    const answered = sm.status == null ? "did not answer" : sm.status >= 200 && sm.status < 300 ? `answered ${sm.status}, but not with an XML sitemap` : `answered ${sm.status}`;
    add({ id: "index.sitemap-unreadable", category: "indexability", title: sm.declared ? "Declared sitemap could not be read" : "Sitemap could not be read", severity: "info", evidence: { snippet: `${smUrl} ${answered}${sm.declared ? " (declared in robots.txt)" : ""}`, selector: smUrl }, sourceUrl: smUrl, impact: "Servers often refuse automated readers like this one, so search engines may still read it; if they get the same answer, deeper pages are discovered more slowly.", action: "Check in Search Console that the sitemap was fetched successfully.", confidence: "medium", verificationRequired: true, basis: "fact" });
  } else if (!i.robots.disallowAll)
    add({ id: "index.sitemap-missing", category: "indexability", title: "No XML sitemap found", severity: "low", evidence: { snippet: `Nothing usable at ${i.sitemap.url ?? "/sitemap.xml"}${i.robots.sitemaps.length ? "" : "; none declared in robots.txt"}`, selector: i.sitemap.url ?? "/sitemap.xml" }, sourceUrl: i.sitemap.url ?? page, impact: "Deeper pages are discovered more slowly.", action: "Publish an XML sitemap and reference it in robots.txt.", confidence: "medium", verificationRequired: true, basis: "fact" });

  if (!haveHtml) return { findings: F, passed: P };

  /* ---- Metadata ---- */
  const titleTag = doc.title;
  const title = titleTag?.text ?? "";
  if (!title) add({ id: "meta.title-missing", category: "metadata", title: "No page title", severity: "high", evidence: { snippet: titleTag ? clip(titleTag.raw) : "No <title> element in <head>.", selector: "head › title" }, impact: "Search results and browser tabs show an arbitrary label instead of what the business does.", action: "Write a specific title of about 50–60 characters naming the offer and the brand.", confidence: "high", verificationRequired: false, basis: "fact" });
  else if (title.length > 65) add({ id: "meta.title-long", category: "metadata", title: "Page title is likely truncated", severity: "low", evidence: { snippet: clip(titleTag!.raw), selector: "head › title" }, impact: `At ${title.length} characters the end is usually cut off in search results.`, action: "Shorten the title to about 60 characters, leading with the offer.", confidence: "medium", verificationRequired: false, basis: "estimate" });
  else if (title.length < 15) add({ id: "meta.title-short", category: "metadata", title: "Page title says very little", severity: "low", evidence: { snippet: clip(titleTag!.raw), selector: "head › title" }, impact: "A short title gives searchers no reason to choose this result.", action: "Add what the business offers and for whom to the title.", confidence: "medium", verificationRequired: true, basis: "estimate" });
  else pass("metadata", "Page title present", clip(titleTag!.raw));

  const descTag = meta(doc, "description");
  const desc = descTag ? (attrOf(doc, "description", "content") ?? "") : "";
  if (!desc) add({ id: "meta.description-missing", category: "metadata", title: "No meta description", severity: "medium", evidence: { snippet: descTag ? clip(descTag) : 'No <meta name="description"> in <head>.', selector: 'head › meta[name="description"]' }, impact: "Search engines write their own snippet, often from unrelated page text.", action: "Write a 110–160 character description stating the offer and the next step.", confidence: "high", verificationRequired: false, basis: "fact" });
  else if (desc.length > 170 || desc.length < 50) add({ id: "meta.description-length", category: "metadata", title: desc.length > 170 ? "Meta description is likely truncated" : "Meta description is very short", severity: "low", evidence: { snippet: clip(descTag!), selector: 'head › meta[name="description"]' }, impact: `At ${desc.length} characters it is ${desc.length > 170 ? "cut off" : "unlikely to be used as written"} in results.`, action: "Rewrite to about 110–160 characters.", confidence: "medium", verificationRequired: false, basis: "estimate" });
  else pass("metadata", "Meta description present", clip(descTag!));

  const ogTitle = meta(doc, "og:title");
  const ogImage = meta(doc, "og:image");
  if (!ogTitle || !ogImage) add({ id: "meta.og-incomplete", category: "metadata", title: "Social preview metadata incomplete", severity: "low", evidence: { snippet: [ogTitle ? clip(ogTitle, 100) : "og:title missing", ogImage ? clip(ogImage, 100) : "og:image missing"].join(" · "), selector: 'head › meta[property^="og:"]' }, impact: "Links shared in messages and social posts render without a proper title or image.", action: `Add ${[!ogTitle && "og:title", !ogImage && "og:image"].filter(Boolean).join(" and ")} (and a Twitter card) to the homepage.`, confidence: "high", verificationRequired: false, basis: "fact" });
  else pass("metadata", "Open Graph title and image present", clip(ogImage, 120));

  /* ---- Mobile ---- */
  const vp = meta(doc, "viewport");
  if (!vp) add({ id: "mobile.viewport-missing", category: "mobile", title: "No mobile viewport", severity: "high", evidence: { snippet: 'No <meta name="viewport"> in <head>.', selector: 'head › meta[name="viewport"]' }, impact: "Phones render a shrunken desktop page; most visitors pinch and zoom or leave.", action: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> and test key pages on a phone.', confidence: "high", verificationRequired: false, basis: "fact" });
  else {
    const c = attrOf(doc, "viewport", "content") ?? "";
    if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(c)) add({ id: "mobile.zoom-disabled", category: "accessibility", title: "Zoom is disabled on phones", severity: "medium", evidence: { snippet: clip(vp), selector: 'head › meta[name="viewport"]' }, impact: "Visitors with low vision cannot enlarge text (WCAG 1.4.4).", action: "Remove user-scalable=no and maximum-scale=1 from the viewport.", confidence: "high", verificationRequired: false, basis: "fact" });
    else pass("mobile", "Responsive viewport declared", clip(vp));
  }

  /* ---- Navigation ---- */
  const links = doc.anchors;
  let host = "";
  try {
    host = new URL(page).host;
  } catch {}
  // Links to sibling subdomains (shop.example.com from www.example.com) are the same site.
  const internal = links.filter((a) => {
    const href = (a.tag.attrs.href ?? "").trim();
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return false;
    try {
      const u = new URL(href, page);
      return /^https?:$/.test(u.protocol) && sameSite(u.host, host);
    } catch {
      return false;
    }
  });
  const siteName = /^\[|^\d+(\.\d+){3}(:\d+)?$/.test(host) ? host : registrableDomain(host);
  const navTag = doc.tags.find((t) => t.name === "nav") ?? null;
  const hasNav = hasRole(doc, "nav", "navigation");
  if (internal.length === 0) add({ id: "nav.no-internal-links", category: "navigation", title: "No links to other pages", severity: "medium", evidence: { snippet: `${links.length} <a> elements, none to another page on ${siteName}`, selector: "a[href]" }, impact: "Visitors and crawlers cannot reach the rest of the site from the homepage (or links are built in script only).", action: "Render primary navigation as real <a href> links in the HTML.", confidence: "medium", verificationRequired: true, basis: "fact" });
  else pass("navigation", "Internal links present", `${internal.length} links to pages on ${siteName}`);
  if (!hasNav) add({ id: "nav.no-landmark", category: "navigation", title: "No navigation landmark", severity: "low", evidence: { snippet: "No <nav> element or role=\"navigation\" found.", selector: "nav, [role=navigation]" }, impact: "Screen-reader users cannot jump to the menu; the site's structure is less clear to machines.", action: "Wrap the main menu in a <nav> element.", confidence: "high", verificationRequired: false, basis: "fact" });
  else pass("navigation", "Navigation landmark present", (navTag?.raw ?? 'role="navigation"').slice(0, 120));

  /* ---- Conversion paths ---- */
  const forms = tagsNamed(doc, "form");
  const hrefIs = (a: { tag: { attrs: Record<string, string> } }, scheme: string) => (a.tag.attrs.href ?? "").trim().toLowerCase().startsWith(scheme);
  const tel = links.filter((a) => hrefIs(a, "tel:"));
  const mail = links.filter((a) => hrefIs(a, "mailto:"));
  const ctas = [...links, ...doc.buttons].filter((x) => x.text && x.text.length < 60 && CTA.test(x.text));
  if (!forms.length && !tel.length && !mail.length && !ctas.length)
    add({ id: "conv.none", category: "conversion", title: "No visible next step on the homepage", severity: "medium", evidence: { snippet: "No <form>, tel: or mailto: link, and no link or button worded as contact, book, request, quote, demo or start.", selector: "form, a[href^=tel], a[href^=mailto], a, button" }, impact: "Interested visitors have no obvious way to act, so demand leaks away.", action: "Give the homepage one clear primary action above the fold (book, request a quote, contact).", confidence: "medium", verificationRequired: true, basis: "estimate" });
  else pass("conversion", "Conversion paths found", [forms.length && `${forms.length} form(s)`, ctas.length && `CTA: "${clip(ctas[0].text, 40)}"`, tel.length && `${tel.length} phone link(s)`, mail.length && `${mail.length} email link(s)`].filter(Boolean).join(" · "));
  if (i.http.https) {
    const insecure = forms.find((f) => (f.attrs.action ?? "").trim().toLowerCase().startsWith("http://"));
    if (insecure) add({ id: "conv.form-insecure", category: "security", title: "A form submits over plain HTTP", severity: "high", evidence: { snippet: clip(insecure.raw), selector: 'form[action^="http:"]' }, impact: "What visitors type is sent unencrypted, and browsers warn them.", action: "Point the form action at an https:// address.", confidence: "high", verificationRequired: false, basis: "fact" });
  }

  /* ---- Accessibility signals ---- */
  const htmlEl = doc.tags.find((t) => t.name === "html");
  const htmlTag = htmlEl?.raw ?? "";
  const lang = htmlEl?.attrs.lang?.trim() || null;
  if (!lang) add({ id: "a11y.lang-missing", category: "accessibility", title: "Page language not declared", severity: "medium", evidence: { snippet: htmlTag ? clip(htmlTag) : "No <html> tag found.", selector: "html[lang]" }, impact: "Screen readers may read the page with the wrong pronunciation (WCAG 3.1.1).", action: 'Add lang (for example lang="en") to the <html> element.', confidence: "high", verificationRequired: false, basis: "fact" });
  else pass("accessibility", "Page language declared", `lang="${lang}"`);

  // A bare or empty alt is valid: it marks a decorative image.
  const imgs = tagsNamed(doc, "img");
  const noAlt = imgs.filter((t) => !("alt" in t.attrs));
  if (noAlt.length) add({ id: "a11y.img-alt", category: "accessibility", title: "Images without alt text", severity: noAlt.length > 5 ? "medium" : "low", evidence: { snippet: `${noAlt.length} of ${imgs.length}; first: ${clip(noAlt[0].raw, 160)}`, selector: "img:not([alt])" }, impact: "These images are invisible to screen-reader users and give search engines no context (WCAG 1.1.1).", action: 'Describe meaningful images in alt; mark decorative ones alt="".', confidence: "high", verificationRequired: false, basis: "fact" });
  else if (imgs.length) pass("accessibility", "Every image has an alt attribute", `${imgs.length} images`);

  const headings = doc.headings.map((h) => ({ level: h.level, text: clip(h.text, 60) }));
  const h1s = headings.filter((h) => h.level === 1);
  if (!h1s.length) add({ id: "a11y.h1-missing", category: "accessibility", title: "No H1 heading", severity: "medium", evidence: { snippet: headings.length ? `Headings: ${headings.slice(0, 5).map((h) => `h${h.level} "${h.text}"`).join(", ")}` : "No headings found.", selector: "h1" }, impact: "The page's main topic is unclear to screen readers and search engines.", action: "Use one H1 that states what the business does.", confidence: "high", verificationRequired: false, basis: "fact" });
  else if (h1s.length > 1) add({ id: "a11y.h1-multiple", category: "accessibility", title: "Several H1 headings", severity: "low", evidence: { snippet: h1s.slice(0, 4).map((h) => `"${h.text}"`).join(" | "), selector: "h1" }, impact: "The main topic is diluted for assistive technology and search.", action: "Keep one H1; use H2 for sections.", confidence: "high", verificationRequired: false, basis: "fact" });
  else pass("accessibility", "One H1 heading", `"${h1s[0].text}"`);
  const skip = headings.findIndex((h, n) => n > 0 && h.level > headings[n - 1].level + 1);
  if (skip > 0) add({ id: "a11y.heading-skip", category: "accessibility", title: "Heading levels skip", severity: "low", evidence: { snippet: `h${headings[skip - 1].level} "${headings[skip - 1].text}" → h${headings[skip].level} "${headings[skip].text}"`, selector: `h${headings[skip].level}` }, impact: "Screen-reader users navigating by heading lose the outline.", action: `Use h${headings[skip - 1].level + 1} for this section, or restyle instead of changing the level.`, confidence: "high", verificationRequired: false, basis: "fact" });

  const inputs = doc.inputs.filter((x) => !["hidden", "submit", "button", "reset", "image"].includes((x.tag.attrs.type ?? "").trim().toLowerCase()));
  const labelFor = new Set(tagsNamed(doc, "label").map((t) => t.attrs.for).filter(Boolean));
  const unlabeled = inputs.filter((x) => {
    const a = x.tag.attrs;
    if ("aria-label" in a || "aria-labelledby" in a || "title" in a) return false;
    if (a.id && labelFor.has(a.id)) return false;
    return !x.inLabel;
  });
  if (unlabeled.length) add({ id: "a11y.input-labels", category: "accessibility", title: "Form fields without a label", severity: "medium", evidence: { snippet: `${unlabeled.length} of ${inputs.length}; first: ${clip(unlabeled[0].tag.raw, 160)}`, selector: "input, select, textarea (no label, aria-label or aria-labelledby)" }, impact: "Screen-reader users cannot tell what to enter, which loses enquiries (WCAG 1.3.1, 4.1.2).", action: "Give every field a visible <label for> (or aria-label where a visible label is impossible).", confidence: "medium", verificationRequired: true, basis: "estimate" });
  else if (inputs.length) pass("accessibility", "Form fields have labels", `${inputs.length} field(s)`);

  const emptyLinks = links.filter((a) => !a.text && !("aria-label" in a.tag.attrs) && !("aria-labelledby" in a.tag.attrs) && !("title" in a.tag.attrs) && !a.ariaInside && !a.imgAlt);
  if (emptyLinks.length) add({ id: "a11y.empty-links", category: "accessibility", title: "Links with no accessible name", severity: "low", evidence: { snippet: `${emptyLinks.length}; first: ${clip(emptyLinks[0].raw, 160)}`, selector: "a (no text, aria-label or img alt)" }, impact: 'Screen readers announce these as "link" with no destination.', action: "Add visible text or an aria-label to icon-only links.", confidence: "medium", verificationRequired: true, basis: "fact" });

  if (!hasRole(doc, "main", "main")) add({ id: "a11y.no-main", category: "accessibility", title: "No main landmark", severity: "low", evidence: { snippet: 'No <main> element or role="main" found.', selector: "main, [role=main]" }, impact: "Keyboard and screen-reader users cannot skip straight to the content.", action: "Wrap the page's primary content in <main>.", confidence: "high", verificationRequired: false, basis: "fact" });

  /* ---- Structured data ---- */
  const ldScripts = doc.ldJson;
  const types: string[] = [];
  let broken = 0;
  for (const m of ldScripts) {
    try {
      const v = JSON.parse(m.content);
      const arr = Array.isArray(v) ? v : (v["@graph"] ?? [v]);
      for (const x of arr) for (const t of [x?.["@type"]].flat()) if (typeof t === "string") types.push(t);
    } catch {
      broken++;
    }
  }
  if (broken) add({ id: "schema.invalid-json", category: "structured_data", title: "Structured data that does not parse", severity: "medium", evidence: { snippet: `${broken} of ${ldScripts.length} JSON-LD block(s) are not valid JSON; first: ${clip(ldScripts[0]?.raw ?? "", 140)}`, selector: 'script[type="application/ld+json"]' }, impact: "Search engines ignore broken blocks entirely.", action: "Fix the JSON syntax and validate the markup in a structured-data testing tool.", confidence: "high", verificationRequired: false, basis: "fact" });
  if (!ldScripts.length) add({ id: "schema.none", category: "structured_data", title: "No structured data", severity: "medium", evidence: { snippet: 'No <script type="application/ld+json"> blocks.', selector: 'script[type="application/ld+json"]' }, impact: "Search engines and AI answer engines get less machine-readable context about the business; no rich results.", action: "Add Organization markup (name, logo, URL, contact) and, where it applies, LocalBusiness, Product or Service.", confidence: "high", verificationRequired: false, basis: "fact" });
  else if (types.length) {
    pass("structured_data", "JSON-LD types found", [...new Set(types)].join(", "));
    if (!types.some((t) => /^(Organization|LocalBusiness|Corporation|ProfessionalService|Store|Restaurant)$/.test(t) || /Business$/.test(t)))
      add({ id: "schema.no-organization", category: "structured_data", title: "No Organization markup", severity: "info", evidence: { snippet: `Types present: ${[...new Set(types)].join(", ")}`, selector: 'script[type="application/ld+json"] › @type' }, impact: "The business's identity (name, logo, contact) is not declared to search engines.", action: "Add an Organization (or LocalBusiness) block alongside the existing markup.", confidence: "high", verificationRequired: false, basis: "fact" });
  }

  /* ---- Public technology ---- */
  const genTag = meta(doc, "generator");
  if (genTag) add({ id: "tech.generator", category: "technology", title: "Platform declared in a generator tag", severity: "info", evidence: { snippet: clip(genTag), selector: 'head › meta[name="generator"]' }, impact: "Names the platform (often with its version) publicly; useful for planning, and sometimes for attackers looking for outdated versions.", action: "Confirm the platform and version are current; remove the version from the tag if the platform allows.", confidence: "high", verificationRequired: true, basis: "fact" });
  const scriptHosts = new Map<string, number>();
  for (const t of tagsNamed(doc, "script")) {
    if (!t.attrs.src?.trim()) continue;
    try {
      const h = new URL(t.attrs.src.trim(), page).host;
      if (h && h !== host) scriptHosts.set(h, (scriptHosts.get(h) ?? 0) + 1);
    } catch {}
  }
  if (scriptHosts.size) add({ id: "tech.third-party-scripts", category: "technology", title: `${scriptHosts.size} third-party script host${scriptHosts.size === 1 ? "" : "s"}`, severity: scriptHosts.size > 8 ? "low" : "info", evidence: { snippet: [...scriptHosts.entries()].slice(0, 8).map(([h, n]) => `${h}${n > 1 ? ` ×${n}` : ""}`).join(", "), selector: "script[src] (other hosts)" }, impact: "Each host adds download and main-thread work and receives visitor data; inventory them for performance and privacy notices.", action: "List each host's purpose and owner; remove any no longer used.", confidence: "high", verificationRequired: true, basis: "fact" });
  const powered = i.http.headers["x-powered-by"];
  if (powered) add({ id: "tech.x-powered-by", category: "technology", title: "Server technology disclosed in headers", severity: "info", evidence: { snippet: `X-Powered-By: ${clip(powered, 80)}`, selector: "HTTP response header" }, impact: "Reveals server software publicly; harmless alone, but unnecessary.", action: "Remove the X-Powered-By header.", confidence: "high", verificationRequired: false, basis: "fact" });

  /* ---- Transport security ---- */
  if (!i.http.https) add({ id: "sec.no-https", category: "security", title: "Site served without HTTPS", severity: "high", evidence: { snippet: page, selector: "final URL scheme" }, impact: "Browsers label the site not secure, and anything visitors type travels unencrypted.", action: "Serve every page over HTTPS and redirect http to https.", confidence: "high", verificationRequired: false, basis: "fact" });
  else {
    pass("security", "Served over HTTPS", page);
    const mixed = doc.tags.find((t) => ["script", "img", "link", "iframe"].includes(t.name) && [t.attrs.src, t.attrs.href].some((v) => (v ?? "").trim().toLowerCase().startsWith("http://") && v!.trim().length > 7))?.raw;
    if (mixed) add({ id: "sec.mixed-content", category: "security", title: "Insecure resources on a secure page", severity: "medium", evidence: { snippet: clip(mixed, 180), selector: '[src^="http:"], [href^="http:"]' }, impact: "Browsers block or warn about http resources on https pages, breaking parts of the page.", action: "Load every resource over https.", confidence: "high", verificationRequired: false, basis: "fact" });
    if (!i.http.headers["strict-transport-security"]) add({ id: "sec.no-hsts", category: "security", title: "No HSTS header", severity: "info", evidence: { snippet: "Strict-Transport-Security not sent", selector: "HTTP response header" }, impact: "First visits can be downgraded to http on hostile networks.", action: "Send Strict-Transport-Security once HTTPS works on every subdomain.", confidence: "high", verificationRequired: false, basis: "fact" });
  }

  /* ---- Performance (one lab sample) ---- */
  if (i.http.ms > 1500) add({ id: "perf.slow-response", category: "performance", title: "Slow homepage response", severity: i.http.ms > 3000 ? "medium" : "low", evidence: { snippet: `${(i.http.ms / 1000).toFixed(1)} s to download the HTML (one request)`, selector: "GET homepage" }, impact: "A slow first response delays everything a visitor sees.", action: "Check hosting, caching and CDN configuration; confirm with field data before acting.", confidence: "low", verificationRequired: true, basis: "estimate" });
  if (i.http.bytes > 1_000_000) add({ id: "perf.heavy-html", category: "performance", title: "Heavy HTML document", severity: "low", evidence: { snippet: `${Math.round(i.http.bytes / 1024)} KB of HTML`, selector: "homepage response body" }, impact: "Slower to download and parse, especially on phones.", action: "Move inline data and repeated markup out of the HTML.", confidence: "high", verificationRequired: false, basis: "fact" });

  const order = { high: 0, medium: 1, low: 2, info: 3 } as const;
  F.sort((a, b) => order[a.severity] - order[b.severity]);
  return { findings: F, passed: P };
}
