/*
 * /services/marketing-analytics: a bicycle maker's measurement, followed
 * from the warehouse to the decision. Orders from the shop joined to the
 * sessions that led to them in BigQuery, the daily loads and the checks
 * that guard them; the report the team reads, its date and channel
 * controls live; and the attribution models compared, with the paths
 * behind them.
 *
 * Every figure is a working figure inside the client's own tools, never a
 * result claimed for the studio. The business and its domain are coined
 * names on the reserved .example ending.
 */

export const ACCOUNT = { name: "Arvenna Cycles", host: "arvenna.example", initial: "A", tint: "#2f5b7a" };

/* ---- Warehouse ------------------------------------------------------------ */

export const PROJECT = "arvenna-analytics";
export const DATASETS = [
  { name: "ga4", tables: ["events_20260928", "purchase_sessions"] },
  { name: "shopify", tables: ["orders", "refunds"] },
  { name: "ads", tables: ["google_daily", "meta_daily"] },
  { name: "marts", tables: ["orders_attributed", "channel_daily"], open: true },
];

export const ROWS = [
  { id: "40871", at: "2026-09-28 19:42", revenue: "162.00", source: "google / cpc" },
  { id: "40870", at: "2026-09-28 19:17", revenue: "89.50", source: "(direct) / (none)" },
  { id: "40869", at: "2026-09-28 18:55", revenue: "214.00", source: "instagram / paid" },
  { id: "40868", at: "2026-09-28 18:31", revenue: "48.00", source: "newsletter / email" },
];

/** The Dataform workflow that builds the model: the table, then the assertions that guard it. */
export const ACTIONS = [
  { name: "marts.orders_attributed", kind: "Table" },
  { name: "orders_attributed_assertions_uniqueKey_0", kind: "Assertion" },
  { name: "orders_attributed_assertions_nonNull", kind: "Assertion" },
  { name: "revenue_matches_shopify", kind: "Assertion" },
  { name: "no_staging_sessions", kind: "Assertion" },
];

/* ---- Report --------------------------------------------------------------- */

export const RANGES = ["Last 28 days", "Last 90 days"];
export const CHANNELS = ["All channels", "Paid search"];

/** Scorecards and the revenue line for each state of the report: range, channel, comparison. */
export const VIEWS = [
  { sessions: 48210, orders: 1284, revenue: 184212, cpo: 41.8, line: [5.9, 6.4, 6.1, 6.9, 6.6, 7.2, 6.8, 7.5, 7.1, 6.8, 7.4, 7.9, 7.3, 7.7] },
  { sessions: 151940, orders: 3962, revenue: 571388, cpo: 43.1, line: [37.2, 39.8, 38.5, 41.0, 42.6, 40.9, 43.8, 45.1, 44.0, 42.7, 46.3, 47.9, 46.6, 48.4] },
  { sessions: 38120, orders: 1006, revenue: 139860, cpo: 38.2, line: [9.0, 9.6, 9.3, 10.1, 10.6, 9.8, 10.9, 11.4, 11.0, 10.5, 11.6, 12.1, 11.7, 12.4] },
  { sessions: 38120, orders: 1006, revenue: 139860, cpo: 38.2, line: [9.0, 9.6, 9.3, 10.1, 10.6, 9.8, 10.9, 11.4, 11.0, 10.5, 11.6, 12.1, 11.7, 12.4], prior: [8.2, 8.0, 8.6, 8.4, 8.9, 8.5, 9.1, 9.4, 9.0, 8.8, 9.3, 9.6, 9.2, 9.5] },
];
export const TABLE = [
  { channel: "Organic search", sessions: 61240, orders: 1124 },
  { channel: "Paid search", sessions: 38120, orders: 1006 },
  { channel: "Direct", sessions: 24310, orders: 812 },
  { channel: "Email", sessions: 11860, orders: 486 },
  { channel: "Paid social", sessions: 12470, orders: 298 },
];

/* ---- Attribution ---------------------------------------------------------- */

export const MODELS = [
  { channel: "Organic search", last: 1124, dda: 1067 },
  { channel: "Paid search", last: 1006, dda: 912 },
  { channel: "Direct", last: 812, dda: 640 },
  { channel: "Paid social", last: 298, dda: 521 },
  { channel: "Email", last: 486, dda: 512 },
  { channel: "Referral", last: 236, dda: 310 },
];
export const PATHS = [
  { steps: ["Paid search"], n: 488, revenue: 63_928, days: 0.6 },
  { steps: ["Paid social", "Organic search", "Direct"], n: 214, revenue: 32_528, days: 11.4 },
  { steps: ["Email", "Direct"], n: 176, revenue: 20_768, days: 4.2 },
  { steps: ["Paid social", "Paid search"], n: 152, revenue: 22_648, days: 8.7 },
  { steps: ["Organic search", "Email", "Direct"], n: 98, revenue: 15_778, days: 14.3 },
];
