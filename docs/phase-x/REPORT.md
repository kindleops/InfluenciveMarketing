# Phase X — final commercial readiness and production activation preparation

**What did not happen.** Nothing was deployed and no DNS was changed. Nothing
was purchased, charged or sent. No outbound communication was activated. No
paid model call was made. No price was published or authorized.

**Founder decisions in this phase**, given in the session on 2026-12-12 and
recorded in the private portfolio studio:
- seven portfolio projects approved for publication;
- every open redaction resolved as "redact";
- a paid consultant evaluation authorized. It could not run here: see §5.

Status words: **Implemented**, **Verified** (an automated check or reviewed
evidence), **Simulated**, **Manual** (by design), **Unapproved**, **Blocked**,
**Planned**, **Production-ready**.

Private founder pages, which are not in this public repository:

| Page | What it holds |
| --- | --- |
| Commercial desk | Eleven consolidated approvals, plus the revenue model and service economics |
| Security desk | The Phase X escalation, status board and evidence rules |
| Launch-readiness desk | Fifteen gates, decisions and backlog |
| Portfolio studio | Decisions recorded |

## 1. Final website audit

Full write-up: `SITE-AUDIT.md`.

**What was audited**, each at 1440×900 and 390×844 on a production build:
- 218 public sitemap routes;
- 11 404, gated and account routes;
- 29 workspace screens, signed in as the seeded founder;
- 21 client-portal screens.

That is 552 page loads. Each was checked for:
- HTTP status;
- console errors;
- horizontal overflow;
- axe on the whole page;
- image alt text;
- the h1 count;
- tap targets.

**Links:** 505 internal links, every one requested once. None failed.

**Lint:**

| Measure | Result |
| --- | --- |
| Errors | 0 |
| Warnings | 224 → 218 |
| Phase IX additions | The 3 warnings Phase IX introduced (set-state-in-effect in three AI heroes) are fixed through a `useMediaQuery` hook. |
| Real defect | A component defined inside `HomeServicesWorld` remounted on every render; fixed. |
| The rest | Triaged as intentional patterns or false positives, with counts by rule, in the audit doc. |

## 2. Remaining defects and resolutions

**Fixed in this phase (18):**

1. Doubled header and footer on 404s for unknown slugs.
2. The 404 under `/workspace`, `/portal`, `/account` and `/p` was prebuilt without a CSP nonce, so all its scripts were blocked. It now renders per request.
3. Three workspace screens were wider than a phone: integrations, intelligence and readiness.
4. `/portal/analytics` was 516 px wide on a phone: screen-reader text escaped its table scroller.
5. A code block had a label but no role.
6. Scrollable regions a keyboard could not reach: four demos and the workspace table.
7. Overlapping map pins on `/locations` below 1150 px. They leave the tab order there; the cards beneath carry the same links.
8. Invalid definition-list markup on `/workspace/billing`.
9. Email-marketing hero labels overlapping on phones.
10. Long file names clipped in demo step lists on phones.
11. Banned wording in content prose: two percentages written as words, "percentage of ad spend", and "track record" twice.
12. The three Phase IX lint warnings, and the remounting component.
13. A case-file title reflowed when its serif loaded (CLS 0.018 under reduced motion). The hero now uses the preloaded serif; CLS is 0.
14. The consultant model mode had no portfolio references and no preliminary scope. Both are added; see §5.
15. Config and readiness still said SignPro had no API.
16. AGNTEI was counted as configured by a URL it does not use. It is now counted by its key plus allowlist.
17. The privacy policy covered only the inquiry form. It now covers AI processing, the session cookie, workspaces, processors and retention, as the system actually behaves. **It still needs counsel's review.**
18. The deployment runbook said `NEXT_PUBLIC_*` values were runtime variables. They are build-time.

**Left as is, with reasons:**

| Item | Why |
| --- | --- |
| 21 px chart bars on `/services/marketing-analytics` at 390 px | The table view carries the same figures; widening the bars changes the approved design. |
| Small workspace links and checkboxes | They belong to a workspace density pass, not a launch fix. |
| Consultant → Project Architect context | A plain link; the Architect receives none of the consultant's context. In the backlog. |
| SignPro signing link on the opportunity page | Not shown yet. Needed only once SignPro is live. |

## 3. Branding migration package

**Prepared, not activated.** See `BRAND-MIGRATION.md`.

**Inventory:**

| Class | Count |
| --- | --- |
| Visitor-facing hardcoded brand strings | **0**. Everything flows from `src/config/brand.ts`: 110 references in 49 files, including metadata, OG, JSON-LD, sitemap, all ten email templates, proposals, agreements, the portal and the consultant name. |
| Staff-facing strings | 3 |
| Developer files | 3 |
| Brand assets | 4, plus the favicon and icon sources |
| Internal identifiers | 31, with the side effects of renaming documented |

**Tooling:**
- `scripts/brand-migrate.mjs` dry-runs by default.
- `--apply` refuses unless three things hold:
  - `BRAND_MIGRATION_APPROVED=yes`;
  - the five validated assets are in `brand-assets/ascervon/`;
  - the registered legal entity name is supplied. The script never guesses it.
- It was tested end to end on a disposable copy: `tsc`, the domain tests and the guard all passed afterwards.
- `e2e/brand-consistency.spec.ts` fails on any new hardcoded brand string, so the migration stays a configuration switch.

**Also in the package:**
- the asset spec for the identity engagement;
- the `ascervon.com` production snippet;
- the email DNS records;
- the canonical and sitemap behaviour;
- a list of 66 fictional example names to check before launch.

## 4. Portfolio approval status

**Approved and published:**

| Project | Kind |
| --- | --- |
| SignPro | Own product |
| AGNTEI | Own product |
| Biluxr | Own product |
| Reivesti | Own product |
| Prominent Cash Offer | Own product |
| LeadCommand | Internal build |
| Public-records data fabric | Internal build, architecture only |

AI trading infrastructure stays excluded: it has no route, listing or sitemap
entry.

**What each case study has:**
- the approved case-file hero;
- a gallery with a keyboard and touch lightbox;
- verified capabilities, each saying how it was checked;
- a drawn architecture;
- status, "Not verified", disclosure and "Left out before publishing";
- the services it used.

SignPro, AGNTEI and Biluxr also have the interactive walkthroughs proposed in
the studio.

**Images:** 68 published WebP captures, all from local runs on synthetic data
and labelled as such. Every redaction was applied. In my review I removed three
more captures:
- two generated city pages, to keep market names out;
- the LeadCommand seller inbox, which showed outreach replies even though the
  sellers are invented.

I checked every remaining capture against the research's fictional-name
substitutions. **Verified:** whole-page axe, CLS ≤ 0.006 at both widths, no
console errors, and `e2e/work-showcases.spec.ts`. Details: `PORTFOLIO.md`.

**Recommendation:** the three real-estate case studies (Prominent Cash Offer,
LeadCommand, data fabric) are published as approved. Consider holding them
until the credential incident is closed. This is a timing decision, on the
launch desk.

## 5. AI consultant activation package

See `CONSULTANT-ACTIVATION.md`.

- **Rules mode is production-ready.**
- **Model mode** is implemented, capped and budgeted. In this phase it gained:
  - portfolio references, each with its honest kind and never as client work;
  - technical explanations without promises;
  - preliminary scope;
  - routing to a consultation through the brief.
- **Evaluation set:** 20 scenarios. Every scenario now also checks that the
  consultant never claims clients.

**Founder-approved paid evaluation:** **Blocked.** This environment cannot pass
an Anthropic key to the session: network secrets are refused for Anthropic's
hosts, and an environment variable needs a new session. One command runs it
wherever a key exists: `scripts/consultant-eval-models.mjs`, for Haiku 5.5 and
Sonnet 5.5, under $0.50.

**Model quality, latency and cost remain unverified.** The test provider proves
only the harness.

## 6. End-to-end commercial workflow verification

Full table: `COMMERCIAL-WORKFLOW.md`. Eighteen transitions, each classified
Implemented / Integrated / Tested / Manual / Blocked / Production-ready, with
file and test evidence.

| Status | Transitions |
| --- | --- |
| Production-ready, automatic | Consultant (rules), brief, CRM, qualification and audit, proposal and acceptance, onboarding, workspace, isolation, delivery, reconciliation |
| Production-ready, manual by design | Discovery: reply with times. Signature: PDF plus recorded evidence; execution always by founder or executive. Invoicing: bank transfer recorded with its reference. Ongoing reports. |
| Gap | Consultant → Architect context |

**Built in this phase** (domain tests pass on SQLite and Postgres):

- **Milestone billing:** accepted-proposal milestones become a billing schedule; an accepted milestone raises a draft invoice.
- **Recurring plans:** monthly, quarterly or annual. Each cycle is a delayed outbox event, never run early, once per period. Pause, resume and cancel are revisioned.
- **Credit notes:** bounded by the invoice; they never refund.
- **Reconciliation report:** paid, unpaid, overdue and mismatched invoices; unmatched provider events; an optional read-only Stripe comparison. Test mode never counts as revenue.
- **Schema:** migration 0006.

**SignPro:** the real product is its v2 codebase, read without changing it. Its
public API covers this site's agreement step: scoped keys, idempotency, signing
links, evidence and signed webhooks. An adapter is built and **off unless
configured**:
- deterministic PDFs, so retries never create duplicates;
- the signing link is returned once and never stored;
- the webhook records evidence only, and a person records execution;
- a sandbox signature never executes a real agreement.

SignPro still needs, on its side: sending the link to the signer, a cancel
endpoint, a reviewed release of webhooks v2, and `livemode` on agreements. See
`SIGNPRO-INTEGRATION.md`.

**Minimum to serve the first paying customer:** everything exists, with a manual
path for each missing integration. What's missing is not code:
- counsel-reviewed terms;
- founder-approved prices;
- a business bank account.

No real transaction was processed. No price exists in code.

## 7. Commercial approval desk

The private commercial desk has a new default **Approve** view. It consolidates
the 21 earlier items into eleven decisions, in the brief's order:

1. Engagement classifications and bands.
2. Service price ranges: ready and conditional now; by-arrangement left unapproved.
3. Discovery pathways and fees.
4. Payment terms.
5. Recurring retainers.
6. AI usage pricing: an allowance, then a stated rate above it, with a cap and an early alert.
7. Minimum margins: a floor and a separate, higher target, entered privately. This resolves an earlier inconsistency between the two.
8. Discount authority.
9. Contract authority: the founder is the sole signatory, after counsel review.
10. Delivery capacity.
11. Operational commitments: business-hours support, first response in one business day, no uptime percentage of our own, no guaranteed outcomes.

Each decision has:
- a recommendation;
- the financial rationale;
- evidence tagged **S** (sourced, with URLs), **A** (assumption) or **P** (proposal);
- approve, approve-with-changes and defer buttons;
- a note.

"Approve all" asks for confirmation first.

Six items are listed as **resolved by policy**, needing no decision: the
assessment credit, small discounts, the Essential scope, rollover, the
scheduling provider and the AGNTEI build order. Approvals record intent. Prices
take effect only when entered in Workspace → Commercial model. **Unapproved:**
nothing has been decided yet.

## 8. AGNTEI workforce specification

See `AGNTEI-WORKFORCE.md`. Thirteen functions are merged into ten agents. QA
stays independent of engineering, and finance stays separate and read-only.

| Coverage today | Functions |
| --- | --- |
| Covered (code) | Engineering; QA |
| Partial | Most other functions |
| Missing | Sales qualification; client success; finance |

Each agent has:
- systems read and written, named by real modules;
- tools;
- permissions;
- an authority ceiling (all at level 0 now);
- human gates;
- escalation to the founder;
- measures.

**Activation phases:** 0, people only → 1, draft-only internal work → 2,
commercial drafts → 3, client delivery → 4, optional level-1 grant.

**Never automated** is a list in the specification, each item with what
enforces it.

**The integration blocker, website side:** resolved. A signed pull queue
(`/api/workforce/agntei/claim` and `/report`):
- HMAC-signed requests with single-use nonces;
- an allowlist of capabilities;
- returned work becomes a deliverable awaiting internal review;
- contact details stripped from briefs.

It is **off unless configured** and shown on Readiness.

**AGNTEI side:** it has no remote interface today (its API is local only).
Four additions are specified.

**Knowledge pack:** `scripts/agntei-knowledge.mjs` produces
`agntei-knowledge.json`, deterministic and content-hashed, and refuses any
currency figure. It contains services, workflows, gates, authority and
escalation, with no prices.

## 9. Production deployment runbook

See `DEPLOYMENT-RUNBOOK.md`. It covers:
- preconditions;
- the Postgres database via Hyperdrive;
- migrations;
- secrets, generated and stored without being displayed;
- non-secret and build-time variables;
- build and verification;
- deployment;
- the `ascervon.com` domain, TLS and redirects;
- email DNS;
- the first account;
- post-deploy checks;
- monitoring;
- backups and restore tests;
- rollback;
- rate limiting;
- authentication.

Production-equivalent behaviour was verified on local workerd (§11).
**Planned:** execution, after founder authorization.

## 10. Security incident status

**Escalated.** The private security desk opens on a Phase X escalation:
- a status board for all six credentials (affected systems, remaining exposure);
- the evidence required to close each;
- the usage audit for each;
- the impact assessment.

**All six remain open.** No revocation is recorded, and none is claimed.

**Direct impact on this application:** none found. **Indirect:** shared
accounts. Organisation-level secret scanning, 2FA and scoped tokens are launch
preconditions.

Details stay off this public repository by design.

## 11. Final engineering evidence

**Commits tested.** Code commit `7998721`. Documentation-only commits follow
it; the Postgres run, the Workers bundle and the production-mode run used the
build of `e7dcbbc`, whose code is identical. The e2e runner refuses a build
from any commit other than HEAD.

| Check | Result |
| --- | --- |
| TypeScript | 0 errors |
| ESLint | 0 errors, 218 warnings (224 at the start of the phase) |
| Domain tests, SQLite | 21/21 files |
| Domain tests, Postgres | 21/21 files |
| Production build | Passes |
| E2E, SQLite | **209 passed, 0 failed** (1 skipped: the evidence-capture step) |
| E2E, Postgres | **209 passed, 0 failed** (same skip) |
| Cloudflare Workers build | Passes |
| Local workerd, **production mode** | See below |
| Consultant, rules mode (20 scenarios) | 20/20 |
| Consultant, test provider (no cost) | 20/20; 28/28 model-path calls ok; 0 fallbacks |

**What the e2e suites cover:**
- authentication: sign-in, MFA and reset;
- authorization and tenant isolation;
- the full commercial lifecycle: inquiry → proposal → acceptance → agreement → onboarding → delivery → invoice;
- accessibility: axe on the home page and interior routes;
- reduced motion;
- responsive layout;
- navigation and every sitemap route;
- demonstrations;
- SEO and structured data;
- stylesheet integrity;
- catalog consistency;
- bundle boundaries;
- brand consistency;
- the seven portfolio case studies, and the unreleased entries returning 404.

**Production-mode run on local workerd.** Settings: `DEPLOY_ENV=production`,
Postgres, and generated secrets that were never displayed. The preview's
test-only variables were present and were ignored.

| Check | Result |
| --- | --- |
| Health | Reports `production`, Postgres reachable, 6 migrations |
| Public routes | 200 |
| Dev seed, AGNTEI queue | 404 (closed) |
| Unsigned SignPro webhook | Refused (503, not configured) |
| Cron without its secret | 401 |
| `/workspace` | Redirects to sign-in |
| Consultant | Answers in rules mode (the test provider is refused in production) |
| Headers | HSTS, CSP, frame, referrer, permissions and content-type headers present |

CSP design: public pages are prerendered and carry a static policy. Private
surfaces (workspace, portal, account, proposal links, sign-in) get a strict
per-request nonce policy.

The prerendered sitemap showed the placeholder origin when the site URL was
missing at build time. This confirms the runbook's rule: set
`NEXT_PUBLIC_SITE_URL` as a build variable.

**Performance (lab).** Final build against the fixed Phase IX build:
- **JavaScript:** about 40% less per page (desktop 388–412 KB → 208–259 KB).
- **CLS:** at most 0.004.
- **LCP:** at most 0.66 s on mobile with 4× CPU throttling, everywhere measured, including the new case studies. Re-measured with three runs: home 432 ms desktop and 504 ms mobile.

These are lab numbers. Field data starts after launch.

**Cleanup:** the temporary `.dev.vars` was deleted. Scratch databases were
dropped. Every server this phase started was stopped.

## 12. Consolidated launch checklist

The private **launch-readiness desk** groups fifteen gates into three tiers:

| Tier | Gates |
| --- | --- |
| **Before going live** | Security; production infrastructure; privacy policy; brand approval; trademark clearance; customer intake (needs one notification channel) |
| **Before the first paying customer** | Commercial pricing; legal documents; agreements (ready, manual); payments (manual ready; business identity needed); client onboarding (ready) |
| **After launch, optional** | Portfolio timing; AI consultant model mode; AGNTEI integration; customer acquisition beyond inbound |

## 13. Exact founder decisions required

1. Revoke the six exposed credentials, with evidence. This gates production launch.
2. Approve the production database provider (a recurring charge). Then authorize deployment and the DNS change.
3. Choose the launch name: Ascervon after clearance, or an interim launch under the current name.
4. Approve the brand assets. Record trademark clearance. Give the registered legal entity name and the wordmark casing.
5. Make the eleven commercial decisions on the commercial desk.
6. Engage counsel for the privacy policy, the terms, and the MSA, SOW and recurring agreement.
7. Set up the business identity: entity, bank account and tax.
8. Choose the email and notification setup: sending domain, inbox, DMARC address, or an alert webhook.
9. Stripe: live mode at launch, or bank transfer only.
10. Consultant: run the paid evaluation where a key can be set, then enable it or keep rules mode.
11. Timing of the three real-estate case studies.
12. Approve the AGNTEI specification and the acquisition pilot. Both can follow launch.

## 14. Post-launch development backlog

- The consultant's context carried into Project Architect.
- The SignPro signing link on the opportunity page, once SignPro's API release is reviewed.
- Stripe live payment links, and subscriptions for recurring plans.
- A booking page for discovery.
- Consultant model mode, after the evaluation.
- AGNTEI phase 1: draft-only QA, engineering and research on the studio's own work.
- Search Console and analytics on the final domain.
- Field performance monitoring: real-user LCP, CLS and INP.
- Industry content fixes from `../phase-ix/INDUSTRY-BRIEFS.md`.
- A workspace density pass for tap targets.
- An error-tracking service, and a weekly off-provider database dump.
