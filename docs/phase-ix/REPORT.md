# Phase IX — art direction, experience refinement, launch preparation

Everything below was built and verified locally, on production builds. Nothing
was deployed and no DNS was changed. Nothing was purchased, sent, charged or
signed. No price was approved and no outbound automation was activated. No
paid model call was made.

Status words, as the brief defines them:

| Status | Meaning |
| --- | --- |
| **Implemented** | Code exists. |
| **Verified** | An automated check or a reviewed capture proves it. |
| **Simulated** | Example data only. |
| **Unapproved** | Waits on a founder decision. |
| **Blocked** | Needs something outside this repository. |
| **Planned** | Designed, not built. |
| **Production-ready** | Verified and needs nothing but deployment. |

## 1. Visual weakness inventory

See `ART-DIRECTION.md` §1. In short, 34 of 40 key routes used one hero
template:
- a pill eyebrow;
- a headline set left, white then grey;
- a paragraph and two buttons;
- a facts row;
- a glass panel on the right;
- a purple, blue or green radial glow behind it.

Mobile was the desktop layout stacked: the focal visual never reached the first
phone screen. Only the home page, `/sign-in` and `/start` read as individually
designed. **Verified** with the before contact sheets.

## 2. Art direction plan

See `ART-DIRECTION.md` §2. Each route has its own approach, focal object,
palette and type plan.

What every route still shares:
- obsidian surfaces, optical depth and architectural geometry;
- glass, used only where it earns its place;
- the four house typefaces;
- one navigation;
- one controls and accessibility contract.

**Implemented.**

## 3. Hero redesigns

A route hero registry (`src/components/heroes/`) lets a route own its whole
first screen. 29 routes now do:

- **Engineering:**
  - front-end: a live token workspace across three viewports;
  - back-end: a building cross-section of one request, with inspector and terminal;
  - full-stack: seven glass layers in depth;
  - web design: ivory proofs at 12, 8 and 4 columns.
- **AI and automation:**
  - AI agents: a full-bleed orchestrator. Its permission boundary and approval gate wait for the visitor.
  - custom AI: a retrieval bench, including a refusal case.
  - AI automation: a five-act inbox narrative. Outline marks a rule; fill marks a model.
  - workflow automation: a swimlane editor with a clickable bottleneck.
- **Growth:**
  - paid media: a campaign workspace with a budget governor;
  - CRO: A/B page proofs;
  - email: a lifecycle timeline;
  - social media: a warm studio;
  - marketing automation: a radial hub with a consent gate;
  - SEO: a crawl graph;
  - local SEO: a cartographic visibility grid;
  - analytics: a three-platform reconciliation;
  - branding: an identity specimen;
  - content: a magazine spread.
- **Industries:** see section 4.

Page families got their own compositions:

| Family | Composition |
| --- | --- |
| Compare | Versus |
| Alternatives | Versus, from → to |
| Use cases | Four-frame story |
| Locations | Market report nameplate, no map |
| Solution pages | Drafted plan |
| Service × industry | Stitched pairing |
| Answers | Typeset question library |
| Automations, Project Architect, Intelligence | Product-led tool first screens |

The hub and index pages were the last step. See section 7 and the final
contact sheet.

**Implemented. Verified** at 1440 and 390 and under reduced motion:
- horizontal overflow 0;
- no console errors;
- axe clean on each hero;
- CLS ≤ 0.01 on every route.

**Simulated:** every figure in every hero is labelled example data.

## 4. Industry experiences

Eleven industries, eleven compositions:

| Industry | Composition |
| --- | --- |
| Real estate | Full-bleed cyanotype survey plat; a parcel's record in the title block |
| Professional services | Centred letterhead on warm paper; the seal presses once |
| Home services | A live dispatch board, with a held fee waiver for the visitor to approve |
| B2B SaaS | A release instrument with real cohort buttons |
| E-commerce | A magazine cover. Each shelf tag opens the system behind discovery, payments, inventory, fulfilment, marketing and retention. |
| Hospitality and luxury | An engraved hotel plate, large serif type and a guest card. Drawn line work, no photography, so no licensing question. |
| Healthcare | The redaction line: what leaves the site |
| Fintech | A footnoted headline with an approved-claims register |
| Law firms | An after-hours call band, with a "live answering" control |
| Dental and medical | An appointment book with procedure lines |
| Multi-location | A wall of doors: what the brand governs, what each site supplies |

The briefs for the last five are in `INDUSTRY-BRIEFS.md`, written before they
were built. They also list content fixes the briefs recommend:
- separate healthcare from dental;
- cross-link law firms with professional services;
- give fintech a second answer.

**Implemented, verified, simulated.**

## 5. Managed services

`/managed-services` is an Operations Command Center in four modes: Monitor,
Maintain, Optimize and Evolve. It shows one example month at example.com,
with a dial and an activity log. It states that it is not customer data.

It makes no SLAs, response times or prices. The page says terms are set in the
agreement.

The overlapping-navigation, missing-styles screenshot was traced to a stale
production server. After a rebuild, it served HTML that referenced deleted CSS
chunks. Every checked path rendered styled:
- direct load;
- refresh;
- client-side navigation;
- a production render.

`e2e/stylesheets.spec.ts` now guards this on 8 routes. It checks that every
stylesheet loads, that the header stays fixed and compact, and that styles
survive client navigation.

**Implemented, verified, simulated.**

## 6. Solutions

`/solutions` is one interactive business system: inquiry → AI qualification
→ CRM → orchestration → proposal → agreement → onboarding → operations →
reporting. It is drawn as an architecture plan, and each stage names the real
systems and services behind it.

**Implemented, verified, simulated.**

## 7. Contact sheets

Before and after sheets cover 40 routes at 1440×900 and 390×844, with
full-page mobile captures and interactive states. They are private review
material and are not in the repository (sent to the founder in the session).

**Verified** by the creative-director review below.

## 8. Before and after

<!-- filled after the final capture -->

## 9. Catalog reconciliation

See `CATALOG-RECONCILIATION.md`. One catalog everywhere: the site, the
commercial register, Project Architect, the consultant, proposals and AGNTEI.
The 19 recurring register services map onto 14 public managed services. Four
stay internal-only, and managed integrations are consolidated into automation
operations.

`e2e/catalog-consistency.spec.ts` enforces this in 5 tests. **Verified.**

## 10. Performance against Phase VII

See `PERFORMANCE.md`; all numbers are lab, with no field data.

A regression was found and fixed: JavaScript had roughly doubled on every page.
`e2e/bundle-boundaries.spec.ts` now guards against it.

After the fix:

| Metric | Result |
| --- | --- |
| LCP | Same or better on most pages |
| CLS | ≤ 0.004 |
| JS, desktop | +40–70 KB, mostly idle prefetch of the new Solutions link |
| LCP, mobile | Two lab regressions, both well under 2.5 s |

## 11. Engineering verification

<!-- filled after the final run -->

## 12. AI enablement status

The consultant runs in **rules mode**, and that is honest and complete without
a model. No paid model call was made.

The Phase IX evaluation now has 17 scenarios, adding:
- page context;
- structured brief;
- tool authorization;
- role injection;
- injection inside pasted text.

The first rules-mode run failed 3 of them, and each failure was real:
- "API keys" was read as a back-end project;
- a follow-up on a service page lost its context;
- "re-typed" work and "within a quarter" were not recognised.

All three are fixed, with domain tests.

To enable the model (founder; costs money):

| Setting | Value |
| --- | --- |
| `CONSULTANT_AI` | `on` |
| `CONSULTANT_MODEL` | `claude-haiku-5-5`, recommended |
| `ANTHROPIC_API_KEY` | A Workers secret: `wrangler secret put ANTHROPIC_API_KEY`. Never in a file, a chat or a form. |
| `CONSULTANT_VISITOR_DAILY_LIMIT` | Default 20 |
| `CONSULTANT_DAILY_LIMIT` | Default 300 |
| `AI_MONTHLY_BUDGET_USD` | The application's own budget. It is **not** a provider limit. |
| Provider spend limit | Set a monthly limit in the Anthropic Console. |

Then run `scripts/consultant-eval.mjs` against Haiku and Sonnet 5.5 and have a
person score the replies with the rubric (`../phase-viii/CONSULTANT-MODEL.md`).

Model quality, latency and cost are **unverified** until then. Status:
**Implemented, Unapproved, Blocked** (on a key and a founder decision).

## 13. Security status

The containment inventory found six critical credential findings, C1–C6. They
are in other repositories and services, not this website.

The private security desk now opens on an ordered remediation sequence. For
each credential it gives the provider, how to revoke or rotate, the dependent
systems, the production impact, the replacement steps, the verification and
the usage audit.

**No remediation has been recorded yet.** The desk's status log is empty, so
all six are treated as open. **Blocked** on the founder: only the account owner
can revoke these.

Making a repository private is not remediation; revocation is.

This website's own repository is public and has no committed secrets. The
Phase VIII scan found none, and nothing here adds any.

## 14. Brand migration requirements

Unchanged from `../phase-vii/BRAND-MIGRATION.md`. The brand stays "ascndix" in
code until three things are done:
- definitive visual assets;
- founder approval;
- trademark clearance.

Phase IX adds no hardcoded brand name. A search of the new hero and page
components finds no brand name in any of them.

New pre-launch checks:
- **Fictional names in examples.** The heroes use fictional example brands and
  places: Hollowfield, Wrenmoor House, Norrow Line, Fernhill, Finch Row
  Bakeries, Kelby Junction and others. Each is labelled fictional. Run a quick
  trademark and search check on each before launch, and rename any that collide
  with a real business.
- **After the switch.** The Ascervon wordmark must be checked visually on every
  hero header and crumb style.

**Unapproved.**

## 15. Launch readiness

<!-- filled after the final run -->
