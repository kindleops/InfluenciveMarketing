# 09 · Initial component collection (Ascervon UI)

Status: specification for founder review. 34 components are specified; **27 are proposed
for release 1** (marked R1). The other seven are release 2, mostly because they depend on
flagship approval ("signature" pieces, Appendix A) or need more research.

## 1. What every component ships with

Directive §02 lists ten requirements. Each one maps to a concrete artefact:

| Requirement | Artefact |
|---|---|
| Live interactive demonstration | Server-rendered first frame, hydrated demo, opened in a populated state |
| Real-time customisation | Controls generated from the component's typed props; state shareable through the URL |
| Source code | The exact registry files, highlighted at build time |
| Installation | `npx shadcn@latest add https://ascervon.com/labs/r/<slug>.json`, the namespace form, and manual copy |
| Dependencies | From the manifest, with each dependency's licence |
| Responsive behaviour | Demo at three container widths (the component's own breakpoints are container queries, not viewport media queries) |
| Accessibility | Keyboard map, roles, live-region behaviour, screen-reader notes, axe-core result |
| Reduced motion | The designed still state shown beside the animated one, and what changes |
| Performance | Measured compressed JS, dependencies, GPU use, DPR cap, idle cost, off-screen behaviour |
| Licence | MIT for all component code (doc 07), stated on the page and in the files |

All components: React 19 client components where interactive (server components where not),
styled with a CSS Module over `--a-*` custom properties, no Tailwind requirement, no
animation library unless stated. Interactive primitives (dialogs, menus, sliders) sit on an
accessible unstyled library chosen in phase 1 (doc 05 §3.1). **Licence for every row below:
MIT.** Budgets are compressed JS for the component itself, excluding React.

## 2. The collection

### A. Optics and materials

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U1 | **Refraction lens** | A lens that magnifies and bends whatever lies beneath it (text, images, UI), draggable or anchored. Refraction is computed from a lens profile, not faked with scale. Tiered: WebGL refraction of a captured layer where available; SVG displacement in Chromium; magnification only elsewhere, each tier documented. | None; under 8 KB (SVG tier), plus GPU runtime (under 6 KB) for the WebGL tier | Lens movable by arrow keys; content under it remains in the DOM and readable; reduced motion disables inertia and follow-cursor, lens stays where placed | Biluxr loupe geometry (pattern), GPU runtime (engine) | R1 |
| U2 | **Optical glass surface** | A panel of glass with bezel refraction, specular rim and dispersion at the edge, with the four-tier fallback (WebGL, SVG displacement, `backdrop-filter`, opaque) and a built-in text-contrast check that darkens the substrate when text would fail WCAG 2 contrast. The answer to "liquid glass" that tells the truth. | None; under 7 KB | Contrast enforced, not advised; `prefers-reduced-transparency` switches to the opaque tier; reduced motion freezes light movement | Agents floor optical drawings (pattern) | R1 |
| U3 | **Caustic field** | Background of light caustics as through water or glass, slow and procedural, with seed and colour controls. Written from first principles with a provenance note. | Raw WebGL, no library; under 5 KB plus GPU runtime | Decorative: `aria-hidden`; reduced motion renders one still frame at a chosen phase; pauses off screen and in hidden tabs | Raw-WebGL host from Biluxr silk (engine) | R1 |
| U4 | **Black chrome type** | Display type with an environment-reflection finish built from layered gradients in `background-clip: text`, whose light angle follows scroll or pointer. Real text throughout. | None; under 3 KB | Text remains selectable and readable by screen readers; high-contrast mode falls back to solid ink; reduced motion fixes the light angle | Footer debossed name (signature reference only, re-drawn) | R1 |
| U5 | **Spectral edge** | A hairline that splits into a narrow spectrum where light hits it: dividers, focus rings, progress edges. The UI division's identity primitive. | CSS only; under 1 KB | Never the only carrier of meaning; reduced motion removes the travelling highlight | Optics (pattern) | R1 |
| U6 | **Silk field** | Fabric under a single moving light. | Raw WebGL | As U3 | Biluxr silk (**signature**) | R2, after Biluxr approval |

### B. Cinematic heroes and kinetic typography

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U7 | **Width-axis headline** | A headline that animates the typeface's own width and weight axes, letter by letter, on entry, scroll or pointer, with no layout shift (width is reserved from the final state). Distinctive because almost every "text effect" animates opacity and position; this one uses type design. **Built as the proof of concept in this branch.** | None; under 3 KB; needs a variable font with a `wdth` axis (Archivo, OFL, self-hosted) | One accessible name for the whole line (letters are `aria-hidden` spans under a labelled element); reduced motion shows the final setting immediately | Archivo variable font (engine) | R1 |
| U8 | **Typesetter** | A headline that composes itself like metal type: letters arrive into a justified measure, spacing settles, the line locks. | None; under 4 KB | Same naming rule as U7; reduced motion shows the set line | Stage 3 easing tokens | R1 |
| U9 | **Plate frame** | The working-set frame: a labelled plate with sheet number, title, revision, status ("Example data", "Illustrative") and registration ticks, for honest illustration. | None; server component; under 1 KB | Status text is real text, not decoration | Working set from CREATIVE-DIRECTION (pattern, already approved as one component) | R1 |
| U10 | **Scroll chapter stage** | A pinned stage whose content changes by chapter as the page scrolls natively (no hijack), with a chapter rail for direct jumps. Bring your own visual (image, video, canvas). | None; under 6 KB | Rail is a list of links; every chapter's content is in the DOM and readable without scrolling effects; reduced motion swaps chapters without transitions | Monolith stage director (engine) | R1 |
| U11 | **Monolith scroll stage** | The full 3D object version of U10. | three.js, lazy | As U10 | Monolith (**signature**) | R2, after home approval |

### C. Navigation, transitions and scroll

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U12 | **Index navigation** | A header with disclosure panels holding typeset link columns and a live preview pane for the focused item; phone sheet with docked utilities. | None; under 9 KB | Disclosure pattern (buttons with `aria-expanded`, panels follow triggers, Escape closes, arrow keys between triggers); reduced motion: panels appear without movement | Stage 3 nav (pattern, re-skinned) | R1 |
| U13 | **Light-pass transition** | Route and state transitions using React's `<ViewTransition>` and the browser View Transitions API: a band of light passes and content changes under it; directional for forward and back. | React 19.3 only; under 2 KB plus CSS | Focus moves to the new main heading; reduced motion becomes an instant swap | Biluxr reel cut (pattern) | R1 |
| U14 | **Reading progress rule** | A hairline progress indicator tied to the article's actual text, with section ticks that are links. | None; under 2 KB | Ticks are a labelled list of links; the bar is `aria-hidden` | None | R1 |

### D. Controls and micro-interactions

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U15 | **Machined button** | A button with physical travel, a specular sweep at the site's light angle, and a loading state that keeps its width and announces progress. Square-cornered by default. | None; under 2 KB | Native `<button>`, visible focus, `aria-busy` while loading; reduced motion removes travel and sweep, keeps state colours | Tokens (engine) | R1 |
| U16 | **Approval gate** | A confirmation control for consequential actions (agent steps, payments, deletes): a two-stage arm-then-confirm with the consequence stated, an optional hold-to-confirm, and an undo window. | None; under 4 KB | Hold-to-confirm always has a click alternative; status announced; reduced motion replaces the fill with a text countdown | Agents human gate (pattern) | R1 |
| U17 | **Wipe comparator** | Before and after with a draggable divider; works with images, video or live components. | None; under 3 KB | Divider is a slider (`role="slider"`, arrow keys, Home and End); both states labelled | Home portal compare (pattern) | R1 |
| U18 | **Redaction field** | Shows a payload as it arrives and as a model may see it, with personal data replaced by typed tokens; toggle or hover reveals the mapping. | None; under 3 KB | Tokens have accessible names ("email address, redacted"); reduced motion: no scramble animation | Home redaction (pattern) | R1 |
| U19 | **Segmented control** | A radio group with a sliding indicator that is a real material (glass or chrome) rather than a pill. | None; under 2 KB | Roving tabindex, arrows, Home and End | Radio-keys helper (engine) | R1 |

### E. Loading experiences

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U20 | **Assembly loader** | A skeleton that draws the layout about to load as an isometric assembly, then hands off to content without layout shift. | None; under 4 KB | `aria-busy` on the region, one polite announcement when ready; reduced motion shows a static outline | Isometric projection (engine) | R1 |
| U21 | **Progress ledger** | Determinate progress as a ledger of named steps with real states (queued, running, done, failed, retried), instead of a spinner. | None; under 3 KB | Ordered list; state changes announced politely, failures assertively | Trace engine and verification panel (pattern) | R1 |

### F. AI and agent interfaces

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U22 | **Agent run log** | A streaming work log: plans, tool calls with arguments and results, citations `[S1]`, redactions, failures and retries, and approval requests inline. Designed for scanning, not chat bubbles. | None; under 8 KB | Streaming text is announced in sentences, not tokens; each step is a heading-level landmark for navigation; reduced motion: no typing effect | Agents work log (pattern) | R1 |
| U23 | **Orchestration graph** | Planner, specialists, verifier and human gate as a live SVG graph: work travels along edges, failures branch, verification closes the loop. | None (SVG); under 9 KB | A parallel accessible list of nodes and states; keyboard focus moves along edges; reduced motion: state changes without travelling light | Agents model and label anchoring (engine) | R1 |
| U24 | **Citation answer** | An answer with a footnote apparatus: superscript marks, hover or tap previews of the source passage, and a sources list with dates. | None; under 4 KB | Footnotes are links to the list and back; previews are disclosures, not hover-only | Agents `Cite` (pattern); AEO "Citation" world in PRODUCT-WORLDS | R1 |
| U25 | **Eval ledger** | A test-set ledger with pass and fail cells across versions; replay shows the failure and the fix. | None; under 5 KB | A real table with headers; state is text, not colour alone | Home eval ledger (pattern) | R1 |
| U26 | **Glass workforce** | The 3D agent floor. | three.js, lazy | As U23 | Agents floor (**signature**) | R2, after AI agents approval |

### G. Engineering interfaces

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U27 | **Trace waterfall** | Request spans on a time axis with nesting, errors and a payload drawer; becomes an expanding span list on phones. | None; under 9 KB | Tree grid semantics with arrow navigation; durations as text; reduced motion: spans appear complete | Back-end instrument and trace engine (pattern, engine) | R1 |
| U28 | **Log tail** | A virtualised log stream with pause, level filters, search highlight and "jump to latest". | None; under 6 KB | Deliberately not `role=log` when the stream refills (the Stage 3 decision); a polite summary of new lines while paused; reduced motion: no autoscroll animation | Back-end logs panel and small highlighter (pattern, engine) | R1 |
| U29 | **Architecture graph** | A left-to-right hierarchy (site map, service map, dependency tree) with weighted edges and annotations. | None (SVG); under 8 KB | Outline view in parallel; keyboard navigation between nodes | SEO architecture graph (pattern) | R2 (generalising the model takes research) |

### H. Spatial and data visualisation

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U30 | **Dot-matrix globe** | An orthographic globe drawn on Canvas 2D with land as a dot matrix, data points and arcs, rotated by drag or keys. Distinctive for its weight: no three.js. | None; under 12 KB plus a compact land mask | Data points listed in a table beside it; arrow keys rotate; reduced motion: no auto-rotation | GPU runtime pause rules (engine) | R2 (land data licensing to confirm: public-domain sources only) |
| U31 | **Honest chart kit** | Bar, line and range charts that refuse misleading defaults: zero baselines for bars, uncertainty bands, a mandatory source and "as of" slot, and a table fallback. | None (SVG); under 10 KB | Table view one control away; patterns as well as colour | None (answers the Phase II ban on fake charts) | R2 |

### I. Editorial layouts and sections

| # | Component | What it is; why it is distinctive | Dependencies and budget | Accessibility and reduced motion | Phase II reuse | Release |
|---|---|---|---|---|---|---|
| U32 | **Editorial spread** | Long-form layout with optical-size headings, sidenotes that become footnotes on phones, pull quotes, hanging punctuation and a print stylesheet. | CSS-first; under 2 KB | Sidenotes are linked footnotes in the DOM; reading order follows the text | Hospitality and Biluxr editorial systems (pattern) | R1 |
| U33 | **Device frames** | A black-chrome phone and a studio display in CSS, framing captures without cropping, with a glass layer and light sweep. | None; under 2 KB | Frame is decorative; the capture keeps its alt text; reduced motion: no sweep | Biluxr devices (pattern) | R1 |
| U34 | **Operations ticker** | One line at a time of what is happening, rendered server-side with the first line, pausable. | None; under 2 KB | Pause button; not a marquee (one line, no scroll); reduced motion: no cycling unless the visitor presses play | Hospitality ticker (pattern) | R2 (needs a careful distinction from the retired marquee) |

Count: R1 has 27 components (U1 to U5, U7 to U10, U12 to U25, U27, U28, U32, U33). R2 lists
U6, U11, U26, U29, U30, U31, U34 and, if the founder wants sections, complete website sections
(below).

## 3. Complete website sections (release 2)

The directive lists "complete website sections". These are compositions of the components
above (for example "Agent product hero" = U7 + U22 + U16; "Engineering proof" = U27 + U28 +
U9). They ship after the components are stable, as `registry:block` items, so they inherit
fixes.

## 4. What we will not ship

Following doc 01 §2 and the Phase II creative standards: no marquees, aurora glows, spotlight
cards, shimmer buttons, bento grids, frosted cards, announcement pills or fake dashboards,
under any name.

## 5. Review gate

Each component passes the CI gates (doc 05 §8), then a founder review in groups by category,
before it is published. A component that does not reach the bar moves to the next release.

## 6. Long-term component architecture (expanded for F-13D-LABS §04)

Labs serves two audiences: creative developers and practical application developers. The
architecture has six families. **The ten Founding Collection components are marked (FC).**
Each family's later items are planned into collections (doc 12). They are not built all at
once.

| Family | Purpose | Components (FC = Founding Collection; Cn = planned collection) |
|---|---|---|
| **Cinematic** | Material, light and space | Optical glass U2 (FC); caustic field U3 (FC); refraction lens U1 (C1); black chrome type U4 (C1); spectral edge U5 (C1); procedural backgrounds (C1); physical materials: titanium, paper, obsidian surfaces (C1); spatial compositions and 3D interactions (S, after flagship approvals); silk field U6 (S) |
| **Motion** | Movement with purpose | Width-axis headline U7 (FC); typesetter U8 (C1); light-pass page transition U13 (C1); scroll chapter stage U10 (C1); animation sequences and interactive reveals (C1); advanced micro-interactions: machined button U15, segmented control U19 (C3) |
| **Functional** | What every application needs | Mega-menu U12 (FC); command palette U35 (FC); wipe comparator U17 (FC); search interface, advanced table, filtering system, calendar and date range, scheduling, file upload, complex forms (C3); reading progress U14 (C3) |
| **Intelligence** | AI and agent interfaces | Approval gate U16 (FC); agent run log U22 (FC); citation answer U24 (FC); AI conversation interface, tool execution panel, orchestration graph U23, evaluation ledger U25, workflow builder, operational intelligence panel, redaction field U18 (C2) |
| **Engineering** | Technical traces and systems | Trace waterfall U27 (FC); log tail U28 and architecture graph U29 (C2) |
| **Commerce** | Selling well | Product gallery, product configurator, cart and checkout, pricing section, customer account (C5) |
| **Sections** | Complete website sections, composed from the families above | Heroes, navigation, footers, editorial, portfolio showcase, service presentation, conversion, contact (C5). Each ships as a `registry:block`. |

### Choosing the founding ten

The selection follows the criteria in doc 12 §3: originality, demonstrable usefulness,
distribution potential, coverage of both audiences, and use by Labs itself. Six of the ten
serve application developers (mega-menu, command palette, wipe comparator, approval gate,
run log, trace). Three serve creative developers (glass, caustics, headline). Citation
answer serves both.
