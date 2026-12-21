import type { Intent, OrganicSite, Slot } from "./types";

/*
 * The instrument's model: one example site's page graph (the same shape in
 * every industry, ./types.ts), the nine stages of the work, and where each
 * stage puts every node. Positions are shares of the graph's box (0 to 1),
 * for a wide box (desktop and tablet) and a tall one (phone). The graph is
 * one persistent object: a stage moves the same nodes, it never swaps them.
 */

export const SLOTS: Slot[] = [
  "home",
  "p1",
  "p2",
  "p3",
  "c11",
  "c12",
  "c13",
  "c21",
  "c22",
  "c23",
  "c31",
  "c32",
  "c33",
  "bio",
  "cost",
  "book",
  "blog",
  "tag",
  "dup",
  "redirect",
  "gone",
  "blocked",
  "orphan",
];

/** Everything drawn: the pages, four query anchors and the goal. */
export type NodeId = Slot | "q0" | "q1" | "q2" | "q3" | "goal";
export const QUERIES = ["q0", "q1", "q2", "q3"] as const;
export const NODES: NodeId[] = [...SLOTS, ...QUERIES, "goal"];

export type Kind = "root" | "pillar" | "page" | "issue" | "query" | "goal";
export function kindOf(id: NodeId): Kind {
  if (id === "home") return "root";
  if (id === "p1" || id === "p2" || id === "p3") return "pillar";
  if (id === "goal") return "goal";
  if (id.startsWith("q")) return "query";
  if (ISSUES.includes(id as Slot)) return "issue";
  return "page";
}

export const ISSUES: Slot[] = ["dup", "redirect", "gone", "blocked", "tag", "orphan"];

/* ---- Stages ---------------------------------------------------------------- */

export type BeatKey = "crawl" | "intent" | "architecture" | "links" | "schema" | "index" | "result" | "revision" | "attribution";

export type Beat = {
  key: BeatKey;
  name: string;
  title: string;
  /** One or two sentences: what the stage does, and why. */
  line: (s: OrganicSite) => string;
  /** Autoplay: how long the guided run stays, ms. */
  ms: number;
};

export const BEATS: Beat[] = [
  {
    key: "crawl",
    name: "Crawl",
    title: "Read the site the way a crawler does",
    line: () =>
      "A crawler starts at the home page and follows every internal link, recording each URL's status, how many clicks deep it sits and what it says about itself. Anything a link never reaches is found only through the sitemap, if at all.",
    ms: 8200,
  },
  {
    key: "intent",
    name: "Intent",
    title: "Group the searches by what the searcher wants",
    line: () =>
      "The same pages, regrouped around the searches they answer: questions, comparisons, decisions and the business's own name. Each group gets one page that answers it best, so two pages never compete for the same search.",
    ms: 7000,
  },
  {
    key: "architecture",
    name: "Architecture",
    title: "Pillars, the pages under them, and a path to each",
    line: () =>
      "Each service becomes a pillar page with the questions under it, and every page sits within three clicks of the home page. Shared pages, such as the bio, the cost page and the booking page, are reached from all of them.",
    ms: 6000,
  },
  {
    key: "links",
    name: "Links",
    title: "Weigh the internal links and rescue the orphans",
    line: () =>
      "Links carry both crawlers and readers. The audit counts the links into each page, finds a valuable page nothing links to, a dead link and an old URL still linked through a redirect, then fixes all three.",
    ms: 7000,
  },
  {
    key: "schema",
    name: "Schema",
    title: "Validate the structured data against the page",
    line: () =>
      "Structured data describes the page to machines in JSON-LD. It is validated property by property, and it has to say only what a reader can see on the page.",
    ms: 7000,
  },
  {
    key: "index",
    name: "Index & vitals",
    title: "What is indexed, and how fast it loads",
    line: () =>
      "Every URL ends up indexed, excluded on purpose or needing attention. Loading speed, responsiveness and layout stability are measured on the template every page of a type shares, so one fix reaches all of them.",
    ms: 7000,
  },
  {
    key: "result",
    name: "Result",
    title: "Preview the result a searcher reads",
    line: () =>
      "The title tag, the description and the URL become the result a searcher reads before they click. Each search is answered by the page built for it. A preview shows how a result reads, not where it will rank.",
    ms: 7400,
  },
  {
    key: "revision",
    name: "Revision",
    title: "Revised with the expert who signs it off",
    line: (s) =>
      `Pages that advise people are written to be checked. The ${s.revision.reviewer.toLowerCase()} reviews every claim, the draft changes where they say so, and the published page shows who reviewed it and when.`,
    ms: 8600,
  },
  {
    key: "attribution",
    name: "Attribution",
    title: "Follow a search to the outcome it started",
    line: (s) =>
      `The measure is ${s.outcome}, not a position. Each one is traced back to the search and the page that started the visit, counted without collecting anything personal.`,
    ms: 7600,
  },
];

/* ---- The graph ------------------------------------------------------------- */

export type Edge = { a: NodeId; b: NodeId; w: number };

/** Internal links before the work: [from, to, how many links]. */
const LINKS_BEFORE: [Slot, Slot, number][] = [
  ["home", "p1", 3],
  ["home", "p2", 2],
  ["home", "p3", 2],
  ["home", "bio", 1],
  ["home", "cost", 1],
  ["home", "book", 3],
  ["home", "blog", 1],
  ["home", "blocked", 1],
  ["p1", "c11", 2],
  ["p1", "c12", 1],
  ["p1", "c13", 1],
  ["p1", "bio", 1],
  ["p1", "book", 2],
  ["p2", "c21", 1],
  ["p2", "c22", 1],
  ["p2", "c23", 1],
  ["p2", "book", 1],
  ["p3", "c31", 1],
  ["p3", "c32", 1],
  ["p3", "c33", 1],
  ["p3", "book", 1],
  ["c11", "cost", 1],
  ["c11", "dup", 1],
  ["c12", "p1", 1],
  ["c13", "p1", 1],
  ["c21", "cost", 1],
  ["c22", "p2", 1],
  ["c31", "cost", 1],
  ["c32", "p3", 1],
  ["bio", "book", 1],
  ["cost", "book", 1],
  ["blog", "redirect", 1],
  ["blog", "gone", 1],
  ["blog", "tag", 1],
];

/** What the work changes: links added, and links removed. */
const LINKS_ADDED: [Slot, Slot, number][] = [
  ["p1", "orphan", 1],
  ["c11", "orphan", 1],
  ["orphan", "book", 1],
  ["blog", "c12", 1],
  ["blog", "p1", 1],
  ["c12", "c13", 1],
  ["c22", "c23", 1],
];
const LINKS_REMOVED: [Slot, Slot][] = [
  ["blog", "redirect"],
  ["blog", "gone"],
];

export function linksOf(fixed: boolean): Edge[] {
  const base = LINKS_BEFORE.filter(([a, b]) => !fixed || !LINKS_REMOVED.some(([x, y]) => x === a && y === b));
  return [...base, ...(fixed ? LINKS_ADDED : [])].map(([a, b, w]) => ({ a, b, w }));
}

/** The hierarchy the architecture stage draws: parent to child. */
export const TREE: [Slot, Slot][] = [
  ["home", "p1"],
  ["home", "p2"],
  ["home", "p3"],
  ["p1", "c11"],
  ["p1", "c12"],
  ["p1", "c13"],
  ["p1", "orphan"],
  ["p2", "c21"],
  ["p2", "c22"],
  ["p2", "c23"],
  ["p3", "c31"],
  ["p3", "c32"],
  ["p3", "c33"],
  ["home", "blog"],
];

/** Which query group each search target belongs to (by the cluster's index). */
export const MEMBERS: Slot[][] = [
  ["c12", "c13", "c22", "c23", "c32", "c33", "blog"],
  ["c11", "c21", "c31", "cost"],
  ["p1", "p2", "p3", "book", "orphan"],
  ["home", "bio"],
];
export function clusterOf(id: NodeId) {
  return MEMBERS.findIndex((m) => m.includes(id as Slot));
}

/** The order and depth a crawl reaches each URL, following links only; the rest come from the sitemap. */
export function crawlOrder(fixed: boolean) {
  const links = linksOf(fixed);
  const depth = new Map<Slot, number>([["home", 0]]);
  const order: { id: Slot; from: Slot | null; depth: number | null }[] = [{ id: "home", from: null, depth: 0 }];
  for (let i = 0; i < order.length; i++) {
    const at = order[i].id;
    for (const l of links) {
      if (l.a !== at) continue;
      const b = l.b as Slot;
      if (depth.has(b)) continue;
      depth.set(b, depth.get(at)! + 1);
      order.push({ id: b, from: at, depth: depth.get(at)! + 1 });
    }
  }
  for (const s of SLOTS) if (!depth.has(s)) order.push({ id: s, from: null, depth: null });
  return order;
}

/* ---- What each URL says ---------------------------------------------------- */

export type Tone = "ok" | "warn" | "bad" | "info" | "muted";

/** The status a crawl records. */
export function statusOf(id: Slot, s: OrganicSite, fixed: boolean): { code: string; text: string; tone: Tone } {
  const p1 = s.pages.p1.path;
  switch (id) {
    case "dup":
      return { code: "200", text: `Canonical to ${p1}`, tone: "info" };
    case "redirect":
      return { code: "301", text: `Redirects to ${p1}`, tone: fixed ? "muted" : "warn" };
    case "gone":
      return { code: "404", text: fixed ? "Not found, no links left" : "Not found, still linked", tone: fixed ? "muted" : "bad" };
    case "blocked":
      return { code: "—", text: "Blocked by robots.txt", tone: "muted" };
    case "tag":
      return { code: "200", text: "noindex", tone: "muted" };
    case "orphan":
      return fixed ? { code: "200", text: "OK", tone: "ok" } : { code: "200", text: "Sitemap only", tone: "warn" };
    default:
      return { code: "200", text: "OK", tone: "ok" };
  }
}

export type Lane = 0 | 1 | 2;
export const LANES = ["Indexed", "Excluded on purpose", "Needs attention"] as const;

/** Index coverage, in Search Console's words. */
export function indexOf(id: Slot, fixed: boolean): { lane: Lane; state: string } {
  switch (id) {
    case "dup":
      return { lane: 1, state: "Alternate page with proper canonical tag" };
    case "redirect":
      return { lane: 1, state: "Page with redirect" };
    case "blocked":
      return { lane: 1, state: "Blocked by robots.txt" };
    case "tag":
      return { lane: 1, state: "Excluded by ‘noindex’ tag" };
    case "gone":
      return fixed ? { lane: 1, state: "Not found (404), nothing links to it" } : { lane: 2, state: "Not found (404), still linked" };
    case "orphan":
      return fixed ? { lane: 0, state: "Indexed" } : { lane: 2, state: "Discovered, currently not indexed" };
    case "blog":
      return fixed ? { lane: 0, state: "Indexed" } : { lane: 2, state: "Crawled, currently not indexed" };
    default:
      return { lane: 0, state: "Indexed" };
  }
}

export const INTENT_TONE: Record<Intent, string> = {
  Informational: "q0",
  Commercial: "q1",
  Transactional: "q2",
  Navigational: "q3",
};

/* ---- Layouts --------------------------------------------------------------- */

/** A node's place in one stage: position, label side, presence. */
export type Spot = { x: number; y: number; a: "r" | "l" | "t" | "b"; o: number; lab: boolean; s: number };
export type Layout = Record<NodeId, Spot>;
export type Mode = "wide" | "tall";

const spot = (x: number, y: number, a: Spot["a"] = "r", o = 1, lab = true, s = 1): Spot => ({ x, y, a, o, lab, s });

/** Hidden nodes rest where they will appear, so they grow out of their place. */
function hide(l: Partial<Layout>, ids: NodeId[], at: (id: NodeId) => [number, number]) {
  for (const id of ids) {
    const [x, y] = at(id);
    l[id] = spot(x, y, "r", 0, false, 0.6);
  }
}

/* The crawl: rings of click depth around the home page. */
export function ringsFor(mode: Mode) {
  const wide = mode === "wide";
  const aspect = wide ? 1.75 : 0.78;
  const [cx, cy] = wide ? [0.5, 0.52] : [0.5, 0.54];
  return (wide ? [0.25, 0.43] : [0.2, 0.37]).map((r) => ({ cx, cy, rx: r / aspect, ry: r }));
}
/* Labels that would meet their neighbours' at the bottom of the rings turn aside. */
const ANCHOR: Partial<Record<Slot, Spot["a"]>> = { p3: "r", gone: "l" };

function crawl(mode: Mode, fixed: boolean): Layout {
  const wide = mode === "wide";
  const aspect = wide ? 1.75 : 0.78;
  const [cx, cy] = wide ? [0.5, 0.52] : [0.5, 0.54];
  const r1 = wide ? 0.25 : 0.2;
  const r2 = wide ? 0.43 : 0.37;
  const l: Partial<Layout> = {};
  const put = (id: NodeId, deg: number, r: number) => {
    const t = (deg * Math.PI) / 180;
    const c = Math.cos(t);
    const sn = Math.sin(t);
    const x = cx + (r * c) / aspect;
    /* On a phone, labels near either edge turn inward. */
    const edge: Spot["a"] | undefined = wide ? ANCHOR[id as Slot] : x > 0.62 ? "l" : x < 0.3 ? "r" : undefined;
    const a: Spot["a"] = edge ?? (c > 0.42 ? "r" : c < -0.42 ? "l" : sn < 0 ? "t" : "b");
    l[id] = spot(cx + (r * c) / aspect, cy + r * sn, a, 1, wide || KEY.includes(id as Slot));
  };
  l.home = spot(cx, cy, "b", 1, true, 1);
  const ring1: [Slot, number][] = [
    ["bio", -152],
    ["p1", -118],
    ["cost", -80],
    ["p2", -38],
    ["book", 4],
    ["p3", 70],
    ["tag", 110],
    ["blog", 140],
    ["blocked", 160],
  ];
  const ring2: [Slot, number][] = [
    ["dup", -176],
    ["c11", -156],
    ["c12", -122],
    ["c13", -94],
    ["c21", -62],
    ["c22", -34],
    ["c23", -6],
    ["c31", 22],
    ["c32", 48],
    ["c33", 76],
    ["gone", 112],
    ["redirect", 146],
  ];
  for (const [id, d] of ring1) put(id, d, r1);
  for (const [id, d] of ring2) put(id, d, r2);
  // Once linked from its pillar, the orphan joins the second ring; until then it sits apart, found through the sitemap.
  if (fixed) put("orphan", -140, r2 + (wide ? 0.06 : 0.07));
  else l.orphan = wide ? spot(0.96, 0.92, "l") : spot(0.9, 0.06, "l");
  hide(l, [...QUERIES, "goal"], () => [cx, cy]);
  return l as Layout;
}

/** On a phone, the graph labels only these (and whichever node is chosen). */
const KEY: Slot[] = ["home", "p1", "p2", "p3", "orphan", "gone"];

/* Intent: four groups of searches, each a column: the query, then the pages that answer it. */
function intent(mode: Mode): Layout {
  const wide = mode === "wide";
  const l: Partial<Layout> = {};
  // Each group: where its query sits, and where its first page goes.
  const groups: { at: [number, number]; first: number; row: number }[] = wide
    ? [0, 1, 2, 3].map((i) => ({ at: [0.01 + i * 0.25, 0.04] as [number, number], first: 0.19, row: 0.088 }))
    : [
        { at: [0.02, 0.03], first: 0.15, row: 0.054 },
        { at: [0.52, 0.03], first: 0.15, row: 0.054 },
        { at: [0.52, 0.54], first: 0.68, row: 0.054 },
        { at: [0.02, 0.6], first: 0.74, row: 0.054 },
      ];
  groups.forEach((g, i) => {
    l[`q${i}` as NodeId] = spot(g.at[0], g.at[1], "r");
    MEMBERS[i].forEach((id, k) => {
      l[id] = spot(g.at[0] + (wide ? 0.022 : 0.05), g.first + k * g.row, "r");
    });
  });
  // Not search targets: set aside, small and quiet.
  const aside: Slot[] = ["dup", "redirect", "gone", "blocked", "tag"];
  aside.forEach((id, k) => {
    l[id] = wide ? spot(0.53 + k * 0.03, 0.95, "r", 0.32, false, 0.7) : spot(0.62 + k * 0.06, 0.985, "r", 0.32, false, 0.7);
  });
  hide(l, ["goal"], () => (wide ? [0.9, 0.5] : [0.5, 0.9]));
  return l as Layout;
}

/* Architecture: the tree of pillars and the pages under them. */
function architecture(mode: Mode): Layout {
  const wide = mode === "wide";
  const l: Partial<Layout> = {};
  if (wide) {
    l.home = spot(0.04, 0.07, "r");
    l.blog = spot(0.38, 0.07, "r");
    l.tag = spot(0.7, 0.07, "r", 0.8);
    const px = [0.04, 0.35, 0.66];
    (["p1", "p2", "p3"] as Slot[]).forEach((p, i) => {
      l[p] = spot(px[i], 0.25, "r");
      const kids = [`c${i + 1}1`, `c${i + 1}2`, `c${i + 1}3`] as Slot[];
      kids.forEach((c, k) => (l[c] = spot(px[i] + 0.035, 0.37 + k * 0.105, "r")));
    });
    l.orphan = spot(0.075, 0.685, "r");
    l.bio = spot(0.04, 0.91, "r");
    l.cost = spot(0.35, 0.91, "r");
    l.book = spot(0.66, 0.91, "r");
    (["dup", "redirect", "gone", "blocked"] as Slot[]).forEach((id, k) => (l[id] = spot(0.955, 0.36 + k * 0.08, "l", 0.3, false, 0.7)));
  } else {
    /* Inset from the edge, so the links that bow left still have room on screen. */
    const x0 = 0.075;
    const x1 = 0.155;
    l.home = spot(x0, 0.03, "r");
    const py = [0.13, 0.36, 0.55];
    (["p1", "p2", "p3"] as Slot[]).forEach((p, i) => {
      l[p] = spot(x0, py[i], "r");
      const kids = [`c${i + 1}1`, `c${i + 1}2`, `c${i + 1}3`] as Slot[];
      kids.forEach((c, k) => (l[c] = spot(x1, py[i] + 0.05 + k * 0.046, "r")));
    });
    l.orphan = spot(x1, py[0] + 0.05 + 3 * 0.046, "r");
    l.bio = spot(x0, 0.82, "r");
    l.cost = spot(x0, 0.88, "r");
    l.book = spot(x0, 0.94, "r");
    l.blog = spot(0.4, 0.03, "r");
    l.tag = spot(0.4, 0.075, "r", 0.8);
    (["dup", "redirect", "gone", "blocked"] as Slot[]).forEach((id, k) => (l[id] = spot(0.66 + k * 0.08, 0.98, "r", 0.3, false, 0.7)));
  }
  hide(l, [...QUERIES], () => (wide ? [0.04, 0.07] : [0.075, 0.03]));
  hide(l, ["goal"], () => (wide ? [0.9, 0.5] : [0.5, 0.9]));
  return l as Layout;
}

/* Index coverage: lanes, with the URLs in each. */
function index(mode: Mode, fixed: boolean): Layout {
  const wide = mode === "wide";
  const l: Partial<Layout> = {};
  const lanes = laneIds(fixed);
  const { tops, rowH } = laneTops(mode, fixed);
  lanes.forEach((ids, lane) => {
    const cols = wide ? 5 : 2;
    const colW = wide ? 0.198 : 0.5;
    ids.forEach((id, k) => {
      const c = k % cols;
      const r = Math.floor(k / cols);
      l[id] = spot(0.012 + c * colW, tops[lane] + (wide ? 0.085 : 0.07) + r * rowH, "r", 1, true, 0.9);
    });
  });
  hide(l, [...QUERIES], () => [0.03, 0.1]);
  hide(l, ["goal"], () => (wide ? [0.9, 0.5] : [0.5, 0.9]));
  return l as Layout;
}
function laneIds(fixed: boolean) {
  const lanes: Slot[][] = [[], [], []];
  for (const id of SLOTS) lanes[indexOf(id, fixed).lane].push(id);
  return lanes;
}
/* Where each lane starts, and its row height. On a wide graph the lanes share
   the full height: rows open up to a limit, and what is left goes between lanes. */
function laneTops(mode: Mode, fixed: boolean): { tops: number[]; rowH: number } {
  if (mode === "tall") return { tops: [0.0, 0.53, 0.78], rowH: 0.052 };
  const rows = laneIds(fixed).map((ids) => Math.max(1, Math.ceil(ids.length / 5)));
  const head = 0.085;
  const tail = 0.05;
  const extra = rows.reduce((n, r) => n + r - 1, 0);
  const rowH = Math.min(0.12, extra ? (0.94 - 3 * (head + tail) - 2 * 0.07) / extra : 0.12);
  const size = rows.map((r) => head + (r - 1) * rowH + tail);
  const gap = Math.max(0.04, (0.96 - size.reduce((a, b) => a + b, 0)) / 2);
  const tops = [0.02];
  tops.push(tops[0] + size[0] + gap);
  tops.push(tops[1] + size[1] + gap);
  return { tops, rowH };
}

/** Words drawn on the graph's ground in a stage: lane names, a ring's depth, a strip's title. */
export type Mark = { x: number; y: number; text: string; rule?: boolean; tone?: "ok" | "warn" };
export function marksFor(beat: BeatKey, mode: Mode, fixed: boolean): Mark[] {
  const wide = mode === "wide";
  switch (beat) {
    case "crawl":
      // On a phone the orphan's own chip ("Sitemap only") says it, beside the node.
      return fixed || !wide ? [] : [{ x: 0.78, y: 0.985, text: "Found in the sitemap only", tone: "warn" }];
    case "intent":
      return [{ x: wide ? 0.53 : 0.5, y: wide ? 0.9 : 0.94, text: "Not search targets" }];
    case "architecture":
    case "links":
    case "schema":
      return [{ x: 0, y: wide ? 0.82 : 0.75, text: wide ? "Shared pages, linked from every pillar" : "Shared pages", rule: true }];
    case "index":
      return [
        ...LANES.map((l, i): Mark => ({ x: 0, y: laneTops(mode, fixed).tops[i], text: l, rule: true, tone: i === 0 ? "ok" : i === 2 ? "warn" : undefined })),
        ...(fixed ? [{ x: 0.012, y: laneTops(mode, fixed).tops[2] + (wide ? 0.075 : 0.06), text: "Nothing left here after the work", tone: "ok" } as Mark] : []),
      ];
    case "result":
    case "revision":
      return [{ x: wide ? 0.0 : 0.04, y: 0.0, text: "Site map" }];
    default:
      return [];
  }
}

/* The site map beside the result and the revision. On a wide graph it is the
   architecture as a file tree down the left third, every page named and the
   page in question lit; on a phone, the architecture shrunk into a band on top. */
function navigator(mode: Mode, focus: Slot): Layout {
  const wide = mode === "wide";
  const l: Partial<Layout> = {};
  if (wide) {
    const base = architecture("tall");
    const [ox, oy, sx, sy] = [0, 0.06, 0.3, 0.92];
    for (const id of NODES) {
      const b = base[id];
      const on = id === focus;
      const named = b.o >= 0.8;
      l[id] = { ...b, x: ox + b.x * sx, y: oy + b.y * sy, a: "r", lab: on || named, s: on ? 1 : named ? 0.86 : 0.62, o: b.o === 0 ? 0 : on || named ? 1 : b.o };
    }
    return l as Layout;
  }
  const base = architecture("wide");
  const [ox, oy, sx, sy] = [0.09, 0.07, 0.84, 0.15];
  for (const id of NODES) {
    const b = base[id];
    const on = id === focus;
    const x = ox + b.x * sx;
    l[id] = { ...b, x, y: oy + b.y * sy, lab: on, s: on ? 1 : 0.62, o: b.o === 0 ? 0 : on ? 1 : b.o * 0.6, a: x > 0.62 ? "l" : x < 0.3 ? "r" : "b" };
  }
  return l as Layout;
}

/* Attribution: query, landing page, the page it happens on, the outcome. */
function attribution(mode: Mode, s: OrganicSite): Layout {
  const wide = mode === "wide";
  /* The paths are the subject: the site map steps out and they take the whole graph. */
  const l = { ...navigator(mode, "home") } as Layout;
  for (const id of NODES) l[id] = { ...l[id], o: 0, lab: false };
  const paths = s.attribution.paths;
  paths.forEach((p, i) => {
    const q = `q${p.cluster}` as NodeId;
    if (wide) {
      l[q] = spot(0.02, 0.12 + i * 0.35, "r");
      l[p.landing] = spot(0.52, 0.12 + i * 0.35, "t");
    } else {
      l[q] = spot(0.04, 0.07 + i * 0.12, "r");
      l[p.landing] = spot(0.17 + i * 0.33, 0.52, "b");
    }
  });
  const via = s.attribution.via;
  l[via] = wide ? spot(0.75, 0.47, "t") : spot(0.48, 0.74, "r");
  l.goal = wide ? spot(0.885, 0.47, "b") : spot(0.48, 0.92, "r");
  return l;
}

export function layoutFor(beat: BeatKey, mode: Mode, s: OrganicSite, st: { fixed: boolean; query: number }): Layout {
  switch (beat) {
    case "crawl":
      return crawl(mode, st.fixed);
    case "intent":
      return intent(mode);
    case "architecture":
    case "links":
    case "schema":
      return architecture(mode);
    case "index":
      return index(mode, st.fixed);
    case "result":
      return navigator(mode, s.serp[st.query]?.page ?? "p1");
    case "revision":
      return navigator(mode, s.revision.page);
    case "attribution":
      return attribution(mode, s);
  }
}

/** The nodes a crawl or a reader could reach that a stage dims. */
export function inlinks(id: NodeId, fixed: boolean) {
  return linksOf(fixed).filter((e) => e.b === id).reduce((n, e) => n + e.w, 0);
}
export function outlinks(id: NodeId, fixed: boolean) {
  return linksOf(fixed).filter((e) => e.a === id).reduce((n, e) => n + e.w, 0);
}
