# 21 · Commercial architecture (proposed)

Status: **proposal for founder review** (F-16D §9), written 14 Dec 2026 by lane D3. Nothing
here is implemented, priced, licensed or offered. It sets out what Labs *could* sell later,
what each offer would need first, and in which order. It does not authorise monetisation,
payments, accounts or published terms (F-16D boundaries).

This repository is public. The document holds **no Ascervon prices, rates, margins or
commercial terms**. Prices, if any are ever set, come only from the private commercial desk,
as for services (`docs/phase-ii/SERVICE-ARCHITECTURE.md` on the Phase II branch). Competitor
figures below are list prices published by those companies, each with its source and the date
it was read. Every estimate is labelled **(estimate)**. Nothing is a forecast of revenue.

**Successor documents (15 Dec 2026, founder directive F-17D).** This document remains the
base evaluation; its rules in section 1 and gates in section 5 still apply. The commercial
direction is now developed in: [25](25-COMMERCIAL-ECOSYSTEM.md) (one shared platform for the
six Ascervon brands: identity, entitlements, billing, CRM), [26](26-ACCOUNTS-AND-EMAIL.md)
(accounts, registration gates, email), [27](27-FREE-AND-PREMIUM.md) (free, premium and
service conversion for fifteen resource types), [28](28-RECURRING-REVENUE.md) (ten recurring
and licensing models; extends section 3.9 and re-checks section 4),
[29](29-RESOURCE-PAGES.md) (the standard public resource page),
[30](30-AGNTEI-OPERATIONS.md) and [34](34-AGNTEI-DIGITAL-PRODUCTS.md) (AGNTEI, draft-only) and
[31](31-IMPLEMENTATION-PLAN.md) (sequencing). Where they differ from this document, they are
the newer proposals. Founder decision E13 (`DECISIONS.md`) narrows rule 3 below.

## 1. The rules every offer must keep

These come from F-13D-LABS §03 and §08, decisions D2, D3, D6, D9 and D10, and doc 04 §8.
An offer that breaks one of them is out, however attractive.

1. **Free resources stay complete.** A free component, tool, kit or example website is
   useful on its own, with full source, documentation and a licence that allows commercial
   use. Nothing free is later moved behind a payment, cut down or given a watermark.
2. **Premium is additional, never subtractive.** A paid item is a different thing (more
   scope, more pages, more support), not the free item with parts removed.
3. **No forced registration.** Nobody needs an account, an email address or a form to view,
   copy, install or download anything free. No limit on copies a day. *(Narrowed on 15 Dec
   2026 by founder decision E13: a verified email is intended for valuable downloads,
   exports, complete personalised reports and saved resources; previews, demonstrations,
   documentation and explanations stay public. See docs 26 §2 and 27 §4.)*
4. **No intrusive capture.** No pop-ups, exit intents, email gates, countdowns, chat
   interruptions or "book a call" walls (doc 04 §8). One quiet contextual line per resource
   to the matching service is the whole commercial surface of a free page.
5. **No conversion barriers.** No dark patterns, pre-ticked boxes, fake scarcity or
   artificial urgency. Cancellation (if anything recurring ever exists) is as easy as joining.
6. **Honest numbers only.** No displayed counts unless measured and labelled with what they
   measure (D6, doc 13 §4). A registry request is never shown as an installation.
7. **No paid education.** Tutorials ship free with each resource; the Academy platform is
   deferred (D9). This architecture therefore proposes no courses. *(F-17D asks for paid
   professional education to be evaluated; doc 28 §3.10 does so and leaves this rule to a
   founder decision on D9.)*
8. **No public pricing for services.** The scope planner plans scope, not price (D10).
9. **Nothing paid lives in this public repository.** Premium source, licence keys and
   customer data must never be committed here (doc 15: the repository is public today).

## 2. Two kinds of value: direct and acquisition

| Kind | What it means | How it is measured (D6, aggregate only) |
|---|---|---|
| **Direct monetisation** | Someone pays for a Labs product | Orders and refunds in the payment provider, reported privately |
| **Acquisition** | A free resource leads someone to a commercial conversation about a service | Inquiries whose `source` is a Labs page, classified by the existing qualification logic (doc 05 §7). "Resource user" and "commercial opportunity" stay separate rows. |

Labs today is entirely acquisition. The proposal keeps it that way until the prerequisites
in section 5 exist, and keeps acquisition as the main purpose afterwards: Labs is the
public proof of the craft behind Ascervon's services.

## 3. The offers, evaluated

Each offer below has the same headings: what it is, value to the user, why it stays
honest, direct or acquisition, prerequisites (licensing, support, payments), risks and
recommendation.

### 3.1 Free downloadable components

- **What:** the Ascervon UI components, installed through the shadcn-compatible registry
  or copied from the page, with measured size, reduced-motion still states and honest
  fallbacks (doc 01 §4).
- **Value:** production-ready source a developer owns outright, with documentation other
  libraries do not publish (per-component weight, browser matrix, still states).
- **Why it stays honest:** MIT (D2), no account, no copy limits, no Pro upsell inside the
  component, no attribution link required beyond the MIT notice.
- **Kind:** acquisition. It is the foundation of everything else.
- **Prerequisites:** already in place for C0 (registry, licence headers, clean-app
  verification, doc 15). For public release: D5 distribution repository, third-party
  inventory (lane D2), founder approval per collection.
- **Support:** public issues on the distribution repository, answered on a best-effort basis
  stated in the README. No support promise is implied by the free tier.
- **Risks:** maintenance load grows with the catalogue; a broken free component damages the
  brand more than no component. Mitigation: the "ceiling, not quota" rule (doc 03 §4) and
  the verification gate for each release.
- **Recommendation:** keep, as the permanent base. Never reduce.

### 3.2 Premium component collections

- **What:** separately released collections with more scope than the free ones, for example
  complete application sections built from several components (C5-style commerce flows),
  advanced data interfaces, or a full set of variants with design-tool-free token themes.
- **Value:** time saved on large, composed pieces a team would otherwise build itself,
  with the same documentation standard as the free items.
- **Why it stays honest:** the free collections remain whole; premium collections are
  composed products, not the free components with features removed. Each premium page
  shows exactly what is included, its weight, its dependencies and its limitations before
  purchase. No "Pro" badges scattered through the free catalogue.
- **Kind:** direct monetisation, with acquisition as a side effect.
- **Prerequisites:**
  - *Licensing:* a commercial licence per seat or per project, drafted by counsel (doc 07
    §1). It must say what a buyer may ship in end products and what they may not
    redistribute. Not MIT.
  - *Distribution:* a private, authenticated registry. The shadcn registry format supports
    namespaces with headers taken from environment variables (Appendix C, "namespaces"), so
    a licensed buyer could install with a token. That is server-side code with auth, rate
    limits and an operating cost (doc 06), so it needs D1's infrastructure plan first.
    Premium source must never be in this public repository or in the public distribution
    repository.
  - *Payments:* the existing payment work covers client invoices only (`docs/phase-x/PAYMENTS.md`:
    bank transfer and Stripe hosted invoices; nothing is live). Self-serve purchase of
    digital goods needs a new pathway, plus sales tax and VAT handling on digital products
    across jurisdictions. Whether to use a merchant of record or handle tax directly is a
    decision for the founder with an accountant.
  - *Support:* a written support policy (scope, response expectations, update period),
    a refund policy, and a person assigned. Support is the cost that grows with sales.
- **Risks:**
  - Source-distributed code is easy to share without paying; enforcement is legal, not
    technical. Counsel's view is needed (lane D2's counsel brief).
  - A crowded market (doc 01 §2). Several competitors sell one-time lifetime access
    (section 4), which sets buyer expectations.
  - Splitting attention between free and paid lowers the quality of both.
- **Recommendation:** the first direct offer to pilot, but only after section 5's gates.
  One collection, one-time licence, no subscription.

### 3.3 Complete website templates

- **What:** today, free *example websites* for fictional brands (Fenwright, doc 14), with
  MIT code and kit assets under the kit licence. A premium template would be a larger,
  production-oriented site (more page types, a content model, a CMS adapter, a deployment
  guide), clearly a different product.
- **Value:** a full site that installs, builds and is documented, made to the standard of
  Ascervon's own work, for teams that want a head start rather than a custom engagement.
- **Why it stays honest:** the free example websites stay free and complete. A premium
  template is labelled as a template (not client work, not a case study), with its
  fictional content marked, and its live preview is the real thing a buyer receives.
- **Kind:** direct, and a strong acquisition route to web design and front-end services.
- **Prerequisites:** the template licence (doc 07 §1: use and adapt commercially, no resale
  of the template as a template; counsel), fictional names cleared (lane D2), dependency
  update policy, the same payment and support prerequisites as 3.2.
- **Risks:**
  - **Conflict with the web design service.** A cheap ready-made site can undercut the
    service it is meant to advertise. Mitigation: templates cover what a template does well
    (a standard structure); the service line on each template names what it does not do
    (identity, content strategy, integrations).
  - **Templates are the resources most often scraped and resold** (doc 07 §1).
  - Phase II boundary: templates are not white-label work and do not replace it
    (SERVICE-ARCHITECTURE §10, rule 2).
- **Recommendation:** second direct offer, after a premium collection has shown the
  payment and support path works.

### 3.4 Advanced animation libraries

- **What:** motion systems beyond single components: choreographed sequences, scroll-linked
  stages, shader presets and variable-font motion, each with a designed still state.
- **Value:** cinematic motion that respects reduced motion and declares its weight and GPU
  cost, which the sampled libraries do not publish (doc 01 §3).
- **Why it stays honest:** the free motion components and the easing editor stay free.
  A premium library is a larger, curated set with its own documentation, not a paywall
  on easing curves.
- **Kind:** direct.
- **Prerequisites:** shader provenance notes for every preset (doc 07 §2: no Shadertoy or
  Book of Shaders derivatives), the commercial licence from 3.2, performance budgets
  enforced in CI (doc 05 §8).
- **Risks:** the most saturated category in the market (doc 01 §2: aurora, beams, shimmer,
  particles). Weight and accessibility claims must be measured, never asserted. GPU effects
  need real-device checks that Labs has not yet done (README, "proposed").
- **Recommendation:** later, and only for motion that is visibly original (for example the
  width-axis and optical work). Do not enter the generic effects market.

### 3.5 Brand identity kits

- **What:** today, free fictional kits (Fenwright, Halvarre) as reference material.
- **Value of the free kits:** a complete demonstration of how an identity system holds
  together, with tokens developers can use (doc 10 §2).
- **Why selling identities would not be honest:** a kit's marks belong to a fictional
  brand. Selling them for adoption as a real business's identity would invite trademark
  conflict for the buyer, contradict the kit licence (doc 14 §2: not to be used as a real
  business's identity) and undercut the branding service (doc 03 §1 keeps logo generation
  out for the same reason).
- **What could be sold instead:** a *brand system template*: the guideline document source
  (template M2), token architecture, application templates (stationery, social, signage
  layouts) with no marks, for teams to fill with their own identity.
- **Kind:** the free kits are acquisition for branding work. A brand system template would
  be direct, at small scale.
- **Prerequisites:** counsel-drafted kit licence (DECISIONS: CC BY cannot carry D3), name
  clearance (lane D2), fonts strictly OFL with licences included (doc 07 §3).
- **Risks:** confusion between "example identity" and "identity for sale". Mitigation: never
  sell marks; label every kit "Fictional brand · example by Ascervon Labs" (doc 07 §5).
- **Recommendation:** keep kits free. Consider a mark-free brand system template only
  after templates (3.3) exist. Never sell a fictional brand's identity.

### 3.6 Commercial application starter kits

- **What:** starter applications for common product shapes (an authenticated dashboard,
  a content site with a CMS, a commerce front end), assembled from Labs components.
- **Value:** a working, typed, tested starting point with the boring parts done.
- **Why it can stay honest:** only if each starter is written fresh for Labs and states its
  security model and limits. Doc 14 already forbids exposing Ascervon's internal or
  commercial software; starters must not be extracted from the portal, workspace or CRM.
- **Kind:** direct, with acquisition to web app and back-end services.
- **Prerequisites:** security review per release, a dependency and vulnerability update
  commitment, documented auth and payment integrations that use the buyer's own accounts,
  the commercial licence, support policy.
- **Risks:** **the highest liability of any offer.** Authentication and payment code that
  ships to many buyers carries a duty to patch it. A starter that goes unmaintained harms
  buyers and the brand. It also sits close to the custom web app service.
- **Recommendation:** last among product offers, and only if there is a named person to
  maintain them. The free M3 starter (doc 03 §6) comes first and tests demand.

### 3.7 Premium Composer functionality

- **What:** Composer is an experimental beta proof of concept (doc 17; F-16D §4). Its
  proposed extensions (more section types, multi-section pages, kit tokens, registry
  export, doc 17 §9) are not built.
- **Value:** faster composition of a hero or section from parts the user then owns.
- **Why charging for it is hard to make honest now:** doc 17 rules out accounts and
  server-side storage permanently, and the export must work independently of Labs.
  Client-side feature gates in a browser tool are not enforceable, so a "premium Composer"
  would need accounts or licence checks, which contradict both rules.
- **An honest variant, later:** Composer stays free. When premium collections exist, their
  parts could appear in Composer *labelled as premium*, and the export would reference them
  through the buyer's own authenticated registry namespace. The composition is still free;
  only the premium parts need a licence, and the export says so in its install notes.
- **Kind:** acquisition now; a showcase for premium collections later.
- **Prerequisites:** Composer passing independent usability and engineering review as a
  beta (F-16D §4), premium collections and the authenticated registry (3.2).
- **Risks:** turning an experiment into a paid product before it is stable; confusion
  about what the free export includes.
- **Recommendation:** do not sell Composer features. Revisit only the labelled-parts
  variant, after 3.2.

### 3.8 Commercial implementation services

- **What:** Ascervon's existing services building the real thing: front end, back end, AI
  agent interfaces, branding, web design. Labs does not create new services.
- **Value:** a team that has published the method and the components can build them into a
  client's product, with integration, data and operations.
- **Why it stays honest:** each resource ends with one contextual line to the matching
  service, and only to **published, verified** services (SERVICE-ARCHITECTURE §10, rule 4).
  Fictional kits are never presented as experience or client work (rule 1). Templates are
  not white-label work (rule 2). Labs education is general, not consulting (rule 3).
- **Kind:** acquisition into direct service revenue. This is the main commercial purpose of
  Labs.
- **Prerequisites:** the inquiry flow records the Labs page as `source` (doc 05 §7); the
  scope planner (D10, no pricing) can take the resource as context; the Phase II service
  architecture decides which services are sellable.
- **Risks:** a resource page that oversells a service; a line pointing to a service that is
  not verified. Mitigation: the line comes from the catalogue entry and is checked against
  the published service list in CI, as `e2e/catalog-consistency.spec.ts` does for the
  Architect.
- **Recommendation:** in place from the first public release.

### 3.9 Optional memberships

- **What:** a recurring plan covering premium collections, templates and updates.
- **Value:** one purchase for teams that use several premium items, and steady updates.
- **Why it can stay honest:** only if membership never gates anything free, never offers
  "early access" to resources that will be free (that turns free releases into a waiting
  room), and cancels in one step.
- **Kind:** direct, recurring.
- **Prerequisites:** at least two premium products in the catalogue, a release cadence that
  has held for a sustained period (the length is the founder's call), subscription billing,
  tax handling, a support rota, and a stated policy for what members keep after cancelling.
- **Risks:** a recurring promise needs a recurring output. If releases slow, members pay for
  nothing new. Most competitors in the sample sell one-time access (section 4), so a
  subscription may meet resistance (estimate, from that sample only).
- **Recommendation:** not before one-time premium products have worked. Possibly never.
  *(Evaluated in full, with team, agency and enterprise variants, in doc 28.)*

## 4. Published competitor prices (for orientation only)

*Re-checked and extended on 15 Dec 2026 in doc 28 §5.*

List prices as published by each company. From Appendix C (read 13 Dec 2026) unless
marked otherwise. These are their prices, not proposals for Ascervon.

| Company | What is sold | Published list price | Model | Source |
|---|---|---|---|---|
| Magic UI | Pro: templates and landing page sections | $199, "Lifetime Access" | One-time | [pro.magicui.design](https://pro.magicui.design/) |
| Aceternity UI | Paid plans with premium blocks, templates, landing pages | $169 (1-Year), $199 (Lifetime), $1,590 (Team) | One-time | [ui.aceternity.com/pricing](https://ui.aceternity.com/pricing) |
| Kokonut UI | Pro components and templates | $159, lifetime | One-time | [kokonutui.com](https://kokonutui.com/) |
| Skiper UI | Premium | $129; "Exclusive" $549 marked "Coming Soon" | One-time | [skiper-ui.com](https://skiper-ui.com/) |
| Hover.dev | Hover Pro | $49 shown next to $149 | One-time | [hover.dev/pricing](https://www.hover.dev/pricing) |
| Unicorn Studio | Legend plan (WebGL effects editor) | $168 a year, or $20 billed monthly | Subscription | [unicorn.studio/pricing](https://www.unicorn.studio/pricing) |
| Spline | Hobby, Pro, Max plans (3D tool) | $15, $30, $70 a month; code export needs Pro or above | Subscription | [spline.design/pricing](https://spline.design/pricing) |
| Framer Marketplace | Website templates by independent sellers | Listings from "Free" to $149 on the page (read 14 Dec 2026) | One-time, per template | [framer.com/marketplace/templates](https://www.framer.com/marketplace/templates/) |
| 21st.dev | Membership | Price not shown; free users limited to two copies a day | Membership | [21st.dev](https://21st.dev/) |
| React Bits, Motion Primitives, Cult UI | Pro products | Price not verified | Not verified | Appendix C |
| Tailwind Plus | UI blocks, templates | Not quoted: sources disagreed when checked on 14 Dec 2026 | Not verified | — |

What the sample suggests (an observation, not a finding): one-time "lifetime" access is the
common model for component libraries, and subscriptions are common for editors and tools.
21st.dev's daily copy limit is the kind of free-tier restriction rule 3 rules out for Labs.

## 5. Gates before any direct offer

No direct offer launches until all of these hold. Each is a founder decision or a piece of
work with an owner.

| # | Gate | Owner |
|---|---|---|
| G1 | The free collections are public, verified and maintained for a sustained period the founder sets | Labs lead |
| G2 | Measured signals (D6) show which resources are used and which lead to inquiries. The thresholds are set by the founder; this document proposes none. | Founder |
| G3 | Counsel has drafted the commercial, template and kit licences; no terms are published before | Counsel via lane D2's brief |
| G4 | Premium source lives outside every public repository, and the private distribution path has passed a security review | Engineering owner |
| G5 | A self-serve payment pathway for digital goods, with tax handling, is chosen, configured in test mode and verified | Founder and accountant |
| G6 | Support, refund and update policies are written and someone is assigned | Founder |
| G7 | Prices are set privately on the commercial desk, never in this repository | Founder |
| G8 | The Phase II service architecture confirms which services Labs may point to | Phase II owner |

## 6. Proposed sequence

| Stage | What | Kind | Depends on |
|---|---|---|---|
| 0 · now | Free C0 resources, one contextual service line each, aggregate measurement | Acquisition | Founder approval of C0 and its deployment |
| 1 | Labs-sourced inquiries flow into the existing qualification logic; scope planner takes a resource as context | Acquisition | Stage 0; D10 scope planner; Phase II service list |
| 2 | One premium component collection, one-time licence, private registry | Direct | G1 to G8 |
| 3 | One premium website template, distinct from the free examples | Direct | Stage 2 working; template licence |
| 4 | Animation library, if a visibly original set exists | Direct | Stage 2; shader provenance; device checks |
| 5 | Mark-free brand system template | Direct (small) | Stage 3; kit licence |
| 6 | Application starter kits | Direct | A named maintainer; security review per release |
| 7 | Membership, only if one-time products have worked | Direct, recurring | Two or more premium products; a held release cadence |
| never | Selling fictional identities; paid Composer features; paid education; gated free resources | — | — |

Durations are not given: the stages are gated by evidence and decisions, not dates.

## 7. Open founder decisions

1. Whether Labs should ever carry direct monetisation, or stay acquisition only.
2. If yes, the first offer (this document recommends one premium component collection).
3. Licence model for paid items: per seat, per project or per team (counsel to advise).
4. Payment and tax approach for digital goods (G5).
5. Whether the current public repository is made private before any premium work starts
   (doc 15 records that the branch is readable publicly today).
6. The thresholds for G1 and G2.
