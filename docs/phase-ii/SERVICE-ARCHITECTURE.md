# Service architecture reconciliation

Phase II, F-14D-P2A §06 to §08. **Status: proposal for founder review.**
Nothing in this document is activated. No code, register entry, page or catalog row
was changed while writing it.

This repository is public. This document contains no prices, rates, margins, budgets,
discounts, private commercial terms, credentials or security details. Pricing comes
only from the private commercial desk, and a service is sold only after a founder has
verified that it can be delivered. Market observations are marked **(assumption)** where
nothing in this repository supports them.

> Location note: `docs/handoff/NEXT-ACTIONS.md` item 6 suggested
> `docs/creative-phase-ii/SERVICE-ARCHITECTURE.md`. This file was placed in
> `docs/phase-ii/` as instructed for this task. Neither path exists elsewhere.

## Contents

1. [Summary](#1-summary)
2. [Current architecture: inventory](#2-current-architecture-inventory)
3. [Overlaps and gaps](#3-overlaps-and-gaps)
4. [Reconciliation of every proposed capability (§08)](#4-reconciliation-of-every-proposed-capability-08)
5. [Target architecture](#5-target-architecture)
6. [Industry prioritisation](#6-industry-prioritisation)
7. [Integration plan](#7-integration-plan)
8. [Open founder decisions](#8-open-founder-decisions)
9. [Verification and activation gates](#9-verification-and-activation-gates)
10. [Relationship to Ascervon Labs](#10-relationship-to-ascervon-labs)

---

## 1. Summary

- **Pillars preserved.** BUILD. AUTOMATE. GROW. stay the only three pillars.
  **Ascervon Creative** is proposed as a *practice label* inside them, with no new
  entity, infrastructure, register or brand system. Each Creative capability has a home
  pillar (four under BUILD, five under GROW, one cross-practice method). It uses the same
  register, CRM, proposals, agreements and client portal.
- **58 proposals reviewed.** The addendum names 12 BUILD, 15 AUTOMATE, 13 GROW and 18
  Creative items. After merging duplicates, the target is **57 differentiated
  capabilities**:
  - 24 existing as they are;
  - 8 existing capabilities expanded;
  - 21 newly proposed;
  - 4 held (not offered yet).

  That leaves **53 on the active track**. Every new or expanded capability passes the
  gates in §9 before anyone can sell it.
- **By pillar:**

  | Pillar | Capabilities | Breakdown |
  | --- | --- | --- |
  | BUILD | 17 | 8 existing, 2 expanded, 6 proposed, 1 held |
  | AUTOMATE | 17 | 7 existing, 3 expanded, 6 proposed, 1 held |
  | GROW | 13 | 7 existing, 3 expanded, 2 proposed, 1 held |
  | Ascervon Creative | 10 | 2 existing, 7 proposed, 1 held |
- **Routes.** No new route is built now (Directive §C: plan now, build later; the six
  Stage 3 flagships come first). Up to **14 new service routes** are proposed in two
  waves, plus an optional `/creative` practice page and one new flagship industry page.
  Everything else becomes a section on an existing page.
- **Industries.** Of the 13 candidates:
  - **Property management** becomes the one new art-directed flagship.
  - **Luxury goods and fashion** and **travel and tourism** become sections of the
    approved Hospitality and luxury flagship.
  - **Accounting and consulting** becomes a section of Professional services.
  - **Fitness and wellness** becomes a section of Multi-location.
  - Private equity and holding companies waits on a founder decision.
  - Insurance and logistics are second-wave candidates, once document processing and AI
    support are verified.
  - The other five are deferred.
- **Held:** white-label engineering, standalone browser automation and data extraction,
  digital PR, and brand films or live-action video. Each needs a capability, partner or
  legal basis that does not exist in evidence today.

---

## 2. Current architecture: inventory

Counts are of entries defined in source on this branch. Published counts can be lower,
because `src/seo/registry.ts` gates pages (`published`, `publishedCombos`).

### 2.1 Commercial definitions

| Layer | Count | Source | Notes |
| --- | --- | --- | --- |
| Pillars | 3 | `src/content/pillars.ts` (`PILLARS`, `PILLAR_PAGES`) | Each pillar lists 6 capabilities and its service links. Listed: BUILD 4, AUTOMATE 4, GROW 6 (14 of 18 pages). |
| Disciplines | 8 | `src/content/services.ts`; `Discipline` type in `src/content/commercial/types.ts` | Brand, Web, Product, Growth, Organic, Intelligence, Automation, Transformation. Drives the services hub and art. |
| Capability stack | 12 in 6 layers | `src/content/capabilities.ts` | `/capabilities` page. A third taxonomy, alongside pillars and disciplines. |
| Public service pages | 18 | `src/content/commercial/services.ts` (10), `commercial/engineering/services.ts` (7), `commercial/local/local-seo.ts` (1) | `/services/[slug]` |
| Commercial register: project services | 37 | `src/server/commercial/register.ts` `SERVICES` | 14 BUILD (with `managed_tech`, 15 tagged build), 12 AUTOMATE, 10 GROW |
| Commercial register: recurring services | 19 | `register.ts` `RECURRING` | 15 shown as public managed cards; 4 internal |
| Engagement classifications | 5 | `register.ts` `CLASSIFICATIONS` | Bands live in the database, unapproved by default |
| Pathways (ways in) | 7 | `register.ts` `PATHWAYS` | 1 operational, 6 manual |
| Pricing methods | 8 | `src/server/catalog.ts` `POLICIES` | Methods only; amounts are database values that need approval |
| Business systems (solutions) | 10 | `src/content/offerings.ts` `SYSTEMS` | Shown at `/solutions#slug`. 7 available, 3 by arrangement |
| Managed services | 14 | `offerings.ts` `MANAGED`; `src/app/(site)/managed-services/page.tsx` | 13 available, 1 by arrangement |
| Solution pages | 6 | `src/content/commercial/solutions.ts` | `/solutions/[slug]`: website redesign, rebrand, lead generation, lower acquisition cost, marketing attribution, go-to-market strategy |
| Industry pages | 11 | `src/content/commercial/industries.ts` (6), `commercial/sectors/*` (5) | Hospitality and luxury is the approved Stage 3 flagship industry |
| Service × industry pages | 22 | `commercial/combos.ts` (12), `engineering/combos.ts` (6), `local/local-seo-combos.ts` (4) | Gated by the quality check |
| Use cases / compare / alternatives | 6 / 6 / 4 | `commercial/use-cases.ts`, `compare.ts`, `alternatives.ts` | |
| Market pages | 18 | `commercial/markets/*` | All describe how Ascervon serves the market, never a claimed office |
| Product worlds (demos) | 19 | `src/components/demo/registry.ts` (`DemoId`, `SERVICE_DEMO`) | 18 services mapped to demos |
| Published own work | 5 site entries, 7 product or internal entries | `src/content/work.ts`, `src/content/work/products.ts` | Own products and concepts, labelled. None is client work. |

### 2.2 Product surfaces

| Surface | Source | What it does with services |
| --- | --- | --- |
| **Project Architect** (rules) | `src/content/architect.ts` | Inputs: 9 objectives, 10 teams, 7 constraints. 17 component rules (15 components plus run log and evaluations). Recommends 9 of the 18 service pages. Labels services only through `PILLARS[].services`. |
| **Project Architect 2.0** (AI) | `src/server/ai/architect.ts`, `src/server/ai/prompts/architect.ts` | Optional model mode behind rate limits, a daily cap and a budget. Falls back to rules. |
| **Ascervon Intelligence** (consultant) | `/intelligence` (`src/app/(site)/intelligence/page.tsx`), `src/server/consultant/engine.ts`, `src/server/next/consultant-knowledge.ts`, `src/server/ai/prompts/consultant.ts` | Rules engine with optional model re-ranking. Recommends only published service pages, matched by `TERMS`, one term set per page. Quotes only approved ranges. Status: rules mode (`docs/phase-x/CONSULTANT-ACTIVATION.md`). |
| **Opportunity intelligence** (staff) | `src/server/intelligence.ts`, `src/components/workspace/intelligence/*`, prompts `opportunity-brief.ts` and `proposal-draft.ts` | Briefs and AI proposal drafts. Drafts read the catalog table (`services WHERE active = 1`). |
| **Capability catalog for agents** | `src/server/next/capabilities.ts` (`GET /api/workspace/capabilities`, v2) | Joins pages, systems, managed services and the register. A register entry is `sellable` only when `verified` and its deliverability is `ready` or `conditional`. |
| **CRM catalog and pricing** | `src/server/catalog.ts` | Seeds the `services` table from pages listed in `PILLARS[].services` plus `SEED_MAP`: 14 rows. Proposal approval is blocked by unapproved or out-of-range pricing (`commercialReview`). |
| **Proposals** | `src/server/proposals.ts` | 9 modules (`ModuleId`): website, custom software, SaaS, AI agent, automation, SEO, growth, partnership, enterprise. Margin check (`proposalMargin`, `src/server/commercial/margin.ts`); values are private. |
| **CRM and lifecycle** | `src/server/crm.ts`, `src/server/lifecycle.ts`, `src/server/classification.ts`, `src/content/intake.ts` | 6 engagement types with stage paths. 8 intake needs. |
| **Founder decisions** | `src/server/commercial/decisions.ts` | Catalogue of decision keys (policy, price, arch, act, spend, blk). Recording a decision activates nothing. |
| **Deliverability and authority** | `src/server/commercial/state.ts`, `src/server/commercial/authority.ts` | Founder-only deliverability verification. 8 hard limits, including "selling a service that is not ready and verified". |
| **Client workspace** (portal) | `src/app/portal/(app)/*` | Projects, deliverables, approvals, creative (kinds: concept, brand, campaign, photography, video, web, copy, ads, social; `src/portal/status.ts`), campaigns, analytics, documents, messages. Public demo runs on fixtures (`PORTAL_DATA`). |
| **Staff workspace** | `src/app/workspace/(app)/*` | Catalog, commercial model, decisions, opportunities, proposals, agreements, projects, revenue, intelligence, automation |
| **AGNTEI boundary** | `src/server/workforce.ts`; `docs/phase-x/AGNTEI-WORKFORCE.md` | 9 assignment capabilities; 10 specified agents covering 13 functions. No agent is active. Adapter reports `connected: false`. Pull queue is off unless configured. |

### 2.3 Guards that already tie these together

- `tests/domain/commercial-architecture.cjs` checks register integrity (`registerProblems`).
- `e2e/catalog-consistency.spec.ts` checks:
  - systems, follow-ons and managed services against the register;
  - consultant `TERMS` against public pages;
  - Architect links against published pages.
- `e2e/seo.spec.ts` checks unique primary queries, the near-duplicate gate and the content
  honesty rules.
- `docs/phase-ix/CATALOG-RECONCILIATION.md` is the previous reconciliation. Its rule still
  holds: *a capability becomes a standalone page only when it has its own buyer, its own
  problem, verified delivery and a demonstration or published work behind it.*

---

## 3. Overlaps and gaps

### 3.1 Overlaps and inconsistencies in the current architecture

| # | Finding | Where | Effect |
| --- | --- | --- | --- |
| O1 | **Three parallel taxonomies**: 3 pillars, 8 disciplines, 12 stack capabilities, plus the register's own pillar tags | `pillars.ts`, `services.ts`, `capabilities.ts`, `register.ts` | Buyers and agents see different groupings of the same work |
| O2 | **Brand is in different pillars**: intake need `brand` → grow; register `brand_identity` → build; navigation puts Branding under Build; `PILLARS.build.services` omits it | `src/content/intake.ts`, `register.ts`, `src/config/navigation.ts`, `pillars.ts` | Routing and reporting disagree on where brand work sits |
| O3 | **Marketing automation and marketing analytics** are AUTOMATE in the register (`marketing_automation`, `data_pipelines`, `ops_intelligence`) but GROW in navigation and pillars | as above | The same work is counted in two pillars |
| O4 | **API and webhooks** are AUTOMATE register keys, but their only page is Back-end (BUILD) | `register.ts` | Acceptable, but should be stated in the register |
| O5 | **"Solutions" means two things**: 10 business systems at `/solutions#slug` and 6 solution pages at `/solutions/[slug]` | `offerings.ts`, `commercial/solutions.ts` | Rebrand overlaps Branding; website redesign overlaps Web design; marketing attribution overlaps Marketing analytics |
| O6 | **Pillar service lists are incomplete**: they omit branding, email, social and content. So the Architect cannot label them, and the CRM starter catalog does not seed them (14 of 18 pages) | `pillars.ts`, `architect.ts` (`serviceLabel`), `catalog.ts` (`starterCatalog`) | Four public services are missing from the default CRM catalog and the Architect |
| O7 | **Agent catalog readiness is hard-coded**: every public service is `readiness: "available"`, even where the register says `arrangement` (for example paid media and social) | `src/server/next/capabilities.ts` | Only the register's `sellable` flag protects agents. Readiness should come from the register. |
| O8 | **Proposal drafts are not limited to verified services**: the AI proposal draft reads every active catalog row, whatever its deliverability | `src/server/intelligence.ts` | Once new capabilities exist as rows, an unverified one could be drafted into a proposal (approval still blocks unapproved pricing) |
| O9 | **The approved flagship industry is missing from navigation**: the industries list shows 10 of 11 and omits Hospitality and luxury | `src/config/navigation.ts` | Discoverability |
| O10 | **Managed integrations** shares the automation operations card | `offerings.ts`, register | Known and intended (Phase IX) |

### 3.2 Overlaps inside the addendum's own list (merged in §4)

- *Intelligent sales enablement* (AUTOMATE) and *Sales enablement* (GROW).
- *Motion graphics* (GROW) and *Motion graphics* (Creative).
- *Creative advertising* (GROW) and *Advertising creative* (Creative).
- *Video production* (GROW) and *Cinematic brand films* (Creative).
- *AI voice agents* and *AI receptionists*.
- *AI knowledge bases* and *Retrieval-augmented generation*.
- *Database engineering* and *Database migrations and optimization*.
- *DevOps and CI/CD* and *Cloud infrastructure*.
- *Brand strategy* and *Corporate identity*.
- *Art direction* and *Creative direction*.
- *Graphic design* and *Editorial design*.
- *3D modeling*, *CGI production* and *Product rendering*.
- *Premium UI/UX* and *Digital product design*.
- *Online brand intelligence* and *Reputation management*.
- *AI-powered research systems* and *Competitor intelligence*: separate offers that share
  one engine.
- *Product launch campaigns*, *Advertising creative* and *Social media content*.

### 3.3 Overlaps between the addendum and what already exists

| Proposed | Already present as |
| --- | --- |
| Digital transformation consulting | Business system `digital-transformation`; discipline "Transformation" |
| Cloud infrastructure | Register `cloud` (no page); managed `edge-operations` |
| AI receptionists | Register `ai_receptionist`; system `ai-receptionist` |
| Marketing funnel development | System `customer-acquisition`; CRO; landing pages; `/solutions/lead-generation` |
| Customer retention systems | System `revenue-infrastructure`; lifecycle email programme |
| Marketing attribution | `/solutions/marketing-attribution`; Marketing analytics page |
| E-commerce growth | `/industries/ecommerce` and four ecommerce combo pages |
| Product launch campaigns | `/use-cases/product-launch`; `/solutions/go-to-market-strategy` |
| Premium UI/UX, digital product design | Register `product_design` (no page) |
| Brand strategy, corporate identity | `/services/branding`; register `brand_identity` (arrangement) |
| Reputation management | Local SEO; managed `local-listings` (drafted responses for approval) |
| AI evaluation and optimization | Managed `ai-operations`; Architect `evals` component; consultant evaluation harness |

### 3.4 Gaps

**Register entries with no public page (8):**
- `mobile`
- `crm`
- `ecommerce`
- `product_design`
- `cloud`
- `ai_receptionist`
- `ai_sales_assistant`
- `managed_tech`

**Recurring services with no public card (4):**
- `website_care` (Phase IX recommended publishing once verified)
- `dedicated_engineering`
- `fractional_cto`
- `ai_receptionist_service`

**Commercially valuable gaps:**

| Gap | Pillar | Why it matters |
| --- | --- | --- |
| Accessibility audits and remediation | BUILD | Its own buyer (procurement and legal pressure), a natural recurring monitor, and partial evidence already in this repo |
| Database engineering | BUILD | Its own buyer. This platform's dual SQLite and Postgres support and migrations are evidence. |
| Cloud and DevOps page | BUILD | The register entry exists with no page. A demonstration and this platform's edge deployment are the evidence. |
| Technology architecture and advisory | BUILD | Paid discovery and technical audit pathways exist, but there is no capability to sell them under |
| Knowledge systems / RAG page | AUTOMATE | Currently buried in Custom AI. Its own technical buyer and search intent (assumption). |
| AI customer support | AUTOMATE | Its own buyer (support leads). Agents and consultant evidence. |
| Intelligent document processing | AUTOMATE | Its own buyer (operations, finance). SignPro's structured extraction is own-product evidence. |
| Enterprise AI consulting | AUTOMATE | High intent (assumption). Needs a named senior lead. |
| Interactive digital experiences | Creative | The most distinctive capability the Phase II work shows, though all of that work is internal |
| Reputation and brand monitoring | GROW | Recurring by nature; fits multi-location, healthcare and legal pages |

**Recurring revenue opportunities** (structure only; any amounts belong to the private
desk):
- accessibility monitoring;
- reputation programme;
- competitor intelligence briefings;
- creative direction retainer;
- support-agent and knowledge-system operations (fold into `managed_agents` and
  `ai_operations`);
- document-processing operations (fold into `managed_automation`);
- database and pipeline care (fold into `managed_infrastructure` and
  `software_maintenance`);
- QA regression (fold into `software_maintenance`).

**Capabilities that need delivery capacity not evidenced in the repo:**
- voice and telephony;
- live-action video and film;
- digital PR;
- photoreal 3D and CGI;
- brand identity design (already `arrangement`);
- paid media management (already `arrangement`);
- social content production (already `arrangement`);
- native mobile (already `arrangement`);
- a separate QA reviewer;
- manual assistive-technology testing;
- senior advisory leads;
- partner capacity for white-label work.

---

## 4. Reconciliation of every proposed capability (§08)

### 4.0 How to read these tables

Each pillar has two tables, joined by the item number:

- **Table A** gives the decision: does it exist, does it deserve distinct positioning, does
  it need its own route, and the recommendation.
- **Table B** gives the remaining §08 fields: delivery prerequisites, technical
  dependencies, tools and permissions, human review, independent QA, project engagements,
  recurring engagements and AGNTEI implications.

**Standard rules, which apply to every row:**

- **SR (standard review).** A named person reviews every client deliverable before it
  is delivered. Nothing is sent, published, priced, signed or charged by software alone
  (`authority.ts` `HARD_LIMITS`).
- **SQ (standard independent QA).** The reviewer is not the author, the same principle that
  keeps AGNTEI A8 (QA) apart from A5 (Engineer).
- **AGNTEI.** Every agent is at level 0 today. Client delivery work starts no earlier than
  AGNTEI phase 3, with written client authorization (`AGNTEI-WORKFORCE.md` §6). Agents
  named below are the ones that *would* draft or build. None may do so now.
- **Tools.** No new subscription, paid API or vendor account without founder authorization
  (F-14D-P2A §12). Client systems run in client-owned accounts with scoped credentials.

**Recommendation vocabulary:**

| Term | Meaning |
| --- | --- |
| **Merge** | Fold into an existing capability, page or solution |
| **Section** | A section on an existing page, plus a register entry |
| **New page** | A new capability page once verified (§9) |
| **Later page** | A new page only after a named prerequisite exists |
| **Defer** | Revisit after a stated trigger |
| **Do not offer yet** | Held; no public mention as an offer |

### 4.1 BUILD (12 proposed items)

**Table A: decision**

| # | Proposed | Exists? | Distinct positioning? | Own route? | Recommendation and reason |
| --- | --- | --- | --- | --- | --- |
| B-1 | Digital transformation consulting | Partly: system `digital-transformation` (by arrangement, consulting method); discipline "Transformation". No register key. | As a programme, yes; as a page separate from advisory, no | No. Stays a solution. A `/solutions/digital-transformation` page is possible later. | **Merge.** Keep as the business system. Add a register key `transformation_assessment` under Technology architecture and advisory (§5 B13) so the paid assessment pathway has something to sell under. |
| B-2 | Technology architecture and consulting | Partly: recurring `fractional_cto` (internal); pathways `paid_discovery` and `paid_technical_audit`. No project key or page. | Yes: architecture reviews, build-or-buy, technical due diligence | Later (`/services/technology-consulting`), once a named senior lead appears on `/about` | **New capability**, as a section first. Advice is sold on who gives it, and `/about` has no named people yet. |
| B-3 | Legacy software modernization | Partly: register `modernization` covers websites only; Architect has `modernize` and `legacy-adapter` rules | Yes: a different buyer (operations or IT with an old line-of-business system) | Later (`/services/legacy-modernization`) | **New capability.** Section on Web app development until verified. |
| B-4 | Database engineering | Partly: within the Back-end page. Evidence: this platform runs SQLite and Postgres with 9 migrations; SignPro uses row-level security. | Yes, merged with B-5 | Yes (`/services/database-engineering`) once verified | **New page** (merged with B-5) |
| B-5 | Database migrations and optimization | As B-4 | Merged into B-4 | Merged | **Merge into B-4** |
| B-6 | DevOps and CI/CD | Partly: within Back-end and managed hosting (Phase IX). This repo is built for OpenNext on Cloudflare Workers (`npm run cf:build`). | Yes, merged with B-7 | Merged | **Merge into B-7** |
| B-7 | Cloud infrastructure | Yes: register `cloud` (conditional, no page); managed `edge-operations`; cloud demonstration | Yes | Yes (`/services/cloud-devops`): a page for an existing register entry | **New page** for an existing entry; extend its scope to CI/CD |
| B-8 | Independent software testing and QA | Partly: inside every build (Phase IX: "not sold alone"). Evidence: domain and e2e suites in this repo; AGNTEI A8 template. | Yes, but only if the independence is real | Later (`/services/qa-testing`), once a QA lead separate from every builder exists | **New capability**, as a section first. Do not use the word "independent" publicly until the reviewer is a different person from the author. |
| B-9 | Web accessibility audits and remediation | Partly: inside Web design and Front-end; automated checks; "Accessibility" discipline on the `this-website` work entry | Yes: its own buyer, driven by procurement and legal requirements | Yes (`/services/accessibility`) once verified | **New page.** Commercially valuable, and a natural recurring monitor. |
| B-10 | Website performance optimization | Yes: starter "Performance and conversion pass" (`website`); front-end starter; performance budgets in Application care; layout-shift work measured in this repo | Partly: overlaps Front-end and CRO | Optional, later | **Section** on Front-end, plus register key `performance` as a fixed-scope audit-and-fix |
| B-11 | White-label software engineering | No | Yes, but as a private partner channel | No public route | **Defer.** Register key `white_label` at `not_ready` until partner terms (IP, attribution, non-solicitation, portfolio rights) are reviewed by counsel and capacity exists beyond the founder. |
| B-12 | Progressive web applications | Partly: register `mobile` basis says "responsive web and PWA only" | Not as a page; yes as the honest alternative to native | No | **Merge** into Web app development as a section. Split the register into `pwa` (conditional) and `mobile` (native, held at arrangement). |

**Table B: delivery fields**

| # | Delivery prerequisites | Technical dependencies | Tools and permissions | Human review | Independent QA | Project engagements | Recurring engagements | AGNTEI implications |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| B-1 | Executive sponsor; paid assessment first; named senior lead | Each wave depends on the capability it uses | Read access to process documents and systems under NDA | Founder signs off the assessment and wave plan | Each wave's acceptance checked by someone outside that wave | Transformation assessment; delivery waves | Automation operations, application care, analytics, fractional technology leadership | A4 Solutions architect drafts structure; level 0 |
| B-2 | Named senior architect; written scope; conflict check before due diligence | None beyond access | Read-only repository and cloud access under NDA | Written report signed by the named lead | Second reviewer on every due-diligence report | Architecture review; technical due diligence; paid discovery | `fractional_cto` | A4 drafts; A5 reads code only (phase 3) |
| B-3 | Source code or documented behaviour; paid technical audit; parallel-run plan | Database work (B-4); test harness (B-8) | Repository, staging, sanitised production data copy | Cut-over approved by client owner and founder | Characterisation tests and cut-over check by a non-author | Audit; phased replacement | Software maintenance; dedicated engineering | A5 builds in worktrees; A8 verifies |
| B-4/5 | Schema and query-log access; verified backup before any migration; agreed window | Postgres-class engines; others by arrangement | Read-only replica first; elevated access only inside agreed windows; client-owned credentials | Migration and rollback plan approved by client owner | Restore test and row reconciliation by someone other than the migrator | Schema review; migration; performance tuning | Managed infrastructure; software maintenance | A5 drafts migrations and never runs them against production; A8 reconciles |
| B-6/7 | Platform scope: Cloudflare-class platforms are proposed `conditional`; large AWS or GCP estates by arrangement (register basis) | Client cloud accounts in the client's name | Scoped deploy tokens, least privilege, no shared accounts | Production changes approved; rollback documented | Pipeline changes reviewed by a second engineer | Hosting and cost review; pipeline set-up; edge migration | Managed infrastructure; security care | A5 writes pipeline config; never deploys |
| B-8 | QA lead separate from builders; test environment | Browser test tooling already in use; CI | Staging access and test accounts; no production personal data | Test plan and findings approved | Findings sampled by a second reviewer | Test audit; end-to-end suite build; release verification | Regression runs inside software maintenance | A8 is the natural agent; separation from A5 is already specified |
| B-9 | A person able to do manual assistive-technology testing against WCAG 2.2 AA; no certification or legal advice claimed | Automated scanners plus manual testing; fixes through Front-end | Screen readers (built-in ones are free; others need founder approval); staging access | Every finding confirmed by hand; report signed | Re-test by a second reviewer before "remediated" | Audit; remediation; conformance report drafts (client's counsel reviews) | New `accessibility_monitoring`, or inside website care | A8 runs automated checks; manual testing stays with people |
| B-10 | Field data or a lab baseline; code or CMS access | Front-end | Free lab tools; the client's own real-user monitoring if it has one | Before and after reported, with real-device and lab results kept apart (F-14D-P2A §04) | Re-measured by a non-author | Performance audit and fixes | Website care; application care | A5 fixes; A8 measures |
| B-11 | Counsel-reviewed partner agreement; capacity | None | Partner's repositories under the partner's accounts | Founder approves each partner | Same standard as own work | Sub-contracted builds | Dedicated engineering through a partner | A5 only with the partner's written authorization (phase 3) |
| B-12 | Offline and push requirements known; app-store needs ruled out | Service workers; web push | None special | SR | Device matrix testing | PWA build | Software maintenance | A5 / A8 |

### 4.2 AUTOMATE (15 proposed items)

**Table A: decision**

| # | Proposed | Exists? | Distinct positioning? | Own route? | Recommendation and reason |
| --- | --- | --- | --- | --- | --- |
| A-1 | AI voice agents | Partly: register `ai_receptionist` (arrangement); system `ai-receptionist` allows voice "only after a scoped pilot with an approved communications policy" | Merged with A-2 | Later (`/services/ai-voice-agents`), after a verified pilot | **Merge with A-2; hold voice.** Needs a telephony and voice vendor (spend), call-recording consent rules by jurisdiction, an AI disclosure policy and an escalation path to a person. |
| A-2 | AI receptionists | Yes: register and system | Yes | Later, as one combined page with A-1 | **Expand.** Text channels (website, email, messaging) move forward. Voice is held as above. |
| A-3 | AI customer support | Partly: the "support" scenario in `src/content/intelligence.ts`; agents demonstration; `ai_sales_assistant` | Yes: support leaders with ticket volume | Yes (`/services/ai-customer-support`) once verified | **New page** |
| A-4 | AI knowledge bases | Partly: inside Custom AI; `customai` demonstration; the consultant answers only from approved content | Yes, merged with A-5 | Yes (one page: `/services/ai-knowledge-systems`; one primary query) | **New page** (merged with A-5) |
| A-5 | Retrieval-augmented generation | As A-4 | Merged | Merged | **Merge into A-4** |
| A-6 | Custom model integrations | Yes: Custom AI page; this platform's provider abstraction (`src/server/ai/*`) | No | No | **Merge** into Custom AI as a section. Fine-tuning only by arrangement. |
| A-7 | Multimodal AI applications | Partly: PDF extraction (SignPro, Custom AI demonstration) | Not yet | No | **Section** of Custom AI; defer a standalone offer until there is a demonstration |
| A-8 | AI evaluation and optimization | Yes: managed `ai-operations`; Architect `evals` component; `tests/consultant-eval/` harness | Yes, for teams that already run AI features | Later | **New register project key** `ai_evaluation` (an evaluation audit), plus a section on Custom AI |
| A-9 | Intelligent document processing | Partly: inside Custom AI; SignPro structured extraction (own product, in development) | Yes: operations and finance buyers | Yes (`/services/document-processing`) once verified | **New page** |
| A-10 | AI-powered research systems | Partly: AGNTEI web research with quote-backed findings (on an AGNTEI branch, per `AGNTEI-WORKFORCE.md`); opportunity briefs | Partly | No | **Section** of AI agents. Shares an engine with GROW competitor intelligence (§5 G12). |
| A-11 | Authorized browser automation | No. Phase IX rejected screen automation as brittle. | No | No | **Do not offer standalone.** Allow only as a last-resort component inside workflow automation: no API exists, the system owner authorizes it in writing, and the target's terms permit it. |
| A-12 | Authorized data extraction | Partly: internal public-records data fabric (shown as architecture only). `AUTHORITY.data` forbids scraped personal data for prospecting. | No | No | **Do not offer standalone.** Allow as a section of data pipelines, limited to client-owned, licensed or explicitly permitted sources, with no personal data without a lawful basis. Counsel reviews. |
| A-13 | Internal AI training systems | No | Read two ways, merged | No | **Merge.** (a) Staff AI training goes into Enterprise AI consulting (A-14). (b) Onboarding and training assistants are a use of Knowledge systems (A-4). Labs' free public education stays separate (§10). |
| A-14 | Enterprise AI consulting | Partly: Phase IX lists "AI strategy workshops and training" as future, under fractional leadership | Yes | Later (`/services/ai-consulting`), once a named senior lead and a written method exist | **New capability**, as a section first |
| A-15 | Intelligent sales enablement | Partly: `ai_sales_assistant` (conditional); this platform's opportunity briefs and proposal drafts | Yes, merged with GROW sales enablement | Later | **Expand** `ai_sales_assistant` into "Sales enablement systems". It sits in AUTOMATE and is cross-listed in GROW. No autonomous outbound (`HARD_LIMITS.external_communication`). |

**Table B: delivery fields**

| # | Delivery prerequisites | Technical dependencies | Tools and permissions | Human review | Independent QA | Project engagements | Recurring engagements | AGNTEI implications |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-1/2 | Vendor choice (founder spend decision); counsel review of recording and consent; numbers in the client's name; disclosure wording | Telephony and speech providers; calendar and CRM integration | Client-owned vendor accounts; scoped keys | Every unhandled call escalates to a person; pilot transcripts reviewed | Scripted call test set run by a non-builder | Call-flow design; after-hours pilot | `ai_receptionist_service` (arrangement) | None at runtime. A3 `inbound_concierge` never goes above level 0 without a separate founder decision. |
| A-3 | Helpdesk with an API; approved knowledge; evaluation set from past tickets with personal data handled; escalation rules | Knowledge systems (A-4); integrations | Helpdesk scope limited to draft and tag; send rights only under an approved policy | Drafts approved by support staff at first; autonomous replies only for categories that pass evaluation, by client decision | Evaluation run by a non-builder; weekly sampled review | Support automation pilot | Managed agents; AI operations | A5 builds; A8 evaluates; no agent answers a client's customers |
| A-4/5 | Document owner; access-rights model; evaluation set with expected citations | Hybrid or vector search; connectors; permission sync | Read-only connectors; provider data-processing terms | Content owner approves sources; refusals reviewed | Retrieval and citation evaluation, plus permission-leak tests, by a non-builder | Knowledge assistant pilot | AI operations | A5 / A8 |
| A-6 | Provider terms that allow the client's data; spending caps | Provider SDKs; routing | Client-owned provider keys | SR | SQ | Model integration | AI operations | A5 |
| A-7 | A real use case; consent for images or audio of people | Provider multimodal features | As A-6 | SR | SQ | Prototype only | AI operations | A5 |
| A-8 | Access to prompts, logs and outputs; quality criteria set by the client | Evaluation harness | Read-only log access with personal data redacted | Criteria set by a client domain expert | Graders separate from builders; blind grading | Evaluation audit; cost and latency tuning | AI operations | A8 is the core agent |
| A-9 | Sample documents with known correct values; confidence thresholds; human review queue; handling for sensitive documents | OCR or model provider; workflow automation downstream | Storage in the client's account; data-processing agreements | Low-confidence fields reviewed; nothing posted to finance systems without approval at the start | Field-level accuracy measured on a held-out set by a non-builder | Extraction pilot | Managed automation; AI operations | A5 / A8. Sensitive documents never enter AGNTEI packets (`sensitive_data` hard limit). |
| A-10 | Public or licensed sources; citations required; site terms and robots rules respected | Research agent; source store | Read-only web access | Every finding checked before use | Sampled claim verification | Research system build | Intelligence briefings (G12) | A2 Market intelligence is the natural agent (level 0) |
| A-11 | Written authorization; terms-of-service review; credential vault; breakage monitoring | Headless browser | Client-provided credentials in a vault; never shared | Every run logged; failures reach a person | SQ | Component inside a workflow project only | Managed automation | A5; never on third-party sites without authorization |
| A-12 | Permitted sources only; counsel review for anything near personal data | Pipelines | Source licences on file | Data owner approves the scope | Data-quality checks | Section of a data pipeline project | Analytics | A2 / A5; no scraped personal data, ever |
| A-13 | As A-14 and A-4 | As A-4 | As A-4 | SR | SQ | Workshops; onboarding assistant | AI operations | A5 |
| A-14 | Named lead on `/about`; written method (use-case portfolio, risk, governance policy, vendor review) | None | NDA | Founder-signed reports | Second reviewer | AI readiness assessment; governance policy; roadmap | Fractional technology leadership | A4 drafts; A2 researches |
| A-15 | CRM with an API; consented data; no autonomous outbound | CRM integration; knowledge systems | Read and draft scopes only | Every outbound draft sent by a person | Draft quality sampled | Sales assistant; call-prep briefs; proposal drafting | Managed agents | A3 / A4 draft only; external communication is a hard limit |

### 4.3 GROW (13 proposed items)

**Table A: decision**

| # | Proposed | Exists? | Distinct positioning? | Own route? | Recommendation and reason |
| --- | --- | --- | --- | --- | --- |
| G-1 | Reputation management | Partly: Local SEO; managed `local-listings` (drafted responses for approval) | Yes: multi-location, healthcare and legal buyers | Later (`/services/reputation-management`) | **New capability**, merged with G-2. Section of Local SEO first. |
| G-2 | Online brand intelligence | Partly: AI search visibility monitoring (managed) | Merged with G-1 | Merged | **Merge into G-1** as "Reputation and brand monitoring" |
| G-3 | Competitor intelligence | Partly: AEO monitoring; paid and social intelligence demonstrations; AGNTEI A2 specification | Yes | Not yet; section of Marketing analytics | **New capability.** Monthly briefings from public sources only. |
| G-4 | Digital public relations | No. Phase IX rejected it as outside verified capability. | Yes, but nothing is in place | No | **Do not offer yet.** Needs media relationships and a PR lead, or a partner. The research library can support earned coverage without being sold as PR. |
| G-5 | Marketing funnel development | Yes: `customer-acquisition` system, CRO, landing pages, marketing automation, `/solutions/lead-generation` | No | No | **Merge.** Use the word "funnel" in CRO and customer acquisition copy where it fits. |
| G-6 | Customer retention systems | Partly: `revenue-infrastructure`; lifecycle email programme | Partly | No | **Section** of Email and lifecycle; a retention solution later if demand appears |
| G-7 | E-commerce growth | Partly: `/industries/ecommerce`; ecommerce combos; register `ecommerce` (arrangement) | Better as an industry | No | **Merge** into the ecommerce industry and its combos. Shopping campaigns depend on paid media verification. |
| G-8 | Creative advertising | Not a capability today | Merged into Creative C-13 | Merged | **Merge** into Campaign and launch creative (§5 C8) |
| G-9 | Video production | No | Merged into Creative C-11 | Merged | **Do not offer yet** (see C-11) |
| G-10 | Motion graphics | Partly (web and interface motion) | Merged into Creative C-7 | Merged | **Merge** into Motion design (§5 C6) |
| G-11 | Social media automation | Partly: `social` (arrangement), content programme, marketing automation | No | No | **Section** of Social media: scheduling with approvals. Nothing is published without approval. |
| G-12 | Marketing attribution | Yes: `/solutions/marketing-attribution`; Marketing analytics; revenue infrastructure | No | No | **Merge** (it exists). Add a GROW register key `measurement` for tracking work, because today's analytics keys sit under AUTOMATE. |
| G-13 | Sales enablement | Partly (as A-15) | Merged | Merged | **Merge into A-15** |

**Table B: delivery fields**

| # | Delivery prerequisites | Technical dependencies | Tools and permissions | Human review | Independent QA | Project engagements | Recurring engagements | AGNTEI implications |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G-1/2 | Owner access to profiles. Review requests follow platform rules and consumer-protection law: no fake, incentivised or selectively solicited reviews. Regulated response rules apply (for example, never confirming that someone is a patient). | Listing and review APIs; mention monitoring | Owner-granted manager access | Every response approved by the client | Sampled audit of responses | Reputation audit; response playbook | New `reputation_program`, or extend `local_listings` | A7 drafts responses; posting is external communication and stays with people |
| G-3 | Public sources only; any tool subscription is a founder spend decision | Research engine (A-10); search and ad-library data | Read-only | Analyst verifies every claim | Sampled verification | Competitive landscape study | New `intelligence_briefings` | A2 (level 0) |
| G-4 | PR lead or partner; media relationships | None | None | n/a | n/a | n/a | n/a | n/a |
| G-5 | As customer acquisition | As existing | As existing | SR | SQ | As existing | Continuous optimization | A7 |
| G-6 | Consented lists; the client's sending domain | Email platform; event data | The client's own platform | Every message approved | Deliverability checks | Retention audit; lifecycle build | Email programme | A7 drafts |
| G-7 | Paid media verified first, for shopping campaigns; platform access | Commerce platform; feeds | Client-owned accounts | SR | SQ | Via industry combos | Paid media management; continuous optimization | A7 |
| G-8 / G-9 / G-10 | See Creative C-13, C-11, C-7 | | | | | | | |
| G-11 | Approval workflow agreed; brand voice rules | Scheduling tools | Client-owned social accounts | Every post approved | Sampled | Social set-up | Content programme | A7 drafts; never publishes |
| G-12 | Consent and tracking plan | Server-side tracking; analytics; CRM | Read and configure scopes on client accounts | SR | Numbers reconcile with their sources | Measurement build | Analytics and reporting | A7 / A5 |
| G-13 | See A-15 | | | | | | | |

### 4.4 Ascervon Creative (18 proposed items)

**How Creative is positioned:**

- **No new entity or infrastructure.** Ascervon Creative is a practice label: a `practice`
  tag on register entries, a section of the services hub, and optionally a `/creative`
  page.
- **One system.** It uses the same register, CRM, proposals, agreements, portal
  (`/portal/creative` and approvals already exist) and Phase II "Creative" world (one of
  the six approved worlds, PHASE-II-DIRECTIVE §B.02).
- **Quality, not claims.** "Elite international studio" is earned by the work. The page
  makes no claim about studio size, awards, location or past clients.
- **Home pillars.** BUILD: identity, direction, product design, interactive. GROW:
  editorial, motion, 3D, campaigns, film.

**Table A: decision**

| # | Proposed | Exists? | Distinct positioning? | Own route? | Recommendation and reason |
| --- | --- | --- | --- | --- | --- |
| C-1 | Brand strategy | Partly: `/services/branding`; `/solutions/rebrand`; register `brand_identity` (arrangement: "needs a verified designer or partner") | Yes, merged with C-2 | Existing `/services/branding` | **Expand.** Split the register into `brand_strategy` (positioning and messaging; proposed conditional) and `brand_identity` (arrangement until a designer is verified). |
| C-2 | Corporate identity | As C-1 | Merged | Merged | **Merge into C-1.** Keep it separate from the definitive Ascervon identity engagement, which is the company's own logo work. |
| C-3 | Art direction | No client offer. The Phase II direction documents are Ascervon's own internal work. | Merged with C-4 | No | **New capability**, merged with C-4. Mostly a role inside other Creative work. |
| C-4 | Creative direction | As C-3 | Yes | No (section of `/creative`) | **New capability:** "Creative and art direction". A standalone retainer can come later. |
| C-5 | Graphic design | No | Merged with C-6 | No | **New capability**, once a designer is verified |
| C-6 | Editorial design | No | Yes: reports, research, decks, publications | No | **New capability:** "Graphic and editorial design" |
| C-7 | Motion graphics | Partly: this site's interface motion, demonstrations, three.js (all internal) | Yes, merged with G-10 | No | **New capability:** "Motion design". Interface and web motion proposed conditional; broadcast and social motion unverified. |
| C-8 | 3D modeling | Partly: real-time three.js scenes in the Stage 3 previews (internal) | Merged with C-9 and C-10 | Later | **New capability:** "3D, CGI and product visualisation". Real-time web 3D proposed conditional; photoreal rendering needs a verified 3D artist and licensed tools. |
| C-9 | CGI production | No | Merged | Merged | **Merge into C-8** |
| C-10 | Product rendering | No | Merged | Merged | **Merge into C-8** |
| C-11 | Cinematic brand films | No | Merged with G-9 | No | **Do not offer yet.** Needs a production partner, crews, licences and production insurance. |
| C-12 | Product launch campaigns | Partly: `/use-cases/product-launch`; `/solutions/go-to-market-strategy` | Merged with C-13 and C-14 | No | **New capability:** "Campaign and launch creative" |
| C-13 | Advertising creative | No production capacity in evidence; placement depends on `paid_ads` (arrangement) | Merged | Merged | **Merge into C-12** |
| C-14 | Social media content | Partly: `social` (arrangement; "content production capacity not yet verified") | Merged | Merged | **Merge into C-12**, and cross-link Social media |
| C-15 | Interactive digital experiences | Partly: Stage 3 flagship work and 19 demonstration product worlds (all Ascervon's own) | Yes. The most distinctive creative capability for a technology company. | Yes (`/services/interactive-experiences`), after the flagships ship and pass the performance gates (F-14D-P2A §04) | **New page** |
| C-16 | Premium UI/UX | Yes: register `product_design` (conditional: "interface and UX design; not illustration or motion"); design demonstration | Yes, merged with C-17 | Yes (`/services/product-design`): a page for an existing register entry | **New page** for an existing entry |
| C-17 | Digital product design | As C-16 | Merged | Merged | **Merge into C-16** |
| C-18 | AI-assisted creative production | No. AGNTEI's A6 cannot generate images (`AGNTEI-WORKFORCE.md` §1). | A method, not a product | No | **Method inside Creative**, not a standalone page. Needs a policy first: licensed tools with commercial-use terms, disclosure, provenance metadata, a rights review and human art direction on every asset. |

**Table B: delivery fields**

| # | Delivery prerequisites | Technical dependencies | Tools and permissions | Human review | Independent QA | Project engagements | Recurring engagements | AGNTEI implications |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C-1/2 | Verified identity designer (staff or contracted); trademark searches by counsel, never claimed by us | Design tools; brand guidelines system | Licensed design and font tools (founder approval for any new licence) | Client approves each round; founder approves before delivery | Second designer review; production-file check | Brand strategy; identity system; guidelines | Creative direction retainer | A6 can draft written rationale only; no image generation |
| C-3/4 | Named creative lead | None | As C-1 | Client and founder | Peer review | Direction for campaigns, sites and launches | New `creative_retainer` | A6 drafts briefs |
| C-5/6 | Verified designer | Layout tools | Licensed tools | Client approval | Proof check (type, accessibility of PDFs) | Reports, decks, publications | Creative retainer | A6 drafts |
| C-7 | Motion designer for non-web work; web motion follows reduced-motion and performance rules | Web animation stack; video tools for broadcast | Licensed tools; music and footage licences | Client approval | Performance and reduced-motion check (web); deliverable spec check (broadcast) | Brand motion system; launch motion | Creative retainer | A5 for web motion code; A6 for briefs |
| C-8/9/10 | Verified 3D artist; source CAD or product samples; rights to the product imagery | three.js for real-time; offline renderer for photoreal | Licensed 3D tools (founder approval) | Client approval on accuracy | Accuracy check against the product | Product visualisation; configurator | Creative retainer (asset updates) | A5 for real-time integration only |
| C-11 | Production partner; insurance; talent and location releases | n/a | n/a | n/a | n/a | n/a | n/a | n/a |
| C-12/13/14 | Creative capacity verified; paid media verified for placement | Ad platforms; asset management | Client-owned ad and social accounts | Every asset approved before it runs | Specification and policy check for each platform | Launch campaign; advertising creative sets | Content programme; paid media management | A6 / A7 draft; never publish |
| C-15 | Flagships shipped and performance-gated; real-device measurements | three.js / WebGL / Canvas; reduced-motion fallbacks | None new | Creative and engineering review | Independent creative and engineering reviewers (the Stage 3 evidence standard) | Interactive launch site; product world | Application care | A5 builds; A8 measures performance and accessibility |
| C-16/17 | Existing register condition (interface and UX, not illustration) | Design system; prototyping | Design tool licences | Client approval | Usability check by a non-designer; accessibility review | UX review; product design; design system | Dedicated engineering | A6 drafts; design-tool connectors unverified |
| C-18 | Written AI creative policy; tool licences with commercial-use and indemnity terms; provenance practice | Generative tools | Founder approval for any paid tool | Art director approves every generated asset; rights review | Similarity and rights check by a second reviewer | A method inside other projects | n/a | A6 cannot generate images today; any future tool connects only through a reviewed change |

---

## 5. Target architecture

### 5.1 Legend

| Field | Values and meaning |
| --- | --- |
| **Status** | **Existing**: a register entry exists. **Expanded**: it exists with a wider scope or split keys. **Proposed**: new register entry. **Held**: not offered; at most a `not_ready` register entry. |
| **Gate** | The register's *proposed* deliverability: **ready**, **conditional**, **arrangement** (needs a verified capability or partner), or **held**. |
| **Surface** | Existing route, proposed route (wave A or B, see §5.6), or section of an existing page |

**Important:** in `state.ts`, *every* entry, including the ones proposed as ready, needs a
founder deliverability confirmation in the workspace before it is `sellable`. Whether any
confirmation has been recorded is a database fact; this repository cannot show it.

### 5.2 BUILD (17)

| # | Capability | Status | Register keys | Surface | Gate |
| --- | --- | --- | --- | --- | --- |
| B1 | Websites and landing pages | Existing | `website`, `landing_page` | `/services/web-design` | ready |
| B2 | Website modernization and migration | Existing | `modernization` | Section of web design; `/use-cases/website-migration` | conditional |
| B3 | Custom software and internal tools | Existing | `custom_software`, `fullstack` | `/services/web-app-development` | conditional / ready |
| B4 | SaaS product development | Existing | `saas` | Section of web app development; system `software-product` | conditional |
| B5 | Front-end engineering | Existing | `frontend` | `/services/frontend-development` | ready |
| B6 | Back-end engineering | Existing | `backend` | `/services/backend-development` | ready |
| B7 | CRM development | Existing | `crm` | Section; system `revenue-infrastructure` | conditional |
| B8 | E-commerce builds | Existing | `ecommerce` | Section; `/industries/ecommerce` | arrangement |
| B9 | Progressive web apps (native mobile held) | Expanded | `pwa` (new), `mobile` | Section of web app development | PWA conditional; native held |
| B10 | Cloud infrastructure and DevOps | Expanded | `cloud` (scope adds CI/CD) | Proposed `/services/cloud-devops` (wave A) | conditional |
| B11 | Database engineering and migrations | Proposed | `database` | Proposed `/services/database-engineering` (wave A) | arrangement until verified |
| B12 | Legacy software modernization | Proposed | `legacy_modernization` | Section, then `/services/legacy-modernization` (wave B) | arrangement until verified |
| B13 | Technology architecture and advisory (incl. transformation assessment and technical due diligence) | Proposed | `architecture_advisory`, `transformation_assessment`; recurring `fractional_cto` | Section, then `/services/technology-consulting` (wave B); system `digital-transformation` | needs a named lead |
| B14 | QA and independent testing | Proposed | `qa_testing` | Section, then `/services/qa-testing` (wave B) | needs a separate reviewer |
| B15 | Accessibility audits and remediation | Proposed | `accessibility` | Proposed `/services/accessibility` (wave A) | needs a verified manual tester |
| B16 | Web performance optimization | Proposed | `performance` | Section of front-end | conditional |
| B17 | White-label engineering | Held | `white_label` (`not_ready`) | None | held |

`managed_tech` stays a managed engagement and is not counted as a capability.

### 5.3 AUTOMATE (17)

| # | Capability | Status | Register keys | Surface | Gate |
| --- | --- | --- | --- | --- | --- |
| A1 | Business process automation | Existing | `automation` | `/services/workflow-automation` | ready |
| A2 | System integrations | Existing | `integrations` | `/services/ai-automation` | ready |
| A3 | APIs, webhooks and MCP servers | Existing | `api`, `webhooks`, `mcp` | Sections of back-end and custom AI | ready / conditional |
| A4 | AI agents | Existing | `ai_agents` | `/services/ai-agent-development` | conditional |
| A5 | Multi-agent orchestration | Existing | `multi_agent` | Section | arrangement |
| A6 | Custom AI, model integrations and multimodal | Expanded | `custom_ai` (new; the page currently maps only to `ai_agents` and `mcp`) | `/services/custom-ai-development` | conditional |
| A7 | Knowledge systems and retrieval (RAG, knowledge bases, onboarding assistants) | Proposed | `knowledge_systems` | Proposed `/services/ai-knowledge-systems` (wave A) | arrangement until verified |
| A8 | AI customer support | Proposed | `ai_support` | Proposed `/services/ai-customer-support` (wave A) | arrangement until verified |
| A9 | AI receptionists and voice agents | Expanded | `ai_receptionist` (voice scope added) | Section of AI agents, then `/services/ai-voice-agents` (wave B) | text: arrangement; voice: held |
| A10 | Intelligent document processing | Proposed | `document_processing` | Proposed `/services/document-processing` (wave A) | arrangement until verified |
| A11 | AI evaluation and optimization | Proposed | `ai_evaluation`; recurring `ai_operations` | Section of custom AI | conditional |
| A12 | Research and intelligence agents | Proposed | `research_agents` | Section of AI agents | arrangement until verified |
| A13 | Sales enablement systems | Expanded | `ai_sales_assistant` (scope widened) | Section of AI agents; cross-listed in GROW | conditional |
| A14 | Enterprise AI consulting and enablement | Proposed | `ai_advisory` | Section, then `/services/ai-consulting` (wave B) | needs a named lead |
| A15 | Marketing automation | Existing | `marketing_automation` | `/services/marketing-automation` | conditional |
| A16 | Data pipelines and operational intelligence | Existing | `data_pipelines`, `ops_intelligence` | Section of marketing analytics | conditional |
| A17 | Authorized browser automation and data extraction | Held | None (component note on `automation` and `data_pipelines`) | None | held |

### 5.4 GROW (13)

| # | Capability | Status | Register keys | Surface | Gate |
| --- | --- | --- | --- | --- | --- |
| G1 | Technical SEO | Existing | `technical_seo` | `/services/seo` | ready |
| G2 | Local SEO | Existing | `local_seo` | `/services/local-seo` | conditional |
| G3 | Enterprise and programmatic SEO | Existing | `enterprise_seo`, `programmatic_seo` | Section of SEO | arrangement / conditional |
| G4 | AI search visibility (AEO and GEO) | Existing | `aeo_geo` | Section of SEO; managed card | conditional |
| G5 | Paid media | Existing | `paid_ads` | `/services/paid-media` | arrangement |
| G6 | Social media (incl. scheduling with approval) | Existing | `social` | `/services/social-media` | arrangement |
| G7 | Content marketing | Existing | `content` | `/services/content-marketing` | conditional |
| G8 | Email, lifecycle and retention | Expanded | `email` | `/services/email-marketing` | conditional |
| G9 | Conversion optimization and funnels | Expanded | `cro` | `/services/cro` | conditional |
| G10 | Marketing analytics and attribution | Expanded | `measurement` (new GROW key), alongside A16's keys | `/services/marketing-analytics`; `/solutions/marketing-attribution` | conditional |
| G11 | Reputation and brand monitoring | Proposed | `reputation` | Section of local SEO, then `/services/reputation-management` (wave B) | arrangement until verified |
| G12 | Competitor and market intelligence | Proposed | `competitive_intelligence` | Section of marketing analytics | arrangement until verified |
| G13 | Digital PR | Held | None | None | held |

### 5.5 Ascervon Creative (10)

| # | Capability | Home pillar | Status | Register keys (`practice: "creative"`) | Surface | Gate |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | Brand strategy and corporate identity | BUILD | Existing | `brand_identity`; `brand_strategy` (new) | `/services/branding`; `/solutions/rebrand` | strategy conditional; identity arrangement |
| C2 | Creative and art direction | BUILD | Proposed | `creative_direction` | Section of `/creative` | needs a named creative lead |
| C3 | Graphic and editorial design | GROW | Proposed | `graphic_design` | Section | needs a verified designer |
| C4 | UI/UX and digital product design | BUILD | Existing | `product_design` | Proposed `/services/product-design` (wave A) | conditional |
| C5 | Interactive digital experiences | BUILD | Proposed | `interactive` | Proposed `/services/interactive-experiences` (wave A) | needs verification and performance gates |
| C6 | Motion design | GROW | Proposed | `motion` | Section | web conditional; broadcast unverified |
| C7 | 3D, CGI and product visualisation | GROW | Proposed | `cgi` | Section | real-time conditional; photoreal arrangement |
| C8 | Campaign and launch creative | GROW | Proposed | `campaign_creative` | Section; `/use-cases/product-launch` | arrangement until verified |
| C9 | Brand films and video | GROW | Held | None | None | held |
| C10 | AI-assisted creative production | Cross-practice method | Proposed | None (a method tag on other entries) | Section | needs a policy and licensed tools |

### 5.6 Counts and route waves

| | Existing | Expanded | Proposed | Held | Total |
| --- | --- | --- | --- | --- | --- |
| BUILD | 8 | 2 | 6 | 1 | 17 |
| AUTOMATE | 7 | 3 | 6 | 1 | 17 |
| GROW | 7 | 3 | 2 | 1 | 13 |
| Creative | 2 | 0 | 7 | 1 | 10 |
| **Total** | **24** | **8** | **21** | **4** | **57** (53 active-track) |

All 37 current register project entries map onto this list. `managed_tech` stays in the
managed layer. The register would gain **26 new project keys**:

| Pillar | New keys |
| --- | --- |
| BUILD | `pwa`, `database`, `legacy_modernization`, `architecture_advisory`, `transformation_assessment`, `qa_testing`, `accessibility`, `performance`, `white_label` |
| AUTOMATE | `custom_ai`, `knowledge_systems`, `ai_support`, `document_processing`, `ai_evaluation`, `research_agents`, `ai_advisory` |
| GROW | `measurement`, `reputation`, `competitive_intelligence` |
| Creative | `brand_strategy`, `creative_direction`, `graphic_design`, `interactive`, `motion`, `cgi`, `campaign_creative` |

It would also gain **4 recurring keys**:
- `accessibility_monitoring`
- `reputation_program`
- `intelligence_briefings`
- `creative_retainer`

Other new recurring work folds into existing entries by extending their `from` lists:
- `managed_agents` gains `ai_support`;
- `ai_operations` gains `knowledge_systems`, `ai_evaluation` and `custom_ai`;
- `managed_automation` gains `document_processing`;
- `software_maintenance` gains `qa_testing`, `legacy_modernization` and `database`;
- `managed_infrastructure` gains `database`.

Every new key starts at `not_ready` or `arrangement` until its gates in §9 pass.

**Route waves.** Nothing is built before the six Stage 3 flagships are reviewed.

| Wave | Routes | Condition |
| --- | --- | --- |
| A (8) | `cloud-devops`, `database-engineering`, `accessibility`, `ai-knowledge-systems`, `document-processing`, `ai-customer-support`, `product-design`, `interactive-experiences` | Each page's capability is verified (§9 G1 to G5). Each page passes the content gates. |
| B (6) | `legacy-modernization`, `technology-consulting`, `ai-consulting`, `qa-testing`, `ai-voice-agents`, `reputation-management` | Each needs a named prerequisite: a senior lead, a separate QA reviewer, a telephony vendor and consent policy, or review policy compliance |
| Optional | `/creative` practice page | At least three Creative capabilities verified, and a named creative lead |
| Industry | `/industries/property-management` | See §6 |

Slugs above are working names. Each final slug and primary query is an SEO decision, and
must be unique across the site (`e2e/seo.spec.ts`). If every route ships, public service
pages grow from 18 to as many as 32.

---

## 6. Industry prioritisation

### 6.1 Scoring

Each criterion is scored 1 (weak) to 5 (strong). The criteria are:

- **Experience**: what this repository evidences. Ascervon's own products and internal
  systems count. They are not client work.
- **Market**: market opportunity. **Every Market score is an assumption.** No market
  research was done for this document.
- **Deliverability**: whether the capabilities the industry needs are ready or conditional
  in the register today.
- **Recurring**: natural fit with managed services.
- **Acquisition**: fit with the existing acquisition approach (search pages, local and
  multi-location, combos, the art-directed worlds).

| Candidate | Experience | Market (assumption) | Deliverability | Recurring | Acquisition | Total /25 | Evidence and notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Property management** | 4 | 4 | 4 | 5 | 4 | **21** | Own products: Reivesti (real-estate investment and rentals marketplace), LeadCommand (operator console), Prominent Cash Offer, public-records data fabric (`src/content/work/products.ts`). `/industries/real-estate` already targets property managers as a secondary query. Fit: workflow automation, integrations, portals, AI support, text-channel reception. |
| **Accounting and consulting** | 3 | 4 | 4 | 4 | 3 | **18** | Already in `/industries/professional-services` (accounting and consulting queries). SignPro shows agreement and document extraction. Fit: document processing, knowledge systems, client portals. |
| **Travel and tourism** | 3 | 3 | 3 | 3 | 3 | **15** | Hospitality and luxury already targets luxury travel queries; Biluxr (concierge membership) is an own product. |
| **Luxury goods and fashion** | 3 | 3 | 2 | 3 | 3 | **14** | Hospitality and luxury targets luxury brand queries; Biluxr. Needs Creative and e-commerce capabilities, both unverified. |
| **Private equity and holding companies** | 1 | 4 | 2 | 4 | 3 | **14** | Nothing in the repository. Fit: technical due diligence, portfolio-wide transformation, data intelligence. Depends on a named advisory lead and on relationships only the founder can confirm. |
| **Logistics and transportation** | 1 | 4 | 3 | 4 | 2 | **14** | Mentioned only on market pages. Fit: document processing (shipping paperwork), integrations, customer portals. |
| **Insurance** | 1 | 4 | 2 | 4 | 2 | **13** | Mentioned in answers and market pages. Regulated advertising and licensing. Needs document processing and AI support verified first. |
| **Fitness and wellness** | 1 | 3 | 3 | 3 | 2 | **12** | No evidence. Mostly local and multi-location work, which already exists. Health-claim rules apply to wellness. |
| **Manufacturing** | 1 | 4 | 2 | 3 | 2 | **12** | Market pages only. ERP integrations and CGI product visualisation are unverified. |
| **Recruitment and staffing** | 1 | 3 | 2 | 3 | 2 | **11** | One combo mention. AI candidate screening is regulated in some jurisdictions (for example, bias-audit rules for automated employment decision tools). Hiring decisions must stay with people. |
| **Architecture and interior design** | 1 | 2 | 3 | 2 | 2 | **10** | The Labs "Fenwright" brand kit is fictional and must not be presented as experience. A Creative-led fit with low recurring potential. |
| **Education** | 1 | 3 | 2 | 2 | 1 | **9** | Student-privacy rules, minors and long procurement cycles |
| **Entertainment and media** | 1 | 3 | 1 | 2 | 2 | **9** | Depends on film and video, which are held |

### 6.2 Recommendation

| Outcome | Industries | What happens |
| --- | --- | --- |
| **New art-directed flagship (1)** | Property management | A new `/industries/property-management` with its own art-directed experience. Suggested worlds: Commercial and Intelligence, showing the operational world of leasing, maintenance requests, owner reporting and tenant communication with synthetic data. Move the property-manager query from `/industries/real-estate` to the new page so the two do not compete; real estate keeps brokerages, teams and developers. Existing combo `real-estate × ai-automation` is reviewed for the split. |
| **Section of an existing flagship** | Luxury goods and fashion; travel and tourism | Sections inside the approved Hospitality and luxury flagship (Luxury world). No new pages, avoiding the duplication §07 warns against. |
| **Section of an existing page** | Accounting and consulting → Professional services. Fitness and wellness → Multi-location (franchise studios). | Accounting becomes a strong second-wave flagship candidate once document processing (A10) is verified. A combo such as document processing × professional services would come first. |
| **Founder decision** | Private equity and holding companies | Only worth a page if the founder has relevant relationships and a named advisory lead exists. Until then it is a section of the `digital-transformation` system and of technology advisory. |
| **Second wave (conditional)** | Insurance; logistics and transportation | Reconsider once document processing (A10) and AI customer support (A8) are verified. Each would need its own art-directed experience. |
| **Defer** | Manufacturing, recruitment and staffing, architecture and interior design, education, entertainment and media | Revisit on a stated trigger: Creative verified (architecture and interior design, entertainment), CGI verified (manufacturing), a written policy for AI in hiring (recruitment), or founder interest (education). |

Navigation also needs fixing: `src/config/navigation.ts` should list Hospitality and
luxury (finding O9).

---

## 7. Integration plan

This section only describes changes. **None of them has been made.** Each one is a
reviewed change, made after the founder approves this architecture, and nothing becomes
sellable until verified (§9).

| System | File(s) | Change needed |
| --- | --- | --- |
| **Commercial register** | `src/server/commercial/register.ts` | 1. Add the 26 project keys and 4 recurring keys (§5.6). Each gets classes, method (existing `PolicyKey`s only), pathways, starter, `basis` and a proposed deliverability, most at `arrangement` or `not_ready`. 2. Add an optional `practice?: "creative"` field. The pillar type stays `build \| automate \| grow`. 3. Split `mobile` into `pwa` plus native `mobile`. 4. Widen the scope wording of `cloud`, `ai_receptionist` and `ai_sales_assistant`. 5. Extend the `from` lists on existing recurring entries. 6. Keep `registerProblems()` green: every new page needs a register entry, and every new managed card needs a recurring entry. |
| **Deliverability and decisions** | `src/server/commercial/state.ts`, `src/server/commercial/decisions.ts` | No schema change: verification already works per key. Suggested new decision keys (no values): `svc.expansion_architecture`, `svc.creative_practice`, `svc.industry_property_management`, `blk.voice_consent_policy`, `blk.ai_creative_policy`, `blk.partner_terms`. |
| **CRM catalog and pricing** | `src/server/catalog.ts` | 1. Add `SEED_MAP` entries for new pages. 2. Fix the starter catalog so it also seeds the four public pages it misses today (O6). 3. New rows start **inactive** until verified, because AI proposal drafts read every active row (O8). 4. No new pricing method is needed. Prices, bands and delegate limits are set only from the private commercial desk and approved in the workspace. |
| **Business systems and managed cards** | `src/content/offerings.ts` | Three new systems at `readiness: "in_development"` (shown only to explain a path): **Customer support automation** (A7, A8, A9 text), **Document operations** (A10, A1), and **Brand and launch** (C1, C2, C8, C5). New managed cards only after their recurring entries are verified. Publish `website_care` once verified (Phase IX). |
| **Pillar and page content** | `src/content/pillars.ts`, `src/content/services.ts`, `src/content/capabilities.ts`, `src/content/commercial/types.ts` | 1. Complete `PILLARS[].services`, which drives the Architect labels and catalog seeding (O6). 2. Decide whether `Discipline` gains `creative` or Creative pages use `brand` and `product`. 3. Retire or align the 12-capability stack with the pillars (O1). 4. New `ServicePage` entries carry no numbers, clients or prices (types.ts rules). |
| **Navigation** | `src/config/navigation.ts` | Add new routes only when published. Add Hospitality and luxury to the industries list. Add a Creative group inside the services menu (not a fourth pillar). Resolve the Branding placement (O2). |
| **Project Architect** | `src/content/architect.ts`, `src/server/ai/prompts/architect.ts`, `src/components/architect/blueprintModel.ts` | 1. New objectives: "answer customer questions faster" (automate), "process documents without re-keying" (automate), "meet accessibility requirements" (build), "launch or refresh the brand" (creative). 2. Constraint: "accessibility obligations". 3. Component rules that link only to *published* pages, as `catalog-consistency.spec.ts` enforces. 4. The AI prompt's candidate list follows the published set. |
| **Ascervon Intelligence** | `src/server/next/consultant-knowledge.ts` (`TERMS`), `src/server/consultant/engine.ts`, `src/server/ai/prompts/consultant.ts`, `tests/consultant-eval/scenarios.json` | 1. Add a term set per new published page (required by the consistency test). 2. Recommend only published, verified services. 3. For held topics (video, PR, voice, white-label), give a plain answer that it is not offered now and point to the nearest real service. 4. Add evaluation scenarios for new and held services. |
| **Agent capability catalog** | `src/server/next/capabilities.ts` | Derive each service's `readiness` from register deliverability and verification instead of `"available"` (O7). Include `practice`. |
| **Proposal system** | `src/server/proposals.ts`, `src/server/ai/prompts/proposal-draft.ts`, `src/server/intelligence.ts`, `src/server/agreements.ts` | 1. Map most new keys to existing modules (website, custom_software, ai_agent, automation, seo, growth, enterprise). 2. Propose two modules: **`audit`** (fixed-scope audits: accessibility, QA, performance, AI evaluation, technical due diligence) and **`creative`** (rounds, approvals, usage rights and licences). 3. Filter AI drafts to verified services (O8). 4. Creative agreements need IP assignment and licensing terms reviewed by counsel. 5. `commercialReview` and the margin check stay unchanged; their thresholds remain private. |
| **CRM and lifecycle** | `src/content/intake.ts`, `src/server/crm.ts`, `src/server/lifecycle.ts`, `src/server/classification.ts` | 1. Add an intake need `creative` and fix the pillar of `brand` (O2). 2. Consider an `EngagementType` `creative` with its own stage path (concept → rounds → approval). 3. Audits can follow the existing website and software paths. 4. Classification rules recognise the new terms. |
| **Client workspace (portal)** | `src/app/portal/(app)/*`, `src/portal/status.ts` | 1. Creative already fits (`/portal/creative`, approvals, comparisons). Add kinds `motion` and `3d`. 2. Deliverables need report types for audits (accessibility, QA, AI evaluation). 3. Analytics needs views for support-agent and document-processing operations reports. 4. The demo stays on fixtures. |
| **AGNTEI** | `src/server/workforce.ts`, `docs/phase-x/AGNTEI-WORKFORCE.md` | 1. No new `Capability` value is needed: creative → `design` (A6), QA and accessibility → `quality` (A8), research and intelligence → `strategy` (A2), build work → `engineering` and `automation` (A5). 2. Update the knowledge pack (`docs/phase-x/agntei-knowledge.json`) when new entries are verified. 3. A6's inability to generate images, and the unverified design-tool connectors, limit Creative automation. 4. Posting reviews, sending support replies and placing calls are external communication, a hard limit, and are never delegated. |
| **Tests** | `tests/domain/commercial-architecture.cjs`, `e2e/catalog-consistency.spec.ts`, `e2e/seo.spec.ts`, `e2e/commercial.spec.ts` | Extend the assertions for `practice`, the new keys, inactive-until-verified rows and verified-only drafting. |

---

## 8. Open founder decisions

| # | Decision | Options or recommendation |
| --- | --- | --- |
| D1 | Approve the target shape: 57 capabilities, 53 on the active track, 4 held | Recommend approval as a *plan*. No build before the Stage 3 flagships are reviewed. |
| D2 | Ascervon Creative as a practice label, with no entity and no separate infrastructure | Recommend yes. Also decide whether a `/creative` page exists, and when (proposed: after three Creative capabilities are verified). |
| D3 | Who delivers Creative: staff, named contractors or partners | Founder decision. Partners need counsel-reviewed agreements and must never be presented as staff. |
| D4 | Named people for advisory capabilities (technology architecture, enterprise AI consulting) | Both stay sections until a named lead appears on `/about` (already pending in FOUNDER-DECISIONS). |
| D5 | QA positioning: "independent testing" (needs a separate reviewer) or "QA and test automation" | Recommend the second wording until independence is real |
| D6 | Voice agents: approve a vendor evaluation (spend) and a counsel-reviewed consent and disclosure policy, or keep voice held | Recommend held until both exist |
| D7 | Browser automation and data extraction | Recommend they stay held as standalone offers and are allowed only as written-authorized components (Phase IX rejected screen automation) |
| D8 | Digital PR and brand films or video | Recommend held. Revisit with a partner model if demand appears. |
| D9 | White-label engineering | Recommend deferring until partner terms are reviewed and capacity exists beyond the founder |
| D10 | Industries | Approve property management as the new flagship; luxury, fashion and travel as sections of Hospitality and luxury; accounting and consulting inside Professional services; fitness inside Multi-location. Decide on private equity and holding companies. |
| D11 | Register vocabulary | Approve the 26 project keys, 4 recurring keys, the `practice` field, and the `audit` and `creative` proposal modules |
| D12 | Fix the brand pillar inconsistency | Recommend BUILD (matches the register and navigation), with Creative as its practice |
| D13 | Wave A routes: which of the eight to build first after the flagships | Recommend accessibility, AI knowledge systems and document processing first: own buyers, clear evidence paths |
| D14 | Pricing for every new entry | Private commercial desk only; methods from the existing eight; approved in the workspace. Nothing here proposes an amount. |
| D15 | Publish `website_care` (open since Phase IX) | Recommend publishing once deliverability is verified |
| D16 | AI creative policy (licences, disclosure, provenance, rights review) | Needed before C10 can be offered |

---

## 9. Verification and activation gates

**Nothing is activated until verified. Pricing comes only from the private commercial
desk.** A capability moves through these gates in order. Passing one never skips another.

| Gate | Name | Passes when | Evidence recorded in |
| --- | --- | --- | --- |
| G0 | Proposed | A register entry exists at `not_ready` or `arrangement`, with an honest `basis`. Not shown publicly, not recommended, not proposable. | `register.ts` |
| G1 | Evidence | A runnable demonstration, or published *own* work, shows the capability, labelled honestly as simulation, concept, own product or internal system. Never presented as client work. | `src/components/demo/*`, `src/content/work*` |
| G2 | People | A named delivery owner and a separate reviewer exist (SQ), along with any specialist the capability needs: assistive-technology tester, 3D artist, designer, senior advisory lead, QA lead | Workspace staff records; `/about` once named |
| G3 | Tools, permissions and policy | Tools are licensed with founder authorization for any spend. Client-account and permission model is written. Policies are in place where needed (consent and disclosure for voice; AI creative policy; review-solicitation policy; partner terms), with counsel review where legal. | Decision register (`decisions.ts`) |
| G4 | Pilot | A pilot on Ascervon's own work or synthetic fixtures, reviewed by someone who did not build it, with results recorded honestly. No paid client pilot without D14 pricing. | Project records; review notes |
| G5 | Deliverability verified | The founder confirms deliverability in Workspace → Commercial model (`verified = true`, current `ready` or `conditional`). Only then is the entry `sellable` to agents and staff. | `state.ts` deliverability table |
| G6 | Pricing approved | The private commercial desk sets the method and amounts. A founder or executive approves the policy, band or service range in the workspace. Until then proposals that include the service cannot be approved (`commercialReview`). | Database: policies, bands, services |
| G7 | Public page | Only for capabilities with their own route. The page passes `e2e/seo.spec.ts` (unique query, no near-duplicate, no invented numbers or clients), `catalog-consistency.spec.ts`, creative review in the art-directed world, and accessibility and performance checks. | CI; review records |
| G8 | Knowledge surfaces | Consultant `TERMS`, Architect rules, the agent capability catalog and the AGNTEI knowledge pack are updated, and the consultant evaluation scenarios pass | Tests |

**Standing rules:**
- No outbound communication, publication, pricing, signing or payment by any agent.
- No unverified service in a proposal.
- No invented capacity, results, customers or partnerships on any page.
- The approved commercial policies, including margin rules, apply unchanged to every new
  entry.
- Discounts never bypass the minimum margin.

---

## 10. Relationship to Ascervon Labs

The Labs plan is on branch `claude/ascervon-labs`, in `docs/labs/`. It was read for
overlap only.

- **Labs** gives away *resources*: components, tools, fictional brand kits, templates and
  playgrounds, free and without an account. Each ends with one contextual line naming a
  service (`docs/labs/04-ACQUISITION.md` §8). Premium collections are listed only once
  they exist, and their pricing is a private decision.
- **Services** are commercial engagements for a specific client.

**Boundaries, so the two do not overlap:**

1. **Brand kits are not experience.** Labs' Brand Studio kits (for example Fenwright and
   Halvarre) are fictional. They are never evidence for C1 or for any industry, including
   architecture and interior design.
2. **Templates are not white-label.** Labs templates and example websites are free
   resources and do not replace B17. White-label stays a private, held channel.
3. **Education is not consulting.** Labs education is public and general. Client AI
   enablement (A13 and A14) is client-specific consulting.
4. **One line per resource, matched to the real service.** Each Labs resource ends with a
   line pointing to the service that builds it for real: the trace waterfall → Back-end,
   the agent run log → AI agents, the OKLCH palette → Brand strategy and identity, optical
   glass → Interactive digital experiences. Those lines point only to *published,
   verified* services.
5. **No flagship code in Labs before approval.** As F-14D-P2A §09 requires, no Stage 3
   flagship code enters the public registry before publication and licensing are
   approved.
