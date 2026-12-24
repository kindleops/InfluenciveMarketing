# Workstreams: who works where (24 December 2026)

**Read this first.** It replaces every older statement in this folder, in `/HANDOFF.md` and in `/README.md` about which branch to use and who owns what. Those files stay as history. The brand rules in `/HANDOFF.md` and `brand/GUIDELINES.md` still hold.

One repository, one Next.js application, three workstreams. This repository is public: no credentials, prices, private notes, security findings or unresolved legal questions go into it, commit messages included.

| Workstream | Writes to | Status |
| --- | --- | --- |
| **Website**: every public page | `prop/decisions` | Creative direction approved. Refinement and launch preparation |
| **App**: client portal, internal workspace, accounts, server, database, deployment | `claude/wizardly-faraday-ayohjl` | Release candidate; not deployed |
| **Labs**: free components, tools, kits and the storefront | `claude/ascervon-labs` | On hold until after launch. Local preview only |

Both live lines start from the commit that adds this file. `main` is far behind: never start from it.

## How changes flow

1. The website line is written only by the website workstream, and the app line only by the app workstream.
2. The app workstream merges `prop/decisions` into its line, runs the full suite there, and that merged commit is the release candidate. Deployment happens from it, and only with the founder's approval.
3. The website line takes a merge from the app line when the app workstream says a shared change is ready.
4. Merge, never rebase. No force-push. No pull request unless the founder asks.

## Folders

**Website**
- Pages: `src/app/(site)`, `src/app/(missing)`, `sitemap.ts`, `robots.ts`, `llms.txt`, `opengraph-image.tsx`
- Components: everything in `src/components` that is not listed below. The service and industry work is in `src/components/decisions`. The eight pages refined in Phase III are in `src/components/optic`, with their pictures in `public/optic`; `docs/creative-phase-iii` says how they are made
- Content: `src/content`
- Do not edit `src/components/stage3` without the founder's approval. The home page, header and footer are approved as they are

**App**
- `src/app/portal`, `src/app/workspace`, `src/app/account`, `src/app/sign-in`, `src/app/p`, `src/app/api`
- `src/server`, `src/portal`, `src/proxy.ts`
- `src/components/portal`, `workspace`, `account`, `proposals`; `src/styles/portal.css`
- `wrangler.jsonc`, `open-next.config.ts`, `cf-worker.mjs`, `next.config.ts`, `scripts/`, `docs/phase-x`

**Shared.** The website may change these, because they carry the look. The portal and workspace use them too, so run the app tests below and say so in the commit message.
- `src/styles` (`tokens`, `base`, `materials`, `motion`, `lighting`), `src/app/globals.css`, `src/app/layout.tsx`
- `src/components/ui`, `brand`, `system`, `architect`, `intake`, `demo`; `src/config`, `src/lib`, `src/fonts`
- `src/content/intake.ts`, `offerings.ts`, `pillars.ts`, `process.ts`, `work.ts`, `flows.ts`, `instruments.ts`

**Ask the other workstream first**
- `package.json` and the lock file, the Playwright configuration
- The request and response shape of `/api/inquiry`, `/api/consultant`, `/api/architect` and `/api/seo-check`: the website draws these screens, the app answers them

## Tests that guard the seam

App tests to run after a shared change: `portal`, `lifecycle`, `commercial`, `intake`, `conversion`, `account-security`, `founder-decisions`, `security`, `architect-ai`, `agents`, `brand-consistency`, `bundle-boundaries` (all in `e2e/`).

The browser suite refuses a build whose commit is not the one checked out, so commit, then build, then test.

## Labs

Labs is part of this application, planned for `/labs`. It is not a separate site. Its code sits under `src/labs`, `src/app/preview/labs` and `labs-static` on its own branch, runs only in local development, and is left out of production builds. Its handoff is `docs/labs/HANDOFF.md` on `claude/ascervon-labs`. It touches accounts and orders, so it is integrated through the app line, after launch.
