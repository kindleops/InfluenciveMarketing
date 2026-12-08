# Phase II audit — prioritized assessment

Internal working document. Written from the codebase and from rendering the
production build in Chromium at 320, 375, 390, 430, 768 and 1440 px wide
(routes: `/`, `/automations`, `/services`, `/services/ai-agent-development`,
`/answers`, `/answers/what-is-an-ai-agent`, `/start`, `/work`, `/about`).
Lab numbers come from Lighthouse 12 with its simulated mobile and desktop
profiles against a local production build. They are lab data, not field data:
no real-user (CrUX / RUM) data exists for this site yet.

## What is already exceptional (preserve)

- **Positioning and copy.** "AI that does the work. Software that holds it
  together." and "Agents that finish the task. And stop when they should."
  are specific and calm. Kept verbatim.
- **Honesty system.** Every illustrative UI is labelled; the SEO registry has
  a publish gate (word minimums, meta lengths, FAQ counts, related links);
  the inquiry API delivers for real (webhook or Resend) and fails honestly.
- **Cinematic automation theater.** Recreated third-party screens driven by a
  scripted cursor, playing only when visible, still under reduced motion.
- **Accessibility baseline.** Lighthouse accessibility 100 on every route
  measured; axe clean; no horizontal overflow at any width tested.

## Findings, in priority order

| # | Finding | Evidence | Severity | Action |
|---|---|---|---|---|
| 1 | Mobile LCP ~8 s (lab) on every page | Lighthouse mobile: home 8.2 s, /automations 8.1 s, agent service 8.0 s. The LCP element is hero copy, hidden until JS hydrates and the reveal observer runs; on the homepage a first-visit title sequence held it a further ~2.6 s | Critical | Hero entrances moved to CSS-only animations that start at first paint (`[data-above]` in `motion.css`); the first-visit loader retired |
| 2 | Heavy main thread on mobile | 6.4 s main-thread work, 1.1 MB transferred on home (lab); WebGL glass object in the sitewide closing CTA | High | WebGL CTA object replaced by the SVG Ascent motif; see results below |
| 3 | No proprietary visual motif | The only brand device was the wordmark plus generic glows; closing CTA used a WebGL glass object | High | "The Ascent" motif built and used in pillars, pillar pages, closing CTA and OG image |
| 4 | One lighting temperature everywhere | Every section sat under the same violet/blue wash | Medium | `lighting.css` — section temperatures (cobalt, violet, cyan, ivory, silver, spectrum, matte) |
| 5 | Hero product demo was a single agent trace | Did not show the system end to end, hard for non-technical visitors | High | Nine-stage intelligence engine with a plain-English rail |
| 6 | Commercial architecture unclear | Home "Three things" (agents/automation/software) did not match the Build/Automate/Grow positioning; menu grouped by discipline | High | Pillars moment on home; `/build`, `/automate`, `/grow`; menu and hub regrouped |
| 7 | Automation library: 7 flows, no filtering, no next step | `/automations` | Medium | 15 flows, five facets, "Build a workflow like this" into the intake with context |
| 8 | Agent engineering depth only in prose | `/services/ai-agent-development` | Medium | Interactive architecture demo with four scenarios |
| 9 | `/work` carried brand-agency framing | "Engagement models 4 · Disciplines Brand → Intelligence" | Medium | Work model with explicit kinds (product, internal, concept, client), evidence and publish flag |
| 10 | Intake did not carry context or attribution | `/start` read only `need` | Medium | Context carry-in (need, pillar, service, flow, UTM, referrer) and richer optional depth |
| 11 | No planning tool | — | Medium | Rules-based Project Architect at `/architect`, labelled as not AI |
| 12 | Hero pill wrapped to two lines at 375–390 px | Screenshot | Low | One line on small screens |
| 13 | Quietest text tones close to the floor | `--text-faint` ~4.8:1 | Low | Faint raised to ~5.5:1, muted to ~6.4:1 |
| 14 | Some UI text under 11.5 px inside illustrative screens | Count per route at 375 px | Low | Accepted inside recreated app chrome (it mirrors the real apps); site UI stays ≥ 11.5 px |

## Not changed, by design

- The wordmark and apex mark. The Ascent shares the mark's rising angle but
  does not replace it; a new logo needs separate approval.
- No customer names, metrics, testimonials, partnerships or certifications
  were added. Candidate products (AGNTEI, LeadCommand, SignPro, Reivesti)
  exist only as unpublished drafts until the owner supplies descriptions and
  evidence.
- No AI responses are simulated as real. The engine, the architecture demo
  and the theater are labelled illustrative; the Project Architect is
  labelled rules-based.

## Results after Phase II (lab, local production build)

| Route | Profile | Before | After |
|---|---|---|---|
| `/` | Lighthouse mobile, simulated throttling | LCP 8.2 s · TBT 1,000 ms · CLS 0.001 · perf 49 | LCP 5.0 s · TBT 1,140 ms · CLS 0 · perf 55 |
| `/` | Lighthouse mobile, applied (devtools) throttling | LCP 4.3 s (first run after LCP fix) | LCP 2.8 s = FCP |
| `/` | Lighthouse desktop | LCP 1.9 s · TBT 150 ms · perf 85 | LCP 1.2 s · TBT 290 ms · perf 84 |
| `/services/ai-agent-development` | mobile, simulated | LCP 8.0 s · perf 68 | LCP 6.2 s · perf 72 (before font change) |
| `/services/ai-agent-development` | mobile, applied | — | LCP 3.4 s = FCP |
| any page | 4× CPU, unthrottled network | LCP element painted at 2.5–3.0 s | painted at 0.4–0.5 s |

Accessibility, best practices and SEO score 100 on every route measured, before and after.

What changed the numbers: hero entrances no longer wait for hydration; the
first-visit loader is gone; six non-critical font files (Newsreader,
Instrument Serif, Geist Mono) stopped being preloaded on every page; the
sitewide WebGL object was replaced by SVG.

Still open:
- Mobile LCP is now equal to first contentful paint, which on Lighthouse's
  slow-4G profile is still above the 2.5 s budget. The remaining cost is the
  CSS and the two preloaded Inter files on a 1.6 Mbps link.
- Total blocking time on mobile (about 1.1 s simulated) comes from hydrating
  the interactive scenes on the home page plus React itself. Candidates:
  lazy-hydrating below-the-fold scenes (theater, teams, canvas).
- INP has not been measured in the field. No RUM or CrUX data exists yet;
  these are lab figures only.
