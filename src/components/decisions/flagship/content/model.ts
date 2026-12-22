import type { Cut, Gap, Piece } from "./types";

/*
 * The article as a set of decisions. Which sentences stand, what the expert
 * has said, what the checker has changed and what each reader gets are all
 * worked out from the state here; the page only prints it.
 */

export const MINUTES = 20;
/** Answers worth having before the piece can be written up. */
export const ENOUGH = 2;

export type View = "piece" | Cut["key"];
export type State = {
  /** Whose name is on the byline: 0 is the business, 1 and 2 are competitors. */
  name: 0 | 1 | 2;
  /** A competitor's name has been tried. */
  tried: boolean;
  /** The lines anyone could have written are out. */
  struck: boolean;
  /** Questions asked, in order: "gap.easy" or "gap.real". */
  asked: string[];
  written: boolean;
  /** What was done about each of the checker's marks: true takes it, false leaves the words as said. */
  marks: Record<string, boolean>;
  signed: boolean;
  view: View;
};
export const START: State = { name: 0, tried: false, struck: false, asked: [], written: false, marks: {}, signed: false, view: "piece" };

export type Stage = "draft" | "tried" | "interview" | "check" | "out";
export const stageOf = (st: State): Stage => (st.signed ? "out" : st.written ? "check" : st.struck ? "interview" : st.tried ? "tried" : "draft");

export const put = (text: string, name: string) => text.replace(/\{us\}/g, name);
export const nameOf = (p: Piece, st: State) => (st.name === 0 ? p.business : p.rivals[st.name - 1]);

/** Minutes of the expert's time still left. */
export const left = (p: Piece, st: State) => MINUTES - st.asked.reduce((n, k) => n + costOf(p, k), 0);
export function costOf(p: Piece, key: string) {
  const [id, how] = key.split(".") as [string, "easy" | "real"];
  return p.gaps.find((g) => g.id === id)![how].min;
}
/** The answers worth printing, in the article's order. */
export const got = (p: Piece, st: State): Gap[] => p.gaps.filter((g) => st.asked.includes(`${g.id}.real`));
/** The minute of the conversation an answer came at. */
export function minuteOf(p: Piece, st: State, id: string) {
  let n = 0;
  for (const k of st.asked) {
    if (k === `${id}.real`) return n;
    n += costOf(p, k);
  }
  return n;
}
/** The checker's marks on what is in the piece. */
export const marksOn = (p: Piece, st: State) => got(p, st).filter((g) => g.real.check);
/** An answer as it now reads. */
export function reads(g: Gap, st: State) {
  const c = g.real.check;
  return c && st.marks[g.id] ? g.real.gives.replace(c.was, c.now) : g.real.gives;
}
/** Why the piece cannot be written up or signed yet, or null. */
export function held(p: Piece, st: State): string | null {
  const stage = stageOf(st);
  if (stage === "interview") {
    const n = got(p, st).length;
    if (n >= ENOUGH) return null;
    // Two answers are always within reach at the start, but the minutes can be spent badly.
    const open = p.gaps.filter((g) => !st.asked.includes(`${g.id}.real`) && g.real.min <= left(p, st));
    if (!open.length) return "The time is gone and there is nothing here to print. Ask for another twenty minutes.";
    return n ? "One more answer worth printing, and it can be written." : "There is only one line. It is not a piece yet.";
  }
  if (stage === "check") {
    const marks = marksOn(p, st);
    if (marks.some((g) => !(g.id in st.marks))) return `${marks.filter((g) => !(g.id in st.marks)).length === 1 ? "One mark is" : "Two marks are"} still open.`;
    if (marks.some((g) => !st.marks[g.id])) return `The ${p.signer} will not sign it with that line in.`;
  }
  return null;
}
/** The article's own sentences a version uses, in the article's order. */
export function linesOf(p: Piece, st: State, view: View): string[] {
  const all = ["own", ...got(p, st).map((g) => g.id)];
  if (view === "piece") return all;
  const cut = p.cuts.find((c) => c.key === view)!;
  return all.filter((id) => cut.lines.includes(id));
}
/** Everything asked well and every correction taken: the piece at its best. */
export const finished = (p: Piece): State => ({
  ...START, tried: true, struck: true, written: true, signed: true,
  asked: p.gaps.map((g) => `${g.id}.real`),
  marks: Object.fromEntries(p.gaps.filter((g) => g.real.check).map((g) => [g.id, true])),
});
