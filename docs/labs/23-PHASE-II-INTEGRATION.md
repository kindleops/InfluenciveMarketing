# 23 · Phase II integration plan

Status: **plan for the Phase II owner and the founder** (F-16D §11), written 14 Dec 2026 by
lane D3. No shared navigation, footer, homepage, token, layout or configuration file was
changed. Every change below is made later by the Phase II owner (or with their agreement),
after the founder's decisions in section 13.

Companion diagrams for the founder review: [`integration/integration-plan.html`](integration/integration-plan.html)
(open the file in a browser; inline SVG, no scripts).

## 1. Constraints this plan works within

From the Phase II owner (relayed by the lead, 14 Dec 2026):

1. **No new top-level navigation item.** The Stage 3 navigation
   (`src/components/stage3/nav/data.ts`) has Capabilities, Solutions, Industries, Work,
   Research and Company, plus Intelligence, Sign in and Start a project. Labs is placed
   under Research or Work, and that choice is presented to the founder as a decision on D4.
2. **Shared tokens** come from `src/components/stage3/tokens.css`: `--s3-accent` (#2f5bff),
   `--s3-sans` (Archivo), `--s3-mono` (IBM Plex Mono), `--s3-ease-out`, `--s3-ease-move`,
   with graphite and obsidian as the surface tokens. Labs shares these where it belongs to
   Ascervon and keeps Labs-only tokens for its own identity.
3. **The homepage under review** is `/preview/home` (`src/components/stage3/home2`). Three
   hero alternatives await a founder choice, so **no Labs slot in the hero**. Below the
   fold, section positions are provisional.
4. **Service architecture** is `docs/phase-ii/SERVICE-ARCHITECTURE.md` on the Phase II
   branch `claude/exciting-planck-3g6req` (read at `d5ea8ed`): BUILD, AUTOMATE and GROW,
   Ascervon Creative as a practice label, 13 industry candidates. Its §10 sets the
   boundaries between Labs and services.
5. **Merge timing:** nothing is scheduled; it is gated on founder decisions. **Phase II
   merges first, then Labs.**

> **Note (15 Dec 2026):** the Phase II work now continues on `claude/festive-cerf-uiau60`,
> based on `claude/exciting-planck-3g6req` at `d1214a1`; its commerce plan,
> `docs/phase-ii/COMMERCE-ECOSYSTEM.md`, is there (doc 25 §13). This is pending confirmation
> from the Phase II owner. References to `claude/exciting-planck-3g6req` in this folder are
> left as written.

From the lanes rules: Labs does not edit `src/components/stage3/`, `src/app/(site)/**`,
`src/app/layout.tsx`, `src/app/not-found.tsx`, `src/proxy.ts`, `next.config.ts`,
`package.json`, `wrangler.jsonc` or `open-next.config.ts`.

### A tension the founder must resolve

D4 (13 Dec 2026) gives Labs "prominent public navigation placement, a Labs mega-menu and a
dedicated footer section", and rejected "utility link only". Doc 08 §2 read that as a
primary navigation item. The Phase II owner now asks for no new top-level item. Both
positions are reasonable. This plan recommends a placement that keeps most of D4's intent
inside the Phase II structure (section 4) and asks the founder to confirm or amend D4.

## 2. What exists today (read only)

| Surface | Live site | Phase II, under review | Labs preview |
|---|---|---|---|
| Header and navigation | `SiteHeader` from `src/config/navigation.ts`: Services, Solutions, Industries, Work, Research, Answers, About, with a Services flyout | `Stage3Nav`: six mega-menu sections with a statement, groups and a preview pane; utilities Intelligence, Sign in, Start a project. Used by `/preview/*`, including `home2`. | `LabsHeader` with its own mega-menu (the shipped `mega-menu` component, fed by `buildSections`), its own ⌘K palette and its own skip link |
| Footer | `SiteFooter`, columns from `footerNav` (Services, Industries, Resources, Company) | `Stage3Footer`: columns derived from `NAV` (Build, Automate, Grow, then one column per other section), folded on phones | `LabsChrome` footer listing the six divisions |
| Homepage | `src/app/(site)/page.tsx` | `home2/HomeView.tsx`: Hero (A, B or C), Runs, Pillars, Teams, Automation, Integrations, Flows, Engineering, Product, Production, Cadence, Answers, FAQ, Ways in (a fixed set of three) | Labs home at `/preview/labs` |
| Services | `/services/[slug]`, with `PillLinks` "Related work" and a `RelatedRail` | Service architecture proposal; flagships for back-end, AI agents, SEO | Each resource ends with one service line (doc 04 §8) |
| Work | `/work`: own products, internal builds, concepts, each labelled | Work panel: own products and demonstrations | — |
| Research and insights | `/research`, `/insights`, `/answers`, `/guides`, `/playbooks` | Research panel: Research, Insights, Reference | Tutorials on each resource page; release notes |
| Search | `CommandPalette` in `SiteChrome`: ⌘K, fetches `/search-index.json` on first open, shows each row's kind | No search trigger in `Stage3Nav` on `d5ea8ed` (checked) | Labs palette in `LabsHeader`, bound to ⌘K unless a page has its own (`data-own-palette`) |
| Tokens | `globals.css` | `.s3-root` in `tokens.css` | `.labs-root` in `_site/labs.css`, nested inside `.s3-root` in the preview |

Two observations matter for integration:

- **Two ⌘K systems.** The site palette and the Labs palette both bind ⌘K. On one page they
  would conflict (section 8).
- **Duplicate chrome.** Labs has its own skip link, header and footer. Inside the site frame
  there must be one skip link, one `<main>`, one footer (section 6).

## 3. Identity: distinct, clearly Ascervon

Labs is a room in the Ascervon building, not a second building. It uses the corporate
foundations unchanged and adds only what makes it a workshop: its division accents, its
denser technical typography and the resources' own art direction. The Stage 3 token file
already sets the precedent: "Product worlds own their own palettes; they do not inherit the
corporate accent." Labs resources work the same way.

### 3.1 Shared tokens (Labs aliases them, never redefines them)

| Shared token | Value today | Labs use |
|---|---|---|
| `--s3-accent`, `--s3-accent-deep`, `--s3-accent-glint` | #2f5bff, #1a33b8, #8fa8ff | Primary actions, the Labs bar's active state, focus. `--l-accent` and `--l-accent-glint` become aliases (today they repeat the values, so a one-line accent change would miss Labs). |
| `--s3-black-chrome`, `--s3-obsidian`, `--s3-graphite` | #07080a, #0d0e11, #17191d | Labs surfaces. `--l-field` (#0b0c0e) and `--l-panel` (#15171b) are close to obsidian and graphite; align them or record why they differ. |
| `--s3-paper`, `--s3-ink`, `--s3-white-arch`, `--s3-titanium`, `--s3-platinum` | as in `tokens.css` | Light surfaces (Brand Studio, Templates, light themes from lane L4) |
| `--s3-vermilion`, `--s3-signal`, `--s3-amber` | reserved system states | Only with the same meaning (alarm, health, awaiting a person). Never decoration. |
| `--s3-sans`, `--s3-grotesk`, `--s3-serif`, `--s3-mono` | Archivo, Schibsted Grotesk, Newsreader, IBM Plex Mono | All Labs type. Labs loads the same font files through its own `next/font/local` calls (`_site/fonts.ts`, variables `--l-*`); inside the site it should use the shared loaders (`src/components/stage3/fonts.ts`) so each face is declared once. Whether the duplicate declarations cause a second download is **to verify**. |
| `--s3-ease-out`, `--s3-ease-move`, `--s3-ease-travel`, `--s3-ease-in`, `--s3-micro`, `--s3-ui`, `--s3-reveal` | Stage 3 motion scale | Labs chrome motion. `--l-ease` is the same curve as `--s3-ease-out` and becomes an alias. |
| `--s3-gutter` | clamp(16px, 4vw, 56px) | Same value as `--l-gutter`; alias it. |
| Focus ring | 2px accent glint, 3px offset | Identical in both; keep one rule. |

### 3.2 Labs-only tokens

| Token | Purpose | Check before release |
|---|---|---|
| `--l-ui`, `--l-tools`, `--l-brand`, `--l-templates`, `--l-play`, `--l-academy` | Division accents (doc 03 §3, D8), used on the Labs bar indicator and division covers only | **Possible collision with reserved states:** `--l-tools` (#6fcf9f) is a green near `--s3-signal`; `--l-brand` (#ef7a5c) sits near `--s3-vermilion`; `--l-templates` (#e2bd57) sits near `--s3-amber`. Shown beside system states, they could read as health, alarm or waiting. Either keep division accents away from any status display, or shift their hue. For the identity owner. |
| `--l-spectral` | The UI division's dispersion ramp, edges and focus only | Not used as a fill |
| `--l-ink`, `--l-ink-2`, `--l-ink-3`, `--l-line`, `--l-line-2` | Labs text and rule ramps on dark fields | Contrast-tested (axe on every route) |
| `--l-max` | 1440px content width | Stage 3 uses 1520px. Pick one, or keep Labs narrower on purpose for reading. |

Resources (components, kits, example websites, playgrounds) keep their own palettes and
never inherit a division accent.

### 3.3 How it reads

- The site header and footer are the Phase II ones, unchanged.
- Below the header, the **Labs bar** (doc 08 §3) carries "Ascervon Labs" set in type (never
  a drawn logo), the divisions, and search. It is the only Labs-specific chrome.
- Everything below the bar is the resource's own presentation (F-15D §3).

## 4. Main navigation (decision on D4)

### Option R: a Labs group in the Research panel (recommended)

The Research panel's statement is "Reports, positions and straight answers, written by the
people doing the work." Labs is the same register: free, public, made by the people doing
the work, with its method shown. A Labs group sits beside Research, Insights and Reference:

```
Research ▾
 ┌──────────────────────────────────────────────────────────────────────────┐
 │ Research                Research        Insights        Reference   Labs │
 │ Reports, positions…     Reports         Positions       Answers     UI components
 │ All research →                                          Guides      Tools
 │                                                         Playbooks   Brand Studio
 │                                                                     Playgrounds
 │                                                                     Release notes
 └──────────────────────────────────────────────────────────────────────────┘
```

- **Group:** title "Labs", `href: "/labs"`, a one-sentence `lead` (for example "Free
  components, tools and fictional brand kits, with their source."), five links. Links are
  added only for divisions that have released resources.
- **Preview pane:** today the Research panel uses the text preview. A Labs preview (a
  static capture of the latest release, as `Work` shows product captures) would need a
  preview kind in `NavClient.tsx`; the Phase II owner decides. The text preview works
  without it.
- **Phone:** the Labs group appears inside the Research accordion in the navigation sheet.
- **Current page:** `CURRENT_MAP` gains a `labs` entry pointing to the Research section, so
  the trigger shows as current on Labs pages.
- **The Labs mega-menu** from D4 becomes the Labs bar's own menu on `/labs` pages (it is
  the shipped `mega-menu` component; doc 08 §2). On the rest of the site the Labs group in
  the Research panel is the entry.

**What D4 keeps:** a visible entry in a primary panel on every page, a dedicated mega-menu
inside Labs, and a footer section (section 9). **What it loses:** a top-level word in the
bar.

### Option W: a Labs group in the Work panel

Work's statement is "Our own products, built and owned by us. Statuses as verified." Its
groups are own products and demonstrations. Labs could sit under Demonstrations.

Not recommended: fictional brand kits beside own products blur the line SERVICE-ARCHITECTURE
§10 draws ("brand kits are not experience"), and Work's promise is verified product status,
which free resources do not have.

### Option T: a top-level "Labs" item (D4 as first read)

Listed for completeness. The Phase II owner has declined it. Only the founder can choose it,
and it would mean a change to the Stage 3 nav's section model and footer.

**Decision needed (N1):** R, W or T; and whether D4 is amended to match.

## 5. Service pages

One quiet link per page, only where a released Labs resource genuinely demonstrates the
service, using the page's existing related-links pattern (`PillLinks` or `RelatedRail` on
`/services/[slug]`), never a new block. The reverse link (resource to service) is the one
line each resource already carries (doc 04 §8).

| Service page | Labs resource | Condition |
|---|---|---|
| Front-end development | Ascervon UI (command palette, mega-menu) | Released |
| Back-end & APIs | Trace waterfall | Released |
| AI agent development | Agent run log, approval gate | Released |
| Custom AI & LLM apps | Citation answer | Released |
| Branding | Brand Studio (fictional kits, labelled as such) | Released, and names cleared (lane D2) |
| Web design | Fenholm example website | Released |
| SEO | Share-ready head tool | Released |
| Interactive digital experiences (proposed Creative capability) | Optical glass playground | Only once that service is published and verified |

Rules (from SERVICE-ARCHITECTURE §10): a fictional kit is never evidence of experience; a
template is not white-label work; Labs links only to published, verified services. The
mapping lives in the Labs catalogue and is checked in CI, as `e2e/catalog-consistency.spec.ts`
checks the Architect's links.

Flagship pages (back-end, AI agents, SEO, hospitality) are the Phase II owner's
compositions. A Labs link there is optional and is their call.

## 6. Labs inside the site frame

```
┌───────────────────────────────────────────────────────────────┐
│ Site header (Stage3Nav, unchanged)                            │
├───────────────────────────────────────────────────────────────┤
│ Labs bar: Ascervon Labs · UI · Brand Studio · Tools · · Search │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│   Resource presentation (Experience or Developer mode)        │
│                                                               │
├───────────────────────────────────────────────────────────────┤
│ Site footer (Stage3Footer) with its Labs column               │
└───────────────────────────────────────────────────────────────┘
```

- **Route group.** Public Labs pages live in their own route group (for example
  `src/app/(labs)/labs/**`) with a layout that renders the Phase II header and footer, the
  Labs bar and the shared token scope. A separate group avoids pulling the live
  `SiteChrome` extras (smooth scroll, grain overlay, chapter indicator, consultant host)
  into full-bleed playgrounds where they may interfere with pointer and WebGL input. Whether
  any of them should appear on Labs pages is the Phase II owner's call; **to verify** on the
  optical glass playground and Composer.
- **One skip link, one `main`.** The Labs header's own skip link and the Labs footer are
  removed inside the site frame; the Labs footer's division list moves to the site footer's
  Labs column.
- **Modes.** Experience and Developer modes stay a URL parameter on one page
  (`mode=experience|developer`, lane L3), so navigation and search point to one URL.
- **Full screen.** Playgrounds that go full screen use the browser's full-screen mode; the
  site header's hide-on-scroll behaviour is otherwise unchanged.
- **Prefetching.** Labs bar and mega-menu links follow the site-wide intent prefetch policy
  D1 proposes (doc 16 §6 step 5), not viewport prefetch.

## 7. Research and insights

- **Tutorials** stay on each resource page (D9); they are not Insights articles.
- **Technical write-ups** (one per release at most; doc 22 §11) live in Labs. The Research
  hub may show a single "From Labs" link row to them, without adding them to the research
  registry, so its quality gates and numbering stay as they are.
- **Release notes** stay in Labs (`/labs/releases`, RSS). They are not news posts.
- Whether a write-up is also listed in Insights is the founder's and Phase II owner's
  choice (N5). The default here is no.

## 8. Search and command palette

**One palette, one ⌘K listener.**

- The **site palette** (`src/components/search/CommandPalette.tsx`) stays the only global
  search. Its static index (`/search-index.json`) gains a row per **released** Labs
  resource, with kind "Labs" and the division in the summary. The palette already shows
  each row's kind, so no new UI is needed.
- On `/labs` pages, Labs rows rank first (a small boost by path prefix), which keeps doc 08
  §3's "Labs first, then the rest of the site".
- The **Labs bar's search button** opens the site palette (the existing `openSearch()`
  export) instead of mounting its own.
- The shipped **command palette component** stays a Labs resource. On its own page the demo
  owns ⌘K while focused (the existing `data-own-palette` convention), and nowhere else.
- `Stage3Nav` has no search trigger on `d5ea8ed`. Where search is reached from in the new
  header is the Phase II owner's decision; Labs only adds rows to the index.

Rejected: a Labs palette that takes over ⌘K inside `/labs`. Two search systems with the same
shortcut is exactly the conflict F-16D §11 asks us to avoid.

## 9. Homepage, Work and footer

### Homepage

No hero slot. One **provisional** below-the-fold band, for the Phase II owner to place or
decline:

```
… Engineering ("Can you build the software?")
┌───────────────────────────────────────────────────────────────┐
│ [static capture of one Labs resource]   Made in the open.     │
│                                         One sentence.         │
│                                         Ascervon Labs →       │
└───────────────────────────────────────────────────────────────┘
Product ("What does it become?") …
```

- **Position:** after Engineering, because Labs is public evidence of the same front-end
  craft. Alternative: just before Cadence. The Ways in set of three stays as it is.
- **Weight:** a static image and a link. No Labs WebGL, no live component and no extra
  client JavaScript on the homepage.
- **Copy:** one plain sentence, written with the Phase II owner; no counts.

### Work

Labs is not portfolio. Fictional kits and example websites never appear in Work. An own
product links to a Labs component only if it really uses it, and only once that is verified.
The Work hub may end with one line pointing to Labs; optional.

### Footer

`Stage3Footer` derives its columns from `NAV`. With option R the Labs links would appear
inside the Research column automatically. D4 asks for a **dedicated footer section**, so
the proposal is a separate "Labs" column: Labs, UI components, Tools, Brand Studio,
Playgrounds, Release notes, RSS feed. That needs a small change in the footer's column
logic (Phase II owner). Footer links prefetch on intent, per D1, so the extra column does
not add Worker requests on view (doc 16 F4).

## 10. Merge and integration sequence

### Prerequisites

| # | Prerequisite | Owner | State on 14 Dec 2026 |
|---|---|---|---|
| P1 | Founder approves the first release list, resource by resource, after visual review (F-16D: individual assets remain subject to review) | Founder | Open |
| P2 | Founder decides N1 (navigation) and the other decisions in section 13 | Founder | Open |
| P3 | Licences approved for publication (counsel), fictional names checked | Lane D2, counsel, founder | In progress |
| P4 | Phase II merges to the main branch first | Phase II owner | Not scheduled |
| P5 | **D1's infrastructure patches** applied and measured by the Phase II owner: static public tree (the `not-found.tsx` `connection()` fix with private catch-alls), the `dynamic = "error"` guard, `dynamicParams = false` on SSG families, intent prefetching in the chrome (doc 16 §6) | Lane D1 prepares, Phase II owner applies | Prepared, not applied; re-checked on Phase II `d1214a1` on 15 Dec (section 10.1) |
| P6 | **Per-resource asset exclusion.** Today `LABS_BUILD=on` includes every Labs route. Before any partial release it is replaced, or wrapped, by an approved-release manifest and a prebuild step that stages only approved route folders and approved files from `labs-static/`. `labsFile()` changes to the public path in one place. Verified by the doc 15 grep for every unapproved name and by direct requests. | Lane D1 patch, Phase II owner for `next.config.ts` | Proposed |
| P7 | **Path helper.** About 220 lines containing `/preview/labs` across 53 files under `src/` and `scripts/` (counted 14 Dec 2026, while other lanes were editing), the catalogue `href`s generated in `scripts/labs-registry.mjs`, and the Fenholm `BASE_PATH` are replaced by one helper, with no change in behaviour. Then the route move changes one constant. | Labs lead | Not started |
| P8 | Token aliasing (section 3) and shared font loaders | Labs lead, with the Phase II owner | Not started |
| P9 | Founder decides whether the public repository is made private (doc 15) | Founder | Open |

### Sequence

| Step | What | Owner | Gate |
|---|---|---|---|
| 1 | On the Labs branch: path helper (P7), token aliases (P8), remove duplicate chrome behind a flag so the preview still works | Labs lead | Typecheck, lint, axe, browsers |
| 2 | Phase II merges to main | Phase II owner | Founder decisions on Phase II |
| 3 | Main merged into the Labs branch (a merge, never a rebase: no history rewrite; see §10.1); any conflict in a shared file is resolved by the Phase II owner, not by Labs | Labs lead, Phase II owner | Clean build without Labs (production build contains no Labs code) |
| 4 | D1's infrastructure patches applied and measured (P5) | Phase II owner | Before-and-after request counts |
| 5 | Founder approves the release list (P1) and licences (P3) | Founder | Written approval |
| 6 | Route move: approved resources into the public route group at `/labs`, staged by the release manifest (P6); approved files to their public home | Labs lead, D1 patch | Production-equivalent build: only approved names present; unapproved paths 404; Worker requests per view measured |
| 7 | One reviewed change by the Phase II owner: Research nav group, footer column, search index rows, sitemap block, `llms.txt` section, service-page links | Phase II owner | Links only to released resources; e2e consistency checks |
| 8 | Non-production staging check (noindex by default): Chromium, Firefox, WebKit, axe at 1440 and 390, reduced motion, request counts | Labs lead, independent reviewers | Recorded results |
| 9 | Founder authorises deployment | Founder | — |
| 10 | After deployment, each distribution step in doc 13, each with its own authorisation | Founder | — |

### 10.1 Trial merge (15 Dec 2026)

A trial merge of Labs into Phase II, in a throwaway detached worktree: Phase II
`claude/exciting-planck-3g6req` at `d1214a1`, then
`git merge --no-commit origin/claude/ascervon-labs` (Labs at `614660b`). Nothing was
committed or pushed.

**Result: no conflicts.** Git completed the merge automatically. Since the merge base
`a3002fd`, Phase II changed 232 files and Labs 496, and **no file was changed on both
sides**.

| Check on the merged tree | Result |
|---|---|
| `npm run typecheck` (the Labs script: `LABS_BUILD=on next typegen && tsc --noEmit`) | Pass, with infrastructure patches 01 to 09 applied |
| `npm run cf:build` without `LABS_BUILD` or `STAGE3_PREVIEW` | Pass; no Labs route and no Stage 3 preview route in the build (with patch 08) |
| Labs strings in `.open-next` | None |
| Labs paths under local workerd | 161 of 161 return 404 |

Full numbers: [`infra/README.md`, "Re-checked against Phase II d1214a1"](infra/README.md#re-checked-against-phase-ii-d1214a1-15-dec-2026).

**Shared files the merge brings in from Labs.** Only three files outside Labs' own folders
differ from the merge base on the Labs side, and Phase II has not touched any of them since
`a3002fd`, so they arrive as the Labs versions. These are the shared-file part of the merge
for the Phase II owner to review:

| File | Labs change | Why |
|---|---|---|
| `next.config.ts` | `pageExtensions` adds `labs.tsx`, `labs.ts` only in `next dev` or with `LABS_BUILD=on`; `typescript.tsconfigPath` switches to `tsconfig.build.json` otherwise | Production builds contain no Labs code (doc 15 §5) |
| `package.json` | `typecheck` becomes `LABS_BUILD=on next typegen && tsc --noEmit` | Route types include Labs when type-checking the whole tree |
| `tsconfig.build.json` | New; the build's type-check leaves out the dev server's route types | Same reason |

**Resolution plan if conflicts appear before the real merge.** The trial is clean today,
but both branches keep moving:

1. `next.config.ts`: keep both sides' intent. If Phase II edits `pageExtensions`,
   combine it with the Labs condition in one array, as the refreshed patch 08 does
   (`labs.tsx`, `labs.ts`, then `preview.tsx`, then the defaults). If Phase II edits
   `images`, keep patch 09's `unoptimized: true` unless an Images binding is added.
2. `package.json`: keep the Labs `typecheck` script; take Phase II's side for every other
   line (dependencies, other scripts). The lockfiles are identical on both branches today;
   if Phase II changes dependencies, regenerate the lockfile on the merge with `npm install`
   rather than merging it by hand.
3. `src/components/stage3/`: Labs never edits it, so a conflict there can only come from
   patch 07 being applied on one side. Re-run `git apply --check` for 07 at merge time;
   if Phase II changed the navigation or footer, regenerate 07 on their tree.
4. `src/app/preview/`: if Phase II adds preview pages before applying 08, rename each to
   `page.preview.tsx` in the same change (08 was refreshed once already for
   `/preview/home/concept/[v]`).
5. Step 3 of the sequence above is a **merge**, not a rebase: a rebase would rewrite the
   Labs branch's published history, which the standing rules forbid. When there are no
   conflicts, merging main into Labs gives the same tree as this trial, which merged Labs
   into Phase II.

## 11. Route move and redirect policy

| Case | Policy | Why |
|---|---|---|
| `/preview/labs/**` | **No redirect.** These paths stay 404 in production, as today. | They were never public. A redirect would advertise them and add a route to the build. |
| `/labs/**` canonical paths | Permanent from first publication | Links, bookmarks and search depend on them |
| A renamed resource | 308 to the new path, kept indefinitely, recorded in one Labs redirect table that the Phase II owner wires into `next.config.ts` once | One table, reviewed with each release |
| A removed resource with a replacement | 308 to the replacement | Real continuity |
| A removed resource with no replacement | 404 (or 410 if the host supports it), and a line in the release notes | Redirecting to the Labs home would be a soft 404 |
| Fictional brand renames (lane D2) | Made **before** first publication | No redirect should ever carry an old fictional name |
| Registry JSON `/labs/r/<slug>.json` | Never moved. A renamed component keeps a JSON at the old path that depends on the new item, with a deprecation note in `meta` | Users' `components.json` and scripts use these URLs; an HTML redirect would break the CLI |
| URL hand-off keys (kits `p`, `i`, `a`, `c`; `ink`, `paper`, `accent`, `board`; `import`; `ease`; the demo keys) | Stable. A renamed key keeps a decoder for the old one | Shared links must keep opening the same state |
| Other domains or subdomains | None (doc 08 §1) | One path, one site |

## 12. What this plan does not do

- It changes no shared file. Every change in sections 4 to 9 is the Phase II owner's.
- It adds no top-level navigation item, no hero slot and no new search system.
- It does not move Labs routes, change `LABS_BUILD`, or publish any asset.
- It does not place Labs inside Stage 3 components or spread the Stage 3 look into Labs.

## 13. Founder decisions

| # | Decision | Recommendation |
|---|---|---|
| N1 | Navigation placement: Research group (R), Work group (W) or top-level (T); and whether D4 is amended | R, with D4 amended to "a Labs group in a primary panel, a Labs mega-menu inside Labs, and a dedicated footer column" |
| N2 | A dedicated Labs footer column, or Labs links inside the Research column | Dedicated column (keeps D4) |
| N3 | A homepage band below the fold, and where | After Engineering, static, if the Phase II owner agrees |
| N4 | Service-page links to released resources | Yes, one per matching page |
| N5 | Labs write-ups also listed in Insights | No; a single "From Labs" row on Research |
| N6 | Labs-only token values: division accents near reserved states; 1440 or 1520 max width | For the identity owner |
| N7 | The first release list and its date | After P1 to P6 |
| N8 | Public repository visibility | Founder's call (doc 15) |
