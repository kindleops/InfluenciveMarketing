/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Paths from before the 15 Dec rename of the fictional architecture
 * practice (docs/labs/20-FICTIONAL-NAMES.md section 6). The old kit, site
 * and collection paths redirect to the new ones, the site's old "fw-"
 * customiser keys become "fh-", and favourites saved under the old paths
 * are rewritten when read. One table, used by the redirect pages and by
 * favorites.ts. */

const OLD = "fenwright";
const NEW = "fenholm";

const PATHS: [RegExp, string][] = [
  [new RegExp(`^/preview/labs/(kits|sites)/${OLD}(?=/|$)`), `/preview/labs/$1/${NEW}`],
  [new RegExp(`^/preview/labs/collections/brand-launch-${OLD}$`), `/preview/labs/collections/brand-launch-${NEW}`],
];

/** The current path for an old one; any other path comes back unchanged. */
export function migratePath(path: string): string {
  for (const [re, to] of PATHS) if (re.test(path)) return path.replace(re, to);
  return path;
}

type Search = Record<string, string | string[] | undefined>;

/** The query string to carry over, with the site's old "fw-" keys renamed "fh-". */
export function migrateQuery(search: Search): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    const k = key.startsWith("fw-") ? `fh-${key.slice(3)}` : key;
    for (const v of Array.isArray(value) ? value : value === undefined ? [] : [value]) q.append(k, v);
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Where an old URL now lives: the new path for `base` plus `rest`, with the query migrated. */
export function legacyTarget(base: "kits" | "sites" | "collections", rest: string[] | undefined, search: Search): string {
  const tail = (rest ?? []).map(encodeURIComponent).join("/");
  const path = base === "collections" ? `/preview/labs/collections/brand-launch-${NEW}` : `/preview/labs/${base}/${NEW}${tail ? `/${tail}` : ""}`;
  return path + migrateQuery(search);
}
