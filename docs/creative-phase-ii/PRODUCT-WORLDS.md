# Product worlds: one specification per demonstration

Status: **Designed, awaiting founder approval.** Read with
`CREATIVE-DIRECTION.md` §7.

## What stays and what goes

The nineteen demonstrations have strong engines. Each one computes every
number from one deterministic model of a fictional business, so totals always
agree, failures happen for stated reasons, and nothing contacts anyone. **The
engines are preserved.** What changes is everything the visitor sees and
touches.

**Removed from every demo:**

- the shared dark rounded window with traffic-light dots;
- the `name / path` breadcrumb;
- the "Step N of 10" pill;
- the left scenario and step rail;
- the shared tab bar;
- monospace used for labels;
- the shared "SEE THE WORK" eyebrow above every demo.

**Shared, but invisible:**

- the simulation engine and `sim.ts` timing;
- keyboard model (arrow keys step, Space plays or pauses, `Z` undoes the last
  visitor action where the world has one);
- reduced-motion behaviour (end states, no travel);
- accessible names;
- the "Simulated · example data" status, set in the page's sheet strip rather
  than inside the demo.

**Per world, six axes:**

1. Core verb.
2. Native primitive (no two worlds share one).
3. Layout logic.
4. Archivo width and type lead.
5. Field and accent (no world uses the brand redline).
6. Real behaviour, including failure and undo.

Every world also defines its own phone composition.

Working names are internal references. Whether any appears publicly is a
founder decision, and none is a trademark claim.

---

## Engineering

### Traceline: back-end engineering (`BackendWorkspace`)

- **Scenario, kept:** a field-service company's service-request API, with
  valid, invalid, unauthenticated and failing-webhook cases.
- **Verb:** trace a request.
- **Primitive:** a trace waterfall. Spans for edge, auth, validation, service,
  database and webhook sit on a real time axis in milliseconds. Selecting a
  span opens its payload, its code (the exact lines that ran) and its log
  lines in one drawer.
- **Layout:** full-width horizontal time axis across the sheet, with the
  drawer below. The request composer is a single line above the axis, like a
  command.
- **Type:**
  - Archivo condensed (width 75) for span names;
  - Plex Mono leads, since this is machine text;
  - tabular figures for timings.
- **Field and accent:** obsidian, with phosphor green for a span in progress.
  A failed span is drawn as a cut line, not a red badge.
- **Behaviour:**
  - The visitor edits the payload; validation fails at the right span, and
    the waterfall stops there.
  - A failing webhook shows retry spans with backoff gaps drawn to scale.
  - Undo restores the last payload.
- **Phone:** a vertical span list, each span a row with its duration bar.
  Tapping a span expands its payload in place.

### Breakpoint: front-end engineering (`FrontendStudio`)

- **Scenario, kept:** the CRM pipeline screen built from tokens, primitives
  and typed components, with working filters and sorting.
- **Verb:** resize, then inspect.
- **Primitive:** the live component on a canvas with rulers. A drag handle
  changes the canvas width and the layout recomposes at real breakpoints.
- **Layout:**
  - Centred canvas on a measured board.
  - In the margin: the component tree and a token inspector.
  - Above: a budget strip showing bundle and rendering figures from the
    example build.
- **Type:**
  - Archivo normal width for the interface;
  - Plex Mono only for props and tokens;
  - ruler numerals in tabular figures.
- **Field and accent:** architectural white, ultramarine for selection
  outlines.
- **Behaviour:**
  - Selecting an element shows the token it reads.
  - Changing a token updates the preview, the source and the tree together.
  - Undo reverts the token.
- **Phone:** the canvas becomes the phone itself. The inspector is a bottom
  sheet, with a segmented control for Tree, Tokens and Source.

### Section: full-stack (`FullStackTrace`)

- **Scenario, kept:** creating a customer in a small CRM. The request runs
  through edge, session, parse, service and one Postgres transaction, then
  outbox and a signed webhook.
- **Verb:** ship one change through every layer.
- **Primitive:** a vertical section cut. Layers are drawn as stacked strata
  (browser, edge, service, database, outbox, billing), and the visitor's
  record travels down and back up.
- **Layout:** a tall section drawing in the centre, with the CRM form at the
  top edge, at the browser layer.
- **Type:**
  - Archivo semi-expanded (width 110) for layer names;
  - Plex Mono for SQL and payloads.
- **Field and accent:** architectural white, ochre for the travelling record.
- **Behaviour:**
  - A duplicate email hits the unique index and the transaction visibly rolls
    back up the section (409).
  - An expired session stops at the edge stratum (401).
  - Undo clears the created customer.
- **Phone:** the section stays vertical, which suits a phone. Strata collapse
  to one line each, and the active stratum expands.

### Edge: cloud (`EdgeRelease`)

- **Scenario, kept:** releasing a Next.js app to Cloudflare's edge through
  OpenNext, with a cache rule, a staged traffic split and a guard verdict.
- **Verb:** deploy and roll out.
- **Primitive:** region topology on a quiet world projection (dots, not a
  glowing globe), with a rollout timeline underneath. Traffic split steps of
  1, 10, 50 and 100 are drawn as proportion bars.
- **Layout:** map across the top two thirds, timeline and guard below.
- **Type:**
  - Archivo condensed for location codes;
  - tabular figures for ratios.
- **Field and accent:** obsidian, ice blue for the new version. The previous
  version is drawn in neutral grey.
- **Behaviour:**
  - The error-spike scenario makes the guard roll back automatically, and the
    timeline shows the rollback.
  - The cache toggle recomputes origin load on the map.
- **Phone:** a ranked list of locations replaces the map. The timeline becomes
  a stepper.

---

## Intelligence

### Foreman: AI agents (`AgentWorkforce`)

- **Scenario, kept:**
  - an orchestrator, a planner and specialist agents work one objective;
  - tool calls are recorded, and a policy layer redacts and denies;
  - the visitor is the approver, with a revision loop and a revision limit.
- **Verb:** delegate, then approve.
- **Primitive:** the work log as a document. Each agent action is a numbered
  entry: tool call, arguments, result, source. The **approval gate** is a
  physical break in the document, a signature line the run cannot pass.
- **Layout:** a single document column. Policy rules live in the right margin
  as marginalia and light up when they constrain an action ("Denied: send
  email. Rule 3: no outbound contact").
- **Type:**
  - Newsreader for the deliverable draft;
  - Archivo for log entries;
  - Plex Mono only for tool arguments.
- **Field and accent:** paper on architectural white, with amber for the gate
  and anything awaiting a person.
- **Behaviour:**
  - "Request changes" sends the draft round the revision loop.
  - A second request hits the limit and escalates.
  - "Approve" queues the output for a person to send. Nothing is sent.
- **Phone:** the document scrolls naturally. Marginalia become inline notes
  under the entry they constrain, and the gate sticks to the bottom when
  reached.

### Benchmark: custom AI (`AIPipeline`)

- **Scenario, kept:** a support-answer service for a fictional freight company
  over six documents. It covers ingestion, hybrid retrieval, reranking, a
  typed tool, schema-validated output, an evaluation gate and monitoring.
- **Verb:** evaluate, then release.
- **Primitive:** an evaluation matrix. Rows are test cases and columns are
  pipeline versions; cells pass or fail with the reason on hover or tap. The
  release gate reads the matrix.
- **Layout:** a dense table filling the full grid, with the retrieval detail
  for the selected cell opening beneath it.
- **Type:**
  - Archivo condensed (width 70) for case names;
  - tabular figures;
  - Plex Mono for chunk ids.
- **Field and accent:** obsidian, cyan-white for passing cells. Failing cells
  are hatched, so they are not identified by colour alone.
- **Behaviour:**
  - Changing a retrieval setting re-runs the matrix, and a regression blocks
    the release.
  - Undo restores the setting.
- **Phone:** one case at a time, with versions as a horizontal rail and a
  "next failing case" action.

### Citation: answer-engine optimisation (`AnswerEngine`)

- **Scenario, kept:** Calder Ridge Mechanical's vague page restructured into
  an entity-defined, cited and structured page.
- **Verb:** cite.
- **Primitive:** an answer with footnoted sources. The restructured page sits
  beside it as the cited source, and footnote numerals link answer claims to
  page passages.
- **Layout:** a two-column document, answer on the left and source page on the
  right, joined by leader lines.
- **Type:**
  - Newsreader leads for the page and the answer;
  - Archivo for the entity graph labels.
- **Field and accent:** paper, oxblood for footnote numerals and links.
- **Behaviour:**
  - Switching between the original and restructured page shows which answer
    claims lose their source.
  - Everything is labelled illustrative.
- **Phone:** the answer comes first, and footnotes open the source passage in
  a sheet.

---

## Operations

### Routing: workflow automation (`WorkflowEngine`)

- **Scenario, kept:** one inquiry through eight stages, with merge, senior
  owner and retry branches. The reply is drafted, never sent.
- **Verb:** route.
- **Primitive:** swimlanes. Lanes are the systems and people involved (form,
  CRM, enrichment, owner, reply), and the inquiry moves left to right between
  lanes.
- **Layout:** a full-bleed horizontal canvas, the one world that breaks the
  grid edge to edge.
- **Type:**
  - Archivo normal width;
  - lane names in semi-condensed small caps with positive tracking.
- **Field and accent:** architectural white, teal for the active path. Paths
  not taken are dashed.
- **Behaviour:**
  - Scenarios change the path.
  - An enrichment outage shows retries in its lane.
  - "Waiting for a person" holds visibly.
- **Phone:** lanes become a vertical sequence, with the current lane pinned.

### Patchbay: integrations, APIs, webhooks, MCP (`IntegrationLab`)

- **Scenario, kept:** four systems exchange events through a hub. Each
  delivery covers signature checks, field mapping, outbound calls, a ledger
  and a retry schedule.
- **Verb:** connect and map.
- **Primitive:** a patch bay. Source fields on the left are wired to
  destination fields on the right. Beneath it, a delivery ledger lists each
  attempt with its signature status.
- **Layout:** split console: source column, wiring, destination column. The
  ledger runs full width beneath.
- **Type:**
  - Plex Mono for field paths;
  - Archivo condensed for system names.
- **Field and accent:** obsidian, copper for live wires.
- **Behaviour:**
  - A bad signature is rejected at the input jack.
  - A destination outage queues retries, drawn on the ledger's time axis.
  - The visitor can re-wire a mapping and undo it.
- **Phone:** one system pair at a time, with mappings as a list of
  `source → destination` rows and the ledger as a feed.

### Qualify: marketing automation (`LeadEngine`)

- **Scenario, kept:** one inbound lead over fourteen days, with decaying intent
  score, lifecycle rules, routing, SLA and sequence.
- **Verb:** qualify.
- **Primitive:** a scored ledger. Each day is a row with the events that day,
  points added or decayed, and the running score. The threshold line crosses
  the ledger where the lead qualifies.
- **Layout:** the ledger fills the sheet. Score history is drawn as a thin
  line in the ledger's right margin, aligned row by row.
- **Type:** Archivo normal width, tabular figures throughout.
- **Field and accent:** obsidian, lime for the threshold crossing.
- **Behaviour:**
  - Weights, the threshold, consent and the enrichment outcome change the
    ledger.
  - A reply or booking at the current day stops the sequence.
- **Phone:** the ledger stays a ledger, with narrower columns and the score
  shown as a figure.

### Query: analytics (`InsightWorkspace`)

- **Scenario, kept:** twelve weeks across four channels and three regions,
  with an anomaly check and a recommendation.
- **Verb:** query.
- **Primitive:** a query editor with defined metrics. The visitor composes a
  question from fields; the chart and table answer it, and each metric
  carries its definition.
- **Layout:** editor across the top, chart below, segment table under the
  chart.
- **Type:**
  - Plex Mono for the query;
  - Archivo for the chart;
  - tabular figures throughout.
- **Field and accent:** obsidian, sodium yellow for the selected series.
- **Behaviour:**
  - The anomaly check flags a week and explains it.
  - Undo restores the previous query.
- **Phone:** the query becomes a stack of filter chips. One chart, then the
  table.

---

## Growth

### Crawl: SEO (`SearchAudit`)

- **Scenario, kept:** a 24-URL technical audit of
  `northgate-facilities.example`, with fixes and a re-crawl.
- **Verb:** audit.
- **Primitive:** a site tree drawn left to right from the root, with issues
  annotated on the nodes they affect.
- **Layout:** the tree spans the sheet. An issue list in the right margin
  links to its nodes with leader lines.
- **Type:**
  - Archivo semi-condensed for paths;
  - Newsreader for search-result previews.
- **Field and accent:** architectural white, forest green for healthy nodes.
  Issues are marked with a symbol and a label.
- **Behaviour:**
  - Applying a fix re-crawls the affected branch only.
  - The illustrative opportunity model recalculates from those fixes.
  - Undo removes the fix.
- **Phone:** the tree becomes an indented outline, and issues open in a sheet.

### Gridmap: local SEO (`LocalVisibility`)

- **Scenario, kept:** four branches of Northgate Home Services, with listing
  audit, reviews and an illustrative visibility grid.
- **Verb:** locate.
- **Primitive:** a geo-grid over a drawn street map (vector, quiet), with the
  branch's listing card pinned where the branch is.
- **Layout:** a full-bleed map. The listing audit is a schedule in a side
  column.
- **Type:** Archivo normal width; grid cells in tabular figures.
- **Field and accent:** architectural white, map green.
- **Behaviour:** applying listing and page fixes recomputes the grid. The grid
  is labelled as an illustrative model, not search data.
- **Phone:** the map with a bottom sheet for the listing and the audit.

### Allocation: paid media (`CampaignIntelligence`)

- **Scenario, kept:** the Northgate Facilities account, with tracking first,
  then build, then attribution, then a budget governor.
- **Verb:** allocate.
- **Primitive:** an instrument panel. Each campaign has a channel strip with
  its attributed conversions and a budget fader. The governor proposes fader
  moves and shows the rule that allowed them.
- **Layout:** a horizontal row of channel strips, like a mixing desk, with
  tracking and attribution as a schedule above.
- **Type:** Archivo condensed (width 70) for strip labels; tabular figures.
- **Field and accent:** titanium instruments, signal orange for proposed moves.
  This orange is distinct from the brand redline.
- **Behaviour:**
  - The governor refuses moves with too little evidence, and says why.
  - Budgets always sum to the daily total.
  - Undo reverts a move.
- **Phone:** one strip at a time on a horizontal rail, with the governor's
  proposals listed below.

### Sequence: email and lifecycle (`LifecycleStudio`)

- **Scenario, kept:** Quillstack's event stream, segment rule, branching
  journey, send, hold or suppress gate, rendered message and per-message
  analytics.
- **Verb:** sequence.
- **Primitive:** a journey timeline. Emails are rendered at real width as
  paper on the timeline, each with its gate decision.
- **Layout:** a horizontal timeline with the email for the selected point open
  at reading size beside it.
- **Type:**
  - Archivo for the timeline;
  - the emails use their own fictional brand's type.
- **Field and accent:** paper, plum for the followed customer's path.
- **Behaviour:**
  - Changing the segment rule changes who enters.
  - The gate suppresses with a stated reason.
  - The plain-text part can be viewed.
- **Phone:** the timeline turns vertical, and emails open full screen at real
  phone width, which is how they are read.

### Calendar: social and content (`SocialIntelligence`)

- **Scenario, kept:** 64 audience questions clustered into themes, pillars,
  channel cut-downs, a calendar, drafts, review and human sign-off. Nothing is
  published.
- **Verb:** schedule.
- **Primitive:** an editorial calendar month grid with per-platform post
  previews rendered as each platform frames them (generic frames, no real
  platform branding).
- **Layout:** month grid on the left two thirds, with a preview stack for the
  selected day on the right.
- **Type:** Archivo; Newsreader for long-form drafts.
- **Field and accent:** architectural white, coral for the selected theme.
- **Behaviour:**
  - The review checks flag a draft with the rule it breaks.
  - Approval queues it for sign-off.
  - Undo restores the draft.
- **Phone:** an agenda list by day; previews open full width.

### Split: conversion rate optimisation (`ExperimentLab`)

- **Scenario, kept:** the boiler-service booking page, with hypothesis,
  variant behind a flag, sample size from baseline, MDE, alpha and power, and
  49 days of counts. Some settings end without a winner.
- **Verb:** test.
- **Primitive:** side-by-side variants. The two pages sit at real proportion,
  with a sequential readout beneath: a confidence band narrowing day by day
  to the planned end.
- **Layout:** two equal columns (the only symmetric world, because the
  comparison is the point), readout full width.
- **Type:** Archivo normal width; tabular figures.
- **Field and accent:** architectural white, indigo for the variant.
- **Behaviour:**
  - The visitor sets the MDE, and the end date moves.
  - "No clear winner" is a real, designed outcome.
  - Peeking early shows a warning.
- **Phone:** the variants become a swipe pair with a toggle, and the readout
  sits below.

---

## Design

### Canvas: web and product design (`DesignStudio`)

- **Scenario, kept:** Northgate's "Book a visit" screen, from research matrix
  to wireframe, design and prototype. The phone layout is a recomposition.
- **Verb:** compose.
- **Primitive:** a design canvas with a layer panel and a grid overlay toggle.
  Research findings are pinned as notes on the elements they justify.
- **Layout:** the canvas fills the sheet, the layer panel sits at the left
  edge, and the fidelity switch is a scale of wireframe, design and prototype.
- **Type:** Archivo; finding notes in Newsreader.
- **Field and accent:** architectural white, magenta for selection.
- **Behaviour:**
  - The prototype is clickable.
  - Toggling the grid shows the layout logic.
  - Each finding links to its matrix cell.
- **Phone:** shows the phone composition itself. The layer panel becomes a
  segmented control.

### Specimen: branding (`BrandSystem`)

- **Scenario, kept:** Orrin & Vale, from construction grid to a complete
  system, with computed ramps, contrast and scale.
- **Verb:** specify.
- **Primitive:** a living identity specimen sheet, covering symbol
  construction, colour ramps with contrast figures, the type scale, and
  correct and incorrect usage.
- **Layout:** an expanded-width specimen with large symbol construction at the
  top and the system set beneath it as a printed guideline page.
- **Type:**
  - Archivo expanded (width 125) for specimen headings;
  - the fictional brand's own type for applications.
- **Field and accent:** paper, ink black, with the fictional brand's colours
  shown as specimens.
- **Behaviour:** switching the colour system rewrites every swatch and
  application, and contrast failures are marked.
- **Phone:** the specimen pages become a vertical sequence, with the symbol
  construction as a tap-through.
