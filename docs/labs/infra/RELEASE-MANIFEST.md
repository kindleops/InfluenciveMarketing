# Partial Labs releases: a release manifest and a staging step (proposal)

Status: **proposed, not applied** (lane D1, 14 Dec 2026, at lane D3's request for
[23-PHASE-II-INTEGRATION.md](../23-PHASE-II-INTEGRATION.md) item P6). Nothing here is wired
into the build. `next.config.ts`, `package.json` and the build scripts are shared
infrastructure owned by the Phase II engineering owner, so this is a design for them to
take, change or decline.

## 1. The problem

`LABS_BUILD=on` adds `labs.tsx`, `labs.ts` to `pageExtensions`
(`next.config.ts`, the `labsRoutes` constant). That is all or nothing. Every Labs route
under `src/app/preview/labs/` becomes a route, and every client chunk it imports is built.
Today that means 25 resources at once. A partial release (for example, four components
and one tool) has no way to leave the other 20 out. Separately, `labs-static/` is
copied by nobody: the local file route (`files/[...path]/route.labs.ts`) refuses to run
outside `next dev`, so released registry JSON, previews and downloads have no public home
yet. `labsFile()` (`src/labs/static-path.ts`) is the one place that names it.

## 2. Proposal

### 2.1 A manifest, reviewed like code

`src/content/labs/release.json` (new, committed, changed only by a reviewed pull request
that the founder approves):

```json
{
  "release": "2027-01",
  "approvedBy": "founder",
  "routes": [
    "ui/approval-gate",
    "ui/command-palette",
    "tools/oklch-palette"
  ],
  "shared": ["_site", "layout.labs.tsx", "page.labs.tsx", "explore", "collections"],
  "static": [
    "r/registry.json",
    "r/approval-gate.json",
    "r/command-palette.json",
    "previews/component-approval-gate.webp",
    "previews/component-command-palette.webp",
    "previews/tool-oklch-palette.webp"
  ]
}
```

- `routes` lists approved resource folders under `src/app/preview/labs/`.
- `shared` lists the framework every release needs (the site chrome, home, index pages).
  Index pages must read the same manifest so they never link to an unreleased resource.
- `static` lists approved files under `labs-static/`, one by one. No globs, so a new file
  never ships by accident.
- `registry.json` must be regenerated from the manifest (only approved items), not copied
  whole. `scripts/labs-registry.mjs` gains a `--release <manifest>` flag for that.

### 2.2 A prebuild staging step

`scripts/labs-stage.mjs` (new), run by the release build only, before `next build`:

1. Read and validate the manifest: every listed folder and file exists; no path escapes
   its root (`..`, absolute paths, symlinks); every route folder's `page.labs.tsx` exists.
2. Create a clean staging tree: copy the repository without `src/app/preview/labs/`, then
   copy back only `shared` and `routes` entries. A resource that is not listed is
   physically absent from the tree the build sees, so its routes, chunks and imported
   assets cannot be built. This is stronger than an exclusion list.
3. Copy approved `static` files to `public/labs/` in the staging tree (their public home,
   served by Workers Static Assets without running the Worker), and generate
   `public/labs/r/registry.json` from the approved items only.
4. Switch `labsFile()` to the public path for the release build (an environment flag read
   in one place, or a generated module in the staging tree).
5. Run `LABS_BUILD=on next build` (or `opennextjs-cloudflare build`) inside the staging
   tree, so the repository checkout is never modified.

`package.json` would gain one script, for example
`"cf:build:labs": "node scripts/labs-stage.mjs --manifest src/content/labs/release.json && cd .labs-stage && opennextjs-cloudflare build"`.
The route move from `/preview/labs` to a public `/labs` route group (23 §P6, step 6)
happens in the same staging step or in the source, whichever the Phase II owner prefers.

### 2.3 Verification the staging step runs before it reports success

- Grep the build output (`.next/`, `.open-next/assets/`, `.open-next/server-functions/`)
  for the slug and display name of every **unapproved** resource (doc 15's grep). Any hit
  fails the build.
- Start the built Worker locally (`wrangler dev`) and request every unapproved route,
  every unapproved static path under `/labs/`, and the old `/preview/labs/...` paths:
  all must be 404.
- Request every approved route and static file: all must be 200 with the headers in
  section 3.
- Count Worker invocations for one view of a released page with the doc 16 tools.

No obscure URLs, `robots.txt` or `noindex` stand in for absence (F-16D §2).

## 3. Headers for released static registry JSON

Workers Static Assets serve `public/` without running the Worker, so the headers in
`next.config.ts` **do not apply** to these files (verified locally: a file in `public/`
returned only `Content-Type`, `Cache-Control: public, max-age=0, must-revalidate`, `ETag`).
Their headers come from `public/_headers`, which the site already uses for
`/_next/static/*`. Proposed addition (applies only once files exist at `/labs/r/`):

```
/labs/r/*
  Content-Type: application/json; charset=utf-8
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300, must-revalidate
```

- **Content type.** Workers Static Assets infer `application/json` from `.json`; stating
  it with `charset=utf-8` removes any doubt for clients. `nosniff` matches the rest of
  the site.
- **`noindex`.** Registry JSON is for tools, not search results. The human-readable
  component pages are what should be indexed (doc 22). `X-Robots-Tag` is the right
  mechanism for non-HTML files. This is about search quality, not access control.
- **CORS.** `npx shadcn add <url>` runs in Node and is not subject to CORS, so the CLI
  works without it. `Access-Control-Allow-Origin: *` is still recommended for the files
  that are public by design, so browser-based registry viewers and documentation sites
  can fetch them. No credentials, cookies or private data are involved, so no
  `Access-Control-Allow-Credentials`, and only simple `GET` requests occur, so no
  preflight rules are needed. Do **not** add this header to anything outside `/labs/r/`.
- **Cache.** The URLs are not versioned (`/labs/r/approval-gate.json`), so a long
  `immutable` lifetime would serve stale code after a release. Five minutes with
  revalidation (the `ETag` is already sent) keeps the CLI current; requests stay free
  either way ("Requests to static assets are free and unlimited",
  [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)).
  If versioned paths are adopted later (`/labs/r/v1/...`), those can be `immutable`.
- **Not via the Worker.** Routing registry JSON through the Worker to set headers or
  count fetches would turn free asset requests into billed Worker requests (doc 06 §3).
  `_headers` keeps them free.

Previews (`/labs/previews/*.webp`) and downloads (`/labs/kits/*`, `/labs/sites/*`) need only
`X-Content-Type-Options: nosniff` and a cache lifetime; downloads that are zip files may
also want `Content-Disposition: attachment`.

## 4. Risks

| Risk | Mitigation |
|---|---|
| A shared Labs component imports an unapproved resource (for example the home page previewing all 25) | The staging tree simply lacks the file, so the build fails with a missing import. Index and home read the manifest. |
| Manifest and registry drift | The registry for a release is generated from the manifest, never copied. |
| Someone ships `labs-static/` whole | Files are listed one by one; the verification grep and direct requests fail the build. |
| The staging copy misses a non-Labs change | It copies the whole repository except the Labs route folder, from the same commit. |
| Release builds behave differently from review builds | Review builds keep `next dev` or `LABS_BUILD=on` on the full tree; release builds always go through staging. Both are documented in the release runbook. |
