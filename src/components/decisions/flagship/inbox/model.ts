import type { Letter, Year } from "./types";

/*
 * One reader's year, worked out a letter at a time.
 *
 * What is sent follows from the choices: campaigns on a rhythm, or only the
 * ones that suit her; the letter that answers a need; whether anyone stops
 * when she goes quiet; and whether the sending domain can be trusted.
 *
 * What happens follows from her. Each letter is worth something to her that
 * day. Letters that keep coming wear her out, letters she opens warm her to
 * the next one, and past her limit she leaves: by the unsubscribe link when
 * there is one within reach, by "report spam" when there is not.
 *
 * She is one of a thousand readers with different patience. Their reports,
 * over the last sixty days, are the complaint rate Gmail reads, and past
 * its limit the mail goes to spam for everyone, the ones who like it too.
 *
 * Deterministic. A simple model of a real mechanism, and the page says so.
 */

export type Setup = { spf: boolean; dkim: boolean; dmarc: boolean; aligned: boolean; unsub: boolean };
export type Choices = {
  /** Index into PACES. */
  pace: number;
  /** Campaigns only when they suit her. */
  aimed: boolean;
  /** The letter that arrives when she needs it. */
  need: boolean;
  /** Stop when she has opened none of the last four letters, for sixty days. */
  stop: boolean;
  /** Messages a day to Gmail addresses, across the whole list. */
  daily: number;
  on: Setup;
};
export const PACES = [
  { label: "None", every: 0 },
  { label: "Two a month", every: 15 },
  { label: "One a week", every: 7 },
  { label: "Two a week", every: 3.5 },
  { label: "Three a week", every: 7 / 3 },
  { label: "Five a week", every: 7 / 5 },
];
export const DAYS = 365;
/** Gmail's line for a bulk sender, messages a day; its complaint limit, and where it suggests staying, per 1,000. */
export const BULK = 5000;
export const LIMIT = 3;
export const CARE = 1;
export const READERS = 1000;
const QUIET = 60;
/** Days of mail the complaint rate is read over, and the least mail worth reading it on. */
const WINDOW = 60;
const ENOUGH = 2000;

const ALL_ON: Setup = { spf: true, dkim: true, dmarc: true, aligned: true, unsub: true };
export const FOUND: Choices = { pace: 4, aimed: false, need: false, stop: false, daily: 12000, on: { ...ALL_ON, unsub: false } };
export const OURS: Choices = { pace: 2, aimed: true, need: true, stop: true, daily: 12000, on: ALL_ON };

/** What the domain's records do to a letter before anyone reads it. */
export type Door = "open" | "spam" | "refused";
export function door(c: Choices): Door {
  if (!c.on.spf && !c.on.dkim) return "refused";
  if (c.daily >= BULK && (!c.on.spf || !c.on.dkim || !c.on.dmarc || !c.on.aligned)) return "spam";
  return "open";
}

type Sent = { day: number; letter: Letter; kind: "welcome" | "campaign" | "need" | "last" };

/** The year's letters, before anyone has reacted to any of them. */
export function schedule(y: Year, c: Choices): Sent[] {
  const out: Sent[] = [{ day: 0, letter: y.welcome, kind: "welcome" }];
  const every = PACES[c.pace].every;
  if (every) {
    const list = c.aimed ? y.aimed : y.campaigns;
    let i = 0;
    let last = -99;
    for (let n = 1; Math.round(4 + (n - 1) * every) < DAYS; n++) {
      const day = Math.round(4 + (n - 1) * every);
      if (c.aimed) {
        // Only the ones with something for her, and never two inside twelve days of each other.
        if (i >= list.length || day < (list[i].from ?? 0) || day - last < 12) continue;
        out.push({ day, letter: list[i++], kind: "campaign" });
        last = day;
      } else out.push({ day, letter: list[i++ % list.length], kind: "campaign" });
    }
  }
  if (c.need) y.needs.forEach((n, i) => out.push({ day: n.day, letter: n.letter ?? y.reminder[i % y.reminder.length], kind: "need" }));
  return out.sort((a, b) => a.day - b.day);
}

type Reader = { no: number; warm: number; patience: number; temper: number; way: number };
const hash = (n: number) => {
  let t = (n + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** Her, then the thousand like her. */
const HER: Reader = { no: 0, warm: 0.56, patience: 1.15, temper: 1.15, way: 0.2 };
const reader = (i: number): Reader => ({ no: i + 1, warm: 0.1 + 0.8 * hash(i * 4 + 1), patience: 0.7 + 1.5 * hash(i * 4 + 2), temper: 0.6 + 2 * hash(i * 4 + 3), way: hash(i * 4 + 4) });
/** The day itself: a letter meets a free minute, or a train. */
const mood = (r: Reader, day: number) => (hash(r.no * 1009 + day * 31) - 0.5) * 0.66;

export type Fate = "opened" | "ignored" | "spam";
export type Mail = Sent & { id: number; fate: Fate };
type Life = { mails: Mail[]; left: { day: number; how: "unsubscribed" | "reported" } | null; stopped: number | null };

/** One reader's year. `flagged` is the day the provider starts sending everything to spam, if it does. */
function live(sent: Sent[], c: Choices, r: Reader, at: Door, flagged: number | null, last: Letter): Life {
  const mails: Mail[] = [];
  let warm = r.warm;
  let tired = 0;
  let cross = 0;
  let prev = 0;
  let since = 0;
  let unread = 0;
  let left: Life["left"] = null;
  let stopped: number | null = null;
  if (at === "refused") return { mails, left, stopped };
  let id = 0;
  for (const x of sent) {
    if (left?.how === "unsubscribed" || stopped != null) break;
    if (c.stop && unread >= 4 && x.day - since > QUIET) {
      stopped = x.day;
      mails.push({ day: x.day, letter: last, kind: "last", id: id++, fate: at === "spam" || left || (flagged != null && x.day >= flagged) ? "spam" : "ignored" });
      break;
    }
    const gap = x.day - prev;
    prev = x.day;
    tired *= Math.pow(0.5, gap / 9);
    cross *= Math.pow(0.5, gap / 45);
    if (at === "spam" || left || (flagged != null && x.day >= flagged)) {
      mails.push({ ...x, id: id++, fate: "spam" });
      if (!unread++) since = x.day;
      continue;
    }
    // A new sender gets the benefit of the doubt for a few weeks.
    const want = x.letter.worth + warm * 0.5 - (tired * 0.045) / r.patience + mood(r, x.day) + 0.42 * Math.exp(-x.day / 26);
    const opened = want > 0.92;
    mails.push({ ...x, id: id++, fate: opened ? "opened" : "ignored" });
    if (opened) {
      unread = 0;
      warm = Math.min(1, warm + 0.05 * x.letter.worth);
      cross *= 0.7;
    } else {
      if (!unread++) since = x.day;
      warm = Math.max(0, warm - 0.012);
      cross += 0.028 + tired * 0.004;
    }
    tired += 1;
    // Some leave whatever you send: they moved, or they gave up tea.
    const moved = r.no > 0 && hash(r.no * 7919 + x.day * 13) < 0.0016;
    if ((!opened && cross > r.temper) || moved) left = { day: x.day, how: r.way < (c.on.unsub ? 0.05 : 0.4) ? "reported" : "unsubscribed" };
  }
  return { mails, left, stopped };
}

export type Outcome = Life & {
  door: Door;
  /** Day the provider sent everyone's mail to spam. */
  flagged: number | null;
  /** Reports per 1,000 delivered over sixty days, at its worst. */
  worst: number;
  /** Of a thousand readers, how many opened something in the last sixty days of the year. */
  still: number;
  gone: number;
  reported: number;
};

export function year(y: Year, c: Choices): Outcome {
  const at = door(c);
  const sent = schedule(y, c);
  const all = Array.from({ length: READERS }, (_, i) => live(sent, c, reader(i), at, null, y.last));
  // The rate a provider would read, day by day, until it acts on it.
  let flagged: number | null = null;
  let worst = 0;
  if (at === "open") {
    const into = new Float64Array(DAYS + 1);
    const bad = new Float64Array(DAYS + 1);
    for (const l of all) {
      for (const m of l.mails) if (m.fate !== "spam") into[m.day]++;
      if (l.left?.how === "reported") bad[l.left.day]++;
    }
    let a = 0;
    let b = 0;
    for (let d = 0; d < DAYS; d++) {
      a += into[d] - (d >= WINDOW ? into[d - WINDOW] : 0);
      b += bad[d] - (d >= WINDOW ? bad[d - WINDOW] : 0);
      if (d < 30 || a < ENOUGH) continue;
      const rate = (b / a) * 1000;
      worst = Math.max(worst, rate);
      if (rate > LIMIT) {
        flagged = d;
        break;
      }
    }
  }
  const lives = flagged == null ? all : all.map((_, i) => live(sent, c, reader(i), at, flagged, y.last));
  const her = live(sent, c, HER, at, flagged, y.last);
  return {
    ...her,
    door: at,
    flagged,
    worst,
    still: lives.filter((l) => l.mails.some((m) => m.fate === "opened" && m.day >= DAYS - 60)).length,
    gone: lives.filter((l) => l.left?.how === "unsubscribed").length,
    reported: lives.filter((l) => l.left?.how === "reported").length,
  };
}

/** What she did by a day: the needs she would have met anyway, and the ones a letter she opened met for her. */
export function done(y: Year, o: Outcome, day: number) {
  const due = y.needs.filter((n) => n.day <= day);
  const met = (n: Year["needs"][number]) => o.mails.some((m) => m.kind === "need" && m.day === n.day && m.fate === "opened");
  return { all: due.filter((n) => n.anyway || met(n)).length, anyway: due.filter((n) => n.anyway).length, due: due.length };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const FIRSTS = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
/** Day 0 is January 1. */
export function date(d: number, short = false) {
  let m = 11;
  while (FIRSTS[m] > d) m--;
  return `${short ? MONTHS[m].slice(0, 3) : MONTHS[m]} ${d - FIRSTS[m] + 1}`;
}
export const month = (m: number) => MONTHS[m];

/** The old sender check's answers: what to fix, most serious first. */
export function fixes(c: Choices, worst: number) {
  const out: string[] = [];
  if (!c.on.spf && !c.on.dkim) return ["Sign the mail with SPF or DKIM, ideally both."];
  if (c.daily >= BULK) {
    if (!c.on.spf) out.push("Publish an SPF record that names your email platform.");
    if (!c.on.dkim) out.push("Turn on DKIM signing with your own domain, not the platform’s.");
    if (!c.on.dmarc) out.push("Publish a DMARC record. A policy of none is enough to start.");
    if (!c.on.aligned) out.push("Send from an address on the domain you authenticate.");
    if (!c.on.unsub) out.push("Add one-click unsubscribe, and honor it within two days.");
  }
  if (worst > LIMIT) out.push("Mail fewer people, less often, until reports fall.");
  return out;
}
