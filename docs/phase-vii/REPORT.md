# Phase VII — service demonstrations, intelligence, client experience, portfolio

Commit verified: see the end of this file. Everything below is local
verification: nothing was deployed, no DNS changed, nothing was purchased, no
real message was sent and no payment was made.

Status words: **implemented** · **tested** (automated test proves it) ·
**simulated** (example data only) · **configured** (needs a setting) ·
**production-ready** (works without further engineering) · **awaiting approval**
(needs a founder decision).

## 1. Readiness assessment

| Area | Status |
| --- | --- |
| Service pages with an interactive demonstration | 10 pages, 12 demos — implemented, tested, simulated |
| Solutions consultant (rules mode) | implemented, tested, production-ready |
| Consultant model phrasing | implemented; **off** — configured once a key is secured (`CONSULTANT_AI=on`) |
| Public sign-in (desktop + mobile nav, premium page) | implemented, tested, production-ready |
| Consultant → brief → CRM → assignment pathway | implemented, tested (attribution) — reuses existing systems |
| AGNTEI execution | blocked externally: no hosted, authenticated interface; manual fallback works |
| Client workspace | implemented and tested previously; gaps listed in §11 |
| Portfolio framework (stages, showcase, gates, service links) | implemented, tested |
| Portfolio content and screenshots | captured privately — **awaiting approval**; repo must be private first |
| Ascervon rebrand | inventory ready — **awaiting approval** (trademark clearance) |

## 2. Remediation plan (as executed)

P0: none open (production build, full suite and domain tests pass).
P1: demos for back-end, front-end, agents, workflow, SEO, integrations;
sign-in; consultant MVP; portfolio framework — done.
P2: analytics, design, brand, AEO, cloud, full-stack demos; qualification and
CRM hand-off; AGNTEI pathway documented with fallback — done.
P3 (not done): paid-media campaign demo (an interactive model already exists
on that page), demos for email, social, content, CRO, marketing automation,
local SEO and custom AI; client project assistant; meetings.

## 3. Demonstration inventory

| Page | Demo | What a visitor can do |
| --- | --- | --- |
| Back-end & APIs | Engineering workspace | Four request scenarios through schema, auth, validation, write, events, webhook, tests, deploy |
| Front-end | Front-end studio | Change component props; filter, sort and resize a working CRM screen |
| AI agents | Agent workforce | Pick an objective, inspect every call, approve or send back at the gate |
| Workflow automation | Workflow engine | Three inquiries through eleven stages, including an outage with retries |
| SEO | Search audit | Crawl, rank issues, toggle fixes and see the illustrative model change |
| SEO (2nd) | Answer-engine visibility | Before/after page, extraction, entities, JSON-LD, sample questions |
| AI automation | Integration lab | Four events × six conditions (bad signature, 429, timeout, duplicate, drift) |
| Web apps | Full-stack trace | Submit a real form; duplicate and expired-session paths |
| Web apps (2nd) | Edge release | Healthy release vs failing health check with automatic rollback on Workers |
| Marketing analytics | Insight workspace | Filters recompute every panel; anomaly detection with its formula |
| Web design | Design studio | Research → prototype; a working booking prototype |
| Branding | Brand system | Mark construction, type scale and colour systems with computed contrast |

All are deterministic local simulations with fictional companies; each frame
says "Simulation · example data · nothing here is live".

## 4. Framework

`src/components/demo`: step clock (`sim.ts`), frame and controls (`ui.tsx`),
code and terminal views (`code.tsx`), registry and server-rendered copy
(`registry.ts`), per-demo code splitting (`ServiceDemo.tsx`), chapter with
"Try it", honesty note and next steps (`DemoChapter.tsx`).

Behaviour: server renders the finished state; the demo rewinds just before
it is reached (off screen) and plays once in view; pauses off screen; reduced
motion never autoplays; previous / play-pause / next / replay with a live
step announcement; fixed panel heights.

## 5–6. P1 demos and remaining status

All twelve in §3 are implemented. Remaining work is the P3 list in §2.

## 7. Visual verification

Desktop (1440) and phone (390) screenshots for every demo, the consultant
panel and page, sign-in and the header at 1100–1600 px were reviewed during
the build (private, not committed). Fixed from review: header wrapping at mid
widths, the floating section dock covering demo controls, status pills
squeezing titles on phones, the consultant thread overlapping its cards.

## 8. Performance (lab, local production build, single runs)

| | Phase VI baseline | Now |
| --- | --- | --- |
| Service pages, desktop LCP | 248–396 ms | 256–432 ms |
| Service pages, mobile LCP (4× CPU) | 444–728 ms | 368–792 ms |
| CLS | ≤ 0.001 | ≤ 0.001 |
| Desktop JS at load | 337 KB | 341–372 KB |
| `/intelligence` | — | LCP 292 ms desktop / 352 ms mobile |
| `/sign-in` | — | LCP 228 ms / 280 ms, 288 KB JS |

Demo code is split per demo and loaded only on its page. Pages without a demo
gain about 4 KB for the sitewide consultant launcher (the panel itself loads
on first open). These are lab numbers on a shared machine, not field data.

## 9. Test results

See the end of this file for the run on the final commit.

## 10. Branding inventory

`docs/phase-vii/BRAND-MIGRATION.md` — every surface, internal identifier and
the order of operations. Nothing renamed: awaiting trademark clearance and
approval.

## 11. Remaining blockers and gaps

- **Founder decisions**: make the repository private before any portfolio
  content is committed; approve each portfolio entry and screenshot; approve
  pricing policies if the consultant should cite ranges; enable
  `CONSULTANT_AI` only with a securely stored key; trademark clearance.
- **External**: AGNTEI needs a hosted, authenticated assignment API (see
  `AGNTEI_MISSING`); until then assignments are handled by people.
- **Not built**: meeting scheduling (no approved integration), client project
  assistant (P3), the P3 demos.
- **Security issues found in other repositories** were reported to the
  founder privately; none were touched.

## 12. Launch recommendation

The website changes are ready for a preview deployment on Cloudflare Workers
once the founder connects Workers Builds. Portfolio content stays private
until the repository is private and each entry is approved; the consultant
launches in rules mode.

## Brief 2, §15 — verification

| Item | Proof |
| --- | --- |
| Sign In in desktop and mobile navigation | `e2e/consultant.spec.ts` (header link → `/sign-in`), screenshots |
| Sign-in page exposes nothing private; noindex; no-store | `e2e/consultant.spec.ts` |
| Consultant recommends only published services, quotes the visitor | `tests/domain/consultant.cjs`, `e2e/consultant.spec.ts` |
| No invented price; approved ranges only | same |
| Injection is inert | same |
| Cross-origin and oversize requests refused | `e2e/consultant.spec.ts` |
| Hand-off lands in the existing intake, labelled | `e2e/consultant.spec.ts` |
| CRM records the consultant as the source | `tests/domain/consultant.cjs` |
| Unreleased portfolio has no route, listing or sitemap entry | `e2e/portfolio.spec.ts` |
| Tenant isolation, MFA, recovery, sessions | `tests/domain/files.cjs` and others, `e2e/account-security.spec.ts` |
| Demos: SSR, no layout shift, controls, keyboard, reduced motion, phone, axe | `e2e/demos.spec.ts` (31 tests) |

## Verification on the final code (commit 26af9fa)

| Check | Result |
| --- | --- |
| Typecheck | clean |
| Domain tests, SQLite | 16 / 16 files pass |
| Domain tests, Postgres 16 | 16 / 16 files pass |
| Production build (`next build`) | passes |
| End-to-end, production build, SQLite | 132 passed · 1 skipped (evidence capture only) · 0 failed |
| End-to-end, production build, Postgres | 132 passed · 1 skipped · 0 failed |
| Cloudflare Workers build (OpenNext) | passes |
| Local workerd preview (Postgres) | health `preview`; `/intelligence`, `/sign-in`, demo pages 200; unreleased work 404; consultant answers; cross-origin 403; strict nonce CSP, `no-store` and `noindex` on `/sign-in` |

This report and the brand inventory were added after that commit; neither
changes code.
