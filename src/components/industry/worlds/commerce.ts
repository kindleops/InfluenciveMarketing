/*
 * The example order behind the ecommerce page: an invented homewares shop,
 * two stockrooms, a vase in four glazes and a carafe. Money is in cents and
 * everything a step shows is worked out here from what the visitor chose.
 */
export type Glaze = "tide" | "ember" | "moss" | "chalk";
export type Loc = 0 | 1;
export type Config = { glaze: Glaze; qty: 1 | 2; ship: "standard" | "express" };

export const GLAZES: Record<Glaze, { name: string; light: string; dark: string }> = {
  tide: { name: "Tide", light: "#4f9aa3", dark: "#2c6a75" },
  ember: { name: "Ember", light: "#d8764b", dark: "#a34823" },
  moss: { name: "Moss", light: "#93a065", dark: "#5f6b3b" },
  chalk: { name: "Chalk", light: "#f4efe6", dark: "#cfc7ba" },
};
export const LOC: Record<Loc, { name: string; city: string }> = {
  0: { name: "the warehouse", city: "Reno, NV 89502" },
  1: { name: "the city store", city: "Columbus, OH 43201" },
};
/** Price, what it costs the shop, and weight in grams. */
const VASE = { price: 6800, cost: 2280, grams: 1450 };
const CARAFE = { price: 5800, cost: 2150, grams: 620 };
/** On the shelves before this order: [warehouse, city store]. */
export const STOCK: Record<string, [number, number]> = { tide: [1, 5], ember: [1, 2], moss: [7, 2], chalk: [10, 0], carafe: [0, 6] };
const TAX = 0.08;
const FREE_OVER = 10000;

export const usd = (cents: number) => `${cents < 0 ? "−" : ""}$${(Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function derive(c: Config) {
  const lines = [
    { sku: c.glaze as string, name: `Vase in ${GLAZES[c.glaze].name}`, qty: c.qty as number, ...VASE, loc: 0 as Loc },
    { sku: "carafe", name: "Carafe", qty: 1, ...CARAFE, loc: 0 as Loc },
  ];
  // One place for the whole order if one can fill it, the warehouse first; otherwise each line where it is.
  const whole = ([0, 1] as Loc[]).find((loc) => lines.every((l) => STOCK[l.sku][loc] >= l.qty));
  for (const l of lines) l.loc = whole ?? (STOCK[l.sku][0] >= l.qty ? 0 : 1);
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const shipping = c.ship === "express" ? 1200 : subtotal >= FREE_OVER ? 0 : 695;
  const tax = Math.round(subtotal * TAX);
  const parcels = ([0, 1] as Loc[])
    .map((loc) => ({ loc, lines: lines.filter((l) => l.loc === loc) }))
    .filter((p) => p.lines.length)
    .map((p, i) => ({ ...p, tracking: `EX7Q41092610420${i + 1}`, grams: 250 + p.lines.reduce((a, l) => a + l.grams * l.qty, 0) }));
  const [vase, carafe] = lines;
  const refund = vase.price + Math.round(vase.price * TAX);
  const cost = lines.reduce((a, l) => a + l.cost * l.qty, 0) - vase.cost;
  return { c, lines, vase, carafe, subtotal, shipping, tax, total: subtotal + shipping + tax, parcels, refund, cost, left: subtotal - vase.price - cost };
}
export type Order = ReturnType<typeof derive>;
