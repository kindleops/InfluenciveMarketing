/**
 * Model prices, in USD per million tokens (Anthropic first-party API rates as
 * published 2026-11). This table is the single place costs come from:
 * edit it when the provider's prices change or a new model is configured
 * through AI_MODEL_FAST / AI_MODEL_REASONING. A model missing from the table
 * is costed at the most expensive listed rate, so the budget errs on the
 * safe side, and the run says the price was assumed.
 *
 * Costs are stored as integer micro-dollars (1 USD = 1,000,000): a token
 * priced at P USD per million tokens costs exactly P micro-dollars.
 */
export type Price = { input: number; output: number; longInput?: number; longOutput?: number; longAbove?: number };

export const PRICING: Record<string, Price> = {
  "claude-haiku-5-5": { input: 0.1, output: 0.5, longInput: 0.5, longOutput: 2.5, longAbove: 100_000 },
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-sonnet-5": { input: 2, output: 10 },
  "claude-opus-5": { input: 5, output: 25 },
  "claude-haiku-4-5": { input: 1, output: 5 },
  "claude-sonnet-4-6": { input: 3, output: 15 },
};

const FALLBACK: Price = Object.values(PRICING).reduce((a, b) => (b.output > a.output ? b : a));

export type Usage = { input: number; output: number; cacheRead?: number; cacheWrite?: number };

export function priceFor(model: string): { price: Price; known: boolean } {
  const p = PRICING[model];
  return p ? { price: p, known: true } : { price: FALLBACK, known: false };
}

/** Cost in micro-dollars. Cache writes are billed at 1.25× input, cache reads at 0.1× input. */
export function costMicros(model: string, u: Usage): number {
  const { price } = priceFor(model);
  const promptTokens = u.input + (u.cacheRead ?? 0) + (u.cacheWrite ?? 0);
  const long = price.longAbove != null && promptTokens > price.longAbove;
  const inP = long ? (price.longInput ?? price.input) : price.input;
  const outP = long ? (price.longOutput ?? price.output) : price.output;
  return Math.round(u.input * inP + u.output * outP + (u.cacheWrite ?? 0) * inP * 1.25 + (u.cacheRead ?? 0) * inP * 0.1);
}

export const usd = (micros: number) => micros / 1_000_000;
export const formatUsd = (micros: number) => {
  const v = usd(micros);
  return v === 0 ? "$0.00" : v < 0.01 ? `$${v.toFixed(4)}` : `$${v.toFixed(2)}`;
};
