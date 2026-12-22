/*
 * One month of orders, counted by three systems, each by its own rules.
 *
 * Every order in the ledger has a time, a value, and what the shopper did on
 * the way to it. A system's count is a filter over that ledger, never a typed
 * number: the ad platforms claim an order for each platform that touched it
 * and date it by the touch; site analytics gives it to the last visit, in its
 * own time zone, and counts a page loaded twice as two; the shop's books know
 * only the visit that ended in the sale, and take refunds out.
 *
 * Each cause of disagreement can be settled. With all five settled the three
 * filters are the same filter, so the counts must meet; what stays apart is
 * the shoppers who said no to tracking, whose path nobody has.
 *
 * Then the credit for the agreed orders is split by five common models.
 */

export type Channel = "meta" | "google" | "email" | "organic" | "direct";
export const CHANNELS: { key: Channel; label: string }[] = [
  { key: "meta", label: "Meta ads" },
  { key: "google", label: "Google Ads" },
  { key: "email", label: "Email" },
  { key: "organic", label: "Organic search" },
  { key: "direct", label: "Direct" },
];
const isAd = (c: Channel) => c === "meta" || c === "google";

/** A visit, or an ad seen and not clicked. `before`: minutes before the order. */
export type Touch = { ch: Channel; seen?: boolean; before: number };
export type Order = {
  id: number;
  /** Minutes from midnight on November 1, shop time. */
  at: number;
  value: number;
  /** Oldest first. */
  touches: Touch[];
  /** Said yes to tracking. */
  known: boolean;
  refunded: boolean;
  /** Placed by staff to check the shop. */
  test: boolean;
  /** The thank-you page loaded twice, with no order number sent. */
  twice: boolean;
};

export type System = "ads" | "site" | "books";
export type Cause = "twice" | "seen" | "month" | "refunds" | "click";
/** In the order they stand on the bench. */
export const CAUSES: Cause[] = ["twice", "seen", "month", "refunds", "click"];
export const SYSTEMS: System[] = ["ads", "site", "books"];
export type On = Record<Cause, boolean>;
export const ALL: On = { twice: true, seen: true, month: true, refunds: true, click: true };
export const NONE: On = { twice: false, seen: false, month: false, refunds: false, click: false };

const DAY = 1440;
export const MONTH = 30 * DAY;
/** Each platform's own window for a click, as it comes, and Meta's for an ad only seen, in days. */
export const CLICK = { meta: 7, google: 30 };
export const VIEW = 1;
export const WINDOWS = [1, 30] as const;

const rand = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type Shop = {
  seed: number;
  /** Orders a day, with or without an ad behind them. */
  daily: number;
  first: number;
  refunds: number;
  /** Shoppers who say yes to tracking. */
  yes: number;
  prices: number[];
  /** Hours the shop's midnight is ahead of the analytics property's. */
  zone: number;
  /** How the journeys start: Meta clicked, Google clicked, both clicked, Meta seen only, no ad. */
  mix: [number, number, number, number, number];
};

export function ledger(p: Shop): Order[] {
  const r = rand(p.seed);
  const out: Order[] = [];
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const cum = p.mix.reduce<number[]>((a, x) => [...a, (a.at(-1) ?? 0) + x], []);
  const days = (max: number) => Math.round(DAY * (0.05 + max * Math.pow(r(), 2.1)));
  const from = -8 * DAY;
  const n = Math.round((MONTH + 16 * DAY) / DAY) * p.daily;
  const times = Array.from({ length: n }, () => {
    // More in the evening than in the morning, a few at midnight.
    const d = Math.floor(r() * (n / p.daily));
    const h = r() < 0.12 ? r() * 24 : 9 + 14.9 * Math.sqrt(r());
    return from + Math.round(d * DAY + h * 60);
  }).sort((a, b) => a - b);
  times.forEach((at, i) => {
    const u = r() * cum[4];
    const kind = cum.findIndex((c) => u < c);
    const touches: Touch[] = [];
    if (kind === 0 || kind === 2) touches.push({ ch: "meta", before: days(26) });
    if (kind === 1 || kind === 2) touches.push({ ch: "google", before: days(18) });
    if (kind === 3) touches.push({ ch: "meta", seen: true, before: Math.round(30 + r() * 1300) });
    if (kind === 1 && r() < 0.22) touches.push({ ch: "meta", seen: true, before: Math.round(30 + r() * 1300) });
    // How they came back, if they did: most ad clicks are not the last visit.
    const back = r();
    if (kind >= 3 || back < 0.66) {
      const ch = pick<Channel>(["email", "organic", "organic", "direct", "direct", "email"]);
      if (r() < 0.4) touches.push({ ch: pick<Channel>(["organic", "email"]), before: days(12) });
      touches.push({ ch, before: Math.round(2 + r() * 40) });
    }
    touches.sort((a, b) => b.before - a.before);
    out.push({ id: p.first + i, at, value: pick(p.prices), touches, known: r() < p.yes, refunded: r() < p.refunds, test: false, twice: r() < 0.045 });
  });
  // Staff checking that the ads still lead to a working checkout.
  for (let i = 0; i < 6; i++) {
    const o = out[Math.floor((0.24 + 0.09 * i) * out.length)];
    Object.assign(o, { test: true, refunded: false, known: true, value: 1, touches: [{ ch: "google", before: 4 }] });
  }
  return out;
}

const inMonth = (at: number) => at >= 0 && at < MONTH;
const clicks = (o: Order) => o.touches.filter((t) => !t.seen);
/** An ad was clicked within the window. */
const clicked = (o: Order, days: number) => clicks(o).some((t) => isAd(t.ch) && t.before <= days * DAY);
/** The visit the sale came from was an ad's, skipping typed-in visits, as site analytics does. */
const last = (o: Order) => clicks(o).filter((t) => t.ch !== "direct").at(-1);

/** How many times one system counts one order: 0, 1 or 2. */
export function counts(o: Order, s: System, on: On, window: number, zone: number): number {
  if (!o.known) return 0;
  if (on.refunds && (o.refunded || o.test)) return 0;
  if (s === "ads") {
    if (o.test) return 0;
    let n = 0;
    for (const p of ["meta", "google"] as const) {
      const own = o.touches.filter((t) => t.ch === p);
      const click = own.filter((t) => !t.seen && t.before <= (on.click ? window : CLICK[p]) * DAY).at(-1);
      const view = on.seen ? undefined : own.filter((t) => t.seen && t.before <= VIEW * DAY).at(-1);
      const by = click ?? view;
      if (by && inMonth(on.month ? o.at : o.at - by.before)) n++;
    }
    return on.twice ? Math.min(1, n) : n;
  }
  const by = last(o);
  const ad = on.click ? clicked(o, window) : !!by && isAd(by.ch);
  if (!ad) return 0;
  if (s === "books") return inMonth(o.at) && !o.refunded && !o.test ? 1 : 0;
  if (!inMonth(on.month ? o.at : o.at - zone * 60)) return 0;
  return o.twice && !on.twice ? 2 : 1;
}

export type Beam = { system: System; /** The count before the first glass, then after each. */ steps: number[] };

export function bench(orders: Order[], on: On, window: number, zone: number) {
  const beams: Beam[] = SYSTEMS.map((system) => ({
    system,
    steps: [0, 1, 2, 3, 4, 5].map((i) => {
      const upTo = { ...NONE };
      CAUSES.slice(0, i).forEach((c) => (upTo[c] = on[c]));
      return orders.reduce((n, o) => n + counts(o, system, upTo, window, zone), 0);
    }),
  }));
  const ends = beams.map((b) => b.steps[5]);
  return {
    beams,
    ends,
    met: ends.every((e) => e === ends[0]),
    /** Kept orders of the month whose path nobody has. */
    unknown: orders.filter((o) => !o.known && !o.refunded && !o.test && inMonth(o.at)).length,
  };
}

/** What one glass changes, order by order: the records behind the bend. */
export type Change = { o: Order; system: System; by: number };
export function changes(orders: Order[], cause: Cause, on: On, window: number, zone: number): Change[] {
  const before = { ...NONE };
  CAUSES.slice(0, CAUSES.indexOf(cause)).forEach((c) => (before[c] = on[c]));
  const after = { ...before, [cause]: true };
  return orders.flatMap((o) =>
    SYSTEMS.flatMap((system) => {
      const by = counts(o, system, after, window, zone) - counts(o, system, before, window, zone);
      return by ? [{ o, system, by }] : [];
    }),
  );
}

/* ---- Credit --------------------------------------------------------------- */

export const MODELS = [
  { key: "last", label: "Last click" },
  { key: "first", label: "First click" },
  { key: "linear", label: "Linear" },
  { key: "position", label: "Position-based" },
  { key: "decay", label: "Time decay" },
] as const;
export type Model = (typeof MODELS)[number]["key"];

/** Each visit's share of one sale, oldest first; the shares add up to one. */
export function shares(before: number[], model: Model): number[] {
  const n = before.length;
  if (model === "last") return before.map((_, i) => (i === n - 1 ? 1 : 0));
  if (model === "first") return before.map((_, i) => (i === 0 ? 1 : 0));
  if (model === "linear") return before.map(() => 1 / n);
  if (model === "position") {
    if (n <= 2) return before.map(() => 1 / n);
    return before.map((_, i) => (i === 0 || i === n - 1 ? 0.4 : 0.2 / (n - 2)));
  }
  // Half the weight for every seven days before the sale.
  const raw = before.map((b) => Math.pow(0.5, b / (7 * DAY)));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((x) => x / sum);
}

export const visits = clicks;
export const agreed = (orders: Order[], window: number, zone: number) => orders.filter((o) => counts(o, "books", ALL, window, zone) === 1);

/** The agreed orders, split by channel. */
export function credit(orders: Order[], model: Model): Record<Channel, number> {
  const by = { meta: 0, google: 0, email: 0, organic: 0, direct: 0 };
  for (const o of orders) {
    const v = clicks(o);
    shares(
      v.map((t) => t.before),
      model,
    ).forEach((w, i) => (by[v[i].ch] += w));
  }
  return by;
}

/** Whole orders that still add up to the total. */
export function whole(by: Record<Channel, number>): Record<Channel, number> {
  const keys = Object.keys(by) as Channel[];
  const total = Math.round(keys.reduce((a, k) => a + by[k], 0));
  const out = Object.fromEntries(keys.map((k) => [k, Math.floor(by[k])])) as Record<Channel, number>;
  let left = total - keys.reduce((a, k) => a + out[k], 0);
  for (const k of [...keys].sort((a, b) => (by[b] % 1) - (by[a] % 1))) if (left-- > 0) out[k]++;
  return out;
}

const NAMES = ["October", "November", "December"];
export function date(at: number, short = false) {
  const d = Math.floor(at / DAY);
  const [m, n] = d < 0 ? [0, 32 + d] : d < 30 ? [1, d + 1] : [2, d - 29];
  return `${short ? NAMES[m].slice(0, 3) : NAMES[m]} ${n}`;
}
export function clock(at: number) {
  const m = ((at % DAY) + DAY) % DAY;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
