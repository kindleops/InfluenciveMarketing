# Homepage creative storyboard (superseded, see HOMEPAGE-EVOLUTION.md)

Directive: "Homepage Executive Creative Review" (§02–§11).

**Status:** proposal only. Nothing here is built on the homepage until the founder selects a hero concept and approves the sequence. The three hero prototypes were at `/preview/home/concept/a`, `/b` and `/c`; they were retired from the build in Wave 1 and are kept in git history (restore from 8ee4138).

## The diagnosis this answers

The current preview, `/preview/home`, has 16 sections.
- Almost all of them sit on near-black.
- Almost all open the same way: a small label, a white headline line, then a grey headline line, then a grey lead.
- Almost all are followed by a dark panel with pills, a transport bar, a run log and small mono labels.

The result is technically rich and visually monotonous. About 17 players use one interface vocabulary.

The founder's instruction: transform the existing experience, add nothing, and make every section earn its place.

## The shape: nine chapters, not sixteen sections

Every piece of content the earlier directive required is kept, but merged into fewer, stronger chapters:
- Illustrative Runs, Flows in Motion, the engineering showcases and Product Transformation;
- Production, Not Demos, with its line "Impressive in a meeting is easy. Reliable on a Tuesday is what works.";
- the six safeguards, with the line "A confident wrong answer at scale costs more than the work it's saved.";
- integrations, Straight Answers and conversion.

| # | Chapter | Absorbs (current sections) | Ground | Typographic voice | Energy |
|---|---|---|---|---|---|
| 0 | **Hero** (selected concept) | Hero, "Built with" marquee (moves to ch. 3) | depends on concept | concept-specific | high |
| 1 | **Three practices** | Build · Automate · Grow pillars, "Every team has work" | architectural ivory | editorial serif display, wide sans labels | still → building |
| 2 | **The intelligence environment** (AUTOMATE) | Illustrative Runs, "The model decides the route" (becomes the permission-boundary moment), Flows in Motion (becomes the synchronised applications) | obsidian with deep cobalt light | precise architectural sans, mono only in the inspector | high |
| 3 | **Inside your stack** | Integrations, "Built with" | neutral graphite, machined metal | small, exact, quiet | stillness |
| 4 | **The engineering studio** (BUILD) | Front-end build, Back-end trace, Pipeline | ivory studio (front end) → blueprint obsidian (back end) | engineering sans; code in Plex Mono | high |
| 5 | **Transformation** | Product Transformation | warm ivory with an editorial grid | serif with italics, one cinematic sequence | cinematic |
| 6 | **Reliable on a Tuesday** | Production, Not Demos; Six safeguards | brushed-metal graphite | monumental quote; six safeguards as one precision instrument | stillness → one demo |
| 7 | **Before you commit** | How we work (Cadence), Straight answers, FAQ | ivory paper | editorial Q&A in serif; process as a timeline | calm |
| 8 | **Closing** | Conversion ("ways"), footer | obsidian returning to the hero's material | monumental BUILD. AUTOMATE. GROW. | brand moment |

## Visual rhythm (§02)

The colour sequence alternates complexity with stillness, and dark with light:

`obsidian → ivory → obsidian and cobalt → graphite → ivory and blueprint → ivory → metal → paper → obsidian`

- No two adjacent chapters share a ground.
- Each change of ground is a designed transition, not a hard edge:
  - the hero's light falls onto the ivory of chapter 1;
  - the cobalt of chapter 2 condenses into the graphite band;
  - the studio lights of chapter 4 dim into the blueprint;
  - the closing returns to the hero's material, so the page ends where it began.
- Scroll-driven transitions use `animation-timeline: view()` where supported, and cut cleanly under reduced motion.

## Chapter treatments

### 1. Three practices (§03)

Replaces three identical rectangular cards with three visual worlds on one interactive surface:
- **BUILD:** an architectural drawing that resolves into a real interface. It draws in fine lines on ivory, then fills with material.
- **AUTOMATE:** a field of linked nodes in obsidian glass, with cobalt light passing between them.
- **GROW:** a market landscape (search demand as terrain, channels as currents) in warm graphite and ivory.

Interaction:
- Choosing a practice expands its world to the full width, and the other two recede to thin edges.
- The relationship is shown by motion: an object built in BUILD becomes an input in AUTOMATE, and AUTOMATE's output feeds GROW.
- "Every team has work" becomes a quiet line of team names under the worlds, not its own section.

### 2. The intelligence environment (§06)

The agent workflow stops looking like a debugger:
- The primary view is spatial. Agents are distinct roles in a space, and a task physically travels between them.
- Permission boundaries are drawn as real thresholds, and a person's approval is a visible gate.
- The outcome is stated first, in plain language. For example: "Enquiry qualified, reply drafted, call booked, owner approved."
- Logs, the run inspector and controls move to a secondary "Inspect" view, one click away and never on the primary surface.
- The route fork becomes the moment the task meets a permission boundary.
- Flows in Motion becomes the layer of synchronised applications the agents act on: real CRM, calendar and messaging products, each art-directed (see §04 below).
- Simulation disclosures stay.

### 3. Inside your stack

- A graphite band in a precision-machined metal finish, holding the integration logos and the stack.
- One live element: a single sync, drawn as a line between two machined ports, instead of a box of rows.

### 4. The engineering studio (§05)

**Front end.** The synchronised editor, browser preview and phone preview stay. What changes:
- The sample application is upgraded to a product a sophisticated buyer would want. The proposal is a hospitality group's guest app and booking console, with photography-grade imagery from the Room 304 pipeline and an editorial serif.
- The opening frame is the finished app, never a blank browser. The build then rewinds to show how it was assembled, and plays forward.

**Back end.** It gets its own treatment, a blueprint:
- obsidian with fine engineering line work;
- services drawn as architectural plans;
- a request travelling through them as light;
- statements and retries annotated like a technical drawing.

It does not reuse the front-end workspace.

**Pipeline.** Becomes a slim, precise strip between the two, not a third panel.

### 5. Transformation

- Kept as the cinematic sequence the creative review called the strongest.
- Set on warm ivory with an editorial grid.
- The before/after becomes a true drag-compare: arrow keys move it, and the autoplay is kept.

### 6. Reliable on a Tuesday

- The monumental quote is set large and alone, in a moment of stillness.
- The six safeguards become one precision instrument: six machined dials or facets on a single object, not six identical cards.
- Each safeguard opens a short, specific demo on request, instead of six running at once.
- The Tuesday incident replay is one of those demos.
- The line "A confident wrong answer at scale costs more than the work it's saved." stays as the chapter's caption.

### 7. Before you commit

- An ivory paper chapter in editorial serif.
- The process is a horizontal timeline drawn as a line.
- Straight answers and the FAQ are one typographic Q&A, set like a well-designed interview, with disclosure details.
- No cards, no pills.

### 8. Closing (§09)

The memorable brand moment:
- The hero's material returns at full scale, with **BUILD. AUTOMATE. GROW.** set monumentally.
- The "What do you need help with?" chip picker from the live site is restored, as a refined selector routing to `/start?need=`.
- "Start a project" stays the primary action, and a consultation path is offered.

The footer keeps every link, with stronger typography and hierarchy, and stays an accordion on phones.

## The example interfaces (§04)

Each product shown anywhere on the page is separately art-directed:

| Product | Where | Art direction |
|---|---|---|
| CRM / pipeline | ch. 2 (synchronised apps) | light, airy, Schibsted Grotesk; dense, elegant table with avatars from initials |
| Intelligence environment | ch. 2 | obsidian and cobalt, spatial, large type; inspector in mono |
| Analytics / growth | ch. 1 GROW, ch. 2 | warm graphite, fine-line data visualisation, serif numerals |
| Engineering workspace | ch. 4 | the editor theme stays, refined: larger type, fewer panels |
| Mobile guest app | ch. 4 | ivory, editorial serif, photographic imagery |
| Automation environment | ch. 2 | node canvas in ivory line-work, not a dark grid |
| Research tool | ch. 6 (citations safeguard) | paper-like, footnoted, set like a journal |
| Customer portal | ch. 5 | the existing portal recreation, refined |

Rule: no two products share a typeface pairing, a background, or a layout grid.

## Typography and copy (§07)

- The white-then-grey two-tone headline is retired as the default. It can appear at most once on the page.
- Each chapter has its own voice:
  - monumental wide Archivo for the hero and closing;
  - Newsreader serif with italics for the editorial chapters;
  - architectural sans for engineering;
  - Plex Mono only for exact machine text.
- Headlines are rewritten to drop the repeated "X. Y." rhetorical pairs. Copy states what happens and for whom, in plain language.
- The small mono eyebrow above every headline is removed. Chapters are identified by their visual world instead.

## Visual assets (§08)

Original, offline-rendered material, using the Room 304 render pipeline and quality bar:
- the hero sculpture, or editorial imagery, depending on the concept;
- the hospitality app's imagery;
- the machined metal of chapter 3;
- the six-facet instrument of chapter 6;
- the closing material.

Every asset ships as poster-first AVIF/WebP/JPEG, with a designed still for reduced motion.

## Noise removal (§10)

Target counts for the finished page, against the current preview:

| | Now | Target |
|---|---|---|
| Sections | 16 | 9 |
| Visible transport bars | ~17 | ≤ 3 (others move to Inspect views or are user-initiated) |
| Pill rows | ~10 | ≤ 2 |
| Mono eyebrow labels | 16 | 0–2 |
| Mobile length (390 px) | ~30,000 px | ≤ 18,000 px |

The hero-variation switch stays confined to the private preview.

## Sequence of work after selection

1. Build the selected hero at production quality, then run the creative and technical reviews.
2. Chapters 1 and 8 (the bookends), so the page's identity is fixed early.
3. Chapter 2, then 4, then 5, then 6, then 3 and 7.
4. Full creative review, technical review, regression, and recordings of every chapter at desktop and mobile, including reduced motion.

Nothing is deployed and nothing is purchased.
