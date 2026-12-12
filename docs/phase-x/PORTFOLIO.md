# Phase X: portfolio showcases

Published 2026-12-12 from the founder's decisions in the private studio. Approved: SignPro, AGNTEI, Biluxr,
Reivesti, Prominent Cash Offer, LeadCommand, and the public-records data fabric (architecture and engineering
principles only). Excluded: AI trading infrastructure (it stays a `published: false` draft with no route, listing,
sitemap entry or search result). Every open redaction question was resolved as "redact".

## Held entries (security review)

**Status, 2026-12-12:** Prominent Cash Offer (`prominent-cash-offer`), LeadCommand (`leadcommand`) and the
public-records data fabric (`data-infrastructure`) are **held**. The founder directed that sensitive portfolio
publication waits until the related security incidents are resolved. Live today: SignPro, AGNTEI, Biluxr and
Reivesti (own products), plus This website (internal build) and the four engagement concepts.

How the hold works:

- `HELD_WORK` in `src/content/work.ts` maps each held slug to its reason (`"security review"`). `isPublishable()`
  refuses a held slug, so the entry drops out of `work`, which is the only list any page, route or index reads:
  `/work/<slug>` returns 404 (`dynamicParams = false`, no static param), and the entry is absent from the /work
  hero ledger, the /work sections and their `CollectionPage` JSON-LD, the case-file "next" link and numbering,
  the sitemap and `llms.txt` (both via `allEntries()`), `/search-index.json`, service-page "related work", pillar
  pages and the consultant's portfolio references (`publicWork()` in `src/server/next/consultant-knowledge.ts`).
- The entries' wording, capabilities and evidence stay unchanged in `src/content/work/products.ts`.
- Their captures were moved out of `public/` to `.private-portfolio/held-images/<slug>/` (git-excluded through
  `.git/info/exclude`; `git check-ignore -v .private-portfolio/held-images/leadcommand` confirms), so they are no
  longer served and no longer in the tree going forward. They remain in earlier commits of the history. The data
  fabric had no captures. Prominent Cash Offer: 20 files; LeadCommand: 10 files.
- Tests: `e2e/portfolio.spec.ts` (`UNRELEASED` now lists the three held slugs) and `e2e/work-showcases.spec.ts`
  (expects the four live products and asserts the held ones 404 and are absent from /work, the sitemap, the search
  index, `llms.txt` and every live case file's links).

To release a held entry, once the security review is closed:

1. Copy its captures back: `cp -R .private-portfolio/held-images/<slug> public/work/<slug>` (skip for
   `data-infrastructure`, which has none). Check the file count matches the entry's `shots` (two files per shot).
2. Delete its line from `HELD_WORK` in `src/content/work.ts`.
3. Move it from `HELD`/`UNRELEASED` back to `APPROVED` in the two e2e specs (the previous `kind`/`captures` values
   were: Prominent Cash Offer `Own product`, true; LeadCommand `Internal build`, true; data fabric
   `Internal build`, false), then run both specs.
4. Re-read the entry's "Left out" list below against the current state of the incident before shipping.

The sections below describe the entries as approved on 2026-12-12; they are kept for release.

## Where things live

| What | Where |
|---|---|
| Entries (wording, capabilities, status, architecture, showcase steps) | `src/content/work/products.ts`, spread into `allWork` in `src/content/work.ts` |
| New optional types | `WorkCapability`, `WorkArchitecture`, `WorkStatus`, `WorkShowcase`, `WorkShot.form/srcSm/redacted`, `stageLabel` in `src/content/work.ts` |
| Case-file body (below the unchanged case-file hero) | `src/components/work/ShowcaseBody.tsx` |
| Gallery, lightbox, capture image | `WorkGallery.tsx`, `Lightbox.tsx`, `Shot.tsx`, `Cover.tsx` |
| Individual treatments | `Lifecycle.tsx` (SignPro), `ChapterReel.tsx` (AGNTEI), `FilmReel.tsx` (Biluxr) |
| Architecture drawing | `Architecture.tsx` |
| Captures | `public/work/<slug>/<name>.webp` and `<name>-sm.webp` |
| Test | `e2e/work-showcases.spec.ts` |

Every capture is WebP: desktop 1600×1000 plus an 800-wide rendition, phone 1170×1992 (native) plus a 480-wide
rendition, served with `srcset`/`sizes`, explicit width and height, lazy below the fold. 68 captures, 136 files,
about 6.0 MB on disk in total; originals and the studio PNGs stay in `.private-portfolio/` (git-excluded).

## Labels and order

- `product` is now labelled **Own product** ("Own product · built and owned by us"); `internal` stays **Internal
  build**. No approved entry uses `client`, and none says or implies a client.
- Stage is shown with a qualifier where it was not verified live: "Deployed · per repository evidence"
  (Prominent Cash Offer), "In internal use · per repository evidence" (LeadCommand), "In internal use ·
  architecture only" (data fabric).
- Catalogue order: kinds in the existing order (client, product, internal, showcase, concept). Own products by
  depth of verified evidence: SignPro (lifecycle run end to end), AGNTEI (widest surface run on a fresh database),
  Biluxr (most complete image set, unit suite run), Reivesti, Prominent Cash Offer (deployed, but its strongest
  material is SEO architecture and its live site was not checked). Internal builds: This website (public source),
  LeadCommand, data fabric. The case file's "Next" link now walks this catalogue order.

## SEO

- Metadata per case study: title, 110–165 character description, canonical, and the lead desktop capture as the
  Open Graph and Twitter image.
- JSON-LD: `WebApplication` (SignPro, Biluxr, Reivesti, Prominent Cash Offer, LeadCommand), `SoftwareApplication`
  (AGNTEI, a desktop app) or `CreativeWork` (data fabric, no screenshots); name, description, url, creator,
  `creativeWorkStatus`, screenshots. No ratings, offers or prices. Breadcrumbs as before.
- The sitemap reads `allEntries()`, which lists published work only: the seven new URLs are in it, the trading
  entry is not.

## Per project

### SignPro
- **Published** as Own product · In development (pre-launch). Not described as live.
- **Treatment:** "The executed record": a lifecycle rail of ten real buttons (aria-current="step", arrow keys,
  Home/End) over one paper stage that turns like a page, desktop screen with the phone beside it, margin note,
  Previous/Next. Reduced motion: no page turn.
- **Claims used:** lifecycle (claim 1), intelligence on the deterministic provider (2), execution room (3), audit
  trail (4), own auth (5, marked as read in the source), Postgres RLS counts (6), developer platform (7), signed
  webhooks (7, no delivery attempted), workspace modules (8, billing/payments excluded), tests (9).
- **Redactions:** decision 1, the fixture contract addresses (1400 Foundry Street…, 88 Harborview Plaza…) covered
  with warm-grey bars on all five captures that show the contract (intelligence, execution room, confirm step,
  executed record, audit trail). Decision 2, the analytics capture is not published (figures without an on-screen
  synthetic label).
- **Images:** 14 (10 desktop, 4 phone).
- **Left out:** analytics, inbox (carried an earlier brand-overlap redaction; not needed), agreements list,
  templates, workflows, marketplace, status, dev overview/keys/events (covered by the published developer
  screens). Unverified items (Anthropic path, Stripe, Resend, OAuth, live API, webhook delivery) are stated under
  "Not verified", never claimed.

### AGNTEI
- **Published** as Own product · In development, used internally, not offered publicly.
- **Treatment:** "The control room": warm black and brass, a sideways chapter reel (seven chapters, scroll-snap,
  previous/next, arrow keys on the focused reel, live counter), each chapter layering a phone over a desktop screen.
- **Claims used:** 1–9 and 12 (org model, role templates, routing, missions with approval, orchestration via the
  architecture, authority/safety and governor, monitoring, MCP catalogue, scale). Every one notes that no provider
  was configured, so nothing shown is agent output.
- **Redactions:** decision 1, "Real Estate Operations": the operations capture is excluded (the label is not
  shown anywhere else in the published set).
- **Images:** 11 (7 desktop, 4 phone).
- **Left out:** operations, activity, command desk (cash panels and "Founder Command" copy), work overview and
  teams on desktop; claims 10–11 (LeadCommand bridge and unexercised business modules such as acquisitions and
  comms), real seeded entity names, deploy and cutover scripts.

### Biluxr
- **Published** as Own product · In development (pre-launch), no live deployment found.
- **Treatment:** "One relationship, two sides": a letterboxed film reel of four scenes chosen with real buttons
  (aria-pressed; the phone frame on narrow screens), then the member/concierge duet across a centre thread.
- **Claims used:** 1, 2, 3, 4–5, 7 (human-reviewed AI; the capture shows the labelled demo heuristic), 8, 9 (test
  mode, read in source), 10, 11 (unit suite run; DB and browser suites not run).
- **Redactions:** decision 1, the staff sidebar labels for private screens (Partnership Command, Activation,
  Payments, Agents) are covered with surface-coloured blocks in both staff captures.
- **Images:** 12 (5 desktop, 7 phone).
- **Left out:** claim 6 screens (partnerships, activation, economics, payments, agents), concierge and
  experiences pages, member request on desktop, request workspace on phone; pricing, economics, partner and
  outreach material.

### Reivesti
- **Published** as Own product · In development. Not described as deployed.
- **Presentation:** gallery (large lead capture, two-column grid, phone row, lightbox).
- **Claims used:** 2 (search, drawn listings), 3 (manager portal, read in source), 4 (outbox), 6 (workspace),
  9 (programmable platform, read in source), 7–8 (commerce and AI adapters, read in source), 1/11/12 (counts).
- **Redactions:** decision 1 (redact the Dallas–Fort Worth sample market, consistent with LeadCommand): city and
  neighbourhood names covered on the rentals home (desktop and phone) and in the listing breadcrumbs; the search
  map (desktop), the Fort Worth market page and the deals command centre (cities throughout, plus an offer-formula
  term) are excluded. Decision 2 (fixture company names that may match real businesses): "Bridgehouse Residential"
  covered on the rentals home; the market page with the other two names is excluded; the rentals-operations
  captures are excluded for the same reason (fictional vendor names).
- **Images:** 13 (6 desktop, 7 phone).
- **Left out:** exchange intelligence APIs and every intelligence data source and scoring method, pricing,
  migrations and definer SQL, Cloudflare/Supabase identifiers, the branch's known proxy bug.

### Prominent Cash Offer
- **Published** as Own product · Deployed per repository evidence; the live site was not visited or tested.
  The publish gate's `ref` names the deployment records in the product's private repository.
- **Presentation:** gallery.
- **Claims used:** 1–6, 8, 10 (spend protection, with the concierge noted as not run), 11, 14.
- **Redactions:** decision 1, the fixture address (1240 Sycamore Lane, Atlanta) covered on the home page field
  (desktop and phone) and in the seller portal header and certificate (desktop and phone); the sample offer figure
  remains, unlinked from any address. Decision 2 (recapture the state page): both market-state captures excluded.
  The full offer view (desktop and phone) is also excluded.
- **Images:** 10 (5 desktop, 5 phone). The two generated city-page captures were removed in review, to keep market names out of every capture.
- **Left out:** Cloudflare account, KV/DO ids, workers.dev subdomain, staging and preview URLs, mailbox
  addresses, Search Console data, DNS, intake secret names, legal briefs, the staging capture Worker, the
  locally observed double-submit bug.

### LeadCommand
- **Published** as Internal build · In internal use per repository evidence; nothing live was checked.
- **Presentation:** gallery.
- **Claims used:** 1 and 10 (scale), 2 (inbox), 3 (pipeline, described only), 4 (Intelligence Command), 5
  (workforce), 6 (read-only MCP gateway, smoke test run), 7 (action gateway, read only), 8 (console safety).
- **Redactions:** decision 1, the city and market names stay removed (studio redaction kept on every capture).
  Decision 2 (figures beside a "Live" chip without a synthetic label): both pipeline captures are excluded. The
  conversation-thread captures are also excluded because they carry outreach copy; the phone inbox is excluded
  for a reply line about cold contact.
- **Images:** 5 (4 desktop, 1 phone). The seller inbox was removed in review: even with invented sellers it shows outreach replies.
- **Left out:** claim 9 (external intake schema), all outreach templates, cadence, negotiation and offer
  formulas, seller data and corpus documents, provider choices, sender numbers, the production domain and
  platform identifiers, and every security observation about the repository.

### Public-records data fabric
- **Published** as Internal build · In internal use, architecture only. Slug `data-infrastructure` (replaces the
  old `data-acquisition` draft).
- **Presentation:** no captures. The page leads with what it is and a drawn architecture (connector lifecycle,
  six layers, engineering principles, counts), then the principles as verified capabilities.
- **Claims used:** 1–14 in principle form, and 15 (tests). Claims 16 (no scheduler) folded into status, 17
  (DM-Scraper) not used.
- **Redactions:** all five studio images excluded: the terminal captures name a fixture county tied to an
  operating market and a Dallas source id, and the diagram names live states and a separate private repository.
- **Images:** 0.
- **Left out:** sources and acquisition methods, the commercial vendor and anything about it, filter strategy,
  comp and valuation parameters, any owner or contact data, repository names.

## Never published (checked on the rendered pages)

Security observations, repository names or URLs, account ids, internal hostnames, staging URLs, emails other than
reserved example domains inside captures, the founder's name, real property addresses, real people, outreach
strategy and offer formulas, seller data, and everything the studio's disclosure notes list as "keep private".
The rendered HTML of all seven pages was scanned for these strings; none occur.

## Verification (shared dev server, 2026-12-12)

| Page | 1440×900 | 390×844 | Reduced motion | Images on load + scroll (desktop / phone) |
|---|---|---|---|---|
| /work/signpro | overflow 0, axe clean, no errors, CLS 0.002 | 0, clean, 0.001 | 0.004 | 87 KB / 42 KB (walkthrough loads one step at a time) |
| /work/agntei | 0, clean, 0.002 | 0, clean, 0.001 | 0.004 | 214 KB / 56 KB |
| /work/biluxr | 0, clean, 0.002 | 0, clean, 0.001 | 0.004 | 116 KB / 88 KB |
| /work/reivesti | 0, clean, 0.002 | 0, clean, 0.001 | 0.004 | 284 KB / 256 KB |
| /work/prominent-cash-offer | 0, clean, 0.002 | 0, clean, 0.001 | 0.004 | 310 KB / 265 KB |
| /work/leadcommand | 0, clean, 0.001 | 0, clean, 0.001 | 0.004 | 195 KB / 164 KB |
| /work/data-infrastructure | 0, clean, 0.002 | 0, clean, 0.001 | **0.018** (see below) | 0 |
| /work | 0, clean, 0.002 | 0, clean, 0.006 | | 391 KB / 141 KB |

The lightbox adds the full-size capture only when opened. `npx tsc --noEmit` clean; eslint 0 problems on the
changed files; `e2e/work-showcases.spec.ts` 10/10 against the dev server.

**Open:** with reduced motion, the data fabric's long hero title is first set in the fallback serif on two lines,
then in Instrument Serif on one (the editorial font is `preload: false`, `display: swap` in `src/app/layout.tsx`),
a 0.017 shift. It is in the shared hero and font setup, outside this change; preloading the editorial font or
giving it a metric-adjusted fallback would remove it for every long case-file title.
