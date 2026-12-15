/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Labs static files (registry JSON, previews, kit and site downloads) live in
 * labs-static/ at the repository root, outside public/, so no deploy can
 * publish them before a release is approved. In the local preview they are
 * served by the gated route at <LABS_ROUTE_BASE>/files/[...path]. A release
 * moves the approved files to their public home and changes LABS_ROUTE_BASE
 * (doc 23 P7); file URLs follow it. */

/** Where Labs routes are served: the local preview today, the public base after the release decision. */
export const LABS_ROUTE_BASE = "/preview/labs";

/** A Labs file's URL under a given route base. The SEO helper uses it to compute URLs for the release base too. */
export const labsFileAt = (base: string, path: string): string => `${base}/files/${path.replace(/^\/+/, "")}`;

export const labsFile = (path: string): string => labsFileAt(LABS_ROUTE_BASE, path);
