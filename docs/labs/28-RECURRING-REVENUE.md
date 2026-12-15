# 28 · Recurring revenue and licensing models (proposed)

Status: **evaluation for founder review**, written 15 Dec 2026 for the founder's commercial
directive F-17D (§06) and the founder's follow-up the same day (Labs Pro entitlement design,
licence scopes aligned with the counsel brief). It evaluates ten recurring and licensing models. It approves none,
switches nothing on and publishes nothing. No payment provider, subscription, account or
email flow is configured.

**Pricing: proposed privately to the founder; not approved.** Ascervon price points, ranges,
gross margins, per-customer cost models and revenue figures are deliberately not in this
public repository. They are in a private proposal held outside it. What is here: the
structure of each model, its entitlements, the cost drivers by name, and vendor list prices
published by the vendors themselves.

Licence scopes follow §2.1 below and [`COUNSEL-BRIEF.md`](COUNSEL-BRIEF.md) (proposal D-6, question C7). Builds on
[doc 21](21-COMMERCIAL.md) (§3.9 already evaluates memberships; its gates G1 to G8
in §5 still apply to everything here), [doc 06](06-OPERATING-COSTS.md) (hosting costs),
[doc 18](18-LICENSING.md) (licences) and [doc 27](27-FREE-AND-PREMIUM.md) (what is free and
what is premium, by type). Shared platform, entitlements and billing: [doc 25](25-COMMERCIAL-ECOSYSTEM.md) §7 and §9;
accounts and email: [doc 26](26-ACCOUNTS-AND-EMAIL.md); sequencing:
[doc 31](31-IMPLEMENTATION-PLAN.md).

## 1. Three ways to charge, kept distinct

| Model | What the buyer gets | When it is honest | Example in this document |
|---|---|---|---|
| **One-time purchase** | A digital item and a perpetual licence to use it. Updates for a stated period may be included | Always, if the item is complete and its scope is stated before purchase | A premium collection or template |
| **Licence** | A grant of rights of a stated scope (one person, a team, an agency's client work, an enterprise). Usually sold once; sometimes renewed for a term | When the scope is plain and the price follows the scope, not a guess at what each visitor would pay | Commercial resource licensing (3.5), enterprise licensing (3.8) |
| **Recurring subscription** | Access to something that keeps being produced or kept running: new releases, updates, support, server-backed capability | **Only when there is continuing value**: work Ascervon keeps doing, or a service Ascervon keeps running, for as long as the buyer pays | Labs Pro (3.1), continuous updates (3.9) |

The test for recurrence: *if the buyer stopped paying, what would Ascervon stop doing for
them?* If the answer is "nothing", the model is a one-time purchase dressed as a
subscription, and it is not proposed. Code a developer copies into a codebase is used
forever without Ascervon doing anything more, so copied code alone never justifies a
subscription; updates, new releases, support and running services can.

Two rules apply to every recurring model below:

1. **What was received stays licensed.** Anything a subscriber downloaded while subscribed
   stays usable under its licence after cancellation; only new releases, updates, support
   and running services stop. (Doc 21 §3.9 asks for "a stated policy for what members keep
   after cancelling"; this is the proposed policy.)
2. **Cancelling is as easy as joining** (doc 21 §1 rule 5). The renewal date and the renewal
   amount are shown before purchase and in a reminder before renewal.

## 2. Entitlements across tiers (structure only)

A single matrix, so that each model in section 3 is a column or a row of it rather than a
separate product. The first two columns are the access tiers of doc 25 §8 under the
founder's decision E13 (`DECISIONS.md`), as doc 26 §2 applies them. "Premium items" are the products of doc 27 types 2, 3, 4, 5, 6, 7, 8, 9,
10, 11 and 12 once any exist.

| Entitlement | Public (no account) | Registered (free, verified email) | One-time purchase | Labs Pro (individual) | Team | Agency | Enterprise |
|---|---|---|---|---|---|---|---|
| Public resources: pages, demos, documentation, source on the page, registry installs, browser exports, Composer | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Registered-tier items: packaged kit and site downloads, editable documents, complete reports, saved library (doc 26 §2) | No | Yes | Yes | Yes | Yes | Yes | Yes |
| Premium item source | No | No | The items bought | All premium items, while subscribed | All, for each seat | All, for each seat | The agreed catalogue |
| Licence scope | MIT, MIT-0, CC BY, kit or template licence (doc 18) | The same free licences | The scope bought: personal, commercial, team or agency (section 2.1) | Individual commercial licence | Commercial licence per seat | Commercial licence covering client projects and handover to the client | Negotiated agreement |
| Kept after cancelling | n/a | n/a (nothing to cancel) | Everything (perpetual) | Everything downloaded while subscribed | Same | Same | As agreed |
| Updates | Public releases | Public releases; optional update notices | For a stated period, then optional renewal (3.9) | While subscribed | While subscribed | While subscribed | As agreed |
| Private registry token (once built; library downloads first, doc 31 CE24) | No | No | Per buyer | Per subscriber | Per seat | Per seat | Per seat, with revocation |
| Support | Public issues, best effort (doc 21 §3.1) | Same | Installation and defects, for the update period | Installation and defects | Shared team queue | Shared queue, with client-handover questions | Response targets written into the agreement |
| Seat management, invoices, purchase orders | No | No | No | No | Yes | Yes | Yes |
| Single sign-on, security questionnaire, custom terms | No | No | No | No | No | No | Yes |
| Server-backed tool capabilities (3.4), if ever built | No | No | No | Yes | Yes | Yes | Yes |
| Route to a service | One contextual line | Same, also in the library (doc 25 §12) | Same | Same | Same | Same | A named contact in Consulting |

What is never an entitlement: access to anything public, early access to resources that
will be free, removal of limits on free resources (there are none), and publicity counts or
badges. A registered-tier item never becomes paid (doc 25 §7 rule 5). Registration is free
and is not consent to promotional email (founder decision E13; doc 26 §6).

### 2.1 Licence scopes for paid items (for counsel)

The founder asked for personal, commercial, team, agency and enterprise scopes. They are
proposed here as the *structure* counsel is asked to draft under `COUNSEL-BRIEF.md`
decision D-6 (per seat or per project; unlimited end products; no redistribution as a
library, kit or template). No term below is a legal conclusion, and no enforceability is
claimed.

| Scope | Who | Proposed use | Open questions for counsel |
|---|---|---|---|
| **Personal** | One named person | Their own projects, including their own business; not work delivered to clients | Whether a separate personal scope is worth its complexity, given that every free licence already allows commercial use; consumer-law duties when sold to individuals (C8) |
| **Commercial** | One named person | As personal, plus client work and products for sale (end products) | Definition of "end product" (C7) |
| **Team** | A set number of named seats in one organisation | As commercial, for each seat | Seat counting for copied source; reassignment of seats |
| **Agency** | Seats in a studio or agency | As commercial, plus handing the source to each client inside the client's project | Whether a client that is itself an agency may reuse it (doc 18 §8); no white-label template resale (SERVICE-ARCHITECTURE §10 rule 2) |
| **Enterprise** | An organisation, by agreement | Negotiated: seat count or organisation-wide, security review, response targets | Indemnity and warranty requests; procurement terms |

Kits and templates sold in production editions use the template variant of the asset
licence (brief D-1 and D-2), in the same scopes. Fonts bundled in a sold kit raise C11.
Notes for the brief's owner: D-6 in the brief does not yet name these five scopes, so they
reach counsel only once D-6 is updated to point here; and question C2 still says the founder
has ruled out forced registration for free resources, which founder decision E13 has since
changed for registered-tier downloads. The *personal* scope is narrower than doc 18 §5
option A (which allows client products); whether to offer it at all is in the table above.

## 3. The ten models

Each model has the same headings. "Cost drivers" names what grows with customers;
published vendor prices for each driver are in section 4.

### 3.1 Labs Pro membership

- **What:** one recurring plan covering every premium item, their updates, new premium
  releases, installation support and, if it ever exists, Composer Pro (3.3).
- **Continuing value:** new premium releases on a held cadence, updates to every premium item,
  support, and the running services Ascervon keeps operating (saved libraries, Composer Pro).
  It exists only while Ascervon keeps producing premium work. It never gates anything public
  or registered (section 2).
- **Model:** recurring subscription, yearly first (fewer charges, simpler support), monthly
  later if asked for, with the after-cancellation rule in section 1.
- **Cost drivers:** content production (the dominant one: a subscription is a promise of
  future work), support time, payment processing including recurring-billing and tax
  fees, private registry requests and storage (small, doc 06), receipts and renewal
  reminders on the transactional stream (doc 26 §7).
- **Support:** a written support policy (scope, channel, response expectations), a refund
  policy for the first period, a named person, a help desk.
- **Risks:** if releases slow, members pay for nothing new and the plan becomes the thing doc
  21 §3.9 warns about. The sampled component libraries mostly sell one-time "lifetime"
  access (section 5), which sets buyer expectations. Subscription billing, dunning and
  sales tax on digital subscriptions across jurisdictions add work (doc 31 step LS5).
- **Verdict: later, with a fast honest bridge.** The subscription waits until at least two
  premium products exist and a release cadence is funded (doc 21 §3.9). Before subscription
  billing exists, the same value can be sold once as an **all-access pass with a year of
  releases and updates** on the purchase path (doc 31 step LS3); renewing it is Labs Pro
  (doc 27 §6).

**Labs Pro entitlement design (structure; prices are private).**

| Area | Entitlement | Rule that keeps it honest |
|---|---|---|
| Premium catalogue | Every premium item (collections, templates, production kit editions, documents, motion and material libraries, starters if any), current and released during membership | Listed on one public page with each item's release date |
| New releases | Every premium release during membership, on the day it is released to buyers | "Early access" applies only to premium items, never to free ones (doc 21 §3.9) |
| Updates | Updates to every premium item while subscribed | Release notes show what each period delivered |
| Licence | Commercial scope (section 2.1) for one named person; Team and Agency variants per seat (3.6, 3.7) | Licence text shown and accepted before payment (doc 31 step LS3) |
| After cancelling | Everything downloaded while subscribed stays licensed, at the version received | Section 1, rule 1 |
| Delivery | Private registry token and library downloads (doc 25 §7, doc 26 §5) | Checked on the server at each access (doc 25 §7 rule 1) |
| Composer Pro | Included, if the founder approves it (3.3) | Composer itself stays free and complete |
| Server-backed tool capabilities | Included, if built (3.4) | Browser features are never gated |
| Support | Installation and defects, through the help desk | Integration work is the service conversion, not support |
| Service route | The same one-line route to Consulting or Studio | No sales sequence starts from membership (doc 25 §12 rule 4) |
| Never included | Gating public or registered resources; usage caps on free tools; promotional email without separate consent (E13) | Section 2, "never an entitlement" |

Commitments to set before launch (the founder's, privately): the release cadence the
membership promises, the support response expectation, the refund window, and what happens
to pricing for existing members when list prices change.

### 3.2 Premium component subscriptions

- **What:** a subscription for components only, separate from Labs Pro.
- **Continuing value:** weak on its own. Components are copied into the buyer's codebase and
  keep working without Ascervon. New components and updates are the only recurring value,
  and Labs Pro already carries them.
- **Model:** would be a recurring subscription; better expressed as one-time collections plus
  continuous updates (3.9).
- **Entitlements:** a subset of Labs Pro.
- **Cost drivers:** as 3.1.
- **Support:** as 3.1.
- **Risks:** a second subscription beside Labs Pro fragments the offer; buyers in this market
  expect lifetime access (section 5); free open-source alternatives for motion are now
  broad (GSAP became free in 2025, section 5).
- **Verdict: not recommended** as a separate product. Fold into Labs Pro if Labs Pro ever
  exists; until then, sell collections once with an update period.

### 3.3 Composer Pro

- **What:** a paid Composer tier: more section types, multi-section pages, saved projects,
  premium parts.
- **Continuing value:** saved projects and synced libraries would be a running service; new
  section types would be new work. Both are real recurring value.
- **Model:** would be a recurring subscription.
- **Entitlements:** saved compositions across devices, more section types, premium parts
  labelled as premium in the parts list (doc 18 §10.4).
- **Cost drivers:** accounts and stored compositions (database rows and object storage),
  Worker requests, support, and continued engineering on a beta.
- **Support:** product support for an editor, which is heavier than support for copied code.
- **Risks:** doc 17 rules out accounts and server-side storage of compositions
  **permanently**; client-side feature gates in a browser tool are unenforceable (doc 21
  §3.7); Composer is an experimental beta whose independent review is not on record (doc 24
  summary). Charging for it now would sell an experiment.
- **Verdict: later, conditional.** Composer Pro is real continuing value (a running service
  plus new section types), so it is a legitimate part of Labs Pro, not a standalone
  subscription. Conditions: the founder reverses doc 17's permanent exclusion of accounts
  and stored compositions; Composer passes its independent review; measured use (D6) shows
  people return to it; counsel answers `COUNSEL-BRIEF.md` C5 and C6. Composer itself, with
  its export, stays free and complete; Pro adds saved work, more section types and labelled
  premium parts (doc 21 §3.7's honest variant).

### 3.4 Advanced creative tools

- **What:** paid capabilities on top of the free browser tools.
- **Continuing value:** only where Ascervon runs something: server-side batch rendering, video
  export beyond what the browser can do, saved libraries synced across devices, team
  palettes. Browser-only features are never gated (doc 27 §2 row 14).
- **Model:** recurring subscription, because the cost of running the capability recurs.
  Usage-based limits are acceptable here only because each use has a real server cost, and
  the limit is stated before purchase.
- **Entitlements:** the server-backed line of section 2.
- **Cost drivers:** Worker CPU time and requests, object storage, video storage and delivery
  if any video is hosted, support.
- **Support:** tool support; incident handling for a running service; a status page.
- **Risks:** every server-side feature needs a cost line in doc 06 before it is built (doc 06
  §6 rule 4) and changes Labs from static to running infrastructure; abuse and unbounded work
  need limits (doc 05 §5.4).
- **Verdict: later.** Only after the free tools are public and measured use shows which
  server capability people would actually need. When built, it is delivered inside Labs Pro
  (section 2 and 3.1; doc 27 §5), not as a separate subscription.

### 3.5 Commercial resource licensing

- **What:** paid licences for premium items, sold in the scopes of section 2.1 (personal,
  commercial, team, agency, enterprise). Free resources keep their free licences; nothing free is relicensed.
- **Continuing value:** none needed; this is a one-time grant.
- **Model:** licence, sold once, perpetual for the version received, with updates for a stated
  period (3.9).
- **Entitlements:** the One-time column of section 2, with the scope chosen.
- **Cost drivers:** payment processing and tax handling per sale, delivery (registry token,
  storage, receipts), support during the update period, counsel's drafting (one-off).
- **Support:** installation and defects; licence questions (what counts as an end product,
  doc 18 §5 open questions).
- **Risks:** source-distributed code is easy to share without paying, and enforcement is
  legal rather than technical (doc 21 §3.2); licence scope must be simple enough that buyers
  choose correctly without contacting anyone.
- **Verdict: recommend, first.** It is how doc 21 §6 stage 2 would be sold. Needs G3 (counsel
  drafts), G5 (payments and tax) and G6 (support policy).

### 3.6 Team memberships

- **What:** Labs Pro for several people under one bill, with seat management.
- **Continuing value:** as 3.1, per seat.
- **Model:** recurring subscription per seat; for one-time items the equivalent is a team
  licence under 3.5.
- **Entitlements:** the Team column of section 2.
- **Cost drivers:** as 3.1, plus seat administration, invoices and purchase orders.
- **Support:** a shared queue; billing questions (seat changes, invoices).
- **Risks:** seat counting for copied code is hard to verify; the account platform must support
  organisations, which the Phase II design gives every buyer (doc 25 §6 and §7).
- **Verdict: later**, with Labs Pro. The team *licence* for one-time items comes with 3.5.

### 3.7 Agency memberships

- **What:** a plan for studios that build for clients: use across client projects and the
  right to hand source over to each client.
- **Continuing value:** as 3.1, plus licence breadth that matters to agencies.
- **Model:** recurring subscription per seat, or an agency-scope licence under 3.5 for
  one-time items.
- **Entitlements:** the Agency column of section 2.
- **Cost drivers:** as 3.6, plus licence questions about client handover.
- **Support:** questions about what an end product is when the client is itself an agency
  (doc 18 §8 open question).
- **Risks:** agencies compete with Ascervon's own Studio services; templates must never be
  presented as white-label work (SERVICE-ARCHITECTURE §10 rule 2). An agency plan is also a
  natural introduction to a partnership conversation with Studio, which is the founder's call.
- **Verdict: later.** The agency-scope licence for one-time items is worth drafting with 3.5;
  the recurring plan waits for Labs Pro.

### 3.8 Enterprise licensing

- **What:** a negotiated agreement for a large organisation: a catalogue, a seat count or
  site licence, custom terms, security review, single sign-on, invoicing.
- **Continuing value:** updates, support with stated response times, and the agreement
  itself (renewed for a term).
- **Model:** licence for a term, renewed; sold by people, not self-serve.
- **Entitlements:** the Enterprise column of section 2.
- **Cost drivers:** sales and counsel time per agreement (procurement, security
  questionnaires, indemnity questions), single sign-on in the account platform, support at
  agreed response times.
- **Support:** a named contact; written response targets.
- **Risks:** time per deal is high and unpredictable; indemnity and warranty requests on code
  are counsel matters (doc 18 makes no enforceability claim).
- **Verdict: later, on request only.** Route enterprise interest to Consulting as a
  conversation rather than building an enterprise tier.

### 3.9 Continuous resource updates

- **What:** updates to a premium item after its included update period, sold as an optional
  renewal. Not renewing keeps the last version received, under the same licence.
- **Continuing value:** maintenance is ongoing work: framework and browser changes, security
  fixes in starters, accessibility fixes, new variants. This is the clearest honest
  recurrence in the list.
- **Model:** one-time purchase with an included update period, then an optional recurring
  renewal for updates (and support, if bundled).
- **Entitlements:** the "Updates" row of section 2.
- **Cost drivers:** maintenance engineering per item per release, verification runs (doc 15's
  three-engine harness), release notes, support.
- **Support:** defects in the current version for renewing buyers.
- **Risks:** a renewal for an item that has not changed is charging for nothing; the release
  notes must show what each update period delivered.
- **Verdict: recommend**, attached to 3.5 from the first premium product.

### 3.10 Premium professional education

- **What:** live workshops, cohort courses or team training on the methods behind Labs (for
  example accessible motion, optical effects with honest fallbacks, agent interfaces).
- **Continuing value:** a course is usually one-time; recurrence fits only team training
  agreements or a library that keeps growing.
- **Model:** one-time per course or cohort; team training as a Consulting engagement.
- **Entitlements:** course materials, recordings if any, exercises; the free tutorials stay
  free.
- **Cost drivers:** content production (the largest of any model), video storage and
  delivery, live teaching time, support for learners.
- **Support:** learner questions; access problems.
- **Risks:** D9 defers the Academy and doc 21 §1 rule 7 currently rules out paid education;
  free tutorials must not shrink to make a course look better; a crowded market (section 5).
- **Verdict: later.** Requires a founder decision on D9 first. If taken, start with team
  training through Consulting, which needs no platform.

## 4. Cost drivers and published list prices

Prices are those published by each vendor, for orientation. They are not Ascervon costs or
prices, and no vendor here has been chosen. "Seen 15 Dec" means the figure appeared on 15
Dec 2026 in web search results quoting the vendor's own page; the page itself could not be
opened from this session (network policy), so each is to be re-read before any decision.
Where results disagreed, that is stated.

Rates that vendors publish as a share of the amount are written as an amount per $100,
because house style keeps the symbol for a share of a hundred out of Labs documents.

| Driver | Vendor and item | Published list price | Status | Source |
|---|---|---|---|---|
| Hosting, requests and CPU | Cloudflare Workers Paid (already held) | See doc 06 §7.3: $5 a month minimum; 10 million requests and 30 million CPU ms included | Read 14 Dec 2026 (doc 06) | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Storage of downloads | Cloudflare R2, Standard | Storage $0.015 per GB-month with 10 GB-month free; Class A operations $4.50 per million (1 million free); Class B $0.36 per million (10 million free); "no charges for egress" | Seen 15 Dec. Doc 06 §1 read $0.0185 per GB-month on 13 Dec 2026; the two disagree and need a direct re-read | [R2 pricing](https://developers.cloudflare.com/r2/pricing/) |
| Video for courses or demos | Cloudflare Stream | $5 per 1,000 minutes stored; $1 per 1,000 minutes delivered | Seen 15 Dec | [Stream pricing](https://developers.cloudflare.com/stream/pricing/) |
| Card payments | Stripe, US domestic cards | $2.90 per $100 plus $0.30 per successful charge; international cards add $1.50 per $100; currency conversion adds $1 per $100 | Seen 15 Dec | [stripe.com/pricing](https://stripe.com/pricing) |
| Recurring billing | Stripe Billing | $0.70 per $100 of billing volume (pay as you go) | Seen 15 Dec, on regional Stripe pages | [stripe.com/pricing](https://stripe.com/pricing) |
| Sales tax calculation | Stripe Tax | $0.50 per $100 of transaction volume where registered to collect | Seen 15 Dec | [Stripe Tax pricing](https://support.stripe.com/questions/understanding-stripe-tax-pricing) |
| Merchant of record (tax collected and remitted by the provider) | Stripe Managed Payments | $3.50 per $100, charged on top of standard processing | Seen 15 Dec | [Managed Payments pricing](https://stripe.com/managed-payments/pricing) |
| Merchant of record | Paddle | $5 per $100 plus $0.50 per checkout transaction; separate terms reported for transactions under $10 | Seen 15 Dec; the small-transaction terms differ between Paddle's own pages | [paddle.com/pricing](https://www.paddle.com/pricing) |
| Transactional email (receipts, renewal reminders) | Postmark Basic | $15 a month for 10,000 emails; $1.80 per additional 1,000 | Seen 15 Dec | [postmarkapp.com/pricing](https://postmarkapp.com/pricing) |
| Transactional email | Resend | Free: 3,000 a month (100 a day); Pro: $20 a month for 50,000; $0.90 per additional 1,000 | Seen 15 Dec; higher tiers disagreed between sources | [resend.com/pricing](https://resend.com/pricing) |
| Support desk | Help Scout | Free plan for 5 users; Standard $25 per user a month billed yearly, $30 billed monthly | Seen 15 Dec | [helpscout.com/pricing](https://www.helpscout.com/pricing/) |
| Support time | Ascervon people | Not a vendor price; the private proposal models it | n/a | n/a |
| Content production and maintenance | Ascervon people | Not a vendor price; the largest driver for every recurring model | n/a | n/a |
| Counsel | Licence drafting (G3) | Professional fees, outside this plan (doc 06 §4) | n/a | n/a |

What the drivers say about structure (no Ascervon figures needed):

- **Hosting is not the constraint.** Private registry requests and downloads are a rounding
  error at list price (doc 06 §7). Running services (3.3, 3.4) change that and need doc 06
  cost lines first.
- **Payment fees fall hardest on small monthly charges**, because each charge carries a fixed
  amount. Yearly billing reduces the number of charges.
- **Merchant of record versus direct processing** trades a higher fee for not registering,
  collecting and filing sales tax and VAT yourself. That is G5 in doc 21, for the founder
  and an accountant.
- **People time dominates**: support per buyer and production per release decide whether any
  model in section 3 works.

## 5. Published competitor models (for orientation)

Extends doc 21 §4. These are other companies' published prices, not proposals for Ascervon.

| Company | Product | Model | Published list price | Status | Source |
|---|---|---|---|---|---|
| Aceternity UI | All-Access (Pro) | One-time; 1-year or lifetime; team up to 10 | $169 (1-Year), $199 (Lifetime), $1,590 (Team) | Seen 15 Dec on its brand-facts page; matches doc 21 (13 Dec) | [ui.aceternity.com/brand-facts](https://ui.aceternity.com/brand-facts) |
| Magic UI | Pro | One-time, lifetime; Personal, Teams (10 developers), Enterprise | $199 in doc 21 (13 Dec); the 15 Dec results showed discounts but no list price | Not re-verified | [pro.magicui.design/pricing](https://pro.magicui.design/pricing) |
| Tailwind Plus | UI blocks and templates | One-time | Personal $299, Teams $979 in results; secondary sources report it stopped taking new customers in September 2026 | Seen 15 Dec in results only, not on the vendor page; not re-verified; doc 21 did not quote it | [tailwindcss.com/plus](https://tailwindcss.com/plus) |
| Untitled UI | React PRO | One-time | Business $2,499; Enterprise $8,999 (single-seat price not shown in results) | Seen 15 Dec; user limits disagree between snapshots | [untitledui.com/pricing](https://www.untitledui.com/pricing) |
| Motion+ | Premium motion examples and components | One-time, lifetime updates; Business package for more than one person | Price not shown in results; a user-reported figure from April 2025 is not cited | Not verified | [motion.dev/plus](https://motion.dev/plus) |
| GSAP | Animation library, including the former members-only plugins | Free since 30 April 2025, under a "no charge" standard licence that excludes visual no-code animation tools competing with Webflow | Free | Seen 15 Dec | [webflow.com/blog/gsap-becomes-free](https://webflow.com/blog/gsap-becomes-free) |
| MUI X | Pro and Premium data components | Recurring, per developer per year; moved to application-based licensing in April 2026 | Pro $180; Premium $588 or $599 (results disagree) | Seen 15 Dec in results only; not re-verified | [mui.com/pricing](https://mui.com/pricing/) |
| Unicorn Studio | Legend plan (WebGL effects editor) | Subscription | $168 a year or $20 billed monthly | Seen 15 Dec; matches doc 21 | [unicorn.studio/pricing](https://www.unicorn.studio/pricing) |
| Spline | 3D design tool | Subscription per seat | Hobby $15, Pro $30, Max $70 a month in trackers; code export from Pro | Matches doc 21 (13 Dec); not re-verified, results disagree on plan names | [spline.design/pricing](https://spline.design/pricing) |
| Envato Elements | Stock assets, templates, fonts | Subscription; licence for items used while subscribed stays valid after cancelling | Yearly plan reported at $16.50 a month; monthly price disagrees between sources | Seen 15 Dec (yearly only) | [elements.envato.com/pricing](https://elements.envato.com/pricing) |
| Frontend Masters | Developer courses | Subscription | $39 a month or $390 a year individual; teams $245 per seat a year | Seen 15 Dec | [frontendmasters.com/join](https://frontendmasters.com/join/) |

Observations (from this sample only, not findings about the market):

- Component and template sellers in the sample mostly sell **one-time access**, often
  "lifetime", with a team tier. Subscriptions appear where something keeps running (editors,
  3D tools) or keeps growing on a schedule (asset libraries, course libraries).
- MUI X is the exception among component sellers: per-developer yearly licences for
  data-heavy components with ongoing maintenance. That is the shape 3.9 proposes, attached to
  one-time items instead of replacing them.
- Envato's "what you used stays licensed" policy is the same rule section 1 proposes.
- A free, full-featured GSAP lowers what anyone will pay for motion code alone; premium
  motion (doc 27 row 4) has to sell design, still states and measured cost, not tweening.

## 6. Verdicts at a glance

| # | Model | Kind | Verdict | Condition |
|---|---|---|---|---|
| 3.1 | Labs Pro membership | Subscription | **Later**, with an all-access pass as the bridge | Two or more premium products; cadence funded; doc 31 step LS5 |
| 3.2 | Premium component subscriptions | Subscription | **Not recommended** | Fold into Labs Pro |
| 3.3 | Composer Pro | Part of Labs Pro | **Later, conditional** | Doc 17 ruling reversed; review passed; measured return use; C5, C6 |
| 3.4 | Advanced creative tools | Inside Labs Pro (running cost) | **Later** | Free tools public and measured; doc 06 cost line first |
| 3.5 | Commercial resource licensing | Licence, one-time | **Recommend, first** | G3, G5, G6 (doc 21 §5) |
| 3.6 | Team memberships | Subscription per seat | **Later** (team licence comes with 3.5) | With Labs Pro; organisations and seats in doc 25 §6 and §7 |
| 3.7 | Agency memberships | Subscription per seat | **Later** (agency licence comes with 3.5) | With Labs Pro; counsel on client handover |
| 3.8 | Enterprise licensing | Licence for a term | **Later, on request** | Through Consulting; counsel |
| 3.9 | Continuous resource updates | One-time plus optional renewal | **Recommend** | With the first premium product |
| 3.10 | Premium professional education | One-time per course; team training | **Later** | Founder decision on D9 |

Sequence: 3.5 and 3.9 together (doc 21 §6 stage 2), then 3.6 and 3.7 as licence scopes,
then 3.1 with team and agency seats once its conditions hold. 3.4, 3.8 and 3.10 on evidence
or request. 3.3 inside Labs Pro if its conditions are met. 3.2 not pursued.

## 7. Open founder decisions

1. Approve the after-cancellation rule and the renewal-reminder rule in section 1.
2. Approve 3.5 with 3.9 as the first commercial structure (subject to doc 21 §5), and the
   five licence scopes in section 2.1 as the brief to counsel.
3. Approve the Labs Pro entitlement design (3.1) and the all-access pass as its bridge.
4. Merchant of record or direct processing (G5), with an accountant.
5. Whether to reopen D9 for education (3.10) and doc 17's ruling for Composer (3.3).
6. Pricing, tier entitlements as priced, operating costs per customer and margins: proposed
   privately to the founder; not approved.
