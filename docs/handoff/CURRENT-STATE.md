# Current state (13 Dec 2026, end of previous session)

## Repository
- Repo: `kindleops/InfluenciveMarketing` (PUBLIC). Branch: `claude/website-elite-redesign-ser92e`.
- Stack: Next.js 16.4 App Router (Turbopack), React 19, TypeScript; deployed (when authorised)
  through OpenNext on Cloudflare Workers (`npm run cf:build`). Never Vercel.
- Databases: SQLite locally (`DATABASE_URL=file:.data/<name>.sqlite`), Postgres for
  production-like tests. 9 migrations.

## Recent commits (newest first)
| Commit | What |
|---|---|
| (handoff) | `docs/handoff/` + tooling + CREATIVE-RESEARCH.md |
| d2925f8 | Correctness fixes: answer pages static (CLS 0 measured, was up to 0.457 on phones); scroll-reveal hidden states disabled (content visible at load); partial Stage 3 builder files (back-end, Biluxr; not routed) |
| 71f478d | Stage 3 foundation: gated `/preview` routes, OFL fonts (Archivo, Schibsted Grotesk, IBM Plex Mono), shared tokens, three.js 0.181.2 |
| 27a5f36 | Audit: motion findings |
| 000f419 | AUDIT.md + ROUTE-PLAN.md |
| a78a2a8 | CREATIVE-DIRECTION.md (v1) + PRODUCT-WORLDS.md |
| ab8f344 | Last pre-Phase-II commit (decision catalogue, 48 keys) |

Last full verification (on 432bd25, before Phase II): tsc OK, eslint 0 errors, domain tests
26/26 (SQLite + Postgres), build OK, e2e 210 passed / 1 skipped / 0 failed on both DBs,
cf:build OK. **Since then only tsc + eslint on changed files were run.** A full regression
(build, domain tests incl. the updated env-guard test, e2e) has NOT been run on d2925f8.

## Phase II status
| Stage | Status |
|---|---|
| Stage 1 browser audit (270 routes, 538 captures, 56 recordings, 8 independent pods, 116 scorecards, mean 53.7/100) | **Done** — `docs/creative-phase-ii/AUDIT.md` |
| Stage 2 direction v1 + product worlds + route plan + Creative Audit Studio | **Done**, then **amended by founder 13 Dec** (see PHASE-II-DIRECTIVE §B) |
| Direction v2 doc incorporating the amendments | **Not written** (founder's amendments are recorded verbatim-in-substance in PHASE-II-DIRECTIVE.md and the studio) |
| Stage 3 six flagships | **Authorised. Foundation built. Builders were started and STOPPED early** for the account migration. Only partial files exist (see AGENT-WORK-STATUS) |
| Immediate correctness fixes (7 approved) | **2 of 7 done** (answer CLS + animated Q&A; hidden-until-scroll). 5 remaining |
| Service architecture reconciliation (37 services vs expansion) | **Not started** |
| Studio: founder directions recorded with attribution | **Done** (18 decisions + 18 audit entries, exported) |
| Studio: persistence hardening + Stage 3 review area | **Not done** |

## Immediate fixes: detail
| Fix | Status |
|---|---|
| Answer-page layout shift | Done (`src/components/answers/Chat.tsx`: AnswerChat static, FAQ answers static). Measured CLS 0 on 3 answer pages desktop + phone (dev server) |
| Animated question/answer rendering | Done for answer pages and FAQs. `/answers` hub `AskDemo` still animates (not flagged as defect) |
| Content hidden until scroll | Done (`src/styles/motion.css`: hidden states only under `html.reveal-motion`, never set). Remaining by design: `/capabilities` pinned scroll story (`ConnectedSystem`), slated for rebuild |
| Incorrect service FAQs | TODO — pods found off-topic FAQ/answer cards (e.g. dentist Q on healthcare, ChatGPT Q on branding, financial-advisor Qs on email). Find the FAQ/related-answer selection logic per service/industry |
| Broken text truncation | TODO — related cards show "…" then more text (pods 1,5,7). `-webkit-line-clamp` usages listed via `grep -rn line-clamp src` |
| Inconsistent portal demo figures | TODO — same fictional campaign differs across Analytics/Campaigns/Overview; approvals 6 vs 8; December copy mentions October. Fixtures under portal data (PORTAL_DATA=fixtures) |
| Misleading decorative charts | TODO — pre-footer rising chart ("next version of your company") on many pages, `/grow` hockey-stick, `/capabilities` KPI tiles, Growth Engine dashboard, Reivesti "+132%" chart, CRO hero doubling |

## Running processes at handoff
None intentionally left running (dev server on :3600 and audit server on :3500 were stopped;
all subagents stopped). Postgres service is down.
