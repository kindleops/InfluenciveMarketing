# Infrastructure and email plan: checks before provisioning

**Direction from the founder (13 December 2026):**
- Use the **existing paid Cloudflare account**, where `ascervon.com` is already registered.
- Create **no second Cloudflare account** and buy **no second Workers Paid subscription**.
- Create dedicated Ascervon resources inside that account.
- Keep Ascervon's database and application data isolated from the other businesses.
- Prefer what is already paid for.

Nothing has been created, bought or configured, and no DNS record has changed. Every step that costs money or changes production waits for its own authorization on the private approval desk.

Facts were read from vendor documentation on 2026-12-12 and 2026-12-13. The *Source* links point to each vendor page. Anything marked *snippet* came from a search result or a third-party page. Anything marked *unverified* is not stated by the vendor, and is a test to run on staging.

Related documents: `DEPLOYMENT-RUNBOOK.md` (the steps), `NOTIFICATIONS-AND-EMAIL.md` (alert formats and full email records). `PRODUCTION-OPTIONS.md` (12 December) is superseded where it differs from this plan.

---

## 1. Existing paid infrastructure, reviewed (read-only, 13 December)

| Resource | What exists | Use for Ascervon |
| --- | --- | --- |
| Cloudflare account (Workers Paid) | 8 Workers for other businesses; one D1 database for another business; **no Hyperdrive configurations**; R2 not enabled; `ascervon.com` registered with Cloudflare Registrar | **Yes.** Dedicated Ascervon Workers and Hyperdrive configurations in this account (§3). Workers Paid already covers them. Its included usage is shared by every Worker in the account. |
| Supabase organization (Pro plan, pay-as-you-go) | One production project belonging to another business | **Yes, as a new, separate project** (§2). The other business's project is never used. |
| Cloudflare D1 (included in Workers Paid) | One database for another business | **No** (§2.3) |
| Google Workspace organization | Another business's users | **Yes**, as a secondary domain with one Ascervon user (§4) |

## 2. Database: evaluation and recommendation

### 2.1 Options assessed

| Option | Incremental monthly cost | Isolation from the other businesses | Verdict |
| --- | --- | --- | --- |
| **A. New Supabase project in the existing Pro organization** (Micro compute) | **About $9.81** (Micro at $0.01344 an hour). The organization's $10 monthly compute credit is already used by the existing project. Add **about $4** only if the IPv4 add-on proves necessary (§2.4). No new subscription. ([compute](https://supabase.com/docs/guides/platform/manage-your-usage/compute), [IPv4](https://supabase.com/docs/guides/platform/manage-your-usage/ipv4), [billing](https://supabase.com/docs/guides/platform/billing-on-supabase)) | Separate Postgres server, separate database passwords, API keys and signing keys, separate backups and network restrictions. **Shared:** organization members and billing (§2.2). | **Recommended** |
| B. Neon Launch, new vendor account | $3.04–$19.74 by usage; no base fee | Fully separate vendor, members and billing | Alternative if a separate vendor is preferred. Adds an account to manage. |
| C. Cloudflare D1 (already paid) | $0 within the included allowance | Separate database. Access through bindings and account-level D1 permissions. | **Not viable without a rewrite.** D1 rejects `BEGIN`/`COMMIT`/`SAVEPOINT` and offers only atomic `batch()`, while the application relies on interactive transactions (read then write inside one transaction, and an advisory-locked migrator). ([SQL statements](https://developers.cloudflare.com/d1/sql-api/sql-statements/), [D1 API](https://developers.cloudflare.com/d1/worker-api/d1-database/)) |
| D. A schema or database inside the other business's Supabase project | $0 | **None**: the same server, credentials and backups as another business, including the project named in an open credential incident | **Rejected** |
| E. Neon Free or a Supabase Free project for production | $0 | — | **Rejected for production.** Neon Free keeps only a 6-hour restore window. A Free project cannot sit inside a Pro organization. ([Neon plans](https://neon.com/docs/introduction/plans), [pause/transfer](https://supabase.com/docs/guides/platform/project-transfer/pause-project)) |

### 2.2 What the recommended project isolates, and what it does not

| Isolated per project | Shared within the Pro organization |
| --- | --- |
| The Postgres server, the database passwords, the API keys and JWT signing keys ([API keys](https://supabase.com/docs/guides/getting-started/api-keys), [signing keys](https://supabase.com/docs/guides/auth/signing-keys)) | **Members.** On Pro, roles are Owner, Admin or Developer, and **each applies to every project in the organization**. A Developer can read every project's service key. Project-scoped and read-only roles require the Team plan, at $599 a month or more. ([access control](https://supabase.com/docs/guides/platform/access-control)) |
| Network restrictions (an IP allow list) and SSL enforcement, set per project ([network restrictions](https://supabase.com/docs/guides/platform/network-restrictions), [SSL](https://supabase.com/docs/guides/platform/ssl-enforcement)) | **Billing**, and the organization's egress and storage quotas |
| Backups and restores | **Platform audit logs** are not available on Pro ([audit logs](https://supabase.com/docs/guides/security/platform-audit-logs)) |
| **Scoped personal access tokens**, which can be limited to one project ([scoped tokens](https://supabase.com/changelog/scoped-personal-access-tokens-ga)) | |

**Controls that make the shared parts acceptable:**
1. **No additional members** in the organization. The founder is the only member, with two-factor authentication.
2. **Personal access tokens** only scoped to the Ascervon project, with an expiry. Revoke any unscoped token.
3. The open credential incident in the other business's project concerns **that project's** service key, which has no access to a new project. Close it anyway before the Ascervon project is created, and review the organization's existing tokens.
4. **The application never uses Supabase's API keys.** It connects to Postgres only, through Hyperdrive, as a least-privilege role (§2.5). Supabase's REST and auth features are not used.

### 2.3 Why D1 is not the no-cost answer

D1 is already paid for, has 30-day point-in-time restore at no cost, and allows up to 10 GB per database ([Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/), [limits](https://developers.cloudflare.com/d1/platform/limits/)). But the application's domain logic depends on interactive transactions:
- proposal acceptance;
- agreement execution;
- the event outbox;
- the founder-decisions register;
- migrations under an advisory lock.

Moving to D1 would mean rewriting each of those as batches, or moving them into Durable Objects. That is a re-architecture, and development is frozen. D1 remains an option to revisit only if the database bill ever matters more than that work.

### 2.4 Connection from Hyperdrive

- **Recommended connection.** Cloudflare's Supabase guide uses Supabase's **direct** connection ([Cloudflare guide](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/)). That connection is **IPv6-only** unless the IPv4 add-on is bought.
- **The free alternative.** The shared **session pooler** (port 5432) is reachable over IPv4 on every plan ([connecting](https://supabase.com/docs/guides/database/connecting-to-postgres)).
- **Unverified:** whether Hyperdrive reaches IPv6 origins, and whether it works through the session pooler.
- **Staging test, in order:**
  1. Hyperdrive to the session pooler. If it works, the cost is $0 extra.
  2. Hyperdrive to the direct connection.
  3. The IPv4 add-on, at about $4 a month.

  Record the result on the launch gate.

### 2.5 Least privilege, backups, limits and latency

- **Two roles**, exactly as in the grants below, plus `DATABASE_AUTO_MIGRATE=off` on production.
  - An **owner** role, used only for migrations.
  - An application role, **`ascervon_app`**, with data privileges only:
    ```sql
    CREATE ROLE ascervon_app LOGIN PASSWORD '<generated, high entropy>';
    GRANT CONNECT ON DATABASE postgres TO ascervon_app;
    GRANT USAGE ON SCHEMA public TO ascervon_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ascervon_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ascervon_app;
    ALTER DEFAULT PRIVILEGES FOR ROLE <owner> IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ascervon_app;
    ALTER DEFAULT PRIVILEGES FOR ROLE <owner> IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO ascervon_app;
    ```
  - The application never alters the schema, so its role needs no schema privileges. It refuses to run on a schema that is behind (domain-tested).
- **Network.** Turn on SSL enforcement. Network restrictions cannot pin Cloudflare's egress addresses reliably, so the controls are TLS and a high-entropy password held only in Hyperdrive.
- **Backups.**
  - Pro keeps **daily backups for 7 days** and restores in place, with downtime ([backups](https://supabase.com/docs/guides/platform/backups)). That is a recovery point of up to 24 hours.
  - Point-in-time recovery costs **about $100 a month** and is not recommended at launch ([PITR](https://supabase.com/docs/guides/platform/manage-your-usage/point-in-time-recovery)).
  - Instead, add a **daily** `pg_dump -Fc` to a private R2 bucket, using a bucket-scoped token ([R2 tokens](https://developers.cloudflare.com/r2/api/tokens/)). Run it from the founder's machine or a private scheduled job, never from this public repository's CI.
  - R2's free allowance is 10 GB-month, 1 million Class A and 10 million Class B operations ([R2 pricing](https://developers.cloudflare.com/r2/pricing/)). Enabling R2 is a checkout step on the account, so it needs authorization ([R2 get started](https://developers.cloudflare.com/r2/get-started/)).
  - Test a restore into staging before launch.
- **Spend.**
  - Micro compute is a fixed hourly price, so the database cost is predictable: about $9.81 a month, plus about $4 if IPv4 is needed.
  - Neither charge is covered by Supabase's spend cap.
  - Disk is 8 GB per project included.
- **Latency.**
  - A Pro project does not pause, so there is no cold start, unlike Neon.
  - Choose the US region closest to most customers. It cannot be changed later.
  - Hyperdrive pools connections near the database.

### 2.6 Staging database

| Option | Cost | Note |
| --- | --- | --- |
| **A separate database (`ascervon_staging`) and role inside the Ascervon project** (recommended) | $0 | No new account and no test data in the production database. It shares the server with production, which is acceptable at this size. *Unverified:* whether the session pooler routes to a non-default database name, so test it first; otherwise use the direct connection for staging. |
| Neon Free | $0 | A fully separate server, but one more vendor account |
| A second Supabase Micro project | about $9.81 a month | Not justified for staging |

---

## 3. Cloudflare: dedicated Ascervon resources inside the existing account

### 3.1 What Cloudflare can scope per Worker (generally available since 2026-09-15)

- **Tokens.**
  - An **account-owned API token** can be limited to **specified Workers**, with one of four roles: Metadata Read-only, Content Read-only, Editor or Admin.
  - **Editor** on one Worker covers deploy, versions, rollback, writing and deleting secrets, settings and renaming. Tailing logs needs only Metadata Read-only.
  - Sources: [changelog](https://developers.cloudflare.com/changelog/post/2026-09-15-granular-worker-permissions/), [Workers authorization](https://developers.cloudflare.com/workers/authorization/workers/), [account-owned tokens](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/).
- **Members and user groups** can receive an **Individual Workers** policy in the same way ([member scope](https://developers.cloudflare.com/fundamentals/manage-members/scope/)).
- **Limits.**
  - **Creating** a Worker needs Admin on all Workers, so the founder creates the two Ascervon Workers once.
  - **Custom domains** do not take per-Worker roles yet, so the founder attaches the domain once.
  - Routes need zone-level **Workers Routes** permission.
  - `wrangler login` cannot use granular permissions; deployments use `CLOUDFLARE_API_TOKEN` with the scoped token.
  - **Workers Builds** creates a broad token: edit on all Workers, KV and R2, plus routes on every zone ([Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)). So Ascervon **does not use Workers Builds**.

### 3.2 The Ascervon resource set

| Resource | Name | Scope |
| --- | --- | --- |
| Worker (staging) | `ascervon-staging` | Test data only. `DEPLOY_ENV=preview`. |
| Worker (production) | `ascervon-production` | `DEPLOY_ENV=production`. No test switches (the application refuses them). |
| Hyperdrive configurations | `ascervon-production-db`, `ascervon-staging-db` | Each bound only to its own Worker. The origin password is never returned by the API. ([Hyperdrive](https://developers.cloudflare.com/hyperdrive/concepts/how-hyperdrive-works/)) |
| Worker secrets | per Worker (`wrangler secret put … --env production`) | Values cannot be read back after they are set ([secrets](https://developers.cloudflare.com/workers/configuration/secrets/)). Not Secrets Store, which is in beta and scoped per service type, not per Worker ([Secrets Store](https://developers.cloudflare.com/secrets-store/access-control/)). |
| Non-secret variables | `env.production.vars` in `wrangler.jsonc` | In the repository; never a secret |
| R2 bucket (backups) | `ascervon-db-backups` | A token scoped to this bucket only |
| Zone | `ascervon.com` (already in the account) | DNS edits by the founder in the dashboard, or with a token scoped to this zone only, which is revoked after use |

### 3.3 API tokens (account-owned, each with an expiry and, where practical, an IP filter)

| Token | Permissions | Held by |
| --- | --- | --- |
| `ascervon-deploy-staging` | Workers: **Editor on `ascervon-staging` only** | The deploying machine |
| `ascervon-deploy-production` | Workers: **Editor on `ascervon-production` only** | The founder's machine only. Expiry 90 days. |
| `ascervon-logs` | Workers: Metadata Read-only on both Ascervon Workers | Monitoring |
| `ascervon-backups` | R2: Object Read & Write on `ascervon-db-backups` only | The backup job |
| `ascervon-dns` (temporary) | Zone DNS Edit on `ascervon.com` only | The founder, for the email records; revoked afterwards |

Hyperdrive is managed by the founder in the dashboard. Hyperdrive permissions are **account-level only**, so no Ascervon token holds Hyperdrive permission.

### 3.4 What per-Worker scoping does **not** isolate (honest limits)

| Shared or open | Mitigation |
| --- | --- |
| **Members with account-wide roles** see and change everything | No new members. The founder enforces two-factor authentication. Any future collaborator gets only an Individual Workers policy. |
| **Hyperdrive, D1 and KV permissions are account-level** | No Ascervon token has them. Review the **other businesses' existing tokens**: replace any account-wide Workers, Hyperdrive or D1 token with per-Worker tokens. Otherwise those tokens can reach Ascervon's resources. |
| **Possible binding gap (unverified).** The documentation implies a token with Editor on one Worker can deploy it with a binding to *any* resource ID in the account, which could read another business's database, or the reverse. | Test on staging before launch. Bind `ascervon-staging` to a throwaway Hyperdrive or KV with a staging-only token, and confirm whether the deploy is refused. Until proven refused, treat every Editor token as account-sensitive and hold it only on the founder's machine. |
| **Spending limits and alerts are account-wide.** Hitting the Workers spending limit blocks every business's Workers. ([spend management](https://developers.cloudflare.com/billing/manage/spend-management/)) | Alerts only, no blocking limit. Ascervon's own caps live in the application (rate limits, consultant budget). |
| **The audit log and billing** cover the whole account | Filter the audit log by the `ascervon-` resource names and token names |

**Assessment.** Per-Worker tokens and bindings give real separation of *who can deploy and configure what*, with no new subscription. They are not a hard boundary. The data itself is isolated where it matters most: in a separate Supabase project with its own credentials, which no other business's Worker is bound to.

## 4. Corporate email: the existing Google Workspace organization

### 4.1 Can the existing organization be used with proper separation?

Yes. Add Ascervon's domain as a **secondary domain**, not a user alias domain. A secondary domain has no fee of its own and holds its own users and groups. A user alias domain would give **every** existing user an address at the Ascervon domain, so it is wrong here. ([domains](https://knowledge.workspace.google.com/admin/domains/add-a-user-alias-domain-or-secondary-domain))

| Separated | How |
| --- | --- |
| Mailbox, contacts, calendar | A dedicated Ascervon user |
| Policies | A dedicated **organizational unit** (OU) for Ascervon, with its own settings |
| Administration | An admin role scoped to that OU where Google allows it (*snippet*) |
| Mail authentication | A DKIM key for the Ascervon domain, separate from the other domain's |
| Retention | Vault retention rules scoped to the OU (*snippet*) |

| **Still shared**, with no way to separate it |
| --- |
| One subscription and **one edition** for all users; one billing account; super administrators; one logo; some organization-wide settings. Drive sharing cannot be restricted by domain. ([limitations](https://knowledge.workspace.google.com/admin/domains/limitations-with-multiple-domains)) |
| There is no later split: separating Ascervon in future means migrating to a new Workspace account. |

**Recommendation:** use the existing organization now. It is the lean option: one additional licence, at the existing edition's price, and no second admin surface. Moving to a separate Workspace becomes worth its migration cost when Ascervon has employees, when another business is sold, or when a client contract requires dedicated tenancy.

**Cost:** one user licence at the organization's current edition. Third-party listings (*snippet*; Google's own pricing page loads its prices by script) give per user per month: Starter $7, Standard $14, Plus $22 on an annual plan, or $8.40, $16.80 and $26.40 flexible. A promotion has been reported. Do not count on it.

### 4.2 One mailbox, many addresses

A Workspace user can have up to **30 email aliases** at no extra cost ([aliases](https://knowledge.workspace.google.com/admin/users/add-or-delete-an-alternate-email-address-email-alias)). Google Groups addresses need no licence.

| Address | Type | Purpose |
| --- | --- | --- |
| `<founder>@ascervon.com` | The **one licensed user** | The founder's own address |
| `hello@` | Alias | General inquiries; the site's inquiry notifications |
| `sales@` | Alias | Proposals, acquisition pilot replies |
| `projects@` | Alias | Delivery correspondence |
| `support@` | Alias, becoming a Google Group when a second person joins | Client support during business hours |
| `billing@` | Alias, becoming a Group later | Invoices and remittance; Reply-To on invoice email |
| `partnerships@` | Alias | Partner and referral conversations |
| `notifications@` | Alias | Vendor and system alerts: Supabase, Cloudflare, uptime monitor, Resend. Filtered to a label. |
| `dmarc-reports@` | Google Group (free) | DMARC aggregate reports, kept out of the main inbox |

Configure each alias as a "Send mail as" identity so replies go out from the address that received the message. When a second person joins, convert `support@` and `billing@` to Groups (collaborative inbox), which needs no extra licence.

### 4.3 The application's transactional email (Resend)

- **Sending domain: the subdomain `send.ascervon.com`.** Resend recommends sending from a subdomain. ([domains](https://resend.com/docs/dashboard/domains/introduction))
  - Example From address: `Ascervon <notifications@send.ascervon.com>`, with **Reply-To `hello@ascervon.com`** or `billing@` for invoices.
  - A sending problem cannot damage the apex domain's reputation, and no record touches the apex MX.
- **API key:** a **sending-only** key restricted to that domain, stored as a Worker secret. ([API keys](https://resend.com/docs/api-reference/api-keys/create-api-key))
- **Webhooks:** signed (Svix). They are not used yet.
- **Return path:** Resend's subdomain name can only be set when the domain is first added. Changing it means deleting and re-adding the domain. ([custom return path](https://resend.com/docs/dashboard/domains/custom-return-path))
- **Free plan:** 3,000 emails a month and 100 a day. Pro is $20 a month for 50,000 emails. ([pricing](https://resend.com/pricing))

### 4.4 The complete DNS record set, with no conflicts

Every record is DNS-only (grey cloud). Use the exact values each provider's console shows at setup.

| Purpose | Name | Type | Value |
| --- | --- | --- | --- |
| Google domain verification | `ascervon.com` | TXT | `google-site-verification=…` (from the Admin console) |
| Mail delivery | `ascervon.com` | MX | `smtp.google.com`, priority 1 ([MX](https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace)) |
| SPF (apex) | `ascervon.com` | TXT | `v=spf1 include:_spf.google.com ~all`. This must be the only SPF record at the apex. ([SPF](https://knowledge.workspace.google.com/admin/security/set-up-spf)) |
| Google DKIM | `google._domainkey.ascervon.com` | TXT | Key generated in the Admin console for **this** domain ([DKIM](https://knowledge.workspace.google.com/admin/security/set-up-dkim)) |
| Resend DKIM | `resend._domainkey.send.ascervon.com` | TXT (or CNAME, not proxied, if Resend shows one) | Shown by Resend |
| Resend return path | `send.send.ascervon.com` | MX | `feedback-smtp.<region>.amazonses.com`, priority 10 |
| Resend SPF | `send.send.ascervon.com` | TXT | `v=spf1 include:amazonses.com ~all` |
| DMARC | `_dmarc.ascervon.com` | TXT | Staged; see below |

**Cloudflare Email Routing is not used on this domain.** It requires the apex MX records to itself, refuses to enable while another provider's MX exists (error 2008), and would replace Google's. ([Email Routing DNS](https://developers.cloudflare.com/email-routing/setup/email-routing-dns-records/)) `NOTIFICATIONS-AND-EMAIL.md` mentions Email Routing as a free interim. That interim no longer applies now that Workspace is chosen.

**DMARC rollout** (Google's recommended path, [DMARC rollout](https://knowledge.workspace.google.com/admin/security/recommended-dmarc-rollout)):

| Stage | Policy |
| --- | --- |
| Day 0 | SPF and DKIM live for both senders. Send test messages from Gmail and from the application. |
| After 48 hours | `v=DMARC1; p=none; rua=mailto:dmarc-reports@ascervon.com` |
| After about 1 week of clean reports | `p=quarantine`, raised gradually. Newer DMARC specifications drop the `pct` tag, so raise strictness by stage, not by percentage. |
| After clean quarantine reports | `p=reject` |

Both senders align under relaxed alignment:
- Google signs as `ascervon.com`.
- Resend signs as `send.ascervon.com`, a subdomain of the From domain's organizational domain.

### 4.5 Inbound inquiries and internal notifications

1. A visitor submits the form or the Project Architect, or talks to the consultant.
2. The inquiry is **saved first**, in the database.
3. An inquiry email goes from `notifications@send.ascervon.com` to `hello@ascervon.com`. Variables: `INQUIRY_TO_EMAIL` / `INQUIRY_FROM_EMAIL`.
4. An alert goes to a **Google Chat** space through its webhook (`INQUIRY_WEBHOOK_URL`). Chat webhooks need a Business or Enterprise Workspace account, which this organization is. The message carries only the name, the company and a workspace link, never the message text.
5. If a notification fails, the existing "alert could not be delivered" notification fires in the workspace. The inquiry is never lost.
6. Vendor alerts (Supabase, Cloudflare, uptime monitor) go to `notifications@`.

---

## 5. Authorizations still needed (none given yet)

| # | Authorization | Incremental monthly cost |
| --- | --- | --- |
| 1 | Create the two Ascervon Workers and the scoped tokens in the existing account | $0 (Workers Paid already paid) |
| 2 | Create the Supabase project `ascervon-production` (Micro) in the existing Pro organization | about $9.81, plus about $4 only if IPv4 is needed |
| 3 | Create the Hyperdrive configurations | $0 |
| 4 | Enable R2 (checkout step) and create the backup bucket | $0 within the free allowance |
| 5 | One Workspace licence, plus adding the secondary domain | one licence at the edition price |
| 6 | Resend account and domain verification | $0 |
| 7 | DNS records for mail (§4.4) | $0 |
| 8 | Production deployment and attaching the domain | after every launch blocker clears |

**New recurring cost at launch:** about **$9.81–$13.83 a month** for the database, plus one Workspace licence. No new Cloudflare subscription and no new database vendor.
