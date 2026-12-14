/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Every internal link on the site goes through `to()`, so the same source
 * runs under the Labs preview path and standalone at "/". A packaging script
 * (or you) sets BASE_PATH to "" for a standalone app; nothing else changes. */

export const BASE_PATH = "/preview/labs/sites/fenwright";

/* Widened to string so the code below type-checks whatever BASE_PATH is set to. */
const base: string = BASE_PATH;

/** Prefixes a site path ("/projects") with the base path. */
export function to(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (!base) return clean;
  return clean === "/" ? base : `${base}${clean}`;
}

/** The site path for a full pathname, or null when it is outside the site. */
export function sitePath(pathname: string): string | null {
  if (!base) return pathname || "/";
  if (pathname === base) return "/";
  return pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : null;
}
