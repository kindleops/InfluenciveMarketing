/*
 * The arithmetic of the report: from what one customer is worth back to the
 * most a click can cost. Its limits, rounding and defaults are the ones the
 * library's model has always had (components/reading/Model.tsx), and the
 * defaults reproduce the worked example in the text to the dollar.
 *
 * Rates are kept the way the report states them: a number out of 100.
 */

export type Key = "deal" | "margin" | "allowance" | "qualified" | "won" | "conversion";
export type Values = Record<Key, number>;

export type Field = {
  key: Key;
  /** What the number is, for assistive technology. */
  label: string;
  hint: string;
  /** Set after the number, so the two read as one sentence. */
  after: string;
  money?: boolean;
  min: number;
  max: number;
  step: number;
};

export const FIELDS: Record<Key, Field> = {
  deal: { key: "deal", label: "Average deal value", hint: "Revenue from a new customer’s first engagement", after: "for one engagement", money: true, min: 1000, max: 250000, step: 500 },
  margin: { key: "margin", label: "Gross margin", hint: "Of every 100 dollars of revenue, what is left after delivery", after: "of every 100 dollars", min: 5, max: 95, step: 1 },
  allowance: { key: "allowance", label: "Acquisition allowance", hint: "Of every 100 dollars of gross profit, what you will spend to win a customer", after: "of every 100 dollars", min: 5, max: 100, step: 1 },
  qualified: { key: "qualified", label: "Leads that qualify", hint: "Out of every 100 leads", after: "of every 100 leads qualify", min: 1, max: 100, step: 1 },
  won: { key: "won", label: "Qualified leads won", hint: "Out of every 100 qualified leads", after: "of every 100 of those sign", min: 1, max: 100, step: 1 },
  conversion: { key: "conversion", label: "Visitors who become leads", hint: "Out of every 100 landing page visitors", after: "of every 100 visitors become leads", min: 0.5, max: 40, step: 0.5 },
};
export const KEYS = Object.keys(FIELDS) as Key[];
export const DEFAULTS: Values = { deal: 30000, margin: 60, allowance: 30, qualified: 40, won: 25, conversion: 5 };

/* ---- Reading and writing numbers ----------------------------------------- */
export const usd = (n: number, cents = false) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 }).format(n);
export const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const parse = (x: string) => (/\d/.test(x) ? Number(x.replace(/[^0-9.]/g, "")) : NaN);
/* A deal can be worth more than its track reaches; a rate cannot leave its own. */
export const top = (k: Key) => (FIELDS[k].money ? Infinity : FIELDS[k].max);
export const clamp = (k: Key, n: number) => Math.min(top(k), Math.max(FIELDS[k].min, n));
export const snap = (k: Key, n: number) => {
  const { step } = FIELDS[k];
  return clamp(k, Math.round(n / step) * step);
};

/* ---- The chain ------------------------------------------------------------ */
export type Chain = { deal: number; gross: number; cost: number; lead: number; click: number };
export function work(v: Values): Chain {
  const gross = v.deal * (v.margin / 100);
  const cost = gross * (v.allowance / 100);
  const lead = cost * (v.qualified / 100) * (v.won / 100);
  return { deal: v.deal, gross, cost, lead, click: lead * (v.conversion / 100) };
}

/** The five figures, in order, and what each one is. */
export const LINKS: { key: keyof Chain; name: string }[] = [
  { key: "deal", name: "One engagement" },
  { key: "gross", name: "What is left after delivery" },
  { key: "cost", name: "What you will spend to win it" },
  { key: "lead", name: "What a lead is worth" },
  { key: "click", name: "What a click is worth" },
];
/** The rates that make each figure from the one before it, by the figure's place in LINKS. */
export const MAKES: Record<number, Key[]> = { 1: ["margin"], 2: ["allowance"], 3: ["qualified", "won"], 4: ["conversion"] };
export const madeBy = (k: Key) => Number(Object.keys(MAKES).find((i) => MAKES[Number(i)].includes(k)) ?? 0);
/** Whole dollars, with cents only where a click is worth less than ten. */
export const money = (key: keyof Chain, n: number) => usd(n, key === "click" && n < 10);

/** The width of a figure in ems, in Inter's tabular numerals as the figures are set. */
export const ems = (t: string) => [...t].reduce((w, c) => w + (c === "$" ? 0.5641 : c === "," || c === "." ? 0.2106 : 0.5866), 0);
