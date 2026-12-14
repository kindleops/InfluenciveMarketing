# 06 · Operating cost analysis

Status: estimate from **published Cloudflare list prices**, read 13 Dec 2026 from
developers.cloudflare.com (links below and in Appendix B). Ascervon's own commercial terms,
prices and margins are deliberately not in this public document. Traffic figures here are
**illustrative scenarios, not forecasts**: we have no Labs traffic data yet.

## 1. What Labs uses, and what it costs at list price

| Component | Used for | Published price (read 13 Dec 2026) | Source |
|---|---|---|---|
| Workers Paid plan | Already held by the founder's account (F-13D-infra: "existing subscription") | "Minimum charge of $5 USD per month for an account"; includes "10 million" requests a month, then "+$0.30 per additional million"; "30 million CPU milliseconds included per month", then "+$0.02 per additional million CPU milliseconds" | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Workers Static Assets | Registry JSON, JS and CSS bundles, fonts, images, downloadable templates | "Requests to static assets are free and unlimited"; no storage charge; 100,000 files per Worker version and 25 MiB per file on Workers Paid | [Billing and limitations](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [Limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Workers Analytics Engine | Privacy-preserving event counts (doc 05 §7) | Workers Paid: "10 million" data points written per month included, then "+$0.25 per additional million"; "1 million" read queries included, then "+$1.00 per additional million". The page states: "Currently, you will not be billed for your use of Workers Analytics Engine." | [Analytics Engine pricing](https://developers.cloudflare.com/analytics/analytics-engine/pricing/) |
| Cloudflare Web Analytics | Page views and referrers | Described as free and "Available on all plans" | [Web Analytics](https://developers.cloudflare.com/web-analytics/about/) |
| Turnstile | Only if a server-side tool is later approved | Free plan: "Up to 20 widgets", "Unlimited challenges" | [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) |
| Rate Limiting binding | Guarding Labs endpoints | No price published on the binding or pricing pages (not verified). Fallback: the existing database limiter | [Binding docs](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) |
| R2 | **Not needed in release 1.** Only if downloads outgrow the 25 MiB file limit | Standard storage "$0.0185 / GB-month"; free tier "10 GB-month / month"; "no charges for egress" | [R2 pricing](https://developers.cloudflare.com/r2/pricing/) |
| KV, D1 | **Not needed.** Shared configurations live in URLs, not storage | See Appendix B | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Workers AI, any paid API | **Not used** (directive §04, §10) | n/a | n/a |

## 2. The one cost that scales: page requests through the Worker

Static assets are free. **Pages are not necessarily static assets.** The site runs on
OpenNext, which serves prerendered pages through the Worker (from its cache) rather than
straight from the asset store, so each Labs page view is likely to count as a Worker request.
This must be confirmed against the OpenNext build output before launch (a phase 1 task).

Under that assumption, illustrative monthly scenarios for **Labs alone**, at list price,
before the site's other traffic:

| Scenario (illustrative) | Labs page views a month | Worker requests (page plus about one data request) | Requests above the 10M included | Request cost at $0.30 per million | CPU (assuming about 5 ms per page, an estimate) | CPU above the 30M ms included |
|---|---|---|---|---|---|---|
| Quiet | 50,000 | about 100,000 | 0 | $0 | 0.5M ms | 0 |
| Healthy | 500,000 | about 1M | 0 | $0 | 5M ms | 0 |
| Breakout | 5,000,000 | about 10M | about 0 | about $0 | 50M ms | 20M ms, about $0.40 |

Method: requests are page views times two (an HTML request and a typical data or prefetch
request); CPU is an assumed 5 ms per prerendered page served from cache, to be replaced by
measured values from Workers observability once Labs runs on staging. The included
allowances are shared with the rest of ascervon.com, so the real question is the site's
total, which the launch desk tracks privately.

**Conclusion:** at any traffic Labs can plausibly reach in its first year, its marginal
Cloudflare cost at list price is a few dollars a month or less on the existing plan. The
designs that would change this are all excluded from release 1: server-rendered social
images per request, server-side audits, hosted MCP servers, stored user content, and paid
AI APIs.

## 3. Event counting

- Events: copy source, download, export, registry fetch (if routed through the Worker).
  Assume at most a few events per engaged visit.
- Even the breakout scenario (5M page views) stays near the 10M included data points if
  events average under two per view. Billing for Analytics Engine is not currently active
  (source above), but we plan as if it were.
- Routing registry JSON through the Worker to count fetches turns free asset requests into
  billed Worker requests. At registry scale (thousands to low millions a month) the cost is
  cents; the alternative is reading Cloudflare's zone analytics for the `/labs/r/` path at no
  cost. Decision D6.

## 4. Costs that are not Cloudflare

| Item | Cost | Note |
|---|---|---|
| Fonts | None | All OFL, self-hosted, already in the repository |
| Libraries | None | Permissive open-source only (doc 07) |
| Design tools | None required | Kits and templates are authored as code and open formats; no paid design-tool seats are assumed |
| GitHub (mirror repository, templates) | None for public repositories | Publishing needs authorisation (D5) |
| Counsel review of licences | Professional fees | Outside this plan; needed before public release (doc 07 §6) |
| People time | The real cost | Build, review and maintenance. Estimates in doc 12 are labelled as estimates. |

## 5. Upkeep that costs time, not money

- **Price-dependent tools** (an AI inference cost calculator) need scheduled manual price
  checks; this is why that tool is deferred (doc 11).
- **Dependency updates** for shipped components: a monthly review, automated by the CI
  licence and budget checks.
- **Registry health:** if we list in the public directory, our registry's uptime is
  monitored publicly; static assets make that cheap to keep high.

## 6. Guard rails against surprise bills

1. No Labs endpoint accepts unbounded work: fixed schemas, body-size caps, rate limits.
2. No endpoint calls a third-party API.
3. A budget alert on the account's Workers usage (a dashboard setting, founder's action).
4. Every new server-side feature in Labs requires a cost line in this document before it is
   built.

## 7. Measured (14 Dec 2026, F-13D-LABS §08)

Revised by lane D1 (F-16D §1) on 14 Dec 2026 for the **whole website**, not Labs alone.
Evidence and method: [doc 16](16-INFRASTRUCTURE.md). Patches:
[`infra/`](infra/README.md). Earlier versions of this section assumed 2 Worker requests
per view, then corrected it to 55 to 111 (doc 16 round 1); both are superseded by 7.2.

### 7.1 How the site is served and billed

| What | Served by | Billed as |
|---|---|---|
| Every page, every RSC request (navigation and prefetch), route handlers (`/icon.svg`, `/robots.txt`, `/api/*`), and today `/_next/image` | The Worker (OpenNext). Prerendered pages are read from `cdn-cgi/_next_cache/` in the static assets, which only the Worker can read | One Worker request each, plus its CPU time |
| `/_next/static/*` (JS, CSS, fonts), `public/` files (brand, images, video), Labs registry and downloads once released | Workers Static Assets; the Worker does not run | Free: "Requests to static assets are free and unlimited" |
| Database | Postgres through Hyperdrive in production (`src/server/db/index.ts`); SQLite only on a developer's machine; D1 is not used | Hyperdrive on Workers Paid: queries "Unlimited", "connection pooling and query caching are included in Workers Paid plan, so do not incur any additional charges". The Postgres host is billed by its own provider (not Cloudflare; not priced here) |
| Logs and traces | Workers Logs (`observability.enabled: true` in `wrangler.jsonc`), every invocation | Ingested and stored GB (below) |
| Bandwidth | Cloudflare network | "There are no additional charges for data transfer (egress) or throughput (bandwidth)" |

### 7.2 Inputs: measured locally, per page view

| Input | Today | With the patches (01–06, 09, 10) | Source and limits |
|---|---|---|---|
| Worker requests per view, mean of 11 public routes: desktop idle / scrolled; phone idle / scrolled | 57.7 / 115.4; 26.7 / 73.5 | 7.9 / 9.2; 7.2 / 9.2 | Exact counts, local workerd, Chromium (doc 16 §4.1) |
| Planning figure (mean of the four, plus intent prefetches) | **68** | **12** (8.4 measured, plus about 4 for two hovered or touched links) | The intent allowance is an assumption |
| Isolate CPU per Worker request | prefetch of a dynamic route 10 to 25 ms; rendered page 21 to 42 ms | cache hit 12 to 17 ms; full-route segment prefetch higher per request, far fewer requests | Local V8 profiler busy time on a quiet machine (doc 16 round 1); round 2 runs on a loaded machine gave the same ordering with higher absolute values. **Not billed CPU** |
| Planning CPU per view | **about 1,370 ms** (68 × about 20 ms; round 1 measured 907 to 1,379 ms for one desktop view) | **about 190 ms** (12 × about 16 ms) | Local estimate; an upper bound is likely, because the profiler counts GC and VM work and runs with the inspector attached |
| Database statements per view | public pages 0; workspace pages 4 to 52, plus one title query per detail prefetch on list pages | public 0; workspace the same | Local Postgres statement log (doc 16 F5) |
| Bytes through the Worker per view (brotli estimate) | 412 KB desktop scrolled | 45 KB | Free either way (no egress charge) |
| Bytes to the visitor, first view | about 1.3 MB (fonts 605 KB) | about 1.3 MB | Visitor cost, not account cost |
| Log volume per invocation | not measurable locally | | **Assumption: 0.5 to 1.5 KB.** Staging gives the real figure |

### 7.3 Published list prices used (Workers Paid, read 14 Dec 2026)

| Item | Included each month | Above that | Source |
|---|---|---|---|
| Plan | "minimum charge of $5 USD per month for an account" | | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Requests | "10 million included per month" | "+$0.30 per additional million" | same |
| CPU time | "30 million CPU milliseconds included per month" | "+$0.02 per additional million CPU milliseconds" | same |
| Static assets | "free and unlimited" | | same |
| Bandwidth | "no additional charges for data transfer (egress) or throughput (bandwidth)" | | same |
| Hyperdrive | queries "Unlimited" | no additional charges | [Hyperdrive pricing](https://developers.cloudflare.com/hyperdrive/platform/pricing/) |
| Observability ingestion (Workers Logs, traces) | "50 GB per billing cycle" | "$0.25 per GB" | [Observability pricing](https://developers.cloudflare.com/observability/pricing/) ("takes effect on December 1, 2026") |
| Observability storage | "10 GB-month per billing cycle" | "$0.10 per GB-month" | same; retention is 7 days ([Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)) |
| D1 (not used; for comparison only) | 25 billion rows read, 50 million rows written, 5 GB | $0.001 per million rows read, $1.00 per million rows written, $0.75 per GB-month | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |

The included allowances are per account. The account is shared with the founder's other
businesses (`wrangler.jsonc` header), so the real headroom is whatever they leave; the
tables below show this site's usage as if it had the allowance to itself, and its gross
usage so the shared total can be added up privately.

### 7.4 Site-wide scenarios (illustrative traffic, not forecasts)

Local estimates at list price, above the included allowances, with this site alone on the
account. Storage of logs assumes the 7-day retention averages a quarter of a month's
ingestion.

| Page views a month | | Worker requests | Request cost | CPU (local estimate) | CPU cost | Log ingestion at 0.5 to 1.5 KB | Log cost | **Total above the $5 plan** |
|---|---|---|---|---|---|---|---|---|
| 100,000 | Today | 6.8 M | $0 | 137 M ms | $2.14 | 3 to 10 GB | $0 | **about $2** |
| | Patched | 1.2 M | $0 | 19 M ms | $0 | 1 to 2 GB | $0 | **$0** |
| 1,000,000 | Today | 68 M | $17.40 | 1,370 M ms | $26.80 | 34 to 102 GB | $0 to $14.40 | **about $44 to $59** |
| | Patched | 12 M | $0.60 | 190 M ms | $3.20 | 6 to 18 GB | $0 | **about $4** |
| 10,000,000 | Today | 680 M | $201 | 13,700 M ms | $273 | 340 to 1,020 GB | $79 to $265 | **about $555 to $740** |
| | Patched | 120 M | $33 | 1,900 M ms | $37 | 60 to 180 GB | $3 to $36 | **about $73 to $106** |

- **Database:** $0 at Cloudflare in every row (Hyperdrive queries are unlimited on
  Workers Paid). Public pages make no queries. Private pages are a small share of views;
  their statements are paid for by the Postgres host's own plan, outside this table.
- **Storage:** $0. Static assets carry no storage charge; the prerendered cache adds
  102 MB in 224 files, inside the "100,000 files" and "25 MiB" per-file limits.
- **Bandwidth:** $0 at any volume.
- **Labs** adds its own page views at the same per-view figures; its registry, previews
  and downloads are static and free.

### 7.5 Local estimates versus production billing

| Figure | How solid | What replaces it |
|---|---|---|
| Worker requests per view | Exact for the scenarios measured; real visitors scroll and hover differently | Workers Metrics request counts per path on staging, then production |
| CPU per view | Local profiler busy time, likely an upper bound, absolute values sensitive to machine load | Workers Logs per-invocation CPU time on staging (billed CPU) |
| Log bytes per invocation | Assumed | Observability ingestion shown in the dashboard after a staging run |
| Database | Statement counts are exact; their cost is the Postgres host's | The host's own usage page |

A staging measurement (doc 16 §8) would give billed CPU per invocation, real log volume,
compressed sizes, cold-start CPU and Hyperdrive latency, all with the founder's
authorisation and without new spending. Setting `head_sampling_rate` below 1 in
`observability` would cut log cost proportionally if the volume turns out high.

### 7.6 Conclusion

Today the website's prefetching, not its rendering and not Labs, decides the Cloudflare
bill: about 68 Worker requests and over a second of CPU per view, and, with logging on for
every invocation, a log bill of the same order as the request bill at high traffic. With
the patches a view costs about 12 requests and about 190 ms of CPU (local estimate). Per
1,000 views above the allowances that is about $0.0036 in requests and $0.0038 in CPU,
against about $0.020 and $0.027 today. Requests then stay inside the included 10 million
up to about 830,000 views a month; the CPU allowance, on the local estimate, lasts to
about 160,000 views, and staging will show whether billed CPU is lower. None of this needs
a new product or plan.
