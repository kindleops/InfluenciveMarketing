# Site audit: every page against the approved homepage (15 Dec 2026)

Directive: F-15D-APPROVE §01 to §05 (PHASE-II-DIRECTIVE §I). Status: **Audited** (every
route) and **Independently reviewed**. No refinement in this document is implemented yet;
waves below record what is done as they land.

## Method
- **Inventory:** 290 routes (`docs/handoff/tooling/routes.json`). That is every page file in
  `src/app`, the full sitemap (215 public URLs, matched one to one), private and token pages,
  and the 13 internal `/preview` pages. Nothing is excluded.
- **Captures:** a production build of a5fa288 (the code before any refinement), at
  1440×900 desktop and 390×844 phone, first viewport and full page. That is 580 captures, sliced
  into 2,728 readable segments. Signed-in pages used a fixture staff session and records
  created by the lifecycle test. The portal used developer fixtures. Only the two
  intentional 404 probes returned non-200. `/workspace/login/verify` redirected to sign-in
  because no MFA challenge was pending (expected). The approved homepage (`/preview/home`)
  was captured as viewport frames, because its full page is too tall for one screenshot.
- **Review:** six independent reviewers, one per family, each calibrated on the approved
  homepage first and given the founder's directive and the banned-pattern list. Each wrote a
  verdict (preserve / refine / reconstruct / remove), a score against the benchmark (1 to 10),
  section actions and defects for every route in scope. Template families were reviewed in
  depth on at least four samples, with every other member checked from its captures and
  metrics. The full route table is the appendix. Captures and reviewer files are kept in the
  session's scratch folder and travel to the founder as evidence; they are not committed
  (size).

## What the audit found

**Scores by family (mean, 10 = at the homepage's standard):** core 5.2, services 4.6,
industries and solutions 3.8, content 5.5, portfolio and previews 5.7 (including the approved
homepage at 10), private applications 5.0 (the reviewer's sub-means: portal 6.3, workspace
4.6, authentication 3.9).

**Five shared causes account for most of the gap.** Each is fixed once and lifts many pages.

1. **The old header and footer** (lowercase wordmark, command pill, marquee footer) are on
   every page except the approved homepage. That page's navigation is a working mega-menu
   wired to live routes, so the site can move onto it.
2. **The shared lower page.** The master landing template (`src/components/landing/Landing.tsx`
   and `src/components/seo/blocks.tsx`) renders about 170 routes: services, industries,
   solutions, use cases, locations, answers, comparisons, alternatives, managed services,
   Intelligence and the Architect. Below each page's hero, all of them close with the same
   patterns the founder already retired: a marquee, six glass icon cards, a glowing stepper,
   empty measure panels, two or three stacked calls to action and a related-card wall. On
   service and industry pages that is about 70 percent of the page. Pillar pages (`/build`,
   `/automate`, `/grow`) are almost entirely this template, with no product shown.
3. **One demo shell for 18 products.** Every service demonstration sits in the same dark
   window (window dots, path breadcrumb, "Step N of M" pill, step rail, playback footer, "try
   it" block) and opens empty. Content marketing and social media run the identical demo; AI
   agent and custom AI share one. This is the founder's §02 concern exactly.
4. **Headline repetition.** The white-and-grey two-tone headline appears four to eight times
   per page, often with identical words across families ("Explore / the system."). The
   retired italic-serif accent line is still on 18 city heroes, 6 use-case heroes, 11 service
   heroes and most industry heroes. "X. Not Y." lines are on 8 service pages and all 6
   solutions. Even the homepage's 14 section heads are all two-tone.
5. **Content hidden until scroll** on `/capabilities`, `/about`, `/approach`, `/architect`, and
   on large parts of the AI-agents and Biluxr prototypes.

**At or near the standard, to preserve.** These include the city masthead and gazetteer, the
editorial article system (guides, playbooks, research), the compare tables and vs-index,
`/solutions`' sheet hero, `/managed-services`' operations console, `/industries`' specimen
tiles, `/work`'s honest catalogue, the strongest service heroes (branding specimen, local
paper map, Field Notes, three widths, Section A-A, proof sheets, budget governor, swimlane),
the strongest industry heroes (appointment book, dispatch board, enquiry card), the portal's
Approvals, Deliverables and Creative screens, and the proposal preview.

**Prototypes ready to integrate.** The SEO (9/10) and hospitality (9/10) prototypes can replace
their live pages; backend engineering (8/10) needs its hero frame and duplicated panels
fixed. AI agents and Biluxr are not ready: large parts render blank until scrolled. The
hero concepts and the superseded Stage 3 homepage are to be removed from the build, kept in
history.

**Defects.**
- Clipped descenders in headings on 15 routes: 8 city pages, 6 comparisons and one alternative.
- The 404 page carries the homepage title.
- The fintech heading is read aloud with footnote digits.
- Card grids are numbered out of order (01, 03 / 02, 04).
- An expired proposal link shows a marketing 404.
- `/workspace/account/security` has no way back to the workspace.
- Titles are cut mid-word in the workspace.
- One pixel of overflow on the proposal record.
- Copy on the avoid list ("leverage" on 4 pages, "unlock" on 1).

**Reviewed and not defects.**
- The sign-in page's demo link appears only when developer fixtures are on, which production
  never allows.
- The legal pages' counsel banner stays until counsel's text replaces it (a founder gate).
- The Architect's "AI planning isn't switched on" note is true while AI is off.

**For the founder to check.**
- A real-estate parcel score adds points for overdue tax, which targets owners in distress.
- Some labelled simulations still read like invented metrics.
- Vendor facts on the n8n, Zapier and Make pages, state-law statements on city pages, and the
  hospitality prototype's regulatory claims need a source or softer wording before they go live.

## Refinement waves (in order of how many pages each lifts)

Each wave follows the homepage method:
- the original is kept in version control;
- one commit per section, each with a restoration path;
- before and after captures;
- an independent review against the original, and fixes for whatever it finds;
- representative performance runs.

| Wave | Scope | Lifts |
|---|---|---|
| **0. Shared system** | The homepage's header and footer site-wide; a headline system with more than one voice (single-tone by default, the two-voice line kept for page statements); one close per page in place of the stacked calls to action and card walls; the descender and other defects | Every public page |
| **1. Integrate approved work** | The approved homepage at `/`; the SEO and hospitality prototypes at their live routes; backend engineering after its fixes | 4 flagship routes |
| **2. Eighteen products** | Remove the shared demo shell; each demo its own product, opening populated; resolve the duplicated demos | 18 service pages |
| **3. Families** | Lower pages per family (services, industries, pillars with their demos, service-by-industry and solutions rebuilt, the answers template, portfolio as launches) | About 200 pages |
| **4. Applications** | The proposal-link state, the workspace command center and list/record patterns, one authentication layout, the agreement typeset | Portal, workspace, auth |
| **5. Verification** | The full end-to-end suites on both databases on the final commit, plus performance runs | All |

## Wave 0 record (15 Dec)

Wave 0 ran as six builders in three passes on `claude/festive-cerf-uiau60`. Each pass was
merged, verified on both databases, and then reviewed by an independent agent that compared
the original build (a5fa288) with the result, route by route, at 1440 and 390.

| Pass | Builders | What changed | Independent review |
|---|---|---|---|
| First (4d3b483) | A: chrome and homepage; B: headline system and lower page; C: defects | The homepage's nav and footer on every public page; the approved homepage at `/`; three headline voices; one close per page; marquees, glass cards, glowing steppers, card walls and "X. Not Y." lines removed; the audit's defects fixed | Accepted the chrome, homepage and defects. **Sent back** the lower page (every section became the same ruled table) and the compare and alternative heroes (weight contrast lost) |
| Corrections (18de0ab) | D: lower page and voices; E: heroes, links, survivors | Each kind of section in its own form (register, spec sheet, Gantt schedule, ledger, lettered index, terms sheet); Archivo for section heads; a single-tone close; compare and alternative heroes restored; Alternatives back in the nav and footer; "Try it" blocks replaced by a one-line cue; gradient fills and italic accents removed | Both HIGH findings fixed, nothing broken. **Sent back** the italic removal, which flattened heroes instead of re-voicing them |
| Last (1e18ff2) | F: hero second lines | Use-case, location, service-by-industry, route and hub heroes keep a distinct second line through face, weight or accent colour, without italic; remaining coloured fills made solid; the proposal-link 404 emits one robots tag | Checked by the integrator against the builder's three-way captures (original, first correction, final); the security-relevant change (proposal robots) reviewed in code |

**Verification of the final tip (1e18ff2):** e2e 212 passed / 1 skipped / 0 failed on SQLite
and on Postgres; domain tests 27/27 on both; tsc clean; eslint 0 errors and no new warnings.

**Page weight** (first-party JS and CSS, gzip, production builds): interior pages are about
15 percent lighter, mostly because the CSS halved (for example /industries/fintech 368 to
306 KB). `/` is heavier (391 to 554 KB) because it now serves the approved homepage, which is
slightly lighter than its own preview was before Wave 0 (582 KB).

**Lab timings** (median of 3 loads; LCP / CLS / long-task time over 50 ms in the first 3 s;
desktop 1440, and a 390 phone at 4x CPU throttling; a5fa288 against 1e18ff2):

| Route | Desktop before | Desktop after | Phone before | Phone after |
|---|---|---|---|---|
| `/` | 532 ms / 0.002 / 81 ms | 804 ms / 0.002 / 541 ms | 492 ms / 0.000 / 323 ms | 616 ms / 0.018 / 1710 ms |
| /services/seo | 364 / 0.000 / 64 | 372 / 0.000 / 72 | 560 / 0.000 / 603 | 420 / 0.000 / 394 |
| /industries/fintech | 316 / 0.008 / 40 | 308 / 0.010 / 14 | 564 / 0.000 / 410 | 472 / 0.000 / 125 |
| /compare/seo-vs-ppc | 368 / 0.000 / 51 | 328 / 0.000 / 28 | 564 / 0.000 / 180 | 456 / 0.000 / 128 |
| /use-cases/website-migration | 300 / 0.001 / 1 | 300 / 0.001 / 0 | 572 / 0.000 / 439 | 504 / 0.000 / 94 |
| /locations/chicago | 292 / 0.000 / 36 | 260 / 0.000 / 23 | 564 / 0.000 / 391 | 504 / 0.000 / 350 |

Interior pages are as fast or faster on every measure. `/` is slower because it is now the
approved homepage, a far larger page than the one it replaced. **Open item (Wave 1):** on a
throttled phone, `/` spends roughly twice the long-task time of `/preview/home` while loading
(repeat runs on one build: about 1.3 to 1.7 s against 0.5 to 0.8 s), while their steady-state
cost after load is the same (about 0.9 s of main-thread work per 5 s on desktop, 1.9 s on the
phone, for both). The likely cause, not yet confirmed, is the site shell's systems (smooth scroll,
reveal and interaction layers, chapter indicator) starting up over the homepage's very large
DOM; `/preview/home` does not mount them. Measure each in isolation before changing any.

**Left for later waves:** the shared demo chrome (Wave 2); the glass cards on `/build` and
`/locations/*`, the flattened second lines on the `/architect`, `/intelligence`,
`/automations` and `/answers` heroes, and the identical order of sections across service pages
(Wave 3).

**For the founder.** The approved homepage keeps its two-tone headings on 15 of 16 section
heads and its own close. Three review notes concern it: four AI service pages are linked
from the nav and footer but not from the page body, its closer has no "A brand" choice, and
its Start link carries no `from` until a choice is made. None was changed, because the page
was approved as it is.

## Appendix: every route

Generated from the six reviewers' files. 291 entries for 290 inventoried routes; none missing.

Verdicts: {"reconstruct":52,"refine":222,"remove":10,"preserve":7}. Priorities: {"P1":63,"P2":104,"P3":124}.

### core (22 routes, mean score 5.2)

| Route | Score | Verdict | Priority | Reviewed | First action |
|---|---|---|---|---|---|
| `/` | 5 | reconstruct | P1 | in depth (desktop + mobile, side by side with /preview/home) | header: Ship the benchmark header site-wide (one shared component; fixes every route in this group) |
| `/build` | 4 | reconstruct | P1 | in depth | hero: Keep the stacked Interface/API/Data blueprint; move the copy left, drop the meta line, show the drawing complete at load |
| `/automate` | 4 | reconstruct | P1 | template sample (desktop sheet + top capture) | hero: Make the pipeline a real run lane (one request moving, approval stop) in the benchmark builder's ivory material; drop the purple glow |
| `/grow` | 4 | reconstruct | P1 | template sample (desktop sheet + top capture) | hero: Replace the curve with the benchmark Tideline crawl tree or a search-visibility ledger; drop the italic accent |
| `/capabilities` | 5 | refine | P1 | in depth | Select a layer (sticky scroller): Render all layers statically at load; scroll may highlight but must never hide |
| `/about` | 4 | refine | P2 | in depth | hero: One serif voice, no italic swing; add a real artefact (team roster/working agreement as a paper sheet) instead of an empty right column |
| `/approach` | 4 | reconstruct | P2 | in depth | hero: Rebuild around the homepage's five stages (Map, Prototype, Evaluate, Launch, Operate) shown as a dated project schedule sheet |
| `/architect` | 6 | refine | P2 | in depth | hero: Render the example blueprint populated at load; one type voice for the headline |
| `/intelligence` | 4 | reconstruct | P2 | in depth | hero + chat: Design the consultant as its own product: a desk/brief layout where the answer builds a cited recommendation sheet next to the conversation, open with one worked example |
| `/start` | 5 | refine | P1 | in depth | hero + brief form: Give the form the benchmark's paper/material surface; show 'a person reads every brief and replies with next steps' beside it |
| `/services` | 5 | reconstruct | P1 | in depth | three pillar card grids: Delete |
| `/solutions` | 7 | refine | P2 | in depth | Registers A/B/C (10 systems): Collapse each system to problem + outcome; full detail behind a disclosure |
| `/industries` | 7 | refine | P2 | in depth | 'Every page, one line each' glass cards: Put the one-liner on each tile |
| `/managed-services` | 7 | refine | P2 | in depth | hero: Drop the eyebrow from the h1 |
| `/work` | 7 | refine | P2 | in depth | Engagement concepts: Show each concept as a distinct designed product screen at legible scale |
| `/research` | 6 | refine | P2 | in depth | report cards / studies / four formats: Ruled entries, no cards |
| `/insights` | 5 | refine | P2 | in depth | three essay cards: Typographic covers or real figures from each essay |
| `/automations` | 6 | refine | P2 | in depth | Pick a flow player: Reuse the benchmark Packhouse/Tillroll flow player |
| `/privacy` | 5 | refine | P1 | in depth | template banner: Complete and review the text with counsel; remove the banner |
| `/terms` | 5 | refine | P1 | in depth | template banner: Complete and review the text with counsel; remove the banner |
| `/sign-in` | 5 | refine | P1 | in depth | dev fixtures notice: Disable fixtures in production / hide the notice |
| `/this-page-does-not-exist` | 4 | refine | P2 | in depth | 404 block: Single-voice line, plus a few useful links (Work, Solutions, Answers) |

### services (18 routes, mean score 4.6)

| Route | Score | Verdict | Priority | Reviewed | First action |
|---|---|---|---|---|---|
| `/services/ai-agent-development` | 3 | reconstruct | P1 | in depth | hero: Adopt the /preview/ai-agents hero (lit 3D agent floor, objective picker, failure injection). It is far stronger. |
| `/services/ai-automation` | 4 | reconstruct | P1 | in depth | hero: Build one triage product: a real shared inbox (paper, list density) where each message is visibly stamped rule/model/person. Headline first, product at legible scale. |
| `/services/backend-development` | 5 | refine | P1 | in depth | demo: service-api 'One endpoint, built end to end': Replace with the /preview/backend-engineering 'Send a request through it' console (trace waterfall, source, HTTP exchange, SQL, logs, webhook retries) and its plates (d |
| `/services/branding` | 6 | refine | P2 | in depth | demo: identity-studio 'A mark, built from first principles': Make the identity studio continue the specimen: construction grid on paper, motion tests, applications (signage/app/doc) at real scale. No dark shell. |
| `/services/content-marketing` | 5 | refine | P1 | in depth | demo: content-studio 'From audience signal to a reviewed calendar': Give content its own product: an editor's desk. Brief → draft with source checks → distribution plan, on paper. Leave the calendar to social. |
| `/services/cro` | 5 | refine | P2 | in depth | hero: Keep the proofs; drop the italic accent; bring the proofs to the front at larger scale. |
| `/services/custom-ai-development` | 4 | refine | P1 | in depth | hero: Open populated through the eval gate; move the subline out of the H1 as normal text. |
| `/services/email-marketing` | 3 | reconstruct | P1 | in depth | hero: One populated lifecycle canvas: a customer's 14 days with real message cards (subject, preview, why sent / why suppressed) on a light inbox surface. |
| `/services/frontend-development` | 5 | refine | P2 | in depth | hero: Drop the window chrome; give the H1 real scale outside the tool; make the component tree/token edit the hero primitive and leave multi-width to web-design. |
| `/services/local-seo` | 6 | refine | P2 | in depth | demo: local-visibility 'Visibility, mapped location by location': Replace with a different local primitive: a business profile/listing consistency sheet or a review-response desk. |
| `/services/marketing-analytics` | 5 | refine | P2 | in depth | hero: Keep the reconciliation; set it as a printed figure (paper, ledger rows) with the order IDs visible. |
| `/services/marketing-automation` | 3 | reconstruct | P1 | in depth | hero: A lead-routing product: a CRM record view with consent, enrichment, score breakdown and owner assignment, populated. |
| `/services/paid-media` | 5 | refine | P2 | in depth | hero: Drop the chrome; let the governor be the product at larger scale. |
| `/services/seo` | 4 | reconstruct | P1 | in depth | hero: Adopt /preview/seo: paper crawl graph with issue badges, URL inspector, tabs (architecture, diagnosis, search intelligence, remediation). |
| `/services/social-media` | 4 | refine | P1 | in depth | hero: Keep, but make the approval week the main product (the strip is the most specific thing on the page). |
| `/services/web-app-development` | 4 | reconstruct | P1 | in depth | hero: A product-shaped hero: a real customer-portal screen with its release and ownership metadata (repo, tests, deploy). |
| `/services/web-design` | 6 | refine | P2 | in depth | demo: product-studio 'From research to a working screen': Make it a design-review board on paper (finding → decision → screen). |
| `/services/workflow-automation` | 5 | refine | P2 | in depth | hero: Draw the connectors, give the H1 scale, and play the As-is → Automated transition on load. |

### industries (39 routes, mean score 3.8)

| Route | Score | Verdict | Priority | Reviewed | First action |
|---|---|---|---|---|---|
| `/industries/b2b-saas` | 5 | refine | P1 | in depth | hero (Fernbrook release console with activation curve): Lead with the pipeline trace itself (D0 trial -> D41 closed-won) as a light, document-like account timeline; drop window dots and the KPI tile; set the second line  |
| `/industries/dental-medical-practices` | 6 | refine | P2 | in depth | 'What can you afford to pay for a click?' calculator: Restyle in the appointment-book paper; set dental-specific defaults (case value for implants vs aligners) labelled as examples. |
| `/industries/ecommerce` | 5 | refine | P1 | in depth | hero (vase with callout pills, split headline): One headline block; render the product as a lit, photographic ceramic object (real glaze, shadow, shelf) and let the callouts be the actual storefront/stock states from the |
| `/industries/fintech` | 5 | refine | P2 | in depth | hero (footnoted headline + claims register): Keep the register; make it a real compliance-review product (claim, reviewer, status, version) and populate the 30-day timeline with activation events. Set the headline in one |
| `/industries/healthcare` | 5 | refine | P2 | in depth | hero (centred headline + data-filter strip): Left-align, one colour; enlarge the strip into a real tag-manager/consent product view showing fields blocked vs passed, with labelled example data. |
| `/industries/home-services` | 6 | refine | P2 | in depth | 'The call comes in. The truck is already routed.' Alder & Pike dispatch demo: Make the hero the demo (one dispatch product), or change the second to a different primitive (invoice -> review request -> follow-up). |
| `/industries/hospitality-luxury` | 4 | reconstruct | P1 | in depth | hero (line-drawn facade, guest card, 'So should the service.'): Replace with the approved /preview/hospitality hero (night render of Wrenmoor, Newsreader headline without the accent line, 'Tonight at the house' ticker). |
| `/industries/law-firms` | 5 | refine | P2 | in depth | hero (numbered headline + call heatmap + funnel): Keep the heatmap and toggle; replace the funnel with an intake sheet / conflict-check / engagement-letter trail on paper; one typeface for the headline. |
| `/industries/multi-location` | 5 | refine | P2 | in depth | hero (door grid): Left-align, one face; make the doors a real location-manager product (map + list + listing diff) or render actual shopfronts with signage; keep the governs/supplies split. |
| `/industries/professional-services` | 6 | refine | P2 | in depth | 'From first enquiry to a private client workspace' demo: Open on a filled enquiry; replace the KPI column with the matter's own state (letter pending, documents 3, invoice draft). |
| `/industries/real-estate` | 5 | refine | P1 | in depth | hero (plat map + parcel score): Keep the map; give the nav a solid bar; replace distress signals with neutral ones (ownership length, permit activity, listing history) and have the founder approve the concept. |
| `/services/ai-agent-development/healthcare` | 3 | reconstruct | P2 | in depth | hero (service line / dashed 'x' seam / italic industry name + 'Measured, for this pairing, by' list): One sentence headline written for the pairing; show one small interface from the parent service demo re-skinned in the |
| `/services/ai-automation/dental-medical-practices` | 3 | reconstruct | P1 | template sample | hero (service line / dashed 'x' seam / italic industry name + 'Measured, for this pairing, by' list): One sentence headline written for the pairing; show one small interface from the parent service demo re-skinned in the |
| `/services/ai-automation/ecommerce` | 3 | reconstruct | P2 | template sample | hero (service line / dashed 'x' seam / italic industry name + 'Measured, for this pairing, by' list): One sentence headline written for the pairing; show one small interface from the parent service demo re-skinned in the |
| `/services/ai-automation/home-services` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/ai-automation/law-firms` | 3 | reconstruct | P2 | template sample | hero (service line / dashed 'x' seam / italic industry name + 'Measured, for this pairing, by' list): One sentence headline written for the pairing; show one small interface from the parent service demo re-skinned in the |
| `/services/ai-automation/real-estate` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/cro/ecommerce` | 3 | reconstruct | P1 | template sample | hero (service line / dashed 'x' seam / italic industry name + 'Measured, for this pairing, by' list): One sentence headline written for the pairing; show one small interface from the parent service demo re-skinned in the |
| `/services/email-marketing/ecommerce` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/local-seo/dental-medical-practices` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/local-seo/home-services` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/local-seo/law-firms` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/local-seo/multi-location` | 3 | reconstruct | P1 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/paid-media/b2b-saas` | 3 | reconstruct | P1 | template sample | hero (service line / dashed 'x' seam / italic industry name + 'Measured, for this pairing, by' list): One sentence headline written for the pairing; show one small interface from the parent service demo re-skinned in the |
| `/services/paid-media/ecommerce` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/paid-media/fintech` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/paid-media/home-services` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/seo/b2b-saas` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/seo/ecommerce` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/seo/healthcare` | 3 | reconstruct | P2 | template sample | hero (service line / dashed 'x' seam / italic industry name + 'Measured, for this pairing, by' list): One sentence headline written for the pairing; show one small interface from the parent service demo re-skinned in the |
| `/services/seo/home-services` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/seo/professional-services` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/services/web-design/b2b-saas` | 3 | reconstruct | P2 | top captures + metrics | whole page: Apply the family rebuild. |
| `/solutions/go-to-market-strategy` | 4 | reconstruct | P1 | template sample | hero (blueprint 'Plan' sheet with five numbered boxes): Each solution gets one working artefact of its outcome (attribution: a model comparison table; lead gen: a lead-to-opportunity ledger; rebrand: before/after message |
| `/solutions/lead-generation` | 4 | reconstruct | P1 | in depth | hero (blueprint 'Plan' sheet with five numbered boxes): Each solution gets one working artefact of its outcome (attribution: a model comparison table; lead gen: a lead-to-opportunity ledger; rebrand: before/after message |
| `/solutions/lower-acquisition-cost` | 4 | reconstruct | P1 | in depth | hero (blueprint 'Plan' sheet with five numbered boxes): Each solution gets one working artefact of its outcome (attribution: a model comparison table; lead gen: a lead-to-opportunity ledger; rebrand: before/after message |
| `/solutions/marketing-attribution` | 4 | reconstruct | P1 | template sample | hero (blueprint 'Plan' sheet with five numbered boxes): Each solution gets one working artefact of its outcome (attribution: a model comparison table; lead gen: a lead-to-opportunity ledger; rebrand: before/after message |
| `/solutions/rebrand` | 4 | reconstruct | P1 | in depth | hero (blueprint 'Plan' sheet with five numbered boxes): Each solution gets one working artefact of its outcome (attribution: a model comparison table; lead gen: a lead-to-opportunity ledger; rebrand: before/after message |
| `/solutions/website-redesign` | 4 | reconstruct | P1 | template sample | hero (blueprint 'Plan' sheet with five numbered boxes): Each solution gets one working artefact of its outcome (attribution: a model comparison table; lead gen: a lead-to-opportunity ledger; rebrand: before/after message |

### content (129 routes, mean score 5.5)

| Route | Score | Verdict | Priority | Reviewed | First action |
|---|---|---|---|---|---|
| `/alternatives` | 6 | refine | P2 | in depth | hero 'Other ways / to get it done.' + instead-of ledger: Use a roman single-line serif headline. Keep the ledger. |
| `/alternatives/diy-website-builders` | 6 | refine | P2 | in depth | hero: 'What you'd replace' left / centred H1 / '5 realistic routes' right: Same rebuild as compare: an asymmetric split with the 'routes' list as the dominant element. Single-weight headline. |
| `/alternatives/freelance-marketplaces` | 6 | refine | P3 | top captures + metrics |  |
| `/alternatives/in-house-marketing-team` | 6 | refine | P3 | template sample | hero: 'What you'd replace' left / centred H1 / '5 realistic routes' right: Same rebuild as compare: an asymmetric split with the 'routes' list as the dominant element. Single-weight headline. |
| `/alternatives/traditional-marketing-agency` | 6 | refine | P1 | top captures + metrics |  |
| `/answers` | 6 | refine | P2 | in depth | hero 'Straight answers. Then the reasoning.' + serif question cloud: Keep the serif cloud as the visual idea, but drop the inline tags (or show the topic on hover/focus only) and let the questions wrap as a pure typograp |
| `/answers/ai-agent-vs-chatbot` | 5 | refine | P2 | in depth | question-as-chat-bubble H1 + orb avatar + glass answer card: Keep the 'answer first' structure but set it as an editorial page: a left-aligned H1 at real display size (Newsreader or Archivo, 48-56px), the answer as a lea |
| `/answers/can-i-do-seo-myself` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/does-website-redesign-affect-seo` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/front-end-vs-back-end-development` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-do-contractors-get-leads` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-do-dentists-get-new-patients` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-do-financial-advisors-get-clients` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-do-lawyers-get-clients` | 5 | refine | P2 | template sample | question-as-chat-bubble H1 + orb avatar + glass answer card: Keep the 'answer first' structure but set it as an editorial page: a left-aligned H1 at real display size (Newsreader or Archivo, 48-56px), the answer as a lea |
| `/answers/how-do-real-estate-agents-get-leads` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-does-google-ads-bidding-work` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-long-does-a-website-redesign-take` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-long-does-seo-take` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-do-ppc-agencies-charge` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-a-marketing-agency-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-a-rebrand-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-a-website-redesign-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-ai-automation-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-an-ai-receptionist-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-google-ads-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-it-cost-to-build-a-saas-product` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-it-cost-to-build-a-web-app` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-it-cost-to-build-an-ai-agent` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-law-firm-seo-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-local-seo-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-much-does-seo-cost` | 5 | refine | P2 | template sample | question-as-chat-bubble H1 + orb avatar + glass answer card: Keep the 'answer first' structure but set it as an editorial page: a left-aligned H1 at real display size (Newsreader or Archivo, 48-56px), the answer as a lea |
| `/answers/how-much-should-i-spend-on-google-ads` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-build-an-ai-agent` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-get-cited-in-chatgpt` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-get-more-google-reviews` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-get-on-the-first-page-of-google` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-manage-multiple-google-business-profiles` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-measure-marketing-roi` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-rank-higher-on-google-maps` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-rank-in-ai-overviews` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/how-to-use-ai-in-business` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/is-a-marketing-agency-worth-it` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/is-blogging-still-worth-it` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/is-email-marketing-worth-it` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/is-facebook-ads-worth-it` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/is-google-ads-worth-it` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/is-n8n-free` | 5 | refine | P2 | top captures + metrics |  |
| `/answers/is-seo-worth-it` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/n8n-vs-zapier-vs-make` | 5 | refine | P2 | template sample | question-as-chat-bubble H1 + orb avatar + glass answer card: Keep the 'answer first' structure but set it as an editorial page: a left-aligned H1 at real display size (Newsreader or Archivo, 48-56px), the answer as a lea |
| `/answers/next-js-vs-react` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-does-a-marketing-agency-do` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-does-an-seo-agency-do` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-a-good-conversion-rate` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-a-good-cost-per-lead` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-a-good-ltv-to-cac-ratio` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-a-good-roas` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-a-marketing-retainer` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-agentic-ai` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-an-ai-agent` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-an-mvp` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-backend-development` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-customer-acquisition-cost` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-generative-engine-optimization` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-incrementality-testing` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-lifecycle-marketing` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-llms-txt` | 5 | refine | P2 | template sample | question-as-chat-bubble H1 + orb avatar + glass answer card: Keep the 'answer first' structure but set it as an editorial page: a left-aligned H1 at real display size (Newsreader or Archivo, 48-56px), the answer as a lea |
| `/answers/what-is-marketing-mix-modeling` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-offline-conversion-import` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-programmatic-seo` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-rag-in-ai` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/what-is-technical-seo` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/when-to-hire-a-marketing-agency` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/when-to-rebrand` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/when-to-redesign-a-website` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/why-are-my-google-ads-not-converting` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/why-is-my-business-not-showing-on-google-maps` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/why-is-my-website-not-converting` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/why-is-my-website-not-ranking` | 5 | refine | P3 | top captures + metrics |  |
| `/answers/will-ai-replace-seo` | 5 | refine | P3 | top captures + metrics |  |
| `/compare` | 6 | refine | P2 | in depth | 'Every page, one line each.' glass card wall (6 cards, 4+2 orphan row): Remove it. If blurbs are wanted, add them as a second line inside the vs-spine rows. |
| `/compare/agency-vs-freelancers` | 6 | refine | P1 | in depth | hero: Option A left / centred H1 / Option B right: Rebuild it as a true split: two columns of equal weight, each option named in large serif with its one-line definition, and the question as a single-weight line between  |
| `/compare/agency-vs-in-house` | 6 | refine | P1 | template sample | hero: Option A left / centred H1 / Option B right: Rebuild it as a true split: two columns of equal weight, each option named in large serif with its one-line definition, and the question as a single-weight line between  |
| `/compare/fractional-cmo-vs-agency` | 6 | refine | P1 | top captures + metrics |  |
| `/compare/full-service-vs-specialist-agency` | 6 | refine | P1 | top captures + metrics |  |
| `/compare/retainer-vs-project` | 6 | refine | P1 | template sample | hero: Option A left / centred H1 / Option B right: Rebuild it as a true split: two columns of equal weight, each option named in large serif with its one-line definition, and the question as a single-weight line between  |
| `/compare/seo-vs-ppc` | 6 | refine | P1 | template sample | hero: Option A left / centred H1 / Option B right: Rebuild it as a true split: two columns of equal weight, each option named in large serif with its one-line definition, and the question as a single-weight line between  |
| `/guides` | 7 | refine | P2 | in depth | 'Foundational' / 'Intermediate' glass card grids: Remove it. Add one-line descriptions under each contents entry on the sheet if needed. |
| `/guides/how-to-choose-a-marketing-agency` | 7 | refine | P2 | in depth | contents rail / 'At a glance' box: Sticky contents rail with the current section highlighted. The at-a-glance box on paper, not glass. |
| `/guides/landing-page-optimization` | 7 | refine | P3 | top captures + metrics |  |
| `/guides/marketing-attribution-models` | 7 | refine | P2 | top captures + metrics |  |
| `/guides/technical-seo-audit` | 7 | refine | P3 | top captures + metrics |  |
| `/guides/website-migration-seo-checklist` | 7 | refine | P3 | top captures + metrics |  |
| `/insights/ai-is-infrastructure` | 6 | refine | P2 | in depth | header: H1 + italic serif standfirst: Align H1, standfirst and body to one left edge. Rewrite the titles without the formula. Replace 'leverage'. |
| `/insights/connected-systems` | 6 | refine | P2 | top captures + metrics |  |
| `/insights/website-as-operating-system` | 6 | refine | P2 | top captures + metrics |  |
| `/locations` | 6 | refine | P2 | in depth | 'Pick your market.' dot-matrix US map: Either remove it (the gazetteer already does the job) or replace it with a precise, labelled cartographic plate (state outlines, city labels, time-zone bands) in a printed-atlas mat |
| `/locations/atlanta` | 6 | refine | P2 | in depth | neighbourhood marquee ('Alpharetta • Sandy Springs • Marietta'): Remove it. If you want the areas, show a static list or a small locator map in the coverage cell. |
| `/locations/austin` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/boston` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/charlotte` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/chicago` | 6 | refine | P1 | template sample | rest of page: Apply the template fixes once. |
| `/locations/dallas` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/denver` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/houston` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/los-angeles` | 6 | refine | P1 | top captures + metrics |  |
| `/locations/miami` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/minneapolis` | 6 | refine | P1 | top captures + metrics |  |
| `/locations/new-york` | 6 | refine | P1 | template sample | rest of page: Apply the template fixes once. |
| `/locations/philadelphia` | 6 | refine | P1 | top captures + metrics |  |
| `/locations/phoenix` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/san-diego` | 6 | refine | P1 | template sample | rest of page: Apply the template fixes once. |
| `/locations/san-francisco` | 6 | refine | P1 | top captures + metrics |  |
| `/locations/seattle` | 6 | refine | P3 | top captures + metrics |  |
| `/locations/washington-dc` | 6 | refine | P1 | top captures + metrics |  |
| `/playbooks` | 6 | refine | P2 | in depth | hero 'HOW WE RUN IT, / STEP BY STEP.': Sentence case in markup (use CSS for caps if wanted) and a single weight. Remove the node-dot rail; the numerals are enough. |
| `/playbooks/creative-testing-system` | 7 | refine | P2 | in depth | contents rail / 'At a glance' box: Sticky contents rail with the current section highlighted. The at-a-glance box on paper, not glass. |
| `/playbooks/speed-to-lead` | 7 | refine | P3 | top captures + metrics |  |
| `/playbooks/topic-cluster-program` | 7 | refine | P3 | top captures + metrics |  |
| `/research/anatomy-of-a-50k-month-acquisition-system` | 7 | refine | P2 | in depth | contents rail / 'At a glance' box: Sticky contents rail with the current section highlighted. The at-a-glance box on paper, not glass. |
| `/research/organic-search-after-ai-overviews` | 7 | refine | P3 | top captures + metrics |  |
| `/research/paid-search-economics-high-ticket-services` | 7 | refine | P3 | top captures + metrics |  |
| `/research/why-saas-homepages-lose-the-sale` | 7 | refine | P2 | top captures + metrics |  |
| `/use-cases` | 6 | refine | P2 | in depth | hero 'The moment / you're in.' + 6-item index: A roman single-line headline. Keep the index. |
| `/use-cases/in-house-team-support` | 5 | refine | P2 | in depth | hero: serif H1 with gold italic second line + 4-column 'where it starts / what goes wrong / how we'd run it / where it lands' rail: Use a roman single-voice headline and rewrite the in-house H1. On mobile, stack the rail |
| `/use-cases/organic-traffic-drop` | 5 | refine | P2 | template sample | hero: serif H1 with gold italic second line + 4-column 'where it starts / what goes wrong / how we'd run it / where it lands' rail: Use a roman single-voice headline and rewrite the in-house H1. On mobile, stack the rail |
| `/use-cases/post-funding-growth` | 5 | refine | P3 | top captures + metrics |  |
| `/use-cases/product-launch` | 5 | refine | P2 | template sample | hero: serif H1 with gold italic second line + 4-column 'where it starts / what goes wrong / how we'd run it / where it lands' rail: Use a roman single-voice headline and rewrite the in-house H1. On mobile, stack the rail |
| `/use-cases/scaling-paid-media` | 5 | refine | P3 | top captures + metrics |  |
| `/use-cases/website-migration` | 5 | refine | P2 | template sample | hero: serif H1 with gold italic second line + 4-column 'where it starts / what goes wrong / how we'd run it / where it lands' rail: Use a roman single-voice headline and rewrite the in-house H1. On mobile, stack the rail |

### work (23 routes, mean score 5.7)

| Route | Score | Verdict | Priority | Reviewed | First action |
|---|---|---|---|---|---|
| `/work` | 6 | refine | P1 | in depth | hero ('What we build, / labelled honestly.' with the paper luggage tag): Keep the luggage-tag idea as a real label component (it suits 'labelled honestly'), set the headline in one voice, and give the first viewport to t |
| `/work/agntei` | 6 | refine | P2 | in depth | cover (paper case file, outline numeral, rubber stamp, spec ledger): Lead with the product: its own wordmark and a large live capture in the first viewport (as /preview/biluxr does), keep the ledger below as the spec str |
| `/work/reivesti` | 6 | refine | P2 | in depth | cover (paper case file, outline numeral, rubber stamp, spec ledger): Lead with the product: its own wordmark and a large live capture in the first viewport (as /preview/biluxr does), keep the ledger below as the spec str |
| `/work/signpro` | 6 | refine | P2 | in depth | cover (paper case file, outline numeral, rubber stamp, spec ledger): Lead with the product: its own wordmark and a large live capture in the first viewport (as /preview/biluxr does), keep the ledger below as the spec str |
| `/work/biluxr` | 7 | refine | P1 | in depth | cover (paper case file): Replace with the /preview/biluxr hero (wordmark at display scale, brand site and phone captures), keeping this page's status wording. |
| `/work/the-growth-engine` | 3 | remove | P2 | in depth | cover (paper case file with CONCEPT stamp): Retire the page; 301 to /work or to the matching solution page. |
| `/work/the-operating-layer` | 3 | remove | P2 | template sample (full page) + metrics | cover (paper case file with CONCEPT stamp): Retire the page; 301 to /work or to the matching solution page. |
| `/work/the-product-surface` | 3 | remove | P2 | template sample (full page) + metrics | cover (paper case file with CONCEPT stamp): Retire the page; 301 to /work or to the matching solution page. |
| `/work/the-relaunch` | 3 | remove | P2 | template sample (full page) + metrics | cover (paper case file with CONCEPT stamp): Retire the page; 301 to /work or to the matching solution page. |
| `/work/this-website` | 5 | reconstruct | P2 | in depth | cover + hero render: Show the real thing: the publish gate rejecting a thin page, a Playwright/axe run, the registry, rendered as actual output. |
| `/preview` | 6 | refine | P3 | top captures + metrics | flagship list: Add a status per entry (benchmark / ready to integrate / blocked: reason) and an 'archive' group for the kept-aside routes. |
| `/preview/home` | 10 | preserve | P3 | in depth | section headlines: Keep it in the hero (it is the titanium second voice), vary it below: single-tone for most, two-tone for at most two more. |
| `/preview/backend-engineering` | 8 | refine | P1 | in depth | hero axonometric: Render the full path at load; animate the packet, not the presence of the nodes. |
| `/preview/ai-agents` | 6 | refine | P1 | in depth | run console: Keep the engine; recompose around the deliverable (paper email with citations) as the centre, with fewer, larger panels. |
| `/preview/seo` | 9 | preserve | P1 | in depth | 'Where search problems actually live' (dark band, 10 mechanisms): Cut to the six that the example crawl actually exhibits and link each to its row in the issue register. |
| `/preview/hospitality` | 9 | preserve | P1 | in depth | premise essay: Verify both with a source and date, or soften to what the house must check with counsel. |
| `/preview/biluxr` | 5 | reconstruct | P1 | in depth | premise + 'Fewer members' tablet: Continue into the walkthrough. |
| `/preview/home-stage3` | 4 | remove | P3 | top captures + metrics | hero (BUILD/AUTOMATE/GROW ghost stack + tower): Archive. |
| `/preview/home/hero/b` | 6 | remove | P3 | top captures + metrics | hero B 'The monolith, in context': Keep archived; do not ship. |
| `/preview/home/hero/c` | 6 | remove | P3 | top captures + metrics | hero C 'Monumental type': Keep aside as a material study; do not ship as the hero. |
| `/preview/home/concept/a` | 5 | remove | P3 | top captures + metrics | hero 'Architectural Intelligence' (light beam through three prisms): Keep archived; do not ship. |
| `/preview/home/concept/b` | 4 | remove | P3 | top captures + metrics | hero 'The Operating System' (floating apps over a tabletop): Keep archived; do not ship. |
| `/preview/home/concept/c` | 6 | remove | P3 | top captures + metrics | hero 'Editorial Technology Institution' (machined object, section drawing): Keep archived; do not ship. |

### private (60 routes, mean score 5.0)

| Route | Score | Verdict | Priority | Reviewed | First action |
|---|---|---|---|---|---|
| `/account/forgot` | 3 | reconstruct | P2 | in depth | card: Rebuild on one shared auth layout: wordmark 'Ascervon' top-left, same card material, input and cream primary button as the portal sign-in, and a quiet footer line. Same component for reset, setup and invite. |
| `/account/reset/invalid-token-for-audit` | 3 | reconstruct | P2 | in depth | card: For an invalid token, swap the heading for 'This reset link has expired' and make 'Request a new link' the primary button. Put it on the shared auth layout. |
| `/portal/access` | 5 | refine | P1 | in depth | hero copy: Remove the pill and the mono label; set 'Welcome back.' in solid ink at a calmer size; use the approved type wordmark 'Ascervon'. |
| `/portal/invite/invalid-token-for-audit` | 5 | refine | P3 | in depth | card: Move it onto the shared auth layout; make 'Sign in' full width; add 'Ask Ascervon for a new link' as a secondary text link. |
| `/p/invalid-token-for-audit` | 2 | reconstruct | P1 | in depth | header/footer: Point the 404 at the current site chrome. For /p/* tokens, render a dedicated proposal-link state instead. |
| `/workspace/login` | 5 | refine | P3 | in depth | card: Use the shared auth layout and the type wordmark 'Ascervon' with a small 'Workspace' tag; keep the glyph only if Lumen approves it. |
| `/workspace/login/verify` | 5 | preserve | P3 | top captures + metrics | Preserve: Redirect to /workspace/login when no MFA challenge is pending is correct |
| `/workspace/setup` | 3 | refine | P2 | in depth | card: When setup is done, show 'Setup is complete' as the heading with a 'Sign in' primary button, and drop the instructions. |
| `/portal` | 7 | refine | P2 | in depth | greeting header: Use solid ink on the H1; put the four status counts on one row; fix the duplicated role string. |
| `/portal/welcome` | 6 | refine | P3 | in depth | headline: Widen the text column to two lines, use solid ink, and remove the hairline or end it before the card. |
| `/portal/projects` | 4 | refine | P3 | top captures + metrics | empty state: Either remove /portal/projects from the demo (redirect to the overview's Active work) or populate it from the same workstream fixtures. If it stays, compact the empty state. |
| `/portal/approvals` | 8 | preserve | P3 | in depth | filters: Make the categories one scrollable chip row, or merge them into a single select next to the Waiting/Decided toggle. |
| `/portal/deliverables` | 8 | preserve | P3 | in depth | grid: Give each type its own cover treatment (report = paper white, brief = graphite, media = photo crop) so the grid scans by type; tighten the gutters. |
| `/portal/documents` | 4 | refine | P3 | top captures + metrics | empty state: Merge into Deliverables (a 'Files' filter) or hide it in demo mode. |
| `/portal/billing` | 6 | refine | P2 | in depth | invoices table: Make the invoices table full width under the summary; one-line dates ('1 Dec 2026'); description in sans; reference in tabular figures; clear PDF action; 'Due' row highlighted. |
| `/portal/analytics` | 7 | refine | P2 | in depth | KPI strip: Show 6 KPIs with full labels, or use two-line labels. |
| `/portal/growth` | 6 | refine | P2 | in depth | opportunities: Turn opportunities into one evidence table or a list with expandable rows; link from the roadmap items instead of repeating them. |
| `/portal/campaigns` | 7 | refine | P3 | in depth | table (mobile): Use a two-column mobile row: name/channel/state on the left, primary result on the right, spend bar full width beneath. |
| `/portal/campaigns/c-meta-prospect` | 7 | refine | P3 | top captures + metrics | tabs: Cut to Overview / Performance / Creative / Timeline; fold experiments and recommendations into Overview. |
| `/portal/content` | 6 | refine | P3 | in depth | month calendar: Allow two-line chips with the status colour as a left rule, or default desktop to a week view; put unscheduled items in a side rail. |
| `/portal/creative` | 8 | preserve | P3 | in depth | review row: Add an edge fade and arrow controls, or fit four across. |
| `/portal/messages` | 7 | refine | P3 | top captures + metrics | composer: Detect the platform once and use it everywhere. |
| `/portal/integrations` | 6 | refine | P3 | top captures + metrics | source rows: Use distinct monochrome marks or two-letter codes that don't collide (GA4, GAds). |
| `/portal/team` | 5 | refine | P3 | top captures + metrics | studio team grid: Make it a roster list (avatar, name, role, remit) with one icon action per row, and keep the engagement lead as a single featured row. |
| `/portal/settings` | 6 | refine | P3 | top captures + metrics | layout: Use a single settings column; place Sign-in & security as a row, not a card. |
| `/portal/account` | 6 | refine | P3 | top captures + metrics | layout: Combine into one sheet-like account page; Settings and Account could be one route. |
| `/portal/help` | 6 | refine | P3 | top captures + metrics | keyboard card: Platform-aware keys. |
| `/workspace` | 4 | reconstruct | P1 | in depth | whole page: Reorder by urgency: lead with a short 'Needs you' list (MFA, authority requests, overdue), then a single compact metrics band; collapse empty sections into one line ('Delivery: no active engagements') instead |
| `/workspace/pipeline` | 4 | reconstruct | P1 | in depth | filter form: Use one compact filter bar with instant chips, a single search field and a views menu; save view as a menu action. |
| `/workspace/opportunities` | 4 | refine | P1 | in depth | filter form: Shared compact filter bar. |
| `/workspace/opportunities/new` | 5 | refine | P3 | top captures + metrics | form: Group into Company / Person / Engagement with two columns on desktop; style the selects to match the inputs. |
| `/workspace/opportunities/{opp}` | 4 | reconstruct | P1 | in depth | page structure: Turn it into a record with a fixed header (title, stage, owner, next action), tabs or a sticky section nav (Overview / Qualification / Discovery / Commercial / Activity), and edit in place or in a drawer  |
| `/workspace/opportunities/{opp}/intelligence` | 5 | refine | P2 | top captures + metrics | notices: Say 'No AI provider connected: set it up in Integrations'; use sans section heads. |
| `/workspace/opportunities/{opp}/audit/{aud}` | 6 | refine | P2 | top captures + metrics | report: Give the printable view the proposal document styling; in-app, use a findings table grouped by severity. |
| `/workspace/companies` | 5 | refine | P2 | top captures + metrics | filter: One shared filter bar component. |
| `/workspace/companies/{co}` | 5 | refine | P2 | top captures + metrics | related tables: Show related records as compact lists (ref, title, status, date) rather than full tables in half-width cards. |
| `/workspace/contacts` | 5 | refine | P3 | top captures + metrics | search card: Inline search field in the table header. |
| `/workspace/contacts/{ct}` | 4 | refine | P2 | top captures + metrics | related tables: Use compact related lists; refs never wrap (nowrap, tabular figures). |
| `/workspace/proposals` | 5 | refine | P2 | top captures + metrics | filter: Shared compact filter bar. |
| `/workspace/proposals/{pro}` | 5 | refine | P2 | in depth | builder layout: Put status + totals + primary action in a sticky header; collapse the workflow explanation to a stepper with tooltips; give the editor the width. |
| `/workspace/proposals/{pro}/compare` | 5 | refine | P3 | top captures + metrics | controls: Use a styled version picker (segmented v1/v2/v3) and a toggle. |
| `/workspace/proposals/{pro}/preview` | 7 | refine | P2 | in depth | cover: Swap the tracked mono for small sans labels; keep one quiet preview banner; drop the glass panes or replace them with a real paper texture. |
| `/workspace/agreements` | 5 | refine | P3 | top captures + metrics | filter: Shared filter bar. |
| `/workspace/agreements/{agr}` | 4 | reconstruct | P1 | top captures + metrics | document body: Typeset it like the proposal preview: paper surface, serif headings, numbered clauses, signature block with evidence. |
| `/workspace/projects` | 5 | refine | P2 | top captures + metrics | status chips: One badge component, sans, for every status and the Test flag. |
| `/workspace/projects/{prj}` | 5 | refine | P2 | top captures + metrics | milestones: Status as a clickable chip with a menu; hide empty deliverable lines. |
| `/workspace/billing` | 4 | refine | P2 | top captures + metrics | provider notice: 'No payment provider connected', with a link to Integrations. |
| `/workspace/tasks` | 4 | refine | P3 | top captures + metrics | default view: Default to 'All open' when 'Mine' is empty, or show unassigned tasks below. |
| `/workspace/notifications` | 5 | refine | P3 | top captures + metrics | badges: One severity badge; one-line titles. |
| `/workspace/intelligence` | 5 | refine | P3 | top captures + metrics | notices: Human wording; move developer detail to a 'Technical details' disclosure. |
| `/workspace/automation` | 4 | refine | P2 | top captures + metrics | outbox grid: Two clean rows, or a single status line ('52 succeeded in 7 days · nothing queued or failing'). |
| `/workspace/automation/templates` | 5 | refine | P3 | top captures + metrics | preview: Render the HTML email inline in a light/dark toggle frame; human wording in the notice. |
| `/workspace/integrations` | 4 | refine | P2 | top captures + metrics | variable tables: Lead with one row per provider (status, last check, action); move the variable tables into each provider's detail drawer. |
| `/workspace/catalog` | 4 | refine | P2 | top captures + metrics | service cards: Use a catalog table (service, model, price range, approval) with a detail drawer per service. |
| `/workspace/commercial` | 3 | refine | P2 | top captures + metrics | page: Split into tabs (Margins, Classifications, Ways in, Agent authority) and move the explanation into a side note. |
| `/workspace/decisions` | 4 | refine | P3 | top captures + metrics | import form: Put import behind an 'Import from desk' button; lead with the decisions register. |
| `/workspace/revenue` | 5 | refine | P3 | top captures + metrics | window selector: Segmented control with the active window shown. |
| `/workspace/readiness` | 4 | refine | P2 | top captures + metrics | levels table: Make it a matrix: gates as rows, levels as columns, a status dot in each cell, with filters for 'blocked by founder'. |
| `/workspace/settings` | 5 | refine | P3 | top captures + metrics | naming: Name it 'Authority policies'. |
| `/workspace/account/security` | 3 | reconstruct | P2 | top captures + metrics | shell: Render inside the workspace shell as an Account page. |

