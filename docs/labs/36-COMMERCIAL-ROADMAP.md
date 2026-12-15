# 36 · Prioritised commercial implementation roadmap (proposed)

Status: **proposal for founder review**, 15 Dec 2026, in answer to the founder's follow-up to
F-17D: "complete the current assignments, verify the final state, coordinate with Phase II and
return a prioritised commercial implementation roadmap". It orders the work in docs
[25](25-COMMERCIAL-ECOSYSTEM.md) to [34](34-AGNTEI-DIGITAL-PRODUCTS.md) and the Phase II plan
`docs/phase-ii/COMMERCE-ECOSYSTEM.md` (on `claude/festive-cerf-uiau60`) into one list. Effort
figures are the estimates already given in doc 31 and doc 27, in engineer-weeks; nothing new
is estimated here. Nothing in this document is priced, built, switched on or bought. Proposed
prices, margins and support load are in a private file held by the founder, not in this
repository.

## 1. The principle behind the order

1. **Ship the Ascervon launch first.** Commerce never delays it (F-17D §09).
2. **Sell what exists before making more.** The first products are made from the Founding
   Collection; new free collections wait until the first product has launched (CE26).
3. **One platform.** Every capability is built once, in the Phase II-owned shared code, and
   used by all six brands (doc 25 §13). Labs proposes; Phase II applies.
4. **The gates set the dates.** Counsel's licence text, the tax decision and payment
   activation, not engineering, decide the earliest sale (doc 31 §1.2).

## 2. The roadmap

| Priority | What | Owner | Depends on | Effort (estimate) | Exit |
|---|---|---|---|---|---|
| **P0** | **Before any real customer data:** the private-metadata access fix in the deployed build. Committed `c549b66` on `claude/festive-cerf-uiau60` with an e2e step and a domain test; verified independently by Labs on 15 Dec. **Hard gate** | Phase II | none | done | The deployed commit contains `c549b66` |
| **P0** | Make the repository private after the founder checks the GitHub app installations (Cloudflare, Vercel, Claude) | Founder | doc 33 checklist | under an hour | Visibility private; sessions still fetch |
| **P1** | Ascervon launch with **Phase II phase 0**: consent ledger, suppression list, the `marketing` purpose with unsubscribe, bounces and complaints block sends | Phase II | counsel-reviewed privacy text | Phase II's estimate | Ledger in use; outbound still needs `act.outbound_email` |
| **P1** | **Labs LS0**: Phase II merges first, then Labs by a reviewed merge (never a rebase); infra patches re-checked on Phase II's Wave 0 tip; routes move from `/preview/labs` to `/labs` only on a release decision | Labs and Phase II | Phase II Wave 0; release approval | 5 to 8 Labs, 1.5 to 3 Phase II | Production build carries only approved Labs resources |
| **P2** | **Labs LS1**: Labs pages lead to services on existing systems (Labs inquiry source, `/start` links). The fastest revenue path, because services already sell | Labs, Phase II | LS0 | 1.5 to 3 | A Labs-sourced inquiry reaches the CRM pipeline |
| **P2** | **Counsel engagement** using `COUNSEL-BRIEF.md`: kit, template and commercial licences, the five licence scopes, IBM Plex reserved name, Fenholm and Halvarre names, registration and consent | Founder | none (start now: longest lead time) | not engineering | Licence texts drafted |
| **P2** | **Tax and merchant-of-record decision** with an accountant (CE12) | Founder | none (start now) | not engineering | Direct Stripe with Stripe Tax, or a merchant of record |
| **P3** | **First-sale slice** in Phase II phase 2: customer kind on the one `users` table, organisation per buyer, verified email, catalogue, hosted Checkout (test mode), organisation-keyed entitlements, private delivery from R2 with signed links, licence acceptance and certificate | Phase II builds; Labs supplies catalogue rows and pages | P1, CE1, CE5, CE6, CE10, CE12 | 9 to 14 | A test-mode purchase grants an entitlement and delivers a file |
| **P3** | **Product 1: premium components**, one composed collection from the ten free components (for example an agent operations console), with 12 months of updates | Labs | counsel's commercial licence | 6 to 8 | Package, docs, licence, support policy ready |
| **P4** | **Product 2: a website template** built from the Fenholm site engine and packaging script | Labs | template licence; service-conflict rule | 3 to 5 | Same |
| **P4** | **Payment activation** for the first product: founder sets the price on the private desk, approves `act.stripe_live`, support and refund policy named (CE23) | Founder | P3 and counsel | not engineering | First live sale possible |
| **P5** | **Product 3: brand system template** (mark-free, from the kit system) and kit production editions | Labs | kit licence, font licence files | 3 to 6 | Same |
| **P5** | **All-access pass**: one-time purchase with a year of releases, once two products exist; the bridge to Labs Pro | Labs, Phase II | two products sold | 1 to 2 beyond the products | Pass sold on the ordinary purchase path |
| **P6** | **Labs Pro subscription** and team seats in Phase II phase 3 (Stripe subscriptions, renewals, dunning, cancellation as easy as joining) | Phase II, Labs | one-time sales have worked; a held release cadence | 3 to 5 plus 1 | Subscription in test mode, then live by founder approval |
| **P6** | **Product 5: software starter kits**, written fresh (never extracted from the portal, workspace or CRM), with a named maintainer and a security review per release | Labs | P6 cadence; maintainer | 4 to 8 per starter | First starter released |
| **Later** | Academy and the Intelligence subscription (Phase II phase 4); new free collections (C1 onward); Marketplace storefront for several products | Phase II, Labs | founder rulings (D9; AI spend) | estimated when scoped | |

**AGNTEI Digital Products department** (doc 34) runs beside this list in draft-only mode:
market research, creative production drafts, independent QA, catalogue and page drafts,
support drafts and analytics definitions. It never publishes, sends, spends or prices (doc 30).
Its first useful job is independent QA of Product 1, inside the existing authority limits.

## 3. The critical path to a first sale

Counsel's licence text and the tax decision take longest and cost no engineering time, so they
start now (P2). In parallel: LS0 and LS1, then the first-sale slice (9 to 14) and Product 1
(6 to 8) run side by side. The first live sale then needs only the founder's price, payment
activation and support policy (P4). Doc 21's gates G1 and G2 (free collections public and
maintained for a period, and measured signals) also apply; whether "commercialise existing IP
first" shortens those periods is the founder's choice (doc 21 §7 item 6).

## 4. Founder decisions, by when they are needed

| Needed | Decision | Where |
|---|---|---|
| Now | Make the repository private (after the app check) | doc 33 |
| Now | Engage counsel with the brief | `COUNSEL-BRIEF.md` |
| Now | Tax and merchant of record (CE12) | docs 25, 28 |
| Now | Which product is first (CE22; proposed: premium components) | docs 27 §6, 31 §1.2 |
| Now | Approve the Digital Products department and name its human owner (CE27, CE28) | doc 34 |
| Before P3 | The narrow registration gate (CE1); passwordless as an option (CE5); transactional email for customers (CE6); R2 bucket (CE10); Turnstile (CE11) | docs 26, 31 §10 |
| Before P3 | Studio or "Ascervon Creative" for kits and templates (CE3) | doc 25 |
| Before P4 | Prices (private desk), payment activation, support and refund owner (CE23) | private file; doc 21 G5 to G7 |
| Before P6 | Labs Pro design and the pass bridge; whether doc 17's ban on accounts and saved compositions stands (Composer Pro) | docs 28, 17 |
| Any time | G1 and G2 periods; selling the Phase II signature pieces (D11) | docs 21, 31 |
