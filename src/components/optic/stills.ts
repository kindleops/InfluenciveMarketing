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
  "web-design-caret": {
    light: "night",
    alt: "The words “Good tools, kept” pressed deep into heavy cotton paper, and after the last letter a thin upright bar of light, the text cursor, that rakes across them.",
  },
  "frontend-button": {
    light: "morning",
    alt: "A single button as large as a table, in low morning sun: a glazed porcelain pill with “Check dates” inlaid in black, a slim peach collar around its foot, its long indigo shadow falling to the right.",
  },
  "agent-badge": {
    light: "night",
    alt: "A clear badge on a lavender lanyard, as an employee would wear it: Support agent, Quarrow Outfitters. Decides alone: refunds up to $150. On a peach strip, asks a person first: refunds over $150.",
  },
  "automate-cards": {
    light: "night",
    alt: "A chain of punched pattern cards from a loom, laced together with cord and running over a wooden roller. Each card carries a step: Agent, Check. The one in peach has no holes and reads: A person signs, nothing is sent before.",
  },
  "reading-booklets": {
    light: "morning",
    alt: "Slim stapled booklets in low morning sun, some standing with their corners slightly open, some fanned out on porcelain, their covers in indigo, lavender, porcelain and black with one in peach, each carrying the title of a report, guide or playbook.",
  },
  "grow-lens": {
    light: "night",
    alt: "The lens of a lighthouse, close: rings of cut glass in a brass frame, violet at the rim and warm where the lamp stands behind them.",
  },
  "managed-watchclock": {
    light: "night",
    alt: "A night watchman’s clock: a heavy round recorder in steel with a leather strap and the station key in its lock. Behind the glass a paper dial names the stations of the round, with a small punched mark at each hour; the last one is peach.",
  },
  "build-joint": {
    light: "night",
    alt: "Three machined parts of a joint a moment before they close, each with its name engraved: Interface in steel, API in pale oak, Data in steel. Warm light stands in the gap between the first two.",
  },
  "about-ampersand": {
    light: "night",
    alt: "A tall piece of metal type with a polished, mirror-image ampersand on top, edged in indigo ink, standing on black paper beside the peach ampersand it has just printed.",
  },
  "approach-chest": {
    light: "morning",
    alt: "A porcelain-white plan chest with brass pulls: seven drawers labeled Diagnose, Architect, Design, Build, Launch, Optimize and Scale, the last one open on the drawing of a system with one part in peach.",
  },
  "multi-location-street": {
    light: "night",
    alt: "A model street of identical small shops in pale plaster at night, numbered No. 1 to No. 6, each on a plinth engraved with its street. Warm light stands in every window but one: No. 5, Pier Ave, is dark.",
  },
  "real-estate-house": {
    light: "morning",
    alt: "A small white model house in low morning sun, its door ajar and its windows dark except for one on the ground floor, where a warm lamp is on.",
  },
};

/** Both frames of a picture are there. Read while the page is built. */
const taken = (id: string) => ["wide", "tall"].every((frame) => existsSync(path.join(/* turbopackIgnore: true */ process.cwd(), "public/optic/still", `${id}-${frame}.avif`)));

/** A picture of the series, once it is taken and described. "states" are the further frames a page lays over it. */
export const photograph = (id: string | undefined, ...states: string[]): Photograph | undefined => (id && SERIES[id] && [id, ...states.map((x) => `${id}-${x}`)].every(taken) ? { still: id, ...SERIES[id] } : undefined);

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
