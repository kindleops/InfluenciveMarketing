# Phase III — implementation tracker

> Phase IV continues in `docs/phase-iv/TRACKER.md` (production infrastructure, security hardening, intelligence, application experience). This file remains the record of the Phase III lifecycle.

The durable record of what exists, what is verified, what is partial,
blocked or planned. Update it in the same commit as the work it describes.
Statuses: **Verified** (automated test covers it), **Done** (built,
exercised manually), **Partial**, **Blocked** (needs something outside the
codebase), **Planned**.

Last updated: 2026-12-08.

## 1. Infrastructure audit (start of Phase III)

| Area | Finding at start | Status now |
|---|---|---|
| Framework | Next.js 16.3 App Router, React 19, TypeScript, CSS Modules | unchanged |
| Hosting | No Vercel project for this site exists in the connected Vercel team. Code anticipates Vercel (`VERCEL_ENV` checks). | **Not deployed** |
| Database | None. Portal ran on in-memory fixtures. | Postgres (prod) / SQLite (local, tests) — `src/server/db` |
| Supabase | One project exists (`real-estate-automation`) belonging to another product. Not used: this company's data must not live in another product's database. | — |
| Auth | None (portal had a demo role cookie for fixtures). | Sessions + roles — `src/server/auth` |
| API routes | `/api/inquiry` (validation, honeypot, webhook/Resend delivery) | + persistence, rate limit; `/api/internal/events/run`, `/api/internal/dev/seed` |
| Email | Resend via env, inquiry-to-studio only; unconfigured | unchanged; client email gated by `comms.ts` policy + `OUTBOUND_EMAIL=on` |
| Storage (files) | None | **Blocked** — no storage provider; deliverables carry https links |
| AI provider | None configured | Rules-based qualification, planning and drafting, labelled as such |
| Analytics / Search Console | None | **Blocked** — needs accounts and credentials |
| CRM / admin | None | `/workspace` |
| Agents | Marketing demos only (labelled illustrative) | Workforce adapter boundary (`src/server/workforce.ts`) |
| Placeholder contact | `studio@example.com` rendered sitewide | Removed; `NEXT_PUBLIC_CONTACT_EMAIL`, links hidden while empty |
| `NEXT_PUBLIC_SITE_URL` | `https://example.com` default | **Blocked** — needs the real domain |

## 2. Architecture

```
Public site ── /api/inquiry ──► ingestInquiry ──► events (outbox) ──► handlers
   │                               │                                   │
   │                               ▼                                   ▼
   │                         companies / contacts /            qualification, audit,
   │                         opportunities / inquiries         notifications, assignments
   ▼
/p/[token]  (client proposal, token = credential)      /portal  (client sessions, one company)
/workspace  (staff sessions, role capabilities)        /api/internal/events/run (cron, CRON_SECRET)
```

- **One schema, two drivers** (`src/server/db`): portable SQL; migrations in `schema.ts` (append-only).
- **Domain services** (`src/server/*.ts`) hold every rule and authorization check; pages and actions are thin.
- **Activity log** (`activities`) is the single timeline and audit trail; `visibility = client` entries appear in the portal.
- **Events** (`events`, `executions`): idempotent keys, claiming, per-handler success tracking, exponential backoff, dead-letter after 5 attempts.
- **Authority policy** (`policy.ts`): routine / delegated / material actions × auto / draft-only / approval / deny, founder-overridable.

## 3. Feature status

### Priority 0 — production readiness
| Item | Status | Where / evidence |
|---|---|---|
| Repository + infrastructure audit | Done | §1 |
| Placeholder contact removed | Done | `src/config/brand.ts` |
| Inquiry persistence (before notification) | Verified | `src/app/api/inquiry/route.ts`, domain lifecycle test, e2e |
| Duplicate detection (same request within 24 h; existing contact with open opportunity) | Verified | `crm.ts ingestInquiry` |
| Test-record isolation (reserved domains .invalid/.test/example.* auto-flagged; excluded from revenue and live reporting) | Verified | `isReservedEmail`, `reports.ts`, `billing.ts` |
| Rate limiting (inquiry 6/10 min/IP; sign-in 20/15 min/IP + 8/15 min/email) | Done | `ratelimit.ts` |
| Notifications: honest saved-vs-delivered response | Done | route + `IntakeFlow.tsx` |
| Authentication + authorization | Verified | `src/server/auth`, `src/server/next/auth.ts` |

### Priority 1 — commercial foundation
| Item | Status | Where |
|---|---|---|
| Companies, contacts, opportunities, inquiries, tasks, notes | Verified (domain) | `crm.ts` |
| Lifecycle with per-engagement paths, entry checks, recorded exceptions | Verified (domain) | `lifecycle.ts`, `moveStage` |
| Qualification with provenance (provided / verified / inferred / unknown) | Verified (domain) | `qualification.ts` (method `rules-v1`) |
| Workspace UI: pipeline, opportunities, opportunity workspace, audit report, companies, contacts, tasks | Verified (e2e lifecycle) | `src/app/workspace/(app)/*` |

### Priority 2 — intelligent sales
| Item | Status | Where |
|---|---|---|
| Public website audit (robots → homepage → sitemap; SSRF guard; unknowns) | Verified (domain, fixture site) | `audit.ts` |
| Project Architect → blueprint carried into opportunity | Verified (domain) | `ingestInquiry` stores `blueprints` |
| Project Architect 2.0 (natural-language + AI architecture canvas) | **Planned** — needs an AI provider; the rules-based planner remains and is labelled | — |
| Internal solution architect workspace | **Partial** — blueprint view on the opportunity; no dedicated editor | — |
| Proposal engine: 9 modules, draft from records, versions, approval under policy, secure expiring link, view tracking, feedback, acceptance (not a signature), decline, withdraw | Verified (domain) | `proposals.ts` |
| Proposal PDF | Done — browser print stylesheet ("Save as PDF") | `/p/[token]` |

### Priority 3 — client & delivery
| Item | Status | Where |
|---|---|---|
| Agreements: templates (SOW, MSA, NDA, change order, recurring), signature providers manual / test, execution only with evidence by authorized roles | Verified (domain) | `agreements.ts` |
| SignPro integration | **Blocked** — no verified SignPro API or credentials; boundary returns a clear refusal | `providerStatus("signpro")` |
| Onboarding from executed agreement (client status, project from template, milestones, pre-filled checklist, invitation, kickoff assignment), idempotent | Verified (domain) | `delivery.ts startEngagement` |
| Client portal on real data, tenant-scoped; sign-in; invitations; onboarding answers; approvals | Verified (e2e lifecycle step 8–9) | `src/portal/source/db.ts` |
| Deliverables → client approval → milestone progression → delivered | Verified (domain) | `decideDeliverable` |
| Messages (studio ↔ client threads) | Done (domain) | `postMessage`, `startThread` |

### Priority 4 — operational automation
| Item | Status | Where |
|---|---|---|
| Event outbox, handlers, retries, dead-letter, execution history | Verified (domain) | `events.ts`, `handlers.ts` |
| Scheduled runner | Done — needs `CRON_SECRET` and a scheduler | `/api/internal/events/run` |
| AGNTEI workforce integration | **Blocked** — no AGNTEI API contract/credentials available; adapter boundary + test adapter | `workforce.ts` |
| Executive command center (real counts, empty states, decisions first) | Done | `/workspace`, `reports.ts` |
| Communications policy (sent only on provider 2xx; drafted/skipped/blocked recorded) | Verified (domain: test companies never emailed) | `comms.ts` |

### Priority 5 — revenue & growth
| Item | Status | Where |
|---|---|---|
| Invoices (manual records), issue/payment under policy, revenue classification | Done (domain) | `billing.ts` |
| Payment provider (charges, refunds) | **Blocked** by design — policy `deny` until a verified provider (e.g. Stripe) is integrated | `policy.ts` |
| Search Console / analytics integration, search intelligence SaaS boundary | **Planned** | — |
| First-party case studies (AGNTEI, LeadCommand, SignPro, Reivesti) | **Blocked** — need owner-approved descriptions, screenshots and evidence; drafts stay unpublished | `src/content/work.ts` |

### Priority 6 — refinement
| Item | Status |
|---|---|
| Cinematic refinement of the public site | Planned (Phase II motif and lighting are in place) |
| Security test suite (cross-tenant, privilege escalation) | Verified (security + lifecycle specs, domain test) |

## 4. Security model
- Sessions: 32-byte random tokens, stored as SHA-256; httpOnly, SameSite=Lax, Secure in production; 14-day expiry; revocable.
- Passwords: scrypt (N=16384, r=8, p=1), ≥ 12 characters, constant-work verification.
- Every workspace page and action calls `requireStaff(capability)`; every domain mutation re-checks (`assertStaff`).
- Client access is scoped to one company per session (`memberships`); every client-side write re-checks the company.
- Proposal links: 24-byte tokens stored hashed, expiring, revocable (withdraw), serve only the approved version.
- Server Actions: Next.js Origin/Host check; route handlers check origin where state changes (`sameOrigin`).
- SQL: parameterized everywhere; dynamic column names only from allow-lists.
- Audit engine: public http(s) only, private/loopback/link-local blocked on every redirect hop, 3 requests, timeouts, size caps.
- Untrusted content (inquiries, audited pages) is never executed or passed to a model; nothing acts on instructions inside it.
- Known gaps: no MFA; no password reset flow (founder can re-issue invitations; staff password reset is **Planned**); no file storage; DNS-rebinding hardening for the audit fetch is partial.

## 5. Verification log
| Date | What | Result |
|---|---|---|
| 2026-12-08 | Domain lifecycle test (SQLite + Postgres 16): inquiry → duplicate → opportunity → qualification → audit → stage checks → proposal (pricing, approval authority, share, view, version pinning, question vs change request, accept) → agreement (test adapter, evidence, authority) → project → invitation → onboarding → deliverable approval → milestone → command center; cross-tenant and role refusals | Pass |
| 2026-12-08 | `e2e/lifecycle.spec.ts` — the acceptance scenario through the real UI (10 serial steps, production build, SQLite): Architect → inquiry → CRM (context, qualification, audit report) → stages with checks → proposal draft/price/approve/share → client page accept → TEST agreement (sales refused, founder executes) → automatic onboarding/project/invitation → client joins, onboards, approves → second client isolation → project + command center | Pass |
| 2026-12-08 | `e2e/security.spec.ts` — auth redirects, wrong password, open redirect, role routing, cookie flags, setup closed, internal endpoints, unknown tokens, inquiry persistence, duplicate, too-fast, rate limit | Pass |
| 2026-12-08 | Full Playwright suite (82 tests + 1 capture-only) on the production build, after review fixes: reserved-domain inquiries auto-flagged as test records; stricter proposal placeholders; "accepted, awaiting signature" excludes executed; client onboarding answered through the portal in the acceptance run | Pass |

### Evidence capture
`SHOT_DIR=/path npx playwright test e2e/lifecycle.spec.ts --config playwright.record.config.ts`
records the acceptance run (video per participant) and saves a full-page screenshot at each step plus phone-width views.

## 6. Next priorities
1. Configure production: Postgres `DATABASE_URL`, `SETUP_TOKEN`, real domain, contact email, Resend sender, `CRON_SECRET`; create the Vercel project.
2. AI provider for Project Architect 2.0 and drafting assistance (schema-validated, labelled, grounded in records).
3. AGNTEI API contract → implement the `agntei` adapter against it.
4. Search Console + analytics connections → client reporting and acquisition attribution.
5. Staff password reset and MFA.
