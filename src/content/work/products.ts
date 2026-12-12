import type { WorkEvidence, WorkItem, WorkShot } from "../work";

/**
 * The founder's own products and internal systems, approved for publication
 * on 2026-12-12 (private studio review). Every capability below was verified
 * from the source or from a local run on synthetic data; anything that was
 * only read in the source says so in its `basis`. Nothing here was built for
 * a client and no entry implies one.
 *
 * Captures: sanitized in the studio, then redacted again where the founder's
 * decisions asked for it (see docs/phase-x/PORTFOLIO.md). Desktop captures are
 * 1600×1000, phone captures 1170×1992, both WebP with a smaller `-sm`
 * rendition. Originals stay outside the repository.
 */

const REVIEWED = { by: "Founder review in the private studio, then a redaction pass", date: "2026-12-12" };
const RELEASE = { approved: true, by: "Founder", date: "2026-12-12" };

function shot(slug: string, name: string, alt: string, caption: string, redacted?: string): WorkShot {
  return {
    src: `/work/${slug}/${name}.webp`,
    srcSm: `/work/${slug}/${name}-sm.webp`,
    form: name.endsWith("-mobile") ? "mobile" : "desktop",
    alt,
    caption,
    synthetic: true,
    redactionReviewed: REVIEWED,
    ...(redacted ? { redacted } : {}),
  };
}

const VERIFIED: WorkEvidence = {
  claim: "Every capability on this page",
  support:
    "Checked in December 2026 against the source and against local runs on synthetic data. Each capability says how it was checked; anything only read in the source was not run.",
};

/* ------------------------------------------------------------------ SignPro */

const SP = "signpro";
const signpro: WorkItem = {
  slug: SP,
  kind: "product",
  published: true,
  proprietary: true,
  release: RELEASE,
  stage: "in_development",
  title: "SignPro",
  archetype: "An agreement execution platform, built and owned by us",
  engagement: "Next.js 16 app · PostgreSQL with row-level security · developer API · MCP server",
  disciplines: ["Engineering", "AI", "Security", "Product design"],
  duration: "In development · pre-launch",
  summary:
    "An agreement execution platform: a PDF is read into structure, prepared, signed in a public execution room and kept as an executed record with a full audit trail. A developer API with scoped keys, idempotency, signed webhooks and an MCP server sits beside it. Pre-launch.",
  metaDescription:
    "SignPro, our own agreement platform in development: structured extraction, a signing room, an executed record with an audit trail and a developer API.",
  challenge:
    "An agreement tends to be scattered: a file in an inbox, a signature somewhere else, renewal dates in a spreadsheet. SignPro keeps the whole life of one agreement in one record, from the first reading of the document to the signed artifact, its obligations and every event that touched it. It is our own product and it has not launched.",
  approach: [],
  system: [],
  signals: [
    "Lifecycle run end to end on synthetic data",
    "Row-level security on every user request",
    "Idempotent API with scoped keys",
    "Signed webhooks with an address guard",
  ],
  evidence: [VERIFIED],
  visual: "product",
  accent: "brand",
  services: ["web-app-development", "backend-development", "custom-ai-development", "frontend-development"],
  capabilities: [
    {
      name: "The agreement lifecycle",
      detail:
        "Upload a PDF, read it into structure, add parties, prepare, send, sign or decline in a public execution room, and finish with an executed artifact that carries SHA-256 digests of the source and the signed file, filed in the vault.",
      basis: "Run end to end on synthetic data through the product’s own domain operations; an end-to-end journey test covers it",
    },
    {
      name: "Agreement intelligence",
      detail:
        "A summary, needs-attention risks such as automatic renewal and carve-outs from the liability cap, and obligations with dates and section citations.",
      basis: "Run locally with the built-in deterministic provider; the Anthropic provider is in the source but was not configured",
    },
    {
      name: "The execution room",
      detail:
        "A token link opens the document, a plain-language summary and a typed or drawn signature. The signer confirms who they are before the signature is applied, can decline instead, and the link expires. On a phone the summary becomes a bottom sheet.",
      basis: "Run locally",
    },
    {
      name: "An audit trail",
      detail:
        "Every event on an agreement with its actor and time: created, uploaded, read and structured, party added, prepared, signed. An audit endpoint serves the same trail, with API calls labelled by user and key name.",
      basis: "Run locally",
    },
    {
      name: "Isolation in the database",
      detail:
        "PostgreSQL with row-level security: 125 tables and 473 policies from 77 migration files. Every user request runs under a least-privilege role; system work runs under a separate one.",
      basis: "Migrations applied to a local database and counted",
    },
    {
      name: "Its own accounts",
      detail: "scrypt password hashing, opaque session tokens stored as HMACs, and optional Google and Microsoft sign-in with PKCE.",
      basis: "Read in the source; Google and Microsoft sign-in were not configured",
    },
    {
      name: "A developer platform",
      detail:
        "A versioned REST API of 24 route files, keys scoped to ten permissions with separate test and live environments and expiry, idempotency keys, structured errors that carry a request ID, a request log with latency, an event stream, rate limiting and an MCP server.",
      basis: "Test mode exercised with eleven sandbox calls; replaying a request with the same idempotency key returned the original resource",
    },
    {
      name: "Signed webhooks",
      detail: "Deliveries are signed with HMAC-SHA256, retried eight times with back-off, and refused when they point at private or loopback addresses.",
      basis: "Read in the source; no delivery was attempted",
    },
    {
      name: "The workspace around it",
      detail:
        "Templates with roles, variables and versions; workflows with triggers, steps and run history; an inbox grouped by state; a vault with renewal and notice deadlines; a marketplace of agreement blueprints; a public status page.",
      basis: "Run locally on seeded data",
    },
    {
      name: "Tests",
      detail: "171 unit and integration test files and 51 Playwright end-to-end specs.",
      basis: "Counted in the source",
    },
  ],
  architecture: {
    title: "How an agreement moves through SignPro",
    flow: ["Upload", "Read and structure", "Parties", "Prepare", "Send", "Execution room", "Sign or decline", "Executed record", "Vault"],
    layers: [
      { name: "People", items: ["Workspace user", "Signer, by token link", "Developer, by scoped key"] },
      { name: "Application", items: ["Next.js 16 App Router with server actions", "Domain operations: agreements, intelligence, execution, communications"] },
      { name: "Platform", items: ["/api/v1 with scoped keys", "Idempotency keys and a request log", "Event stream and signed webhooks", "MCP server"] },
      { name: "Workers", items: ["Communications", "Webhooks", "Workflows", "Integrations", "Status monitor"] },
      { name: "Data", items: ["PostgreSQL with row-level security", "Least-privilege role for user requests, a separate role for system work"] },
    ],
    facts: ["77 migration files → 125 tables, 473 policies", "171 unit and integration test files", "51 Playwright end-to-end specs"],
  },
  status: {
    line: "In development, pre-launch. No live deployment was verified, so nothing here describes it as live.",
    notVerified: [
      "Extraction ran on the built-in deterministic provider; the Anthropic path was not exercised.",
      "Billing, agreement payments, email delivery, Google and Microsoft sign-in and third-party connectors were not configured or exercised.",
      "Only the API’s test mode was exercised, and no webhook delivery was attempted.",
      "Forms, contacts, settings and billing screens were not captured.",
    ],
    disclosure:
      "Every capture comes from a local run on synthetic data: fictional companies and people on reserved example domains, a sample contract between fictional parties, and a test-mode sandbox in which nothing is sent.",
    redactions: [
      "Street addresses printed in the sample contract are covered with grey bars.",
      "The analytics screen is not published: its figures carry no on-screen synthetic label.",
    ],
  },
  shots: [
    shot(SP, "signpro-home-desktop", "SignPro command home: an ask-anything composer, a list of agreements that need attention and a recent-activity column.", "Command home: a composer, the needs-attention queue and recent activity."),
    shot(SP, "signpro-home-mobile", "SignPro command home on a phone, with the composer and the first items that need attention.", "The command home on a phone."),
    shot(SP, "signpro-agreement-intelligence-desktop", "An agreement page with the contract open on the left and, on the right, an extracted summary and needs-attention risks such as automatic renewal.", "The document beside its extracted summary and flagged risks.", "Street addresses in the sample contract are covered."),
    shot(SP, "signpro-agreement-mobile", "An executed amendment on a phone, showing its next obligation, a notice of non-renewal with a date and a section citation.", "An obligation with its date and section citation, on a phone."),
    shot(SP, "signpro-execution-room-desktop", "The signer’s execution room: the contract, a plain-language summary of what it says, and a typed signature ready for review.", "The execution room: document, summary and a typed signature.", "Street addresses in the sample contract are covered."),
    shot(SP, "signpro-execution-room-mobile", "The execution room on a phone, with the summary in a bottom sheet and a Review and sign button.", "The execution room on a phone, summary as a bottom sheet."),
    shot(SP, "signpro-execution-room-review-desktop", "The confirmation step: the signer ticks a statement confirming who they are before the Apply my signature button is enabled.", "Identity is confirmed before the signature is applied.", "Street addresses in the sample contract are covered."),
    shot(SP, "signpro-execution-room-review-mobile", "The signing confirmation step on a phone, with Apply my signature disabled until the statement is confirmed.", "The confirmation step on a phone."),
    shot(SP, "signpro-agreement-obligations-desktop", "An executed agreement with its source and artifact digests, what it requires, and a dated obligations timeline.", "The executed record: digests, requirements and obligations.", "Street addresses in the sample contract are covered."),
    shot(SP, "signpro-audit-trail-desktop", "The activity panel of an executed agreement listing each event, created, uploaded, read and structured, party added, prepared and signed, with actor and time.", "Every event on the agreement, with its actor and time.", "Street addresses in the sample contract are covered."),
    shot(SP, "signpro-vault-desktop", "The vault of executed agreements with suggested searches and a list of upcoming notice deadlines and expiries.", "The vault, with upcoming notice deadlines."),
    shot(SP, "signpro-dev-key-scopes-desktop", "The new API key form in test mode, with the first of ten selectable scopes and a notice that the production API is not enabled.", "Scoped keys, in test mode."),
    shot(SP, "signpro-dev-requests-desktop", "The developer request log listing each sandbox API call with status, method, path, latency, masked key and request ID, including one deliberate 404.", "The request log for the sandbox calls."),
    shot(SP, "signpro-dev-webhooks-desktop", "The webhook endpoints page with one example endpoint and the delivery rules: signed, at least once, eight retries and public addresses only.", "Webhook endpoints and their delivery rules."),
  ],
  showcase: {
    type: "lifecycle",
    title: "The executed record",
    intro:
      "The life of one agreement, from the first reading to a sealed, auditable record, and out through the developer API. Step through it; each stage shows the screen that handles it.",
    steps: [
      { station: "Command", title: "Everything that needs a person, first", caption: "The command home opens on an ask-anything composer, a needs-attention queue and recent activity.", shot: "signpro-home-desktop", mobile: "signpro-home-mobile" },
      { station: "Read", title: "Read and structured", caption: "Beside the document: a summary, needs-attention risks such as automatic renewal and liability-cap carve-outs, and obligations with dates and section citations. Captured with the deterministic provider.", shot: "signpro-agreement-intelligence-desktop", mobile: "signpro-agreement-mobile" },
      { station: "Sign", title: "The execution room", caption: "A token link opens the document, a plain-language summary and a typed or drawn signature, with a decline path and link expiry. On a phone the summary becomes a bottom sheet.", shot: "signpro-execution-room-desktop", mobile: "signpro-execution-room-mobile" },
      { station: "Confirm", title: "Identity before signature", caption: "The signer confirms who they are before “Apply my signature” is enabled.", shot: "signpro-execution-room-review-desktop", mobile: "signpro-execution-room-review-mobile" },
      { station: "Executed", title: "A record that proves itself", caption: "The executed artifact carries SHA-256 digests of the source and the signed file, the requirements and a dated obligations timeline.", shot: "signpro-agreement-obligations-desktop" },
      { station: "Audit", title: "Every event, with its actor", caption: "Created, uploaded, read and structured, party added, prepared, signed. The audit endpoint of the API serves the same trail.", shot: "signpro-audit-trail-desktop" },
      { station: "Vault", title: "The vault", caption: "Executed agreements with search, and the renewal and notice deadlines coming up.", shot: "signpro-vault-desktop" },
      { station: "Keys", title: "Scoped keys", caption: "API keys choose from ten scopes and a test or live environment, with expiry. Only test mode was exercised.", shot: "signpro-dev-key-scopes-desktop" },
      { station: "Requests", title: "Every call accounted for", caption: "The request log lists method, path, status, latency and request ID; errors are structured and carry the request ID.", shot: "signpro-dev-requests-desktop" },
      { station: "Webhooks", title: "Signed webhooks", caption: "Deliveries are signed with HMAC-SHA256, retried eight times with back-off and refused for private or loopback hosts. No delivery was attempted in the run.", shot: "signpro-dev-webhooks-desktop" },
    ],
  },
};

/* ------------------------------------------------------------------- AGNTEI */

const AG = "agntei";
const agntei: WorkItem = {
  slug: AG,
  kind: "product",
  published: true,
  proprietary: true,
  release: RELEASE,
  stage: "in_development",
  title: "AGNTEI",
  archetype: "A local-first command center for a multi-provider AI agent workforce",
  engagement: "Electron desktop app · React interface · local engine on SQLite · provider CLIs in sandboxes",
  disciplines: ["AI agents", "Engineering", "Automation", "Product design"],
  duration: "In development · used internally",
  summary:
    "An operating system for an AI workforce: agents organised into companies, departments and teams, missions broken into dependent tasks, and human approval gates before anything consequential happens. Built and used internally; not offered publicly yet.",
  metaDescription:
    "AGNTEI, our own command center for an AI agent workforce: an org chart of agents, missions as dependency graphs and human approval gates, run locally.",
  challenge:
    "Coding agents from different providers are capable on their own and hard to run together: who owns which task, what each one may touch, and who approves the result. AGNTEI treats them as a workforce. Agents hold seats in an org chart, take work through requests and missions, run in sandboxes and isolated git worktrees, and stop at approval gates a person controls. In the captured run no AI provider was configured, so what you see is the workspace, not agent output.",
  approach: [],
  system: [],
  signals: ["Ran locally on a fresh database", "Human approval gate on every mission", "Safety matrix per provider", "Sandboxed runs in isolated worktrees"],
  evidence: [VERIFIED],
  visual: "operations",
  accent: "gold",
  services: ["ai-agent-development", "ai-automation", "web-app-development", "backend-development"],
  capabilities: [
    {
      name: "A workforce model",
      detail: "Companies, departments, teams, positions and seats with reporting lines and heads of department, shown as a workforce floor, an org chart and teams.",
      basis: "Run locally on a fresh database",
    },
    {
      name: "Agents from role templates",
      detail:
        "Chief of Staff, Engineer, Designer, Researcher, Project Lead and QA & Security, each with explicit can and cannot lists, a permission level, capacity and versioned configuration.",
      basis: "Run locally",
    },
    {
      name: "Requests that route themselves",
      detail:
        "A request goes to a named agent or to a department head, becomes a task and is tracked by stage. It is refused when the department has no owner or the agent has no model profile.",
      basis: "Observed in a local run",
    },
    {
      name: "Missions as dependency graphs",
      detail:
        "Missions hold tasks with dependencies and owned paths, run in isolated git worktrees and wait for human approval. Each task shows where it stands: agent, execution, deliverable, checks, approval.",
      basis: "Run locally; tasks stayed queued because no provider was configured",
    },
    {
      name: "Authority and safety",
      detail:
        "A safety matrix per provider (Claude Code, Codex, Grok Build) decides whether agents may install dependencies, use the network, commit, push or deploy. A host governor pauses new work while the machine is under pressure.",
      basis: "Run locally; the governor’s pause was recorded in the mission timeline",
    },
    {
      name: "Monitoring",
      detail:
        "An operations room for runtime, workers, scheduler, queues and connectors; workforce intelligence for sessions, tokens, cost and capacity; and a world view of every agent with its live state.",
      basis: "Run locally; no sessions were executed, so the panels read zero",
    },
    {
      name: "One catalogue of tools",
      detail:
        "130 services grouped by category with each one’s sign-in method. Local MCP servers run in a sandbox behind a loopback bridge, and credentials stay in the operating system’s keychain or the provider’s own CLI.",
      basis: "Run locally; no service was connected",
    },
    {
      name: "Scale",
      detail: "A SQLite schema of 376 tables created on first start, about 485,000 lines of TypeScript and about 756 test files.",
      basis: "Counted in a fresh database and in the source",
    },
  ],
  architecture: {
    title: "Local-first: one machine, many providers",
    flow: ["Request", "Routed to an agent or department head", "Mission of dependent tasks", "Sandboxed run in its own worktree", "Checks", "Human approval"],
    layers: [
      { name: "Desktop shell", items: ["Electron, hosting the engine and a browser host"] },
      { name: "Interface", items: ["React and Vite", "three.js world view", "MapLibre", "xterm terminals"] },
      { name: "Server", items: ["HTTP and WebSocket API on 127.0.0.1", "Token authentication"] },
      { name: "Engine", items: ["Org model, requests, missions", "Orchestration and authority", "node:sqlite store"] },
      { name: "Runners", items: ["Claude Code", "Codex", "Grok Build", "Official provider CLIs in sandboxes and isolated git worktrees"] },
    ],
    rules: {
      title: "What holds it back",
      items: [
        "A safety matrix per provider: dependencies, network, commits, push, deploy",
        "A host governor that pauses new runs under pressure",
        "Credentials kept in the keychain or the provider’s CLI",
        "MCP servers sandboxed behind a loopback bridge",
      ],
    },
    facts: ["About 1,300 API routes", "376 SQLite tables", "130 catalogued services", "About 756 test files"],
  },
  status: {
    line: "In development and used internally on one machine. Not offered publicly.",
    notVerified: [
      "No AI provider was configured in the captured run, so no agent run, plan, chat or War Room turn was executed; tasks stayed queued or paused.",
      "The 3D headquarters view fell back to its classic 2D mode under software rendering.",
      "Business workflows built on the engine were not exercised, and no remote service was contacted.",
    ],
    disclosure: "Captured from a local run on a fresh database. Every company, agent and project on screen is fictional.",
    redactions: ["One operations screen is not published because of a label it carried."],
  },
  shots: [
    shot(AG, "agntei-workforce-orgchart-desktop", "The AGNTEI org chart: a founder seat at the top, a vacant group CEO seat, and fictional companies below, each with a CEO seat that is vacant or held by an agent.", "The org chart, from group to companies to seats."),
    shot(AG, "agntei-workforce-teams-mobile", "The teams view on a phone, with one team, its lead and its members and their state.", "Teams on a phone."),
    shot(AG, "agntei-mission-cockpit-desktop", "The mission cockpit for an accessibility fix: three tasks in two waves, each paused, a timeline recording a governor pause, and the selected task’s status chain.", "A mission in two waves, paused by the governor."),
    shot(AG, "agntei-mission-cockpit-mobile", "The mission cockpit on a phone, with the plan’s task cards and their stage.", "The mission cockpit on a phone."),
    shot(AG, "agntei-review-center-desktop", "The Review Center with an empty approvals inbox and a safety matrix showing, for each provider, whether installing dependencies, network access, commits, push and deploy are enforced.", "The Review Center and its safety matrix."),
    shot(AG, "agntei-connections-mcp-desktop", "The tools and MCP catalogue: 130 services in categories, with cards for services and their sign-in method.", "A catalogue of 130 services with their sign-in method."),
    shot(AG, "agntei-workforce-intelligence-desktop", "Workforce intelligence with zeroed panels for agents, sessions, tokens and cost, because no provider was configured.", "Workforce intelligence, reading zero in the run."),
    shot(AG, "agntei-work-overview-mobile", "The work overview on a phone: a pipeline from proposed to done with eight tasks queued.", "The work pipeline on a phone."),
    shot(AG, "agntei-world-desktop", "The world view in classic 2D mode, placing eight agents with their role and live state.", "Every agent placed with its live state."),
    shot(AG, "agntei-world-mobile", "The world view on a phone, with the notice that the classic view is shown under software rendering.", "The world view on a phone."),
    shot(AG, "agntei-workforce-floor-desktop", "The workforce floor: eight agents across seven departments on a 24-hour timeline, with one agent’s detail panel.", "Eight agents across seven departments on one timeline."),
  ],
  showcase: {
    type: "chapters",
    title: "The control room",
    intro: "Seven chapters through the workspace, desktop and phone side by side. Slide through them, or use the arrow keys.",
    chapters: [
      { title: "A workforce with an org chart", caption: "Agents sit in companies, departments, teams and seats with reporting lines. Each comes from a role template with explicit can and cannot lists.", shot: "agntei-workforce-orgchart-desktop", mobile: "agntei-workforce-teams-mobile" },
      { title: "The floor", caption: "Eight agents across seven departments on a 24-hour timeline, each with what it is working on and what comes next.", shot: "agntei-workforce-floor-desktop" },
      { title: "Missions as dependency graphs", caption: "A mission holds tasks with dependencies and owned paths, run in isolated git worktrees and gated by human approval. Here the governor has paused new runs.", shot: "agntei-mission-cockpit-desktop", mobile: "agntei-mission-cockpit-mobile" },
      { title: "Authority per provider", caption: "An approvals inbox beside a safety matrix that decides, per provider, whether agents may install dependencies, use the network, commit, push or deploy.", shot: "agntei-review-center-desktop" },
      { title: "One catalogue of tools", caption: "130 services grouped by category with each one’s sign-in method; local MCP servers run in a sandbox behind a loopback bridge.", shot: "agntei-connections-mcp-desktop" },
      { title: "Watching the workforce", caption: "Sessions, tokens, cost and capacity per provider, with the work pipeline beside it. The captured run executed no sessions.", shot: "agntei-workforce-intelligence-desktop", mobile: "agntei-work-overview-mobile" },
      { title: "A world view", caption: "Every agent placed with its live state, in the classic 2D mode used under software rendering.", shot: "agntei-world-desktop", mobile: "agntei-world-mobile" },
    ],
  },
};

/* ------------------------------------------------------------------- Biluxr */

const BX = "biluxr";
const biluxr: WorkItem = {
  slug: BX,
  kind: "product",
  published: true,
  proprietary: true,
  release: RELEASE,
  stage: "in_development",
  title: "Biluxr",
  archetype: "A private membership concierge platform",
  engagement: "Brand site · application funnel · member app · staff command app · human-reviewed AI",
  disciplines: ["Brand", "Web", "Engineering", "AI"],
  duration: "In development · pre-launch",
  summary:
    "A private membership concierge platform: a brand site, an application flow, a member app for requests and journeys, and a staff command app, with AI assistance that a person reviews before anything is applied. Pre-launch.",
  metaDescription:
    "Biluxr, our own membership concierge platform in development: a brand site, a member app, a staff command app and AI that a person reviews before use.",
  challenge:
    "A concierge relationship depends on remembering what a member has said and on a person standing behind every arrangement. Biluxr is built around that. One request moves from the member’s phone to a concierge’s desk and back as options to accept or decline, and the AI only reads and suggests: nothing it proposes is applied until a person ticks it in.",
  approach: [],
  system: [],
  signals: ["166 unit tests passing locally", "AI applies nothing without review", "Agent API off by default and audited", "Demo mode refused in production"],
  evidence: [VERIFIED],
  visual: "identity",
  accent: "violet",
  services: ["web-app-development", "branding", "web-design", "ai-agent-development"],
  capabilities: [
    {
      name: "The brand site",
      detail: "Home, membership, concierge, travel, experiences, private, partners, contact, legal and verification pages.",
      basis: "Run locally in demo mode",
    },
    {
      name: "Membership by application",
      detail: "An application form, invitation codes and staff review of every application in the command app.",
      basis: "Run locally in demo mode",
    },
    {
      name: "The member app",
      detail:
        "A free-text “What can we arrange” composer, requests with options to accept or decline, journeys as trip timelines with a route map, access, a membership card and a profile.",
      basis: "Run locally on demo data",
    },
    {
      name: "The staff command app",
      detail:
        "A request queue with first-response timers and an owner; a request workspace with the brief, options, plan steps and status, owner and priority controls; member, application and provider views.",
      basis: "Run locally on demo data",
    },
    {
      name: "AI a person reviews",
      detail:
        "Biluxr AI reads a member’s brief into intent, clarifying questions and a summary as schema-validated structured output through the Anthropic SDK. Every reading waits for review, only the fields a person ticks are applied, and a monthly spend cap is held in the database.",
      basis: "Read in the source; the capture shows the labelled demo heuristic that stands in when no key is present",
    },
    {
      name: "An agent API, off by default",
      detail: "A bearer-token tool API that is switched off unless enabled, audits every call, and whose proposals change nothing without human approval.",
      basis: "Read in the source",
    },
    {
      name: "Payments in test mode",
      detail: "Stripe hosted checkout with a signed webhook; a live key is refused unless it is authorised in the database.",
      basis: "Read in the source; not exercised",
    },
    {
      name: "Data and security",
      detail:
        "18 Supabase migrations with row-level security, security-definer functions for member actions, lifecycle transitions enforced in both TypeScript and SQL, and a strict Content Security Policy.",
      basis: "Read in the source",
    },
    {
      name: "Tests",
      detail: "24 unit test files with 166 tests, all passing. Database and browser suites exist as well.",
      basis: "Unit suite run locally; the database and browser suites were not run",
    },
  ],
  architecture: {
    title: "Where the AI sits, and what stops it",
    flow: ["Member brief", "Biluxr AI reading", "Concierge review", "Options", "Member decides"],
    flowNote: "Anthropic SDK with schema-validated output, under a monthly spend cap held in the database. In demo mode a labelled heuristic stands in.",
    layers: [
      { name: "Surfaces", items: ["Brand site", "Member app", "Staff command app"] },
      { name: "Application", items: ["One Next.js 16 app with React 19 and server actions"] },
      { name: "Data", items: ["A repository contract with two implementations: Supabase and an in-memory demo store", "Supabase Postgres with row-level security and magic-link sign-in"] },
      { name: "Services", items: ["Anthropic SDK", "Stripe in test mode"] },
    ],
    rules: {
      title: "Guards",
      items: [
        "Agent API off by default; every call audited",
        "Lifecycle transitions enforced in TypeScript and SQL",
        "Row-level security and security-definer functions",
        "Demo mode refused in production",
        "Live payment keys refused without database authorisation",
      ],
    },
    facts: ["18 migrations", "24 test files, 166 tests"],
  },
  status: {
    line: "In development, pre-launch. No live deployment was found.",
    notVerified: [
      "Every screen runs in demo mode on fictional people and bookings, with a demo banner on each page.",
      "The AI reading shown comes from the demo heuristic, not from Claude; no key was present.",
      "No supplier or partner integration is live, email sending is not wired, and payments are test-mode code only.",
      "The database and browser test suites were not run for this page.",
    ],
    disclosure: "Captured from a local run in demo mode: fictional members, staff, venues and bookings held in memory, with a demo banner on every page.",
    redactions: ["Navigation labels for staff screens that stay private are covered in the two staff captures."],
  },
  shots: [
    shot(BX, "biluxr-home-desktop", "The Biluxr home page in black and white: the headline One relationship. Wherever life moves., a request-an-invitation button and world clocks along the foot.", "The brand site opens on the relationship."),
    shot(BX, "biluxr-home-mobile", "The Biluxr home page on a phone, with the headline and the invitation button.", "The home page on a phone."),
    shot(BX, "biluxr-membership-desktop", "The membership page: Fewer members. More attention., over a dim bedroom photograph.", "Membership: fewer members, more attention."),
    shot(BX, "biluxr-membership-mobile", "The membership page on a phone.", "Membership on a phone."),
    shot(BX, "biluxr-apply-desktop", "The application page: an intro on the left and, on the right, an empty form for contact details, how to be reached and what the membership would be used for.", "The application form."),
    shot(BX, "biluxr-apply-mobile", "The application page on a phone, with the three steps of the process.", "The application on a phone."),
    shot(BX, "biluxr-member-journey-desktop", "A member’s journey: a chalet photograph, a route map from Miami to Aspen and the trip dates.", "A journey with its route map."),
    shot(BX, "biluxr-member-journey-mobile", "The journey page on a phone, with the photograph and the route map.", "A journey on a phone."),
    shot(BX, "biluxr-member-home-mobile", "The member home on a phone: a greeting and a composer asking What can we arrange.", "The member asks, in their own words."),
    shot(BX, "biluxr-command-queue-desktop", "The staff request queue: five requests with member, status, first-response timer, owner and last update.", "The staff request queue.", "Labels for private staff screens are covered in the sidebar."),
    shot(BX, "biluxr-command-request-ai-desktop", "The staff request workspace: the member’s brief, two presented options, a plan, controls for status, owner and priority, and a Biluxr AI reading marked Awaiting review.", "A request with the AI reading awaiting review.", "Labels for private staff screens are covered in the sidebar."),
    shot(BX, "biluxr-member-request-mobile", "The member’s view of a dinner request on a phone, with the first of two options to choose or decline.", "Options to accept or decline, on a phone."),
  ],
  showcase: {
    type: "reel",
    title: "One relationship, two sides",
    intro: "First the brand, frame by frame. Then one request followed across both sides: the member on a phone, the concierge in Command.",
    reel: [
      { label: "Brand", title: "One relationship. Wherever life moves.", caption: "The public site opens on the brand.", shot: "biluxr-home-desktop", mobile: "biluxr-home-mobile" },
      { label: "Membership", title: "Fewer members. More attention.", caption: "The site continues through membership, concierge, travel and experiences.", shot: "biluxr-membership-desktop", mobile: "biluxr-membership-mobile" },
      { label: "Application", title: "By application", caption: "An application with invitation codes, reviewed by staff in Command.", shot: "biluxr-apply-desktop", mobile: "biluxr-apply-mobile" },
      { label: "Journey", title: "The journey", caption: "Trips appear in the member app as timelines with a route map.", shot: "biluxr-member-journey-desktop", mobile: "biluxr-member-journey-mobile" },
    ],
    duetTitle: "One request, two sides",
    duet: [
      { side: "member", title: "The member asks", caption: "A free-text “What can we arrange” composer on the member home.", shot: "biluxr-member-home-mobile" },
      { side: "staff", title: "The request is queued", caption: "Staff see the request in a queue with a first-response timer and an owner.", shot: "biluxr-command-queue-desktop" },
      { side: "staff", title: "A reading, awaiting review", caption: "Biluxr AI reads the brief into intent, questions and a summary. Nothing applies until a person ticks it in.", shot: "biluxr-command-request-ai-desktop" },
      { side: "member", title: "Options to accept or decline", caption: "The member sees the concierge’s options and answers each one.", shot: "biluxr-member-request-mobile" },
    ],
  },
};

/* ----------------------------------------------------------------- Reivesti */

const RV = "reivesti";
const reivesti: WorkItem = {
  slug: RV,
  kind: "product",
  published: true,
  proprietary: true,
  release: RELEASE,
  stage: "in_development",
  title: "Reivesti",
  archetype: "A real-estate investment platform with a rentals marketplace",
  engagement: "Next.js App Router on Vite · Cloudflare Worker · Supabase with row-level security · MapLibre maps",
  disciplines: ["Product", "Web", "Engineering", "Design"],
  duration: "In development",
  summary:
    "A real-estate investment platform: a rentals marketplace with search, a map and listings drawn from recorded dimensions, and an authenticated workspace for deals, portfolios and rental operations. In development.",
  metaDescription:
    "Reivesti, our own real-estate platform in development: a rentals marketplace with listings drawn from recorded dimensions and a workspace for deals.",
  challenge:
    "A rental listing is only as useful as the record behind it. Reivesti’s marketplace lists homes from the system their managers use and draws each one from its recorded dimensions: a front elevation, a schematic floor plan and a site diagram. Behind it sits a workspace for the people who buy, hold and operate property.",
  approach: [],
  system: [],
  signals: ["Marketplace run locally on sample listings", "Listings drawn from recorded dimensions", "Row-level security behind the manager portal", "Notification outbox off by default"],
  evidence: [VERIFIED],
  visual: "product",
  accent: "cyan",
  services: ["web-app-development", "frontend-development", "web-design"],
  capabilities: [
    {
      name: "Search that keeps its state",
      detail: "Filters for beds, baths, price, pets, parking, amenities, lease length and move-in date, kept in the URL, and a MapLibre map with clustered price pins.",
      basis: "Run locally on built-in sample listings",
    },
    {
      name: "Listings drawn from dimensions",
      detail: "Each listing shows a front elevation, a schematic floor plan and a site diagram generated from recorded dimensions, with viewing-request and application flows.",
      basis: "Run locally; sample homes refuse real requests by design",
    },
    {
      name: "A manager portal",
      detail:
        "Portfolio, listings, units, photographs with file-type checks on upload, publication gating, an inbox, viewings, application review and operations metrics, behind row-level security.",
      basis: "Read in the source; the portal needs a database and was not captured",
    },
    {
      name: "A notification outbox",
      detail: "An outbox worker with idempotency keys, row locking that skips jobs already taken, and exponential back-off. Its transport is off by default.",
      basis: "Read in the source",
    },
    {
      name: "An investment workspace",
      detail: "A role-aware shell with personas such as wholesaler, investor, operator, property manager and lender, over deals, portfolio, rental operations, messages and projects.",
      basis: "Run locally in preview mode on sample data",
    },
    {
      name: "A programmable platform",
      detail: "A public API, an MCP endpoint authenticated with platform API keys, an OAuth flow for integrations and signed webhooks.",
      basis: "Read in the source and its tests; not exercised",
    },
    {
      name: "Commerce and AI adapters",
      detail: "Stripe checkout, a billing portal and idempotent payment events; adapters for OpenAI and Anthropic behind one reasoning endpoint.",
      basis: "Read in the source; not exercised",
    },
    {
      name: "Scale",
      detail: "246 pages and 41 route handlers in one App Router app, 80 database migrations on the captured branch and about 45 test folders.",
      basis: "Counted in the source",
    },
  ],
  architecture: {
    title: "One Worker, several surfaces",
    layers: [
      { name: "Surfaces", items: ["Rentals marketplace", "Investment workspace", "Resident portal", "Public site"] },
      { name: "Edge", items: ["Cloudflare Worker, with host routing for the rentals subdomain"] },
      { name: "Application", items: ["Next.js App Router on Vite", "Public API and MCP endpoint", "Notification outbox worker"] },
      { name: "Data", items: ["Supabase Postgres, auth and storage with row-level security"] },
      { name: "Services", items: ["Stripe", "OpenAI and Anthropic adapters", "MapLibre with open basemaps"] },
    ],
    facts: ["246 pages · 41 route handlers", "80 migrations", "About 45 test folders"],
  },
  status: {
    line: "In development. No live deployment was verified, so it is not described as deployed.",
    notVerified: [
      "Every screen runs on built-in sample data in preview mode; no database was connected.",
      "Stripe, AI, email, integrations, the MCP endpoint and the notification worker were checked in the source only.",
      "The rentals release work is not merged or deployed.",
      "The test suites, including the release candidate’s browser transaction, were not re-run for this page.",
    ],
    disclosure: "Captured locally in preview mode on built-in sample data: drawn sample homes, fictional people and illustrative figures, marked as sample or illustrative on screen.",
    redactions: [
      "City and neighbourhood names of the sample market, and fictional management company names that could match real businesses, are covered.",
      "Screens built around the sample market, its map and its market page, are not published.",
    ],
  },
  shots: [
    shot(RV, "reivesti-platform-home-desktop", "The Reivesti platform home: Investment Real Estate, Engineered., with floating fragments of property records drawn around the headline.", "The platform’s public home."),
    shot(RV, "reivesti-platform-home-mobile", "The platform home on a phone.", "The platform home on a phone."),
    shot(RV, "reivesti-rentals-home-desktop", "The rentals marketplace home: Find home, without the guesswork., a search box and a drawn sample listing card with rent and availability.", "The rentals marketplace home.", "Sample-market place names and a management company name are covered."),
    shot(RV, "reivesti-rentals-home-mobile", "The rentals marketplace home on a phone, with the search box.", "The marketplace on a phone.", "Sample-market place names are covered."),
    shot(RV, "reivesti-rentals-listing-desktop", "A listing drawn from its recorded dimensions: a front elevation of the building, a schematic floor plan and a site diagram.", "A listing drawn from its dimensions.", "The sample market’s city name is covered in the breadcrumb."),
    shot(RV, "reivesti-rentals-listing-mobile", "The listing on a phone, with the front elevation and a notice that this is a sample home.", "A drawn listing on a phone.", "The sample market’s city name is covered in the breadcrumb."),
    shot(RV, "reivesti-rentals-search-mobile", "Search results on a phone: filter chips for pets, price and bedrooms, a drawn listing card and a map button.", "Search with its filters, on a phone."),
    shot(RV, "reivesti-rentals-owners-desktop", "The owners and managers page: Fill homes with renters who know what they’re getting., with columns for independent landlords, managers and larger portfolios.", "For owners and managers."),
    shot(RV, "reivesti-rentals-owners-mobile", "The owners and managers page on a phone.", "For owners and managers, on a phone."),
    shot(RV, "reivesti-dashboard-home-desktop", "The authenticated home in preview mode with a sample-data chip: a greeting, one past-due item and a focus queue of dated tasks.", "The workspace home, on sample data."),
    shot(RV, "reivesti-dashboard-home-mobile", "The workspace home on a phone with the focus queue.", "The workspace home on a phone."),
    shot(RV, "reivesti-dashboard-portfolio-desktop", "A portfolio overview under a banner saying the portfolio is illustrative and no figure is real, with a value-over-time chart.", "An illustrative portfolio, labelled as such."),
    shot(RV, "reivesti-dashboard-portfolio-mobile", "The illustrative portfolio on a phone, with its banner.", "The portfolio on a phone."),
  ],
};

/* ----------------------------------------------------- Prominent Cash Offer */

const PC = "prominent-cash-offer";
const prominent: WorkItem = {
  slug: PC,
  kind: "product",
  published: true,
  proprietary: true,
  release: RELEASE,
  stage: "deployed",
  stageLabel: "Deployed · per repository evidence",
  title: "Prominent Cash Offer",
  archetype: "A seller-facing property offer site for a cash home-buying brand",
  engagement: "Next.js on Cloudflare Workers · Durable Objects and KV · an independent status Worker",
  disciplines: ["SEO", "Web", "Engineering", "Design"],
  duration: "Deployed · per repository evidence",
  summary:
    "A seller-facing property offer site on Cloudflare Workers: state, county and city pages behind an indexability gate, a five-step intake, a seller portal and an independent status monitor. Deployed by the evidence in its repository; the live site was not checked for this page.",
  metaDescription:
    "Prominent Cash Offer, our own offer site on Cloudflare Workers: local pages behind an indexability gate, a five-step intake and a seller portal.",
  challenge:
    "A national home-buying site needs a page for every place a seller might search from, and many of those pages would have nothing local to say. Prominent Cash Offer generates state, county and city pages from a geographic dataset, and an indexability gate lets a page into the sitemaps only when it has real local evidence behind it. The rest of the site is the path from an address to a written offer.",
  approach: [],
  system: [],
  signals: ["Indexability gate on every local page", "Intake that says when nothing was recorded", "Spend caps on paid calls", "400 tests run locally"],
  evidence: [
    VERIFIED,
    {
      claim: "Deployed",
      support: "A production Worker build is recorded in the product’s repository. The live site was not visited or tested for this page.",
      ref: "Deployment records in the product’s private repository",
    },
  ],
  visual: "growth",
  accent: "gold",
  services: ["web-design", "seo", "local-seo", "web-app-development"],
  capabilities: [
    {
      name: "Programmatic local pages",
      detail: "State, county and city “we buy houses” pages, and situation pages such as probate, foreclosure and tenants, generated from a geographic dataset.",
      basis: "Rendered locally",
    },
    {
      name: "An indexability gate",
      detail: "Only pages with real local evidence go into the sitemaps: at the captured build, 52 state market sitemaps and 90 core URLs.",
      basis: "Sitemaps generated locally",
    },
    {
      name: "A redirect estate",
      detail: "260 archive redirects, plus compatibility redirects, that carry the legacy site’s URLs over.",
      basis: "Read in the source",
    },
    {
      name: "Technical SEO",
      detail: "Structured data, canonical and noindex control by host, so non-canonical hosts send noindex, robots rules and Open Graph images.",
      basis: "Read in the source",
    },
    {
      name: "A content library",
      detail: "53 prerendered seller guides, a blog, selling options and a listing-versus-cash comparison calculator.",
      basis: "Rendered locally",
    },
    {
      name: "A guided intake",
      detail:
        "Address, property, situation, contact and review in five steps with explicit consent. With no destination configured, the API reports that the request was not recorded rather than showing a success.",
      basis: "Run locally",
    },
    {
      name: "The intake back end",
      detail: "Stored to KV, then sent by email, behind Turnstile and rate limits that fail closed in production.",
      basis: "Read in the source; not exercised",
    },
    {
      name: "A seller portal",
      detail: "One-time-code sign-in, the written offer, a timeline, documents, messages and closing.",
      basis: "Run in its built-in fixture mode, which cannot switch on in production",
    },
    {
      name: "Spend protection",
      detail:
        "Daily and monthly budgets for paid calls held in a Durable Object, and per-session rate limits, in front of an AI concierge built on Claude with tool use and retrieval over the site’s own content.",
      basis: "Read in the source; the concierge was not run",
    },
    {
      name: "An independent status monitor",
      detail: "A separate Worker that probes on a schedule, keeps 95 days of history, detects incidents and publishes a status page.",
      basis: "Read in the source; locally the in-app status page reported “not configured”",
    },
    {
      name: "Tests",
      detail: "400 tests, 399 passing. The one failure is expected while the portal’s fixture mode is switched on for the capture.",
      basis: "Run locally",
    },
  ],
  architecture: {
    title: "An offer site on the edge",
    flow: ["Address", "Property", "Situation", "Contact", "Review", "Stored", "Emailed"],
    flowNote: "The intake. Turnstile and rate limits fail closed in production; locally, with no destination, the API says nothing was recorded.",
    layers: [
      { name: "Visitors", items: ["Local pages", "Seller guides", "Intake", "Seller portal"] },
      { name: "Edge", items: ["Next.js on Cloudflare Workers", "Turnstile and rate limiting"] },
      { name: "State", items: ["KV for intake", "Durable Object budgets for paid calls"] },
      { name: "Watch", items: ["An independent status Worker on a schedule, with its own store"] },
      { name: "Services", items: ["Email delivery", "Map tiles", "AI concierge with tool use"] },
    ],
    facts: ["52 state market sitemaps", "90 core URLs", "260 archive redirects", "53 seller guides"],
  },
  status: {
    line: "Deployed by the evidence in its repository, where a production Worker build is recorded. The live site was not visited or tested for this page.",
    notVerified: [
      "The AI concierge, map tiles, property lookup, email delivery, Turnstile and forwarding to the acquisition console were not run.",
      "Portal screens use the repository’s own development fixture, not a real seller or offer.",
      "Most local pages are held back by the indexability gate; only the pages that pass are in the sitemaps.",
    ],
    disclosure:
      "Captured from a local run. Public pages render as any visitor would see them; the intake shows fictional contact details on a reserved number and domain, and the seller portal runs in its fixture mode.",
    redactions: [
      "The fixture street address on the home page and in the seller portal is covered.",
      "Two captures of a state page taken mid-animation are not published, and neither is the full offer view.",
    ],
  },
  shots: [
    shot(PC, "prominent-cash-offer-home-hero-desktop", "The Prominent Cash Offer home page: Sell with clarity. Close on your terms., an address field with a Continue button and three reassurance points, over an aerial view of a city at dusk.", "The home page starts with an address.", "The fixture address typed into the field is covered."),
    shot(PC, "prominent-cash-offer-home-hero-mobile", "The home page on a phone, with the headline, the address field and the Continue button.", "The home page on a phone.", "The fixture address typed into the field is covered."),
    shot(PC, "prominent-cash-offer-market-city-desktop", "A generated city page with breadcrumbs from state to county to city, population and ZIP code counts, and an address field.", "A generated city page."),
    shot(PC, "prominent-cash-offer-market-city-mobile", "The generated city page on a phone, with breadcrumbs and counts.", "A city page on a phone."),
    shot(PC, "prominent-cash-offer-intake-desktop", "Step 4 of 5 of the intake: name, phone and email filled with a fictional person, a reserved phone number and an example.com address, and a consent note.", "Step four of the five-step intake."),
    shot(PC, "prominent-cash-offer-intake-mobile", "The contact step of the intake on a phone.", "The intake on a phone."),
    shot(PC, "prominent-cash-offer-compare-desktop", "The comparison page contrasting a listing with a direct cash sale, with a run-your-numbers button.", "Listing against a direct sale."),
    shot(PC, "prominent-cash-offer-compare-mobile", "The comparison page on a phone.", "The comparison on a phone."),
    shot(PC, "prominent-cash-offer-guide-desktop", "A seller guide on selling inherited property, in an editorial layout.", "A seller guide."),
    shot(PC, "prominent-cash-offer-guide-mobile", "The inherited-property guide on a phone.", "A guide on a phone."),
    shot(PC, "prominent-cash-offer-seller-portal-desktop", "The seller portal in fixture mode: Your offer is ready., a written-offer certificate with a sample amount, and a stage track from property submitted to closed.", "The seller portal, in fixture mode.", "The fixture street address is covered in the header and on the certificate."),
    shot(PC, "prominent-cash-offer-seller-portal-mobile", "The seller portal on a phone, with the review-your-offer button and the certificate.", "The seller portal on a phone.", "The fixture street address is covered in the header and on the certificate."),
  ],
};

/* -------------------------------------------------------------- LeadCommand */

const LC = "leadcommand";
const leadcommand: WorkItem = {
  slug: LC,
  kind: "internal",
  published: true,
  proprietary: true,
  release: RELEASE,
  stage: "internal_use",
  stageLabel: "In internal use · per repository evidence",
  title: "LeadCommand",
  archetype: "An operator console and back end for residential property acquisition",
  engagement: "React console · Next.js API · Supabase Postgres with row-level security · read-only MCP gateway",
  disciplines: ["Engineering", "AI agents", "Automation", "Security"],
  duration: "In internal use · per repository evidence",
  summary:
    "An operator console and back end for residential property acquisition: seller conversations, a ten-stage pipeline, governed AI research and action proposals that wait for human approval, and read-only agent access through MCP. Used internally.",
  metaDescription:
    "LeadCommand, our internal acquisition console: seller conversations, a ten-stage pipeline, governed AI research and actions that wait for a person.",
  challenge:
    "An acquisition desk works across many conversations and a long pipeline, and AI helps there only if it is held to the same rules as the people. LeadCommand gives operators one console for conversations and the pipeline. AI can research and propose, but every action it proposes waits for a person, and agents outside the console get read-only access through a governed gateway.",
  approach: [],
  system: [],
  signals: ["AI actions wait for a person", "Read-only agent access, audited", "No service-role key in the browser", "MCP smoke test run in fixture mode"],
  evidence: [VERIFIED],
  visual: "operations",
  accent: "cyan",
  services: ["web-app-development", "ai-agent-development", "workflow-automation", "backend-development"],
  capabilities: [
    {
      name: "A seller inbox",
      detail: "Priority buckets, a thread view with delivery states, stage chips and a composer.",
      basis: "Rendered locally from synthetic fixtures",
    },
    {
      name: "A pipeline desk",
      detail: "A ten-stage acquisition flow that shows whose move it is (automation, seller, operator or someone outside), with aging, flow and offer views.",
      basis: "Rendered locally from synthetic fixtures; not published as a capture",
    },
    {
      name: "Intelligence Command",
      detail:
        "Ask, plan and act, with cited evidence, the cost of each run and routing that escalates from a smaller model to a larger one. An act, such as a proposed stage change, waits for explicit human approval.",
      basis: "Rendered with the repository’s own development fixtures, labelled synthetic on screen",
    },
    {
      name: "An AI workforce",
      detail: "An executive command thread, missions and an approvals queue that records a decision and sends nothing.",
      basis: "Rendered from the repository’s fixtures",
    },
    {
      name: "A read-only MCP gateway",
      detail: "24 scoped read tools, checks on every call for personal data and secret-shaped values, and an audit record.",
      basis: "Protocol smoke test run in fixture mode: five of five calls succeeded, no live calls",
    },
    {
      name: "An action gateway for agents",
      detail: "Per-agent HMAC credentials, kill switches, standing grants, idempotent intents, an allow, deny or approve policy, leases and audited writes.",
      basis: "Read in the source and its design notes; not run",
    },
    {
      name: "Console safety",
      detail: "Production always requires a signed-in session, no service-role key reaches the browser, and the console does not write to production queue or message tables.",
      basis: "Read in the source",
    },
    {
      name: "Scale",
      detail: "An API of 499 route and handler files, a console of 40 routes, a seller engine and two MCP servers, with 382 migrations in the main chain and 1,072 test files in the API.",
      basis: "Counted in the source; the read-only gateway’s suite ran locally, 169 of 173 tests passing, 3 skipped and 1 needing a database",
    },
  ],
  architecture: {
    title: "One console, governed agents",
    layers: [
      { name: "Operators", items: ["Console: inbox, pipeline, intelligence, workforce"] },
      { name: "Edge", items: ["Cloudflare Worker serving the console and an API container"] },
      { name: "Application", items: ["API on Next.js", "Seller engine"] },
      { name: "Data", items: ["Supabase Postgres with row-level security"] },
      { name: "Agents", items: ["Read-only MCP gateway with scoped tools", "Action gateway: proposals, policy, approval"] },
    ],
    rules: {
      title: "Guards",
      items: [
        "Every AI action is a proposal until a person approves it",
        "Agent reads checked for personal data and secret-shaped values",
        "Per-agent credentials with kill switches",
        "No service-role key in the browser",
      ],
    },
    facts: ["499 API route and handler files", "40 console routes", "24 read tools", "1,072 API test files"],
  },
  status: {
    line: "In internal use. Deployed for internal operations by the evidence in its repository, its configuration and commit history; nothing live was checked for this page.",
    notVerified: [
      "Every inbox and pipeline figure in the run came from synthetic fixtures shaped to the product’s typed contracts.",
      "The API, messaging, e-signature and AI providers, and the action gateway were not run.",
      "The database migration chain was not applied locally.",
      "Intelligence Command was not captured on a phone.",
    ],
    disclosure:
      "Captured locally on synthetic data: invented sellers and streets, and the repository’s own development fixtures, which are labelled as fixtures on screen. No production data was used.",
    redactions: [
      "City and market names are removed from every capture.",
      "Pipeline captures are not published, because their figures sit beside a live indicator without a synthetic label; conversation threads are not published, because they carry outreach copy.",
    ],
  },
  shots: [
    shot(LC, "leadcommand-inbox-desktop", "The LeadCommand seller inbox: five invented sellers with a street, their latest reply and a priority-reply state.", "The seller inbox, on synthetic data.", "City and market names are removed."),
    shot(LC, "leadcommand-intelligence-command-desktop", "Intelligence Command answering a research question with cited evidence and data gaps, beside a run inspector showing models, cost and permissions; labelled dev fixtures, synthetic.", "A research answer with its evidence and run inspector."),
    shot(LC, "leadcommand-intelligence-command-approval-desktop", "A proposed pipeline stage change waiting for explicit human approval, with the intended change shown as data; labelled dev fixtures, synthetic.", "A proposed action waiting for a person."),
    shot(LC, "leadcommand-workforce-desktop", "The AI workforce: an executive command thread with a COO agent, active missions and an approvals queue that records a decision and sends nothing; labelled fixture.", "The AI workforce and its approvals queue.", "City names are removed."),
    shot(LC, "leadcommand-workforce-mobile", "The workforce command thread on a phone, with the COO agent’s status reply and linked items.", "The workforce thread on a phone.", "City names are removed."),
    shot(LC, "leadcommand-mcp-terminal-desktop", "Terminal output of the read-only MCP gateway’s smoke test in fixture mode: 24 tools exposed, five calls with personal-data and secret checks, no live calls, and the test totals.", "The read-only gateway’s smoke test.", "A package name in the window title is covered."),
  ],
};

/* --------------------------------------------------- Public-records data fabric */

const dataFabric: WorkItem = {
  slug: "data-infrastructure",
  kind: "internal",
  published: true,
  proprietary: true,
  release: RELEASE,
  stage: "internal_use",
  stageLabel: "In internal use · architecture only",
  title: "Public-records data fabric",
  archetype: "Data infrastructure for public property records, shown as architecture only",
  engagement: "TypeScript on Node 22 · connector runtime · content-addressed archive · PostgreSQL",
  disciplines: ["Data engineering", "Engineering", "Automation"],
  duration: "In internal use · runs on cloud workers",
  summary:
    "Data infrastructure that ingests public property records with provenance on every fact, quarantines schema drift, detects changes between snapshots and stores conflicts between sources instead of guessing. Shown as architecture and engineering principles only.",
  metaDescription:
    "Our internal public-records data fabric, as architecture: provenance on every fact, drift that quarantines a run, a revision ledger and stored conflicts.",
  challenge:
    "Public property records come from many jurisdictions in many formats, and they change without notice: a field is renamed, a record drops out of a snapshot, two sources disagree. The data fabric is built so that none of that is absorbed silently. Every fact keeps the evidence of where it came from, a changed schema stops the run, and a disagreement is stored as a conflict for review.",
  approach: [],
  system: [],
  signals: ["Provenance on every fact", "Schema drift stops the run", "Absences flagged, never deleted", "Conflicts stored, not guessed"],
  evidence: [VERIFIED],
  visual: "codebase",
  accent: "brand",
  services: ["backend-development"],
  capabilities: [
    {
      name: "Provenance on every fact",
      detail: "Records are normalised to a canonical model of property, party, transaction, financing and events, and every fact carries the evidence of its source.",
      basis: "Read in the source; emitted by runs on synthetic fixtures",
    },
    {
      name: "A write-once archive",
      detail: "Every downloaded artifact is stored once, addressed by its content. Identical bytes are deduplicated, and a replay is checked against the digest.",
      basis: "Run locally on synthetic fixtures",
    },
    {
      name: "Drift quarantines the run",
      detail:
        "Each source’s schema and field set are pinned by digest. A changed schema quarantines the whole run and emits nothing; a bad record, such as a duplicate parcel id, is quarantined on its own.",
      basis: "Demonstrated locally on synthetic fault fixtures",
    },
    {
      name: "A revision ledger",
      detail:
        "Each record is new, revised or unchanged against the last snapshot. Deterministic run ids make re-ingesting idempotent, and a record missing from a snapshot is flagged, never treated as a delete.",
      basis: "Run locally on two synthetic snapshots",
    },
    {
      name: "Conflicts, not guesses",
      detail: "Records from different sources are resolved to one property where the evidence holds and kept provisional where it does not; disagreements are stored as conflicts.",
      basis: "Run locally on synthetic fixtures",
    },
    {
      name: "Sanctioned access only",
      detail:
        "A source registry records each source’s authority, access type, licence and cost class, and the runtime refuses network access unless automation for that source is sanctioned. A zero-cost, lawful-acquisition policy is enforced in code and by a database constraint.",
      basis: "Read in the source; registry verdicts seen in a local run",
    },
    {
      name: "Built to run unattended",
      detail:
        "Retries that honour Retry-After, a serialised rate limiter, checkpoints that resume an interrupted acquisition without fetching finished tables again, and bounded-memory streaming of whole counties.",
      basis: "Read in the source and its tests",
    },
    {
      name: "A restricted contact plane",
      detail: "Contact data lives in a separate plane, isolated from the canonical types, with owner-only file permissions.",
      basis: "Read in the source",
    },
    {
      name: "Tests",
      detail: "988 tests: 974 pass and 13 are skipped. The one failure is a migration gate whose embedded PostgreSQL will not run as root in the test container.",
      basis: "Run locally",
    },
  ],
  architecture: {
    title: "From a public source to a canonical fact",
    flow: ["Discover", "Fetch", "Archive", "Parse", "Validate", "Normalise", "Emit"],
    flowNote: "The connector lifecycle. The runtime owns every network call and refuses it unless the source is sanctioned.",
    layers: [
      { name: "Registry", items: ["Sources with authority, access type, licence and cost class", "A catalogue of all 3,244 US county-equivalents"] },
      { name: "Runtime", items: ["Connectors for ArcGIS REST, Socrata open data and bulk files", "Retries, rate limiting, checkpoints, capacity preflight"] },
      { name: "Archive", items: ["Write-once, content-addressed artifact store"] },
      { name: "Validation", items: ["Schema and field-set digests", "Run quarantine and record quarantine"] },
      { name: "Canonical estate", items: ["Property, party, transaction, financing, events", "Revision ledger", "Cross-source resolution and stored conflicts"] },
      { name: "Restricted", items: ["Contact plane, isolated, owner-only permissions"] },
    ],
    rules: {
      title: "Engineering principles",
      items: [
        "Every fact keeps the evidence of its source",
        "Artifacts are written once and addressed by content",
        "A changed schema stops the run",
        "An absence is flagged, never treated as a delete",
        "A disagreement is stored, never guessed",
        "No network access unless the source is sanctioned",
      ],
    },
    facts: ["14 registered sources", "13 connectors", "3,244 county-equivalents catalogued", "988 tests"],
  },
  status: {
    line: "In internal use. The pipeline runs on cloud workers; there is no public service and no user interface.",
    notVerified: [
      "No live source was contacted: every run for this page used committed synthetic fixtures.",
      "The production durable store is not yet in place.",
      "The database migration gate was not run.",
    ],
    disclosure: "Architecture and engineering principles only. No data is shown, and sources, acquisition methods and records stay private. The counts come from runs on synthetic fixtures.",
    redactions: ["No screenshots are published for this system; the drawing on this page was made for it from the architecture."],
  },
};

/** In catalogue order within each kind: own products by depth of verified evidence, then internal systems. */
export const productWork: WorkItem[] = [signpro, agntei, biluxr, reivesti, prominent];
export const internalWork: WorkItem[] = [leadcommand, dataFabric];
