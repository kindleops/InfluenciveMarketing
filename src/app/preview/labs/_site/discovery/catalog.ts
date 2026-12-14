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
/** The poster taken at phone width (4:5), from the resource's own phone layout. */
export const phonePreviewOf = (e: { kind: string; slug: string }) => labsFile(`previews/${e.kind}-${e.slug}-phone.webp`);
/** The poster taken at tablet width (3:4); websites only. */
export const tabletPreviewOf = (e: { kind: string; slug: string }) => labsFile(`previews/${e.kind}-${e.slug}-tablet.webp`);

/** The title without a parenthetical status ("Composer (proof of concept)" is "Composer"); the status shows as a tag. */
export const displayTitle = (e: { title: string }): string => e.title.replace(/\s*\([^)]*\)\s*$/, "");

/** Kind, family and category as one metadata line, e.g. "Component · Cinematic · Optics and materials". */
export function kindLine(e: Entry): string {
  const parts = [KIND_LABEL[e.kind] ?? e.kind];
  if (e.family) parts.push(e.family);
  if (e.category && e.category !== "Brand kit" && e.category !== "Example website") parts.push(e.category);
  return parts.join(" · ");
}

/** The one phrase for terms that are not yet published, used wherever terms are named. */
export const PROPOSED = "proposed terms, pending legal review";

/** Licence as every page states it: code and tokens MIT; brand artwork under proposed terms. */
export function licenceOf(e: Entry): string {
  if (e.kind === "kit") return `Tokens MIT · artwork under ${PROPOSED}`;
  if (e.kind === "site") return `Code MIT · brand assets under ${PROPOSED}`;
  return e.license;
}

export function fileCount(e: Entry): number | null {
  const r = (e as { registry?: { files?: string[] } }).registry;
  return r?.files?.length ?? null;
}

/**
 * The picture on a collection's cover, where the first piece is shown
 * elsewhere already (the glass playground's plate leads the homepage).
 */
const COVER: Record<string, string> = {
  "light-and-glass": "/preview/labs/ui/caustic-field",
};

export function coverOf(c: { slug: string; entries: { entry: Entry }[] }): Entry | undefined {
  return (COVER[c.slug] && byHref(COVER[c.slug])) || c.entries[0]?.entry;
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

/* ---------- short lines ---------- */

/**
 * One line per resource, for labels, menus and search, where the full
 * description would be a paragraph. Each says what the piece does today.
 * A resource without a line here falls back to its description's first
 * sentence.
 */
const LINES: Record<string, string> = {
  "/preview/labs/ui/optical-glass": "Glass bars and panels that refract what sits behind them.",
  "/preview/labs/ui/caustic-field": "The bright net of light on a pool floor, as a background.",
  "/preview/labs/ui/width-axis-headline": "A headline that resolves through its typeface's width axis.",
  "/preview/labs/ui/wipe-comparator": "Before and after, divided by a real slider.",
  "/preview/labs/ui/mega-menu": "Section panels with a preview of the focused link, and a sheet on phones.",
  "/preview/labs/ui/command-palette": "Search and run commands from the keyboard.",
  "/preview/labs/ui/approval-gate": "The moment before a consequential action: confirm, then keep an undo.",
  "/preview/labs/ui/agent-run-log": "Follow an agent's run: plan, tool calls, redactions and retries.",
  "/preview/labs/ui/citation-answer": "An answer whose every claim points at the passage behind it.",
  "/preview/labs/ui/trace-waterfall": "The timed spans of a traced request, read with the keyboard.",
  "/preview/labs/kits/fenwright": "An architecture practice, drawn from its own conventions.",
  "/preview/labs/kits/halvarre": "Skincare from the north, set in cold light.",
  "/preview/labs/sites/fenwright": "The Fenwright practice website, built from the kit's tokens.",
  "/preview/labs/playgrounds/optical-glass": "Drag a lens over type at real indices of refraction.",
  "/preview/labs/playgrounds/composer": "Arrange a hero from Labs parts and export the code.",
  "/preview/labs/tools/oklch-palette": "Perceptual colour scales, checked in a contrast matrix.",
  "/preview/labs/tools/easing-editor": "Curves and springs, with the reduced-motion version beside them.",
  "/preview/labs/tools/share-ready-head": "Title, description and link cards, previewed before a page goes out.",
};

export const lineOf = (e: { href: string; description: string }): string => LINES[e.href] ?? e.description.split(/(?<=\.)\s/)[0];

/** Experimental work is labelled as such wherever it is shown. */
export const isExperimental = (e: { status: string }): boolean => e.status !== "founding collection";

/** The tag shown beside an experimental piece's title, from its status ("Experimental beta"). */
export const statusTag = (e: { status: string }): string => e.status.charAt(0).toUpperCase() + e.status.slice(1);

/** Kind, family and version as one quiet line; the planned-catalogue code goes last, never first. */
export function metaLine(e: Entry): string {
  const parts = [KIND_LABEL[e.kind] ?? e.kind];
  if (e.family) parts.push(e.family);
  parts.push(`v${e.version}`);
  if (e.code) parts.push(e.code);
  return parts.join(" · ");
}

/** Said once, where codes appear in a list: why the numbers have gaps. */
export const CODE_NOTE = "Each piece keeps its number from the planned catalogue, so the numbers have gaps: this collection is the first part of it.";

/* ---------- the gallery hang ---------- */

/** Plate formats, as column spans of a 12-column wall: folio 8, column 4, wide 7, half 6, mid 5, third 4, strip 12. */
export type PlateSize = "folio" | "column" | "wide" | "half" | "mid" | "third" | "strip";

export const SPAN: Record<PlateSize, number> = { folio: 8, column: 4, wide: 7, half: 6, mid: 5, third: 4, strip: 12 };

/** The default order and format of each plate (favourites and any list without its own composition). */
export const HANG: { href: string; size: PlateSize; offset?: boolean }[] = [
  { href: "/preview/labs/playgrounds/optical-glass", size: "folio" },
  { href: "/preview/labs/ui/width-axis-headline", size: "column" },
  { href: "/preview/labs/ui/optical-glass", size: "wide" },
  { href: "/preview/labs/ui/caustic-field", size: "mid" },
  { href: "/preview/labs/ui/wipe-comparator", size: "half" },
  { href: "/preview/labs/tools/easing-editor", size: "half" },
  { href: "/preview/labs/ui/agent-run-log", size: "folio" },
  { href: "/preview/labs/ui/approval-gate", size: "column" },
  { href: "/preview/labs/ui/citation-answer", size: "wide" },
  { href: "/preview/labs/ui/trace-waterfall", size: "mid" },
  { href: "/preview/labs/sites/fenwright", size: "folio" },
  { href: "/preview/labs/kits/fenwright", size: "column" },
  { href: "/preview/labs/kits/halvarre", size: "strip" },
  { href: "/preview/labs/ui/mega-menu", size: "strip" },
  { href: "/preview/labs/ui/command-palette", size: "mid" },
  { href: "/preview/labs/tools/oklch-palette", size: "wide" },
  { href: "/preview/labs/tools/share-ready-head", size: "wide" },
  { href: "/preview/labs/playgrounds/composer", size: "mid" },
];

const HANG_INDEX = new Map(HANG.map((h, i) => [h.href, i]));

/** Entries in hang order; anything the hang does not name follows as a half plate. */
export function hung(entries: Entry[]): { entry: Entry; size: PlateSize; offset: boolean }[] {
  return [...entries]
    .sort((a, b) => (HANG_INDEX.get(a.href) ?? 999) - (HANG_INDEX.get(b.href) ?? 999))
    .map((entry) => {
      const h = HANG[HANG_INDEX.get(entry.href) ?? -1];
      return { entry, size: h?.size ?? "half", offset: false };
    });
}

/**
 * Packs plates into full rows of 12 columns, in order, so the wall has no
 * voids: when the next plate does not fit, the row closes and its plates
 * widen in proportion to fill it. A plate alone on its row spans the row.
 */
export function packRows<T extends { size: PlateSize }>(items: T[]): (T & { span: number })[][] {
  const rows: (T & { span: number })[][] = [];
  let row: (T & { span: number })[] = [];
  let used = 0;
  const close = () => {
    if (!row.length) return;
    const total = row.reduce((n, x) => n + x.span, 0);
    let left = 12;
    row = row.map((x, i) => {
      const span = i === row.length - 1 ? left : Math.max(3, Math.round((x.span / total) * 12));
      left -= span;
      return { ...x, span };
    });
    rows.push(row);
    row = [];
    used = 0;
  };
  for (const it of items) {
    const span = SPAN[it.size];
    if (used + span > 12) close();
    row.push({ ...it, span });
    used += span;
    if (used >= 12) close();
  }
  close();
  return rows;
}

/* ---------- the exhibition ---------- */

/** A place in a room: a resource, or the room's own text set into the wall. */
export type RoomCell = { href: string; span: number } | { text: "sequence" | "note"; span: number };

export type Room = {
  id: "light" | "type" | "agents" | "brands" | "product";
  title: string;
  /** The curator's line, under the title. */
  line: string;
  /** Read this room as a collection (a collection slug), when one matches. */
  collection?: string;
  /** The lead installation: shown largest, first, and live on phones too. */
  lead: { href: string; span: number; ratio: string; aside?: "sequence" | "note" };
  /** The rest of the room, as rows of 12 columns. `ratio` sets the frame height against the room's width. */
  rows: { ratio: string; cells: RoomCell[] }[];
  /** Words set into the wall beside the lead or in a row (no separate panels). */
  sequence?: { href: string; verb: string }[];
  note?: string;
};

export const ROOMS: Room[] = [
  {
    id: "light",
    title: "Light",
    line: "Three studies of light passing through something: the surface of a pool, a bar of glass and a lens.",
    collection: "light-and-glass",
    lead: { href: "/preview/labs/ui/caustic-field", span: 12, ratio: "9 / 21" },
    rows: [
      {
        ratio: "7 / 24",
        cells: [
          { href: "/preview/labs/ui/optical-glass", span: 7 },
          { href: "/preview/labs/playgrounds/optical-glass", span: 5 },
        ],
      },
    ],
  },
  {
    id: "type",
    title: "Type in motion",
    line: "Movement that carries information, each piece with a designed still state for anyone who asks for less of it.",
    collection: "motion-with-purpose",
    lead: { href: "/preview/labs/ui/width-axis-headline", span: 12, ratio: "5 / 14" },
    rows: [
      {
        ratio: "7 / 24",
        cells: [
          { href: "/preview/labs/tools/easing-editor", span: 5 },
          { href: "/preview/labs/ui/wipe-comparator", span: 7 },
        ],
      },
    ],
  },
  {
    id: "agents",
    title: "Agents at work",
    line: "When software acts for someone, the interface shows the work, stops before anything consequential and cites its sources. Example data throughout.",
    collection: "interfaces-for-ai-agents",
    lead: { href: "/preview/labs/ui/agent-run-log", span: 8, ratio: "5 / 13", aside: "sequence" },
    sequence: [
      { href: "/preview/labs/ui/agent-run-log", verb: "Follow the run" },
      { href: "/preview/labs/ui/approval-gate", verb: "Stop before it acts" },
      { href: "/preview/labs/ui/citation-answer", verb: "Check every claim" },
      { href: "/preview/labs/ui/trace-waterfall", verb: "Read the trace" },
    ],
    rows: [
      {
        ratio: "8 / 24",
        cells: [
          { href: "/preview/labs/ui/approval-gate", span: 5 },
          { href: "/preview/labs/ui/citation-answer", span: 7 },
        ],
      },
      { ratio: "5 / 18", cells: [{ href: "/preview/labs/ui/trace-waterfall", span: 12 }] },
    ],
  },
  {
    id: "brands",
    title: "Two fictional brands",
    line: "Complete identities for businesses that do not exist, made to the standard of a real engagement.",
    collection: "brand-launch-fenwright",
    lead: { href: "/preview/labs/sites/fenwright", span: 8, ratio: "5 / 13", aside: "note" },
    note: "Fenwright and Halvarre are invented. Each kit is generated from one palette and one set of rules, so changing a colour redraws every application, and each says it is fictional wherever it appears.",
    rows: [
      {
        ratio: "8 / 24",
        cells: [
          { href: "/preview/labs/kits/fenwright", span: 5 },
          { href: "/preview/labs/kits/halvarre", span: 7 },
        ],
      },
    ],
  },
  {
    id: "product",
    title: "A product's first week",
    line: "Navigation, search, colour and the page head: the parts a product site needs early, and a workbench to try them together.",
    collection: "start-a-product",
    lead: { href: "/preview/labs/ui/mega-menu", span: 12, ratio: "42 / 100" },
    rows: [
      {
        ratio: "7 / 24",
        cells: [
          { href: "/preview/labs/ui/command-palette", span: 5 },
          { href: "/preview/labs/tools/oklch-palette", span: 7 },
        ],
      },
      {
        ratio: "7 / 24",
        cells: [
          { href: "/preview/labs/tools/share-ready-head", span: 7 },
          { href: "/preview/labs/playgrounds/composer", span: 5 },
        ],
      },
    ],
  },
];

/** Every href a room hangs; anything else in the catalogue is hung after the rooms. */
export function roomHrefs(room: Room): string[] {
  return [room.lead.href, ...room.rows.flatMap((r) => r.cells.flatMap((c) => ("href" in c ? [c.href] : [])))];
}

/* ---------- random experiments ---------- */

/**
 * Saved demo states that exist today: each link opens a playground or a
 * component demo with these settings applied through its own URL keys.
 * Component links also say mode=developer, so they open on the live
 * configuration that reads those keys rather than on the Experience.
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
    href: "/preview/labs/ui/caustic-field?light=%23bfe3ff&scale=420&focus=3.2&seed=311&mode=developer",
    title: "A cold pool",
    what: "The caustic field with pale blue light, wide cells and a sharp focus.",
  },
  {
    href: "/preview/labs/ui/caustic-field?light=%23ffb070&ink=%23120a06&scale=180&speed=0.2&focus=1.6&disp=0.4&seed=42&mode=developer",
    title: "Late sun on water",
    what: "The caustic field in warm light with strong dispersion, moving slowly.",
  },
  {
    href: "/preview/labs/ui/optical-glass?plate=paper&tint=%23f3f1ec&n=1.8&thick=40&bezel=28&disp=0.7&mode=developer",
    title: "Heavy glass on paper",
    what: "The optical glass component on the paper plate, with a high index and strong dispersion.",
  },
  {
    href: "/preview/labs/ui/wipe-comparator?o=vertical&start=30&mode=developer",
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
