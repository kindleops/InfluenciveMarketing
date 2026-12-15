/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The Labs SEO helper (F-18D §9). Every Labs page takes its metadata,
 * structured data, internal links and sitemap entry from here, so they cannot
 * disagree. Inputs: the generated catalogue, the curated collections, the
 * search copy (src/content/labs/seo.ts), the Fenholm site's route table, the
 * site's services register and the git dates in lastmod.generated.json.
 *
 * Paths. Pages call the helper with their path relative to the Labs base
 * ("/", "/ui/optical-glass"), and the search copy and git dates are keyed the
 * same way. Everything the helper produces (route paths, canonical and Open
 * Graph URLs, image URLs, breadcrumbs, structured data, links, the sitemap
 * and the repository paths that date a page) is computed from one route base:
 * LABS_ROUTE_BASE in src/labs/static-path.ts, "/preview/labs" today and
 * LABS_PUBLIC_BASE ("/labs") after the release decision (doc 23 P7). Search
 * URLs (canonical, breadcrumbs, structured data, sitemap) always use the
 * public base. `createLabsSeo()` builds the helper for any route base, so
 * `scripts/labs-seo.mjs --check` also builds it for the release base and
 * checks that every page still resolves with no /preview URL left.
 *
 * While routes are under /preview every page says noindex, nofollow, so
 * nothing reaches an index from a preview deployment (doc 22 §9: a courtesy
 * signal on top of the build exclusion, which is the real protection). Built
 * for a public base, lists and links name only released resources, so a
 * partial release links to no missing page.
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
import { KIND_NAME, PRODUCTS, type Product } from "@/content/labs/products";
import { LABS_COLLECTION_COPY, LABS_PRO_COPY, LABS_SEO, LABS_SERVICE } from "@/content/labs/seo";
import { brand } from "@/config/brand";
import { LABS_ROUTE_BASE, labsFileAt } from "@/labs/static-path";
import { breadcrumbLd, collectionLd, organization } from "@/seo/jsonld";
import { serviceBySlug } from "@/seo/registry";
import { abs, pageMetadata, SITE } from "@/seo/site";
import { displayTitle, related as relatedEntries } from "./discovery/catalog";
import posterWide from "./home/poster-wide.webp";

/* ---------- bases ---------- */

export { LABS_ROUTE_BASE };
/** Where Labs routes will be served after the release decision (doc 23 P7). */
export const LABS_PUBLIC_BASE = "/labs";
/** Appended to every page title; with it, a title is 60 characters at most. */
export const TITLE_SUFFIX = ` · ${brand.name} Labs`;
/** Marks the browser tab as the local preview; not part of the title search engines would see. */
export const PREVIEW_TITLE_MARK = " (local preview)";
/** The example website, relative to the Labs base. */
export const FENHOLM_REL = "/sites/fenholm";
/** Labs Pro, relative to the Labs base. */
export const PRO_REL = "/pro";

const isPreviewBase = (base: string) => base.startsWith("/preview/");
/** A path relative to the Labs base, under a given base: "/" is the base itself. */
const under = (base: string, rel: string) => (rel === "/" ? base : base + rel);

/* ---------- the catalogue, by relative path ---------- */

export type Entry = (typeof catalog)[number];
const ENTRIES = catalog as Entry[];
/** The division (and its directory) each catalogue kind lives in. */
const KIND_DIR: Record<string, string> = { component: "ui", kit: "kits", tool: "tools", site: "sites", playground: "playgrounds" };
/** A resource's path relative to the Labs base: the catalogue's hrefs carry the route base too, but the helper never reads it from them. */
export const entryRel = (e: { kind: string; slug: string }) => `/${KIND_DIR[e.kind]}/${e.slug}`;
const BY_REL = new Map(ENTRIES.map((e) => [entryRel(e), e]));
/** Collection items name resources by catalogue href; this maps them back to entries. */
const BY_HREF = new Map(ENTRIES.map((e) => [e.href, e]));
const itemEntries = (items: { href: string }[]) => items.flatMap((i) => BY_HREF.get(i.href) ?? []);

export type PageKind =
  | "home"
  | "discovery"
  | "index"
  | "collection"
  | "component"
  | "tool"
  | "playground"
  | "kit"
  | "site"
  | "site-page"
  | "print"
  | "personal"
  /** The Labs Pro index and its product pages. */
  | "pro"
  | "product"
  /** Checkout and library: transactional or example-data pages, noindex, nofollow at every stage. */
  | "private";

export type LabsPage = {
  /** Path relative to the Labs base; the key everything else is found by. */
  rel: string;
  /** The route path under the helper's route base. */
  path: string;
  kind: PageKind;
  /** Title without the suffix. */
  title: string;
  /** Title as a search engine will read it at release: title plus TITLE_SUFFIX. */
  fullTitle: string;
  description: string;
  /** Name in breadcrumbs. */
  crumb: string;
  /** The relative path whose public URL is this page's canonical (its own). */
  canonical: string;
  /** Indexable once released. Personal, print and the example site's inner pages are not. */
  indexable: boolean;
  /** Has the text a search result deserves; pages that are not stay out of the sitemap (doc 22 §6). */
  ready: boolean;
  /** An index of resources (its largest first-screen image must load eagerly). */
  index: boolean;
  /** The catalogue entry, for resource pages. */
  entry?: Entry;
  /** The resource a print version or an example-site page belongs to. */
  parent?: Entry;
  /** The Labs Pro product, for product pages. */
  product?: Product;
  /** Search engines may not follow its links either (checkout, library). */
  nofollow?: boolean;
  /** Catalogue kind an index page lists. */
  lists?: string;
  /** Collection slug, for collection pages. */
  collection?: string;
  /** Social image. */
  image?: { url: string; width: number; height: number };
  /** Repository paths whose last commit dates the page (scripts/labs-seo.mjs --lastmod). */
  sources: string[];
};

export type LabsLinks = {
  related: { title: string; kind: string; href: string }[];
  collections: { title: string; href: string }[];
  service: { name: string; href: string } | null;
  index: { label: string; href: string } | null;
};

const PREVIEW_ROBOTS = { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } };
/** Checkout and library, after release as before it. */
const PRIVATE_ROBOTS = { index: false, follow: false, googleBot: { index: false, follow: false } };
const MIT = "https://opensource.org/license/mit";
const website = { "@type": "WebSite", "@id": `${SITE}/#website`, name: brand.name, url: SITE };
const lastmod = (lastmodFile as { pages: Record<string, string | null> }).pages;
const homePoster = { url: posterWide.src, width: posterWide.width, height: posterWide.height };
const full = (title: string) => `${title}${TITLE_SUFFIX}`;
const PRIORITY: Partial<Record<PageKind, number>> = { home: 0.7, index: 0.6, discovery: 0.5, collection: 0.5 };

function copy(rel: string) {
  const c = LABS_SEO[rel];
  if (!c) throw new Error(`Labs SEO: no copy for ${rel} in src/content/labs/seo.ts`);
  return c;
}

export type LabsSeoOptions = {
  /** The route base pages are served under. */
  routeBase: string;
  /** Which resources count as released. Default: those with a release date in the catalogue. */
  released?: (e: Entry) => boolean;
  /**
   * Which Labs Pro products count as released. Default: those whose catalogue
   * status is "active" (on sale). Every product is "preview" today, so the Pro
   * pages stay out of the sitemap and send noindex at a public base until the
   * founder releases them.
   */
  proReleased?: (p: Product) => boolean;
  /**
   * Lists and links name only released resources, and hubs only once
   * something they list is released. Default: on for a public base, off while
   * under /preview (where every resource is shown).
   */
  partial?: boolean;
};

/** The helper for one route base. The pages use the instance for LABS_ROUTE_BASE (exported below). */
export function createLabsSeo({ routeBase, released = (e) => Boolean(e.released), proReleased = (p) => p.status === "active", partial = !isPreviewBase(routeBase) }: LabsSeoOptions) {
  const underPreview = isPreviewBase(routeBase);
  const route = (rel: string) => under(routeBase, rel);
  const publicPath = (rel: string) => under(LABS_PUBLIC_BASE, rel);
  const publicUrl = (rel: string) => abs(publicPath(rel));
  /** The relative path of a route path under this base, or null outside Labs. */
  const relOf = (href: string): string | null => {
    const bare = href.split(/[?#]/)[0];
    if (bare === routeBase) return "/";
    return bare.startsWith(`${routeBase}/`) ? bare.slice(routeBase.length) : null;
  };
  const app = (rel: string) => `src/app${route(rel)}`;
  const file = (path: string) => labsFileAt(routeBase, path);
  const posterOf = (e: { kind: string; slug: string }) => ({ url: file(`previews/${e.kind}-${e.slug}.webp`), width: 1600, height: 1000 });

  const CATALOGUE = "src/content/labs/catalog.generated.json";
  const KIND_SOURCES: Record<string, (slug: string) => string[]> = {
    component: (s) => [app(`/ui/${s}`), `src/labs/ui/${s}`, app("/_site/ComponentPage.tsx"), CATALOGUE],
    tool: (s) => [app(`/tools/${s}`), `src/labs/tools/${s}`, app("/_site/tool-bench"), CATALOGUE],
    playground: (s) => [app(`/playgrounds/${s}`), ...(s === "composer" ? ["src/labs/composer"] : []), CATALOGUE],
    kit: (s) => [app(`/kits/${s}`), `src/labs/kits/${s}`, CATALOGUE],
    site: (s) => [app(`/sites/${s}`), `src/labs/sites/${s}`, CATALOGUE],
  };
  const pageFile = (rel: string) => `${app(rel)}/page.labs.tsx`;
  const PRO_DATA = "src/content/labs/products.ts";

  /* ---------- the page table ---------- */

  function staticPage(rel: string): LabsPage {
    const c = copy(rel);
    const entry = BY_REL.get(rel);
    const base = {
      rel,
      path: route(rel),
      title: c.title,
      fullTitle: full(c.title),
      description: c.description,
      crumb: c.crumb ?? c.title,
      canonical: rel,
      indexable: true,
      ready: c.ready !== false,
      index: false,
    };
    if (rel === "/")
      return {
        ...base,
        kind: "home",
        index: true,
        fullTitle: `${brand.name} Labs · ${c.title}`,
        image: homePoster,
        sources: [pageFile(rel), app("/_site/home"), app("/_site/HomeHero.tsx")],
      };
    if (entry) return { ...base, kind: entry.kind as PageKind, entry, image: posterOf(entry), sources: KIND_SOURCES[entry.kind]?.(entry.slug) ?? [] };
    if (rel.endsWith("/guidelines")) {
      // A print version of its kit: noindex, follow once released; the kit page is the one to find.
      const kit = BY_REL.get(rel.slice(0, -"/guidelines".length));
      return { ...base, kind: "print", indexable: false, parent: kit, image: kit ? posterOf(kit) : undefined, sources: [app(rel), ...(kit ? KIND_SOURCES.kit(kit.slug) : [])] };
    }
    if (rel === "/collections/favourites") return { ...base, kind: "personal", indexable: false, image: homePoster, sources: [pageFile(rel)] };
    if (rel === PRO_REL) return { ...base, kind: "pro", index: true, image: homePoster, sources: [pageFile(rel), PRO_DATA, app("/_site/pro")] };
    // Checkout is transactional and the library shows example data: never indexed, never followed, at any stage.
    if (rel === `${PRO_REL}/checkout`) return { ...base, kind: "private", indexable: false, nofollow: true, image: homePoster, sources: [pageFile(rel), PRO_DATA, app("/_site/pro")] };
    if (rel === "/library") return { ...base, kind: "private", indexable: false, nofollow: true, image: homePoster, sources: [pageFile(rel), "src/content/labs/library.fixture.ts", app("/_site/pro")] };
    const dir = rel.slice(1);
    const lists = Object.keys(KIND_DIR).find((k) => KIND_DIR[k] === dir);
    if (lists) return { ...base, kind: "index", index: true, lists, image: homePoster, sources: [pageFile(rel), CATALOGUE] };
    return {
      ...base,
      kind: "discovery",
      index: rel === "/explore" || rel === "/collections",
      image: homePoster,
      sources: [pageFile(rel), CATALOGUE, "src/content/labs/collections.ts"],
    };
  }

  function collectionPages(): LabsPage[] {
    return COLLECTIONS.map((c) => {
      const rel = `/collections/${c.slug}`;
      const title = `${c.title} · Collection`;
      const lead = itemEntries(c.items)[0];
      return {
        rel,
        path: route(rel),
        kind: "collection" as const,
        title,
        fullTitle: full(title),
        description: LABS_COLLECTION_COPY[c.slug] ?? c.line,
        crumb: c.title,
        canonical: rel,
        indexable: true,
        ready: true,
        index: true,
        collection: c.slug,
        image: lead ? posterOf(lead) : homePoster,
        sources: ["src/content/labs/collections.ts", app("/collections/[slug]")],
      };
    });
  }

  /**
   * The example website's inner routes, from the site's own route table
   * (src/labs/sites/fenholm/routes.ts). That table imports the site's page
   * components, so this module never imports it: importing it here would put
   * the whole site's client code on every Labs page. The Fenholm route and the
   * manifest route pass it in (FENHOLM_PAGES in ./seo-fenholm.ts). Their search
   * treatment waits for a founder decision (doc 22 §5, §16 item 1); until then
   * they are noindex, follow at release and never in the sitemap.
   */
  function sitePages(routes: { path: string; title: string; description: string }[]): LabsPage[] {
    const site = BY_REL.get(FENHOLM_REL);
    return routes
      .filter((r) => r.path !== "/")
      .map((r) => {
        const rel = FENHOLM_REL + r.path;
        const title = r.title.replace("Fenholm, architects (fictional)", "Fenholm (fictional)");
        const description = /fictional/i.test(r.description) ? r.description : `${r.description} Fictional; an example by Ascervon Labs.`;
        return {
          rel,
          path: route(rel),
          kind: "site-page" as const,
          title,
          fullTitle: full(title),
          description,
          crumb: title.split(" · ")[0],
          canonical: rel,
          indexable: false,
          ready: true,
          index: false,
          parent: site,
          image: site ? posterOf(site) : undefined,
          sources: site ? KIND_SOURCES.site(site.slug) : [],
        };
      });
  }

  /** One page per Labs Pro product, from the product data (src/content/labs/products.ts). */
  function productPages(): LabsPage[] {
    return PRODUCTS.map((pr) => {
      const rel = `${PRO_REL}/${pr.slug}`;
      const name = `${pr.name}${pr.workingTitle ? " (working title)" : ""}`;
      const title = `${name} · Labs Pro`;
      return {
        rel,
        path: route(rel),
        kind: "product" as const,
        title,
        fullTitle: full(title),
        description: LABS_PRO_COPY[pr.slug] ?? `${KIND_NAME[pr.kind]}, in development for Labs Pro. ${pr.summary}`,
        crumb: name,
        canonical: rel,
        indexable: true,
        ready: true,
        index: false,
        product: pr,
        image: homePoster,
        sources: [PRO_DATA, app(`${PRO_REL}/[slug]`), app("/_site/pro")],
      };
    });
  }

  /** Every Labs page except the example website's inner routes (sitePages), in reading order. Redirects, files and route handlers are not pages. */
  const pages: LabsPage[] = (() => {
    const list = Object.keys(LABS_SEO).map(staticPage);
    const at = list.findIndex((p) => p.rel === "/collections");
    list.splice(at + 1, 0, ...collectionPages());
    list.splice(list.findIndex((p) => p.rel === PRO_REL) + 1, 0, ...productPages());
    return list;
  })();

  const tables = new WeakMap<LabsPage[], Map<string, LabsPage>>();
  /** A page table by relative path. `table` defaults to `pages`; the Fenholm route passes the pages plus its inner routes. */
  function byRel(table: LabsPage[]): Map<string, LabsPage> {
    let m = tables.get(table);
    if (!m) tables.set(table, (m = new Map(table.map((p) => [p.rel, p]))));
    return m;
  }

  function page(rel: string, table: LabsPage[] = pages): LabsPage {
    const p = byRel(table).get(rel);
    if (!p) throw new Error(`Labs SEO: ${rel} is not in the Labs page table (src/app/preview/labs/_site/seo.ts)`);
    return p;
  }

  /* ---------- what a release contains ---------- */

  const anyReleased = (entries: Entry[]) => entries.some(released);
  const collectionEntries = (slug: string) => itemEntries(COLLECTIONS.find((c) => c.slug === slug)?.items ?? []);
  /** Whether a page exists once the released resources are published. */
  function releasedPage(p: LabsPage): boolean {
    if (p.product) return proReleased(p.product);
    if (p.kind === "pro" || p.kind === "private") return PRODUCTS.some(proReleased);
    if (p.entry) return released(p.entry);
    if (p.parent) return released(p.parent);
    if (p.lists) return anyReleased(ENTRIES.filter((e) => e.kind === p.lists));
    if (p.collection) return anyReleased(collectionEntries(p.collection));
    return anyReleased(ENTRIES);
  }
  /** Whether lists and links may name this page (always, under /preview). */
  const live = (p: LabsPage) => !partial || releasedPage(p);
  const shown = (e: Entry) => !partial || released(e);

  /* ---------- metadata ---------- */

  /** Metadata for a Labs page: title, description, canonical, Open Graph, Twitter and robots, from the page table. */
  function metadata(rel: string, table: LabsPage[] = pages): Metadata {
    const p = page(rel, table);
    const canonical = publicPath(p.canonical);
    // The site's helper sets canonical, Open Graph and Twitter from one call (and noindex, follow for pages that are not indexable); Labs adds the image and the preview's robots rule.
    // At a public base, a Pro page the founder has not released stays out of the index too (resources that are not released are not built).
    const unreleasedPro = (p.kind === "pro" || p.kind === "product") && !releasedPage(p);
    const base = pageMetadata({ title: p.fullTitle, description: p.description, path: canonical, noindex: !p.indexable || unreleasedPro });
    const images = p.image ? [{ url: p.image.url, width: p.image.width, height: p.image.height, alt: "" }] : undefined;
    return {
      ...base,
      title: { absolute: p.fullTitle + (underPreview ? PREVIEW_TITLE_MARK : "") },
      robots: underPreview ? PREVIEW_ROBOTS : p.nofollow ? PRIVATE_ROBOTS : base.robots,
      openGraph: { ...base.openGraph, images },
      twitter: { ...base.twitter, images: images?.map((i) => i.url) },
    };
  }

  /* ---------- structured data ---------- */

  /** The breadcrumb trail: Ascervon, Labs, then each listed ancestor, then the page. */
  function trail(rel: string, table: LabsPage[] = pages): { name: string; path: string }[] {
    const out: { name: string; path: string }[] = [];
    let at = rel;
    for (;;) {
      const p = byRel(table).get(at);
      if (p) out.unshift({ name: p.crumb, path: publicPath(p.rel) });
      if (at === "/") break;
      const i = at.lastIndexOf("/");
      at = i <= 0 ? "/" : at.slice(0, i);
    }
    return [{ name: brand.name, path: "/" }, ...out];
  }

  function itemsOf(p: LabsPage): { name: string; path: string }[] {
    const item = (e: Entry) => ({ name: displayTitle(e), path: publicPath(entryRel(e)) });
    if (p.kind === "home") return Object.values(KIND_DIR).flatMap((dir) => (live(page(`/${dir}`)) ? [{ name: page(`/${dir}`).crumb, path: publicPath(`/${dir}`) }] : []));
    if (p.lists) return ENTRIES.filter((e) => e.kind === p.lists && shown(e)).map(item);
    if (p.collection) return collectionEntries(p.collection).filter(shown).map(item);
    if (p.kind === "pro") return pages.filter((x) => x.kind === "product" && live(x)).map((x) => ({ name: x.crumb, path: publicPath(x.rel) }));
    if (p.rel === "/collections") return pages.filter((x) => x.kind === "collection" && live(x)).map((x) => ({ name: x.crumb, path: publicPath(x.rel) }));
    return ENTRIES.filter((e) => e.collection === "C0" && shown(e)).map(item);
  }

  /** The JSON-LD nodes for a page. Each node describes something visible on the page. */
  function jsonLd(rel: string, table: LabsPage[] = pages): Record<string, unknown>[] {
    const p = page(rel, table);
    const url = publicUrl(p.rel);
    const nodes: Record<string, unknown>[] = [breadcrumbLd(trail(rel, table))];
    const dateModified = lastmod[p.rel] ?? undefined;
    const common = { name: p.entry ? displayTitle(p.entry) : p.title, url, author: organization, publisher: organization, ...(dateModified ? { dateModified } : {}) };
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
          hasPart: { "@type": "SoftwareSourceCode", name: `${displayTitle(e!)} design tokens and CSS`, programmingLanguage: "CSS", license: MIT },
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
      case "product": {
        // In development and not on sale: a plain CreativeWork, never a Product with offers, prices, ratings or reviews (doc 22 §7).
        const pr = p.product!;
        const basedOn = pr.builtFrom.flatMap((r) => BY_REL.get(entryRel(r)) ?? []).filter(shown);
        nodes.push({
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: p.crumb,
          description: p.description,
          url,
          genre: KIND_NAME[pr.kind],
          creativeWorkStatus: "In development",
          author: organization,
          publisher: organization,
          ...(dateModified ? { dateModified } : {}),
          ...(basedOn.length ? { isBasedOn: basedOn.map((e) => ({ "@type": "CreativeWork", name: displayTitle(e), url: publicUrl(entryRel(e)) })) } : {}),
          isPartOf: { "@type": "CollectionPage", name: "Labs Pro", url: publicUrl(PRO_REL) },
        });
        break;
      }
      case "home":
      case "index":
      case "collection":
      case "discovery":
      case "pro":
        if (p.rel === "/releases" || p.index || p.kind === "home") {
          nodes.push({ ...collectionLd({ name: p.title, description: p.description, path: publicPath(p.rel), items: itemsOf(p) }), isPartOf: website });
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
          isPartOf: p.kind === "site-page" ? { "@type": "CreativeWork", name: "Fenholm example website", url: publicUrl(FENHOLM_REL) } : website,
        });
    }
    return nodes;
  }

  /* ---------- internal links ---------- */

  /**
   * Where a resource belongs: related resources (by evidence from the
   * catalogue: a shared curated collection, then family or category, then
   * tags; never the resource itself), the collections that include it, the one
   * service it demonstrates (only while that service page is published in the
   * services register) and its index. Built for a release, only released
   * resources and the hubs that list them.
   */
  function links(rel: string, limit = 3): LabsLinks {
    const e = byRel(pages).get(rel)?.entry;
    if (!e) return { related: [], collections: [], service: null, index: null };
    const related = relatedEntries(e, ENTRIES.length)
      .filter(shown)
      .slice(0, limit)
      .map((x) => ({ title: displayTitle(x), kind: x.kind, href: route(entryRel(x)) }));
    const collections = pages.filter((x) => x.kind === "collection" && live(x) && collectionEntries(x.collection!).includes(e)).map((x) => ({ title: x.crumb, href: x.path }));
    const slug = LABS_SERVICE[`${e.kind}:${e.slug}`];
    const svc = slug ? serviceBySlug(slug) : undefined;
    const index = byRel(pages).get(`/${KIND_DIR[e.kind]}`);
    return {
      related,
      collections,
      service: svc ? { name: svc.name, href: `/services/${svc.slug}` } : null,
      index: index && live(index) ? { label: index.crumb, href: index.path } : null,
    };
  }

  /* ---------- sitemap proposal ---------- */

  /**
   * The Labs block for src/app/sitemap.ts, proposed for Phase II at release
   * (doc 29 §11). Public /labs URLs only, never /preview. By default it lists
   * only what is released: a resource with a release date, and a hub or
   * collection once something it lists is released. lastModified is the
   * later of the release date and the last git commit touching the page's
   * sources (lastmod.generated.json). Pages that are not indexable
   * (personal, print versions, the example site's inner routes) and hubs not
   * yet ready (too little text, `ready: false` in the search copy) are never
   * listed. `releasedOnly: false` shows the full list a release would produce.
   */
  function sitemap({ releasedOnly = true, site = SITE }: { releasedOnly?: boolean; site?: string } = {}): MetadataRoute.Sitemap {
    return pages
      .filter((p) => p.indexable && p.ready && p.canonical === p.rel && (!releasedOnly || releasedPage(p)))
      .map((p) => {
        const dates = [lastmod[p.rel], p.entry?.released].filter((d): d is string => typeof d === "string" && d.length > 0).sort();
        return {
          url: `${site.replace(/\/$/, "")}${publicPath(p.rel)}`,
          ...(dates.length ? { lastModified: dates[dates.length - 1] } : {}),
          changeFrequency: "monthly" as const,
          priority: PRIORITY[p.kind] ?? 0.5,
        };
      });
  }

  return { routeBase, underPreview, partial, pages, sitePages, page, metadata, trail, jsonLd, links, sitemap, route, publicPath, publicUrl, relOf, live, released, releasedPage };
}

export type LabsSeo = ReturnType<typeof createLabsSeo>;

/* ---------- the helper the pages use ---------- */

const LABS = createLabsSeo({ routeBase: LABS_ROUTE_BASE });
export { LABS };

/** True while Labs routes are a local preview: every page is noindex. */
export const UNDER_PREVIEW = LABS.underPreview;
export const LABS_PAGES = LABS.pages;
export const sitePages = LABS.sitePages;
export const labsPage = LABS.page;
export const labsMetadata = LABS.metadata;
export const labsTrail = LABS.trail;
export const labsJsonLd = LABS.jsonLd;
export const labsLinks = LABS.links;
export const labsSitemap = LABS.sitemap;
/** The route path of a relative Labs path. */
export const labsRoute = LABS.route;
/** The relative path of a Labs route path (for hrefs from the catalogue), or null outside Labs. */
export const labsRelOf = LABS.relOf;
