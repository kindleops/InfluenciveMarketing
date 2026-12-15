/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The Labs SEO manifest, for scripts/labs-seo.mjs: every Labs page with the
 * title, description and canonical it should render, and the sitemap
 * proposal (released only, and the full list a release would produce).
 *
 * ?mode=release builds the SEO helper a second time, in this process, for the
 * public route base (/labs), and returns what every page's metadata,
 * structured data and links would be there, so the check can confirm that
 * changing the base alone resolves every page and leaves no /preview URL.
 * &released= picks which resources and Labs Pro products count as released:
 * "catalogue" (the release dates, and products with status "active"; the
 * default), "all", or "some" (every other one, to test a partial release).
 *
 * Route handlers do not run layouts, so this repeats both Labs gates, as the
 * files route does: the Stage 3 preview switch, and a development server with
 * no hosted environment. Anything else is a 404. */

import { notFound } from "next/navigation";
import catalog from "@/content/labs/catalog.generated.json";
import { COLLECTIONS } from "@/content/labs/collections";
import lastmodFile from "@/content/labs/lastmod.generated.json";
import { BASE_PATH as FENHOLM_BASE_PATH } from "@/labs/sites/fenholm/paths";
import { routes } from "@/labs/sites/fenholm/routes";
import { stage3Preview } from "@/server/env-guard";
import { hostedEnv } from "@/server/platform";
import { FENHOLM_PAGES } from "../_site/seo-fenholm";
import { PRODUCTS, type Product } from "@/content/labs/products";
import { PRO as PRO_PATH } from "../_site/pro/data";
import { FENHOLM_REL, LABS, LABS_PUBLIC_BASE, LABS_ROUTE_BASE, PREVIEW_TITLE_MARK, PRO_REL, UNDER_PREVIEW, createLabsSeo, entryRel, type Entry } from "../_site/seo";

const json = (body: unknown) =>
  new Response(JSON.stringify(body, null, 2), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });

/** Where other Labs data names a route, it must agree with LABS_ROUTE_BASE; the route move (doc 23 P7) changes them together. */
function consistency(): string[] {
  const out: string[] = [];
  for (const e of catalog as Entry[])
    if (e.href !== LABS.route(entryRel(e))) out.push(`catalogue entry ${e.kind}:${e.slug} has href ${e.href}, expected ${LABS.route(entryRel(e))}`);
  const hrefs = new Set((catalog as Entry[]).map((e) => e.href));
  for (const c of COLLECTIONS) for (const i of c.items) if (!hrefs.has(i.href)) out.push(`collection ${c.slug} lists ${i.href}, which is not in the catalogue`);
  if (PRO_PATH !== LABS.route(PRO_REL)) out.push(`src/app/preview/labs/_site/pro/data.ts PRO is ${PRO_PATH}, expected ${LABS.route(PRO_REL)}`);
  if (FENHOLM_BASE_PATH !== LABS.route(FENHOLM_REL)) out.push(`src/labs/sites/fenholm/paths.ts BASE_PATH is ${FENHOLM_BASE_PATH}, expected ${LABS.route(FENHOLM_REL)}`);
  const rels = new Set(FENHOLM_PAGES.map((p) => p.rel));
  for (const k of Object.keys((lastmodFile as { pages: Record<string, unknown> }).pages))
    if (!rels.has(k)) out.push(`lastmod.generated.json has ${k}, which is not a Labs page (run --lastmod)`);
  return out;
}

const mustLink = (rel: string) => {
  const p = LABS.page(rel, FENHOLM_PAGES);
  // Labs Pro: the index links to every product, and each product back to the index.
  if (p.kind === "pro") return LABS.pages.filter((x) => x.kind === "product").map((x) => x.path);
  if (p.kind === "product") return [LABS.route(PRO_REL)];
  const l = LABS.links(rel);
  return [...l.related.map((e) => e.href), ...l.collections.map((c) => c.href), ...(l.index ? [l.index.href] : []), ...(l.service ? [l.service.href] : [])];
};

function preview() {
  return {
    routeBase: LABS_ROUTE_BASE,
    publicBase: LABS_PUBLIC_BASE,
    previewTitleMark: UNDER_PREVIEW ? PREVIEW_TITLE_MARK : "",
    /** Below this many words of text in <main>, an indexable page is thin: an error when it is marked ready, a warning when not. */
    thinWords: 150,
    /** Labs URLs that are not pages: files and this manifest. */
    notPages: [`${LABS_ROUTE_BASE}/files`, `${LABS_ROUTE_BASE}/seo.json`],
    consistency: consistency(),
    pages: FENHOLM_PAGES.map((p) => ({
      rel: p.rel,
      path: p.path,
      kind: p.kind,
      fullTitle: p.fullTitle,
      description: p.description,
      publicPath: LABS.publicPath(p.rel),
      canonicalPath: LABS.publicPath(p.canonical),
      indexable: p.indexable,
      nofollow: Boolean(p.nofollow),
      ready: p.ready,
      index: p.index,
      sources: p.sources,
      /** Links a resource page must carry: related resources, its collections, its index and its service. */
      mustLink: mustLink(p.rel),
    })),
    sitemap: { released: LABS.sitemap(), atRelease: LABS.sitemap({ releasedOnly: false }) },
  };
}

/** Which resources and Labs Pro products count as released in each release-mode build. */
const RELEASED: Record<string, { released: (e: Entry) => boolean; proReleased: (p: Product) => boolean }> = {
  catalogue: { released: (e) => Boolean(e.released), proReleased: (p) => p.status === "active" },
  all: { released: () => true, proReleased: () => true },
  some: { released: (e) => ((catalog as Entry[]).indexOf(e) & 1) === 0, proReleased: (p) => (PRODUCTS.indexOf(p) & 1) === 0 },
};

function release(which: string) {
  const rule = RELEASED[which];
  if (!rule) return { error: `unknown released=${which}; use ${Object.keys(RELEASED).join(", ")}` };
  const seo = createLabsSeo({ routeBase: LABS_PUBLIC_BASE, ...rule });
  const pages = [...seo.pages, ...seo.sitePages(routes)];
  return {
    routeBase: seo.routeBase,
    released: which,
    partial: seo.partial,
    pages: pages.map((p) => {
      const out: Record<string, unknown> = { rel: p.rel, path: p.path, kind: p.kind, publicPath: seo.publicPath(p.rel), indexable: p.indexable, nofollow: Boolean(p.nofollow), live: seo.releasedPage(p) };
      try {
        out.metadata = seo.metadata(p.rel, pages);
        out.jsonLd = seo.jsonLd(p.rel, pages);
        out.links = seo.links(p.rel);
      } catch (e) {
        out.error = e instanceof Error ? e.message : String(e);
      }
      return out;
    }),
    sitemap: seo.sitemap(),
  };
}

export async function GET(req: Request) {
  if (!stage3Preview() || process.env.NODE_ENV !== "development" || hostedEnv() !== null) notFound();
  const q = new URL(req.url).searchParams;
  return json(q.get("mode") === "release" ? release(q.get("released") ?? "catalogue") : preview());
}
