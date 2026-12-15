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
Founding Collection resource today. Free and premium offers by type are in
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
| T1 OKLCH palette | Tool, export panel, "how it works", limitations | Redesign unreviewed and three-engine checks not on record (doc 24 §3); performance not measured (Q10); exports state no licence yet (doc 18 sets none for palette exports; proposed MIT-0) | Fenwright kit, Halvarre kit (palette import) | Export and share link | Server-backed saved palettes only if ever justified (doc 28 §3.4) | Branding |
| T3 Easing and spring editor | As T1 | As T1 | Width-axis headline | Export and share link | None proposed | Front-end development |
| T8 Share-ready head | As T1 | As T1 | None needed beyond the service line | Export (HTML, metadata object, PNG) | None proposed | SEO |
| P1 Optical glass playground | Playground, exports, in-page notes | No limitations list (doc 24 item 14); performance not measured; real-GPU evidence | Optical glass, caustic field | PNG export, share link, matching component | Material system | Interactive experiences, once published |
| P2 Composer | Experimental beta with doc 17 | Independent review not on record (doc 24 summary); "Experimental" must lead the identity strip and description; listed beyond Playgrounds before review | The four parts it composes | Export of a React file, share link | Composer Pro, only if the founder reverses doc 17's ruling (doc 27 §5, doc 28 §3.3) | Front-end development |
| K3 Fenwright kit | Guidelines, campaign, tokens, ZIP with checksum | At 390 the identity is not in the first screen (doc 24 item 16); asset terms proposed (Q7); no limitations list | Fenwright website, OKLCH palette | Tokens (public); kit ZIP (verified email) | Mark-free brand system template (doc 27 row 6) | Branding |
| K5 Halvarre kit | Identity book, campaign, printable guidelines | No static ZIP in `labs-static/kits/`; fonts not in the download (doc 24 item 17); asset terms proposed | OKLCH palette | Tokens (public); kit package, to be made static with a checksum (verified email) | Mark-free brand system template | Branding |
| W1 Fenwright website | Live preview, source ZIP with checksum, README | Licence paragraph names the item title, not "Fenwright" (doc 18 §8); inner-route indexing decision pending (doc 22 §5) | Fenwright kit, mega-menu | Source on the page (public); packaged site ZIP (verified email) | Production template (doc 27 row 7) | Web design |

Fenwright may be renamed Fenholm (founder decision E4, subject to name research); the rows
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
