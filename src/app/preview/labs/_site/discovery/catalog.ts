import catalog from "@/content/labs/catalog.generated.json";
import { COLLECTIONS, type Collection } from "@/content/labs/collections";
import { labsFile } from "@/labs/static-path";

/* Discovery helpers shared by the gallery, the index, collections, releases
   and favourites. Everything is derived from the generated catalogue, so a new
   resource appears here without hand-editing (the gallery hang below only
   chooses plate sizes; an entry it does not name gets a standard plate). */

export type Entry = (typeof catalog)[number];
export const ENTRIES = catalog as Entry[];
const BY_HREF = new Map(ENTRIES.map((e) => [e.href, e]));

export const byHref = (href: string): Entry | undefined => BY_HREF.get(href);

export const KIND_LABEL: Record<string, string> = { component: "Component", tool: "Tool", playground: "Playground", kit: "Brand kit", site: "Example website" };
export const KIND_PLURAL: Record<string, string> = { component: "Components", tool: "Tools", playground: "Playgrounds", kit: "Brand kits", site: "Example websites" };
export const KIND_ORDER = ["component", "playground", "kit", "site", "tool"];

export const previewOf = (e: { kind: string; slug: string }) => labsFile(`previews/${e.kind}-${e.slug}.webp`);

/** Kind, family and category as one metadata line, e.g. "Component · Cinematic · Optics and materials". */
export function kindLine(e: Entry): string {
  const parts = [KIND_LABEL[e.kind] ?? e.kind];
  if (e.family) parts.push(e.family);
  if (e.category && e.category !== "Brand kit" && e.category !== "Example website") parts.push(e.category);
  return parts.join(" · ");
}

/** Licence as the pages state it (kit terms are proposed, pending counsel). */
export function licenceOf(e: Entry): string {
  return e.kind === "kit" ? "Proposed kit terms · tokens MIT" : e.license;
}

export function fileCount(e: Entry): number | null {
  const r = (e as { registry?: { files?: string[] } }).registry;
  return r?.files?.length ?? null;
}

/** Only collections whose items all still exist, with dead hrefs dropped. */
export function liveCollections(): (Collection & { entries: { entry: Entry; note: string }[] })[] {
  return COLLECTIONS.map((c) => ({
    ...c,
    entries: c.items.flatMap((i) => {
      const entry = byHref(i.href);
      return entry ? [{ entry, note: i.note }] : [];
    }),
  })).filter((c) => c.entries.length > 0);
}

/**
 * Related resources, by evidence rather than popularity: sharing a curated
 * collection counts most, then the same family or category, then shared tags.
 * Ties keep catalogue order. Never the entry itself.
 */
export function related(e: Entry, limit = 3): Entry[] {
  const mine = COLLECTIONS.filter((c) => c.items.some((i) => i.href === e.href));
  const tags = new Set(e.tags.map((t) => t.toLowerCase()));
  const scored = ENTRIES.filter((x) => x.href !== e.href).map((x, order) => {
    let score = 0;
    for (const c of mine) if (c.items.some((i) => i.href === x.href)) score += 4;
    if (e.family && x.family === e.family) score += 2;
    if (e.category && x.category === e.category) score += 2;
    for (const t of x.tags) if (tags.has(t.toLowerCase())) score += 1;
    // A brand's kit and its website belong together.
    if (e.slug === x.slug && e.kind !== x.kind) score += 5;
    return { x, score, order };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((s) => s.x);
}

/* ---------- the gallery hang ---------- */

/** Plate formats, in a 12-column grid: folio 8, column 4 (tall), wide 7, half 6, mid 5, third 4, strip 12. */
export type PlateSize = "folio" | "column" | "wide" | "half" | "mid" | "third" | "strip";

/** The exhibition order and format of each plate. */
export const HANG: { href: string; size: PlateSize; offset?: boolean }[] = [
  { href: "/preview/labs/ui/optical-glass", size: "folio" },
  { href: "/preview/labs/ui/width-axis-headline", size: "column" },
  { href: "/preview/labs/ui/wipe-comparator", size: "wide" },
  { href: "/preview/labs/tools/oklch-palette", size: "mid", offset: true },
  { href: "/preview/labs/ui/mega-menu", size: "half" },
  { href: "/preview/labs/ui/approval-gate", size: "half", offset: true },
  { href: "/preview/labs/ui/caustic-field", size: "strip" },
  { href: "/preview/labs/kits/halvarre", size: "mid" },
  { href: "/preview/labs/playgrounds/optical-glass", size: "wide", offset: true },
  { href: "/preview/labs/ui/command-palette", size: "third" },
  { href: "/preview/labs/tools/easing-editor", size: "third", offset: true },
  { href: "/preview/labs/ui/agent-run-log", size: "third" },
  { href: "/preview/labs/kits/fenwright", size: "wide" },
  { href: "/preview/labs/ui/citation-answer", size: "mid", offset: true },
  { href: "/preview/labs/sites/fenwright", size: "folio" },
  { href: "/preview/labs/ui/trace-waterfall", size: "column" },
  { href: "/preview/labs/tools/share-ready-head", size: "strip" },
];

const HANG_INDEX = new Map(HANG.map((h, i) => [h.href, i]));

/** Entries in hang order; anything the hang does not name follows as a mid plate. */
export function hung(entries: Entry[]): { entry: Entry; size: PlateSize; offset: boolean }[] {
  return [...entries]
    .sort((a, b) => (HANG_INDEX.get(a.href) ?? 999) - (HANG_INDEX.get(b.href) ?? 999))
    .map((entry) => {
      const h = HANG[HANG_INDEX.get(entry.href) ?? -1];
      return { entry, size: h?.size ?? "mid", offset: Boolean(h?.offset) };
    });
}

/* ---------- random experiments ---------- */

/**
 * Saved demo states that exist today: each link opens a playground or a
 * component demo with these settings applied through its own URL keys.
 * "Random experiment" picks one of these, nothing else.
 */
export const EXPERIMENTS: { href: string; title: string; what: string }[] = [
  {
    href: "/preview/labs/playgrounds/optical-glass?tone=obsidian&size=220&bezel=46&n=2.42&thick=40&disp=0.09&spec=1.4",
    title: "Diamond on obsidian",
    what: "The optical glass playground with a diamond lens (index 2.42) over dark type.",
  },
  {
    href: "/preview/labs/playgrounds/optical-glass?size=170&bezel=85&n=1.333&thick=46&disp=0.008&spec=1.3",
    title: "A drop of water",
    what: "The playground with a small water lens (index 1.333): less bending, a bright rim.",
  },
  {
    href: "/preview/labs/playgrounds/optical-glass?tone=obsidian&shape=slab&size=300&bezel=40&n=1.62&thick=64&disp=0.12&spec=0.8&profile=chamfer",
    title: "A flint bar",
    what: "The playground with a chamfered slab of flint glass (index 1.62), dispersion turned up.",
  },
  {
    href: "/preview/labs/playgrounds/optical-glass?shape=pill&size=250&bezel=70&n=1.46&thick=52&disp=0.03&frost=5&spec=0.5&profile=squircle",
    title: "Frosted quartz",
    what: "The playground with a frosted quartz pill (index 1.46).",
  },
  {
    href: "/preview/labs/ui/caustic-field?light=%23bfe3ff&scale=420&focus=3.2&seed=311",
    title: "A cold pool",
    what: "The caustic field with pale blue light, wide cells and a sharp focus.",
  },
  {
    href: "/preview/labs/ui/caustic-field?light=%23ffb070&ink=%23120a06&scale=180&speed=0.2&focus=1.6&disp=0.4&seed=42",
    title: "Late sun on water",
    what: "The caustic field in warm light with strong dispersion, moving slowly.",
  },
  {
    href: "/preview/labs/ui/optical-glass?plate=paper&tint=%23f3f1ec&n=1.8&thick=40&bezel=28&disp=0.7",
    title: "Heavy glass on paper",
    what: "The optical glass component on the paper plate, with a high index and strong dispersion.",
  },
  {
    href: "/preview/labs/ui/wipe-comparator?o=vertical&start=30",
    title: "A vertical wipe",
    what: "The wipe comparator turned on its side, starting near the top.",
  },
  {
    href: "/preview/labs/ui/approval-gate?mode=click&undo=5&destructive=0",
    title: "A quick confirmation",
    what: "The approval gate as a two-press confirmation with a short undo window.",
  },
  {
    href: "/preview/labs/tools/easing-editor?mode=spring&k=300&c=12",
    title: "A lively spring",
    what: "The easing editor with a stiff, lightly damped spring.",
  },
];
