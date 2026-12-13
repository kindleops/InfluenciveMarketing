# Route plan

Status: **Designed, awaiting founder approval.** Read with
`CREATIVE-DIRECTION.md`. The scores are from the independent review pods
(`AUDIT.md` §2.3). Every route also has its captures, measurements and the
pod's recommended changes in the private Creative Audit Studio, where the
founder records a decision per route.

## 1. Order of work

| Stage | Scope | Gate |
|---|---|---|
| 3 | Six flagships: `/`, `/services/backend-development` (Traceline), `/services/ai-agent-development` (Foreman), `/services/seo` (Crawl), one industry (recommended: hospitality and luxury), one portfolio launch (recommended: Biluxr). Rendered at 1440, 768, 430, 390 and 360. | Founder approval of rendered results |
| 4 | Shared system: tokens, fonts, sheet strip, grid, buttons, navigation and footer, motion tokens, reveal-free rendering | Studio review |
| 5 | The remaining sixteen product worlds and their service pages | Studio review per world |
| 6 | Industries, service-by-industry pages, solutions, managed services, pillars (`/build`, `/automate`, `/grow`), `/capabilities`, `/about` | Studio review per family |
| 7 | Content families: answers, guides, research, playbooks, insights, compare, alternatives, use-cases, locations | Studio review per family |
| 8 | Private applications: portal, workspace, sign-in and account; then full regression, performance and accessibility QA | Independent QA |

Two fixes should not wait for the redesign, because they are defects rather
than direction. Both still need founder approval before they ship:

1. **Answer pages:** render the question and answer statically at load. This
   removes the layout shift (phone CLS median 0.267).
2. **Correctness:** fix the broken card truncation, the off-topic FAQ and
   answer cards, and the contradictory portal demo figures.

## 2. Plans by family

### Core

- **`/` (rebuild, Stage 3).** As `CREATIVE-DIRECTION.md` §10.1:
  - six sheets instead of thirteen sections;
  - a legible agent run with a real approval gate in the hero;
  - no pill, glow, tilt, marquee or pre-footer chart.

  Keep the route-fork toggle, the evaluation list, the redacted JSON and the
  portal before/after as the proof sheet.
- **`/build`, `/automate`, `/grow` (rebuild).**
  - Each becomes an index sheet for its group of product worlds, not a
    12-section template.
  - Keep `/automate`'s approval-gate pipeline as its hero.
  - Remove the hockey-stick hero on `/grow`.
- **`/capabilities` (rebuild).** Merges into the Capabilities index sheet, so
  the site tells one company story with one discipline count. The invented KPI
  tiles go.
- **`/services` (refine).** Keep the floor-directory hero and make it the
  Capabilities index. Fix the phone clipping.
- **`/about` (rebuild).** Keep the serif hero. It needs named people (founder
  decision) and the company's method stated once, matching `/approach`.
- **`/approach` (refine).** Reconcile to one method, five or seven stages, used
  everywhere including the Project Architect output.
- **`/architect` (refine).**
  - Keep the paper intake sheet and the "written rules, not an AI" spine.
  - Remove competing CTAs.
  - The "AI-assisted planning isn't switched on" note stays truthful but moves
    out of the heading area.
- **`/intelligence` (rebuild).** Replace the generic chat panel and orb with the
  one optical-glass object of the system and a document-style conversation.
  Remove the orb from the navigation button.
- **`/start`, `/sign-in`, 404, `/privacy`, `/terms` (refine).**
  - New type and grid.
  - One closing action each, relevant to the page.
  - The legal pages keep their pre-launch notice until counsel-reviewed text
    replaces it (founder action).

### Service pages and product worlds

All eighteen service pages:

- keep their hero where the pods marked it strong;
- replace the demonstration with its product world (`PRODUCT-WORLDS.md`);
- open every demo on a populated state;
- delete the shared lower template;
- keep at most three sections after the proof: what is included, fit, and one
  FAQ with questions about this service only;
- have one call to action.

Specific actions:

- **Front-end.** Remove the second token demo; the hero bench becomes
  Breakpoint.
- **Web app.** One trace only (Section). The cloud demo moves to its own world
  (Edge). Remove the italic accent line.
- **Custom AI.** The paper bench hero continues into Benchmark. Remove the
  duplicated 12-node module.
- **Workflow.** The paper swim-lane map is the demo (Routing). The dark node
  graph goes.
- **Content marketing (rebuild).** Gets its own world: an editorial desk
  producing one long-form article from brief to published draft. It no longer
  copies Calendar.
- **CRO.** Make the hero proofs plausible, with no doubling.

### Industries and service-by-industry

- **Eleven industry pages (refine; healthcare rebuild).**
  - Keep each hero.
  - Continue the hero's world below it instead of switching to the shared dark
    template.
  - Give each calculator industry-specific defaults and each answer block
    industry-specific questions.
  - Separate the near-twin heroes: hospitality and professional services; and
    fintech and law firms.
- **Healthcare.** A new hero primitive: a referral pathway.
- **22 service-by-industry pages (rebuild as a family).** Each takes its parent
  industry's plate and its service's product world. Remove the shared split
  hero and its "×" mark.

### Solutions and managed services

- **Six outcome pages (rebuild as a family).**
  - Keep the plan sheet and its "judged on" measures.
  - Each outcome shows its real artefact: an attribution model, brand work, a
    redesigned page.
  - Fill the empty step boxes and drop the shared lower template.
- **`/solutions` (refine).** Keep Sheet S-01 and carry it through the page.
- **`/managed-services` (refine).**
  - Keep the operations console.
  - Replace the decorative 30-day dial with real run data.
  - Give each managed service its native view.
  - One closing action.

### Portfolio

- **Own products (refine):** Biluxr (Stage 3), SignPro, AGNTEI and Reivesti.
  - Each becomes a launch page with its own material, accent and type
    inflection.
  - Each shows one legible screen region the visitor can act on.
  - Keep the verification and disclosure sections.
  - Avoid three products opening on the same "Good morning" screen.
  - Remove fake upward charts.
- **Four concept entries (rebuild).** Typeset sample deliverables, clearly
  labelled illustrative. No renders. No evidence row that cites the page
  itself.
- **This website (rebuild).** Live proof of the site itself (its registry,
  publish gate and performance), not a render, and no private file paths.
- **`/work` (refine).** Keep the catalogue table. Remove the empty "client
  work" legend entry until there is client work to show.
- **Publishing rule.** Only founder-approved assets are published.

### Content families

- **Answers (rebuild template).**
  - Static question and answer at load: no chat animation, no layout shift.
  - Serif reading measure of 60–72 characters.
  - One related block.
- **Indexes (refine).** Keep each index's strong list (contents page, vs-axis,
  ledger, gazetteer) and delete the duplicate card grid beneath it.
- **Guides, research, playbooks (refine).**
  - Give each family its own masthead and identity rather than one "Research"
    template.
  - Narrow the measure and set headings to match.
- **Compare and alternatives (refine).** Separate their looks, keep the
  vs-axis, and remove the marquee and gradient wash.
- **Locations and use-cases (refine).**
  - Rewrite the formulaic headlines.
  - Replace the shared icon cards.
  - Locations keep their clocks and state-rules box. Their "September 2026"
    dates are corrected to real review dates.

### Private applications

- **One visual language** across portal, workspace, sign-in and account:
  - the titanium material for instruments and controls;
  - the obsidian field;
  - one mark, one sidebar and one button system.
- **Portal (preserve Approvals, Analytics, Creative, Messages; refine the
  rest).**
  - Make every fictional figure consistent across pages from one fixture
    model.
  - Remove dead ends (Projects, Documents) or build them.
  - Align `/portal/access` with what exists.
- **Workspace (refine; account security rebuild).**
  - Designed empty states instead of walls of zero tiles.
  - Lighter filter panels.
  - Tables that work on phones.
  - Account security inside the app shell.
  - Internal file paths and environment variable names stay out of visible
    copy.

## 3. Route schedule

Every scored entry, by pod. "Stage" is when the route is redesigned. Some
private and content entries group several similar routes; the studio lists
every one of the 270 captured routes.

### pod1-core

| Route or group | Score | Verdict | Stage |
|---|---|---|---|
| `/` | 50 | rebuild | 3 |
| `/about` | 44 | rebuild | 4–8 |
| `/approach` | 52 | refine | 4–8 |
| `/capabilities` | 44 | rebuild | 4–8 |
| `/build` | 40 | rebuild | 4–8 |
| `/automate` | 41 | rebuild | 4–8 |
| `/grow` | 45 | rebuild | 4–8 |
| `/services` | 48 | refine | 4–8 |
| `/industries` | 53 | refine | 4–8 |
| `/intelligence` | 48 | rebuild | 4–8 |
| `/architect` | 63 | refine | 4–8 |
| `/start` | 54 | refine | 4–8 |
| `/sign-in` | 48 | refine | 4–8 |
| `/this-page-does-not-exist` | 45 | refine | 4–8 |
| `/privacy` | 43 | refine | 4–8 |
| `/terms` | 39 | refine | 4–8 |
| `global:navigation-footer` | 47 | refine | 4–8 |

### pod2-engineering

| Route or group | Score | Verdict | Stage |
|---|---|---|---|
| `/services/frontend-development` | 55 | refine | 4–8 |
| `/services/backend-development` | 59 | refine | 3 |
| `/services/web-app-development` | 53 | refine | 4–8 |
| `/automations` | 53 | refine | 4–8 |

### pod3-intelligence

| Route or group | Score | Verdict | Stage |
|---|---|---|---|
| `/services/ai-agent-development` | 56 | refine | 3 |
| `/services/custom-ai-development` | 64 | refine | 4–8 |
| `/services/workflow-automation` | 63 | refine | 4–8 |
| `/services/ai-automation` | 60 | refine | 4–8 |
| `/services/marketing-automation` | 61 | refine | 4–8 |

### pod4-growth

| Route or group | Score | Verdict | Stage |
|---|---|---|---|
| `/services/seo` | 61 | refine | 3 |
| `/services/local-seo` | 68 | refine | 4–8 |
| `/services/paid-media` | 64 | refine | 4–8 |
| `/services/email-marketing` | 60 | refine | 4–8 |
| `/services/social-media` | 61 | refine | 4–8 |
| `/services/content-marketing` | 53 | rebuild | 4–8 |
| `/services/cro` | 60 | refine | 4–8 |
| `/services/marketing-analytics` | 63 | refine | 4–8 |

### pod5-industries

| Route or group | Score | Verdict | Stage |
|---|---|---|---|
| `/industries/real-estate` | 61 | refine | 4–8 |
| `/industries/hospitality-luxury` | 61 | refine | 3 |
| `/industries/ecommerce` | 58 | refine | 4–8 |
| `/industries/fintech` | 58 | refine | 4–8 |
| `/industries/healthcare` | 48 | rebuild | 4–8 |
| `/industries/dental-medical-practices` | 58 | refine | 4–8 |
| `/industries/home-services` | 58 | refine | 4–8 |
| `/industries/law-firms` | 63 | refine | 4–8 |
| `/industries/professional-services` | 59 | refine | 4–8 |
| `/industries/b2b-saas` | 52 | refine | 4–8 |
| `/industries/multi-location` | 55 | refine | 4–8 |
| `/services/ai-agent-development/healthcare` | 40 | rebuild | 4–8 |
| `family:services-x-industry` | 38 | rebuild | 4–8 |

### pod6-portfolio-creative

| Route or group | Score | Verdict | Stage |
|---|---|---|---|
| `/work` | 56 | refine | 4–8 |
| `/work/agntei` | 55 | refine | 4–8 |
| `/work/signpro` | 58 | refine | 4–8 |
| `/work/reivesti` | 52 | refine | 4–8 |
| `/work/biluxr` | 65 | refine | 3 |
| `/work/this-website` | 45 | rebuild | 4–8 |
| `/work/the-relaunch` | 38 | rebuild | 4–8 |
| `/work/the-growth-engine` | 38 | rebuild | 4–8 |
| `/work/the-operating-layer` | 40 | rebuild | 4–8 |
| `/work/the-product-surface` | 39 | rebuild | 4–8 |
| `/services/branding` | 56 | refine | 4–8 |
| `/services/web-design` | 57 | refine | 4–8 |

### pod7-commercial-private

| Route or group | Score | Verdict | Stage |
|---|---|---|---|
| `/solutions/go-to-market-strategy` | 50 | rebuild | 4–8 |
| `/solutions/lead-generation` | 50 | rebuild | 4–8 |
| `/solutions/lower-acquisition-cost` | 48 | rebuild | 4–8 |
| `/solutions/marketing-attribution` | 51 | rebuild | 4–8 |
| `/solutions/rebrand` | 48 | rebuild | 4–8 |
| `/solutions/website-redesign` | 48 | rebuild | 4–8 |
| `/solutions` | 62 | refine | 4–8 |
| `/managed-services` | 66 | refine | 4–8 |
| `/portal` | 66 | refine | 4–8 |
| `/portal/welcome` | 58 | refine | 4–8 |
| `/portal/projects` | 36 | rebuild | 4–8 |
| `/portal/approvals` | 68 | preserve | 4–8 |
| `/portal/deliverables` | 62 | refine | 4–8 |
| `/portal/billing` | 59 | refine | 4–8 |
| `/portal/analytics` | 68 | preserve | 4–8 |
| `/portal/growth` | 64 | refine | 4–8 |
| `/portal/campaigns` | 64 | refine | 4–8 |
| `/portal/content` | 60 | refine | 4–8 |
| `/portal/creative` | 66 | preserve | 4–8 |
| `/portal/messages` | 62 | preserve | 4–8 |
| `/portal/integrations` | 58 | refine | 4–8 |
| `/workspace` | 55 | refine | 4–8 |
| `/workspace/pipeline` | 49 | refine | 4–8 |
| `/workspace/opportunities/new` | 52 | refine | 4–8 |
| `/workspace/opportunities/opp_DXAcTvzhzHZaYLfU` | 54 | refine | 4–8 |
| `/workspace/billing` | 52 | refine | 4–8 |
| `/workspace/commercial` | 50 | refine | 4–8 |
| `/workspace/account/security` | 42 | rebuild | 4–8 |
| `/workspace/login` | 48 | refine | 4–8 |
| `/portal/access` | 49 | refine | 4–8 |

### pod8-content

| Route or group | Score | Verdict | Stage |
|---|---|---|---|
| `/answers` | 61 | refine | 4–8 |
| `/guides` | 54 | refine | 4–8 |
| `/insights` | 52 | refine | 4–8 |
| `/research` | 55 | refine | 4–8 |
| `/compare` | 52 | refine | 4–8 |
| `/alternatives` | 52 | refine | 4–8 |
| `/locations` | 57 | refine | 4–8 |
| `/use-cases` | 50 | refine | 4–8 |
| `/playbooks` | 43 | refine | 4–8 |
| `/answers/ai-agent-vs-chatbot` | 43 | rebuild | 4–8 |
| `/guides/how-to-choose-a-marketing-agency` | 59 | refine | 4–8 |
| `/insights/ai-is-infrastructure` | 49 | refine | 4–8 |
| `/research/anatomy-of-a-50k-month-acquisition-system` | 60 | refine | 4–8 |
| `/compare/agency-vs-freelancers` | 54 | refine | 4–8 |
| `/alternatives/diy-website-builders` | 52 | refine | 4–8 |
| `/locations/atlanta` | 57 | refine | 4–8 |
| `/use-cases/in-house-team-support` | 50 | refine | 4–8 |
| `/playbooks/creative-testing-system` | 58 | refine | 4–8 |
| `family:answers` | 42 | rebuild | 4–8 |
| `family:guides` | 59 | refine | 4–8 |
| `family:insights` | 49 | refine | 4–8 |
| `family:research` | 60 | refine | 4–8 |
| `family:compare` | 54 | refine | 4–8 |
| `family:alternatives` | 52 | refine | 4–8 |
| `family:locations` | 57 | refine | 4–8 |
| `family:use-cases` | 50 | refine | 4–8 |
| `family:playbooks` | 58 | refine | 4–8 |
