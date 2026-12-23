# Deploying on Cloudflare Workers

> **Superseded.** This page is kept as a record. The site deploys to Cloudflare
> Workers in the company's existing paid account, with a dedicated Supabase
> database and no Workers Builds. Follow
> [docs/phase-x/DEPLOYMENT-RUNBOOK.md](../phase-x/DEPLOYMENT-RUNBOOK.md) and
> [INFRASTRUCTURE-AND-EMAIL-PLAN.md](../phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md).
> The notes on how the Workers runtime differs from a Node host still apply.

The site runs on Cloudflare Workers through the OpenNext adapter
(`@opennextjs/cloudflare`). This file is the operational guide; it contains no
account identifiers or secrets.

## What is configured in the repository

| File | Purpose |
|---|---|
| `wrangler.jsonc` | Preview worker `ascervon-staging` (top level) and a **prepared, undeployed** production worker `ascervon-production` (`env.production`). Worker names carry the `ascervon-` prefix so they can be scoped and audited inside the shared account. |
| `cf-worker.mjs` | Worker entry: the OpenNext handler plus a Cron Trigger that calls the outbox runner with the `CRON_SECRET` bearer token. |
| `open-next.config.ts` | Prerendered pages served from the build's static assets (read-only cache). |
| `public/_headers` | Long-lived caching for hashed `/_next/static/*` files. |
| `src/proxy.ts` | Per-request nonce CSP for private surfaces (OpenNext supports Node proxies experimentally since 1.20.3). |
| `src/server/platform.ts` | Runtime detection, `DEPLOY_ENV`, the Hyperdrive binding. |

Runtime rules that differ from a Node host:

- **Environment.** Cloudflare sets no environment name, so each worker declares
  `DEPLOY_ENV`. A worker without it counts as **production** (test switches stay
  off). A Workers Builds build without `DEPLOY_ENV=production` sends noindex headers.
- **Database.** Postgres only (no disk for SQLite). A `HYPERDRIVE` binding is used
  when present, otherwise the `DATABASE_URL` secret. Each request opens its own
  client (Workers cannot share sockets across requests); migrations run once per
  isolate under the Postgres advisory lock.
- **Outbound fetch.** `global_fetch_strictly_public` limits fetch to the public
  internet. The audit fetcher resolves names over DNS-over-HTTPS and checks every
  answer against the private-range block list before each hop.
- **Commit identity.** `/api/health` reports the commit inlined at build
  (`WORKERS_CI_COMMIT_SHA` on Workers Builds).

## Preview: one-time setup (founder, dashboard)

No new subscription: the account's existing Workers Paid plan covers this worker.
Neon Free has no charge.

1. **Database (Neon Free).** Create a free Neon project for the preview only. Copy
   its direct (non-pooled) connection string. Never use a real-estate or production
   database.
2. **Hyperdrive (recommended).** Cloudflare → Storage & Databases → Hyperdrive →
   Create, using that connection string. Send the Hyperdrive **ID** (not a secret)
   so it can be added to `wrangler.jsonc`:
   `"hyperdrive": [{ "binding": "HYPERDRIVE", "id": "<id>" }]`.
   Skipping Hyperdrive also works: put the connection string in a `DATABASE_URL`
   secret (step 4) instead.
3. **Workers Builds.** Workers & Pages → Create → Import a repository →
   `kindleops/InfluenciveMarketing`:
   - Worker name: `ascervon-staging` (must match `wrangler.jsonc`)
   - Production branch: `claude/website-elite-redesign-ser92e` (this worker is a
     preview, so its "production branch" is the branch under review)
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
   - Build variable: `DEPLOY_ENV` = `preview`
   - Build variable: `NEXT_PUBLIC_SITE_URL` = `https://ascervon-staging.<your-subdomain>.workers.dev`
     (canonical tags, sitemap, and the links in proposals and invitations use it;
     without it they point at a placeholder domain)
4. **Secrets** (worker → Settings → Variables and Secrets → type *Secret*).
   Generate each value on your own machine and paste it only into that field:
   - `APP_ENCRYPTION_KEY`: `openssl rand -base64 32`
   - `CRON_SECRET`: `openssl rand -base64 32`
   - `SEED_TOKEN`: `openssl rand -base64 32` (enables the token-gated test seed;
     set it only after step 5)
   - `DATABASE_URL`: only if you skipped Hyperdrive
5. **Protect the preview.** Worker → Settings → Domains & Routes → `workers.dev` →
   enable **Cloudflare Access**, limited to your own email. For automated
   acceptance tests, create a Zero Trust **service token** and add a *Service Auth*
   policy to the same application.
6. **Verify.** Open `https://ascervon-staging.<your-subdomain>.workers.dev/api/health`
   (signed in through Access). Expect `environment: "preview"`, `database.driver:
   "postgres"`, `reachable: true`, 4 migrations, and the deployed commit.

What the preview can't do, by configuration:

- No production data. It has its own database, and every record is a test record
  (`forcesTestData`).
- No live payments. Stripe keys are not set.
- No real messages. No email provider key is set, and the inquiry webhook points at
  a reserved `.invalid` host.
- No unrestricted workforce runs. Only the test adapter is available.
- Noindex everywhere, and robots disallows everything.
- Sign-in sits behind Cloudflare Access, and then the app's own authentication.

## Deployed acceptance suite

```
E2E_BASE_URL=https://ascervon-staging.<subdomain>.workers.dev \
E2E_SEED_TOKEN=<SEED_TOKEN> CF_ACCESS_CLIENT_ID=<id> CF_ACCESS_CLIENT_SECRET=<secret> \
npx playwright test -c playwright.deployed.config.ts
```

Global setup refuses to run unless the deployment reports `preview`, Postgres, a
reachable database, and the checked-out commit.

## Production: prepared, not provisioned

`env.production` in `wrangler.jsonc` sets only `DEPLOY_ENV=production`. It
inherits none of the preview's variables or bindings. Before deploying it, the
founder needs:

- A production database and its own Hyperdrive config. Neon Launch is usage-based
  (about $0.106 per CU-hour plus $0.35 per GB-month); this is a new recurring
  charge that needs approval.
- Production secrets: `APP_ENCRYPTION_KEY`, `CRON_SECRET`, `SETUP_TOKEN` once,
  email, payments and AI keys as each gate opens.
- A domain, `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_EMAIL`.
- A Workers Builds deploy command of
  `npx opennextjs-cloudflare deploy --env production`, set on the production
  worker only.

## Local verification

```
npm run cf:build                   # opennextjs-cloudflare build
# .dev.vars (gitignored): DATABASE_URL=postgres://…, APP_ENCRYPTION_KEY=…, CRON_SECRET=…, SEED_TOKEN=…
npx opennextjs-cloudflare preview  # workerd on http://localhost:8787
E2E_BASE_URL=http://localhost:8787 E2E_SEED_TOKEN=… npx playwright test -c playwright.deployed.config.ts
```
