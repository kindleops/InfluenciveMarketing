/*
 * Industry worlds: each flagship industry page gets its own visual world — a
 * bespoke hero composition and an interactive system chapter — instead of
 * the shared template visual. The words live here so the page explains the
 * experience in plain server-rendered HTML.
 */
export type WorldId = "realestate" | "professional" | "homeservices" | "saas" | "ecommerce" | "hospitality";

export type WorldCopy = {
  id: WorldId;
  /** The page's accent, so each industry carries its own colour through the shared chapters. */
  tone: "blue" | "gold" | "violet" | "teal";
  eyebrow: string;
  title: [string, string];
  lead: string;
  try: string[];
};

export const WORLDS: Record<WorldId, WorldCopy> = {
  realestate: {
    id: "realestate",
    tone: "blue",
    eyebrow: "The property technology stack",
    title: ["Every property,", "every signal, one system."],
    lead: "A property intelligence environment: public records and listing signals resolved to one property, a pipeline that knows whose move it is, and follow-up that never lapses — the kind of system we build and run ourselves.",
    try: ["Pick a property on the map and follow its signals into the pipeline.", "Move a deal and see which automations stand down and which start.", "Switch between owner, buyer and operator views of the same property."],
  },
  professional: {
    id: "professional",
    tone: "violet",
    eyebrow: "The client operating layer",
    title: ["Intake, documents and billing", "in one client workspace"],
    lead: "Intake that qualifies before anyone spends an hour, conflict and scope checks, a private workspace per client with documents, approvals and billing, and the business intelligence a partner actually reads.",
    try: ["Submit an inquiry and watch it qualified, checked and routed.", "Open the client's private workspace and approve a document.", "Read the practice dashboard: utilization, pipeline and realization from the example data."],
  },
  homeservices: {
    id: "homeservices",
    tone: "teal",
    eyebrow: "Acquisition to dispatch",
    title: ["Every call booked, scheduled", "and routed to a truck"],
    lead: "Customer acquisition, booking, scheduling and dispatch as one system: local demand captured, jobs booked into real capacity, technicians routed, and the review requested when the job is done.",
    try: ["Book a job and watch it land in the day's schedule.", "Add an emergency call and see the route re-plan.", "Close the job and follow the invoice, review request and follow-up."],
  },
  saas: {
    id: "saas",
    tone: "blue",
    eyebrow: "Product and engineering",
    title: ["Release a feature by cohort", "and measure what it changes"],
    lead: "A product engineering environment: a feature flagged from commit to rollout, activation measured by cohort, and the lifecycle messages that respond to what users actually do in the product.",
    try: ["Roll a feature out by cohort and watch activation respond in the example data.", "Trace a trial user from signup to the moment they reach value.", "Open the release: tests, preview, flag and rollback."],
  },
  ecommerce: {
    id: "ecommerce",
    tone: "violet",
    eyebrow: "Commerce, connected",
    title: ["One order, followed through", "every system it touches"],
    lead: "The storefront, the customer journey and the operations behind it as one connected system: catalog, checkout, inventory, fulfillment, returns and the lifecycle messages that bring customers back.",
    try: ["Place an order and follow it through payment, stock and fulfillment.", "Trigger a return and see refund, restock and the customer's next message.", "Switch to the merchandiser's view: margin and stock by collection."],
  },
  hospitality: {
    id: "hospitality",
    tone: "gold",
    eyebrow: "Hospitality and luxury",
    title: ["Every guest known.", "Every detail anticipated."],
    lead: "The guest journey for hospitality and luxury brands, from first inquiry to return visit: a reservation and concierge layer that remembers preferences, private client service, and an editorial presence worthy of the property.",
    try: ["Follow a guest from inquiry to arrival and see each preference carried forward.", "Open the concierge desk and fulfill a request.", "Compare the editorial site on a phone and a large screen."],
  },
};

/** Industry page slug → its world. Pages without an entry keep the shared layout. */
export const INDUSTRY_WORLD: Partial<Record<string, WorldId>> = {
  "real-estate": "realestate",
  "professional-services": "professional",
  "home-services": "homeservices",
  "b2b-saas": "saas",
  ecommerce: "ecommerce",
  "hospitality-luxury": "hospitality",
};
