# Ascervon Labs: strategy, architecture and Founding Collection

Status, 14 Dec 2026:

- the plan was **approved in principle** (F-13D-LABS; decisions in `DECISIONS.md`);
- the **Founding Collection (C0) is built for local review**, and the creative refinement
  round (F-14D-REFINE, `DIRECTIVE-REFINEMENT.md`) is done;
- **round two (F-15D and F-16D, `DIRECTIVE-F15-F16.md`) is done**: Experience and
  Developer modes, the Light room homepage, the Explore exhibition, redesigned component
  applications, brand films, the Composer beta, production-build exclusion of Labs, the
  infrastructure patches (proposed), licensing, names, commercial, discovery and integration
  plans, the 25-resource dossier (24) and third-round independent reviews (`reviews/`);
- nothing is deployed, published or posted.

**Branch:** `claude/ascervon-labs`. Nothing is
deployed, published, posted or purchased. This is a separate workstream from the Phase II
redesign; it does not edit the Stage 3 flagships or spread their look.

## The plan in one paragraph

Labs makes ascervon.com somewhere people come to build, not only to buy. It lives at one
path, `/labs`, in the existing site and the existing Cloudflare Worker, and does nearly all
its work in the visitor's browser, so it costs close to nothing to run. Release 1 proposes 27
original components, 5 fictional brand kits with an interactive studio, 8 tools, 4
playgrounds and 5 templates. It competes on things other libraries do not publish:
measured performance, a designed reduced-motion state for every piece, honest fallbacks for
glass and GPU effects, clear licences, and art direction drawn from the Phase II materials.
Every resource is free without an account; each ends with one quiet line to the service that
builds that kind of thing for real. (Since F-17D, decision E13 intends a verified email for
packaged downloads, complete reports and saved items; previews, demos and documentation stay
public. Proposed in doc 26, not built.)

## Contents (directive §12, items 1 to 12)

| # | Document | Directive item |
|---|---|---|
| 01 | [Competitive research](01-COMPETITIVE-RESEARCH.md) | 1 |
| 02 | [Opportunity inventory](02-OPPORTUNITY-INVENTORY.md) | 2 |
| 03 | [Prioritised resource architecture](03-RESOURCE-ARCHITECTURE.md) (divisions, identities, playgrounds, templates) | 3 |
| 04 | [Organic acquisition strategy](04-ACQUISITION.md) | 4 |
| 05 | [Technical architecture](05-TECHNICAL-ARCHITECTURE.md) | 5 |
| 06 | [Operating cost analysis](06-OPERATING-COSTS.md) | 6 |
| 07 | [Licensing framework](07-LICENSING.md) | 7 |
| 08 | [Navigation integration](08-NAVIGATION.md) | 8 |
| 09 | [Initial component collection](09-COMPONENTS.md) | 9 |
| 10 | [Brand Studio and initial branding kits](10-BRAND-KITS.md) | 10 |
| 11 | [Initial free tool selection](11-TOOLS.md) | 11 |
| 12 | [Phased roadmap and founder decisions](12-ROADMAP.md) | 12 |
| A | [Phase II pieces Labs could reuse](A-PHASE-II-REUSE.md) | §12 "identify reusable opportunities" |
| B | [Tools research, with sources](B-TOOLS-RESEARCH.md) | Evidence for 01, 06, 11 |
| C | [Component library research, with sources](C-COMPONENT-RESEARCH.md) | Evidence for 01, 07, 09 |
| D | [Founder decisions D1 to D12, E1 to E14 and findings](DECISIONS.md) | F-13D-LABS §01; F-17D ([directive](DIRECTIVE-F17.md)) |
| 13 | [Distribution plan per release](13-DISTRIBUTION.md) | F-13D-LABS §09 |
| 14 | [Complete example websites](14-EXAMPLE-WEBSITES.md) | F-13D-LABS §05 |
| 15 | [Registry and browser verification](15-VERIFICATION.md) | F-13D-LABS §07 |
| 16 | [Infrastructure: why routes run the Worker](16-INFRASTRUCTURE.md) | F-14D-REFINE §08 |
| 17 | [Composer architecture and proof of concept](17-COMPOSER.md) | F-14D-REFINE §04 |
| 18 | [Licensing architecture (proposed)](18-LICENSING.md) | F-16D §07 |
| 19 | [Third-party assets and dependencies](19-THIRD-PARTY.md) | F-16D §07 |
| 20 | [Fictional names: preliminary research](20-FICTIONAL-NAMES.md) | F-16D §08 |
| 21 | [Commercial architecture (proposed)](21-COMMERCIAL.md) | F-16D §09 |
| 22 | [Organic discovery](22-ORGANIC-DISCOVERY.md) | F-16D §10 |
| 23 | [Phase II integration plan](23-PHASE-II-INTEGRATION.md) | F-16D §11 |
| 24 | [Founding Collection dossier, 25 resources](24-DOSSIER.md) | F-16D §06 |
| 25 | [Commercial ecosystem: one platform, six brands (proposed)](25-COMMERCIAL-ECOSYSTEM.md) | F-17D §03 |
| 26 | [Accounts, registration and email (proposed)](26-ACCOUNTS-AND-EMAIL.md) | F-17D §05 |
| 27 | [Free and premium, by resource type (proposed)](27-FREE-AND-PREMIUM.md) | F-17D §04 |
| 28 | [Recurring revenue and licensing models (evaluation)](28-RECURRING-REVENUE.md) | F-17D §06 |
| 29 | [The standard public resource page (proposed)](29-RESOURCE-PAGES.md) | F-17D §07 |
| 30 | [AGNTEI in commercial operations (evaluation)](30-AGNTEI-OPERATIONS.md) | F-17D §08 |
| 31 | [Commercial implementation plan (proposed)](31-IMPLEMENTATION-PLAN.md) | F-17D §09 |
| 32 | [Licence inventory and manifest check](32-LICENCE-INVENTORY.md) | F-17D E8 |
| 33 | [Repository visibility: making the repository private (founder action)](33-REPOSITORY-VISIBILITY.md) | F-17D §01 (repository) |
| 34 | [AGNTEI Digital Products department (proposed)](34-AGNTEI-DIGITAL-PRODUCTS.md) | F-17D follow-up, 15 Dec |
| 35 | [Founder device checklist (real hardware)](35-FOUNDER-DEVICE-CHECKLIST.md) | F-17D, device testing |
| 36 | [Prioritised commercial implementation roadmap (proposed)](36-COMMERCIAL-ROADMAP.md) | F-17D follow-up, 15 Dec |
| 37 | [Implementation-gap audit against F-18D](37-GAP-AUDIT.md) | F-18D §11, 15 Dec |
| 38 | [Cost model: incremental cash, existing subscriptions, AI inference and opportunity hours (estimate)](38-COST-MODEL.md) | F-18D §2 |
| 39 | [Founder pricing and licensing decision register](39-DECISION-REGISTER.md) | F-18D §11, 15 Dec |
| 40 | [Commerce foundation: schema proposal for Phase II review](40-COMMERCE-SCHEMA.md) | F-18D §3 to §5, 15 Dec |
| C | [Brief for legal counsel](COUNSEL-BRIEF.md) | F-16D §07 |
| H | [Handoff: start here](HANDOFF.md) | Account switch, 15 Dec |
| R | [Independent reviews and their disposition](reviews/README.md) | F-13D-LABS §10.11 |
| · | [Builder brief](BUILDER-BRIEF.md) | Conventions for every lane |

## The Founding Collection (C0), local preview

Run the site with `STAGE3_PREVIEW=on` and `next dev -H 127.0.0.1`, then open `/preview/labs`. These pages
are local only: they return 404 on any hosted environment and in any production build.

| Division | Items |
|---|---|
| UI (10 components) | Width-axis headline, optical glass, caustic field, mega-menu, command palette, wipe comparator, approval gate, agent run log, citation answer, trace waterfall |
| Tools (3) | OKLCH palette, easing and spring editor, share-ready head |
| Playground (1) | Optical glass |
| Brand Studio (2 fictional kits) | Fenholm (architecture), Halvarre (skincare) |
| Templates (1 example website) | Fenholm: a complete site, packaged as a standalone Next.js app (verified to install, typecheck and build) |
| Playground, proof of concept | Composer (P2): one hero section composed from a controlled registry, exported as a React file. Not part of C0 unless the founder decides otherwise. |

### Implemented and proposed

| Implemented (local preview, verified) | Proposed, not built |
|---|---|
| Homepage with live hero, live gallery excerpt, brand switcher, playground demonstration, tutorials, collections and releases | Public `/labs` route group on ascervon.com and the Stage 3 navigation entry (D4, pending Phase II) |
| Explore: gallery of working previews, searchable index, five curated collections | Published registry at a public URL (`npx shadcn add https://…`); today items install from local files |
| Favourites in this browser only, random experiment, release notes | RSS for releases; any email or account features |
| Component pages: preview stage (phone width, light, full screen, reset, share, downloads), documentation tabs, measured size, related resources | Light environment for the approval gate, agent run log, trace waterfall and wipe comparator |
| Tools directory with live miniatures and hand-offs (palette to kits, easing to headline, accent to share head) | Kit tokens feeding the Composer; type pairing, gradient and image tools (doc 11) |
| Fenholm and Halvarre launches, books, campaigns, downloads, contrast correction | Kit licence text (needs counsel; CC BY cannot carry no-resale) and trademark clearance |
| Composer proof of concept with export that builds in a clean app | Composer with more slots, sections and kit tokens (doc 17, roadmap) |
| Clean-app install verification in Chromium, Firefox and WebKit (doc 15) | Real-device Safari and real-GPU checks; screen-reader testing |
| Infrastructure diagnosis with a tested fix (doc 16) | Applying that fix to the site (Phase II owner), staging measurement, privacy-preserving analytics (D6) |

### Scripts

| Script | What it does |
|---|---|
| `scripts/labs-registry.mjs [--check]` | Builds the shadcn-compatible registry and the catalogue. It enforces licence headers and import rules. |
| `scripts/labs-licences.mjs [--check\|--summary]` | Checks that every shipped file, ZIP member and export has a licence entry in `licences.manifest.json` and its notice files (doc 32) |
| `scripts/labs-cost-model.mjs [--check\|--write\|--private <file>]` | Generates the cost tables in doc 38 from `cost-model.inputs.json`; `--check` fails if the document is stale; `--private` prints test-price sensitivity to the terminal only |
| `scripts/labs-verify.mjs --app <clean app>` | Installs every item from its local file into a clean Next.js and shadcn app, then runs `tsc`, `next build`, and Chromium, Firefox and WebKit checks |
| `scripts/labs-package-site.mjs <slug> <out> [--zip f]` | Packages an example website as a standalone app |
| `scripts/labs-previews.mjs` | Captures the preview images used in navigation and the homepage |
| `scripts/labs-capture.mjs` | Screenshots and recordings for review |

## Decisions

D1 to D12 were decided on 13 Dec 2026 and are recorded in `DECISIONS.md`. Open
questions for the founder are listed in the review page delivered with this collection.
