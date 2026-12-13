# Next actions (in priority order)

## The very next action
Run a full regression on the current HEAD, because d2925f8 changed shared code
(`src/components/answers/Chat.tsx`, `src/styles/motion.css`, `src/server/env-guard.ts`,
`tests/domain/env-guard.cjs`). Follow TECHNICAL-RUNBOOK §3:
1. tsc and eslint.
2. Domain tests on SQLite, then Postgres.
3. `npm run build`.
4. e2e on SQLite, then Postgres.

Fix anything red before starting new work. Expected baseline: domain 26/26; e2e 210
passed / 1 skipped / 0 failed.

## Then
1. **Finish the five remaining immediate fixes** (CURRENT-STATE "Immediate fixes"):
   - wrong service and industry FAQs;
   - broken truncation;
   - portal figure consistency (one fixture model);
   - misleading decorative charts (remove the pre-footer rising chart, the `/grow`
     hockey-stick and the `/capabilities` KPI tiles; relabel or remove the Reivesti and
     Growth Engine upward charts; make the CRO hero plausible).

   Verify with the browser (`docs/handoff/tooling/capture.cjs`) and the test suites.
   Commit.
2. **Build the six Stage 3 flagships** (authorised).
   - Re-launch builders, ideally one per flagship and in parallel, each with
     `docs/handoff/tooling/BUILDER-BRIEF.md` plus the flagship brief in
     AGENT-WORK-STATUS.md.
   - Each builder writes only to:
     - `src/app/preview/<slug>/`;
     - `src/components/stage3/<slug>/`;
     - `public/stage3/<slug>/`.
   - The home builder also owns `src/components/stage3/nav` and
     `src/components/stage3/footer`.
   - Run one shared dev server with `STAGE3_PREVIEW=on` (runbook §2).
   - Slugs: `home`, `backend-engineering`, `ai-agents`, `seo`, `hospitality`, `biluxr`.
   - Partial files already exist for `backend-engineering` and `biluxr` (unrouted); review
     and continue them or replace them.
   - Insist on at least three look-critique-fix rounds per flagship.
3. **Stage 3 evidence** (founder §14), for each flagship:
   - large desktop and phone screenshots (1920×1080 where practical, and native phone
     viewports);
   - full-page and section captures;
   - interaction recordings at 1080p;
   - before/after against the current routes;
   - independent creative and engineering reviews (fresh reviewers given the code and
     captures, not the builder's conclusions);
   - axe accessibility and Lighthouse or lab performance results.
4. **Creative Audit Studio update.** Republish a NEW studio artifact under the new account
   (the old one is owned by the previous account; see ARTIFACT-INVENTORY):
   - fix the scroll jump after a decision click;
   - read back each save and show "verified";
   - add a stored-decision counter;
   - add a Stage 3 tab with before/after sliders and per-flagship approve, reject and
     changes;
   - import the exported `creative-studio-export.json`.
5. **Direction v2 document** (`docs/creative-phase-ii/CREATIVE-DIRECTION.md`): rewrite it
   to incorporate the founder amendments (PHASE-II-DIRECTIVE §B). Six worlds; type,
   colour, materials and motion as amended.
6. **Service architecture reconciliation.** Ask the founder for the expansion addendum
   text. Then:
   - inventory the 37 registered services;
   - map them to BUILD, AUTOMATE, GROW and Creative;
   - propose new services and routes without duplicates, with commercial implications;
   - write `docs/creative-phase-ii/SERVICE-ARCHITECTURE.md`.
7. **Optional, as the founder asked:** re-record the flagship experiences at 1920×1080
   desktop for external review (`docs/handoff/tooling/record.cjs`; set the viewport to
   1920×1080; Playwright `recordVideo` size equal to the viewport).
8. **Present to the founder.** Only after review, propagate the approved patterns
   (Stages 4–8 in `ROUTE-PLAN.md`).
