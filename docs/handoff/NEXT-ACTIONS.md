# Next actions (updated 17 Dec 2026)

## 17 Dec 2026: the current list is in `HANDOFF-2026-12-17.md` section 6

In short: run the three page fixes (`../creative/briefs/FIX-BRIEFS.md`), re-review with
independent reviewers and give the homepage its first review, verify in full, send the
founder the recordings, and do not propagate until the founder confirms. The list below was
written on 16 Dec; steps 1 and 3 have since been done once (all four pages merged; three
reviewed, none passed cleanly).

## Creative reset: do this (supersedes the sections below where they conflict)

1. **Finish the four benchmarks** (CURRENT-STATE "Creative reset"). For each builder
   worktree: read its report, look at its screenshots and recordings yourself, merge it
   into `claude/festive-cerf-uiau60` with `--no-ff`, and keep each page independently
   revertable.
2. **Verify:** `npx tsc --noEmit -p .`; eslint; domain tests on both databases; the full
   e2e suite on both databases on the merged commit (TECHNICAL-RUNBOOK §3). Fix or repoint
   tests that still target the Stage 3 nav or the Phase II homepage; never delete coverage.
3. **Independent creative review.** Reviewers who did not build the pages inspect rendered
   pages and recordings at 1440 and at 320, 375, 390 and 430, against the originals, Labs
   (`/preview/labs` on `claude/ascervon-labs`, dev server only) and directive §1 and §12.
   Send back anything that still reads as generic. Fix and re-review.
4. **Founder review.** Send desktop and phone recordings of the four benchmarks, with the
   originals beside them, and ask the founder to (a) confirm that A is the right original
   homepage and (b) confirm or correct the direction. **Do not propagate before this.**
5. **Then propagate** family by family to `docs/creative/VISUAL-SYSTEM.md`: services (each
   demonstration its own product), solutions, managed services, use cases, industries, work
   and case studies, about, approach, capabilities, intelligence, research, intake,
   navigation and footer, account entry points. Independent review per family.
6. **Labs:** review commerce part 2 when its range arrives; apply the two integration
   patches and the infra patches after the benchmarks are confirmed; re-verify.

**Per-page art direction given to the benchmark builders** (in case a page must be rebuilt):
- **SEO:** a light product surface showing a search results page for one query (query
  field, an answer block with cited sources, organic results), our own design, no real
  search engine's branding. Three labelled steps move the fictional client's result up the
  page and finally into the cited sources; a compact organic-traffic chart redraws per step.
  Keep an element with `id="demo-aeo"`.
- **Paid media:** one invented consumer brand with a real identity; three creatives in true
  formats (9:16 story, feed post, search text ad) on a light creative-review surface, each
  with one quiet performance line and a budget bar; three labelled states in which spend
  moves from the weakest creative to the strongest and the weakest is replaced.
- **Hospitality:** the fictional house's own booking experience on a warm, light surface
  with a serif voice; the room photograph is the largest thing; three states: choose,
  reserve, arrive (the key photograph and one message). No regulatory statements.
- **Homepage:** keep the hero, section order, every demonstration, glass and motion
  language. Refine proportion (target at most 14 desktop and 17 phone screens, hero H1 about
  72 to 76px at 1440), the phone layout, speed (complete first frames, no typing effects),
  detail (numbering, repeated captions, dot eyebrows, status pills) and copy (about 1,400
  words). One concern per commit, each reverted if not clearly better.

**Waiting on the founder (added by the reset):** confirmation of homepage A; review of the
benchmark recordings; clearance of the fictional brand names the builders used.

## 0. First, in the new session
1. Verify the repository (START-HERE §2).
2. Read the founder's private handoff note. It is not in the repo.
3. Rerun the full regression on HEAD (TECHNICAL-RUNBOOK §3). Expected result:
   - domain tests 27/27 on both databases;
   - e2e 212 passed / 1 skipped / 0 failed on both databases.

   The last full run was on 1e18ff2, the end of Wave 0 (15 Dec).

## 1. Open question to the founder: **answered 15 Dec (F-15D-APPROVE)**
The homepage is approved and §05 proceeds across every page. Progress is tracked in
`docs/phase-ii/SITE-AUDIT.md` (audit) and CURRENT-STATE. The original question is kept below
for the record.

> (Original question)
> Proceed with §05 (apply the same evolution approach to every other page), or review the
> refined homepage first?

Do not start §05 until the founder answers. If they approve:
- Apply PHASE-II-DIRECTIVE §F to each page in turn: evolve the existing page, do not replace
  it. Keep every live demo and interaction, make each demo a distinct product, and elevate
  type, material, depth and motion.
- For each page:
  - record the original, then the refined version, side by side;
  - have it reviewed independently against the original (a fresh reviewer, given the code and
    the captures, not your conclusions);
  - fix what the review finds;
  - measure per-section long tasks against the original;
  - commit per section with a restoration path.
- Reject any change that is less impressive than the original.
- Start with the five flagships under `/preview/*`, then follow `docs/creative-phase-ii/ROUTE-PLAN.md`.

## 2. Waiting on the founder (do not guess)
- **Confidential item:** resolved. The founder approved committing it; it was independently reviewed and committed as c549b66 with regression coverage.
- **Creative Audit Studio archive.** The old-account studio export has never reached the
  sessions. The founder asked for the studio to be restored from it. Do not invent historical
  approvals.
- **Labs decisions** (on the Labs review page and the Labs branch):
  - Fenwright rename;
  - Composer beta;
  - placement of D4 (Research);
  - counsel on the kit licence;
  - repository visibility;
  - whether to scrub one sentence from Labs history (see the private note).
- **Wave 0 items for the founder's eye** (SITE-AUDIT "Wave 0 record"):
  - the approved homepage keeps two-tone section heads, and three review notes on it were left
    alone because it is approved;
  - the new lower-page forms (ledger, Gantt schedule);
  - a heavier second line on the fintech and `/industries` heroes in place of the old italic;
  - slightly smaller headlines on the location heroes and on `/services/seo` on phones.
- **Commerce decisions** (COMMERCE-ECOSYSTEM §6 and §7, shared with the Labs CE list).
- Whether the root not-found page's `connection()` behaviour (Labs finding F1) should change.
- Carried over: final typography, palette and logo (Lumen), named people for `/about`,
  counsel-reviewed legal text, database provisioning, and the service-architecture proposal
  (`docs/phase-ii/SERVICE-ARCHITECTURE.md`).

## 3. Queued work (authorised under F-15D-APPROVE)
The refinement waves are in `docs/phase-ii/SITE-AUDIT.md` ("Refinement waves" and "Wave 0
record"). Wave 0 is done. In order:
1. **Labs infra patches.** The Labs session re-checks patches 01 to 09 against the Wave 0
   tip in its own scratch worktree and reports before anything is committed
   (LABS-COORDINATION). Review them; apply only what is approved.
2. **Wave 1, integrate approved work.**
   - The SEO and hospitality prototypes at their live routes, after the claim checks in
     SITE-AUDIT "For the founder to check" (soften or source the hospitality regulatory claims).
   - Backend engineering after its hero frame and duplicated panels are fixed.
   - Remove the hero concepts and the superseded Stage 3 homepage from the build (kept in
     history).
   - The `/` load-time item in the Wave 0 record: measure the site shell's systems over the
     homepage one at a time before changing any.
3. **Wave 2:** the 18 service demos as independent products (§02), replacing the shared demo
   chrome.
4. **Wave 3:** the families, including the glass cards on `/build` and `/locations/*`, the
   flattened second lines on the `/architect`, `/intelligence`, `/automations` and `/answers`
   heroes, and varying the order of sections across service pages.
5. **Wave 4:** the private applications.
6. **Wave 5:** final verification on both databases, `cf:build`, and repeated performance runs.
7. Keep `FOUNDER-DECISIONS.md` current as the founder answers.

## How the homepage work was run (repeat it for §05)
- One builder agent per section, each given a brief covering:
  - the directive text;
  - the files it owns;
  - the banned copy;
  - the brand-name rule;
  - "compare with `d9c89b6`".
- One independent reviewer for all sections, on production builds of the original and the
  refined page side by side. It reported regressions as concrete findings.
- Fix commits per section, then the full regression, then the performance pass (TECHNICAL-RUNBOOK §4b).
- Evidence went to the founder as MP4 side-by-sides (1440×900, H.264).
