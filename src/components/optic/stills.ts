import { existsSync } from "node:fs";
import path from "node:path";

/*
 * The photographed series (public/optic/still): what each picture shows, for
 * a visitor who cannot see it, and the studio it was shot in, which decides
 * the ground and the ink of the words beside it (Opening.tsx).
 */
export type Photograph = {
  still: string;
  alt: string;
  light: "night" | "morning";
  /** How far the picture stands to the right on a wide screen, in hundredths of its width: some objects reach far into the words' place. */
  shift?: number;
  /** Hundredths of its height it stands lower there, so its first line clears the menu. */
  drop?: number;
};

const SERIES: Record<string, Omit<Photograph, "still">> = {
  "fintech-dial": {
    light: "night",
    alt: "The combination dial of a safe, seen close and from the side: brushed steel with engraved ticks and numerals inside a black ring, a peach mark pointing at 21.",
  },
  "seo-drawer": {
    light: "night",
    alt: "An open library card drawer in oak with a brass label holder; among many plain cards one stands up, reading “roof inspection aurora co”, with a peach tab that says Aurora.",
  },
  "local-town": {
    light: "night",
    alt: "An architect’s model of a street corner at night, in pale plaster, its base engraved “Larkfield 1:200”. Only the corner shop, Tervale Plumbing & Air, is lit, and its warm light falls on the street.",
  },
  "paid-lightbox": {
    light: "night",
    alt: "A lit poster box on a quiet wet street at blue hour: a green speckled enamel pot, The five quart stockpot, Kestova Outfitters, $68, ships free. Its light lies on the pavement.",
  },
  "analytics-prism": {
    light: "night",
    alt: "A solid glass prism on black stone: a thin white beam enters it and leaves as five bands of blue, lavender and peach light, each falling on one line of a printed ledger.",
  },
  "cro-crowd": {
    light: "morning",
    alt: "Hundreds of small wooden pegs in low morning sun, jammed before a low step with a peach edge that reads “Shipping $5.00”. One stands in the narrow gate marked “Checkout”; only three are through.",
  },
  "email-letters": {
    light: "morning",
    alt: "A tall stack of sealed white envelopes in low morning sun. In front of it stands one opened envelope with a peach lining, its letter pulled out far enough to read: Your Earl Grey is nearly gone.",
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
    shift: 5,
    alt: "A clear badge on a lavender lanyard, as an employee would wear it: Support agent, Quarrow Outfitters. Decides alone: refunds up to $150. On a peach strip, asks a person first: refunds over $150.",
  },
  "workflow-tube": {
    light: "morning",
    shift: 3.5,
    alt: "The brass mouth of a pneumatic post tube. In the clear tube behind it a capsule arrives with a bill from Colby Supply, four igniters and a blower motor, and a peach slip that says: Pay $564. The plate below reads Accounting.",
  },
  "custom-ai-binders": {
    light: "night",
    shift: 5,
    alt: "A shelf of company binders, among them a user guide, a service manual and an employee handbook. A peach tab stands up out of the service manual: page 41.",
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
    alt: "The lens of a lighthouse, close: rings of cut glass, violet at the rim and warm where the lamp stands behind them, in a brass frame engraved with the words Chose and Stayed.",
  },
  "managed-watchclock": {
    light: "night",
    alt: "A night watchman’s clock: a heavy round recorder in steel with a leather strap and the station key in its lock. Behind the glass a paper dial names the stations of the round, with a small punched mark at each hour; the last one is peach.",
  },
  "build-joint": {
    light: "night",
    alt: "Three machined parts of a joint a moment before they close, each with its name engraved: Interface in steel, API in pale oak, Data in steel. Warm light stands in the gap between the first two.",
  },
  "capabilities-gauges": {
    light: "night",
    alt: "A walnut case of polished steel gauge blocks in indigo felt, each engraved with a kind of work: Brand, Web, Growth, Paid media, Analytics. The block that says Automation stands out in front of its empty place.",
  },
  "content-manuscript": {
    light: "morning",
    alt: "Heavy manuscript pages in low morning sun: an article titled “How long does a commercial roof actually last?” with an editor’s pencil corrections, one sentence underlined in peach, the pencil lying beside it.",
    drop: 7,
  },
  "social-contacts": {
    light: "night",
    alt: "A glowing light table in a dark studio, covered with strips of film and contact sheets; some frames are circled in red grease pencil, and a loupe magnifies one of them.",
  },
  "automation-pigeonholes": {
    light: "morning",
    alt: "A white lacquered cabinet of pigeonholes with engraved brass name plates, in morning sun. From the one marked Dayton rep hangs a peach card: two scissor lifts, Thursday, for a roofing crew in Dayton.",
    shift: 3,
  },
  "compare-agency-vs-freelancers": {
    light: "night",
    alt: "",
  },
  "compare-agency-vs-in-house": {
    light: "night",
    alt: "",
  },
  "compare-fractional-cmo-vs-agency": {
    light: "night",
    alt: "",
  },
  "compare-full-service-vs-specialist-agency": {
    light: "night",
    alt: "",
  },
  "compare-retainer-vs-project": {
    light: "night",
    alt: "",
  },
  "compare-seo-vs-ppc": {
    light: "night",
    alt: "",
  },
  "alternatives-diy-website-builders": {
    light: "night",
    alt: "The upper left part of a round porcelain selector dial, its black pointer resting between the engraved words “Stay” and “Theme”.",
  },
  "alternatives-freelance-marketplaces": {
    light: "night",
    alt: "The thick glazed rim of a porcelain selector dial at eye level, its black pointer resting between the engraved words “Network” and “Specialist”.",
  },
  "alternatives-in-house-marketing-team": {
    light: "night",
    alt: "A black pointer knob on a white porcelain dial, seen low and close, resting between the engraved words “Senior hire” and “Fractional”.",
  },
  "alternatives-traditional-marketing-agency": {
    light: "night",
    alt: "A round porcelain selector dial seen from above, its black pointer between the engraved words “Specialist” and “Fractional”.",
  },
  "case-organic-traffic-drop": {
    light: "night",
    alt: "",
  },
  "case-website-migration": {
    light: "morning",
    alt: "",
  },
  "case-product-launch": {
    light: "night",
    alt: "",
  },
  "case-post-funding-growth": {
    light: "morning",
    alt: "",
  },
  "case-scaling-paid-media": {
    light: "night",
    alt: "The dial of a ship’s engine telegraph in brushed brass, marked Stop, Test, Hold, Half and Full; its peach pointer stands at Test.",
  },
  "case-in-house-team-support": {
    light: "morning",
    alt: "",
  },
  "solutions-movement": {
    light: "night",
    alt: "",
  },
  "solution-lead-generation": {
    light: "night",
    alt: "",
  },
  "solution-rebrand": {
    light: "night",
    alt: "",
  },
  "solution-website-redesign": {
    light: "night",
    alt: "",
  },
  "solution-lower-acquisition-cost": {
    light: "night",
    alt: "",
  },
  "solution-go-to-market-strategy": {
    light: "morning",
    alt: "",
  },
  "solution-marketing-attribution": {
    light: "night",
    alt: "",
  },
  "about-ampersand": {
    light: "night",
    alt: "A tall piece of metal type with a polished, mirror-image ampersand on top, edged in indigo ink, standing on black paper beside the peach ampersand it has just printed.",
  },
  "approach-chest": {
    light: "morning",
    alt: "A porcelain-white plan chest with brass pulls: seven drawers labeled Diagnose, Architect, Design, Build, Launch, Optimize and Scale, the last one open on the drawing of a system with one part in peach.",
  },
  "ecommerce-vase": {
    light: "morning",
    alt: "A hand-thrown vase in blue-green glaze over bare clay, with a peach tag that reads Tide. Behind it stands the open carton it ships in, and the Hollowfield packing slip: Tide vase, $68.00.",
  },
  "multi-location-street": {
    light: "night",
    alt: "A model street of identical small shops in pale plaster at night, numbered No. 1 to No. 6, each on a plinth engraved with its street. Warm light stands in every window but one: No. 5, Pier Ave, is dark.",
    shift: 4,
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
