# Commercial workflow — transition audit

Each transition, what carries it, and what proves it. **Tested** means an
automated test passes on every run (SQLite and Postgres); **manual** means a
person does it by design; **external** means it needs a live third-party
account that is not connected.

| # | Transition | Mechanism | Status | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Visitor → solutions consultant | Header "Ask", mobile menu, `/intelligence`, demo chapters, industry systems | Tested | `e2e/consultant.spec.ts` |
| 2 | Consultant → Project Architect | Link from the consultant's summary; the Architect does not yet receive the consultant's context | Link present, not separately tested | `ConsultantChat.tsx`; the planner itself is tested in `e2e/intake.spec.ts` |
| 3 | Consultant / Architect → structured brief | Summary or blueprint carried into `/start`, labelled by origin | Tested | `e2e/consultant.spec.ts`, `e2e/intake.spec.ts` ("produces a blueprint and hands it to the intake") |
| 4 | Brief → CRM opportunity | `/api/inquiry` → `ingestInquiry`; source attributed (consultant, architect, page) | Tested | `e2e/lifecycle.spec.ts` 1–2; `tests/domain/consultant.cjs` (attribution) |
| 5 | Opportunity → qualification and audit | Rules-based qualification; public-site audit | Tested | `e2e/lifecycle.spec.ts` 2 |
| 6 | Opportunity → discovery | "Prepare discovery" assignment for a person; booking link if `NEXT_PUBLIC_BOOKING_URL` is set, else a reply with times | Manual (by design); booking link **external** until a scheduling page is approved | `src/server/handlers.ts`; intake confirmation |
| 7 | Discovery → proposal | Proposal drafted from catalog modules; pricing checked against approved policies; approval by authority | Tested | `e2e/lifecycle.spec.ts` 3–4b |
| 8 | Proposal → acceptance | Client accepts on a secure link (commercial acceptance, not a signature) | Tested | `e2e/lifecycle.spec.ts` 5 |
| 9 | Acceptance → agreement | Agreement sent and executed by an authorized role | Tested with the **test** signature adapter; live e-signature **external** | `e2e/lifecycle.spec.ts` 6 |
| 10 | Agreement → onboarding | Client organisation, project, milestones, checklist and invitation created automatically | Tested | `e2e/lifecycle.spec.ts` 7 |
| 11 | Onboarding → private client workspace | Invitation accepted, onboarding completed, MFA available | Tested | `e2e/lifecycle.spec.ts` 8, `e2e/account-security.spec.ts` |
| 12 | Workspace isolation | Another client sees none of it | Tested | `e2e/lifecycle.spec.ts` 9, `tests/domain/files.cjs` and others |
| 13 | Execution → delivery | Deliverables, internal review, client approval; files reviewed before release | Tested | `e2e/lifecycle.spec.ts` 8–8c |
| 14 | Delivery → invoicing | Invoice issued and paid in test mode; never counted as revenue when test | Tested with the **test** payment adapter; live payments **external** | `e2e/lifecycle.spec.ts` 10b |
| 15 | Delivery → managed service | Managed services listed publicly; recurring pricing methods in the catalog (`managed_automation`, `maintenance`, `seo`, `monthly_retainer`) | Proposal and invoicing paths tested; a recurring-billing cycle on a live account is **external** | `/managed-services`, `src/server/catalog.ts` |

## Not built, recorded rather than faked

- A connected scheduling product. The confirmation and the discovery task
  work without it; the booking link is one variable once a scheduling page is
  approved.
- Live e-signature, live payments and email delivery are adapter-ready and
  tested with labelled test adapters; each needs its account connected and
  verified before launch (see the readiness page in the workspace).
- AGNTEI execution of commercial roles (see `AGNTEI-COMMERCIAL.md`).
