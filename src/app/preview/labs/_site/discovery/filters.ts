import { collectionsOf } from "@/content/labs/collections";
import { ENTRIES, type Entry } from "./catalog";

/* Search and facets shared by the gallery and the index. The state lives in
   the URL (shareable): kind, family, q and fav ("1" = favourites only). */

export type FilterState = { kind: string; family: string; q: string; fav: boolean };

export const KINDS: { id: string; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "component", label: "Components" },
  { id: "tool", label: "Tools" },
  { id: "kit", label: "Brand kits" },
  { id: "site", label: "Websites" },
  { id: "playground", label: "Playgrounds" },
];

export const FAMILIES = ["all", ...new Set(ENTRIES.filter((e) => e.kind === "component" && e.family).map((e) => e.family as string))];

/** Clamps a state read from a link to values that exist. */
export function acceptFilters<T extends FilterState>(n: T): T {
  return {
    ...n,
    kind: KINDS.some((k) => k.id === n.kind) ? n.kind : "all",
    family: FAMILIES.includes(n.family) ? n.family : "all",
    q: n.q.slice(0, 60),
  };
}

function haystack(e: Entry): string {
  return [e.title, e.description, e.family, e.category, e.code, ...e.tags, ...collectionsOf(e.href).map((c) => c.title)].join(" ").toLowerCase();
}

export function matches(e: Entry, q: string): boolean {
  if (!q) return true;
  const hay = haystack(e);
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

export function applyFilters(entries: Entry[], f: FilterState, favorites: readonly string[]): Entry[] {
  return entries.filter(
    (e) =>
      (f.kind === "all" || e.kind === f.kind) &&
      // A component family narrows to components of that family.
      (f.family === "all" || e.family === f.family) &&
      (!f.fav || favorites.includes(e.href)) &&
      matches(e, f.q),
  );
}
