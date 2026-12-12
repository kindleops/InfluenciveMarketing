# AGNTEI workforce: specification

Phase X. **Status: specification. No agent is active.** Every function below is
done by people today. An agent may take over a function only through the
phased activation in §6, and its authority stays at level 0 until the
conditions in `src/server/commercial/authority.ts` hold.

This document builds on `docs/phase-viii/AGNTEI-COMMERCIAL.md`, which specified
the commercial department. Here the scope is the whole workforce. It also
covers the integration blocker (§8) and the commercial knowledge pack the
agents work from (§9).

It is in a public repository. It contains no prices, amounts, client names, or
names from AGNTEI's own seeded data.

**Founder direction (2026-12-12).** Ascervon's workforce must eventually cover
both customer acquisition and service delivery. Prepare the specification and
its draft-only phase, and activate nothing. The ready-to-run draft-only phase is
`docs/phase-x/AGNTEI-PHASE-1.md`. Ascervon is the company's standard written
name. Code identifiers that still say `ascndix` are pending the brand
migration.

## Contents

1. [Summary](#1-summary)
2. [What AGNTEI actually has today](#2-what-agntei-actually-has-today)
3. [Principles and vocabulary](#3-principles-and-vocabulary)
4. [The roster: thirteen functions, ten agents](#4-the-roster-thirteen-functions-ten-agents)
5. [Agent specifications](#5-agent-specifications)
6. [Phased activation](#6-phased-activation)
7. [Never automated without a person](#7-never-automated-without-a-person)
8. [The integration blocker](#8-the-integration-blocker)
9. [The commercial knowledge pack](#9-the-commercial-knowledge-pack)
10. [What was not verified](#10-what-was-not-verified)

---

## 1. Summary

### Coverage of the thirteen functions by AGNTEI today

| Function | Agent (§4) | AGNTEI today | Why |
| --- | --- | --- | --- |
| Executive leadership | Chief of staff | **Partial** | Has a chief-of-staff role template, Founder HQ, objectives and a decision queue, but only over AGNTEI's own records. It cannot read Ascervon's command center. |
| Market intelligence | Market and prospect intelligence | **Partial** | Web research with verified, quote-backed findings is built (on a branch). It cannot write a prospect into Ascervon's CRM. |
| Business development | Split: research → Market and prospect intelligence; outreach drafts → Sales development | **Partial** | Research and drafting exist. CRM writes do not. AGNTEI's own outbound gateway must stay off. |
| Sales qualification | Sales development and qualification | **Missing** | Needs the opportunity, inquiry and qualification records, and AGNTEI has no read path into them. |
| Solutions architecture | Solutions architect | **Partial** | Planner, researcher and War Room discussion exist. It has no access to opportunity context and no way to return a proposal draft. |
| Software engineering | Engineer | **Covered** for code | This is AGNTEI's core: missions, isolated worktrees, a review gate, and nothing pushed. It is linked to Ascervon assignments only through §8. |
| AI and automation engineering | Engineer, with the AI and automation skill set | **Partial** | Code is covered. Evaluation sets, cost caps and drift checks for client AI features are not built as skills. |
| Creative direction | Creative director | **Partial** | Has a designer template, visual comparison, browser QA and screenshots. It cannot generate images. Design-tool connectors are catalogued but not verified. |
| SEO and digital growth | Growth and SEO | **Partial** | A search division with Search Console and GA4 read connectors exists on an unmerged branch, written for another business. |
| Quality assurance | Quality assurance | **Covered** for code | Has a QA and security template, change review, test runner, verify-change, browser QA and cross-provider review. |
| Project management | Delivery and client success | **Partial** | Has a project-lead template, missions and work items. It cannot reach Ascervon's project system (milestones, risks, changes, internal review). |
| Client success | Delivery and client success | **Missing** | No access to projects, managed services or client threads, and nothing to draft against. |
| Finance and operations | Finance and operations analyst | **Missing** | No finance role. Payment connectors are catalogued, and they must not be used. |

"Covered" means AGNTEI can do the work inside its own runtime now. It does not
mean it can receive the work from Ascervon: nothing can yet. See §8.

### The blocker

AGNTEI has no interface an external system can use to assign work and receive
results:

- Its API binds to 127.0.0.1 behind one per-launch token.
- Its cloud control plane is designed but dormant, and it only runs code
  executions.
- It sends no outbound webhooks.

On Ascervon's side (its website platform), this phase adds a **pull queue** in
`src/server/workforce.ts`:

- AGNTEI fetches allowlisted assignments with HMAC-signed requests and reports
  results back the same way.
- It is **off unless configured**, and it does nothing outbound.
- It is not mounted on a route yet.

AGNTEI must add four things before it can use it (§8.4).

### Never automated without a person

The following always need a person (§7):

- sending any external communication
- pricing
- signing
- payments
- publishing
- delivering to a client
- offering an unverified service
- touching sensitive data

---

## 2. What AGNTEI actually has today

AGNTEI's repository was inspected read-only on 2026-12-12. The internal package
name is `agent-command`, and earlier docs call it "Agntau". The checkouts
inspected were:

- **default branch** `main` at `290d5c3` (2026-10-18, release 4.2.1);
- the most developed branch, `agntei-living-world-1.1-e` at `3159502`
  (2026-10-30);
- `agntei-4.9.1-external-executor-bridge` at `233dc1b`, which is not merged.

Much of what follows exists only on the unmerged branches. The "where" column
says which.

| Concept | What exists | Where |
| --- | --- | --- |
| Runtime | Local-first. A Node engine with SQLite, a local HTTP and WebSocket server, a React UI and an Electron shell. The founder's own provider CLIs and accounts do the work. | main |
| API surface | Bound to **127.0.0.1 only**. Every `/api/*` call needs the per-launch token (`x-agentcmd-token`, compared in constant time). Host and Origin must be local, which also stops DNS rebinding. Every request runs as the single `local-operator`, with no scoped principals. | main (`apps/server/src/server.ts`) |
| CLI | `agentcmd` runs locally: accounts, repositories, `run`, `mission plan` and `approve`, `parallel`, `doctor`. | main |
| Agents | Each agent has a name, role, instructions, a permission (`read-only` or `workspace-write`), a tool allowlist, a provider account or profile, and its allowed repositories. | main |
| Role templates | `chief-of-staff`, `engineer`, `designer`, `researcher`, `project-lead`, `qa-security`. Each states what the role can and cannot do. A template grants nothing. | main (`workforce/templates.ts`) |
| Team templates | Software engineering (lead, engineer, QA reviewer), Product, Research, Executive. | main |
| Divisions | Blueprints with a mission, a roster, and each role's planned connectors at a stated tier. Missing specialists become pending profiles. A person activates each one, read-only. Three exist: a property-operations division specific to another business, **Search and organic growth**, and **Marketing and revenue growth**. | branch (`workforce/divisions.ts`) |
| Missions | A planner agent works read-only in a scratch worktree and decomposes an objective into a **draft DAG**. A person approves it. Tasks then run in parallel in isolated git worktrees, each finished task goes to a review gate, and approved work is merged into a local integration branch. Nothing is pushed, merged into a base branch or deployed. | main |
| Objectives | Outcome objectives with success criteria. The coordinator proposes and a person approves. Completion needs a person's review against evidence. | main |
| Non-code work | Business **work items** need no repository. A person starts each item; the agent does one turn under its standing project grant and finishes with `work_complete` (done or blocked, with evidence). | branch (`orchestrator/work.ts`) |
| Routing | Account routing uses verified facts only: auth state, pause, free capacity, and subscription before metered (metered is off by default). A capability registry and router check eligibility with hard gates (project, profile, permission, tools, skills) and rank deterministically, with the reasons shown. | main (`orchestration/routing.ts`, `orchestrator/routing.ts`) |
| Operator policy | Installs, network and agent commits are off by default; provider web search is on. Always denied: `git push`, `git remote`, `gh`, `npm`/`pnpm`/`yarn publish`, `vercel`, `netlify`, `fly`, `kubectl` and similar. | main (`orchestrator/policy.ts`) |
| Connector permissions | Each MCP tool gets a tier: read, write, sensitive or privileged. Sensitive and privileged tools **can never be preapproved**. Deny rules hold at every tier. Governance adds a cost class, per-agent and per-project budgets, and rate limits. | main (policy), branch (governance) |
| Connectors | A catalogue of MCP services, including GitHub, Gmail, Google Search Console, GA4, Calendar, Drive, Linear, Notion, Figma, Canva, Semrush, Ahrefs, Exa, Tavily, Sentry, Vercel and Cloudflare. A custom MCP server can be added by URL with a token in a chosen header. | about 125 services on the branch; 19 on main |
| Research | Search through a connected search service. Page reads are guarded (public addresses only, robots.txt honoured). A finding is `verified` only when every quote it rests on is found in a fetched page; anything else is marked as a lead, inference or hypothesis. | branch (`research/`) |
| Computer use | A browser with three safety modes: `observe`, `supervised` (every state-changing request is held for a person) and `workflow`. Sensitive authenticated use is not offered to agents. | main |
| Skills | 17 built-in skills: repo inspector, test runner, change reviewer, verify change, browser QA, visual comparison, deliverable assembly and verification, documentation draft, decision research, project briefing, failure investigator, review preparation, sign-off, agent handoff, outbox export, remote baseline. | main |
| Communications | Standing authority per agent: `disabled` (the default), `supervised` or **`autonomous`**. Mandatory brakes include opt-out, the sending window, caps and an emergency stop. There are SMS and Gmail providers. | branch (`comms/`) |
| Agreements | An e-signature integration. A person approves a frozen version, then AGNTEI creates the envelope. | branch (`agreements/`) |
| Providers | Claude Code is live-validated. Codex and Grok Build adapters are validated up to the authentication boundary. Chat works with Claude, ChatGPT (via sign-in) and Grok. | main |
| Cloud runtime | A control plane and runners: authenticated client and runner APIs, a lease and fence model, approvals bound to an action hash, sealed provider keys. **Dormant: designed and tested, but never deployed.** | main (`packages/cloud`) |
| Founder HQ, memory, context graph, playbooks | An executive read model, owner-private memory, viewer-scoped retrieval, and per-department playbooks that the owner edits. | main and branch |

### Approval gates AGNTEI already enforces

1. A mission plan needs a person's approval before anything runs.
2. Each task ends in `review`. A person approves it before dependants start or
   integration happens.
3. A task can stop at `needs-approval` for an action that only a person may
   allow.
4. A sensitive or privileged connector tool needs a person every time.
5. A state-changing browser request in supervised mode needs a person every
   time.
6. A work item runs only when a person starts it.
7. Objective completion is a person's review against evidence.
8. On the branch, a communication is sent with per-message approval in
   supervised mode, and with none in autonomous mode.

### What its own evidence says

Its integration-readiness ledger shows:

- Real agent execution in releases 3.3 to 3.9 is "provider pending": checks used
  a scripted stand-in.
- The cloud runtime is "Dormant. No hosted infrastructure is active."

Its README marks phase 6 ("production repos") as not started.

**Implication for Ascervon.** Use AGNTEI for what it is built and tested
for:

- code work in isolated worktrees under a review gate;
- read-only research and analysis;
- drafting.

Do not use its communications gateway, its e-signature integration or its
autonomous mode for anything Ascervon does. Those exist for another business,
and §7 forbids each of them here.

---

## 3. Principles and vocabulary

1. **Ascervon's systems are the record.** The CRM, proposals, agreements,
   projects, deliverables, billing and the activity log live in this
   repository. AGNTEI executes. It never becomes a second CRM.
2. **Drafts by default.** Everything an agent returns is a draft for a person.
   Returned work becomes a deliverable that is `in_progress` with
   `review_state = 'pending'`, and `submitDeliverable` refuses it until
   internal review is recorded (`src/server/delivery.ts`).
3. **One agent per distinct authority boundary.** Roles are merged where the
   same agent can hold both without widening anyone's access. They are split
   where independence matters: QA never reviews its own engineering, and
   finance never shares a role with sales.
4. **Do not duplicate what the website already does.** The website already
   produces these, under its AI budget and run ledger (`src/server/ai/`):
   - opportunity briefs (`intelligence.generateBrief`)
   - proposal drafts (`intelligence.draftProposalWithAi`)
   - qualification (`qualification.runQualification`)
   - public site audits (`audit.requestAudit`)

   Agents consume these outputs. They do not regenerate them.
5. **The capability catalog is the only source of claims.** Agents use the
   knowledge pack (§9) or `GET /api/workspace/capabilities` once a machine
   credential exists. They never use memory or marketing copy.

### Permission vocabulary

| Permission | Meaning | Lowest authority level (`authority.ts`) |
| --- | --- | --- |
| **read** | Reads records it is scoped to, or public information | 0 ("Research and drafts") |
| **draft** | Prepares an artifact for a person: a note, brief, message, proposal section or deliverable | 0 |
| **propose** | Asks for a state change that a person must accept, such as a stage change, scope change or task | 0 (`crm.update` is level 0; acceptance stays with the role named in `policy.ts`) |
| **execute** | Performs an action with effect outside the draft space | Level 1–4 per `ACTION_LEVEL`, or **never** for `HARD_LIMITS` |

The levels used below are the existing ones:

| Level | Name |
| --- | --- |
| 0 | Research and drafts |
| 1 | Approved conversations |
| 2 | Indicative pricing |
| 3 | Proposal preparation |
| 4 | Delegated execution |

`effectiveLevel` holds every role at 0 unless all of these are true:

- a capability has been verified;
- a founder has approved the grant;
- monitoring is in place;
- the adapter is connected.

The pull queue in §8 deliberately keeps `connected: false`.

---

## 4. The roster: thirteen functions, ten agents

| # | Agent | Functions | Authority roles (`authority.ts ROLES`) | Assignment capability (`workforce.ts`) | Required level now | Ceiling |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | Chief of staff | Executive leadership | none (no grant: internal only) | `executive` | 0 | 0 |
| A2 | Market and prospect intelligence | Market intelligence; research half of business development | `market_analyst`, `prospect_researcher`, `partnership_scout`, `site_assessor` | `strategy` | 0 | 0 |
| A3 | Sales development and qualification | Outreach-draft half of business development; sales qualification | `opportunity_analyst`, `sdr`, `inbound_concierge` | `sales` | 0 | 1 (`inbound_concierge` level 2 needs a separate decision; see A3) |
| A4 | Solutions architect | Solutions architecture, including proposal preparation | `solutions_architect`, `proposal_writer` | `strategy` | 0 | 2 / 3 (level 4 never sought; see A4) |
| A5 | Engineer | Software engineering; AI and automation engineering | none (delivery) | `engineering`, `automation` | 0 | 0 |
| A6 | Creative director | Creative direction | none (delivery) | `design` | 0 | 0 |
| A7 | Growth and SEO | SEO and digital growth | `content_strategist` | `growth` | 0 | 0 |
| A8 | Quality assurance | Quality assurance | none (delivery) | `quality` | 0 | 0 |
| A9 | Delivery and client success | Project management; client success | `delivery_coordinator`, `account_manager` | `client_success` | 0 | 1 (internal reminders only; client messages stay with people) |
| A10 | Finance and operations analyst | Finance and operations | none: never granted | none: finance assignments stay on the manual queue (no finance capability exists, and `executive` is shared with A1) | 0 | 0 |

**Merges, and why each is safe:**

- **Market intelligence and prospect research** use the same public sources,
  produce the same kind of brief, and both have a level-0 ceiling.
- **SDR, qualification and inbound concierge** read the same opportunity
  context and write the same draft-only outputs. Splitting them would have
  three agents reading one record.
- **Software and AI/automation engineering** use the same AGNTEI mechanism:
  engineer template, worktrees, the same tools, no push. AI work adds a skill
  set (evaluation, cost caps, drift checks), not a new permission boundary.
- **Project management and client success** read the same project records.
  Both draft for the same people and are never allowed to message clients
  themselves.

**Not merged, on purpose:**

- QA stays apart from the Engineer, so the author is never the reviewer.
- Finance stays apart from the Chief of staff and Sales, so revenue data and
  invoice drafts stay with the narrowest possible agent.
- Creative stays apart from Growth, because brand and UX work differs from
  search and analytics work in tools and in who reviews it.

---

## 5. Agent specifications

The "Ascervon systems" lines name real modules in this repository. Today a
person uses these through the workspace (`/workspace/...`) on the agent's
behalf. Agents reach them only through the interface in §8, which currently
offers just claim and report.

### A1. Chief of staff (executive leadership)

| | |
| --- | --- |
| Mission | Keep the founder's attention on the decisions only the founder can make. Brief on the state of the business from records, never from guesses. |
| Responsibilities | Weekly and daily briefs; the decision queue (approvals waiting, blocked work, overdue items, at-risk projects); priority proposals; reconciling what agents report with the records. |
| Inputs | Command center attention items; pipeline and project status; workforce assignment outcomes; readiness. |
| Outputs | A brief (draft); recommended decisions with evidence; proposed objectives for other agents. |
| Reads | `src/server/reports.ts` `commandCenter`, `src/server/projects.ts` `projectStatus`, `src/server/readiness.ts`, the assignments table through `src/server/workforce.ts`. Workspace pages: `/workspace`, `/workspace/pipeline`, `/workspace/readiness`. |
| Writes | Nothing in Ascervon. The brief returns as an assignment result. |
| Tools | AGNTEI: chief-of-staff template, Founder HQ, objectives, War Room. Needs a read-only connector to a staff-scoped summary endpoint (it does not exist yet). |
| Permissions | read: summaries only, no client contact details. draft: briefs. propose: objectives and priorities. execute: none. |
| Authority | Level 0. Holds no commercial role. |
| Human gates | The founder decides every recommendation. |
| Always to the founder | Everything it produces is addressed to the founder. Anything touching a `HARD_LIMITS` item is flagged, never acted on. |
| Measures | Briefs accepted without correction; decisions surfaced before they become overdue; zero claims that contradict the records. |
| AGNTEI today | **Partial.** The template, HQ and objectives exist, but only over AGNTEI's own records. |
| Needs | A read-only, staff-scoped summary endpoint for AGNTEI (command center attention items, with no client contact data). Verification: three briefs compared line by line with the workspace. |

### A2. Market and prospect intelligence (market intelligence, business-development research)

| | |
| --- | --- |
| Mission | Find segments and specific companies with a visible problem that one catalogued system solves, with evidence. |
| Responsibilities | Segment briefs (who buys, what they struggle with, which systems fit); prospect lists with public evidence; partnership scouting; requesting the public website audit for a prospect. |
| Inputs | Knowledge pack: services, business systems, qualification criteria, `notFor` lists. Public sources. |
| Outputs | Segment brief; prospect records with evidence (draft); audit requests. |
| Reads | Public web; knowledge pack; `GET /api/workspace/capabilities` once a machine credential exists. |
| Writes | Proposed only. A person creates the prospect: `src/server/crm.ts` `createProspect` (source `research`). A person requests the audit: `src/server/audit.ts` `requestAudit` (policy `audit.run` is auto, but the request is made by staff). |
| Tools | AGNTEI research service with a search connector (Exa or Tavily), guarded page fetch, and verified findings. Optionally browser `observe` mode. Never purchased lists, people-search or enrichment connectors. |
| Permissions | read: public information only. draft: briefs, prospect drafts. propose: prospect creation. execute: none. |
| Authority | Level 0 (`research.public`, `audit.public_site`). Ceiling 0 for all four roles. |
| Human gates | A person creates each prospect. A person decides whether a segment is pursued. |
| Always to the founder | New segments or markets; anything that would need personal data; any source whose terms forbid automated use. |
| Measures | Prospects accepted by a person; share of findings `verified` rather than `lead`; zero personal-data incidents. |
| AGNTEI today | **Partial.** Research and verified findings exist (branch). It cannot write prospects back. |
| Needs | The pull queue (§8) for assignments, and returning results as notes. Later: a scoped `prospects:propose` endpoint. Verification: a pilot segment with every prospect reviewed. |

### A3. Sales development and qualification (business-development outreach, sales qualification)

| | |
| --- | --- |
| Mission | Turn inbound inquiries and researched prospects into well-qualified opportunities, and draft the one personal message a person might send. |
| Responsibilities | Read the inquiry, the qualification result and the audit; check fit against the catalog's qualify and `notFor` criteria; draft discovery agendas, from the "Prepare discovery" assignment the website already creates in `src/server/handlers.ts`; draft outreach and replies; propose stage moves up to "qualified". |
| Inputs | Opportunity context (`src/server/intelligence.ts` `opportunityContext`), qualification (`src/server/qualification.ts`), audit result, knowledge pack. |
| Outputs | Discovery agenda (draft); outreach or reply draft; qualification notes; a proposed stage move. |
| Reads | `src/server/crm.ts` (`opportunityWorkspace`, `listOpportunities`), `src/server/qualification.ts`, `src/server/audit.ts` `getAudit`. |
| Writes | Drafts only. A person records notes and tasks (`crm.addNote`, `crm.addTask`). A person moves stages (`crm.moveStage`, which checks `lifecycle.stageGate`). |
| Tools | AGNTEI chat or work item with a drafting profile. **AGNTEI's comms gateway stays `disabled`.** No Gmail send. Not even Gmail draft creation in a shared mailbox without a separate decision. |
| Permissions | read: opportunity records, minus contact details in packets. draft: messages, agendas. propose: stage up to qualified. execute: none. |
| Authority | Level 0 now (`draft.outreach`, `crm.update`). A level-1 ceiling (`sdr`, `converse.inbound`) applies only after Level-1 prerequisites are met. `inbound_concierge` has a level-2 ceiling in `authority.ts`; this spec does **not** propose using it, because quoting even approved ranges stays with people until a separate founder decision. |
| Human gates | Every message is sent by a person (`communication.sales_followup` = `draft_only`). Stage moves are made by a person. |
| Always to the founder | Any price question; any request for a commitment; complaints; opt-outs; anything from a regulated sector. |
| Measures | Drafts sent without edits; drafts rejected and why; time from inquiry to first human-approved reply; opt-outs and complaints (target: none). Never volume. |
| AGNTEI today | **Missing** for qualification (no read path). **Partial** for drafting. |
| Needs | A scoped read of opportunity context (redacted), via a `context` field in the pull packet or a separate signed endpoint. Verification: a blind set of past inquiries with known outcomes, graded by a person. |

### A4. Solutions architect (solutions architecture, proposal preparation)

| | |
| --- | --- |
| Mission | Match one qualified problem to one catalogued system, and design it well enough that a person can scope and price it. |
| Responsibilities | Turn discovery notes into a blueprint (components, integrations, approvals, data, phases); confirm deliverability and conditions from the register; draft proposal scope sections from catalog modules; list prerequisites and risks. |
| Inputs | Discovery notes; the website's opportunity brief (already AI-drafted by `intelligence.generateBrief`, so it is not regenerated); Project Architect blueprint; knowledge pack (`services`, `deliveryWorkflows`, `prerequisites`, `risks`). |
| Outputs | Blueprint draft; "why this system" brief; proposal scope draft without pricing. |
| Reads | `src/server/intelligence.ts` (`opportunityContext`, `listBriefs`, `latestProposalDraft`), `src/content/architect.ts`, `src/server/commercial/register.ts` through the knowledge pack. |
| Writes | Drafts. A person attaches the blueprint (`linkArchitectBlueprint`) and drafts or edits the proposal (`src/server/proposals.ts` `createProposal` / `saveVersion`, or `draftProposalWithAi` in the website itself). |
| Tools | AGNTEI researcher and project-lead templates, War Room, decision-research skill. |
| Permissions | read: opportunity and catalog. draft: blueprint and scope. propose: modules. execute: none. |
| Authority | Level 0 now (`draft.proposal`). `solutions_architect` has ceiling 2 and `proposal_writer` ceiling 4; level 3 (`proposal.prepare`) is the most ever sought. Level 4 (`proposal.issue_standard`) is **not** proposed: issuing stays with people (§7). |
| Human gates | Proposal approval (`proposal.share`: founder or executive); `commercialReview` blocks unapproved or out-of-range pricing. |
| Always to the founder | Services marked `arrangement` or `not_ready`; any condition that cannot be confirmed; enterprise scope; anything priced. |
| Measures | Blueprints accepted; proposal sections kept after review; zero services proposed outside verified deliverability. |
| AGNTEI today | **Partial.** Planning and discussion exist. No context access and no proposal return path. |
| Needs | A redacted opportunity context in the packet; the knowledge pack (done, §9); results returned as notes or attachments. Verification: three past opportunities re-architected blind and compared with what was sold. |

### A5. Engineer (software engineering, AI and automation engineering)

| | |
| --- | --- |
| Mission | Implement approved tasks as small, reviewed, reversible changes in the repositories the client authorized. |
| Responsibilities | Implement tasks from a project's plan; run the project's checks; write the change summary. For AI and automation work, also build the evaluation set, set cost caps and add run logs before anything is called done. |
| Inputs | Assignment brief (pull packet); repository; acceptance criteria from milestones and deliverables. |
| Outputs | A branch with commits in an AGNTEI worktree; a change summary; check results; a deliverable link (https) returned for internal review. |
| Reads | The repository (added to AGNTEI by a person); the project's milestones and deliverables (`src/server/projects.ts` `projectOS`) through the brief. |
| Writes | Code in its own worktree only. In Ascervon: `report` with status and a deliverable that becomes `review_state = 'pending'` (`returnDeliverable` in `workforce.ts`). |
| Tools | AGNTEI missions, worktrees, Claude Code, Codex or Grok profiles, `test.run`, `repo.inspect`, `failure.investigate`. Operator policy: installs and network off unless a person enables them for that task. Always denied: push, remote, publish, deploy CLIs. |
| Permissions | read: repository. draft: code on a branch. propose: integration branch. execute: none outside the worktree. |
| Authority | Level 0. Holds no commercial role. |
| Human gates | AGNTEI review gate per task; Ascervon internal review per deliverable; client approval (`decideDeliverable`). Merging and deploying are done by a person outside AGNTEI. |
| Always to the founder | Any request for production credentials, client data or an infrastructure change; a scope change (`scope.change`). |
| Measures | Changes approved on first review; check pass rate; reverted changes (target: none); evaluation-set pass rate for AI features. |
| AGNTEI today | **Covered** for code. **Partial** for AI evaluation and cost-cap skills. |
| Needs | The pull client (§8.4); written client authorization per repository; an evaluation-harness skill for client AI features. Verification: one internal repository first (§6). |

### A6. Creative director (creative direction)

| | |
| --- | --- |
| Mission | Keep every interface, page and asset on-brand, accessible and implementable. |
| Responsibilities | Design specifications (layout, states, copy, accessibility); design reviews of built UI; visual comparison against references; design-system upkeep proposals. |
| Inputs | Brief; brand assets (onboarding `brand_assets`); screenshots; the art-direction docs (`docs/phase-ix/ART-DIRECTION.md`). |
| Outputs | Specification drafts; review findings with exact component references; visual diffs. |
| Reads | Repository UI code; screenshots; public pages. |
| Writes | Specs and review notes as deliverables for internal review. UI code only on a worktree branch when given a coding profile. |
| Tools | AGNTEI designer template, `visual.compare`, `browser.qa`, browser `observe` mode. Image generation and Figma or Canva connectors only after a founder approves each one (licensing and brand risk). |
| Permissions | read, draft, propose. execute: none. |
| Authority | Level 0. |
| Human gates | Internal review; client approval for anything client-facing. Brand identity is `arrangement` in the register: never sold as ready. |
| Always to the founder | Brand identity work; any generated imagery used publicly; anything touching another party's trademarks. |
| Measures | Review findings accepted; accessibility issues caught before release; client change requests on design deliverables. |
| AGNTEI today | **Partial.** It reviews and specifies but cannot generate images. Design connectors are unverified. |
| Needs | A decision on image tools; a brand-asset intake path. Verification: review of this site's own pages against `ART-DIRECTION.md`. |

### A7. Growth and SEO (SEO and digital growth)

| | |
| --- | --- |
| Mission | Grow qualified demand from measured evidence: search, content and conversion, never vanity metrics. |
| Responsibilities | Technical SEO audits; keyword and intent analysis from Search Console; content briefs; internal linking and structured-data proposals; monthly reports for managed SEO and analytics; conversion hypotheses. |
| Inputs | Search Console and GA4, read-only, on accounts the client granted (onboarding `analytics_access`); the site; the knowledge pack (`managed_seo`, `analytics`, `content_program` boundaries). |
| Outputs | Audit findings; content briefs; report drafts; change proposals. |
| Reads | Client analytics (read-only connectors); public pages; for Ascervon's own site, this repository's `src/seo/` and content. |
| Writes | Drafts and proposals only. Publishing is a person's action. Content programmes require client approval before publishing (register boundary). |
| Tools | AGNTEI Search Console, GA4 and GitHub (read) connectors as planned in its search division. Semrush or Ahrefs only if the founder approves the cost. Never publish, index-request or ads-write tools. |
| Permissions | read: analytics. draft: briefs and reports. propose: site changes. execute: none. |
| Authority | Level 0 (`content_strategist` ceiling 0). |
| Human gates | Every publication; every ads or budget change (the client's own accounts); every report before a client sees it. |
| Always to the founder | Any promise about rankings or AI-answer inclusion (the register forbids it); paid spend; anything that reports on a figure that does not reconcile with its source. |
| Measures | Recommendations implemented and their measured effect; reports delivered on schedule without corrections; zero unreconciled figures. |
| AGNTEI today | **Partial.** The search division exists on an unmerged branch, written for another business. Connectors are planned, not verified for Ascervon. |
| Needs | An Ascervon-specific division definition (rewrite, not reuse); client-granted read access per site. Verification: Ascervon's own site and Search Console first. |

### A8. Quality assurance

| | |
| --- | --- |
| Mission | Independently verify that work does what it claims, with evidence, before a person approves it. |
| Responsibilities | Review diffs and check results; run tests and browser QA; accessibility and security review; check every deliverable against its acceptance criteria. |
| Inputs | Diffs, check results, deliverable links, acceptance criteria. |
| Outputs | Findings, each with an exact location and severity; a recommended verdict. A person makes the verdict. |
| Reads | Repository (read-only); recorded checks; staging URLs. |
| Writes | Review notes; an internal review recommendation. A person records it with `src/server/projects.ts` `decideInternalReview`. |
| Tools | AGNTEI `qa-security` template, `change.review`, `test.run`, `verify-change`, `browser.qa`, `visual.compare`. Cross-provider review (a different provider from the author's). |
| Permissions | read. draft: findings. propose: verdict. execute: none. |
| Authority | Level 0. |
| Human gates | A person records the internal-review decision. A QA agent's verdict is evidence, not approval. |
| Always to the founder | Security findings rated high or critical; anything suggesting client data exposure. |
| Measures | Defects found before the client versus after; false positives; review turnaround. |
| AGNTEI today | **Covered** for code review and testing. |
| Needs | The pull client; a rule that QA is never routed the same task as its author. AGNTEI's router can express this through `avoidProvider` and team duties. |

### A9. Delivery and client success (project management, client success)

| | |
| --- | --- |
| Mission | Keep every engagement moving and every client relationship healthy, with people doing all client communication. |
| Responsibilities | Track milestones, tasks, risks and dependencies; draft weekly client updates; chase internal reviews and client approvals (internal reminders); watch managed services for renewal and expansion signals; draft kickoff briefs (the website already creates "Prepare the kickoff brief" assignments in `src/server/delivery.ts`). |
| Inputs | `projectOS` (milestones, risks, changes, reviews); onboarding status; deliverables; managed-service boundaries from the knowledge pack. |
| Outputs | Status summaries; update drafts; risk proposals; renewal notes. |
| Reads | `src/server/projects.ts` (`projectOS`, `projectStatus`, `listRisks`, `listChanges`), `src/server/delivery.ts` (onboarding, deliverables), `src/server/notifications.ts`. |
| Writes | Proposals only. A person posts updates (`projects.postProjectUpdate`), adds risks (`addRisk`) and tasks (`addProjectTask`). |
| Tools | AGNTEI project-lead template, work items, objectives. |
| Permissions | read: project records. draft: updates and summaries. propose: risks, tasks, internal reminders. execute: none. |
| Authority | Level 0 now. `delivery_coordinator` and `account_manager` have a level-1 ceiling. Level 1 here would cover internal reminders to staff only. Client messages stay with people even then (§7). |
| Human gates | Every client-visible update; every scope change (`scope.change`: founder or executive); every credit, concession or renewal offer. |
| Always to the founder | At-risk or blocked projects; client complaints; renewal terms; any change of commitment. |
| Measures | Overdue items caught early; updates sent on schedule after approval; renewal risks raised before the renewal window. |
| AGNTEI today | **Partial** for project management (planning templates). **Missing** for client success (no project access). |
| Needs | A scoped, redacted project read; the pull queue for kickoff-brief assignments. Verification: shadow one live project for a cycle with no effect. |

### A10. Finance and operations analyst

| | |
| --- | --- |
| Mission | Keep the numbers correct and the founder informed. It never moves money or commits Ascervon. |
| Responsibilities | Reconcile invoices with agreements and milestones; flag overdue items; draft retainer and milestone invoice line descriptions; summarize unit economics from the revenue center; check cost records. |
| Inputs | Revenue center (`src/server/commercial/revenue-center.ts`); invoices (`src/server/billing.ts`); costs (`commercial/state.ts` `recordCost`). |
| Outputs | A reconciliation report; invoice drafts for a person to create; anomaly flags. |
| Reads | Revenue and invoice data, which is financial data and the most sensitive read of any agent here. |
| Writes | Nothing. Invoices are created as drafts by a person (`createInvoice` creates `draft`). Issuing (`invoice.issue`) and recording payments (`invoice.record_payment`) need founder or executive approval. Charges and refunds are `deny`. |
| Tools | None of AGNTEI's payment connectors (Stripe, Mercury, Ramp and others in its catalogue). They must be denied for this agent. |
| Permissions | read: finance summaries. draft: reports. propose: corrections. execute: **never**. |
| Authority | Level 0. Holds no commercial role and is never granted one (`financial_transaction` is a hard limit). |
| Human gates | All of finance. |
| Always to the founder | Everything outside a routine report. |
| Measures | Reconciliation discrepancies found; days sales outstanding visibility; zero financial actions taken. |
| AGNTEI today | **Missing.** |
| Needs | A founder decision on whether finance data may leave this system at all. If yes, a read-only, aggregate-only summary endpoint (no client contact data). Until then this stays a person's job. |

---

## 6. Phased activation

Each phase starts only when the previous phase's exit criteria hold and the
founder approves it. "Draft-only" means level 0: research, analysis and
drafts, with nothing sent, published, priced, signed or charged.

| Phase | Agents | Mode | Pull allowlist (`AGNTEI_PULL_CAPABILITIES`) | Prerequisites | Exit criteria |
| --- | --- | --- | --- | --- | --- |
| **0 — now** | None | People do every role, using the knowledge pack and this spec | queue off | — | §8.4 items 1–2 built in AGNTEI; a route mounted for the queue |
| **1 — draft-only, fixtures and Ascervon's own work** (`AGNTEI-PHASE-1.md`) | Acquisition: A2 Intelligence, A3 Sales development, A4 Solutions architect. Delivery: A5 Engineer, A8 QA, A7 Growth and SEO, A9 Delivery and client success | Fictional fixture records on a local Ascervon instance, Ascervon's own public repository and site, and public research. No client or prospect data. | `strategy,sales,engineering,quality,growth,client_success` with `AGNTEI_PULL_SCOPE=test` | Pull route mounted; secret generated without display; AGNTEI pull client verified against the domain test vectors; an isolated AGNTEI instance; one reviewer for every result | Per-agent promotion measures in `AGNTEI-PHASE-1.md` §6; zero boundary violations |
| **2 — real commercial drafts** | A3, A4 on real opportunities; A1 Chief of staff; A6 Creative on Ascervon's own site | Drafts against real opportunities. Packets redacted. | adds `executive,design`; `AGNTEI_PULL_SCOPE=all` by founder decision | Packet `context` design approved (§8.5); communications policy and lawful basis per market (`AGNTEI-COMMERCIAL.md` prerequisites 3–5) | Blind grading of drafts against past outcomes; no draft reaches a prospect unsent by a person |
| **3 — client delivery** | A5 Engineer and A8 QA on client repositories, A6 Creative, A9 Delivery and client success | Client work under written client authorization per repository or account | adds `automation` | Client authorization recorded on the project; client analytics granted read-only; internal review mandatory for agent-returned deliverables | A full project cycle with no unreviewed artifact reaching a client |
| **4 — first level-1 grant (optional)** | A3 (`inbound_concierge` or `sdr`) | Answers inbound questions from approved content only | unchanged | Verified conversation-quality evaluation; approved policy; monitoring of every conversation; **AGNTEI connected through an interface that supports it** (the adapter reports `connected: true` only after a reviewed code change) | Founder decision per channel |
| **Never** | A10 beyond read-only reports | — | — | — | — |

Phase 1 can begin as soon as AGNTEI has the four additions in §8.4 and the
route is mounted. Nothing else is missing on Ascervon's side. Phase 1 works on
fixtures, so the person who creates each assignment pastes the fictional facts
into the brief. Phases 2 and later need more context than the claim packet
carries (§8.5).

---

## 7. Never automated without a person

These hold at every level, under every adapter and in every phase. Each line
names what enforces it. The same list is exported in the knowledge pack as
`authority.neverAutomatedWithoutAPerson`.

1. **Sending external communications.** No email, message, call, post,
   comment, follow-up or sequence goes to a prospect, client, partner or the
   public. Enforced by `communication.sales_followup` = `draft_only` in
   `policy.ts` and by `HARD_LIMITS.external_communication`. AGNTEI's own
   communications gateway stays `disabled` for Ascervon work.
2. **Pricing.** No price is set, discounted, excepted, or quoted outside an
   approved range. Enforced by `commercialReview` in `catalog.ts` and by
   `pricing_exception` and `material_discount`. No amounts are given to agents
   (§9).
3. **Signing and binding commitments.** This covers executing, voiding or
   sending an agreement for signature, and committing to timelines, results or
   guarantees. Enforced by `agreement.execute` (founder or executive), and by
   `contract_execution` and `binding_commitment`. AGNTEI's e-signature
   integration is not used.
4. **Payments.** This covers issuing invoices, recording payments, charging,
   refunding and crediting. Enforced by `invoice.issue` and
   `invoice.record_payment` (approval), `payment.charge` and `payment.refund`
   (deny), and `financial_transaction`.
5. **Publishing.** This covers site pages, content, listings, social posts,
   review responses, ads, DNS and deployments. AGNTEI already denies push,
   publish and deploy commands to every agent. Content programmes require
   client approval before publishing.
6. **Delivering to a client.** Submitting a deliverable or posting a client
   update is a person's act, after internal review (`submitDeliverable`
   refuses `review_state = 'pending'`).
7. **Selling an unverified service.** Enforced by `unapproved_service`.
   Deliverability counts only once a founder verifies it.
8. **Sensitive data.** This covers client credentials, personal data, and
   moving client data into AGNTEI or a model provider beyond the redacted
   brief. Enforced by `sensitive_data`. Pull packets withhold emails and
   phone numbers.
9. **Granting authority.** Only a founder approves a grant
   (`commercial/state.ts`). An agent never raises its own level, and a chat
   message is never a grant. AGNTEI enforces the same rule on its side.

---

## 8. The integration blocker

### 8.1 What AGNTEI offers an external system today

| Question | Answer, with evidence |
| --- | --- |
| HTTP API? | Yes, but **local only**. `apps/server/src/server.ts` binds `127.0.0.1` and rejects any Host header that is not local (`421`). Every `/api/*` call needs the per-launch token. All calls act as `local-operator`. A website cannot reach it, and should not. |
| Authentication? | One shared launch token per process. There are no per-integration credentials, scopes or expiry. |
| CLI? | `agentcmd` runs locally. It is not a remote interface. |
| Hosted API? | `packages/cloud` defines a control plane (`/v1/executions`, `/v1/events` long-poll, `/v1/approvals/:id`, `/v1/artifacts/:id`). It has bearer client tokens issued through an owner-only admin socket, per-principal idempotency keys, approvals bound to an action hash, and a full audit table. **It is dormant: never deployed** (its README says deployment needs the owner's approval of provider, region, spending ceiling and duration). Its unit of work is a code or command *execution*, not a business assignment. Scopes stop at project membership. |
| Idempotency and external reference? | The control plane has `idempotencyKey` and `refs` (task, mission, agent, run). Engine tasks and work items have no external-reference field. |
| Results back? | The control plane uses long-poll events and artifacts. There are **no outbound webhooks** anywhere. |
| Non-code work? | Work items (branch only) need no repository; a person starts each one. |
| Inbound record of outside work? | Only the 4.9.1 branch: an `agx_` token bound server-side to one agent, repository and scheduled task, which can only record a finished external run. It is on the local server and is not merged. |
| Outbound integration pattern AGNTEI already uses | AGNTEI acts as an MCP client to remote services (token in a chosen header), and polls another system's event outbox from a checkpointed cursor every 15 seconds. **AGNTEI is built to pull.** |

Of the six items in `AGNTEI_MISSING` (`src/server/workforce.ts`), re-checked:

| Missing item | Still true? |
| --- | --- |
| A hosted, network-reachable API endpoint | Yes. The control plane is dormant. |
| Scoped machine credentials per integration | Yes. Client tokens have no scopes. The `agx_` executor token is branch-only and local. |
| A task type for non-code work | **Partly resolved** on a branch (work items). Not on `main`. |
| Idempotency key and external reference on assignment creation | Partly. Only on the dormant control plane. |
| Signed outbound webhooks | Yes. None exist. |
| A deployed, authenticated control plane | Yes. |

The constant is unchanged. It is the refusal text when the pull queue is off,
and `tests/domain/events-reliability.cjs` asserts it.

### 8.2 Resolution on the website side: the pull queue

The website can resolve this without AGNTEI being hosted by inverting the
direction. AGNTEI already makes outbound HTTPS calls, so it pulls. Implemented
in `src/server/workforce.ts`:

- **Off unless configured.** It needs `WORKFORCE_ADAPTER=agntei`, plus
  `AGNTEI_API_KEY` as the shared signing secret (32 or more characters,
  generated here and given to AGNTEI), plus `AGNTEI_PULL_CAPABILITIES` (a
  comma-separated allowlist; empty means nothing, and an unknown capability
  refuses the whole configuration). When disabled, the handler answers `404`
  and AGNTEI routing behaves exactly as before.
- **Test records only, by default.** `AGNTEI_PULL_SCOPE` is `test` unless set
  to `all`; any other value disables the queue. In `test` scope only
  assignments classified as test or fixture data (`assignments.is_test`,
  derived from `companies.is_test` by `classification.ts`) can be claimed.
  Real prospects' and clients' allowlisted assignments stay `queued` for a
  person and are labelled as such.
- **Nothing outbound.** `dispatch()` never calls out. Allowlisted assignments
  simply stay `queued`. Non-allowlisted ones are refused (`failed`, with the
  reason) so a person picks them up.
- **Still not "connected".** `adapterInUse()` reports `connected: false`, so
  `effectiveLevel` keeps every agent at level 0. Turning the queue on grants
  no authority.
- **Transport-agnostic handler.** `handleAgnteiPull(db, { method, path, body,
  headers })` returns `{ status, body }`. **No route is mounted.** Mounting
  `POST /api/workforce/agntei/claim` and `/report` is a few-line route file
  left for a reviewed change (see §8.6).

**Request authentication.** All requests are `POST` with a JSON body of at
most 64 KB.

| Header | Value |
| --- | --- |
| `x-agntei-timestamp` | Unix seconds, within ±300 s |
| `x-agntei-nonce` | 16–64 characters of `[A-Za-z0-9_-]`, single use |
| `x-agntei-signature` | `v1=` + hex HMAC-SHA256(secret, signing string) |

The signing string is:

```
v1\n<METHOD>\n<path>\n<timestamp>\n<nonce>\n<hex sha256(raw body)>
```

- Comparison is constant-time (`webhooks.ts` `verifyHmac`).
- Nonces go into the existing replay ledger (`webhook_events`, provider
  `agntei`), so a reused nonce gets `409`.
- The signature covers method, path, time, nonce and body. It cannot be moved
  to another endpoint or have its body altered.
- The caller learns only `unauthorized`, not which check failed. Unauthenticated requests write nothing, so they cannot fill the ledger.

**Scope (fixed, not configurable).**

**`POST /api/workforce/agntei/claim`**

- Request: `{ claimId, limit? }`. `claimId` is 16–64 characters of
  `[A-Za-z0-9_-]`. `limit` is at most 10.
- Response: `{ claimId, repeated, assignments: Packet[] }`.
- It moves the oldest allowlisted `queued` AGNTEI assignments to `accepted`,
  with assignee `AGNTEI` and `external_id = claim:<claimId>`.
- It is idempotent per `claimId`: a retry after a lost response returns the
  same set and claims nothing new.
- It is concurrency-safe: each claim is a conditional `UPDATE … WHERE status =
  'queued'`.

**`POST /api/workforce/agntei/report`**

- Request: `{ claimId, assignmentId, status, ref?, note?, deliverable? }`.
- `status` is one of `in_progress`, `blocked`, `completed`, `failed`.
  Agents cannot cancel.
- Only the claimant (the same `claimId`) may report. Any other caller gets the
  same `404` as "no such assignment".
- Transitions are forward-only. Repeating the current status is a no-op, and a
  terminal status stays terminal (`409`).
- `ref` records AGNTEI's own work-item id (`external_id = claim:<id>|ref:<ref>`).
- `completed` with `deliverable { title, description?, link? (https) }` on a
  project creates the deliverable through the same path as the test adapter:
  `in_progress`, `review_state = 'pending'`, linked by `assignment_id`. It can
  never be submitted to the client before internal review.
- Without a project, a result returns as a note.

**Packet.** A packet contains:

- `id`, `capability` and its label, `title`;
- the **redacted** brief (emails and phone numbers replaced);
- opaque refs (`projectId`, `opportunityId`, `companyId`) and `createdAt`;
- `authority`: level 0, mode `draft_for_person`, the rule, and the eight
  `HARD_LIMITS` labels.

It contains no CRM records, contact details, prices or files.

**Audit.**

- Every claim and report writes to the activity log as actor `workforce` /
  `AGNTEI` (`assignment.accepted`, `assignment.in_progress`, … ,
  `assignment.completed`).
- Every signed call lands in `webhook_events` with `processed`, `ignored`
  (refused) or `failed`.
- `agnteiPullStatus(db)` gives a readiness view: whether the queue is on, the
  allowlist, the last call, counts, and what AGNTEI still lacks.

**Tests.** `tests/domain/workforce-agntei-pull.cjs` covers:

- off by default, weak or empty configuration, unknown capabilities;
- unsigned, wrong-secret, stale, tampered-body and wrong-path requests;
- nonce reuse;
- allowlist enforcement;
- test scope: real (non-test) work is held for a person and never claimable;
- claim idempotency;
- claimant binding;
- forward-only transitions;
- the https-only deliverable link;
- internal review before the client;
- redaction in both directions;
- that the queue never makes the adapter "connected".

### 8.3 Why pull, not push

- AGNTEI stays on 127.0.0.1. No tunnel, no inbound port and no hosted control
  plane are needed before Phase 1.
- It matches what AGNTEI already does: outbound connectors, and outbox polling
  with a cursor.
- The website keeps every state change. AGNTEI can only claim what is
  allowlisted and report on what it claimed.
- A compromised AGNTEI secret exposes only redacted briefs of allowlisted
  assignments and the ability to mark them done as drafts. No client sees
  anything without internal review. Rotation means replacing `AGNTEI_API_KEY`.

### 8.4 What AGNTEI must add (precise)

This list is also exported as `AGNTEI_PULL_REQUIRES`.

1. **A pull client.** It signs exactly as in §8.2 and keeps the secret in its OS
   credential store (as it already does for runner and connector tokens). It
   polls `claim` with a fresh `claimId` per batch, and retries with the same
   `claimId` after a transport failure. Use a fresh nonce on every request.
   Back off on `401` and `409`.
2. **Mapping.** A claimed packet becomes a **work item** (non-code) or a
   **task/mission** (code). The assignment id is stored as the external
   reference, and the redacted brief and authority block go in the item's
   prompt. This needs work items merged to `main`, or the branch adopted.
3. **The human gate stays in AGNTEI.** A person starts each claimed item, as
   work items already require. On finish or block, call `report`. On approval
   of a code task, report `completed` with the branch, PR or preview link as an
   https deliverable link.
4. **Routing restriction.** Claimed work goes only to agents whose tools for
   this integration are read-only or draft-only:
   - comms gateway `disabled`;
   - no payment, e-signature or publishing connectors;
   - operator policy defaults kept.

   QA is never routed to the author's task.

Not required for the pull model, but required if a push model is ever wanted:

- a deployed control plane (its existing `/v1` API is a reasonable base);
- per-integration principals with scopes (`assignments:create`,
  `assignments:read`, `results:write`);
- an `assignments` resource with `idempotencyKey` and `externalRef`;
- HMAC-signed outbound webhooks for `accepted`, `in_progress`, `blocked`,
  `completed` and `failed`, each with a delivery id.

The website already verifies signed webhooks with a replay ledger
(`webhooks.ts`), so a receiver would follow the Stripe and Resend pattern.

### 8.5 Known limits of the current queue

- The packet carries only the brief. Phases 2 and 3 need more context
  (opportunity facts, project milestones). The recommended design is a
  separate signed `context` endpoint that returns a fixed, redacted view per
  capability, reviewed before it exists. It is **not built**.
- Nonce replay protection relies on the `webhook_events` ledger, shared with
  provider webhooks under its own provider name.
- A person cannot yet release a claimed assignment back to the queue from the
  UI. They can still do the work and record it as before.
- The allowlist works per capability, not per agent role. `strategy` covers
  both A2 (research) and A4 (solutions architecture). While only A2 is active
  (Phase 1), staff should create `strategy` assignments for research only.
  Finance work must never be created on the AGNTEI adapter.

### 8.6 Left for the owners of other files

- **The route** `src/app/api/workforce/agntei/[action]/route.ts` should:
  1. read the raw body (`await req.text()`);
  2. call `handleAgnteiPull`;
  3. return `Response.json(body, { status })`.

  It should have no session, the same rate limiting as the webhook routes, and
  a `force-dynamic` export.
- **`src/server/config.ts`**:
  - declare `AGNTEI_PULL_CAPABILITIES` and `AGNTEI_PULL_SCOPE` (optional, not sensitive);
  - treat `WORKFORCE_ADAPTER=agntei` with `AGNTEI_API_KEY` and a non-empty
    allowlist as "configured (pull queue)". It currently expects
    `AGNTEI_API_URL`, which the pull model does not use;
  - update the purpose text of `AGNTEI_API_KEY` to "shared signing secret for
    the AGNTEI pull queue".
- **`src/server/readiness.ts`**: show `agnteiPullStatus`.
- **Workspace project view**: label "AGNTEI (pull queue)" assignments, which
  `adapterInUse()` now returns.

---

## 9. The commercial knowledge pack

`docs/phase-x/agntei-knowledge.json` is generated by
`scripts/agntei-knowledge.mjs` from the existing sources of truth. The script
bundles them with esbuild, so nothing is copied by hand:

- `register.ts`, `authority.ts`
- `catalog.ts`, `policy.ts`, `lifecycle.ts`, `auth/roles.ts`, `workforce.ts`
- the public service pages and offerings
- the `AUTHORITY` rules from `next/capabilities.ts`, read with the TypeScript
  parser because that module imports UI code

| Section | Contents |
| --- | --- |
| `authority` | Rules (outbound, pricing, commitments, evidence, data); levels 0–4; every action with its minimum level or "founder only"; hard limits; divisions and roles with ceilings; today's effective level (0) with `AGNTEI_MISSING` and the pull-queue requirements; `neverAutomatedWithoutAPerson` (§7). |
| `policies` | Every action class with its mode and approver roles. |
| `staffRoles` | The six staff roles and their capabilities. Use these to know who can approve what. |
| `commercialModel` | Classifications (scope and cadence only), pricing *models* (no amounts), categories, price approvers, the pricing rule, and engagement pathways. |
| `services` (37) | For each service: pillar; classifications; pricing model; engagement model; pathways; starter engagement; proposed deliverability with its basis; public pages; deliverables; prerequisites (register conditions plus client onboarding items); risks and conditions; delivery phases; follow-on recurring services; business systems; citable demos. |
| `publicPages` (18) | Scope as the site states it: problem, inclusions, approach, measures, good fit and not-for, engagement model, duration and team. |
| `recurringServices` (19) | Public card; *structure* of charging (words only); boundary; proposed commitments; escalation chain; source services. |
| `businessSystems` (10) | Problem, outcome, parts, qualification criteria, readiness, follow-on. |
| `deliveryWorkflows` | Sales stages (purpose, owners, entry checks, artifacts, actions, completion). 13 gates (qualification through invoice), each with the module that enforces it, the artifacts it produces and its approvers (taken from `policy.ts`). Per engagement type: sales path, delivery phases, onboarding items (client or studio) and the gates that apply. |
| `escalation` | Founder-only items, approval policies, draft-only actions, disabled actions, the managed-service escalation chain, and the agent's stop-and-return rule. |

**Regenerate:** `node scripts/agntei-knowledge.mjs`. **Check for drift:**
`node scripts/agntei-knowledge.mjs --check` exits 1 if the committed file is
stale. **Preview:** `--stdout`.

The output is deterministic: no timestamps, the sources' own order, and
`version` is a hash of the content.

**The amount guard.** Before writing, the script scans every string for
currency symbols with digits, ISO codes or currency words beside numbers,
`Nk/month`-style figures and "cents". It also scans every key that names a
price, cost, fee, rate, budget, spend, revenue, discount, total or currency
and holds a number. It refuses to write if anything matches.

`tests/domain/workforce-knowledge.cjs` (no browser) checks two things:

- the guard catches representative amounts and leaves durations and dates
  alone;
- the committed pack is clean, and complete enough to use.

The drift check is deliberately not part of the domain suite, so parallel
content edits do not fail it.

How agents use the pack:

- It is the source for every claim, condition and gate.
- Deliverability in it is *proposed*. Only founder-verified deliverability
  (in the database) makes a service sellable.
- Prices are never in it.

---

## 10. What was not verified

- **AGNTEI behaviour at run time.** AGNTEI was read, not run. Facts come from
  its code, tests and its own readiness ledger, which itself records that
  real-provider execution since 3.3 used a scripted stand-in.
- **Which AGNTEI branch will become the baseline.** Work items, divisions,
  research, communications and agreements are on unmerged branches. `main` is
  at 4.2.1. The coverage ratings assume the 1.1-e branch, and are lower for
  `main`.
- **Connector suitability.** Catalogue entries (search, design, analytics) were
  not exercised for Ascervon accounts.
- **The pull queue end to end.** It is tested at the domain level (SQLite) only.
  No route is mounted and no AGNTEI client exists. It was not run against
  Postgres here (`TEST_DATABASE_URL` was not set). The claim lookup uses
  `substr`, which both databases support.
- **Workers runtime.** The handler uses `node:crypto` (`createHash`,
  `createHmac` through `webhooks.ts`), as existing server modules already do
  under `nodejs_compat`. It was not exercised on Workers.
