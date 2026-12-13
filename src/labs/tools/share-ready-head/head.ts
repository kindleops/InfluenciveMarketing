/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Share-ready head: the model, length guidance, JSON-LD builder, validation
 * and the two outputs (an HTML <head> block and a Next.js metadata object
 * with its JSON-LD script). No dependencies.
 *
 * Validation sources (read 13 Dec 2026):
 *   - schema.org types: https://schema.org/Organization, /Product, /Article,
 *     /SoftwareApplication, /BreadcrumbList, /FAQPage
 *   - Google Search Central structured data documentation (required and
 *     recommended properties for Google features):
 *     https://developers.google.com/search/docs/appearance/structured-data/
 *     organization, product-snippet, article, software-app, breadcrumb.
 *     Google's FAQ rich result is no longer shown (deprecated 7 May 2026;
 *     documentation removed): https://developers.google.com/search/updates
 *   - Open Graph protocol: https://ogp.me/
 * Whether a page gets a rich result is decided by the search engine; this
 * file only checks the properties its documentation lists.
 */

export type HeadState = Record<string, string | boolean>;

export const LIMITS = {
  title: { min: 30, max: 60 },
  description: { min: 70, max: 160 },
  ogTitle: { min: 30, max: 70 },
  ogDescription: { min: 55, max: 200 },
};

export type Length = { count: number; verdict: "empty" | "short" | "within" | "long"; text: string };

/** Character count (by code point) against guidance ranges. Guidance, not a rule. */
export function lengthGuide(value: string, min: number, max: number): Length {
  const count = [...value].length;
  if (count === 0) return { count, verdict: "empty", text: "empty" };
  if (count < min) return { count, verdict: "short", text: `${count} characters: shorter than the ${min} to ${max} guidance` };
  if (count > max) return { count, verdict: "long", text: `${count} characters: longer than the ${min} to ${max} guidance, so some displays may cut it` };
  return { count, verdict: "within", text: `${count} characters: within the ${min} to ${max} guidance` };
}

/* ---------------- Validation ---------------- */

export type Level = "error" | "required" | "recommended";
export type Issue = { type: string; field: string; level: Level; message: string; doc: string };

export const DOCS = {
  organization: "https://developers.google.com/search/docs/appearance/structured-data/organization",
  product: "https://developers.google.com/search/docs/appearance/structured-data/product-snippet",
  article: "https://developers.google.com/search/docs/appearance/structured-data/article",
  software: "https://developers.google.com/search/docs/appearance/structured-data/software-app",
  breadcrumb: "https://developers.google.com/search/docs/appearance/structured-data/breadcrumb",
  faq: "https://schema.org/FAQPage",
  faqChange: "https://developers.google.com/search/updates",
  ogp: "https://ogp.me/",
};

const str = (s: HeadState, k: string) => String(s[k] ?? "").trim();
const isUrl = (v: string) => /^https?:\/\/[^\s/$.?#][^\s]*$/i.test(v);
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/.test(v);
const isPrice = (v: string) => /^\d+(\.\d{1,2})?$/.test(v);
const isCurrency = (v: string) => /^[A-Z]{3}$/.test(v);
const isRating = (v: string) => /^\d+(\.\d+)?$/.test(v) && Number(v) >= 1 && Number(v) <= 5;
const isCount = (v: string) => /^\d+$/.test(v) && Number(v) > 0;

export const AVAILABILITY = ["InStock", "OutOfStock", "PreOrder", "BackOrder", "Discontinued", "LimitedAvailability", "SoldOut", "OnlineOnly", "InStoreOnly"] as const;
export const APP_CATEGORIES = [
  "BusinessApplication",
  "DesignApplication",
  "DeveloperApplication",
  "EducationalApplication",
  "FinanceApplication",
  "LifestyleApplication",
  "ShoppingApplication",
  "UtilitiesApplication",
  "ReferenceApplication",
  "HealthApplication",
  "TravelApplication",
  "GameApplication",
] as const;

export function validate(s: HeadState): Issue[] {
  const out: Issue[] = [];
  const add = (type: string, field: string, level: Level, message: string, doc: string) => out.push({ type, field, level, message, doc });
  const url = (type: string, field: string, label: string, doc: string, need: Level | null) => {
    const v = str(s, field);
    if (!v) {
      if (need) add(type, field, need, `${label} is ${need === "required" ? "required" : "recommended"}.`, doc);
    } else if (!isUrl(v)) add(type, field, "error", `${label} must be an absolute URL starting with https:// or http://.`, doc);
  };

  // Page and Open Graph
  if (!str(s, "title")) add("Page", "title", "error", "The page needs a title.", DOCS.ogp);
  url("Page", "url", "Canonical URL", DOCS.ogp, "required");
  url("Open Graph", "img", "og:image", DOCS.ogp, "required");
  if (str(s, "img") && !str(s, "imgAlt")) add("Open Graph", "imgAlt", "recommended", "Describe the image (og:image:alt) for people who cannot see it.", DOCS.ogp);

  if (s.jOrg) {
    const d = DOCS.organization;
    if (!str(s, "orgName")) add("Organization", "orgName", "recommended", "name is recommended.", d);
    url("Organization", "orgUrl", "url", d, "recommended");
    url("Organization", "orgLogo", "logo", d, "recommended");
    if (!str(s, "orgDesc")) add("Organization", "orgDesc", "recommended", "description is recommended.", d);
    const same = str(s, "orgSameAs");
    if (same && same.split(/\s*,\s*/).some((u) => u && !isUrl(u))) add("Organization", "orgSameAs", "error", "Each sameAs entry must be an absolute URL, separated by commas.", d);
    const email = str(s, "orgEmail");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) add("Organization", "orgEmail", "error", "email does not look like an email address.", d);
  }

  if (s.jProd) {
    const d = DOCS.product;
    if (!str(s, "pName")) add("Product", "pName", "required", "name is required.", d);
    const price = str(s, "pPrice");
    const rating = str(s, "pRating");
    const count = str(s, "pCount");
    if (!price && !rating) add("Product", "pPrice", "required", "Product snippets need one of offers, review or aggregateRating. Add a price.", d);
    if (price && !isPrice(price)) add("Product", "pPrice", "error", "offers.price must be a number such as 38.00, without a currency sign.", d);
    if (price && !isCurrency(str(s, "pCurrency"))) add("Product", "pCurrency", "recommended", "offers.priceCurrency should be a three-letter ISO 4217 code such as GBP.", d);
    if (rating || count) {
      if (!isRating(rating)) add("Product", "pRating", "error", "aggregateRating.ratingValue must be a number from 1 to 5.", d);
      if (!isCount(count)) add("Product", "pCount", "error", "aggregateRating.ratingCount must be a whole number above 0.", d);
    }
    url("Product", "pImage", "image", d, null);
  }

  if (s.jArt) {
    const d = DOCS.article;
    if (!str(s, "aHead")) add("Article", "aHead", "recommended", "headline is recommended.", d);
    if (!str(s, "aAuthor")) add("Article", "aAuthor", "recommended", "author.name is recommended.", d);
    url("Article", "aAuthorUrl", "author.url", d, "recommended");
    for (const [k, label] of [
      ["aPub", "datePublished"],
      ["aMod", "dateModified"],
    ] as const) {
      const v = str(s, k);
      if (!v) add("Article", k, "recommended", `${label} is recommended, in ISO 8601 (2026-12-01 or 2026-12-01T09:00:00+00:00).`, d);
      else if (!isDate(v)) add("Article", k, "error", `${label} must be an ISO 8601 date, such as 2026-12-01.`, d);
    }
    url("Article", "aImage", "image", d, "recommended");
  }

  if (s.jApp) {
    const d = DOCS.software;
    if (!str(s, "sName")) add("SoftwareApplication", "sName", "required", "name is required.", d);
    const price = str(s, "sPrice");
    if (!price) add("SoftwareApplication", "sPrice", "required", "offers.price is required; use 0 for a free app.", d);
    else if (!isPrice(price)) add("SoftwareApplication", "sPrice", "error", "offers.price must be a number, 0 for a free app.", d);
    if (price && Number(price) > 0 && !isCurrency(str(s, "sCurrency"))) add("SoftwareApplication", "sCurrency", "recommended", "With a price above 0, add priceCurrency (ISO 4217).", d);
    const rating = str(s, "sRating");
    const count = str(s, "sCount");
    if (!rating && !count) add("SoftwareApplication", "sRating", "required", "Google needs aggregateRating or review for this rich result. Only use ratings from real, visible reviews.", d);
    else {
      if (!isRating(rating)) add("SoftwareApplication", "sRating", "error", "aggregateRating.ratingValue must be a number from 1 to 5.", d);
      if (!isCount(count)) add("SoftwareApplication", "sCount", "error", "aggregateRating.ratingCount must be a whole number above 0.", d);
    }
    if (!str(s, "sCat")) add("SoftwareApplication", "sCat", "recommended", "applicationCategory is recommended.", d);
    if (!str(s, "sOs")) add("SoftwareApplication", "sOs", "recommended", "operatingSystem is recommended.", d);
  }

  if (s.jCrumb) {
    const d = DOCS.breadcrumb;
    const items = crumbs(s);
    if (items.length < 2) add("BreadcrumbList", "c1n", "required", "itemListElement needs at least two items to describe a trail.", d);
    items.forEach((c, i) => {
      const last = i === items.length - 1;
      if (!c.url && !last) add("BreadcrumbList", `c${c.n}u`, "required", `Item ${i + 1}: item (URL) is required except on the last item.`, d);
      if (c.url && !isUrl(c.url)) add("BreadcrumbList", `c${c.n}u`, "error", `Item ${i + 1}: item must be an absolute URL.`, d);
    });
  }

  if (s.jFaq) {
    const qs = faqs(s);
    if (!qs.length) add("FAQPage", "q1", "required", "mainEntity needs at least one Question with an acceptedAnswer.", DOCS.faq);
    for (let i = 1; i <= 3; i++) {
      const q = str(s, `q${i}`);
      const a = str(s, `a${i}`);
      if (q && !a) add("FAQPage", `a${i}`, "required", `Question ${i} needs acceptedAnswer.text.`, DOCS.faq);
      if (a && !q) add("FAQPage", `q${i}`, "required", `Answer ${i} needs its Question name.`, DOCS.faq);
    }
  }
  return out;
}

/* ---------------- JSON-LD ---------------- */

function crumbs(s: HeadState) {
  const list: { n: number; name: string; url: string }[] = [];
  for (let n = 1; n <= 4; n++) {
    const name = str(s, `c${n}n`);
    if (name) list.push({ n, name, url: str(s, `c${n}u`) });
  }
  return list;
}

function faqs(s: HeadState) {
  const list: { q: string; a: string }[] = [];
  for (let i = 1; i <= 3; i++) {
    const q = str(s, `q${i}`);
    const a = str(s, `a${i}`);
    if (q && a) list.push({ q, a });
  }
  return list;
}

const clean = <T extends Record<string, unknown>>(o: T): T => {
  const r: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) {
    if (v === "" || v === undefined || v === null) continue;
    if (Array.isArray(v) && !v.length) continue;
    r[k] = v;
  }
  return r as T;
};

const priceValue = (v: string) => (isPrice(v) ? Number(v) : v);

/** The JSON-LD graph for the enabled types. */
export function jsonLd(s: HeadState): Record<string, unknown> | null {
  const graph: Record<string, unknown>[] = [];
  const orgId = str(s, "orgUrl") ? `${str(s, "orgUrl").replace(/\/?$/, "/")}#organization` : "";
  if (s.jOrg) {
    graph.push(
      clean({
        "@type": "Organization",
        "@id": orgId,
        name: str(s, "orgName"),
        url: str(s, "orgUrl"),
        logo: str(s, "orgLogo"),
        description: str(s, "orgDesc"),
        email: str(s, "orgEmail"),
        sameAs: str(s, "orgSameAs")
          .split(/\s*,\s*/)
          .filter(Boolean),
      }),
    );
  }
  if (s.jProd) {
    const rating = str(s, "pRating");
    graph.push(
      clean({
        "@type": "Product",
        name: str(s, "pName"),
        description: str(s, "pDesc"),
        image: str(s, "pImage"),
        sku: str(s, "pSku"),
        brand: str(s, "pBrand") ? { "@type": "Brand", name: str(s, "pBrand") } : undefined,
        offers: str(s, "pPrice")
          ? clean({
              "@type": "Offer",
              price: priceValue(str(s, "pPrice")),
              priceCurrency: str(s, "pCurrency"),
              availability: str(s, "pAvail") ? `https://schema.org/${str(s, "pAvail")}` : "",
              url: str(s, "url"),
            })
          : undefined,
        aggregateRating: rating ? { "@type": "AggregateRating", ratingValue: Number(rating), ratingCount: Number(str(s, "pCount")) } : undefined,
      }),
    );
  }
  if (s.jArt) {
    graph.push(
      clean({
        "@type": "Article",
        headline: str(s, "aHead"),
        image: str(s, "aImage") ? [str(s, "aImage")] : [],
        datePublished: str(s, "aPub"),
        dateModified: str(s, "aMod"),
        author: str(s, "aAuthor") ? [clean({ "@type": "Person", name: str(s, "aAuthor"), url: str(s, "aAuthorUrl") })] : [],
        publisher: orgId && s.jOrg ? { "@id": orgId } : undefined,
      }),
    );
  }
  if (s.jApp) {
    const rating = str(s, "sRating");
    graph.push(
      clean({
        "@type": "SoftwareApplication",
        name: str(s, "sName"),
        applicationCategory: str(s, "sCat"),
        operatingSystem: str(s, "sOs"),
        offers: str(s, "sPrice") ? clean({ "@type": "Offer", price: priceValue(str(s, "sPrice")), priceCurrency: str(s, "sCurrency") }) : undefined,
        aggregateRating: rating ? { "@type": "AggregateRating", ratingValue: Number(rating), ratingCount: Number(str(s, "sCount")) } : undefined,
      }),
    );
  }
  if (s.jCrumb) {
    const items = crumbs(s);
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: items.map((c, i) => clean({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    });
  }
  if (s.jFaq) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs(s).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  if (!graph.length) return null;
  return { "@context": "https://schema.org", "@graph": graph };
}

/* ---------------- Outputs ---------------- */

const attr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const text = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ldString = (o: unknown, indent = 2) => JSON.stringify(o, null, indent).replace(/</g, "\\u003c");

export function resolved(s: HeadState) {
  return {
    title: str(s, "title"),
    description: str(s, "desc"),
    url: str(s, "url"),
    site: str(s, "site"),
    locale: str(s, "locale"),
    ogType: str(s, "ogType") || "website",
    ogTitle: str(s, "ogTitle") || str(s, "title"),
    ogDescription: str(s, "ogDesc") || str(s, "desc"),
    image: str(s, "img"),
    imageAlt: str(s, "imgAlt"),
    twitter: Boolean(s.tw),
    noindex: str(s, "robots") === "noindex",
  };
}

export function htmlHead(s: HeadState): string {
  const r = resolved(s);
  const L: string[] = [`<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<title>${text(r.title)}</title>`];
  if (r.description) L.push(`<meta name="description" content="${attr(r.description)}">`);
  if (r.url) L.push(`<link rel="canonical" href="${attr(r.url)}">`);
  if (r.noindex) L.push(`<meta name="robots" content="noindex">`);
  L.push(``, `<!-- Open Graph: https://ogp.me/ -->`, `<meta property="og:type" content="${attr(r.ogType)}">`);
  if (r.url) L.push(`<meta property="og:url" content="${attr(r.url)}">`);
  L.push(`<meta property="og:title" content="${attr(r.ogTitle)}">`);
  if (r.ogDescription) L.push(`<meta property="og:description" content="${attr(r.ogDescription)}">`);
  if (r.site) L.push(`<meta property="og:site_name" content="${attr(r.site)}">`);
  if (r.locale) L.push(`<meta property="og:locale" content="${attr(r.locale)}">`);
  if (r.image) {
    L.push(`<meta property="og:image" content="${attr(r.image)}">`, `<meta property="og:image:type" content="image/png">`, `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`);
    if (r.imageAlt) L.push(`<meta property="og:image:alt" content="${attr(r.imageAlt)}">`);
  }
  if (r.twitter) L.push(``, `<!-- Large-image link cards in apps that read the twitter:card tag -->`, `<meta name="twitter:card" content="summary_large_image">`);
  const ld = jsonLd(s);
  if (ld) L.push(``, `<script type="application/ld+json">`, ldString(ld), `</script>`);
  return L.join("\n") + "\n";
}

const q = (v: string) => JSON.stringify(v);

export function nextMetadata(s: HeadState): string {
  const r = resolved(s);
  const ld = jsonLd(s);
  const L: string[] = [`import type { Metadata } from "next";`, ``, `export const metadata: Metadata = {`, `  title: ${q(r.title)},`];
  if (r.description) L.push(`  description: ${q(r.description)},`);
  if (r.url) L.push(`  alternates: { canonical: ${q(r.url)} },`);
  if (r.noindex) L.push(`  robots: { index: false },`);
  L.push(`  openGraph: {`, `    type: ${q(r.ogType)},`);
  if (r.url) L.push(`    url: ${q(r.url)},`);
  L.push(`    title: ${q(r.ogTitle)},`);
  if (r.ogDescription) L.push(`    description: ${q(r.ogDescription)},`);
  if (r.site) L.push(`    siteName: ${q(r.site)},`);
  if (r.locale) L.push(`    locale: ${q(r.locale)},`);
  if (r.image) L.push(`    images: [{ url: ${q(r.image)}, width: 1200, height: 630${r.imageAlt ? `, alt: ${q(r.imageAlt)}` : ""} }],`);
  L.push(`  },`);
  if (r.twitter) L.push(`  twitter: { card: "summary_large_image" },`);
  L.push(`};`);
  if (ld) {
    L.push(
      ``,
      `const jsonLd = ${JSON.stringify(ld, null, 2)};`,
      ``,
      `export default function Page() {`,
      `  return (`,
      `    <>`,
      `      <script`,
      `        type="application/ld+json"`,
      `        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\\\u003c") }}`,
      `      />`,
      `      {/* page content */}`,
      `    </>`,
      `  );`,
      `}`,
    );
  }
  return L.join("\n") + "\n";
}

export function jsonLdFile(s: HeadState): string {
  const ld = jsonLd(s);
  return ld ? JSON.stringify(ld, null, 2) + "\n" : "{}\n";
}
