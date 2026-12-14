/*
 * The afternoon's signals, as deterministic functions of the clock (minutes
 * after 14:00). Synthetic: shaped to show cause and effect, not measured.
 */

const n1 = (m: number) => Math.sin(m * 0.9) * 0.05 + Math.sin(m * 2.3 + 1) * 0.035 + Math.sin(m * 0.21 + 2) * 0.04;

/** p95 reply latency, seconds. The provider timeout at 14:07 is the only spike. */
export function latency(m: number) {
  const base = 0.84 + n1(m);
  if (m >= 7 && m < 11) return base + Math.pow((m - 7) / 4, 0.8) * 3.2;
  if (m >= 11 && m < 12) return base + 3.2 - (m - 11) * 2.6;
  if (m >= 12 && m < 13.5) return base + 0.6 * (1 - (m - 12) / 1.5);
  return base;
}

/** Conversations waiting for the agent. Backs up while replies are slow, then drains. */
export function queue(m: number) {
  const base = 14 + Math.sin(m * 0.7) * 3 + Math.sin(m * 1.9 + 0.5) * 2;
  if (m >= 7 && m < 11) return base + ((m - 7) / 4) * 44;
  if (m >= 11 && m < 15.5) return base + 44 * (1 - (m - 11) / 4.5);
  return base;
}

/** Error budget for the month, in slices. Five were spent before today; the timeout spends one. */
export const BUDGET = 24;
export const spent = (m: number) => 5 + (m >= 9 ? 1 : 0);

/** A chart path over the window [from, from + span], sampled every half minute up to `until`. */
export function path(f: (m: number) => number, from: number, span: number, until: number, w: number, h: number, max: number, pad = 4) {
  let d = "";
  const step = span > 60 ? 1 : 0.5;
  const a = Math.floor(from / step) * step;
  for (let m = a; m <= until + 0.001; m += step) {
    const x = Math.round(((m - from) / span) * w * 10) / 10;
    const y = Math.round((h - pad - (Math.min(max, f(m)) / max) * (h - pad * 2)) * 10) / 10;
    d += `${d ? "L" : "M"}${x} ${y}`;
  }
  return d;
}

export const clockText = (m: number) => {
  const mm = Math.floor(m);
  const h = 14 + Math.floor(mm / 60);
  return `${h}:${String(mm % 60).padStart(2, "0")}`;
};
