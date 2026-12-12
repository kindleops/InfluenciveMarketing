# Infrastructure and email plan: checks before provisioning

The founder has approved this architecture in principle. Nothing has been created, bought or configured, and no DNS record has changed. Each step below that costs money or changes production needs its own authorization on the private approval desk.

Facts were read from vendor documentation on 2026-12-12. The *Source* column links the page. Figures marked *snippet* came from a third-party page or a search result because the vendor's own page could not be read. Recheck those before purchase.

Related documents: `PRODUCTION-OPTIONS.md` (the options and their costs), `DEPLOYMENT-RUNBOOK.md` (the steps), `NOTIFICATIONS-AND-EMAIL.md` (inquiry alerts, and the full email record reference).

---

## 1. Database: Neon Launch for production, Neon Free for staging

### 1.1 Pricing and usage limits

| Item | Verified value | Source |
| --- | --- | --- |
| Launch compute | $0.106 per compute-unit hour (CU-hour), nothing included, no monthly minimum | [Neon plans](https://neon.com/docs/introduction/plans) |
| Launch storage | $0.35 per GB-month | same |
| Launch restore history | $0.20 per GB-month, kept up to 7 days. **The default is 1 day**, so it must be raised to 7 when the project is created. | same; [backup and restore](https://neon.com/docs/guides/backup-restore) |
| Launch egress | 500 GB a month per project included, then $0.09 per GB | Neon plans |
| Launch branches | 10 per project; extra branches $1.50 per branch-month | same |
| Free (staging) | 100 CU-hours and 1 GB per project; 6-hour restore window; compute always suspends after 5 minutes idle | same |
| Expected production cost | 0.25 CU fixed size, about 1 GB: $3.04 at 100 active hours a month, $8.34 at 300, and **$19.74 always on**. With compute fixed at 0.25 CU, $19.35 is the most compute can cost in a month. | arithmetic on the prices above |

### 1.2 Spending alerts and resource limits

| Control | What it does | Plan |
| --- | --- | --- |
| **Fixed compute size** (autoscaling minimum = maximum = 0.25 CU) | This is the real ceiling. Compute can never cost more than about $19.35 a month at 0.25 CU. | Set at creation |
| Neon spending notifications | Emails organization admins at 80% and 100% of a dollar threshold. Checked every 15 minutes. **It does not stop usage**: Neon has no hard spend limit (it is on Neon's roadmap). ([spending limit](https://neon.com/docs/introduction/spending-limit)) | Threshold $25, sent to the notifications address |
| Per-project consumption quotas (API) | A hard stop that suspends the project's compute until the next billing period. Use it on **staging only**: on production it would cause an outage, which is worse than a few dollars of overspend. ([consumption limits](https://neon.com/docs/guides/consumption-limits), *snippet*) | Staging: an active-time quota |
| Cloudflare budget alert | An account-wide dollar threshold, email only; it does not stop usage. ([budget alerts](https://developers.cloudflare.com/billing/manage/budget-alerts/)) | $10 threshold on the Ascervon account |
| Cloudflare Workers spending limit | Account-wide. It blocks new invocations with error 1103 once overage passes the limit. It is not an exact cap, cannot target one Worker, and does not cover Hyperdrive or R2. ([spend management](https://developers.cloudflare.com/workers/platform/spend-management/)) | Alerts-only mode on a dedicated account. **Never on a shared account**, where one business's traffic could block another business's site. |
| Worker CPU limit | `limits.cpu_ms`: the Paid default is 30 seconds per request, and it can be set lower ([limits](https://developers.cloudflare.com/workers/platform/limits/)) | Set it after staging measurements, with generous headroom over the slowest real request |
| Application limits | The consultant has per-visitor and site-wide daily model caps. Inquiry, upload, sign-in and the other endpoints have database-backed rate limits. | Already built |

### 1.3 Backup and restoration

| Requirement | How it is met |
| --- | --- |
| Point-in-time restore for 7 days | Raise Launch restore history to 7 days at creation (about $0.20 per GB-month). Restoring branches the database at a timestamp, and Neon keeps the pre-restore state as a backup branch. ([branch restore](https://neon.com/docs/introduction/branch-restore)) |
| Protection against accidental deletion | Mark the production branch **protected**: it cannot be deleted or reset (Launch allows 2 protected branches). ([protected branches](https://neon.com/docs/guides/protected-branches)) |
| A copy outside Neon | Weekly `pg_dump -Fc` over the **direct** connection string, with a `pg_dump` at least as new as the server, saved to a private R2 bucket. Run it from the founder's machine or a private scheduled job, **never from this public repository's CI**. |
| Recovery point and time | Recovery point: minutes, within 7 days. Recovery time: under 1 hour (restore the branch, verify it, then repoint Hyperdrive or let the branch take over). |
| Tested restore | Once on staging before launch, once on a production branch before the first customer, then quarterly. Record each test on the launch gate. |

### 1.4 Isolation and least privilege

- **A dedicated Neon account and organization for Ascervon.** It shares nothing with any other business: no members, API keys or billing. Require two-factor authentication or a passkey for the organization. Neon has no single sign-on yet. ([organizations](https://neon.com/docs/manage/orgs-manage))
- **Two database roles:**
  - **Owner role**, created in the Neon console. It gets Neon's `neon_superuser` privileges (`CREATEDB`, `CREATEROLE`, `BYPASSRLS`). It is used **only** to run migrations, from the founder's machine, with the direct connection string.
  - **Application role**, created with SQL. It starts with no privileges beyond those of `PUBLIC` ([roles](https://neon.com/docs/manage/roles)), then gets exactly:
    ```sql
    CREATE ROLE ascervon_app LOGIN PASSWORD '<generated, at least 60 bits of entropy>';
    GRANT CONNECT ON DATABASE <db> TO ascervon_app;
    GRANT USAGE ON SCHEMA public TO ascervon_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ascervon_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ascervon_app;
    ALTER DEFAULT PRIVILEGES FOR ROLE <owner> IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ascervon_app;
    ALTER DEFAULT PRIVILEGES FOR ROLE <owner> IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO ascervon_app;
    ```
- **No schema changes at runtime.** Set `DATABASE_AUTO_MIGRATE=off` on production; this switch was added in this phase. The application then never alters the schema, so its role needs no schema privileges. A release with a new migration runs `npm run db:migrate` under the owner role **before** deploying. If the schema is behind, the application refuses to run instead of changing it. A domain test covers this on SQLite and Postgres.
- **Connections.** Hyperdrive gets the **direct** (unpooled) connection string of the application role. Both Neon and Cloudflare document this. ([Neon guide](https://neon.com/docs/guides/cloudflare-hyperdrive), [Cloudflare guide](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/neon/)) TLS is required.
- **Gaps on Launch, accepted:**
  - IP allow lists and private networking are only on Neon's Scale plan, so the database endpoint is reachable from the internet. It is protected by TLS and a high-entropy password.
  - Encryption at rest is AES-256, with keys in AWS KMS.
- **Region.** It cannot be changed after the project is created. Choose the US region closest to most customers.

### 1.5 First-request latency and connection behaviour

| Question | What is known | What staging must measure |
| --- | --- | --- |
| How slow is a resume from idle? | Neon documents resume as "a few hundred milliseconds", a little longer after more than 7 days idle, and the first queries are slower while the cache warms. ([compute lifecycle](https://neon.com/docs/introduction/compute-lifecycle)) | Time to first byte of a database-backed page after 6, 15 and 60 minutes idle, 10 samples each |
| When does Neon suspend? | After 5 minutes without queries. On Launch the timeout cannot be changed, only turned off; custom timeouts are Scale-only. | — |
| Does Hyperdrive keep Neon awake? | **Unverified.** Neon stays awake only while queries run. Hyperdrive keeps pooled connections open, but neither vendor says whether it sends keepalive queries. | Whether Neon suspends while Hyperdrive holds connections, read from the Neon console's compute activity |
| Decision rule | If cold first requests exceed 1.5 s at the 95th percentile, or Hyperdrive keeps compute awake anyway, turn off scale-to-zero on production. That costs $19.74 a month at 0.25 CU, the top of the approved range. | — |

Mitigations Neon documents: same region as the Worker's users, a longer connect timeout, and retry with backoff. ([connection latency](https://neon.com/docs/connect/connection-latency))

---

## 2. Cloudflare account structure

The domain is registered with Cloudflare Registrar in an existing account that also runs other businesses' Workers.

**What cannot be scoped inside one account** (Cloudflare documentation):
- Workers and Hyperdrive roles and API token permissions are **account-wide**. A deploy token able to edit Ascervon's Worker can edit every Worker and Hyperdrive configuration in the account. ([permissions](https://developers.cloudflare.com/fundamentals/api/reference/permissions/))
- Members can be limited to specific domains, but not to specific Workers. A Domain Administrator also gets read access to account-wide Worker resources. ([member scopes](https://developers.cloudflare.com/fundamentals/manage-members/scope/), [roles](https://developers.cloudflare.com/fundamentals/manage-members/roles/))
- The Workers spending limit and budget alerts are **account-wide**.
- A Worker's custom domain must be a zone **in the same account** as the Worker. ([custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/))

| | **Recommended: a dedicated Ascervon account, with the domain moved into it** | Stay in the existing account |
| --- | --- | --- |
| Security | Separate members, tokens and 18-month audit log. A leaked Ascervon deploy token cannot touch other businesses' Workers, and the reverse holds. | Every Workers or Hyperdrive token reaches every business. Mitigations: account-owned tokens with an IP filter and an expiry, required two-factor authentication, and audit-log review. They reduce the risk but do not remove it. |
| Spending | Ascervon's own spending limit and alerts. | Shared. A limit set for one business blocks every business's Workers. |
| Operations | One self-serve inter-account domain move, best done now, before any email records exist (details below). Separate billing. | No move needed. One dashboard. |
| Cost | $5 a month for Workers Paid on the new account. | $0 more if the existing account already pays for Workers Paid. |

**How the self-serve domain move works** ([inter-account transfer](https://developers.cloudflare.com/registrar/account-options/inter-account-transfer/), [move a domain](https://developers.cloudflare.com/fundamentals/manage-domains/move-domain/)):
1. Prerequisites: the domain has been registered for more than 10 days; the zone is added to the new account first; DNSSEC is off; no registrar locks are set.
2. The new account accepts the move within 5 days.
3. Only the WHOIS contacts move with the domain. Export the DNS records and import them; certificates are reissued.
4. A 30-day transfer lock follows.

Pre-launch, with no mail and no live site, the move is low-risk. This is a founder decision; nothing moves without authorization.

---

## 3. Corporate email: the existing Google Workspace organization

### 3.1 Can the existing organization be used with proper separation?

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

### 3.2 One mailbox, many addresses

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
| `notifications@` | Alias | Vendor and system alerts: Neon, Cloudflare, uptime monitor, Resend. Filtered to a label. |
| `dmarc-reports@` | Google Group (free) | DMARC aggregate reports, kept out of the main inbox |

Configure each alias as a "Send mail as" identity so replies go out from the address that received the message. When a second person joins, convert `support@` and `billing@` to Groups (collaborative inbox), which needs no extra licence.

### 3.3 The application's transactional email (Resend)

- **Sending domain: the subdomain `send.ascervon.com`.** Resend recommends sending from a subdomain. ([domains](https://resend.com/docs/dashboard/domains/introduction))
  - Example From address: `Ascervon <notifications@send.ascervon.com>`, with **Reply-To `hello@ascervon.com`** or `billing@` for invoices.
  - A sending problem cannot damage the apex domain's reputation, and no record touches the apex MX.
- **API key:** a **sending-only** key restricted to that domain, stored as a Worker secret. ([API keys](https://resend.com/docs/api-reference/api-keys/create-api-key))
- **Webhooks:** signed (Svix). They are not used yet.
- **Return path:** Resend's subdomain name can only be set when the domain is first added. Changing it means deleting and re-adding the domain. ([custom return path](https://resend.com/docs/dashboard/domains/custom-return-path))
- **Free plan:** 3,000 emails a month and 100 a day. Pro is $20 a month for 50,000 emails. ([pricing](https://resend.com/pricing))

### 3.4 The complete DNS record set, with no conflicts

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

### 3.5 Inbound inquiries and internal notifications

1. A visitor submits the form or the Project Architect, or talks to the consultant.
2. The inquiry is **saved first**, in the database.
3. An inquiry email goes from `notifications@send.ascervon.com` to `hello@ascervon.com`. Variables: `INQUIRY_TO_EMAIL` / `INQUIRY_FROM_EMAIL`.
4. An alert goes to a **Google Chat** space through its webhook (`INQUIRY_WEBHOOK_URL`). Chat webhooks need a Business or Enterprise Workspace account, which this organization is. The message carries only the name, the company and a workspace link, never the message text.
5. If a notification fails, the existing "alert could not be delivered" notification fires in the workspace. The inquiry is never lost.
6. Vendor alerts (Neon, Cloudflare, uptime monitor) go to `notifications@`.

---

## 4. Authorizations still needed (none given yet)

| # | Authorization | Cost |
| --- | --- | --- |
| 1 | Cloudflare account structure: a dedicated account and the domain move, or staying in the existing account | $5 a month, or $0 |
| 2 | Neon account and staging project (Free) | $0 |
| 3 | Neon Launch production project | $3.04–$19.74 a month |
| 4 | One Workspace licence, plus adding the secondary domain | One licence at the edition price |
| 5 | DNS records in §3.4 | $0 |
| 6 | Resend account and domain verification | $0 |
| 7 | Production deployment | after every launch blocker clears |
