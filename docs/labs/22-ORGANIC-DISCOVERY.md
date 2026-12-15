# 22 · Organic discovery

Status: **plan for founder review** (F-16D §10), written 14 Dec 2026 by lane D3. It applies
only **after the founder approves publication** of a collection. Nothing here is built,
submitted or posted. It extends doc 04 (acquisition) and doc 13 (distribution) with the
concrete search, structured data and linking rules, checked against the site's current SEO
code (read only).

**Update, 15 Dec 2026 (F-18D §9):** the foundation for these rules is now built in Labs files
(metadata, canonicals, structured data, internal links, a sitemap proposal and a check
script); what was built, the choices made and the measurements are in
[doc 29 §11](29-RESOURCE-PAGES.md#11-seo-foundation-and-preview-performance-f-18d-9-built-15-dec-2026).

## 1. The principle

Labs earns discovery by publishing pages that answer real questions about real, working
resources, and by being worth citing. One resource has one page. Nothing is generated to
fill an index. Nothing unfinished or private is ever reachable by a crawler, because it is
not in the build (section 9), not because a robots rule asks politely.

## 2. What the site already has (read only)

| Piece | File | What Labs can reuse |
|---|---|---|
| Page metadata helper | `src/seo/site.ts` `pageMetadata()` | Canonical, Open Graph and Twitter card from one call. Labs pages today set only a `title` (for example `ui/optical-glass/page.labs.tsx`), so every public Labs page should switch to this helper. |
| JSON-LD helpers | `src/seo/jsonld.ts` | `breadcrumbLd`, `collectionLd` (CollectionPage plus ItemList), `articleLd`, `faqLd`, the `organization` node. Labs adds `softwareSourceCodeLd`, `webApplicationLd` and `creativeWorkLd` beside them. |
| Sitemap | `src/app/sitemap.ts` | Core pages, hubs, then `allEntries()` from the SEO registry. Empty hubs stay out until they have content. Labs adds one block (section 6). |
| Robots | `src/app/robots.ts` | Production disallows `/api/`, `/portal`, `/workspace`, `/p/`, `/account/`, `/sign-in`, `/preview`; non-production disallows everything. Described in the file as "a courtesy to crawlers, not access control". |
| Site search index | `src/app/search-index.json/route.ts` | Static JSON of `{t, k, p, s}` rows; the command palette fetches it on first open. Labs adds rows with kind "Labs" (doc 23 §8). |
| llms.txt | `src/app/llms.txt/route.ts` | A Markdown map of the site, built at build time. Labs adds a section (doc 05 §3.3). |
| Non-production noindex | `next.config.ts` | Every non-production deployment sends `X-Robots-Tag: noindex, nofollow, noarchive`. |
| Quality gates | `e2e/seo.spec.ts` | Unique primary queries, a near-duplicate gate and content honesty rules. Labs content should be added to it. |

## 3. Resource metadata

Every value comes from the catalogue (`src/content/labs/catalog.generated.json`) and the
item manifests, so pages, registry, sitemap and structured data cannot disagree.

| Field | Source | Rule |
|---|---|---|
| Title | `title` plus division | "Optical glass · Ascervon UI". The site template appends the brand. No keywords stuffed into titles. |
| Description | `description` | One plain sentence saying what it is and what it does. Unique per page; the e2e near-duplicate gate checks it. |
| Canonical | `href` once moved to `/labs` | Always the bare resource path (section 5). |
| Open Graph | `pageMetadata()` | `og:type` website, a per-resource image (section 8). |
| `dateModified` | Release date and version history | Only real dates. No "updated" date bumped without a change. |
| Version, licence, size | Manifest `version`, `license`, measured gzip bytes | Shown on the page and repeated in structured data. Measured, never estimated. |
| Status label | `status` | "Experimental" for anything the founder releases as a beta (for example Composer, F-16D §4). |
| Fictional marker | `fictional` | Kits and example websites carry "Fictional brand · example by Ascervon Labs" in visible text and in the description. |

## 4. Search-friendly documentation and indexable explanations

A Labs page is worth indexing because of what it explains. Each resource page renders on
the server, so its text is in the HTML whether the visitor is in Experience or Developer
mode (the mode is a URL parameter on the same page; doc 23 §6).

Each page carries, as text a crawler can read:

1. **A one-sentence definition** at the top.
2. **How it works**: the technique in plain words (for example how the optical glass
   degrades from WebGL refraction to SVG displacement to a plain backdrop, doc 01 §4).
3. **Install and use**: the registry command, the props table, a minimal example.
4. **Accessibility**: keyboard map, screen-reader behaviour, the designed reduced-motion
   still state.
5. **Performance**: measured size, dependencies, GPU use, idle cost.
6. **Browser support and limitations**: tested environments and the untested ones, stated
   plainly (F-16D §6 dossier).
7. **Licence**: in plain words, with a link to the full text.
8. **Tutorial**: one per resource (D9).

**Markdown twins.** `/labs/ui/<slug>.md` (doc 05 §3.2) serves the same documentation as
plain text for coding agents. To avoid a second indexable copy, each twin is served with a
`Link: <https://ascervon.com/labs/ui/<slug>>; rel="canonical"` response header from its own
route handler, and it is left out of the sitemap.

**AEO and GEO.** Answer engines quote pages that state facts plainly. The structure above
is already that: a definition first, then labelled specifics. No FAQ blocks written only to
attract snippets.

## 5. Canonical URLs

| Case | Rule |
|---|---|
| One resource | One URL: `/labs/<division>/<slug>`. No resource lives at two paths (doc 08 §1). |
| Shared configurations | Query parameters on the canonical page (`?plate=…`, `?ease=…`, kit `?p=…`). The canonical link points to the bare page, so variants never compete. |
| Experience and Developer modes | `?mode=experience` or `?mode=developer` on the same page; canonical to the bare page. |
| Collections and explore filters | Filters are client state or query parameters on `/labs/explore`; canonical to the bare page. Only the five curated collections have their own paths. |
| Markdown twins and registry JSON | `rel="canonical"` header to the HTML page (twins); registry JSON is not a page (section 9). |
| Example website routes | The Fenholm site's inner pages are part of one resource. Canonical to the site's root page in Labs, or `noindex, follow` on inner routes; the founder picks one (section 11). |
| Host | Production host only (`brand.url`). Preview hosts are already noindex. |

## 6. Sitemap integration

Proposed change to `src/app/sitemap.ts` (for the Phase II owner; not applied):

```ts
// Sketch only. Released Labs resources, from the catalogue, never previews.
const labs = labsReleased().map((r) => ({
  url: `${SITE}${r.href}`,           // /labs/..., never /preview/labs/...
  lastModified: r.updated,           // real release or change date
  priority: 0.5,
}));
```

Rules:

- **Only released items.** The catalogue's `released` field is `null` for every C0 item
  today. The sitemap lists an item only when it has a release date *and* its route exists
  in the production build (section 9). A unit test asserts that every sitemap URL under
  `/labs` returns 200 in a production-equivalent build, and that none contains `/preview`.
- **Hubs only when they have content**, as the site already does for Research: `/labs`,
  each division index, `/labs/releases`, `/labs/collections/<slug>` for the curated five.
- **Never listed:** `/labs/r/*`, `/labs/files/*`, ZIPs, Markdown twins, query-parameter
  variants, the RSS feed (it is linked from the page head instead).

## 7. Structured data

Emitted with the site's existing `JsonLd` component and helpers. Every node is about
something that really exists on the page. No ratings, reviews, offers or counts are
invented to qualify for rich results.

### Types that fit

| Resource | schema.org type | Key properties | Notes |
|---|---|---|---|
| Component | **SoftwareSourceCode** | `name`, `description`, `programmingLanguage` ("TypeScript"), `runtimePlatform` ("React"), `license` (URL of the licence page), `version`, `dateModified`, `author` and `publisher` (the site's `organization` node), `isAccessibleForFree: true`, `codeRepository` **only once the D5 repository is public** | The best fit for installable source. |
| Tool, playground | **WebApplication** | `name`, `description`, `applicationCategory` ("DesignApplication" or "DeveloperApplication"), `operatingSystem` ("Any, in a web browser"), `isAccessibleForFree: true`, `license` | Google's software app rich result requires `offers.price` and either `aggregateRating` or `review` ([Google, software app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app)). Labs has no ratings and will not invent them, so these pages will not get that rich result. The markup is still useful to parsers. |
| Composer (if released as beta) | **WebApplication** | As above, with "Experimental" in the description | |
| Brand kit | **CreativeWork** | `name`, `description` (stating it is fictional), `license`, `creator` (organization), `genre` ("Brand identity system, fictional example") | |
| Example website | **CreativeWork**, with a `hasPart` **SoftwareSourceCode** for the downloadable source | As above | |
| Document templates (M1, M2, M4, M5) | **DigitalDocument** (a CreativeWork subtype) | `name`, `description`, `license`, `encodingFormat` | Later collections. |
| Tutorial, technical write-up | **Article** | Existing `articleLd()` | |
| Release note | **Article**; the releases hub as **CollectionPage** with **ItemList** | Existing `articleLd()` and `collectionLd()` | |
| Division index, curated collection | **CollectionPage** with **ItemList** | Existing `collectionLd()` | |
| Every page | **BreadcrumbList** | Existing `breadcrumbLd()` | |
| Recorded demonstration | **VideoObject** | Only for a video actually hosted on the page, with its real duration and upload date | Only once recordings are approved for publication (doc 13 §1). |

### Types that do not fit

| Type | Why not |
|---|---|
| **Organization, LocalBusiness, Brand** for a fictional kit | It would assert that a fictional business exists. The kits are CreativeWorks about a fictional brand. |
| **WebSite** for an example website | It would describe the fictional brand's site as a real site with its own identity. |
| **Product** with `offers` and `aggregateRating` | No product is sold and there are no ratings. Adding them would be fabricated data. |
| **HowTo** | Google stopped showing How-to rich results on 13 September 2023 ([Google Search Central blog](https://developers.google.com/search/blog/2023/08/howto-faq-changes)). Tutorials use Article. |
| **FAQPage** written for snippets | The same announcement limits FAQ rich results to well-known government and health sites. Use it only where a page genuinely has a question-and-answer section, as the homepage does. |
| **Course** | No Academy (D9). |
| **Dataset** | Measurements are page content, not a published dataset. Revisit only if they are published as one. |
| **SoftwareApplication** with a download `offers` block for components | Components are source, not an application; SoftwareSourceCode is the accurate type. |

Structured data is validated in CI against the page's visible content (doc 13 §5, step 6).

## 8. Sharing and Open Graph

- **One static social image per resource,** 1200 by 630, captured from the resource itself
  at build time by `scripts/labs-previews.mjs` (lane L2 owns it), stored with the approved
  assets. Static images cost nothing per crawl; a dynamic image route would run the Worker
  for every social crawler (doc 16 §1).
- **Shared configurations** use the base resource's image. Per-configuration images are a
  later option, only if measured sharing justifies their cost.
- **Text:** the same title and description as the page; no extra marketing lines.
- **Links stay clean:** no tracking parameters are added to share links (doc 13 §2).
- **Exports** may carry a small, removable "Made with Ascervon Labs" credit, never inside
  code or tokens (doc 04 §6).

## 9. Never indexing unfinished resources or private previews

### How `/preview` is excluded today

Checked in code on 14 Dec 2026. The layers, in order of strength:

1. **Not in the build.** Labs route files are `page.labs.tsx`, `layout.labs.tsx`,
   `route.labs.ts`. `next.config.ts` adds the `.labs.*` page extensions only in `next dev`
   or with `LABS_BUILD=on`. A production build contains no Labs routes, client chunks or
   server code. Doc 15 records the grep of `.open-next/assets` and
   `.open-next/server-functions` finding no Labs names, and direct requests returning 404.
2. **Static files outside `public/`.** Labs files live in `labs-static/`, served only by the
   gated route `/preview/labs/files/[...path]`. No deploy publishes them.
3. **Runtime gates.** `src/app/preview/layout.tsx` calls `notFound()` unless
   `stage3Preview()` allows it (`STAGE3_PREVIEW=on` outside production).
   `src/app/preview/labs/layout.labs.tsx` additionally requires a development server and no
   detected hosted environment. The files route repeats both gates.
4. **Courtesy signals only.** The preview layouts set `robots: { index: false }`;
   `robots.ts` disallows `/preview` in production and everything elsewhere; non-production
   deployments send `X-Robots-Tag: noindex`; the sitemap never lists `/preview`. These are
   not access control (F-13D-LABS §08, F-16D §2) and are not relied on.

One gap outside any build: the GitHub repository holding this branch is public, so its
source and `labs-static/` are readable there (doc 15). That is the founder's decision.

### Rules after publication

- **Per-resource build exclusion.** Moving Labs to `/labs` must keep layer 1 for every
  resource that is not approved. A single `LABS_BUILD=on` switch includes *all* Labs
  routes, so it is not enough once some resources are public and others are not. Proposed:
  an approved-release manifest (slugs and asset paths, committed by the lead on the
  founder's approval), and a prebuild step that stages only those route folders and those
  files from `labs-static/`. Verified by the doc 15 grep, extended to every unapproved
  resource name. D1 owns the patch; doc 23 §10 sequences it.
- **No `noindex` on an unfinished public page** as a way of hiding it. Unfinished means not
  built.
- **The `/preview` paths are never redirected to `/labs`.** They were never public, so
  there is nothing to preserve, and a redirect would advertise the old paths (doc 23 §11).
- **Registry and file paths** (`/labs/r/*.json`, downloads) are served with
  `X-Robots-Tag: noindex`. If they are served as static assets, which bypass the Worker,
  the header must come from the static-asset headers mechanism of the host, not from
  `next.config.ts`. **To verify** in a production-equivalent build (D1).
- **An experimental resource** is published only when the founder releases it, labelled
  "Experimental" in the title area and the description, and then indexed like any page.

## 10. Internal linking

Links follow real relations only (doc 04 §3). Each link exists because a visitor would
want it.

| From | To | Relation |
|---|---|---|
| Component | The tool or playground that produces its parameters | Optical glass ↔ optical glass playground; width-axis headline ↔ easing editor |
| Tool | The component or kit that consumes its output | OKLCH palette → kits (`?import=`); share-ready head → any page's head |
| Kit | Its example website and the components its hero uses | Fenholm kit ↔ Fenholm site |
| Resource | Release note that introduced it, and its tutorial | |
| Release note | Every resource in it | |
| Resource | **One** matching service page, published and verified (SERVICE-ARCHITECTURE §10) | Trace waterfall → Back-end; agent run log → AI agents |
| Service page | **One** matching Labs resource, where it demonstrates the service (doc 23 §5) | |
| Curated collection | Its items, in curated order | Five collections only |

Not allowed: footer link blocks listing every resource, tag pages, "related" rails filled
by keyword match, links inserted into exported code, reciprocal link schemes.

## 11. Education and release notes

- **Tutorials** ship with each resource (D9), on its page, and are indexable as part of it.
- **Technical write-ups** for substantial techniques, one per release at most: how the glass
  tiers degrade, how OKLCH scales hold contrast, how a designed still state is chosen. These
  are what developers cite and link to. They live under `/labs/notes/<slug>` or on the
  release page; the founder picks one (doc 23 §7 discusses whether they also appear in
  Insights).
- **Release notes** at `/labs/releases` with one page per release, dated and factual (what
  shipped, what changed, what is known not to work), and an RSS feed at
  `/labs/releases/feed.xml`, linked from the page head with `rel="alternate"`.
- **No calendar of filler.** Nothing is published to keep a cadence if there is nothing
  worth saying.

## 12. Developer discovery

Every item below is an outward action that needs the founder's authorisation at the time
(doc 13). None is taken here.

| Route | What | Rule |
|---|---|---|
| **shadcn registry** | Namespace `@ascervon` in users' `components.json`; `shadcn add @ascervon/<name>`. The shadcn MCP server reads the same configuration, so coding agents can find and install items with nothing extra from us (doc 01 §5). | Registry URLs are permanent (doc 23 §11). |
| **Registry directory** | Listing by pull request, once the registry is public, flat and stable; `@ascervon` was not taken on 13 Dec 2026 (doc 01 §5) | One submission, founder's go-ahead |
| **GitHub** | The sanitised distribution repository (D5, doc 13 §3), with a README showing each component, its install and licence; tagged releases matching `/labs/releases` | No star requests; issues for bugs |
| **Package managers** | The registry model distributes source, so no npm package is needed for components. An npm package for the shared runtime (`src/labs/lib`) is optional later, only if users ask for versioned updates. Publishing to npm is an outward action. | Not in C0 |
| **llms.txt and Markdown twins** | `/labs/llms.txt` and a Labs section in `/llms.txt` | Same facts as the pages |
| **Communities** | Show HN for a substantial release with a write-up; r/webdev, r/reactjs, r/Frontend only where a resource answers a recurring question; design communities for kits, labelled fictional (doc 04 §5) | Read and follow each community's self-promotion rules; at most one post per release per community; reply as a participant; no vote requests, no sock puppets, no paid placement |

## 13. Natural backlinks

Links are earned when a page is the best reference for something. Labs can be that for:

- **measured data** other libraries do not publish (per-component weight, idle cost, browser
  matrix for glass effects);
- **reproducible write-ups** with method and sources stated;
- **tools people link to in answers** (the OKLCH palette and easing editor, whose shared
  links open the exact state);
- **clear licences**, which make Labs safe to recommend at work.

Not done: buying links, link exchanges, guest posts written for links, badges that require
a link, hidden or mandatory links in exported code, mass outreach. The MIT licence asks
for its notice to be kept, not for a link, and Labs does not ask for more.

## 14. No mass-generated pages

These patterns are out, because they would be pages written for crawlers rather than
people (doc 04 §3, the site's near-duplicate gate):

- a page per colour, palette, easing curve, configuration or seed;
- tag pages, or "best X components" list pages;
- "Labs vs competitor" comparison pages;
- city or industry variants of a resource;
- generated descriptions or tutorials published without review.

The count of Labs pages grows only with released resources, curated collections, release
notes and reviewed write-ups.

## 15. Measurement (D6)

| Question | Measure |
|---|---|
| Is Labs found through search and assistants? | Landing pages and referrers from cookieless analytics, separated by source where referrers allow |
| Is it used? | Copy, export and download events; registry requests (never called installs) |
| Does it lead to work? | Inquiries with a Labs `source`, classified by the existing qualification logic |

No public numbers until measured and labelled (doc 13 §4).

## 16. Open founder decisions

1. Canonical or `noindex, follow` for the example website's inner routes (section 5).
2. Where technical write-ups live: `/labs/notes` or on release pages (section 11).
3. Approval of each outward step in section 12, at the time.
4. Whether the public repository is made private before publication (section 9).
