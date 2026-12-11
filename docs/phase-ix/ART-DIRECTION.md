# Phase IX art direction: weakness inventory and route plan

## 1. Visual weakness inventory (before)

Contact sheets of 40 routes at 1440×900 and 390×844, captured from the Phase
VIII production build before any Phase IX change
(`scratchpad/p9/before/sheet-d.png`, `sheet-m.png`).

| Weakness | Where | Evidence |
| --- | --- | --- |
| One hero template | 34 of 40 routes: every service, every industry, solutions, managed services, intelligence, architect, compare, alternatives, use cases, locations, combos, answers, automations | Same `LandingHero`: pill eyebrow, left headline, paragraph, two buttons, facts row, glass panel on the right |
| Two-tone headline everywhere | Same routes | White first line, grey second line (`t-lit` plus `t-accent`) |
| One light recipe | Same routes | The `LightField` radial glow in purple, blue or green behind every hero |
| Right panel as the only differentiator | Service pages | A "What we measure" signal panel on 12 of 18 services; the bespoke demos sit below the fold |
| Industry worlds boxed in | Six flagship industries | Bespoke worlds squeezed into the right column of the split template |
| Mobile is the desktop, stacked | All template routes | Headline, paragraph, buttons, facts, then the panel far below the first screen; the focal visual never appears on the first phone screen |
| Thin managed services hero | `/managed-services` | Static run-sheet on the template; Phase VIII added it to fill an empty panel |
| Solutions as cards | `/solutions` | A pillar map plus a grid of system cards; no sense of a connected system |
| Identical entrance motion | Site-wide | `data-reveal` fade and up on every hero element |
| Navigation gaps | Header | Solutions and managed services only in the footer; the Grow menu missing email, social and content |

The homepage, the sign-in page and `/start` did not use the template and read
as individually designed. That contrast was the clearest sign of the problem.

## 2. Route-specific art direction plan

Each route's hero owns its whole composition through the route hero registry
(`src/components/heroes/`), or, for template-driven families, a dedicated
composition in the landing kit.

| Route | Approach | Focal object | Palette and type |
| --- | --- | --- | --- |
| Front-end engineering | Product-led construction | An enterprise application being built: code, component tree, tokens, responsive previews updating together | Charcoal, platinum, deep cobalt; a light app canvas |
| Back-end engineering | Technical infrastructure, cross-section | A request descending through edge, auth, API, transaction, queue and webhook, with terminal, tests and traces | Obsidian, titanium lines, one signal colour; title block type |
| Full-stack | Layered spatial stack | Seven planes in depth; a visitor action travels down and back | Centered, generous negative space |
| Web design | Editorial, typography-led | A page proofed at three breakpoints with grid lines | Architectural white and ivory; editorial serif |
| AI agents | Cinematic central intelligence, full-bleed | Orchestrator, roles, tools, permission boundary, approval gate, deliverable | Obsidian, restrained ultraviolet, warm approval |
| Custom AI | Data-led, asymmetric | Documents → chunks → index → retrieval → cited answer → evaluation gate | Deep cobalt and white |
| AI automation | Cinematic narrative | A messy inbox classified, routed, acted on and closed; rule versus model | Charcoal, teal |
| Workflow automation | Interactive workspace | A process-map editor with a clickable bottleneck | Light canvas in a dark frame |
| SEO | Technical infrastructure | A crawl graph with indexing states | Charcoal, titanium |
| Local SEO | Full-bleed geographic | A town map with a responsive visibility grid | Muted cartographic |
| Marketing analytics | Data-led | Three platforms claiming the same conversions, reconciled | Chart as the hierarchy |
| Branding | Typography-led specimen | An identity system specimen with switchable applications | Architectural white or platinum |
| Content marketing | Editorial | A magazine spread from a real audience question | Warm editorial, Newsreader |
| Paid media | Interactive workspace | Campaign construction with a reacting budget governor | — |
| Conversion optimization | Asymmetric experimental | Two printed page proofs with a variant toggle | — |
| Email marketing | Cinematic narrative | One customer's lifecycle on a time axis | Editorial headline |
| Social media | Product-led studio | Fanned phone cut-downs, brief and calendar | Lighter, warmer studio |
| Marketing automation | Centered architectural | A radial routing hub with a consent gate | Centered headline |
| Real estate | Full-bleed geographic intelligence | The plat map fills the screen; a survey title block | Cyanotype |
| Professional services | Centered editorial restraint | Enquiry card, seal, private workspace with air | Warm paper |
| Home services | Active operations | Full-width dispatch board, AI reception | Operations header bar |
| SaaS | Product-led | The release instrument as a product shot | — |
| E-commerce | Premium commerce | A storefront moment with the operations layer revealed on exploration | — |
| Hospitality and luxury | Large-format editorial | The line-drawn hotel plate, very large serif type, a concierge card | Ivory and stone |
| Managed services | Interactive operations | An Operations Command Center: monitor, maintain, optimize, evolve | — |
| Solutions | Interactive system | Inquiry → qualification → CRM → orchestration → proposal → agreement → onboarding → operations → reporting | — |
| Compare and alternatives | Versus | Two options around the decision | — |
| Use cases | Narrative | Problem to outcome | — |
| Locations | Market report, typography-led | The market name as a masthead | — |
| Solution detail pages | Blueprint | The system as a drawn plan | — |
| Service × industry | Pairing | The service joined to the industry | — |
| Answers hub | Typography-led, quiet | The questions themselves | — |
| Automations, Architect, Intelligence | Product-led tools | The tool itself, higher on the page | — |

Shared identity stays: obsidian, optical depth, architectural geometry, glass
where it earns its place, the four house typefaces (Inter, Instrument Serif,
Newsreader, Geist Mono), and the same navigation, controls contract and
accessibility rules.

## 3. Outcome

See section 3 of `REPORT.md` (Phase IX) and the after contact sheets.
