# 37 · Implementation-gap audit against F-18D

15 Dec 2026, the first step F-18D §11 asks for. Each row compares what the directive asks
with what exists in code (on `claude/ascervon-labs` at `bf756b8`, and on Phase II's
`claude/festive-cerf-uiau60` at `e567ba6` where noted), what is missing, and who builds it.
"Phase II design" means `docs/phase-ii/COMMERCE-ECOSYSTEM.md`, the agreed shared design
(doc 25 §13). Status words: **Exists** (in code and tested), **Partial**, **Designed** (a
document only), **Missing**.

## 1. What already exists and is reused

The consulting platform already holds most of the machinery a digital-product business
needs. None of it is rebuilt:

| Capability | Where | Reused for |
|---|---|---|
| One `users` table, hashed sessions, password rules, reset, MFA, session list and revocation | `src/server/auth/*`, migration 0001 | Customer accounts: a third `kind` (`customer`), not a second user table |
| Organisations and roles | `companies`, `memberships` | An organisation per buyer, upgradable to a team or agency |
| CRM: contacts, inquiries with dedupe and attribution, activities, outbox events | `src/server/crm.ts`, `events` | Purchases become contacts; attribution extends to signups and downloads |
| Email through Resend with honest delivery states and a webhook | `src/server/comms.ts`, `email/` | Verification and receipts (transactional); marketing purpose added, switched off |
| Stripe over REST with test mode by default, a live-key refusal unless `PAYMENTS_LIVE=on`, idempotency keys, a replaceable transport | `src/server/payments/stripe.ts` | Hosted Checkout sessions; the same safeguards |
| Webhook signature verification (Stripe, Svix) and a replay ledger | `src/server/webhooks.ts`, `webhook_events` | Checkout, refund and subscription events grant and revoke entitlements |
| Invoices, credit notes, billing plans | `src/server/billing.ts` | Customer billing history reads the same ledger |
| Files: type checks, quarantine, session-gated download with a signed-URL hook, storage interface | `src/server/files.ts`, `storage/` | Premium downloads behind an entitlement check |
| Rate limits, counters, env guard for test-only switches | `ratelimit.ts`, `env-guard.ts` | Signup, verification and download limits |
| Founder decision register and approval gates | `founder_decisions`, `commercial/authority.ts` | Prices and payment activation stay founder decisions |
| Labs registry (10 components), catalogue (18 entries), measurements, licence manifest, packaging scripts, two kits, a site engine, Composer, local favourites | `src/content/labs`, `scripts/labs-*.mjs`, `src/app/preview/labs` | The free tier and the source of the first products |

## 2. Gaps by directive section

| F-18D | Asked | Status | Gap | Owner |
|---|---|---|---|---|
| §2 | Cash-cost model by visitor tier, separating cash, existing subscriptions, AI, opportunity cost, fees, support, maintenance, storage and bandwidth | **Partial** (doc 06 measured Worker costs; doc 28 and the private file priced people time at one hourly figure) | A model that separates cash from opportunity cost, at five visitor tiers and three scenarios | Labs (doc 38; prices only in the private file) |
| §3 | Registration and verification | **Missing** (staff and client access are invitation-only) | `customer` kind, self-signup, email verification, rate limits | Shared code: Labs builds to the Phase II design, Phase II reviews (pending its answer) |
| §3 | Profiles, account management | **Partial** (portal account page for clients; sessions and MFA) | A customer account area | Same |
| §3 | Saved resources and collections | **Partial** (per-device favourites in `localStorage`) | Server-side saved items for signed-in users, merging the local list | Labs surface on shared tables |
| §3 | Download history, purchased products, licences, subscriptions, team entitlements, billing history | **Missing** (billing ledger exists for clients) | `entitlements`, `orders`, `download_events`, licence certificates, seats | Shared code |
| §3 | Secure premium downloads | **Partial** (session-gated download route; database storage capped at 4 MB) | An entitlement check before every premium file, short-lived signed links, a private store for files above the cap | Shared code; R2 bucket is a founder decision (CE10) |
| §4 | Public, indexable free pages | **Partial** (33 Labs pages with metadata, all under the dev-only `/preview/labs` and excluded from production) | Release to `/labs` on a release decision (LS0); canonical, sitemap and structured data | Labs, with Phase II for the sitemap and route move |
| §4 | Registration opens eligible downloads, exports, saved collections | **Missing** | Gate only the registered tier (doc 27 §3); free code stays ungated | Labs surfaces |
| §4 | CRM, attribution, interests, consent, welcome and educational sequences, recommendations, consulting offers, unsubscribe and suppression | **Designed** (Phase II phase 0 and 1; docs 26, 25 §13) | Consent ledger, suppression list, `marketing` purpose with three locks, sequences as delayed outbox events, interests from downloads | Shared code; sending stays off |
| §5 | Catalogue for 14 product kinds with previews, docs, versions, compatibility, licences, entitlements, updates, related resources | **Missing** for products (services catalogue exists) | `products`, `editions`, `prices` (amounts in the database only), `product_versions`, related links | Shared code; Labs supplies the rows |
| §5 | Test-mode checkout, verified payment-to-entitlement | **Missing** (hosted invoices only) | Checkout sessions; `checkout.session.completed` and refunds through the verified webhook; entitlements written only there | Shared code; simulated Stripe in tests (founder answer) |
| §6 | Five first products | **Designed** (docs 27, 31) | The products themselves | Labs; source in the private repository (founder answer), previews here |
| §7 | Labs Pro tiers: individual, team, agency, enterprise | **Designed** (doc 28) | Subscription-capable entitlements and seat model; no launch | Shared code (model only) |
| §8 | Premium commercial experience | **Missing** | Storefront, product showcases, account and checkout pages in the Labs language | Labs |
| §9 | SEO foundation | **Partial** (titles and descriptions on Labs pages; doc 29 page plan) | Canonical URLs, structured data, internal linking, sitemap entries for released pages | Labs |
| §10 | AGNTEI digital-product division | **Designed** (docs 30, 34) | Integration architecture (task intake, review gates, no spend) | Labs (doc update) |
| §11 | Decision register | **Partial** (docs 21, 31 §10, 36 §4) | One register for pricing and licensing decisions | Labs (doc 39) |

## 3. Hard constraints found in the audit

1. **The repository is public** (checked 15 Dec). Premium source and files go to a private
   repository; prices and margins stay out of this one. Test prices in committed tests are
   obviously artificial amounts, never the proposals.
2. **Shared code belongs to Phase II.** Identity, schema, payments, comms and storage are
   shared. Labs has proposed to build Phase II's phases 0 to 2 as reviewable commits on the
   Labs branch, and waits for its answer before touching them.
3. **No network to Stripe and no key.** The checkout lifecycle runs against a simulated Stripe
   that signs its webhooks; the production code path is the same.
4. **No new infrastructure.** No R2 bucket, Turnstile, sending subdomain or subscription is
   created; each stays a founder decision. The database storage driver carries the first
   products if their files fit its cap; an R2 driver can be written but stays unconfigured.
5. **Labs stays out of production builds** until the release decision; every new Labs route
   uses the `.labs.tsx` extensions, and the production-exclusion check runs on every change.

## 4. Work plan from here

| # | Work | Depends on | Output |
|---|---|---|---|
| 1 | Cash-cost model | none | doc 38, `scripts/labs-cost-model.mjs`; prices in the private file only |
| 2 | Pricing and licensing decision register | none | doc 39 |
| 3 | Commerce foundation (accounts, catalogue, entitlements, checkout, delivery, consent) | Phase II's answer | Migrations, server modules, routes, domain and e2e tests on both databases |
| 4 | Storefront, product showcases and previews in the Labs language | none (reads a catalogue interface) | Labs pages, screenshots, recordings |
| 5 | The five products | private repository | Source there; previews and documentation pages here |
| 6 | SEO foundation for released Labs pages | none | Canonicals, structured data, internal links, sitemap proposal for Phase II |
| 7 | AGNTEI division integration | none | doc 34 update |
| 8 | Independent creative, engineering and security reviews; Cloudflare and device verification | 3 to 6 | Review records, measurements, launch blockers |
