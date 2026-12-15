# Next actions (15 Dec 2026)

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
