import { existsSync } from "node:fs";
import path from "node:path";

/*
 * The photographed series (public/optic/still): what each picture shows, for
 * a visitor who cannot see it, and the studio it was shot in, which decides
 * the ground and the ink of the words beside it (Opening.tsx).
 */
export type Photograph = { still: string; alt: string; light: "night" | "morning" };

const SERIES: Record<string, Omit<Photograph, "still">> = {
  "fintech-dial": {
    light: "night",
    alt: "The combination dial of a safe, seen close and from the side: brushed steel with engraved ticks and numerals inside a black ring, a peach mark pointing at 21.",
  },
  "seo-drawer": {
    light: "night",
    alt: "An open library card drawer in oak with a brass label holder; among many plain cards one stands up, reading “roof inspection aurora co”, with a peach tab that says Aurora.",
  },
  "analytics-prism": {
    light: "night",
    alt: "A solid glass prism on black stone: a thin white beam enters it and leaves as five bands of blue, lavender and peach light, each falling on one line of a printed ledger.",
  },
  "web-app-dock": {
    light: "night",
    alt: "A freight dock at dusk after rain: a dark corrugated wall with huge painted numerals, door 3 rolled up on warm light and stacked pallets, a wall display beside it, all of it mirrored in the wet yard.",
  },
};

/** Both frames of a picture are there. Read while the page is built. */
const taken = (id: string) => ["wide", "tall"].every((frame) => existsSync(path.join(/* turbopackIgnore: true */ process.cwd(), "public/optic/still", `${id}-${frame}.avif`)));

/** A picture of the series, once it is taken and described. */
export const photograph = (id: string | undefined): Photograph | undefined => (id && SERIES[id] && taken(id) ? { still: id, ...SERIES[id] } : undefined);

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
