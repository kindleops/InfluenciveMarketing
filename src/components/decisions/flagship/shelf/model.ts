import { DOCS, QUESTIONS, type Doc, type Passage, type Question, type Who } from "./library";

/*
 * Finding and answering. The finding is real: every passage the person may
 * open, and that is on the shelf, is scored against the question by its
 * words (BM25, with word endings and a few synonyms folded together). A
 * question from the list is answered in clauses that each name their
 * passage; a question the visitor types is answered only by quoting. Under
 * the line, nothing is said.
 */
export const LINE = 2.3;
/** How much of the question's own words, by weight, a passage must hold before it may be quoted. */
const HOLDS = 0.42;

const STOP = new Set("a an and any are as at be by can could do does for from give has have he how i if in is it its long many may me much my of on or our she should so than that the their them then there they this to too up use was we what when where which who why will with work you your tell about get same all ever own put still wr 400 wr-400 instrument unit units under ten one five six seven eight nine".split(" "));
const FOLD: Record<string, string> = {
  tight: "tighten", torque: "tighten", holiday: "vacation", holidays: "vacation", day: "day", recalibrate: "recalibration", calibrate: "recalibration", calibration: "calibration", themselves: "yourself", myself: "yourself", ship: "ship", shipping: "ship",
  send: "ship", post: "ship", mail: "ship", rebate: "discount", price: "cost", pay: "cost", fee: "cost", broken: "crack", cracked: "crack", light: "lamp", bulb: "lamp", guarantee: "warranty", covered: "warranty", cover: "warranty", home: "remote", three: "two-to-four", two: "two", four: "two-to-four", units: "unit",
  turn: "power", start: "power", leave: "vacation", ill: "sick", eye: "eyes",
};
export function words(t: string) {
  return (t.toLowerCase().replace(/n·m/g, "nm").match(/[a-z0-9]+(?:-[a-z0-9]+)?/g) ?? [])
    // Common words go before their endings are cut: "does" would be left as "doe" and count against the answer.
    .filter((w) => !STOP.has(w))
    .map((w) => FOLD[w] ?? w)
    .map((w) => {
      const s = w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w;
      return FOLD[s] ?? s;
    })
    .filter((w) => w.length > 1 && !STOP.has(w));
}

export type Hit = { doc: Doc; passage: Passage; score: number; holds: number };
const ENTRIES = DOCS.flatMap((doc) => doc.passages.map((passage) => ({ doc, passage, bag: words(`${doc.title} ${passage.at} ${passage.text}`) })));
const MEAN = ENTRIES.reduce((n, e) => n + e.bag.length, 0) / ENTRIES.length;
const SEEN = new Map<string, number>();
for (const e of ENTRIES) for (const w of new Set(e.bag)) SEEN.set(w, (SEEN.get(w) ?? 0) + 1);

/** Every passage scored against the question, best first, whoever is asking. */
export function find(ask: string): Hit[] {
  const q = [...new Set(words(ask))];
  const weight = (w: string) => Math.log(1 + (ENTRIES.length - (SEEN.get(w) ?? 0) + 0.5) / ((SEEN.get(w) ?? 0) + 0.5));
  const whole = q.reduce((n, w) => n + weight(w), 0) || 1;
  return ENTRIES.map(({ doc, passage, bag }) => {
    let score = 0;
    let holds = 0;
    for (const w of q) {
      const n = bag.filter((x) => x === w).length;
      if (!n) continue;
      holds += weight(w) / whole;
      score += weight(w) * ((n * 2.2) / (n + 1.2 * (0.25 + (0.75 * bag.length) / MEAN)));
    }
    return { doc, passage, score, holds };
  })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
}

export type Said = { text: string; from: string[]; quote?: boolean };
export type Answer = {
  said: Said[];
  /** Passage id → its number in the answer. */
  cited: Map<string, number>;
  /** Documents that would have helped and are closed to this person. */
  closed: string[];
  /** The nearest passages this person may read, when nothing could be said. */
  near: string[];
  best: number;
  note: string | null;
};

const byId = new Map(ENTRIES.map((e) => [e.passage.id, e]));
export const docOf = (passage: string) => byId.get(passage)!.doc;
export const known = (ask: string): Question | undefined => {
  const t = ask.trim().toLowerCase();
  return QUESTIONS.find((q) => q.ask.toLowerCase() === t);
};

export function answer(ask: string, who: Who, out: string[]): Answer {
  const has = (p: string) => {
    const d = docOf(p);
    return d.open.includes(who) && !out.includes(d.id);
  };
  const hits = find(ask);
  const mine = hits.filter((h) => has(h.passage.id));
  const best = mine[0]?.score ?? 0;
  const q = known(ask);
  let said: Said[];
  if (q) said = q.clauses.filter((c) => c.from.every(has) && !c.unless?.some(has) && !(c.with && !has(c.with))).map((c) => ({ text: c.text, from: c.from }));
  else
    said = mine
      .filter((h) => h.score >= LINE && h.holds >= HOLDS && h.score >= best * 0.72 && h.doc.id !== "minutes")
      .slice(0, 2)
      .map((h) => ({ text: h.passage.text, from: [h.passage.id], quote: true }));
  const cited = new Map<string, number>();
  for (const s of said) for (const p of s.from) if (!cited.has(p)) cited.set(p, cited.size + 1);
  const wanted = q ? q.clauses.flatMap((c) => c.from) : hits.filter((h) => h.holds >= HOLDS && h.score >= Math.max(LINE, hits[0].score * 0.45)).map((h) => h.passage.id);
  const closed = [...new Set(wanted.map(docOf))].filter((d) => !d.open.includes(who)).map((d) => d.id);
  const note = q?.notes.find((n) => {
    const may = DOCS.find((d) => d.id === n.doc)!.open.includes(who);
    return n.when === "out" ? may && out.includes(n.doc) : n.when === "whole" ? may && out.length === 0 : closed.includes(n.doc) && said.length === 0;
  })?.text ?? null;
  const near = said.length ? [] : mine.filter((h) => h.score >= LINE).slice(0, 2).map((h) => h.passage.id);
  return { said, cited, closed, near, best, note };
}
