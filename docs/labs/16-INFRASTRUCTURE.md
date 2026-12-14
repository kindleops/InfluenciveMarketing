# 16 · Infrastructure: why public pages run the Worker on every request

Status: investigation only (refinement lane R6, directive §08), 14 Dec 2026. **No site
code, configuration or package file was changed, nothing was deployed and no Cloudflare API
was called.** Every experiment ran in throwaway copies of the repository in the session
scratchpad. This document is separate from the Founding Collection. The fixes it proposes
are for the Phase II engineering owner to apply and verify later.

## 1. Summary

1. **One line makes the whole public site dynamic.** `src/app/not-found.tsx:15` calls
   `await connection()`. Next.js passes the root not-found component as a boundary prop into
   the tree of **every** route, and React Server Components render that prop during
   prerendering. So every prerender calls `connection()` and bails out to dynamic rendering.
   That is why the build "generates 311 pages" but writes only 7 prerendered entries plus 1
   fetch entry (the "8" in [06 §7](06-OPERATING-COSTS.md#7-measured-14-dec-2026-f-13d-labs-08)).
   Proven two ways: removing that one call turns 42 public route patterns static (28 `○`
   pages and 14 `●` families, 188 pages), so 223 entries reach OpenNext's cache; and
   `dynamic = "error"` on `/about` fails the build with "couldn't be rendered statically
   because it used `connection()`". The `/about` tree has no other `connection()` call.
2. **The call exists for a good security reason**, and a safe fix keeps that reason. It was
   added so that 404s under the private prefixes carry the per-request CSP nonce
   ([SITE-AUDIT row 2](../phase-x/SITE-AUDIT.md)). The fix makes unmatched private URLs
   render their 404 inside the private segment's own dynamic layout, via catch-all pages
   that call `notFound()`. The root 404 can then be static. Tested: private 404s still get
   a fresh nonce on every script, look the same, show no CSP errors, and `/p/<bad token>`
   is unchanged.
3. **Static does not mean "no Worker".** With OpenNext on Workers, every page and every
   RSC request still runs the Worker. Only files in `.open-next/assets` (such as
   `/_next/static/*` and `public/`) bypass it. A static page costs a cache read instead of a
   render. Measured locally, sequential and warm: about **12 to 17 ms** of isolate CPU per
   cache hit, against **21 to 42 ms** to render the same page.
4. **The larger cost driver is link prefetching, not rendering.** One real page view in
   Chromium made **55 to 60 Worker invocations** on a desktop viewport, and **104 to 111**
   with a scroll to the end. Only 2 or 3 of these are the document and its icon; the rest are
   `<Link>` viewport prefetches from the header, mega menu, footer and page links. A mobile
   viewport made 26 (no scroll) to 92 (full scroll). [06 §7](06-OPERATING-COSTS.md) assumed
   **2** Worker requests per view; the measured figure is far higher, and the owner of 06
   should revise it. Making pages static does **not** reduce this count: static routes are
   prefetched in full, as several segment requests per link. Intent-based prefetching in the
   site chrome does reduce it (section 6, step 5).
5. **Unknown slugs on static families render on demand and log an error each time**,
   because the read-only static-assets cache refuses the write. Set `dynamicParams = false`
   where `generateStaticParams` lists every page. `/work/[slug]` already does this, and its
   unknown slugs are served from cache.

## 2. Method

| Step | What | Where |
|---|---|---|
| Read | Root and site layouts, `SiteChrome`, the proxy, `next.config.ts`, `open-next.config.ts`, `wrangler.jsonc`, `cf-worker.mjs`, every segment config (`dynamic`, `dynamicParams`, `connection()`), Next 16 docs (`caching-without-cache-components`, `prefetching`, `optimizing-prefetching`, `not-found`), Next's `create-component-tree.js`, OpenNext's `static-assets-incremental-cache`, routing handler and `populate-cache` | repository and `node_modules` |
| Build | Three scratch copies (`node_modules` hard-linked, so nothing in the repo was written): **BASE** = the repository as is; **EXP** = BASE with `connection()` removed from the root not-found and five private catch-all pages added; **INTC** = EXP plus OpenNext `enableCacheInterception`. Each ran `npm run cf:build` | scratchpad `r6/{base,exp,intc}` |
| Bisect | `export const dynamic = "error"` on `/about` (BASE), and on the `(site)` layout (EXP) | scratchpad `r6/dbg` |
| Serve | `wrangler dev` (4.171.0, local workerd) on each build. A wrapper entry logs each Worker invocation. The static-assets cache was populated the way `opennextjs-cloudflare populateCache` does it (copy `.open-next/cache` to `assets/cdn-cgi/_next_cache`) | ports 8790 to 8792, stopped afterwards |
| Count invocations | Wrangler's local observability store (`/cdn-cgi/local/explorer/api/local/observability/query`): one root span per Worker invocation, plus one child `fetch` span per cache read from the `ASSETS` binding | `tools/measure.sh`, `tools/pageview.mjs` |
| Measure CPU | V8 sampling profiler over the inspector protocol (`--inspector-port`): isolate busy time (all non-idle samples, GC included) divided by request count, sequential warm requests | `tools/profile.mjs`, `tools/replay.mjs`, `tools/hot.mjs` |
| Real page views | Playwright Chromium (desktop 1440×900, mobile 390×844) loading `/`, scrolling, and clicking from `/services`; the page view's requests were then replayed one by one under the profiler | `tools/pageview.mjs`, `tools/replay.mjs` |
| Safety checks | Response headers, CSP nonce on every script, screenshots and console errors for private and public 404s | `tools/measure.sh`, `tools/shot.mjs` |

All scripts, logs and screenshots are in
`/tmp/claude-0/s/331450893377/scratchpad/r6/`. That folder is temporary; the tables below
copy the numbers that matter.

## 3. Findings, with evidence

### F1. The root not-found's `connection()` makes every route under the root layout dynamic

- `src/app/not-found.tsx:1` imports and `:15` awaits `connection()`. Its comment
  (`:9-12`) gives the reason: under `/workspace`, `/portal`, `/account` and `/p` the proxy
  sends a nonce CSP, and a prerendered 404 has no nonce, so its scripts were blocked.
- Next 16.4.6 builds a not-found element for every segment that has a `not-found` file
  (`node_modules/next/dist/server/app-render/create-component-tree.js:282-288`). It hands
  that element to the `children` slot's `LayoutRouter` as the `notFound` prop (`:310`,
  `:417`). `LayoutRouter` is a client component, so the server component inside that prop is
  rendered during serialisation, whether or not a 404 happens. For the root layout segment
  this is `src/app/not-found.tsx`. Every route's prerender therefore runs `connection()`.
- In BASE, the bisect turns `/about` into a build failure: `Error: Route /about with
  dynamic = "error" couldn't be rendered statically because it used connection()`.
  The `/about` tree contains no other `connection()`. A repository-wide search finds
  `connection()` only in the root not-found and in the private and preview layouts.
- In EXP, removing the call and changing nothing else in the public tree gives:

| Build | `ƒ` dynamic | `○` static | `●` SSG pages | Prerender manifest routes | OpenNext cache entries |
|---|---|---|---|---|---|
| BASE (repository as is) | 153 | 6 | 0 | 7 | 7 + 1 fetch entry |
| EXP (fix) | 116 (111 original + 5 new private catch-alls) | 34 | 188 (14 families) | 223 | 223 + 1 fetch entry |

  "Generating static pages (311/311)" counts prerender **attempts**. In BASE, every attempt
  that touched the root not-found bailed out to dynamic and was discarded. Neither
  `.next/server/app` nor OpenNext had HTML for those routes; OpenNext did not ignore any
  prerendered HTML.
- With the call removed, `dynamic = "error"` on `src/app/(site)/layout.tsx` builds cleanly
  (EXP tree, same 116/34 split). So nothing else in the shared chrome (`SiteChrome`,
  `SiteHeader`, `SiteFooter`, consultant, command palette) reads request data. The public
  client components keep their state in the browser (for example, `ConsultantChat` uses
  `sessionStorage`). `IntakeFlow`'s `useSearchParams` stays behind a client boundary
  (`/start` is `○`).

### F2. Other causes checked and ruled out (or deliberate)

| Candidate | Finding |
|---|---|
| Root layout `src/app/layout.tsx` | No request APIs. Fonts and boot script are static. |
| `(site)` layout and template | `src/app/(site)/layout.tsx:3-5` renders `SiteChrome` only. `template.tsx` is static markup. |
| `SiteFooter.tsx:13` `new Date().getFullYear()` | Allowed without Cache Components. Once static, the year is fixed at build time (each deploy rebuilds). |
| Proxy `src/proxy.ts:54-70` | The matcher covers only `/(workspace\|portal\|account\|p)/:path*` and `/(workspace\|portal\|sign-in)`, minus prefetches. It does not touch public routes and does not affect static classification. |
| `next.config.ts` | Headers only. `:79` keeps the static CSP off the private prefixes. No experimental flag affects rendering mode (only `optimizePackageImports`). |
| Segment configs | `force-dynamic` appears only on `/robots.txt` (`src/app/robots.ts:11`, a deliberate runtime environment check), API routes and private pages. `force-static` on `llms.txt` and `search-index.json`. |
| Private layouts | `connection()` in `workspace/layout.tsx:14`, `portal/layout.tsx:12`, `account/layout.tsx:8`, `p/layout.tsx:21`, `sign-in/layout.tsx:13`, `preview/layout.tsx:17`, `preview/labs/layout.tsx:22`. These are correct and must stay. |
| OpenNext config | `open-next.config.ts:8` uses the read-only static-assets cache. It serves whatever Next prerenders and could not be the cause. |

### F3. How OpenNext serves a page on Workers

- `wrangler.jsonc:15` binds `.open-next/assets` as `ASSETS`. A request whose path matches a
  file there is served by Workers Static Assets **without** running the Worker. Measured:
  `/brand/ascndix-logo.svg` and `/_next/static/chunks/*.js` produced no Worker span. A path
  with no matching file (for example `/favicon-does-not-exist`) runs the Worker.
- Every other request runs `cf-worker.mjs` → `.open-next/worker.js`. That runs the
  middleware handler (`worker.js:33`, the routing layer, which also runs `src/proxy.ts` when
  it matches) and then imports the Next server function (`:38`).
- Prerendered pages live at `cdn-cgi/_next_cache/<build id>/…` inside the assets
  (`static-assets-incremental-cache.js:6`). Only the Worker can read them, through
  `ASSETS.fetch`, and it parses each entry as JSON (`:42`). `opennextjs-cloudflare
  populateCache`/`deploy` copies `.open-next/cache` into place (`populate-cache.js:534`). A
  bare `wrangler dev` without that step would have no cache.
- One entry holds the page's HTML, its RSC payload and every prefetch segment. In EXP,
  `services.cache` is 783 KB (HTML 247 KB, RSC 136 KB, 5 segments), `index.cache` is 896 KB
  and `locations.cache` is 1.1 MB. 216 of 223 entries exceed 200 KB; the whole cache is
  102 MB in 223 files. Every segment prefetch for a route reads and parses that route's
  whole entry.
- Edge caching cannot take public pages off the Worker in this setup. On Workers, the
  Worker runs in front of the CDN cache, so `Cache-Control: s-maxage=31536000` on static
  pages (measured in EXP) does not stop invocations. Avoiding the Worker would mean
  publishing HTML as plain static assets. That would bypass Next's RSC and prefetch
  handling and the `next.config.ts` headers, so this document does not recommend it.

### F4. Prefetching dominates Worker invocations per page view

Next 16 prefetches every `<Link>` as it enters the viewport. A static route is prefetched
in full; a dynamic route without `loading.js` gets only its route tree
(`node_modules/next/dist/docs/01-app/02-guides/prefetching.md`, "Prefetching static vs.
dynamic routes"). The public chrome uses plain `next/link` (`SiteHeader.tsx:141-287`, the
mega menu included). The portal already prefetches on intent instead
(`src/components/portal/ui/IntentLink.tsx:13-21`).

### F5. Unknown slugs on SSG families

With the default `dynamicParams = true`, a request such as `/services/not-a-service` is
rendered on demand (404, `x-nextjs-cache: MISS`). Next then tries to cache the result, and
the read-only cache logs `ERROR StaticAssetsIncrementalCache: Failed to set to read-only
cache` once per request. `/work/[slug]` sets `dynamicParams = false`
(`src/app/(site)/work/[slug]/page.tsx:23`), so its unknown slugs return the cached 404.

## 4. Measurements

**What local measurement can and cannot show.** Local workerd records spans, but its
`cpu_time_ms` field is always 0, and wrangler does not report billable CPU locally. CPU
here is the V8 sampling profiler's busy time for the Worker isolate. It includes GC and VM
work and runs on this machine's hardware with the inspector attached. Treat it as a
**relative** measure between builds, not as Cloudflare's billed CPU time. Runs with a
browser on the same 4 cores inflated samples badly (up to 137 ms per invocation), so those
CPU figures were discarded. The CPU figures below come only from sequential requests with no
browser running. Invocation counts are exact: one root span per invocation, cross-checked
against the wrapper's log lines.

### 4.1 Worker invocations per request type (one request each)

| Request | BASE | EXP |
|---|---|---|
| `/`, `/services`, `/about`, `/services/seo`, `/services/seo/ecommerce`, `/answers/…`, `/work/…`, `/start` | Worker; rendered; `Cache-Control: private, no-cache, no-store` | Worker; `x-nextjs-cache: HIT` (one `ASSETS` cache read each); `Cache-Control: s-maxage=31536000` |
| `/services` RSC request | Worker, rendered | Worker, cache hit |
| `/sign-in`, `/robots.txt` | Worker, rendered | Worker, rendered (by design) |
| `/sitemap.xml` | Worker, cache hit | Worker, cache hit |
| `/brand/*.svg`, `/_next/static/*` | **No Worker** (static assets) | **No Worker** |
| Unknown public URL | Worker, rendered 404 | Worker, cached 404 (`HIT`) |

### 4.2 Isolate CPU per request (sequential, warm, 3 interleaved rounds of 25 requests)

BASE and EXP ran side by side, and rounds alternated between them to cancel drift. Each
cell gives the median, then the range across rounds.

| Request | BASE: rendered | EXP: cache hit |
|---|---|---|
| `/` | 32.0 ms (27.6 to 35.6) | 17.2 ms (15.9 to 19.7) |
| `/services` | 42.4 ms (37.3 to 42.5) | 16.1 ms (15.9 to 17.0) |
| `/about` | 21.0 ms (18.7 to 21.2) | 12.5 ms (11.1 to 14.7) |
| `/services/seo` | 32.8 ms (27.4 to 33.1) | 14.8 ms (13.8 to 16.1) |
| `/answers/what-is-an-ai-agent` | 22.5 ms (22.2 to 23.3) | 11.8 ms (10.8 to 12.3) |
| `/services` (RSC navigation) | 27.1 ms (25.8 to 27.2) | 13.7 ms (12.5 to 14.0) |
| `/robots.txt` (control: dynamic in both) | 8.2 ms (8.1 to 8.3) | 8.6 ms (6.8 to 11.8) |

The control row shows a floor of about 7 to 12 ms. Every request pays it: routing, the
middleware handler and the Next server function, before any page work. A cache hit costs
roughly that floor plus reading and parsing a large JSON entry. Wall time per request was a
few milliseconds above CPU in every row.

**Cache interception (INTC)** serves cache entries from the routing layer. In a second set
of rounds with all three builds running, it was not cheaper than EXP (`/` median 27.3 ms
against 23.0 ms; `/services` 24.0 against 16.9; `/services/seo` 17.9 against 17.9). It
also changed response headers (`stale-while-revalidate=2592000`, `x-opennext-cache`).
No local benefit was measured, so it is not recommended without production evidence.
(Absolute numbers in that set run higher because three isolates shared the CPU.)

**Unknown slug** (`/services/not-a-service`, EXP): 48.9 ms per request, rendered, plus one
error log line. `/work/not-a-case` (`dynamicParams = false`): 11.8 ms, cache hit.

### 4.3 A real page view (Chromium, after a warm-up view)

| Scenario | BASE invocations | EXP invocations | EXP, mobile 390×844 |
|---|---|---|---|
| Load `/`, no scroll | 55 | 59 to 60 | 26 |
| Load `/`, scroll to the end | 109 to 111 | 104 | 92 |
| Load `/services`, click the first service link | 55 | 57 to 58 | 49 |

Of these, the document and `/icon.svg` account for 2 (3 with a click). The rest are RSC
prefetches (`Next-Router-Prefetch`, `Next-Router-Segment-Prefetch: /_tree`, `/_index` and
per-page segments). In EXP the click itself caused **no** new request, because the target
was already prefetched.

Replaying one desktop view's Worker requests sequentially under the profiler gave this
isolate CPU per view:

| Page view | BASE | EXP |
|---|---|---|
| `/` (56 / 59 requests) | 907 to 1,379 ms (16 to 25 ms per request) | 1,048 to 1,339 ms (18 to 23 ms per request) |
| `/services` (54 / 57 requests) | 519 to 763 ms (10 to 14 ms per request) | 1,076 to 1,258 ms (19 to 22 ms per request) |

So, for a whole page view, the static fix alone does **not** lower CPU locally. The fix
makes each document and navigation cheaper. But static routes are then prefetched in full,
and each segment prefetch re-reads a large cache entry. Fewer prefetches is the lever that
moves both requests and CPU.

### 4.4 Measuring this in production, safely and without new spending

On the existing account, after the founder authorises a staging deploy:

1. **Workers Metrics** (dashboard, the `ascervon-staging` Worker): requests and CPU time
   quantiles per Worker. Free; nothing to enable.
2. **Workers Logs / Observability** is already on (`wrangler.jsonc:19`). Query invocations
   grouped by URL path and request headers (RSC, prefetch), with the per-invocation CPU time
   and wall time fields that Workers Logs records. Before raising log volume, check the
   included allowance on the current pricing page. If needed, sample with
   `head_sampling_rate` instead of turning on anything paid.
3. **GraphQL Analytics API** (Workers invocations dataset) for request sums and CPU time
   quantiles per script, using a read-only Account Analytics token. Confirm field names
   against Cloudflare's current documentation before use.
4. **Before and after on staging**: run the same Playwright page-view script
   (`tools/pageview.mjs`) against the staging URL a fixed number of times, then compare
   invocation counts and CPU time per path in Observability. Never run load tests against
   production.

## 5. Route families

### 5.1 Public: can safely be static or cached (all verified static in EXP)

| Family | Pages | Now | After fix | How |
|---|---|---|---|---|
| `/`, `/about`, `/approach`, `/architect`, `/automate`, `/automations`, `/build`, `/capabilities`, `/grow`, `/intelligence`, `/managed-services`, `/start`, `/privacy`, `/terms` | 14 | ƒ | ○ | Root not-found fix only |
| Index pages: `/alternatives`, `/answers`, `/compare`, `/guides`, `/industries`, `/insights`, `/locations`, `/playbooks`, `/research`, `/services`, `/solutions`, `/use-cases`, `/work` | 13 | ƒ | ○ | Root not-found fix only |
| `/answers/[slug]` | 73 | ƒ | ● | Fix, plus `dynamicParams = false` |
| `/services/[slug]`, `/services/[slug]/[industry]` | 18 + 22 | ƒ | ● | Fix, plus `dynamicParams = false` |
| `/locations/[slug]` | 18 | ƒ | ● | Fix, plus `dynamicParams = false` |
| `/industries/[slug]` | 11 | ƒ | ● | Fix, plus `dynamicParams = false` |
| `/work/[slug]` | 9 | ƒ | ● | Fix (already `dynamicParams = false`) |
| `/compare`, `/solutions`, `/use-cases` `[slug]` | 6 each | ƒ | ● | Fix, plus `dynamicParams = false` |
| `/guides/[slug]`, `/alternatives/[slug]`, `/research/[slug]`, `/insights/[slug]`, `/playbooks/[slug]` | 5, 4, 4, 3, 3 | ƒ | ● | Fix, plus `dynamicParams = false` |
| `/_not-found` (unmatched public URLs) | 1 | ƒ | ○ | Root not-found fix plus private catch-alls (section 6, step 2) |
| `sitemap.xml`, `llms.txt`, `search-index.json`, icons, OG image | 6 | ○ | ○ | Already static. `/icon.svg` still runs the Worker once per first visit; moving it to `public/` would make it a plain asset (low priority). |

Set `dynamicParams = false` only after checking that each family's `generateStaticParams`
lists every published page (compare with `sitemap.xml`). Otherwise a real page would 404.

### 5.2 Must stay dynamic

| Family | Why |
|---|---|
| `/workspace/*`, `/portal/*` | Authenticated, tenant-scoped data. Per-request nonce CSP from the proxy. The layout `connection()` calls stay. |
| `/account/*`, `/sign-in`, `/p/[token]` | Authentication and recovery flows, and secret proposal links. Per-request nonce CSP. Never cache. |
| `/api/*` | Handlers; `Cache-Control: no-store` (`next.config.ts`). |
| `/preview/*`, `/preview/labs/*` | Runtime gates (`stage3Preview()`, development-only Labs gate). A static build would bake in the build machine's decision, which is the wrong side of the gate. Keep `connection()`. |
| `/robots.txt` | Reads the deployment's runtime environment so previews disallow everything. Tiny (about 8 ms CPU); crawler traffic only. |
| New private 404 catch-alls (fix) | Must render per request so the nonce applies. |

## 6. Recommended sequence for the Phase II engineering owner

Each step can ship on its own. Measure (section 4.4) before step 1 and after steps 2 and 5.

1. **Baseline in staging.** Record invocations per path and CPU time for a fixed sample of
   page views.
2. **Static public site, nonce preserved on private 404s** (verified in EXP):
   - Remove `connection()` from `src/app/not-found.tsx` and update its comment.
   - Add catch-all pages that only call `notFound()`, so unmatched private URLs render
     inside the dynamic private layouts:
     - `src/app/workspace/[...missing]/page.tsx`
     - `src/app/portal/[...missing]/page.tsx`
     - `src/app/account/[[...missing]]/page.tsx`
     - `src/app/p/page.tsx`
     - `src/app/p/[token]/[...missing]/page.tsx`
   - Extend `e2e/account-security.spec.ts:126` with `/workspace/does-not-exist`,
     `/portal/does-not-exist` and `/p/abc/def`, asserting the nonce policy and no CSP
     console errors.
   - Record the decision next to [SITE-AUDIT row 2](../phase-x/SITE-AUDIT.md).
3. **Regression guard.** Add `export const dynamic = "error"` to `src/app/(site)/layout.tsx`.
   It passes on the fixed tree. Any future request API in the public chrome or pages, or a
   dynamic root not-found, then fails the build instead of silently making the site dynamic.
4. **`dynamicParams = false`** on the 13 remaining SSG families, after the sitemap parity
   check in section 5.1.
5. **Prefetch policy for the site chrome.** Header, mega menu and footer links should
   prefetch on intent (pointer, focus, touch), following `IntentLink` or the documented
   hover-prefetch pattern. Keep viewport prefetch for the main calls to action only. The
   expected floor is the document plus whatever the visitor shows intent for: from about 26
   to 110 invocations per view now, down towards 2 to 5. Check that navigation still feels
   immediate on a slow connection.
6. **Re-measure in staging.** Update [06 §7](06-OPERATING-COSTS.md) with production figures.
   Its "2 Worker requests per view" assumption should change to the measured count.
7. **Optional, evidence first.** Consider `enableCacheInterception` only if production
   cache-hit CPU stays high after step 5. Locally it showed no gain.

## 7. Risks and how the plan respects the founder's limits

| Risk | Mitigation |
|---|---|
| Private 404s lose the nonce and stop hydrating (the original SITE-AUDIT bug) | The catch-alls render inside layouts that keep `connection()`. Measured in EXP: every script on `/workspace/does-not-exist`, `/portal/does-not-exist`, `/p/abc/def` and `/p/not-a-real-token` carries that response's nonce. Screenshots match BASE and show no CSP console errors. **Any new private prefix needs its own catch-all**; the e2e test in step 2 catches omissions. |
| Bare `/account` and `/p` get the static CSP | Same in BASE and EXP: the proxy matcher does not match the bare paths. They are 404s with no private data. Not changed here. If wanted, widen the matcher separately. |
| Authentication or tenant data in static HTML | The public tree reads no cookies, headers or session (proven by `dynamic = "error"` building cleanly). Static HTML is shared by all visitors and contains only public content. No private route becomes static. |
| Preview authorisation | Preview and Labs preview layouts keep `connection()` and their runtime gates. No preview route is listed for caching. |
| Content changes need a deploy | Already true: the static-assets cache is read-only (`open-next.config.ts:4-8`). Do not add `revalidate` without changing the cache. |
| Footer year fixed at build time | Acceptable with regular deploys, or move it client-side. |
| Missing slug in `generateStaticParams` after `dynamicParams = false` | Sitemap parity check in CI (section 5.1). |
| Fewer prefetches make navigation slower | Intent prefetch starts on pointer or focus, before the click. Measure on a throttled mobile profile before shipping. |
| Local numbers misread as bills | Section 4 states the limits. Use production Workers Metrics and Logs for any cost figure. |

## Appendix: reproducing

The scratch copies were made with `tar` (excluding `node_modules`, `.next`, `.open-next`
and `.git`) plus `cp -al node_modules`. Then: `npm run cf:build`; copy `.open-next/cache`
to `.open-next/assets/cdn-cgi/_next_cache`; and run `npx wrangler dev -c r6-wrangler.jsonc
--port 8790 --inspector-port 9239`. `r6-wrangler.jsonc` is the site config with `main` set
to a logging wrapper and the cron removed. The inspector proxy needs an `Origin` header
(`https://devtools.devprod.cloudflare.dev`). The repository's own `.next` and `.open-next`
were not rebuilt by this lane. Both are gitignored (`.gitignore:2`, `:19`).
