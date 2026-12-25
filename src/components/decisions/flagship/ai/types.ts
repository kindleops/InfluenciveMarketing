/*
 * The AI automation instrument's data: one working day at a fictional
 * business, as the eleven pieces of work that reach it. Everything the
 * instrument shows is worked out from these fields by ./model.ts; nothing is
 * a recorded result. People are roles; businesses and domains are invented.
 *
 * In `body`, [[2|some words]] marks the phrase that evidence note 2 rests on.
 */

export type Kind = "call" | "email" | "form" | "text" | "document" | "photo";

export type Work = {
  id: string;
  /** Minutes after midnight. */
  at: number;
  kind: Kind;
  /** A role, never a name. */
  from: string;
  /** What it is, in a few words: the scrap's title. */
  title: string;
  body: (string | [string, string])[];
  /** What each marked phrase was checked against. */
  notes: string[];
  /** What the system makes of it, and what it would do about it. */
  reads: string;
  would: string;
  /** Systems it needs, by id. */
  needs: string[];
  /** How sure it is, 50 to 100, and what a mistake would cost, 0 to 100. */
  sure: number;
  stake: number;
  /** What being wrong means here. */
  risk: string;
  /** Is it right about this one? If not, what goes wrong when nobody looks. */
  right: boolean;
  harm?: string;
  /** Settled by a written rule, no model involved: the rule. */
  rule?: string;
  /** Always a person's, whatever the limits: why. */
  never?: string;
  /** Interrupts the reviewer: never waits in the queue. */
  urgent?: boolean;
  /** What the sender hears the moment it arrives, when a person's reply is not the first thing: on the card, and opened. */
  first?: { mark: string; head: string };
  /** Minutes a person needs, and what they change or confirm. */
  minutes: number;
  person: string;
  /** Minutes before the sender gives up, and what happens then. */
  patience?: number;
  gone?: string;
  /** What a correction teaches it, and how the same work reads the next day: what it was wrong about, it now reads and does another way. */
  lesson?: string;
  after?: { sure: number; reads?: string; would?: string; risk?: string };
};

export type System = { id: string; name: string };

export type WorkDay = {
  /** The business, where the page has no identity of its own to pass in. */
  name: string;
  mark: string;
  color: string;
  /** "Tuesday, March 10". */
  date: string;
  /** Where the work arrives: "the front desk". */
  desk: string;
  /** The reviewer, as a role: "office manager". */
  person: string;
  /** Minutes of their own work between two reviews. */
  between: number;
  lead: string;
  systems: System[];
  /** The system that can fail for part of the day. */
  outage: { system: string; from: number; to: number };
  /** Where we would set the limits first. */
  start: { sure: number; stake: number };
  work: Work[];
};
