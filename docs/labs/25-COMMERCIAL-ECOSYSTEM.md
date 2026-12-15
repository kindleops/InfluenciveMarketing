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

**Reconciled (15 Dec 2026)** with the Phase II owner's commerce plan,
`docs/phase-ii/COMMERCE-ECOSYSTEM.md` on `claude/festive-cerf-uiau60` (read at `923eaf3`),
cited below as "COMMERCE-ECOSYSTEM §n". That plan is the design for identity, catalogue,
entitlements, checkout, billing and consent, and its owner builds the shared platform code
(CE18). Where this document differed, it now follows that plan. What Labs adds is marked
"Labs addition, for the Phase II owner's review". Section 13 lists what remains open.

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
does not have: public customer accounts, entitlements, orders and consent records. This is
the same rule as COMMERCE-ECOSYSTEM §1 principle 1 ("one platform, six storefronts").

These shared services form **one commerce core of ten capabilities**, one module each, in
the founder's priority order (founder update of 15 Dec 2026). Section 5.1 maps each to the
existing system it extends.

## 2. The six brands, as they exist today

| Brand | What it is | Exists today | Where | Status |
|---|---|---|---|---|
| **Consulting** | Client engagements under BUILD, AUTOMATE and GROW | Yes | Register `src/server/commercial/register.ts`; CRM `src/server/crm.ts`; proposals, agreements, projects, invoices; staff workspace `src/app/workspace/(app)/*`; client portal `src/app/portal/(app)/*` | Built; production activation is a founder decision (`act.deploy_production`) |
| **Labs** | Free components, tools, fictional kits, example sites, playgrounds, Composer beta | Yes, local preview | `src/labs/*`, `src/app/preview/labs/*`, `labs-static/` | Founding Collection built; nothing published |
| **Studio** | Creative production; as a storefront, brand kits, templates and creative assets (COMMERCE-ECOSYSTEM §3.8) | As a proposed *practice label* only | Phase II `SERVICE-ARCHITECTURE.md` §1 and §5.5 call it "Ascervon Creative", inside the three pillars, with no separate infrastructure | Proposal; "Studio" versus "Ascervon Creative" is still open (CE3) |
| **Intelligence** | The public consultant and the staff opportunity intelligence | Yes | `/intelligence` (`src/app/(site)/intelligence/page.tsx`), `src/server/consultant/engine.ts`; staff `src/server/intelligence.ts` | Rules mode; model mode is a founder activation (`act.consultant_model`) |
| **Marketplace** | The shared storefront for all digital products | No | — | Catalogue and checkout, not a separate system (COMMERCE-ECOSYSTEM §3.8); Ascervon's own products only, third-party sellers out of scope (CE3) |
| **Academy** | Structured education | No | — | Full platform deferred (D9); tutorials ship on each resource page. COMMERCE-ECOSYSTEM §4 places Academy in its phase 4, subject to a founder ruling |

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
    ID[Identity<br/>users of kind customer<br/>an organisation per buyer]
    PR[Customer profile<br/>interests, preferences, library]
    CAT[Catalogue<br/>products, editions, prices]
    ENT[Entitlement ledger<br/>organisation x product or edition<br/>x source x dates x status]
    BILL[Billing<br/>one invoice ledger<br/>billing plans, Stripe subscriptions,<br/>hosted Checkout]
    CONS[Consents and suppressions<br/>Phase II phase 0]
    COMMS[Communications ledger<br/>transactional and marketing purposes<br/>suppression]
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
| Identity and sign-in | One `users` table; a buyer is a user of kind `customer` in an organisation (a workspace of one, upgradable to a team; COMMERCE-ECOSYSTEM §3.1) | Sign-in page styling; the brand the person registered through is recorded as `origin_brand` (Labs addition) |
| Customer profile | Name (optional), email, locale, declared interests, library | Brand-scoped preferences (for example, Labs release notes on or off) |
| Catalogue | `products`, `editions`, `prices` (COMMERCE-ECOSYSTEM §3.2); `brand:kind:slug` is a product's natural key | Each brand's items, pages and copy; Labs items generated from `src/content/labs/catalog.generated.json` |
| Entitlements | One ledger keyed by organisation and one check (COMMERCE-ECOSYSTEM §3.3) | The licence scopes a brand's editions carry |
| Billing | One invoice ledger: `billing_plans` for managed services; Stripe hosted Checkout and Stripe subscriptions for self-serve (COMMERCE-ECOSYSTEM §3.4) | Product names, receipts' brand line |
| CRM | The workspace CRM: `companies`, `contacts`, `opportunities`, `activities` | `opportunities.source` records the brand and resource |
| Transactional email | One stream, one sending subdomain (`send.ascervon.com`, Phase X plan §4.3) | Template header names the brand |
| Promotional email | Phase II's `consents` and `suppressions` ledgers and its `marketing` purpose (COMMERCE-ECOSYSTEM §3.7) | **One stream per brand**, each with its own consent; no cross-brand enrolment (Labs addition, for the Phase II owner's review) |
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
| 1 | Unified customer accounts | `commerce/accounts` | Auth: session and token patterns in `src/server/auth/users.ts` and `password.ts`, cookies in `src/server/next/auth.ts`; links to `users` (portal) and `contacts` (CRM) | The kind `customer` on `users`, self-signup, an organisation per buyer (COMMERCE-ECOSYSTEM §3.1; section 6) |
| 2 | Email registration | `commerce/registration` | Hashed one-time tokens and enumeration-safe responses (`src/server/auth/recovery.ts`, `password_resets`); transactional email (`src/server/comms.ts`, `src/server/email/*`); `src/server/ratelimit.ts`; intake spam guards (`MIN_SUBMIT_MS` in `src/content/intake.ts`, the honeypot in `src/app/api/inquiry/route.ts`) | Email verification on self-signup, with its own rate limits (COMMERCE-ECOSYSTEM §3.1); Turnstile is a Labs addition (doc 26 §3, CE11) |
| 3 | CRM | The workspace CRM itself, `src/server/crm.ts` | `companies`, `contacts`, `opportunities`, `activities`, qualification, `/api/inquiry` | A "Labs resource" source, customer-to-contact link, contact panel, customer list view. No second CRM (section 10) |
| 4 | Consent management | `commerce/consent` | The communications ledger and its delivery states (`communications`, `applyDeliveryEvent`); the append-only pattern of `founder_decision_events`; the privacy notice | Builds on Phase II phase 0: `consents`, `suppressions`, the `marketing` purpose and unsubscribe (COMMERCE-ECOSYSTEM §3.7, §5). Labs additions: per-brand streams, double opt-in, wording hash, preference centre (doc 26 §6, §10) |
| 5 | Product catalogue | `commerce/catalogue` | Labs catalogue generation (`scripts/labs-registry.mjs`, `src/content/labs/catalog.generated.json`); the services catalogue (`services` table, `src/server/catalog.ts`, the register), referenced and never copied | `products`, `editions`, `prices` (COMMERCE-ECOSYSTEM §3.2). Labs addition: private file location and checksum per product version (section 8) |
| 6 | Digital checkout | `commerce/checkout` | `src/server/payments/stripe.ts`, `/api/webhooks/stripe`, `webhook_events`; B2B invoices in `src/server/billing.ts` stay as they are | Stripe hosted Checkout by redirect; orders keyed to the organisation and recorded in the one invoice ledger; tax per CE12 (section 9) |
| 7 | Resource entitlements | `commerce/entitlements` | Per-request access re-checks in `src/server/files.ts`; `agreements` as the engagement source; append-only event pattern | `entitlements` keyed by organisation, one access check for every brand (COMMERCE-ECOSYSTEM §3.3). Labs additions: `entitlement_events`, version range, seat assignment (section 7) |
| 8 | Automated delivery | `commerce/delivery` | `StorageDriver.signedUrl` (`src/server/storage/index.ts`), `downloadHeaders` in `src/server/files.ts`, the 303 pattern in `src/app/api/files/[id]/route.ts`; the event outbox (`src/server/events.ts`, `src/server/handlers.ts`) for fulfilment after a verified webhook; transactional templates | R2 driver, download route, fulfilment handler, `download_events` (doc 26 §5) |
| 9 | Subscriptions | `commerce/subscriptions` | Cadence and revision conventions of `billing_plans`; the Stripe webhook; the portal billing page | Stripe subscriptions for self-serve products, raising entitlements through the outbox; `billing_plans` stay for managed services (COMMERCE-ECOSYSTEM §3.4); self-serve cancellation (doc [28](28-RECURRING-REVENUE.md)) |
| 10 | Commercial licensing | `commerce/licensing` | Doc 18's licensing architecture, `COUNSEL-BRIEF.md`, the licence fields in Labs `item.json` and the registry's licence checks; `agreements` for team and enterprise terms | A licence certificate per entitlement (licensee, product, edition, terms version, date; COMMERCE-ECOSYSTEM §3.5); versioned terms written by counsel (key, version, text hash, approved status); acceptance recorded at checkout |

**Where a dependency bends the order.** Priority decides what is built and launched first;
two dependencies pull work forward. Entitlements (7) and delivery (8) are needed as soon as
registration (2) gates a free download, so their free-registration slice ships with 1 to 5.
Licensing (10) must have counsel-approved text before checkout (6) takes a first payment, so
its acceptance record ships with 6. Doc 31 §1.1 gives the build order.

## 6. Identity and customer profile

### 6.1 Decision: one `users` table with the kind `customer` (COMMERCE-ECOSYSTEM §3.1)

The existing `users` table (migration `0001_operating_system` in `src/server/db/schema.ts`)
holds staff and invited client-portal users (`kind IN ('staff','client')`), with passwords,
MFA columns (`0003`), roles and company `memberships`. Its sign-in surfaces
(`/workspace/login`, `/sign-in`, `/portal/*`) are invitation-only.

**The plan (CE4, aligned):** keep that one table and add the kind `customer`, as
COMMERCE-ECOSYSTEM §3.1 specifies. Every buyer gets an organisation, a workspace of one that
can become a team, reusing the company scoping that invoices, billing plans, files and the
Stripe customer already rely on. A consulting client and a Labs customer at the same company
end up in the same organisation. This replaces the separate `customers` table and session
cookie that an earlier version of this section proposed; there is no second identity.

The safety concerns behind that earlier proposal stay, as **requirements on the Phase II
model** (for the Phase II owner's review):

1. **Open self-signup creates only the kind `customer`.** No public form, parameter or API
   can create or change any other kind.
2. **No path from customer to staff or client roles.** A customer never gains a staff role or
   a client role by any self-service action. Client access is granted only through the
   existing staff invitation (COMMERCE-ECOSYSTEM §6 item 3 proposes the same).
3. **Separate rate limits.** Self-signup, customer sign-in and verification use their own
   rate-limit buckets, apart from staff and client sign-in, so abuse of the public door
   cannot lock out staff or clients.
4. **Staff and clients stay invitation-only**, with their existing MFA enforcement unchanged.
5. **No enumeration and no kind change through signup.** Signing up with an address that
   already belongs to a staff or client user reveals nothing and changes nothing.
6. **The constraint migration** (widening `users.kind`, a table rebuild on SQLite) is its own
   reversible migration, as COMMERCE-ECOSYSTEM §3.1 already notes, and every query that
   assumes two kinds is audited with it.

Sign-in follows the Phase II rules: email verification, password and the existing MFA rules.
Passwordless sign-in (a one-time code by email) is an **open option for the founder (CE5)**,
not a fork: if chosen, it is a sign-in method on the same `users` table.

### 6.2 What Labs adds to the identity (sketch, for the platform owner)

| Addition | Key columns | Notes |
|---|---|---|
| Origin on the user | `origin_brand`, `origin_resource` | Which brand and resource a person signed up through; aggregate reporting only |
| `customer_interests` | `user_id`, `topic`, `declared_at` | Declared only (doc 26 §8) |
| Seats in an organisation | member, the entitlement the seat uses, assigned by, assigned at | A team is the organisation upgraded from a workspace of one (COMMERCE-ECOSYSTEM §3.1); seats follow section 7. Step LS5 in doc 31 |

Email verification uses the hashed-token pattern of `password_resets` (`0003`) and
`src/server/auth/recovery.ts`. Details of verification, sessions and the library are in
doc 26.

### 6.3 People who are already clients

With one `users` table there is nothing to link: a client user who buys does so as the same
user, inside the same organisation (COMMERCE-ECOSYSTEM §3.1). The library appears inside the
portal for client users later (step LS5 in doc 31). Whether customers sign in on the same page
as portal users or on a page of their own is a presentation choice, CE14, with the Phase II
owner; it is one identity either way.

## 7. Entitlement model

**An entitlement is organisation × product or edition × source × dates × status**
(COMMERCE-ECOSYSTEM §3.3). It answers one question at the moment of access: does this
organisation hold an entitlement to this product now, and if so under which edition and why.
The **licence scope** (personal, commercial, team, agency, enterprise; doc
[28](28-RECURRING-REVENUE.md) §2.1) is an attribute of the edition, and the terms version in
force at grant is recorded on the licence certificate (COMMERCE-ECOSYSTEM §3.5).

| Source | Granted when | Ends when | Licence carried | Granted by |
|---|---|---|---|---|
| **Registration** (Labs addition, for review) | A verified customer adds a registered-tier resource to their library | Never for the version obtained; the customer can still remove it | The resource's free licence (MIT, or the kit licence once counsel drafts it) | The system (`auto`), after email verification |
| **Order** | A verified payment webhook confirms an order | Refund or chargeback, recorded from the provider's webhook | The edition's scope under counsel's terms (doc 21 G3) | The system, only on a signed webhook |
| **Subscription or membership** | A subscription period is paid | The period ends without renewal, or cancellation takes effect | As the edition states (doc [28](28-RECURRING-REVENUE.md)) | The system, on the provider's webhook |
| **Staff grant or service engagement** | A staff member grants it, or an executed agreement includes resources for the client's organisation | The agreement ends, or as the grant or agreement states | As the agreement states | A staff member, under the policy engine (`approval` mode, like `invoice.issue`) |

**Seats.** The organisation holds the entitlement; a seat is a member of that organisation
assigned to it by the organisation's owner, up to the seat count of the edition bought. A seat
ends when it is removed or when the organisation's entitlement ends. This is the Team, Agency
and Enterprise model of doc 28 §2 and §2.1, and seat assignment is a Labs addition to the
Phase II table, for review.

Rules:

1. **Checked on the server at every access.** A download, a private registry request or a
   saved-resource view checks the ledger then. Nothing in the browser decides access
   (doc 21 §3.7 explains why client-side gates fail). Entitlements are written only by
   server code reacting to verified events (COMMERCE-ECOSYSTEM §3.3).
2. **The licence is fixed at grant.** A later change of terms applies to later grants, never
   to what someone already has.
3. **Append-only history** (Labs addition). `entitlements` holds current state;
   `entitlement_events` records every grant, renewal, suspension and revocation with actor
   and reason, as `founder_decision_events` does (`0009`).
4. **Several sources can coexist.** An organisation with a registration and an order holds
   both; access takes the widest scope in force.
5. **Free stays free.** No free resource is moved into a paid tier, cut down or watermarked
   (doc 21 rule 1). A registered-tier resource never becomes paid.

Sketch (Phase II's table, with the Labs additions marked):

| Table | Key columns |
|---|---|
| `entitlements` | `id`, `org_id`, `product_id`, `edition_id`, `source_kind` (`order`, `subscription`, `membership`, `staff_grant`, `engagement`; Labs adds `registration`), `source_ref`, `status`, `starts_at`, `ends_at`, `is_test`, `created_at`; Labs adds `version_range` (the update period) |
| `entitlement_events` (Labs addition) | `id`, `entitlement_id`, `from_status`, `to_status`, `actor`, `reason`, `ref`, `created_at` (never updated or deleted) |
| `download_events` (Labs addition) | `id`, `entitlement_id`, `user_id`, `product_id`, `version`, `at`, `ip_hash` (retention in doc 26 §11) |

## 8. Catalogue

The catalogue is Phase II's: `products` (brand, kind, slug, status, public description, the
service it leads to), `editions` (personal, team, commercial, and what each includes) and
`prices` (edition, currency, cadence; COMMERCE-ECOSYSTEM §3.2). Labs adds no catalogue table.

- **One key scheme:** `brand:kind:slug`, the natural key of a `products` row, for example
  `labs:kit:halvarre` or `labs:template:project-brief`. Keys are permanent, like registry
  URLs (doc 23 §11).
- **Labs items are not re-entered.** The `products` row for a Labs item is generated from
  `src/content/labs/catalog.generated.json` and the item manifests, which
  `scripts/labs-registry.mjs` already builds. Labs adds only the private file location and
  checksum per product version (Labs addition, for review).
- **Licence scope is an edition attribute.** A paid product's editions carry the scopes of
  doc [28](28-RECURRING-REVENUE.md) §2.1; a team edition also carries its seat count.
- **Access tiers** map onto Phase II's product kinds: `public` is a free resource,
  `registered` a gated resource, `paid` any sold kind, and `engagement` a staff grant or
  services engagement. The tier rules per resource type are in doc 26 §2 and doc
  [27](27-FREE-AND-PREMIUM.md).
- **Services stay in their own catalogue.** The `services` table, `src/server/catalog.ts`
  and the register remain the services catalogue. A Labs item may name the service it leads
  to, checked in CI as `e2e/catalog-consistency.spec.ts` already checks the Architect.
- **No prices in the repository.** Every amount is a `prices` row entered in the database and
  approved by the founder, exactly as service prices are today (COMMERCE-ECOSYSTEM §3.2;
  `price.*` keys in `src/server/commercial/decisions.ts`), never a literal in code.

## 9. Billing

| Path | For | Status | Reuses | New |
|---|---|---|---|---|
| **B2B invoices** | Consulting and Studio engagements | Built: `invoices`, `billing_plans`, `billing_schedule_items`, `credit_notes` (`0006`); bank transfer and Stripe hosted invoices (`docs/phase-x/PAYMENTS.md`) | Everything | Nothing. Engagement entitlements reference the agreement. |
| **Self-serve orders** | Labs premium items, Studio kits and templates, sold through the Marketplace storefront; later Academy | Not built | `src/server/payments/stripe.ts` (REST over `fetch`, idempotency keys, test mode unless `PAYMENTS_LIVE=on`), `/api/webhooks/stripe`, the `webhook_events` replay ledger, `is_test` handling | Stripe hosted Checkout by redirect; orders keyed to the organisation; a webhook handler that grants entitlements through the outbox; receipts on the transactional stream |
| **Self-serve subscriptions** | Labs Pro and later memberships | Not built | The same adapter and webhook ledger | Stripe subscriptions, renewals, dunning, self-serve cancellation (COMMERCE-ECOSYSTEM §3.4, its phase 3) |

- **One invoice ledger** (COMMERCE-ECOSYSTEM §3.4). Every buyer has an organisation
  (section 6.1), so the existing company-scoped invoices serve self-serve orders too; no
  second ledger. The internal `billing_plans` stay for managed services, Stripe
  subscriptions serve self-serve products, and both write to the one ledger.
- **No CSP change for checkout.** Hosted Checkout is a redirect, so the current CSP
  (`frame-src 'none'`, `connect-src 'self'`) stays, and card data never touches Ascervon's
  servers.
- **This system still never charges a card or refunds.** The buyer pays on the provider's
  hosted page; refunds are made by a person in the provider's dashboard and arrive as signed
  webhooks that revoke the entitlement. `payment.charge` and `payment.refund` stay `deny` in
  `src/server/policy.ts`.
- **Tax on digital goods** across jurisdictions is decision CE12 (merchant of record, or
  direct handling with the provider's tax features), with an accountant (doc 21 G5).
- The structure of subscriptions and team plans belongs to doc
  [28](28-RECURRING-REVENUE.md); the billing mechanics are Phase II's.

## 10. CRM

The staff workspace CRM is the only CRM: `companies`, `contacts`, `opportunities`,
`activities`, `tasks` (`0001`), with qualification (`src/server/qualification.ts`) and
lifecycle (`src/server/lifecycle.ts`).

| Event | CRM effect |
|---|---|
| Registration, downloads, library activity | **None.** The person exists as a user of kind `customer` with a workspace of one. That workspace is not a lead: no contact, no opportunity, no pipeline entry (Labs requirement on COMMERCE-ECOSYSTEM §3.1, for review). Aggregate counts reach the private monthly report (doc 13 §4). |
| Inquiry from a signed-in customer or a Labs page | The existing inquiry flow (`/api/inquiry`, `ingestInquiry` in `src/server/crm.ts`): company, contact, opportunity, qualification. The user is linked to the contact. Source "Labs resource" (doc 26 §9). |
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
   A one-branch change gives it its own source (doc 31, step LS1).
4. No automated nurture from resource use to sales. Lifecycle email is promotional, needs
   consent, and stays off (doc 26 §13).
5. Measures stay aggregate: Labs-sourced inquiries and their qualification outcomes, never
   per-person scoring of resource users.

## 13. Reconciliation with the separate commercial workstream

The separate commercial workstream is the Phase II owner's: the service architecture
(`docs/phase-ii/SERVICE-ARCHITECTURE.md`), the Phase VIII and Phase X documents, and the
commerce plan `docs/phase-ii/COMMERCE-ECOSYSTEM.md` (on `claude/festive-cerf-uiau60`, read at
`923eaf3`). Labs docs 25 to 31 and 34 were written before that commerce plan existed. On
15 Dec they were aligned to it, so there is one design; this section records the result.

### 13.1 Reconciliation table

| Topic | COMMERCE-ECOSYSTEM | Labs doc | Status |
|---|---|---|---|
| One platform; brands are storefronts with no infrastructure of their own | §1, §3.8 | 25 §1, §2, §5 | Aligned |
| Identity: one `users` table, the kind `customer`, an organisation per buyer | §3.1 | 25 §6, 26 §3 | Aligned (CE4 settled) |
| Self-signup safety: kind `customer` only, no path to staff or client roles, separate rate limits, staff and clients invitation-only | §3.1, §6 item 3 | 25 §6.1 | Labs addition, for Phase II review |
| Sign-in method: password and MFA; passwordless as an option | §3.1 | 26 §3 | Open founder decision (CE5) |
| Entitlements keyed by organisation; licence scope as an edition attribute; seats in the organisation | §3.3, §3.5 | 25 §7, 28 §2 | Aligned; `registration` source, seat assignment and event history are Labs additions, for Phase II review |
| Catalogue: products, editions, prices; amounts entered in the database and approved by the founder | §3.2 | 25 §8, 31 §1.1 | Aligned |
| Hosted Checkout by redirect; Stripe subscriptions for self-serve; `billing_plans` for managed services; one invoice ledger | §3.4 | 25 §9, 31 LS3 and LS5 | Aligned |
| Licence certificates; premium source outside the public repository | §3.5 | 25 §5.1, 33 | Aligned |
| Private delivery from R2 through signed URLs | §3.6, §6 item 4 | 26 §5 | Aligned (CE10 is the same decision) |
| Consents and suppressions ledgers, the `marketing` purpose, unsubscribe and `List-Unsubscribe`, bounces and complaints block sends | §3.7, §4 phase 0, §5 | 26 §6, §10 | Aligned: Labs builds on Phase II phase 0 |
| Per-brand marketing streams, double opt-in, wording hash, suppression scopes, three locks with outbound OFF, a second sending subdomain | §3.7 | 26 §6, §7, §10, §13 | Labs addition, for Phase II review |
| A workspace created by signup is not a CRM lead | §3.1, §3.7 | 25 §10 | Labs addition, for Phase II review |
| Turnstile on self-signup and its scoped CSP exception | — | 26 §12 | Labs addition, for Phase II review (CE11) |
| Email gate: free code ungated; capture only for a separate class of downloads | §6 item 1 | 26 §1.2, §2 | Same reading in both; open founder decision (CE1) |
| Phases | §4 | 31 §1 | Aligned: Labs steps LS0 to LS5 sit inside phases 0 to 4 |
| First products: Labs premium and Studio kits, because the assets exist | §6 item 5 | 31 §1.2 | Aligned |
| Brands: Marketplace is the shared storefront; Studio sells kits and templates | §3.8 | 25 §2 | Aligned; "Studio" or "Ascervon Creative" is open (CE3) |
| Tax and merchant of record | §3.4, §6 item 2 | 25 §9, 28 §7 | Open founder decision (CE12) |
| Gates G0 to G8 before anything is sold; agents never send, publish, price, sign or pay | — (SERVICE-ARCHITECTURE §9) | 25 §12, 30 | Aligned |
| Ownership of shared platform code | §1 (one platform) | 31 §9 | Aligned (CE18: the Phase II owner) |

### 13.2 Remaining differences

Only these are not yet one design. Each is a Labs proposal for the Phase II owner's review or
a founder decision; none is a second system.

1. **Per-brand marketing streams.** Phase II has one `marketing` purpose. Labs proposes one
   consent purpose per brand under it, with no ecosystem-wide stream (doc 26 §6; CE17).
2. **Double opt-in and consent evidence.** A pending state confirmed by a separate action, a
   hash of the exact wording shown, the capture method and its evidence (doc 26 §6).
3. **Three locks and a second sending subdomain.** Phase II gates marketing on the outbound
   email activation; Labs proposes an environment switch, a policy action that can never be
   `auto`, and a founder decision key, plus a separate subdomain for marketing mail (doc 26
   §7 and §13; CE7). The names `communication.promotional`, `PROMOTIONAL_EMAIL` and
   `act.promotional_email` are proposals; the Phase II owner may name them after the
   `marketing` purpose.
4. **Suppression scope and bounce rules** (doc 26 §10).
5. **Entitlement additions:** a `registration` source for registered-tier free items,
   `entitlement_events`, `download_events`, a version range and seat assignment (section 7).
6. **Registration is not a lead** (section 10).
7. **Turnstile** on the signup step, and the one CSP exception it needs (doc 26 §12; CE11).
   Checkout needs no CSP change.
8. **Self-serve export and deletion** for customer accounts, which hold no business records
   until a purchase. Today `src/server/retention.ts` keeps business records and makes
   personal-data deletion manual and founder-approved (doc 26 §11; CE9).
9. **When gated downloads arrive.** Phase II phase 1 offers optional capture before accounts
   exist. Labs delivers registered-tier downloads through accounts and entitlements, so they
   arrive in phase 2; Labs uses phase 1 for attribution and optional release-note capture.
   What registered-tier items show until then is CE19 (doc 31 §1).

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
| CE1 | Confirm that §05 supersedes the earlier no-registration rules for the four gated categories only, with the gate table in doc 26 §2 | Confirm; keep MIT source, registry installs and Composer exports ungated. COMMERCE-ECOSYSTEM §6 item 1 proposes the same narrow reading |
| CE2 | Legal entity and controller for all six brands | One entity and one controller; counsel to confirm |
| CE3 | "Studio" versus Phase II's "Ascervon Creative"; Marketplace scope | One name for the creative practice, agreed with the Phase II owner; Marketplace as the shared storefront for Ascervon's own products (COMMERCE-ECOSYSTEM §3.8), no third-party sellers |
| CE4 | Customer identity | **Settled by alignment:** one `users` table with the kind `customer` and an organisation per buyer (COMMERCE-ECOSYSTEM §3.1), with the safety requirements of section 6.1 |
| CE12 | Tax on digital goods: merchant of record, or direct handling with the provider's tax features (section 9) | With an accountant (doc 21 G5) |
| CE13 | Whether a self-serve purchase creates a CRM contact automatically | Yes for purchases, no for registrations |
| CE14 | Whether customers sign in on their own page or on the portal's (one identity either way) | The Phase II owner's choice |
| CE18 | Who builds the shared platform code (`src/server/*`, migrations) | The Phase II (platform) owner, with Labs supplying the Labs surfaces |

The full list, with the decisions from docs 26, 30, 31 and 34, is in doc 31 §10.
