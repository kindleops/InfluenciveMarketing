# Infrastructure patches (lane D1, F-16D §1)

Prepared and verified in throwaway copies by lane D1, 14 Dec 2026. **None of these is
applied to the repository.** They touch shared site infrastructure, so the Phase II
engineering owner reviews and applies them (F-16D §11: no independent changes to shared
infrastructure). Measurements and reasoning are in
[16-INFRASTRUCTURE.md](../16-INFRASTRUCTURE.md); costs in
[06-OPERATING-COSTS.md §7](../06-OPERATING-COSTS.md#7-measured-14-dec-2026-f-13d-labs-08).

Each file is a `git diff` from the repository root. Apply with `git apply <file>` and
review with `git apply --stat <file>`.

## Current state (15 Dec 2026, Phase II Wave 0)

The patch files in this folder were refreshed against Phase II's final Wave 0
(`claude/festive-cerf-uiau60` at **`8ee4138`**, code tip `1e18ff2`): 01, 06 and 07 were
rebuilt on the Wave 0 files, **10 is new**, and **05 is dropped** (the files it edits no
longer render). 02, 03, 04, 08 and 09 are unchanged. Order: **01, 02, 03, 04, 06, 09, 10**,
then **07** and **08** at the merge. Results are in "Re-checked against Phase II Wave 0
8ee4138" below. Phase II applies them after its Wave 1 merges and re-verifies them against
that tip itself; Wave 1 is expected to touch 03, 08 and possibly 06 and 10. The sections
after that one record the earlier checks as they were run.

## Order and dependencies (as first prepared, 14 Dec)

The Phase II branch merges first, then Labs (relayed sequence). Patches 01 to 06 and 09
apply cleanly, alone or together, to both this branch (`claude/ascervon-labs`, checked
at `6bba061`) and the Phase II branch (`claude/exciting-planck-3g6req` at `d5ea8ed`): they
touch only files that are identical on both, except 09, whose `next.config.ts` context (the `images` line) is the same on both. 07 applies to `d5ea8ed` after 04. 08 applies
to the merge of the two branches. These were rechecked on 15 Dec against Phase II `d1214a1` and Labs `614660b` (and `5b9874f`, docs only): see "Re-checked against Phase II d1214a1" below.

| # | File | What it does | Depends on | Risk |
|---|---|---|---|---|
| 01 | `01-static-public-site.diff` | Removes `connection()` from the root `not-found.tsx` (the line that made every public route dynamic) and adds catch-all pages under `/workspace`, `/portal`, `/account` and `/p` that call `notFound()`, so private 404s still render per request with the CSP nonce. | none | Medium: changes how private 404s are reached. Verified below: nonce on every script, no CSP errors, same look, client router works. The server sends Next's error shell and the 404 renders on the client, as `/p/<unknown token>` already does today; a no-JavaScript client sees an empty private 404. Any new private prefix needs its own catch-all. |
| 02 | `02-public-build-guard.diff` | `export const dynamic = "error"` on the `(site)` layout: a request API in public code fails the build instead of silently making the site dynamic again. | 01 (with the old not-found it fails the build, by design) | Low |
| 03 | `03-closed-slug-families.diff` | `dynamicParams = false` on the 13 SSG families that lacked it (as `/work/[slug]` already has). Unknown slugs become cached 404s instead of on-demand renders that log a cache-write error. | 01 (no effect without it) | Low. Sitemap parity checked: every sitemap URL is prerendered and every family's count matches (215 URLs). |
| 04 | `04-intent-link-component.diff` | New `src/components/ui/IntentLink.tsx`: a `next/link` that prefetches on pointer hover (65 ms dwell for a mouse), keyboard focus (`:focus-visible` only) and `touchstart`; once per destination per client-cache lifetime (5 minutes); no prefetch on sight. | none | Low (unused until 05, 06 or 07) |
| 05 | `05-site-chrome-intent-prefetch.diff` | **Dropped 15 Dec (Wave 0):** Wave 0's `SiteChrome` renders the Stage 3 navigation and footer, so `SiteHeader` and `SiteFooter` no longer render; 07 covers the live chrome. Kept for the record. Header, services menu, mobile menu and footer use `IntentLink`. The header "Start a Project" button keeps viewport prefetch (primary call to action). | 04 | Low: links, labels, classes and handlers unchanged. |
| 06 | `06-content-lists-intent-prefetch.diff` | The same for the high-volume in-page link lists (16 files): SEO landing pages (`Landing.tsx`, `HeroCrumbs.tsx`), related-links cards (`seo/blocks.tsx`), answers index, hero and chat, services, industries and work heroes, case-study previews, insights and research heroes and lists, home page links. Buttons (calls to action) keep viewport prefetch. | 04 | Low. Takes a desktop view from 16.5 / 35.9 invocations (idle / scrolled, after 01–05) to 7.9 / 9.2. |
| 07 | `07-stage3-chrome-intent-prefetch.diff` | Stage 3 navigation (`NavClient.tsx`: panels, phone sheet, utilities) and footer use `IntentLink`, except the "Start" links. For the case where Stage 3 chrome replaces the live chrome at merge. Applies to `d5ea8ed`. `FooterFold.tsx` needs no change (folded `<details>` content is not prefetched). Measured on `/preview/home`: desktop scrolled 128 → 26 RSC requests, opening a panel 42 → 12, phone sheet 16 → 6. | 04 | Low. `tsc` and `eslint` pass on the Phase II tree with 04 and 07. |
| 08 | `08-optional-exclude-stage3-previews.diff` | **Optional.** Stage 3 prototype pages renamed `page.preview.tsx`; `next.config.ts` adds `preview.tsx` to `pageExtensions` only in `next dev` or when `STAGE3_PREVIEW=on` at build time, mirroring the Labs `labs.tsx` approach. Production builds then contain no Stage 3 preview routes or chunks. Refreshed 15 Dec to include `/preview/home/concept/[v]` (see the re-check below). The preview layout is unchanged (it is also the parent of `/preview/labs`). Applies to the merge of Phase II and Labs. | none | Low. Verified on the merge: without the flag the build lists no `/preview` page and `/preview`, `/preview/home`, `/preview/seo` return 404; with `STAGE3_PREVIEW=on` at build and runtime all preview routes build and return 200 (nine on 14 Dec; ten with the refreshed file on 15 Dec, the tenth being `/preview/home/concept/[v]`); with it at build only, the runtime gate still returns 404. Review deployments must set `STAGE3_PREVIEW=on` in the **build** environment as well as at runtime. |
| 10 | `10-home-intent-prefetch.diff` | **New 15 Dec (Wave 0).** The approved homepage at `/` (`HomeView`): "See every example", the answers list and "All answers" in `HomeView.tsx`, "Explore" in `tiles/Pillars.tsx`, and every way in `Ways.tsx` except the `/start` brief (`const Anchor = primary ? Link : IntentLink`) use `IntentLink`. `HeroSwitch.tsx` (preview only) and `hero/Ctas.tsx` (the `/start` call to action) are unchanged. | 04 | Low. Stage 3 files: Phase II reviews and applies. |
| 09 | `09-images-unoptimized.diff` | `images.unoptimized: true`. The Worker has no `IMAGES` binding, so `/_next/image` ran the Worker once per image only to pass the original file through. Unoptimized, `<Image>` points at the static file: no Worker, same bytes. | none | Low. Remove the line if the Cloudflare Images binding is ever added. |

Recommended order: **01, 02, 03** first, then **04, 05**,
then **06** and **09**. **07** and **08** at the Phase II merge.

## Re-checked against Phase II Wave 0 8ee4138 (15 Dec 2026)

Run in throwaway worktrees under the session scratchpad. Nothing was applied to any
branch, nothing was deployed, no Cloudflare API was called and there was no login. Refs:
Phase II **`8ee4138`**; Labs **`c9c8938`**; trial merge = `8ee4138` with
`git merge --no-commit --no-ff` of `c9c8938`. **No conflicts.**

| # | Before refresh | Now | What changed in Wave 0 | Change to the patch |
|---|---|---|---|---|
| 01 | fails (`src/app/not-found.tsx`) | ok | The root not-found gained `metadata = { title: NOT_FOUND_TITLE }` | Refreshed: keeps the title, drops `connection()`. The five catch-alls are unchanged; `/p/[token]/[...missing]` now renders Wave 0's `p/[token]/not-found.tsx`. |
| 02 | ok | ok | none | none |
| 03 | ok | ok | none in the slug families | none. All 14 public SSG families have `dynamicParams = false` with 03. |
| 04 | ok | ok | none | none |
| 05 | applies | **dropped** | `SiteChrome` renders `Stage3Nav` and `Stage3Footer` | none: `SiteHeader` and `SiteFooter` no longer render |
| 06 | fails (`(site)/page.tsx`, `HeroCrumbs.tsx`, `Landing.tsx`, `seo/blocks.tsx`) | ok | The old homepage page was replaced; the lower-page components were rewritten | Refreshed, 15 files: the homepage hunk is gone (see 10); `Landing.tsx`, `HeroCrumbs.tsx` and `seo/blocks.tsx` rebuilt, including the new "Keep reading" link and `linkRow` lists. The `Spec` call to action (`cta`, to `/start`) stays a plain `Link`. |
| 07 | fails (`stage3/footer/index.tsx`) | ok | Nav and footer reworked (wordmark to `/`, site mode, a footer index link, Intelligence opens in place) | Refreshed: 21 links use `IntentLink`; the 3 links to `UTILITIES.start.href` stay plain. `onClick` and `aria-haspopup` pass through. |
| 08 | fails on Phase II alone (expected) | ok on the merge | none in the preview routes | none. Still renames all 10 preview pages. |
| 09 | ok | ok | none | none |
| 10 | n/a | ok | `/` now renders `HomeView` | New (above). |

| Check | Result |
|---|---|
| `tsc --noEmit` | Exit 0 on `8ee4138` + 01, 02, 03, 04, 06, 07, 09, 10, and on the merge + 01 to 10 without 05 (after `LABS_BUILD=on next typegen`) |
| `eslint` on every changed file | 0 errors; the 2 warnings are the existing `Chat.tsx` set-state-in-effect ones |
| Build A: `cf:build` on `8ee4138` with the patches | Exit 0, 286 pages. Prerender manifest: **223 routes**, 14 dynamic patterns. `/` is static (`○`). The only `ƒ` rows are under `/workspace`, `/portal`, `/account`, `/p`, `/sign-in`, `/api` and `/preview`, plus `/robots.txt` |
| Build B: `cf:build` on the merge with all patches, `STAGE3_PREVIEW` and `LABS_BUILD` unset | Exit 0, 272 pages, **223 routes**, **no `/preview` route** |
| Labs strings in build B | `preview/labs`, `labs-static`, `Halvarre`, `Fenholm`, `Fenwright`, `Light room`, `Ascervon Labs`, `approval-gate`, `caustic`: **0 files** in `.open-next` and in `.next` outside `.next/cache` |
| Labs URLs under local workerd (build B) | **167 of 167 return 404**: every Labs page, the Fenwright redirects, `/preview/labs/files/*`, `/labs/*` and a traversal attempt |
| Public pages | `/`, `/services`, `/services/seo`, `/about`, `/work`, `/answers`, `/start`, `/alternatives`, `/privacy`: 200 |
| Unknown slugs (03) | `/services/not-a-service`, `/answers/not-an-answer`, `/services/seo/not-an-industry`, `/alternatives/nope`: 404 with `x-nextjs-cache: HIT` |
| Private 404s (01) | `/workspace/does-not-exist`, `/p/abc/def`, `/portal/does-not-exist`, `/account/does-not-exist`, `/workspace/login/nope/deeper`, `/p/not-a-real-token`: 404; nonce CSP with `'strict-dynamic'` and no `'unsafe-inline'`; all 10 script tags carry the nonce; a fresh nonce on each request; `X-Robots-Tag: noindex, nofollow, noarchive` and meta `noindex`. In Chromium all of them hydrate, as do `/p`, `/does-not-exist` and `/`, with no CSP error; the only console line is the document's own 404 |
| Bare `/p` and `/account` | Covered by the proxy matcher: `:path*` also matches zero segments, so `/(workspace\|portal\|account\|p)/:path*` includes `/p` and `/account`. Corrected 15 Dec: an earlier version of this row said they were not covered. Checked on a production build of the commerce branch: `/account` answers with the nonce policy |
| Prefetch on `/` (build B, Chromium, 07 and 10) | Desktop 1440 and phone 390, idle and scrolled to the end: the only route prefetched is `/start` (4 requests). Hovering the footer's Privacy link prefetches `/privacy` once. No unpatched baseline was built this time; the 14 Dec figures are in doc 16 |

Not re-run: build C (`STAGE3_PREVIEW=on`; 08 and the preview routes are unchanged),
page-view invocation counts, navigation timings.

## Re-checked against Phase II d1214a1 (15 Dec 2026)

The founder approved the direction on 15 Dec and asked for each patch to be coordinated
with the Phase II owner and verified independently. This re-check ran in throwaway
worktrees under the session scratchpad: nothing applied to any branch, nothing deployed,
no Cloudflare API call, no login. Builds ran locally (OpenNext, then `wrangler dev` on
local workerd).

Refs: Phase II `claude/exciting-planck-3g6req` at **`d1214a1`** (27 commits after
`d5ea8ed`); Labs `claude/ascervon-labs` at **`614660b`** (29 commits after `6bba061`);
**trial merge** = a detached worktree at `d1214a1` with
`git merge --no-commit origin/claude/ascervon-labs` (not committed anywhere).

### Apply and verify, per patch

"ok" means `git apply --check` passes alone and together with its dependencies. The
combined sets 01+02+03+04+05+06+09 (Phase II, Labs, merge) and 01 to 09 (merge, with the
refreshed 08) also pass.

| # | Phase II `d1214a1` | Labs `614660b` | Trial merge | Verified | Result |
|---|---|---|---|---|---|
| 01 | ok | ok | ok | Builds A and B, workerd | Pass. No `ƒ` route in the public `(site)` tree; private 404s carry the nonce (below). |
| 02 | ok | ok | ok | Builds A and B | Pass. Both builds succeed with `dynamic = "error"` on the `(site)` layout. |
| 03 | ok | ok | ok | Build A, workerd | Pass. `/services/not-a-service`, `/answers/not-an-answer`, `/services/seo/not-an-industry` return 404 from the cache (`x-nextjs-cache: HIT`); no "read-only cache" line in the workerd log. |
| 04 | ok | ok | ok | typecheck, eslint | Pass. |
| 05 | ok | ok | ok | typecheck, eslint | Pass. eslint: 0 errors; one warning (`SiteHeader.tsx:59`, set-state-in-effect) is present unpatched too. |
| 06 | ok | ok | ok | typecheck, eslint | Pass. eslint: 0 errors; two warnings (`Chat.tsx:27`, `:202`) are present unpatched too. |
| 07 | ok | **fails** (expected) | ok | typecheck, eslint, build B | Pass on Phase II and the merge. The Labs branch has the older Stage 3 footer from `a3002fd`, so 07 is for Phase II or the merge only, as before. |
| 08 | **fails** (expected) | **fails** (expected) | old file applies but is **incomplete**; **refreshed** file ok | Builds B and C, workerd, `next start` | **Refreshed.** Phase II added `/preview/home/concept/[v]` after `d5ea8ed`; the old file left it as a route in production builds. The file in this folder now renames it too (10 renames instead of 9; the `next.config.ts` hunk is unchanged; git's informational similarity lines are left out, which `git apply` does not need, and the renamed files stay byte-identical). On Phase II alone it fails at `next.config.ts` (needs the Labs `labsRoutes` lines); on Labs alone the Stage 3 pages are absent. |
| 09 | ok | ok | ok | Build A, workerd | Pass. `/work` images point at static files; no `/_next/image` reference in the page. |

**Dependencies (confirmed).** 01→02, 01→03, 04→05, 04→06, 04→07 and "08 on the merge"
are right. Every dependency except 08's is semantic, not textual: 02, 03, 05, 06 and 07
each apply on their own, but 05, 06 and 07 import `IntentLink` (04) and fail to compile
without it, 02 fails the build without 01 by design, and 03 has no effect without 01.
08 and 09 both edit `next.config.ts` and apply in either order.

**Phase II changes since `d5ea8ed` (`git log d5ea8ed..d1214a1` on every patched file,
`src/app`, `src/proxy.ts`, `next.config.ts`, `src/components/layout`, `src/components/ui`,
`src/components/stage3/nav`, `src/components/stage3/footer`):** no commit touched any file
a patch edits. The 27 commits are homepage work in `src/components/stage3/home2` and
`concepts`, images in `public/stage3/concepts`, docs, and one new route.

| Check | Finding |
|---|---|
| New private prefixes (01) | None. Top-level `src/app` segments are unchanged: `(site)`, `account`, `api`, `p`, `portal`, `preview`, `sign-in`, `workspace`, plus two route-handler folders (`llms.txt`, `search-index.json`) and the metadata files (`robots.ts`, `sitemap.ts`, icons, Open Graph image). |
| New SSG families without `dynamicParams = false` (03) | None in the public tree. The new `/preview/home/concept/[v]` has `generateStaticParams` and calls `notFound()` for unknown ids; it is a gated preview route, excluded by the refreshed 08. |
| New link lists (06) | None in the live site. The Stage 3 homepage under review adds in-page lists that 06 and 07 do not cover: the answers list and "All answers" in `home2/HomeView.tsx`, `home2/Ways.tsx` and `home2/tiles/Pillars.tsx` (plus single "Start" links in the concepts). If that homepage replaces the live one, those lists want the same `IntentLink` change. Not prepared here: Stage 3 files are the Phase II owner's. |
| Stage 3 navigation (07) | No change to `nav/` or `footer/` since `d5ea8ed`. |
| New preview routes (08) | One: `/preview/home/concept/[v]`. Covered by the refreshed 08. |

### Builds (three in total)

| Build | Tree | Command | Result |
|---|---|---|---|
| A | Phase II `d1214a1` + 01, 02, 03, 04, 05, 06, 09 | `npm run cf:build` | Success, 286 pages generated. Route table: 34 `○`, 94 `ƒ` rows, all under `/workspace`, `/portal`, `/account`, `/p`, `/sign-in`, `/api`, `/preview`, plus `/robots.txt` (dynamic by design, 16 §5.2). **Prerender manifest: 223 routes** (unchanged from 14 Dec), 14 dynamic route patterns. |
| B | Trial merge + 01 to 09 (refreshed 08), no `STAGE3_PREVIEW`, no `LABS_BUILD` | `npm run cf:build` | Success, 272 pages generated. **No `/preview` page in the route table** (84 `ƒ` rows: the 10 preview rows are gone; `/workspace/proposals/[id]/preview` is a workspace page). Prerender manifest: **223 routes**. |
| C | The same tree | `STAGE3_PREVIEW=on next build` | Success. All 10 preview routes listed, including `/preview/home/concept/[v]`. |

Before both `cf:build` runs: `npm run typecheck` passed (on Phase II after `next typegen`,
which creates `next-env.d.ts` in a fresh checkout; on the merge the Labs script
`LABS_BUILD=on next typegen && tsc --noEmit`), and `npx eslint` on every changed file
reported 0 errors (40 files on Phase II, 52 on the merge).

### Exclusion and runtime checks

- **Labs strings, build B.** `ascervon-labs`, `labs-static`, `Light room`, `/preview/labs`,
  and also `Ascervon Labs`, `Halvarre`, `Fenwright` (the kit's name then; renamed Fenholm on 15 Dec), `approval-gate`, `caustic`: **0 files**
  in `.open-next`. In `.next` the only hit is `.next/cache/.tsbuildinfo`, TypeScript's
  incremental cache written by the build's type-check: `tsconfig.build.json` includes
  `**/*.tsx`, so it lists the Labs source file names. It is a build cache, not part of the
  Worker or its assets. Build C: the same, 0 hits outside `.next/cache`.
- **Labs paths under local workerd (build B).** 161 requests, **161 returned 404**: 32 Labs
  page URLs (every `page.labs.tsx`, a collection, two `mode=` variants), 64
  `/preview/labs/files/...` URLs (all 63 files in `labs-static/` and one traversal
  attempt), and 65 `/labs/...` URLs (the same 63 files, `/labs`, a component path).
  `/`, `/services`, `/services/seo`, `/about`, `/work`, `/answers`, `/start` returned 200.
- **Stage 3 previews.** Build B under workerd: `/preview` and the nine pages beneath it (ten preview pages in all),
  including `/preview/home/concept/a`, return 404. Build C under `next start`: with
  `STAGE3_PREVIEW=on` at runtime all of them return 200 (concepts a, b, c included);
  without it at runtime they return 404, so the runtime gate still holds when the build
  flag is set.
- **Private 404s and the CSP nonce (01), builds A and B under workerd, with curl.**
  `/workspace/does-not-exist`, `/p/abc/def`, `/portal/does-not-exist`,
  `/account/does-not-exist`, `/workspace/login/nope/deeper`, `/p/not-a-real-token`: status
  404; CSP with a nonce, `'strict-dynamic'`, no `'unsafe-inline'` in `script-src`; all 10
  script tags carry that response's nonce; a different nonce on a second request;
  `X-Robots-Tag: noindex, nofollow, noarchive` and `<meta name="robots">` with `noindex`;
  Next's error shell, as documented. In Chromium the two named paths hydrate (site chrome
  and 404 body render) with no CSP error; the only console line is the document's own 404.
  No database was needed for these paths.
- Not re-run: page-view invocation counts, CPU profiles and navigation timings (doc 16
  §4). No file these depend on has changed since 14 Dec.

### Trial merge of Labs into Phase II

**No conflicts.** `git merge --no-commit` at `d1214a1` completed automatically: since the
merge base `a3002fd`, Phase II changed 232 files and Labs 496, and no file was changed
on both sides. The merged tree type-checks and builds (builds B and C). Details and the
resolution plan are in [23 §10.1](../23-PHASE-II-INTEGRATION.md#101-trial-merge-15-dec-2026).

### Decisions for the Phase II owner

1. Apply the refreshed 08 (or rename `src/app/preview/home/concept/[v]/page.tsx` by hand
   if the old file was already taken).
2. 08 removes Stage 3 preview routes and chunks, but not the images in `public/stage3`
   (90 files, about 2.4 MB at `d1214a1`, 53 of them new concept images). Files in
   `public/` are deployed as static assets whatever the build flags. Keep them public, or
   move preview-only images out of `public/` until a design is chosen.
3. When the Stage 3 homepage replaces the live one, extend the intent-prefetch change to
   its in-page lists (above).
4. Optional: if build caches are kept between CI runs, note that `.next/cache` holds
   Labs file names after any build of this tree. Nothing there is deployed.

## How to verify (what D1 ran)

All in copies under the session scratchpad, never in the repository, never deployed, no
Cloudflare API call.

1. `npm run cf:build` (OpenNext), copy `.open-next/cache` to
   `.open-next/assets/cdn-cgi/_next_cache` (what `opennextjs-cloudflare populateCache`
   does), then `wrangler dev` (local workerd) with the site's `wrangler.jsonc`, `main`
   pointed at a wrapper that logs each invocation and the cron removed.
2. Database: a private local Postgres 16 cluster with statement logging, reached through
   `DATABASE_URL` in `.dev.vars` (the Worker's own per-request Postgres client, as with
   Hyperdrive), seeded with the dev seed route and `scripts/seed-scale.mjs 60`
   (fictional test companies).
3. Build output: after 01 the public tree has no `ƒ` routes; `dynamic = "error"` (02)
   builds; the prerender manifest lists 223 routes (7 before).
4. Private surfaces (`tools/private.mjs`): for `/workspace/login`, `/portal/access`,
   `/account/forgot`, `/sign-in`, `/p/<unknown>` and the private 404s
   `/workspace/does-not-exist`, `/portal/does-not-exist`, `/p/abc/def`,
   `/account/does-not-exist`, `/workspace/login/nope/deeper`: nonce CSP with
   `'strict-dynamic'` and no `'unsafe-inline'`, a fresh nonce on every response, every
   script tag carrying that response's nonce except the root boot script (allowed by its
   hash), an injected inline script blocked, the page hydrated, `noindex`. Then staff
   sign-in, 17 workspace pages, client navigation, sign-out (redirect to login), portal
   pages, account recovery.
5. Page views (`tools/pageview.mjs`): Chromium, desktop 1440×900 and mobile 390×844,
   11 public routes, idle then scroll to the end, plus desktop hover over the header and
   services menu (with a repeated hover and keyboard focus) and mobile menu open. Worker
   invocations come from wrangler's local observability store (one root span per
   invocation).
6. Navigation (`tools/nav.mjs`): click to the destination's `<h1>` on a throttled
   connection, with and without a hover before the click.
7. `npx eslint` on every changed file; full `tsc` on the Phase II tree with 04 and 07.

The scripts are in `/tmp/claude-0/s/331450893377/scratchpad/d1/tools/` (temporary; the
numbers that matter are copied into doc 16).

## Also in this folder

- [RELEASE-MANIFEST.md](RELEASE-MANIFEST.md): proposal (not applied) for partial Labs
  releases, a per-resource manifest and a prebuild staging step, and the headers for
  released registry JSON (lane D3's request, 23 §P6).
