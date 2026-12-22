import type { Cause, Shop } from "./model";

/** What the bench is told about each shop, by the page it stands on. The orders come from the seed (./model.ts). */
export type Ledger = {
  mark: string;
  name: string;
  color: string;
  lead: string;
  shop: Shop;
  /** Where the analytics clock was left, and what refunds look like here. */
  say: Pick<Record<Cause, string>, "month" | "refunds">;
  prefix: string;
};

export const LEDGERS: Record<string, Ledger> = {
  service: {
    mark: "A",
    name: "Arvenna Cycles",
    color: "#2f5b7a",
    lead: "A bicycle maker asks how many November orders came from its ads. Each pane of glass settles one reason the answers differ. Take one out and the light parts again.",
    shop: { seed: 41, daily: 44, first: 39408, refunds: 0.07, yes: 0.88, prices: [48, 89.5, 162, 214, 640, 1240], zone: 3, mix: [22, 20, 16, 14, 28] },
    say: {
      month: "The platforms date an order by the click. Analytics was left on Pacific time and the shop runs on Eastern. We date every order by its sale, on the shop’s clock.",
      refunds: "Nobody tells an ad platform that a bike came back. Refunded orders and the team’s own test orders come out.",
    },
    prefix: "",
  },
  ecommerce: {
    mark: "K",
    name: "Kelpmoor Swim",
    color: "#3b6b4f",
    lead: "A swimwear shop asks how many November orders came from its ads, when so many are sent back. Each pane of glass settles one reason the answers differ. Take one out and the light parts again.",
    shop: { seed: 7, daily: 38, first: 30108, refunds: 0.27, yes: 0.84, prices: [74, 88, 96, 148, 212], zone: -3, mix: [26, 16, 18, 16, 24] },
    say: {
      month: "The platforms date an order by the click. Analytics was left on Eastern time and the shop is in San Diego. We date every order by its sale, on the shop’s clock.",
      refunds: "People order three sizes and keep one. An order sent back in full was never a sale, so it comes out, and so do the team’s test orders.",
    },
    prefix: "K-",
  },
};
