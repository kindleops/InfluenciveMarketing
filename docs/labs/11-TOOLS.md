# 11 · Initial free tool selection

Status: proposal. Evidence for every claim about competitors and demand is in Appendix B,
with links. **No search volumes are quoted anywhere in this plan**: none could be obtained
without a paid keyword tool, and Google Trends refused automated requests. Demand is shown
through labelled proxies (Hacker News discussion, npm downloads of the underlying libraries,
the number of incumbents). Where even those are thin, the row says "demand not verified".

## 1. Selection rules

1. Runs entirely in the browser with permissively licensed libraries (doc 07 §3).
2. No paid API, no account, no upload, no ads, no email gate.
3. Better than the free incumbent in a way a visitor notices within a minute, or it is not
   built.
4. Opens with a useful result already on screen (the Stage 3 rule: open populated).
5. Exports something a developer or designer can paste into real work.
6. Feeds or is fed by another Labs resource, so the ecosystem compounds.

## 2. Release 1: eight tools

| # | Tool | What it is and why it is distinctive | Evidence (proxies, Appendix B) | Dependencies and performance budget | Accessibility and reduced motion | Licence | Phase II reuse | Commercial adjacency |
|---|---|---|---|---|---|---|---|---|
| T1 | **OKLCH palette and scale** | Builds perceptually even scales in OKLCH from one or more seed colours, gamut-maps to sRGB and Display P3, shows a full WCAG 2 contrast matrix, previews on a real interface, and exports CSS variables, Tailwind v4 theme, and DTCG 2025.10 tokens. Gap: incumbents split building, checking and exporting across tools; the leading free one shows ads and caps saves. | Strongest proxies in the set: high-scoring HN threads on OKLCH and on palette generators; colour libraries with millions of weekly npm downloads | `culori` (MIT), loaded with the page; under 120 KB route JS | Matrix is a real table with headers; colour swatches always paired with values and names, never colour alone; reduced motion removes the scale "settle" animation | MIT (tool source open), exports belong to the visitor | Radio-group keyboard engine; tokens from Stage 3 as the default seed | Branding, design systems, front-end |
| T2 | **Type scale and pairing** | Fluid modular scale (`clamp()` output from two viewport anchors) with pairing from a curated list of OFL families, previewed on real layouts (article, product page, dashboard), using variable axes where the family has them. Exports CSS, `@font-face` blocks for self-hosting, and DTCG typography tokens. Gap: the best-known pairing tool shows no export; scale tools do not pair. | Moderate: well-received HN launches of scale tools; pairing threads score low (demand partly not verified) | No library; fonts loaded on demand from our own origin (a curated self-hosted set, so the CSP stays `font-src 'self'`); under 100 KB route JS excluding fonts | Specimens are live text; minimum sizes shown at real size; reduced motion removes size transitions | MIT; fonts OFL with licences linked per family | Archivo width axis, Newsreader optical size | Branding, web design |
| T3 | **Easing and spring editor** | One editor for cubic-bezier curves and spring physics (stiffness, damping, mass), producing CSS `cubic-bezier()` or `linear()` output, a Web Animations snippet, and a reduced-motion alternative for every curve. Preview runs on real interface elements (menu, sheet, toast), not a bouncing ball. Gap: today these are three separate tools. | `bezier-easing` widely downloaded; HN threads on `linear()` tools score low (demand partly not verified) | No dependency (we implement the curve and spring maths); under 60 KB | Curve handles move by keyboard with a typed value field for each; reduced motion plays the preview once on request, never on a loop | MIT | Stage 3 easing tokens offered as presets | Front-end engineering, motion design |
| T4 | **Optical glass generator** | Produces glass panels with refraction modelled from a bezel profile, specular rim and dispersion, as an SVG filter plus CSS, with an automatic fallback for browsers where SVG filters in `backdrop-filter` do not work (Appendix B notes refraction is Chromium-only) and a `prefers-reduced-transparency` variant. Checks text contrast on the glass against the background beneath. Gap: existing generators omit fallbacks and contrast. | Trend-driven; HN scores low; lasting demand not verified. Kept because it is the most shareable showcase of the Labs glass components | No dependency; preview shares P1's renderer; under 70 KB | Contrast warnings in text, not colour only; reduced motion freezes the light sweep | MIT | Optical drawings (agents floor), loupe (Biluxr), both re-implemented | Creative production, front-end |
| T5 | **Gradient studio** | Linear, radial and conic gradients with CSS Color 4 interpolation spaces (`in oklch`, `in oklab`, hue direction), layered "mesh-like" CSS, grain, and PNG or SVG export. Shows the banding difference between interpolation spaces side by side. Gap: the main incumbent offers linear and radial only, without OKLCH interpolation. | Many incumbents; recent demand not verified | `culori` shared with T1; under 80 KB | Stops are a list of labelled controls, draggable and keyboard-editable; reduced motion has nothing to remove (no animation by default) | MIT | None needed | Branding, web design |
| T6 | **Batch image compressor** | Compresses and resizes many images at once to AVIF, WebP, JPEG or PNG in Web Workers, with presets for the web (social card, hero, thumbnail), a before/after wipe at real pixels and a ZIP download. Nothing leaves the device, and the page says so. Gap: the best-known open tool handles one image at a time. | HN interest in that open tool; codec wrappers widely downloaded | `@jsquash/*` codecs (Apache-2.0, WASM) loaded per format on first use; `fflate` for ZIP (MIT, to be confirmed at build); page JS under 90 KB before codecs. **Needs `'wasm-unsafe-eval'` on this route only (decision D7)** | File input is a real input with drag-and-drop as an extra; progress announced politely per file; wipe comparator operable by arrow keys | MIT for our code; codec licences listed on the page | Wipe comparator (home proof module, re-implemented) | Web performance, front-end |
| T7 | **Automation ROI** | A transparent calculator: process volume, minutes per item, error rate and rework, people cost, build and running cost, with low, likely and high ranges instead of one figure. Shows the formula, exports a one-page PDF and a CSV, and shares through the URL. Matches the formulas in template M4. Gap: most competitors are vendor lead magnets that hide the formula. | Many vendor calculators exist; search demand not verified | No dependency for maths; PDF writer loaded on export; under 80 KB | Inputs are labelled number fields with units; results announced politely; no animation | MIT | None | Automation, AI agents (the closest commercial adjacency in the set) |
| T8 | **Share-ready head** | One tool for the `<head>` of a page: title and description with length guidance, Open Graph and social previews, a social card image designed from templates and exported as a 1200 by 630 PNG in the browser, and JSON-LD for common types (Organization, Product, Article, SoftwareApplication, Breadcrumb, FAQ), validated against schema.org types. Exports one block of HTML or a Next.js `metadata` object. Gap: incumbents do one of the three. | Card-rendering libraries heavily downloaded; generator tools' demand not verified | Card rendering on a canvas we draw ourselves (no MPL library needed); `schema-dts` (Apache-2.0) types at build time only; under 120 KB | Previews are labelled images with the text also shown as text; validation messages linked to fields | MIT | SEO world's diagnostic patterns (inspector layout) | SEO, AEO, web development |

### Why these eight and not the others

| Candidate | Decision | Reason |
|---|---|---|
| Design token converter (DTCG 2025.10) | **Release 1.1** | Timely (the format reached its first stable version in October 2025) but niche; its converter code is built for T1 and T2 exports anyway, so it ships soon after as its own page. |
| Website project estimator | **Founder decision D10** | The strongest lead-generation fit, but a public estimator either exposes pricing (confidential, and not publishable in this repository) or shows vague ranges that undercut the commercial conversation. Alternative proposed: a *scope planner* that turns answers into a written brief (feeds template M1 and the existing Project Architect) with no prices. |
| AI inference cost calculator | **Deferred** | Crowded, and it is only honest if every price is re-checked against each vendor's page on a schedule. Revisit if the founder wants to commit to a monthly price review with dated sources. |
| SVG optimiser | **Deferred** | The open incumbent is strong and free. We may add SVG-to-component conversion inside T6's family later. |
| Favicon and app-icon generator | **Release 2 candidate** | Incumbent strong; possible privacy angle not verified. |
| Shader playground | **Playground P2**, not a tool | It is an experience, not a utility. |
| Meta tag generator, OG image generator, structured data generator | **Merged into T8** | One page with more value than three thin ones. |
| Colour palette and liquid glass (directive list) | **T1 and T4** | Included. |
| Mockups, business cards | **Inside Brand Studio** (doc 10) | Not standalone. |

## 3. What makes an Ascervon tool page

- The tool is the hero. No marketing block above it.
- A one-paragraph "how it works" written by us, with the maths or method stated (for
  example the OKLCH lightness steps, the spring equation), plus links to primary sources.
- An honest limitations note (for example "refraction needs a Chromium browser; others get
  the fallback shown here").
- Export, share link, licence.
- One contextual line to the related service (doc 04 §8).
- Structured data: `WebApplication` with `isAccessibleForFree: true` and the licence.

## 4. Server-side tools: evaluated separately (directive §04)

| Tool | Why it needs a server | Risk | Proposal |
|---|---|---|---|
| Website audit (performance, SEO, accessibility) | A browser page cannot load and measure another site because of same-origin rules; a real performance audit needs a headless browser, which a Worker cannot run cheaply | Server-side request forgery, abuse as a scanner, cost per run, liability for what is reported | **Not in release 1.** If approved later: a *public-presence check* reusing `src/server/audit.ts` (already limited to three robots-respecting requests with an SSRF guard on every hop), behind Turnstile (free, Appendix B) and a strict rate limit, results not stored. No performance lab measurement on our servers. |
| "Fetch my URL" for the head tool | Cross-origin reads need a proxy | Same as above, smaller | Later, with the same `safeFetch` guard, HTML only, size-capped, rate-limited. |
| Search intelligence (rankings, volumes) | Needs paid data | Paid API (not authorised), licence of the data | Not planned. |
