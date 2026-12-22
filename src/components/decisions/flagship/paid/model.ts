import type { Account, Line, Move } from "./types";

/*
 * A season of paid media, week by week, worked out from a small honest model:
 *
 *   bookings = demand × most × page × freshness × learning × (1 − e^(−useful spend / scale))
 *
 *   Diminishing returns  each line fills up: the next booking always costs
 *                        more than the last (`next`).
 *   Waste                searches that never book take their share of the
 *                        money until they are struck out; striking one that
 *                        does book loses those bookings.
 *   Fatigue              a picture ad tires from its third week and recovers
 *                        only when it is replaced.
 *   Learning             a line whose budget moves by more than a fifth, or
 *                        whose ad or page changes, delivers less that week.
 *   Review               where ads need approval, a new one starts a week late.
 *   Room                 bookings past what the business can take are turned
 *                        away, and the money is spent all the same.
 *   The gap              platforms count bookings that would have come anyway,
 *                        and two of them count the same one.
 *
 * The same moves always give the same season. Every figure on the page comes
 * from here; none of it is a forecast or a result.
 */

export const WEEKS = 12;
/** The visitor's first week (0-based): the house ran the eight before it. */
export const YOURS = 8;
/** A budget change past this share restarts learning. */
export const STEADY = 0.2;
const LEARNING = 0.86;
const FLOOR = 0.4;

export type LineState = {
  spend: number;
  struck: string[];
  page: boolean;
  art: number;
  /** Weeks the ad has been running. */
  age: number;
  waiting: ("fresh" | "page")[];
  learning: boolean;
};
export type LineResult = LineState & {
  booked: number;
  claimed: number;
  turned: number;
  /** What one more booking would cost, or null where there is no room for it. */
  next: number | null;
  /** The same price, whether or not there is room: where this line's money stops on its curve. */
  edge: number;
  /** 0–1: how much of the ad's first pull is left. */
  fresh: number;
  /** Dollars that went to searches that never book. */
  wasted: number;
};
export type WeekResult = {
  lines: Record<string, LineResult>;
  spent: number;
  held: number;
  booked: number;
  claimed: number;
  turned: number;
};

export const first = (a: Account): Record<string, LineState> =>
  Object.fromEntries(a.lines.map((l) => [l.id, { spend: l.start, struck: [], page: false, art: 0, age: 0, waiting: [], learning: false }]));

/** The state a week runs in: last week's, with this Monday's moves made. */
export function turn(a: Account, was: Record<string, LineState>, moves: Move[]): Record<string, LineState> {
  const out: Record<string, LineState> = {};
  for (const l of a.lines) {
    const w = was[l.id];
    const s: LineState = { spend: w.spend, struck: [...w.struck], page: w.page, art: w.art, age: w.age + 1, waiting: [], learning: false };
    // What was approved since last Monday starts now.
    const starts = new Set<"fresh" | "page">(w.waiting);
    for (const m of moves) {
      if (m.do === "spend") {
        if (m.to[l.id] != null) s.spend = Math.max(0, m.to[l.id]);
      } else if (m.id === l.id) {
        if (m.do === "strike") {
          if (!s.struck.includes(m.q)) s.struck.push(m.q);
        } else if (a.review.weeks && !starts.has(m.do)) s.waiting.push(m.do);
        else starts.add(m.do);
      }
    }
    if (starts.has("fresh") && l.creative) {
      s.art = (w.art + 1) % l.creative.length;
      s.age = 0;
    }
    if (starts.has("page") && l.page) s.page = true;
    s.learning = starts.size > 0 || (w.spend > 0 ? Math.abs(s.spend - w.spend) / w.spend > STEADY : s.spend > 0);
    out[l.id] = s;
  }
  return out;
}

/** The curve a line is on this week: bookings = top × (1 − e^(−spend × useful / scale)). */
export function curve(a: Account, l: Line, s: LineState, week: number) {
  const demand = l.demand?.[week] ?? a.weeks[week].demand;
  const fresh = l.tires ? Math.max(FLOOR, Math.exp(-l.tires * Math.max(0, s.age - 2))) : 1;
  const terms = l.terms ?? [];
  const named = terms.reduce((n, t) => n + t.share, 0);
  const live = terms.filter((t) => !s.struck.includes(t.q));
  const good = 1 - named + terms.reduce((n, t) => n + (t.books ? t.share : 0), 0);
  const liveGood = 1 - named + live.reduce((n, t) => n + (t.books ? t.share : 0), 0);
  const liveAll = 1 - named + live.reduce((n, t) => n + t.share, 0);
  return {
    top: demand * l.most * (s.page && l.page ? l.page.lift : 1) * fresh * (s.learning ? LEARNING : 1) * (liveGood / good),
    useful: liveGood / liveAll,
    fresh,
  };
}

export const roomIn = (a: Account, week: number) => a.weeks[week].room ?? a.room.n;

export function measure(a: Account, state: Record<string, LineState>, week: number): WeekResult {
  const each = a.lines.map((l) => {
    const s = state[l.id];
    const c = curve(a, l, s, week);
    const x = (s.spend * c.useful) / l.scale;
    const raw = c.top * (1 - Math.exp(-x));
    const slope = (c.top * c.useful * Math.exp(-x)) / l.scale;
    return { l, s, c, raw, slope, kept: l.room ? Math.min(raw, l.room.n) : raw };
  });
  const room = roomIn(a, week);
  const wanted = each.reduce((n, e) => n + e.kept, 0);
  const squeeze = wanted > room ? room / wanted : 1;
  // Whole bookings, shared out so they never add up to more than there is room for.
  const parts = each.map((e) => e.kept * squeeze);
  const whole = parts.map(Math.round);
  for (let over = whole.reduce((n, x) => n + x, 0) - room; over > 0; over--) {
    let k = 0;
    for (let i = 1; i < whole.length; i++) if (whole[i] - parts[i] > whole[k] - parts[k]) k = i;
    whole[k]--;
  }
  const lines: Record<string, LineResult> = {};
  each.forEach((e, i) => {
    const booked = whole[i];
    const full = squeeze < 1 || (e.l.room != null && e.raw >= e.l.room.n);
    lines[e.l.id] = {
      ...e.s,
      booked,
      claimed: Math.round(e.raw * e.l.claim),
      turned: Math.max(0, Math.round(e.raw) - booked),
      next: full ? null : 1 / e.slope,
      edge: 1 / e.slope,
      fresh: e.c.fresh,
      wasted: Math.round(e.s.spend * (1 - e.c.useful)),
    };
  });
  const all = Object.values(lines);
  const sum = (k: "spend" | "booked" | "claimed" | "turned") => all.reduce((n, r) => n + r[k], 0);
  return { lines, spent: sum("spend"), held: a.budget - sum("spend"), booked: sum("booked"), claimed: sum("claimed"), turned: sum("turned") };
}

/** The season under a list of moves for each Monday. */
export function season(a: Account, moves: Move[][]): WeekResult[] {
  const out: WeekResult[] = [];
  let s = first(a);
  for (let w = 0; w < moves.length; w++) {
    s = turn(a, s, moves[w]);
    out.push(measure(a, s, w));
  }
  return out;
}

export const house = (a: Account): Move[][] => a.weeks.map((w) => w.moves);
/** The house's eight weeks, then nothing touched again. */
export const untouched = (a: Account): Move[][] => a.weeks.map((w, i) => (i < YOURS ? w.moves : []));

/**
 * Budgets that buy bookings on every line up to one price and no further,
 * inside the week's money, to the nearest step. The rest stays held back.
 */
export function upTo(a: Account, state: Record<string, LineState>, week: number, price: number, step: number): Record<string, number> {
  const at = (p: number) =>
    a.lines.map((l) => {
      const c = curve(a, l, { ...state[l.id], learning: false }, week);
      const s = Math.max(0, (l.scale / c.useful) * Math.log((c.top * c.useful * p) / l.scale));
      const most = l.room ? (c.top > l.room.n ? (-l.scale / c.useful) * Math.log(1 - l.room.n / c.top) : Infinity) : Infinity;
      return Math.min(Number.isFinite(s) ? s : 0, most);
    });
  let lo = 0;
  let hi = price;
  const total = (p: number) => at(p).reduce((n, x) => n + x, 0);
  if (total(price) > a.budget) {
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (total(mid) > a.budget) hi = mid;
      else lo = mid;
    }
  } else lo = price;
  return Object.fromEntries(a.lines.map((l, i) => [l.id, Math.floor(at(lo)[i] / step) * step]));
}

export const total = (rs: WeekResult[], from = YOURS) =>
  rs.slice(from).reduce((n, r) => ({ booked: n.booked + r.booked, claimed: n.claimed + r.claimed, spent: n.spent + r.spent, turned: n.turned + r.turned }), {
    booked: 0,
    claimed: 0,
    spent: 0,
    turned: 0,
  });

export const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
/** The step money moves in: about a sixtieth of the week, in round dollars. */
export const stepOf = (a: Account) => (a.budget >= 30000 ? 500 : a.budget >= 10000 ? 200 : a.budget >= 4000 ? 100 : 50);
