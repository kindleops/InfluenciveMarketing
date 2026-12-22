import type { Work, WorkDay } from "./types";

/*
 * One day of work under a set of limits, worked out from first principles:
 *
 *   1. Work that a person must always see goes to a person.
 *   2. Work that needs a system the automation may not touch goes to a person.
 *   3. Work a written rule can settle is settled by the rule, no model.
 *   4. The rest is read by a model. Where it is sure enough and little is at
 *      stake, it acts; otherwise it asks.
 *
 * One reviewer answers what it asks, between their own work, the shortest
 * patience first; an emergency interrupts them. Work that waits too long is
 * lost; work still open at closing time waits for tomorrow. A reviewer with RUSH or more items waiting signs
 * without reading, so a wrong draft slips through them too. A system that is
 * down holds what the system would have done until it is back, unless the
 * sender cannot wait; a person works around it by hand, at half the speed.
 *
 * The model can be sure and wrong. That is why there are two limits and why
 * neither is enough alone. Deterministic: the same limits give the same day.
 */

export const OPEN = 8 * 60;
export const NOON = 12 * 60;
export const ONE = 13 * 60;
export const CLOSE = 17 * 60;
/** The span the instrument draws. */
export const FROM = 7 * 60;
export const TO = 18 * 60;
export const RUSH = 4;

export type Limits = {
  /** Acts alone at or above this certainty, 50 to 100. */
  sure: number;
  /** Acts alone at or below this cost of a mistake, 0 to 100. */
  stake: number;
  /** Systems it may not touch. */
  off: string[];
  /** The day's outage happens. */
  down: boolean;
};

export type Why = "rule" | "alone" | "never" | "off" | "unsure" | "stake" | "down";
export type State = "done" | "mistake" | "lost" | "waiting";

export type Result = {
  id: string;
  by: "rule" | "alone" | "person";
  why: Why;
  state: State;
  /** When it was finished; null when it was lost or still waiting at close. */
  done: number | null;
  /** When the sender gave up. */
  lost: number | null;
  /** The reviewer's time on it. */
  desk: [number, number] | null;
  /** Held while a system was down. */
  held: boolean;
  /** Done by hand while a system was down. */
  slow: boolean;
  /** Signed with too much waiting. */
  rushed: boolean;
};

export type DayResult = {
  each: Result[];
  rule: number;
  alone: number;
  person: number;
  mistakes: number;
  lost: number;
  waiting: number;
  /** The reviewer's minutes. */
  minutes: number;
  last: number;
};

/** The work as it reads today: yesterday's corrections applied. */
export function asRead(w: Work, taught: readonly string[]): Work {
  if (!w.after || !taught.includes(w.id)) return w;
  return { ...w, sure: w.after.sure, right: true };
}

export function route(w: Work, l: Limits): Why {
  if (w.never) return "never";
  if (w.needs.some((n) => l.off.includes(n))) return "off";
  if (w.rule) return "rule";
  if (w.sure < l.sure) return "unsure";
  if (w.stake > l.stake) return "stake";
  return "alone";
}

/** The next minute the reviewer is at the desk. */
const atDesk = (t: number) => (t < OPEN ? OPEN : t >= NOON && t < ONE ? ONE : t);

export function runDay(day: WorkDay, l: Limits, taught: readonly string[] = []): DayResult {
  const out = new Map<string, Result>();
  const queue: { w: Work; why: Why; slow: boolean; minutes: number; ready: number }[] = [];
  const calls: [number, number][] = [];
  const { system, from, to } = day.outage;

  for (const raw of day.work) {
    const w = asRead(raw, taught);
    const why = route(w, l);
    const down = l.down && w.needs.includes(system) && w.at >= from && w.at < to;
    if (why === "rule" || why === "alone") {
      if (down && w.patience != null && w.at + w.patience < to) {
        // It cannot wait for the system: a person does it by hand.
        queue.push({ w, why: "down", slow: true, minutes: w.minutes * 2, ready: w.at + 5 });
        continue;
      }
      out.set(w.id, {
        id: w.id,
        by: why === "rule" ? "rule" : "alone",
        why,
        state: w.right ? "done" : "mistake",
        done: down ? to + 1 : w.at + 1,
        lost: null,
        desk: null,
        held: down,
        slow: false,
        rushed: false,
      });
      continue;
    }
    if (w.urgent) {
      const end = w.at + 1 + w.minutes;
      calls.push([w.at + 1, end]);
      out.set(w.id, { id: w.id, by: "person", why, state: "done", done: end, lost: null, desk: [w.at + 1, end], held: false, slow: false, rushed: false });
      continue;
    }
    const slow = down && !w.never;
    queue.push({ w, why, slow, minutes: slow ? w.minutes * 2 : w.minutes, ready: w.at });
  }

  let t = OPEN;
  const left = [...queue];
  while (left.length) {
    const next = Math.min(...left.map((q) => q.ready));
    t = atDesk(Math.max(t, next));
    for (const [a, b] of calls) if (t >= a && t < b) t = b;
    const waiting = left.filter((q) => q.ready <= t);
    waiting.sort((a, b) => a.w.at + (a.w.patience ?? 1e4) - (b.w.at + (b.w.patience ?? 1e4)) || a.w.at - b.w.at);
    const q = waiting[0];
    left.splice(left.indexOf(q), 1);
    const { w, why } = q;
    // An emergency that comes in part way through is taken there and then.
    const end = t + q.minutes + calls.reduce((s, [a, b]) => s + (a >= t && a < t + q.minutes ? b - a : 0), 0);
    const gaveUp = w.patience != null && end > w.at + w.patience ? w.at + w.patience : null;
    if (gaveUp != null && gaveUp <= t) {
      // They had gone before anyone opened it: a minute to find that out.
      out.set(w.id, { id: w.id, by: "person", why, state: "lost", done: null, lost: gaveUp, desk: null, held: false, slow: false, rushed: false });
      t += 1;
      continue;
    }
    if (end > CLOSE) {
      out.set(w.id, { id: w.id, by: "person", why, state: "waiting", done: null, lost: null, desk: null, held: false, slow: false, rushed: false });
      continue;
    }
    const rushed = waiting.length >= RUSH;
    const slipped = rushed && !w.right && !w.never;
    out.set(w.id, {
      id: w.id,
      by: "person",
      why,
      state: gaveUp != null ? "lost" : slipped ? "mistake" : "done",
      done: gaveUp != null ? null : end,
      lost: gaveUp,
      desk: [t, end],
      held: false,
      slow: q.slow,
      rushed,
    });
    t = end + day.between;
  }

  const each = day.work.map((w) => out.get(w.id)!);
  const n = (f: (r: Result) => boolean) => each.filter(f).length;
  return {
    each,
    rule: n((r) => r.by === "rule"),
    alone: n((r) => r.by === "alone"),
    person: n((r) => r.by === "person"),
    mistakes: n((r) => r.state === "mistake"),
    lost: n((r) => r.state === "lost"),
    waiting: n((r) => r.state === "waiting"),
    minutes: each.reduce((s, r) => s + (r.desk ? r.desk[1] - r.desk[0] : 0), 0),
    last: Math.max(0, ...each.map((r) => r.done ?? 0)),
  };
}

/** What the day taught it: corrections made by a person, and mistakes found afterwards. */
export function lessons(day: WorkDay, r: DayResult): string[] {
  return day.work.filter((w, i) => w.after && (r.each[i].state === "mistake" || (r.each[i].by === "person" && r.each[i].state === "done"))).map((w) => w.id);
}

export const PRESETS = [
  { key: "ask", label: "Ask every time" },
  { key: "start", label: "Where we would start" },
  { key: "run", label: "Let it run" },
] as const;
export type PresetKey = (typeof PRESETS)[number]["key"];

export function preset(day: WorkDay, key: PresetKey): Pick<Limits, "sure" | "stake"> {
  if (key === "ask") return { sure: 100, stake: 0 };
  if (key === "run") return { sure: 50, stake: 100 };
  return day.start;
}

/** 8:05 AM */
export function clock(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
