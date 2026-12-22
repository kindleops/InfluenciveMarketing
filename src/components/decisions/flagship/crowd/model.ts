/*
 * The crowd's statistics. A test is planned the usual way (two proportions,
 * a one-in-twenty chance of a false alarm split across the comparisons, an
 * eight-in-ten chance of catching the smallest change worth shipping), then
 * played day by day with exact binomial draws. A thousand of the same test
 * share one plan and differ only in luck, so what a reading rule does to
 * them can be counted instead of argued.
 *
 * Deterministic: test 37 is the same test on the server, in the browser and
 * in the spec. Rates are per 1,000 throughout.
 */

export type Plan = { rate: number; lift: number; daily: number; versions: number };
export type Truth = "nothing" | "worth";
export type Rule = "daily" | "weekly" | "once";
export type Call = "win" | "loss" | null;

export const TESTS = 1000;
/** Two-sided z for a one-in-twenty false alarm, split across one, two or three comparisons. */
export const Z = [0, 0, 1.96, 2.241, 2.394];
const Z_POWER = 0.8416;
/** Past this the page cannot hold still, and the advice is not to test. */
export const MAX_WEEKS = 26;

export type Size = { per: number; days: number; weeks: number; runDays: number; day: number; arm: number; total: number; long: boolean };

/** What the plan needs, in visitors and in whole weeks. */
export function size(p: Plan): Size {
  const p1 = p.rate / 1000;
  const p2 = (p.rate + p.lift) / 1000;
  const z = Z[p.versions] + Z_POWER;
  const per = Math.ceil((z * z * (p1 * (1 - p1) + p2 * (1 - p2))) / ((p2 - p1) * (p2 - p1)));
  const days = Math.ceil((per * p.versions) / p.daily);
  const weeks = Math.ceil(days / 7);
  const runDays = weeks * 7;
  /** Visitors each version gets in a day; the test runs whole weeks, so the sample is never short. */
  const day = Math.ceil(p.daily / p.versions);
  const arm = day * runDays;
  return { per, days, weeks, runDays, day, arm, total: arm * p.versions, long: weeks > MAX_WEEKS };
}

export function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Exact binomial draws by inversion: the cumulative table is built once, outward from the mode. */
export function binomial(n: number, p: number) {
  if (n <= 0 || p <= 0) return () => 0;
  const mode = Math.min(n, Math.floor((n + 1) * p));
  const odds = p / (1 - p);
  const w = new Map<number, number>([[mode, 1]]);
  let lo = mode;
  let hi = mode;
  for (let v = 1; lo > 0 && v > 1e-14; ) {
    v *= lo / ((n - lo + 1) * odds);
    w.set(--lo, v);
  }
  for (let v = 1; hi < n && v > 1e-14; ) {
    v *= ((n - hi) * odds) / (hi + 1);
    w.set(++hi, v);
  }
  const cdf = new Float64Array(hi - lo + 1);
  let sum = 0;
  for (let k = lo; k <= hi; k++) cdf[k - lo] = sum += w.get(k)!;
  for (let i = 0; i < cdf.length; i++) cdf[i] /= sum;
  return (u: number) => {
    let a = 0;
    let b = cdf.length - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      if (cdf[m] < u) a = m + 1;
      else b = m;
    }
    return lo + a;
  };
}

/** Buyers so far, by day (1-based) and version. */
export type Run = { no: number; days: number; versions: number; cum: Uint32Array };
export const buyers = (r: Run, day: number, arm: number) => (day <= 0 ? 0 : r.cum[(day - 1) * r.versions + arm]);

/** The first change is worth the planned lift, or nothing; any others are worth nothing. */
function dice(p: Plan, truth: Truth, z: Size) {
  const flat = binomial(z.day, p.rate / 1000);
  const real = truth === "worth" ? binomial(z.day, (p.rate + p.lift) / 1000) : flat;
  return Array.from({ length: p.versions }, (_, a) => (a === 1 ? real : flat));
}

function play(no: number, p: Plan, z: Size, d: ReturnType<typeof dice>): Run {
  const rnd = mulberry(no * 7919 + 13);
  const cum = new Uint32Array(z.runDays * p.versions);
  for (let day = 0; day < z.runDays; day++)
    for (let a = 0; a < p.versions; a++) cum[day * p.versions + a] = (day ? cum[(day - 1) * p.versions + a] : 0) + d[a](rnd());
  return { no, days: z.runDays, versions: p.versions, cum };
}

export const run = (no: number, p: Plan, truth: Truth): Run => {
  const z = size(p);
  return play(no, p, z, dice(p, truth, z));
};
/** The same visitors counted by an earlier step: always really different, whatever the change is worth in the end. */
export function early(no: number, p: Plan, rate: number, lift: number): Run {
  const z = size(p);
  const flat = binomial(z.day, rate / 1000);
  const real = binomial(z.day, (rate + lift) / 1000);
  return play(
    no + 5000,
    p,
    z,
    Array.from({ length: p.versions }, (_, a) => (a === 1 ? real : flat)),
  );
}
export const thousand = (p: Plan, truth: Truth): Run[] => {
  const z = size(p);
  const d = dice(p, truth, z);
  return Array.from({ length: TESTS }, (_, i) => play(i + 1, p, z, d));
};

export type Reading = { a: number; b: number; gap: number; half: number; lo: number; hi: number; call: Call };

/** What a dashboard would show at the end of a day: the gap, its range, and whether the range clears zero. */
export function read(r: Run, z: Size, day: number, arm = 1): Reading {
  const n = z.day * day;
  if (n <= 0) return { a: 0, b: 0, gap: 0, half: 0, lo: 0, hi: 0, call: null };
  const a = buyers(r, day, 0) / n;
  const b = buyers(r, day, arm) / n;
  const half = Z[r.versions] * Math.sqrt((a * (1 - a) + b * (1 - b)) / n) * 1000;
  const gap = (b - a) * 1000;
  return { a: a * 1000, b: b * 1000, gap, half, lo: gap - half, hi: gap + half, call: gap - half > 0 ? "win" : gap + half < 0 ? "loss" : null };
}

/** The best-looking change on a day. */
export function lead(r: Run, z: Size, day: number) {
  let arm = 1;
  let best = read(r, z, day, 1);
  for (let a = 2; a < r.versions; a++) {
    const x = read(r, z, day, a);
    if (x.lo > best.lo) {
      best = x;
      arm = a;
    }
  }
  return { arm, ...best };
}

export type End = { no: number; day: number; call: Call; arm: number; gap: number };

/** Where a test ends under a reading rule: the first look whose range clears zero, or the last day. */
export function end(r: Run, z: Size, rule: Rule): End {
  const step = rule === "daily" ? 1 : rule === "weekly" ? 7 : r.days;
  for (let day = step; day <= r.days; day += step) {
    const x = lead(r, z, day);
    if (x.call || day >= r.days) return { no: r.no, day, call: x.call, arm: x.arm, gap: x.gap };
  }
  return { no: r.no, day: r.days, call: null, arm: 1, gap: 0 };
}

export type Tally = { ends: End[]; wins: number; losses: number; none: number; right: number; claimed: number };

export function tally(runs: Run[], z: Size, rule: Rule): Tally {
  const ends = runs.map((r) => end(r, z, rule));
  const won = ends.filter((e) => e.call === "win");
  return {
    ends,
    wins: won.length,
    losses: ends.filter((e) => e.call === "loss").length,
    none: ends.filter((e) => !e.call).length,
    /** Winners that are the change that really is worth something. */
    right: won.filter((e) => e.arm === 1).length,
    /** What the winners claim, on average. */
    claimed: won.length ? won.reduce((n, e) => n + e.gap, 0) / won.length : 0,
  };
}

/** The first day after which a reader who looks every day would have called it. */
export const firstCall = (r: Run, z: Size) => {
  const e = end(r, z, "daily");
  return e.call ? e.day : null;
};
