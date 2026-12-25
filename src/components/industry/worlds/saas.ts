/*
 * One change to an invented product, let out to 180 trial accounts in waves:
 * ten, fifteen more, then everybody but nine, who stay without it so that
 * there is something to compare with. What each wave did is counted here and
 * nowhere else.
 */
export const ACCOUNTS = 180;
export type Wave = "w1" | "w2" | "w3" | "hold";

type Count = { users: number; reached: number };
const add = (...c: Count[]): Count => ({
  users: c.reduce((a, x) => a + x.users, 0),
  reached: c.reduce((a, x) => a + x.reached, 0),
});
/** Of a hundred trial users, how many shared a plan within seven days. */
const inHundred = (c: Count) => Math.round((c.reached / c.users) * 100);

/** Trial users since the change went out, with it and without it, after each wave. */
const COUNTS = [
  { on: add({ users: 24, reached: 11 }), off: { users: 696, reached: 217 } },
  {
    on: add({ users: 52, reached: 24 }, { users: 42, reached: 19 }),
    off: { users: 1130, reached: 351 },
  },
  {
    on: add(
      { users: 80, reached: 36 },
      { users: 84, reached: 37 },
      { users: 409, reached: 176 },
    ),
    off: { users: 1155, reached: 359 },
  },
];
export const READ = COUNTS.map((c) => ({
  on: inHundred(c.on),
  off: inHundred(c.off),
  users: c.on.users,
}));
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
