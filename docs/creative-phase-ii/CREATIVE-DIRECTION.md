# Ascervon Phase II: creative direction

Status: **Designed, awaiting founder approval.** Nothing in this document is
implemented yet. Stage 3 builds six flagship prototypes from it, rendered for
founder review before any pattern spreads across the site.

Companion documents in this folder:

- `AUDIT.md`: the browser audit (route inventory, measurements, findings).
- `ROUTE-PLAN.md`: the route-by-route plan (preserve, refine, rebuild).
- `PRODUCT-WORLDS.md`: one specification per service demonstration.

Identity boundary: the definitive Ascervon logo and wordmark come from the
separate identity engagement. This direction defines the system around the
mark: grid, type, colour roles, materials, motion and composition. It does not
draw a logo, and it treats the accent colour as one replaceable token until the
identity engagement confirms or replaces it.

---

## 1. What the audit found

The full evidence is in `AUDIT.md`. In short:

- **The site reads as a well-made template.** The home hero assembles the
  generic AI-startup kit: an announcement pill, a centred tight sans headline
  whose second line fades from white to grey, a blue-violet radial glow, pill
  buttons and a floating product card.
- **One section pattern repeats everywhere.** A dotted uppercase eyebrow, a
  two-tone headline, a rounded tab bar, then three rounded cards. Measured
  across 269 routes at desktop width, a page averages about 20 card-like
  containers, 15 blurred glass surfaces and 22 radial gradients. The home page
  has 73 cards.
- **The demonstrations share one chrome.** The back-end and SEO demos (and
  most of the other seventeen) use the same dark rounded frame with
  traffic-light dots, a `name / path` breadcrumb, a "Step 1 of 10" pill, a
  scenario rail, tabs and monospace labels, under the same "SEE THE WORK"
  eyebrow. The behaviour inside differs; the product does not feel different.
- **Type has no owner.** Untuned Inter carries everything. An italic serif
  (Instrument Serif) supplies an accent line on most heroes ("So should the
  service.", "And earns the second login."). Monospace appears on 225 of 269
  pages, mostly as decoration (eyebrows, labels) rather than machine text.
- **The honest parts are the best parts.** Where a page builds its own
  illustrated world and labels it plainly ("Plate II · Wrenmoor House, a
  fictional property · Example data"), or ties a headline to a claims register
  with leader lines (fintech), the site already looks art-directed. Those
  patterns are the seed of this direction.
- **Engineering is sound.** Lab LCP mostly under 2 s, home 1.4 s, JS around
  200–255 KB per page, no console errors, no mobile horizontal overflow on any
  of the 269 routes. The redesign must keep these numbers.

---

## 2. The governing idea: the working set

Ascervon builds things that do work: software, agents, automations and growth
systems. The site should look like the documents of people who build: a
**working set**, the numbered sheets of drawings, specifications and schedules
that a building is constructed from.

This idea comes from the company, not from a trend:

- **It turns honesty into form.** A drawing set labels everything: sheet
  number, title, revision, scale, status, "not for construction". Ascervon's
  rule that every illustration is labelled ("Example data", "Illustrative",
  "Fictional property") stops being a disclaimer and becomes the visual system.
- **It explains the work.** A working set shows how something is built and how
  forces travel through it. Ascervon's products are about how work travels:
  request to response, lead to customer, task to approval.
- **It gives every page a frame and every product its own world.** The set
  supplies a constant frame (sheet header, grid, annotation style). Each sheet
  can then hold a completely different drawing.

### 2.1 What the idea produces

| Element | Working-set form | Replaces |
|---|---|---|
| Page header | **Sheet strip**: sheet number, title, revision date, status (`Live`, `Example data`, `Illustrative`), in one hairline row | Breadcrumb plus dot eyebrow |
| Section label | **Sheet reference**: `A-02 · Delivery`, carrying real information (section index, unit, date, count) | Uppercase "FEATURES" eyebrows |
| Grouping | Space, alignment and hairline rules on a visible 12-column grid | Rounded cards with borders and fills |
| Emphasis | **Leader lines and callouts** that tie a claim to its evidence (the fintech pattern) | Two-tone headlines and italic accent words |
| Illustration | **Plates**: one owned, drawn or rendered world per page, labelled as a plate | Stock glows, gradients and floating UI cards |
| Proof | **Schedules**: tables of real facts (scope, stack, timeline, status), set in tabular figures | Stat tiles and badges |
| Revision | **Redline**: the single accent, used only for action and live state | Blue-violet glow everywhere |

### 2.2 What it must never become

- Not blueprint cosplay. No cyan blueprint paper, no fake stamps, no
  architectural kitsch. The reference is a modern engineering set or a printed
  specification: precise, quiet, mostly typographic.
- Not a uniform. The sheet strip and grid are constant; what sits on each
  sheet varies completely (see `PRODUCT-WORLDS.md`).

---

## 3. Typography

### 3.1 Recommendation

**System B, "Architectural", adjusted: Archivo + Newsreader + IBM Plex Mono.**
All three are SIL OFL 1.1: free for commercial use, self-hostable and
modifiable. Newsreader is already self-hosted in the repository.

| Role | Family | Why |
|---|---|---|
| Interface, statements, display | **Archivo** (Omnibus-Type), variable width 62–125 and weight 100–900 | The width axis is the system's best tool. One family lets each product world speak differently (condensed for a dense console, expanded for a brand specimen) without adding fonts. Expanded heavy weights give monumental sheet numbers. It is not associated with any one company. |
| Argument, essays, case narrative, pull quotes | **Newsreader** (Production Type), optical size 6–72 | Already in use for research. The display optical size gives sharp contrast at headline sizes; the text size reads well at 18–20 px. |
| Machine text only | **IBM Plex Mono** | Code, versions, hashes, timestamps, coordinates, units. Seven weights and spec credibility. Replaces Geist Mono, which is tied to Vercel's identity. |

**Retired:** Instrument Serif (the italic accent cliché, and another studio's
brand face) and Inter as the identity face. Inter may remain only as a
fallback stack entry, never loaded.

**Alternative to present beside it:** System A, Schibsted Grotesk + Newsreader
+ IBM Plex Mono. Schibsted Grotesk has more distinctive letterforms (a, g, R)
but no width axis, so product worlds would rely more on size and weight.

Both systems are rendered as specimens in the Creative Audit Studio so the
founder can compare them before Stage 3.

### 3.2 Setting rules

- **Three families, one job each.** Mono is never used for eyebrows, buttons
  or decoration.
- **Scale by role, not by size.** Roles: `sheet-number`, `statement`,
  `feature-headline`, `section-intro`, `body`, `caption`, `spec-label`,
  `spec-value`, `machine`.
- **Display jumps sharply; text steps gently.**
  - Text: 14 / 16 / 18 / 20 / 24.
  - Display: 32 / 48 / 72 / 112 / 168 px at desktop, fluid with `clamp()`.
- **Spacing.**
  - Display tracking −0.02 to −0.035em; mono and small-cap labels +0.02 to
    +0.05em.
  - Leading 0.95–1.05 for display, 1.5–1.6 for text; measure 60–72ch.
  - `text-wrap: balance` on headlines, `pretty` on paragraphs.
- **No two-tone headlines.** A headline is one colour. Hierarchy comes from
  scale, weight and width.
- **No decorative italic.** Italic is for emphasis and titles of works.
- **Tabular figures** wherever numbers line up: schedules, metrics, timers,
  prices in the private apps.
- **Performance budget.** Subset each family to Latin and keep at most two
  WOFF2 files on the critical path (Archivo roman; Newsreader roman only on
  pages that open with serif text). Use metric-matched fallbacks
  (`size-adjust`, `ascent-override`) so swapping causes no layout shift.

---

## 4. Colour and light

### 4.1 Fields

The site uses two fields, chosen per page by the page's subject, not
alternated for rhythm.

- **Obsidian** (engineering, agents, private apps): base `#0E0F11`, with a 2–3%
  luminance gradient that follows one light direction across the whole site
  (top left). Never pure black.
- **Architectural white** (planning, editorial, research, most industries):
  base `#F3F2EE`, with the same light direction. Hairlines at 8–12% ink.
  Never pure white.

### 4.2 Ink and accent

- Neutrals tuned in OKLCH, slightly warm, so obsidian and white sit together.
- **One brand accent, "redline"**: a vermilion used only for primary action,
  live state and revision marks. It never appears as a glow, a gradient or a
  background wash.
  - Working value `oklch(0.64 0.19 35)`, to be confirmed by the identity
    engagement. The system reads it from one token, so replacing it is a
    one-line change.
- **Status colours** (good, warning, critical) stay separate from the accent
  and always ship with an icon and a label.
- **Product accents** belong to the product worlds (section 7), never to the
  brand. No product world uses redline.

### 4.3 Retired

- The blue-violet radial glow.
- Spectral cyan, violet and gold as decoration.
- White-to-grey headline fades.
- `backdrop-filter: blur()` glass panels, except where real content sits
  behind a sticky element (the header) and needs legibility.

---

## 5. Materials

The rule: a material is read through how it handles light, never through
colour plus blur. Each page has at most one hero material.

| Material | Where | How |
|---|---|---|
| **Obsidian** | Engineering and agent worlds, private apps | CSS: near-black plane, a narrow specular band at the site's light angle, a 1 px inner top highlight, no outer glow. For a hero object, an offline-rendered still or short pre-rendered clip. |
| **Architectural white** | Editorial, research, industries, planning products | Almost entirely CSS: off-white planes, contact shadow plus one long soft directional shadow, occlusion where planes meet, hairline edges. The cheapest material and the least used on the web. |
| **Titanium** | Managed services, operations, the client workspace | Warm mid-grey with micro-striation at 2% or less contrast and an anisotropic highlight. Used for instruments and controls, not large fields. |
| **Paper** | Documents inside product worlds (proposals, emails, policies, guest cards) | Off-white with a contact shadow, a slight rotation of 1° or less where it is a physical object, and type set like print. The hospitality guest card already does this well. |
| **Optical glass** | One object only: the Ascervon Intelligence entry point | A clear lens shape with Fresnel edges and one sharp specular streak, pre-rendered. No frosted blur. |

---

## 6. Composition

- **One idea per page.** Every hero states one thing and shows one proof of it
  at legible scale.
- **A declared grid.**
  - 12 columns at desktop, 6 at tablet, 4 at phone, with a fixed gutter.
  - Grid guides become visible only at sheet boundaries (a hairline with
    registration ticks), like the edge of a drawing.
  - Each page may break the grid once, on purpose.
- **Asymmetry by default.** Headlines hang from column 1 or 2, not centred.
  Proof sits in a different column span, not in a matching card.
- **Varied density.** Pages alternate a quiet sheet (one statement, generous
  space) with a dense sheet (schedule, product, evidence). No uniform section
  padding. No row of three cards unless three discrete, clickable objects
  exist.
- **Cards only for objects.** A card is something you can open, select or act
  on. Groups of text are grouped by space and rules.
- **Real metadata only.** Every label carries information: index, date, unit,
  status, count, location. No "WHY US".

---

## 7. Product worlds: the demonstrations

Each service demonstration becomes a distinct product with its own name, core
verb, native interface primitive, layout logic, type inflection, accent and
material, and real behaviour (including failure and undo). Full specifications
are in `PRODUCT-WORLDS.md`. Summary:

| Service | Working name | Verb | Primitive | Layout | Field and accent |
|---|---|---|---|---|---|
| Back-end engineering | Traceline | trace | Request trace waterfall with spans | Full-width horizontal time axis; payload drawer below | Obsidian, phosphor green |
| Front-end engineering | Breakpoint | resize | Live component on a resizable canvas with rulers | Centred canvas, drag handle, budget gauge in the margin | Architectural white, ultramarine |
| Full-stack | Section | ship | Vertical section cut through database, API and interface | Tall section drawing, one change travelling down | White, ochre |
| AI agents | Foreman | delegate, approve | Work log with tool calls and a hard approval gate | Document column with policy marginalia | Paper, amber (gate) |
| Custom AI | Benchmark | evaluate | Evaluation matrix: cases × versions, pass and fail cells | Dense table filling the grid | Obsidian, cyan-white |
| Workflow automation | Routing | route | Swimlane process graph | Full-bleed horizontal canvas | White, teal |
| Integrations, APIs, webhooks, MCP | Patchbay | connect, map | Field mapper plus signed webhook delivery log | Split console: source left, destination right | Obsidian, copper |
| Cloud | Edge | deploy | Region topology with a staged rollout | Map with a rollout timeline | Obsidian, ice blue |
| SEO | Crawl | audit | Site tree crawl with issue annotations | Left-to-right tree diagram | White, forest green |
| Answer-engine optimisation | Citation | cite | Answer with footnoted sources | Serif document with footnote apparatus | Paper, oxblood |
| Local SEO | Gridmap | locate | Geo-grid rank map with listing card | Full-bleed map | White, map green |
| Paid media | Allocation | allocate | Budget allocation with response curves (illustrative) | Instrument panel | Titanium, signal orange (not redline) |
| Email and lifecycle | Sequence | sequence | Journey timeline with emails rendered at real size | Timeline with paper emails | Paper, plum |
| Social and content | Calendar | schedule | Editorial calendar with per-platform previews | Month grid plus preview stack | White, coral |
| Conversion rate optimisation | Split | test | A/B variants with a sequential test readout | Side-by-side variants | White, indigo |
| Marketing automation | Qualify | qualify | Scored lead list with reasons | Scored list (ledger) | Obsidian, lime |
| Analytics | Query | query | Query editor with a defined-metric chart | Editor above, chart below | Obsidian, sodium yellow |
| Web and product design | Canvas | compose | Design canvas with layers, grid and tokens | Canvas with layer panel | White, magenta |
| Branding | Specimen | specify | Living identity specimen: type, colour, usage | Expanded-width specimen sheet | Paper, ink black |

Accents are working values, validated for contrast and colour-vision
separation before Stage 3. Names are working names for internal reference.
Whether they appear publicly is a founder decision, and none of them is a
trademark claim.

**Removed from every demo:** traffic-light window dots, the `name / path`
breadcrumb, the "Step N of 10" pill, the shared scenario rail and the shared
"SEE THE WORK" eyebrow. What stays shared is invisible: the simulation engine,
accessibility rules, reduced-motion behaviour, keyboard support and the
"Simulated" label, which is set in the sheet strip.

---

## 8. Industries

Each industry page is one sheet with one owned plate, a world drawn for that
industry and labelled as fictional:

- Hospitality: a property elevation with a guest card. **Preserve and refine.**
- Fintech: a claims register with leader lines. **Preserve and refine.**
- Every other industry gets its own primitive, for example:
  - law firms: a matter intake docket;
  - dental and medical practices: a day sheet of appointments;
  - home services: a dispatch board;
  - e-commerce: a product page and order timeline;
  - real estate: a listing sheet;
  - B2B SaaS: an activation funnel drawn as a section;
  - multi-location: a location schedule;
  - healthcare: a referral pathway;
  - professional services: an engagement letter.

All of these are fictional examples, labelled as such. Refinements apply to
every industry:

- one headline colour, with no italic accent line;
- Archivo and Newsreader instead of the retired faces;
- the sheet strip replaces the breadcrumb;
- calls to action become square-cornered buttons with the redline accent on the
  primary action only.

The service-by-industry pages inherit the industry's plate and the service's
product world, rather than a shared template.

---

## 9. Portfolio: launches, not case cards

Each portfolio entry is presented as a product launch: the product's own
identity sheet (name, what it does, for whom, status), then a schedule of facts
(scope, stack, timeline, Ascervon's role), then the product at legible scale.

- **Only founder-approved assets are published.** The portfolio studio holds
  approvals. Anything unapproved stays private.
- **Real products** (AGNTEI, SignPro, and others as approved) state their real
  status honestly (for example "In development", "Private beta").
- **Illustrative engagements** ("The growth engine", "The operating layer",
  "The product surface", "The relaunch") are labelled as illustrative
  compositions, not client work.
- No invented metrics, clients or testimonials. Where there is no number,
  there is no number.

---

## 10. Home and navigation

### 10.1 Home

One governing idea: **work that gets done, and holds.**

1. **Sheet 00 (hero).** The statement, set large in Archivo on obsidian.
   Directly beneath it is a working sandbox at legible scale: the visitor picks
   a task, watches an agent do it step by step, and the run stops at a real
   approval gate. It is labelled "Simulated · example data". There is no
   announcement pill and no glow.
2. **Sheet 01: Index of capabilities.** A typographic index of the nineteen
   product worlds, grouped Engineering, Intelligence, Growth and Design. Each
   row gives the name, verb and one line. Hover or tap previews the product's
   primitive in a fixed viewer. No cards.
3. **Sheet 02: How work moves.** One scroll-linked drawing, the only
   scroll-linked moment on the page: a request travels through an Ascervon
   system (intake, agent, software, human approval, done).
4. **Sheet 03: Launches.** Approved portfolio entries as launch sheets.
5. **Sheet 04: Terms of work.** How engagements run (classifications,
   milestones, managed terms), as a schedule, without prices unless approved.
6. **Sheet 05: Start.** The Project Architect entry and Ascervon Intelligence.

### 10.2 Navigation

The header holds today:

- Services ▾, Solutions, Industries, Work, Research, Answers and About;
- a search box, Ask, Sign in and Start a Project.

**Proposed primary navigation:** Capabilities ▾, Industries, Work, Thinking
(research, answers, guides) and Company.

**Utilities:** ⌘K search, Ask (Intelligence), Sign in and "Start a project".

The Capabilities menu becomes an **index sheet**: four typeset columns of
product names with verbs, a hairline grid and the sheet strip. It has no icons
and no cards, and it is fully keyboard navigable.

On mobile, the menu is a full-height sheet with the same index and the
utilities pinned to the bottom within thumb reach.

---

## 11. Motion

Stillness is the default. Every motion answers "what changed?" or "where am I?"

| Token | Duration | Use |
|---|---|---|
| `--dur-micro` | 140 ms | Hover, press, toggle |
| `--dur-ui` | 240 ms | Panels, tabs, menus |
| `--dur-reveal` | 560 ms | Content arrival, once, at a meaningful threshold |
| `--dur-hero` | ≤ 1,200 ms total | At most three staged beats |
| `--stagger` | 50 ms | Capped at six items; larger groups reveal as one |

Easing:

| Curve | Value |
|---|---|
| Entrance | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Standard | `cubic-bezier(0.65, 0, 0.35, 1)` |
| Exit | `cubic-bezier(0.7, 0, 0.84, 0)`, about 30% faster than the entrance |

Rules:

- **Signature motion: the leader line.** A hairline draws from a claim to its
  evidence (or from a request to its result) in `--dur-reveal`. It is the
  site's one recognisable gesture.
- **Scroll-linked motion only where scroll is the story.** One per page at
  most, using CSS scroll-driven animations behind
  `@supports (animation-timeline: view())`, and showing the end state without
  them.
- **Retired:**
  - fade-up on every block;
  - infinite marquees;
  - looping fake cursors used as the only proof;
  - tilt and magnetic hover effects.
- **Reduced motion.** Travel becomes a crossfade of 150 ms or less, scrubs show
  their key frame, and ambient loops pause. Anything moving longer than 5 s
  has a visible pause control.
- **Route changes.** The View Transitions API, with the sheet strip as the
  shared element.

---

## 12. Micro-interactions

- Buttons: square-cornered (radius 2–4 px), with a press state that moves 1 px
  and darkens the edge, and a focus ring in redline at 2 px offset.
- Links in text: underline offset 0.18em, thickening on hover.
- Copyable machine text (hashes, endpoints, commands): click to copy, with a
  "Copied" confirmation in the sheet strip.
- Form fields: label above, a hairline underline field, and errors in plain
  language under the field.

---

## 13. Copy

- **Banned words and phrases.** The repository's banned-copy list stays in
  force; prose avoids the "%" sign and the word "percent".
- **No triads.** Statements make one claim, specific enough to check.
- **Headlines.**
  - Short, declarative, one colour, one sentence where possible.
  - No "X. And Y." accent constructions.
- **Labels carry information or are removed.**
- **Every illustration says what it is** in the sheet strip: "Simulated",
  "Example data", "Fictional property", "Illustrative composition".

---

## 14. Mobile (360, 390, 430, 768)

- **Recompose, don't shrink.** Each product world defines its own phone
  composition. For example:
  - Traceline becomes a vertical span list with a tap-to-expand payload;
  - Gridmap becomes a map with a bottom sheet;
  - the Canvas layer panel becomes a segmented control.
- **Type.**
  - Display 40–56 px with rewritten line breaks.
  - Body 17 px; gutters 16 px at 360–430 and 24 px at 768.
- **Touch.**
  - Every hover has a tap equivalent.
  - Horizontal rails show the next item partially.
  - Touch targets are at least 44 px.
- **Navigation.**
  - Primary actions sit within thumb reach.
  - The sheet strip collapses to sheet number and status.
- **Scroll.**
  - Scroll-linked drawings become tap-to-play sequences with captions.
  - No scroll hijacking, and touch scrolling stays native.

---

## 15. Engineering guardrails

- Keep or beat today's lab numbers: LCP under 2 s on key pages, no layout
  shift from fonts, JS per page at or below today's.
- Animate only `transform` and `opacity`, from one shared animation loop that
  pauses off screen and when the tab is hidden.
- Use `content-visibility: auto` on long sections below the fold.
- Every visual has an accessible name. Every demo is operable by keyboard and
  usable under reduced motion.
- The existing e2e suite, brand-consistency checks and banned-copy checks stay
  green. New visual regression snapshots are added per flagship.

---

## 16. Execution

| Stage | Output | Gate |
|---|---|---|
| 1. Audit | `AUDIT.md`, captures, recordings, scorecards | Complete |
| 2. Direction | This document, `ROUTE-PLAN.md`, `PRODUCT-WORLDS.md`, Creative Audit Studio | **Founder review** |
| 3. Flagship prototypes | Home, back-end (Traceline), AI agents (Foreman), SEO (Crawl), one industry, one portfolio launch, rendered at desktop and phone | **Founder approval before propagation** |
| 4–8. Propagation | Remaining product worlds, industries, portfolio, page families, private apps, mobile, QA | Per-family review in the studio |

Nothing ships to production, no DNS changes, no paid services and no
unapproved portfolio assets as part of this work.
