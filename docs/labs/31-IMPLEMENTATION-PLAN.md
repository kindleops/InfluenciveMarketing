# 31 · Commercial implementation plan (proposed)

Status: **proposal for founder review**, written 15 Dec 2026 by the commercial-platform lane,
for §09 of the founder's directive of 15 Dec 2026. It sequences docs
[25](25-COMMERCIAL-ECOSYSTEM.md), [26](26-ACCOUNTS-AND-EMAIL.md) and
[30](30-AGNTEI-OPERATIONS.md) with its organisational form in
[34](34-AGNTEI-DIGITAL-PRODUCTS.md), and the product documents [27](27-FREE-AND-PREMIUM.md)
(free and premium), [28](28-RECURRING-REVENUE.md) (recurring revenue) and
[29](29-RESOURCE-PAGES.md) (resource pages), written in parallel by another lane and
reconciled with this plan in review.

Effort is given in **engineer-weeks, as estimates** of focused build and test time for one
engineer, not calendar promises. No prices, margins or revenue figures appear here; nothing
is built, switched on or bought because of this document.

## 1. The sequence in one view

| Phase | What | Entitlement sources live | Effort (estimate) | Starts when |
|---|---|---|---|---|
| **0** | Finish the Founding Collection and its Phase II integration. No commerce. | None | 5 to 8 (Labs) plus 1.5 to 3 (Phase II owner) | Now |
| **1** | Labs to services: the fastest revenue path, entirely on existing systems | None | 1.5 to 3 | Labs is public (Phase 0 exit) |
| **2** | Shared accounts, verified email, library, gated downloads | Free registration | 8 to 12 | Phase 0 exit; CE1, CE4 to CE6, CE10, CE11 |
| **3** | Paid digital goods: one first product | Purchase | 5 to 9, plus 2 to 3 if a private registry is in scope | Phase 2 exit; doc 21 gates G1 to G8 |
| **4** | Promotional and lifecycle email, built and left **off** | — | 4 to 6 | Phase 2 exit; counsel's review under way |
| **5** | Subscriptions, team seats, engagement grants, more brands | Subscription, team seat, service engagement | 7 to 11 before any new brand surface | Phase 3 exit; doc 28 decisions |
| AGNTEI | Draft-only help, function by function (doc 30 §5), organised as the Digital Products department (doc 34) | — | Set in AGNTEI's own plan | `act.agntei_phase1` |

**The Ascervon launch is not waiting for any of this.** The website's own launch follows the
Phase X deployment runbook (`docs/phase-x/DEPLOYMENT-RUNBOOK.md`) and the Phase II merge.
No phase here is a prerequisite for it. Labs Phase 0 follows the Phase II merge (doc 23 §10,
P4), and every later phase follows Labs.

Phase 1 is first because it needs almost no new code: every step from a Labs page to an
invoice already exists. Phases 2 and 3 are the shared infrastructure §09 names (downloads,
accounts, entitlements, billing). Phase 4 is built only once there are people who have
consented to hear from Ascervon, and it ships switched off.

### 1.1 The shared commerce core, in the founder's priority order

The ten capabilities of doc 25 §5.1 are one commerce core, one module each, reused by every
brand. This is where each is built.

| # | Capability | Built in | Note |
|---|---|---|---|
| 1 | Unified customer accounts | Phase 2 | Team accounts in Phase 5 |
| 2 | Email registration | Phase 2 | Needs transactional email on (CE6) |
| 3 | CRM | Phase 1 (Labs source), Phase 2 (customer link, contact panel) | Extends the workspace CRM; no new CRM |
| 4 | Consent management | Phase 2 (records, suppression, transactional), Phase 4 (promotional streams) | Promotional stays off |
| 5 | Product catalogue | Phase 2 | Generated from the Labs catalogue; services catalogue referenced |
| 6 | Digital checkout | Phase 3 | Test mode until `act.stripe_live` |
| 7 | Resource entitlements | Phase 2 (free registration), Phase 3 (purchase), Phase 5 (subscription, seat, engagement) | Pulled forward: gated downloads need it |
| 8 | Automated delivery | Phase 2 (downloads), Phase 3 (fulfilment after payment) | Pulled forward with 7 |
| 9 | Subscriptions | Phase 5 | Only after one-time sales have worked (doc 28 §3.1) |
| 10 | Commercial licensing | Phase 3 | Acceptance record must exist before the first payment; counsel's text first |

### 1.2 Commercialising existing IP before expanding the catalogue

Founder update of 15 Dec 2026: sell what already exists, or what can be made from it, before
adding new free collections (C1 onward in doc 12). None of the five products below adds a free
resource, and **nothing free is reduced to make room for them** (doc 21 rule 1). Product
definitions and tiers are in docs [27](27-FREE-AND-PREMIUM.md) and
[28](28-RECURRING-REVENUE.md); nothing here is priced.

**The first-sale slice.** Every product needs the same minimum part of the core: accounts (1),
registration (2), the CRM link for purchases (3), transactional consent and suppression (4),
catalogue (5), checkout (6), entitlements (7), delivery (8) and licence acceptance (10).
Built straight through, without Phase 2's extras (synced favourites, saved configurations,
complete reports, the customer list view), that slice is **about 9 to 14 engineer-weeks
(estimate)**: accounts and registration 2 to 3, CRM link 0.25 to 0.5, consent minimum 0.5,
catalogue 0.5 to 1, checkout and webhook 1.5 to 2, entitlements 0.5 to 1, delivery 1 to 1.5,
licence acceptance 0.5 to 1, tax 0.5 to 2, tests and security review 1.5 to 2. Whether to take
this fast path is CE25.

| | (a) Premium components | (b) Branding kits | (c) Website templates | (d) Software starter kits | (e) Labs Pro membership |
|---|---|---|---|---|---|
| **Existing assets that can be sold now** | None as they are: the ten components are MIT and stay free. Sellable once composed: application sections built from them (for example an agent operations console from the run log, approval gate, trace waterfall and citation answer; doc 27 type 3). Candidates later: the Phase II signature pieces (silk field, monolith scroll stage, glass workforce), only after D11's flagship and asset-rights approvals; selling them is a founder choice that doc 27 does not cover | None as they are: Fenholm and Halvarre are fictional and are never sold as identities (doc 21 §3.5). Sellable once made: a mark-free brand system template built from the kit system (token pipeline, kit book layouts, palette tool) | None as it is: the Fenholm example site stays free. Sellable once extended: a production-oriented template on the same engine and the same packaging script (`scripts/labs-package-site.mjs`, verified to install, typecheck and build), with more page types, a content model and a deployment guide | None: the M3 starter is planned, not built. Basis: the Labs runtime (`src/labs/lib`), registry and verification tooling. Never extracted from the portal, workspace or CRM (doc 14) | None: there is nothing yet to subscribe to. Fastest honest form: a one-time **all-access pass with a year of releases and updates**, sold once two premium products exist; it becomes the Labs Pro subscription in Phase 5 (doc 27 §6, doc 28 §3.1) |
| **Minimum infrastructure slice** | First-sale slice; download of a source package. Private registry later (CE24) | First-sale slice | First-sale slice | First-sale slice, plus transactional security notices to buyers | The pass: first-sale slice only. The subscription: plus subscriptions (9); teams (Phase 5) for team plans |
| **Blockers** | Commercial licence (counsel, doc 21 G3); premium source outside every public repository (G4; repository visibility); payment activation and tax (G5, CE12, `act.stripe_live`); support and refund policy (G6, CE23); price on the private desk (G7) | Kit licence (counsel; CC BY cannot carry D3); font licence files; the same payment, support and price gates | Template licence (counsel); the service-conflict rule (doc 21 §3.3); fictional names (Fenholm decision); a dependency update policy; the same payment gates | A named maintainer; a security review per release; the highest liability of any offer (doc 21 §3.6); licence and payment gates | Two or more premium products; one-time sales have worked; a held release cadence (doc 21 §3.9, doc 28 §3.1); cancellation as easy as joining |
| **Product effort (estimate; Labs work, from doc 27 §5 and §6)** | 6 to 8 weeks for the first collection (200 to 280 h) | 3 to 6 weeks | 3 to 5 weeks | 4 to 8 weeks per starter, plus security review and ongoing maintenance | The pass: 1 to 2 weeks beyond the products. The subscription: subscriptions module 3 to 5 engineer-weeks plus 1 for presentation (Phase 5). The release cadence is continuing work, not estimated |
| **Order** | **1st** | 3rd | **2nd** | 5th (last) | 4th |

The order follows doc 21 §6 and doc 27 §6 (the two documents now give the same order): the
composed premium collection first (most of its parts exist, lowest liability), then one
template, then the mark-free brand system, then the all-access pass and, once one-time
products have worked, the membership, and starter kits last. Product effort is doc 27's Labs
estimate and runs beside the platform slice above, not after it. In every column the
counsel-drafted licence and the payment activation, not engineering, set the earliest date,
together with doc 21's gates G1 (the free collections public and maintained for a period the
founder sets) and G2 (measured signals). Whether "commercialise existing IP first" shortens
the G1 and G2 periods is an open founder choice (doc 21 §7 item 6 already asks the founder
for those thresholds), not something this plan assumes.

## 2. Phase 0: Founding Collection and Phase II integration

| | |
|---|---|
| **Scope** | Everything in HANDOFF §10 and doc 23 §10: the F-17D answers to HANDOFF §7 applied (E2 to E11); visual polish (homepage dark upper frame and edge artefacts); Fenholm adopted (done 15 Dec after the doc 20 section 6 research); Composer as an experimental beta; licence documentation per file, font, illustration, asset and download (COUNSEL-BRIEF); all available compatibility testing and the founder-assisted device checklist; path helper (P7), token aliases (P8), duplicate chrome behind a flag; release manifest and staged build (P6); route move to `/labs`; the Phase II owner's integration change (Research group, footer column, search rows, sitemap, `llms.txt`, service-page links); staging check; deployment when the founder authorises it |
| **Reused** | The whole Labs build, `scripts/labs-*`, the Phase II chrome and tokens, infrastructure patches 01 to 09 (`infra/`), doc 15 verification |
| **New work** | None commercial. Each resource keeps its one existing service line (doc 04 §8) |
| **Dependencies** | Phase II merges to main first; patches applied and measured by the Phase II owner; counsel on the kit licence; release list approved |
| **Founder decisions** | Those HANDOFF §7 items F-17D left conditional (E2, E4, E6, E8, E9); doc 23 N1 to N8; release list; deployment |
| **Exit criteria** | The approved Founding Collection is public at `/labs`; a production-equivalent build contains only approved names and every unapproved path returns 404; the doc 15 browser checks pass on staging; the integration links resolve; the founder has authorised the deploy |
| **Not done** | Accounts, email capture, gating, payments, promotional email, analytics beyond D6, AGNTEI work, any catalogue expansion or redesign |
| **Effort (estimate)** | Labs side 5 to 8: path helper 1, token aliases and chrome flag 1, release manifest and staging 1, visual polish 1, compatibility testing and checklist 0.5, route move 0.5, Fenholm rename 0.5 to 1 (done 15 Dec), staging verification 0.5 to 1, review fixes 0 to 1. Phase II owner 1.5 to 3 for the integration change and patches |

## 3. Phase 1: Labs to services, on existing systems

The fastest commercially viable path. A visitor who finds a resource useful can ask
Ascervon to build the real thing; everything after the inquiry already exists.

| | |
|---|---|
| **Scope** | (1) Each service line links to `/start` with `context.from = "labs"` and the resource key, beside its existing service-page link. (2) `sourceOf` in `src/server/crm.ts` gains a "Labs resource" branch, so these opportunities are counted on their own. (3) CI checks that every service line names a published, G5-verified service (extend `e2e/catalog-consistency.spec.ts`). (4) A saved workspace view of Labs-sourced opportunities and their outcomes. (5) Optional, if the founder wants measurement now: the aggregate event endpoint from doc 05 §5.4 (D6 already approved) |
| **Reused** | `/start` and `src/content/intake.ts` (context fields); `/api/inquiry`, `ingestInquiry`, duplicate detection and rate limits; qualification (`src/server/qualification.ts`); opportunity briefs (`src/server/intelligence.ts`); proposals with `commercialReview` and the margin check; agreements and signatures (`src/server/agreements.ts`, `src/server/signatures/signpro.ts`); client portal onboarding; invoices with bank transfer or Stripe hosted invoices (`docs/phase-x/PAYMENTS.md`); `saved_views`; the `opportunities_source` index |
| **New work** | One `sourceOf` branch and its test; link changes on Labs pages; one consistency test; one saved view; optionally `POST /api/labs/event` with Workers Analytics Engine |
| **Dependencies** | Phase 0 exit; the Ascervon site deployed (`act.deploy_production`); at least one service verified (Phase II gate G5) and priced on the private desk (Phase II G6); inquiry alerts configured (`arch.inquiry_alerts`) |
| **Founder decisions** | CE21; the existing `price.entry_offers` and `price.discovery_fees` decisions (private desk); `act.outbound_email` if inquirers are to receive the existing acknowledgement email |
| **Exit criteria** | A test inquiry from a Labs page arrives in the workspace with source "Labs resource" and the resource key; the consistency test fails when a line names an unverified service; the saved view lists only Labs-sourced opportunities |
| **Not done** | Accounts, gating, automated follow-up (sales follow-up stays `draft_only`), any per-person tracking of resource users |
| **Effort (estimate)** | 1.5 to 3: source branch and test 0.25, links 0.5, consistency test 0.5, saved view 0.25, event endpoint 0 to 1.5 |

## 4. Phase 2: shared accounts, verified email and gated downloads

| | |
|---|---|
| **Scope** | Doc 26 §2 to §6 and §9 to §12: customer identity and sessions; verified email by code and link; consent records and wording versions; library, saved items and preferences; private resource bucket and signed-URL downloads; free-registration entitlements; suppression checks inside `sendEmail`; customer list and contact panel in the workspace; export, deletion and retention; Turnstile. Optionally 2b: the first complete personalised report (the Project Architect blueprint as a saved, downloadable report) |
| **Reused** | `src/server/comms.ts` and `src/server/email/*`; `src/server/policy.ts`; `src/server/auth/password.ts` and `recovery.ts` patterns; `src/server/ratelimit.ts`; `src/server/storage/index.ts` (`signedUrl`), `src/server/files.ts`, the 303 pattern in `src/app/api/files/[id]/route.ts`; `src/server/retention.ts`; `/api/webhooks/resend`; the founder decision register; Labs catalogue generation (`scripts/labs-registry.mjs`) |
| **New work** | Migration for the Phase 2 tables (doc 26 §14); an R2 storage driver; customer pages under `/account/`; two transactional templates (code, marketing confirmation); the download route; workspace customer view; CSP exception for Turnstile (Phase II owner) |
| **Dependencies** | Phase 0 exit; the platform owner agrees the schema (CE18); a private R2 bucket (CE10); transactional email enabled for customer flows on staging, then production (CE6); privacy notice updated by the Phase II owner; counsel's answers to doc 26 §7 questions 1, 2, 5 and 6 |
| **Founder decisions** | CE1, CE2, CE4, CE5, CE6, CE9, CE10, CE11, CE13, CE14, CE17, CE19 |
| **Exit criteria** | On staging with test records: a gated item downloads only after verification, through a signed URL that expires within 300 seconds; the same file is unreachable by any public URL (checked by direct requests and by a grep of static assets and the distribution export); a suppressed address is never sent to; deletion removes what doc 26 §11 says; enumeration responses are identical; an independent security review has no open blocker or major finding; the founder authorises the production switch |
| **Not done** | Payments, promotional email (switch absent or off), behavioural segmentation, teams, subscriptions |
| **Effort (estimate)** | 8 to 12: schema and data layer 1 to 1.5; verification, sessions, Turnstile and limits 1 to 1.5; consent and preferences 0.5 to 1; library and saved items 1 to 1.5; storage driver, download route and file move 1 to 1.5; suppression and webhook feed 0.5; templates 0.5; workspace views 0.5 to 1; export, deletion and retention 0.5 to 1; tests and staging verification 1 to 1.5. Option 2b adds 1 to 1.5 |

## 5. Phase 3: paid digital goods

| | |
|---|---|
| **Scope** | The first paid product chosen in doc 27 (it recommends one composed premium collection, then one template), sold through the platform: orders, hosted checkout, signed webhook to entitlement, refunds and chargebacks revoking access, receipts on the transactional stream, licence shown and accepted before payment |
| **Reused** | `src/server/payments/stripe.ts` (test mode unless `PAYMENTS_LIVE=on`, idempotency keys, replaceable transport for tests); `/api/webhooks/stripe` and `webhook_events`; Phase 2 identity, entitlements and downloads; `payment.charge` and `payment.refund` stay `deny` |
| **New work** | `orders` and `order_lines`; checkout session creation; the webhook handler; storefront presentation (a Labs buy panel first; a Marketplace surface only when there are several products, CE3); tax integration per CE12; optionally an authenticated private registry for premium source (doc 21 §3.2) |
| **Dependencies** | Phase 2 exit; doc 21 gates G1 to G8 (licences drafted by counsel, premium source outside every public repository, payment and tax path verified in test mode, support and refund policies with a named owner, prices set privately); the repository made private before premium work (E9 intends private visibility; the founder action is in doc 33) |
| **Founder decisions** | CE12, CE22, CE23, CE24; `act.stripe_live`; the private-desk price decision for the product |
| **Exit criteria** | In test mode: a purchase grants the entitlement only on a verified webhook; a refund made in the provider's dashboard revokes it; replayed webhooks change nothing; the receipt carries no promotional content; tax is computed as decided; counsel's licence text is the one shown |
| **Not done** | Subscriptions, team seats, third-party sellers, promotional email, live payments until `act.stripe_live` |
| **Effort (estimate)** | 5 to 9: orders, checkout and webhook 1.5 to 2; entitlement grant, revocation and receipts 0.5 to 1; licence display and acceptance record 0.5; storefront presentation 1 to 1.5; tax 0.5 to 2 (depends on CE12); tests and test-mode verification 1 to 2. A private registry adds 2 to 3 |

## 6. Phase 4: promotional and lifecycle email, built and off

| | |
|---|---|
| **Scope** | Doc 26 §6 to §8 and §10: the separate promotional stream and subdomain; double opt-in confirmation; per-brand streams; declared-interest segments; campaign drafts with approval by a person; one-click unsubscribe headers and pages; send-time checks of consent, suppression and switches; provider events feeding suppression |
| **Reused** | `sendEmail` and the communications ledger; the email layout and templates; `policy_overrides`; Resend webhooks |
| **New work** | `communication.promotional` (default `deny`, never `auto`); `PROMOTIONAL_EMAIL` switch; `segments` and `campaigns`; unsubscribe endpoints; a campaign approval view in the workspace |
| **Dependencies** | Phase 2 exit; counsel's review of doc 26 §7 questions 3 and 4; DNS for the promotional subdomain (founder action); D6 amendment if behavioural segments are wanted (CE8) |
| **Founder decisions** | CE7, CE8, CE17; and, separately and later, `act.promotional_email` |
| **Exit criteria** | On staging with test records: no message leaves with the switch off; with it on, only confirmed consents in the selected segment receive a campaign a person approved; unsubscribe takes effect before the next send; a complaint suppresses every promotional stream |
| **Not done** | **Activation.** Phase 4 ends with promotional email still off. No sequence starts automatically on registration |
| **Effort (estimate)** | 4 to 6 |

## 7. Phase 5: recurring, teams, engagements and more brands

| | |
|---|---|
| **Scope** | Subscription entitlements and billing per doc 28; team accounts with seats; engagement grants from executed agreements (policy `approval`, like `invoice.issue`); a linked library inside the portal for people who are also clients; onboarding further brands (Academy when D9 is revisited; Marketplace when several products exist; Intelligence saved reports) onto the same identity, catalogue and entitlements |
| **Reused** | Everything above; `billing_plans` conventions; `agreements`, `memberships` and the portal |
| **New work** | Subscription handling; `customer_teams` and `team_members`; seat management; engagement grant action; identity linking (doc 25 §6.3); each brand's own pages |
| **Dependencies** | Phase 3 exit; doc 28 decisions; doc 21 §3.9's preconditions for any membership (two or more premium products, a held release cadence) |
| **Founder decisions** | Doc 28's decisions; CE3 for Marketplace and Studio; D9 for Academy |
| **Exit criteria** | Per capability, verified in test mode on staging, as Phase 3 |
| **Not done** | Third-party sellers or payouts; any brand with its own infrastructure |
| **Effort (estimate)** | 7 to 11 before brand surfaces: subscriptions 3 to 5, team seats 2 to 3, engagement grants 1, identity linking 1 to 2. Each new brand surface is estimated when it is scoped |

## 8. Which existing systems are reused, and where

| System | Path | Used in phase |
|---|---|---|
| Inquiry intake and CRM | `/api/inquiry`, `src/server/crm.ts`, `src/content/intake.ts` | 1, 2 |
| Qualification, briefs, proposals, margin check | `src/server/qualification.ts`, `src/server/intelligence.ts`, `src/server/proposals.ts`, `src/server/commercial/margin.ts` | 1 |
| Agreements, signatures, portal onboarding | `src/server/agreements.ts`, `src/server/signatures/signpro.ts`, `src/app/portal/(app)/*` | 1, 5 |
| Invoices and payment pathways | `src/server/billing.ts`, `src/server/payments/*`, `docs/phase-x/PAYMENTS.md` | 1, 3 |
| Communications and templates | `src/server/comms.ts`, `src/server/email/*` | 2, 3, 4 |
| Policy engine and authority | `src/server/policy.ts`, `src/server/commercial/authority.ts` | 2 to 5 |
| Founder decision register | `src/server/commercial/decisions.ts` | All |
| Auth patterns | `src/server/auth/*`, `src/server/next/auth.ts` | 2 |
| Rate limits, retention | `src/server/ratelimit.ts`, `src/server/retention.ts` | 2 |
| Private files | `src/server/storage/index.ts`, `src/server/files.ts` | 2, 3 |
| Webhook ledger | `src/server/webhooks.ts`, `webhook_events` | 2, 3, 4 |
| Event outbox | `src/server/events.ts`, `src/server/handlers.ts` | 2 to 4 (fulfilment and retention jobs) |
| Workspace views | `saved_views`, `src/app/workspace/(app)/*` | 1, 2 |
| Labs catalogue and registry | `scripts/labs-registry.mjs`, `src/content/labs/catalog.generated.json` | 2, 3 |
| Hosting and database | `ascervon-production` Worker, Postgres via Hyperdrive (Phase X plan) | All; no new account or subscription |

## 9. Coordination with the separate commercial workstream

- **Ownership (CE18).** Shared platform code (`src/server/*`, `src/server/db/schema.ts`
  migrations, `next.config.ts` CSP, `src/app/robots.ts`, the privacy page) belongs to the
  Phase II (platform) owner. Labs builds the Labs surfaces and supplies the Labs catalogue.
  Labs proposes diffs for shared files; it does not apply them (HANDOFF §3).
- **Their gates stay in force.** Phase II gates G0 to G8 decide which services a Labs line may
  name; doc 21 gates G1 to G8 decide when a paid Labs product may launch.
- **Where this plan differs** from their documents is listed in doc 25 §13: a separate
  customer identity, two new communication purposes, a second sending subdomain, and §05's
  narrowing of "free and without an account". Each needs their review.
- **Gating.** Docs 26 §2 and 27 §4 now apply the same narrow reading of §05; the founder
  confirms it in CE1 before Phase 2 is scoped.

## 10. All founder decisions raised in docs 25, 26, 30, 31 and 34

| # | Decision | Recommendation | Owner | Needed by |
|---|---|---|---|---|
| CE1 | Confirm that §05 supersedes earlier no-registration rules for packaged downloads, complete reports and saved items only (the reading docs 26 §2 and 27 §4 share); decide whether the distribution repository carries packaged sites | Narrow gate as in doc 26 §2.2 | Founder | Phase 2 |
| CE2 | Legal entity and controller for the six brands | One entity; counsel confirms | Founder, counsel | Phase 2 |
| CE3 | One name for the creative practice ("Studio" or "Ascervon Creative"); Marketplace as Ascervon's own storefront, no third-party sellers | As stated | Founder, Phase II owner | Phase 3 |
| CE4 | Separate `customers` identity rather than extending `users` | Separate | Founder, platform owner | Phase 2 |
| CE5 | Passwordless customer accounts | Yes | Founder | Phase 2 |
| CE6 | Enable transactional email for customer flows (extend `act.outbound_email`) | Only when Phase 2 passes on staging | Founder | Phase 2 exit |
| CE7 | Promotional subdomain and provider identity; new key `act.promotional_email` | Separate subdomain; off until counsel has reviewed | Founder | Phase 4 |
| CE8 | Amend D6 so first-party library events may segment consenting subscribers | Optional; declared interests work without it | Founder | Phase 4 |
| CE9 | Retention periods and any inactivity rule | With counsel | Founder, counsel | Phase 2 |
| CE10 | Private R2 bucket for resource files | Yes, in the existing account | Founder | Phase 2 |
| CE11 | Turnstile with a scoped CSP exception | Yes | Founder, Phase II owner | Phase 2 |
| CE12 | Tax on digital goods: merchant of record, or direct handling with the provider's tax features | With an accountant | Founder, accountant | Phase 3 |
| CE13 | Purchases create CRM contacts automatically; registrations do not | As stated | Founder | Phase 2 |
| CE14 | Separate customer sign-in, or one door with the portal | Separate until linking is built | Founder, Phase II owner | Phase 2 |
| CE15 | Labs task types L1 to L7 (doc 30) and L8, L9 (doc 34) for AGNTEI certification; A5, A6, A7, A8 on Labs at D1 once AGNTEI phase 1 starts | Yes, in doc 30 §5 order | Founder | After `act.agntei_phase1` |
| CE16 | The three narrowing rules for agents (doc 30 §2) | Confirm | Founder | Before any agent touches Labs |
| CE17 | Interest topics; one promotional stream per brand, no ecosystem-wide stream | Yes | Founder | Phase 2 |
| CE18 | Ownership of shared platform code | Phase II (platform) owner; Labs supplies Labs surfaces | Founder | Phase 2 |
| CE19 | What registered-tier items show while accounts are off | Unavailable, labelled "coming" | Founder | Phase 0 exit |
| CE20 | Phase order; no Phase 2 or later code before Phase 0 exits (design and counsel work may start) | Confirm | Founder | Now |
| CE21 | Phase 1: Labs-sourced inquiries as their own source, `/start` links on service lines, and whether to add the aggregate event endpoint now | Yes; endpoint optional | Founder | Phase 1 |
| CE22 | The first paid product (doc 27) | Doc 27's recommendation | Founder | Phase 3 |
| CE23 | Support and refund policies with a named owner (doc 21 G6) | Required before Phase 3 | Founder | Phase 3 |
| CE24 | Premium source by download first, private registry later | Download first | Founder | Phase 3 |
| CE25 | Take the first-sale fast path (§1.2): build the first-sale slice straight through, deferring Phase 2's extras | Yes, once CE1 and the doc 21 gates are on track | Founder | Phase 2 |
| CE26 | Hold new free collections (C1 onward) until the first paid product built from existing IP has launched; maintenance and fixes continue | Confirm | Founder | Phase 0 exit |
| CE27 | The AGNTEI Digital Products department (doc 34): approve it as an organisational grouping of existing agents, and name the person who owns it | Approve as a plan; name an owner before any agent works in it | Founder | Before AGNTEI touches Labs |
| CE28 | Whether that department serves Labs only or every brand's digital products | Labs first, the other brands as they launch products | Founder | Phase 3 |

Docs 27, 28 and 29 list their own open decisions (doc 27 §8, doc 28 §7, doc 29 §10). Doc 27
§8 item 1 is CE1 and item 2 is CE22; its launch order (item 5) is the order in §1.2 above.

Existing decision keys this plan relies on, unchanged: `act.deploy_production`,
`act.outbound_email`, `act.stripe_live`, `act.enable_r2`, `act.agntei_phase1`,
`arch.transactional_email`, `arch.inquiry_alerts`, `price.entry_offers`,
`price.discovery_fees`, `spend.counsel`. Proposed new keys: `act.promotional_email`,
`act.customer_accounts`, `arch.customer_identity`, `arch.resource_storage`,
`arch.digital_tax`, `policy.consent_wording`.
