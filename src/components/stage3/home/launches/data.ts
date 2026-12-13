/* Own products, as launches. Copied from src/content/work/products.ts
   (approved for publication 2026-12-12) so the client bundle stays small.
   Statuses are stated exactly as verified; none of these is offered publicly. */

export type Launch = {
  slug: string;
  title: string;
  status: string;
  archetype: string;
  stack: string;
  signals: string[];
  shots: { src: string; alt: string }[];
  /** Product-world colour: each product keeps its own palette. */
  tone: string;
};

export const LAUNCH_DETAIL: Launch[] = [
  {
    slug: "signpro",
    title: "SignPro",
    status: "In development · pre-launch",
    archetype: "An agreement execution platform: a PDF read into structure, signed in a public execution room and kept as an executed record with a full audit trail.",
    stack: "Next.js 16 · PostgreSQL with row-level security · developer API · MCP server",
    signals: ["Lifecycle run end to end on synthetic data", "Row-level security on every user request", "Idempotent API with scoped keys", "Signed webhooks with an address guard"],
    shots: [
      { src: "/work/signpro/signpro-agreement-intelligence-desktop.webp", alt: "SignPro agreement intelligence: a summary, needs-attention risks and obligations beside the document, on synthetic data" },
      { src: "/work/signpro/signpro-execution-room-desktop.webp", alt: "SignPro execution room with a plain-language summary and a typed signature, on synthetic data" },
    ],
    tone: "#c9b48a",
  },
  {
    slug: "agntei",
    title: "AGNTEI",
    status: "In development · used internally",
    archetype: "A local-first command center for an AI agent workforce: agents in an org chart, missions as dependency graphs, approval gates a person controls.",
    stack: "Electron desktop app · React · local engine on SQLite · provider CLIs in sandboxes",
    signals: ["Ran locally on a fresh database", "Human approval gate on every mission", "Safety matrix per provider", "Sandboxed runs in isolated worktrees"],
    shots: [
      { src: "/work/agntei/agntei-workforce-floor-desktop.webp", alt: "AGNTEI workforce floor: departments and agents with their status, on a fresh local database" },
      { src: "/work/agntei/agntei-mission-cockpit-desktop.webp", alt: "AGNTEI mission cockpit: a mission broken into dependent tasks waiting at an approval gate" },
    ],
    tone: "#e0b75a",
  },
  {
    slug: "biluxr",
    title: "Biluxr",
    status: "In development · pre-launch",
    archetype: "A private membership concierge platform: a brand site, a member app, a staff command app, and AI that a person reviews before anything is applied.",
    stack: "Brand site · application funnel · member app · staff command app · human-reviewed AI",
    signals: ["166 unit tests passing locally", "AI applies nothing without review", "Agent API off by default and audited", "Demo mode refused in production"],
    shots: [
      { src: "/work/biluxr/biluxr-home-desktop.webp", alt: "Biluxr brand site home, black and white" },
      { src: "/work/biluxr/biluxr-command-request-ai-desktop.webp", alt: "Biluxr staff command app: a member request with options presented and an AI reading awaiting review" },
    ],
    tone: "#d8d6cf",
  },
  {
    slug: "reivesti",
    title: "Reivesti",
    status: "In development",
    archetype: "A real-estate investment platform: a rentals marketplace with listings drawn from recorded dimensions, and a workspace for deals and portfolios.",
    stack: "Next.js App Router on Vite · Cloudflare Worker · Supabase with row-level security · MapLibre",
    signals: ["Marketplace run locally on sample listings", "Listings drawn from recorded dimensions", "Row-level security behind the manager portal", "Notification outbox off by default"],
    shots: [
      { src: "/work/reivesti/reivesti-rentals-listing-desktop.webp", alt: "Reivesti rental listing drawn from recorded dimensions: a front elevation, a floor plan and a site diagram, sample data" },
      { src: "/work/reivesti/reivesti-platform-home-desktop.webp", alt: "Reivesti platform home" },
    ],
    tone: "#b9c7a5",
  },
];
