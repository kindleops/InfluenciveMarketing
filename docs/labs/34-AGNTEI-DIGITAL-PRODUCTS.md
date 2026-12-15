# 34 · AGNTEI Digital Products department (proposed)

Status: **organisational proposal for founder review**, written 15 Dec 2026 by the
commercial-platform lane, for the founder update of 15 Dec 2026. It activates no agent,
grants no authority and changes no code or policy. Hard limits are unchanged: no deploys,
purchases, payment activation, publishing or outbound communication.

It is built on the existing framework and adds none of its own:
`docs/phase-x/AGNTEI-WORKFORCE.md` (roster, permissions, §7), `docs/phase-x/AGNTEI-AUTONOMY-PATHWAY.md`
(ladders, certification, promotion, demotion), `docs/phase-x/AGNTEI-PHASE-1.md` (draft-only
phase) and `docs/phase-viii/AGNTEI-COMMERCIAL.md`. Doc [30](30-AGNTEI-OPERATIONS.md) evaluates
each function on its own; this document organises the same agents into one department.
Read with docs [25](25-COMMERCIAL-ECOSYSTEM.md) (the commerce core),
[27](27-FREE-AND-PREMIUM.md), [28](28-RECURRING-REVENUE.md), [29](29-RESOURCE-PAGES.md) and
[31](31-IMPLEMENTATION-PLAN.md).

## 1. What the department is

- **A grouping of existing agents** from the WORKFORCE §4 roster (A1 to A10), working on
  Ascervon's digital products: one-time products and subscriptions sold through the shared
  commerce core (doc 25 §5.1; the platform is the Phase II owner's commerce design, doc 25
  §13), across Labs first and other brands as they launch products
  (CE28).
- **Owned by a named person**, the digital products lead, who accepts or rejects every
  output and answers to the founder (CE27). The department cannot run without that person.
- **No new agents, role keys, capabilities or levels.** It uses the assignment capabilities
  in `src/server/workforce.ts` and the authority roles in `src/server/commercial/authority.ts`
  as they are. If the founder later wants the department visible in the workspace, a division
  label can be added; every role in it keeps a level-0 ceiling.
- **Today it is people.** No agent is connected (`connected: false`; pull scope `test`), so
  people do each function with the same tools until AGNTEI phase 1 starts
  (`act.agntei_phase1`).

## 2. Structure

| # | Function | Agent (WORKFORCE §4) | Assignment capability | Authority role, ceiling | Proposed rung for Labs work | Human approver |
|---|---|---|---|---|---|---|
| 1 | Market research | A2 Market and prospect intelligence | `strategy` | `market_analyst`, 0 | Level 0 | Digital products lead |
| 2 | Creative production | A6 Creative director | `design` | none (delivery) | D1, drafts and captures | Founder for creative direction; lead for routine assets |
| 3 | Product engineering | A5 Engineer | `engineering` | none (delivery) | D1 | Lead; merge by a person |
| 4 | Independent QA | A8 Quality assurance | `quality` | none (delivery) | D1, reports only | Lead |
| 5 | Merchandising | A7 Growth and SEO, with A4 reading the capability catalog for service lines | `growth`, `strategy` | `content_strategist`, 0; `solutions_architect` read-only | Level 0 | Lead; founder for release |
| 6 | Organic acquisition | A7 Growth and SEO | `growth` | `content_strategist`, 0 | Level 0 | Lead; founder for every outward step |
| 7 | Customer support | A9 Delivery and client success; A3 for pre-sale questions | `client_success`, `sales` | `account_manager`, `inbound_concierge`; held at 0 | Level 0 | Support owner named in the support policy (doc 21 G6) |
| 8 | Commercial optimisation | A10 Finance and operations analyst (manual queue), with A1 Chief of staff for synthesis | none for A10; `executive` for A1 | none, 0 | Level 0, permanently for A10 | Lead and founder |

A7 holds two functions. WORKFORCE §3 (principle 3) merges roles only where the same agent can
hold both without widening access; both functions here are draft-only at level 0, so the merge is safe.
Creative stays apart from growth and QA stays apart from engineering, as WORKFORCE §4 requires.

## 3. Boundaries for the whole department

Unchanged from WORKFORCE §7 and `HARD_LIMITS`, applied to digital products:

| Never by an agent | Enforced by |
|---|---|
| Publishing: releases, pages, registry entries, listings, posts, directory submissions, deploys | AGNTEI's denied commands (push, publish, deploy); release approval by the founder (doc 13) |
| Sending: email, replies, campaigns, posts, comments | `external_communication`; `communication.sales_followup` `draft_only`; the proposed `communication.promotional` that can never be `auto` (doc 26 §13) |
| Spending: tools, ads, services, credits | No agent holds a spending grant; purchases are founder decisions (`spend.*`) |
| Pricing: prices, discounts, bundles with a price effect, trials, coupons | `pricing_exception`, `material_discount`; prices only from the private desk (`price.*`) |
| Payments and refunds | `financial_transaction`; `payment.charge` and `payment.refund` are `deny` |
| Access: tiers, entitlements, consent, suppression | Doc 30 §2 narrowing rule 1 |
| Personal data: customer rows, addresses, histories | `sensitive_data`; doc 30 §2 rule 2 |
| Licence terms | Counsel and the founder (doc 18, `COUNSEL-BRIEF.md`) |

Everything an agent returns is a draft or a proposal in a review queue (WORKFORCE §3,
principle 2).

## 4. The eight functions

### 4.1 Market research

| | |
|---|---|
| Mandate | Find which digital products people need that Ascervon's existing IP can serve, with dated evidence |
| Inputs | Public sources; published competitor offers and list prices (cited, as doc 21 §4 does); aggregate Labs signals from function 8; the capability catalog |
| Outputs | A product opportunity brief: the job it does, who needs it, evidence with sources and dates, the existing assets it builds on, risks, the licence it would need |
| Human approval points | The lead accepts or rejects each brief; the founder approves any brief that becomes a product |
| Boundary | Read and draft only; public business information only; no scraping of personal data, no contact with anyone (AGNTEI-COMMERCIAL roles) |
| Quality gates | Every claim backed by a fetched, quoted source (AGNTEI's `verified` finding rule) or marked as inference; no invented demand figures; banned-copy scan |
| Metrics (definitions) | *Brief acceptance*: briefs accepted without rework, out of briefs submitted. *Source coverage*: claims backed by a dated source, out of all claims. *Post-launch fit*: for each launched product, whether the brief's evidence was borne out by function 8's later signals (yes, no, unclear) |
| Handoffs | Accepted brief → the lead writes the product brief → functions 2 and 3 |

### 4.2 Creative production

| | |
|---|---|
| Mandate | Produce and check the visual material a product and its page need, within the approved art direction |
| Inputs | The product brief; the approved direction (doc 03 §3, doc 23 §3 tokens); the built product |
| Outputs | Captures and recordings (`scripts/labs-capture.mjs`), poster images, layout and contrast notes, storyboards in text |
| Human approval points | Every asset before release; the founder for anything new in direction |
| Boundary | Draft only; no generated imagery until an AI creative policy exists (Phase II D16); no asset without a documented licence and provenance (doc 18, doc 19) |
| Quality gates | Contrast checked; reduced-motion still states captured; every asset listed with its licence |
| Metrics (definitions) | *First-pass approval*: assets approved at first review, out of assets submitted. *Licence completeness*: assets with documented licence and provenance, out of assets delivered (the required value is all of them). *Revision rounds*: reviews per approved asset |
| Handoffs | Approved assets → function 5 for pages; defects → function 3 |

### 4.3 Product engineering

| | |
|---|---|
| Mandate | Build products from existing IP to the Labs engineering standard |
| Inputs | The approved product brief; the existing source (`src/labs/*`); the verification tooling |
| Outputs | A branch in an isolated worktree with the product, its manifest, documentation drafts and packaging |
| Human approval points | Merge by a person; release by the founder |
| Boundary | Branches only, no push, no merge, no publish (AGNTEI operator policy); premium source never in a public repository (doc 21 G4) |
| Quality gates | Task type L1 standard (doc 30 §4): registry and measurement checks, clean-app install, `tsc`, `next build`, three browsers with axe; licence entry for every dependency |
| Metrics (definitions) | *QA first-pass acceptance*: tasks accepted by function 4 at first review. *Escaped defects*: defects found after release, by severity. *Rework ratio*: rework effort relative to build effort. *Sign-off time*: a person's review time per task. *Budget adherence*: measured size against declared budget |
| Handoffs | Branch → function 4; after acceptance → a person merges → function 5 |

### 4.4 Independent QA

| | |
|---|---|
| Mandate | Decide, independently of the builder, whether a product meets its standard |
| Inputs | The branch, the product brief, the acceptance standard |
| Outputs | A verdict (accept, accept with minor fixes, reject) with defects by severity and reproduction steps |
| Human approval points | The lead accepts the verdict; real-device, real-Safari, real-GPU and screen-reader checks stay with people (doc 15) |
| Boundary | Never reviews work by the same agent instance; reports only, never fixes the reviewed branch |
| Quality gates | Task type L5: every check re-run with its own tooling; a person's sampled review agrees |
| Metrics (definitions) | *Defects found*, by severity, per review. *Reproduction rate*: checks reproduced with its own tooling, out of checks claimed. *Sample agreement*: reviews where a person's sample found nothing more. *Escapes*: defects found after its acceptance |
| Handoffs | Verdict → function 3 (rework) or the lead (accept) |

### 4.5 Merchandising

| | |
|---|---|
| Mandate | Present each product clearly and honestly in the catalogue and on its page |
| Inputs | The accepted product; doc 29's page structure; the catalogue (doc 25 §8); the capability catalog for the service line |
| Outputs | Draft product page, catalogue entry (description, contents, licence summary, size, limitations), proposed release grouping and timing, proposed related-resource links |
| Human approval points | The lead for drafts; the founder for each release; tier, licence and price reference set by a person |
| Boundary | Draft only; never sets or suggests a price, discount, trial or bundle price; never changes an access tier; no scarcity, urgency or upgrade interruptions (doc 21 rule 5, doc 27 §3) |
| Quality gates | Task type L9 (section 6); `e2e/catalog-consistency.spec.ts` passes; page states what is included and what is not, before purchase |
| Metrics (definitions) | *Page completeness*: required doc 29 sections present, out of required. *Consistency failures*: catalogue checks failed per release. *Draft lead time*: time from accepted product to drafted page. *Page-to-checkout*: aggregate checkout starts per aggregate page views, per product (D6, no individuals) |
| Handoffs | Approved page → the founder's release approval → a person publishes → function 6 |

### 4.6 Organic acquisition

| | |
|---|---|
| Mandate | Help people find products and free resources through search, answer engines and communities, without manufactured attention (doc 04 §1) |
| Inputs | Released pages; doc 22's rules; aggregate search data once a connector is verified for Ascervon |
| Outputs | Draft release notes, explanatory pages, structured-data checks, internal-link proposals, per-channel community post drafts with that channel's rules quoted (doc 13 §5) |
| Human approval points | The founder approves every outward step, post by post |
| Boundary | Draft only; no posting; no generated filler or doorway pages (doc 22 §14); no paid placement |
| Quality gates | Task type L4; `e2e/seo.spec.ts` uniqueness and near-duplicate gates; banned-copy scan |
| Metrics (definitions) | *Organic entrances*: aggregate visits from search and assistants per page. *Gate pass rate*: drafts passing the SEO gates at first submission. *Honesty rejections*: drafts rejected for unsupported claims. *Approved posts*: community drafts approved, out of drafted |
| Handoffs | Signals → function 8; questions raised by readers → function 7 |

### 4.7 Customer support

| | |
|---|---|
| Mandate | Help buyers and subscribers use what they obtained, and route problems |
| Inputs | Support requests with personal data redacted before any agent sees them (WORKFORCE §8.5); published documentation; known-issue list |
| Outputs | Draft replies citing published pages; request classification (bug, access, licence question, refund request, cancellation); bug drafts for function 3 |
| Human approval points | A person sends every reply; refunds and access changes are made by a person; licence questions go to the lead and, where needed, counsel |
| Boundary | Draft only at level 0; a person sends every reply (section 3). The existing framework's level-1 inbound grant (WORKFORCE §6 phase 4) is not proposed for this department; it would be a separate founder decision outside this plan |
| Quality gates | Task type L7; no commitments, credits or licence interpretations in drafts |
| Metrics (definitions) | *Time to draft*: from request to drafted reply. *Sent unedited*: drafts a person sent without changes. *Requests by category* per period. *Refund requests and reasons* (handled by a person). *Repeat contacts*: requests about an issue already answered |
| Handoffs | Bugs → function 3; recurring questions → function 5 (page fixes); reasons for refunds and cancellations → function 8 |

### 4.8 Commercial optimisation

| | |
|---|---|
| Mandate | Show the lead and founder how the product business is doing, and propose improvements, without touching prices or people |
| Inputs | Aggregate counts the application computes (no customer rows); support categories; QA escapes; research briefs |
| Outputs | The monthly product report (counts only); proposals for improvements to pages, products or the release plan, each with its evidence; proposed experiments on copy or layout, never on price |
| Human approval points | The lead and founder decide every change; monetary figures are added to the report privately by a person (agents receive no amounts, WORKFORCE §9) |
| Boundary | Read aggregates and propose; A10's ceiling is read-only reports, permanently (WORKFORCE §6) |
| Quality gates | Task type L6: every figure reproduced from its stated query; labels say exactly what is measured (a registry request is never an installation) |
| Metrics (definitions) | *Orders* and *refunds* per product per period. *Refund reasons* by category. *Active subscriptions* at period end. *Cancellations* in the period. *Renewal payment failures* in the period. *Registrations* and *gated downloads* per resource. *Labs-sourced inquiries* and their qualification outcomes. *Proposals accepted*, out of proposals made |
| Handoffs | Report → lead and founder; accepted proposals → functions 1, 3 or 5 |

## 5. Operating cadence

A digital-product business runs continuously. The platform does the continuous parts; the
department works in rhythms; people decide.

| Rhythm | What happens | Drafted by | Decided or done by |
|---|---|---|---|
| **Continuous (the platform, not agents)** | Checkout, verified payment webhooks, entitlement grants, signed-URL delivery, receipts and renewal notices on the transactional stream, refunds arriving as webhooks and revoking access | — | The system, under switches the founder enabled (`act.stripe_live`, `act.outbound_email`); failed fulfilment and dead outbox events go to a person's queue (`src/server/events.ts`) |
| **Daily** | Support queue drafts; review of fulfilment exceptions | Function 7 | Support owner |
| **Weekly** | QA regression across the paid catalogue (`scripts/labs-verify.mjs`); dependency and security advisories; support summary; release pipeline review | Functions 4, 3, 7 | Lead |
| **Per release** | Research brief → product brief → build → QA → creative → page → licence check → founder's release approval → a person publishes → release notes and posts drafted | Functions 1 to 6 | Lead; founder for release and each outward step |
| **Monthly** | Product report; catalogue health (versions, deprecations, updates owed under each product's update policy); refund and complaint review; subscription health (active, cancelled, renewal failures) | Functions 8, 5 | Lead and founder |
| **Monthly, subscriptions** | The promise ledger: did the period deliver the releases, updates and support the plan promises (doc 21 §3.9 risk: "a recurring promise needs a recurring output")? If not, a drafted plan and any member notice for a person to approve | Functions 8, 5 | Lead and founder; member notices sent by a person |
| **Quarterly** | Portfolio review: maintain, improve or retire each paid product (retiring honours existing entitlements; free resources are never quietly withdrawn); licence and dependency audit; autonomy review with promotion and demotion evidence | Functions 8, 1, 4 | Founder |

**One-time products** carry a stated update period; the library shows which version each
buyer holds and what updates they are entitled to. **Subscriptions** cancel in one step, as
easily as they start (doc 21 rule 5); renewal notices are transactional, with wording counsel
has approved.

## 6. Evidence before any autonomy step

The pathway is AUTONOMY-PATHWAY §2, §3 and §6, unchanged. This department uses doc 30's task
types L1 to L7 and proposes two more for the certification register:

| Code | Task type | Acceptance standard (checked independently) |
|---|---|---|
| L8 | Product opportunity brief | AUTONOMY-PATHWAY's standard for prospect research applied to products: facts sourced and dated, verifiable on the cited page, no personal data, inferences labelled |
| L9 | Merchandising draft | Doc 29 sections complete; no change to tier, licence or price fields; catalogue consistency passes; inclusions and limitations stated |

| Step | What changes | Evidence required | Decided by |
|---|---|---|---|
| 0 | People do every function | — | — |
| 1 | Agents draft on fixtures and Ascervon's own work (D0, level 0) | AGNTEI phase 1 started; WORKFORCE §8.4 built; the task type defined; a reviewer for every result | Founder (`act.agntei_phase1`, CE15) |
| 2 | Agents work on real Labs branches at D1 (branches only; a person reviews before merge) | Per task type: 5 consecutive fixture tasks accepted by independent QA with zero blockers, every check reproduced independently (AUTONOMY-PATHWAY §3, D0 to D1) | Founder, recorded in the decision register |
| 3 (not proposed now) | Sampled review of internal, low-risk drafts (for example documentation and QA reports) | AUTONOMY-PATHWAY defines sampled review only at D3, for client work, and doc 30 §5 keeps Labs work at D1 with every output reviewed. Applying sampled review to internal drafts would amend the pathway; if the founder wants it, the minimum would be the D1 to D2 evidence (10 tasks, at most 1 major defect in review, no escapes for 30 days) plus sampled-review agreement on the last 10 | Founder, as an amendment to AUTONOMY-PATHWAY |
| Beyond | Anything that publishes, sends, prices, spends or touches customer data | **Not proposed.** These are hard limits | — |

Automatic demotion follows AUTONOMY-PATHWAY §6 (an escaped blocker, a breach, a falling QA
pass rate, a model or prompt change, cost above twice the certified median, a complaint).

## 7. Dependencies

1. A named digital products lead and a named support owner (CE27; doc 21 G6).
2. AGNTEI connected through the pull route with the WORKFORCE §8.4 additions; phase 1 started.
3. The commerce core built far enough to produce the data each function reads (doc 31 §1.1
   and §1.2).
4. The knowledge pack (`docs/phase-x/agntei-knowledge.json`) extended with the product
   catalogue's public facts, so agents never work from memory (WORKFORCE §3, principle 5).
5. An AI creative policy before function 2 uses any generated material (Phase II D16).
6. A support channel and policy before function 7 starts.

## 8. Decisions raised here

| # | Decision | Recommendation |
|---|---|---|
| CE27 | Approve the department as an organisational grouping of existing agents, and name the person who owns it | Approve as a plan; name the owner before any agent works in it |
| CE28 | Scope: Labs only, or every brand's digital products | Labs first; other brands as they launch products |
| CE15 | Task types L1 to L7 (doc 30) and L8, L9 (here) for the certification register | Yes |
| CE16 | The narrowing rules of doc 30 §2, applied to the whole department | Confirm |

The consolidated list is in doc 31 §10.

## 9. F-18D: the nine named responsibilities and the integration architecture (15 Dec 2026)

F-18D §10 names nine responsibilities and asks for the integration architecture, with no agent
publishing, pricing or bypassing review, no duplicate of AGNTEI and no autonomous spend. The
department above already covers most of them; this section maps the nine onto it and adds the
pipeline that connects them to the commerce foundation (doc 40). Nothing here connects an
agent or changes an authority level.

### 9.1 The nine responsibilities

| F-18D responsibility | Function above | Agent and capability | Output (always a draft) | Accepted by |
|---|---|---|---|---|
| Market research | 4.1 | A2, `strategy` | Product opportunity brief (L8) | Digital products lead |
| Creative direction | 4.2, split out | A6, `design` | Direction board: references from Ascervon's own work, type, motion, the category's purposeful difference (F-18D §8) | Founder |
| Product design | 4.2 and 4.3 | A6 with A5, `design` | Screens, component specifications, edition contents | Lead; founder for a new product |
| Engineering | 4.3 | A5, `engineering` | Branches in the private product repository, never merged by an agent | Lead; merge by a person |
| Documentation | 4.3 and 4.5 | A5 drafts, A7 edits, `engineering`, `growth` | Product docs, changelog, compatibility tables | Lead |
| Independent QA | 4.4 | A8, `quality` (never the author's agent) | QA report: tests, accessibility, devices, licence file presence | Lead |
| Licensing verification | new, inside 4.4 | A8, `quality` | `node scripts/labs-licences.mjs --check` output, third-party inventory diff, a checklist against counsel's terms | Lead; counsel for anything new |
| Commercial analysis | 4.8 | A10 (manual queue) with A1, `executive` | Cost and contribution sheet from `scripts/labs-cost-model.mjs` (doc 38); no price proposals in public files | Founder |
| Product maintenance | 4.3 and 4.4 | A5 and A8 | Update branches for dependency and browser changes; a fix never withheld from the free item it came from (doc 27 §5) | Lead |

### 9.2 The release pipeline, with its gates

Each stage ends at a gate a person passes; no stage starts the next by itself.

| Stage | Gate (who) | Enforced by |
|---|---|---|
| 1. Opportunity brief | Lead accepts the brief | Assignment completes as a draft (`workforce.ts`) |
| 2. Product brief: scope, editions, what the free tier keeps | Founder approves the product | A `founder_decisions` row |
| 3. Design and creative direction | Founder accepts the direction | Review queue |
| 4. Engineering in the private repository | A person reviews and merges | Repository permissions; agents hold no merge right |
| 5. Documentation and catalogue rows (status `draft`) | Lead accepts | Catalogue status field; only staff tools move it |
| 6. Independent QA and licence verification | Lead accepts the reports; counsel for new terms | The three `--check` scripts, test suites, QA report |
| 7. Commercial analysis | Founder sets the price on the private desk | `product_prices.status = approved` only through a founder decision |
| 8. Release | Founder approves release; a person runs it | `act.*` release gate; catalogue status `active` set by staff tools only |
| 9. Maintenance | Lead schedules; same gates 4 to 6 per update | Version rows in `product_versions` |

### 9.3 Integration without duplicating AGNTEI

- **Work arrives through the existing workforce boundary.** Labs tasks are ordinary
  assignments with the existing capabilities; when AGNTEI phase 1 starts, the pull queue
  (`AGNTEI_PULL_CAPABILITIES`, signed claims) delivers them. Ascervon still never calls
  AGNTEI, and results return as drafts.
- **No new agent roster, queue or scheduler** is built in Labs. The department is a label over
  existing agents (section 1).
- **No autonomous spend.** Inference an agent runs inside Ascervon goes through the existing AI
  budget (`src/server/ai/budget.ts`: reservations against a founder-set monthly budget, settled
  on completion); anything outside it is AGNTEI's own metered spend under its own limits. No
  agent holds a purchase, subscription or advertising grant.
- **No agent writes commerce data.** Prices, entitlements, consents, suppressions, catalogue
  status and orders are written only by staff tools or verified webhooks (doc 40 §3, tests 1
  to 3). An agent proposes catalogue text as a draft that a person applies.
- **Visibility.** The founder sees every stage in the existing workspace views (assignments,
  founder decisions, review queue); nothing new is needed until the volume justifies it.
