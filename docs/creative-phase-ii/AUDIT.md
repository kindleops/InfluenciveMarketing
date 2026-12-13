# Ascervon Phase II: experiential audit

Status: **Audited, independently reviewed.** Stage 1 of the Phase II creative
overhaul. The audit was taken on the local production build of commit
`ab8f344` with fixture data. Nothing was deployed and nothing was sent.

## 1. Method

| Step | What was done |
|---|---|
| Inventory | 270 routes: the full sitemap (215 public URLs plus `/` and `/sign-in`), the 404 page, 6 account and token routes, 19 client-portal routes and 27 staff-workspace routes, signed in as a local development account. 135 routes were captured in depth and 135 swept. |
| Capture | Chromium at 1440 × 900 (desktop, DPR 1) and 390 × 844 (phone, DPR 2). Captured the first viewport of every route, plus full pages for the deep tier, cut into 1350 px slices for review (538 captures). |
| Measurement | Per route and viewport: HTTP status, console errors, lab LCP, CLS, JS transferred, request count and horizontal overflow, plus counts of template patterns (card-like containers, blurred glass surfaces, radial gradients, pills, eyebrow labels, shadows, font families and sizes, banned words). |
| Recording | Screen recordings of 33 flagship experiences (home, navigation, every service demonstration, five industries, three portfolio entries, managed services, solutions, Intelligence, the Project Architect, start, sign-in and the portal) on desktop and phone. Each recording scrolls the page and operates the demonstration's controls. |
| Independent review | Eight review pods scored 116 entries against one brief. Categories: visual, originality, cinematic quality, typography, composition, interactivity, authenticity, brand, mobile and commercial clarity, each out of 10. Each entry has a verdict (preserve, refine or rebuild), evidence and recommended changes. Pods: core, engineering, intelligence, growth, industries, portfolio and creative, commercial and private, and content families. |
| Verification | Findings that could be capture artifacts were re-tested in a real browser session (§4). |
| Research | External creative research across product companies, studios and recent award winners. It informed `CREATIVE-DIRECTION.md`. |

All captures, recordings, scorecards and per-route findings are in the private
Creative Audit Studio, where the founder records decisions.

## 2. Baseline

### 2.1 Health

- Every route returns its intended status:
  - 200 everywhere except the intentional 404s;
  - no console errors beyond the 404 resource errors;
  - no horizontal overflow at 390 px on any route.
- Lab performance is healthy. Desktop LCP medians are under 1 s for most
  families, and JavaScript is about 200–255 KB per page. The slowest pages
  (about 1.5–2.1 s) are the portal (fixture-rendered), solutions,
  service-by-industry and some long articles.
- **One real Core Web Vitals defect: layout shift on answer pages.** On phone
  widths, 46 of 270 routes exceed CLS 0.1, nearly all of them answer pages.
  The answer-page median is 0.267 and the worst is 0.457, above the 0.25
  "poor" threshold. The cause is the shared answer template's animated opening,
  in which the question types into a chat box and the answer streams in.

### 2.2 Measurements by family (desktop)

| Family | Routes | Median LCP ms | Max LCP | Median JS KB | Median cards | Median glass | Median radial | Median eyebrows | Median height px |
|---|---|---|---|---|---|---|---|---|---|
| answers | 73 | 708 | 1204 | 204 | 13 | 10 | 42 | 0 | 7227 |
| top-level pages | 29 | 600 | 1860 | 203 | 12 | 7 | 9 | 2 | 6430 |
| workspace | 27 | 236 | 1328 | 214 | 8 | 2 | 1 | 0 | 1615 |
| services × industry | 22 | 888 | 2092 | 203 | 26 | 23 | 16 | 1 | 8283 |
| portal | 19 | 1546 | 1772 | 215 | 7 | 2 | 9 | 0 | 1148 |
| locations | 18 | 502 | 936 | 203 | 25 | 25 | 20 | 0 | 10545 |
| services | 18 | 648 | 1848 | 231 | 54 | 41 | 29 | 9 | 13166 |
| industries | 11 | 756 | 1676 | 218 | 37 | 42 | 28 | 8 | 12755 |
| work | 9 | 804 | 1288 | 209 | 11 | 5 | 12 | 2 | 9248 |
| compare | 6 | 588 | 1376 | 203 | 19 | 16 | 16 | 2 | 8941 |
| solutions | 6 | 1428 | 2048 | 204 | 33 | 28 | 20 | 5 | 9604 |
| use-cases | 6 | 596 | 1064 | 204 | 34 | 24 | 20 | 1 | 9387 |
| auth | 6 | 254 | 492 | 201 | 2 | 0 | 1 | 0 | 900 |
| guides | 5 | 840 | 1736 | 202 | 16 | 12 | 16 | 1 | 11857 |
| alternatives | 4 | 476 | 748 | 204 | 23 | 15 | 20 | 0 | 9383 |
| research | 4 | 978 | 1032 | 202 | 17 | 11 | 16 | 4 | 13853 |
| insights | 3 | 428 | 1604 | 201 | 1 | 0 | 6 | 1 | 5217 |
| playbooks | 3 | 736 | 1908 | 202 | 20 | 15 | 16 | 2 | 12053 |

Lab figures from one machine against a local build. They are a regression
baseline, not field data.

### 2.3 Scores

116 entries scored. Mean total 53.7 of 100. Verdicts: 4 preserve, 86 refine,
26 rebuild.

| Pod | Entries | Mean | Range | Preserve | Refine | Rebuild |
|---|---|---|---|---|---|---|
| Core (home, pillars, company, utility) | 17 | 47 | 39–63 | 0 | 10 | 7 |
| Engineering | 4 | 55 | 53–59 | 0 | 4 | 0 |
| Intelligence | 5 | 61 | 56–64 | 0 | 5 | 0 |
| Growth | 8 | 61 | 53–68 | 0 | 7 | 1 |
| Industries | 13 | 55 | 38–63 | 0 | 10 | 3 |
| Portfolio and creative | 12 | 50 | 38–65 | 0 | 7 | 5 |
| Commercial and private | 30 | 56 | 36–68 | 4 | 18 | 8 |
| Content families | 27 | 53 | 42–61 | 0 | 25 | 2 |

Mean by category, out of 10:

| Category | Mean |
|---|---|
| Visual | 6.1 |
| Typography | 6.0 |
| Authenticity | 6.0 |
| Mobile | 5.6 |
| Commercial clarity | 5.4 |
| Composition | 5.3 |
| Brand | 5.3 |
| Originality | 5.1 |
| Interactivity | 4.7 |
| Cinematic quality | 4.3 |

The pattern is consistent: competent and honest, weakest on cinematic
quality, interactivity as proof, and originality.

## 3. Findings

### 3.1 The heroes are the asset; everything below them is one template

Every pod found the same shape. A page opens with a distinct, often
art-directed hero:

- the back-end drawing sheet with its title block and revision code;
- the hospitality elevation and guest card;
- the fintech claims register;
- the SEO crawl tree;
- the local-search survey map;
- the CRO taped proofs;
- the Project Architect intake sheet;
- the managed-services operations console.

Then, within one or two screens, it falls into one shared lower template:

- six glass cards with the same six icons in the same order;
- a glowing numbered stepper;
- a "what we measure" panel whose bars carry no values;
- a fit checklist and a gradient call-to-action card;
- two FAQ blocks and a related-content card wall;
- a rising-chart illustration over glass panes before the footer.

### 3.2 The demonstrations share one product chrome

Fifteen or more demonstrations use the same frame:

- a dark rounded window with traffic-light dots;
- a monospace `product / path / context` breadcrumb;
- an indigo "Step N of M" pill and a numbered step rail;
- tab bars and the same playback footer;
- the same "TRY IT" block after it.

The engines inside are strong. Every number is computed from one deterministic
model, failures happen for stated reasons, and nothing contacts anyone. But
front-end and back-end read as the same code-editor demo with different file
names. The content-marketing demo is a copy of the social demo. Most demos open
on an empty state: blank editor lines, tables of dashes, "awaiting data" tiles.

### 3.3 Repeated visual ideas

- **"A request through layers, timed in milliseconds"** appears three times
  (back-end hero, web-app hero, web-app trace).
- **Node graphs** appear four times (agent hero, agent parts, workflow,
  integrations).
- **The 12-node "support agent" architecture module** is duplicated on the
  agent and custom-AI pages.
- **Industry pages:** five share one cost-per-click calculator with the same
  default deal size. The 22 service-by-industry pages share one split hero.
- **Concept portfolio entries:** the four are one fill-in template.

### 3.4 Type and colour have no owner

- **Type:**
  - untuned Inter carries everything;
  - an italic serif accent line appears on most heroes and indexes;
  - two-tone white-to-grey headlines appear site-wide;
  - monospace appears on 226 of 269 desktop pages, mostly as decoration;
  - headline formulas repeat ("X. Not Y.", "Change the site. Keep the
    traffic.").
- **Colour:** violet, teal and amber glows change page to page without a
  system.

### 3.5 The site tells more than one company story

- The home page sells "AI that does the work", while `/capabilities` sells "the
  full stack of growth".
- Discipline counts disagree across pages (6, 8, 12, "18").
- The method is seven stages on `/approach` and five elsewhere.
- Closing calls to action often ignore the page: "Tell us what to automate"
  appears on growth, legal and 404 pages.

### 3.6 Credibility defects to fix regardless of the redesign

- **Related-card text truncation** is broken: an ellipsis mid-paragraph, then
  more text.
- **FAQ and answer cards come from the wrong service or industry.** Examples:
  a dentist question on the healthcare page, a ChatGPT question on branding,
  financial-advisor questions on email.
- **Portal demo figures contradict each other between pages.** The same
  fictional campaign shows different orders, return on ad spend and revenue on
  Analytics, Campaigns and Overview, and the approvals count differs between
  sidebar and badge.
- **Decorative upward charts** read as invented results despite their labels:
  the pre-footer chart, the growth hero and the KPI dashboards on `/capabilities`
  and one concept page. The CRO hero's "variant doubles control" contradicts
  its own thesis.
- **Internal implementation details are visible in private-app copy:**
  environment variable names, source file paths and raw JSON on records.
- **Placeholder text remains:** "template text before launch" banners on the
  legal pages, and "not part of the demo" dead ends in the portal.
- **Placeholder logos:** "Sl" and "Tw" monograms stand in for third-party
  logos on `/automations`.
- **Three visual languages:** portal, workspace and sign-in look like three
  different companies.

### 3.7 Mobile is stacked, not recomposed

The heroes recompose well on phones. The demonstrations are desktop columns
stacked:

- tabs, pills and table columns clip;
- long empty panels appear;
- the email timeline collapses into unreadable circles.

Pages run 15,000–24,000 px tall on phones, and the home page about 42,500 px.

### 3.8 Motion (from the recordings)

- **Reveals lag the reader.** Nearly every heading and block arrives with a
  blur-and-fade reveal. At ordinary scroll speed the recordings pass through
  frames where headings are still blurred and sections are empty. Motion is
  applied uniformly rather than choreographed, and no single moment is staged.
- **Kinetic type as filler.** Oversized marquee lines (a scrolling list of
  service names, a giant footer marquee) recur across pages and carry no
  information.
- **Demonstrations look idle.** Changing a scenario tab before pressing the
  run button changes a few labels and nothing else, so the first interaction
  looks inert. The resting state is empty rather than mid-run.
- **Persistent chrome.** A floating section-navigation pill stays on screen
  over the content on service pages, in addition to the sticky header.
- **What works.** The hero run on the home page and the step playback in the
  demos move only when something changes. That principle should govern
  everything.

### 3.9 What to preserve

- **Drawing-sheet heroes:**
  - back-end;
  - `/solutions` Sheet S-01;
  - Project Architect intake sheet;
  - outcome plan sheets.
- **Industry worlds:** the hospitality, fintech, law-firm, real-estate and
  dental heroes.
- **Services:**
  - SEO crawl tree, local survey map, paid budget governor;
  - email 14-day timeline, analytics reconciliation figure;
  - custom-AI paper bench, workflow paper swim-lane map;
  - the branding specimen and identity simulator;
  - web design's "one page, three widths".
- **Operations and apps:**
  - the managed-services operations console;
  - portal Approvals, Analytics, Overview observations and Creative;
  - the workspace's honesty language ("Not revenue", "Operator estimate, not
    a forecast").
- **Portfolio:** Biluxr's two-sided request timeline and SignPro's lifecycle
  stepper.
- **Content:**
  - the `/answers` question paragraph;
  - the `/guides` contents page;
  - the `/research` ledger with "The short version" and "What this rests on";
  - the `/compare` vs-axis list;
  - the `/locations` time-zone clocks.
- **Throughout:** the demonstration engines and the candid, specific copy
  voice.

## 4. Verified as capture artifacts, with one residual risk

Pods reported blank bands in full-page captures and black first screens on
some routes. Both were re-tested in a real browser session:

- **First screens.** `/industries/healthcare` and `/industries/law-firms` on
  desktop, and `/services/backend-development` and `/services/branding` on
  phone, all render their headline at full opacity within 300 ms. The black
  frames were capture timing.
- **Blank bands.** On `/services/ai-agent-development`, scrolling the page as a
  visitor does left 0 text blocks hidden. The bands appear only when a
  full-page screenshot is taken without scrolling, because the scroll-reveal
  never fires.
- **Residual risk:** content that waits for a scroll trigger is invisible to
  anything that does not scroll: full-page tools, some readers, slow devices.
  The direction requires all readable content to be visible at load, with
  motion as enhancement only.

## 5. Next

- `CREATIVE-DIRECTION.md`: the Phase II direction.
- `PRODUCT-WORLDS.md`: one specification per demonstration.
- `ROUTE-PLAN.md`: the route-by-route plan.

Stage 3 builds six flagship prototypes for founder review before any pattern
spreads.
