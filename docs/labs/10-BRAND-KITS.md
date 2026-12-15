# 10 · Brand Studio and the initial branding kit collection

Revised for F-13D-LABS §06: browser-only, no paid generative AI, deterministic wordmark and
geometric experiments. Founding Collection kits: **Fenholm (K3)** and **Halvarre (K5)**.
The interactive studio is collection C6.

Status: proposal. Every brand below is **fictional**, made by Ascervon Labs as an example.
None is client work. Names were checked on 13 Dec 2026 with a general web search for the
exact name (results summarised in section 4); that is not a trademark clearance, and a
registry search is part of phase 1 before any kit is published.

## 1. The studio (interactive)

`/labs/brand-studio/studio`: one workspace, entirely in the browser.

| Capability | Release 1 | How |
|---|---|---|
| Business name | Yes | Typed; set live across every preview |
| Logo upload | Yes (SVG, PNG, JPEG, WebP) | Read locally and never uploaded. SVG is sanitised before embedding (doc 05 §5.2). |
| Wordmark experimentation | Yes | The business name set in curated OFL families. Width, weight, case and spacing come from deterministic rules, so the same inputs always give the same result. Shown as studies to choose from and refine. |
| Simple geometric identity experiments | Yes (F-13D-LABS §06) | Deterministic constructions from basic shapes (monogram frames, grid marks, cut letters), generated in the browser with no AI service. They are **explorations**. The studio says plainly that generated marks are not claimed to be unique, distinctive or cleared for trademark use, and that a real identity needs design and clearance work, which is where Ascervon's identity service comes in. |
| Colour palette | Yes | Tool T1's engine: OKLCH scales, roles (ink, surface, accent, states), contrast matrix |
| Typography pairing | Yes | Tool T2's engine: curated OFL families, fluid scale |
| Brand board | Yes | One composed sheet: name, mark, palette, type specimen, imagery direction, voice line |
| Previews | Yes | Business card (front and back, with bleed), letterhead, social posts (square, portrait, link card), website hero, email signature, packaging (a box and a label, modelled by us), signage |
| Identity exploration | Yes | Three "directions" generated from the same inputs by changing role assignment, scale contrast and type width, shown side by side, each one a starting point, not a final identity |
| Guidelines | Yes | Template M2 filled from the current board |
| Design tokens | Yes | DTCG 2025.10 JSON |
| Exports | Yes | PDF (board and guidelines), SVG (board, cards), PNG (any preview), JSON (tokens), CSS custom properties, ZIP of everything |

Dependencies and budget: shares T1 and T2 engines; PDF writer and ZIP loaded only on export;
route JS at or below 255 KB before export libraries.
Accessibility: every preview has a text equivalent (the board can be read as a structured
list); controls are labelled; colour choices always show values and contrast results in text.
Reduced motion: previews swap without transitions.
Licence: studio source MIT; what the visitor makes is theirs.
Phase II reuse: CSS device frames (Biluxr pattern) for website previews; paper material and
the "Example data" labelling convention.
Commercial path: one line at the end of an export, "Want this taken further by people who do
it for a living? Branding at Ascervon", linking to the branding service. No pop-ups.

## 2. The five kits

Each kit is a complete, original identity system for a fictional business, made to the
standard of a real engagement, and published as a page and a download.

**Every kit contains:** a positioning paragraph (fictional); a wordmark and mark drawn by us
(SVG, light and dark); palette with roles, values and contrast pairs; type system (OFL
families only, with licence files); a grid and layout principles; imagery direction drawn or
rendered by us (no stock); voice and three sample lines; applications (business card,
letterhead, social set, website hero, email signature, and one industry-specific object);
DTCG tokens, CSS variables; a guidelines PDF built from template M2; a ZIP of all sources.
**Every artefact** carries "Fictional brand · example by Ascervon Labs".

| # | Kit | Industry | Idea | Palette (working values) | Type (OFL) | Signature application | Phase II world it sits beside |
|---|---|---|---|---|---|---|---|
| K1 | **Teskwell** | Grid-scale battery storage hardware | "Stored daylight": the identity is a charge curve; the mark is a cell drawn as a stacked bar that fills with state | Graphite `#1b1d1f`, cell white `#f2f1ec`, charge amber `#f2a516`, grid blue `#2c5d8f` | Archivo (expanded for display), IBM Plex Mono for specifications | An equipment nameplate and a site hoarding panel | Engineering |
| K2 | **Marrowby** | Neighbourhood bakery and café group | "Baked this morning": hand-set timetables of what comes out of the oven when | Crust `#7a3e1d`, flour `#f6efe2`, rye `#3b2a20`, sour cherry `#b3263a` | Newsreader (display optical size), Schibsted Grotesk | Bread bags, a daily oven board, a loyalty card | Editorial, Commercial |
| K3 | **Fenholm** | Architecture practice | "Drawn to be built": an identity made from the practice's drawing conventions (section lines, north points, title blocks) | Architectural white `#f3f2ee`, drawing ink `#16181a`, survey red `#c8452f`, concrete `#a7a39b` | Archivo (narrow widths), Newsreader for essays | A drawing title block, a project board, a site sign | Engineering, Editorial |
| K4 | **Quillmere** | Treasury software for small finance teams | "Every figure has a source": numbers set in tabular type, each with a footnote mark leading to its origin | Ledger navy `#14213d`, paper `#faf8f3`, reconcile green `#2f7d5b`, variance vermilion `#d64a2b` | Schibsted Grotesk with tabular figures, IBM Plex Mono for amounts | A product dashboard hero, a monthly statement, an onboarding email | Commercial |
| K5 | **Halvarre** | Small-batch skincare from the north | "Cold light, few ingredients": a restrained apothecary system with a label grid that lists every ingredient | Snow `#f4f4f1`, spruce `#23362f`, lingonberry `#9e2a3a`, birch `#d8cdb8` | Newsreader (text and display), Archivo (light, wide) for labels | A bottle label and carton, a shelf card, a product page | Luxury, Creative |

Palette values are working values: each kit's final palette is contrast-tested (WCAG 2
pairs published in the kit) and checked for colour-vision separation before release.

### What each kit is for

- **For designers**: a complete reference of how an identity system holds together across
  applications, with editable sources.
- **For developers**: tokens and CSS that drop into a project, and a site hero built with
  Ascervon UI components.
- **For founders**: an example of what a finished identity includes, and a vocabulary to
  brief a designer with.
- **For Ascervon**: the clearest public demonstration of the branding practice without using
  any client's work.

### Distinctiveness

The common free "brand kit" is a palette, two fonts and a logo on a mockup. These kits ship
the system (roles, rules, grid, voice, tokens) and the reasoning, so they teach as well as
look good. And because the studio uses the same engines, any visitor can open a kit in the
studio and change it ("Open in studio"), which makes the kits a starting point rather than a
showcase.

## 3. Production rules

- Marks are drawn by us from first principles; no stock icons, no generated logos, no
  traces of real marks.
- Imagery is typographic, drawn, procedural (playground P4) or rendered by us; no stock
  photography; no AI-generated photography presented as real.
- Packaging and objects are generic forms we model; no real product shapes or retailer
  imagery.
- Kits are reviewed by the founder before publication, like the flagships.

## 4. Name checks (13 Dec 2026)

A general web search for each exact name, in quotes. Method limits: one search engine, no
trademark registry, no company register; phase 1 repeats the check against public trademark
and company registers before publication.

| Name | Result |
|---|---|
| Teskwell | No result for the exact name; only differently spelled names |
| Marrowby | No result for the exact name; nearby place names (Garrowby, Moorby, Harrowby) |
| Fenholm | Searched 15 Dec (doc 20 section 6): no exact match; nearest Fenholme Limited (UK property letting) and Holm-named architecture practices abroad |
| Quillmere | No result for the exact name; game characters with different names |
| Halvarre | No result for the exact name; Nordic given names and a game character with different spellings |

## 5. Later kits

Release 2 candidates, chosen to cover industries the commercial site serves: a dental
practice, a regional logistics firm, a members' club (Luxury), an independent publisher, a
B2B SaaS product. Each needs its own name check.
