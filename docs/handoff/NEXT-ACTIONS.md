# Next actions (15 Dec 2026)

## 0. First, in the new session
1. Verify the repository (START-HERE §2).
2. Read the founder's private handoff note. It is not in the repo.
3. Rerun the full regression on HEAD (TECHNICAL-RUNBOOK §3). Expected result:
   - domain tests 26/26 on both databases;
   - e2e 210 passed / 1 skipped / 0 failed on both databases.

   The last full run was on c5454f9. Since then only a code comment (110bb43) and docs have
   changed.

   **Done 15 Dec on d1214a1 (third account): all green, as expected.** See CURRENT-STATE
   "Verification".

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
- Whether the root not-found page's `connection()` behaviour (Labs finding F1) should change.
- Carried over: final typography, palette and logo (Lumen), named people for `/about`,
  counsel-reviewed legal text, database provisioning, and the service-architecture proposal
  (`docs/phase-ii/SERVICE-ARCHITECTURE.md`).

## 3. Queued work (authorised, not started)
1. Review the Labs infrastructure patches 01 to 09 (`docs/labs/infra/` on
   `claude/ascervon-labs`). Read them only; do not apply them or deploy.
2. Update `FOUNDER-DECISIONS.md` as the founder answers.
3. Bring `docs/phase-ii/PERFORMANCE.md` up to date. It predates the homepage evolution; the
   current homepage numbers are in `HOMEPAGE-EVOLUTION.md`.
4. Publish a private review page for the founder that gathers the homepage evidence. It must
   be private and must not deploy anything.
5. A planned pass on the 213 React Compiler hook-rule lint warnings.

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
