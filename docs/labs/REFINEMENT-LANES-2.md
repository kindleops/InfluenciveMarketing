# Refinement lanes, round 2 (F-15D and F-16D)

The directives are in `DIRECTIVE-F15-F16.md`. Read it, then this file, before starting.
Each lane owns the files listed for it. Do not edit files owned by another lane; if you
need a change there, say so in your final report and the lead will relay it.

## Shared rules (every lane)

**Boundaries.**
- No deploys, DNS changes, purchases, subscriptions, paid APIs, outbound messages, posts,
  releases or package publishing.
- Never touch the founder's other businesses (`lead-command-*`, `prominent-*`,
  `reivesti-web`, D1 `reivesti-production`, Supabase `real-estate-automation`).
- Never edit `src/components/stage3/` or spread its look.
- Do not edit shared site infrastructure (`next.config.ts`, `src/proxy.ts`, `src/app/layout.tsx`,
  `src/app/not-found.tsx`, `src/app/(site)/**`, `package.json`, `wrangler.jsonc`,
  `open-next.config.ts`). Lane D1 prepares patches for these; it does not apply them.
- Do not commit; the lead commits.
- Do not stop or restart the shared dev server on port 3000. Do not run
  `scripts/labs-verify.mjs` (the lead runs it).

**Nothing confidential, nothing fabricated.**
- No secrets, internal prices, margins or commercial terms, security-incident details or
  private desk content.
- No invented metrics, counts, clients, testimonials, results or popularity.
- Example data is labelled "Example data". No real people's names.
- Fictional brands are labelled fictional. Prefer the existing fictional names; if you
  introduce a new one, list it in your final report for name research (lane D2).

**Copy.**
- Never write the `%` character, "percent", "3x" (or any "Nx"), "guarantee", trusted by,
  award-winning, industry-leading, best-in-class, world-class, cutting-edge,
  state-of-the-art, revolutionize, game-changing, our clients, we've helped, proven
  results, track record, studies show, according to, unlock, leverage, supercharge or
  seamless.
- Avoid formulaic headings and tiny grey technical labels.
- Sentence case.

**Originality.** Do not copy components, artwork or code from shadcn/ui, React Bits, Magic
UI, Aceternity UI, 21st.dev or similar. Fonts from Google Fonts or already in the repo.

**Routes.** Labs route files use the `.labs` extensions: `page.labs.tsx`,
`layout.labs.tsx`, `route.labs.ts`. A plain `page.tsx` is not a route and would break the
production exclusion. Static files go in `labs-static/` and are linked with
`labsFile("path")` from `@/labs/static-path`, never `/labs/...`.

**Shipped components** (`src/labs/ui/<slug>/`):
- Keep each component's API backward compatible.
- Bump `item.json` for any change: patch for fixes, minor for new props.
- Keep the MIT header.
- Run `node scripts/labs-registry.mjs`, then `node scripts/labs-measure.mjs`.
- Shipped files import only React, declared dependencies, siblings or `@/labs/lib/*`.

**Quality bar (F-15D).**
- An individually considered presentation for each resource, in a believable application
  context. Not a black frame with a sidebar; not a recoloured version of the old demo.
- Typography and spacing at the standard of Halvarre, Fenwright and the optical glass
  playground.
- A designed phone composition, with the resource in the first screen.
- Reduced motion has a designed still state.
- Keyboard access and visible focus everywhere.
- No horizontal overflow from 320 px.

**Checks before you report done.**
- `npm run typecheck` (not bare `tsc`).
- `npx eslint` on your paths.
- The registry and measurement checks if you touched shipped components.
- Axe (wcag2a/aa, wcag21aa, wcag22aa) on your routes at 1440 and 390 with no violations.
- No console errors in Chromium, Firefox and WebKit. Firefox and WebKit are at
  `PLAYWRIGHT_BROWSERS_PATH=/tmp/claude-0/s/331450893377/scratchpad/pw-extra` with the repo's
  own `node_modules/playwright`. Chromium is
  `require('playwright').chromium.launch({executablePath:'/opt/pw-browsers/chromium', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})`.
- Hide the Next dev badge in captures: `page.addStyleTag({content:'nextjs-portal{display:none!important}'})`.

**Dev server and captures.**
- The dev server is `http://localhost:3000`. Other lanes edit files at the same time, so a
  transient compile error elsewhere is not yours. Wait and retry.
- Put screenshots in `/tmp/claude-0/s/331450893377/scratchpad/r2-<lane>/`. Before-state
  captures of every resource are in `/tmp/claude-0/s/331450893377/scratchpad/final/`
  (screenshots and recordings by resource).

**Final report.**
- Files changed.
- Decisions.
- Checks and results.
- Screenshot paths.
- Gaps.
- Anything another lane must do.

## Lanes and ownership

All paths are under `src/app/preview/labs/` unless they begin with `src/`, `docs/`,
`scripts/` or `labs-static/`.

| Lane | Scope | Owns |
|---|---|---|
| L1 Home | The homepage as an original optical installation (F-15D §2); its composition and job (N2: not the gallery again) | `page.labs.tsx` (home), `_site/HomeHero.tsx`, `_site/HomeLazy.tsx`, `_site/HomePlayground.tsx`, `_site/home.module.css`, new `_site/home/**` |
| L2 Exhibition | Explore, collections, favourites, releases, division pages for UI, kits, sites and playgrounds, header, footer and site search. Covers F-15D §5 and §9 and findings N3, N4, N6 and N7. | `_site/discovery/**`, `explore/**`, `collections/**`, `releases/**`, `ui/page.labs.tsx`, `kits/page.labs.tsx`, `sites/page.labs.tsx`, `playgrounds/page.labs.tsx`, `_site/LabsHeader.tsx`, `_site/LabsChrome.tsx`, `_site/chrome.module.css`, `_site/division.module.css`, `_site/index.module.css`, `_site/ResourceIndex.tsx`, `_site/discover.ts`, `_site/favorites.ts`, `_site/labs.css`, `_site/fonts.ts`, `scripts/labs-previews.mjs`, `labs-static/previews/**`, `src/content/labs/collections.ts` |
| L3 Page framework | Experience and Developer modes (F-15D §3), mobile-first component pages (§8), N8, documentation clarity | `_site/ComponentPage.tsx`, `_site/component-page.module.css`, `_site/stage/**`, `_site/url-state.ts` |
| L4 Intelligence | Agent run log, approval gate (N5), citation answer, trace waterfall: Experience compositions, a refreshed Developer demo, and light themes through tokens | `ui/{agent-run-log,approval-gate,citation-answer,trace-waterfall}/**`, `src/labs/ui/{same four}/**` |
| L5 Interaction | Command palette, mega-menu, wipe comparator (with the wipe comparator's subjects and default split from the first review's S4) | `ui/{command-palette,mega-menu,wipe-comparator}/**`, `src/labs/ui/{same three}/**` |
| L6 Optical | Width-axis headline, optical glass, caustic field, and the optical glass playground (material realism, cinematic motion) | `ui/{width-axis-headline,optical-glass,caustic-field}/**`, `src/labs/ui/{same three}/**`, `playgrounds/optical-glass/**`, `src/labs/playgrounds/optical-glass/**`, `src/labs/lib/**` |
| L7 Composer | The Composer workspace (F-15D §6), N9, and beta readiness (F-16D §4) | `playgrounds/composer/**`, `src/labs/composer/**`, `src/labs/playgrounds/composer/**`, `docs/labs/17-COMPOSER.md` |
| L8 Tools | The tools directory, the OKLCH palette tool, the easing editor and the share-ready head tool, as professional creative software (F-15D §7) | `tools/**`, `_site/tool-bench/**`, `_site/hex-draft.ts`, `src/labs/tools/**` |
| L9 Brand | Fenwright and Halvarre launches, campaigns, dimensional product imagery and material applications (F-15D §1), and the Fenwright site | `kits/**`, `src/labs/kits/**`, `sites/**`, `src/labs/sites/**`, `labs-static/kits/**`, `labs-static/sites/**` |
| D1 Infrastructure | Site-wide request, CPU and database investigation, patches and the cost model (F-16D §1) | `docs/labs/16-INFRASTRUCTURE.md`, `docs/labs/06-OPERATING-COSTS.md` §7, new `docs/labs/infra/**` |
| D2 Licensing and names | Licensing architecture, the third-party inventory, the counsel brief and fictional name research (F-16D §7 and §8) | new `docs/labs/18-LICENSING.md`, `docs/labs/19-THIRD-PARTY.md`, `docs/labs/COUNSEL-BRIEF.md`, `docs/labs/20-FICTIONAL-NAMES.md` |
| D3 Strategy | Commercial architecture, organic discovery and the Phase II integration plan (F-16D §9, §10, §11) | new `docs/labs/21-COMMERCIAL.md`, `docs/labs/22-ORGANIC-DISCOVERY.md`, `docs/labs/23-PHASE-II-INTEGRATION.md` |

**Cross-lane contracts.**
- **Experience mode.** `ComponentPage` (L3) takes `experience?: ReactNode` and
  `limitations?: ReactNode` beside `demo`. L4, L5 and L6 build `ui/<slug>/Experience.tsx`
  and pass it, plus a short limitations list, from their `page.labs.tsx`. L3 decides how
  the modes are shown, switched (in the URL as `mode=experience|developer`, default
  experience) and laid out on phones. Experience components size themselves to their
  container, run with no external state, and accept `still?: boolean` for reduced motion
  and posters.
- **Shared components.** The homepage (L1) and the gallery (L2) use the shipped
  components read-only. L6 keeps the OpticalGlass and CausticField APIs backward compatible.
- **Hand-off URL keys stay stable:**
  - kits: Fenwright `p`, `i`, `a`, `c`; Halvarre `ink`, `paper`, `accent`, `board`;
    both `import`;
  - width-axis headline: `ease`;
  - the demo keys listed in `reviews/README.md` and the R1 report: optical glass `plate`,
    `tint`, `n`, `thick`, `bezel`, `disp`; caustic field `light`, `ink`, `scale`, `speed`,
    `focus`, `disp`, `seed`; wipe comparator `o`, `start`; approval gate `mode`, `undo`,
    `destructive`.
