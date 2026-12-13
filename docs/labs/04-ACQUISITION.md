# 04 · Organic acquisition strategy

Status: proposal. Every outward action below (posting, publishing a repository, submitting
to a directory, emailing) needs the founder's explicit authorisation at the time; this
document plans them, it does not perform them.

## 1. The principle

People share things that are useful to them and things that delight them. Labs should earn
attention by being both, and never by manufacturing it: no fabricated counts, no artificial
backlinks, no fake popularity indicators, no gated "free" resources (directive §08).

Displayed numbers follow one rule: **a number is shown only if it is measured, and it is
labelled with what it measures** ("registry fetches this month", not "installs"; doc 05 §7).
Until there are measurements, no numbers.

## 2. Every resource has a distribution plan

Each item's manifest carries a `distribution` block, reviewed with the item:

| Field | Example (tool T1) |
|---|---|
| Primary audience | Front-end developers and product designers |
| The job it does | "Give me an accessible palette I can paste into my theme" |
| Discovery route | Search (page), GitHub (source), community post (launch), link from Brand Studio |
| Share object | A palette URL that opens the tool with that palette; a social card showing it |
| Companion content | A short guide on how OKLCH scales are built (Academy seed) |
| Commercial line | Branding and design systems |
| Success measure | Exports and share-link opens a month (measured), organic entrances (measured) |

## 3. Search: technical SEO, AEO and GEO

**One resource, one indexable page, with real substance.** Each page answers the questions
someone would ask before using the resource: what it is, how it works, how to install or use
it, what it costs to run (performance), how it behaves for people using assistive
technology or reduced motion, the licence. That content is the page's search value and is
unique by construction.

| Practice | Implementation |
|---|---|
| Fast, static pages | Prerendered; budgets in doc 05 §6; the site's existing LCP and CLS targets |
| Clean URLs and canonicals | Doc 08 §1; configuration variants canonicalise to the base page |
| Structured data | `SoftwareSourceCode` for components (with `license`, `programmingLanguage`, `codeRepository` once a mirror exists); `WebApplication` with `isAccessibleForFree` for tools; `CreativeWork` or `DigitalDocument` for templates and kits; `BreadcrumbList` everywhere. Emitted with the site's existing JSON-LD approach (Next.js guide `json-ld.md`). |
| Sitemap and feeds | Labs block in `src/app/sitemap.ts` from the typed registries; RSS at `/labs/releases/feed.xml` |
| Internal links | Real relations only: component pages link to the tools and playgrounds that generate their parameters; kits link to the components their site hero uses |
| Social cards | One static card per resource, generated at build |

**Answer engines and generative search (AEO and GEO).** These systems quote pages that state
facts plainly and can be parsed. Labs pages are written that way anyway:

- a one-sentence definition at the top of each page, then specifics (install command,
  props, browser support, budgets) in consistent, labelled structures;
- Markdown twins of component pages (`/labs/ui/<slug>.md`) and `/labs/llms.txt` (doc 05
  §3.3), so assistants and coding agents can read the source of truth directly;
- the shadcn registry and MCP path means a coding agent can *install* an Ascervon
  component when a developer asks for one by name, which is the most direct form of
  "generative" discovery available;
- no keyword stuffing, no generated filler pages, no doorway pages per keyword.

## 4. GitHub

- A public mirror repository (for example `ascervon/labs`) containing the `src/labs` source,
  generated from this repository on release, never containing anything from the site,
  server or private desks. Needs authorisation to create (decision D5).
- Issues open for bug reports; discussions for requests. Releases tagged with the same notes
  as `/labs/releases`. **GitHub releases and repository creation are outward actions that
  need the founder's go-ahead** (boundaries).
- A README that shows the components (recorded demos), install, licence. No star-begging.

## 5. Developer and design communities

Plan only; each post needs authorisation, and each community's self-promotion rules are
read and followed before posting.

| Where | What to share | When |
|---|---|---|
| Hacker News ("Show HN") | A single exceptional, working thing with its write-up (for example the optical glass playground and how refraction tiers work) | Once per substantial release, not per item |
| Reddit (r/webdev, r/reactjs, r/Frontend, r/web_design) | Specific resources where they answer a recurring question, with the source | Sparingly, as a participant |
| shadcn registry directory | The registry listing (doc 01 §5) | When release 1 is stable |
| Design communities (Dribbble, Behance, Are.na) | Brand kits and playground outputs as work, labelled fictional | Per kit |
| Newsletters that curate front-end and design resources | A short note, once | Per release |

No paid placement, no vote solicitation, no sock puppets.

## 6. Social sharing and video

- **Shareable configurations**: every tool and playground state lives in its URL, so a
  shared link opens exactly what was made.
- **Exports carry a small, removable credit** ("Made with Ascervon Labs") only where it does
  not get in the way, and never inside code or tokens.
- **Video demonstrations**: 10 to 30 second recordings of each component and playground,
  captured with the existing Playwright tooling (`docs/handoff/tooling/record.cjs`), with
  captions and no music required. Posted to the founder's channels only with authorisation.

## 7. Community submissions (later)

Optional and moderated: a submission form or pull requests to the mirror, with a Developer
Certificate of Origin sign-off and the division's licence (doc 07 §4). Credit by chosen name.
Opens only after release 1 has settled and someone is assigned to review.

## 8. The commercial path, without a funnel

| Where | What the visitor sees |
|---|---|
| End of every resource page | One contextual line naming the service that builds this kind of thing for real (for example, under the trace waterfall: "We build and operate production back ends. Back-end engineering at Ascervon."). |
| Exports (studio, ROI) | The same single line in the export dialog, never in the exported file |
| Labs front door | A short "who makes Labs" section linking to Work and Start a project |
| Never | Pop-ups, exit intents, email gates, chat widgets, countdowns, "book a call" interruptions |

Premium collections, templates and education (directive §09) are listed on the front door
as "coming" only once they exist; their pricing is a private commercial decision.

## 9. Measurement

| Measure | Source (doc 05 §7) | Notes |
|---|---|---|
| Organic discovery | Web Analytics referrers and landing pages | Search, assistants and communities separated where referrers allow |
| Use | Copies, exports, downloads, registry fetches | Counts per resource per day; no identifiers |
| Return | Not measured in release 1 | Cookieless analytics cannot tell; we say so instead of guessing |
| Qualified inquiries | Inquiry `source` field from a Labs page, classified by the existing qualification logic | "Resource user" and "commercial opportunity" are different rows in every report |

A monthly Labs report (private) lists these per resource, so the founder can see which
resources bring qualified conversations and which are simply loved. Both are worth keeping.

## 10. Release rhythm

- **Release 1** as one launch with a write-up.
- Then a **steady cadence** of small releases (for example two to four items a month), each
  with notes on `/labs/releases` and the RSS feed. A predictable rhythm is what brings
  people back; the feed lets them follow without an account.
- Optional email release notes only once consent, unsubscribe and the email infrastructure
  (planned on the launch desk) exist.
