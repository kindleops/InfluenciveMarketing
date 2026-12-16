# START HERE — Ascervon handoff (written 13 Dec 2026)

> **16 Dec 2026: brand identity is final.** The founder approved Lumen Ray + Axis. See `/HANDOFF.md` (branch `claude/ascervon-identity-final`) and `brand/GUIDELINES.md` before touching anything brand-related. Do not reopen creative exploration.

You are continuing an engagement for **Ascervon** (formerly "ascndix" in older code)
from a previous Claude account. Everything needed to continue is in this folder, in
`docs/creative-phase-ii/`, and in the repository history. **Do not restart the audit or
repeat completed research.**

## 1. Read in this order (about 20 minutes)

1. `CURRENT-STATE.md` — branch, commits, what is done, what is mid-flight.
2. `NEXT-ACTIONS.md` — the exact next action and the priority list.
3. `PHASE-II-DIRECTIVE.md` — the founder's Phase II brief and every amendment.
4. `CREATIVE-STANDARDS.md` — what "good" means here; what is banned.
5. `FOUNDER-DECISIONS.md` — decisions with attribution (approved / changes / pending).
6. `TECHNICAL-RUNBOOK.md` — how to run, test, capture and build.
7. `PROJECT-CONTEXT.md`, `ARTIFACT-INVENTORY.md`, `AGENT-WORK-STATUS.md` as needed.
8. Then `docs/creative-phase-ii/` (AUDIT, CREATIVE-DIRECTION v1, PRODUCT-WORLDS,
   ROUTE-PLAN, CREATIVE-RESEARCH). Note: CREATIVE-DIRECTION v1 is **amended** by the
   founder's 13 Dec message (see PHASE-II-DIRECTIVE §B); where they differ, the amendment wins.

## 2. Verify the repository first

```bash
git fetch origin claude/website-elite-redesign-ser92e
git checkout claude/website-elite-redesign-ser92e
git log --oneline -8          # newest should be the handoff commit after d2925f8
npm ci
npx tsc --noEmit -p .         # expect clean
npx eslint .                  # expect 0 errors
```

## 3. Non-negotiables (summary; details in CREATIVE-STANDARDS and PROJECT-CONTEXT)

- Repo `kindleops/InfluenciveMarketing` is **PUBLIC**. Never commit credentials,
  prices, margin values, private desk content or security-incident details.
- Work only on branch `claude/website-elite-redesign-ser92e`. No PRs unless asked. Never merge.
- No deploys, DNS changes, purchases, new subscriptions, paid services, payments,
  outbound communications or binding agreements without explicit founder authorisation.
  Use the existing paid Cloudflare account only. Never touch the founder's other
  businesses' resources (`lead-command-*`, `prominent-*`, `reivesti-web`, D1
  `reivesti-production`, Supabase `real-estate-automation`).
- Never fabricate metrics, clients, testimonials, prices or results.
- Do not propagate the new visual language across all routes until the six Stage 3
  flagships are reviewed by the founder.
- The definitive logo/identity is a **separate engagement** (Lumen; "Ray" and "Axis"
  directions; black chrome, titanium, electric cobalt). Do not draw a final logo.
- The credential-exposure incidents are a **separate urgent security workstream**
  tracked only on the private security desk. Do not put details in the repo.
- Commit trailer used on this project:
  `Co-Authored-By: Claude <noreply@anthropic.com>` (adjust to your model) and a session link.

## 4. Where things are

| Thing | Where |
|---|---|
| Phase II docs | `docs/creative-phase-ii/` |
| Handoff docs + capture tooling | `docs/handoff/`, `docs/handoff/tooling/` |
| Stage 3 prototypes (gated) | `src/app/preview/`, `src/components/stage3/` (needs `STAGE3_PREVIEW=on`, never in production) |
| Recordings, screenshots, scorecards | Downloadable ZIPs delivered in the previous conversation (see ARTIFACT-INVENTORY) |
| Private desk sources, studio export | `ascervon-private-handoff.zip` delivered in the previous conversation (keep private) |
