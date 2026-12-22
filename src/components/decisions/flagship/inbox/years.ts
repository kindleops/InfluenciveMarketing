import type { Year } from "./types";
import { TEA } from "./year-tea";
import { COFFEE } from "./year-coffee";
import { FLAGS } from "./year-flags";
import { HOMES } from "./year-homes";

/** One reader's year on each page the flagship stands on, by industry slug. */
export const YEARS: Record<string, Year> = { service: TEA, ecommerce: COFFEE, "b2b-saas": FLAGS, "real-estate": HOMES };
