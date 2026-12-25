/*
 * One example week at a law firm: every call that came in, drawn by a fixed
 * seed from how often a phone rings at each hour, so that it is the same week
 * for everybody. Days run 0 to 6 from Monday, hours 0 to 24.
 */
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** How often it rings, hour by hour. */
const RINGS = [1, 0, 0, 0, 0, 0, 1, 2, 4, 6, 6, 5, 4, 5, 5, 5, 5, 6, 6, 5, 4, 3, 2, 1];

export type Call = { d: number; h: number };
export const CALLS: Call[] = (() => {
  let seed = 20261211;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const all = RINGS.reduce((a, b) => a + b, 0);
  const calls: Call[] = [];
  for (let d = 0; d < 7; d++) {
    const n = d < 5 ? 13 + Math.floor(chance() * 4) : 6 + Math.floor(chance() * 3);
    for (let k = 0; k < n; k++) {
      let at = chance() * all;
      let h = 0;
      while (at >= RINGS[h]) at -= RINGS[h++];
      calls.push({ d, h: h + Math.floor(chance() * 12) / 12 });
    }
  }
  return calls.sort((a, b) => a.h - b.h || a.d - b.d);
})();

/** Who picks up: the office from 8:30 to 5, but for an hour at lunch. The rest is covered or it is not. */
export type Shift = "office" | "lunch" | "nights" | "weekend";
export type Extra = Exclude<Shift, "office">;
export const EXTRAS: { key: Extra; label: string }[] = [
  { key: "lunch", label: "Lunch hour" },
  { key: "nights", label: "Evenings and nights" },
  { key: "weekend", label: "Weekends" },
];

/** The stretches of the week, each with the shift that has to be there: every hour of the seven days is in one. */
export const WATCHES: { d: number; from: number; to: number; shift: Shift }[] = DAYS.flatMap((_, d): { d: number; from: number; to: number; shift: Shift }[] =>
  d > 4
    ? [{ d, from: 0, to: 24, shift: "weekend" }]
    : [
        { d, from: 0, to: 8.5, shift: "nights" },
        { d, from: 8.5, to: 12.5, shift: "office" },
        { d, from: 12.5, to: 13.5, shift: "lunch" },
        { d, from: 13.5, to: 17, shift: "office" },
        { d, from: 17, to: 24, shift: "nights" },
      ],
);
export const shiftAt = ({ d, h }: Call) => WATCHES.find((w) => w.d === d && h >= w.from && h < w.to)!.shift;

export const clock = (h: number) => {
  const m = Math.round((h % 1) * 60);
  return `${((Math.floor(h) + 11) % 12) + 1}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h % 24 < 12 ? "am" : "pm"}`;
};
