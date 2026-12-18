# Fix builder: common instructions (Ascervon benchmark page fixes, 17 Dec 2026)

You are a fix builder for ONE benchmark page of the Ascervon website (Next.js 16, App Router, CSS Modules).
Repository root (main checkout, do not edit it): /home/user/InfluenciveMarketing. You work in your own git worktree.

## Read first, in full
1. `docs/creative/briefs/FIX-BRIEFS.md` — the "For every fix builder" section and YOUR page's section. These are your orders.
2. `docs/handoff/PHASE-II-DIRECTIVE.md` section J (the founder's governing creative directive).
3. `docs/creative/briefs/BENCHMARK-BUILDER-BRIEF.md` (Keep, Look at your own work, Tests sections apply; its Environment and Commits sections are REPLACED by the ones below).
4. Your page's review in `docs/creative/reviews/2026-12-16-<page>.md`.
5. `docs/creative/VISUAL-SYSTEM.md`, `AGENTS.md` (this Next.js differs from older versions: read `node_modules/next/dist/docs/` before writing Next-specific code).
6. `brand/GUIDELINES.md` §7 (typography) — the identity is final; never touch the logo.

## Environment (replaces the builder brief's)
- Your worktree should start at commit 08b43de (branch claude/loving-cannon-bhhg8v). Check with `git log --oneline -1`. If not, `git reset --hard 08b43de`.
- `cp -al /home/user/InfluenciveMarketing/node_modules ./node_modules` (hard links; never a symlink, never npm install).
- Before your first typecheck/build: run `npx next typegen` once (generates next-env.d.ts; it is git-ignored).
- Build and serve on YOUR port only (given below):
  `DATABASE_URL=file:$PWD/.data/dev.sqlite ALLOW_DEV_SEED=1 PORTAL_DATA=fixtures STAGE3_PREVIEW=on MFA_ENFORCEMENT=off INSECURE_COOKIES=1 NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_SITE_URL=http://localhost:<port> npm run build`
  then the same variables with `npx next start -p <port>`. `npx next dev -p <port>` is fine for iteration; verify on a production build.
  Stop every server you start, by PID, before you finish. Never stop a server you did not start.
- Reference servers already running (read-only, do not stop): the ORIGINAL pre-reset pages (build of a5fa288) at http://localhost:4000 (same paths), and Ascervon Labs (the quality benchmark) at http://localhost:4100/preview/labs (dev server; first load of a page can take 20-60 s to compile). If one is not up yet, continue and look later.
- Playwright: `require('/home/user/InfluenciveMarketing/node_modules/playwright')`, `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Never run `playwright install`. For e2e create a git-excluded `pw-local.config.ts` per `docs/handoff/TECHNICAL-RUNBOOK.md` §3 (add it to `.git/info/exclude`), delete `.data/e2e.sqlite*` before a run, set `E2E_PORT` to your port+50, run with `--trace off`. The e2e global setup requires `.next/COMMIT` to equal HEAD: commit, build, then test.
- Never `git push`. Never touch other branches. Commit only in your worktree, on a branch named `fix/<page>`.

## Scope
Only your page's files and its spec(s), as FIX-BRIEFS lists them. Do NOT edit `src/components/kit/*`, the header, the footer, `src/styles/*`, `src/components/brand/*`, shared config, other pages. If you need a layout the kit lacks, build it in your page's folder.

## Standing rules
- Never fabricate metrics, clients, testimonials, prices or results. Fictional brands stay the ones already in use for your page; one unobtrusive disclosure per page.
- Company name never as a literal in src or public: use `brand.name` (`e2e/brand-consistency.spec.ts` also scans comments).
- Banned in copy: the % character, "percent", "Nx" forms like 3x, guarantee, trusted by, award-winning, industry-leading, best-in-class, world-class, cutting-edge, state-of-the-art, revolutionize, game-changing, our clients, we've helped, proven results, track record, studies show, according to, unlock, leverage, supercharge, seamless. British spelling.
- No gradients-for-decoration, neon glows, fake three-dot window chrome, status-dot pills, step pills, decorative numbering, typing effects.

## Look at your own work
Screenshot at 1440x900 and 390x844 (each screen and full page) and the first screen at 320, 375, 430 (and 768x1024, 1024x768 for hospitality). READ the images. Compare against the original at :4000 and Labs at :4100. Iterate. Save final screenshots and a 10-15 s desktop and phone recording (Playwright recordVideo, slow scroll plus one interaction; convert to MP4 with ffmpeg if available, else keep webm) under your output directory (given below).

## Tests and checks before finishing
`npx tsc --noEmit -p .`; `npx eslint <changed files>` (no new warnings); production build; then e2e: `e2e/brand-consistency.spec.ts`, `e2e/seo.spec.ts`, `e2e/stylesheets.spec.ts` and every spec naming your route. Never weaken or delete tests; update assertions to the new UI and ADD the phone-fit assertions FIX-BRIEFS asks for.

## Commits
Small, independently revertable, plain English (what changed, how to restore). End every message with exactly these two lines:
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01YEEZL5g1DwQD6UMu3HeV7w
No model names in code.

## Report (under 500 words)
Worktree path, branch and final commit; commits list; measured desktop/phone screens and visible words before/after; CLS; axe result; tests run with results; review items addressed and any not addressed (with why); paths of final screenshots and recordings; an honest answer to each of the eight directive §12 questions, including what is still weak. Do not claim anything you did not verify.
