# Infrastructure patches (lane D1, F-16D §1)

Prepared and verified in throwaway copies by lane D1, 14 Dec 2026. **None of these is
applied to the repository.** They touch shared site infrastructure, so the Phase II
engineering owner reviews and applies them (F-16D §11: no independent changes to shared
infrastructure). Measurements and reasoning are in
[16-INFRASTRUCTURE.md](../16-INFRASTRUCTURE.md); costs in
[06-OPERATING-COSTS.md §7](../06-OPERATING-COSTS.md#7-measured-14-dec-2026-f-13d-labs-08).

Each file is a `git diff` from the repository root. Apply with `git apply <file>` and
review with `git apply --stat <file>`.

## Order and dependencies

The Phase II branch merges first, then Labs (relayed sequence). Patches 01 to 06 and 09
apply cleanly, alone or together, to both this branch (`claude/ascervon-labs`, checked
at `6bba061`) and the Phase II branch (`claude/exciting-planck-3g6req` at `d5ea8ed`): they
touch only files that are identical on both. 07 applies to `d5ea8ed` after 04. 08 applies
to the merge of the two branches.

| # | File | What it does | Depends on | Risk |
|---|---|---|---|---|
| 01 | `01-static-public-site.diff` | Removes `connection()` from the root `not-found.tsx` (the line that made every public route dynamic) and adds catch-all pages under `/workspace`, `/portal`, `/account` and `/p` that call `notFound()`, so private 404s still render per request with the CSP nonce. | none | Medium: changes how private 404s are reached. Verified below: nonce on every script, no CSP errors, same look, client router works. The server sends Next's error shell and the 404 renders on the client, as `/p/<unknown token>` already does today; a no-JavaScript client sees an empty private 404. Any new private prefix needs its own catch-all. |
| 02 | `02-public-build-guard.diff` | `export const dynamic = "error"` on the `(site)` layout: a request API in public code fails the build instead of silently making the site dynamic again. | 01 (with the old not-found it fails the build, by design) | Low |
| 03 | `03-closed-slug-families.diff` | `dynamicParams = false` on the 13 SSG families that lacked it (as `/work/[slug]` already has). Unknown slugs become cached 404s instead of on-demand renders that log a cache-write error. | 01 (no effect without it) | Low. Sitemap parity checked: every sitemap URL is prerendered and every family's count matches (215 URLs). |
| 04 | `04-intent-link-component.diff` | New `src/components/ui/IntentLink.tsx`: a `next/link` that prefetches on pointer hover (65 ms dwell for a mouse), keyboard focus (`:focus-visible` only) and `touchstart`; once per destination per client-cache lifetime (5 minutes); no prefetch on sight. | none | Low (unused until 05, 06 or 07) |
| 05 | `05-site-chrome-intent-prefetch.diff` | Header, services menu, mobile menu and footer use `IntentLink`. The header "Start a Project" button keeps viewport prefetch (primary call to action). | 04 | Low: links, labels, classes and handlers unchanged. |
| 06 | `06-content-lists-intent-prefetch.diff` | The same for the high-volume in-page link lists (16 files): SEO landing pages (`Landing.tsx`, `HeroCrumbs.tsx`), related-links cards (`seo/blocks.tsx`), answers index, hero and chat, services, industries and work heroes, case-study previews, insights and research heroes and lists, home page links. Buttons (calls to action) keep viewport prefetch. | 04 | Low. Takes a desktop view from 16.5 / 35.9 invocations (idle / scrolled, after 01–05) to 7.9 / 9.2. |
| 07 | `07-stage3-chrome-intent-prefetch.diff` | Stage 3 navigation (`NavClient.tsx`: panels, phone sheet, utilities) and footer use `IntentLink`, except the "Start" links. For the case where Stage 3 chrome replaces the live chrome at merge. Applies to `d5ea8ed`. `FooterFold.tsx` needs no change (folded `<details>` content is not prefetched). Measured on `/preview/home`: desktop scrolled 128 → 26 RSC requests, opening a panel 42 → 12, phone sheet 16 → 6. | 04 | Low. `tsc` and `eslint` pass on the Phase II tree with 04 and 07. |
| 08 | `08-optional-exclude-stage3-previews.diff` | **Optional.** Stage 3 prototype pages renamed `page.preview.tsx`; `next.config.ts` adds `preview.tsx` to `pageExtensions` only in `next dev` or when `STAGE3_PREVIEW=on` at build time, mirroring the Labs `labs.tsx` approach. Production builds then contain no Stage 3 preview routes or chunks. The preview layout is unchanged (it is also the parent of `/preview/labs`). Applies to the merge of Phase II and Labs. | none | Low. Verified on the merge: without the flag the build lists no `/preview` page and `/preview`, `/preview/home`, `/preview/seo` return 404; with `STAGE3_PREVIEW=on` at build and runtime all nine preview routes build and return 200; with it at build only, the runtime gate still returns 404. Review deployments must set `STAGE3_PREVIEW=on` in the **build** environment as well as at runtime. |
| 09 | `09-images-unoptimized.diff` | `images.unoptimized: true`. The Worker has no `IMAGES` binding, so `/_next/image` ran the Worker once per image only to pass the original file through. Unoptimized, `<Image>` points at the static file: no Worker, same bytes. | none | Low. Remove the line if the Cloudflare Images binding is ever added. |

Recommended order: **01, 02, 03** first, then **04, 05**,
then **06** and **09**. **07** and **08** at the Phase II merge.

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
