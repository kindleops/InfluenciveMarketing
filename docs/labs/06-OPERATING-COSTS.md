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
