# 16 · Infrastructure: Worker requests, CPU, database and bytes per page view

Status: round 2 (lane D1, directive F-16D §1), 14 Dec 2026. Round 1 (lane R6) found the
cause of the dynamic public site and measured the prefetch load; its method and findings
are kept below where they still hold. **No site code, configuration or package file in the
repository was changed, nothing was deployed and no Cloudflare API was called.** Every
experiment ran in throwaway copies in the session scratchpad. The patches are in
[`infra/`](infra/README.md) for the Phase II engineering owner to review and apply.

## 1. Summary

| Per real page view, 11 public routes, Chromium | Today | Patches 01–05 (static site, chrome prefetch on intent) | All patches (01–06, 09, 10) |
|---|---|---|---|
| Worker invocations, desktop, idle | **57.7** (52 to 70) | 16.5 | **7.9** (6 to 9) |
| Worker invocations, desktop, scrolled to the end | **115.4** (90 to 177) | 35.9 | **9.2** (6 to 18) |
| Worker invocations, phone, idle | **26.7** (22 to 44) | 16.4 | **7.2** (2 to 9) |
| Worker invocations, phone, scrolled to the end | **73.5** (31 to 105) | 35.8 | **9.2** (6 to 18) |
| Bytes from the Worker, desktop scrolled (brotli estimate) | 412 KB | 466 KB | **45 KB** |
| Isolate CPU per desktop view, local profiler on a loaded machine (relative only, section 4.4) | 4,394 to 5,115 ms | not measured | **521 to 1,025 ms** |
| Database statements on a public page view | 0 | 0 | 0 |
| Duplicate requests in one view | `/start` prefetched up to **9 times** | 1 (a second `/_tree` for `/start` on `/services/seo`) | 1 (same) |
| Public routes rendered per request | 128 `ƒ` routes, 7 prerendered entries | 0 public `ƒ` routes, 223 prerendered | same |

1. **The not-found fix is the precondition, intent prefetch is the lever.** Making the site
   static (patch 01) turns each document and navigation into a cache read, but a static
   route is prefetched in full (two to four segment requests per link), so on its own it
   would raise bytes per view. Prefetching on hover, focus and touch in the chrome
   (04, 05) and the long in-page link lists (06) is what brings a view from 58 to 115
   invocations down to 8 or 9. Hovering across the whole header and services menu adds
   about 2 invocations per link hovered, once (22 for 11 links in the test), and no
   request repeats.
2. **What is left per view:** the document, `/icon.svg`, the "Start a Project" button's
   prefetch of `/start` (4 segment requests; buttons keep viewport prefetch on purpose),
   and one or two in-page links outside the converted lists.
3. **Navigation stays responsive.** On a throttled connection (150 ms, 1.6 Mbps) with a
   hover before the click, most clicks needed no request at all after the patches
   (it was all prefetched on intent); the median time to the destination's heading was
   lower than today in 9 of 10 cases. A click with no hover first costs one navigation
   request plus the route's two segment requests (section 4.6).
4. **Private surfaces unchanged in behaviour.** Every private page and private 404 still
   carries a fresh per-response nonce on every script, `'strict-dynamic'`, no
   `'unsafe-inline'`, `noindex`, and blocks an injected inline script. Staff sign-in,
   17 workspace pages, client navigation, sign-out, the portal and account recovery work
   in the patched build (section 4.7).
6. **Images ran the Worker without being optimised.** There is no `IMAGES` binding, so
   every `next/image` request went through the Worker and came back as the original file
   (2.8 MB on `/work`, five invocations). Patch 09 serves the same files as static assets.

## 2. Method

| Step | What | Where |
|---|---|---|
| Copies | `tar` of the repository without `node_modules`, `.next`, `.open-next`, `.git`; `node_modules` hard-linked (a symlink is refused by Turbopack: "files outside of the workspace root are not compiled"); a local git history per copy so each patch is a `git diff` | scratchpad `d1/{base,fix,full,merged,nf}` |
| Builds | **Today** = the branch as is (`ae1cf18`; no shared file changed up to `6bba061`). **01–05** = static site plus chrome intent prefetch. **All** = 01–06, 09 and 10. Each built with `npm run cf:build` (OpenNext 1.20.20, Next 16.4.6) | logs in `d1/out/*-build.log` |
| Serve | `wrangler dev` (local workerd), the site's `wrangler.jsonc` with `main` pointed at a wrapper that logs each invocation and the cron removed; `.open-next/cache` copied to `assets/cdn-cgi/_next_cache` as `populateCache` does | ports 8795 to 8798, stopped afterwards |
| Database | Postgres 16, a private local cluster with `log_statement=all`, reached by the Worker's own per-request client (`DATABASE_URL` in `.dev.vars`, the path Hyperdrive takes in production); seeded by the dev seed route and `scripts/seed-scale.mjs 60` (fictional test companies) | port 55432 |
| Invocations | Wrangler's local observability store: one root span per invocation | `tools/pageview.mjs` |
| Page views | Chromium, desktop 1440×900 and phone 390×844 (touch), after a warm-up view: load and stay idle (network idle plus 2.5 s), then scroll to the end; desktop hover over 5 header links, Services and 4 menu links, a repeated hover and keyboard focus; phone menu open | `tools/pageview.mjs` |
| Bytes | Every response body the browser received from the origin: raw size, and a brotli level 5 estimate for text types (local workerd does not compress the way Cloudflare's edge does) | same |
| Navigation | Click to the destination `<h1>` on a throttled connection, 3 repetitions, with a 400 ms hover before the click and with none; phone tap in the menu | `tools/nav.mjs` |
| Private surfaces | CSP header and nonce on every script, injected inline script, hydration, screenshots; auth flows; database statements per view grouped by connection | `tools/private.mjs`, `tools/nf-check.mjs` |
| CPU | V8 sampling profiler over the inspector: one desktop view's Worker requests recorded, then replayed sequentially, builds interleaved per round | `tools/replay.mjs`, `tools/cpu-rounds.sh` |
| Stage 3 chrome and patch 08 | A scratch merge of the Phase II branch (`d5ea8ed`) and this branch, built with `next build` and served with `next start`; RSC requests counted in the browser (each is a Worker invocation on Cloudflare) | `tools/merged-runs*.sh`, `tools/stage3.mjs` |

All scripts and raw results are in `/tmp/claude-0/s/331450893377/scratchpad/d1/` (tools,
out, shots). That folder is temporary; the tables below copy what matters.

**What local measurement cannot show.** Invocation counts and database statements are
exact for the scenario run. Bytes are exact before compression; the compressed figures are
estimates. CPU is the local profiler's isolate busy time on a shared 4-core machine that
other lanes were loading at the same time (load average about 23): it is a **relative**
measure between builds run in the same round, not Cloudflare's billed CPU time
(section 4.4). Local workerd reports `cpu_time_ms` as 0, and wrangler does not report
billable CPU.

## 3. Findings

### F1. The root not-found's `connection()` makes every public route dynamic (round 1, confirmed)

`src/app/not-found.tsx:15` awaits `connection()` so that private 404s get the CSP nonce.
Next renders the root not-found into every route's tree during prerendering, so every
public prerender bailed out to dynamic. Today's build: 128 `ƒ` routes and 6 `○`, 7
prerender-manifest routes. With patch 01: **no public `ƒ` route**, 34 `○` and 44 `●`
pattern rows, **223 prerendered routes** and 224 cache entries. `dynamic = "error"` on
the `(site)` layout (patch 02) builds, which proves nothing else in the public tree reads
request data. Sitemap parity: all 215 sitemap URLs are prerendered and every SSG family's
count matches (answers 73, services 40, locations 18, industries 11, work 9, compare,
solutions and use cases 6 each, guides 5, alternatives and research 4 each, insights and
playbooks 3 each), so `dynamicParams = false` (patch 03) removes no real page.

### F2. Viewport prefetching is most of the Worker load; buttons and lists repeat it

Next 16 prefetches every `<Link>` as it enters the viewport. Today the routes are dynamic,
so each link costs one route-tree request; the header, services menu (hidden but laid
out), mobile menu and footer hold about 80 links, so 52 to 70 invocations happen before the
visitor scrolls. Dynamic prefetches are not kept in the client cache
(`staleTimes.dynamic` is 0), so the five links to `/start` on a page were prefetched up to
**9 times in one view**. After patch 01, `/start` is static and fetched once (one stray
duplicate `/_tree` remains on `/services/seo`, inside Next's own scheduler).

### F3. Static routes prefetch more bytes per link

A static route is prefetched in full: route tree, page segment and head, 2 to 4 requests
per destination, served from the cache entry (`services.cache` is 783 KB with HTML, RSC
and segments). With patches 01–05 only, `/answers` still made 110 invocations scrolled
(the 73-link answers index) and Worker bytes rose from 412 to 466 KB per desktop view.
Patch 06 (in-page lists on intent) is what brings bytes down to 45 KB.

### F4. `next/image` runs the Worker and optimises nothing

`next.config.ts` sets AVIF and WebP formats, but `wrangler.jsonc` has no `IMAGES` binding.
OpenNext's image handler (`cli/templates/images.js:94`) then returns the original file.
Each image and width became a Worker invocation that streamed the same bytes a static
asset would: `/work` made 5 such requests for 2.8 MB. Patch 09 (`images.unoptimized`)
points `<Image>` at the static files: no Worker, identical bytes. Real optimisation would
need resized files generated at build time (preferred, free) or the Images binding (a
separate paid product; not proposed).

### F5. Private pages: one session lookup per view, but list pages fan out

| Workspace view (today) | Statements | Connections | Session lookups | Note |
|---|---|---|---|---|
| `/workspace` (dashboard) | 52 | 2 | 1 | many small counts and lists, run in parallel over 2 connections |
| `/workspace/revenue` | 38 | 2 | 1 | |
| `/workspace/opportunities/:id` | 36 | 5 | 1 | |
| `/workspace/contacts` | 48 | **47** | 1 | 45 detail prefetches, each opening its own connection for a title query |
| `/workspace/readiness` | 13 | 2 | 1 | the same `integration_checks` query 3 times with different keys (small N+1) |
| `/workspace/notifications` | 5 | 4 | 1 | the unread count read twice in one view |
| Public pages, `/portal` (fixtures), `/sign-in`, `/account/forgot` | 0 | 0 | 0 | |

- `currentActor()` is wrapped in React `cache()`, so a page reads the session once, however
  many components ask. No same-SQL, same-parameter duplicate inside one request was found.
- On Workers, `getDb()` opens a client per request, and the client's pool (`DATABASE_POOL_MAX`,
  default 5) opens up to five connections when a page runs queries in parallel. Through
  Hyperdrive these are pooled, but each is still a connection set-up from the Worker.
- The workspace's own `<Link>`s prefetch on sight. With a `loading.tsx` boundary each
  prefetch renders the layout and the page's metadata, so list pages made 37 to 88 Worker
  invocations per view and, on `/contacts`, 45 extra title queries. The fix for both is the portal's
  existing `IntentLink` pattern on workspace list links (not prepared here: 40 workspace
  files, private surface, Phase II owner's call).

### F6. Client resources (desktop, first view, all patches)

| Kind | Files | Raw | Transferred (brotli estimate) | Note |
|---|---|---|---|---|
| Fonts | 7 to 9 | 605 KB | 605 KB (woff2) | Newsreader regular and italic (279 KB) load on most pages, not only research pages; Instrument Serif italic is fetched twice on `/about` under two file names (22 KB) |
| JavaScript | 12 to 13 | 754 KB | 222 KB | today 684 KB raw, 201 KB br; static prefetch loads the destination's chunks with it |
| CSS | 7 to 8 | 414 KB | 81 KB | |
| Document | 1 | 170 to 180 KB | about 21 KB | |
| Images | 1 to 5 | up to 2.8 MB | same | originals, not resized (F4) |

Static assets are free to serve ("Requests to static assets are free and unlimited",
[Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)), so these
cost the visitor time, not the account money. The font weight is the largest fixed cost
of a first view; trimming the Newsreader files where they are not used is a design
decision for the Phase II owner.

### F7. Other API calls a page makes

| Call | When | Worker? | Assessment |
|---|---|---|---|
| `GET /api/architect` | On mount of `/architect` | Yes, once per view | Reads runtime configuration (provider availability), so it cannot be baked into a static page. Keep; it is one request on one page. |
| `GET /search-index.json` | When the command palette first opens | Yes (static route, cache hit) | Could be generated into `public/` at build time to bypass the Worker. Low priority: only on open. |
| `POST /api/consultant`, `/api/inquiry` | On visitor action | Yes | Necessary. |
| `/icon.svg` | First view | Yes (route handler) | Moving the icon to `public/` would make it a free asset. Low priority. |

### F8. Unknown slugs and the read-only cache (round 1, fixed by patch 03)

Without `dynamicParams = false`, an unknown slug rendered on demand and logged
`Failed to set to read-only cache` on every request (49 ms CPU locally, against 12 ms for
a cached 404).

### F9. Stage 3 chrome (Phase II branch)

Measured on the merge with `STAGE3_PREVIEW=on`, `/preview/home`, RSC requests per view:

| Scenario | Stage 3 chrome today | With patch 07 |
|---|---|---|
| Desktop, scrolled to the end | 128 (78 routes) | 26 (14 routes) |
| Desktop, open the first menu panel and hover 3 links | 42 (28 routes) | 12 (6 routes) |
| Phone, scrolled to the end | 36 (21 routes) | 30 (18 routes) |
| Phone, open the menu sheet | 16 (8 routes) | 6 (3 routes) |

Opening a Stage 3 panel today prefetches every link in it at once. On phones the footer is
folded, so the remaining requests come from page content, which patch 07 does not touch.

## 4. Measurements

### 4.1 Worker invocations per view

Desktop (1440×900), idle / after scrolling to the end:

| Route | Today | 01–05 | All patches |
|---|---|---|---|
| `/` | 55 / 109 | 10 / 38 | 8 / 18 |
| `/services` | 53 / 99 | 31 / 46 | 8 / 8 |
| `/services/seo` | 53 / 130 | 13 / 57 | 9 / 11 |
| `/work` | 64 / 116 | 24 / 31 | 6 / 6 |
| `/work/this-website` | 56 / 103 | 11 / 13 | 8 / 10 |
| `/about` | 55 / 97 | 10 / 10 | 8 / 8 |
| `/research` | 60 / 127 | 16 / 38 | 8 / 8 |
| `/insights` | 60 / 118 | 16 / 32 | 8 / 8 |
| `/insights/connected-systems` | 57 / 103 | 8 / 12 | 8 / 8 |
| `/answers` | 70 / 177 | 34 / 110 | 8 / 8 |
| `/start` (contact) | 52 / 90 | 8 / 8 | 8 / 8 |
| **Mean** | **57.7 / 115.4** | 16.5 / 35.9 | **7.9 / 9.2** |

Phone (390×844, touch), idle / after scrolling to the end:

| Route | Today | 01–05 | All patches |
|---|---|---|---|
| `/` | 22 / 35 | 10 / 23 | 8 / 18 |
| `/services` | 44 / 44 | 46 / 46 | 8 / 8 |
| `/services/seo` | 23 / 31 | 13 / 25 | 9 / 11 |
| `/work` | 31 / 46 | 24 / 31 | 2 / 6 |
| `/work/this-website` | 23 / 90 | 11 / 13 | 8 / 10 |
| `/about` | 22 / 84 | 10 / 10 | 8 / 8 |
| `/research` | 27 / 104 | 16 / 38 | 8 / 8 |
| `/insights` | 28 / 101 | 16 / 32 | 8 / 8 |
| `/insights/connected-systems` | 22 / 90 | 6 / 12 | 6 / 8 |
| `/answers` | 30 / 105 | 22 / 156 | 8 / 8 |
| `/start` | 22 / 78 | 6 / 8 | 6 / 8 |
| **Mean** | **26.7 / 73.5** | 16.4 / 35.8 | **7.2 / 9.2** |

Interaction (desktop, cumulative from the idle count):

| Scenario | Today | All patches |
|---|---|---|
| `/`: hover 5 header links, Services, 4 menu links, hover one again, keyboard focus on it and on a new one | 55 → 55 (all already prefetched on sight) | 8 → 30 (11 destinations, about 2 each, none repeated) |
| `/services`: the same | 53 → 53 | 8 → 30 |
| Phone: open the menu | 22 → 22 (menu links already prefetched) | 8 → 8 (nothing until a link is touched) |

No console errors in any view, either build.

### 4.2 Bytes per view (brotli estimate of what the browser received, KB)

| Desktop, scrolled | Today: Worker / all | All patches: Worker / all |
|---|---|---|
| `/` | 257 / 1,102 | 133 / 1,169 |
| `/services` | 88 / 1,051 | 38 / 1,049 |
| `/services/seo` | 112 / 1,119 | 53 / 1,108 |
| `/work` | 2,922 / 3,981 | 32 / 3,940 |
| `/answers` | 155 / 1,080 | 42 / 989 |
| **Mean of 11 routes** | **412 / 1,315** | **45 / 1,295** |

Total bytes per view hardly change: the same fonts, scripts and images load; what moves
is the share that passes through the Worker (images move to free static assets, and
unused prefetches disappear).

### 4.3 Requests by type, one desktop view (mean of 11 routes, idle)

| Type | Today | All patches |
|---|---|---|
| Document | 1 | 1 |
| RSC prefetch | 55 | 5.8 |
| Static chunks (JS, CSS, fonts) | 26 | 28 |

### 4.4 Isolate CPU per view (local profiler, relative only)

One desktop view per route (loaded, idle 6 s, scrolled to the end) was recorded in
Chromium, the browser closed, and its Worker requests replayed sequentially under the
profiler, twice per round, two rounds, builds alternating. The machine was shared with
other lanes (load average about 27), so absolute values are three to five times round 1's
quiet-machine figures; compare builds within this table only.

| Route | Today: Worker requests, CPU per view (median of 4) | All patches: Worker requests, CPU per view (median of 4) | Patched as a share of today |
|---|---|---|---|
| `/` | 104 to 107, 5,049 ms | 15 to 16, 1,025 ms | about one fifth |
| `/about` | 93 to 95, 5,115 ms | 7, 848 ms | about one sixth |
| `/services` | 93 to 94, 4,394 ms | 7, 521 ms | about one eighth |

CPU per request rises with the patches (a cache hit parses a large cache entry, and a
static segment prefetch reads the whole route's entry), but the request count falls much
further, so CPU per view falls to between one eighth and one fifth. On round 1's quiet
machine a rendered page cost 21 to 42 ms, a cache hit 12 to 17 ms and a whole desktop
view today 907 to 1,379 ms; 06 §7 uses those quiet figures for its planning estimate
(about 1,370 ms today, about 190 ms patched), which matches the ratio measured here.

### 4.5 Database per view

See F5. Public pages, before and after: 0 statements. Private pages: identical statement
counts before and after patches 01–09.

### 4.6 Navigation (throttled: 150 ms latency, 1.6 Mbps down; median of 3, ms to the destination's `<h1>`)

| Click | Today, hover 400 ms first | All patches, hover first | Today, no hover | All patches, no hover |
|---|---|---|---|---|
| Header: `/services` → `/about` | 3,158 | 8,492 (2,091 to 23,766, one stalled run) | 2,771 | 1,340 |
| Header: `/about` → `/work` | 5,586 | 1,251 | 3,113 | 1,475 |
| Footer: `/` → `/industries/fintech` | 2,824 | 1,443 | 2,886 | 2,584 |
| Footer: `/` → `/services/seo` | 5,923 | 3,780 | 5,335 | 3,187 |
| Services menu: `/about` → `/services/seo` | 4,170 | 3,780 | 6,158 | 3,391 |
| Phone menu tap: `/` → `/about` | 2,186 | 755 | n/a | n/a |

Requests after the click: today 2 to 50 (the click competes with the prefetch flood);
with the patches 0 after a hover (already prefetched), 1 to 3 without one. A tap on a
phone, and a click without hover, cost the navigation request **and** a prefetch of the
same route's tree and page segment that Next starts itself (3 requests instead of 1 or 2):
a small, bounded duplicate inside the router, not in the patch. The machine was shared and
loaded, so single runs vary widely; the outlier in the first row is one stalled run.

### 4.7 Private surfaces and the CSP nonce (today and all patches)

| Path | Status | CSP | Fresh nonce each response | Scripts carrying the nonce | Injected inline script | `noindex` |
|---|---|---|---|---|---|---|
| `/workspace/login`, `/portal/access`, `/account/forgot`, `/sign-in` | 200 | nonce, `'strict-dynamic'`, no `'unsafe-inline'` | yes | all but the boot script, which the policy allows by hash | blocked | yes |
| `/workspace/does-not-exist`, `/portal/does-not-exist`, `/p/abc/def`, `/account/does-not-exist`, `/workspace/login/nope/deeper` | 404 | same | yes | **all** | blocked | yes |
| `/p/not-a-real-token` | 404 | same | yes | all | blocked | yes |

The patched private 404s render through the private segment's catch-all, so the server
sends Next's error shell (`<html id="__next_error__">`) and the 404 page renders on the
client: the same mechanism `/p/<unknown token>` already uses today. Screenshots match
today's (`d1/shots/`), the client router works (the "Back to home" link navigates without
a reload), and there are no CSP or other console errors. A no-JavaScript client sees an
empty page for these private 404s. Adding `not-found.tsx` inside each private segment was
tried and did not change this.

| Flow | Today | All patches |
|---|---|---|
| Unauthenticated `/workspace/pipeline` redirects to `/workspace/login` | yes | yes |
| Staff sign-in (founder, dev seed) lands on `/workspace` | yes | yes |
| 17 workspace pages render signed in | yes | yes |
| Client navigation `/workspace` → pipeline | yes | yes |
| Sign-out (cookies cleared) then `/workspace/pipeline` redirects to login | yes | yes |
| Portal pages (fixtures), `/sign-in`, `/account/forgot` | 200 | 200 |
| Account recovery with an unknown email (no enumeration message) | yes | yes |

## 5. Route families

### 5.1 Public: static after patch 01 (verified)

| Family | Pages | Today | After | How |
|---|---|---|---|---|
| `/`, `/about`, `/approach`, `/architect`, `/automate`, `/automations`, `/build`, `/capabilities`, `/grow`, `/intelligence`, `/managed-services`, `/start`, `/privacy`, `/terms` | 14 | ƒ | ○ | 01 |
| Index pages (`/alternatives`, `/answers`, `/compare`, `/guides`, `/industries`, `/insights`, `/locations`, `/playbooks`, `/research`, `/services`, `/solutions`, `/use-cases`, `/work`) | 13 | ƒ | ○ | 01 |
| `[slug]` families and `/services/[slug]/[industry]` | 188 | ƒ | ● | 01 plus 03 (`/work/[slug]` already closed) |
| `/_not-found` | 1 | ƒ | ○ | 01 |
| `sitemap.xml`, `llms.txt`, `search-index.json`, icons, OG image | 6 | ○ | ○ | already static |

**Caching and revalidation.** The site uses OpenNext's read-only static-assets cache
(`open-next.config.ts`). Prerendered pages change only with a deploy; there is no
time-based revalidation and none is proposed. Content changes already ship by deploy.
Static pages are served with `Cache-Control: s-maxage=31536000`, but on Workers the
Worker runs in front of the CDN, so that header does not save invocations (round 1, F3).

### 5.2 Must stay dynamic

`/workspace/*`, `/portal/*`, `/account/*`, `/sign-in`, `/p/[token]` (authentication,
tenant data, per-request nonce), `/api/*`, `/preview/*` and `/preview/labs/*` (runtime
gates), `/robots.txt` (reads the deployment environment), and the new private catch-alls.

## 6. Options considered and not proposed

| Option | Why not |
|---|---|
| OpenNext `enableCacheInterception` | Round 1 measured no local CPU gain and changed response headers. |
| Workers Cache (`"cache": { "enabled": true }`) | Serves cached responses without running the Worker, so CPU is not billed on hits, but "every request to your Worker is charged at the standard Workers request rate, including requests that are normally free" ([Workers Cache](https://developers.cloudflare.com/workers/cache/)), which would bill the 28 static asset requests of a first view. RSC requests also vary by headers. Worth a staging experiment only after these patches. |
| Publishing HTML as plain static assets | Bypasses Next's RSC and prefetch handling and the `next.config.ts` headers. |
| Cloudflare Images binding | A separate paid product; build-time resized files would do. |
| Viewport prefetch off for buttons too | Saves about 4 invocations per view (the `/start` prefetch), at the cost of the main call to action's instant navigation. A product decision; easy to add to 06. |

## 7. Sequence for the Phase II owner

1. **Staging baseline** (section 8): invocations and CPU per path for a fixed sample.
3. **01, 02, 03**: static public site with private 404s through the catch-alls, the build
   guard, closed slug families. Extend `e2e/account-security.spec.ts` with
   `/workspace/does-not-exist`, `/portal/does-not-exist`, `/p/abc/def` (nonce policy, no
   CSP errors). Record the decision next to SITE-AUDIT row 2. Any new private prefix needs
   its own catch-all.
4. **04, 05**, then **06** and **09**. Check navigation on a throttled phone profile.
5. At the Phase II merge: **07** (Stage 3 chrome) and, if wanted, **08** (exclude Stage 3
   previews from production builds; set `STAGE3_PREVIEW=on` in the build environment of
   review deployments).
6. **Re-measure on staging** and replace the local figures in
   [06 §7](06-OPERATING-COSTS.md#7-measured-14-dec-2026-f-13d-labs-08).
7. Later, separately: workspace list links on intent (F5), resized images (F4), fonts (F6).

## 8. What a staging measurement would add

Local runs give exact request counts and relative CPU. A staging deploy on the existing
account (founder's authorisation needed; no new spending) would add:

1. **Billed CPU time** per invocation from Workers Metrics and Workers Logs (each
   invocation's CPU and wall time), on Cloudflare's hardware, without the profiler.
2. **Real compression and edge behaviour**: brotli sizes, CDN caching of static assets,
   and whether any static response is served without the Worker.
3. **Hyperdrive behaviour**: connection set-up time and query latency to the real
   database, and whether the per-request pool of 5 matters.
4. **Cold starts**: isolate start-up CPU, which a warm local isolate never pays.
5. **Log volume** per invocation, which sets the observability bill (06 §7).

Method: run `tools/pageview.mjs` against the staging URL a fixed number of times before
and after the patches, then compare invocations and CPU per path in Workers
Observability. Use `head_sampling_rate` if log volume matters. Never load-test
production.

## 9. Risks

| Risk | Mitigation |
|---|---|
| Private 404s lose the nonce | Verified on every private prefix (4.7). Catch-alls are needed for any new private prefix; the e2e test in step 3 catches omissions. |
| Private 404s need JavaScript to show content | Same as today's `/p/<unknown token>`; private routes are `noindex`. If server HTML matters, investigate Next's error-shell path for `notFound()` under these layouts before applying 01. |
| Authentication or tenant data in static HTML | The public tree reads no request data (`dynamic = "error"` builds); no private route becomes static. |
| A slug missing from `generateStaticParams` | Sitemap parity checked (F1); add the check to CI. |
| Slower navigation without viewport prefetch | Measured (4.6). Hover or touch starts the fetch before the click; a cold click costs one request. |
| Footer year fixed at build time | Acceptable with regular deploys. |
| Local numbers read as bills | Sections 2 and 8; 06 §7 separates local estimates from billing. |
