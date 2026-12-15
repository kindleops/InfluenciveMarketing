# Technical runbook

Read `AGENTS.md` first: Next.js 16 differs from older versions. Its guides are in
`node_modules/next/dist/docs/`.

## 1. Setup
```bash
npm ci
service postgresql start          # only for Postgres tests; there is no lsof, so stop processes by PID
```
Dev staff account (local fixtures only): `founder@ascndix-dev.invalid` / `dev-only-password-123`.
It exists only after a dev seed and never in production.

## 2. Run locally
- **Site:**
  `DATABASE_URL=file:.data/dev.sqlite ALLOW_DEV_SEED=1 PORTAL_DATA=fixtures MFA_ENFORCEMENT=off INSECURE_COOKIES=1 NEXT_PUBLIC_SITE_URL=http://localhost:3000 npx next dev -p 3000`
- **Stage 3 prototypes:** add `STAGE3_PREVIEW=on`, then open `/preview`. The env guard
  ignores this switch in a production deployment, and there is a test for it.
- **Production-like:** `npm run build` (writes `.next/COMMIT`; the e2e guard requires it to
  equal HEAD), then `next start -p 3500` with the same variables.
- **Workers preview:** `npm run cf:build`, then the workerd preview with `.dev.vars`
  (`umask 077`, generated secrets) on :8787.

## 3. Verify (in this order)
```bash
npx tsc --noEmit -p .
npx eslint .
node scripts/test-domain.mjs                                   # SQLite
TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/<db> node scripts/test-domain.mjs
npm run build
npx playwright test --trace off                                # SQLite e2e
E2E_DATABASE_URL=postgres://postgres:postgres@localhost:5432/<db> npx playwright test --trace off
npm run cf:build
npm run env:manifest                                           # regenerates docs/phase-iv/ENVIRONMENT.md
```
- The Postgres e2e guard refuses to run if HEAD changes after the build: commit docs after
  the suite starts, or rebuild.
- Chromium and Playwright are preinstalled in cloud sessions. Do not run
  `playwright install`.

## 4. Browser capture tooling (`docs/handoff/tooling/`)
| File | Purpose |
|---|---|
| `routes.json` | 270 audited routes (family, tier, auth) |
| `capture.cjs` | Desktop 1440×900 at DPR 1 and phone 390×844 at DPR 2. Captures first-viewport and full-page JPEGs and `results.json` (status, LCP, CLS, JS, overflow and template-pattern counts). Signed-in routes need a `staff-state.json` storage state from a local staff login. |
| `record.cjs`, `record-list.json` | Screen recordings of 33 flagship experiences: scroll, then operate the demo controls. For 1080p, change the viewport and `recordVideo` size. |
| `segment2.py` | ffmpeg slicing of full pages into 1350 px segments (PIL was broken in the old environment) |
| `pack.py` | Builds the categorised review archive with `MANIFEST.json` and timestamped contact sheets |
| `REVIEW-BRIEF.md` | The independent review pods' brief (10-category scorecard schema) |
| `BUILDER-BRIEF.md` | The Stage 3 flagship builder brief |
| `build_data.py` | Builds the studio dataset (scrubs security details) |

Headless WebGL: launch Chromium with
`--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.

## 4b. Homepage recording and performance (`docs/handoff/tooling/homepage/`)
Measure every homepage change against the original, `d9c89b6`, on **production builds**.
Dev builds mislead about performance.

1. Make one worktree for the original and one for HEAD:
   `git worktree add /tmp/orig d9c89b6`.
   In each, run `npm ci` (or symlink `node_modules`), then:
   ```bash
   DATABASE_URL=file:$PWD/.data/dev.sqlite PORTAL_DATA=fixtures STAGE3_PREVIEW=on MFA_ENFORCEMENT=off npm run build
   DATABASE_URL=file:$PWD/.data/dev.sqlite PORTAL_DATA=fixtures STAGE3_PREVIEW=on MFA_ENFORCEMENT=off npx next start -p 3602   # 3603 for the other
   ```
2. Use the scripts against those servers. Run them from the repo so `require('playwright')`
   resolves.

| Script | Use |
|---|---|
| `record.cjs` | `OUT=<dir> BASE=http://localhost:3602 node record.cjs [job]`. Records 1440×900 desktop and 390×844 phone videos (`.webm`); `home-desktop-full` is the full-page pass. |
| `perfsec.cjs` | `node perfsec.cjs http://localhost:3602`. Per section: 4× CPU, 8 s dwell, reports long-task `sum-over-50ms/max-ms`. Run it on both servers. Single runs are noisy, so run it two or three times. |
| `perf.cjs` | `node perf.cjs <base> [rm]`. Long tasks over a whole-page scroll; `rm` means reduced motion. |
| `verify.cjs` | `OUT=<dir> BASE=<base> node verify.cjs`. At 1280 and 1440 px: horizontal overflow, truncated labels in the runs map, console errors, and screenshots. |

3. Convert videos for the founder, then build side-by-sides with `hstack`:
   ```bash
   ffmpeg -i in.webm -c:v libx264 -crf 24 -preset veryfast -pix_fmt yuv420p -movflags +faststart out.mp4
   ffmpeg -i before.mp4 -i after.mp4 -filter_complex hstack out.mp4
   ```
   Label each side "Original (d9c89b6)" and "Refined" with `drawtext`.
4. Reject any change that is less impressive than the original, or that costs measurably
   more main-thread time.

## 5. Infrastructure (plan only; nothing provisioned or deployed)
- **Cloudflare:** the existing paid account. Workers `ascervon-staging` and
  `ascervon-production` (`wrangler.jsonc`), Hyperdrive configs `ascervon-*-db`, per-Worker
  account-owned tokens, no Workers Builds. Deploy only from the founder's machine with
  `CLOUDFLARE_API_TOKEN`, and only when authorised. See `docs/phase-x/DEPLOYMENT-RUNBOOK.md`,
  `docs/phase-x/INFRASTRUCTURE-AND-EMAIL-PLAN.md` and `docs/phase-x/DEPLOY-CLOUDFLARE.md`.
- **Database:** see FOUNDER-DECISIONS. Set `DATABASE_AUTO_MIGRATE=off` in production.
- **Never touch:**
  - Cloudflare `lead-command-*`, `prominent-*`, `reivesti-web`;
  - D1 `reivesti-production`;
  - the Supabase project `real-estate-automation`.
- **Secrets:** generate them through supported mechanisms. Never put them in chat, logs,
  docs, code or screenshots. Treat any publicly committed credential as compromised; see
  the private security desk.

## 6. Key code locations
- Brand config: `src/config/brand.ts`.
- Env guard: `src/server/env-guard.ts`.
- CSP:
  - static, for public pages, in `next.config.ts`;
  - nonce-based, for private pages, in `src/proxy.ts`.
- Demo framework: `src/components/demo/` (19 demos in `demos/`, with a deterministic engine
  per demo).
- Decisions catalogue: `src/server/commercial/decisions.ts`. Margin policy:
  `src/server/commercial/margin.ts`.
- Homepage refinement: `src/components/stage3/home2/` (`HomeView.tsx` is the section order; the live primitives are in `live/`). Intake carry-in: `src/content/intake.ts` (`sanitizeCarryIn`, `?need=` and `?from=`) and `src/app/(site)/start/`.
- Stage 3:
  - `src/app/preview/`;
  - `src/components/stage3/` (fonts, tokens, nav and footer placeholders);
  - `src/fonts/LICENSES.md`.
