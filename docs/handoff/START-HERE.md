# START HERE: Ascervon handoff (updated 17 Dec 2026)

> **24 December 2026: start with [`docs/handoff/WORKSTREAMS.md`](WORKSTREAMS.md).** It says which branch to use and who owns which folders. The branch names and next steps below are out of date.

> **Latest, 17 Dec 2026 evening: start with `PROPAGATION-HANDOFF.md` in this folder.** The four benchmarks
> were approved ("Looks good proceed with all other pages now") and the design is being carried to every
> other page. Working branch: `claude/loving-cannon-bhhg8v`; unmerged families are on `prop/*` branches.
> Where anything below or in `HANDOFF-2026-12-17.md` disagrees with it, `PROPAGATION-HANDOFF.md` wins.
> `HANDOFF-2026-12-17.md` remains the background for the creative reset and the benchmarks.

> **17 Dec 2026: start with `HANDOFF-2026-12-17.md` in this folder.** It is the complete,
> current handoff (creative reset, four benchmark pages, the independent review, what is
> open). Where anything below disagrees with it, that file wins. Working branch:
> `claude/festive-cerf-uiau60`. The founder holds a private bundle
> (`ascervon-PRIVATE-handoff-2026-12-17.zip`); ask for it before starting, and never commit
> anything from it.
>
> Background to that file: on 15 Dec the founder rejected the Phase II visual direction
> sitewide and stopped the rollout (PHASE-II-DIRECTIVE §J, verbatim). Where this folder says
> "approved homepage", "Stage 3", "Wave 0 to 5" or "evolution of `/preview/home`", treat it
> as history. "/" is the **original** homepage again, refined, with the original header and
> footer on every public page.
>
> **16 Dec 2026: brand identity is final.** The founder approved Lumen Ray + Axis. See
> `/HANDOFF.md` and `brand/GUIDELINES.md` before touching anything brand-related. Do not
> reopen creative exploration.

You are continuing the Ascervon engagement from a previous Claude account. Everything needed
to continue is in this folder, in `docs/phase-ii/`, in `docs/creative-phase-ii/` and in the
repository history. **Do not restart the audit, the flagships or the homepage work, and do
not repeat completed research.**

The founder will also give you a **private handoff note** that is NOT in this repository. It
covers one confidential item. Read it before any other work. If you do not have
it, ask the founder for "the private handoff note from 15 Dec".

## 1. Read in this order (about 25 minutes)

1. `CURRENT-STATE.md`: branch, commit map, what is done, verification results.
2. `NEXT-ACTIONS.md`: the open question for the founder, then the priority list.
3. `PHASE-II-DIRECTIVE.md`: every founder brief, from 13 Dec to the 14 Dec
   "Creative Direction Correction" (sections E to H are the newest).
4. `../phase-ii/HOMEPAGE-EVOLUTION.md`: the governing homepage decision, the restoration
   path, what landed in each section, the independent review and the performance table.
5. `CREATIVE-STANDARDS.md`: what "good" means here and what is banned.
6. `FOUNDER-DECISIONS.md`: decisions with attribution, and what is still pending.
7. `TECHNICAL-RUNBOOK.md`: how to build, test, capture and record.
8. As needed: `PROJECT-CONTEXT.md`, `ARTIFACT-INVENTORY.md`, `AGENT-WORK-STATUS.md`,
   `../phase-ii/SERVICE-ARCHITECTURE.md`, `../phase-ii/PERFORMANCE.md`.

## 2. Verify the repository first

```bash
git fetch origin claude/exciting-planck-3g6req
git checkout claude/exciting-planck-3g6req
git log --oneline -5           # newest is the 15 Dec handoff commit, after 110bb43
npm ci
npx tsc --noEmit -p .          # expect clean
npx eslint .                   # expect 0 errors, 213 warnings (known React Compiler hook rules)
```

**Working branch for this engagement: `claude/exciting-planck-3g6req`.** It contains all of
`claude/website-elite-redesign-ser92e` (merge base a3002fd) plus everything since. If the new
session is assigned a different branch name, branch from the tip of this one.

## 3. Non-negotiables (details in CREATIVE-STANDARDS and PROJECT-CONTEXT)

- Repo `kindleops/InfluenciveMarketing` is **PUBLIC**.
  - Never commit credentials, prices, margin values, private desk content, or security
    findings and incident details.
  - Never commit `ascervon-private-handoff.zip` or the private handoff note.
- No PRs unless asked. Never merge. Push only to the assigned branch. The session proxy
  refuses tag pushes.
- Authorisation (founder, F-14D-P2A §12, verbatim): "Authorization covers isolated
  development, creative refinement, service architecture reconciliation and private review
  preparation. It does not authorize: Production deployment. DNS changes. Additional
  Cloudflare accounts. New subscriptions. Paid API expenditure. Public repository
  publication. Unapproved pricing. Unauthorized customer communications. Real financial
  transactions. Publication of confidential proprietary assets. The final Ascervon identity
  engagement and credential remediation remain separate workstreams. Maintain existing
  security, authentication, tenant isolation, commercial authority and privacy safeguards."
- Use only the existing paid Cloudflare account. Do not deploy publicly or incur expenses.
- Never touch the founder's other businesses: `lead-command-*`, `prominent-*`, `reivesti-web`,
  D1 `reivesti-production`, Supabase `real-estate-automation`.
- Never fabricate metrics, clients, testimonials, prices or results. Do not put real people's
  names in new copy.
- Banned copy:
  - `%`, "percent", "3x", "guarantee";
  - "trusted by", "award-winning", "industry-leading", "best-in-class", "world-class",
    "cutting-edge", "state-of-the-art";
  - "revolutionize", "game-changing", "our clients", "we've helped", "proven results",
    "track record", "studies show", "according to";
  - also avoid "unlock", "leverage", "supercharge", "seamless".
- **The company name is never hardcoded** outside the brand allowlist. The wordmark comes from
  `brand.name`. `e2e/brand-consistency.spec.ts` enforces this, and it also scans comments.
- Real third-party tool names and logos may appear as integrations. Never recreate their UIs.
- The definitive logo and identity are a **separate engagement** (Lumen). Do not draw a
  final logo.
- **Homepage rule (founder, 14 Dec): "EVOLUTION, NOT REPLACEMENT."** Also: "If a proposed
  improvement is less impressive than the original, reject it." Compare every change with
  the original (commit `d9c89b6`) side by side in recordings before committing.
- Commit only finished, verified work. Commit trailer: `Co-Authored-By: Claude …` plus the
  session link (adjust to your model and session).

## 4. Where things are

| Thing | Where |
|---|---|
| Live site (untouched by Phase II previews) | `/`, `src/app/(site)/`, `src/components/home/*` |
| **Homepage refinement (the current foundation)** | `/preview/home` (Hero A), `src/components/stage3/home2/*` |
| Alternative hero concepts (kept privately, not on the homepage) | `/preview/home/hero/{b,c}` |
| Retired from the build (Wave 1), kept in git history | `/preview/home-stage3` and `/preview/home/concept/{a,b,c}`: restore with `git checkout 8ee4138 -- src/app/preview/home-stage3 src/app/preview/home/concept src/components/stage3/home src/components/stage3/concepts public/stage3/concepts public/stage3/home` |
| Five other flagships | `/preview/{backend-engineering,ai-agents,seo,hospitality,biluxr}`, `src/components/stage3/<slug>/` |
| Preview gate | `src/app/preview/layout.tsx`. Requires `STAGE3_PREVIEW=on`, sets noindex, and is never on in production |
| Shared tokens | `src/components/stage3/tokens.css` |
| Phase II documents | `docs/phase-ii/` (newest), `docs/creative-phase-ii/` (audit, direction v1, research) |
| Capture tooling | `docs/handoff/tooling/` (routes), `docs/handoff/tooling/homepage/` (homepage recording and performance) |
| Ascervon Labs (parallel initiative) | Branch `claude/ascervon-labs`. Another session works on it; see AGENT-WORK-STATUS |
| Original handoff, preserved | Branch `claude/handoff-original-3acd93e` |
