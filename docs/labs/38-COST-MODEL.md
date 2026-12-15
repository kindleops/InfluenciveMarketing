# 38 · Cost model: incremental cash, existing subscriptions, AI inference and opportunity hours

Status: **estimate**, written 15 Dec 2026 for founder directive F-18D §2 ("Recalculate the
economics"). It replaces the cost framing of docs 21 and 28 and of the private pricing
proposal, which priced every hour of people time at one loaded hourly figure and added it into
the cost of each sale and each product. The founder's view is that this misrepresents an
AI-assisted operating model; this document keeps five things apart instead.

This is a public repository. The document holds **no Ascervon prices, margins, commercial
terms or revenue figures**, and it is **not a forecast**: there is no Labs traffic, registration
or sales data yet, so every visitor tier and every ratio below is an illustrative scenario.
Revenue appears only in a private file, as "if N customers bought at test price P" rows.

Every table between the generated-block markers is produced by
[`scripts/labs-cost-model.mjs`](../../scripts/labs-cost-model.mjs) from
[`cost-model.inputs.json`](cost-model.inputs.json). Change an input there, then run
`node scripts/labs-cost-model.mjs --write`; `--check` fails when this document and the model
disagree, so the tables cannot drift. Text outside the tables quotes a few of their figures as
they stood on 15 Dec.

## 1. Five ledgers, each cost counted once

| Ledger | What it counts | How it appears here |
|---|---|---|
| **1. Incremental cash** | New money that leaves the bank because Labs exists and sells | Dollars a month, by visitor tier and scenario (section 6) |
| **2. Existing subscriptions and shared infrastructure** | What is already paid for, or planned for the whole platform | Listed with evidence (section 4); counted in ledger 1 only where Labs pushes usage past an allowance |
| **3. AI inference** | Tokens for production, documentation, QA, maintenance, support drafting and any customer-facing AI | Cash only when it is metered beyond the existing Claude plan. Metered AI is counted once, inside ledger 1 (support drafting is a column of the cash table); section 8 shows it again for reference, never as a second charge |
| **4. Opportunity cost** | Founder and human time: direction, review, approval | **Hours only.** Never converted to money in this document and never added to cash (section 9) |
| **5. Transaction fees** | Card processing, tax calculation or merchant of record | Rates only (section 10); amounts depend on prices, so they are in the private file |

What the model says, in short (figures from the tables, medium scenario, as of 15 Dec):

1. **At zero sales Labs costs about $0 a month in cash**, provided internal AI work stays inside
   the existing Claude plan and the platform database exists for the rest of Ascervon anyway.
   With every product's maintenance metered at API list prices instead, it is about $28 a month
   in the medium scenario and about $139 in the high one (section 11).
2. **Hosting stays small.** With the infrastructure patches applied (doc 16), Worker requests,
   CPU and logs cost about $27 a month at 1,000,000 visitors, priced at the marginal rate as if
   the shared allowances were already used up. The biggest fixed line is **email**: priced the
   same way, Labs carries the whole $20 paid-plan step from its first message. If Labs had the
   free plan to itself, its 100-a-day limit would be reached at about 29,000 monthly visitors
   (section 7).
3. **The large cash items are optional, and each is a switch the founder holds:** a
   customer-facing AI feature (thousands of dollars a month at the top tier if left uncapped,
   though the platform's budget setting caps it), and moving internal agent work from the
   existing plan to metered API billing (hundreds to a few thousand dollars per product).
4. **Time, not cash, is the constraint.** Approving AI-drafted support replies takes about
   39 hours a month at 1,000,000 visitors in the medium scenario and about 510 hours in the
   high one. Human direction and review for the five first products is estimated at 95 to
   315 hours in total, against 480 to 820 hours under the earlier all-human estimates for four
   of them (the design-system package had none).
5. **Per sale, transaction fees are the largest cash cost**: the fixed card fee alone exceeds the
   delivery and AI support cash of a sale (sections 6 and 10).

## 2. Method

**Visitor tiers and scenarios.** Five tiers of monthly visitors (100 to 1,000,000), each under
low, medium and high ratios (section 3.3). Each ratio is an estimate with no Labs data behind it;
the low scenario is cheaper on every line, the high one dearer. Values are expected values, so
small tiers show fractions of a user or a ticket.

**Steady state.** Registered users are the stock after 12 months at the same traffic. Paying
customers a month are each month's new registrants times the share who ever buy (the flow
equals the cohort conversion once traffic is steady).

**Marginal rates (an upper bound).** The Cloudflare account and its included allowances are
shared with the founder's other businesses (`wrangler.jsonc` header), and their usage is not
recorded here. Every metered Cloudflare line is therefore priced at its marginal rate, as if the
allowances were already used by other traffic. **Email follows the same convention:** the free
plan is assumed to be used by the platform's own transactional mail, so any Labs email needs the
paid plan and its whole monthly fee is charged to Labs, with overage on Labs' volume above the
plan's included emails. The lower bound is $0 for each line until the thresholds in section 7.

**Page views and signed-in views.** Monthly page views already include the views of signed-in
users. A signed-in view adds CPU (a rendered private page) and database statements, but no
extra Worker requests.

**Downloads.** Doc 06 treated downloads as free static assets. This model deliberately routes
every registered-tier and premium download through the Worker and R2, because premium delivery
is entitlement-checked on the server (doc 37 §3). That adds a Worker request and an R2 read per
download, which is conservative.

**AI inference, two modes.** Internal work (production, documentation, QA, maintenance) is
done in agent sessions. If those run inside the existing Claude plan, they add **no cash** until
the plan's limits are reached; the repository does not record which plan is held or its limits,
so that is an input to confirm. Section 8 also prices the same work **metered at API list
prices**, read on 15 Dec 2026 on the vendor's page, so the founder can see the cash at stake if
the work outgrows the plan. Model tiers are assigned by role, not by model name.

**Opportunity hours.** Hours stay hours. The earlier hourly figure is used only in the private
file, to show the earlier model beside the new one.

**Not in the model** (each is cash, but one-off or not yet decided): counsel's fees for the
licences (`COUNSEL-BRIEF.md`); an accountant and tax registrations if Ascervon sells directly
(path A, section 10); any paid design or testing tool (none is assumed, doc 06 §4); marketing
sending (switched off, doc 26); server-backed features such as Composer Pro or saved tool
libraries, which each need their own cost line before they are built (doc 06 §6 rule 4).

**Run it:**

```bash
node scripts/labs-cost-model.mjs                    # print every table
node scripts/labs-cost-model.mjs --write            # regenerate the tables in this document
node scripts/labs-cost-model.mjs --check            # fail if this document is stale
node scripts/labs-cost-model.mjs --private <file>   # test-price sensitivity, stdout only
```

`--private` reads proposed test prices from a JSON file kept outside the repository and prints
contribution and break-even tables to the terminal. Nothing it prints belongs in this repository.

## 3. Inputs

### 3.1 Vendor list prices

Read on the date shown. Several vendor pages could not be opened from this session on 15 Dec
(the network policy refused the hosts); those figures come from docs 06 and 28 and are marked
**to confirm** on the vendor's page before any decision. The AI prices were read on the vendor's
page on 15 Dec.

<!-- cost-model:vendors:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Input | Value | Source | Read | Status |
|---|---|---|---|---|
| Cloudflare Workers: planMonthly | 5 (USD a month, account minimum) | [developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-14 (doc 06 §7.3) | already paid; shared with the founder's other businesses |
| Cloudflare Workers: requestsIncludedMillions | 10 (million requests a month, per account) | [developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm: the page was blocked from this session on 2026-12-15 |
| Cloudflare Workers: requestPerMillion | 0.3 (USD per additional million requests) | [developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Cloudflare Workers: cpuIncludedMillionMs | 30 (million CPU ms a month, per account) | [developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Cloudflare Workers: cpuPerMillionMs | 0.02 (USD per additional million CPU ms) | [developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Cloudflare Workers: staticAssets | 0 (USD; "free and unlimited") | [developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Cloudflare Workers: egress | 0 (USD; no data transfer charge) | [developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Cloudflare Workers: hyperdrive | 0 (USD; queries unlimited on Workers Paid) | [developers.cloudflare.com/hyperdrive/platform/pricing](https://developers.cloudflare.com/hyperdrive/platform/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Workers Logs: ingestIncludedGb | 50 (GB a billing cycle) | [developers.cloudflare.com/observability/pricing](https://developers.cloudflare.com/observability/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm; the page says it takes effect on 1 Dec 2026 |
| Workers Logs: ingestPerGb | 0.25 (USD per GB above that) | [developers.cloudflare.com/observability/pricing](https://developers.cloudflare.com/observability/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Workers Logs: storageIncludedGbMonth | 10 (GB-month a billing cycle) | [developers.cloudflare.com/observability/pricing](https://developers.cloudflare.com/observability/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Workers Logs: storagePerGbMonth | 0.1 (USD per GB-month above that) | [developers.cloudflare.com/observability/pricing](https://developers.cloudflare.com/observability/pricing/) | 2026-12-14 (doc 06 §7.3) | to re-confirm |
| Cloudflare R2: storagePerGbMonth | 0.0185 (USD per GB-month, Standard) | [developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing/) | 2026-12-13 (doc 06 §1, read on the page) | upper bound. The current list price is believed to be 0.015 (search results seen on 2026-12-15, doc 28 §4); to be re-read on the page |
| Cloudflare R2: storageFreeGbMonth | 10 (GB-month a month, per account) | [developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing/) | 2026-12-13 (doc 06 §1) | to re-confirm |
| Cloudflare R2: classAPerMillion | 4.5 (USD per million writes and lists) | [developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing/) | 2026-12-15, search results only (doc 28 §4) | to confirm on the page |
| Cloudflare R2: classAFreeMillions | 1 (million a month) | [developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing/) | 2026-12-15, search results only (doc 28 §4) | to confirm on the page |
| Cloudflare R2: classBPerMillion | 0.36 (USD per million reads) | [developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing/) | 2026-12-15, search results only (doc 28 §4) | to confirm on the page |
| Cloudflare R2: classBFreeMillions | 10 (million a month) | [developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing/) | 2026-12-15, search results only (doc 28 §4) | to confirm on the page |
| Cloudflare R2: egress | 0 (USD; "no charges for egress") | [developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing/) | 2026-12-13 (doc 06 §1) | to re-confirm |
| Resend: freeMonthly | 3000 (emails a month on the free plan) | [resend.com/pricing](https://resend.com/pricing) | 2026-12-15, search results only (doc 28 §4); also docs/phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md §4.3 | to confirm on the page |
| Resend: freeDaily | 100 (emails a day on the free plan) | [resend.com/pricing](https://resend.com/pricing) | 2026-12-15, search results only | to confirm on the page |
| Resend: proMonthly | 20 (USD a month for 50,000 emails) | [resend.com/pricing](https://resend.com/pricing) | 2026-12-15, search results only | to confirm on the page |
| Resend: proIncluded | 50000 (emails a month on Pro) | [resend.com/pricing](https://resend.com/pricing) | 2026-12-15, search results only | to confirm on the page |
| Resend: proPerThousandOver | 0.9 (USD per 1,000 above that) | [resend.com/pricing](https://resend.com/pricing) | 2026-12-15, search results only; higher tiers disagreed between sources | to confirm on the page |
| Payments: stripeCardRate | 0.029 (of the charge, US domestic card) | [stripe.com/pricing](https://stripe.com/pricing) | 2026-12-15, search results only (doc 28 §4) | to confirm on the page; blocked from this session |
| Payments: stripeCardFixed | 0.3 (USD per successful charge) | [stripe.com/pricing](https://stripe.com/pricing) | 2026-12-15, search results only | to confirm on the page |
| Payments: stripeInternationalRate | 0.015 (of the charge, added for international cards) | [stripe.com/pricing](https://stripe.com/pricing) | 2026-12-15, search results only | to confirm on the page |
| Payments: stripeConversionRate | 0.01 (of the charge, added when currency is converted) | [stripe.com/pricing](https://stripe.com/pricing) | 2026-12-15, search results only | to confirm on the page |
| Payments: stripeBillingRate | 0.007 (of recurring billing volume (pay as you go)) | [stripe.com/pricing](https://stripe.com/pricing) | 2026-12-15, search results only | to confirm on the page |
| Payments: stripeTaxRate | 0.005 (of transaction volume where registered to collect) | [support.stripe.com/questions/understanding-stripe-tax-pricing](https://support.stripe.com/questions/understanding-stripe-tax-pricing) | 2026-12-15, search results only | to confirm on the page |
| Payments: stripeManagedPaymentsRate | 0.035 (of the charge, on top of standard processing (Stripe as merchant of record)) | [stripe.com/managed-payments/pricing](https://stripe.com/managed-payments/pricing) | 2026-12-15, search results only | to confirm on the page |
| Payments: paddleRate | 0.05 (of the charge (Paddle as merchant of record)) | [www.paddle.com/pricing](https://www.paddle.com/pricing) | 2026-12-15, search results only | to confirm on the page; small-transaction terms differ between Paddle's own pages |
| Payments: paddleFixed | 0.5 (USD per checkout transaction) | [www.paddle.com/pricing](https://www.paddle.com/pricing) | 2026-12-15, search results only | to confirm on the page |
| Payments: internationalShare | 0.5 (share of buyers on international cards (estimate; no data)) | estimate carried from the earlier model | n/a | estimate |
| Postgres host: plannedComputeMonthly | 9.81 (USD a month, Micro compute at 0.01344 an hour, one new project in an existing Pro organisation) | docs/phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md §2 (vendor pages read 2026-12-12 and 13) | 2026-12-13 | planned for the whole platform; not provisioned |
| Postgres host: ipv4AddOnMonthly | 4 (USD a month, only if the free pooler path fails) | docs/phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md §2.4 | 2026-12-13 | conditional |
| Postgres host: includedDiskGb | not recorded (GB of disk included with the planned compute) | not recorded in the repository | n/a | input to confirm on the host's own page |
| Postgres host: connectionLimit | not recorded (direct connections allowed by the planned compute size) | not recorded in the repository | n/a | input to confirm; Hyperdrive pools connections in front of it |
| Anthropic API: three model tiers | see section 8 | [platform.claude.com/docs/en/about-claude/pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-12-15, read on the page from this session | published list prices, first-party API, USD per million tokens; prompts up to 100,000 tokens for the small tier |
<!-- cost-model:vendors:end -->

### 3.2 Usage figures

"Measured" figures come from docs 06 and 16 (local workerd and Chromium runs, 14 Dec); CPU is a
local profiler estimate, likely an upper bound, not billed CPU. Everything else is an estimate.

<!-- cost-model:usage:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Usage input | Value | Basis |
|---|---|---|
| workerRequestsPerView | 12 | measured planning figure with infrastructure patches 01 to 06, 09, 10 (doc 06 §7.2: 8.4 measured plus about 4 intent prefetches) |
| workerRequestsPerViewUnpatched | 68 | measured planning figure today, without the patches (doc 06 §7.2) |
| cpuMsPerRequest | 16 | local estimate, likely an upper bound (doc 06 §7.2: about 190 ms for 12 requests) |
| cpuMsPerRequestUnpatched | 20 | local estimate (doc 06 §7.2: about 1,370 ms for 68 requests) |
| extraCpuMsPerSignedInView | 30 | estimate: a rendered private page cost 21 to 42 ms locally (doc 16 §4.4 and round 1) |
| requestsPerPurchase | 6 | estimate: product page action, checkout redirect, webhook, success page, licence page, receipt link |
| logStorageShareOfIngest | 0.25 | doc 06 §7.4: 7-day retention averages a quarter of a month's ingestion |
| monthsOfRegistrations | 12 | registered users held after 12 months at the same traffic, with no account deletions (assumption for the stock of accounts) |
| emailsPerNewRegistered | 2 | verification and one welcome message on the transactional stream; marketing sending is off (doc 26) |
| emailsPerPurchase | 2 | receipt and licence or download notice |
| emailPeakDayFactor | 3 | estimate: the busiest day sends three times the daily average, so the 100-a-day free limit binds before the monthly one |
| dbRowsPerNewRegistered | 10 | estimate: user, organisation, membership, consent record, verification token, session, interests and saved items |
| dbRowsPerPurchase | 8 | estimate: order, line, payment event, webhook ledger row, entitlement, licence certificate, invoice, outbox event |
| dbRowsPerDownload | 1 | one download event |
| dbRowsPerSignedInView | 0.2 | estimate: session refresh and saved-item changes |
| dbBytesPerRow | 500 | estimate including indexes |
| r2VersionsKept | 3 | estimate: three released versions of each product file kept for buyers on older versions |
| r2ClassAPerMonth | 200 | estimate: uploads and lists for releases |
| earlierModelDeliveryPerOrder | 0.05 | the earlier model's flat delivery cost per order in USD (registry requests, storage, receipts); used only by --private to reproduce that model beside the new one |
| measuredDownloadBytes | fenholm-kit.zip 1,401,945 bytes; fenholm-site.zip 454,364 bytes | measured in `labs-static/` on 2026-12-15. Bytes cost nothing to serve (no egress charge); only stored GB is billed |
<!-- cost-model:usage:end -->

### 3.3 Scenario ratios

<!-- cost-model:scenarios:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Ratio (all estimates; no Labs data exists) | Low | Medium | High |
|---|---|---|---|
| Page views per visitor | 1.5 | 2.5 | 4 |
| Visitor to registered user (share of monthly visitors who register) | 0.005 | 0.015 | 0.03 |
| Registered user to paying customer (share of each month's registrants who ever buy) | 0.01 | 0.025 | 0.05 |
| Registered users signed in during a month (share of all registered) | 0.1 | 0.2 | 0.3 |
| Signed-in page views per active registered user | 3 | 5 | 10 |
| Database statements per signed-in view | 5 | 8 | 12 |
| Registered-tier downloads per new registered user | 1 | 2 | 4 |
| Downloads per purchase | 2 | 3 | 6 |
| Account emails per active registered user a month | 0.05 | 0.1 | 0.2 |
| Support tickets per purchase | 0.2 | 0.5 | 1 |
| Support tickets per 1,000 active registered users a month | 2 | 3 | 5 |
| Human approval minutes per ticket (AI-drafted) | 4 | 8 | 15 |
| Log volume per Worker invocation, KB | 0.5 | 1 | 1.5 |
| Customer-facing AI uses per active user a month (only if switched on) | 1 | 3 | 8 |
<!-- cost-model:scenarios:end -->

## 4. Existing subscriptions and shared infrastructure

From the repository only. Where it does not say which plan is paid, the row says so and the
plan is an input to confirm; no subscription is assumed that the repository does not show.

<!-- cost-model:existing:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Item | Evidence in the repository | Status | Monthly cost today | Incremental to Labs |
|---|---|---|---|---|
| Cloudflare Workers Paid | `wrangler.jsonc` header; F-13D-infra (`spend.workers_paid` approved: existing subscription) | Paid today, shared with the founder's other businesses | $5 account minimum | $0 for the plan. Usage above the shared allowances is metered (cash table) |
| Workers Static Assets, bandwidth, Hyperdrive | doc 06 §7.3 | Included in Workers Paid | $0 | $0 |
| Workers Logs and traces | `observability.enabled: true` in `wrangler.jsonc` | Included up to the allowances | $0 inside them | Metered above them (cash table) |
| Postgres host (through Hyperdrive) | `src/server/db/index.ts`; docs/phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md §2 | Planned for the whole platform: a new Micro project in an existing Pro organisation. Not provisioned | about $9.81 (plus about $4 only if IPv4 is needed) | $0 once the platform database exists. Labs would bring it forward only if it launched first |
| Transactional email (Resend) | `src/server/comms.ts`; `.env.example` (`OUTBOUND_EMAIL=off`); FOUNDER-DECISIONS (email: plan only) | Code exists; account planned on the free plan; sending off | $0 on the free plan | $0 until shared volume passes the free limits, then the Pro step (cash table) |
| Google Workspace | docs/phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md §4 | Existing organisation; one Ascervon licence planned for the business, not for Labs | one licence at the existing edition | $0: Labs adds no licence. Support can start in an existing mailbox |
| GitHub | This repository; a private repository for premium source is the founder's action (DIRECTIVE-F18) | In use. The plan is not recorded in the repository | input to confirm | Assumed $0 if the current plan allows the private repository and its collaborators. To confirm |
| Claude plan used for agent sessions | Labs is built in agent sessions; the repository does not record which plan pays for them | In use. Plan and its limits not recorded | input to confirm | $0 inside the plan's limits. Work beyond them is metered at API list prices (AI tables) |
| Anthropic API key for platform features | `src/server/ai/*`; staging runs `AI_PROVIDER=test`; `.env.example` `AI_MONTHLY_BUDGET_USD=50` (a default, not a decision) | Code and a spend ledger exist (`ai_runs`); whether a key is held is not recorded | metered, capped by the budget setting | Only if a customer-facing AI feature is switched on (cash table, separate column) |
| Stripe | `src/server/payments/stripe.ts`, test mode by default, live keys refused unless `PAYMENTS_LIVE=on` | Adapter exists; nothing live | $0 (no monthly fee on standard pricing) | Per-transaction fees only (fees table; amounts in the private file) |
| R2 object storage | doc 37 §3 item 4; founder decision CE10 | Not enabled. Needs founder approval | $0 inside the free allowance | Shown in the cash table as if approved |
| Help desk | doc 28 §4 (Help Scout free plan, seen 2026-12-15) | None | $0 (free plan, or an existing mailbox) | $0 |
<!-- cost-model:existing:end -->

Nothing in this model needs a new subscription. The one paid step it reaches is the email
plan, and that is shared with the consulting platform's own transactional email.

## 5. Monthly volumes

<!-- cost-model:volumes:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Monthly visitors | Scenario | Page views | Worker requests | New registered users a month | Registered after 12 months (stock) | Paying customers a month | Emails | Support tickets | Downloads | Database statements | Database growth a year, MB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 100 | Low | 150 | 1,801 | 0.50 | 6 | under 0.01 | 1 | under 0.01 | 1 | 9 | 0.04 |
| 100 | Medium | 250 | 3,003 | 1.5 | 18 | 0.04 | 3 | 0.03 | 3 | 144 | 0.13 |
| 100 | High | 400 | 4,814 | 3 | 36 | 0.15 | 8 | 0.20 | 13 | 1,296 | 0.39 |
| 1,000 | Low | 1,500 | 18,005 | 5 | 60 | 0.05 | 10 | 0.02 | 5 | 90 | 0.35 |
| 1,000 | Medium | 2,500 | 30,033 | 15 | 180 | 0.38 | 34 | 0.30 | 31 | 1,440 | 1.3 |
| 1,000 | High | 4,000 | 48,138 | 30 | 360 | 1.5 | 85 | 2 | 129 | 12,960 | 3.9 |
| 10,000 | Low | 15,000 | 180,054 | 50 | 600 | 0.50 | 104 | 0.22 | 51 | 900 | 3.5 |
| 10,000 | Medium | 25,000 | 300,334 | 150 | 1,800 | 3.8 | 344 | 3 | 311 | 14,400 | 13 |
| 10,000 | High | 40,000 | 481,380 | 300 | 3,600 | 15 | 846 | 20 | 1,290 | 129,600 | 39 |
| 100,000 | Low | 150,000 | 1,800,540 | 500 | 6,000 | 5 | 1,040 | 2.2 | 510 | 9,000 | 35 |
| 100,000 | Medium | 250,000 | 3,003,338 | 1,500 | 18,000 | 38 | 3,435 | 30 | 3,113 | 144,000 | 132 |
| 100,000 | High | 400,000 | 4,813,800 | 3,000 | 36,000 | 150 | 8,460 | 204 | 12,900 | 1,296,000 | 394 |
| 1,000,000 | Low | 1,500,000 | 18,005,400 | 5,000 | 60,000 | 50 | 10,400 | 22 | 5,100 | 90,000 | 355 |
| 1,000,000 | Medium | 2,500,000 | 30,033,375 | 15,000 | 180,000 | 375 | 34,350 | 296 | 31,125 | 1,440,000 | 1,321 |
| 1,000,000 | High | 4,000,000 | 48,138,000 | 30,000 | 360,000 | 1,500 | 84,600 | 2,040 | 129,000 | 12,960,000 | 3,942 |
<!-- cost-model:volumes:end -->

Public pages make no database statements (doc 16 F5); every statement above comes from
signed-in pages. Database growth stays in megabytes a year at every tier, well inside any
production database; the planned host's included disk and connection limit are not recorded in
the repository (section 3.1) and are to be confirmed before launch. Hyperdrive pools the
Worker's connections in front of the host.

## 6. Incremental cash a month

Upper bound at marginal rates, before transaction fees (section 10) and before one-off AI
production (section 8). "Database" is $0 because the planned host is fixed-price compute for
the whole platform; Labs adds rows, not a plan. The last column is **not** in the total: it is
what a customer-facing AI feature would cost if the founder switched one on.

<!-- cost-model:cash:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Monthly visitors | Scenario | Worker requests | Worker CPU | Logs | Email | R2 (if approved) | Database | Support drafting (AI) | **Incremental cash a month** | Customer-facing AI, if switched on (not in the total) |
|---|---|---|---|---|---|---|---|---|---|---|
| 100 | Low | under $0.01 | under $0.01 | under $0.01 | $20.00 | $0.15 | $0 | under $0.01 | **$20.15** | under $0.01 |
| 100 | Medium | under $0.01 | under $0.01 | under $0.01 | $20.00 | $0.15 | $0 | under $0.01 | **$20.15** | $0.22 |
| 100 | High | under $0.01 | under $0.01 | under $0.01 | $20.00 | $0.15 | $0 | $0.01 | **$20.17** | $3.37 |
| 1,000 | Low | under $0.01 | under $0.01 | under $0.01 | $20.00 | $0.15 | $0 | under $0.01 | **$20.16** | $0.07 |
| 1,000 | Medium | under $0.01 | under $0.01 | under $0.01 | $20.00 | $0.15 | $0 | under $0.01 | **$20.18** | $2.16 |
| 1,000 | High | $0.01 | $0.02 | $0.02 | $20.00 | $0.15 | $0 | $0.12 | **$20.32** | $33.70 |
| 10,000 | Low | $0.05 | $0.06 | $0.02 | $20.00 | $0.15 | $0 | under $0.01 | **$20.29** | $0.66 |
| 10,000 | Medium | $0.09 | $0.10 | $0.08 | $20.00 | $0.15 | $0 | $0.08 | **$20.50** | $21.60 |
| 10,000 | High | $0.14 | $0.16 | $0.20 | $20.00 | $0.15 | $0 | $1.23 | **$21.89** | $337 |
| 100,000 | Low | $0.54 | $0.58 | $0.25 | $20.00 | $0.15 | $0 | $0.03 | **$21.54** | $6.60 |
| 100,000 | Medium | $0.90 | $0.97 | $0.83 | $20.00 | $0.15 | $0 | $0.78 | **$23.63** | $216 |
| 100,000 | High | $1.44 | $1.61 | $1.99 | $20.00 | $0.15 | $0 | $12.33 | **$37.52** | $3,370 |
| 1,000,000 | Low | $5.40 | $5.77 | $2.48 | $20.00 | $0.15 | $0 | $0.31 | **$34.11** | $66.00 |
| 1,000,000 | Medium | $9.01 | $9.72 | $8.26 | $20.00 | $0.16 | $0 | $7.77 | **$54.92** | $2,160 |
| 1,000,000 | High | $14.44 | $16.05 | $19.86 | $51.14 | $0.19 | $0 | $123 | **$225** | $33,696 |
<!-- cost-model:cash:end -->

Reading the table:

- **R2** shows a few cents in every row because the product files are priced at the marginal
  storage rate, using the higher of two readings ($0.0185 per GB-month); the current list price
  is believed to be $0.015 and is to be re-read. Inside the free allowance it is $0, and no
  bucket exists until the founder approves one (CE10). Downloads cost nothing to serve: R2 and
  the Worker charge no egress.
- **Email** is $20 in every row with any email, because the free plan is treated as used by the
  platform's own mail (section 2). If Labs had the free plan to itself, email would be $0 up to
  the thresholds in section 7. Either way the step is small.
- **Customer-facing AI** is the only line that can reach thousands of dollars. The platform
  already records every metered call in its `ai_runs` ledger and stops starting calls past a
  monthly budget (`src/server/ai/budget.ts`, `AI_MONTHLY_BUDGET_USD`), so the cash is capped by
  that setting; the value in `.env.example` is a default, not a decision.

## 7. When the free allowances run out

Monthly visitors at which Labs alone would use up each included allowance, if the rest of the
account (or, for email, the platform's own mail) used none of it. Below these, the matching line
would be $0 rather than the upper bound shown in section 6.

<!-- cost-model:thresholds:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Free allowance (shared with the rest of the account) | Low | Medium | High |
|---|---|---|---|
| Worker requests: 10 million included | 555,389 visitors | 332,963 visitors | 207,736 visitors |
| Worker CPU: 30 million ms included | 103,941 visitors | 61,737 visitors | 37,378 visitors |
| Logs: 50 GB ingestion included | 5,553,889 visitors | 1,664,815 visitors | 692,454 visitors |
| Email: free plan, if Labs had it alone (daily limit at the peak-day factor, or the monthly limit) | 96,154 visitors | 29,112 visitors | 11,820 visitors |
| R2 reads: 10 million included | over 10 million visitors | over 10 million visitors | over 10 million visitors |
<!-- cost-model:thresholds:end -->

CPU runs out first on the local estimate, which is likely high; staging measurement of billed
CPU (doc 16 §8) is the figure to replace it with.

## 8. AI inference

### 8.1 Model tier by role

<!-- cost-model:ai-prices:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Role | Model tier assumed | Input / output, per million tokens | Cache write (5 min) / cache read | Why this tier |
|---|---|---|---|---|
| Production | Largest general tier | $4 / $20 | $5 / $0.20 | engineering and design of the product itself; errors are expensive to find later |
| Documentation | Middle tier | $2 / $10 | $2.50 / $0.10 | documentation drafted from the built product and checked by a person |
| Independent QA | Largest general tier | $4 / $20 | $5 / $0.20 | independent review: a different session from the one that built the work |
| Maintenance | Middle tier | $2 / $10 | $2.50 / $0.10 | dependency, framework and browser updates; a security fix would use the largest tier, which the high range allows for |
| Support draft | Middle tier | $2 / $10 | $2.50 / $0.10 | a reply drafted from the documentation for a person to approve |
| Support triage | Small, fast tier | $0.10 / $0.50 | $0.125 / $0.01 | routing and classification of incoming requests |
| Customer facing | Middle tier | $2 / $10 | $2.50 / $0.10 | any customer-facing assistant (an Intelligence-style feature); off unless the founder switches it on |
<!-- cost-model:ai-prices:end -->

The Batch API halves input and output prices for work that can wait (read on the same page);
documentation and QA runs could use it. The model does not assume it.

### 8.2 Unit costs

An "agent session" is one working session of an agent on a task: mostly cache reads of the
growing context, a smaller amount of new input and cache writes, and its output. The token
counts are **estimates**; no Labs session has been metered. The platform's `ai_runs` ledger
records real cost per metered call, and the vendor's usage and cost reports give the same for
agent sessions; the first product built should replace these figures.

<!-- cost-model:ai-units:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Scenario | One agent session: fresh input / cache write / cache read / output (million tokens) | Session, largest tier | Session, middle tier | One support ticket (triage plus draft) | 1,000 customer-facing AI uses |
|---|---|---|---|---|---|
| Low | 0.05 / 0.2 / 5 / 0.1 | $4.20 | $2.10 | $0.01 | $11.00 |
| Medium | 0.1 / 0.4 / 10 / 0.2 | $8.40 | $4.20 | $0.03 | $20.00 |
| High | 0.2 / 1 / 25 / 0.5 | $20.80 | $10.40 | $0.06 | $39.00 |
<!-- cost-model:ai-units:end -->

### 8.3 Per product, if metered

One-off build cost (production, documentation, independent QA) and yearly maintenance, if every
session were billed at API list prices. **Inside the existing Claude plan, each of these is $0
of incremental cash** until the plan's limits are reached. Session counts are estimates.

<!-- cost-model:ai-products:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Product | Production sessions (low / medium / high) | Production, largest tier | Documentation and independent QA | **Build, metered (one-off)** | Maintenance a year, metered |
|---|---|---|---|---|---|
| Founding Collection Pro | 30 / 50 / 80 | $126 / $420 / $1,664 | $25.20 / $92.40 / $354 | **$151 / $512 / $2,018** | $25.20 / $101 / $499 |
| Brand identity production kits (two kits and the brand system template) | 20 / 35 / 60 | $84.00 / $294 / $1,248 | $18.90 / $71.40 / $291 | **$103 / $365 / $1,539** | $8.40 / $33.60 / $166 |
| Production website template | 20 / 35 / 55 | $84.00 / $294 / $1,144 | $18.90 / $71.40 / $291 | **$103 / $365 / $1,435** | $25.20 / $101 / $499 |
| Motion and interaction collection | 15 / 30 / 50 | $63.00 / $252 / $1,040 | $18.90 / $67.20 / $270 | **$81.90 / $319 / $1,310** | $12.60 / $50.40 / $250 |
| Design-system package | 15 / 30 / 50 | $63.00 / $252 / $1,040 | $21.00 / $75.60 / $312 | **$84.00 / $328 / $1,352** | $12.60 / $50.40 / $250 |
| **All five** |  |  |  | **$523 / $1,890 / $7,654** | $84.00 / $336 / $1,664 |
<!-- cost-model:ai-products:end -->

## 9. Opportunity hours (never added to cash)

### 9.1 Building and maintaining the five products

The earlier column is the published all-human estimate. The AI-assisted column is the
founder's and reviewers' time to direct, review, test on real hardware and approve, with agents
doing the drafting and building. It is an **estimate with no measurement behind it**; the first
product should be timed and this column replaced.

<!-- cost-model:hours:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Product | Earlier estimate (all work by people) | Human direction and review, AI-assisted (low / medium / high) | Human maintenance review a year |
|---|---|---|---|
| Founding Collection Pro | 200 to 280 h (doc 27 §5) | 25 / 45 / 80 h | 8 / 16 / 32 h |
| Brand identity production kits (two kits and the brand system template) | 120 to 240 h (doc 27 §5: 60 to 120 h per kit) | 25 / 45 / 80 h | 4 / 8 / 16 h |
| Production website template | 100 to 180 h (doc 27 §5) | 15 / 30 / 50 h | 8 / 16 / 32 h |
| Motion and interaction collection | 60 to 120 h for the motion library (doc 27 §5, U7) | 15 / 30 / 55 h | 6 / 12 / 24 h |
| Design-system package | no earlier estimate | 15 / 30 / 50 h | 6 / 12 / 24 h |
| **All five** |  | **95 / 180 / 315 h** | 32 / 64 / 128 h |
<!-- cost-model:hours:end -->

What stays human in every case: creative direction and taste calls, real-device and real-GPU
checks (doc 35), licence and naming decisions with counsel, independent review sign-off, every
release and price decision (doc 34: no agent publishes, prices or bypasses review).

### 9.2 Support approval a month

Every reply is drafted by AI from the documentation and approved by a person before it is sent
(doc 34). Tickets and human approval hours:

<!-- cost-model:support-hours:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Monthly visitors | Low | Medium | High |
|---|---|---|---|
| 100 | under 0.01 tickets, under 0.1 h | 0.03 tickets, under 0.1 h | 0.20 tickets, under 0.1 h |
| 1,000 | 0.02 tickets, under 0.1 h | 0.30 tickets, under 0.1 h | 2 tickets, 0.5 h |
| 10,000 | 0.22 tickets, under 0.1 h | 3 tickets, 0.4 h | 20 tickets, 5.1 h |
| 100,000 | 2.2 tickets, 0.1 h | 30 tickets, 3.9 h | 204 tickets, 51 h |
| 1,000,000 | 22 tickets, 1.5 h | 296 tickets, 39.4 h | 2,040 tickets, 510 h |
<!-- cost-model:support-hours:end -->

At the top tier the high scenario is several full-time people. Before traffic of that order,
the levers are a tight written support scope (installation and defects only, doc 28 §2), a
searchable known-issues page, and approving routine replies in batches.

## 10. Transaction fees

Per-transaction list prices (to confirm on the vendors' pages). None of the three paths has a
monthly fee. Fees in dollars depend on the price, so they appear only in the private file.

<!-- cost-model:fees:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Path | Per-transaction cost (published list price, to confirm) | Who handles sales tax and VAT | Monthly fee |
|---|---|---|---|
| A. Stripe direct, Stripe Tax | 0.029 of the amount plus $0.30; plus 0.015 on international cards; plus 0.005 for Stripe Tax; plus 0.007 on subscriptions (Billing) | Ascervon registers, collects and files (accountant time not modelled) | $0 |
| B. Stripe Managed Payments | Path A's card fees plus 0.035 of the amount | Stripe, as merchant of record | $0 |
| C. Paddle | 0.05 of the amount plus $0.50 | Paddle, as merchant of record | $0 |
<!-- cost-model:fees:end -->

Currency conversion adds 0.01 of the amount on path A when it applies. Paths B and C also
remove the tax registration, collection and filing work that path A leaves with Ascervon; that
work is cash (an accountant) and time, and it is not modelled here (decision CE12).

## 11. The cash floor: Labs at zero sales

<!-- cost-model:floor:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Item | Lower bound | Upper bound |
|---|---|---|
| Workers Paid plan | $0 (already paid) | $0 |
| Worker requests, CPU and logs with no visitors | $0 | $0 |
| Postgres host | $0 once the platform database exists | about $9.81 a month if Labs launched before it |
| Email, help desk, payment provider | $0 | $0 |
| R2 storage for 7.95 GB of product files (if approved) | $0 inside the free allowance | $0.15 at the marginal rate |
| Five products' maintenance inference, inside the existing Claude plan | $0 (within the plan's limits) | $0 |
| Five products' maintenance inference, metered at API list prices | $7.00 | $28.00 (medium); $139 (high) |
| **Recurring cash floor a month** | **$0** | **$139 plus the database if Labs came first** |
<!-- cost-model:floor:end -->

One-off cash outside the floor: counsel (unknown until quoted), and the AI build cost of
section 8.3 if the work is metered rather than inside the existing plan.

## 12. What changes the picture most

Each row changes one input at the medium scenario; cash a month and support approval hours.

<!-- cost-model:sensitivity:begin (generated by scripts/labs-cost-model.mjs; do not edit by hand) -->
| Change (one at a time) | 10,000 visitors: total incremental cash a month (hosting: Worker requests, CPU and logs); support hours | 100,000 visitors: total incremental cash a month (hosting: Worker requests, CPU and logs); support hours | 1,000,000 visitors: total incremental cash a month (hosting: Worker requests, CPU and logs); support hours |
|---|---|---|---|
| Baseline (medium) | $20.50 (hosting $0.27); 0.4 h | $23.63 (hosting $2.70); 3.9 h | $54.92 (hosting $26.99); 39.4 h |
| Infrastructure patches not applied (68 requests and about 20 ms each per view) | $21.88 (hosting $1.66); 0.4 h | $37.52 (hosting $16.59); 3.9 h | $194 (hosting $166); 39.4 h |
| Log sampling at 0.1 of invocations | $20.42 (hosting $0.20); 0.4 h | $22.88 (hosting $1.96); 3.9 h | $47.49 (hosting $19.55); 39.4 h |
| Registration at the high ratio (0.03), everything else medium | $20.57 (hosting $0.27); 0.8 h | $24.42 (hosting $2.71); 7.9 h | $79.67 (hosting $27.13); 78.8 h |
| Support at the high ratios (tickets, minutes, tokens), everything else medium | $20.75 (hosting $0.27); 1.4 h | $26.19 (hosting $2.70); 13.9 h | $80.61 (hosting $26.99); 139 h |
| Customer-facing AI switched on (added to the baseline cash) | $42.10 (hosting $0.27); 0.4 h | $240 (hosting $2.70); 3.9 h | $2,215 (hosting $26.99); 39.4 h |
<!-- cost-model:sensitivity:end -->

In order of effect:

1. **A customer-facing AI feature.** The only line that can move cash by orders of magnitude.
   Keep it off until it has its own cost line and a budget, as the platform already enforces.
2. **Support approval time.** It grows with buyers and active users and is all human. The
   support scope and the minutes per ticket matter more than any vendor price here.
3. **Whether agent work stays inside the existing Claude plan.** Inside it, building and
   maintaining products adds no cash; metered, the five products cost hundreds to a few
   thousand dollars to build and tens to over a hundred dollars a month to maintain.
4. **The infrastructure patches.** Without them every view costs 68 Worker requests instead of
   12. At 1,000,000 visitors the hosting lines (requests, CPU and logs) rise from about $27 to
   about $166 a month, and total incremental cash from about $55 to about $194.
5. **Registration rate.** More registrants mean more email, more active accounts and more
   support; it is the ratio that moves volume most.
6. **Logs.** Sampling at 0.1 cuts the log line by nine tenths; worth setting once staging shows
   real log sizes.

What does **not** move the picture: storage, bandwidth, database rows, download bytes, R2
operations and Hyperdrive. Each stays at or near $0 across every tier.

## 13. Replacing estimates with measurements

| Estimate | Replaced by | When |
|---|---|---|
| Worker requests and CPU per view | Workers Metrics and Logs per path on staging (doc 16 §8) | Staging run on the existing account (founder's authorisation) |
| Log bytes per invocation | Observability ingestion after the same run | Same |
| Tokens per agent session, sessions per product | The vendor's usage and cost reports for the sessions that build the first product; `ai_runs` for platform calls | First product |
| Human hours per product | A simple time log during the first product | First product |
| Registration, purchase and support ratios | Platform counters (signups, orders, tickets) | After a release decision; none exists today |
| Vendor prices marked "to confirm" | The vendor pages, read directly | Before any purchase or payment decision |

## 14. Inputs the founder holds

1. Which Claude plan pays for agent sessions, and its limits (section 4).
2. The GitHub plan, and whether it covers the private premium repository and its collaborators.
3. The planned database host's included disk and connection limit (section 3.1).
4. Whether to approve an R2 bucket (CE10), a customer-facing AI feature, and a monthly AI budget.
5. Payment path and tax handling (CE12), with an accountant.
6. A value for an hour of the founder's time, if one is wanted; it stays in the private file.
