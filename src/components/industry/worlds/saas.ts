/*
 * One change to an invented product, let out to 180 trial accounts in waves:
 * ten, fifteen more, then everybody but nine, who stay without it so that
 * there is something to compare with. What each wave did is counted here and
 * nowhere else.
 */
export const ACCOUNTS = 180;
export type Wave = "w1" | "w2" | "w3" | "hold";

/** After each wave: the trial users who set up with the new checklist, and the minutes a setup took with it and without it, by the median. */
export const READ = [
  { users: 24, on: 13, off: 27 },
  { users: 94, on: 11, off: 27 },
  { users: 573, on: 11, off: 27 },
];
export const OUT = [10, 25, 171];

/** Which wave each account is in: a fixed shuffle, so it is the same board for everybody. The first account of the first wave is the one that is followed. */
export const KEYS: { wave: Wave; rank: number }[] = (() => {
  const at = Array.from({ length: ACCOUNTS }, (_, i) => i);
  let seed = 20261203;
  for (let i = at.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [at[i], at[j]] = [at[j], at[i]];
  }
  // It stands in the middle of the board, wherever the shuffle put it.
  const middle = 92;
  const was = at.indexOf(middle);
  [at[0], at[was]] = [at[was], at[0]];
  const keys: { wave: Wave; rank: number }[] = new Array(ACCOUNTS);
  at.forEach((key, k) => {
    keys[key] =
      k < 10
        ? { wave: "w1", rank: k }
        : k < 25
          ? { wave: "w2", rank: k - 10 }
          : k < 171
            ? { wave: "w3", rank: k - 25 }
            : { wave: "hold", rank: k - 171 };
  });
  return keys;
})();

/** One account, from the visit to the signature. */
export const FOLLOWED = "Kestrel Labs";
export const TRAIL = [
  { day: 0, what: "Trial from the pricing page" },
  { day: 3, what: "First checklist done" },
  { day: 9, what: "Four people use it" },
  { day: 16, what: "Opportunity in the CRM" },
  { day: 41, what: "Signed" },
];
