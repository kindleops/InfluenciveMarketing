import type { Pt } from "./model";

/*
 * What the local intelligence instrument says on each local SEO page: the
 * searches, the business's locations, two rival listings, the catchment and
 * the journey from a search on the map to a booked visit. Every business,
 * district, phone call and figure here is invented; the rankings are
 * simulated by ./model and labelled as such wherever they show. Claims about
 * rules (privacy, bar advertising, fair housing, review policy) follow the
 * page's own content (content/commercial/local) and are listed for review in
 * the stream report.
 */

export type Keyword = {
  q: string;
  /** One or two words on how the search behaves. */
  tag: string;
  /** How far searchers look past nearer listings, miles. */
  reach: number;
};

export type Place = { id: string; name: string; at: Pt; line: string; /** A service-area base: on the instrument, never on the public map. */ hidden?: boolean };

export type Rival = { id: string; name: string; short: string; line: string; at: Pt; p: number[] };

export type Row = { k: string; v: string };

export type AtlasData = {
  kicker: string;
  title: [string, string];
  intro: string;
  /** The always-visible honesty label. */
  label: string;
  own: { name: string; short: string; mark: string; /** Prominence per place, per keyword. */ p: number[][] };
  keywords: Keyword[];
  places: Place[];
  rivals: Rival[];
  radius: { label: string; min: number; max: number; value: number; note: string };
  journey: {
    keyword: number;
    from: { district: string; at: Pt; when: string; line: string };
    profile: { name: string; rating: string; reviews: string; primary: string; categories: string[]; rows: Row[]; actions: string[] };
    review: { who: string; text: string; reply: string; checks: string[]; note: string };
    call: { title: string; route: [string, string]; rows: Row[]; rules: string[] };
    booked: { title: string; rows: Row[]; tally: Row[] };
  };
};

/** The invented town every instrument is set in: districts on the map, in map units. */
export const DISTRICTS: { name: string; at: Pt; park?: boolean }[] = [
  { name: "Cedar Heights", at: { x: 250, y: 120 } },
  { name: "Northgate", at: { x: 590, y: 175 } },
  { name: "Kestrel Park", at: { x: 830, y: 255 }, park: true },
  { name: "Harbor Row", at: { x: 1185, y: 300 } },
  { name: "Fernside", at: { x: 250, y: 560 } },
  { name: "Larkfield", at: { x: 560, y: 680 } },
  { name: "Old Mill", at: { x: 900, y: 600 } },
  { name: "Ashby", at: { x: 380, y: 900 } },
  { name: "Tidewater", at: { x: 960, y: 860 } },
];

const LABEL = "Example on an invented map · simulated rankings, not a forecast";

export const ATLAS: Record<string, AtlasData> = {
  /* /services/local-seo itself: the plumbing and air conditioning company of the page's film. */
  service: {
    kicker: "Local search, read from the street",
    title: ["Where you show up", "depends on the street."],
    intro:
      "The map ranks you again for every search and every block. Choose a search, a shop and a service area, compare the companies around you, then follow one homeowner from the map to a booked repair.",
    label: LABEL,
    own: { name: "Tervale Plumbing & Air", short: "Tervale", mark: "T", p: [[2.0, 1.7, 1.8, 1.6], [1.8, 1.7, 1.5, 1.5]] },
    keywords: [
      { q: "water heater repair", tag: "Main trade", reach: 1.4 },
      { q: "emergency plumber", tag: "Nearest wins", reach: 0.8 },
      { q: "ac repair", tag: "Seasonal", reach: 1.2 },
      { q: "tankless water heater", tag: "Considered", reach: 2.2 },
    ],
    places: [
      { id: "main", name: "Main shop", at: { x: 560, y: 500 }, line: "Larkfield · counter open weekdays" },
      { id: "east", name: "East shop", at: { x: 1080, y: 430 }, line: "Harbor Row · counter open weekdays" },
    ],
    rivals: [
      { id: "a", name: "Drain franchise", short: "Franchise", line: "National brand, Old Mill", at: { x: 880, y: 640 }, p: [1.8, 2.1, 1.2, 1.5] },
      { id: "b", name: "Cooling specialist", short: "Cooling", line: "Air conditioning only, Fernside", at: { x: 270, y: 600 }, p: [0.9, 0.8, 2.3, 0.9] },
    ],
    radius: { label: "Service area", min: 1, max: 4, value: 2.5, note: "A burst pipe calls the nearest van. A new water heater is worth a longer drive." },
    journey: {
      keyword: 0,
      from: { district: "Ashby", at: { x: 420, y: 860 }, when: "Sun 7:10 am", line: "No hot water, and guests at noon. Searched from the kitchen." },
      profile: {
        name: "Tervale Plumbing & Air",
        rating: "4.8",
        reviews: "297",
        primary: "Plumber",
        categories: ["Water heater installation service", "Air conditioning repair service"],
        rows: [
          { k: "Hours", v: "Open 24 hours" },
          { k: "Service area", v: "Larkfield, Ashby, Old Mill and 5 more" },
          { k: "Photos", v: "3 from the last 30 days" },
          { k: "Update", v: "Same-day water heaters, this week" },
        ],
        actions: ["Call", "Directions", "Website"],
      },
      review: {
        who: "Homeowner, Ashby",
        text: "They had a new water heater in by two in the afternoon and took the old tank away.",
        reply: "Thank you for having us on a Sunday. We're glad the hot water was back before your guests left.",
        checks: ["No street or house number", "Answered by the office", "Every reviewer asked the same way"],
        note: "Every customer is asked for a review, happy or not, and nothing is offered in return.",
      },
      call: {
        title: "Call from the profile",
        route: ["Tracking line, shown on the profile", "Dispatcher · main number kept as an additional phone"],
        rows: [
          { k: "Source", v: "Business Profile · tracking line" },
          { k: "Time", v: "7:14 am · 4 min" },
          { k: "Job", v: "Water heater, no hot water" },
        ],
        rules: ["The address is taken on the call, never posted", "Source and booked value go to reporting"],
      },
      booked: {
        title: "Repair booked",
        rows: [
          { k: "When", v: "Today 10:00 am" },
          { k: "Van", v: "Main shop · van 4" },
          { k: "District", v: "Ashby" },
        ],
        tally: [
          { k: "Profile calls", v: "88" },
          { k: "Jobs booked", v: "37" },
        ],
      },
    },
  },

  "dental-medical-practices": {
    kicker: "Local search, read from the street",
    title: ["A different map", "from every patient's front door."],
    intro:
      "Map results are not one ranking. They change with the search, the street it is typed on and the practices nearby. Choose a search, an office and a catchment, compare the practices around you, then follow one patient from the map to the chair.",
    label: LABEL,
    own: { name: "Mirabeck Dental", short: "Mirabeck", mark: "M", p: [[2.2, 1.9, 1.9, 1.5], [2.0, 1.8, 1.8, 1.4]] },
    keywords: [
      { q: "dentist near me", tag: "Proximity", reach: 0.85 },
      { q: "emergency dentist", tag: "Same day", reach: 1.1 },
      { q: "dental implants", tag: "Travels farther", reach: 2.2 },
      { q: "invisalign dentist", tag: "Considered", reach: 1.8 },
    ],
    places: [
      { id: "larkfield", name: "Larkfield", at: { x: 590, y: 560 }, line: "Main office · six chairs" },
      { id: "harbor", name: "Harbor Row", at: { x: 1090, y: 440 }, line: "Second office · three chairs" },
    ],
    rivals: [
      { id: "a", name: "Group practice", short: "Group", line: "Four dentists, Old Mill", at: { x: 860, y: 610 }, p: [1.8, 1.6, 1.6, 2.4] },
      { id: "b", name: "Chain clinic", short: "Chain", line: "Open late, Ashby", at: { x: 420, y: 820 }, p: [1.7, 2.4, 1.2, 1.3] },
    ],
    radius: { label: "Patient catchment", min: 1, max: 4, value: 2.5, note: "Checkups come from a short drive; implant patients travel past it." },
    journey: {
      keyword: 1,
      from: { district: "Fernside", at: { x: 310, y: 560 }, when: "Tue 7:40 am", line: "A cracked molar, before work. Searched on a phone." },
      profile: {
        name: "Mirabeck Dental",
        rating: "4.9",
        reviews: "512",
        primary: "Dentist",
        categories: ["Emergency dental service", "Cosmetic dentist"],
        rows: [
          { k: "Hours", v: "Open · 7 am to 6 pm" },
          { k: "New patients", v: "Accepting, same-day slots held" },
          { k: "Insurance", v: "12 PPO plans listed" },
          { k: "Booking", v: "Online, for new patients" },
        ],
        actions: ["Call", "Book", "Directions", "Website"],
      },
      review: {
        who: "Reviewer, Fernside",
        text: "Seen before lunch on the day I called, and clear about the cost before anything started.",
        reply: "Thank you for taking the time to write this. Comments like these mean a lot to the whole team. The front desk.",
        checks: ["No treatment named", "Doesn't confirm a visit", "Signed by the office"],
        note: "Review requests go out through a platform that has signed a business associate agreement.",
      },
      call: {
        title: "Call from the profile",
        route: ["Tracking line, shown on the profile", "Front desk · main number kept as an additional phone"],
        rows: [
          { k: "Source", v: "Business Profile · tracking line" },
          { k: "Time", v: "7:43 am · 3 min" },
          { k: "Outcome", v: "New patient, same-day exam" },
        ],
        rules: ["Recording off on this line", "Analytics gets the source and the outcome, nothing clinical", "Notes stay in the practice system"],
      },
      booked: {
        title: "New patient booked",
        rows: [
          { k: "Visit", v: "Emergency exam" },
          { k: "When", v: "Today 10:20 am · Op 2" },
          { k: "Office", v: "Larkfield" },
        ],
        tally: [
          { k: "Profile calls", v: "41" },
          { k: "New-patient bookings", v: "17" },
        ],
      },
    },
  },

  "law-firms": {
    kicker: "Local search, read from the street",
    title: ["The shortlist is drawn", "a few blocks at a time."],
    intro:
      "Someone who needs a lawyer this week searches a practice area and a town, then calls from the map. Choose a search, an office and a reach, compare the firms around you, then follow one inquiry from the map to a consultation.",
    label: LABEL,
    own: { name: "Vantreece & Orme", short: "V&O", mark: "V", p: [[2.0, 1.9, 1.7, 1.7], [1.8, 1.8, 1.5, 1.6]] },
    keywords: [
      { q: "car accident attorney", tag: "Near the crash", reach: 1.0 },
      { q: "truck accident lawyer", tag: "Practice area", reach: 1.8 },
      { q: "personal injury lawyer", tag: "Crowded", reach: 1.2 },
      { q: "wrongful death attorney", tag: "Considered", reach: 2.2 },
    ],
    places: [
      { id: "oldmill", name: "Old Mill", at: { x: 860, y: 540 }, line: "Courthouse office · staffed weekdays" },
      { id: "fernside", name: "Fernside", at: { x: 440, y: 520 }, line: "Second office · staffed weekdays" },
    ],
    rivals: [
      { id: "a", name: "Statewide injury firm", short: "Statewide", line: "Heavy advertiser, Larkfield", at: { x: 620, y: 700 }, p: [2.3, 1.9, 2.4, 1.6] },
      { id: "b", name: "Two-lawyer practice", short: "Two-lawyer", line: "General practice, Northgate", at: { x: 600, y: 230 }, p: [1.6, 1.1, 1.7, 1.2] },
    ],
    radius: { label: "Consultation reach", min: 1, max: 4, value: 3, note: "Clients travel for the right lawyer, less for a first call." },
    journey: {
      keyword: 1,
      from: { district: "Tidewater", at: { x: 1000, y: 820 }, when: "Mon 9:10 am", line: "After a collision on the bypass. Searched from a phone at home." },
      profile: {
        name: "Vantreece & Orme, Injury Lawyers",
        rating: "4.9",
        reviews: "284",
        primary: "Personal injury attorney",
        categories: ["Trucking accident attorney"],
        rows: [
          { k: "Office", v: "Old Mill · staffed weekdays" },
          { k: "New cases", v: "Calls answered around the clock" },
          { k: "Consultations", v: "In person or by video" },
          { k: "Name", v: "The firm's real name, no keywords" },
        ],
        actions: ["Call", "Website", "Directions"],
      },
      review: {
        who: "Reviewer, Tidewater",
        text: "They explained every step and returned every call the same day.",
        reply: "Thank you for taking the time to write this. We appreciate the kind words.",
        checks: ["Doesn't confirm a client relationship", "No case details", "No promise of results"],
        note: "Requests go out once a matter closes, with nothing offered in return.",
      },
      call: {
        title: "Intake call from the profile",
        route: ["Tracking line, shown on the profile", "Intake team · the firm's main number stays listed"],
        rows: [
          { k: "Source", v: "Business Profile · tracking line" },
          { k: "Time", v: "9:12 am · 6 min" },
          { k: "Matter", v: "Truck collision" },
          { k: "Conflict check", v: "Cleared" },
        ],
        rules: ["Matter details stay in the intake system", "Analytics gets the source and the outcome only"],
      },
      booked: {
        title: "Consultation booked",
        rows: [
          { k: "With", v: "Attorney on intake" },
          { k: "When", v: "Thu 10:00 am" },
          { k: "Office", v: "Old Mill" },
        ],
        tally: [
          { k: "Intake calls from the profile", v: "38" },
          { k: "Consultations booked", v: "14" },
        ],
      },
    },
  },

  "home-services": {
    kicker: "Local search, read from the street",
    title: ["The service area you draw,", "and the one the map gives you."],
    intro:
      "A service-area business ranks most strongly near the base it hides. Choose a trade search, a yard and a service area, compare the contractors around you, then follow one homeowner from the map to a booked inspection.",
    label: LABEL,
    own: { name: "Steadfoot Foundation Repair", short: "Steadfoot", mark: "S", p: [[1.8, 1.5, 1.9, 1.7], [1.7, 1.4, 1.8, 1.6]] },
    keywords: [
      { q: "foundation repair", tag: "Main trade", reach: 1.6 },
      { q: "basement waterproofing", tag: "Seasonal", reach: 1.2 },
      { q: "pier installation", tag: "Specialist", reach: 2.4 },
      { q: "bowed basement wall", tag: "Problem search", reach: 1.9 },
    ],
    places: [
      { id: "north", name: "North yard", at: { x: 600, y: 440 }, line: "Crews dispatched · address hidden", hidden: true },
      { id: "south", name: "South yard", at: { x: 760, y: 580 }, line: "Crews dispatched · address hidden", hidden: true },
    ],
    rivals: [
      { id: "a", name: "Waterproofing franchise", short: "Franchise", line: "Regional brand, Old Mill", at: { x: 980, y: 560 }, p: [1.7, 2.4, 1.3, 1.6] },
      { id: "b", name: "Handyman network", short: "Network", line: "Lead-platform profile, Fernside", at: { x: 300, y: 600 }, p: [1.4, 1.5, 0.9, 1.2] },
    ],
    radius: { label: "Service area", min: 1, max: 4, value: 3.5, note: "Drawn from the jobs you want. Far towns are won with project pages." },
    journey: {
      keyword: 0,
      from: { district: "Larkfield", at: { x: 600, y: 720 }, when: "Sat 8:20 am", line: "A crack over the garage door. Searched from the driveway." },
      profile: {
        name: "Steadfoot Foundation Repair",
        rating: "4.9",
        reviews: "188",
        primary: "Foundation contractor",
        categories: ["Basement waterproofing contractor"],
        rows: [
          { k: "Address", v: "Hidden · service-area business" },
          { k: "Service area", v: "Larkfield, Tidewater, Old Mill and 6 more" },
          { k: "Hours", v: "Open · 7 am to 5 pm" },
          { k: "Messages", v: "On, answered by the office" },
        ],
        actions: ["Call", "Message", "Website"],
      },
      review: {
        who: "Homeowner, Larkfield",
        text: "They showed us where the corner had settled and finished in three days.",
        reply: "Thank you for having us. We're glad the house feels solid again.",
        checks: ["No street or house number", "Photos checked for plates and faces", "Signed by the office"],
        note: "Review requests point to Google first, not to a lead platform.",
      },
      call: {
        title: "Message, then a call",
        route: ["Message from the profile", "Office scheduler, who calls back"],
        rows: [
          { k: "Source", v: "Business Profile · message" },
          { k: "Time", v: "8:24 am · answered in 6 min" },
          { k: "Job", v: "Settling corner, garage" },
        ],
        rules: ["The address is taken on the call, never posted", "Job photos cleared before they go up", "Source and booked value go to reporting"],
      },
      booked: {
        title: "Inspection booked",
        rows: [
          { k: "When", v: "Thu 8:00 am" },
          { k: "Crew", v: "South yard" },
          { k: "Town", v: "Larkfield" },
        ],
        tally: [
          { k: "Profile calls and messages", v: "46" },
          { k: "Inspections booked", v: "19" },
        ],
      },
    },
  },

  "real-estate": {
    kicker: "Local search, read from the street",
    title: ["Every office has a map.", "Sellers search from theirs."],
    intro:
      "A brokerage ranks office by office, and agents rank under their own licensed names. Choose a search, an office and a market radius, compare the brokerages around you, then follow one seller from the map to a listing appointment.",
    label: LABEL,
    own: { name: "Trinbrook Realty", short: "Trinbrook", mark: "T", p: [[1.9, 2.0, 1.9, 1.8], [1.8, 1.9, 1.8, 1.7]] },
    keywords: [
      { q: "real estate agent", tag: "Agent search", reach: 1.3 },
      { q: "realtor near me", tag: "Proximity", reach: 0.9 },
      { q: "listing agent", tag: "Seller intent", reach: 2.0 },
      { q: "real estate office", tag: "Office search", reach: 1.1 },
    ],
    places: [
      { id: "oldmill", name: "Old Mill", at: { x: 880, y: 560 }, line: "Office · staffed 9 am to 6 pm" },
      { id: "cedar", name: "Cedar Heights", at: { x: 440, y: 440 }, line: "Office · staffed 9 am to 6 pm" },
    ],
    rivals: [
      { id: "a", name: "National franchise office", short: "Franchise", line: "Large office, Larkfield", at: { x: 600, y: 660 }, p: [2.3, 2.0, 1.7, 2.2] },
      { id: "b", name: "Discount brokerage", short: "Discount", line: "Flat-fee model, Harbor Row", at: { x: 1120, y: 360 }, p: [1.5, 1.6, 1.9, 1.3] },
    ],
    radius: { label: "Office market", min: 1, max: 4, value: 2.5, note: "Neighborhood pages carry the office past its own streets." },
    journey: {
      keyword: 2,
      from: { district: "Tidewater", at: { x: 1020, y: 840 }, when: "Sat 9:02 am", line: "Thinking of selling a 1920s bungalow. Searched from the porch." },
      profile: {
        name: "Trinbrook Realty",
        rating: "4.8",
        reviews: "236",
        primary: "Real estate agency",
        categories: ["Real estate agent"],
        rows: [
          { k: "Name", v: "Registered name, no keywords" },
          { k: "Office", v: "Old Mill · staffed 9 am to 6 pm" },
          { k: "Agents", v: "Own profiles, licensed names" },
          { k: "Listings", v: "No profiles at homes for sale" },
        ],
        actions: ["Call", "Website", "Directions"],
      },
      review: {
        who: "Seller, Tidewater",
        text: "They priced our home carefully and walked us through every offer.",
        reply: "Thank you for trusting us with your home. It was a pleasure to work with you.",
        checks: ["No price or terms", "Nothing about the buyers", "Nothing about who lives nearby"],
        note: "Area pages describe housing, parks and commutes, never the people who live there.",
      },
      call: {
        title: "Seller call from the profile",
        route: ["Tracking line on the office profile", "Agent on duty at the Old Mill office"],
        rows: [
          { k: "Source", v: "Business Profile · tracking line" },
          { k: "Time", v: "9:04 am · 7 min" },
          { k: "Assigned", v: "Agent on duty" },
        ],
        rules: ["The broker's name on the page the call came from", "Contact saved to the CRM with its source"],
      },
      booked: {
        title: "Listing appointment set",
        rows: [
          { k: "When", v: "Tue 4:00 pm" },
          { k: "Side", v: "Seller" },
          { k: "Office", v: "Old Mill" },
        ],
        tally: [
          { k: "Profile calls", v: "29" },
          { k: "Listing appointments", v: "8" },
        ],
      },
    },
  },

  "multi-location": {
    kicker: "Local search, read from the street",
    title: ["Three shops in one market,", "each ranked on its own streets."],
    intro:
      "A chain's visibility is never one number; each location wins or loses its own few miles. Choose a search, a shop and a market radius, compare the competitors around it, then follow one driver from the map to a booked bay.",
    label: "Example chain on an invented map · simulated rankings, not a forecast",
    own: { name: "Gearloft Auto Service", short: "Gearloft", mark: "G", p: [[2.1, 1.9, 2.0, 1.8], [1.9, 2.1, 1.8, 1.6], [1.8, 1.6, 2.1, 1.9]] },
    keywords: [
      { q: "brake repair near me", tag: "Proximity", reach: 0.9 },
      { q: "oil change", tag: "Quick visit", reach: 0.8 },
      { q: "state inspection", tag: "Hours matter", reach: 1.2 },
      { q: "check engine light", tag: "Diagnostic", reach: 1.6 },
    ],
    places: [
      { id: "larkfield", name: "Larkfield", at: { x: 600, y: 560 }, line: "Shop 07 · six bays" },
      { id: "harbor", name: "Harbor Row", at: { x: 1080, y: 430 }, line: "Shop 11 · four bays" },
      { id: "cedar", name: "Cedar Heights", at: { x: 430, y: 430 }, line: "Shop 03 · five bays" },
    ],
    rivals: [
      { id: "a", name: "Dealer service center", short: "Dealer", line: "One brand only, Old Mill", at: { x: 900, y: 620 }, p: [1.6, 1.4, 1.8, 2.3] },
      { id: "b", name: "Quick-lube chain", short: "Quick-lube", line: "Two sites, Fernside and Ashby", at: { x: 300, y: 700 }, p: [1.5, 2.5, 1.9, 1.0] },
    ],
    radius: { label: "Market radius", min: 1, max: 4, value: 2, note: "Each shop is judged on its own streets, then ranked against the others." },
    journey: {
      keyword: 0,
      from: { district: "Old Mill", at: { x: 880, y: 560 }, when: "Wed 5:40 pm", line: "A grinding noise on the drive home. Searched once parked." },
      profile: {
        name: "Gearloft Auto Service",
        rating: "4.7",
        reviews: "963",
        primary: "Auto repair shop",
        categories: ["Brake shop", "Oil change service"],
        rows: [
          { k: "Store code", v: "GL-07 · Larkfield" },
          { k: "Hours", v: "From the master sheet · Sat 8 am to 4 pm" },
          { k: "Phone", v: "The shop's own line, not the call center" },
          { k: "Website", v: "/locations/larkfield" },
        ],
        actions: ["Call", "Directions", "Book", "Website"],
      },
      review: {
        who: "Customer, Old Mill",
        text: "Clear quote before they touched the car, and done the same afternoon.",
        reply: "Thanks for coming in. Glad we could get you back on the road the same day. The Larkfield shop.",
        checks: ["Replied by the shop manager", "Inside the brand's reply rules", "Answered within a day"],
        note: "Head office owns names and categories; each shop answers its own reviews.",
      },
      call: {
        title: "Call to the Larkfield shop",
        route: ["Larkfield's own number on its profile", "Larkfield service desk, not the call center"],
        rows: [
          { k: "Source", v: "Larkfield profile · local line" },
          { k: "Time", v: "5:43 pm · 2 min" },
          { k: "Routed to", v: "Larkfield service desk" },
        ],
        rules: ["Each shop's own number on its profile", "Logged per location, ranked against the others"],
      },
      booked: {
        title: "Brake inspection booked",
        rows: [
          { k: "When", v: "Thu 8:30 am" },
          { k: "Shop", v: "Larkfield · bay 3" },
          { k: "Source", v: "Business Profile → call" },
        ],
        tally: [
          { k: "Profile calls, Larkfield", v: "212" },
          { k: "Appointments booked", v: "64" },
        ],
      },
    },
  },
};
