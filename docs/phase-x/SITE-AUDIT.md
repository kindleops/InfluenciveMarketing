# Phase X: pre-launch site audit

Date: 2026-12-12. Scope: defects only. No compositions, palettes or copy tone
were changed. The Phase IX art direction stands as approved.

## Method

- **Final numbers came from a production build** (`npm run build` at
  31386c3 plus this audit's uncommitted CSS fixes). It was served with
  `next start` and these settings: `DATABASE_URL=file:.data/p10-audit.sqlite`,
  `ALLOW_DEV_SEED=1`, `PORTAL_DATA=fixtures`, `MFA_ENFORCEMENT=off` and
  `INSECURE_COOKIES=1`. The dev seed route works under `next start`. Fixes
  were developed against `next dev -p 3402`.
- **Browser pass.** Playwright Chromium ran at 1440×900 and at 390×844 (mobile,
  touch). For each route it:
  - recorded the HTTP status, console errors, page errors and failed
    same-origin requests;
  - checked for horizontal overflow, including a mobile layout viewport that
    zooms out to fit wide content;
  - checked that stylesheets loaded;
  - ran axe-core 4.11 on the **whole document**, with `target-size` enabled,
    and kept serious and critical results;
  - looked for images without `alt`, counted `h1`s and recorded heading-level
    skips;
  - scanned the rendered text for banned phrases;
  - checked mobile tap targets under 24 px, using the WCAG 2.5.8 spacing
    test;
  - looked for buttons and links left under a fixed bottom bar at the end of
    the page.

  Each page was scrolled top to bottom first, so in-view demos and reveals ran.
- **Mobile overlap pass.** At 390 px with reduced motion, it looked for text
  glyph boxes that overlap other text, after clipping to every clipping
  ancestor and skipping closed `<details>`. It also looked for link and button
  text clipped by its own box. Every hit was checked against a screenshot.
- **Link check.** It collected every internal `href` from the SSR HTML and
  from the rendered DOM, on public, workspace and portal pages. It requested
  each link once: public links anonymously, workspace links as the seeded
  founder, and portal links on the fixture portal.
- **Content.** It scanned SSR text for banned phrases, then triaged each hit
  by hand. It grepped `src` for future and stale dates.
- **Lint.** It ran `eslint .` (JSON) before and after. It linted the Phase IX
  baseline versions of changed files (`git show 450eaf5:<file> | eslint
  --stdin`) to find the warnings Phase IX introduced.

The audit scripts are in the session scratchpad (`audit.cjs`, `overlap.cjs`,
`htmlscan.mjs` and `privlinks.cjs`). They are not committed. They hard-code
local paths and would need a cleanup before they could live in `scripts/`.

**Regression check:** the e2e specs nearest the changed markup (`site`,
`stylesheets`, `seo`, `security`, `portal`, `demos` and `bundle-boundaries`)
were run against the final build: **137 passed**, 0 failed.

## Coverage

| Surface | Routes | Viewports | Page loads |
| --- | --- | --- | --- |
| Public sitemap | 218 (17 core, 10 hubs, 191 entries) | 1440, 390 | 436 |
| 404, gated and account routes | 11 (unknown URL, unknown slug, unknown `/p/` token, `/account`, `/workspace/<unknown>`, `/account/forgot`, `/account/reset/<bad>`, `/sign-in`, `/workspace/login`, `/portal/access`, `/portal/welcome`) | 1440, 390 | 22 |
| Workspace (signed in as founder) | 26 main screens, plus opportunity, company and contact detail screens for a fictional test record | 1440, 390 | 52 |
| Client portal (developer fixtures) | 21 screens | 1440, 390 | 42 |
| **Total** | **276** | | **552** |

| Links requested once each | Unique | Failing |
| --- | --- | --- |
| Public: SSR and rendered DOM | 250 | 0 |
| Workspace | 83 | 0 |
| Portal | 172 | 0 |

On the final build every public route returns 200, except the five
intentional 404 probes. Every page has exactly one `h1`. No image lacks `alt`.
No page overflows horizontally at either width. No public or private page logs
a console error or page error, apart from the 404 status line on the 404
probes.

## Findings

| # | Defect | Where | Severity | Fix |
| --- | --- | --- | --- | --- |
| 1 | An unknown slug under the public site (`/services/x`, `/industries/x`, `/answers/x` and others) rendered the **site header, main and footer twice**. The root `not-found.tsx` wraps itself in `SiteChrome`, and it rendered inside the `(site)` layout's `SiteChrome`. | `src/app/not-found.tsx` | High (every mistyped deep link) | The 404 body moved to `src/components/layout/NotFoundBody.tsx`. New `src/app/(site)/not-found.tsx` renders it without chrome. The root not-found keeps its own chrome for URLs outside `(site)`. |
| 2 | Unmatched URLs under `/workspace`, `/portal`, `/account` and `/p`, and `/account` itself, served the **prerendered** 404 together with the proxy's nonce-based CSP. All 14 scripts were blocked, so the page never hydrated and the mobile menu did nothing. | `src/app/not-found.tsx`, `src/proxy.ts` (unchanged) | Medium | The root not-found calls `await connection()`, so it renders per request and Next.js stamps the nonce. `/_not-found` is now `ƒ`, and the 404s show 0 CSP errors. |
| 3 | The code blocks in the service demos put `aria-label` on a `<pre>` with no role (axe `aria-prohibited-attr`, serious) | `src/components/demo/code.tsx` (custom AI, front-end and back-end pages) | Medium | `role="region"` when labelled |
| 4 | Scrollable regions had no focusable content (axe `scrollable-region-focusable`, serious) | `SearchAudit.tsx` (6 table scrollers and the tab panel), `AnswerEngine.tsx` (tab panel), `IntegrationLab.tsx` (2 table boxes), `DesignStudio.tsx` (side panel), workspace `Table` (`ui.tsx`) | Medium | `tabIndex={0}`. Scrollers that hold tables also get `role="region"` and a name. |
| 5 | Crowded map pins on `/locations` below 1150 px: New York and Philadelphia overlap, so the safe target is 0 px (axe `target-size`, serious) | `src/components/markets/MapOverlay.tsx` | Medium | Below 1150 px the pins come out of the tab order and the accessibility tree. They still work as a pointer shortcut. The market cards under the map carry the same links (WCAG 2.5.8 "equivalent" exception). |
| 6 | Three workspace screens were **wider than a phone**. The layout viewport zoomed out to 614, 825 and 1171 px, and with `body { overflow-x: clip }` the right side of the text was cut off. Cause: an implicit grid column sized to a wide table's min-content. | `/workspace/integrations` and `/workspace/intelligence` (`pages.module.css`, `intelligence.module.css`), `/workspace/readiness` (inline grid) | High (staff on phones) | `grid-template-columns: minmax(0, 1fr)` |
| 7 | `/portal/analytics` on a phone was 516 px wide. Absolutely positioned `sr-only` spans in table cells escaped the table's scroller because the scroller was not positioned. | `src/components/portal/analytics/analytics.module.css`. The same guard was added to the workspace `ui.module.css` table wrapper. | Medium | `position: relative` on `.tableWrap` |
| 8 | `<dl>` groups held `<span>` and `<small>` (axe `definition-list`, serious) | `/workspace/billing` "Commercial pipeline: not revenue" | Low | The tag moved into its `<dt>` and the note became a `<dd>`. CSS keeps the same look (`ops.module.css`). |
| 9 | The email-marketing hero timeline on phones: the "Goes quiet" label was flipped left onto "Leaves a cart" on the same row, and onto "Buys" on the row above | `service-email-marketing.module.css` (≤760 px) | Medium (illegible text in a hero) | The label stays right of its marker. Checked at 320, 360, 390, 430 and 700 px: no collisions and no overflow. |
| 10 | Long names in demo step rails were clipped mid-word on phones ("0007_service_requests.") | `src/components/demo/demo.module.css` (`.rail`) | Low | A `minmax(0, 1fr)` column, and `overflow-wrap: anywhere` on the sub-label |
| 11 | Banned wording in rendered prose: "forty percent", "sixty percent", "a percentage of ad spend" and "track record" (twice) | `content/library/guides.ts`, `content/library/research/paid-search-economics-high-ticket-services.ts`, `content/commercial/answers/paid.ts`, `answers/seo.ts`, `answers/industries.ts` | Low | Reworded to "two fifths", "three fifths", "a share of ad spend" and "reputation". Meaning is unchanged; the research piece already used "three tenths". |
| 12 | Phase IX lint warnings: hero state copied from `matchMedia` inside effects (see the lint section) | three AI heroes | Low | Moved to `useSyncExternalStore` via the new `src/lib/useMediaQuery.ts` |
| 13 | `Act` was a component defined inside `Detail`. It remounted on every render (lint `static-components`, ×5). | `src/components/industry/worlds/HomeServicesWorld.tsx` | Low | Hoisted to module level |

### Checked and left as is

- **"guarantee"** appears 23 times, always as a refusal ("Do you guarantee
  rankings? No."). That is allowed.
- **"%"** in the public pages appears only in labelled simulations and
  interface specimens, never in prose. Examples: demo dashboards marked
  "simulation · example data", the type specimen's "+14%" letter-spacing, and
  `/capabilities` console modules, which are `aria-hidden` and documented in
  source as illustrative indexed values. The portal fixtures show percentages
  in a private dashboard marked "Demo data: developer fixtures".
- **Dates.** Future dates appear only as fictional deal close dates and
  invoice due dates inside demos and email-template samples, and they are
  consistent with today (2026-12-12). Content `updated` dates run up to
  2026-12-11. `/privacy` and `/terms` say "updated September 2026", which is
  the real date of their text: it was last edited 2026-09-29, and the Phase III
  commit touched only the contact link.
- **Mobile overlap hits** were judged intentional: the tight display leading on
  `/about`, the overlapping device mock-ups in the front-end hero and the fanned
  phones in the social hero. The other "under a fixed element" hits were items
  sliding under the sticky top bar, or content inside a closed `<details>`.
- **Heading skips** (h2→h4 and h2→h5) occur only inside interactive demos (on 9
  service pages), where `h4`/`h5` label panels. axe rates `heading-order` as
  moderate.

## Not fixed (reported)

| Issue | Where | Why not fixed |
| --- | --- | --- |
| **The privacy policy predates the platform.** It covers only the inquiry form and "limited technical information". It does not mention text sent to an AI provider by Project Architect and the consultant (the `ai_runs` ledger), sign-in and session cookies, client-portal data, file uploads or e-signature and payment processors. | `src/app/(site)/privacy/page.tsx` | Legal text needs the owner or counsel. It is not a defect a builder should write. **Recommend updating before launch.** |
| The weekly bar chart on `/services/marketing-analytics` at 390 px has 12 adjacent column buttons, each 21 px wide (axe `target-size`). | `InsightWorkspace.tsx` / `analytics.module.css` | The same figures are one tap away in the chart's table view, which is an equivalent control. Widening the columns would change the composition. |
| Staff opportunity detail: the company, contact and email links are 16–17 px tall and stacked tightly (axe `target-size`). The opportunities table header links and some 13 px checkboxes in settings and catalog are also small. | `src/app/workspace/(app)/opportunities/[id]` and `/workspace/settings` | Staff-only, dense data views. Fixing them means changing the row rhythm, which belongs to a workspace design pass. |
| Two new lint warnings from parallel work (`no-unused-expressions`) | `tests/domain/billing-schedule.cjs`, `tests/domain/signpro.cjs` | Owned by the agents working on billing and agreements |
| `/account` on its own is a 404 (only `/account/forgot` and `/account/reset/*` exist). | n/a | Nothing links to it, so it is intentional. It now renders a working 404 (finding 2). |

## Lint triage

`npm run lint` reports 0 errors, as it did before.

- **Before this audit:** 224 warnings.
- **After:** 218 warnings. My fixes removed 8. Parallel work added 2 test
  files, which accounts for the other +2.

**The 3 warnings Phase IX introduced.** All three are
`react-hooks/set-state-in-effect`, and all three copied `matchMedia` results
into state inside a mount effect:

1. `src/components/heroes/routes/service-ai-agent-development.tsx`: `reduced`
   and `wide`, plus `setI(WAIT)` under reduced motion.
2. `src/components/heroes/routes/service-ai-automation.tsx`: `reduced`, plus
   `setPlaying(false)` and `setA(LAST)`.
3. `src/components/heroes/routes/service-custom-ai-development.tsx`: `reduced`,
   plus `setP(0)`.

The fix reads the media queries with `useSyncExternalStore`, using
`useReducedMotion()` and the new `useMediaQuery(query, serverValue)`. The
starting step is now derived instead of set: `picked ?? (reduced ? WAIT : 0)`.
Behaviour was verified in the browser with and without reduced motion:

- the agent run starts at 01/13, or holds at the approval gate (11/13);
- the inbox acts advance, or hold on the last act;
- the retrieval bench sweeps from 0 after the server renders the finished
  bench, and stays finished under reduced motion.

The heroes now also follow a preference change while the page is open.

**The other react-hooks warnings were triaged.** Only one group was a real
defect:

- **static-components ×5** (`HomeServicesWorld.tsx`): this was a defect, and it
  is fixed (finding 13).

The remaining groups are intentional and correct, and were left alone:

- **refs ×111**: about 109 are false positives. In the six industry "worlds"
  and `portal/ui/Menu.tsx`, the compiler treats the whole `useSimulation()`
  result as a ref because `sim.ref` is a callback ref. `demo/sim.ts:57` writes
  the "latest state" ref during render. It is read only inside the rAF clock,
  so it is harmless.
- **set-state-in-effect ×32**: reading browser-only state after mount
  (`localStorage`, `sessionStorage`, URL, `navigator.platform`,
  `document.fullscreenEnabled`, `matchMedia` in `sim.ts`, `Chat.tsx`,
  `IntelligenceEngine.tsx` and `FlowTheater.tsx`) is needed so hydration
  matches. `LocalTime` sets the clock after mount on purpose to avoid a
  hydration mismatch. Other cases reset derived UI state when an input changes:
  the palette's active row on query change, closing the menu or sheet on
  navigation, and step pairs or tabs following the simulation index. None
  leaves stale state.
- **purity ×20**: `Date.now()` in **server** components (portal and workspace
  pages, `AccountOverview`, `EventList` and project sections). There is no
  hydration, so there is no mismatch. `AiArchitect` uses
  `useRef(Date.now())` as a time-on-form bot trap and never renders it.
- **immutability ×5**: running counters inside a synchronous `map` during
  render (`code.tsx`, `AnswerEngine` `Typed`, `FlowTheater` times,
  `portal/shell/Palette` group headers and `Typography` offsets). These are
  compiler false positives.
- **Non-hooks warnings** (unused vars ×9, unused expressions ×36, unused
  disable directives ×4, anonymous default export ×1) are dead code or
  short-circuit statements, not defects. Several sit in files reserved for
  other agents (`server/agreements.ts`, `server/proposals.ts`,
  `server/consultant/engine.ts`, `server/ai/architect.ts` and `scripts/db.mjs`).

## Not checked

- Real browsers other than Chromium, real devices, Safari's dynamic toolbar and
  safe-area insets. Mobile was emulated: Chromium at 390×844 with touch.
- Live `/p/<token>` proposal pages, project, proposal and agreement detail
  screens, and invite links. These need the full lifecycle (`e2e/lifecycle.spec.ts`)
  to create them. Only an unknown token was audited.
- Screen-reader output and keyboard walkthroughs beyond what axe checks.
- Real-data portal sessions. The portal was audited on developer fixtures only.
- Performance. Nothing obvious turned up: the largest client chunks are React,
  Next.js and motion, and no client bundle contained the content registry.
  Performance was not re-measured.
