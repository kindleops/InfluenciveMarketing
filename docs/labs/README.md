# Ascervon Labs: strategy and architecture

Status: **plan for founder review**, 13 Dec 2026. Branch `claude/ascervon-labs`. Nothing is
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
builds that kind of thing for real.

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

## Proposed release 1

| Division | Items |
|---|---|
| Ascervon UI | 27 components (doc 09) |
| Brand Studio | The studio plus Teskwell, Marrowby, Fenwright, Quillmere, Halvarre (all fictional) |
| Tools | OKLCH palette, type scale and pairing, easing and spring, optical glass, gradients, batch image compressor, automation ROI, share-ready head |
| Playgrounds | Optical glass, shader studio, kinetic type, procedural backgrounds |
| Templates | Project brief, brand guidelines source, Next.js starter, automation workbook, deck source |

## Proof of concept in this branch

- **Route:** `/preview/labs/ui/width-axis-headline`. It needs `STAGE3_PREVIEW=on` and is
  never available in production. The existing preview layout marks it noindex.
- **Component U7:** `src/labs/ui/width-axis-headline/`, MIT licensed, imports nothing but React.
- **Registry generator:** `scripts/labs-registry.mjs`. Run it with `--check` in CI. It writes
  `public/labs/r/*.json` (shadcn-compatible) and `src/content/labs/registry/*.json`.
- **What the page shows:** the full component-page anatomy. That is a live demo with
  real-time controls, a reduced-motion specimen, install commands, dependencies,
  accessibility, reduced motion, responsive behaviour, performance, licence, and the source
  read from the registry item.
- **Checked in Chromium on 13 Dec 2026:**
  - no console errors;
  - layout shift 0 across load and replay;
  - no horizontal overflow at 390 px;
  - no running animations under reduced motion;
  - the screen reader name is the whole line;
  - the trigger radio group works with the keyboard;
  - pointer mode widens letters near the pointer.
- **Not yet checked:**
  - installing with the shadcn CLI, because nothing is published (phase 1);
  - Safari and Firefox.

## Decisions needed

D1 to D12 in [doc 12](12-ROADMAP.md#decisions-needed-from-the-founder).
