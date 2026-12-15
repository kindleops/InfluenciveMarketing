# 39 · Founder pricing and licensing decision register

15 Dec 2026, for F-18D §11 ("founder pricing and licensing decision register"). One list of
every decision that stands between the commercial foundation (built in test mode) and a first
real sale. Earlier documents raised these decisions in several places; this register gathers
them, keeps their original references, and records the state. **The repository is public, so
no amount appears here.** Proposed prices live in the founder's private file and, for tests,
in a private test-price file loaded into the database at run time; an amount is entered in the
database and approved there, never in code (Phase II design §3.2).

States: **Open** (no ruling), **Recommended** (a recommendation awaits the founder),
**Decided** (ruled), **Counsel** (waits on counsel), **Blocked** (waits on another item).

## 1. Pricing

| # | Decision | Recommendation | State | Needed before | Source |
|---|---|---|---|---|---|
| P-1 | The first paid product | Founding Collection Pro (premium components from the ten free ones) | Recommended | First live sale | CE22, doc 27 §6 |
| P-2 | Price of each product and edition (personal, team, agency, enterprise) and its currency | Entered privately on the founder desk; test values exist only for tests | Open | First live sale | doc 28 §2, private file |
| P-3 | One-time price with a stated update period, or subscription, for each product | One-time with an update period first; subscription only through Labs Pro | Recommended | First live sale | doc 28 §3 |
| P-4 | Length of the included update period | One stated period per product, the same across editions | Open | First live sale | doc 27 §5 |
| P-5 | Upgrade path between editions (credit for the amount paid) | Credit the amount paid within a stated window | Open | Second sale | doc 28 |
| P-6 | Launch or introductory pricing | None: no countdowns or scarcity (F-18D §4) | Recommended | First live sale | F-18D §4 |
| P-7 | Labs Pro tiers (individual, team, agency, enterprise) and when it launches | Architecture only; launch when the catalogue gives recurring value, with a held release cadence; no "unlimited" | Decided (G7) for timing; tiers Open | Labs Pro launch | G7, doc 28 |
| P-8 | All-access pass as a bridge to Labs Pro | Once two products exist | Recommended | Fifth product step | doc 36 P5 |
| P-9 | Team and agency seat counts per edition | Per seat or per project, as counsel drafts | Counsel | Team edition sale | D-6 |
| P-10 | Discounts (education, non-profit, open source) | None at launch; revisit with data | Open | Any time | none |
| P-11 | Bundles with consulting engagements (a product included in a retainer) | Entitlement source "engagement", priced inside the engagement | Open | First bundled engagement | Phase II design §3.3 |

## 2. Payment, tax and refunds

| # | Decision | Recommendation | State | Needed before | Source |
|---|---|---|---|---|---|
| T-1 | Tax on digital goods: merchant of record, or direct with Stripe and its tax features | With an accountant | Open | First live sale | CE12 |
| T-2 | Live payments (`act.stripe_live`, `PAYMENTS_LIVE=on`) | Only after T-1, R-1 and L-1 | Blocked | First live sale | existing gate |
| T-3 | Real Stripe test mode for this platform (network access to the Stripe API and a test key in the environment) | When the founder wants the lifecycle run against a real test account | Open | Real test-mode run | G12 |
| R-1 | Refund policy and who owns refunds | A stated window and a named owner; refunds remain a person's action in Stripe | Open | First live sale | CE23 |
| R-2 | Support policy: channel, response time, scope | A tight written scope per product | Open | First live sale | doc 21 G6 |
| R-3 | Cancellation for subscriptions as easy as joining | Required when subscriptions exist | Decided in design | Labs Pro launch | Phase II design phase 3 |

## 3. Licensing

| # | Decision | Recommendation | State | Needed before | Source |
|---|---|---|---|---|---|
| L-1 | Commercial component licence: structure, scopes, seats, end-product rules | Per seat or per project; no redistribution as a library, kit or template; five scopes | Counsel | First live sale | D-6, C7, C8 |
| L-2 | Kit creative-asset licence, and its template variant for paid templates and production kits | One custom asset licence with a template variant | Counsel | Kit or template sale | D-1, D-2 |
| L-3 | Separating MIT code from asset data in packages | Split by file (done for twelve files) | Counsel confirms | Kit or template sale | D-3 |
| L-4 | Fonts inside sold bundles (OFL families; IBM Plex Mono's reserved name) | Bundle OFL files unmodified with the licence text; decide on Plex | Counsel | Kit or template sale | D-8, C9, C11 |
| L-5 | Licence certificate content (licensee, product, edition, terms version, date) | As in the Phase II design §3.5 | Recommended | First live sale | Phase II design §3.5 |
| L-6 | Legal entity on copyright lines and licences | Pending | Open | First live sale | D-10, CE2 |
| L-7 | Fictional names in sold products (Fenholm, Halvarre) | Preliminary research only; professional search before sale | Counsel | Kit or template sale | D-9, C13 |
| L-8 | Composer output and documentation snippets | MIT-0 | Counsel | Composer release | D-4, D-5 |
| L-9 | Keep MIT alone for free code | Yes, unless counsel sees patent exposure | Counsel | Free release | D-7 |

## 4. Accounts, consent and delivery

| # | Decision | Recommendation | State | Needed before | Source |
|---|---|---|---|---|---|
| A-1 | Registration gate: only packaged downloads, exports, complete reports and saved items | As stated; previews, demos and documentation stay public | Decided in direction (E13, G4) | Accounts in production | CE1 |
| A-2 | Passwordless sign-in as an option | The founder's choice | Open | Accounts in production | CE5 |
| A-3 | Transactional email for customer flows (verification, receipts) | When accounts pass on staging | Open | Accounts in production | CE6 |
| A-4 | Marketing email: sending subdomain, provider identity, `act.promotional_email` | Off until counsel reviews; three locks | Open | Any marketing send | CE7, Phase II §7 item 3 |
| A-5 | Consent wording and retention periods | With counsel | Counsel | Accounts in production | CE9, `policy.consent_wording` |
| A-6 | Private R2 bucket for premium files (existing account; `act.enable_r2`) | Yes, when a product exceeds the database storage cap | Open | Files above the cap | CE10 |
| A-7 | Turnstile on signup (one CSP exception) | Yes, after security review | Open | Accounts in production | CE11 |
| A-8 | Purchases create CRM contacts; registrations do not | As stated | Recommended | First sale | CE13 |

## 5. How a decision moves

1. The founder rules on the founder desk (`founder_decisions`); the ruling is recorded there
   with its date, and the matching row here changes state in the next Labs commit.
2. A price is entered on the desk, not in code. The catalogue reads the approved price; until
   then the storefront shows that pricing is not yet announced.
3. Nothing in this register is switched on by a commit: payment activation, outbound email,
   R2 and production deploys each keep their own gate.
