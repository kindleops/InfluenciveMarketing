# Production runbook

> **Superseded.** This page is kept as a record. The site deploys to Cloudflare
> Workers in the company's existing paid account, with a dedicated Supabase
> database and no Workers Builds. Follow
> [docs/phase-x/DEPLOYMENT-RUNBOOK.md](../phase-x/DEPLOYMENT-RUNBOOK.md) and
> [INFRASTRUCTURE-AND-EMAIL-PLAN.md](../phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md).

How to stand up, operate and recover the production environment. Written so the
founder (or an engineer) can follow it without the original author.

## 1. Infrastructure boundary

| Resource | Rule |
|---|---|
| Vercel project | Dedicated to this site. Its environment variables are not shared with any other product. |
| Production database | Dedicated PostgreSQL database. **Never** the real-estate Supabase project or any database another product uses. |
| Preview database | A separate database (or branch) holding only test data. Preview deployments create test records only (`forcesTestData`) and are noindexed. |
| Development | Local SQLite (`.data/`), never a copy of production data. |

Status on 2026-12-09: **no Vercel project and no database exist for this site.** The
only Vercel team and Supabase organization available belong to the real-estate
business, and the Supabase organization is on a paid plan where an additional
project adds monthly cost. Creating either needs a founder decision (see the
Phase IV tracker, "Founder decisions").

## 2. First deployment (once approved)

1. **Database.** Provision PostgreSQL 15+ (Supabase, Neon or Vercel Postgres via the
   Marketplace). Use the **pooled** connection string for the app
   (`…?sslmode=require`; transaction pooler is fine — prepared statements are off).
   Create a second, separate database for Preview.
2. **Vercel project.** Import `kindleops/InfluenciveMarketing`, framework Next.js,
   production branch as decided. Leave "Automatically expose System Environment
   Variables" on (provides `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL`).
3. **Environment variables** (Settings → Environment Variables), scoped per
   environment — see `docs/phase-iv/ENVIRONMENT.md`:
   - Production: `DATABASE_URL` (production DB), `APP_ENCRYPTION_KEY`
     (`openssl rand -base64 32`), `CRON_SECRET` (`openssl rand -base64 32`),
     `SETUP_TOKEN` (temporary, `openssl rand -base64 32`), `NEXT_PUBLIC_CONTACT_EMAIL`
     when a mailbox exists.
   - Preview: `DATABASE_URL` (preview DB), its own `APP_ENCRYPTION_KEY`,
     `CRON_SECRET`.
   - Never set in Production: `ALLOW_DEV_SEED`, `AUDIT_TEST_MODE`,
     `AUDIT_ALLOW_PRIVATE_HOSTS`, `AGREEMENT_TEST_ADAPTER`, `INSECURE_COOKIES`,
     `PORTAL_DATA`, `WORKFORCE_ADAPTER=test`, `AI_PROVIDER=test`.
4. **Migrations.** From a trusted machine: `DATABASE_URL=<production> npm run db:migrate`
   then `npm run db:verify`. (The app also migrates on first connection under a
   Postgres advisory lock, so concurrent cold starts are safe.)
5. **Deployment protection.** Enable Vercel Authentication for Preview
   deployments (Settings → Deployment Protection) so previews aren't public.
6. **Founder account.** Open `/workspace/setup`, enter `SETUP_TOKEN`, create the
   founder account, then **remove `SETUP_TOKEN`** and redeploy. Sign in → you're
   sent to two-step verification enrolment (required for founder/executive).
7. **Check integrations.** Workspace → Integrations → run checks. Workspace →
   Readiness shows what remains.
8. **Cron.** `vercel.json` schedules `/api/internal/events/run` daily (Hobby
   limit). On Pro, change to `*/5 * * * *`. Vercel sends `Authorization: Bearer $CRON_SECRET`.

## 3. Backups and restoration

**Provider backups.** Supabase Pro / Neon paid plans provide daily backups and
point-in-time recovery; free tiers have limited or no PITR. Confirm what the
chosen plan includes before the first client.

**Logical backup (any provider):**

```bash
pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL_DIRECT" -f ascndix-$(date +%F).dump
```
Use the *direct* (non-pooled) URL for `pg_dump`. Store dumps encrypted, outside
the database provider (they contain client data).

**Restore drill** (rehearsed 2026-12-09 against PostgreSQL 16 locally — see tracker):

```bash
createdb ascndix_restore
pg_restore --no-owner --no-acl -d "postgres://…/ascndix_restore" ascndix-YYYY-MM-DD.dump
DATABASE_URL=postgres://…/ascndix_restore npm run db:status   # all migrations applied
DATABASE_URL=postgres://…/ascndix_restore npm run db:verify   # integrity checks pass
```
To fail over: point Production `DATABASE_URL` at the restored database and redeploy.

## 4. Routine operations

| When | What |
|---|---|
| Daily | Command center → Executive Authority panel (pending decisions, dead letters, security concerns). |
| On failure notice | Automations → inspect, retry or resolve dead-lettered events (with a note). |
| Weekly | Integrations → run checks; Readiness → review. |
| Monthly | Intelligence → AI spend vs `AI_MONTHLY_BUDGET_USD`. Restore drill from the latest dump. |
| Staff leaves | Disable the user, revoke sessions (Account security → Team access). |
| Lost MFA device | Use a recovery code; otherwise the founder issues a reset link and clears MFA in the database (`UPDATE users SET mfa_secret = NULL, mfa_enabled_at = NULL, mfa_recovery = NULL WHERE email = …`) — record why in the activity log. |

## 5. Incident basics

1. Contain: rotate the affected secret (Vercel env → redeploy). Rotating
   `APP_ENCRYPTION_KEY` invalidates stored MFA secrets: every MFA user re-enrols.
2. Revoke sessions: `DELETE FROM sessions;` signs everyone out.
3. Preserve evidence: activities table, Vercel runtime logs, webhook ledger.
4. Tell affected clients what happened and what was accessed, from verified records only.

## 6. Rollback

Vercel → Deployments → promote the previous deployment. Migrations are
append-only and additive (new tables/columns), so the previous build runs
against the newer schema.

## 7. Manual fallbacks (until each integration is verified)

Each fallback keeps the audit trail and the revenue figures accurate. None of
them is presented in the product as automation.

| Integration missing | Manual process | Where it is recorded |
|---|---|---|
| AGNTEI workforce | Assign the work to a named person; on the project, create the assignment (manual queue) and move its status as work progresses; upload the result as a deliverable; record the internal review; only then submit it to the client. | Project → Workforce assignments, Deliverables, Activity |
| SignPro / e-signature | Prepare the agreement from the template; send the PDF through an e-signature tool the founder has authorized; when signed, record signer name, email, date, method and the provider's reference as evidence; the founder or an executive records execution. | Agreement → evidence; Activity |
| Stripe payments | Record the invoice (draft → issued) and send it from your accounting system; when money arrives, record the payment with the bank or accounting reference. Contracted, invoiced, collected and outstanding figures stay exact. | Billing |
| Resend email | Send invitations and updates from the studio mailbox; paste or summarize significant messages into the client's portal thread; check Opportunities and Notifications daily for new inquiries (alerts that fail are shown there). | Portal messages; Notifications |
| Live AI provider | Rules-based planning, qualification and drafting remain, labelled as rules; an operator writes the brief. | Opportunity → Qualification, Intelligence |
