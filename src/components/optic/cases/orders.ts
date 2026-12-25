/*
 * 96 orders and the visits before each one. The visits are made up once, by a
 * fixed rule, so the picture is the same every time and the sums are real.
 */
export const CHANNELS = ["Paid search", "Paid social", "Email"] as const;
export const ORDERS: number[][] = (() => {
  let seed = 29;
  const next = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  return Array.from({ length: 96 }, () => {
    const visits = [0, 1, 2].filter((c) => next(1000) < [640, 600, 520][c]);
    return visits.map((v) => ({ v, k: next(1000) })).sort((a, b) => a.k - b.k).map((x) => x.v);
  });
})();
