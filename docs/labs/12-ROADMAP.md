# 12 · Phased implementation roadmap

Status: proposal. Durations are **estimates** for planning, stated in working weeks of
focused build effort, not calendar promises. They assume the Phase II redesign continues in
parallel and takes priority where the two compete (directive §12: do not interrupt the
flagships).

## Phase 0 · Plan and review (now)

- This plan (`docs/labs/`), the proof of concept at `/preview/labs/ui/width-axis-headline`,
  and a private review page for the founder.
- **Exit:** founder decisions D1 to D12 below.

## Phase 1 · Foundations (estimate: 2 to 3 weeks)

| Work | Detail |
|---|---|
| Labs shell | `(labs)` route group, Labs bar, front door, division index pages, footer link (doc 08) |
| Content registries | Typed registries in `src/content/labs/`; `generateStaticParams` everywhere |
| Component page template | The anatomy proven in the proof of concept: demo, controls, source, install, dependencies, responsive, accessibility, reduced motion, performance, licence |
| Registry build | `scripts/labs-registry.mjs` extended to all items, `--check` in CI; registry served at `/labs/r/` |
| Shared runtime | GPU runtime, motion tokens, reduced-motion contract, config codec, exporters, worker pool (doc 05 §4) |
| Quality gates | Import boundary rule, axe-core, keyboard scripts, reduced-motion assertions, budgets, banned-copy and licence checks (doc 05 §8) |
| Measurement | Event endpoint and Analytics Engine, per D6; Labs `source` on inquiries |
| Primitive library choice | Base UI or React Aria, by a short spike (doc 05 §3.1) |
| Licences | Licence pages and third-party list; counsel review started (doc 07 §6) |
| Name checks | Registry and company-register checks for the five kit names (doc 10 §4) |
| OpenNext check | Confirm how prerendered Labs pages are served and billed (doc 06 §2) |

**Exit:** an empty but complete Labs on local and, with authorisation, on staging.

## Phase 2 · Release 1 build (estimate: 8 to 12 weeks)

Built in waves so the founder reviews in groups, like Stage 3:

| Wave | Contents | Estimate |
|---|---|---|
| 2a | Tools T1, T2, T3 and the Brand Studio core (they share engines) | 3 weeks |
| 2b | Components: optics and materials (U1 to U5), kinetic type and heroes (U7 to U10), playground P1 and tool T4 (they share the glass renderer) | 3 weeks |
| 2c | Components: navigation, controls, loading (U12 to U21), tools T5 and T6 | 2 to 3 weeks |
| 2d | Components: AI, agents, engineering, editorial (U22 to U25, U27, U28, U32, U33), playgrounds P2 to P4 | 3 weeks |
| 2e | Five brand kits, templates M1 to M5, tools T7 and T8 | 3 weeks, overlapping with 2c and 2d |

Each wave ends with a founder review using the same evidence standard as Stage 3 (rendered
desktop and phone captures, recordings, accessibility and performance measurements).

**Exit:** release 1 approved item by item. Anything not approved moves to release 2.

## Phase 3 · Launch preparation (estimate: 1 to 2 weeks; every step needs authorisation)

| Step | Authorisation needed |
|---|---|
| Staging deploy of Labs for review on a real device | Yes (deploy) |
| Full QA: accessibility, performance, cross-browser fallbacks (glass tiers, WASM) | No |
| Navigation integration, if the Stage 3 nav is approved by then (doc 08 §5) | Depends on flagship review |
| Production deploy | Yes |
| GitHub mirror repository and first release | Yes (D5) |
| shadcn directory listing request | Yes (outbound) |
| Launch write-up and community posts | Yes (outbound) |

## Phase 4 · Growth (ongoing, after launch)

- Release cadence: small, regular releases with notes and RSS (doc 04 §10).
- Release 2: signature components after flagship approvals (U6, U11, U26), sections and
  blocks, U29 to U31, U34, the design-token converter page, favicon generator, more kits.
- Academy: starting from the "how it works" pages, in the form decided in D9.
- Optional: community submissions, accounts, premium collections and education, each a
  separate founder decision with private commercial terms.
- Server-side tools only if approved, each with a cost line (doc 06 §6) and the `safeFetch`
  guard (doc 11 §4).

## Dependencies on the Phase II redesign

| Phase II event | Effect on Labs |
|---|---|
| Flagship approvals | Allow release of the matching signature components and the cross-links from those pages |
| Stage 4 shared system | Engines move into a neutral module shared by the site and Labs (Appendix A) |
| Navigation approval | Adds the "Labs" utility to the header |
| Typography decision | If Schibsted Grotesk or Archivo is retired, Labs division type systems follow |
| Identity engagement (Lumen) | Final corporate accent replaces the provisional ultramarine in the Labs bar; division identities reviewed together with the identity |

## Decisions needed from the founder

| # | Decision | Recommendation |
|---|---|---|
| D1 | Approve the Labs architecture: six divisions, one `/labs` path, Academy later | Approve |
| D2 | Licence for original free code | MIT |
| D3 | Licence for templates and kits | Kits CC BY 4.0; templates under a counsel-drafted "use but do not resell" licence, or CC BY 4.0 if simplicity matters more |
| D4 | Where Labs sits in the site navigation | A utility entry plus a footer column, not a seventh section |
| D5 | Publish a public GitHub mirror and starter template | Yes, at launch, after counsel review |
| D6 | Analytics: Cloudflare Web Analytics (needs one CSP addition for its beacon) and Analytics Engine counts; route registry fetches through the Worker to count them | Yes to both; registry counting through the Worker |
| D7 | Allow WebAssembly (`'wasm-unsafe-eval'`) on the image compressor route only | Yes, scoped to that route |
| D8 | Division identities (doc 03 §3) as a direction, to be finalised alongside the identity engagement | Approve as a direction |
| D9 | Academy and the existing `/guides`, `/playbooks`, `/insights`: separate, or Academy as their home | Keep separate until Academy has a publishing rhythm; then decide |
| D10 | Website project estimator: public estimator with prices, a scope planner without prices, or neither | Scope planner without prices |
| D11 | Signature components derived from the flagships ship only after each flagship is approved | Yes |
| D12 | Approve the five fictional kit concepts and names (pending registry checks) | Approve |
