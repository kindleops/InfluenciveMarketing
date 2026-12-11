# Phase VIII — commercial expansion, security containment, launch readiness

Everything below was verified locally. Nothing was deployed, no DNS changed,
nothing was purchased, no real message was sent, no payment was made, no
price was approved and no agent authority was activated.

Status words: **implemented** · **tested** (an automated test proves it) ·
**simulated** (example data only) · **configured** (needs a setting) ·
**awaiting approval** (needs a founder decision) · **blocked** (needs
something outside this repository).

Private material is **not** in this repository, which is public. Three private
pages, readable only by the founder, hold it:

| Private page | Holds |
| --- | --- |
| Portfolio approval studio | Seven project bundles, 114 original and 114 sanitized screenshots, evidence, status, publication recommendations, restrictions and 10 founder decisions |
| Security incident desk | The containment inventory (24 findings), rotation runbook, hygiene review and data-acquisition notes. No secret values. |
| Commercial desk | 21 founder decisions, service economics, a 24-month revenue model, the pricing proposal, market benchmarks, acquisition strategy, 15 channel playbooks, the AGNTEI commercial department and delivery capacity |

## 1. Readiness

| Area | Status |
| --- | --- |
| Portfolio preserved durably and readable (§01) | implemented; read back and verified; trading infrastructure excluded (no code or evidence found in 64 repositories) |
| Security containment inventory (§02) | complete; **6 critical findings need the founder now** (section 3) |
| Service register: 37 services, 19 recurring services (§03, §07) | implemented, tested; no amounts in code |
| Business systems (10) and managed services (14) pages | implemented, tested |
| New service demonstrations (7) (§05) | implemented, tested, simulated |
| Industry worlds (6) and a new hospitality and luxury page (§06) | implemented, tested, simulated |
| Consultant model enablement (§08) | implemented; **off**; recommended model and costs documented; awaiting a key held as a Workers secret |
| Commercial workflow (§09) | 15 transitions verified and documented; booking link optional (`NEXT_PUBLIC_BOOKING_URL`) with a manual fallback |
| AGNTEI commercial department (§10) | specified; capability catalog v2 carries the register and authority; **blocked**: AGNTEI has no hosted, authenticated interface |
| Agent authority levels 0–4 (§11 of the revision) | implemented, tested; every role at level 0 |
| Revenue command center | implemented, tested |
| Classification bands and prices | implemented; **awaiting approval** (none set) |
| Brand migration inventory (§12) | updated; **awaiting approval** (trademark clearance) |

## 2. Portfolio preservation (§01)

The bundle lives in a private page with an asset store and a decisions store:
seven bundles, original PNGs (114) matched to files by unique byte size,
sanitized WebP copies (114, 12 with redaction boxes), descriptions,
evidence, status, publication recommendations and restrictions. Read-back
was verified: the FACTS file hashes match byte for byte. The approval studio
records Approve, Needs changes or Reject plus a note for every item, privately.
Two captures need retaking (market-state screenshots with live data).

## 3. Security containment (§02)

Kept separate from Ascervon's development work. Read-only scan of 31
repositories (all branches, pull-request refs and full history) plus six
forks. No credential was tested against any service. No value appears in any
file or message; each is identified by an 8-character fingerprint.

| Severity | Count |
| --- | --- |
| Critical | 6 |
| High | 7 |
| Medium | 6 |
| Low | 5 |

Critical (all in public repositories; revoke in this order): a production
Supabase service-role key; SMS provider credentials also configured in
production; five Airtable tokens; a data-provider login logged in
plaintext; a cron token guarding SMS send endpoints; a browser Maps key
without restrictions. Personal data from production (seller phone numbers
and addresses) is in public repositories and needs removal and a decision on
notification duties. Making a repository private does not un-leak a
credential; only revocation does. InfluenciveMarketing itself is clean.

Nothing was rotated, pushed, purged or made private: those are the founder's
actions and need coordination with running systems. The runbook gives the
order and the checks for unauthorized use.

## 4. Expansion against the targets (§03)

The targets were ceilings, not page counts.

| Target | Delivered | Why not more |
| --- | --- | --- |
| Up to 60 capabilities | 37 register services | Every BUILD, AUTOMATE and GROW capability the brief named; more would be thin |
| Up to 12 solutions | 10 business systems | Each is built from services with demonstrations behind it |
| Up to 18 industries | 11 industry pages, 6 with bespoke worlds | Industry pages need real, specific content; no experience was invented |
| Up to 14 managed services | 14 public, 19 in the register | Five internal recurring services (website care, dedicated engineering and others) wait for founder approval before publication |

## 5. Art direction (§04)

Desktop and phone contact sheets of the 15 flagship pages (six industries,
seven new service pages, solutions, managed services), hero and first
demonstration of each:

- **Industry worlds are distinct.** Each has its own palette, type, hero
  object and system chapter: a plat map with signal roses (real estate), a
  matter desk on paper (professional services), a night dispatch board (home
  services), a release console on engineering paper (SaaS), a storefront wired
  to its systems (e-commerce), a line-drawn hotel plate and guest book
  (hospitality).
- **The seven new demonstrations are distinct** in layout and interaction.
- **Found and fixed:** the managed-services hero had no visual; it now shows
  a monthly run-sheet (what each service watches; no figures).
- **Found, not fixed:** service-page heroes still share one template (a
  headline beside a "what we measure" panel). The demonstration below each is
  bespoke, but the first screen of the service pages reads as a family.
  Recommendation: give each pillar its own hero object, or bring each
  demonstration's opening frame into the hero.

## 6. Demonstrations (§05)

| Page | Demonstration | What a visitor changes |
| --- | --- | --- |
| /services/paid-media | Campaign intelligence | Attribution model, consent, a budget rule; approve or reject the proposed shifts |
| /services/email-marketing | Lifecycle studio | Which customer to follow, the segment rule; each customer ends differently (goal, quiet hours, frequency cap, bounce) |
| /services/social-media, /services/content-marketing | Social intelligence | Theme; approve or send back with a note; nothing publishes |
| /services/cro | Experiment lab | Minimum detectable effect; the sample size, duration and decision follow; working forms |
| /services/marketing-automation | Lead engine | Consent, provider timeout, seven weights and a threshold; reply or book as the lead |
| /services/local-seo | Local visibility | Location and term, listing corrections, a held review reply, page fixes; before and after |
| /services/custom-ai-development | AI pipeline | Question, chunk size, top-k, reranker; the evaluation gate passes or blocks |

All data is fictional and deterministic. Two shared fixes came out of the
builds: code-view line numbers meet contrast, and the typing caret no longer
changes where wrapped lines break.

## 7. Industries (§06)

Six worlds as listed in section 5, each with ten to twelve steps, visitor
choices that change every later panel, and the same controls contract as the
service demonstrations. New page: `/industries/hospitality-luxury`. No client
relationship or industry experience is claimed.

## 8. Solutions, managed services and commercial specifications (§07)

`/solutions` presents ten systems as routes from problem to outcome, with the
services and demonstrations behind each. `/managed-services` lists 14
services with what they include, cadence and what is watched; terms, response
times and price are set in each agreement. Readiness labels (available, by
arrangement, in development) are shown honestly. No prices are published.
Internal commercial specifications (customer, deliverables, resources,
support, pricing method, margin assumptions, qualification, authority) are in
the private commercial desk.

## 9. Commercial model revision

Implemented in the app (no amounts in code):

- **Service register** (`src/server/commercial/register.ts`): 37 services
  and 19 recurring services with classifications (Essential, Professional,
  Advanced, Enterprise, Managed), ways in (seven pathways, from a free
  consultation to managed onboarding), a narrow first engagement, upgrade
  paths, recurring scope boundaries (never unlimited) and proposed
  deliverability. An integrity test ties it to public pages, managed
  offerings and pricing policies.
- **Approval state** (migration `0005`): classification bands (unapproved
  until a founder or executive approves; editing clears approval),
  deliverability confirmed only by a founder, agent authority grants, a cost
  ledger and delivery capacity.
- **Agent authority levels 0–4** (`authority.ts`): hard limits never delegate
  (pricing exceptions, binding commitments, financial transactions, material
  discounts, contracts, unapproved services, sensitive data, external
  communication). A grant takes effect only when verified with evidence,
  approved by a founder, monitored, activated, and an agent workforce is
  connected. Today: level 0 everywhere.
- **Revenue command center** (`/workspace/revenue`): prospects discovered,
  qualified, discovery conversations, assessments sold, proposals presented,
  agreements signed, projects initiated, collected revenue, MRR, overdue
  invoices, acquisition cost and margin (shown as not measured until costs
  are recorded), capacity, retention and expansion; by channel, service,
  engagement, industry and agent.
- **Commercial model** (`/workspace/commercial`): bands, pathways, register,
  recurring services and authority, with the founder-only controls.
- **Capability catalog v2** (`GET /api/workspace/capabilities`, staff only):
  agents see a service as sellable only once a founder confirms it.

In the private commercial desk: the pricing proposal (every price a proposal
until approved), service-level economics with a cost floor per service,
sourced market benchmarks, the 24-month revenue model with conservative, base
and expansion scenarios, the acquisition strategy and 15 channel playbooks,
the AGNTEI commercial department, delivery capacity, a roadmap and 21
founder decisions. The cost floor raised most first-draft prices at the
stated assumptions; the desk shows both.

## 10. Model enablement (§08)

`docs/phase-viii/CONSULTANT-MODEL.md`. Recommended: Claude Haiku 5.5 through
the existing raw-fetch client, configurable with `CONSULTANT_MODEL`. Limits:
a per-visitor daily cap (`CONSULTANT_VISITOR_DAILY_LIMIT`, default 20) and the
site-wide daily cap, the AI budget reservation, rate limiting, structured
output and rules-mode fallback. The model stays **off**; no paid call was
made. The application budget is not a provider spending limit; set one at the
provider as well.

## 11. Launch gate

| Category | Items |
| --- | --- |
| Verified now | Build, full suites on SQLite and Postgres, domain tests, tenant isolation, demos and worlds contract, SEO rendering, register integrity, authority gating |
| Founder action, today | Revoke the six critical credentials (security desk) |
| Founder decisions | Bands and prices, deliverability, discount and payment terms, acquisition pilot, brand and trademark, portfolio approvals, support targets |
| Configuration | Production database, secrets, booking link, email provider, consultant model key (all through Workers secrets and variables) |
| External | AGNTEI hosted interface, counsel review of terms, business identity, live payments |
| Post-launch | Agent authority above level 0, consultant model phrasing, proprietary portfolio, service-page hero art direction |

## 12. Verification

Code verified at `2c97a83` (the last code change is `41f7efb`; `2c97a83`
adds only this report's draft). Production builds throughout; no
development-server result is counted.

| Check | Environment | Result |
| --- | --- | --- |
| Typecheck | `tsc --noEmit` | clean |
| Lint | — | no linter is configured in this repository |
| Domain tests (34 file-runs) | SQLite and Postgres 16 | all pass, including the new commercial-architecture suite |
| Full end-to-end (182 tests) | `next start`, SQLite, at `41f7efb` | 181 passed, 1 skipped (capture-mode only) |
| Full end-to-end (182 tests) | `next start`, Postgres 16, at `2c97a83` | 181 passed, 1 skipped |
| Demonstration contract (24 pages: 18 service, 6 industry) | inside both full runs | server render, no layout shift while playing (< 0.02), controls, keyboard tabs, reduced motion, phone fit, no serious axe violations, no console errors |
| Commercial | inside both full runs | systems and managed pages, no prices in visible text, phone fit, staff-only catalog (401 anonymous), register and authority at level 0, commercial and revenue pages for staff, login redirect for anonymous visitors |
| SEO and metadata | inside both full runs | canonical, one h1, valid JSON-LD and breadcrumbs on every page (found and fixed: `/solutions` had lost its breadcrumbs), sitemap, unreleased routes 404 |
| Auth and tenant isolation | inside both full runs | existing suites unchanged and passing |
| Workers build | `opennextjs-cloudflare build` | succeeded |
| Workers runtime | local `workerd` preview, Postgres 16 | health reports `preview`, 5 migrations; 20 key routes 200; capability catalog 401 anonymous; revenue redirects to login; unreleased route 404; cross-origin consultant 403; strict nonce CSP, `no-store` and `noindex` on `/sign-in`; three pages rendered in a browser with no console errors |
| Contact sheets | desktop 1440 and phone 390, 15 flagship pages | section 5 |

Temporary local secrets for the Workers check were generated, used and
deleted; the scratch databases were dropped; every server started for this
phase was stopped.

## 13. Not verified

- Performance against Phase VII (lab Lighthouse): not re-run this phase.
- A deployed Workers preview: nothing was deployed.
- The consultant with a live model: no paid call was made.

## 14. Limitations

- Builders could not drive the demos on the shared development server (it
  reloaded on every save), so they checked them in standalone harnesses. The
  production-build suites in section 13 are the verification of record.
- Service-page heroes share one template (section 5).
- The revenue model and the service economics are assumptions; neither is a
  forecast.
- Security findings are reported, not remediated.
