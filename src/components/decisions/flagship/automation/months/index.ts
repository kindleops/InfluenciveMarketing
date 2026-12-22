import type { Month } from "../types";
import { filters } from "./filters";
import { fleet } from "./fleet";
import { lift } from "./lift";
import { spokane } from "./spokane";

const BY_INDUSTRY: Record<string, Month> = { "b2b-saas": fleet, ecommerce: filters, "real-estate": spokane };
export const MONTHS: readonly Month[] = [lift, fleet, spokane, filters];
export const monthFor = (industry?: string) => (industry ? BY_INDUSTRY[industry] : undefined) ?? lift;
