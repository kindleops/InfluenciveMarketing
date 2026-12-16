# Benchmark builder brief (founder creative directive, 15 Dec 2026)

You are building ONE of four benchmark pages that the founder will judge personally, on a
desktop and on a phone, before anything else on the site is touched. The founder has just
rejected the whole current visual direction as "AI slop". Your page must not look like
generic AI-generated SaaS marketing. Taste, restraint and craft matter more than features.

## Read first, in this order
1. `docs/handoff/PHASE-II-DIRECTIVE.md` §J (the directive, verbatim, plus the founder's
   clarification). Read every line. It is the acceptance test.
2. `docs/creative/VISUAL-SYSTEM.md` (the standard you build to: budgets, type, shape,
   colour, motion, copy, phone). Its numbers are limits, not suggestions.
3. `src/components/kit/Kit.tsx` and `kit.module.css` (the shared lower-page parts you must
   use: Page, Section, Outcomes, Steps, Faq, Onward, Close, Disclosure). Do not restyle the
   kit; if it is missing something, say so in your report.
4. `AGENTS.md`, then the relevant Next.js docs in `node_modules/next/dist/docs/` before you
   write routing code. This is Next 16; a static segment beside `[slug]` takes precedence.
5. The internal quality bar, Labs, running at http://127.0.0.1:3670/preview/labs (a dev
   server; do not stop it). Look at it at 1440 and 390 with screenshots. Study what makes it
   good: five screens long, small confident type, one real image, flat surfaces, hairlines,
   text links, and four artefacts that each look like a different real thing. Do not copy
   its code, assets or compositions, and do not touch the `claude/ascervon-labs` branch.
6. Your page as it is today at http://localhost:3641 (the rejected state) and as it was
   before that at http://localhost:3642. Capture both at 1440×900 and 390×844 at the very
   start (full page and hero) into your capture folder: those servers may stop after a
   while. You are replacing these, not refining them.

## What "not AI slop" means here (from the directive; check each before you finish)
None of these may appear on your page: bluish-grey app interfaces; neon blue, green or
yellow; fake browser or window chrome with three dots; dashboards of identical stat cards;
flow diagrams of rounded boxes with dotted arrows; "command centre" panels; decorative
identifiers and section numbers (`01`, `run 2187`, `b.2`); tracked uppercase mono labels;
shimmer; glowing borders; status-dot pills; "Step 1 of N" pills, scenario rails, tab bars or
playback footers around a demo; stacked eyebrow labels; repeated captions explaining the
demo; repeated "illustrative / fictional / simulated" notes; grids of icon-title-text cards;
typing effects; fake loading; endless loops; anything oversized; a phone page that is the
desktop page stacked.

The demonstration must look like a real, professionally designed product of its kind, with
its own identity: its own palette, typography choices (from fonts already in the repo:
Inter, Newsreader, the editorial serif, Geist Mono, and Archivo / Schibsted Grotesk / IBM
Plex Mono in `src/components/stage3/fonts.ts`; add no new font files), density and detail.
Real products are specific: real-looking labels, sensible numbers, considered empty space,
aligned baselines, one accent used with meaning. Light interfaces are welcome and expected.

## Page shape (all three service/industry benchmarks)
1. **Hero.** On the site's dark ground. A headline of at most 8 words (the two-tone
   white-then-grey line is allowed once, here), one sentence under it (at most 24 words),
   one primary button into `/start?need=<need>&from=<path>` and at most one text link. The
   product demonstration IS the hero: visible without scrolling at 1440×900; on a phone its
   top shows in the first screen and all of it fits one screen (at most 560px tall).
   No breadcrumb row, no eyebrow, no pills above the headline.
2. **What you get** (`Outcomes`, three items, about 25 words each).
3. **How it runs** (`Steps`, three items) or one page-specific section. Not both unless the
   page stays inside the budget.
4. **Questions** (`Faq`, the page's existing FAQs from its registry entry, unchanged text).
5. **Onward links** (`Onward`): keep every same-origin link the page's `<main>` has today
   that matters for internal linking (the related pages and the industry or service
   pairings). Report any link you drop.
6. **Close** (`Close`): one line, one sentence, the button.

Budget: at most 6 desktop screens (1440×900) and 9 phone screens (390×844); at most 700
visible words in `<main>` with the FAQ closed. Measure and report both.

## Motion
First frame complete and meaningful at load, with no layout shift (CLS under 0.02). The
demo plays one short sequence when it is seen (1 to 2 seconds in total), then rests and
is user-controlled with real, labelled controls. Transitions 140 to 220ms for interface,
up to 600ms for a demo step. `prefers-reduced-motion`: no autoplay, final states, controls
still work. Nothing loops forever, so nothing needs a pause button.

## Phone
Design the phone composition on purpose at 390, then check 320, 375 and 430: no horizontal
overflow, targets at least 44px, readable type (body 16px), the demo usable with a thumb.
Drop supporting content before shrinking anything.

## Keep (functionality and SEO; non-negotiable)
- The route's URL, title, description, canonical and every JSON-LD block it emits today
  (Service or equivalent, BreadcrumbList, FAQPage), from the same registry or content entry.
  The visual breadcrumb row goes; the BreadcrumbList JSON-LD stays.
- One `<h1>`, ordered headings, landmarks, focus states, alt text, WCAG AA contrast
  (run axe at 1440 and 390, normal and reduced motion: zero violations).
- Nested routes that resolve today must still resolve with the same status (for example
  `/services/<slug>/<industry>` through `services/[slug]/[industry]`).
- The site shell (header and footer) is provided by `src/components/layout/SiteChrome.tsx`.
  Do not change it. It is the original header and footer, restored today.
- Company name only through `brand.name` (`src/config/brand.ts`); never typed, not even in
  a comment. `e2e/brand-consistency.spec.ts` scans `src` and `public`.
- Banned in copy: the `%` sign and "percent", "3x"-style forms, guarantee, trusted by,
  award-winning, industry-leading, best-in-class, world-class, cutting-edge,
  state-of-the-art, revolutionize, game-changing, our clients, we've helped, proven results,
  track record, studies show, according to, unlock, leverage, supercharge, seamless.
- Never invent real metrics, clients, testimonials, results or the company's prices. The
  demo's fictional company and its example numbers are allowed, with ONE `Disclosure` line
  on the page ("Example data. <Name> is a fictional company."). Give the fictional company
  an invented name that is not a real brand you know of, and list the name in your report
  so it can be cleared. No real people's names. No regulatory, vendor or statistical claims
  you cannot source; say what to check instead.
- Do not touch `src/server/**`, auth, CSP, `next.config.ts`, `src/proxy.ts`, `package.json`,
  migrations, the header, the footer, the homepage, or another builder's page.

## Environment
- Worktree base: commit `d2a7a74` on `claude/festive-cerf-uiau60`. If your worktree starts
  elsewhere: `git fetch origin claude/festive-cerf-uiau60` may not have it yet, so use the
  local object store: `git reset --hard d2a7a74`.
- `cp -al /home/user/InfluenciveMarketing/node_modules ./node_modules` (hard links; never a
  symlink, never `npm install`).
- Build and serve on YOUR port:
  `DATABASE_URL=file:$PWD/.data/dev.sqlite ALLOW_DEV_SEED=1 PORTAL_DATA=fixtures STAGE3_PREVIEW=on MFA_ENFORCEMENT=off INSECURE_COOKIES=1 NEXT_PUBLIC_SITE_URL=http://localhost:<port> npm run build`
  then the same variables with `npx next start -p <port>`. For fast iteration you may use
  `npx next dev -p <port>` with the same variables, but verify on a production build.
  Stop every server you start, by PID, before you finish. Never stop a server you did not
  start (3641, 3642, 3670, 3680 are not yours).
- Playwright: `require('/home/user/InfluenciveMarketing/node_modules/playwright')`, launch
  with `executablePath: '/opt/pw-browsers/chromium'`. Never run `playwright install`.
  For e2e, create a git-excluded `pw-local.config.ts` as in
  `docs/handoff/TECHNICAL-RUNBOOK.md` §3 and run
  `npx playwright test -c pw-local.config.ts --trace off <spec>`. The e2e global setup
  requires the build's commit to equal HEAD: commit, build, then test.
- Never `git push`. Commit only in your worktree.

## Look at your own work, repeatedly
Screenshot your page at 1440×900 and 390×844 (hero, each section, full page), and at 320,
375 and 430 for overflow. Read the screenshots as images and judge them the way the founder
will: against Labs, against the directive's list above, against the eight acceptance
questions in directive §12. Expect to throw away your first composition. Iterate at least
three full rounds on the hero demonstration before you call it done. Record a 10 to 15
second video of the page at desktop and phone (Playwright `recordVideo`, slow scroll plus
one interaction with the demo) and convert to MP4 with `ffmpeg`.

## Tests
Specs that assert the UI you replace (grep `e2e/` for your route and components) must keep
equivalent coverage on the new page: server-rendered content, the demo present and
steppable, no layout shift, no console errors, axe clean. Update assertions to the new UI;
never delete coverage. Run `npx tsc --noEmit -p .`, `npx eslint` on changed files (no new
warnings), `e2e/brand-consistency.spec.ts`, `e2e/seo.spec.ts`, `e2e/stylesheets.spec.ts` and
every spec that names your route.

## Commits
Small, independently revertable, plain-English messages that say what changed and how to
restore. End every message with exactly:
```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01P4nuimbtTyJ2jizA4dLeP3
```
No model names in code or commits. Old components your page no longer uses stay in the
repository for now (do not delete them); note them in your report.

## Report (under 500 words)
Worktree path and branch; commits; the fictional name used; measured screens and words at
1440 and 390, before and after; CLS; axe result; test results; links dropped; paths of your
final screenshots and recordings (under `/tmp/claude-0/s/336626831883/scratchpad/bench/<page>/`);
and an honest answer to each of the eight §12 questions, including what is still weak.
