# 30 · AGNTEI in commercial operations (evaluation)

Status: **evaluation for founder review**, written 15 Dec 2026 by the commercial-platform
lane, for §08 of the founder's directive of 15 Dec 2026. It grants no authority, activates no
agent and changes no policy. It applies the existing AGNTEI framework to Labs and the shared
commercial platform; it does not create a new one.

Read with: `docs/phase-x/AGNTEI-WORKFORCE.md` (roster, permissions, §7 "never automated
without a person"), `docs/phase-x/AGNTEI-AUTONOMY-PATHWAY.md` (ladders, certification,
promotion, demotion), `docs/phase-x/AGNTEI-PHASE-1.md` (draft-only phase),
`docs/phase-viii/AGNTEI-COMMERCIAL.md`, and docs [25](25-COMMERCIAL-ECOSYSTEM.md),
[26](26-ACCOUNTS-AND-EMAIL.md) and [31](31-IMPLEMENTATION-PLAN.md).

This document evaluates each function on its own. Doc
[34](34-AGNTEI-DIGITAL-PRODUCTS.md) proposes how the same agents are organised as a Digital
Products department, with its cadence, metrics and handoffs.

## 1. Where AGNTEI stands today

| Fact | Source |
|---|---|
| No agent is active. The adapter reports `connected: false`. | `src/server/workforce.ts`; WORKFORCE §1 |
| The pull queue is off unless configured, and `AGNTEI_PULL_SCOPE=test` limits it to fixture assignments | AUTONOMY-PATHWAY status; `src/server/workforce.ts` |
| AGNTEI's own API binds to 127.0.0.1; its cloud runtime is dormant; it sends no webhooks | WORKFORCE §1 "The blocker", §8 |
| Phase 1 (draft-only on fixtures and Ascervon's own work) is approved as a plan; starting it is a founder activation | `act.agntei_phase1` in `src/server/commercial/decisions.ts` |
| AGNTEI's communications gateway, e-signature integration and autonomous mode are not used for Ascervon | WORKFORCE §2 "Implication" |

So everything below is **eventual**. Until AGNTEI is connected, a person does each function
with the same tools, as WORKFORCE §6 phase 0 already says.

## 2. The framework reused, unchanged

- **Permission vocabulary** (WORKFORCE §3): read, draft, propose, execute.
- **Commercial levels 0 to 4** (`src/server/commercial/authority.ts`), effective only when a
  grant is specified, verified, founder-approved, active, monitored and connected.
- **Delivery ladder D0 to D4** (AUTONOMY-PATHWAY §1). Labs and the commercial platform are
  Ascervon's own work, so the relevant rungs are D0 (fixtures) and D1 (internal: branches,
  a person reviews before merge). The effective level is the lower of the two ladders.
- **Hard limits, never delegated:** `pricing_exception`, `binding_commitment`,
  `financial_transaction`, `material_discount`, `contract_execution`, `unapproved_service`,
  `sensitive_data`, `external_communication` (`HARD_LIMITS`).
- **Never automated without a person** (WORKFORCE §7): sending, pricing, signing, payments,
  publishing, delivering to a client, selling an unverified service, sensitive data,
  granting authority.
- **Independent QA:** the author never reviews its own work (WORKFORCE §4; AUTONOMY-PATHWAY §5).
- **Certification per agent and per task type**, with promotion minimums and automatic
  demotion (AUTONOMY-PATHWAY §2, §3, §6).

### Labs-specific additions (narrowing only)

These follow from the commercial platform and **only remove** authority:

1. **Access tiers, entitlements, consent and suppression are never changed by an agent.**
   They decide who receives what and who is mailed. An agent may draft a proposed tier for a
   new resource; a person sets it.
2. **No agent reads customer records.** Customer lists, libraries, download histories and
   consent records fall under `sensitive_data`. Agents get aggregate counts and segment
   definitions, produced by the application, never rows.
3. **No agent touches the promotional stream.** The proposed `communication.promotional`
   action (doc 26 §13) defaults to `deny`, can only rise to `approval`, and an agent never
   holds an approver role.

## 3. The eleven functions

Each function lists the agent from the existing roster (WORKFORCE §4) and the assignment
capability in `src/server/workforce.ts`. "Ceiling" is the highest rung this evaluation
proposes for Labs work; the founder can set it lower.

### 3.1 Resource development

| | |
|---|---|
| Agent | A5 Engineer (`engineering`), with A6 for design input |
| Could do | Build a component, tool or kit change in an isolated worktree from an approved brief; run `scripts/labs-registry.mjs --check`, `scripts/labs-measure.mjs --check`, typecheck and lint; bump `item.json`; return a branch |
| Stays with a person | What gets built (the catalogue is a ceiling, not a quota, doc 03 §4); approving each collection; merge; release |
| Boundary | Review queue: branch only, no push, no merge (AGNTEI denies push and publish commands to every agent) |
| Ceiling | D1 |
| Evidence before any step | Proposed task type L1 (section 4) certified: 5 fixture tasks accepted by A8 with zero blockers for D0 to D1, then AUTONOMY-PATHWAY §3 |
| Dependencies | AGNTEI phase 1 started; read access to the repository (changes if the repository becomes private); WORKFORCE §8.4 items |

### 3.2 Creative production

| | |
|---|---|
| Agent | A6 Creative director (`design`) |
| Could do | Captures and recordings with `scripts/labs-capture.mjs`; visual comparison against the approved direction; contrast and layout checks; draft art-direction notes; storyboards in text |
| Stays with a person | Every creative decision; approval of any asset for release; anything shown as Ascervon's identity (the identity is a separate engagement, HANDOFF §3) |
| Boundary | Draft only. A6 cannot generate images today (WORKFORCE §1). No generated asset of any kind before an AI creative policy exists (Phase II `SERVICE-ARCHITECTURE.md` D16) and its licence is documented (doc 18, doc 19) |
| Ceiling | D1, drafts and captures only |
| Evidence before any step | Its design-tool connectors verified (they are catalogued, not verified); a blind review of its notes against the founder's own creative review rounds (`reviews/`) |
| Dependencies | AI creative policy; licence documentation for every asset (founder decision of 15 Dec) |

### 3.3 Independent engineering QA

| | |
|---|---|
| Agent | A8 Quality assurance (`quality`) |
| Could do | Run `scripts/labs-verify.mjs` (clean-app install, `tsc`, `next build`, Chromium, Firefox and WebKit with axe, console, overflow and motion checks); reproduce every check with its own tooling; report defects by severity |
| Stays with a person | Accepting the verdict; real-device, real-Safari, real-GPU and screen-reader testing (doc 15; not automatable here) |
| Boundary | Never reviews work it or the same agent instance authored; reports only, no fixes on the reviewed branch |
| Ceiling | D1 |
| Evidence before any step | Task type L5 certified; its verdicts agree with a person's independent review on a sample (AUTONOMY-PATHWAY §3, "sampled-review agreement") |
| Dependencies | The clean verification app (rebuilt per HANDOFF §5); Firefox and WebKit binaries |

### 3.4 Documentation

| | |
|---|---|
| Agent | A5 Engineer (technical documentation), checked by A8 |
| Could do | Draft documentation tabs, tutorials, props tables and Markdown twins from the source and manifests; flag where docs and source disagree |
| Stays with a person | Approval of every page before release; any statement about licences or legal terms |
| Boundary | Draft only; every fact traceable to source or a manifest; no invented numbers (D6 vocabulary: a registry request is never called an installation) |
| Ceiling | D1 |
| Evidence before any step | Task type L2 certified; banned-copy and `e2e/seo.spec.ts` gates pass on every draft |
| Dependencies | Doc [29](29-RESOURCE-PAGES.md) page structure |

### 3.5 Catalogue management

| | |
|---|---|
| Agent | A5 Engineer for manifests; A4 Solutions architect reads the capability catalog to check service lines |
| Could do | Draft manifest updates (version, dependencies, size, related resources); propose the service line for a resource from `GET /api/workspace/capabilities`; keep generated files in sync |
| Stays with a person | Access tier (public, registered, paid); licence; price reference; which service a resource may name (only published, verified services, Phase II §10) |
| Boundary | Propose only; tier, licence and price fields are outside any agent's write scope |
| Ceiling | D1 for manifests; level 0 for service lines |
| Evidence before any step | Task type L3 certified; `e2e/catalog-consistency.spec.ts` extended to Labs service lines |
| Dependencies | Doc 25 §8 catalogue; machine credential to read the capability catalog (WORKFORCE §8.4) |

### 3.6 Organic content

| | |
|---|---|
| Agent | A7 Growth and SEO (`growth`, role `content_strategist`, ceiling 0) |
| Could do | Draft release notes, tutorials and explanatory pages; check structured data, canonicals and internal links (doc 22); read aggregate search data once a read connector is verified |
| Stays with a person | Publishing anything; every community post or submission (doc 13: each outward step needs the founder) |
| Boundary | Draft only; no mass-generated pages, no doorway pages (doc 22 §14); one resource, one page |
| Ceiling | Level 0, D1 |
| Evidence before any step | Task type L4 certified; drafts pass the site's near-duplicate and content-honesty gates |
| Dependencies | Labs published (doc 31 step LS0); search connector verified for Ascervon (today it was written for another business, WORKFORCE §1) |

### 3.7 Segmentation

| | |
|---|---|
| Agent | A7 Growth and SEO, on aggregates only |
| Could do | Propose segment definitions from declared interests and stream consents (doc 26 §8); read segment sizes the application computes |
| Stays with a person | Creating or changing a segment; any use of behavioural data, which needs CE8 first |
| Boundary | Definitions and counts only; never member lists, addresses or individual histories (`sensitive_data`) |
| Ceiling | Level 0 |
| Evidence before any step | None proposed: this function stays draft-only |
| Dependencies | Doc 31 step LS4; CE8 |

### 3.8 Lifecycle marketing

| | |
|---|---|
| Agent | A7 Growth and SEO (copy), checked by a person |
| Could do | Draft lifecycle and release-note messages for a named segment, with the disclosure text that the opt-in showed |
| Stays with a person | Approving each campaign; sending; the decision to enable promotional email at all (`act.promotional_email`) |
| Boundary | Draft only. Sending is `external_communication`, a hard limit, and the promotional policy action cannot be set to `auto` (doc 26 §13) |
| Ceiling | Level 0, permanently |
| Evidence before any step | Not applicable: no autonomy step is proposed |
| Dependencies | Doc 31 step LS4; counsel's review (doc 26 §7) |

### 3.9 Support

| | |
|---|---|
| Agent | A9 Delivery and client success (`client_success`) for customers; A3 Sales development and qualification (`sales`, authority role `inbound_concierge`) for pre-sale questions |
| Could do | Draft replies from published documentation only, citing the page; classify requests (bug, licence question, access problem, refund request); open a bug draft for A5 |
| Stays with a person | Sending every reply; refunds (made in the provider's dashboard, never here); licence interpretations; access changes |
| Boundary | Draft only; packets redacted (WORKFORCE §8.5); refunds are `financial_transaction` |
| Ceiling | Level 0. This evaluation proposes no sending authority for Labs support: a person sends every reply. The existing framework's level-1 inbound grant (WORKFORCE §6 phase 4: verified conversation-quality evaluation, a channel grant, monitoring of every conversation, founder decision per channel) is not proposed here and would be a separate founder decision outside this plan |
| Evidence before any step | Task type L7 certified (drafts only) |
| Dependencies | A support channel and policy (doc 21 G6); doc 31 step LS3 |

### 3.10 Product improvement

| | |
|---|---|
| Agent | A1 Chief of staff (`executive`) for synthesis; A5 for fixes |
| Could do | Summarise public issue reports, A8 defect trends and aggregate use (copies, downloads, registry requests, labelled as such) into a proposed backlog with evidence |
| Stays with a person | Priorities; what gets built; any change to a free resource's scope (free stays complete, doc 21 rule 1) |
| Boundary | Propose only |
| Ceiling | Level 0 for synthesis; fixes follow 3.1 |
| Evidence before any step | Blind comparison of proposed priorities with the founder's own over a period the founder sets |
| Dependencies | The distribution repository's issues (D5), aggregate analytics (D6) |

### 3.11 Commercial analytics

| | |
|---|---|
| Agent | A10 Finance and operations analyst (no assignment capability exists; finance stays on the manual queue, WORKFORCE §4) |
| Could do | Draft the private monthly report from aggregate queries the application runs: registrations, downloads, Labs-sourced inquiries and their qualification outcomes, orders and refunds, each labelled with what it measures |
| Stays with a person | Reading revenue, margins and prices (private desk); any conclusion drawn from them |
| Boundary | Read-only aggregates; never customer rows, never price or margin values (WORKFORCE §9 gives agents no amounts) |
| Ceiling | Level 0, permanently (WORKFORCE §6 "Never: A10 beyond read-only reports") |
| Evidence before any step | Task type L6 certified (figures reproduced from the queries) |
| Dependencies | Doc 31 steps LS1 to LS3 produce the data |

## 4. Proposed Labs task types for certification

Added to AUTONOMY-PATHWAY §2's list, with the same record-keeping. None is certified.

| Code | Task type | Acceptance standard (checked independently) |
|---|---|---|
| L1 | Labs resource patch, no public API change | `labs-registry --check` and `labs-measure --check` pass; `item.json` bumped; clean-app install, `tsc` and `next build` pass; axe zero violations at two widths in three browsers; reduced-motion still state intact; no new dependency without a licence entry (doc 19) |
| L2 | Resource documentation draft | Every fact traceable to source or manifest; banned-copy scan clean; no invented numbers; links resolve |
| L3 | Catalogue manifest update | Generated files in sync; no change to tier, licence or price fields; service line names a verified service |
| L4 | Release notes or explanatory page draft | Passes `e2e/seo.spec.ts` uniqueness and near-duplicate gates; states only what the release contains |
| L5 | Independent QA report | Reproduces each check with its own tooling; defects by severity; reviewer is not the author |
| L6 | Aggregate commercial report draft | Every figure reproduced from the stated query; labels match what is measured |
| L7 | Support reply draft | Answers only from published pages and cites them; no commitments, refunds or licence interpretations |

## 5. Order of introduction

| Step | What | Needs |
|---|---|---|
| 0 | People do all eleven functions, using these docs | Nothing new |
| 1 | A8 QA (3.3) and A5 documentation drafts (3.4) on Labs fixtures and Ascervon's own branches | `act.agntei_phase1`; WORKFORCE §8.4; tasks L2 and L5 defined in the certification register |
| 2 | A5 resource patches (3.1), catalogue drafts (3.5), A6 captures (3.2) | L1, L3 at D1 |
| 3 | A7 organic content drafts (3.6); A10 report drafts (3.11) | Labs published; L4, L6 |
| 4 | A9 and A3 support drafts (3.9); A1 synthesis (3.10) | A support channel exists; L7 |
| 5 | A7 segment and lifecycle drafts (3.7, 3.8) | Doc 31 step LS4 built, with the promotional switch still off |

No step moves an agent above draft, propose or D1, and no step involves publishing, sending
or spending. Every step is a founder decision recorded in the decision register.

## 6. Decisions raised here

| # | Decision | Recommendation |
|---|---|---|
| CE15 | Add task types L1 to L7 to the certification register, and allow A5, A6, A7 and A8 to work on Labs as D1 internal work once AGNTEI phase 1 starts | Yes, in the order of section 5 |
| CE16 | Confirm the three narrowing rules in section 2 (no agent changes tiers, entitlements, consent or suppression; no agent reads customer rows; no agent touches the promotional stream) | Confirm |
