# 05 · Technical architecture

> **Revised for F-13D-LABS (13 Dec 2026).**
> - **Previews are local only.** `src/app/preview/labs/layout.tsx` returns 404 on every
>   hosted environment, preview and staging included. Noindex and environment flags are
>   not treated as access control.
> - **Registry layout, verified with the shadcn CLI:**
>   - components install to `components/ascervon/<slug>/`;
>   - the shared runtime installs to `lib/ascervon-*.ts`;
>   - the generator rewrites `@/labs/lib/*` imports to the registry form
>     `@/registry/ascervon/lib/*`, which the CLI maps to the installing project's lib alias.
> - **Verification:** every item is installed from its local file into a clean app (doc 15).
> - **OpenNext:** this site uses `static-assets-incremental-cache`, so prerendered pages are
>   stored in static assets under `cdn-cgi/_next_cache/`, which only the Worker can read.
>   **Every page view runs the Worker.** Files in `public/` (registry JSON, images, kit
>   downloads) and the `_next/static` bundles are served directly as free static assets.
>   Costs are in doc 06.
> - **Distribution:** a dedicated, sanitised repository generated from an allowlist
>   (doc 13 §3). It is never a mirror of this application.

Status: proposal for founder review. Nothing is provisioned or deployed.

## 1. Principles (from directive §10, applied)

1. **The browser does the work.** Every release 1 tool, playground and studio export runs
   on the visitor's device. The server sends static files.
2. **Static first.** Every Labs page is prerendered at build time. No Labs page needs the
   database to render.
3. **One site, one Worker.** Labs lives in the existing Next.js app and ships in the existing
   `ascervon-production` Worker on the existing Cloudflare account. No new domain, Worker,
   account or subscription.
4. **No server-side execution of visitor input.** Nothing a visitor types, uploads or pastes
   is executed or stored on a server in release 1.
5. **Small by default.** Every page has a declared JavaScript budget; heavy engines (three.js,
   WASM codecs) load only on the page that needs them, after first paint.

## 2. Where Labs sits in the codebase

```
src/app/(labs)/labs/                      route group with its own layout (Labs chrome)
  page.tsx                                /labs: the front door
  ui/page.tsx                             /labs/ui: component index
  ui/[slug]/page.tsx                      /labs/ui/<component>
  brand-studio/…                          /labs/brand-studio, /kits/<kit>, /studio
  tools/[slug]/page.tsx                   /labs/tools/<tool>
  templates/[slug]/page.tsx
  playgrounds/[slug]/page.tsx
  academy/…                               later (doc 12)
  releases/page.tsx, releases/feed.xml/route.ts
src/content/labs/                          typed registries: components, kits, tools, templates
src/labs/<division>/<item>/                the item's source (what users install)
scripts/labs-registry.mjs                  builds the shadcn-compatible registry from src/labs
public/labs/r/                             generated registry JSON (static assets)
```

- `src/labs/` is deliberately outside `src/components/` so the shipped source has no imports
  from the site (`@/server`, `@/config`, Stage 3). The registry build
  (`scripts/labs-registry.mjs`) enforces this. Every shipped import must be one of:
  - React;
  - a package declared in `item.json`;
  - a sibling file the manifest ships;
  - the shared `@/labs/lib/ascervon-*` runtime.

  Anything else fails the build, so whatever a visitor installs builds on its own.
- Pages use `generateStaticParams` over the typed registries, so the build fails if a
  registry entry has no page or a page has no entry.
- The Labs layout loads the existing self-hosted fonts (`src/components/stage3/fonts.ts` is
  the reference; a neutral copy moves to `src/lib/fonts/` at Stage 4) and imports no Stage 3
  styles.

### Proof of concept in this branch

`/preview/labs/ui/width-axis-headline` (behind `STAGE3_PREVIEW=on`, noindex via the existing
preview layout) shows the component page anatomy end to end: live demo, real-time controls,
source read from the generated registry item, install command, dependencies, accessibility,
reduced motion, performance and licence. The registry item is produced by
`scripts/labs-registry.mjs` from `src/labs/ui/width-axis-headline/`.

## 3. Component distribution

### 3.1 Registry (shadcn-compatible)

- Each component in `src/labs/ui/<slug>/` has a manifest (`item.json`: name, title,
  description, dependencies, files, category, licence).
- `scripts/labs-registry.mjs` reads the manifests and source files and writes:
  - `public/labs/r/<slug>.json`: one registry item, with each file's content inlined;
  - `public/labs/r/registry.json`: the flat index, without inlined file content, which is
    what the public shadcn directory requires for a listing (doc 01 §5).
- The format follows the published shadcn registry schemas (doc 01 §5 lists the schema
  URLs). A developer installs with:

  ```
  npx shadcn@latest add https://ascervon.com/labs/r/<slug>.json
  ```

  Once the namespace is configured in their `components.json`, the shorter
  `npx shadcn add @ascervon/<slug>` works too (doc 01 §5).
- **Styling without Tailwind lock-in.** Components ship as React plus a CSS Module that reads
  CSS custom properties (`--a-*`). They work in Tailwind and non-Tailwind projects alike.
  Where the registry format supports CSS variables, the item also declares its theme
  variables so the CLI can merge them.
- `--check` mode regenerates in memory and fails CI if the committed JSON differs, so the
  published source can never drift from the reviewed source.
- **Accessible primitives underneath.** Interactive pieces (menus, dialogs, sliders,
  tabs) build on an accessible unstyled primitive library (Base UI, MIT, now the shadcn
  default; or React Aria, Apache-2.0) instead of hand-written ARIA. Decision in phase 1.
- **No npm package in release 1.** A registry is static files on our own domain; npm
  publishing is a separate authorisation (doc 12, decisions).

### 3.2 Source on the page

- Component pages show the exact file contents from the registry item (single source of
  truth), highlighted at build time on the server, so no highlighter ships to the browser.
- A "Copy" button copies the plain text; a "Download" button offers a ZIP made in the
  browser.
- Each component also has a plain Markdown twin at `/labs/ui/<slug>.md` (props, install,
  accessibility notes, source) for AI coding agents and for readers who prefer text
  (doc 04 §3).

### 3.3 AI coding-agent integration

- The registry is consumable by the shadcn CLI and its MCP integration without anything
  extra from us (doc 01 §5).
- `/labs/llms.txt`: an index of components, tools and templates with one-line descriptions
  and links to the Markdown twins. The site already serves `/llms.txt`
  (`src/app/llms.txt/route.ts`); Labs adds a section there and its own file.
- No hosted MCP server of our own in release 1: it would be server-side code with an
  operating cost and an attack surface, for little gain over static registry files.

## 4. Runtime building blocks (shared by all divisions)

| Block | Purpose | Notes |
|---|---|---|
| **GPU runtime** | One harness for every WebGL piece | Re-implements the Stage 3 poster-first pattern (Appendix A): capability probe, dynamic import, DPR cap, off-screen and hidden-tab pause, on-demand frames, context-loss fallback, reduced motion renders one still frame. |
| **Motion tokens** | Durations and easing curves | The Stage 3 scale (`micro`, `ui`, `reveal`; four curves), so Labs motion matches the site. |
| **Reduced-motion contract** | A designed state, not "off" | Each component declares its reduced-motion behaviour in its manifest; tests check it (section 8). |
| **Config codec** | Shareable customisations | State is serialised into the URL (versioned schema, compressed, validated against an allowlist on parse). Nothing is stored on a server. |
| **Exporters** | PNG, SVG, PDF, JSON, CSS, ZIP | PNG through canvas or `OffscreenCanvas`; SVG serialised from the DOM with an allowlist; PDF through a small MIT-licensed library loaded on demand; ZIP through a small MIT-licensed library; JSON in the Design Tokens Community Group format; CSS custom properties. Library choices and licences are in doc 07 and doc 11. |
| **Worker pool** | Heavy work off the main thread | SVG optimisation and image encoding run in Web Workers (`worker-src 'self' blob:` is already allowed). |

## 5. Security

### 5.1 What does not change

- The static CSP in `next.config.ts` stays: `default-src 'self'`, `connect-src 'self'`,
  `frame-src 'none'`. Labs loads no CDN, font service or remote asset at runtime.
- Labs pages are public and use no cookies.

### 5.2 Uploads (Brand Studio logos, image and SVG tools)

- Files never leave the device. They are read with the File API and processed in memory.
- Size and type checks before decoding (for example 10 MB images, 2 MB SVG; values to be
  tuned).
- **SVG is treated as hostile.** For display, an uploaded SVG is shown through an `<img>`
  element from a `blob:` URL, which does not run scripts. Before an SVG is embedded into an
  export, it is parsed with `DOMParser` and rebuilt from an allowlist of elements and
  attributes (no `script`, `foreignObject`, event handlers, external `href` or CSS
  `url()` to other origins).
- Raster images are decoded with `createImageBitmap`, which also strips metadata from
  anything we re-encode.

### 5.3 Code previews and user code

- **Our** source is displayed as text, never evaluated from text.
- **Visitor shader code** (Shader playground) runs only on the GPU through WebGL. It is
  compiled by the browser's shader compiler, never by JavaScript `eval`. Guards: compile
  errors are shown inline; long compiles and lost contexts are caught; frames stop when the
  tab is hidden.
- **No visitor JavaScript execution in release 1.** If a later playground needs it, it runs
  in a `sandbox="allow-scripts"` iframe without `allow-same-origin` (an opaque origin with
  no access to the site), which needs a scoped CSP change (`frame-src blob:` on that route
  only). That is a founder decision, not part of release 1.
- **WASM.** The current CSP has no `'wasm-unsafe-eval'`, so WebAssembly cannot be
  instantiated. The image compressor needs WASM codecs. Proposal: add
  `'wasm-unsafe-eval'` to `script-src` **only** for `/labs/tools/image-compressor` through a
  route-specific header rule, and nowhere else. Decision D7 in doc 12.
- `Cross-Origin-Opener-Policy: same-origin` is already set; Labs avoids multi-threaded WASM
  so it never needs `Cross-Origin-Embedder-Policy`, which would break other embeds.

### 5.4 Server-side endpoints

Release 1 needs at most two, both optional:

| Endpoint | Why | Guard |
|---|---|---|
| `POST /api/labs/event` | Privacy-preserving counts of copies, installs-from-page and exports (section 7) | Fixed schema (event name, resource slug, no free text); Cloudflare rate-limiting binding, or the existing `src/server/ratelimit.ts`; body size cap; no IP or user agent stored. |
| `GET /labs/<resource>/opengraph-image` | Per-resource social cards | Generated **at build time** for every resource page (static). Customised-configuration cards are not generated per request in release 1. |

Anything that fetches third-party URLs on request (an audit tool, a meta-tag fetcher) is
deferred and, if approved, reuses `src/server/net/safeFetch.ts` with Turnstile, a strict rate
limit and request caps (doc 11 §4).

## 6. Performance budgets

| Surface | JS budget (compressed, first load) | Other |
|---|---|---|
| `/labs` and division index pages | at or below 150 KB | LCP under 2 s in lab conditions, CLS 0, no WebGL above the fold without a poster |
| Component page | at or below 200 KB plus the component's own declared budget | Demo hydrates after first paint; source panel is server HTML |
| Tool page | at or below 255 KB (the site's existing guardrail) | Heavy engines (svgo, codecs, PDF) load on first use, not on page load |
| Playground | at or below 255 KB before the engine; engine on interaction or on viewport entry | Poster first; GPU runtime pauses off screen |

Every component manifest declares its own budget (bundle size, main-thread cost at idle,
GPU use). The component page prints the measured values from CI, not the declared ones.

## 7. Analytics and measurement

| Question | Method | Privacy |
|---|---|---|
| Page views, referrers, countries, organic discovery | Cloudflare Web Analytics (cookieless; free on the existing account, doc 06) | No cookies, no fingerprinting. Its beacon loads from Cloudflare's domain, so the CSP needs one scoped addition, or the Workers' own request analytics are used instead (decision D6). |
| Copies, exports, downloads | `POST /api/labs/event` writing counts to Workers Analytics Engine | Event name, resource slug, day. No identifiers. |
| Installs via the CLI | Requests for `/labs/r/<slug>.json` | Static asset requests do not run the Worker; count them from Cloudflare's zone analytics for that path, or route registry paths through the Worker to log one Analytics Engine point each (doc 06 compares the cost). A request is a fetch, not a confirmed install, and the dashboard will say so. |
| Repeat visits | Not measured in release 1 | Cookieless analytics cannot tell a returning visitor from a new one. Measuring it needs device storage, which raises consent questions for counsel. We report what we can measure honestly instead. |
| Qualified commercial inquiries | The existing inquiry flow records the Labs page the visitor came from (a `source` field, not a tracking ID); the existing qualification logic classifies it | Separates "used a resource" from "asked about work". |

## 8. Quality gates (CI)

For every component, tool and playground:

1. `npx tsc --noEmit`, `npx eslint .` (including the import-boundary rule).
2. Registry in sync (`scripts/labs-registry.mjs --check`).
3. axe-core (already a dev dependency) on the demo in default and reduced-motion modes.
4. Keyboard script: every control reachable and operable; focus visible.
5. Reduced motion: a Playwright run with `reducedMotion: "reduce"` asserts no running
   animations after load (via `document.getAnimations()`), and a screenshot.
6. Budgets: measured JS per route against the declared budget; fail on regression.
7. Banned-copy scan over Labs content (the existing e2e rule set, extended to `src/content/labs`).
8. Licence check: every dependency in a manifest must be on the approved licence list (doc 07).

## 9. Accounts (later, optional)

Saved favourites, collections and release notifications can work without accounts in
release 1: favourites in `localStorage`, release notifications by RSS. Optional accounts
reuse the existing auth stack (`src/server/auth/`) only if the founder wants them; they must
never gate free source (directive §08).
