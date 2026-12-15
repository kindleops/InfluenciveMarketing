# 29 · The standard public resource page (proposed)

Status: **proposal for founder review**, written 15 Dec 2026 for the founder's commercial
directive (item 07, organic acquisition). It applies only after the founder approves
publication of a resource. Nothing is built, moved to `/labs`, submitted or posted by this
document. **Pricing: proposed privately to the founder; not approved**, so no page below
shows a price.

It builds on [doc 22](22-ORGANIC-DISCOVERY.md) and does not repeat it. Doc 22 already
settles metadata fields (§3), the crawlable explanation every page carries (§4), canonical
URLs (§5), the sitemap (§6), structured data types (§7), social images (§8), exclusion of
unfinished work (§9), internal linking (§10) and the ban on mass-generated pages (§14). This
document adds what doc 22 leaves open: the **order and anatomy** of a page, how each kind of
resource fills it, the **download and upgrade paths**, a **performance budget per page**, the
**quality bar** a page must clear before it is published, and how all of that applies to each
Founding Collection resource today. Section 11 records the SEO foundation built for F-18D §9
on 15 Dec 2026. Free and premium offers by type are in
[doc 27](27-FREE-AND-PREMIUM.md); recurring models in [doc 28](28-RECURRING-REVENUE.md);
access tiers, accounts and registration gates in [doc 25](25-COMMERCIAL-ECOSYSTEM.md) and
[doc 26](26-ACCOUNTS-AND-EMAIL.md).

## 1. The principle

The page is the resource's best explanation of itself. Someone arriving from a search, an
assistant or a link should be able to use the free resource within the first screen, and
understand it fully by the end of the page, without signing in, giving an email address or
closing anything. Under the founder's decision E13 (`DECISIONS.md`), previews,
demonstrations, documentation and explanations are always public; a verified email is asked
for only at the moment of a packaged download, a complete report or a save (doc 26 §2), and
the page is complete without it. Organic discovery is earned by utility, originality, performance and plain
facts. **Unique, useful content does not ensure rankings**, and this plan makes no ranking
or traffic forecast; it measures (doc 22 §15) and adjusts.

## 2. Page anatomy

Sections in order. The first three must be in the first screen at 1440 and at 390 wide. That
is already the rule the dossier checks ("the resource fills the first screen", doc 24 §2).

| # | Section | Content | Free or premium page |
|---|---|---|---|
| 1 | **Identity strip** | Title; the one-sentence definition (doc 22 §4); status label ("Experimental" where it applies); version; licence in one phrase; measured size where it applies; last changed (a real date); the fictional marker for kits and sites | Both |
| 2 | **The resource, live** | The interactive demo, the tool itself, the playground, the kit's identity or the site's live preview. Poster first; the engine loads after first paint or on interaction (doc 05 §6) | Both. A premium page's live demo is the real thing a buyer receives (doc 21 §3.3) |
| 3 | **Primary free action** | The one thing a visitor came to do: copy the install command, download, export, open the share link. Beside it, the licence in plain words and, for archives, size and SHA-256. Where the action is a registered-tier download, the button says so ("free, needs a verified email", doc 26 §2.3) | Free page. A premium page shows its free relative here, if one exists, before any purchase path |
| 4 | **Original visuals** | The Experience mode application or campaign, stills and short recordings captured from the resource itself (doc 13 §1). No stock imagery, no AI imagery presented as real (doc 07 §2) | Both |
| 5 | **How it works** | The technique in plain words, with sources for published methods (doc 18 §2.5) | Both |
| 6 | **Implementation** | Install and use, the props or options table, a minimal example, and a **real implementation example**: the Experience application's own source, not a toy | Both |
| 7 | **Accessibility, performance, browsers, limitations** | Keyboard map, screen-reader behaviour, the designed reduced-motion state; measured bytes, GPU and idle cost; tested and untested environments; the limitations list | Both. Mandatory on premium pages, before purchase (doc 21 §3.2) |
| 8 | **Tutorial** | One per resource (D9), reviewed by a person | Free page; a premium page links to its documentation set |
| 9 | **Related resources** | At most four links, each a real relation from doc 22 §10, each to a published page, each with one line saying why it is related | Both |
| 10 | **Premium, where it exists** | Only when a premium relative exists: a short section "What the premium version adds", a factual comparison and one link to its page (section 5) | Free page, conditionally |
| 11 | **Service line** | One sentence naming the matching published, verified service (doc 04 §8) | Both |
| 12 | **Changes** | Version history and a link to the release note that introduced the resource | Both |

The current component page already has most of this: Experience and Developer modes, an
overview with the install command, a limitations list and the tabs Install, Tutorial, API,
Accessibility, Performance and Source (doc 24 §2). Its tabs map onto sections 5 to 8; tab
content must stay in the server HTML (doc 22 §4) so that it is indexable whichever tab is
open.

## 3. How each kind of resource fills the anatomy

| Kind | Section 2: the resource, live | Section 3: primary free action | Section 6: implementation | Kind-specific rule |
|---|---|---|---|---|
| Component | Developer stage with controls; Experience mode as a real product application | Registry install command; `.tsx` download | Props, minimal example, the Experience source | Measured size from CI, never declared (doc 05 §6) |
| Tool | The tool, result first | Export (CSS, tokens, PNG, HTML); share link | What the export contains and how to paste it in | Exports carry their licence line (MIT-0 for easing snippets, doc 18 §9; other exports' licence still to be set, proposed MIT-0) |
| Playground | Full-bleed experience, poster first | Export and share link | The matching component, if any | A limitations list is required, as on tools |
| Brand kit (fictional) | The identity itself, in the first screen | Copyable tokens (public); complete kit package with checksum (verified email) | Using the tokens; importing a palette | Fictional marker in the first screen and the description |
| Example website (fictional) | Live preview of the site | Source readable on the page (public); packaged app with checksum (verified email) | Running and adapting it; its README | Inner routes follow doc 22 §5's founder decision |
| Document or playbook (later) | A readable preview of every page of the document | Editable files in each format (verified email) | Filling it in, with the worked fictional example | `DigitalDocument` structured data (doc 22 §7) |
| Premium item (later) | The real item, live | Its free relative, where one exists; then the purchase path | Full documentation, public | Section 5 rules |

## 4. Metadata and structured data: what this document adds

Doc 22 §3 and §7 apply unchanged. Additions for the commercial era:

- **Premium and registered-tier pages are fully public.** Everything on the page is visible
  to every visitor; only the packaged files or premium source are delivered after
  registration or purchase. There is therefore nothing to mark as paywalled, a crawler is
  never shown anything a visitor cannot see, and gated files are never linked as crawlable
  URLs (doc 26 §2.3).
- **No `Offer` until a price is approved and published.** Doc 22 §7 rules out `Product` with
  offers while nothing is sold. When something is sold, an `Offer` may be added only with
  the price, currency and availability visible on the same page, and never an
  `aggregateRating` or `review` unless real, collected and shown.
- **`isAccessibleForFree`** stays `true` on every free resource and is omitted, not set to a
  misleading value, on premium pages.
- **Licence URLs** point to the right text per part (doc 18 §12): MIT, MIT-0, CC BY 4.0, or the
  kit, template or commercial licence once counsel has drafted it.
- **Descriptions state what the visitor gets free.** For example: "Free, MIT-licensed source
  for …", never "Get … (Pro)".

## 5. Download and upgrade paths

The free path comes first and never depends on the upgrade path.

**Free path rules:**

1. The primary free action (section 2, row 3) is one click or one copy, in the first screen.
2. No account, email, form, wait, captcha or interstitial stands between a visitor and the
   public part of a resource: page, demo, documentation, source on the page, registry
   install, browser exports (E13; doc 26 §2.2). For registered-tier items, the verified-email
   request opens inline from the download or save action, never as a pop-up, and states that
   registration does not subscribe anyone to promotional email (doc 26 §2.3 and §7).
3. The licence is stated beside the button in plain words, with a link to the full text.
4. Archives show their size and SHA-256 next to the link; the downloaded files include the
   licence and a README (doc 07 §1).
5. Exports never carry a mandatory credit inside code or tokens (doc 04 §6).

**Upgrade path rules (only where a premium relative exists):**

1. One labelled section after the documentation (section 2, row 10). No modals, banners,
   overlays, toasts or interruptions; nothing appears because the visitor copied, exported or
   scrolled.
2. A factual comparison: what the free resource does (stated as complete), and what the
   premium item adds (scope, files, licence breadth, update period, support). Never phrased
   as what the free version "lacks".
3. One link to the premium item's own page. No pricing on the free page.
4. **On the premium page:** before any purchase step, show the licence scope in plain words,
   the update period and what happens after it, renewal terms if any, the refund policy, and
   the support policy (doc 21 §5 G6; doc 28 §1). An account is created at checkout, not
   before (doc 26).
5. After purchase: a download from the buyer's library first; once a private registry exists
   (doc 31 CE24 recommends it later), installation through the buyer's token with the same CLI
   command shape as the free registry (doc 21 §3.2).

**Service path:** the one service line (section 2, row 11) is the only commercial line on a
free page that has no premium relative, as today.

## 6. Performance budget per page

Doc 05 §6 sets JavaScript budgets by surface. This adds the page-level targets a resource
page must meet before it is published, measured on a production-equivalent build.

| Measure | Target | Notes |
|---|---|---|
| Largest Contentful Paint | Under 2 s in lab conditions (doc 05 §6), and within Google's "good" threshold of 2.5 s in the field, for at least three in every four page views | Field data only once published; [web.dev Web Vitals](https://web.dev/articles/vitals) (seen 15 Dec 2026) |
| Interaction to Next Paint | Within the "good" threshold of 200 ms for at least three in every four page views | Demos with GPU work must still answer input promptly |
| Cumulative Layout Shift | 0 in the lab (doc 05 §6); within 0.1 in the field | Posters reserve the demo's space |
| JavaScript, first load | Doc 05 §6 by surface (150 KB index, 200 KB plus the component's budget, 255 KB tool or playground before the engine) | Measured, printed on the page for components |
| Fonts | Only the families the resource demonstrates, plus the Labs chrome; preloaded only where above the fold | Fonts were the largest part (605 KB) of the measured 1.3 MB first view (doc 06 §7.2); the colophon issue in doc 24 item 25 shows pages now load seven families |
| Images | Posters as WebP (as `labs-static/previews` already are), sized per breakpoint; no autoplaying video above the fold without a poster | Recordings only once approved for publication (doc 13 §1) |
| GPU | Poster first; render loop paused off screen and when the tab is hidden; reduced motion shows the designed still | As the caustic field and playground already do (doc 24) |
| Worker cost | The page is prerendered and served within doc 06 §7's per-view figures | No per-request social images (doc 22 §8) |

## 7. Quality bar to publish a page

A resource page is published only when every line holds. Each line has a source of
evidence; "claimed in a commit" is not evidence.

| # | Check | Evidence |
|---|---|---|
| Q1 | The resource passed verification: clean-app install where it applies, three engines, desktop, phone and reduced motion | Doc 15 run recorded in `verification/latest.json` |
| Q2 | Accessibility checks clean at desktop and phone, including the Experience mode | Axe report stored with the release |
| Q3 | Every number on the page is measured and labelled; no counts unless measured (D6) | Measurement files in `src/content/labs/` |
| Q4 | The limitations list exists and matches the dossier's known limitations | Doc 24 entry |
| Q5 | The tutorial and "how it works" were read and corrected by a person | Review note in the release |
| Q6 | Visuals are original and captured from the resource | Capture script output (doc 13 §1) |
| Q7 | The licence is settled, or the page says plainly that terms are proposed and the founder has approved publishing on that basis | Doc 18; founder approval |
| Q8 | Structured data validates and matches visible content; the description is unique | Doc 22 §7; `e2e/seo.spec.ts` near-duplicate gate |
| Q9 | Related links and the service line point only to published pages and verified services | Catalogue check in CI (doc 23 §5) |
| Q10 | The page meets section 6 on a production-equivalent build | Measurement stored with the release |
| Q11 | The page passes the usefulness test: someone could use the resource from this page alone, and the page explains something not already said better elsewhere on the site | Reviewer's note |
| Q12 | Founder approval of the resource and of the page | Release manifest (HANDOFF §10.3) |

## 8. Applied to the Founding Collection

What each existing resource page has, what it lacks against sections 2 to 7, and its paths.
"Gaps" come from doc 24 and doc 22 §2. Common to every Labs page today: metadata sets only a
title (switch to `pageMetadata()`, doc 22 §2); no structured data is emitted yet; nothing is
released, so related links to unreleased pages must be hidden until both ends are public.
"Premium relative" names a *possible* later item from doc 27, not a plan to build one.

| Resource | Present today | Gaps against the standard | Related (max four) | Free action | Premium relative (possible, later) | Service line |
|---|---|---|---|---|---|---|
| U12 Mega-menu | Experience, Developer, six tabs, limitations | Common gaps only | Command palette | Registry install | Composed navigation sections in a premium collection (doc 27 row 3) | Front-end development |
| U16 Approval gate | As above | The demo's use of `mode` collides with the page's mode parameter (HANDOFF §4) | Agent run log, citation answer | Registry install | Agent reference implementation (doc 27 row 9) | AI agent development |
| U17 Wipe comparator | As above | Touch scroll can move the divider (doc 24 item 3) | Optical glass | Registry install | None proposed | Front-end development |
| U2 Optical glass | As above | Real-GPU evidence (Q1) | Optical glass playground, caustic field | Registry install | Material system (doc 27 row 5), after real-GPU testing | Interactive experiences, once published |
| U22 Agent run log | As above | Common gaps only | Approval gate, citation answer, trace waterfall | Registry install | Agent reference implementation | AI agent development |
| U24 Citation answer | As above | Common gaps only | Agent run log | Registry install | Agent reference implementation | Custom AI and LLM apps |
| U27 Trace waterfall | As above | Common gaps only | Agent run log | Registry install | A virtualised trace explorer as new work (doc 27 row 2) | Back-end and APIs |
| U3 Caustic field | As above | Real-GPU evidence (Q1) | Optical glass, optical glass playground | Registry install | Material system | Interactive experiences, once published |
| U35 Command palette | As above | Experience stylesheet contrast 3.22:1 at 390 (doc 24 summary; Q2) | Mega-menu | Registry install | None proposed | Front-end development |
| U7 Width-axis headline | As above | Common gaps only | Easing editor | Registry install | Premium motion library (doc 27 row 4) | Interactive experiences, once published |
| T1 OKLCH palette | Tool, export panel, "how it works", limitations | Redesign unreviewed and three-engine checks not on record (doc 24 §3); performance not measured (Q10); exports state no licence yet (doc 18 sets none for palette exports; proposed MIT-0) | Fenholm kit, Halvarre kit (palette import) | Export and share link | Server-backed saved palettes only if ever justified (doc 28 §3.4) | Branding |
| T3 Easing and spring editor | As T1 | As T1 | Width-axis headline | Export and share link | None proposed | Front-end development |
| T8 Share-ready head | As T1 | As T1 | None needed beyond the service line | Export (HTML, metadata object, PNG) | None proposed | SEO |
| P1 Optical glass playground | Playground, exports, in-page notes | No limitations list (doc 24 item 14); performance not measured; real-GPU evidence | Optical glass, caustic field | PNG export, share link, matching component | Material system | Interactive experiences, once published |
| P2 Composer | Experimental beta with doc 17 | Independent review not on record (doc 24 summary); "Experimental" must lead the identity strip and description; listed beyond Playgrounds before review | The four parts it composes | Export of a React file, share link | Composer Pro, only if the founder reverses doc 17's ruling (doc 27 §5, doc 28 §3.3) | Front-end development |
| K3 Fenholm kit | Guidelines, campaign, tokens, ZIP with checksum | At 390 the identity is not in the first screen (doc 24 item 16); asset terms proposed (Q7); no limitations list | Fenholm website, OKLCH palette | Tokens (public); kit ZIP (verified email) | Mark-free brand system template (doc 27 row 6) | Branding |
| K5 Halvarre kit | Identity book, campaign, printable guidelines | No static ZIP in `labs-static/kits/`; fonts not in the download (doc 24 item 17); asset terms proposed | OKLCH palette | Tokens (public); kit package, to be made static with a checksum (verified email) | Mark-free brand system template | Branding |
| W1 Fenholm website | Live preview, source ZIP with checksum, README | Licence paragraph names the item title, not "Fenholm" (doc 18 §8); inner-route indexing decision pending (doc 22 §5) | Fenholm kit, mega-menu | Source on the page (public); packaged site ZIP (verified email) | Production template (doc 27 row 7) | Web design |

The architecture practice was renamed Fenholm on 15 Dec (E4; doc 20 section 6); the rows
follow the resources, whatever their final name. The gates in the "Free action" column are
doc 26 §2.2's proposal under E13 and are not built.

**Supporting experiences** (homepage, Explore, Collections, Favourites, Releases, search,
navigation; doc 24 items 19 to 25) are hubs, not resource pages. They follow doc 22 §6 (hubs
listed only with content) and carry no free action or upgrade path of their own.

## 9. No mass-generated pages

Doc 22 §14's list stands. A commercial catalogue adds new temptations, all ruled out:

- a page per premium tier, licence scope, seat count or bundle;
- "free alternative to [competitor]" or "[competitor] vs Labs" pages;
- audience or industry landing pages that repeat one resource ("for agencies", "for SaaS");
- pages for components or variants that exist only as a parameter of another resource;
  variants are documented on their parent page;
- glossary or "what is …" pages with no resource behind them;
- drafts written with automated help and published without a person checking each fact
  against the resource (doc 22 §14 already forbids unreviewed generated text).

The count of public Labs pages grows only with published resources, curated collections,
release notes, reviewed write-ups and, later, real premium items, each clearing section 7.
A resource that has nothing new to say beyond its parent page does not get a page.

## 10. Open founder decisions

1. Approve the page anatomy (section 2) and the quality bar (section 7) as the publication
   standard.
2. Approve the upgrade-path rules (section 5), in particular no price on free pages.
3. The decisions doc 22 §16 already lists (inner routes of example websites; where write-ups
   live).

## 11. SEO foundation and preview performance (F-18D §9, built 15 Dec 2026)

Sections 1 to 10 are the plan. This section records what was built for F-18D §9 on the Labs
branch, in Labs files only. Nothing is released, moved to `/labs`, submitted or added to the
production sitemap: every Labs page is still a local preview, excluded from production builds
(doc 22 §9).

### 11.1 What exists

| Piece | File | What it does |
|---|---|---|
| Search copy | `src/content/labs/seo.ts` | One title and one description per page, written for a person reading a search result, and the one service each resource demonstrates (section 8's "Service line" column) |
| SEO helper | `src/app/preview/labs/_site/seo.ts` | The page table (43 pages), metadata, breadcrumbs, structured data, internal links and the sitemap proposal, from the catalogue, the collections, the search copy, the Fenholm route table and the site's services register |
| Fenholm pages | `src/app/preview/labs/_site/seo-fenholm.ts` | The page table plus the example website's eight inner routes, from the site's route table. Separate because that table imports the site's page components: when the helper imported it, every Labs page loaded the Fenholm site's client code (found by the A/B measurement in section 11.8, fixed before it was committed) |
| Page parts | `src/app/preview/labs/_site/LabsSeo.tsx` | `LabsJsonLd` (one script per node) and `ResourceLinks` (where a resource belongs) |
| Manifest | `src/app/preview/labs/seo.json/route.labs.ts` | The page table and both sitemap lists as JSON, behind the same two gates as the files route; with `?mode=release`, the same helper built for the public base (section 11.2) |
| Git dates | `src/content/labs/lastmod.generated.json` | The last commit touching each page's sources; written by `node scripts/labs-seo.mjs --lastmod` |
| Checks | `scripts/labs-seo.mjs` | `--check` (content quality, crawl and release mode), `--release`, `--images`, `--lcp`, `--lastmod`; section 11.6 |

Every Labs page now takes its metadata from `labsMetadata(path)`, with its path relative to
the Labs base (`"/"`, `"/ui/optical-glass"`); the two shared page frames
(`ComponentPage`, the tools bench) emit the structured data and links for their pages, and the
other pages place `LabsJsonLd` and, for resources, `ResourceLinks` themselves.

### 11.2 Metadata

- **One route-base constant for search.** `LABS_ROUTE_BASE` in `src/labs/static-path.ts` is
  where routes are today (`/preview/labs`); `LABS_PUBLIC_BASE` in `_site/seo.ts` is where they
  go (`/labs`). Pages call the helper with paths relative to the Labs base, and the search copy
  (`src/content/labs/seo.ts`) and the git dates (`lastmod.generated.json`) are keyed the same
  way. Everything the helper produces is computed from the route base: route paths, canonical
  and `og:url` (always on the public base), breadcrumbs, structured data, related, collection
  and index links, the sitemap, the social image URLs (`labsFileAt()`, the same function
  `labsFile()` uses) and the repository paths that date each page. `createLabsSeo()` builds
  the helper for any base; the manifest route builds it a second time for `/labs` in the same
  process, and `--check` confirms that every page resolves there and that no URL in its
  metadata, structured data, links or sitemap names `/preview` (section 11.6).
- **What the constant does not move.** Other Labs code and data name routes directly, as they
  did before this work: the catalogue's `href`s (from each `item.json` and
  `scripts/labs-registry.mjs`), the collections' item links, the Fenholm site's own
  `BASE_PATH` (kept so the site can be packaged standalone), and links written into page
  text and navigation. The route move (doc 23 P7) changes those with the routes. The helper
  never reads the base from them (it keys resources by kind and slug), and `--check` fails if
  any of them disagrees with `LABS_ROUTE_BASE`, so a half-done move is caught.
- **Titles** are the page's title plus " · Ascervon Labs", 60 characters at most as a search
  engine would read them. In the preview the browser tab adds " (local preview)", which the
  check strips. Descriptions are 70 to 160 characters, unique, and say "fictional" for every
  fictional brand.
- **Robots.** While routes are under `/preview`, every page sends `noindex, nofollow, nocache`
  (and the same for Googlebot): a preview deployment can leak nothing into an index. After the
  move, indexable pages carry no robots rule; the favourites page, the printable guidelines
  and the Fenholm site's inner routes send `noindex, follow`. This is a courtesy signal: the build exclusion stays the real
  protection (doc 22 §9).
- **Canonicals.** Each page's own public URL. The two printable guideline pages are print
  versions of their kits: after the move they send `noindex, follow` and keep their own
  canonical, so the two signals agree (a canonical to the kit beside `noindex` would send
  mixed ones); the kit page is the one to find, and it links to them. Query-parameter states
  (modes, shared configurations) share the bare page's canonical, as doc 22 §5 requires.
- **Open Graph and Twitter** come from the site's `pageMetadata()` (reused, not edited), with
  the resource's own poster as the image (1600 by 1000 WebP, from `labs-static/previews`) and
  the homepage poster for hubs. The 1200 by 630 social images doc 22 §8 plans do not exist yet.
  The poster URLs come from `labsFileAt(base, path)` with the helper's route base, so built
  for `/labs` they are `/labs/files/previews/...`; the release check fails on any social image
  outside the public base's files or the build's static files.

### 11.3 Structured data

| Page | Nodes | Notes |
|---|---|---|
| Every page | BreadcrumbList | Ascervon, Labs, the index, the page; built with the site's `breadcrumbLd()` |
| Component (10) | SoftwareSourceCode | TypeScript, React, the MIT licence URL, version, `dateModified` from git, `isAccessibleForFree`, the site's organisation as author and publisher. `codeRepository` is omitted until a public distribution repository exists (D5) |
| Tool (3), playground (2) | WebApplication | Category, "Any, in a web browser", WebGL for the playgrounds, MIT. The tools bench used to emit an `offers` node; it is gone, since nothing on the page is offered for sale |
| Brand kit (2) | CreativeWork | Genre "Brand identity system, fictional example"; no licence for the whole work, because the artwork terms are proposed (doc 18); a `hasPart` SoftwareSourceCode states the MIT tokens and CSS |
| Example website | CreativeWork | With a `hasPart` SoftwareSourceCode (TypeScript, Next.js, MIT) for its source. Not WebSite: the brand is fictional (doc 22 §7) |
| Labs home, Explore, Collections, each collection, the five division indexes, Releases | CollectionPage with ItemList | Through the site's `collectionLd()`, `isPartOf` the Ascervon WebSite node |
| Favourites, printable guidelines, the Fenholm site's inner pages | WebPage | |

No ratings, reviews, offers or prices anywhere; the check fails if a node carries
`aggregateRating`, `review`, `reviews`, `offers`, `price` or `priceSpecification` at any depth,
or a `/preview` URL anywhere inside it. **No HowTo:** no Labs page is a
set of task steps a reader follows (the tutorials explain a technique), and doc 22 §7 rules it
out. If a later page is a real procedure, its steps can be marked up then.

### 11.4 Internal linking

`ResourceLinks` ends every resource page with where it belongs, all from data:

- **Related resources:** from the catalogue (`related()` in `_site/discovery/catalog.ts`: a
  shared curated collection first, then family or category, then tags). Component pages keep
  their existing Related cards, which use the same catalogue plus the reasons in
  `_site/stage/relations.ts`, so the line is not repeated there.
- **Its collections:** every curated collection that includes it.
- **Its index:** the division page.
- **Its service:** the one service in section 8's table, looked up in the site's services
  register (`serviceBySlug()`), so the link is shown only while that service page is published.
  Pages that already end with their own service sentence (the three tools, the Halvarre kit)
  keep it. The component pages' generic link to `/services` became the specific service.

The lines sit inside each page's `main` element, in the page's own colours (the Halvarre kit
and both playgrounds included: their components no longer render `main` themselves, or take
the lines as a slot).

**Partial release.** Built for a public base, the helper lists and links only what a release
publishes: ItemLists on the indexes, collections and Explore name only released resources;
related links pick from released resources; a collection or index is linked, and listed on
the Labs home or the collections page, only once something in it is released. Under
`/preview` everything is shown. The release check (section 11.6) builds a partial release
(every other resource) and fails if a published page refers to one that is not.

The check confirms every resource page links to each of these, and that every service link
returns 200. **Orphans:** a crawl from the Labs home that follows the links in the server
HTML reaches all 43 pages, the deepest at 2 clicks (the header's menu lists every resource and
collection), and finds no Labs page missing from the table.

### 11.5 Sitemap proposal for Phase II

`labsSitemap()` in `_site/seo.ts` returns the Labs block for `src/app/sitemap.ts` (not edited
here):

- public `/labs` URLs only, never `/preview`;
- only what is released: a resource with a `released` date in the catalogue, and a hub or
  collection once something it lists is released. Today every `released` is null, so it
  returns nothing; `labsSitemap({ releasedOnly: false })` returns the 29 URLs a full release
  would add;
- never the favourites page, the printable guidelines or the Fenholm site's inner routes;
- never a hub marked `ready: false` in the search copy: the Brand kits, Example websites and
  Playgrounds indexes, until each has real text of its own (section 11.6);
- `lastModified`: the later of the release date and the last git commit touching the page's
  sources.

At release, Phase II adds one line to `src/app/sitemap.ts`:

```ts
import { labsSitemap } from "@/app/labs/_site/seo"; // the path after the route move

// ...after allEntries():
...labsSitemap(),
```

Conditions, in order: the route move sets `LABS_ROUTE_BASE` to `/labs` (with the catalogue,
collection and Fenholm paths that `--check` compares with it) and the release
manifest includes `_site/seo.ts` in the production build (doc 22 §9); the catalogue carries the
release dates; `node scripts/labs-seo.mjs --lastmod` runs as a release step; a test asserts that
every Labs sitemap URL returns 200 in a production-equivalent build and that none contains
`/preview` (doc 22 §6). `src/app/robots.ts` needs no change: `/labs` is allowed and `/preview`
stays disallowed. The Labs pages can join `e2e/seo.spec.ts` then, or the gate can stay in
`labs-seo.mjs --check` run against the release build (the manifest route is dev-only today).

### 11.6 Content quality check

Run against the Labs dev server (HANDOFF §1, which serves on port 3000, the script's
default; pass `--base` for another port). It reads the HTML a crawler receives:

```bash
node scripts/labs-seo.mjs --check                                 # content, crawl and release mode
node scripts/labs-seo.mjs --release                               # release mode only
node scripts/labs-seo.mjs --check --base http://127.0.0.1:3102    # a server on another port
```

It fails on: a title over 60 characters, repeated, or different from the table; a description
outside 70 to 160 characters or repeated; two descriptions that share 0.3 or more of their
three-word runs (near duplicates); a missing or `/preview` canonical, or one that is not the
page's own public URL; a URL that does not parse; `og:url` not equal to the canonical; no
`og:title`, `og:image`, `twitter:image` or `twitter:card`; a `/preview` page without
`noindex`; once the base is public, any head tag pointing into `/preview`; anything but exactly
one h1; JSON-LD that does not parse; no BreadcrumbList, or one whose last item is not the page;
a forbidden property at any depth; a resource page missing a related, collection, index or
service link; a service link that does not return 200; a page not reachable in three clicks; a
Labs page that is linked but not in the table; catalogue, collection or Fenholm paths that
disagree with `LABS_ROUTE_BASE`. An indexable page with fewer than 150 words of text in its
main element fails when its search copy says it is ready, and is a warning when it says
`ready: false`.

The page head is read with a small tag reader that accepts attributes in any order and any
quoting; it is not a full HTML parser, and the checks need nothing more from server HTML.

**Release mode.** The manifest route builds the helper again, in the dev server's process, for
the base `/labs`, three times: with the catalogue's release dates, with every resource
released, and with every other one released. For each, every page must resolve; no URL in its
metadata, structured data, links or the sitemap may name `/preview`; the canonical and
`og:url` must be the page's public URL; robots must be absent on indexable pages and
`noindex, follow` on the rest; social images must be under `/labs/files` or the build's static
files; and a published page may refer (ItemList, breadcrumb, related, collection or index link,
sitemap) only to published pages. Two rules were seen to fail when broken on purpose: with
the partial-release filter turned off (57 errors), and with the social images left on the
`/preview` file route (396 errors).

**Result on 15 Dec, after the review fixes** (before Labs Pro joined the table; section 11.10 has the current figures): passes. 43 pages: 32 indexable, 11 not
(favourites, two print versions, eight inner pages of the Fenholm site); 29 in the sitemap at
a full release. Closest pair of descriptions 0.15. Release mode: 43 of 43 pages resolve in
each of the three builds; 0, 43 and 33 pages published, with sitemaps of 0, 29 and 20 URLs.
**Thin, marked not ready:** the Brand kits index (104 words), Example websites index (58) and
Playgrounds index (80). They are mostly pictures; before release each needs a real paragraph
on what the division holds and how to choose (doc 22 §6, "hubs only when they have content").
Until then they stay out of the sitemap. Not written here: it is new copy, and these pages'
look was not to change.

### 11.7 Preview images

`node scripts/labs-seo.mjs --images` loads every page in Chromium at 1440 by 900 and 390 by
844. It fails when an image has no width and height, when the largest image in the first
screen (the likely LCP element) is lazy and not preloaded, or when an eager image sits more
than a screen below the first; it warns for other lazy images in the first screen and eager
ones just below it (Chromium fetches lazy images 1250 to 2500 px before they scroll in, so the
attribute matters little near the fold).

Every Labs image already had width and height. Found and changed:

| Page | Before | Change |
|---|---|---|
| UI index | The largest first-screen image (the optical glass poster, the LCP element at desktop width) was lazy, and not preloaded | The first poster of the first family is eager with `fetchpriority="high"`; the rest stay lazy |
| Example websites index | Tablet and phone captures in the first screen were lazy | The first site's three captures are eager, the desktop one at high priority |
| Each collection | The first reading-order plate, a screen below the banner, was eager | Lazy; the banner poster is the eager one, now at high priority |
| Collections, Explore | The lead poster was eager | Also `fetchpriority="high"` (the `priority` prop on `Poster` and `Plate`) |
| Favourites | The empty state's poster in the first screen was lazy | Eager |

After the changes the check passes with two warnings, both kept on purpose: on light-and-glass
the live preview that replaces the first plate's poster after load has no `loading` attribute;
and at desktop width the UI index's second poster (caustic field) is in the first screen but
lazy. Making it eager as well was tried: it did not help the desktop LCP, which is the first
poster, and it adds a download that competes with fonts and CSS on a slow phone connection.

### 11.8 LCP measurements

Method: `node scripts/labs-seo.mjs --lcp`. Chromium (Playwright 1.56.1, headless, software
rendering), cold cache on every run, LCP read from a `PerformanceObserver` 3 s after the load
event with no input. Desktop: 1440 by 900, no CPU slowdown, 40 ms latency, 10 Mbit/s. Phone:
390 by 844 at double density, CPU slowed by a factor of four, 150 ms latency, 1.6 Mbit/s down
and 750 kbit/s up (the Lighthouse mobile profile). Labs renders only under `next dev`, so this
is the development server: unminified code compiled on demand (each page is loaded once before
measuring, so compilation is not timed). The machine has 4 CPUs shared with other sessions'
servers, so the before and after builds were measured alternately: the `c46bc4e` tree and the
changed tree on the same port, two rounds of three runs each; the figure is the median of six.
Absolute numbers are pessimistic against a production build; the comparison is the point.

Median of six runs, in milliseconds, with the fastest and slowest run in brackets. LCP
element in the last column (the same before and after on every page).

| Page | Desktop before | Desktop after | Phone before | Phone after | LCP element |
|---|---|---|---|---|---|
| `/labs` (home) | 488 (340 to 668) | 370 (340 to 524) | 802 (728 to 9284) | 860 (744 to 7408) | The Light room poster |
| `/labs/explore` | 442 (356 to 748) | 408 (360 to 524) | 986 (964 to 1052) | 1086 (884 to 1336) | The caustic field poster |
| `/labs/ui` | 998 (892 to 1176) | **452 (416 to 516)** | 792 (712 to 900) | 728 (676 to 924) | Desktop: the optical glass poster; phone: the lede paragraph |
| `/labs/ui/optical-glass` | 956 (900 to 1372) | 852 (824 to 1388) | 3582 (3540 to 3676) | 3586 (1356 to 3660) | The Experience headline (desktop), its standfirst (phone) |
| `/labs/kits/fenholm` | 606 (512 to 824) | 574 (536 to 640) | 1166 (1092 to 1296) | 1160 (1120 to 1232) | The kit's lede paragraph |

Paths are shown as they will be; the measured routes were under `/preview/labs`.

Reading the numbers:

- **The UI index is the one clear change:** its LCP image was lazy, so the browser waited for
  layout before fetching it. Eager at high priority, the desktop median fell from 998 to
  452 ms, and every after run was faster than every before run. On the phone the LCP element
  is text, and the median moved within the spread of the runs.
- **The other pages did not change in a way these runs can show.** Their medians moved both
  ways by less than the spread between rounds on this shared machine (for example, Explore on
  the phone: 1040 and 972 before, 1264 and 892 after). The metadata, structured data and
  links add 3 to 8 KB of HTML per page; server response times measured the same before and
  after (100 to 300 ms on the dev server).
- **The two outliers on the home page phone runs** (9284 and 7408 ms, once each side) are the
  known software-WebGL stall: on a software renderer the Light room blocks the main thread
  for several seconds (doc 15 §6, HANDOFF §10 item 6). A real-GPU device check is on the
  founder checklist (doc 35).
- **The component page on the phone** (about 3.6 s) is the slowest measured. Its LCP element
  is the Experience text, painted after the throttled CPU runs the page's development-mode
  scripts; it did not move with these changes, and it should be measured again on a
  production-equivalent build before release (section 6's 2 s lab target).
- **A regression was caught and fixed before commit:** the first after round showed the home
  page slower on the phone in both rounds. The cause was the helper importing the Fenholm
  route table, which put the example website's client code on every Labs page; the inner
  routes now live in `seo-fenholm.ts` (section 11.1), and the figures above are from the fixed
  tree.

Raw runs are not committed; `node scripts/labs-seo.mjs --lcp --out <file>` reproduces them.

### 11.9 For Phase II and the founder

- **Phase II at release:** the sitemap line and its conditions (section 11.5); the route move
  (P7) changes `LABS_ROUTE_BASE` and, with it, the catalogue, collection and Fenholm paths
  (`--check` fails until they agree); regenerate `lastmod.generated.json`; decide whether the
  Labs gate joins `e2e/seo.spec.ts`. In a partial release, page bodies that list resources
  directly (the division indexes, Explore, the header menu, component Related cards, the Pro
  product pages' "built from" lists) need the
  same released-only filter the helper applies to structured data and links.
- **Founder decisions:** the Fenholm site's inner routes (`noindex, follow` today, as one of the
  two options in doc 22 §5 and §16 item 1); text for the three thin division pages, after
  which their `ready: false` is removed; whether `offers` and prices ever appear (only with an
  approved, visible price, section 4).
- **Still to make:** 1200 by 630 social images (doc 22 §8, owned by `labs-previews.mjs`); the
  public home of the poster files. Today the helper assumes they are served under the route
  base (`/labs/files/...` after the move); if they move elsewhere, `labsFileAt()` changes.

### 11.10 Labs Pro, checkout and the library

The storefront pages joined the page table when this work was moved onto the branch tip.
Storefront files changed only where their metadata is wired: `pro/page.labs.tsx`,
`pro/[slug]/page.labs.tsx`, `pro/checkout/page.labs.tsx` and `library/page.labs.tsx` now take
`labsMetadata()` and place `LabsJsonLd`; nothing else in them changed.

| Page | Search treatment | Structured data |
|---|---|---|
| Labs Pro index | Indexable once released; title and description in the search copy | CollectionPage with an ItemList of the five products (released ones only, in a partial release) |
| Each product (5) | Indexable once released; the title from the product data, the description from `LABS_PRO_COPY` | CreativeWork with `creativeWorkStatus` "In development", its genre and `isBasedOn` the free resources it is built from. Not Product: nothing is offered, so no offers, price, ratings or reviews until a price is approved and shown on the page |
| Checkout (order review) | `noindex, nofollow` at every stage, never in the sitemap or an ItemList: a transactional page | WebPage |
| Library | The same: it shows example data only | WebPage |

**Release gate.** A product counts as released when its catalogue status is `active` (on
sale); the Pro index once any product is. Every product is `preview` today, so the Pro pages
stay out of the sitemap, and after the route move they send `noindex, follow` until the
founder releases them. Release mode marks them released in its "all" and "some" builds,
and fails if checkout or the library ever appears in a sitemap or an ItemList, or sends
anything but `noindex, nofollow`.

**Links.** The Pro index must link to every product and each product back to the index (the
check enforces both). Free resource pages keep the storefront's "Also in Labs Pro" line;
`ResourceLinks` does not repeat it, and names no Pro page, so there is one link to each product
per page and no page without a way in. `PRO` in `_site/pro/data.ts` is checked against
`LABS_ROUTE_BASE` like the other route constants. In a partial release, the product pages'
own "built from" lists need the released-only filter too (section 11.9).

**Result on 15 Dec, on the branch tip:** `--check` passes. 51 pages: 38 indexable, 13 not
(favourites, two print versions, checkout, library, eight inner pages of the Fenholm site); 35
in the sitemap at a full release. Deepest page at 2 clicks; no orphans or unlisted pages;
closest pair of descriptions 0.15; the same three thin hubs, marked not ready. Release mode:
51 of 51 pages resolve in each build; 0, 51 and 39 published; sitemaps of 0, 35 and 24 URLs.
