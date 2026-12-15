/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The Labs SEO manifest, for scripts/labs-seo.mjs: every Labs page with the
 * title, description and canonical it should render, and the sitemap
 * proposal (released only, and the full list a release would produce).
 * Route handlers do not run layouts, so this repeats both Labs gates, as the
 * files route does: the Stage 3 preview switch, and a development server with
 * no hosted environment. Anything else is a 404. */

import { notFound } from "next/navigation";
import { stage3Preview } from "@/server/env-guard";
import { hostedEnv } from "@/server/platform";
import { FENHOLM_PAGES } from "../_site/seo-fenholm";
import { LABS_ROUTE_BASE, PREVIEW_TITLE_MARK, UNDER_PREVIEW, labsLinks, labsSitemap, publicPath } from "../_site/seo";

export async function GET() {
  if (!stage3Preview() || process.env.NODE_ENV !== "development" || hostedEnv() !== null) notFound();
  const body = {
    routeBase: LABS_ROUTE_BASE,
    previewTitleMark: UNDER_PREVIEW ? PREVIEW_TITLE_MARK : "",
    /** Below this many words of text in <main>, an indexable page is reported as thin. */
    thinWords: 150,
    /** Labs URLs that are not pages: files and this manifest. */
    notPages: [`${LABS_ROUTE_BASE}/files`, `${LABS_ROUTE_BASE}/seo.json`],
    pages: FENHOLM_PAGES.map((p) => ({
      path: p.path,
      kind: p.kind,
      fullTitle: p.fullTitle,
      description: p.description,
      publicPath: publicPath(p.path),
      canonicalPath: publicPath(p.canonical),
      indexable: p.indexable,
      index: p.index,
      sources: p.sources,
      /** Links a resource page must carry: related resources, its collections, its index and its service. */
      mustLink: (() => {
        const l = labsLinks(p.path);
        return [...l.related.map((e) => e.href), ...l.collections.map((c) => c.href), ...(l.index ? [l.index.href] : []), ...(l.service ? [l.service.href] : [])];
      })(),
    })),
    sitemap: { released: labsSitemap(), atRelease: labsSitemap({ releasedOnly: false }) },
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}
