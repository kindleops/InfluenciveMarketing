# Commercial workflow — Phase X transition audit

Supersedes `docs/phase-viii/COMMERCIAL-WORKFLOW.md`. Every transition from a
visitor's first question to ongoing managed services, classified on six
separate axes, with the code and the tests that carry it. Line numbers are
from the working tree at the time of this audit.

**Legend**

| Axis | Meaning |
| --- | --- |
| **Impl** | Implemented: the code path exists and is reachable. |
| **Integr** | Integrated: talks to a real external system. "Adapter" = the boundary exists and is exercised against a fake; no live account has been verified. |
| **Tested** | An automated test proves it (named). Domain tests run on SQLite **and** Postgres (`node scripts/test-domain.mjs`, `TEST_DATABASE_URL=…`). |
| **Manual** | A person does this step by design (authority, judgement, or a channel we deliberately do not automate). |
| **Blocked** | Cannot work fully until the named external thing exists. "Config" = only keys/env are missing. |
| **Prod** | Production-ready: safe to use with a real paying client today, in the form stated. |

## Transition table

| # | Transition | Impl (where) | Integr | Tested | Manual | Blocked | Prod |
|---|---|---|---|---|---|---|---|
| 1 | Visitor → AI consultant | `src/components/consultant/ConsultantChat.tsx`, `/api/consultant`, rules engine in `src/server/consultant/` | Optional: model phrasing via Anthropic when `CONSULTANT_AI=on` + `ANTHROPIC_API_KEY`; rules-only otherwise | `e2e/consultant.spec.ts` "recommends from the catalogue, refuses to price, hands off to the brief", "ignores instructions aimed at it…", "the API rejects cross-origin posts…"; `tests/domain/consultant.cjs` | — | AI phrasing: config | **Yes** (rules mode); AI phrasing config-only |
| 2 | Consultant → Project Architect | Plain link only: `ConsultantChat.tsx:252` `<Link href="/architect">` | — | **Not tested** | — | — | **Gap (still true):** the Architect receives none of the consultant's context. `AiArchitect.tsx:56` and `ProjectArchitect.tsx:58` read only their own `sessionStorage` draft key; nothing reads the consultant's state. Not launch-blocking: the consultant's own hand-off (#3) goes straight to the brief with its summary. Owner: the consultant/architect workstream (outside this agent's files). |
| 3 | Consultant / Architect → structured brief | `ConsultantChat.tsx:145` `handoff()`; `AiArchitect.tsx:112–117` → `/start?from=architect`; origin labelled in `IntakeFlow.tsx:697` | — | `e2e/consultant.spec.ts` (hand-off), `e2e/intake.spec.ts` "produces a blueprint and hands it to the intake", `e2e/architect-ai.spec.ts` "…labelled, editable blueprint that reaches the CRM" | Visitor reviews and edits before sending | — | **Yes** |
| 4 | Brief → CRM opportunity | `/api/inquiry` (`route.ts:142`) → `crm.ts:146` `ingestInquiry` (dedupe by fingerprint, attribution) | Optional inquiry webhook / alert email (config) | `e2e/lifecycle.spec.ts` 1–2; `tests/domain/lifecycle.cjs` (duplicate detection); `tests/domain/consultant.cjs` (attribution) | — | Alert email: config (`RESEND_API_KEY`, `INQUIRY_TO_EMAIL`) | **Yes** (inquiries always saved; alerts optional) |
| 5 | Opportunity → qualification and audit | `handlers.ts:29` `inquiry.submitted` → `qualify`; `handlers.ts:49` → audit when a website exists | Public-site fetch (SSRF-guarded) | `e2e/lifecycle.spec.ts` 2; `tests/domain/lifecycle.cjs`; `tests/domain/ssrf.cjs` | Owner assignment and stage moves | — | **Yes** |
| 6 | Opportunity → discovery | `handlers.ts:66` "discovery-prep-assignment"; booking link `IntakeFlow.tsx:568` when `NEXT_PUBLIC_BOOKING_URL` is set | Booking page: external, none approved | `tests/domain/lifecycle.cjs` ("discovery prep assignment") | **Yes, by design:** a person replies with times / runs the call (`readiness.ts:101`) | Booking link: config (approved scheduling page) | **Yes, manual** (reply by email from the studio mailbox) |
| 7 | Discovery → proposal | `proposals.ts:161` create, `:212` review, `:245` approve (pricing authority, `catalog.ts`), `:274` share (hashed token link); approve and share also check the margin against the minimum gross margin (floor) and target gross margin when a delivery cost is entered (`commercial/margin.ts`) | — | `e2e/lifecycle.spec.ts` 3, 4, 4b; `tests/domain/lifecycle.cjs`; `tests/domain/commercial.cjs`; `tests/domain/margin-policy.cjs` | **Yes:** prices are entered and approved by people; no price exists in code | Proposal email: outbound email off by default; link copied by staff | **Yes** |
| 8 | Proposal → acceptance | `proposals.ts:354` `acceptProposal` (commercial acceptance, not a signature) | — | `e2e/lifecycle.spec.ts` 5; `tests/domain/lifecycle.cjs` ("cannot accept twice") | — | — | **Yes** |
| 9 | Acceptance → agreement (signature) | `handlers.ts:100` task; `agreements.ts:143` prepare; `:181` send (manual / test / **signpro**); `:358` execute (authority + evidence) | **SignPro adapter (new, Phase X)**: `signatures/signpro.ts`, `agreements.ts:200` `sendViaSignPro`, webhook `agreements.ts:264` + `/api/webhooks/signpro`. Disabled unless `SIGNPRO_API_URL` + `SIGNPRO_API_KEY` (+ `SIGNPRO_WEBHOOK_SECRET`) | `e2e/lifecycle.spec.ts` 6 (test adapter); `tests/domain/lifecycle.cjs`; **`tests/domain/signpro.cjs`** (fake SignPro server: idempotent create/party/send, resumable send, return-once link, verified webhook, sandbox never executes a real agreement, void revokes link) | **Yes:** execution is recorded by founder/executive (`agreement.execute`), always. Manual provider = studio sends the PDF and records signer, time, method, reference | Live SignPro: a SignPro deployment + API key + registered webhook (config), and the opportunity page change below. Not verified against a live SignPro | **Yes, manual** (manual provider + evidence). SignPro: **No** until verified live |
| 10 | Agreement → onboarding | `handlers.ts:114` `agreement.executed` → `delivery.ts:37` `startEngagement` (client org, project, milestones, checklist, invitation, kickoff assignment), then **`billing-schedule`** (new) | Invitation email via Resend only if `OUTBOUND_EMAIL=on` | `e2e/lifecycle.spec.ts` 7; `tests/domain/lifecycle.cjs` (idempotent replay); `tests/domain/billing-schedule.cjs` (schedule created once) | Invitation link shown to the operator while outbound email is off | Invitation email: config | **Yes** (operator sends the invitation link) |
| 11 | Onboarding → client workspace | `delivery.ts:187` `acceptInvitation`; `:224` `completeOnboardingItem` → project active, `client.onboarded` | — | `e2e/lifecycle.spec.ts` 8; `e2e/account-security.spec.ts`; `tests/domain/lifecycle.cjs` | — | — | **Yes** |
| 12 | Workspace isolation | Company-scoped queries everywhere (`projectOfClient`, `clientInvoices`, files) | — | `e2e/lifecycle.spec.ts` 9; `tests/domain/lifecycle.cjs`; `tests/domain/files.cjs`; `tests/domain/payments.cjs` (client scoping) | — | — | **Yes** |
| 13 | Execution → delivery and acceptance | `delivery.ts:248` add, `:259` submit (internal review gate), `:277` client decision → milestone done, `milestone.completed` (`:297`) | Workforce adapter (`WORKFORCE_ADAPTER`) optional | `e2e/lifecycle.spec.ts` 8, 8b, 8c; `tests/domain/lifecycle.cjs`; `tests/domain/projects.cjs` | Studio does the work; client approves | — | **Yes** |
| 14 | Delivery → invoice (one-off) | `billing.ts:127` draft, `:194` issue, `:229` hosted page, `:298` record payment, `:314` void, **`:348` credit (new)** | Stripe adapter (test mode by default; live only with `PAYMENTS_LIVE=on`). Hosted invoices; never charges, never refunds | `e2e/lifecycle.spec.ts` 10b; `tests/domain/payments.cjs`; **`tests/domain/billing-schedule.cjs`** (credits: manual and Stripe credit notes) | **Yes:** `invoice.issue` and `invoice.record_payment` need founder/executive | Live Stripe: keys + `PAYMENTS_LIVE` + webhook secret (config) | **Yes, manual** (invoice recorded here, sent from accounting, bank transfer recorded with reference) |
| 15 | Milestone accepted → milestone invoice | **New:** `payments/schedule.ts:114` `scheduleFromAgreement` (milestone lines → schedule items, linked to project milestones by name or exact order), `:235` `invoiceAcceptedMilestone` on `milestone.completed` (`handlers.ts:133`) | Same as #14 when issued as a hosted page | **`tests/domain/billing-schedule.cjs`** | Draft raised automatically; a person issues it (unless the founder sets `invoice.issue` to auto) | — | **Yes** (drafts only; issuing stays with authority) |
| 16 | Payment → reconciliation | `billing.ts:411` verified, de-duplicated Stripe webhooks (`webhook_events`); `:287` sync; **new** `payments/reconciliation.ts:127` report (paid / unpaid / overdue / mismatched, unmatched provider events, optional read-only Stripe comparison) on `/workspace/billing` | Stripe (adapter) | `tests/domain/payments.cjs` (signature, replay, idempotency, test-mode never revenue); **`tests/domain/billing-schedule.cjs`** (categories, credits, provider comparison, unmatched event) | Discrepancies are fixed by a person (sync, record, credit, void) | Live webhook: config | **Yes** |
| 17 | Delivery → managed service (recurring) | Recurring agreement terms (`agreements.ts:75` `renderAgreement`, kind `recurring`); **new** billing plans: `schedule.ts:303` create, `:339` pause/resume/cancel (revisioned), `:361` `runBillingCycle`; each cycle is a scheduled `billing.cycle_due` outbox event (`events.ts` `emit({notBefore})`) run by `/api/internal/events/run` | In live mode each cycle's invoice is a Stripe hosted invoice; no subscription, no stored card | **`tests/domain/billing-schedule.cjs`** (cycles, never early, once per period, pause/resume staleness, quarterly catch-up, adopting a hand-recorded retainer, auto-issue only under an auto policy); `tests/domain/recurring.cjs` (terms) | Issuing each cycle's draft (by policy); the monthly report | Scheduled runs: `CRON_SECRET` + scheduler (config). Without it, due cycles run on the next request that drains the outbox | **Yes** (drafts each cycle; a person issues) |
| 18 | Ongoing management | Project updates, messages, approvals, reports in the client workspace | — | `e2e/portal.spec.ts` | **Yes:** monthly report written by a person | — | **Yes, manual** |

### Note on #2 (known gap)

Re-checked for this audit: still true. The consultant's summary carries into
the brief (`handoff()`), but the "Plan it with the Project Architect" link
opens the Architect empty. Closing it means the consultant writing its slots
to the Architect's draft key (or a query parameter the Architect reads) and an
e2e step proving it; those files belong to another workstream.

### Changes needed outside this agent's files (for the lead)

1. **Opportunity page / actions** (`src/app/workspace/(app)/opportunities/actions.ts:222`, `[id]/page.tsx:830`):
   `sendForSignature` now returns `{ signingUrl, expiresAt }` for SignPro. The
   action discards it and says "Send the document through the studio's own
   process". It should show the link once (with "SignPro sent nothing; deliver
   it to the signer") and offer `reissueSignProLink`. `recordExecutionAction`
   requires typed evidence for every non-test provider; for `signpro` it
   should skip the fields (the domain ignores typed evidence and uses
   SignPro's verified evidence).
2. **Readiness copy**: `src/server/readiness.ts:115` ("SignPro has no supported
   signature API yet") and `src/server/config.ts` `UNIMPLEMENTED` signature row
   ("no SignPro variables are defined") are now stale; the adapter and three
   `SIGNPRO_*` variables exist (registered in the manifest). Suggested status:
   "adapter built, awaiting a live SignPro deployment".
3. **Portal**: credits reach the client through `clientInvoices`
   (`amountCreditedCents`, and the payment note "… · $25.00 credited"); the
   portal source (`src/portal/source/db.ts:532`) passes the note through
   unchanged. A dedicated credit line would need that file.

### Margin policy: floor and target

Margin is never one number. A founder sets two separate values on Workspace →
Commercial model → Margin policy, both "not set" until entered (no value is in
code):

- **Minimum gross margin (floor)**: the lowest margin any quote may carry
  without a recorded founder exception.
- **Target gross margin**: what pricing aims for.

At transition #7 a proposal with an estimated delivery cost is checked on its
final total (after any discount written into its lines): below the floor it
cannot be approved or shared without a founder's margin exception (voided if
the total or cost is edited afterwards); between the floor and the target it
proceeds with a warning; with no cost entered it proceeds and shows "margin
not checked". The revenue center compares measured gross margin with both.
Founder decisions that reach the application from the private desk, and their
append-only audit, are described in `docs/phase-x/DECISIONS-WORKFLOW.md`.
Tests: `tests/domain/margin-policy.cjs`, `tests/domain/founder-decisions.cjs`.

## Minimum to serve the first paying customer

What must work, and how each piece can be run when its integration is absent.

| Capability | Exists | Run it as | Missing / config only |
| --- | --- | --- | --- |
| Receive the brief and see it in the CRM | Yes (#3–5) | Automatic | Alert email is config (`RESEND_API_KEY`, `INQUIRY_TO_EMAIL`); without it, check Opportunities daily |
| Book discovery | Yes (#6) | **Manual:** reply from the studio mailbox with times; the discovery task is created automatically | A booking page (config: `NEXT_PUBLIC_BOOKING_URL`) |
| Proposal → acceptance | Yes (#7–8) | Price and approve in the workspace; copy the share link into an email | Proposal email is config (`OUTBOUND_EMAIL=on` + verified domain) |
| Agreement signature | Yes (#9) | **Manual fallback:** prepare the agreement, export/print it, have it signed (PDF e-signature tool or wet ink), record signer, time, method and reference; founder/executive records execution | SignPro: adapter built; needs a SignPro deployment, an `sk_live_` key, a registered webhook endpoint and the opportunity-page change above |
| Onboarding invite | Yes (#10–11) | Copy the invitation link shown to the operator into an email | Invitation email is config |
| Client workspace | Yes (#11–13) | Automatic, tenant-isolated | — |
| Invoice → payment | Yes (#14–16) | **Manual:** record the invoice, send it from the accounting system, client pays by bank transfer, record the payment with the bank reference (founder/executive) | Stripe hosted payment link: config (`STRIPE_SECRET_KEY` live + `PAYMENTS_LIVE=on` + `STRIPE_WEBHOOK_SECRET`, webhook endpoint `/api/webhooks/stripe`, API version 2024-06-20). Test mode works with an `sk_test_` key and never counts as revenue |
| Milestone and recurring billing | Yes (#15, #17) | Drafts raised automatically; a person issues each | `CRON_SECRET` + a scheduler for cycles on their date (otherwise on the next request) |
| Credits, voids, reconciliation | Yes (#14, #16) | Workspace → Billing | — |
| Legal templates | Templates exist, labelled "for review by counsel" | Counsel reviews the SOW / recurring terms before first use | **Missing:** counsel-approved terms (not a code task) |
| Approved prices | Catalog and pricing policies exist, unapproved by default | Founder approves pricing policies / enters proposal lines | **Missing:** approved prices (deliberately not in code) |

Nothing else is required: every external integration above has a manual path
that the system already records, attributes and audits.

## Payments preparation — what was verified and what was added

All of it test mode or adapter-only; no real transaction was made.

| Capability | State | Evidence |
| --- | --- | --- |
| Issue (manual) | Existed, verified | `billing.ts:194`; `payments.cjs`, e2e 10b |
| Send link (Stripe hosted invoice) | Existed, verified | `billing.ts:229`; `payments.cjs` (customer → invoice → line → finalize, idempotency keys, never `/send`, no charge) |
| Mark paid | Existed, verified | `billing.ts:298` (manual, reference required, authority); webhook `invoice.paid` (`:466`) |
| Void | Existed, verified | `billing.ts:314` (also voids the Stripe page) |
| **Credit** | **Added** | `billing.ts:348` `creditInvoice`: authority `invoice.issue`, bounded by amount − credits − refunds; Stripe credit note (`payments/stripe.ts` `createCreditNote`: `amount` on an open invoice, `credit_amount` on a paid one; never a refund); `credit_notes` table; revenue reports `credited` and nets outstanding; client sees the credit in the payment note. Test: `billing-schedule.cjs` |
| **Milestone billing** | **Added** | Proposal `milestone` lines → `billing_schedule_items`; raised on `milestone.completed`; deduplicated with the manual milestone path (same description). Test: `billing-schedule.cjs` |
| **Recurring billing** | **Added** | `billing_plans` (cadence monthly/quarterly/annual, anchor day ≤ 28, next invoice date, revision); one draft per plan and period (unique index); scheduled outbox events; pause/resume/cancel. Live mode maps to a Stripe hosted invoice per cycle (no Stripe subscription: no stored card, no automatic charge). Test: `billing-schedule.cjs` |
| **Reconciliation** | **Added** (webhook matching existed) | Webhooks matched to invoices by `provider_ref` (then metadata only for an invoice we pushed), replay ledger unique per event id, state set not incremented. New report categorises every issued invoice, lists unmatched/failed provider events, optionally compares with Stripe (GET only). Test-mode rows listed, never totalled. Tests: `payments.cjs`, `billing-schedule.cjs` |
| **Bank transfer pathway** | **Added** (prepared, not activated) | `payments/bank-transfer.ts`: remittance from `BANK_TRANSFER_INSTRUCTIONS` (secret, configuration only), invoice number as the reference, per-invoice `payment_methods` (bank transfer, Stripe page, both; migration `0007_invoice_payment_methods`), shown in the portal and the invoice email, never on test records, "contact us" when unset. End to end: `docs/phase-x/PAYMENTS.md`. Test: `bank-transfer.cjs` |
| Test-mode money is never revenue | Kept; one rule tightened | `revenue()` excludes test rows, test companies and `stripe_test`; the "paid with zero recorded = full amount" fallback now applies only to manual invoices, so a Stripe invoice zeroed by a credit note is never counted as collected |

Schema: migration `0006_billing_schedules` (`src/server/db/schema.ts`), one
statement set valid in SQLite and Postgres: `billing_plans`,
`billing_schedule_items`, `credit_notes`, `invoices.plan_id/period/schedule_item_id`
(+ partial unique index on plan and period), `agreements.provider_ref`.

Event outbox: `emit()` takes `notBefore`; a held event is never run by a
request-scoped drain, including a drain by id (`events.ts`). New event types:
`billing.cycle_due`, `signature.completed`.
