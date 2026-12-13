/*
 * Reservations for Wrenmoor House, a fictional property. Synthetic, deterministic
 * inventory for March and April 2027, with the stay rules a real house keeps:
 * a private celebration that closes the house, two nights for Saturday
 * arrivals, three over Easter, and party sizes per kind of room. No rates are
 * modelled: this example shows availability and rules only.
 */

export type RoomKind = "upper" | "garden" | "access" | "suite";

export const KINDS: { id: RoomKind; name: string; count: number; sleeps: number; note: string }[] = [
  { id: "upper", name: "Upper Room", count: 6, sleeps: 2, note: "Third floor under the eaves, quiet, garden or park side" },
  { id: "garden", name: "Garden Room", count: 5, sleeps: 2, note: "French windows to a balcony over the canal and lawn" },
  { id: "access", name: "Accessible King", count: 2, sleeps: 2, note: "Step-free from the lift, walk-in shower with rails" },
  { id: "suite", name: "The Long Suite", count: 1, sleeps: 3, note: "Sitting room and bedroom across the south front" },
];

/** Day 0 is Monday 1 March 2027; day 60 is Friday 30 April 2027. */
export const DAYS = 61;
export const START_DOW = 0; // Monday
const MONTHS = [
  { name: "March", start: 0, len: 31 },
  { name: "April", start: 31, len: 30 },
];
export { MONTHS };
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DOW_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const dow = (d: number) => (START_DOW + d) % 7;
export const monthOf = (d: number) => (d < 31 ? 0 : 1);
export const dateNum = (d: number) => (d < 31 ? d + 1 : d - 30);
export const shortDate = (d: number) => `${DOW[dow(d)]} ${dateNum(d)} ${d < 31 ? "Mar" : "Apr"}`;
export const longDate = (d: number) => `${DOW_LONG[dow(d)]} ${dateNum(d)} ${MONTHS[monthOf(d)].name}`;

const PRIVATE_HIRE = 19; // Saturday 20 March: the whole house for a wedding
const EASTER = [24, 25, 26, 27]; // nights of Thu 25 to Sun 28 March
const isSat = (d: number) => dow(d) === 5;

function hash(n: number) {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 0x5bd1e995) >>> 0;
  x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}

/** Rooms of a kind still free on a night (the night that begins on day d). */
export function free(kind: RoomKind, d: number): number {
  const k = KINDS.find((x) => x.id === kind)!;
  if (d === PRIVATE_HIRE) return 0;
  const wd = dow(d);
  const weekend = wd === 4 || wd === 5;
  let demand = weekend ? 0.78 : wd === 6 ? 0.32 : 0.48;
  if (EASTER.includes(d)) demand = 0.9;
  if (d === PRIVATE_HIRE - 1 || d === PRIVATE_HIRE + 1) demand = 0.86; // wedding guests either side
  const salt = { upper: 1, garden: 2, access: 3, suite: 4 }[kind];
  const taken = Math.round(k.count * Math.min(1, demand + (hash(d * 7 + salt * 131) - 0.5) * 0.5));
  return Math.max(0, k.count - taken);
}

export type Verdict = {
  kind: RoomKind;
  ok: boolean;
  left: number;
  /** Plain reasons a person would give at the desk. */
  reasons: string[];
  alt?: { a: number; d: number };
};

export type Rule = { id: string; text: string; applies: boolean };

export function rules(a: number, d: number): Rule[] {
  const nights = d - a;
  return [
    { id: "hire", text: "Saturday 20 March: the house is closed for a private celebration", applies: a <= PRIVATE_HIRE && d > PRIVATE_HIRE },
    { id: "sat", text: "Saturday arrivals stay at least two nights", applies: isSat(a) && nights < 2 },
    { id: "easter", text: "Over Easter (25 to 29 March) stays are three nights or more", applies: EASTER.includes(a) && nights < 3 },
  ];
}

function okRange(kind: RoomKind, a: number, d: number, guests: number) {
  const k = KINDS.find((x) => x.id === kind)!;
  if (a < 0 || d > DAYS || d <= a) return { ok: false, left: 0 };
  if (guests > k.sleeps) return { ok: false, left: 0 };
  if (rules(a, d).some((r) => r.applies)) return { ok: false, left: 0 };
  let left = Infinity;
  for (let n = a; n < d; n++) left = Math.min(left, free(kind, n));
  return { ok: left > 0, left: left === Infinity ? 0 : left };
}

export function check(a: number, d: number, guests: number): Verdict[] {
  const broken = rules(a, d).filter((r) => r.applies);
  return KINDS.map((k) => {
    const reasons: string[] = [];
    if (guests > k.sleeps) reasons.push(`Sleeps ${k.sleeps}`);
    for (const r of broken) reasons.push(r.text);
    let left = Infinity;
    let fullOn = -1;
    for (let n = a; n < d; n++) {
      const f = free(k.id, n);
      if (f < left) left = f;
      if (f === 0 && fullOn < 0) fullOn = n;
    }
    if (left === Infinity) left = 0;
    if (fullOn >= 0 && !broken.some((r) => r.id === "hire")) reasons.push(`None free on the night of ${shortDate(fullOn)}`);
    const ok = reasons.length === 0 && left > 0;
    let alt: Verdict["alt"];
    if (!ok && guests <= k.sleeps) {
      const nights = Math.max(d - a, 1);
      // the same arrival a night or two longer first (a minimum stay), then the nearest dates that work
      for (const extra of [1, 2]) if (!alt && okRange(k.id, a, a + nights + extra, guests).ok) alt = { a, d: a + nights + extra };
      if (!alt)
        search: for (let shift = 1; shift <= 6; shift++)
        for (const s of [shift, -shift])
          for (const extra of [0, 1, 2]) {
            const aa = a + s;
            const dd = aa + nights + extra;
            if (okRange(k.id, aa, dd, guests).ok) {
              alt = { a: aa, d: dd };
              break search;
            }
          }
    }
    return { kind: k.id, ok, left: ok ? left : 0, reasons, alt };
  });
}

/** A stable booking reference for a hold. */
export function reference(kind: RoomKind, a: number, d: number) {
  const n = 1000 + Math.floor(hash(a * 97 + d * 13 + kind.length * 7) * 8999);
  return `WH-27-${n}`;
}
