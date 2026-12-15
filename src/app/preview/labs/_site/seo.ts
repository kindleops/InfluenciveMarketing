/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The Labs SEO helper (F-18D §9). Every Labs page takes its metadata,
 * structured data, internal links and sitemap entry from here, so they cannot
 * disagree. Inputs: the generated catalogue, the curated collections, the
 * search copy (src/content/labs/seo.ts), the Fenholm site's route table, the
 * site's services register and the git dates in lastmod.generated.json.
 *
 * Paths. Labs routes live under LABS_ROUTE_BASE today and move to
 * LABS_PUBLIC_BASE on a release decision (doc 23 P7). Canonical URLs,
 * Open Graph URLs, breadcrumbs, structured data and the sitemap proposal are
 * computed for the public path already, so the move changes one constant.
 * While routes are under /preview every page says noindex, nofollow, so
 * nothing reaches an index from a preview deployment (doc 22 §9: a courtesy
 * signal on top of the build exclusion, which is the real protection).
 *
 * Structured data, where it is honest (doc 22 §7): BreadcrumbList on every
 * page; SoftwareSourceCode for components; WebApplication for tools and
 * playgrounds; CreativeWork for the fictional kits and the example website;
 * CollectionPage with an ItemList for indexes and collections; WebPage for
 * the rest. Never ratings, reviews, offers or prices. No HowTo: no Labs page
 * is a set of task steps (tutorials explain a technique), and doc 22 §7 rules
 * it out. codeRepository is omitted until a public repository exists (D5).
 */

import type { Metadata, MetadataRoute } from "next";
import catalog from "@/content/labs/catalog.generated.json";
import lastmodFile from "@/content/labs/lastmod.generated.json";
import { COLLECTIONS } from "@/content/labs/collections";
import { LABS_SEO, LABS_SERVICE } from "@/content/labs/seo";
import { brand } from "@/config/brand";
import { labsFile } from "@/labs/static-path";
import { breadcrumbLd, collectionLd, organization } from "@/seo/jsonld";
import { serviceBySlug } from "@/seo/registry";
import { abs, pageMetadata, SITE } from "@/seo/site";
import { related as relatedEntries } from "./discovery/catalog";
import posterWide from "./home/poster-wide.webp";

/* ---------- paths ---------- */

/** Where Labs routes are served today. */
export const LABS_ROUTE_BASE = "/preview/labs";
/** Where they will be served after the release decision (doc 23 P7). */
export const LABS_PUBLIC_BASE = "/labs";
/** True while Labs routes are a local preview: every page is noindex. */
export const UNDER_PREVIEW = LABS_ROUTE_BASE.startsWith("/preview/");

/** Appended to every page title; with it, a title is 60 characters at most. */
export const TITLE_SUFFIX = ` · ${brand.name} Labs`;
/** Marks the browser tab as the local preview; not part of the title search engines would see. */
export const PREVIEW_TITLE_MARK = " (local preview)";

const inLabs = (href: string) => href === LABS_ROUTE_BASE || href.startsWith(`${LABS_ROUTE_BASE}/`) || href.startsWith(`${LABS_ROUTE_BASE}?`);

/** The public path of a Labs route: /preview/labs/ui/x becomes /labs/ui/x. Query strings are dropped. */
export function publicPath(href: string): string {
  const bare = href.split(/[?#]/)[0];
  return inLabs(bare) ? LABS_PUBLIC_BASE + bare.slice(LABS_ROUTE_BASE.length) : bare;
}
export const publicUrl = (href: string) => abs(publicPath(href));

/* ---------- the page table ---------- */

export type Entry = (typeof catalog)[number];
const ENTRIES = catalog as Entry[];
const ENTRY = new Map(ENTRIES.map((e) => [e.href, e]));
/** A title without its parenthetical status, as discovery/catalog.ts shows it. */
const displayTitle = (t: string) => t.replace(/\s*\([^)]*\)\s*$/, "");

export type PageKind = "home" | "discovery" | "index" | "collection" | "component" | "tool" | "playground" | "kit" | "site" | "site-page" | "print" | "personal";

export type LabsPage = {
  /** The route path today (under LABS_ROUTE_BASE). */
  path: string;
  kind: PageKind;
  /** Title without the suffix. */
  title: string;
  /** Title as a search engine will read it at release: title plus TITLE_SUFFIX. */
  fullTitle: string;
  description: string;
  /** Name in breadcrumbs. */
  crumb: string;
  /** The route path whose public URL is this page's canonical (itself, except print versions). */
  canonical: string;
  /** Listed in the sitemap and indexable once released. Personal, print and the example site's inner pages are not. */
  indexable: boolean;
  /** An index of resources (its largest first-screen image must load eagerly). */
  index: boolean;
  /** The catalogue entry, for resource pages. */
  entry?: Entry;
  /** Catalogue kind an index page lists. */
  lists?: string;
  /** Collection slug, for collection pages. */
  collection?: string;
  /** Social image. */
  image?: { url: string; width: number; height: number };
  /** Repository paths whose last commit dates the page (scripts/labs-seo.mjs --lastmod). */
  sources: string[];
};

const INDEX_KIND: Record<string, string> = { ui: "component", kits: "kit", tools: "tool", sites: "site", playgrounds: "playground" };
const KIND_INDEX: Record<string, string> = Object.fromEntries(Object.entries(INDEX_KIND).map(([dir, kind]) => [kind, `${LABS_ROUTE_BASE}/${dir}`]));
const KIND_SOURCES: Record<string, (slug: string) => string[]> = {
  component: (s) => [`src/app/preview/labs/ui/${s}`, `src/labs/ui/${s}`],
  tool: (s) => [`src/app/preview/labs/tools/${s}`, `src/labs/tools/${s}`],
  playground: (s) => [`src/app/preview/labs/playgrounds/${s}`, ...(s === "composer" ? ["src/labs/composer"] : [])],
  kit: (s) => [`src/app/preview/labs/kits/${s}`, `src/labs/kits/${s}`],
  site: (s) => [`src/app/preview/labs/sites/${s}`, `src/labs/sites/${s}`],
};

const homePoster = { url: posterWide.src, width: posterWide.width, height: posterWide.height };
const posterOf = (e: { kind: string; slug: string }) => ({ url: labsFile(`previews/${e.kind}-${e.slug}.webp`), width: 1600, height: 1000 });
const routeFile = (path: string) => `src/app${path}/page.labs.tsx`;
const full = (title: string) => `${title}${TITLE_SUFFIX}`;

function copy(path: string) {
  const c = LABS_SEO[path];
  if (!c) throw new Error(`Labs SEO: no copy for ${path} in src/content/labs/seo.ts`);
  return c;
}

function staticPage(path: string): LabsPage {
  const c = copy(path);
  const entry = ENTRY.get(path);
  const rest = path.slice(LABS_ROUTE_BASE.length);
  const base = { path, title: c.title, fullTitle: full(c.title), description: c.description, crumb: c.crumb ?? c.title, canonical: path, indexable: true, index: false };
  if (path === LABS_ROUTE_BASE) return { ...base, kind: "home", index: true, fullTitle: `${brand.name} Labs · ${c.title}`, image: homePoster, sources: [routeFile(path), "src/app/preview/labs/_site/home", "src/app/preview/labs/_site/HomeHero.tsx"] };
  if (entry) return { ...base, kind: entry.kind as PageKind, entry, image: posterOf(entry), sources: KIND_SOURCES[entry.kind]?.(entry.slug) ?? [] };
  if (rest.endsWith("/guidelines")) {
    const parent = path.slice(0, -"/guidelines".length);
    const kit = ENTRY.get(parent);
    return { ...base, kind: "print", canonical: parent, indexable: false, image: kit ? posterOf(kit) : undefined, sources: [`src/app${path}`, ...(kit ? KIND_SOURCES.kit(kit.slug) : [])] };
  }
  if (rest === "/collections/favourites") return { ...base, kind: "personal", indexable: false, image: homePoster, sources: [routeFile(path)] };
  const dir = rest.slice(1);
  if (INDEX_KIND[dir]) return { ...base, kind: "index", index: true, lists: INDEX_KIND[dir], image: homePoster, sources: [routeFile(path), "src/content/labs/catalog.generated.json"] };
  return { ...base, kind: "discovery", index: rest === "/explore" || rest === "/collections", image: homePoster, sources: [routeFile(path), "src/content/labs/catalog.generated.json", "src/content/labs/collections.ts"] };
}

const titleAt = (href: string) => displayTitle(ENTRY.get(href)?.title ?? "");

function collectionPages(): LabsPage[] {
  return COLLECTIONS.map((c) => {
    const items = c.items.filter((i) => ENTRY.has(i.href));
    const path = `${LABS_ROUTE_BASE}/collections/${c.slug}`;
    const title = `${c.title} · Collection`;
    const lead = ENTRY.get(items[0]?.href ?? "");
    return {
      path,
      kind: "collection" as const,
      title,
      fullTitle: full(title),
      // The collection's own line, then where its reading order starts and ends (real titles, so no two read alike).
      description: items.length > 1 ? `${c.line} From ${titleAt(items[0].href)} to ${titleAt(items[items.length - 1].href)}.` : c.line,
      crumb: c.title,
      canonical: path,
      indexable: true,
      index: true,
      collection: c.slug,
      image: lead ? posterOf(lead) : homePoster,
      sources: ["src/content/labs/collections.ts", "src/app/preview/labs/collections/[slug]"],
    };
  });
}

const FENHOLM_SITE = `${LABS_ROUTE_BASE}/sites/fenholm`;

/**
 * The example website's inner routes, from the site's own route table
 * (src/labs/sites/fenholm/routes.ts). That table imports the site's page
 * components, so this module never imports it: importing it here would put
 * the whole site's client code on every Labs page. The Fenholm route and the
 * manifest route pass it in (FENHOLM_PAGES in ./seo-fenholm.ts). Their search
 * treatment waits for a founder decision (doc 22 §5, §16 item 1); until then
 * they are noindex, follow at release and never in the sitemap.
 */
export function sitePages(routes: { path: string; title: string; description: string }[]): LabsPage[] {
  const site = ENTRY.get(FENHOLM_SITE);
  return routes
    .filter((r) => r.path !== "/")
    .map((r) => {
      const path = FENHOLM_SITE + r.path;
      const title = r.title.replace("Fenholm, architects (fictional)", "Fenholm (fictional)");
      const description = /fictional/i.test(r.description) ? r.description : `${r.description} Fictional; an example by Ascervon Labs.`;
      return {
        path,
        kind: "site-page" as const,
        title,
        fullTitle: full(title),
        description,
        crumb: title.split(" · ")[0],
        canonical: path,
        indexable: false,
        index: false,
        image: site ? posterOf(site) : undefined,
        sources: site ? KIND_SOURCES.site(site.slug) : [],
      };
    });
}

/** Every Labs page except the example website's inner routes (sitePages), in reading order. Redirects, files and route handlers are not pages. */
export const LABS_PAGES: LabsPage[] = (() => {
  const keys = Object.keys(LABS_SEO);
  const pages = keys.map(staticPage);
  const at = pages.findIndex((p) => p.path === `${LABS_ROUTE_BASE}/collections`);
  pages.splice(at + 1, 0, ...collectionPages());
  return pages;
})();

const BY_PATH = new Map(LABS_PAGES.map((p) => [p.path, p]));
const tables = new WeakMap<LabsPage[], Map<string, LabsPage>>([[LABS_PAGES, BY_PATH]]);
/** A page table by path. `pages` defaults to LABS_PAGES; the Fenholm route passes LABS_PAGES plus its inner routes. */
function byPath(pages: LabsPage[]): Map<string, LabsPage> {
  let m = tables.get(pages);
  if (!m) tables.set(pages, (m = new Map(pages.map((p) => [p.path, p]))));
  return m;
}

export function labsPage(path: string, pages: LabsPage[] = LABS_PAGES): LabsPage {
  const p = byPath(pages).get(path);
  if (!p) throw new Error(`Labs SEO: ${path} is not in the Labs page table (src/app/preview/labs/_site/seo.ts)`);
  return p;
}

/* ---------- metadata ---------- */

const PREVIEW_ROBOTS = { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } };

/** Metadata for a Labs page: title, description, canonical, Open Graph, Twitter and robots, from the page table. */
export function labsMetadata(path: string, pages: LabsPage[] = LABS_PAGES): Metadata {
  const p = labsPage(path, pages);
  const canonical = publicPath(p.canonical);
  // The site's helper sets canonical, Open Graph and Twitter from one call; Labs adds the image and its own robots rule.
  const base = pageMetadata({ title: p.fullTitle, description: p.description, path: canonical, noindex: !p.indexable && p.kind !== "print" });
  const images = p.image ? [{ url: p.image.url, width: p.image.width, height: p.image.height, alt: "" }] : undefined;
  return {
    ...base,
    title: { absolute: p.fullTitle + (UNDER_PREVIEW ? PREVIEW_TITLE_MARK : "") },
    robots: UNDER_PREVIEW ? PREVIEW_ROBOTS : base.robots,
    openGraph: { ...base.openGraph, images },
    twitter: { ...base.twitter, images: images?.map((i) => i.url) },
  };
}

/* ---------- structured data ---------- */

const MIT = "https://opensource.org/license/mit";
const website = { "@type": "WebSite", "@id": `${SITE}/#website`, name: brand.name, url: SITE };
const lastmod = (lastmodFile as { pages: Record<string, string | null> }).pages;

/** The breadcrumb trail: Ascervon, Labs, then each listed ancestor, then the page. */
export function labsTrail(path: string, pages: LabsPage[] = LABS_PAGES): { name: string; path: string }[] {
  const trail: { name: string; path: string }[] = [];
  let at = path;
  while (at.length >= LABS_ROUTE_BASE.length) {
    const p = byPath(pages).get(at);
    if (p) trail.unshift({ name: p.crumb, path: publicPath(p.path) });
    at = at.slice(0, at.lastIndexOf("/"));
  }
  return [{ name: brand.name, path: "/" }, ...trail];
}

function itemsOf(p: LabsPage): { name: string; path: string }[] {
  if (p.kind === "home") return Object.values(KIND_INDEX).map((href) => ({ name: labsPage(href).crumb, path: publicPath(href) }));
  if (p.lists) return ENTRIES.filter((e) => e.kind === p.lists).map((e) => ({ name: displayTitle(e.title), path: publicPath(e.href) }));
  if (p.collection) return (COLLECTIONS.find((c) => c.slug === p.collection)?.items ?? []).flatMap((i) => (ENTRY.has(i.href) ? [{ name: displayTitle(ENTRY.get(i.href)!.title), path: publicPath(i.href) }] : []));
  if (p.path.endsWith("/collections")) return COLLECTIONS.map((c) => ({ name: c.title, path: publicPath(`${LABS_ROUTE_BASE}/collections/${c.slug}`) }));
  return ENTRIES.filter((e) => e.collection === "C0").map((e) => ({ name: displayTitle(e.title), path: publicPath(e.href) }));
}

/** The JSON-LD nodes for a page. Each node describes something visible on the page. */
export function labsJsonLd(path: string, pages: LabsPage[] = LABS_PAGES): Record<string, unknown>[] {
  const p = labsPage(path, pages);
  const url = publicUrl(p.path);
  const nodes: Record<string, unknown>[] = [breadcrumbLd(labsTrail(path, pages))];
  const dateModified = lastmod[p.path] ?? undefined;
  const common = { name: p.entry ? displayTitle(p.entry.title) : p.title, url, author: organization, publisher: organization, ...(dateModified ? { dateModified } : {}) };
  const e = p.entry;
  switch (p.kind) {
    case "component":
      nodes.push({
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        ...common,
        description: e!.description,
        programmingLanguage: "TypeScript",
        runtimePlatform: "React",
        license: MIT,
        version: e!.version,
        isAccessibleForFree: true,
        keywords: e!.tags.join(", "),
        // codeRepository: added only once the distribution repository is public (doc 22 §7, D5).
      });
      break;
    case "tool":
    case "playground":
      nodes.push({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        ...common,
        description: e!.description,
        applicationCategory: e!.slug === "share-ready-head" ? "DeveloperApplication" : "DesignApplication",
        operatingSystem: "Any, in a web browser",
        ...(p.kind === "playground" ? { browserRequirements: "WebGL" } : {}),
        softwareVersion: e!.version,
        license: MIT,
        isAccessibleForFree: true,
      });
      break;
    case "kit":
      nodes.push({
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        ...common,
        description: e!.description,
        genre: "Brand identity system, fictional example",
        version: e!.version,
        isAccessibleForFree: true,
        // The artwork's terms are proposed, pending legal review (doc 18), so no licence is stated for the whole work; only the tokens are MIT.
        hasPart: { "@type": "SoftwareSourceCode", name: `${displayTitle(e!.title)} design tokens and CSS`, programmingLanguage: "CSS", license: MIT },
      });
      break;
    case "site":
      nodes.push({
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        ...common,
        description: e!.description,
        genre: "Example website for a fictional brand",
        version: e!.version,
        isAccessibleForFree: true,
        hasPart: { "@type": "SoftwareSourceCode", name: "Fenholm website source", programmingLanguage: "TypeScript", runtimePlatform: "Next.js", license: MIT },
      });
      break;
    case "home":
    case "index":
    case "collection":
    case "discovery":
      if (p.path.endsWith("/releases") || p.index || p.kind === "home") {
        nodes.push({ ...collectionLd({ name: p.title, description: p.description, path: publicPath(p.path), items: itemsOf(p) }), isPartOf: website });
        break;
      }
      nodes.push({ "@context": "https://schema.org", "@type": "WebPage", name: p.title, description: p.description, url, isPartOf: website });
      break;
    default:
      nodes.push({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: p.title,
        description: p.description,
        url,
        isPartOf: p.kind === "site-page" ? { "@type": "CreativeWork", name: "Fenholm example website", url: publicUrl(FENHOLM_SITE) } : website,
      });
  }
  return nodes;
}

/* ---------- internal links ---------- */

export type LabsLinks = {
  related: Entry[];
  collections: { title: string; href: string }[];
  service: { name: string; href: string } | null;
  index: { label: string; href: string } | null;
};

/**
 * Where a resource belongs: related resources (by evidence from the
 * catalogue: a shared curated collection, then family or category, then
 * tags; never the resource itself), the collections that include it, the one
 * service it demonstrates (only while that service page is published in the
 * services register) and its index.
 */
export function labsLinks(path: string, limit = 3): LabsLinks {
  const e = BY_PATH.get(path)?.entry;
  if (!e) return { related: [], collections: [], service: null, index: null };
  const mine = COLLECTIONS.filter((c) => c.items.some((i) => i.href === e.href));
  const related = relatedEntries(e, limit);
  const slug = LABS_SERVICE[`${e.kind}:${e.slug}`];
  const svc = slug ? serviceBySlug(slug) : undefined;
  const indexHref = KIND_INDEX[e.kind];
  return {
    related,
    collections: mine.map((c) => ({ title: c.title, href: `${LABS_ROUTE_BASE}/collections/${c.slug}` })),
    service: svc ? { name: svc.name, href: `/services/${svc.slug}` } : null,
    index: indexHref ? { label: labsPage(indexHref).crumb, href: indexHref } : null,
  };
}

/* ---------- sitemap proposal ---------- */

const PRIORITY: Partial<Record<PageKind, number>> = { home: 0.7, index: 0.6, discovery: 0.5, collection: 0.5 };

/**
 * The Labs block for src/app/sitemap.ts, proposed for Phase II at release
 * (doc 29 §11). Public /labs URLs only, never /preview. By default it lists
 * only what is released: a resource with a release date in the catalogue, and
 * a hub or collection once something it lists is released. lastModified is
 * the later of the release date and the last git commit touching the page's
 * sources (lastmod.generated.json). Pages that are not indexable (personal,
 * print versions, the example site's inner routes) are never listed.
 * `releasedOnly: false` shows the full list the release would produce.
 */
export function labsSitemap({ releasedOnly = true, site = SITE }: { releasedOnly?: boolean; site?: string } = {}): MetadataRoute.Sitemap {
  const released = (e: Entry | undefined) => Boolean(e?.released);
  const anyReleased = (entries: (Entry | undefined)[]) => entries.some(released);
  const listed = (p: LabsPage) => {
    if (!releasedOnly) return true;
    if (p.entry) return released(p.entry);
    if (p.lists) return anyReleased(ENTRIES.filter((e) => e.kind === p.lists));
    if (p.collection) return anyReleased((COLLECTIONS.find((c) => c.slug === p.collection)?.items ?? []).map((i) => ENTRY.get(i.href)));
    return anyReleased(ENTRIES);
  };
  return LABS_PAGES.filter((p) => p.indexable && p.canonical === p.path && listed(p)).map((p) => {
    const dates = [lastmod[p.path], p.entry?.released].filter((d): d is string => typeof d === "string" && d.length > 0).sort();
    return {
      url: `${site.replace(/\/$/, "")}${publicPath(p.path)}`,
      ...(dates.length ? { lastModified: dates[dates.length - 1] } : {}),
      changeFrequency: "monthly" as const,
      priority: PRIORITY[p.kind] ?? 0.5,
    };
  });
}
