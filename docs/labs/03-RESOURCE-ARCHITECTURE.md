# 03 · Prioritised resource architecture

Status: proposal for founder review.

## 1. The six divisions, evaluated

Directive §01 asks us to evaluate the six proposed divisions, not to assume all six. Verdict:

| Division | Keep? | Release 1 role | Why |
|---|---|---|---|
| **Ascervon UI** | Yes, lead division | 24 components | Developers install and return for new releases; every install puts our engineering in a codebase. The strongest proof of creative engineering, and the closest to the commercial services (front end, design, AI interfaces). |
| **Ascervon Tools** | Yes | 8 tools | Highest organic search potential; utilities are revisited (doc 11). Mostly cheap to run because they are browser-only. |
| **Ascervon Brand Studio** | Yes, scoped | 5 fictional kits plus a studio with palette, type, tokens and previews | Unique among the competitors studied (doc 01): component libraries do not do brand, brand tools do not export code-grade tokens. Closest path to branding engagements. Logo *generation* is out of scope (identity is a separate engagement and generated logos would undercut it). |
| **Ascervon Playgrounds** | Yes | 4 playgrounds | The shareable layer: they make Labs enjoyable and spread through screenshots and links. Each one also powers a tool or component (they are not orphans). |
| **Ascervon Templates** | Yes, small | 5 templates | Only resources with real editable source and a clear job. The directive forbids padding with generic PDFs, so release 1 is small on purpose. |
| **Ascervon Academy** | Yes, later | None in release 1; each resource page carries its own "how it works" | A tutorial programme needs a publishing rhythm we cannot yet commit to. The site already has guides, playbooks and insights; Academy must not duplicate them (decision D9). |

## 2. Prioritisation method

Each candidate in doc 02 is scored 1 to 3 on six criteria. The release list is the top of
each division's ranking, cut to quality the team can sustain.

| Criterion | 3 means |
|---|---|
| **Audience pull** | Evidence that people look for it (doc 01, doc 11: competitors, community requests, library downloads). Unverified demand scores 1. |
| **Distinctiveness** | We can make something visibly better or different, not a reskin. |
| **Feasibility** | Runs in the browser with permissively licensed libraries and no server state. |
| **Running cost** | Static only; no per-use server cost. |
| **Commercial adjacency** | Leads naturally to a service Ascervon sells. |
| **Phase II reuse** | Builds on an engine already proven in Stage 3 (Appendix A). |

## 3. Division identities (proposals, pending founder and identity review)

Each division has its own typographic and colour system within the Ascervon family, as the
directive asks (§11). None of these is a logo; each division name is set in type. The
corporate accent (ultramarine, provisional) appears only in the Labs bar and on primary
actions, as on the rest of the site. Accents below are working values to be contrast-tested
and checked against the nineteen product-world accents before use.

| Division | Field and material | Type | Accent | Character |
|---|---|---|---|---|
| **Labs (umbrella)** | Obsidian with a single top-left light, as the site | Archivo, expanded width for the division names | Corporate ultramarine | The building that holds the rooms |
| **UI** | Black chrome and optical glass | Archivo condensed (width around 75) for specs; Plex Mono for code only | **Spectral**: no single hue; a thin dispersion ramp used only on edges and focus | Instrument maker's catalogue: each component on its own plate, specs set like a data sheet |
| **Brand Studio** | Paper and architectural white | Newsreader display and Schibsted Grotesk | **Registration**: cyan, magenta, yellow and key used only as small printer's marks | A print studio's proofing table |
| **Tools** | Titanium | Schibsted Grotesk with tabular figures; Plex Mono for values | **Signal white on graphite**, with green for "done" only | A bench of precise instruments; result first, controls second |
| **Templates** | Paper with bookbinding cloth | Newsreader text, Archivo for labels | **Bookcloth green** (deep, low chroma) | A well-made folio: covers, spines, contents pages |
| **Playgrounds** | Full-bleed darkness; the work supplies the colour | Archivo at extreme widths and weights | **None of its own**: each playground's output is the colour | A stage: the frame disappears, the experiment fills the screen |
| **Academy** (later) | Architectural white | Newsreader text at reading sizes, Archivo headings | **Ochre** (to be checked against the Full-stack world's ochre) | An annotated textbook |

Shared across all: the self-hosted fonts already in the repository, the Stage 3 easing and
duration scale, square-cornered controls, labels that carry real metadata (version, licence,
size, last updated) and no frosted-glass cards.

## 4. Initial release (proposed)

| Division | Count | Detail |
|---|---|---|
| Ascervon UI | 24 components (from 32 specified) | Doc 09 |
| Brand Studio | 5 fictional kits, 1 studio | Doc 10 |
| Tools | 8 tools | Doc 11 |
| Playgrounds | 4 | Section 5 below |
| Templates | 5 | Section 6 below |

This sits inside the directive's proposed ranges (20 to 30 components, 5 kits, 5 to 10 tools,
3 to 5 playgrounds, a small template set), but every count is a ceiling, not a quota: an item
that does not reach the bar in review moves to the next release.

## 5. Initial playgrounds

| # | Playground | What it is and why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Licence | Phase II reuse |
|---|---|---|---|---|---|---|
| P1 | **Optical glass** | Light passes through a glass object over real typography; the visitor controls index of refraction, thickness, dispersion, roughness and light angle, and exports the result as CSS and SVG filter code (feeds tool T4 and component U1/U2) or a PNG. Distinctive: it models refraction from a bezel profile rather than offering blur sliders. | Raw WebGL fragment shader for the preview, SVG filter for the export; under 40 KB before fonts | Every parameter is a labelled slider with typed numeric input; presets are a radio group; reduced motion shows a still render and disables auto-orbit | MIT (exports are the visitor's) | GPU runtime from the monolith; raw-WebGL host from the silk; optical drawings from the agents floor |
| P2 | **Shader studio** | A GLSL fragment editor with live preview, our own preset library (fields, noise, caustics, type masks) and export as a standalone HTML file, a React component (using the Labs GPU runtime) or a PNG or short WebM. Shares through the URL; nothing is stored on a server. | Code editor kept small (a textarea with our tokenizer, not a full IDE); WebGL; under 80 KB before presets | Editor is a native textarea with screen-reader labels and error messages linked by `aria-describedby`; compile errors announced politely; reduced motion pauses time at a chosen frame, scrubbable | MIT for our presets; visitors' shaders are theirs | Raw-WebGL host; the regex tokenizer technique from `highlight.tsx` |
| P3 | **Kinetic type** | A timeline for variable-font axes (width, weight, optical size) and per-letter offsets, using Archivo and Newsreader. Exports CSS keyframes, a React component, or WebM through the browser's MediaRecorder. Distinctive: animates *the typeface's own axes*, not opacity and position. | No animation library; Web Animations API; under 60 KB | Output text stays real text in the DOM; the editor previews a reduced-motion version side by side and the export includes it | MIT; fonts OFL | Archivo variable font; the width-axis headline proof of concept in this branch |
| P4 | **Procedural backgrounds** | Fields of light, grain, contour lines, isometric grids and caustics with seed control; exports PNG at any size, SVG where the generator is vector, CSS where possible, or a component with the GPU runtime. | Canvas 2D for vector generators; WebGL for fields; under 50 KB | Seeds are typed; presets in a radio group; reduced motion renders a still and never auto-animates the preview | MIT | Isometric projection (`iso.ts`); raw-WebGL host |

Later candidates (release 2 or 3): material and 3D lighting studio (three.js), motion
timeline, spatial data editor, generative art studio, component customisation environment
(this last one is part of every component page already).

## 6. Initial templates

Only resources with editable source and a clear job. No generic AI-written PDFs (directive
§05).

| # | Template | What it is | Formats | Why it is worth publishing |
|---|---|---|---|---|
| M1 | **Project brief kit** | The questions Ascervon's own intake asks, as a fillable brief with guidance per field and a worked fictional example | DOCX, Google Docs-compatible DOCX, Markdown, print PDF | Grounded in the real intake (`/start`, Project Architect), so it is useful and leads naturally to a conversation |
| M2 | **Brand guidelines source** | A guidelines document built from HTML and CSS that reads design tokens: change the tokens, print to PDF, get your guidelines | HTML/CSS source, token JSON, sample PDF | Pairs with Brand Studio exports; no design-tool account needed |
| M3 | **Next.js starter with Ascervon UI** | A minimal App Router starter with tokens, fonts, the GPU runtime, reduced-motion contract and three components wired up | Git repository (needs authorisation to publish on GitHub), ZIP | The developer entry into the ecosystem |
| M4 | **Automation planning workbook** | Process inventory, volume and time estimates, risk and approval-gate mapping, and an ROI sheet whose formulas match tool T7 | XLSX and CSV, with a guide | Directly adjacent to the automation services; honest about assumptions |
| M5 | **Pitch and proposal deck source** | A deck whose layouts follow the Templates division's identity, with real structure (problem, evidence, plan, terms) and placeholder content clearly marked | PPTX and Keynote-compatible PPTX, PDF preview | Asked for widely; only worth doing if the layouts are excellent, which is our job |

Candidates for later: marketing plan, UI kit (as a Figma-free token-driven HTML kit), social
templates (generated from Brand Studio rather than shipped as static files), application
templates.
