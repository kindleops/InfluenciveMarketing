# 40 · Commerce foundation: schema proposal for Phase II review

15 Dec 2026. Labs builds phases 0 to 2 of `docs/phase-ii/COMMERCE-ECOSYSTEM.md` on
`claude/ascervon-labs` as reviewable commits, under F-18D §3 to §5 (`DIRECTIVE-F18.md`), with
the Phase II owner's conditions of 15 Dec (section 5 below). This is the migration list the
owner asked to see before the bulk of the code. Migrations are numbered after the highest on
`claude/festive-cerf-uiau60` at `9ffd174`, which is `0009_founder_decisions`, so they start
at **0010**. No amount appears in any migration, seed, fixture or document.

## 1. Migrations

### 0010_customer_identity (phase 2, needed first by everything else)

| Change | Columns | Why |
|---|---|---|
| `users.kind` CHECK widened to `('staff','client','customer')` | none new | One users table (§3.1). SQLite rebuilds the table (below); Postgres drops and re-adds `users_kind_check` |
| `users` new columns | `email_verified_at TEXT`, `signup_source TEXT`, `signup_detail TEXT` (JSON: path, referrer host, campaign fields) | Verification and attribution of a signup |
| `companies` new column | `origin TEXT NOT NULL DEFAULT 'crm' CHECK (origin IN ('crm','self_serve'))` | A buyer's organisation of one is `self_serve`; workspace lists and the pipeline filter on it, so self-serve buyers never appear as prospects |
| new `email_tokens` | `id`, `user_id` → users (cascade), `purpose` CHECK `('verify_email','change_email')`, `token_hash` UNIQUE, `email`, `created_at`, `expires_at`, `used_at`, `ip_hash` | Same pattern as `password_resets`; a separate table so reset and verification tokens never mix |

**SQLite rebuild of `users`.** Migrations run in one transaction, and SQLite cannot switch
foreign keys off inside one; dropping `users` with foreign keys on would cascade into
sessions and memberships. Proposed runner change in `src/server/db/index.ts`: a migration may
carry `sqliteForeignKeysOff: true` and dialect-specific SQL (`sqlite`, `postgres`). On SQLite,
when such a migration is pending, the runner sets `PRAGMA foreign_keys = OFF` before the
transaction, runs `PRAGMA foreign_key_check` inside it (any row aborts and rolls back), and
sets the pragma back after commit or rollback. The rebuild follows SQLite's documented
twelve-step procedure (create `users_new` with the wider CHECK, copy, drop, rename, recreate
indexes). Postgres needs no pragma. Domain tests prove on both databases that existing users,
sessions and memberships survive the migration unchanged.

### 0011_consent_and_suppression (phase 0)

| Table | Columns |
|---|---|
| `consents` | `id`, `email` (lowercased), `user_id` NULL → users (set null), `contact_id` NULL → contacts (set null), `purpose` CHECK `('marketing')`, `scope` (brand: `labs`, `studio`, `intelligence`, `marketplace`, `academy`, `consulting`), `status` CHECK `('pending','granted','withdrawn')`, `wording_version`, `wording_hash`, `method` CHECK `('form','account','staff')`, `source` (page or record), `evidence` (JSON: ip hash, user-agent hash), `requested_at`, `confirmed_at` (double opt-in), `withdrawn_at`, `withdrawn_via`. Index `(email, purpose, scope)` |
| `suppressions` | `id`, `email`, `scope` (`all` or a brand), `reason` CHECK `('unsubscribe','hard_bounce','complaint','manual')`, `source`, `created_at`. UNIQUE `(email, scope)` |

The `marketing` purpose lives in comms code (the comms table's `purpose` column has no CHECK),
behind three locks: an environment switch, a policy action that is never automatic, and a
founder decision. Hard bounces and complaints suppress `all`; an unsubscribe suppresses its own
scope (Phase II §7 items 3 and 4).

### 0012_catalogue (phase 2)

| Table | Columns |
|---|---|
| `products` | `id`, `slug` UNIQUE, `brand`, `kind` (free resource, gated resource, component collection, brand kit, website template, starter kit, document, automation kit, course, membership, software subscription, commercial licence, bundle; plus motion library, design system, dashboard, playbook for F-18D §5), `name`, `summary`, `status` CHECK `('draft','preview','active','retired')`, `service_key` NULL (the services register), `created_at`, `updated_at` |
| `product_editions` | `id`, `product_id` → products, `key` CHECK `('personal','commercial','team','agency','enterprise')`, `name`, `seats` NULL, `licence_scope`, `status`, UNIQUE `(product_id, key)` |
| `product_prices` | `id`, `edition_id` → product_editions, `currency`, `cadence` CHECK `('one_time','month','year')`, `amount_minor` INTEGER, `status` CHECK `('proposed','approved','retired')`, `decision_id` NULL → founder_decisions, `is_test` INTEGER, `provider_price_id` NULL, `created_at`. Only `approved` (or `is_test` in test mode) rows are sellable. Amounts are entered in the database only |
| `product_versions` | `id`, `product_id`, `version`, `status` CHECK `('draft','released','withdrawn')`, `released_at`, `notes`, `compatibility` (JSON), UNIQUE `(product_id, version)` |
| `product_assets` | `id`, `version_id` → product_versions, `name`, `content_type`, `size`, `sha256`, `storage_key`, `min_edition` (the smallest edition that includes it), `created_at` |

### 0013_orders_and_entitlements (phase 2; subscriptions as a model for phase 3)

| Table | Columns |
|---|---|
| `orders` | `id`, `company_id` → companies, `user_id` → users, `status` CHECK `('pending','paid','refunded','partially_refunded','expired')`, `currency`, `amount_total_minor`, `provider` (`stripe`), `provider_session_id` UNIQUE, `provider_payment_id`, `is_test`, `attribution` (JSON), `created_at`, `paid_at`, `refunded_at` |
| `order_lines` | `id`, `order_id` → orders (cascade), `product_id`, `edition_id`, `price_id`, `quantity`, `amount_minor` |
| `entitlements` | `id`, `company_id` → companies, `product_id`, `edition_id` NULL, `source` CHECK `('order','subscription','grant','engagement','registration')`, `source_id`, `status` CHECK `('active','revoked','expired')`, `seats` NULL, `starts_at`, `ends_at` NULL, `updates_until` NULL, `terms_version`, `created_at`, `revoked_at`, `revoke_reason`. UNIQUE `(source, source_id, product_id)` makes a replayed webhook a no-op |
| `licence_certificates` | `id`, `entitlement_id` → entitlements, `number` UNIQUE, `licensee`, `product_name`, `edition_name`, `terms_version`, `issued_at`, `digest` |
| `subscriptions` | `id`, `company_id`, `edition_id`, `provider_subscription_id` UNIQUE, `status`, `current_period_end`, `cancel_at`, `is_test`, `created_at`, `updated_at` (phase 3 behaviour; the table exists so the model is complete) |
| `download_events` | `id`, `user_id`, `company_id`, `asset_id` NULL, `resource_ref` NULL (registered-tier Labs files), `entitlement_id` NULL, `at`, `ip_hash` |
| `saved_items` | `user_id` → users (cascade), `resource_ref`, `collection` (default `''`), `created_at`, PRIMARY KEY `(user_id, resource_ref, collection)` |
| `interests` | `user_id` → users (cascade), `topic`, `source` CHECK `('declared','download','purchase')`, `created_at`, PRIMARY KEY `(user_id, topic, source)` |
| `invoices` new column | `order_id` NULL → orders: a paid checkout writes one `paid` invoice row, so billing history reads the one ledger |

## 2. Code (outline)

| Module | Does | Reuses |
|---|---|---|
| `src/server/customers.ts` | Self-signup (creates only `customer` and its `self_serve` organisation), verification, profile, saved items, interests | `auth/users.ts`, `password.ts`, `ratelimit.ts`, `email` |
| `src/server/consent.ts` | Consent requests, confirmation, withdrawal, suppression, `canSendMarketing()` | `comms.ts` |
| `src/server/commerce/catalogue.ts` | Products, editions, sellable prices, versions | founder decisions |
| `src/server/commerce/checkout.ts` | Creates a Stripe Checkout session for a sellable price (test mode), records a `pending` order | `payments/stripe.ts` (transport, idempotency, live refusal) |
| `src/server/commerce/fulfil.ts` | From a verified, claimed webhook only: marks the order paid, writes the entitlement, certificate and invoice row, emits outbox events; refunds revoke | `webhooks.ts` ledger |
| `src/server/commerce/entitlements.ts` | `hasEntitlement(org, product, edition?)`, the one question every gate asks | none |
| `src/server/commerce/delivery.ts` | Premium download: entitlement check, short-lived signed link, `download_events` | `storage/`, `files.ts` headers |
| Routes | `/account/*` (customer area: sign up, verify, sign in, library, licences, downloads, billing, saved, email preferences); `/api/commerce/checkout`; the existing Stripe webhook route extended | existing account layout and guards |
| Simulated Stripe | A test transport plus a signer that posts signed events to the real webhook route | `signStripe` |

## 3. Tests (each fails if its boundary breaks; SQLite and Postgres)

1. A `customer` actor fails every `require*` guard except the customer guard (a walk over all
   exported guards).
2. Self-signup creates only `customer`; no route or action creates or upgrades to staff or
   client.
3. Entitlements are written only by `fulfil.ts` after signature verification and by staff
   tools; a search test fails if any other module writes the table.
4. `generateMetadata` on every `/account` page calls its guard first (extends
   `tests/domain/private-metadata.cjs`).
5. Webhooks: raw-body verification, tampered payloads rejected, replays idempotent, expired
   timestamps rejected, a `success_url` visit alone grants nothing.
6. Downloads: no entitlement, revoked entitlement, wrong organisation and expired link all
   refuse; every success writes a download event.
7. Marketing sends refuse without all three locks, a granted consent and no suppression.
8. Migration 0010 keeps existing users, sessions and memberships byte for byte.

## 4. What stays out

No live keys or calls, no amounts, no Turnstile or CSP change, no R2 bucket (an R2 driver may
be written and left unconfigured), no change to `next.config.ts`, `src/proxy.ts`, the root
layout, `(site)` or `package.json` without a patch to the Phase II owner first.

## 5. The Phase II owner's conditions (15 Dec), as received in summary

Directive text in the docs; the guard, signup, entitlement, metadata and webhook tests above;
test mode with a simulated transport only; no amounts anywhere outside the database; marketing
off behind three locks; this schema list before the bulk of the code; no shared-file changes
without a patch; review of each commit range in the owner's scratch worktree against its tip
before integration on its branch, Phase II first; no credentials, customer data, prices or
security findings in the public repository.
