import { SEO_DEMOS } from "./combos-seo";
import type { Demo } from "./types";

/** Every service-by-industry page's demonstration, by "service/industry". */
export const COMBO_DEMOS: Record<string, Demo> = {
  ...SEO_DEMOS,
};
