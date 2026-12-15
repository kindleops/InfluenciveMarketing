# Agent work status

## At the 15 Dec handoff (second account)
**No agents and no processes are running.** Agents cannot move between accounts.

| Who | State | Where |
|---|---|---|
| Homepage section builders (tiles, headings and Ways, runs, engineering, Flows in Motion, route fork, Tuesday, safeguards, transformation, hero) | **Completed and committed** (7995a62 to c5454f9) | `src/components/stage3/home2/*` |
| Independent homepage reviewer (original against refined, production builds) | **Completed**; all six regressions fixed | `docs/phase-ii/HOMEPAGE-EVOLUTION.md` "Independent review" |
| **Ascervon Labs session** (a separate Claude Code session, `session_01JbcsBhLBpPjKhYxy3NvD88`, under the second account) | Wrote its own handoff on 15 Dec: **`docs/labs/HANDOFF.md`** on `claude/ascervon-labs` (614660b). Code head at handoff: dd950b8 | Branch `claude/ascervon-labs`. Integration document #23. It renamed its demo studio "Wrenmoor" to "Harrowfield". Infrastructure patches 01 to 09 are in `docs/labs/infra/` on that branch. |

**Labs after the switch.** The new account cannot message the old Labs session. To continue
Labs:
1. Start a new session on `claude/ascervon-labs`.
2. Have it read `docs/labs/HANDOFF.md` on that branch first.
3. Coordinate through the branches: Labs never writes to this branch, and this branch never
   writes to Labs.

The Labs work must not enter `main` or the public registry until the founder approves
publication and licensing (F-14D-P2A §09).

## Historical: at the 13 Dec handoff (first account)

**No agents are running.** All six Stage 3 builders were stopped early, while still mostly
reading context, so that the remaining quota could go to the handoff. Agents cannot transfer
between accounts: re-launch them.

| Agent | Assignment | State | Output |
|---|---|---|---|
| Review pods 1–8 (core, engineering, intelligence, growth, industries, portfolio/creative, commercial/private, content) | Independent Stage 1 scorecards | **Completed** | 116 entries, mean 53.7. In the archive `00-scorecards-and-audit/pod*.json` and `.md`, summarised in `docs/creative-phase-ii/AUDIT.md` |
| Creative research | External research | **Completed** | `docs/creative-phase-ii/CREATIVE-RESEARCH.md` |
| Builder: home (`/preview/home`, plus nav and footer) | Flagship 1 | **Stopped**, no files written | — |
| Builder: back-end (`/preview/backend-engineering`) | Flagship 2 | **Stopped**, partial files | `src/components/stage3/backend-engineering/` (engine model in progress; not routed) |
| Builder: AI agents (`/preview/ai-agents`) | Flagship 3 | **Stopped**, no files | — |
| Builder: SEO (`/preview/seo`) | Flagship 4 | **Stopped**, no files | — |
| Builder: hospitality (`/preview/hospitality`) | Flagship 5 | **Stopped**, no files | — |
| Builder: Biluxr (`/preview/biluxr`) | Flagship 6 | **Stopped**, partial files | `src/components/stage3/biluxr/` (`Devices.tsx`, `Duet.tsx`, CSS; not routed) |

## Flagship briefs to re-use
Use `docs/handoff/tooling/BUILDER-BRIEF.md` (shared rules) plus each flagship's brief.

### 1. Home
- **What the founder asked for** (PHASE-II-DIRECTIVE §B09–10):
  - a cinematic BUILD → AUTOMATE → GROW introduction;
  - a premium working mega-menu.
- **Starting concept** (the builder owns and should exceed it):
  - a WebGL monolith of black chrome, crystal and machined metal that assembles (BUILD);
  - cobalt light pathways activate through it (AUTOMATE);
  - it becomes a lens projecting the work (GROW).
- **Proof modules from the current home page to keep and elevate:**
  - the route-fork toggle;
  - the evaluation list;
  - the redacted JSON;
  - the portal before/after.
- **Then:**
  - published own products as launches, with honest statuses from
    `src/content/work/products.ts`;
  - creative capability;
  - Intelligence and Project Architect entry points;
  - the new footer.

### 2. Back-end
- **Engine:** keep `src/components/demo/demos/BackendWorkspace.tsx`.
- **Opening:** a living architectural drawing of the service that constructs itself, then
  carries live request packets.
- **Scenarios:** valid, bad payload, missing auth, webhook down.
- **What the visitor sees run:**
  - code lines executing;
  - the HTTP exchange;
  - SQL and the rows it writes;
  - a millisecond trace waterfall;
  - logs;
  - retries with backoff;
  - verification (contract tests, migrations, types).
- **Look:** obsidian, phosphor green, vermilion for failures only.
- **Lower page:** real artefacts (schema, OpenAPI excerpt, migration plan, runbook).

### 3. AI agents
- **Engine:** keep `AgentWorkforce.tsx`.
- **Environment:** a spatial operations environment in which distinct agents delegate
  visible work.
- **Mechanics:**
  - authorised tool registry with permission denials;
  - a shared context board with sources;
  - a failure that is visibly handled;
  - an independent verifier;
  - a human approval gate;
  - the visitor chooses the objective and can inject a failure.
- **Panels, synchronised:** transcript, tool inspector, budget, policy.
- **Look:** liquid glass or optical material, with a deep palette distinct from the
  homepage's cobalt.

### 4. SEO
- **Engine:** keep `SearchAudit.tsx` (`northgate-facilities.example`, 24 URLs).
- **Application:** product-grade, opening mid-audit.
- **Views:**
  - a live crawl growing an interactive architecture graph (orphans, redirect chains,
    link equity);
  - a node diagnosis workspace (raw vs rendered, canonical, schema, links, SERP preview);
  - a search intelligence panel (queries, intent clusters, cannibalisation);
  - remediation: diff → re-crawl → updated graph.
- **Look:** light, premium SaaS, tabular figures. No fake projections.

### 5. Hospitality
- **Property:** keep "Wrenmoor House" (fictional, and labelled as fictional).
- **Look:** an editorial cinematic opening in Newsreader display, with an ivory, stone,
  deep green and brass palette.
- **Imagery:** self-rendered only (three.js, real-time or offline stills in
  `public/stage3/hospitality/`). No stock images, no remote images.
- **Interfaces:**
  - reservations with real availability logic;
  - a concierge (requests become arrangements that a person confirms);
  - the guest journey from enquiry to stay to return, with the guest card evolving;
  - behind-the-scenes automation with staff handoffs.
- **Must not be:** a technical drawing.

### 6. Biluxr
- **Sources:** facts only from the Biluxr entry in `src/content/work/products.ts`; images
  only from `public/work/biluxr/` (approved, published).
- **Status to state:** in development.
- **Things not to do:** do not claim a launch, invent members or numbers, or expose
  covered staff labels.
- **Treatment:**
  - a black-and-white launch-film structure;
  - devices rendered in CSS or WebGL, showing the real captures;
  - the two-sided request story, from the member's phone to the concierge desk and back
    as options;
  - an AI reading that awaits review;
  - verified engineering signals presented as a specification;
  - a "Start a project" call to action.
