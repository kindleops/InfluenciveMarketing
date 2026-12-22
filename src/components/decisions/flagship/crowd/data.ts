import type { Plan } from "./model";

/*
 * One test per page: whose page, what changes on it, and the plan. The
 * businesses are invented and carry on from each page's own film. `no` is the
 * one of the thousand shown first; it was picked because it fools a reader
 * who looks every day, and the page says so.
 */

export type Thing = { one: string; many: string; did: string };
export type Test = {
  mark: string;
  name: string;
  color: string;
  lead: string;
  /** The two pages under test. */
  was: string;
  now: string;
  thing: Thing;
  plan: Plan;
  /** One more true thing about reading this test. */
  note?: string;
  no: number;
  /** An earlier step the same visitors can be counted by, and what counting it misses. */
  early?: Thing & { rate: number; lift: number; say: string };
};

export const TESTS_BY_PAGE: Record<string, Test> = {
  service: {
    mark: "Q",
    name: "Quenby Coffee Roasters",
    color: "#7a4b2a",
    lead: "Every light is one visitor to a coffee roaster’s product page, and the warm ones ordered. Decide how many it takes. Watch them arrive. Call it early if you like, then run the same test a thousand times.",
    was: "The page as it was",
    now: "Shipping cost shown",
    thing: { one: "order", many: "orders", did: "ordered" },
    plan: { rate: 62, lift: 6, daily: 2524, versions: 2 },
    no: 588,
  },
  ecommerce: {
    mark: "S",
    name: "Saltmere",
    color: "#6b4f3f",
    lead: "Every light is one shopper on a tableware store’s product pages, and the warm ones ordered. Decide how many it takes. Watch them arrive. Call it early if you like, then run the same test a thousand times.",
    was: "Delivery date at checkout",
    now: "Delivery date by the button",
    thing: { one: "order", many: "orders", did: "ordered" },
    plan: { rate: 28, lift: 4, daily: 4600, versions: 2 },
    no: 916,
  },
  "b2b-saas": {
    mark: "Q",
    name: "Quelby",
    color: "#9d1f4f",
    lead: "Every light is one visitor to a help desk product’s pricing page, and the warm ones became paying accounts. Decide how many it takes. Watch them arrive. Call it early if you like, then run the same test a thousand times.",
    was: "Card needed to start",
    now: "No card to start",
    thing: { one: "paid account", many: "paid accounts", did: "paid" },
    plan: { rate: 12, lift: 6, daily: 900, versions: 2 },
    note: "A sign-up counts only once its trial has ended and it has paid, so the last reading comes two weeks after the last visitor.",
    no: 548,
    early: { one: "sign-up", many: "sign-ups", did: "signed up", rate: 60, lift: 22, say: "Sign-ups clear zero at once, and it is real. But nobody has paid yet, and paying is the question." },
  },
};
