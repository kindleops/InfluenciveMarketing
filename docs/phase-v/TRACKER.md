# Phase V — launch tracker

Production activation, commercial launch, first revenue. Feature expansion is frozen;
only launch blockers are fixed. Continues `docs/phase-iv/TRACKER.md`.

Commercial material (pricing proposal, sales playbook, acquisition plan), the
consolidated founder checklist with costs, the AGNTEI integration contract and the
SignPro security task are delivered to the founder privately — this repository is public.

## 1. State at the start (verified 2026-12-09)
`claude/website-elite-redesign-ser92e` at `9540e94`, clean, in sync with origin.
No deployment, no production database (founder decision pending).

## 2. Classification of outstanding items
| Item | Class |
|---|---|
| Hosting project and databases | Critical launch blocker — needs founder authorization |
| Founder MFA + production secrets | Required before first customer (configuration) |
| Final name, domain, contact email, legal review | Required before public launch / first customer (founder) |
| Approved pricing and authority | Required before first revenue (founder) |
| Email provider (Resend) | Documented manual process until verified |
| Signatures (SignPro) | Documented manual process (no API) |
| Payments (Stripe) | Documented manual process (manual invoices) |
| Workforce (AGNTEI) | Documented manual process; contract prepared |
| Live AI provider | Post-launch enhancement (rules-based fallback is honest) |
| Analytics / Search Console | Post-launch (needs domain) |

## 3. Work completed in Phase V
| Change | Why | Verified by |
|---|---|---|
| Private-product details removed from this public repository | Confidentiality | grep audit; commit `a803069` |
| Test-only switches ignored in a production deployment (seed, test adapters, test AI, insecure cookies, MFA off, private audit hosts); flagged on Integrations/Readiness | Admins can't weaken production by configuration | `tests/domain/env-guard.cjs` |
| Client uploads limited to inspectable types (PDF, raster images, text/CSV); `FILE_TYPES=extended` widens deliberately; quarantine stays a manual review | No malware scanner | `tests/domain/files.cjs`, e2e lifecycle 8b |
| `/api/health` (commit, environment, DB driver, migrations; no secrets) | Monitoring and test identity | e2e global setup |
| Playwright never reuses a server; refuses to run unless the server echoes the run nonce, the requested DB driver and the checked-out commit | Stale-server contamination (Phase IV incident) | `e2e/global-setup.ts` |
| Inquiry alert failures recorded on the inquiry and raised as critical notifications; webhook timeout | No silent lead loss | `e2e/conversion.spec.ts` |
| Every public CTA verified to resolve | Conversion | `e2e/conversion.spec.ts` |
| Readiness by launch level (preview, marketing, client, revenue, autonomous) and seven statuses | Distinguish launch levels | `/workspace/readiness` |
| Brand references: visible hardcoded names now read `brand.name`; changeover documented | Final-name readiness | `docs/phase-v/BRAND-AND-DOMAIN.md` |
| Manual fallback processes | Operate before integrations | RUNBOOK §7 |
| AI evaluation dataset (10 scenarios), harness, rubric | Measure real quality | `npm run ai:eval` (live run pending a key) |
| Architect diagram legible on phones | Mobile commercial polish | screenshot review |

## 4. Verification on the final commit
Recorded in §5 after the run (exact commit, environment, driver, counts, skips).

## 5. Final regression results
_Filled in by the final run._
