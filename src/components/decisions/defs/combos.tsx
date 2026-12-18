import { COMBOS_A } from "./combos-a";
import { AI_DEMOS } from "./combos-ai";
import { COMBOS_B } from "./combos-b";
import { COMBOS_C } from "./combos-c";
import { COMBOS_D } from "./combos-d";
import { COMBOS_E } from "./combos-e";
import { COMBOS_F } from "./combos-f";
import { COMBOS_G } from "./combos-g";
import { COMBOS_H } from "./combos-h";
import { LOCAL_DEMOS } from "./combos-local";
import { OTHER_DEMOS } from "./combos-other";
import { PAID_DEMOS } from "./combos-paid";
import { SEO_DEMOS } from "./combos-seo";
import { SEO_MORE } from "./combos-seo-more";
import type { Demo } from "./types";

/** Every published service-by-industry page's demonstration, by "service/industry". */
export const COMBO_DEMOS: Record<string, Demo> = { ...SEO_DEMOS, ...SEO_MORE, ...PAID_DEMOS, ...LOCAL_DEMOS, ...OTHER_DEMOS, ...AI_DEMOS, ...COMBOS_A, ...COMBOS_B, ...COMBOS_C, ...COMBOS_D, ...COMBOS_E, ...COMBOS_F, ...COMBOS_G, ...COMBOS_H };
