# Current state (updated 17 Dec 2026, third account)

## State at handoff, 17 Dec 2026 (read `HANDOFF-2026-12-17.md` first)

**Code tip:** `07c3073` on `claude/festive-cerf-uiau60`; the handoff documents are the
commit after it. All four benchmark pages are merged. No builder worktree holds anything
that is not in the repository: the homepage refinement is merged (`06e35b2`), the SEO and
paid media fix builders changed nothing, and the hospitality fix builder's partial work is
`docs/handoff/wip/hospitality-fix-wip.patch`.

**Verification on `07c3073`** (the documents commit changes no code):
- Type check: clean.
- Lint: 0 errors, 215 warnings (the known React Compiler hook rules; 213 at the last
  handoff).
- Domain tests: 27 of 27 files pass on SQLite and on Postgres. One earlier Postgres run,
  started at the same moment as another job, reported one failure; it did not reproduce on
  an immediate rerun and the failing file was not captured. Treat as unconfirmed, not as
  clean.
- Browser suite, Postgres: 236 passed, 1 skipped, 0 failed.
- Browser suite, SQLite: run in full on `06e35b2`, 234 passed, 1 failed, 1 skipped, 1 not
  run. The failure was `e2e/architect-ai.spec.ts:30`, a test left pointing at the first
  graphic on the page, which since the original header came back is a hidden menu icon. It
  is fixed in `07c3073` and that file then passed 2 of 2 on SQLite. The full SQLite suite
  was not rerun after that one-line test change.
- **Not run since the reset:** `npm run cf:build`.

**Creative state:** three of four benchmarks independently reviewed on 16 Dec, none passed
cleanly (`docs/creative/reviews/`); shared findings fixed in `140c04e`; page-specific fixes
open (`docs/creative/briefs/FIX-BRIEFS.md`); the homepage not yet independently reviewed;
nothing shown to the founder since the reset.

The section below was written on 16 Dec, before the merges and the review. Its "In
progress" list is now history.

## Creative reset (15 to 16 Dec 2026): the current state

**Directive:** F-15D-CREATIVE (PHASE-II-DIRECTIVE §J). The rollout (Waves 1b to 5) is
stopped. Method now: four benchmark pages, independent review of renders and recordings,
founder review of recordings, and only then propagation.

**Done and pushed:**
- e0fe304: `/` is the original homepage again (revert of 1856947).
- 3d41537: the original header and footer on every public page (SiteChrome renders
  SiteHeader and SiteFooter; the Stage 3 nav and footer components are unchanged and used
  only by the gated previews).
- ccf272e: the homepage's original close (`src/components/home/HomeClose.tsx`, homepage
  only). Verified: `/` matches a build of d9c89b6 at 1440 and 390 under reduced motion, with
  no differing pixels.
- d2a7a74: the directive recorded; `docs/creative/VISUAL-SYSTEM.md`; the page kit
  `src/components/kit/` (section, outcomes, steps, FAQ, onward links, close, disclosure).

**Which homepage is "the original":** four versions exist. A is the homepage live until
15 Dec (d9c89b6 `/`). B is the Phase II homepage as first built (d9c89b6 `/preview/home`).
C is B refined and approved on 15 Dec. D is C after Waves 0 and 1. The founder was shown all
four and answered without naming a letter (§J). A was restored. **Unconfirmed:** ask the
founder to confirm A when showing the benchmark recordings.

**In progress (not yet merged; each in its own builder worktree, base d2a7a74):**
- Homepage refinement: proportion, phone layout, speed, detail and copy, one commit each,
  without changing the hero, the section order or the demonstrations.
- `/services/seo`: a light search-results product; the client's result climbs and becomes
  a cited source; an organic-traffic chart.
- `/services/paid-media`: three real ad formats for an invented drinks brand; spend moves
  to the winner. New static route beside `services/[slug]`.
- `/industries/hospitality-luxury`: the hotel's own booking experience, led by the room
  photography in `public/stage3/hospitality/`.

If those worktrees are lost, rebuild from `docs/creative/briefs/BENCHMARK-BUILDER-BRIEF.md`
and the per-page art direction in NEXT-ACTIONS.

**Not verified since the restore:** the full e2e suite. Tests added during Wave 0 for the
Stage 3 nav (search in the phone sheet, Alternatives in the nav panel) will need repointing
at the original header; the homepage builder is doing this in `e2e/site.spec.ts`.

**Measurements behind the reset** (1440×900 and 390×844 screens): Labs home 5.1 and 6.0;
original homepage 19.6 and 25.0; Phase II homepage 26.4 and 40.4; the three benchmark pages
before the reset 13.7 to 16.8 and 19.7 to 27.5. Benchmark budget: 6 and 9, about 700 words.

**Labs:** the infra patches (`docs/labs/infra` on the Labs branch) are on hold until the
benchmarks are confirmed. Commerce part 1 (`8f6b740..ce9d53a` on `claude/ascervon-labs`:
migrations 0010 and 0011, customer accounts, consent) was independently reviewed on 16 Dec:
approve with conditions, no high-severity finding, four medium findings sent to the Labs
session to fix (three before public sign-up, one before integration). The findings are
security details and are not in this repository; they are in the private handoff bundle.
Two integration patches (`docs/labs/integration/commerce-signin.diff`,
`commerce-private-metadata.diff`) are to be applied here when part 1 integrates. The highest
migration on this branch is still 0009.

Everything below this section describes the state before the reset.

## Repository
- Repo: `kindleops/InfluenciveMarketing` (PUBLIC).
- Working branch: `claude/festive-cerf-uiau60` (third account, from 15 Dec). Wave 0 ends at
  `1e18ff2`; docs commits follow it. The second account's branch was
  `claude/exciting-planck-3g6req` (tip `110bb43`).
- Other remote branches:
  - `main`: untouched; never merge into it.
  - `claude/website-elite-redesign-ser92e`: the previous account's branch, fast-forwarded to
    a3002fd on 14 Dec. This branch continues from it.
  - `claude/handoff-original-3acd93e`: the original handoff commit, preserved.
  - `claude/ascervon-labs`: the Labs initiative, owned by a separate session.
- Stack:
  - Next.js 16.4.6 App Router (Turbopack), React 19, TypeScript, CSS Modules.
  - Deployment, when authorised, goes through OpenNext on Cloudflare Workers
    (`npm run cf:build`). Never Vercel.
  - **Read `node_modules/next/dist/docs/` before writing Next code** (AGENTS.md).
- Databases: SQLite locally and Postgres for production-like tests (TECHNICAL-RUNBOOK).

## Work completed (newest first)

### 15 Dec, third account: approval and the site-wide programme
- Directive F-15D-APPROVE recorded (PHASE-II-DIRECTIVE §I, FOUNDER-DECISIONS): homepage
  approved; §05 across every page; commerce planning workstream.
- c549b66: workspace record pages check access before page metadata; lifecycle step 6b and
  the domain test `tests/domain/private-metadata.cjs` guard it. Independently reviewed.
- 4add544: `docs/phase-ii/COMMERCE-ECOSYSTEM.md` (proposed architecture and phases).
- a0ef103: the site audit (`docs/phase-ii/SITE-AUDIT.md`): all 290 routes captured at 1440
  and 390 on a production build of a5fa288 and scored by family against the approved homepage.
- e4a2bc3: `docs/phase-ii/LABS-COORDINATION.md`; c79ea15: positions on the Labs commerce
  proposals (COMMERCE-ECOSYSTEM §7).
- **Wave 0 (shared system), 4d3b483 → 18de0ab → 1e18ff2:** the homepage's nav and footer on
  every public page; the approved homepage at `/`; three headline voices with Archivo section
  heads; one close per page; the lower page's sections in distinct editorial forms; retired
  patterns removed and hero second lines re-voiced without italic; the audit's defects fixed.
  Two independent before/after reviews sent work back twice; both send-backs were corrected.
  The record, timings and open items are in SITE-AUDIT "Wave 0 record".

### Homepage evolution (14 to 15 Dec): the current focus
The founder's "Creative Direction Correction" (PHASE-II-DIRECTIVE §F) made the original
homepage the authoritative foundation. The founder confirmed the foundation is `/preview/home`
with Hero A (§G). Each section was then refined, reviewed independently against the original,
fixed, and measured.

**Restoration baseline: `d9c89b6`.** To restore any part:
`git checkout d9c89b6 -- src/components/stage3/home2/<path>`.

| Section | First pass | Review fixes | Result, briefly |
|---|---|---|---|
| Headings, chapters, need picker (`Ways.tsx`) | 7995a62 | 6fa8253 | Chapter counter, two-voice headlines with the heavy titanium second voice kept, scroll reveal. "Ways to start" picks a need and opens `/start?need=<id>&from=home` with that need preselected |
| Pillars, teams, integrations (`tiles/`) | eed45b8 | 27102c2, 110bb43 | Three Teams cards in three distinct forms (console, paper, thread). Pillars in one aligned row of three columns |
| Illustrative runs (`runs/`) | 199416e | c5454f9 | An operations console. Eleven labelled, timed stages; the stage panel shows cited sources while drafting; wider map labels |
| Engineering demos (`eng/`) | 0725d0a | de57f7d | Hotel front-desk app, the back end restored to **five live panes** (terminal, Postgres, events, logs, source) on a tilted plan, and a CI timing chart. Memoised; animations run on the compositor |
| Flows in Motion (`flows/FlowsInMotion.tsx`, `apps.tsx`) | ede15b1 | cfcbcbe | Separate client products. Chips lead with the real tool; windows are named "X · <role> on <Tool>". Rendering cost fixed |
| Route fork (`flows/RouteFork.tsx`) | 23681c3 | d57154e | A visual workflow builder. Labels wrap, node headers are tinted by type, rulers |
| Tuesday (`reliability/`) | 828d45a | | An observability product |
| Safeguards (`safeguards/`) | f66f297 | e062d7f | One family of six instruments. Trace rows no longer overlap |
| Transformation (`transform/`) | 7dae072 | e062d7f | Anodised faceplate; the portal title is no longer clipped |
| Hero A (`hero/`) | d444bfe | 602914b | A diorama in real glass with three distinct panes. The heavy metallic line 2 is kept (weight 650, width 86) with the glint. Pane text is at least 11.2px. Two columns from 1440px; 1280 to 1439px stack at scale 1.0 (`hero/heroA-fit.ts`) |
| Documentation | fa09afd | | `docs/phase-ii/HOMEPAGE-EVOLUTION.md`: what landed, the review and the performance table |

**Independent review.** Reviewers compared production builds of `d9c89b6` with the refined
page. They found six regressions, all fixed:
- the back end had collapsed its panes into tabs;
- Flows in Motion paired invented names with real logos;
- the light second headline line lost punch;
- the Teams cards shared one template, and one card was empty;
- the hero pane text was too small;
- the run stages lost their labels.

Minor items were also fixed. Details are in HOMEPAGE-EVOLUTION.md.

**Performance.** Measured on a production build, at 4× CPU throttling, for 8 s per section.
Flows in Motion and Engineering were well above the original after the first pass; both are
now at or below it. The numbers are in HOMEPAGE-EVOLUTION.md.

### Earlier in this session (14 Dec)
- **Three hero concepts** (A Architectural Intelligence, B Operating System, C Editorial
  Technology Institution), each with two review rounds:
  - 9505499, 9ed130e, 72a16ed, d9c89b6;
  - storyboard fbfc65f, superseded by 0b76f5d.
- **Homepage revision**, 6d8d9ca: restored the pre-Stage-3 foundation, added three heroes and
  living demos.
- **Flagship refinements:**
  - 3D poster first, with no scene under reduced motion (f01b131);
  - back end (39b9635);
  - SEO (271dc05, 7c6e706);
  - AI agents (df2ac52, 036fca1);
  - Biluxr (e6f2e2f);
  - hospitality Room 304 (2a447d7);
  - homepage review fixes (d5ea8ed).
- **Service architecture reconciliation** (0eb7b16): `docs/phase-ii/SERVICE-ARCHITECTURE.md`.
  It is a proposal for founder review.
- **Founder decisions** from the Stage 3 review applied (3c94c01).
- Four unused eslint-disable directives removed (82dd7e8).

### 13 Dec (previous account, then this one)
- Stage 1 audit, direction v1, the route plan and research. See `docs/creative-phase-ii/`.
- All seven immediate correctness fixes:
  - d2925f8;
  - 395a2f4 (service FAQ cards, truncation, misleading charts);
  - 898d0f4 (one portal fixture model).
- The **six Stage 3 flagships**, built, reviewed and fixed: 22ae2f3, b909389, 96200c6,
  dbc04f4, 5b45d94, caebce2, followed by review-fix commits through a3002fd.

## Verification

**Latest full regression, on 1e18ff2 (end of Wave 0, 15 Dec): all green.**

| Check | Result |
|---|---|
| tsc | clean |
| eslint | 0 errors, 214 warnings (unchanged; a local, git-excluded Playwright config adds one more when present) |
| Domain tests | 27/27 on SQLite and on Postgres (27 since c549b66 added `private-metadata.cjs`) |
| e2e | 212 passed / 1 skipped / 0 failed, on both SQLite and Postgres |

Not rerun: `npm run cf:build` and `npm run env:manifest`.

**Earlier full regression, on d1214a1 (15 Dec, third account, fresh container): all green.**

| Check | Result |
|---|---|
| tsc | clean (after `npm run build` generates `next-env.d.ts`) |
| eslint | 0 errors, 214 warnings: the app baseline of 213, plus one in the handoff tooling script `docs/handoff/tooling/homepage/perfsec.cjs` |
| Domain tests | 26/26 on SQLite and on Postgres |
| Production build | ok, `.next/COMMIT` = d1214a1 |
| e2e | 210 passed / 1 skipped / 0 failed, on both SQLite and Postgres |

This confirms the 110bb43 comment fix. Not rerun: `npm run cf:build` and `npm run env:manifest`
(no code changed since c5454f9). Two container snags are recorded in TECHNICAL-RUNBOOK §3.

**Previous full regression, on c5454f9 (15 Dec):**

| Check | Result |
|---|---|
| tsc | clean |
| eslint | 0 errors, 213 warnings (baseline) |
| Domain tests | 26/26 on SQLite and on Postgres |
| e2e | 209 passed / 1 skipped / 1 failed, on both SQLite and Postgres |

- The single e2e failure was `e2e/brand-consistency.spec.ts` ("no hardcoded company name").
  A code comment in `tiles/Pillars.tsx` caused it, and 110bb43 fixed it. That spec was rerun
  and passed. The full suite has since been rerun green (d1214a1, then the Wave 0 tips).
- Production checks of `/preview/home` at 1280 and 1440px: no horizontal overflow, no
  truncated run labels, no console errors.

## Evidence delivered to the founder (as files in the conversation, not in the repo)
- `home-before-after-final.mp4`: original and refined, side by side.
- `home-final-full.mp4`: a full pass over the refined page.
- Per-section side-by-sides: tiles, runs, engineering, Flows in Motion, route fork,
  production, hero.

The container's scratch folder, with recordings, worktrees and logs, is lost when the session
ends. Recreate any evidence with `docs/handoff/tooling/homepage/` (TECHNICAL-RUNBOOK §4b).

## Running processes at handoff
None. All dev and production servers and all subagents are stopped. Postgres is stopped.
