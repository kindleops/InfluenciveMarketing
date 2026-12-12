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

The worker is OpenNext on Cloudflare Workers. `wrangler.jsonc` already defines
two workers:
- `studio-preview` (top level): test adapters and the dev seed are on.
- `env.production`, named `studio-production`: it sets only
  `DEPLOY_ENV=production` and inherits no preview variable or binding.

Under `DEPLOY_ENV=production` the application refuses every test-only switch
(`src/server/env-guard.ts`). A misconfigured production worker cannot turn
fixtures, the dev seed or test payments back on.

## 0. Preconditions

| # | Precondition | Owner |
| --- | --- | --- |
| P1 | The separate security items on the founder's private security desk are closed with evidence. | Founder |
| P2 | Brand approved and trademark cleared, if launching as Ascervon. Otherwise launch under the current name and migrate later (`BRAND-MIGRATION.md`). | Founder |
| P3 | `ascervon.com` registered. The zone is added to the Cloudflare account and the nameservers are switched at the registrar. | Founder |
| P4 | A production database provider approved. This is a new recurring charge. | Founder |
| P5 | Transactional email provider account (Resend), with the sending domain verified. | Founder |
| P6 | Two-factor authentication on the Cloudflare, GitHub, Neon, Resend, Stripe and Anthropic accounts. Scoped API tokens only. | Founder |

## 1. Production database (Postgres via Hyperdrive)

Checks, costs, limits and the exact role grants are in `INFRASTRUCTURE-AND-EMAIL-PLAN.md` §1. Read it first.

1. Create a production Neon Launch project in a dedicated Ascervon Neon organization, with two-factor authentication required.
   - Region: the US region closest to the expected users. It cannot be changed later.
   - This is a new project, never the real-estate production database.
   - Fix the compute size (autoscaling minimum = maximum = 0.25 CU).
   - Raise restore history to 7 days. The plan's default is 1 day.
   - Mark the production branch protected.
   - Set a spending notification threshold.
2. Keep two roles:
   - An **owner** role (created in the console) used only for migrations.
   - An **application** role created with SQL that has data privileges only, using the grants in the plan.
   - Set `DATABASE_AUTO_MIGRATE=off` on production so the application never needs schema privileges.
3. Give Hyperdrive the application role's **direct** (unpooled) connection string. Neon and Cloudflare both document the direct string for Hyperdrive, because Hyperdrive does its own pooling. Use the owner's direct string for migrations.
4. Create a Hyperdrive configuration for that string, in the Cloudflare
   dashboard or with `npx wrangler hyperdrive create`. Add the binding to
   `env.production` only:
   ```jsonc
   "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<hyperdrive config id>" }]
   ```
   The id is an identifier, not a secret, but keep account-specific ids out of
   documents.

## 2. Schema

From a trusted machine, with the **direct** owner connection string in the
environment only (never in a file):

```
DATABASE_URL='postgres://…direct…' npm run db:migrate   # advisory-locked; safe to re-run
DATABASE_URL='postgres://…direct…' node scripts/db.mjs status
DATABASE_URL='postgres://…direct…' node scripts/db.mjs verify
```

With `DATABASE_AUTO_MIGRATE=off` (production), run this **before** deploying a release that adds a migration. The application refuses to run on a schema that is behind instead of altering it. Elsewhere, the application also migrates on first connection, under the same lock.
Migrations are additive. For a data rollback, restore a point-in-time branch
rather than running down-migrations.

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
build variables on the production worker's Workers Builds settings (or export
them before `npm run cf:build` on a trusted machine) **as well as** in
`env.production.vars`. Otherwise prerendered pages keep the old origin.

Never set any test-only variable on production. The application ignores them
there anyway: `ALLOW_DEV_SEED`, `SEED_TOKEN`, `PORTAL_DATA`,
`AGREEMENT_TEST_ADAPTER`, `AI_PROVIDER=test`, `INSECURE_COOKIES`, `AUDIT_*`.

## 5. Build and verify before deploying

```
npm ci
npm run verify          # typecheck, lint, domain tests, build, full e2e (SQLite)
E2E_DATABASE_URL=postgres://… npm run test:e2e   # the same suite on Postgres
npm run cf:build        # OpenNext Workers bundle
```

## 6. Deploy

Either:
- **Workers Builds** on the production worker only, with the deploy command
  `npx opennextjs-cloudflare deploy --env production`; or
- from a trusted machine: `npx opennextjs-cloudflare deploy --env production`.

The cron trigger (`*/5 * * * *`) calls `/api/internal/events/run` with
`CRON_SECRET`. It drives the event outbox: notifications, reminders and
scheduled work.

## 7. Domain, TLS and redirects (**DNS change: founder authorization required**)

1. Add custom domains to `env.production`:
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
4. Set `workers_dev: false` on production once the domain is live, so the
   `*.workers.dev` address does not serve a duplicate site. Canonical URLs
   already point at `NEXT_PUBLIC_SITE_URL`.

## 8. Email DNS (transactional only)

Add the sending domain in Resend and create the records it lists:
- SPF (TXT `include:` for the provider);
- DKIM (the provider's records);
- a return-path / bounce subdomain if offered.

Add DMARC: `_dmarc.ascervon.com TXT "v=DMARC1; p=none; rua=mailto:<reports mailbox>"`.
Move it to `p=quarantine` after two clean weeks.

Inbound mail (MX) is separate: use the founder's mailbox provider, or
Cloudflare Email Routing to it.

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
| Database | Provider point-in-time restore; uploaded files live in the database, so they are included. Plus a weekly logical dump (`pg_dump -Fc` with the direct URL) to an off-provider location the founder controls. Test a restore into a branch once before launch and quarterly after. |
| Secrets | Recorded in the founder's password manager, except those that can simply be regenerated (`CRON_SECRET`). |
| Code | The repository plus Workers versions. |

## 13. Rollback

| What | How |
| --- | --- |
| Code | `npx wrangler rollback --env production`, to the previous version. Alternatively, redeploy a known-good commit. |
| Configuration | Revert the `wrangler.jsonc` change and redeploy. Secrets are changed with `wrangler secret put`. |
| Data | Restore a point-in-time branch, verify it, then point Hyperdrive at it. Migrations are additive, so the previous code version runs on the newer schema. |
| DNS | Remove the custom domain from the worker. The `workers.dev` address keeps serving if it was left enabled. |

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
