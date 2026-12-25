import type { Entry, ImgKey, JobKey, Row, Site } from "./types";

/*
 * The example site, worked out from its records. `compose` turns the records
 * and the editor's decisions into every page's blocks, so a change is a fact
 * about the pages: two versions are composed and compared, page by page.
 * Nothing here is random and nothing is counted by hand.
 */

export type Focus = { x: number; y: number };
export type State = {
  /** Which option the record holds. */
  fact: number;
  head: string;
  photo: { on: boolean; at: Focus; alt: string };
  page: { on: boolean; blocks: boolean[]; film: "no" | "plays" | "tap"; until: number };
  back: number;
};

export const start = (site: Site): State => ({
  fact: 0,
  head: site.home.title,
  photo: { on: false, at: { x: 0.5, y: 0.5 }, alt: "" },
  page: { on: false, blocks: site.jobs.page.blocks.map(() => false), film: "no", until: 0 },
  back: 0,
});
/** One job's part of the state, taken from `from`. */
export const take = (into: State, from: State, job: JobKey): State => ({ ...into, [job]: from[job] });

export type Pic = { src: string; at: Focus; tall: boolean; alt: string; fresh?: boolean };
export type Block =
  | { t: "hero"; title: string; lead: string; pic: Pic }
  | { t: "cards"; title: string; items: { name: string; line: string; val: string; pic: Pic }[] }
  | { t: "say"; title: string; text: string }
  | { t: "facts"; rows: Row[] }
  | { t: "band"; text: string }
  | { t: "head"; title: string; lead: string; kicker?: string }
  | { t: "rows"; items: { name: string; line: string; val: string; pic?: Pic }[] }
  | { t: "shot"; pic: Pic }
  | { t: "main"; body: string; rows: Row[]; act: string }
  | { t: "more"; items: { name: string; line: string; pic: Pic }[] }
  | { t: "form"; rows: Row[]; fields: string[] }
  | { t: "text"; by: string; paras: string[] }
  | { t: "parts"; items: { name: string; text: string }[]; film?: { name: string; plays: boolean }; until: string; goes: string }
  | { t: "serp"; title: string; url: string; desc: string };
export type PageData = { id: string; kind: "home" | "index" | "entry" | "who" | "visit" | "read" | "search" | "new"; name: string; path: string; menu: string[]; foot: string; act: string; blocks: Block[] };

/** Photographs that are taller than wide, by view. */
const SHAPE: Record<ImgKey, number> = { wide: 1.6, tall: 0.75, near: 4 / 3, one: 4 / 3, two: 4 / 3, three: 4 / 3, four: 4 / 3, who: 4 / 3, visit: 4 / 3, season: 4 / 3 };
const TITLE_CUT = 60;

export function tokensOf(site: Site, st: State): Record<string, string> {
  return { ...site.tokens, ...site.jobs.fact.options[st.fact].set, ...site.jobs.back.versions[st.back].set };
}
export const fill = (text: string, tk: Record<string, string>) => text.replace(/\{(\w+)\}/g, (m, k: string) => tk[k] ?? m);
/** The records a line of text prints. */
export const keysIn = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

const pic = (site: Site, key: ImgKey, alt = ""): Pic => ({ src: `/services/web/${site.img[key]}.webp`, at: { x: 0.5, y: 0.5 }, tall: SHAPE[key] < 1, alt });

export function compose(site: Site, st: State): PageData[] {
  const { list, who, visit, read, home, jobs } = site;
  const season = jobs.page;
  const menu = [...site.nav, ...(st.page.on ? [season.menu] : [])];
  const foot = `${site.name}. ${site.place}. ${site.tokens.adv !== undefined ? "{adv}" : ""}${site.tokens.lic !== undefined && !/licen/i.test(site.place) ? "{lic}" : ""}`.trim();
  // The first entry takes the new photograph, wherever it is shown.
  const of = (e: Entry): Pic => (e === list.entries[0] && st.photo.on ? { ...pic(site, "tall", st.photo.alt || jobs.photo.alt), at: st.photo.at, fresh: true } : pic(site, e.img));
  const base = { menu, foot, act: site.act };
  const cards = list.entries.slice(0, 3).map((e) => ({ name: e.name, line: e.line, val: e.val, pic: of(e) }));
  const short = st.head.length > TITLE_CUT ? `${st.head.slice(0, TITLE_CUT - 1).trimEnd()}…` : st.head;
  const pages: PageData[] = [
    {
      ...base, id: "home", kind: "home", name: "Home", path: "/",
      blocks: [
        { t: "hero", title: st.head, lead: home.lead, pic: pic(site, "wide") },
        ...(st.page.on ? [{ t: "band", text: `${season.name}. ${season.lead}` } as Block] : []),
        { t: "cards", title: list.title, items: cards },
        { t: "say", title: home.say.title, text: home.say.text },
        { t: "facts", rows: home.facts },
        { t: "band", text: home.band },
      ],
    },
    { ...base, id: "index", kind: "index", name: list.name, path: list.path, blocks: [{ t: "head", title: list.title, lead: list.lead }, { t: "rows", items: list.entries.map((e) => ({ name: e.name, line: e.line, val: e.val, pic: of(e) })) }] },
    ...list.entries.map((e, i): PageData => {
      const more = list.entries.filter((x) => x !== e);
      const near = i === 0 ? more.slice(0, 2) : [list.entries[0], more[1 + ((i - 1) % 3)]];
      return {
        ...base, id: e.id, kind: "entry", name: e.name, path: `${list.path}/${e.id}`, act: e.act ?? site.act,
        blocks: [
          { t: "head", kicker: list.name, title: e.name, lead: e.line },
          { t: "shot", pic: of(e) },
          { t: "main", body: e.body, rows: e.spec, act: e.act ?? site.act },
          { t: "more", items: near.map((x) => ({ name: x.name, line: x.line, pic: of(x) })) },
        ],
      };
    }),
    { ...base, id: "who", kind: "who", name: who.name, path: who.path, blocks: [{ t: "head", title: who.title, lead: who.lead }, { t: "shot", pic: pic(site, "who") }, { t: "rows", items: who.rows }, { t: "band", text: home.band }] },
    { ...base, id: "visit", kind: "visit", name: visit.name, path: visit.path, blocks: [{ t: "head", title: visit.title, lead: visit.lead }, { t: "form", rows: visit.rows, fields: visit.fields }, { t: "shot", pic: pic(site, "visit") }] },
    { ...base, id: "read", kind: "read", name: read.title.length < 26 ? read.title : site.nav[2] === visit.name ? "Reading" : site.nav[2], path: read.path, blocks: [{ t: "head", title: read.title, lead: read.by }, { t: "text", by: read.by, paras: read.paras }, { t: "more", items: list.entries.slice(1, 3).map((x) => ({ name: x.name, line: x.line, pic: of(x) })) }] },
    // The listing shows no menu and no foot, so a change to either is not a change to it.
    { menu: [], foot: "", act: "", id: "search", kind: "search", name: "In search", path: "Search listing", blocks: [{ t: "serp", title: short, url: site.host, desc: site.seo.desc }] },
  ];
  if (st.page.on) pages.push(draftPage(site, st, base));
  return pages;
}

export function draftPage(site: Site, st: State, base?: Pick<PageData, "menu" | "foot" | "act">): PageData {
  const p = site.jobs.page;
  const b = base ?? { menu: [...site.nav, p.menu], foot: `${site.name}. ${site.place}.`, act: site.act };
  return {
    ...b, id: "new", kind: "new", name: p.name, path: p.path,
    blocks: [
      { t: "hero", title: p.title, lead: p.lead, pic: pic(site, "season") },
      {
        t: "parts", items: p.blocks.filter((_, i) => st.page.blocks[i]), until: p.until[st.page.until], goes: p.goes,
        ...(st.page.film === "no" ? null : { film: { name: p.film, plays: st.page.film === "plays" } }),
      },
    ],
  };
}

/** The ids of the pages that differ between two versions of the site. */
export function changed(site: Site, a: State, b: State): string[] {
  const read = (st: State) => {
    const tk = tokensOf(site, st);
    return new Map(compose(site, st).map((p) => [p.id, fill(JSON.stringify(p), tk)]));
  };
  const before = read(a);
  const after = read(b);
  return [...new Set([...before.keys(), ...after.keys()])].filter((id) => before.get(id) !== after.get(id));
}
/** The records whose value differs between two versions. */
export function moved(site: Site, a: State, b: State): string[] {
  const x = tokensOf(site, a);
  const y = tokensOf(site, b);
  return Object.keys(y).filter((k) => x[k] !== y[k]);
}

/* ---- Weight, in KB as sent to a phone ------------------------------------------------- */

export const BUDGET = 300;
const SENT = { shell: 74, hero: 92, shot: 48, card: 17, thumb: 7, part: 3, poster: 24, film: 2900 };
export function weigh(p: PageData): number {
  if (p.kind === "search") return 0;
  let kb = SENT.shell;
  for (const b of p.blocks) {
    if (b.t === "hero") kb += SENT.hero;
    if (b.t === "shot") kb += SENT.shot;
    if (b.t === "cards") kb += SENT.card * b.items.length;
    if (b.t === "more") kb += SENT.card * b.items.length;
    if (b.t === "rows") kb += b.items.filter((x) => x.pic).length * SENT.thumb;
    if (b.t === "parts") kb += b.items.length * SENT.part + (b.film ? (b.film.plays ? SENT.film : SENT.poster) : 0);
  }
  return kb;
}
export const size = (kb: number) => (kb >= 1000 ? `${(kb / 1000).toFixed(1)} MB` : `${kb} KB`);

/* ---- The headline ---------------------------------------------------------------------- */

export const LIMIT = 96;
/** Which of the template's three heading sizes a headline gets. */
export const step = (title: string) => (title.length <= 30 ? 1 : title.length <= 56 ? 2 : 3);
export function readHead(site: Site, title: string) {
  const { word, why, fix } = site.jobs.head;
  const flagged = title.toLowerCase().includes(word);
  return { over: Math.max(0, title.length - LIMIT), flagged, why, fix, cut: title.length > TITLE_CUT, empty: title.trim().length < 4 };
}

/* ---- The photograph --------------------------------------------------------------------- */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** What a slot of `box` (width over height) shows of a photograph of `shape`, centred on `at`: x, y, w, h in its own units. */
export function crop(shape: number, box: number, at: Focus) {
  const w = Math.min(1, box / shape);
  const h = Math.min(1, shape / box);
  return { x: clamp(at.x - w / 2, 0, 1 - w), y: clamp(at.y - h / 2, 0, 1 - h), w, h };
}
/** The same crop, as the browser's object-position. */
export function position(shape: number, box: number, at: Focus) {
  const c = crop(shape, box, at);
  const f = (o: number, s: number) => (s >= 1 ? 50 : Math.round((o / (1 - s)) * 1000) / 10);
  return `${f(c.x, c.w)}% ${f(c.y, c.h)}%`;
}
export const CROPS = [
  { key: "page", name: "Its own page", box: 1.6 },
  { key: "card", name: "Home page card", box: 4 / 3 },
  { key: "thumb", name: "The list", box: 1 },
] as const;
/** How much of the subject a crop keeps, 0 to 1. */
export function keeps(site: Site, box: number, at: Focus) {
  const [x0, y0, x1, y1] = site.jobs.photo.subject;
  const c = crop(SHAPE.tall, box, at);
  const w = Math.max(0, Math.min(x1, c.x + c.w) - Math.max(x0, c.x));
  const h = Math.max(0, Math.min(y1, c.y + c.h) - Math.max(y0, c.y));
  // Of what the slot could hold at best.
  const best = Math.min(x1 - x0, c.w) * Math.min(y1 - y0, c.h);
  return (w * h) / best;
}
export const TALL = SHAPE.tall;

/* ---- What stops a change --------------------------------------------------------------- */

/** Why this job cannot be sent yet, or null. */
export function blocked(site: Site, job: JobKey, d: State, live: State): string | null {
  if (job === "fact") return d.fact === live.fact ? "Choose what the record should say." : null;
  if (job === "back") return d.back === live.back ? "Choose the version to go back to." : null;
  if (job === "head") {
    const r = readHead(site, d.head);
    if (r.over) return `${r.over} ${r.over === 1 ? "character" : "characters"} too long. The limit is ${LIMIT}.`;
    if (r.flagged) return "Held by the language check.";
    if (r.empty) return "The page needs a headline.";
    return d.head === live.head ? "Paste one of theirs, or write your own." : null;
  }
  if (job === "photo") {
    if (CROPS.some((c) => keeps(site, c.box, d.photo.at) < 0.8)) return `Move the point onto ${site.jobs.photo.what}.`;
    if (d.photo.alt.trim().length < 8) return "Describe the picture for people who cannot see it.";
    return null;
  }
  const kb = weigh(draftPage(site, d));
  if (d.page.blocks.filter(Boolean).length < 2) return "Put at least two blocks on the page.";
  if (kb > BUDGET) return `${size(kb)} is over the ${BUDGET} KB budget.`;
  return null;
}
/** Where a template crops a photograph nobody has looked at: from the wrong end of this one. */
const unseen = (site: Site): Focus => ({ x: 0.5, y: site.jobs.photo.subject[1] + site.jobs.photo.subject[3] > 1.12 ? 0.08 : 0.92 });
/** The state a job opens with. */
export const open = (site: Site, live: State, job: JobKey): State => (job === "photo" ? { ...live, photo: live.photo.on ? live.photo : { ...live.photo, on: true, at: unseen(site) } } : job === "page" ? { ...live, page: { ...live.page, on: true } } : live);

export const JOBS: JobKey[] = ["fact", "head", "photo", "page", "back"];
