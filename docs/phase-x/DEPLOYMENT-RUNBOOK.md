# Production deployment runbook (Cloudflare)

**Status:**
- **Prepared, not executed.** Nothing here has been run against a production
  account.
- **Founder authorization is required.** It is needed before step 1, because
  steps 1 and 2 create a recurring charge, and before step 8, because step 8
  changes DNS.
- **Secrets stay off-screen.** Every secret below is generated and stored by a
  command that never prints it. Never paste a secret into chat, an issue, a
  pull request or a document.

The site runs on Cloudflare Workers through OpenNext, inside the **existing paid Cloudflare account**, which is shared with other businesses. It uses dedicated, scoped Ascervon resources (`INFRASTRUCTURE-AND-EMAIL-PLAN.md` §3). `wrangler.jsonc` defines two Workers:
- `ascervon-staging` (top level): test adapters and the dev seed are on.
- `env.production`, named `ascervon-production`: it sets only `DEPLOY_ENV=production` and inherits no staging variable or binding.

Under `DEPLOY_ENV=production` the application refuses every test-only switch
(`src/server/env-guard.ts`). A misconfigured production worker cannot turn
fixtures, the dev seed or test payments back on.

## 0. Preconditions

| # | Precondition | Owner |
| --- | --- | --- |
| P1 | The separate security items on the founder's private security desk are closed with evidence. | Founder |
| P2 | Brand approved and trademark cleared. | Founder |
| P3 | `ascervon.com` is in the existing Cloudflare account. **It already is: no move and no second account.** | Founder |
| P4 | Authorization to create the Supabase project (about $9.81 a month for Micro compute in the existing Pro organization) and the Cloudflare resources ($0). | Founder |
| P5 | Transactional email provider account (Resend), with the sending domain verified. | Founder |
| P6 | Two-factor authentication on the Cloudflare, Supabase, GitHub, Resend, Stripe and Anthropic accounts. In Cloudflare, two-factor is enforced for all members. No new members are added to the Cloudflare account or the Supabase organization. | Founder |
| P7 | **The other businesses' existing Cloudflare tokens are reviewed.** Any account-wide Workers, Hyperdrive or D1 token is replaced with per-Worker tokens, so that it cannot reach Ascervon's resources (plan §3.4). | Founder |

## 1. Cloudflare resources (existing account; founder in the dashboard)

1. **Create the two Workers once**, by name: `ascervon-staging` and `ascervon-production`. Creating a Worker needs Admin on all Workers, which the founder has; per-Worker roles cannot create one.
2. **Create account-owned API tokens** (My Profile is not used; use Manage Account → Account API Tokens). Each token gets an expiry and, where practical, an IP filter:

   | Token | Permissions |
   | --- | --- |
   | `ascervon-deploy-staging` | Workers → **Specified Workers: `ascervon-staging`** → Editor |
   | `ascervon-deploy-production` | Workers → **Specified Workers: `ascervon-production`** → Editor. 90-day expiry. Stored only on the founder's machine. |
   | `ascervon-logs` | Workers → Specified Workers: both → Metadata Read-only |

   No Ascervon token gets Hyperdrive, D1, KV or account-wide Workers permissions.
3. **Do not use Workers Builds.** Its automatic token can edit every Worker, KV and R2 in the account. Deploy from the founder's machine (§6).
4. **Binding test on staging, before launch.** With `ascervon-deploy-staging`, try to deploy `ascervon-staging` with a binding to a throwaway KV namespace that the token has no permission on. Record whether Cloudflare refuses it. If it does not refuse, keep both deploy tokens strictly on the founder's machine and note it on the launch gate.
5. **Close staging to the public.** Put a Cloudflare Access policy in front of the `ascervon-staging` address (allow the founder only; a service token for the test suite). Staging runs test adapters and seeded accounts, and is not meant to be found. It also sends `noindex` and disallows every crawler.
6. **Spending.** Usage notifications and budget alerts, alerts only. A Workers spending limit would block every business's Workers, so none is set.

## 1a. Production database (new Supabase project, existing Pro organization)

Costs, isolation and the exact grants are in `INFRASTRUCTURE-AND-EMAIL-PLAN.md` §2. Read it first.

1. Supabase → the existing Pro organization → **New project** `ascervon-production`, Micro compute, in the US region closest to the expected users. The region cannot be changed later.
   - Generate the database password with a password manager.
   - This is a new project. It is **never** the other business's project.
2. **Project settings:**
   - SSL enforcement on.
   - No additional organization members.
   - Any personal access token used for Ascervon is **scoped to this project only**, with an expiry.
3. **Roles.** Keep the `postgres` owner role for migrations only. Create `ascervon_app` with data privileges only (plan §2.5). Set `DATABASE_AUTO_MIGRATE=off` on production.
4. **Staging database.** `CREATE DATABASE ascervon_staging;` with its own role and grants, in the same project, holding test data only (plan §2.6).
5. **Connection test on staging, in this order** (plan §2.4). Use the first that works and record it on the gate:
   1. Hyperdrive to the **session pooler** (IPv4, port 5432, $0).
   2. Hyperdrive to the direct connection.
   3. The IPv4 add-on (about $4 a month), with authorization.
6. **Hyperdrive configurations** (dashboard; Hyperdrive permissions are account-level, so the founder does this):
   - Create `ascervon-staging-db` and `ascervon-production-db`, each with its database's `ascervon_app` credentials.
   - Add each binding to its Worker only:
     ```jsonc
     "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<hyperdrive config id>" }]
     ```
     The id is an identifier, not a secret, but keep account-specific ids out of documents.
   - Hyperdrive never returns the origin password.

## 2. Schema

From a trusted machine, with the **direct** owner connection string in the
environment only (never in a file):

```
DATABASE_URL='postgres://…direct…' npm run db:migrate   # advisory-locked; safe to re-run
DATABASE_URL='postgres://…direct…' node scripts/db.mjs status
DATABASE_URL='postgres://…direct…' node scripts/db.mjs verify
```

With `DATABASE_AUTO_MIGRATE=off` (set for production in `wrangler.jsonc`), run this **before** deploying a release that adds a migration. The application refuses to run on a schema that is behind instead of altering it. Elsewhere, the application also migrates on first connection, under the same lock.
Migrations are additive. For a data rollback, restore Supabase's daily backup, or restore the latest
daily dump into a new database, rather than running down-migrations.

## 3. Secrets (production worker only)

Generate each secret and store it without displaying it:

```
openssl rand -base64 32 | npx wrangler secret put APP_ENCRYPTION_KEY --env production
openssl rand -hex 32    | npx wrangler secret put CRON_SECRET        --env production
openssl rand -hex 24    | npx wrangler secret put SETUP_TOKEN        --env production   # removed after step 9
```

These are set later, each only when its gate opens:

| Secret | Gate |
| --- | --- |
| `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET` | Email domain verified (step 8) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments approved. A live key is refused unless `PAYMENTS_LIVE=on`. |
| `ANTHROPIC_API_KEY` | Consultant model approved (`CONSULTANT-ACTIVATION.md`) |
| `AGNTEI_API_KEY` | AGNTEI integration approved (`AGNTEI-WORKFORCE.md`) |
| `INQUIRY_WEBHOOK_URL` | An alert channel chosen |

Enter each one interactively: `npx wrangler secret put NAME --env production`,
then paste at the hidden prompt.

`APP_ENCRYPTION_KEY` encrypts MFA secrets at rest. Back it up in the founder's
password manager. Losing it invalidates MFA enrolments; it is not used for any
other data.

## 4. Non-secret production variables (`env.production.vars`)

| Variable | Value at launch |
| --- | --- |
| `DEPLOY_ENV` | `production` (already set) |
| `DATABASE_AUTO_MIGRATE` | `off` (already set) |
| `SEO_LIVE_CHECK` | Unset (off). Turning it on needs founder approval and the edge rate rule (§14) first. |
| `NEXT_PUBLIC_SITE_URL` | `https://ascervon.com`, or the interim domain until the brand switch |
| `NEXT_PUBLIC_CONTACT_EMAIL` | A verified mailbox on the domain |
| `MFA_ENFORCEMENT` | Leave unset (production default: required for staff) |
| `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL` | The founder's inbox / the verified sender |
| `OUTBOUND_EMAIL` | `off` until the email gate is approved. Transactional notices only; no campaigns. |
| `OUTBOUND_FROM_EMAIL` | The verified sender |
| `AI_PROVIDER` | Unset (none) until the consultant gate |
| `CONSULTANT_AI` | `off` |
| `WORKFORCE_ADAPTER` | `none` |
| `PAYMENTS_LIVE` | `off` |
| `NEXT_PUBLIC_BOOKING_URL` | Unset until a scheduling page is approved |
| `FILE_STORAGE` | Unset (database storage, private, `FILE_MAX_MB` cap) |

**Build-time values.** `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_EMAIL`
are compiled into the bundle, and public pages are prerendered. Set them as
exported environment variables before `npm run cf:build` on the founder's
machine **as well as** in `env.production.vars` (Workers Builds is not used). Otherwise prerendered pages keep the old origin.

Never set any test-only variable on production. The application ignores them
there anyway: `ALLOW_DEV_SEED`, `SEED_TOKEN`, `PORTAL_DATA`,
`AGREEMENT_TEST_ADAPTER`, `AI_PROVIDER=test`, `INSECURE_COOKIES`, `AUDIT_*`.

## 5. Build and verify before deploying

```
npm ci
npm run verify          # typecheck, lint, domain tests, build, full e2e (SQLite)
E2E_DATABASE_URL=postgres://… npm run test:e2e   # the same suite on Postgres

export DEPLOY_ENV=production                              # preview for staging
export NEXT_PUBLIC_SITE_URL=https://ascervon.com          # staging: its own address
export NEXT_PUBLIC_CONTACT_EMAIL=<the public mailbox>
npm run cf:build        # OpenNext Workers bundle
```

The build stops if `DEPLOY_ENV` or the site address is missing: both are
compiled in, and without them the pages would carry placeholder canonicals or
staging would be indexable.

## 6. Deploy

From the founder's machine only, with the per-Worker token in the
environment for that command (never in a file, never in CI for this public
repository):

```
read -rs CLOUDFLARE_API_TOKEN && export CLOUDFLARE_API_TOKEN   # ascervon-deploy-production
npx opennextjs-cloudflare deploy --env production
unset CLOUDFLARE_API_TOKEN
```

Workers Builds is not used (§1, step 3).

The cron trigger (`*/5 * * * *`) calls `/api/internal/events/run` with
`CRON_SECRET`. It drives the event outbox: notifications, reminders and
scheduled work.

## 7. Domain, TLS and redirects (**DNS change: founder authorization required**)

1. **The founder attaches the custom domains in the dashboard** (Workers → `ascervon-production` → Domains). Custom domains do not take per-Worker roles yet, so the deploy token cannot do it. Equivalent configuration, for reference:
   ```jsonc
   "routes": [
     { "pattern": "ascervon.com", "custom_domain": true },
     { "pattern": "www.ascervon.com", "custom_domain": true }
   ]
   ```
   Cloudflare creates the DNS records and issues TLS certificates
   automatically.
2. Add a Redirect Rule: `www.ascervon.com/*` → `https://ascervon.com/$1` (301).
3. Turn on "Always Use HTTPS". The application already sends HSTS
   (`max-age=63072000; includeSubDomains`). Add `preload` only after every
   subdomain serves HTTPS.
4. `workers_dev` and `preview_urls` are already off for production in
   `wrangler.jsonc`, so the Worker has no public address before the domain is
   attached and there is never a duplicate site on `*.workers.dev`.

## 8. Email DNS (transactional only)

Add the sending domain in Resend and create the records it lists:
- SPF (TXT `include:` for the provider);
- DKIM (the provider's records);
- a return-path / bounce subdomain if offered.

Add DMARC: `_dmarc.ascervon.com TXT "v=DMARC1; p=none; rua=mailto:<reports mailbox>"`.
Move it to `p=quarantine` after two clean weeks.

Inbound mail (MX) is Google Workspace. Cloudflare Email Routing is **not** used on this domain, because it conflicts with Google's MX. The complete, conflict-free record set is in `INFRASTRUCTURE-AND-EMAIL-PLAN.md` §4.4.

## 9. First account

1. Open `https://<domain>/workspace/setup?token=…` with `SETUP_TOKEN`. Create the founder account and enrol MFA.
2. Remove the token: `npx wrangler secret delete SETUP_TOKEN --env production`. The setup page then stays closed.
3. Invite staff from the workspace. Every staff member enrols MFA, which is required in production.

## 10. Post-deploy checks

| Check | Expected |
| --- | --- |
| `GET /api/health` | 200; environment `production`; the database reachable |
| Workspace → Readiness | Every launch gate shows its real state, and no test-only switch is active |
| `GET /api/internal/dev/seed` | 404 |
| Response headers on `/` | CSP (nonce), HSTS, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options` |
| Private routes (`/workspace`, `/portal`, `/p/…`) | `noindex` and `no-referrer` |
| `/sitemap.xml`, `/robots.txt` | Canonical origin = `NEXT_PUBLIC_SITE_URL` |
| A test inquiry from the public site | Recorded in the CRM, with the alert received |
| The cron | Run log in the workspace shows a pass every 5 minutes |

Deployed acceptance suite (read-only against production):
`E2E_BASE_URL=https://<domain> npx playwright test -c playwright.deployed.config.ts`.
The seeded journeys need `SEED_TOKEN`, so run them only on the preview worker.

## 11. Monitoring and error reporting

- **Workers observability** is enabled (`observability.enabled`). Logs and
  exceptions are kept in the Cloudflare dashboard. Add a notification for
  error-rate spikes on the production worker.
- **Uptime:** a Cloudflare Health Check, or an external monitor, on
  `/api/health` every minute, alerting the founder.
- **Business alerts:** `INQUIRY_WEBHOOK_URL` receives conversion failures
  (inquiry saved but notification failed).
- **Model spend:** the workspace shows every model call in the run ledger.
  Set a provider-side monthly limit in the Anthropic Console as well; the
  application budget is not a provider limit.
- **Optional later:** a dedicated error-tracking service (Sentry has a Workers
  SDK). It is not required to launch.

## 12. Backups and recovery

| Item | Approach |
| --- | --- |
| Database | Supabase Pro daily backups, kept 7 days, restored in place (with downtime). Plus a **daily** logical dump (`pg_dump -Fc` over the direct connection) to the private R2 bucket `ascervon-db-backups`, written with a bucket-scoped token from the founder's machine or a private scheduled job, never from this public repository's CI. Uploaded files live in the database, so both include them. Test a restore into the staging database before launch, then quarterly. |
| Secrets | Recorded in the founder's password manager, except those that can simply be regenerated (`CRON_SECRET`). |
| Code | The repository plus Workers versions. |

## 13. Rollback

| What | How |
| --- | --- |
| Code | `npx wrangler rollback --env production`, to the previous version. Alternatively, redeploy a known-good commit. |
| Configuration | Revert the `wrangler.jsonc` change and redeploy. Secrets are changed with `wrangler secret put`. |
| Data | Restore the latest daily dump into a new database (or the Supabase daily backup in place), verify it, then point Hyperdrive at it. Migrations are additive, so the previous code version runs on the newer schema. |
| DNS | Remove the custom domain from the worker. Nothing serves the site after that: production has no `workers.dev` address. |

## 14. Rate limiting and abuse

- **In the application:** database-backed fixed-window limits that hold
  across instances (`src/server/ratelimit.ts`). They cover inquiry, consultant,
  Project Architect, file uploads, staff sign-in and password reset, MFA,
  account changes, proposal acceptance and portal invitations. The consultant
  also has per-visitor and site-wide daily model caps.
- **At the edge:** one Cloudflare WAF rate-limiting rule on `/api/*`, for
  example 60 requests per 10 seconds per IP with a managed challenge. Bot Fight
  Mode on. Turnstile is optional on `/start` if spam appears.

## 15. Authentication

- Staff accounts use password plus MFA (required in production). Secure,
  HTTP-only cookies; sessions stored server-side. Password reset is
  rate-limited and gives no hint whether an account exists.
- Client accounts are created by invitation only. Every request is scoped to
  the client's organisation (tenant isolation is tested on every run).
- There is no public sign-up.

## 16. Production-equivalent verification (local)

Production-equivalent behaviour was verified locally on workerd with
`DEPLOY_ENV=production` and generated secrets. The results are in `REPORT.md`
§11.
