import { existsSync } from "node:fs";
import path from "node:path";
import { SERIES, type Photograph } from "./series";
import { SOFT } from "./soft";

export type { Photograph };

/** Both frames of a picture are there. Read while the page is built. */
const taken = (id: string) => ["wide", "tall"].every((frame) => existsSync(path.join(/* turbopackIgnore: true */ process.cwd(), "public/optic/still", `${id}-${frame}.avif`)));

/** A picture of the series, once it is taken and described. "states" are the further frames a page lays over it. */
export const photograph = (id: string | undefined, ...states: string[]): Photograph | undefined => (id && SERIES[id] && [id, ...states.map((x) => `${id}-${x}`)].every(taken) ? { still: id, soft: SOFT[id], ...SERIES[id] } : undefined);

/** The object of a comparison, an alternative, a situation or a solution: each page has its own. */
export const decisionStill = (kind: "compare" | "alternatives" | "case" | "solution", slug: string) => photograph(`${kind}-${slug}`);

/** The object that stands for each industry. */
export const INDUSTRY_STILL: Record<string, string> = {
  "b2b-saas": "saas-key",
  "dental-medical-practices": "dental-mirror",
  ecommerce: "ecommerce-vase",
  fintech: "fintech-dial",
  healthcare: "healthcare-clipboard",
  "home-services": "home-services-copper",
  "hospitality-luxury": "hospitality-key",
  "law-firms": "law-nameplate",
  "multi-location": "multi-location-street",
  "professional-services": "professional-pen",
  "real-estate": "real-estate-house",
};

/** A service by industry page opens on the object of its industry. Every second page shows it from close up, once that view is taken. */
export const industryStill = (industry: string, turn: number) => (turn % 2 ? photograph(`${INDUSTRY_STILL[industry]}-near`) : undefined) ?? photograph(INDUSTRY_STILL[industry]);
