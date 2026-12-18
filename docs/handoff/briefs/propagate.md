# Propagation builder: common instructions (Ascervon site, 17 Dec 2026)

The founder approved the three benchmarks: the homepage, the SEO service page (/services/seo) and the
hospitality industry hub (/industries/hospitality-luxury). They said: "Looks good, proceed with all other
pages now." You are one of several builders who each take one family of pages to that standard.
Repository main checkout (do not edit it): /home/user/InfluenciveMarketing. You work in your own git worktree.

## Read first, in full
1. `docs/handoff/PHASE-II-DIRECTIVE.md` sections J, K, L and M. L and M govern where they conflict with J/K.
2. `docs/creative/VISUAL-SYSTEM.md` (especially "Depth, motion and ambition").
3. `AGENTS.md`. This Next.js differs from older versions: read `node_modules/next/dist/docs/` before writing Next-specific code.
4. `brand/GUIDELINES.md` §7 (typography). The identity is final; never touch the logo or `src/components/brand/*`.
5. The approved benchmarks, source and running page. Study how they work before you write anything:
   - Homepage: `src/app/(site)/page.tsx`, `src/components/home/*`, `src/components/flows/*` (Apps.tsx holds the light
     HubSpot, Gmail, Google Calendar, Notion, Slack, Shopify, Stripe, QuickBooks, Airtable, Zendesk … windows; ProductArt.tsx; Director.tsx
     drives scripted cursor/motion), `src/content/team-desks.ts`.
   - SEO: `src/app/(site)/services/seo/page.tsx`, `src/components/bench/seo/*`.
   - Hospitality: `src/app/(site)/industries/hospitality-luxury/page.tsx`, `src/components/industry-hub/*` (data-driven: one definition file per industry).
   Served at http://localhost:3000 (a production build of the merged benchmarks; may take a few minutes to come up). The ORIGINAL pre-reset pages are at http://localhost:4000 (same paths). Read-only; never stop either.

## What the founder wants, in their words (summary of L and M; read the originals)
- Realistic, expensive, premium product demonstrations: real platforms, real integrations, real interfaces, several things happening at once. Not static, not stationary: cinematic, interactive, with dimensionality and premium motion.
- "Less AI slop": no neon glows, decorative light, coloured blurred orbs, gradient washes, generic AI patterns, decorative badges, step pills, typing effects, fake three-dot window chrome, redundant descriptions, oversized components. One coherent material scheme: light app windows on the dark shell, neutral greys, the brand's restrained accents.
- No "Example data" / "Illustrative" captions on demonstrations. One unobtrusive disclosure per page is fine where the benchmark has one.
- US market: US spelling, US places, US currency and formats. (Older briefs said British spelling; that is superseded.)
- Every service applies to every industry; industry pages show every service applied to that industry (see the hospitality hub's service map).
- Lower sections must be art-directed too, not template stacks.
- Phone must be compact and readable: no more phone screens than the comparable benchmark, text ≥12px, contrast ≥4.5:1 (including waiting/queued/struck-through text and end states of animations), tap targets ≥44px, no horizontal overflow 320–430.
- Images: crafted in code (CSS/SVG/canvas, or Blender renders committed as webp like hospitality's) at no cost. No stock, no paid APIs, no AI image services.

## Each page must be its own
Do not stamp one demo across pages with swapped words. Each page gets a scenario specific to its subject: the platforms that discipline actually uses (e.g. Google Ads and Meta Ads Manager for paid media; GA4, Looker Studio for analytics; Klaviyo for email; Figma for design; GitHub, Vercel/Cloudflare dashboards and logs for engineering; Clio for law firms; Epic-like EHR for healthcare must be generic, not a real EHR's trade dress), with the work visibly happening. Reuse the shared app windows and Director where they fit; build new light app windows in the same material where they don't. A family may share a template and a definition-per-page structure (like industry-hub), but the content, scenario and demonstration differ per page.

## Truthfulness and commerce (hard rules)
- Never fabricate metrics, clients, testimonials, case results, awards, prices or outcomes as the company's own. Figures inside a fictional client's product screens are fine as working data; never as results "we" achieved.
- No commercial commitments: no prices, minimum terms, retainer lengths, guarantees, reporting cadences, response times, staffing/team-composition promises, or timelines presented as the company's process.
- Invented names (companies, people, workspaces, domains): before using any, grep the repo to avoid reusing a name already used elsewhere (each fictional business appears in one place), and web-search it; reject anything that matches or nearly matches a real US business, especially in the same sector, or a well-known person. Use `.example` domains. No real people's names.
- Company name never as a literal in src or public: use `brand.name` (`e2e/brand-consistency.spec.ts` scans comments too).
- Banned in copy: the % character, "percent", "Nx" forms like 3x, guarantee, trusted by, award-winning, industry-leading, best-in-class, world-class, cutting-edge, state-of-the-art, revolutionize, game-changing, our clients, we've helped, proven results, track record, studies show, according to, unlock, leverage, supercharge, seamless.

## SEO must not regress
Keep every URL, title, meta description intent, canonical, JSON-LD, one h1, heading order, internal links, related rails and FAQ/answers content that exists today (improve the wording if needed, keep the substance). `e2e/seo.spec.ts` must pass. Do not drop pages from the sitemap.

## Scope and shared files
- Edit only your family's routes and new components in your own folders (e.g. `src/components/<family>/…`).
- Do NOT edit: `src/components/stage3/`, the header, the footer, `src/styles/*`, `src/components/kit/*`, `src/components/brand/*`, `src/config/*`, `src/app/layout.tsx`, the homepage, the SEO page, the hospitality page, other families' routes.
- Shared components (`src/components/landing/*`, `src/components/flows/*`, `src/components/industry-hub/*`, `src/seo/*`, `src/content/*` shared by others): additive and opt-in only (new optional props, new exports, new files). Never change existing behaviour. List every shared-file change in your report.
- Routing: to give one page of a dynamic family its own build, add a static route folder beside the dynamic one (as `services/seo` and `industries/hospitality-luxury` do). A static `services/<slug>/` folder shadows `services/[slug]/[industry]`, so it MUST also contain `[industry]/page.tsx` delegating to the shared combo page with the slug fixed (copy `src/app/(site)/services/backend-development/[industry]/page.tsx`). Check that every `/services/<slug>/<industry>` URL in the sitemap still returns 200.

## Environment
- Create your worktree branch from commit 0d58c64 (`git log --oneline -1` must show it; otherwise `git reset --hard 0d58c64`). Branch name given in your task.
- `cp -al /home/user/InfluenciveMarketing/node_modules ./node_modules` (hard links; never a symlink, never npm install). Run `npx next typegen` once before your first typecheck.
- Build and serve on YOUR port only (given in your task):
  `DATABASE_URL=file:$PWD/.data/dev.sqlite ALLOW_DEV_SEED=1 PORTAL_DATA=fixtures STAGE3_PREVIEW=on MFA_ENFORCEMENT=off INSECURE_COOKIES=1 NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_SITE_URL=http://localhost:<port> npm run build`, then the same variables with `npx next start -p <port>`. `npx next dev -p <port>` is fine for iteration (use `localhost`, not 127.0.0.1); verify on a production build. Stop every server you start, by PID, before you finish. Never stop a server you did not start.
- Playwright: `require('/home/user/InfluenciveMarketing/node_modules/playwright')`, `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`. Never run `playwright install`. For e2e create a git-excluded `pw-local.config.ts`:
  `import base from "./playwright.config"; export default { ...base, use: { ...base.use, launchOptions: { ...base.use?.launchOptions, executablePath: "/opt/pw-browsers/chromium" } } };`
  add it to `.git/info/exclude`, delete `.data/e2e.sqlite*` before a run, set `E2E_PORT` to your port+50, run with `--trace off`. The e2e global setup requires `.next/COMMIT` to equal HEAD: commit, build, then test.
- Never `git push`. Never touch other branches. Commit only in your worktree.

## Look at your own work
For every page: screenshots at 1440x900 and 390x844 (first screen and full page), first screen at 320 and 768. For each page's main demonstration, frame captures across its loop. READ the images and judge them against the benchmarks at :3000, honestly, section by section. Iterate until each page would sit next to the homepage without looking cheaper. Check the no-neon rule by computed styles (box-shadow/filter/background colours), not by eye alone.

## Tests and checks before finishing
`npx tsc --noEmit`; `npx eslint <changed files>` (no new warnings); production build; then e2e: `e2e/brand-consistency.spec.ts`, `e2e/seo.spec.ts`, `e2e/stylesheets.spec.ts` and every spec naming your routes. Add a spec for your family (render, one h1, demo plays and pauses, reduced motion still, phone fit at 390 with no overflow, axe with no serious violations at 1440 and 390 after the demos reach their end state). Never weaken or delete tests; update assertions to the new UI.

## Commits
Small, independently revertable, plain English. End every message with exactly these two lines:
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01YEEZL5g1DwQD6UMu3HeV7w
No model names in code or commits.

## Deliverables and report
Output directory given in your task: final screenshots per page (1440 and 390, first screen and full page), and a 1440 and a 390 recording (20–40 s: the hero demo playing, then a slow scroll with one interaction) for at least the two strongest and the one weakest page in your family, as MP4 (ffmpeg libx264, yuv420p, crf 22, +faststart).
Report (under 600 words): worktree path, branch, final commit; per page: what the demonstration shows, phone screens at 390, axe result; shared-file changes; every new invented name with its web-search result; tests run with results; what is still weak, honestly. Do not claim anything you did not verify.
