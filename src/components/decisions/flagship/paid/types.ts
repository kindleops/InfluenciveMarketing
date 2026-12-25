/** What the ads are drawn with: see Art.tsx. */
export type Term = {
  /** What people typed. */
  q: string;
  /** Its share of the line's clicks, 0–1. */
  share: number;
  /** It books. The rest is money for nothing. */
  books: boolean;
  /** Said when it is struck out. */
  note: string;
};

/** A picture ad: the scene (Art.tsx), the words, and a second light on the same scene. */
export type Creative = { art: string; head: string; line?: string; alt?: boolean };

export type Line = {
  id: string;
  /** What the line is for, in the account's words. */
  name: string;
  /** Where it runs. */
  where: string;
  kind: "search" | "social" | "listing";
  /** Dollars a week when the season opens. */
  start: number;
  /** Bookings a week if money were no object, at ordinary demand. */
  most: number;
  /** Dollars a week that reach about two thirds of `most`. */
  scale: number;
  /** What the platform reports, for each booking in the books. */
  claim: number;
  /** Why the two differ. */
  gap: string;
  /** Weekly loss as the same people see the same ad again. */
  tires?: number;
  /** Search: the ad as it appears. */
  ad?: { url: string; head: string; text: string };
  terms?: Term[];
  /** Social and listings: the ad now, and the ones waiting. */
  creative?: Creative[];
  /** Where the click lands, and what a page made for this ad adds. */
  page?: { from: string; to: string; lift: number };
  /** The most this line can serve in a week. */
  room?: { n: number; word: string };
  /** Its own season, where it is not the account's. */
  demand?: number[];
};

export type Move =
  | { do: "spend"; to: Record<string, number> }
  | { do: "strike"; id: string; q: string }
  | { do: "fresh"; id: string }
  | { do: "page"; id: string };

export type Week = {
  /** The Monday it starts. */
  on: string;
  /** Demand against an ordinary week. */
  demand: number;
  /** What the business can take this week, where it is not the usual. */
  room?: number;
  /** What the week brings, where it brings something. */
  brings?: string;
  /** The decision taken that Monday, in a few words, and its moves. */
  say: string;
  moves: Move[];
};

export type Account = {
  name: string;
  mark: string;
  color: string;
  /** The face its ads are set in. */
  voice: "grotesk" | "condensed" | "wide" | "serif";
  /** What the money is for. */
  what: string;
  /** The heading of its last four weeks: the season, in the trade’s own words. */
  title: string;
  lead: string;
  /** The most there is to spend in a week. */
  budget: number;
  unit: { one: string; many: string };
  /** Bookings to each dot in the weave. */
  dot: number;
  /** The most the business can take in a week. */
  room: { n: number; word: string };
  /** New ads and pages wait this many weeks for approval. */
  review: { weeks: 0 | 1; word: string };
  /** The one thing this industry may not do. */
  rule: { label: string; why: string };
  lines: Line[];
  weeks: Week[];
};
