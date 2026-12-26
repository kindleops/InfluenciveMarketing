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
  /** Hundredths of the tall frame that are bare above the object: on a phone the words stand on them, and the object begins where they end. */
  rise?: number;
  /** The same picture out of focus, wide and tall, a few hundred bytes each: it stands there until the picture arrives. */
  soft?: [string, string];
};

export const SERIES: Record<string, Omit<Photograph, "still">> = {
  "fintech-dial": {
    light: "night",
    alt: "The combination dial of a safe, seen close and from the side: brushed steel with engraved ticks and numerals inside a black ring, a peach mark pointing at 21.",
    rise: 25,
    shift: 4,
  },
  "seo-drawer": {
    light: "night",
    alt: "An open library card drawer in oak with a brass label holder; among many plain cards one stands up, reading “roof inspection aurora co”, with a peach tab that says Aurora.",
    rise: 22,
  },
  "local-town": {
    light: "night",
    alt: "An architect’s model of a street corner at night, in pale plaster, its base engraved “Larkfield 1:200”. Only the corner shop, Tervale Plumbing & Air, is lit, and its warm light falls on the street.",
    rise: 12,
  },
  "paid-lightbox": {
    light: "night",
    alt: "A lit poster box on a quiet wet street at blue hour: a green speckled enamel pot, The five quart stockpot, Kestova Outfitters, $68, ships free. Its light lies on the pavement.",
    rise: 14,
  },
  "analytics-prism": {
    light: "night",
    alt: "A solid glass prism on black stone: a thin white beam enters it and leaves as five bands of blue, lavender and peach light, each falling on one line of a printed ledger.",
    rise: 31,
  },
  "cro-crowd": {
    light: "morning",
    alt: "Hundreds of small wooden pegs in low morning sun, jammed before a low step with a peach edge that reads “Shipping $5.00”. One stands in the narrow gate marked “Checkout”; only three are through.",
    rise: 14,
  },
  "email-letters": {
    light: "morning",
    alt: "A tall stack of sealed white envelopes in low morning sun. In front of it stands one opened envelope with a peach lining, its letter pulled out far enough to read: Your Earl Grey is nearly gone.",
    rise: 22,
  },
  "web-app-dock": {
    light: "night",
    alt: "A freight dock at dusk after rain: a dark corrugated wall with huge painted numerals, door 3 rolled up on warm light and stacked pallets, a wall display beside it, all of it mirrored in the wet yard.",
    rise: 8,
  },
  "web-design-caret": {
    light: "night",
    alt: "The words “Good tools, kept” pressed deep into heavy cotton paper, and after the last letter a thin upright bar of light, the text cursor, that rakes across them.",
    rise: 29,
  },
  "frontend-button": {
    light: "morning",
    alt: "A single button as large as a table, in low morning sun: a satin black pill with “Check dates” inlaid in white, a slim peach collar around its foot, its long indigo shadow falling to the right.",
    rise: 28,
  },
  "agent-badge": {
    light: "night",
    shift: 5,
    alt: "A clear badge on a lavender lanyard, as an employee would wear it: Support agent, Quarrow Outfitters. Decides alone: refunds up to $150. On a peach strip, asks a person first: refunds over $150.",
    rise: 17,
  },
  "workflow-tube": {
    light: "morning",
    shift: 3.5,
    alt: "The brass mouth of a pneumatic post tube. In the clear tube behind it a capsule arrives with a bill from Colby Supply, four igniters and a blower motor, and a peach slip that says: Pay $564. The plate below reads Accounting.",
    rise: 29,
  },
  "custom-ai-binders": {
    light: "night",
    shift: 5,
    alt: "A shelf of company binders, among them a user guide, a service manual and an employee handbook. A peach tab stands up out of the service manual: page 41.",
    rise: 24,
  },
  "automate-cards": {
    light: "night",
    alt: "A chain of punched pattern cards from a loom, laced together with cord and running over a wooden roller. Each card carries a step: Agent, Check. The one in peach has no holes and reads: A person signs, nothing is sent before.",
    rise: 20,
  },
  "reading-booklets": {
    light: "morning",
    alt: "Slim booklets in morning sun, some standing, some fanned out. Each cover carries the title of a report, guide, playbook or essay from this library; the peach one is Speed to lead.",
    shift: 3,
    rise: 16,
  },
  "grow-lens": {
    light: "night",
    alt: "The lens of a lighthouse, close: rings of cut glass, violet at the rim and warm where the lamp stands behind them, in a brass frame engraved with the words Chose and Stayed.",
    rise: 19,
  },
  "managed-watchclock": {
    light: "night",
    alt: "A night watchman’s clock in brushed steel, its rim engraved “Night watch”, in a stitched leather case, with a numbered brass key in its lock. The paper dial names the stations of the round, among them Security, Automations and AI agents, and the last punched mark is peach.",
    shift: 7,
    rise: 21,
  },
  "build-joint": {
    light: "night",
    alt: "Three machined parts of a joint a moment before they close, each with its name engraved: Interface in steel, API in pale oak, Data in steel. Warm light stands in the gap between the first two.",
    rise: 16,
  },
  "capabilities-gauges": {
    light: "night",
    alt: "A walnut case of polished steel gauge blocks in indigo felt, each engraved with a kind of work: Brand, Web, Growth, Paid media, Analytics. The block that says Automation stands out in front of its empty place.",
    rise: 29,
    shift: 4,
  },
  "content-manuscript": {
    light: "morning",
    alt: "Heavy manuscript pages in low morning sun: an article titled “How long does a commercial roof actually last?” with an editor’s pencil corrections, one sentence underlined in peach, the pencil lying beside it.",
    drop: 7,
    rise: 22,
  },
  "social-contacts": {
    light: "night",
    alt: "Strips of film from one Thursday of photographing lamps, on a lit table in a dark studio. One frame is circled in peach grease pencil, and a loupe enlarges another.",
    rise: 12,
  },
  "automation-pigeonholes": {
    light: "morning",
    alt: "A white lacquered cabinet of pigeonholes with engraved brass name plates, in morning sun. From the one marked Dayton rep hangs a peach card: two scissor lifts, Thursday, for a roofing crew in Dayton.",
    shift: 3,
    rise: 19,
  },
  "compare-agency-vs-freelancers": {
    light: "night",
    alt: "A copper knife switch on a porcelain base, its handle upright between two brass plates engraved “Agency” and “Freelancers”.",
    rise: 13,
  },
  "compare-agency-vs-in-house": {
    light: "night",
    alt: "A copper knife switch on a porcelain base, its handle upright between two brass plates engraved “Agency” and “In-house”.",
    rise: 12,
  },
  "compare-fractional-cmo-vs-agency": {
    light: "night",
    alt: "A copper knife switch on a porcelain base, its handle upright between two brass plates engraved “Fractional CMO” and “Agency”.",
    rise: 14,
  },
  "compare-full-service-vs-specialist-agency": {
    light: "night",
    alt: "A copper knife switch on a porcelain base, its handle upright between two brass plates engraved “Full-service” and “Specialist”.",
    rise: 23,
  },
  "compare-retainer-vs-project": {
    light: "night",
    alt: "A copper knife switch on a porcelain base, its handle upright between two brass plates engraved “Retainer” and “Project”.",
    rise: 13,
  },
  "compare-seo-vs-ppc": {
    light: "night",
    alt: "A copper knife switch on a porcelain base, its handle upright between two brass plates engraved “SEO” and “PPC”.",
    rise: 14,
  },
  "alternatives-diy-website-builders": {
    light: "night",
    alt: "The upper left part of a round porcelain selector dial, its black pointer resting between the engraved words “Stay” and “Theme”.",
    rise: 50,
  },
  "alternatives-freelance-marketplaces": {
    light: "night",
    alt: "The thick glazed rim of a porcelain selector dial at eye level, its black pointer resting between the engraved words “Network” and “Specialist”.",
    rise: 30,
  },
  "alternatives-in-house-marketing-team": {
    light: "night",
    alt: "A black pointer knob on a white porcelain dial, seen low and close, resting between the engraved words “Senior hire” and “Fractional”.",
    rise: 25,
  },
  "alternatives-traditional-marketing-agency": {
    light: "night",
    alt: "A round porcelain selector dial seen from above, its black pointer between the engraved words “Specialist” and “Fractional”.",
    rise: 33,
  },
  "case-organic-traffic-drop": {
    light: "night",
    alt: "A painted depth gauge bolted to a dark pier, its numerals running down into black water. A peach band marked “Oct 1” shows where the level stood before, almost two whole marks higher.",
    shift: 3,
    rise: 9,
  },
  "case-website-migration": {
    light: "morning",
    alt: "A small white wooden house on a flat railway wagon, at the end of its track. The brass plate beside its blue door says 24, and so does the peach post that marks the new lot.",
    rise: 13,
  },
  "case-product-launch": {
    light: "night",
    alt: "A bronze bell on an iron chain, swung out over dark water, the words “Day one” cut deep into its side. Rings spread on the surface under the peach cord of its clapper.",
    rise: 11,
  },
  "case-post-funding-growth": {
    light: "morning",
    alt: "A lavender stone seal on a peach cord, rolled along a strip of pale clay. It leaves the same print again and again: a calendar with the number 12, an open hand, an envelope and the name Nimbrel.",
    rise: 33,
  },
  "case-scaling-paid-media": {
    light: "night",
    alt: "The dial of a ship’s engine telegraph in brushed brass, marked Stop, Test, Hold, Half and Full; its peach pointer stands at Test.",
    rise: 16,
  },
  "case-in-house-team-support": {
    light: "morning",
    alt: "A long walnut table drawn open to take another leaf, with four chairs along it, no two alike. The new leaf has a peach edge and is halfway in.",
    rise: 32,
  },
  "solutions-movement": {
    light: "night",
    alt: "The movement of a watch, very close: a gold balance wheel over its blue spring, and the steel wheels behind it that turn with it.",
    rise: 33,
  },
  "solution-lead-generation": {
    light: "night",
    alt: "A brass letter plate engraved “Inquiries” on a black lacquered door. A white envelope from Haldmoor Freight is halfway through the slot, in warm light from the room behind it.",
    rise: 36,
  },
  "solution-rebrand": {
    light: "night",
    alt: "A brushed steel letter C, lit from behind in warm light, going up on a concrete wall over the pale outlines the old sign left behind.",
    rise: 17,
  },
  "solution-website-redesign": {
    light: "night",
    alt: "A steel wristwatch with its dial taken off: striped plates, blue screws, rubies and a gold balance wheel, engraved “Adjusted to 1,140 pages”. The new white dial, marked Velloran, leans against it.",
    rise: 16,
  },
  "solution-lower-acquisition-cost": {
    light: "night",
    alt: "A steel micrometer closed on a thick brass coin stamped $209. Around the coin’s edge is engraved: One new customer.",
    rise: 25,
  },
  "solution-go-to-market-strategy": {
    light: "morning",
    alt: "A conductor’s score titled “Launch plan”. Product, Sales, Marketing and Finance each have a line of music, week by week, and a peach-handled baton lies across the page.",
    rise: 18,
  },
  "solution-marketing-attribution": {
    light: "night",
    alt: "A glass prism on a dark desk splits one beam of light into bands of indigo, white and peach. Each band falls on one row of a printed table: revenue by channel, counted two ways.",
    rise: 18,
  },
  "about-ampersand": {
    light: "night",
    alt: "A tall piece of metal type with a polished, mirror-image ampersand on top, edged in indigo ink, standing on black paper beside the peach ampersand it has just printed.",
    rise: 30,
    shift: 5,
  },
  "approach-chest": {
    light: "morning",
    alt: "A porcelain-white plan chest with brass pulls: seven drawers labeled Diagnose, Architect, Design, Build, Launch, Optimize and Scale, the last one open on the drawing of a system with one part in peach.",
    rise: 22,
    shift: 4,
  },
  "home-services-copper": {
    alt: "A copper pipe turns a corner into a brass valve whose steel lever is engraved “Water heater”; below the fresh solder hangs one drop of water with peach light in it.",
    light: "night",
    rise: 29,
  },
  "saas-key": {
    alt: "The left end of a dark keyboard, seen very close: among satin black keys one wide key glows peach from within, engraved with the word “Release”.",
    light: "night",
    rise: 23,
    shift: 10,
  },
  "ecommerce-vase": {
    light: "morning",
    alt: "A hand-thrown vase in blue-green glaze over bare clay, with a peach tag that reads Tide. Behind it stands the open carton it ships in, and the Hollowfield packing slip: Tide vase, $68.00.",
    rise: 20,
  },
  "multi-location-street": {
    light: "night",
    alt: "A model street of identical small shops in pale plaster at night, numbered No. 1 to No. 6, each on a plinth engraved with its street. Warm light stands in every window but one: No. 5, Pier Ave, is dark.",
    shift: 4,
    rise: 15,
  },
  "real-estate-house": {
    light: "morning",
    alt: "A porcelain model of a small house in morning sun, white on white. Its door is ajar and its windows are dark, except for one on the ground floor that glows peach.",
    shift: 5,
    rise: 14,
  },
  "law-nameplate": {
    light: "night",
    alt: "A brass nameplate beside a dark green door, engraved “Oxenhurst Law”. Under the name a bell with a peach button, and the words “After hours, ring”.",
    rise: 19,
  },
  "healthcare-clipboard": {
    light: "morning",
    alt: "A clinic’s intake form on a black clipboard, its steel clip marked “Location 3”. Under “Who may read this?” only “The front desk” is ticked, in peach.",
    rise: 19,
  },
  "dental-mirror": {
    light: "morning",
    alt: "A dentist’s mirror stands on Tuesday’s printed schedule and shows the lines in front of it turned over, as a mirror does. On the paper, between a walk-in at 8:00 and a cleaning at 11:00, the space beside 9:00 is open, marked in peach.",
    rise: 25,
  },
  "hospitality-key": {
    light: "night",
    alt: "A hotel room key with a dark green tassel, its brass tag engraved “The Vellamy, 214, Savannah”.",
    rise: 28,
  },
  "professional-pen": {
    light: "night",
    alt: "A black fountain pen rests its nib at the end of a signature on an engagement letter: Mara Ellison, for Finch Row Bakeries. The sheet lies alone on a dark desk; the line she signed on is peach.",
    rise: 18,
  },
  // The eleven objects of the industries once more, closer, from another side and in another light: every second service page of an industry opens on these.
  "saas-key-near": {
    light: "night",
    alt: "One wide key of the keyboard, low and close, glows peach from within between black ones. It is engraved with the word “Release”.",
    rise: 35,
    shift: 6,
  },
  "ecommerce-vase-near": {
    light: "morning",
    alt: "The neck and shoulder of the blue-green vase, seen close, with the peach tag that reads “Tide” tied around it. Out of focus behind it, the open carton and its white tissue.",
    rise: 19,
  },
  "home-services-copper-near": {
    light: "night",
    alt: "The copper elbow seen from below: a ring of fresh solder, and under it one clear drop of water that holds a peach light.",
    rise: 10,
  },
  "law-nameplate-near": {
    light: "night",
    alt: "The law firm’s brass plate from the left and from below: “Oxenhurst Law”, a lit doorbell button under the name, and beside it the words “After hours, ring”.",
    rise: 11,
  },
  "real-estate-house-near": {
    light: "morning",
    alt: "The front of the porcelain house, still in the cool shade of the morning. Its door stands open, and warm light from the hall falls over the steps.",
    rise: 9,
  },
  "multi-location-street-near": {
    light: "night",
    alt: "The model street at eye level, at night: shop after shop with warm windows and light on the pavement, and between No. 4 and No. 6 the dark front of No. 5.",
    rise: 13,
  },
  "fintech-dial-near": {
    light: "night",
    alt: "The dial of the safe from above, very close: black numerals and fine ticks in turned steel, the maker’s name Tolvane on the dark ring around it, and the peach mark at 21.",
    rise: 22,
  },
  "healthcare-clipboard-near": {
    light: "morning",
    alt: "The steel clip of the clinic’s clipboard, seen close: engraved “Location 3”, with a coil spring at each end, it holds a form titled “Your visit”.",
    rise: 26,
  },
  "dental-mirror-near": {
    light: "morning",
    alt: "A dentist’s mirror, seen close, stands on Tuesday’s printed schedule. In its glass the lines are upside down, and its shadow falls across the open 9:00 line, marked in peach.",
    rise: 21,
  },
  "hospitality-key-near": {
    light: "night",
    alt: "The brass tag of the hotel key, low and close on dark leather, engraved “The Vellamy, 214, Savannah”. Behind it lie the steel ring and the green silk tassel.",
    rise: 34,
  },
  "professional-pen-near": {
    light: "night",
    alt: "The nib of the fountain pen from the side, still on the last stroke of the signature Mara Ellison. The edges of the sheet run off into the dark.",
    rise: 17,
  },
};
