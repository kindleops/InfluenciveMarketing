/*
 * Last month, twice. Thirty or so real-looking enquiries, run once under the
 * rules a business has today and once under a draft. The rules are ordinary
 * ones and the arithmetic is plain: people have hours, habits and one pair
 * of hands. Every business, person and record is invented.
 */

/** How a row ended. The order is how bad it is. */
export type Kind = "ok" | "joined" | "slow" | "passed" | "early" | "twice" | "wrong" | "merged" | "refused" | "lost";
export const BAD: readonly Kind[] = ["twice", "wrong", "merged", "refused", "lost", "passed"];

export type Outcome = {
  /** Who ended up with it: a person's key, or nobody. */
  to: string | null;
  /** 0 to 1 along the scale. */
  len: number;
  /** The wait, or the miss, in words. */
  wait: string;
  /** Minutes, or days for a store: what the summary counts. */
  size: number;
  kind: Kind;
  /** What the log says, in order. */
  log: readonly string[];
};

export type Rule = {
  key: string;
  /** The question the rule settles, said as a person would. */
  name: string;
  options: readonly string[];
  /** Which option the business runs on today, and which the draft opens with. */
  today: number;
  draft: number;
};

export type Row = {
  id: string;
  /** Minutes since midnight on the first, a Monday. */
  t: number;
  /** Who, by role or place, and what they asked for. */
  who: string;
  ask: string;
  /** The record as it arrived, spelling and all. */
  raw: readonly (readonly [string, string])[];
};

export type Person = { key: string; mark: string; name: string };

export type Desk = {
  /** Minutes before each person usually sees something new. */
  lag: Record<string, number>;
  /** Who covers nights and weekends, and how fast. */
  duty: string;
  manager: string;
  /** Opening and closing, minutes since midnight. */
  hours: readonly [number, number];
  renamed: number;
  /** What each person is called in the log. */
  name: Record<string, string>;
  /** The field that is renamed, and what the rules match on. */
  field: readonly [was: string, now: string];
  match: readonly [string, string, string];
};

export type Month = {
  id: string;
  /** The people who answer, for a month of enquiries. Without it the month is a store's refills. */
  desk?: Desk;
  business: string;
  line: string;
  example: string;
  /** "Thirty enquiries", "Thirty refills". */
  noun: readonly [one: string, many: string];
  lead: string;
  rules: readonly Rule[];
  people: readonly Person[];
  rows: readonly Row[];
  /** Marks along a rib. */
  ticks: readonly { at: number; label: string }[];
  /** What a rib measures. */
  scale: string;
  /** What "went right" means here, after a number. */
  goodWords: string;
  /** The day something changes under the rules, said between two rows. */
  event: { t: number; text: string };
  /** Two or three words beside a rib that went wrong. */
  tags: Partial<Record<Kind, string>>;
  /** Said when a kind of trouble appears, by kind. */
  trouble: Partial<Record<Kind, readonly [one: string, many: string]>>;
  /** For the change note. */
  owner: string;
  first: string;
  watch: string;
  undo: string;
};

export const good = (o: Outcome) => o.kind === "ok" || o.kind === "joined";

export const DAY = 1440;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const clock = (t: number) => {
  const m = Math.round(t) % DAY;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
export const date = (t: number) => `${DAYS[Math.floor(t / DAY) % 7]} ${Math.floor(t / DAY) + 1}`;
/** "2nd 9:14" as minutes. */
export const at = (day: number, time: string) => {
  const [h, m] = time.split(":").map(Number);
  return (day - 1) * DAY + h! * 60 + m!;
};
