/*
 * One article, from the draft anyone could have written to the piece only
 * this business could. Every business, person and conversation is invented;
 * the facts the articles state are real, and each says what backs it.
 */

/** A sentence of the first draft. `{us}` is whoever's name is on the byline. */
export type Draft = { id: string; text: string; own?: boolean };
export type Ask = { q: string; min: number; gives: string };
export type Gap = {
  id: string;
  /** The question that costs time and brings back what everyone knows. */
  easy: Ask;
  /** The question that brings back something. */
  real: Ask & {
    /** What stands behind it, for the note in the margin. */
    backed: string;
    /** What the checker changes: the words as said, the words as they should be, and why. */
    check?: { was: string; now: string; why: string };
  };
};
export type Cut = {
  key: "reply" | "letter" | "talk";
  name: string;
  /** Who gets it, and how. */
  to: string;
  title: string;
  open: string;
  /** Which of the article's sentences it uses, in its own order. */
  lines: string[];
  close: string;
};
export type Piece = {
  key: string;
  business: string;
  kind: string;
  /** Two invented competitors. */
  rivals: [string, string];
  title: string;
  /** Where the question came from. */
  asked: string;
  expert: string;
  signer: string;
  checked: string;
  /** The drawing made for this piece. It goes wherever the lines it explains go. */
  figure: { key: "roof" | "month" | "line" | "night"; alt: string; caption: string };
  draft: Draft[];
  /** The note beside the one line that was theirs all along. */
  ours: string;
  gaps: [Gap, Gap, Gap, Gap];
  cuts: [Cut, Cut, Cut];
  /** What it was part of afterward. */
  after: string;
  /** A line the reader is owed: general information, not advice. */
  foot?: string;
};
