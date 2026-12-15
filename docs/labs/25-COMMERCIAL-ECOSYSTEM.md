# 25 · Commercial ecosystem: one platform, six brands (proposed)

Status: **proposal for founder review**, written 15 Dec 2026 by the commercial-platform lane,
for §03 of the founder's directive of 15 Dec 2026 (with §05 and §09 in docs
[26](26-ACCOUNTS-AND-EMAIL.md) and [31](31-IMPLEMENTATION-PLAN.md)). Nothing here is built,
provisioned, priced or switched on. No outbound communication and no payment is activated
by this document.

This repository is public. The document holds no prices, margins, revenue figures or
commercial terms. Every table and file named below was read on `claude/ascervon-labs` at
`614660b`, and the Phase II service architecture on `claude/exciting-planck-3g6req` at
`d1214a1`.

Companion documents: [26 Accounts and email](26-ACCOUNTS-AND-EMAIL.md) ·
[27 Free and premium](27-FREE-AND-PREMIUM.md) · [28 Recurring revenue](28-RECURRING-REVENUE.md) ·
[29 Resource pages](29-RESOURCE-PAGES.md) · [30 AGNTEI operations](30-AGNTEI-OPERATIONS.md) ·
[31 Implementation plan](31-IMPLEMENTATION-PLAN.md) · [34 AGNTEI Digital Products](34-AGNTEI-DIGITAL-PRODUCTS.md). Docs 27 to 29 were
written by another lane in parallel and reconciled with this one in review.

## 1. The decision in one paragraph

Ascervon Consulting, Labs, Studio, Intelligence, Marketplace and Academy are **brands on one
platform**, not six platforms. They share one identity service, one customer profile, one
entitlement ledger, one catalogue, one billing path and one CRM, all inside the existing
Next.js application, the existing `ascervon-production` Worker and the existing Postgres
database behind Hyperdrive. A brand owns its presentation, its catalogue namespace, its
promotional stream and its content. It owns no infrastructure. The platform extends what
the Phase III to Phase X work already built (CRM, portal, proposals, agreements, invoices,
Stripe hosted invoices, the policy engine, the communications ledger, the founder decision
register) and adds only what self-serve digital commerce needs and the services business
does not have: public customer accounts, entitlements, orders and consent records.

These shared services form **one commerce core of ten capabilities**, one module each, in
the founder's priority order (founder update of 15 Dec 2026). Section 5.1 maps each to the
existing system it extends.

## 2. The six brands, as they exist today

| Brand | What it is | Exists today | Where | Status |
|---|---|---|---|---|
| **Consulting** | Client engagements under BUILD, AUTOMATE and GROW | Yes | Register `src/server/commercial/register.ts`; CRM `src/server/crm.ts`; proposals, agreements, projects, invoices; staff workspace `src/app/workspace/(app)/*`; client portal `src/app/portal/(app)/*` | Built; production activation is a founder decision (`act.deploy_production`) |
| **Labs** | Free components, tools, fictional kits, example sites, playgrounds, Composer beta | Yes, local preview | `src/labs/*`, `src/app/preview/labs/*`, `labs-static/` | Founding Collection built; nothing published |
| **Studio** | Creative production | As a proposed *practice label* only | Phase II `SERVICE-ARCHITECTURE.md` §1 and §5.5 call it "Ascervon Creative", inside the three pillars, with no separate infrastructure | Proposal; the name needs reconciling (CE3) |
| **Intelligence** | The public consultant and the staff opportunity intelligence | Yes | `/intelligence` (`src/app/(site)/intelligence/page.tsx`), `src/server/consultant/engine.ts`; staff `src/server/intelligence.ts` | Rules mode; model mode is a founder activation (`act.consultant_model`) |
| **Marketplace** | A storefront for paid digital goods | No | — | Proposed here as Ascervon's own storefront; third-party sellers out of scope (CE3) |
| **Academy** | Structured education | No | — | Full platform deferred (D9); tutorials ship on each resource page |

The Phase II architecture's rule holds for every brand: no new entity, infrastructure,
register or brand system for a practice label (Phase II §1). This document applies the same
rule to all six.

## 3. Principles

1. **One identity per person.** One verified email address is one customer, whatever brand
   they arrive through.
2. **Ascervon's systems are the record.** The CRM, entitlement ledger, orders, consent
   records and communications ledger live in this application's database. No brand keeps a
   second customer list, and no agent (AGNTEI included) becomes one
   (`docs/phase-x/AGNTEI-WORKFORCE.md` §3, principle 1).
3. **Brands are presentation and namespace.** A brand has its own pages, catalogue
   namespace, promotional stream and voice. Identity, entitlements, billing and CRM are not
   per brand.
4. **Resource users and commercial opportunities stay separate.** A registration is not a
   lead. Only an inquiry, a purchase or an explicit request creates a CRM contact (section 9;
   doc 21 §2).
5. **Nothing is activated by existing.** Every capability below ships behind a switch that
   is off, as `OUTBOUND_EMAIL`, `PAYMENTS_LIVE` and `AGNTEI_PULL_SCOPE` already are
   (`src/server/comms.ts`, `src/server/payments/stripe.ts`, `src/server/workforce.ts`).
6. **Customer data never leaves Ascervon's systems.** It is not shared with the founder's
   other businesses (same Cloudflare account, separate database project per
   `docs/phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md` §2 and §3.4), not sold, and not passed to
   agents (section 10).

## 4. Component diagram

```mermaid
flowchart TB
  subgraph Brands["Brand surfaces (presentation only)"]
    C[Consulting<br/>/services, /start]
    L[Labs<br/>/labs]
    S[Studio<br/>practice pages]
    I[Intelligence<br/>/intelligence]
    M[Marketplace<br/>storefront, later]
    A[Academy<br/>later]
  end

  subgraph Platform["Shared platform (one Next.js app, one Worker)"]
    ID[Identity<br/>customers, customer_sessions<br/>verified email]
    PR[Customer profile<br/>interests, preferences, library]
    CAT[Catalogue<br/>brand:kind:slug, access tier, licence]
    ENT[Entitlement ledger<br/>customer x resource x licence x source]
    BILL[Billing<br/>B2B invoices, existing<br/>self-serve orders, new]
    CONS[Consent records<br/>append-only]
    COMMS[Communications ledger<br/>transactional stream, promotional stream<br/>suppression]
    CRM[CRM<br/>companies, contacts, opportunities<br/>existing workspace]
    POL[Policy engine and founder decisions<br/>policy.ts, decisions.ts]
    FILES[Private file delivery<br/>R2 bucket, signed URLs]
  end

  subgraph External["External services (existing or proposed)"]
    PG[(Postgres via Hyperdrive)]
    STRIPE[Stripe, test mode]
    RESEND[Resend, two sending domains]
    R2[(R2 private bucket)]
    TS[Turnstile]
  end

  Brands --> ID
  Brands --> CAT
  ID --> PR
  PR --> ENT
  CAT --> ENT
  BILL --> ENT
  CRM --> ENT
  ENT --> FILES
  FILES --> R2
  ID --> CONS
  CONS --> COMMS
  COMMS --> RESEND
  BILL --> STRIPE
  ID --> TS
  PR -. "inquiry, purchase or explicit request only" .-> CRM
  POL --- COMMS
  POL --- BILL
  POL --- ENT
  Platform --> PG
```

In words: every brand page talks to the same identity, catalogue and entitlement services.
Billing and the CRM grant entitlements; the file service reads them before every download.
Consent gates the communications ledger, and the policy engine gates communications,
billing and engagement grants. A customer profile reaches the CRM only on the three
triggers in section 9.

## 5. What is shared and what is brand-specific

| Concern | Shared | Brand-specific |
|---|---|---|
| Hosting, Worker, database, storage | All of it: `ascervon-production`, Postgres via Hyperdrive, one R2 bucket for gated files | Nothing |
| Identity and sign-in | One customer account, one verified email, one session | Sign-in page styling; the brand the person registered through is recorded as `origin_brand` |
| Customer profile | Name (optional), email, locale, declared interests, library | Brand-scoped preferences (for example, Labs release notes on or off) |
| Catalogue | One table and one key scheme (`brand:kind:slug`) | Each brand's items, pages and copy; Labs items generated from `src/content/labs/catalog.generated.json` |
| Entitlements | One ledger and one check | The licences a brand's items carry |
| Billing | B2B invoices (existing) and self-serve orders (new) through one Stripe account | Product names, receipts' brand line |
| CRM | The workspace CRM: `companies`, `contacts`, `opportunities`, `activities` | `opportunities.source` records the brand and resource |
| Transactional email | One stream, one sending subdomain (`send.ascervon.com`, Phase X plan §4.3) | Template header names the brand |
| Promotional email | One suppression service and one consent model | **One stream per brand**, each with its own consent; no cross-brand enrolment |
| Policy and authority | `src/server/policy.ts`, `src/server/commercial/authority.ts`, the founder decision register | None: a brand cannot widen authority |
| Analytics | Aggregate, cookieless (D6) | Per-brand reports |
| Design | Shared Stage 3 tokens (doc 23 §3) | Each brand's identity within the Ascervon family |

### 5.1 The shared commerce core: ten capabilities

One module per capability, reused by all six brands. No brand gets its own copy, and no
module duplicates a system that already exists: where one exists, the module extends it.
Proposed home: `src/server/commerce/<module>.ts`, except the CRM, which stays in
`src/server/crm.ts`. The order is the founder's priority order.

| # | Capability | Module | Existing system it extends | New work |
|---|---|---|---|---|
| 1 | Unified customer accounts | `commerce/accounts` | Auth: session and token patterns in `src/server/auth/users.ts` and `password.ts`, cookies in `src/server/next/auth.ts`; links to `users` (portal) and `contacts` (CRM) | `customers`, `customer_sessions`, identity linking (section 6) |
| 2 | Email registration | `commerce/registration` | Hashed one-time tokens and enumeration-safe responses (`src/server/auth/recovery.ts`, `password_resets`); transactional email (`src/server/comms.ts`, `src/server/email/*`); `src/server/ratelimit.ts`; intake spam guards (`MIN_SUBMIT_MS` in `src/content/intake.ts`, the honeypot in `src/app/api/inquiry/route.ts`) | `customer_verifications`, code and link flow, Turnstile (doc 26 §3) |
| 3 | CRM | The workspace CRM itself, `src/server/crm.ts` | `companies`, `contacts`, `opportunities`, `activities`, qualification, `/api/inquiry` | A "Labs resource" source, customer-to-contact link, contact panel, customer list view. No second CRM (section 10) |
| 4 | Consent management | `commerce/consent` | The communications ledger and its delivery states (`communications`, `applyDeliveryEvent`); the append-only pattern of `founder_decision_events`; the privacy notice | `consent_records`, wording versions, `email_suppressions`, preference centre (doc 26 §6, §10) |
| 5 | Product catalogue | `commerce/catalogue` | Labs catalogue generation (`scripts/labs-registry.mjs`, `src/content/labs/catalog.generated.json`); the services catalogue (`services` table, `src/server/catalog.ts`, the register), referenced and never copied | `catalogue_items`: key, access tier, licence, private file location, price reference (section 8) |
| 6 | Digital checkout | `commerce/checkout` | `src/server/payments/stripe.ts`, `/api/webhooks/stripe`, `webhook_events`; B2B invoices in `src/server/billing.ts` stay as they are | `orders`, `order_lines`, hosted checkout session, tax per CE12 (section 9) |
| 7 | Resource entitlements | `commerce/entitlements` | Per-request access re-checks in `src/server/files.ts`; `agreements` as the engagement source; append-only event pattern | `entitlements`, `entitlement_events`, one access check for every brand (section 7) |
| 8 | Automated delivery | `commerce/delivery` | `StorageDriver.signedUrl` (`src/server/storage/index.ts`), `downloadHeaders` in `src/server/files.ts`, the 303 pattern in `src/app/api/files/[id]/route.ts`; the event outbox (`src/server/events.ts`, `src/server/handlers.ts`) for fulfilment after a verified webhook; transactional templates | R2 driver, download route, fulfilment handler, `download_events` (doc 26 §5) |
| 9 | Subscriptions | `commerce/subscriptions` | Cadence and revision conventions of `billing_plans`; the Stripe webhook; the portal billing page | Subscription records as an entitlement source, self-serve cancellation (doc [28](28-RECURRING-REVENUE.md)) |
| 10 | Commercial licensing | `commerce/licensing` | Doc 18's licensing architecture, `COUNSEL-BRIEF.md`, the licence fields in Labs `item.json` and the registry's licence checks; `agreements` for team and enterprise terms | `licences` (key, version, text hash, counsel-approved status), licence acceptance records at checkout, the licence fixed on each entitlement |

**Where a dependency bends the order.** Priority decides what is built and launched first;
two dependencies pull work forward. Entitlements (7) and delivery (8) are needed as soon as
registration (2) gates a free download, so their free-registration slice ships with 1 to 5.
Licensing (10) must have counsel-approved text before checkout (6) takes a first payment, so
its acceptance record ships with 6. Doc 31 §1.1 gives the build order.

## 6. Identity and customer profile

### 6.1 Recommendation: a customer identity beside the existing users table

The existing `users` table (migration `0001_operating_system` in `src/server/db/schema.ts`)
holds staff and invited client-portal users (`kind IN ('staff','client')`), with passwords,
MFA columns (`0003`), roles and company `memberships`. Its sign-in surfaces
(`/workspace/login`, `/sign-in`, `/portal/*`) are invitation-only.

Open self-registration should not share that table. **Recommended (CE4):** a separate
`customers` identity for public accounts, with its own session table and cookie, linked to
`users` when the same person is also a portal user.

| Option | For | Against |
|---|---|---|
| **A. New `customers` table (recommended)** | Open registration never touches staff or client authentication, MFA enforcement or roles; the portal stays invitation-only; changing `users.kind`'s CHECK constraint is avoided (SQLite would need a table rebuild, and migrations must run on both engines) | Two identity tables; a person who is both a customer and a portal user has two sign-ins until linked (section 6.3) |
| B. Add `kind = 'customer'` to `users` | One table | Widens the attack surface of staff and client sign-in; a constraint migration on both engines; every query that assumes two kinds must be audited |

### 6.2 Proposed tables (sketch, for the platform owner)

| Table | Key columns | Notes |
|---|---|---|
| `customers` | `id`, `email` (unique, lower-cased), `email_verified_at`, `name` (optional), `locale`, `origin_brand`, `origin_resource`, `status` (`active`, `disabled`, `deleted`), `user_id` (nullable link to `users`), `contact_id` (nullable link to `contacts`), `created_at`, `last_seen_at` | No password column (passwordless, CE5) |
| `customer_sessions` | as `sessions`: `id` (hashed token), `customer_id`, `created_at`, `expires_at`, `last_seen_at`, `ip_hash` | Separate cookie from `asx_session` (`src/server/next/auth.ts`) |
| `customer_verifications` | `id`, `email`, `code_hash`, `token_hash`, `purpose`, `attempts`, `expires_at`, `used_at`, `ip_hash` | Pattern of `password_resets` (`0003`) and `src/server/auth/recovery.ts` |
| `customer_interests` | `customer_id`, `topic`, `declared_at` | Declared only (doc 26 §8) |
| `customer_teams`, `team_members` | team name, owner, seats; member role | Phase 5; optional link to `companies.id` when the team is also a client |

Details of verification, sessions and the library are in doc 26.

### 6.3 Linking identities

- A portal user (`users`) and a customer with the same verified email are linked by
  `customers.user_id` only after the person proves control of both (signed in to the portal,
  then confirms the customer email). Linking never happens by email match alone.
- A linked person sees their library inside the portal later (Phase 5). Until then the two
  surfaces stay separate. Whether customers and portal users share one sign-in door is
  decision CE14, with the Phase II owner.

## 7. Entitlement model

**An entitlement is customer × resource × licence × source.** It answers one question at the
moment of access: may this person obtain this resource, under which licence, and why.

| Source | Granted when | Ends when | Licence carried | Granted by |
|---|---|---|---|---|
| **Free registration** | A verified customer adds a registered-tier resource to their library | Never for the version obtained; the customer can still remove it | The resource's free licence (MIT, or the kit licence once counsel drafts it) | The system (`auto`), after email verification |
| **Purchase** | A verified payment webhook confirms an order | Refund or chargeback, recorded from the provider's webhook | The commercial licence of that product (counsel, doc 21 G3) | The system, only on a signed webhook |
| **Subscription** | A subscription period is paid | The period ends without renewal, or cancellation takes effect | As the plan states (doc [28](28-RECURRING-REVENUE.md)) | The system, on the provider's webhook |
| **Team seat** | A team owner assigns a seat | The seat is removed, or the team's own entitlement ends | The team's licence; the seat inherits it | The team owner, within purchased seats |
| **Service engagement** | An executed agreement includes resources for the client's team | The agreement ends, or as the agreement states | As the agreement states | A staff member, under the policy engine (`approval` mode, like `invoice.issue`) |

Rules:

1. **Checked on the server at every access.** A download, a private registry request or a
   saved-resource view checks the ledger then. Nothing in the browser decides access
   (doc 21 §3.7 explains why client-side gates fail).
2. **The licence is fixed at grant.** A later licence change applies to later grants, never
   to what someone already has.
3. **Append-only history.** `entitlements` holds current state; `entitlement_events` records
   every grant, renewal, suspension and revocation with actor and reason, as
   `founder_decision_events` does (`0009`).
4. **Several sources can coexist.** A customer with a free registration and a purchase holds
   both; access takes the widest licence in force.
5. **Free stays free.** No free resource is moved into a paid tier, cut down or watermarked
   (doc 21 rule 1). A registered-tier resource never becomes paid.

Sketch:

| Table | Key columns |
|---|---|
| `entitlements` | `id`, `customer_id` or `team_id`, `resource_key`, `version_range`, `licence_key`, `source_kind` (`registration`, `purchase`, `subscription`, `team_seat`, `engagement`), `source_ref` (order, subscription, seat, agreement id), `status` (`active`, `ended`, `revoked`), `starts_at`, `ends_at`, `is_test`, `created_at` |
| `entitlement_events` | `id`, `entitlement_id`, `from_status`, `to_status`, `actor`, `reason`, `ref`, `created_at` (never updated or deleted) |
| `download_events` | `id`, `entitlement_id`, `resource_key`, `version`, `at`, `ip_hash` (retention in doc 26 §11) |

## 8. Catalogue

- **One key scheme:** `brand:kind:slug`, for example `labs:kit:halvarre` or
  `labs:template:project-brief`. Keys are permanent, like registry URLs (doc 23 §11).
- **Labs items are not re-entered.** The catalogue row for a Labs item is generated from
  `src/content/labs/catalog.generated.json` and the item manifests, which
  `scripts/labs-registry.mjs` already builds. The commerce catalogue adds only access tier,
  licence key and the private file location.
- **Access tiers:** `public` (no account), `registered` (verified account), `paid`
  (purchase or subscription), `engagement` (granted to a client team). The tier rules per
  resource type are in doc 26 §2 and doc [27](27-FREE-AND-PREMIUM.md).
- **Services stay in their own catalogue.** The `services` table, `src/server/catalog.ts`
  and the register remain the services catalogue. A Labs item may name the service it leads
  to, checked in CI as `e2e/catalog-consistency.spec.ts` already checks the Architect.
- **No prices in the repository.** A paid catalogue row references a price held in the
  database and in Stripe, approved through the existing price decisions
  (`price.*` keys in `src/server/commercial/decisions.ts`), never a literal in code.

## 9. Billing

| Path | For | Status | Reuses | New |
|---|---|---|---|---|
| **B2B invoices** | Consulting and Studio engagements | Built: `invoices`, `billing_plans`, `billing_schedule_items`, `credit_notes` (`0006`); bank transfer and Stripe hosted invoices (`docs/phase-x/PAYMENTS.md`) | Everything | Nothing. Engagement entitlements reference the agreement. |
| **Self-serve orders** | Labs premium items, templates, later Marketplace and Academy | Not built | `src/server/payments/stripe.ts` (REST over `fetch`, idempotency keys, test mode unless `PAYMENTS_LIVE=on`), `/api/webhooks/stripe`, the `webhook_events` replay ledger, `is_test` handling | `orders`, `order_lines`; a hosted checkout session; a webhook handler that grants entitlements; receipts on the transactional stream |

- Existing invoices require a `company_id`. Individuals buying a template have no company, so
  self-serve orders get their own tables keyed to `customers`, and roll up to a company only
  when the buyer is one.
- **This system still never charges a card or refunds.** The buyer pays on the provider's
  hosted page; refunds are made by a person in the provider's dashboard and arrive as signed
  webhooks that revoke the entitlement. `payment.charge` and `payment.refund` stay `deny` in
  `src/server/policy.ts`.
- **Tax on digital goods** across jurisdictions is decision CE12 (merchant of record, or
  direct handling with the provider's tax features), with an accountant (doc 21 G5).
- Subscriptions, team plans and their billing rules belong to doc
  [28](28-RECURRING-REVENUE.md); this platform only supplies the subscription entitlement
  source.

## 10. CRM

The staff workspace CRM is the only CRM: `companies`, `contacts`, `opportunities`,
`activities`, `tasks` (`0001`), with qualification (`src/server/qualification.ts`) and
lifecycle (`src/server/lifecycle.ts`).

| Event | CRM effect |
|---|---|
| Registration, downloads, library activity | **None.** The customer exists in `customers` only. Aggregate counts reach the private monthly report (doc 13 §4). |
| Inquiry from a signed-in customer or a Labs page | The existing inquiry flow (`/api/inquiry`, `ingestInquiry` in `src/server/crm.ts`): company, contact, opportunity, qualification. `customers.contact_id` is set. Source "Labs resource" (doc 26 §9). |
| Self-serve purchase | A contact is created, or matched by verified email, with the order on its timeline; no opportunity. Whether this is automatic is CE13. |
| Explicit "talk to us" from the library | Same as an inquiry |
| Service engagement grants resources | Recorded on the agreement's timeline (`activities`) |

Sales follow-up stays `draft_only` (`communication.sales_followup` in
`src/server/policy.ts`). A registrant has not asked to be sold to, so no sales message is
drafted to a registrant who has not made an inquiry.

## 11. Data ownership and governance

| Question | Proposal |
|---|---|
| Who is the controller of customer data? | The Ascervon legal entity. If any brand is or becomes a separate entity, sharing across brands needs counsel's structure. **CE2.** |
| Who can read customer data? | Staff roles that need it, through the workspace: `founder`, `executive`, `operator`, and `sales` for linked contacts only. No engineer or designer access to the customer list by default. |
| Agents | AGNTEI never receives customer emails, lists or individual histories. `sensitive_data` is a hard limit in `src/server/commercial/authority.ts`; pull packets already withhold emails and phone numbers. Agents see segment definitions and aggregate counts only (doc 30). |
| Other businesses of the founder | No data flow, no shared tables, no shared sending domain. Ascervon's database project is isolated from theirs (Phase X plan §2.2). |
| Processors | Each new processor (email provider, payment provider, bot protection) is listed in the privacy notice (`src/app/(site)/privacy/page.tsx`, "Who processes data for us"), changed by the Phase II owner. |
| Exports and deletion | Self-serve export and deletion of a customer account (doc 26 §11); deletion of purchase records follows tax retention, which counsel and the accountant set. |

## 12. How Labs resources flow into Consulting and Studio leads

```
Resource page (public, indexable)
  └─ one contextual service line (doc 04 §8, existing pattern)
       └─ /services/<slug>  or  /start?from=labs&resource=<key>
            └─ /api/inquiry → ingestInquiry → opportunity (source "Labs resource")
                 └─ qualification → brief → proposal (person approves) → agreement → portal
Library (signed in)
  └─ "Need this built for a real product?" one line per item → same /start link, form prefilled
```

Rules:

1. One line per resource, pointing only to a **published, verified** service (Phase II
   §10 rule 4; gate G5 in Phase II §9).
2. Fictional kits are never evidence of experience; templates are not white-label work
   (Phase II §10 rules 1 and 2).
3. The inquiry carries `context.from = "labs"` and the resource key. Today `sourceOf` in
   `src/server/crm.ts` has no Labs branch, so such an inquiry is classified by referrer.
   A one-branch change gives it its own source (doc 31, Phase 1).
4. No automated nurture from resource use to sales. Lifecycle email is promotional, needs
   consent, and stays off (doc 26 §13).
5. Measures stay aggregate: Labs-sourced inquiries and their qualification outcomes, never
   per-person scoring of resource users.

## 13. Reconciliation with the separate commercial workstream

The Phase II service architecture (`docs/phase-ii/SERVICE-ARCHITECTURE.md` on the Phase II
branch) and the Phase VIII and Phase X documents are the separate commercial workstream.

| Their decision | This proposal |
|---|---|
| Ascervon Creative is a practice label with no new entity or infrastructure (Phase II §1, D2) | **Aligned.** Studio follows the same rule. Whether "Studio" is the public name for that practice is CE3. |
| Nothing is sellable before gates G0 to G8 (Phase II §9) | **Aligned.** The Labs-to-services line points only to G5-verified services. Paid digital goods add doc 21's G1 to G8; neither set replaces the other. |
| Prices only from the private desk, approved in the workspace (Phase II D14) | **Aligned.** Paid catalogue rows reference database prices approved through `price.*` decisions. |
| Labs gives resources away "free and without an account" (Phase II §10) | **Changed by the 15 Dec directive §05** for valuable downloads, exports, complete reports and saved resources. Previews, demos, documentation and explanatory content remain open and indexable. The Phase II owner should be told; doc 26 §2 has the table. |
| Agents never send, publish, price, sign or pay (Phase X AGNTEI docs, Phase II §9 standing rules) | **Aligned.** Doc 30 adds no authority. |
| Stripe hosted invoices only; this system never charges or refunds (`PAYMENTS.md`) | **Extended, same boundary.** Hosted checkout for self-serve orders; still no card handling or refunds in this system. |
| One transactional sending subdomain, `send.ascervon.com` (Phase X plan §4.3) | **Aligned, plus one.** Promotional mail needs a second, separate subdomain (doc 26 §7). |
| `users` holds staff and client users | **Differs:** a separate `customers` identity is proposed (section 6.1), for the platform owner's review. |
| `communications.purpose` values: `transactional`, `client_update`, `sales_followup`, `internal` | **Extended:** `resource_delivery` (transactional) and `promotional` (new, `deny` by default). |
| Data retention keeps business records; personal-data deletion is manual and founder-approved (`src/server/retention.ts`) | **Extended:** self-serve deletion for customer accounts, which hold no business records until a purchase. |

## 14. Reconciliation with earlier Labs decisions

| Earlier rule | Where | Effect of the 15 Dec directive §05 |
|---|---|---|
| "No registration, email or payment for free resources" | F-13D-LABS §03 (`DECISIONS.md`) | Superseded for the four gated categories; kept for everything else (doc 26 §2) |
| "No forced registration", "No intrusive capture" | Doc 21 §1 rules 3 and 4 | Rule 3 narrowed as above. Rule 4 stands: no pop-ups, exit intents, countdowns or walls. A gate appears only at the moment of download or save. |
| "Never: email gates" | Doc 04 §8 | Narrowed as above |
| "No email is ever required to get a resource" | Doc 13 §2 | Narrowed as above |
| Composer: accounts and server-side storage "out of scope permanently" | Doc 17 §11 | Kept unless the founder changes it; Composer exports stay public (doc 26 §2) |
| Aggregate analytics only, no personal tracking (D6) | `DECISIONS.md` | Account-level library and download records are needed to deliver entitlements. Using them for segmentation needs a D6 amendment (CE8). |
| Free stays complete; premium is additional | Doc 21 rules 1 and 2 | Unchanged |

The founder confirms these changes in CE1 before any gate is built.

## 15. Founder decisions raised here

| # | Decision | Recommendation |
|---|---|---|
| CE1 | Confirm that §05 supersedes the earlier no-registration rules for the four gated categories only, with the gate table in doc 26 §2 | Confirm; keep MIT source, registry installs and Composer exports ungated |
| CE2 | Legal entity and controller for all six brands | One entity and one controller; counsel to confirm |
| CE3 | "Studio" versus Phase II's "Ascervon Creative"; Marketplace scope | One name for the creative practice, agreed with the Phase II owner; Marketplace as Ascervon's own storefront, no third-party sellers |
| CE4 | Customer identity separate from `users` | Separate `customers` table |
| CE12 | Tax on digital goods: merchant of record, or direct handling with the provider's tax features (section 9) | With an accountant (doc 21 G5) |
| CE13 | Whether a self-serve purchase creates a CRM contact automatically | Yes for purchases, no for registrations |
| CE14 | Separate customer sign-in or one door with the portal | Separate doors until linking is built |
| CE18 | Who builds the shared platform code (`src/server/*`, migrations) | The Phase II (platform) owner, with Labs supplying the Labs surfaces |

The full list, with the decisions from docs 26, 30, 31 and 34, is in doc 31 §10.
