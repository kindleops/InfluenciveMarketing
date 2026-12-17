/*
 * /services/paid-media: one month of a camp-cookware brand's paid accounts,
 * followed through the three tools the work happens in. Google Ads, where
 * budgets and bids move; Ads Manager, where a tired ad is switched off and
 * a new cut goes into learning; and GA4, with a Looker Studio report over
 * it where what the platforms claim is checked against the store's orders.
 *
 * Every figure is a working figure inside the client's own tools (spend,
 * conversions, frequency), never a result claimed for the studio. The brand
 * and its domain are coined names on the reserved .example ending.
 */

export const ACCOUNT = { name: "Kestova Outfitters", host: "kestova.example", initial: "K", tint: "#2c5d57" };
export const MONTH = "Nov 1 – Nov 30, 2026";

/* ---- Google Ads ----------------------------------------------------------- */

export type Campaign = { id: string; name: string; type: string; budget: number; status: string; strategy: string; cost: number; conv: number };

export const CAMPAIGNS: Campaign[] = [
  { id: "brand", name: "Brand", type: "Search", budget: 40, status: "Eligible", strategy: "Maximize clicks", cost: 1018, conv: 141 },
  { id: "nonbrand", name: "Non-brand · Cookware", type: "Search", budget: 350, status: "Limited by budget", strategy: "Target CPA $38.00", cost: 10412, conv: 262 },
  { id: "pmax", name: "Shopping · High margin", type: "Performance Max", budget: 380, status: "Eligible", strategy: "Maximize conv. value", cost: 9214, conv: 180 },
  { id: "competitor", name: "Competitor terms", type: "Search", budget: 120, status: "Eligible", strategy: "Target CPA $38.00", cost: 3480, conv: 29 },
];
export const BUDGET_TO = 470;
/** Clicks and conversions by day across the month, for the overview chart. */
export const DAILY_CLICKS = [520, 548, 590, 610, 575, 640, 702, 655, 610, 598, 630, 668, 720, 760, 702, 640, 615, 650, 690, 730, 788, 742, 690, 668, 702, 735, 796, 902, 870, 610];
export const DAILY_CONV = [16, 17, 19, 18, 17, 20, 23, 21, 19, 18, 20, 21, 23, 25, 22, 20, 19, 20, 22, 23, 26, 24, 22, 21, 22, 24, 26, 31, 29, 19];

/* ---- Ads Manager ---------------------------------------------------------- */

export type Art = "pour" | "nest" | "breakfast" | "kit" | "fireside";
export type Ad = {
  id: string;
  name: string;
  format: string;
  art: Art;
  results: [number, number];
  spent: [number, number];
  freq: [number, number];
  copy: string;
  /** Running time, for a video. */
  length?: string;
  /** Cards, for a carousel. */
  cards?: number;
};

/** [at the start of the act, after a day's delivery] */
export const ADS: Ad[] = [
  { id: "pour", name: "Morning pour", format: "Image", art: "pour", results: [84, 85], spent: [2638, 3281], freq: [3.6, 4.2], copy: "Coffee before the sun clears the ridge. Enamel, 12 oz, built for a pack." },
  { id: "nest", name: "Nesting set · 15s", format: "Video", art: "nest", results: [118, 126], spent: [3092, 3290], freq: [2.1, 2.2], copy: "Three pots, one footprint. The set packs inside the largest.", length: "0:15" },
  { id: "breakfast", name: "Camp breakfast · creator", format: "Video", art: "breakfast", results: [74, 80], spent: [2449, 2601], freq: [1.8, 1.9], copy: "Eggs, coffee and a pan that cleans with a rinse.", length: "0:22" },
  { id: "kit", name: "Full kit · carousel", format: "Carousel", art: "kit", results: [41, 43], spent: [1595, 1672], freq: [1.6, 1.6], copy: "Mug, pots, pan and plates. Swipe through the full kit.", cards: 4 },
];
export const NEW_AD: Ad = { id: "fireside", name: "Fireside pour · new hook", format: "Image", art: "fireside", results: [0, 9], spent: [0, 212], freq: [0, 1.1], copy: "The last pour of the night, from enamel. New colors for winter." };

/* ---- GA4 ------------------------------------------------------------------ */

export const USERS_NOW = [188, 196, 203, 211];
/** Users per minute over the last thirty minutes. */
export const MINUTES = [5, 7, 6, 8, 7, 9, 6, 7, 8, 10, 9, 7, 8, 9, 11, 10, 8, 9, 7, 8, 10, 12, 9, 8, 10, 11, 9, 12, 10, 11];
export const EVENTS = [
  { item: "Nesting pot set", value: 84, source: "google / cpc" },
  { item: "Enamel mug, 12 oz", value: 28, source: "instagram / paid" },
  { item: "Full camp kit", value: 186, source: "google / cpc" },
  { item: "Cast pan, 10 in", value: 62, source: "facebook / paid" },
];
/** GA4's own traffic acquisition report: paid sessions and purchases by session source / medium. */
export const ACQUISITION = [
  { source: "google / cpc", sessions: 18406, purchases: 488 },
  { source: "facebook / paid", sessions: 6120, purchases: 129 },
  { source: "instagram / paid", sessions: 4388, purchases: 82 },
];
/** The month's paid purchases, three ways: as each platform reports them, as GA4 records them, as the store's orders show them. */
export const RECONCILE = [
  { source: "Google Ads", claimed: 612, ga4: 488, orders: 471 },
  { source: "Meta", claimed: 329, ga4: 211, orders: 193 },
];
