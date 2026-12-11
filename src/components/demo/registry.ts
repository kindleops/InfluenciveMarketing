/*
 * Which service page shows which demonstration, and the server-rendered
 * words around it. The words live here (not inside the client component) so
 * every page explains its demo in plain HTML for readers, crawlers and
 * visitors without JavaScript. The demo itself is code-split per page in
 * ServiceDemo.tsx.
 */

export type DemoId =
  | "backend"
  | "frontend"
  | "agents"
  | "workflow"
  | "seo"
  | "integrations"
  | "fullstack"
  | "analytics"
  | "design"
  | "brand"
  | "aeo"
  | "cloud"
  | "paid"
  | "lifecycle"
  | "social"
  | "cro"
  | "leadengine"
  | "localseo"
  | "customai";

export type DemoCopy = {
  id: DemoId;
  eyebrow: string;
  title: [string, string];
  lead: string;
  /** What a visitor can do in it, as plain text (also the no-script summary). */
  try: string[];
};

export const DEMOS: Record<DemoId, DemoCopy> = {
  backend: {
    id: "backend",
    eyebrow: "See the work",
    title: ["One endpoint,", "built end to end."],
    lead: "Follow a single API endpoint from the first line of code to a monitored deployment: schema migration, role checks, validation, a transactional write, an event, a signed webhook, tests and the release.",
    try: [
      "Play the sequence, or select any of the ten steps.",
      "Switch the scenario to send an invalid payload, call without a token, or take the webhook receiver offline, and watch what the system does instead.",
      "Open each tab to read the code, the database, the request, the events, the terminal and the monitoring.",
    ],
  },
  frontend: {
    id: "frontend",
    eyebrow: "See the work",
    title: ["A product screen,", "assembled live."],
    lead: "A CRM pipeline screen built from typed components and design tokens. Change a property, a token or the viewport and the application updates the way a production front end does.",
    try: ["Switch between code, the live preview, the component tree and the design system.", "Change a component property or a design token and see every screen that uses it update.", "Preview the same screen on desktop, tablet and phone."],
  },
  agents: {
    id: "agents",
    eyebrow: "See the work",
    title: ["A team of agents,", "on one objective."],
    lead: "Give the system a business objective and watch specialised agents plan, research, draft and verify it together — with tool calls, shared context, guardrails and a person approving anything that leaves the building.",
    try: ["Pick an objective and start the run.", "Inspect any agent's tool calls and outputs.", "Approve or send back the draft at the approval gate and see the run respond."],
  },
  workflow: {
    id: "workflow",
    eyebrow: "See the work",
    title: ["An inquiry arrives.", "Eight systems respond."],
    lead: "A new customer inquiry triggers a connected process: validation, the CRM, enrichment, classification, routing, a drafted reply, a scheduled follow-up and reporting — with retries and branches where real processes need them.",
    try: ["Send an example inquiry through the workflow.", "Select any node to inspect what went in, what came out and how long it took.", "Switch the inquiry to see the branches: a duplicate, a large deal, an enrichment outage."],
  },
  seo: {
    id: "seo",
    eyebrow: "See the work",
    title: ["The audit behind", "organic growth."],
    lead: "Run an example technical audit: pages are crawled, issues are found and ranked by impact, fixes are applied, and an illustrative model shows which queries those fixes put within reach. A simulation of the method, not a promise of rankings.",
    try: ["Start the crawl and watch the site map fill in.", "Sort issues by impact and open any one to see the evidence and the fix.", "Apply fixes and see the illustrative opportunity model update."],
  },
  integrations: {
    id: "integrations",
    eyebrow: "See the work",
    title: ["Integrations that", "survive real traffic."],
    lead: "An integration lab: pick an event and inspect the signed request, the transformation, the response and the resulting state across connected systems — including the failures resilient integrations are built for.",
    try: ["Pick an event and send it.", "Inspect headers, signatures, payloads and the mapped record.", "Trigger a rate limit, a bad signature or a timeout and watch the retry and idempotency logic respond."],
  },
  fullstack: {
    id: "fullstack",
    eyebrow: "See the work",
    title: ["One click,", "through the whole stack."],
    lead: "Create a customer in a sample application and follow the action through the interface, the API, authentication, the database transaction, the audit log, a webhook and back to the screen.",
    try: ["Fill in the form and create the customer.", "Watch each layer light up in order, with the payload at every hop.", "Trigger a duplicate email to see the transaction roll back and the interface explain why."],
  },
  analytics: {
    id: "analytics",
    eyebrow: "See the work",
    title: ["Raw events in.", "Decisions out."],
    lead: "Example data moves from sources through validation and transformation into metrics, segments and an executive view — with anomaly detection and recommendations that cite the numbers behind them.",
    try: ["Filter by channel, region or period and watch every chart recalculate.", "Open the pipeline to see rows rejected at validation and why.", "Select the anomaly to see how it was detected."],
  },
  design: {
    id: "design",
    eyebrow: "See the work",
    title: ["From research", "to a working screen."],
    lead: "Follow one product screen from research findings through information architecture, flows and wireframes to the design system, the finished interface and a working prototype — with the decision behind each change.",
    try: ["Move between research, structure, wireframe, design and prototype.", "Open any decision to see the finding it answers.", "Use the prototype at desktop and phone sizes."],
  },
  brand: {
    id: "brand",
    eyebrow: "See the work",
    title: ["A mark, built", "from first principles."],
    lead: "An example identity grows from its construction grid into a symbol, typography, colour, motion and real applications. Every asset here is an original demonstration, not a client's brand.",
    try: ["Step through construction, symbol, type, colour, motion and applications.", "Switch the colour system and watch every application update.", "Replay the motion identity."],
  },
  aeo: {
    id: "aeo",
    eyebrow: "AI search visibility",
    title: ["Made easy for answer", "engines to understand."],
    lead: "See how a business's information is reorganised into clear entities, structured data and answer-ready content — and how an illustrative AI answer could change as a result. A simulation: nobody controls what external AI systems say.",
    try: ["Compare the page before and after restructuring.", "Inspect the entity graph and the structured data.", "Ask a sample question and compare the illustrative answers and citations."],
  },
  cloud: {
    id: "cloud",
    eyebrow: "Edge deployment",
    title: ["Shipped to the edge,", "watched in production."],
    lead: "A release on Cloudflare's edge, step by step: build, checks, preview, DNS and TLS, caching, database connectivity, gradual rollout, health checks and an automatic rollback when a check fails.",
    try: ["Start a release and follow it to the edge.", "Break a health check to see the rollback.", "Inspect environment configuration and cache behaviour."],
  },
  paid: {
    id: "paid",
    eyebrow: "See the work",
    title: ["A campaign, built", "and governed by numbers."],
    lead: "Campaign construction from audience to ad: account structure, conversion tracking, attribution across touchpoints and a budget that moves only when the evidence clears a threshold you set.",
    try: [
      "Build the account step by step, from conversion events to ad groups and creative.",
      "Switch the attribution model and watch credit move between channels.",
      "Change the budget rule and see which campaigns would gain or lose spend, and why.",
    ],
  },
  lifecycle: {
    id: "lifecycle",
    eyebrow: "See the work",
    title: ["Every message,", "triggered by behaviour."],
    lead: "A lifecycle programme run on events, not calendars: segments that update themselves, sequences that branch on what a customer does, consent and suppression handled first, and analytics per message.",
    try: [
      "Send an event and follow a customer through the sequence it triggers.",
      "Change the segment rules and see who enters, who waits and who is suppressed.",
      "Open each message to read its trigger, its condition and how it performed in the example data.",
    ],
  },
  social: {
    id: "social",
    eyebrow: "See the work",
    title: ["From audience signal", "to a published calendar."],
    lead: "Content intelligence for social: audience questions clustered into themes, a calendar built from them, creative drafted per platform and reviewed before anything is scheduled.",
    try: [
      "Follow the week from listening to a reviewed calendar.",
      "Pick a theme and see the posts, formats and platforms it produces.",
      "Approve or send back a draft and watch the schedule update.",
    ],
  },
  cro: {
    id: "cro",
    eyebrow: "See the work",
    title: ["An experiment,", "run properly."],
    lead: "A landing-page experiment from hypothesis to decision: the change, the sample size worked out before launch, traffic split, guardrail metrics and a decision rule that does not stop early on noise.",
    try: [
      "Switch between the control and the variant on a working page.",
      "Change the minimum effect you care about and see the sample size and duration move.",
      "Run the experiment to its planned end and read the decision with its interval.",
    ],
  },
  leadengine: {
    id: "leadengine",
    eyebrow: "See the work",
    title: ["Capture, qualify,", "follow up. In minutes."],
    lead: "Marketing automation for inbound leads: capture with consent, enrichment, a scoring model you can read, routing to the right person and a follow-up sequence that stops the moment someone replies.",
    try: [
      "Submit a lead and watch it scored, routed and followed up.",
      "Adjust the scoring weights and see who becomes sales-ready.",
      "Reply as the lead and see every automated step stand down.",
    ],
  },
  localseo: {
    id: "localseo",
    eyebrow: "See the work",
    title: ["Visibility, mapped", "location by location."],
    lead: "Local search for a multi-location business: a visibility grid around each location, listing consistency across directories, review signals and the technical fixes that lift the locations falling behind.",
    try: [
      "Pick a location and a search term to see its visibility grid.",
      "Audit listing consistency and fix the mismatched entries.",
      "Apply the location-page fixes and compare the grid before and after in the example model.",
    ],
  },
  customai: {
    id: "customai",
    eyebrow: "See the work",
    title: ["A model in production,", "measured before it ships."],
    lead: "A custom AI feature end to end: retrieval over your own documents, a model call with tool use, structured output, an evaluation suite that gates the release, and monitoring for cost, latency and drift.",
    try: [
      "Ask a question and follow it through retrieval, the model and the tool call.",
      "Change the retrieval settings and watch the evaluation scores respond.",
      "Open monitoring to see cost, latency and the cases the evaluation flagged.",
    ],
  },
};

/** Service page → demonstrations, in page order. Pages without an entry keep their current layout. */
export const SERVICE_DEMO: Partial<Record<string, DemoId[]>> = {
  "backend-development": ["backend"],
  "frontend-development": ["frontend"],
  "ai-agent-development": ["agents"],
  "workflow-automation": ["workflow"],
  seo: ["seo", "aeo"],
  "ai-automation": ["integrations"],
  "web-app-development": ["fullstack", "cloud"],
  "marketing-analytics": ["analytics"],
  "web-design": ["design"],
  branding: ["brand"],
  "paid-media": ["paid"],
  "email-marketing": ["lifecycle"],
  "social-media": ["social"],
  "content-marketing": ["social"],
  cro: ["cro"],
  "marketing-automation": ["leadengine"],
  "local-seo": ["localseo"],
  "custom-ai-development": ["customai"],
};
