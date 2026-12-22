import { clock, date, DAY, type Desk, type Outcome, type Row } from "./types";

/*
 * Routing, replayed. Used by every month that is about answering people:
 * the lift company, the software company, the brokerage.
 *
 * A person sees a new inquiry after their usual lag, inside working hours,
 * and once they are free of the one before. A claim window passes an
 * inquiry on when nobody has opened it in time; every pass costs the next
 * person the time to read it, and after three it goes to the manager. A
 * renamed form field empties the column the rules route on, from the 14th.
 */

export type Lead = Row & {
  /** Which patch it belongs to: a person's key. */
  patch: string;
  /** Someone we already know, and whose they are. */
  known?: string;
  /** The same person as an earlier row, and the least careful match that sees it (0 email, 1 email or phone, 2 name and address). */
  dup?: readonly [of: string, level: 0 | 1 | 2];
  /** A different person whom a loose match takes for an earlier row. */
  like?: string;
  /** Agreed to be texted, in writing. */
  text?: boolean;
  /** Came through the form whose field is renamed. */
  form?: boolean;
};


/** The scale: a minute at the spine, two days at the edge. Rounded, since a server and a browser may not agree on the last digit of a logarithm. */
export const along = (min: number) => Math.round(1000 * Math.min(1, Math.max(0.02, Math.log(Math.max(1, min)) / Math.log(2880)))) / 1000;
export const LEAD_TICKS = [
  { at: along(5), label: "5 min" },
  { at: along(60), label: "1 hour" },
  { at: along(DAY), label: "1 day" },
];
export const span = (m: number) => {
  if (m < 60) return `${Math.max(1, Math.round(m))} min`;
  if (m < 24 * 60) return `${Math.round(m / 60)} h`;
  const d = Math.round((m / DAY) * 2) / 2;
  return d === 1 ? "1 day" : `${String(d).replace(".5", "½").replace(/^0½/, "½")} days`;
};

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const CLAIM = [0, 60, 15, 5];

export function route(rows: readonly Lead[], desk: Desk, choice: readonly number[]): Outcome[] {
  const [knownRule, claimI, afterRule, match, textRule, alarm] = choice as [number, number, number, number, number, number];
  const claim = CLAIM[claimI]!;
  const [open, close] = desk.hours;
  const free: Record<string, number> = {};
  const done: Record<string, Outcome> = {};
  // Passed on, an inquiry goes around the others in turn.
  const ring = Object.keys(desk.lag).filter((k) => k !== "S");
  const inside = (t: number) => Math.floor(t / DAY) % 7 < 5 && t % DAY >= open && t % DAY < close;
  const next = (t: number): number => {
    if (inside(t)) return t;
    const d = Math.floor(t / DAY);
    let day = t % DAY < open ? d : d + 1;
    while (day % 7 > 4) day++;
    return day * DAY + open;
  };
  // Working minutes later, carried over nights and weekends.
  const later = (t: number, m: number): number => {
    let now = next(t);
    let left = m;
    for (;;) {
      const end = Math.floor(now / DAY) * DAY + close;
      if (now + left < end) return now + left;
      left -= end - now;
      now = next(end);
    }
  };
  const sees = (who: string, t: number) => Math.max(later(t, desk.lag[who] ?? 30), later(free[who] ?? 0, 0));
  const answer = (who: string, t: number) => {
    free[who] = later(t, 25);
  };
  let told: number | null = null;
  let turn = 0;

  return rows.map((r) => {
    const log: string[] = [`${date(r.t)}, ${clock(r.t)}. Received.`];
    const end = (o: Omit<Outcome, "len" | "wait" | "size" | "log"> & { size: number; wait?: string }): Outcome => {
      const out: Outcome = { ...o, wait: o.wait ?? span(o.size), len: along(o.size), log };
      done[r.id] = out;
      return out;
    };
    const say = (t: number) => (Math.floor(t / DAY) === Math.floor(r.t / DAY) ? clock(t) : `${date(t)}, ${clock(t)}`);

    // A text the moment it lands, whatever the hour and whether or not they agreed to one.
    const refused = !r.text && textRule === 0;
    if (textRule === 0) log.push(r.text ? "Texted a hello. They had agreed to texts." : "Texted a hello. Nothing on file says they agreed to it.");
    else if (r.text) log.push("Agreed to texts, so a hello goes out in daytime hours.");
    else log.push("No consent to text on file. Email only.");

    // Is this someone we have already?
    if (r.dup) {
      const first = done[r.dup[0]];
      if (match >= r.dup[1] && first) {
        if (!first.to) {
          // Joined to an inquiry nobody has: it is no better off than that one.
          log.push(`Matched to an earlier inquiry by ${desk.match[match]}. Nobody has that one, so this one waits with it.`);
          return end({ to: null, size: 2880, kind: "lost", wait: "still waiting" });
        }
        log.push(`Matched to an earlier inquiry by ${desk.match[match]}. One record, one person: ${desk.name[first.to]}.`);
        return end({ to: first.to, size: 3, kind: refused ? "refused" : "joined", wait: "joined" });
      }
      log.push(`Checked by ${desk.match[match]}. No match, so it became a second person.`);
    }
    if (r.like && match === 2) {
      log.push(`Matched to an earlier inquiry by ${desk.match[2]}. It was somebody else, and their inquiry disappeared into the first one.`);
      return end({ to: done[r.like]?.to ?? null, size: 2880, kind: "merged", wait: "never" });
    }

    // Where does it belong?
    let who = r.patch;
    if (r.known) {
      if (knownRule) {
        who = r.known;
        log.push(`Already on file. Sent to ${desk.name[who]}, who knows them.`);
      } else log.push(`Already on file with ${desk.name[r.known]}. No rule asks, so it was treated as new.`);
    }
    let start = r.t;
    if (r.form && r.t >= desk.renamed && !(r.known && knownRule)) {
      if (!alarm) {
        log.push(`“${desk.field[0]}” arrived empty. The form now calls it “${desk.field[1]}”. No rule matched, and nobody was told.`);
        return end({ to: null, size: 2880, kind: "lost", wait: "still waiting" });
      }
      if (told == null || r.t < told) {
        told ??= later(r.t, 90);
        start = later(r.t, 12);
        log.push(`“${desk.field[0]}” arrived empty. An alert went to ${desk.name[desk.manager]}, who assigned it by hand at ${say(start)}.`);
      } else log.push(`“${desk.field[1]}” is mapped again since the alert.`);
    }

    // Nights and weekends.
    if (!inside(r.t) && afterRule === 1) {
      const t = r.t + 9;
      log.push(`After hours. ${cap(desk.name[desk.duty]!)} answered at ${say(t)}${r.known && knownRule ? ` and left a note for ${desk.name[who]}` : ""}.`);
      return end({ to: desk.duty, size: 9, kind: refused ? "refused" : "ok" });
    }
    if (!inside(start)) log.push(`After hours. It waited until ${say(next(start))}.`);

    // Who opens it, and when.
    let seen = sees(who, start);
    let from = next(start);
    let hops = 0;
    if (claim && r.known && who === r.known) {
      // Their own person is reminded; they are not handed to a stranger.
      const nudged = later(from + claim, 4 + (desk.lag[who] ?? 30) * 0.2);
      if (seen > nudged) {
        log.push(`Not opened in ${claim} minutes, so ${desk.name[who]} got a reminder.`);
        seen = Math.max(nudged, later(free[who] ?? 0, 0));
      }
    } else if (claim) {
      const others = ring.filter((k) => k !== who);
      const order = [who, ...others.map((_, i) => others[(turn + i) % others.length]!)];
      if (seen - from > claim) turn++;
      while (seen - from > claim && hops < 3) {
        const pass = from + claim;
        hops++;
        const to = hops < 3 ? order[hops]! : desk.manager;
        log.push(`${cap(desk.name[who]!)} had not opened it in ${claim} minutes. Passed to ${desk.name[to]}.`);
        who = to;
        from = pass;
        // An alert is quicker than an inbox, and each new person still has to read it first.
        seen = to === desk.manager ? later(pass, 55) : Math.max(later(pass, 4 + (desk.lag[to] ?? 30) * 0.2), later(free[to] ?? 0, 0));
      }
    }
    answer(who, seen);
    log.push(`${cap(desk.name[who]!)} answered at ${say(seen)}.`);
    const size = seen - r.t;
    if (r.dup) {
      log.push("Two people have now called the same customer.");
      return end({ to: who, size, kind: "twice" });
    }
    if (r.known && who !== r.known && !hops) {
      log.push("They had to explain themselves from the beginning.");
      return end({ to: who, size, kind: "wrong" });
    }
    if (refused) return end({ to: who, size, kind: "refused" });
    if (hops >= 3) {
      log.push("Three people had it before anyone read it.");
      return end({ to: who, size, kind: "passed" });
    }
    return end({ to: who, size, kind: size > 60 ? "slow" : "ok" });
  });
}

export const leadRules = (known: string, match: readonly [string, string, string]) =>
  [
    { key: "known", name: known, options: ["Next in line", "Their own person"], today: 0, draft: 1 },
    { key: "claim", name: "Nobody opens it? Pass it on after", options: ["Never", "1 hour", "15 min", "5 min"], today: 0, draft: 2 },
    { key: "after", name: "Nights and weekends", options: ["Wait for morning", "Someone is on duty"], today: 0, draft: 0 },
    { key: "match", name: "One person twice? Match by", options: match, today: 0, draft: 1 },
    { key: "text", name: "Text a hello", options: ["To everyone", "Only if they agreed"], today: 0, draft: 1 },
    { key: "alarm", name: "A field arrives empty", options: ["Carry on", "Tell a person"], today: 0, draft: 0 },
  ] as const;
