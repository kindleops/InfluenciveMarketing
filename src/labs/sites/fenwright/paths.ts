/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Every internal link on the site goes through `to()`, so the same source
 * runs under the Labs preview path and standalone at "/". A packaging script
 * (or you) sets BASE_PATH to "" for a standalone app; nothing else changes. */

export const BASE_PATH = "/preview/labs/sites/fenwright";

/** Prefixes a site path ("/projects") with the base path. */
export function to(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (!BASE_PATH) return clean;
  return clean === "/" ? BASE_PATH : `${BASE_PATH}${clean}`;
}

/** The site path for a full pathname, or null when it is outside the site. */
export function sitePath(pathname: string): string | null {
  if (!BASE_PATH) return pathname || "/";
  if (pathname === BASE_PATH) return "/";
  return pathname.startsWith(`${BASE_PATH}/`) ? pathname.slice(BASE_PATH.length) : null;
}
