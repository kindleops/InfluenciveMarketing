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

### How each Labs route is served

The site was built with `npm run cf:build` (OpenNext 1.20.20, the site's own
`open-next.config.ts`) and the Worker was run locally with `wrangler dev`. We also read
the adapter's source (`static-assets-incremental-cache`).

| What | Served by | Billed as |
|---|---|---|
| Labs pages (and every site page) | The Worker. Prerendered pages are stored under `cdn-cgi/_next_cache/`, which only the Worker can read. | A Worker request plus its CPU time |
| `/labs/r/*.json` (registry), `/labs/previews/*`, `/labs/kits/*`, `/labs/sites/*` (downloads), `/_next/static/*` | Workers Static Assets directly; the Worker does not run | Free ("free and unlimited", section 1) |
| `/preview/labs/*` | The Worker, which returns **404**: the local-only gate holds in a production-like build | A Worker request |

**Finding outside Labs (for the Phase II engineering owner):** in this build, 153 routes
are dynamic (ƒ) and 6 are static (○). Next.js generated 311 pages at build time, but only 8
entries reached OpenNext's cache. So ordinary public pages are rendered on every request
instead of served from the prerender cache. The cause is in the site's foundation, not in
Labs, and Labs did not change it. Labs routes should be confirmed static when the
`(labs)` route group is created, so each Labs view costs a cache read rather than a full
render.

### Request timings (local workerd, warm, six requests each)

| Request | Wall time per request |
|---|---|
| `/` (rendered by the Worker) | 22 to 31 ms |
| `/services` | 33 to 46 ms |
| `/about` | 15 to 17 ms |
| `/labs/r/registry.json` (static asset) | 2 to 4 ms |
| `/labs/previews/*.webp` (static asset) | 2 to 3 ms |

Local wall time is an upper bound on billable CPU time, because it includes I/O and
start-up work that Cloudflare does not bill as CPU. We use **30 ms CPU per page view** as a
conservative estimate. We also assume **two Worker requests per view**: the page itself
plus one navigation or prefetch request. Static files add no cost.

### Scenarios (Labs alone, published list prices from section 1)

Workers Paid includes 10 million requests and 30 million CPU ms a month, shared with the
rest of the site. Above that: $0.30 per million requests and $0.02 per million CPU ms.

| Labs page views a month (illustrative) | Worker requests | CPU ms | Cost above the included allowance, if Labs used it alone |
|---|---|---|---|
| 50,000 | 0.1 M | 1.5 M | $0 |
| 500,000 | 1 M | 15 M | $0 |
| 5,000,000 | 10 M | 150 M | about $2.40 (CPU) |
| 20,000,000 (stress case) | 40 M | 600 M | about $20.40 ($9 requests and $11.40 CPU) |

Registry fetches, preview images and downloads are static and cost nothing at any of these
volumes. Analytics Engine events stay within its included 10 million data points up to the
5 M scenario (and its billing is not yet active; section 1).

**Conclusion above superseded by section 7.1.** It rested on an assumed two Worker
requests per view; the measured count is far higher.

### 7.1 Correction from the infrastructure investigation (doc 16)

Doc 16 counted Worker invocations for real page views in Chromium (local workerd,
wrangler's local observability). One desktop view of `/` made **55 to 60** invocations,
and **104 to 111** with scrolling; a phone view made 26 to 92. Only two or three of
those are the page and its icon. The rest are `<Link>` prefetches from the header,
mega-menu and footer, and every one of them runs the Worker, static or not.

The cause of the "153 dynamic routes" finding is also now known: one `connection()` call
in the root `not-found.tsx` (doc 16, F1). Fixing it makes the public pages static, but on
its own it does not lower CPU for a whole view, because prefetches still run the Worker.
The lever is prefetching on hover, focus or touch in the site chrome (doc 16, §6 step 5).

Revised estimates. CPU here is the local V8 profiler's busy time, about 1,000 to 1,300 ms
per view: an upper bound for comparing builds, not Cloudflare's billed CPU. The second
case assumes intent prefetching brings a view to about 5 invocations at 25 ms each. Both
are estimates, not measurements of production.

| Labs page views a month (illustrative) | As built today: 60 requests and 1,300 CPU ms per view | With intent prefetch: 5 requests and 125 CPU ms per view |
|---|---|---|
| 50,000 | about $0.70 (CPU) | $0 |
| 500,000 | about $18.40 ($6.00 requests, $12.40 CPU) | about $0.65 (CPU) |
| 5,000,000 | about $216 ($87 requests, $129 CPU) | about $16.40 ($4.50 requests, $11.90 CPU) |

Revised conclusion: Labs stays cheap at modest volume either way, but the site's
prefetching, not Labs itself, decides the cost at scale. Production figures should come
from Workers Metrics on staging once the founder authorises a staging deploy (doc 16,
§4.4); nothing paid needs enabling to measure. These are site-wide engineering changes for
the Phase II owner, not Labs changes, and none of them touches preview authorisation,
authentication, tenant isolation or private-page CSP (doc 16, risk table).
