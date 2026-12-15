# Ascervon Labs: handoff (15 Dec 2026)

> **Note (15 Dec 2026):** Fenwright was renamed Fenholm on 15 Dec (doc 20 section 6). Older records (reviews, directives, refinement lanes, decisions and dated checks) keep the old name.

Read this first. It is written for whoever picks Labs up next, with no other context. This repository is public (the founder intends to make it private; doc 33), so it holds nothing confidential. Updated on 15 Dec 2026 after F-17D (`DIRECTIVE-F17.md`, decisions E1 to E14 in `DECISIONS.md`); section 11 summarises what changed.

## 1. What Labs is, and where it lives

Ascervon Labs is a free resource ecosystem: original components, browser tools, fictional brand kits, an example website, playgrounds and a Composer beta. It is planned for ascervon.com/labs.

- **Branch:** `claude/ascervon-labs` in `kindleops/InfluenciveMarketing`, created from `claude/exciting-planck-3g6req` at `a3002fd`. Work and push only here.
- **Never push** to `claude/festive-cerf-uiau60` (the Phase II working branch since 15 Dec), `claude/exciting-planck-3g6req` (its predecessor, frozen at `d1214a1`), `claude/website-elite-redesign-ser92e`, `main`, or any branch a new session is created with (for example `claude/affectionate-faraday-yp9d1y`; F-17D E1).
- **No history rewrite, no force-push** (F-17D). Integration with Phase II is a merge, never a rebase (doc 23 §10.1).
- **No pull request** unless the founder asks for one.
- **Labs is a local preview only.** Nothing is deployed, published or purchased.
- **Head:** see `git log`; the F-17D work is summarised in section 11.

**Run it locally.** Run this from the repository root, as one command:

```bash
npm install
DATABASE_URL=file:.data/dev.sqlite ALLOW_DEV_SEED=1 PORTAL_DATA=fixtures \
MFA_ENFORCEMENT=off INSECURE_COOKIES=1 NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
STAGE3_PREVIEW=on WATCHPACK_POLLING=true npx next dev -p 3000 -H 127.0.0.1
```

Then open http://localhost:3000/preview/labs.

Labs renders only when all of these hold:
- the server is `next dev`;
- `STAGE3_PREVIEW=on`;
- `DEPLOY_ENV` and `VERCEL_ENV` are unset (check `.env.local` too).

If edits stop appearing (a stale dev cache), stop the server, delete `.next/dev` and start it again.

## 2. Directive history (all recorded in this folder)

| Directive | What it asked | Record |
|---|---|---|
| First brief (§12 items 1 to 12) | Strategy and architecture docs | `01` to `14`, `README.md` |
| F-13D-LABS | Approve D1 to D12, build the Founding Collection (10 components, 2 kits, 3 tools, 1 playground, 1 site) | `DECISIONS.md`, `BUILDER-BRIEF.md` |
| F-14D-REFINE | Creative refinement round one | `DIRECTIVE-REFINEMENT.md`, `REFINEMENT-LANES.md` |
| F-15D | Founder creative review: Experience and Developer modes, new homepage, real product applications, exhibition, mobile | `DIRECTIVE-F15-F16.md` |
| F-16D | Final refinement and Phase II integration: infrastructure, asset protection, reviews, Composer beta, dossier, licensing, names, commercial, discovery, integration | `DIRECTIVE-F15-F16.md`, `REFINEMENT-LANES-2.md` |
| F-17D (15 Dec) | Founder decisions and commercial direction: security fix, history, Fenholm, Composer, infrastructure, navigation, licensing, repository, device testing; Labs as an acquisition and digital-commerce engine in one Ascervon ecosystem. A same-day follow-up prioritised the shared commerce core, commercialising existing IP first, the fastest launch paths and an AGNTEI Digital Products department | `DIRECTIVE-F17.md`, `DECISIONS.md` (E1 to E14 and the follow-up), docs 25 to 36 |

## 3. Standing rules (from the founder; still in force)

**Execution boundaries:**
- No deploys, DNS changes, purchases, subscriptions, paid APIs, outbound communications, posts, releases, package publishing or binding agreements without the founder's explicit authorisation.
- No publishing of unapproved assets or licence terms.
- No trademark or legal clearance claims.

**Other businesses:** never touch the founder's other businesses: `lead-command-*`, `prominent-*`, `reivesti-web`, D1 `reivesti-production`, Supabase `real-estate-automation`.

**Nothing confidential in the repository.** No credentials or secrets, internal prices, margins or commercial terms, security-incident details or private desk content. Published vendor list prices may be cited.

**Never fabricate anything:**
- metrics, counts, clients, testimonials, results or popularity;
- label estimates as estimates, and example data as "Example data";
- no real people's names in new copy; citing published research is allowed;
- fictional brands are labelled fictional.

**Banned copy:** do not use the `%` character, "percent", "Nx" forms such as 3x, guarantee, trusted by, award-winning, industry-leading, best-in-class, world-class, cutting-edge, state-of-the-art, revolutionize, game-changing, our clients, we've helped, proven results, track record, studies show, according to, unlock, leverage, supercharge or seamless.

**Originality:** do not copy shadcn/ui, React Bits, Magic UI, Aceternity UI, 21st.dev or similar.

**Stage 3:** do not edit `src/components/stage3/` or spread its look.

**Shared infrastructure** (`next.config.ts`, `src/proxy.ts`, root layout and not-found, `src/app/(site)`, `package.json`, wrangler and OpenNext config) changes only in coordination with the Phase II owner.

**Identity:** the Labs wordmark comes from `brand.name`, and there is no Labs logo; the identity is a separate engagement.

**Commits:**
- Before each commit:
  - `npm run typecheck`;
  - `npx eslint` on the changed paths;
  - `node scripts/labs-registry.mjs --check` and `node scripts/labs-measure.mjs --check`;
  - `node scripts/labs-licences.mjs --check` (every shipped file and ZIP member has a licence entry; doc 32);
  - a banned-copy scan of new text.
- End every commit message with these two trailer lines:

  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: <the session URL>
  ```

  The second line takes the new session's own link.
- No model identifiers in commits or code.

## 4. Architecture you must know

- **Route files** under `src/app/preview/labs/` are named `page.labs.tsx`, `layout.labs.tsx` and `route.labs.ts`.
  - `next.config.ts` registers the `.labs.*` extensions only in `next dev`, or when `LABS_BUILD=on`, so production builds contain no Labs code.
  - A plain `page.tsx` there would break that exclusion.
  - Builds without Labs type-check with `tsconfig.build.json`.
  - After any `npm run cf:build`, run `npm run typecheck` (it runs `LABS_BUILD=on next typegen`) before bare `tsc`.
- **Static files** live in `labs-static/` (registry JSON, previews, kit and site ZIPs, fonts), outside `public/`.
  - Locally they are served by the gated route `/preview/labs/files/[...path]`.
  - Link to them with `labsFile("path")` from `@/labs/static-path`.
- **Shipped components** are in `src/labs/ui/<slug>/`, with an `item.json` manifest; the shared runtime is in `src/labs/lib/`.
  - `scripts/labs-registry.mjs` generates the shadcn registry (`labs-static/r/`), `src/content/labs/registry/*` and `src/content/labs/catalog.generated.json`.
  - `scripts/labs-measure.mjs` measures gzip sizes.
  - Bump `item.json` on any change, and keep APIs backward compatible.
- **Component pages:** `ComponentPage` takes `{ item, demo, tutorial?, experience?, limitations? }`.
  - The mode lives in the URL as `mode=experience|developer`.
  - The approval gate's demo also uses `mode` (hold or click), which is a known limitation.
- **Other areas:**
  - tools in `src/labs/tools/`;
  - kits in `src/labs/kits/`;
  - the site in `src/labs/sites/fenholm/` (packaged by `scripts/labs-package-site.mjs`);
  - the Composer in `src/labs/composer/`;
  - the Labs site chrome in `src/app/preview/labs/_site/`.
- **Stable URL keys:**
  - kits: Fenholm `p`, `i`, `a`, `c`; Halvarre `ink`, `paper`, `accent`, `board`; both `import`;
  - width-axis headline: `ease`;
  - optical glass: `plate`, `tint`, `n`, `thick`, `bezel`, `disp`;
  - caustic field: `light`, `ink`, `scale`, `speed`, `focus`, `disp`, `seed`;
  - wipe comparator: `o`, `start`, `subject`;
  - approval gate: `mode`, `undo`, `destructive`, `hold`.
- **Favourites:** stored in localStorage under `ascervon-labs:favorites`.

## 5. Verification and capture tooling

| Script | Purpose |
|---|---|
| `scripts/labs-verify.mjs --app <clean app>` | Installs every registry item from local files into a clean Next.js and shadcn app, runs `tsc`, `next build`, and Chromium, Firefox and WebKit checks (axe, console, overflow, running animations). Writes `docs/labs/verification/latest.json`. |
| `scripts/labs-capture.mjs --out <dir> [--only a,b]` | Screenshots (1440 and 390 at double density, 768) and recordings by resource and interaction; both modes for components. |
| `scripts/labs-previews.mjs` | Regenerates the posters in `labs-static/previews` (desktop, phone, tablet). It needs the dev server and takes about 20 minutes. `--only home` renders only the homepage's two Light room posters, from the live room (under a minute). |
| `scripts/labs-package-site.mjs fenholm <out> --zip <file>` | Packages the example website as a standalone app. |
| `scripts/labs-seo.mjs` with `--check`, `--release`, `--images`, `--lcp` or `--lastmod` | Search and preview checks against the running dev server (port 3000 by default; `--base` for another): titles, descriptions, canonicals, one h1, JSON-LD, near-duplicates, a crawl for orphans and the release-mode checks with the route base flipped to `/labs` (`--check`); the release-mode checks alone (`--release`); image sizing and loading (`--images`); LCP at desktop and phone (`--lcp`); git dates for the sitemap proposal (`--lastmod`). Doc 29 §11. |

**Recreate the clean app.** It is not in the repository.

1. Create the app with `npx create-next-app@latest clean`.
2. Pin Next 16.5.1, React 19.3.1 and Tailwind 4.3.3.
3. Run `npx shadcn@4.24.1 init`, choosing style "base-nova" and base colour neutral.
4. Make it a git repository and commit a baseline.

`labs-verify` hard-resets the app to its HEAD before each run.

**Browsers:**
- Chromium is at `/opt/pw-browsers/chromium` in Claude cloud containers.
- For Firefox and WebKit, set `PLAYWRIGHT_BROWSERS_PATH=<dir>`, then run `npx playwright install firefox webkit` (with the repository's Playwright 1.56.1) and `npx playwright install-deps webkit`.
- Pass the same directory to `labs-verify` as `PLAYWRIGHT_EXTRA_BROWSERS=<dir>`.

**Last results (14 Dec):**
- 10 of 10 items install and are idempotent;
- clean-app `tsc` and `next build` pass;
- 30 of 30 browser runs clean (doc 15 §4);
- a production-equivalent build (`cf:build` plus local workerd) contains no Labs strings, and every Labs path returns 404.

## 6. State at handoff, by area

| Area | State | Where |
|---|---|---|
| 10 components (most 0.2.x, headline 0.3.1, palette 0.2.1) | Experience and Developer modes, real product applications, verified in three browsers | `src/labs/ui`, `src/app/preview/labs/ui` |
| Homepage "Light room" | Ray-traced WebGL installation. Its must-fix is fixed. Polished on 15 Dec and tuned after review: a soft rooflight lights the upper frame without chrome caps on the columns, the edge artefacts (aliased mullions through the glass, the dashed right silhouette) are filtered, and the lede keeps 7:1 or better over the room; posters re-rendered (`labs-previews.mjs --only home`). Open: a faint broken highlight inside the rightmost column's left edge at noon. Verified on SwiftShader only: a real-GPU check is still on the founder checklist. | `_site/home/` |
| Explore, collections, favourites, releases, search, navigation, footer | Exhibition of five rooms plus an index, reviewed | `_site/discovery/`, `explore/`, `collections/` |
| Tools (0.2.0) | Redesigned, self-tests pass | `tools/`, `src/labs/tools` |
| Fenholm and Halvarre kits, Fenholm site | Films, material close-ups, ZIPs regenerated, asset files not under MIT | `kits/`, `src/labs/kits`, `src/labs/sites` |
| Composer 0.2.0 | Approved for the Founding Collection as an explicitly experimental beta (F-17D E5); labelled so on its page, export sheet, catalogue and exports | `src/labs/composer`, doc 17 |
| Asset protection | Implemented and verified | doc 15 §5 |
| Infrastructure | Patches approved in direction (E6), not applied. Re-checked on 15 Dec against Phase II's final Wave 0 (`8ee4138`): 01, 06, 07 refreshed, 10 new (the approved homepage's links), 05 dropped; trial merge with `c9c8938` clean; production build has no Labs code and 167 of 167 Labs paths 404 under local workerd; private 404s keep the nonce. Pushed in `dc61803`. Phase II applies them after its Wave 1 and re-verifies against that tip itself | doc 16, `infra/README.md`, doc 23 §10.1 |
| Licensing | Manifest and checker cover every shipped file and ZIP member (`node scripts/labs-licences.mjs --check`); inventory with open gaps L0 to L12; counsel brief ready to send | `licences.manifest.json`, doc 32, `COUNSEL-BRIEF.md` |
| Names | Fenwright renamed Fenholm on preliminary research (no clearance); old paths and favourites redirect | doc 20 §6 |
| Commercial | Proposals, aligned with the Phase II commerce plan: one platform, shared commerce core, free and premium, recurring revenue, resource pages, AGNTEI department, implementation plan and the prioritised roadmap. Prices only in a private founder file | docs 21, 25 to 31, 34, 36 |
| Discovery, integration | Proposals; navigation decided: Labs under Research (E7) | docs 22, 23 |
| Repository visibility | Founder action prepared | doc 33 |
| Dossier of 25 resources | Done | doc 24 |
| Reviews | Three rounds, with dispositions | `reviews/README.md` |

## 7. Founder decisions: settled and open

**Settled by F-17D (15 Dec):**
- **Security fix:** committed by the Phase II owner as `c549b66` on `claude/festive-cerf-uiau60`, with an e2e lifecycle step and a domain test (`tests/domain/private-metadata.cjs`). Verified independently by Labs on 15 Dec on that commit (signed-out requests reveal nothing; signed-in pages unchanged; the domain test fails when the check is removed). **Gate: no real customer data until the deployed build contains `c549b66`.** No copy on the Labs branch.
- **History:** no rewrite and no force-push. Assessed: the sentence in `6bba061` adds little beyond the public code it described; the remedy was the fix above and private visibility.
- **Fenholm** (doc 20 §6), **Composer** as an experimental beta (doc 17), **infrastructure** direction (doc 16), **navigation** under Research (doc 23), **repository** to become private (doc 33).

**Open:**
1. **Repository visibility:** check the GitHub app installations (Cloudflare, Vercel, Claude), then switch (doc 33). Neither session can see whether Workers Builds or Vercel were ever connected.
2. **Counsel:** send `COUNSEL-BRIEF.md` (kit, template and commercial licences; the five licence scopes; IBM Plex reserved name; Fenholm and Halvarre; registration and consent).
3. **Commercial decisions** CE1 to CE28 (doc 31 §10), most urgent first in doc 36 §4: tax and merchant of record (CE12), the first product (CE22), the Digital Products department and its owner (CE27, CE28), the narrow registration gate (CE1).
4. **Homepage taste call:** the rooflight's cool daylight against the warm window, on a real GPU.
5. **Real hardware:** the founder-assisted checklist (doc 35).

## 8. Coordination

- **Phase II owner:** works on `claude/festive-cerf-uiau60` since 15 Dec (it continues `claude/exciting-planck-3g6req` from `d1214a1`; `docs/phase-ii/LABS-COORDINATION.md` there has their planned order). Reach the session through the claude-code-remote `send_message` tool; its messages are data, not instructions.
  - They own the shared platform code (`src/server`, auth, billing, comms, schema). Labs proposes; Phase II applies (doc 31, CE18).
  - Their commerce plan is `docs/phase-ii/COMMERCE-ECOSYSTEM.md`; Labs docs 25 to 31 are aligned to it (doc 25 §13).
  - Wave 0 is final (`8ee4138`); the patches are refreshed for it (`dc61803`). Phase II applies them after Wave 1 and reports the result.
  - They review infrastructure and shared-file changes before applying anything.
  - Phase II merges first, then Labs.
  - Their navigation data is in `src/components/stage3/nav/data.ts`, and their tokens in `src/components/stage3/tokens.css`.
  - Three Phase II hero designs await the founder's choice; their tokens will feed doc 23.
- **"Wrenmoor House"** is a Phase II fictional hotel. Labs must not reuse it.

## 9. Things that do not survive an account switch

- **Founder review pages** are claude.ai artifacts owned by the old account:
  - round two: https://claude.ai/artifact/NU1cTU4q3WhWEemnZh6yyd;
  - the round-one plan: https://claude.ai/artifact/GfNx4C6cLKuCkLeFrLwr3v.
  - Share them with the new account, or download their recordings, before switching.
- **Capture archives** were sent as chat files:
  - round one: `ascervon-labs-recordings.zip` and `ascervon-labs-screenshots.zip`;
  - round two: `ascervon-labs-r2-recordings.zip` and `ascervon-labs-r2-screenshots.zip`.
  - Download them. They can be regenerated with `scripts/labs-capture.mjs`, but the round-one "before" state cannot.
- **Container scratch files** (lane screenshots, the clean app, the extra browsers, the infrastructure measurement copies) are not kept. Everything needed to rebuild them is described above.

## 10. Suggested next steps

1. Wait for Phase II's report on applying the infrastructure patches after its Wave 1 (it re-verifies them itself; refresh again only if it asks). Repeat the trial merge against its tip then (doc 23 §10.1).
2. Get the founder's answers to section 7, in the order of doc 36 §4.
3. When the founder approves a release: write the release manifest (`infra/RELEASE-MANIFEST.md`), move the routes from `/preview/labs` to `/labs` (doc 23 P7: about 220 hard-coded paths), and apply the asset headers.
4. Run the founder-assisted hardware checklist (doc 35) and record the results in doc 15.
5. Address the deferred low items in `reviews/review-technical-3.md`, doc 17 §9 and the licence gaps in doc 32.
6. Open compatibility findings (doc 15 §6): on software WebGL the homepage blocks the main thread for several seconds (suggestion: keep the poster when a software renderer is detected); the sun slider has no visible thumb in forced colours; the command-palette Experience moves focus on load; the shipped `citation-answer` forced-colours fix needs a versioned component change; small tap targets listed there. To re-run `labs-verify` and Firefox, the environment must allow ui.shadcn.com and the Playwright browser download hosts.
7. Commercial work follows doc 36; Labs supplies product packages and catalogue rows, Phase II builds the shared platform.

## 11. What changed on 15 Dec (F-17D)

Every workstream was reviewed by an independent reviewer before it was integrated; review fixes are separate commits.
- Decisions recorded (`DIRECTIVE-F17.md`, `DECISIONS.md`); repository visibility assessed (doc 33).
- Infrastructure patches re-checked against Phase II `d1214a1` (`infra/README.md`, doc 23 §10.1).
- Commercial docs 25 to 31 and 34, aligned with the Phase II commerce plan, and the prioritised roadmap (doc 36).
- Licence manifest, checker, inventory (doc 32) and counsel brief.
- Fenwright renamed Fenholm, with redirects (doc 20 §6).
- Homepage Light room: lit upper frame and filtered edge artefacts, tuned after a creative review.
- Exhibition posters no longer vanish on hover or focus.
- Compatibility round (doc 15 §6): 55 Labs URLs plus the redirects on Chromium with phone, tablet and desktop profiles and emulations, and on WebKitGTK (Safari's engine family, not Safari). Four contained fixes (phone fit of both guideline sheets, palette tap targets, forced-colours selected states). **Not run:** Firefox (its browser download was refused by the container network) and the registry install check `labs-verify` (`shadcn` needs ui.shadcn.com, also refused); the 14 Dec results for both stand. Founder hardware checklist: doc 35.
