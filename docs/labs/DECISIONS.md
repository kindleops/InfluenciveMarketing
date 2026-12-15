# Labs decision record

These are the founder's decisions on the Labs plan, recorded from the founder's message
"Ascervon Labs: Strategic Approval & Initial Implementation" (13 Dec 2026, referred to here as
**F-13D-LABS**). Claude entered each record from that written instruction. The founder did
not enter them directly.

**Scope of the authorisation (F-13D-LABS §01).** These decisions authorise implementation
preparation and isolated development. They do **not** authorise public deployment,
publication, public repositories, purchases, DNS changes, paid APIs or other spending. Each
of those still needs explicit, separate authorisation.

| # | Decision | Status | Conditions recorded | Where it is applied |
|---|---|---|---|---|
| D1 | Six-division architecture under `ascervon.com/labs` | **Approved** | None | docs 03, 08 |
| D2 | MIT licence for eligible original free code | **Approved** | Each release needs dependency and asset verification first | doc 07; registry build licence checks |
| D3 | Licensing direction for kits and templates | **Approved in direction** | Counsel review. The licence must clearly separate *commercial use*, which is allowed, from *redistributing or reselling the creative assets unchanged*, which is not. | doc 07 §1 |
| D4 | Navigation placement | **Changed** | Labs gets prominent public navigation placement, a Labs mega-menu and a dedicated footer section. "Utility link only" is rejected. | doc 08 (revised) |
| D5 | Public GitHub distribution | **Approved** | A dedicated, sanitised distribution repository, not a mirror of this application. It needs a security and licensing review before launch. Creating it still needs authorisation at the time. | docs 05, 13 |
| D6 | Analytics | **Approved** | Aggregate and privacy-preserving only. No personal tracking and no fingerprinting. Page views, copies, downloads and registry requests are recorded as distinct events. A registry request is never presented as a confirmed installation. | docs 05 §7, 13 |
| D7 | WebAssembly on the image-processing route | **Approved** | Route-specific only, and subject to security verification | doc 05 §5.3; collection C4 |
| D8 | Individual division identities | **Approved as a creative direction** | Final values are set alongside the identity engagement | doc 03 §3 |
| D9 | Academy | **Full platform deferred** | Useful tutorials ship alongside released resources | doc 12; each resource page carries a tutorial |
| D10 | Project estimator | **Approved as a scope planner** | No public pricing | doc 11 |
| D11 | Signature components | **Approved with conditions** | Published only after the matching flagship **and** the rights to its assets are approved | doc 09; Appendix A |
| D12 | Five fictional kit concepts | **Approved** | Each name needs a name and trademark check before publication | doc 10 §4 |

## Further instructions in F-13D-LABS (recorded, not numbered decisions)

| Ref | Instruction | Applied in |
|---|---|---|
| §02 | Restructure the work into independently releasable collections. Start with a small, polished **Founding Collection**: 10 components, 2 brand kits, 3 tools, 1 playground and 1 complete example website. | doc 12 (rewritten) |
| §03 | Labs is a destination with its own flagship landing page, not a utility. No generic card grids as the primary creative direction. No registration, email or payment for free resources. | Labs homepage, doc 08 |
| §04 | Expand the long-term component architecture (cinematic, motion, functional, intelligence, commerce, sections). Do not build it all now. | doc 09 §6 |
| §05 | Complete example websites for fictional brands, connected to their kits | doc 14 |
| §06 | Brand Studio: browser-only, no paid generative AI. Deterministic type and geometric identity experiments, never claimed as unique or legally cleared. | doc 10 §1 |
| §07 | Verify every released component by installing it from a local registry file into a clean, independent app. Test in Chromium, Firefox and WebKit. Fix the image-module type errors on a fresh checkout. | doc 15; `package.json` `typecheck` now runs `next typegen` first |
| §08 | Find out whether OpenNext serves Labs routes as static assets or through the Worker, and measure costs. Use a sanitised distribution repository. Inspect every file before publication. **Do not rely on noindex or a preview flag as access control.** | docs 05, 06; the local-only Labs preview gate |
| §09 | An implementation-ready distribution plan for every release | doc 13 |
| §10 | The implementation sequence 1 to 12 | doc 12 |

## Findings that affect a decision

- **D3 and CC BY 4.0 (found while building Halvarre, 13 Dec 2026).** CC BY 4.0 lets anyone
  redistribute and even sell unchanged copies, so it cannot carry D3's condition that
  unchanged creative assets may not be redistributed or resold. To honour D3, the kits'
  creative assets (marks, imagery, layouts) need a custom licence, drafted by counsel. That
  licence would allow use and adaptation, including commercial use of what people make, but
  not redistribution or resale of the unchanged assets. Tokens and code can stay MIT. Until
  counsel decides, kit pages and their `LICENSE.txt` show the terms as **proposed**, and say
  plainly that CC BY alone does not prevent resale.

## F-17D: founder decisions and commercial direction (15 Dec 2026)

Recorded from the founder's message of 15 Dec 2026, kept word for word in
`DIRECTIVE-F17.md`. Claude entered these records; the founder did not enter them directly.
F-17D does **not** authorise deploys, DNS changes, purchases, publication of unapproved
assets, payments, outbound communications or history rewrites.

| # | Decision | Status | Conditions recorded | Where it is applied |
|---|---|---|---|---|
| E1 | Branch | **Decided** | Work only on `claude/ascervon-labs`. Never push to `claude/affectionate-faraday-yp9d1y` (the branch the new session was created with). Keep the existing history. | HANDOFF §1 |
| E2 | Private-surface security fix | **Approved, coordinated** | Obtain it from the Phase II owner, review it, verify it independently and commit it; do not duplicate it if it is already applied elsewhere. | HANDOFF §7 |
| E3 | History cleanup of `6bba061` | **No rewrite** | No history rewrite or force-push now. Assess the real exposure and recommend a remediation. | HANDOFF §7 |
| E4 | Fictional brand name | **Fenholm preferred** | Only if preliminary name and visual-similarity research supports it. No trademark-clearance claim. | doc 20 |
| E5 | Composer | **Approved** | In the Founding Collection as an explicitly experimental beta | doc 17 |
| E6 | Infrastructure patches 01 to 09 | **Approved in direction** | Coordinate with the Phase II owner, review dependencies, verify each change independently. Use the existing paid Cloudflare account; no duplicate subscriptions or unneeded infrastructure. | `infra/README.md`, doc 16 |
| E7 | Navigation (replaces the open part of D4) | **Approved** | Labs sits under Research for the initial integration. Keep the option of a more prominent destination later. | doc 23 |
| E8 | Licensing | **Prepare for counsel** | Prepare the counsel brief; document licence requirements for all code, fonts, illustrations, brand assets and downloads. | `COUNSEL-BRIEF.md`, doc 32 |
| E9 | Repository visibility | **Private intended** | Prepare the founder action; assess what depends on visibility. | doc 33 |
| E10 | Device testing | **Approved** | Run all available compatibility testing; a short checklist for hardware the sessions cannot reach. | doc 15 |
| E11 | Preserve the Founding Collection | **Standing rule** | No broad redesign or catalogue expansion. Keep all resources, both modes, kits, tools, demos and Composer. Finish the remaining polish, including the homepage's dark upper frame and edge artefacts, in line with Phase II's evolutionary direction. | HANDOFF §3 |
| E12 | Commercial direction | **Direction set; proposals only** | Labs becomes an acquisition and digital-commerce engine inside one Ascervon ecosystem (Consulting, Labs, Studio, Intelligence, Marketplace, Academy) with shared identity, customer profiles, entitlements, billing and CRM. Pricing is proposed privately and is not approved or published. | docs 25 to 31, 34 |
| E13 | Email registration | **Changes F-13D-LABS §03** | Email registration is now intended for valuable downloads, exports, complete personalised reports and saved resources. Previews, demos, documentation and explanations stay public and indexable. Transactional and promotional messages are separate; no undisclosed enrolment; outbound communications stay off. | doc 26 |
| E14 | Sequencing | **Decided** | Founding Collection and its Phase II integration first, then shared commercial infrastructure. The initial Ascervon launch is not delayed for the ecosystem. Phase II integrates first, then Labs through a reviewed integration, with production exclusion of unapproved Labs code kept. | docs 23, 31 |

### Follow-up instruction of 15 Dec 2026 (recorded, not numbered)

A second founder message the same day, summarised here (not quoted): prioritise the shared
infrastructure for unified customer accounts, email registration, CRM, consent management,
product catalogues, digital checkout, resource entitlements, automated delivery,
subscriptions and commercial licensing; commercialise existing work before expanding the
catalogue; evaluate the fastest path to premium components, branding kits, website templates,
software starter kits and Labs Pro memberships; prepare a proposed AGNTEI Digital Products
department; aim for a continuously operating digital product business with one-time sales and
recurring subscriptions, with no disconnected infrastructure and no duplicated capabilities.
It authorises no deploys, purchases, payments, publishing or outbound communications.
Applied in docs 25 §5.1, 27 §5 and §6, 28 §3.1, 31 §1.1 and §1.2, and 34.

## F-18D: commercial infrastructure, monetisation and acquisition (15 Dec 2026)

Recorded from the founder's message of 15 Dec 2026, kept in `DIRECTIVE-F18.md` (one internal
figure withheld). Claude entered these records. F-18D authorises building the commercial
foundations **in test mode**. It does **not** authorise deploys, infrastructure purchases,
live payments, outbound campaigns, published prices or publishing products. The gap audit is
doc 37.

| # | Decision | Status | Conditions recorded | Where it is applied |
|---|---|---|---|---|
| G1 | Next phase | **Decided** | Labs becomes a digital-product business that earns independently of services, with commercial infrastructure, monetisation and acquisition built now, in test mode | doc 37 |
| G2 | Economics | **Revise** | Replace the single hourly people cost with a model that separates cash spend, existing subscriptions, AI inference, opportunity cost, fees, support, maintenance, storage and bandwidth, at five visitor tiers and three scenarios; no revenue forecast; reuse the paid Cloudflare account | doc 38; prices in the private file |
| G3 | One identity | **Build, test mode** | One identity for every brand and consulting clients; reuse existing authentication and commercial code; no disconnected user database | doc 37 §2; shared code with Phase II |
| G4 | Funnel | **Build the foundation** | Free pages public and indexable; registration for eligible downloads, exports and saved collections; consent separate and transparent; outbound campaigns stay off; no aggressive pop-ups, false scarcity or spam | docs 26, 27 |
| G5 | Catalogue and checkout | **Build, test mode** | 14 product kinds; previews, docs, versions, compatibility, licences, entitlements, updates; entitlements only from verified server events, never a client-side confirmation | doc 37 §2 |
| G6 | First products | **Develop** | Founding Collection Pro, brand identity production kits, a website template, a motion and interaction collection, a design-system package; original, licensed, documented, independently tested; prices configurable and unpublished | private repository; previews here |
| G7 | Labs Pro | **Architecture only** | Individual, team, agency, enterprise; no launch until the catalogue gives recurring value; no "unlimited" promises | doc 28 |
| G8 | Creative direction | **Standing rule** | Extend the Labs language; no generic marketplace look; no unnecessary redesign of the Labs homepage | storefront pages |
| G9 | SEO | **Build the foundation** | Useful pages only; metadata, canonicals, internal links, structured data, fast previews; no thin pages | doc 29 |
| G10 | AGNTEI division | **Design and integration architecture** | No agent publishes, prices or bypasses review; no duplicate of AGNTEI; no autonomous spend | doc 34 |
| G11 | Premium source location | **Founder answer** | A new private repository; created by the founder (the session's GitHub access refused it) | DIRECTIVE-F18 |
| G12 | Test checkout | **Founder answer** | Real Checkout and webhook code, tested against a local simulated Stripe that signs webhooks; real Stripe test mode later with a founder-supplied test key; live stays off | doc 37 §3 |
