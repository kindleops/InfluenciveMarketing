# Appendix A: Phase II pieces Labs could reuse

Status: catalogue only. Read on 13 Dec 2026 from `src/components/stage3/` at commit a3002fd.
Nothing here has been edited, moved or copied into Labs.

## The rule this appendix follows

The six Stage 3 flagships have not been approved by the founder. Their *look* must not
spread. Their *engineering* can be studied now. So each piece below is classed as one of:

| Class | Meaning | When Labs may use it |
|---|---|---|
| **Engine** | Invisible technique: a render loop, a keyboard pattern, a projection, a scheduler. Carries no visual signature. | Now, by re-implementing the technique in Labs code (no imports from `stage3/`, so the flagships stay frozen). |
| **Pattern** | An interaction model with a visual form that is generic enough to restyle (a wipe comparator, a disclosure menu). | After Labs has its own division styling, re-skinned. |
| **Signature** | A piece whose look *is* a flagship's look (the monolith, the silk, the glass workforce). | Only after the founder approves that flagship, and then as a deliberate, credited "from the flagship" release. |

Imports from `src/components/stage3/` into Labs are not allowed in any class: the flagships
are still under review and may change. Labs re-implements or, after approval, the shared code
moves to a neutral package (Stage 4, "shared system") that both import.

## Catalogue

| Piece | Where | What it does | Class | Labs use |
|---|---|---|---|---|
| WebGL harness with poster-first loading | `home/monolith/MonolithCanvas.tsx` | Server-rendered poster; WebGL starts by dynamic import only on capable devices without reduced motion or save-data; fades in after first frame; pauses off screen and in hidden tabs; DPR cap; on-demand rendering (every frame in transitions, about 30 fps idle, none when settled); lost context restores the poster. | Engine | The standard runtime for every WebGL component and playground (doc 05, "GPU runtime"). |
| Monolith scene and scroll director | `home/monolith/scene.ts`, `StageDirector.tsx`, `store.ts` | Chaptered 3D object driven by native scroll (no hijack), with rail jumps. | Engine (director), Signature (the object) | "Scroll chapter rail" component uses the director technique. The monolith itself is flagship property. |
| Raw-WebGL silk shader | `biluxr/Silk.tsx` | Procedural fragment shader, no library, low resolution by design, CSS poster underneath, one still frame under reduced motion, intensity uniform without program rebuild. | Engine (the 2 KB raw-WebGL host), Signature (the silk) | The raw-WebGL host is the template for "field" components (caustics, procedural backgrounds) that must stay under 10 KB. |
| Workforce floor in three.js | `ai-agents/scene.ts`, `Stage.tsx`, `layout.ts` | Glass pieces on obsidian, beams of work, server-safe label coordinates as CSS variables so labels never shift when the stage resizes. | Engine (label anchoring), Signature (the floor) | Label anchoring is reusable for any 3D-plus-HTML component (globe, spatial data). |
| Optical SVG drawings | `ai-agents/Optics.tsx` | Server-rendered SVG glass, spectrum split, aperture. | Pattern | Reference for "spectral edge" and "aperture" micro-components, redrawn. |
| Agent work log with citations | `ai-agents/Workforce.tsx` (`Rich`, `Cite`) | Text with `[S1]` citations and redacted spans, parsed with one regex. | Pattern | "Agent run log" and "Citation answer" components. |
| Agent model | `ai-agents/model.ts` | Deterministic orchestration model: planner, specialists, verifier, human gate, failures. | Engine | Seed for the "Orchestration graph" demo data (synthetic, labelled). |
| Trace engine and subscription hook | `backend-engineering/engine.ts`, `TraceProvider.tsx` (`useTrace`) | A clock-driven deterministic engine; components subscribe through `useSyncExternalStore` and stop listening when off screen. | Engine | The state model for every simulated demo in Labs (trace waterfall, log tail, ledger). |
| Trace waterfall, span list (phone), logs, database, deliveries, verification panels | `backend-engineering/Instrument.tsx` | The "live" instrument: spans, source lines that light as they run, logs (deliberately not `role=log` because the panel refills), autoscroll. | Pattern | "Trace waterfall" and "Live log tail" components. The note on `role=log` is a documented accessibility decision Labs should keep. |
| Small syntax highlighter | `backend-engineering/highlight.tsx` | Regex colouring for TS, SQL, JSON, YAML; no Shiki or Prism. | Engine | Labs source viewer for short snippets on demo pages, keeping JS small. Full component source pages use build-time highlighting instead (doc 05). |
| True isometric projection | `backend-engineering/iso.ts` | Plan-to-screen isometric maths. | Engine | "Assembly loader" and axonometric diagram components. |
| Axonometric system drawing | `backend-engineering/SystemDrawing.tsx` | Self-assembling service model, two compositions (wide chevron, phone column). | Signature | After approval only. |
| SEO architecture graph | `seo/ArchitectureGraph.tsx`, `model.ts` | Left-to-right crawl tree with link equity, redirect chains, canonical arcs, orphan column; keyboard navigable. | Pattern | "Architecture graph" component; also the basis for a future structured-data or sitemap visualiser tool. |
| SEO workbench and panels | `seo/Workbench.tsx`, `Panels.tsx`, `FindingTrace.tsx` | Server-rendered with the crawl complete; inspector, diagnosis, outline. | Pattern | "Inspector panel" layout for Labs tools (results that open complete, never empty). |
| Disclosure navigation with preview pane | `nav/NavClient.tsx`, `nav/data.ts` | Buttons with `aria-expanded`, panels follow triggers in DOM, arrow keys between triggers, Escape closes; phone sheet with docked utilities. | Pattern | "Index navigation" component, and the Labs division switcher. Labs also needs a "Labs" entry in this nav once the nav is approved (doc 08). |
| Footer index with set-in-type name | `footer/index.tsx` | Complete index, legal line, debossed name. | Signature | Labs pages use the site footer as it stands at launch; no Labs-specific footer. |
| Radio-group keyboard helper | `home/proof/radio-keys.ts`, `hospitality/radio-keys.ts` | Arrow, Home and End for a custom `radiogroup` with roving tabindex. | Engine | Every segmented control in Labs customisers. (Two copies exist today; Labs should have one.) |
| Wipe comparator | `home/proof/PortalCompare.tsx` | Drag or arrow keys to move a before/after wipe. | Pattern | "Wipe comparator" component. |
| Redaction | `home/proof/Redaction.tsx` | Payload shown as it arrives and as the model may see it, with typed tokens. | Pattern | "Redaction field" component. |
| Evaluation ledger | `home/proof/EvalLedger.tsx` | Test cases on paper; replay shows the failure and the fix. | Pattern | "Eval ledger" component. |
| Route fork | `home/proof/RouteFork.tsx` | One inbound request, three outcomes. | Pattern | Possible "Decision fork" section component (release 2). |
| Launch console | `home/launches/Launches.tsx` | Product index with captures in a machined frame. | Signature | Not reused; it shows Ascervon's own products. |
| CSS devices | `biluxr/Devices.tsx` | Black-chrome phone and studio display in CSS with glass layer and light sweep, never cropping the capture. | Pattern | "Device frames" component; also used by Brand Studio previews (doc 10). |
| Reel and loupe | `biluxr/Reel.tsx`, `Reading.tsx` | Synchronised cut across two screens; an optical loupe magnifying a region of a capture. | Pattern (loupe), Signature (reel) | The loupe geometry informs the "Refraction lens" component. |
| Editorial duet | `biluxr/Duet.tsx` | One request seen from two sides. | Signature | Not reused before approval. |
| Hospitality journey, reservations, concierge, backstage, ticker | `hospitality/*` | Editorial guest journey; calendar with rules engine; concierge engine; a pausable operations ticker rendered server-side with its first line. | Pattern (ticker, calendar keyboard model), Signature (Wrenmoor House art direction) | "Operations ticker" component; the calendar's keyboard model for a "Date range" premium component. |
| Stage 3 tokens | `stage3/tokens.css` | Corporate accent token, materials, reserved state colours, type families, easing curves and durations, global reduced-motion clamp. | Engine (easing, durations, reduced-motion clamp) | Labs adopts the easing and duration scale so motion matches the site. Colours stay division-specific (doc 03). |
| Fonts | `stage3/fonts.ts`, `src/fonts/` | Archivo (width and weight axes), Schibsted Grotesk, Newsreader, IBM Plex Mono, all OFL 1.1, self-hosted. | Engine | Labs uses the same self-hosted files (no new font requests). Archivo's width axis is the basis of the "Width-axis headline" proof of concept. |
| Capture tooling | `docs/handoff/tooling/capture.cjs`, `record.cjs` | Playwright screenshots, metrics and recordings. | Engine | Labs video demonstrations and per-component performance pages (doc 04, doc 05). |
| Public business audit with SSRF guard | `src/server/audit.ts`, `src/server/net/safeFetch.ts` | At most three requests, robots-respecting, private addresses blocked on every hop. | Engine | The only safe starting point for any future public audit tool (doc 11, "deferred"). Not a Phase II piece, but the most valuable server-side reuse. |
| Rate limiter | `src/server/ratelimit.ts` | Fixed-window limit in the database. | Engine | Fallback limiter for Labs endpoints if the Cloudflare rate-limiting binding is not approved (doc 05). |

## What this means for sequencing

- Release 1 components rely on **engines and patterns** only, so they can be built and
  reviewed in parallel with the flagship review without spreading its look.
- Three components are explicitly **signature** releases ("Monolith scroll stage", "Silk
  field", "Glass workforce"); they sit in a later wave gated on flagship approval (doc 12).
- When Stage 4 creates the shared system, the engines above should move into a neutral
  module (for example `src/lib/motion/`, `src/lib/gpu/`) that both the site and the Labs
  registry build from, so a fix lands once.
