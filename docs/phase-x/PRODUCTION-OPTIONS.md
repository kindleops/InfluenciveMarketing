# Production infrastructure options

> **Superseded on 13 December 2026** by `INFRASTRUCTURE-AND-EMAIL-PLAN.md`. The founder chose the existing paid Cloudflare account (no second account, no second Workers Paid subscription) and a new Supabase project in the existing Pro organization, in place of Neon. This document is kept as the record of the options assessed on 12 December.

Prices were read from each vendor's own pricing page on 2026-12-12, in USD, unless the text says otherwise. Exceptions are marked *snippet*: the vendor's page could not be loaded, so the figure comes from search results or a third-party page. Prices change, so confirm each one on the vendor's page at purchase.

Nothing here has been bought, created or configured. Every option is a founder decision on the private launch desk.

## 1. What the application needs

| Need | Detail |
| --- | --- |
| Engine | PostgreSQL, reached from Cloudflare Workers through Hyperdrive. The application also runs on SQLite, but only for local development and tests. It does not support D1; porting it would be a project of its own, and development is frozen. |
| Isolation | A separate account and separate credentials from every other business the founder runs. Ascervon data must never share a database, project, organisation, access token or person-level login with unrelated production systems. |
| Recovery | Restore to any point in at least the last 7 days. Also a weekly logical dump to a location the founder controls, outside the database provider. Uploaded files are stored in the database, so they are covered by both. |
| Load | Small. Each inquiry, proposal, portal visit and model call is a few rows. The database is idle most of the day. |
| Security | TLS on every connection. At-rest encryption run by the provider. Two-factor authentication on the provider account. A least-privilege role for the application, separate from the role that runs migrations. |

## 2. What already exists, and why it is not reused

- **Existing Postgres provider organisation.** The founder has a paid organisation that hosts unrelated production projects. Adding an Ascervon project there would cost about $10 a month for one Micro compute instance. But it would share organisation members, access tokens and billing with systems outside Ascervon, which breaks the isolation requirement. Not recommended.
- **Existing Cloudflare account.** It runs unrelated Workers. Workers Paid is billed per account, so if this account already pays for it, an Ascervon Worker there adds nothing to the bill. The catch is that an account-wide API token, or any dashboard user, would reach Ascervon too. Section 4 covers this choice.
- **D1.** The application cannot use D1 without being ported, and porting is out of scope while development is frozen.

## 3. Database options

Each Neon cost below assumes the smallest compute size (0.25 compute units), about 1 GB of data, and Neon's billing rates:

| Rate | Price |
| --- | --- |
| Compute | $0.106 per compute-unit hour |
| Storage | $0.35 per GB-month |
| Restore history | $0.20 per GB-month |

Neon suspends a database after 5 minutes without use. Hyperdrive holds idle connections open for up to 10 minutes. It could not be confirmed whether those open connections keep Neon awake, so the cost range runs from "mostly asleep" to "always on".

| | **A. Neon Launch (recommended)** | B. Crunchy Bridge Hobby-0 | C. Supabase Pro, new separate organisation |
| --- | --- | --- | --- |
| Monthly cost | **$3.04 to $19.74.** $3.04 at 100 active hours a month; $8.34 at 300 hours; $19.74 always on. No base fee and no minimum spend. | **About $10.** $9 for the instance plus $0.10 per GB of storage, so about $1 for 10 GB. | **$29.** The plan is $25 a month per organisation, and its $10 compute credit covers one Micro instance. Add $4 for the IPv4 add-on, because Cloudflare documents the direct connection for Hyperdrive and that connection is IPv6-only without the add-on. |
| Recovery | Restore to any point in the last 7 days. Restores and tests use branches. | Daily backups plus continuous write-ahead-log archiving, which allows point-in-time restore. | Daily backups kept 7 days. Point-in-time restore is an extra $100 a month. |
| Availability | Scales to zero. The first request after an idle period waits while compute resumes. | Always on, so no cold start. It has only 0.5 GB of memory. | Always on. |
| Isolation | Separate vendor and separate account. | Separate vendor and separate account. | Separate organisation with its own members and tokens. Same vendor as the existing organisation. |
| Fit | Lowest cost for an application that is idle most of the day. Branches make the pre-launch restore test cheap. | Predictable bill. No cold starts. | Pays for authentication, storage and realtime features the application does not use. Most expensive. |

**Recommendation: A (Neon Launch), in its own account, in the region nearest the customers.**
- If cold starts on the first request of the day prove noticeable, B is the like-for-like move. The application only needs a new connection string, because migrations are plain SQL and Hyperdrive is configured the same way.
- Staging can run on Neon's free plan for $0: 100 compute-unit hours a month, 1 GB of storage and a 6-hour restore window. That is acceptable for test data only.

**Other options considered:**

| Option | Price | Why not chosen |
| --- | --- | --- |
| Aiven Developer | $5 | Not preferred over B. |
| AWS RDS t4g.micro | about $11.68 plus storage (*snippet*) | Not preferred over B. |
| AWS Lightsail | $15 | Not preferred over B. |
| Prisma Postgres Starter | $10 | Not preferred over B. |
| Neon free plan or Supabase free plan, for production | $0 | Neon Free keeps only 6 hours of restore history. Supabase Free pauses after a week without use and has no managed backups. Neither is acceptable for customer data. |

## 4. Hosting account

| | **Separate Cloudflare account for Ascervon (recommended)** | Existing Cloudflare account |
| --- | --- | --- |
| Monthly cost | $5 for Workers Paid, billed per account. | $0 more if that account already pays for Workers Paid; otherwise $5. |
| Isolation | Complete. Separate users, tokens, audit log and billing. | API tokens must be scoped to Ascervon resources only. Every dashboard user on the account can see and change Ascervon. |
| Why paid | Workers Free allows only 10 ms of CPU per request, which is too little for server rendering. Workers Paid includes 10 million requests and 30 million CPU-milliseconds a month and unlimited Hyperdrive queries. | Same. |

## 5. Backups and monitoring

| Item | Choice | Monthly cost |
| --- | --- | --- |
| Point-in-time restore | Included in option A or B. | $0 |
| Weekly logical dump | `pg_dump -Fc` to R2 on the Ascervon Cloudflare account. R2's free allowance is 10 GB of storage, 1 million write operations and 10 million read operations a month, with no egress fees. Beyond that, storage costs $0.0185 per GB-month for new accounts from 2027-01-01. Run the dump from the founder's machine or a private scheduled job. Do not run it from this public repository's CI. | $0 at this size |
| Uptime checks | UptimeRobot free plan: 50 monitors at 5-minute intervals, commercial use allowed. Cloudflare's own health checks need the $20-a-month Pro zone plan, which is not needed. | $0 |
| Error tracking | Workers logs. The free plan gives 0.5 GB a day kept for 7 days; the paid plan includes 50 GB. A Sentry free account (1 user, 5,000 errors a month) is optional. | $0 |
| Restore test | Restore into a branch before launch, then once a quarter. | $0 on Neon |

## 6. Recommended monthly infrastructure total

| Item | $/month |
| --- | --- |
| Workers Paid (Ascervon account) | 5.00 |
| Neon Launch | 8.34 (range 3.04 to 19.74) |
| Domain, .com at Cloudflare Registrar, $11.17 a year (*snippet*) | 0.93 |
| R2 backups, uptime checks, error logs | 0.00 |
| **Total** | **14.27 (range 8.97 to 25.67)** |

Mailbox, transactional email and payment fees are separate. See `NOTIFICATIONS-AND-EMAIL.md` and `PAYMENTS.md`.
