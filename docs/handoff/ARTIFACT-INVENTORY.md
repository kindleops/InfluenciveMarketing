# Artifact inventory

## A. claude.ai artifacts (owned by the PREVIOUS account)

They stay accessible only to that account and to people it shares them with. A new account
cannot write to them, and their databases are owner-only. **To keep using them, the
founder must share each one from its Share menu, or the new session republishes each from
the exported sources** (desk sources are in the private ZIP).

| Artifact | URL | Holds | Export |
|---|---|---|---|
| Creative Audit Studio | https://claude.ai/artifact/TkxbYQoPEcDT7chzzbzbzQ | 270 routes, captures, scorecards, 56 recordings, 18 founder decisions, 18 audit entries (owner-only database) | `creative-studio-export.json` in the private ZIP, plus the studio source (`studio.html`, `build_data.py`, `data.json`) |
| Launch desk (version 4) | https://claude.ai/artifact/C2zYcBBM6AHQY4MtvyE27U | Launch decisions (48 keys), gates and audit | Desk sources in the private ZIP (`p11/desk/`). The database content is NOT exported here: export it from the desk's own "Export JSON" (`founder-decisions/1` format) while signed in to the old account. The app can import it via Workspace → Founder decisions. |
| Commercial desk (version 4) | https://claude.ai/artifact/16QBvye4uTR3GpwJFU8yzy | Commercial decisions and audit | Sources in the private ZIP (`p11/cdesk/`, `p10/desk/template.html`). Export its database the same way. |
| Security desk | https://claude.ai/artifact/K9ASqCn3o5xJRe1186zvKF | Credential incidents C1–C6 (open) | **Not exported, by design.** Security details stay there. The founder should export it from the old account or share it. |
| Portfolio studio | https://claude.ai/artifact/Muj6NPEjpQDXjLHq1mh9JG | Portfolio asset approvals | Export it from the old account |

## A2. claude.ai artifacts owned by the SECOND account (the 14 and 15 Dec sessions; switching away from it on 15 Dec)

Section A applies here too. The new account cannot open or write to these pages unless the
founder shares them from this account first (Share menu), or republishes them from sources.
Every link opens only for its owner.

| Artifact | URL | Holds |
|---|---|---|
| Labs refinement review | https://claude.ai/artifact/NU1cTU4q3WhWEemnZh6yyd | The Labs session's review page: Labs decisions and evidence |
| Stage 3 flagship review | https://claude.ai/artifact/VfxP9xjeNfi464HQSUm1MT | Founder review gallery of the six flagships at a3002fd |
| Ascervon Labs plan | https://claude.ai/artifact/GfNx4C6cLKuCkLeFrLwr3v | The Labs plan |
| Ascervon brand identity studio | https://claude.ai/artifact/37ea33bMDNv7K9rgXkDBD3 | Identity workstream (Lumen) |
| Ascervon brand identity guidelines (Doc) | https://claude.ai/artifact/YB2oEmDFRVsHfj5M6n5Py4 | Identity workstream |
| Naming studio, and Master brand naming reports I to III (Docs) | https://claude.ai/artifact/FGEVF8bcqkMLbfvLd1xq1P, …/9KLyrhewQ26vw9q67WrFDk, …/6LyAPj7hJvbXD9V9y1XRJG, …/Rj5b8SVSyHKz3K1aiBp2Ab | Naming history |
| AGNTEI design system blueprint (Doc) | https://claude.ai/artifact/U73DfRBPA4mV4B4EqVjLFs | AGNTEI product |

The homepage-evolution evidence went to the founder as MP4 files in the conversation, not
as artifacts: `home-before-after-final.mp4`, `home-final-full.mp4` and the per-section
side-by-sides. Keep those files. The container that made them is discarded.

## B. Downloadable archives (delivered as files in the previous conversation)

| File | Contents |
|---|---|
| `ascervon-phase2-00-scorecards-and-audit.zip` | 8 pod scorecards (JSON and MD, with security details scrubbed), all `docs/creative-phase-ii` docs, creative research, `measurements.json` (270 routes × 2 viewports), `MANIFEST.json` |
| `ascervon-phase2-01…11-*.zip` | Per category: desktop recordings (original MP4, 1440×900), timestamped 16-frame contact sheets, desktop screenshots (first viewport and full page) |
| `ascervon-phase2-12-mobile-experiences-recordings.zip` | Phone recordings (390×844 viewport) and contact sheets |
| `ascervon-phase2-12-mobile-screenshots-part1.zip`, `part2.zip` | Phone screenshots (DPR 2: 780 px wide) |
| `ascervon-private-handoff.zip` | **PRIVATE: do not commit or share.** Studio export and source; launch and commercial desk sources; economics models; benchmarks; acquisition pilot; infrastructure research. Contains commercial values. |

Excluded from all archives:
- staff screens holding commercial values or security posture (readiness, commercial,
  catalogue, decisions, billing, revenue, agreements, settings, account security);
- security-incident details.

All data in captures is fictional fixture data from a local build.

## C. In the repository
- `docs/creative-phase-ii/`: AUDIT, CREATIVE-DIRECTION (v1, amended), PRODUCT-WORLDS,
  ROUTE-PLAN, CREATIVE-RESEARCH.
- `docs/handoff/`: this folder, plus `tooling/` (capture, record and pack scripts, route
  list, briefs).
- Earlier phases: `docs/phase-iii` … `docs/phase-x` (infrastructure plan, deployment
  runbook, brand migration, payments, notifications, AGNTEI autonomy pathway, decisions
  workflow, report).
- Brand assets: `public/brand/` (provisional; the definitive assets come from the Lumen
  identity engagement; swap process in `docs/phase-x/BRAND-MIGRATION.md`).
- Portfolio captures: `public/work/{agntei,biluxr,reivesti,signpro}/`.
- Fonts: `src/fonts/` (OFL; see `LICENSES.md`).

## D. Not transferable automatically
- **Artifact ownership and their databases** (section A). The founder shares them or the
  new account republishes them.
- **Scratchpad and temporary files.** Raw captures (242 MB of JPEGs and 538 captures),
  full-page segments (208 MB) and recordings are lost with the old container; the archives
  above hold the deliverable copies.
- **Running processes and agents.** None are running.
- **Environment secrets and integrations.** Connectors (Cloudflare, Supabase, Vercel,
  Gmail, Drive, Runway and others) are per-account; reconnect them in the new account.
- **Previous conversation history.** This folder replaces it.
