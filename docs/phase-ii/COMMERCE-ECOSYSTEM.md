# Commerce and recurring-revenue ecosystem: planning workstream

Status: **Proposed.** Nothing here is built, activated or priced. Directive: F-15D-APPROVE §07
(PHASE-II-DIRECTIVE §I). This is a separate workstream; it must not delay the initial services
launch. The repository is public, so this document holds no prices, margins or licence terms.

Status labels used below: **Implemented** (in code), **Verified** (covered by passing tests),
**Simulated** (test adapter or fixture only), **Proposed** (design only), **Production-ready**
(none of this is).

## 1. Principles

1. **One platform, six storefronts.** Consulting, Labs, Studio, Intelligence, Marketplace and
   Academy are brands over one account, one catalog, one entitlement service, one billing
   ledger and one CRM. No brand gets its own user table, checkout or customer list.
2. **Useful first.** Public resources must be worth using with no account and no email. Capture
   is offered, never forced, and every capture says exactly what will be sent and how often.
3. **Consent is a record, not a checkbox.** Every marketing permission is stored with its
   wording, source and time, and every message honours withdrawal immediately.
4. **Reuse what is proven.** The event outbox, webhook ledger, Stripe conventions (idempotency,
   test-by-default, live only behind a switch), `env-guard`'s test-only pattern and the
   `is_test` discipline all carry over.
5. **Services stay the centre.** Digital products exist to help people, earn trust and lead to
   professional engagements. Every product page links to the relevant service.
6. **Nothing is sold until it is approved.** Prices, licences, tax handling and payment
   activation each pass the existing founder gates.

## 2. What exists today (evidence, 15 Dec survey of this branch)

| Area | State | Reusable as is | Gap |
|---|---|---|---|
| Identity | **Verified.** One `users` table, `kind` staff or client; client roles on `memberships(company)`; hashed sessions; MFA for privileged staff; staff-invited clients only | Sessions, password reset, MFA, invitations, capability checks | No self-signup; no third kind of principal; client actor assumes a company |
| Catalog | **Verified** for services: 37 registered services, five classifications, seven pathways; prices entered in the DB and approved, never in code | The approval workflow for prices; the register's honesty rules | No product, edition, price, plan or brand model for digital goods |
| Billing | **Verified.** Invoices, credit notes, billing plans (monthly, quarterly, annual) raising draft invoices through the outbox, unique per period; Stripe hosted invoices, test by default; bank transfer | Ledger, plans, outbox cycles, Stripe adapter, webhook ledger | No checkout, no card on file, no provider subscriptions, no dunning, no tax or merchant-of-record decision, no orders or refunds in the app |
| CRM | **Verified.** Companies, contacts, inquiries (dedupe, attribution), opportunities, activities; comms through Resend with honest delivery states; four message purposes, none of them marketing | Pipeline, attribution, comms records, outbox | Consent lives in a JSON field; no consent ledger, suppression list, unsubscribe link or `List-Unsubscribe`; bounces don't block future sends; no audiences or sequences |
| Content | **Implemented.** Guides, playbooks, research, answers as static content, all public | The library and its SEO | No downloads, no gating mechanics |
| Files | **Verified.** Company-scoped files, quarantine for uploads, type allow-list, session-gated download route with a signed-URL hook | The download route and type checks | Database blob storage only (4 MB cap); no object storage; no entitlement-scoped or public asset class |
| Tools | **Implemented.** Project Architect, public consultant (`/intelligence`, rules by default), staff-run audit, 19 live demos | All are natural top-of-funnel tools | AI spend is metered globally, not per customer; no per-customer accounts on Intelligence |
| Labs | **Simulated** (local preview on `claude/ascervon-labs`, excluded from production builds) | Registry pipeline, kits, Composer | Licences are drafts for counsel; see §6 for policy conflicts |

## 3. Target architecture

### 3.1 Accounts and organisations
- Keep one `users` table. Add the kind **`customer`**: a person who buys or subscribes without
  a services engagement.
- **Every buyer gets a workspace** (an organisation of one, upgradable to a team). This reuses
  the company scoping that invoices, billing plans, files and the Stripe customer already rely
  on, instead of rewriting them for individuals. A consulting client and a Labs customer at
  the same company end up in the same organisation, so the CRM sees one relationship.
- Self-signup only for `customer`, with email verification, rate limits and the existing
  password and MFA rules. Staff and client access stay invitation-only.
- Migration note: widening the `kind` constraint needs a table rebuild on SQLite; plan it as
  its own reversible migration.

### 3.2 Catalog
- `products` (brand, kind, slug, status, public description, the service it leads to).
- `editions` (personal, team, commercial; what each includes).
- `prices` (edition, currency, cadence one-time, monthly or annual; amount entered in the
  database and approved by the founder, exactly like service prices today; never in code).
- `kind` covers: free resource, gated resource, component collection, brand kit, website
  template, starter kit, document, automation kit, course, membership, software
  subscription, commercial licence, bundle.
- The services register stays the source for professional services; products reference it.

### 3.3 Entitlements (the centre of the design)
- One table, `entitlements(org, product or edition, source, starts, ends, status)`. Source is an
  order, a subscription, a membership, a grant by staff, or a services engagement (for
  example, a retainer that includes a kit).
- Every gated thing asks one question: "does this organisation hold an entitlement to X right
  now?" Downloads, course lessons, premium components, Intelligence features and licence
  certificates all use the same check.
- Entitlements are written only by server code reacting to verified events (paid order,
  active subscription, staff grant), never by the browser.

### 3.4 Orders, subscriptions and billing
- **Checkout:** Stripe hosted Checkout by redirect. That needs no change to the current CSP
  (`frame-src 'none'`, `connect-src 'self'`), and card data never touches our servers.
- **Subscriptions:** Stripe subscriptions for self-serve products; the existing internal
  `billing_plans` stay for managed services. Both write to the one invoice ledger and raise
  entitlements through the outbox.
- **Webhooks:** extend the existing verified handler and replay ledger with checkout,
  subscription and refund events.
- **Before any of this goes live:** a tax and merchant-of-record decision, refund and
  cancellation terms, dunning rules, and the founder's payment activation (already a gate).
  Until then it runs only against the Stripe test mode, labelled as such.

### 3.5 Licensing
- A licence is an entitlement plus a generated certificate (licensee, product, edition, terms
  version, date). Terms are versioned documents written by counsel, not by us.
- Premium source and assets never live in the public repository (Labs gate G4). They are
  delivered from private storage.

### 3.6 Delivery
- Add an object-storage driver (Cloudflare R2 on the existing account) behind the existing
  storage interface, with short-lived signed URLs from the existing download route after the
  entitlement check. R2 usage may carry a cost; it needs the founder's approval under the
  "no additional resources" boundary before it is created.
- Public free resources can keep shipping as static files.

### 3.7 CRM, consent and lifecycle
- `consents(person, purpose, wording version, source, granted_at, withdrawn_at)` and
  `suppressions(email, reason, at)`: one ledger for every brand.
- A new message purpose, **marketing**, that requires a current consent and no suppression,
  adds an unsubscribe link and `List-Unsubscribe` headers, and is blocked by hard bounces and
  complaints.
- Lifecycle sequences are scheduled outbox events (the outbox already supports delays,
  idempotency and dead-lettering): welcome, onboarding for a product, renewal reminders,
  and a hand-off to the services pipeline when someone's use suggests a project.
- Attribution already recorded on inquiries extends to signups, downloads and orders, so the
  CRM can show which free resource led to which engagement.

### 3.8 Brands as storefronts
| Brand | What it sells or gives | Built from |
|---|---|---|
| Consulting | Services (existing) | Services register, pipeline, proposals, agreements, portal |
| Labs | Free components and tools; later premium collections and commercial licences | Labs registry, catalog, entitlements, licensing |
| Studio | Brand kits, templates, creative assets | Catalog, delivery, licensing |
| Intelligence | Interactive business tools; later a subscription product | Existing consultant and Architect, entitlements, per-organisation AI metering |
| Marketplace | The shared storefront for all digital products | Catalog and checkout (not a separate system) |
| Academy | Professional education | Catalog, entitlements, lesson content in the existing content system |

## 4. Phased plan

Each phase ships only when the previous one is in use and its gates are passed. None of it
blocks the services launch.

| Phase | Scope | Gates |
|---|---|---|
| **0. Launch hygiene (with the services launch)** | Consent ledger and suppression list; marketing purpose with unsubscribe; bounces and complaints block sends. Useful even for services alone. | Counsel-reviewed privacy text |
| **1. Free resources and transparent capture** | Public resources library across brands; optional email capture with stated frequency; welcome sequence; attribution to the pipeline | Founder ruling in §6; outbound email activation |
| **2. Customer accounts and one-time products** | `customer` kind, self-signup, catalog, entitlements, Stripe hosted Checkout (test mode), private delivery, licence certificates | Prices approved; tax and merchant-of-record; counsel licences; payment activation; R2 approval |
| **3. Memberships and subscriptions** | Stripe subscriptions, renewals, dunning, self-serve cancellation, member library | Phase 2 in real use; terms and refund policy |
| **4. Academy and Intelligence subscription** | Courses with progress; per-organisation AI metering and limits for Intelligence | Founder ruling on education; AI spend authorisation |

## 5. Engineering estimate of the first increment (Phase 0)

Two migrations (consents, suppressions), one new comms purpose, an unsubscribe route with a
signed token, header support in the Resend adapter, domain tests on both databases and an e2e
for unsubscribe. It touches no public pages and can ship with the services launch.

## 6. Founder decisions needed

1. **Email gates versus the Labs rules.** Labs decisions already approved say free Labs
   resources are complete with no forced registration and no email gates, and that Academy
   and memberships are deferred (Labs doc 21, D9). The new directive asks for email-gated
   downloads and professional education. **Proposed reconciliation:** Labs' free code stays
   ungated (it is MIT and distributed through a registry); email capture applies only to a
   separate class of downloadable documents and kits, is optional where possible, and states
   what will be sent; Academy moves from "deferred" to Phase 4. This needs an explicit ruling.
2. Tax and merchant-of-record approach for digital goods (direct with Stripe Tax, or a
   merchant of record).
3. Whether self-serve customers may later become consulting clients in the same organisation
   automatically, or only by staff invitation (proposed: staff invitation, as today).
4. R2 for private delivery on the existing Cloudflare account.
5. The order of brands after Phase 1 (proposed: Labs premium and Studio kits first, because the
   assets exist; Academy last).

## 7. Alignment with the Labs documents (15 Dec)

Labs aligned its commercial documents to this plan on `claude/ascervon-labs` (doc 25 §13,
and the roadmap in doc 36, which fits Labs steps LS0 to LS5 inside phases 0 to 4 here). It is
one design: the shared platform code is built here; Labs proposes and supplies the Labs
surfaces. Positions on the nine remaining Labs proposals (doc 25 §13.2):

| # | Labs proposal | Position here |
|---|---|---|
| 1 | One consent purpose per brand under `marketing`, no ecosystem-wide stream | Accept. Store it as a `scope` on the consent row (purpose `marketing`, scope = brand), so one ledger serves every brand |
| 2 | Double opt-in, a hash of the wording shown, capture method and evidence | Accept for phase 0. It costs little and is the evidence a regulator asks for |
| 3 | Three locks before any marketing send, and a separate sending subdomain | Accept the locks: an environment switch, a policy action that is never automatic, and a founder decision. Name them after the `marketing` purpose. The subdomain is a DNS change, so it waits for founder approval |
| 4 | Suppression scope and bounce rules | Accept. Hard bounces and complaints suppress across every brand; an unsubscribe suppresses its own scope |
| 5 | A `registration` entitlement source, entitlement and download events, version range, seat assignment | Accept the source and the event tables in phase 2; version range and seats when the first licence needs them |
| 6 | A registration is not a lead | Accept. A purchase creates a CRM contact; a registration does not (Labs CE13) |
| 7 | Turnstile on signup, with its one CSP exception | Defer to phase 2. It changes CSP and adds a third-party script, so it needs a security review and founder approval |
| 8 | Self-serve export and deletion for customer accounts | Accept in principle, for accounts that hold no business records. Retention for business records stays as it is; counsel to confirm |
| 9 | Registered-tier downloads arrive with accounts (phase 2), not in phase 1 | Accept. Phase 1 stays optional capture and attribution only |

The founder decisions raised by Labs (CE1 to CE19, doc 31 §10) overlap with §6 here.
CE1 is §6 item 1; CE10 is §6 item 4; CE12 is §6 item 2. Settle them together.
