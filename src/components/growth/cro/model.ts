/*
 * /services/cro: a coffee roaster's product page, followed from research to
 * a shipped change. A click and scroll map shows where visitors stall (the
 * shipping cost they cannot find), the test is written with its sample
 * planned before it starts, and the results are read only once that sample
 * is in, with the interval drawn every day so an early lead is seen for
 * what it is.
 *
 * Every figure is a working figure inside the client's own tools, never a
 * result claimed for the studio. The business and its domain are coined
 * names on the reserved .example ending. Rates are given per 1,000
 * visitors.
 */

export const ACCOUNT = { name: "Quenby Coffee Roasters", host: "quenby.example", initial: "Q", tint: "#7a4b2a" };

export const PRODUCT = { name: "Huila, Colombia", note: "Single origin · 12 oz", price: "$19.00", notes: "Panela, red apple, cocoa" };
export const GRINDS = ["Whole bean", "Drip", "Espresso"];

/* ---- Heatmap -------------------------------------------------------------- */

export const HEAT = { views: "8,412", clicks: "11,960", device: "Desktop", range: "Last 30 days" };

/** Click clusters on the page, in the page's own box (0 to 100 across, 0 to 100 down). */
export const CLICKS = [
  { x: 61.9, y: 39.4, r: 10, w: 1 }, // "Shipping calculated at checkout": not a link
  { x: 66.6, y: 75, r: 9, w: 0.75 }, // Add to cart
  { x: 66.1, y: 52.3, r: 6, w: 0.55 }, // grind: Drip
  { x: 77.2, y: 52.3, r: 5, w: 0.4 }, // grind: Espresso
  { x: 53.6, y: 52.3, r: 5, w: 0.35 }, // grind: Whole bean
  { x: 23.1, y: 42.9, r: 10, w: 0.45 }, // the bag
  { x: 58.8, y: 65.2, r: 5, w: 0.3 }, // subscribe
  { x: 93.8, y: 4.6, r: 4, w: 0.25 }, // cart
];
export const RAGE = { x: 61.9, y: 39.4, count: 214 };

/** Scroll depth in bands down the page (top and bottom edge, in the page's height), and how many of the 8,412 views reach each band. */
export const SCROLL = [
  { from: 0, to: 36, reach: 8412 },
  { from: 36, to: 62, reach: 7403 },
  { from: 62, to: 82, reach: 5300 },
  { from: 82, to: 100, reach: 3449 },
];

export const FINDINGS = [
  { at: 1, text: "The most clicked text on the page is not a link: the shipping note." },
  { at: 2, text: "214 rage clicks on that note in 30 days, more than anywhere else." },
  { at: 3, text: "The shipping table sits where fewer than half of visitors reach." },
];

/* ---- Experiment ----------------------------------------------------------- */

export const TEST = {
  name: "Product page: shipping cost beside the price",
  hypothesis: "Visitors leave to find the shipping cost. Showing it beside the price will raise orders per visitor.",
  control: "Shipping calculated at checkout",
  variant: "Free shipping over $35 · $5 under",
  metric: "Orders per 1,000 visitors",
  guardrails: ["Average order value", "Refunds per 1,000 orders"],
  baseline: 62,
  lift: 6,
  perArm: 26500,
  perDay: 1262,
  days: 21,
};

/* ---- Results -------------------------------------------------------------- */

/** One reading per checkpoint: day, visitors in each arm (n the smaller), both rates and the interval on the difference (per 1,000). */
export const READINGS = [
  { day: 3, nc: 3801, nv: 3786, n: 3786, control: 61.3, variant: 71.1, lo: -1.4, hi: 21.0 },
  { day: 9, nc: 11391, nv: 11358, n: 11358, control: 62.4, variant: 67.5, lo: -1.3, hi: 11.5 },
  { day: 14, nc: 17702, nv: 17668, n: 17668, control: 61.8, variant: 67.8, lo: 0.9, hi: 11.1 },
  { day: 21, nc: 26537, nv: 26502, n: 26502, control: 62.1, variant: 68.5, lo: 2.2, hi: 10.6 },
];
/** The daily interval on the difference, for the chart: day 1 to the last. */
export const DAILY = Array.from({ length: 21 }, (_, i) => {
  const day = i + 1;
  const n = day * 1262;
  const half = 1.96 * Math.sqrt((2 * 0.0581) / n) * 1000;
  const wobble = [9.4, 11.8, 9.8, 7.2, 5.6, 6.1, 4.8, 4.4, 5.1, 5.9, 6.3, 6.6, 6.2, 6.0, 6.4, 6.7, 6.5, 6.3, 6.4, 6.5, 6.4][i];
  return { day, mid: wobble, lo: wobble - half, hi: wobble + half };
});
export const SPLIT = { control: 26537, variant: 26502 };
export const GUARD = [
  { name: "Average order value", control: "$27.40", variant: "$27.15", verdict: "No change" },
  { name: "Refunds per 1,000 orders", control: "8.1", variant: "7.9", verdict: "No change" },
];
