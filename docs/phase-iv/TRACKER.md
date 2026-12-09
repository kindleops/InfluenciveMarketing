# Phase IV — implementation tracker

Production infrastructure, intelligence activation and the application experience.
Continues `docs/phase-iii/TRACKER.md` (still the reference for the Phase III
lifecycle). Update this file in the same commit as the work it describes.

Statuses: **Verified** (automated test covers it) · **Done** (built, exercised, no
automated test) · **Implemented, unverified** (built; needs a real provider or a
deployment to prove) · **Blocked** (needs something outside the codebase) · **Planned**.

Last updated: 2026-12-09.

## 1. State at the start of Phase IV (verified 2026-12-09)

| Check | Finding |
|---|---|
| Branch / head | `claude/website-elite-redesign-ser92e` at `44e2d6b`, in sync with origin |
| Migrations | 0001, 0002 |
| Tests | Domain lifecycle (SQLite + Postgres) and 82 Playwright tests passing |
| Vercel | One team, "Real-Estate-Automation" (`team_Qa2…`); the project list visible to this session is empty. No project for this site. |
| Supabase | One organization, "REI Automation", on the **Pro plan (pay-as-you-go)**; one project, `real-estate-automation`. Not used: another product's database. A new project there adds compute cost. |
| AGNTEI (`kindleops/agntau`) | Real, persisted, local-first command center for AI coding agents. HTTP API binds to **127.0.0.1** with a single per-launch operator token; `POST /api/tasks` needs a local git `repoId`; **no idempotency keys, no external ids, no outbound webhooks**; hosted cloud control plane designed but **dormant**. |
| SignPro (`kindleops/signpro`) | A client-only React prototype: **no API, no machine auth, no webhooks**; "signature" is typed initials. Its repository **commits a Supabase anon key and an OpenAI API key in `.env`** (also shipped to the browser) — rotate that key. |
| AI / Stripe / Resend credentials | None in this environment. |

## 2. Architecture decisions

| Decision | Why |
|---|---|
| No new infrastructure created by the agent | Both available accounts belong to the real-estate business; Supabase additions are paid. Creating them is a founder decision (§9). Everything is ready to deploy the moment they exist (`docs/phase-iv/RUNBOOK.md`). |
| One environment manifest (`src/server/config.ts`) | Every variable's purpose, scope, sensitivity, format and failure behaviour in one place; drives the Integrations screen, readiness gates and `docs/phase-iv/ENVIRONMENT.md`. A key never shows as "connected" without a successful live check. |
| Explicit test classification on every derived row | `is_test` copied at creation (`classify()`), backfilled in 0003; preview deployments only create test data; reports filter row **and** company flags. |
| Files in the database (base64, ≤ 4 MB) | Private, transactional, zero extra provider; Vercel caps request bodies at 4.5 MB anyway. Storage interface ready for an object-store driver with signed URLs. |
| Quarantine instead of malware scanning | No scanning provider exists; client uploads wait for a person's release. |
| AI provider via `fetch`, no SDK | No new dependency; structured outputs validated by our own schema checker; ledger of every run with tokens and cost; budget refuses calls before sending. |
| AGNTEI and SignPro: honest boundaries | Neither exposes a usable remote interface; adapters refuse with the exact missing interfaces rather than pretend. |
| Stripe over REST, test mode by default | No SDK; live keys refused unless `PAYMENTS_LIVE=on`; hosted invoices only — no charges or refunds initiated by the system. |
| CSP without nonces (for now) | Static rendering is preserved; `'unsafe-inline'` scripts remain the known weakness (§7). |

## 3. Implemented functionality

### Infrastructure & configuration
| Item | Status | Where |
|---|---|---|
| Migration 0003 (MFA, resets, test flags, files, AI ledger, briefs, catalog, policies, comments, notifications, webhooks, integration checks, saved views, recents, risks, change requests, indexes) | Verified (SQLite + PG 16) | `src/server/db/schema.ts` |
| Migration 0004 (list/timeline indexes) | Verified | same |
| Postgres: prepared statements off (poolers), TLS default for remote hosts | Done | `src/server/db/postgres.ts` |
| `npm run db:status / db:migrate / db:verify` | Verified locally | `scripts/db.mjs` |
| Backup + restore drill (pg_dump → pg_restore → status → verify → identical counts) | Verified locally 2026-12-09 | RUNBOOK §3 |
| Environment manifest (35 variables) + generated doc | Done | `src/server/config.ts`, `docs/phase-iv/ENVIRONMENT.md` |
| Integrations health screen with read-only live probes (DB, Resend domains, Anthropic models, Stripe balance) | Done; probes unverified without keys | `/workspace/integrations` |
| Launch readiness gates computed from config + evidence | Done | `/workspace/readiness`, `src/server/readiness.ts` |
| Daily cron (`vercel.json`), runner records last run, retention purge | Verified (domain) | `src/app/api/internal/events/run`, `src/server/retention.ts` |
| Production deployment, production/preview databases | **Blocked** — founder decision | §9 |

### Security
| Item | Status | Where |
|---|---|---|
| Password reset: hashed single-use 30-min tokens, no enumeration, limits, sessions ended | Verified (domain + e2e) | `src/server/auth/recovery.ts`, `/account/*` |
| TOTP MFA: sealed secrets (AES-256-GCM), hashed recovery codes, replay protection, session gating | Verified (domain + e2e) | `src/server/auth/mfa.ts` |
| Founder/executive MFA required in production builds | Verified (domain) | `requireStaff`, `MFA_ENFORCEMENT` |
| Session list / revoke / sign out others; password change ends other sessions | Verified (e2e) | `/workspace/account/security` |
| Leadership-issued one-time reset links | Verified (domain) | same |
| SSRF: connect-time DNS checks (no rebinding window), IPv4/IPv6 + embedded-IPv4 ranges, metadata, redirects, deadline, decompressed cap, text-only | Verified (domain) | `src/server/net/safeFetch.ts` |
| Security headers; noindex on private routes and all non-production deployments; robots | Verified (e2e) | `next.config.ts`, `src/app/robots.ts` |
| Webhooks: Stripe + Svix signatures, 5-min tolerance, replay ledger | Verified (domain) | `src/server/webhooks.ts` |
| Files: type + content validation, quarantine, tenant checks on every download, attachment + nosniff + sandbox CSP | Verified (domain + e2e) | `src/server/files.ts`, `/api/files` |
| Data retention policy | Done | `src/server/retention.ts` |

### Application experience
| Item | Status | Where |
|---|---|---|
| Design system primitives (PageHeader, Tabs, Empty, Stat, Badge, Skeleton…) | Done | `src/components/workspace/ui.tsx` |
| Shell: collapsible sidebar, role-filtered nav, breadcrumbs, ⌘K palette (scoped search + recents), bell, shortcuts, mobile nav; topbar brand overlap and mobile sheet overflow fixed | Done (e2e exercises navigation; screenshots reviewed) | `src/components/workspace/shell/*` |
| Command center 2.0: commercial / delivery / intelligence / executive authority, live vs test | Verified (e2e + domain) | `/workspace`, `src/server/reports.ts` |
| Notification center: aggregation, read/resolve, preferences | Verified (domain) | `src/server/notifications.ts` |
| CRM 2.0: pipeline with stage requirements and blocked-move reasons, filters, saved views, opportunity workspace sections, contact detail | Verified (domain + e2e) | `src/app/workspace/(app)/{pipeline,opportunities,…}` |
| Proposal editor: ordering, catalog modules, version compare, review comments, approval history, provenance | Verified (domain + e2e) | `proposals/[id]` |
| Service catalog (14 services, no prices) + commercial policies enforced at approval | Verified (domain) | `src/server/catalog.ts`, `/workspace/catalog` |
| Client portal 2.0 on engagement data; client/studio-owned onboarding; documents; billing with payment links | Verified (e2e) | `src/app/portal/*` |
| Project OS: workstreams, timeline, board, risks, scope changes with authority, derived status with definitions, internal review gate | Verified (domain + e2e) | `projects/[id]`, `src/server/projects.ts` |

### Intelligence
| Item | Status | Where |
|---|---|---|
| Provider abstraction, versioned prompts, schema validation, retries, timeouts, ledger, budget, cost rollups | Verified with a fake transport and test provider | `src/server/ai/*` |
| Live Anthropic calls | **Implemented, unverified** — no ASCNDIX key | — |
| Project Architect 2.0 (public endpoint, limits, canvas, editable, preserved into CRM) | Verified (domain + e2e, test provider) | `/api/architect`, `src/components/architect/*` |
| Opportunity intelligence briefs (editable, versioned, cited, never replaces rules qualification) | Verified (domain, test provider) | `src/server/intelligence.ts` |
| Business Audit 2.0 findings (evidence, source, severity, confidence, fact vs estimate) | Verified (domain) | `src/server/audit-findings.ts` |
| AI proposal drafting through existing approval rules; approved prices only | Verified (domain, test provider) | `ProposalAiDraft` |

### Integrations
| Item | Status |
|---|---|
| Stripe test-mode invoices, hosted payment links, webhook sync, revenue distinctions incl. refunds | Verified with fake transport; **unverified against Stripe** (no key) |
| Resend templates (10), delivery states from verified webhooks | Verified (domain); **unverified against Resend** (no key/domain) |
| AGNTEI adapter | **Blocked** — refuses, naming the missing interfaces: hosted endpoint, machine credentials, idempotency keys/external ids, webhooks, non-code task type |
| SignPro | **Blocked** — no API exists; manual evidence workflow remains |
| Analytics / Search Console | **Blocked** — needs final domain |

### Portfolio
| Item | Status |
|---|---|
| "This website" case study updated to the real system | Done (published, evidence = repo files) |
| AGNTEI case study | Drafted from the repository; **unpublished** pending owner approval and screenshots |
| LeadCommand, SignPro, Reivesti | Drafts; SignPro must not be presented as a product (prototype) |

## 4. Verification log

| Date | What | Result |
|---|---|---|
| 2026-12-09 | Domain suite, 11 files × SQLite + PostgreSQL 16: lifecycle, account-security, ssrf, commercial, comms, events-reliability (concurrency, stalled recovery, crash mid-workflow), files, intelligence, notifications, payments, projects | Pass |
| 2026-12-09 | Restore drill: populated Postgres → pg_dump → pg_restore → db:status/db:verify → identical row counts | Pass |
| 2026-12-09 | Scale dataset: 5,000 test companies with related records seeded in 7.8 s (Postgres) | Done — see §5 |
| 2026-12-09 | Full Playwright suite on the production build, SQLite: **92 passed**, 1 skipped (capture-only) | Pass |
| 2026-12-09 | Full Playwright suite with the app on **PostgreSQL 16**: 91 passed, 1 failed on a test timing race (reload before an action finished); fixed, and lifecycle + architect-ai + account-security re-run on a fresh Postgres database: **20 passed** | Pass |
| 2026-12-09 | Capture run (screenshots + video): lifecycle + architect-ai, 17 passed | Pass |

## 5. Performance

Production build, PostgreSQL 16 (local), 5,000 fictional test companies with
20,000 activities, ~1,700 tasks, ~2,000 proposals, 500 projects and invoices, plus
the acceptance data. Signed in as founder; median of 3 warm loads (first byte is
the streamed shell; DOMContentLoaded is the full document).

| Page | Warm TTFB | Warm DOMContentLoaded | Transfer |
|---|---|---|---|
| Command center (live / incl. test) | 29 / 24 ms | 111 / 190 ms | 22 / 55 KB |
| Pipeline (live / incl. test) | 31 / 35 ms | 200 / 209 ms | 67 KB |
| Opportunities list (incl. test; stage filter; search) | 20; 15; 32 ms | 139; 163; 59 ms | 29 KB |
| Companies (incl. test) | 17 ms | 85 ms | 27 KB |
| Proposals (incl. test) | 22 ms | 58 ms | 11 KB |
| Projects (incl. test) | 18 ms | 224 ms | 78 KB |
| Billing | 26 ms | 118 ms | 119 KB |
| Automations / Tasks / Notifications | 31 / 30 / 20 ms | 64 / 56 / 51 ms | 13–25 KB |
| Opportunity detail | 24 ms | — | — |

Cold first loads were 14–84 ms TTFB. Lists are paginated (50 rows); the board
caps cards per stage. Migration 0004 adds the indexes these queries use.
Not measured: a remote database over the network (latency will add per query)
and Core Web Vitals on a deployed URL.

## 6. Known limitations
- No deployment and no production database (founder decision).
- CSP allows inline scripts (no nonce pipeline).
- No malware scanning; quarantine + manual release.
- Files ≤ 4 MB (database storage); larger files need object storage.
- AI, Stripe and Resend paths unverified against live providers.
- Retainers are monthly invoices, not Stripe subscriptions; invoices are single-line in Stripe.
- Brief drafting with a real provider runs in the after-response drain (up to ~90 s).
- The public demo portal remains fixture data (labelled); real clients never see it.

## 7. Security findings (Phase IV)
| Finding | Severity | Status |
|---|---|---|
| Audit fetch: DNS checked before connect, then re-resolved by fetch (rebinding window); incomplete IPv6/embedded-IPv4 coverage | High | Fixed (`safeFetch`) |
| No MFA or password recovery | High | Fixed |
| Workforce-returned deliverables used an unrecognised review state and could skip internal review | Medium | Fixed + test |
| Invitation retry after a crash could skip the invitation email forever | Medium | Fixed (idempotent steps) |
| SignPro repository commits an OpenAI key and ships it to browsers | High (other product) | Reported; rotate the key |
| CSP `'unsafe-inline'` scripts | Low–Medium | Open |
| A visitor could reuse another visitor's unlinked AI run id (cost attribution only) | Low | Open |

## 8. Next priorities
1. Founder decisions in §9, then deploy preview → production per RUNBOOK.
2. ASCNDIX Anthropic key → verify Architect 2.0 and briefs live; tune prompts.
3. Resend domain on the final domain; Stripe test keys → webhook endpoint.
4. Approve catalog pricing and commercial policies.
5. AGNTEI: expose a hosted, authenticated task API with idempotency keys and signed webhooks; then implement the adapter.

## 9. Founder decisions required
1. **Hosting account**: create the Vercel project in the "Real-Estate-Automation" team (shared billing and members) or a new ASCNDIX team.
2. **Database**: a new Supabase project in the REI organization (adds monthly compute cost on the Pro plan) or another provider (e.g. Neon via the Vercel Marketplace). Separate preview database either way.
3. Final name and domain (blocks site URL, email domain, Search Console).
4. AI key for ASCNDIX (not another product's key) and a monthly budget.
5. Pricing ranges and delegation boundaries for the catalog.
6. Legal review of terms, privacy and agreement templates; support hours.
