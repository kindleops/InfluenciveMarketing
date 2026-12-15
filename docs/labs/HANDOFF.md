# Ascervon Labs: handoff (15 Dec 2026)

> **Note (15 Dec 2026):** Fenwright was renamed Fenholm on 15 Dec (doc 20 section 6). Older records (reviews, directives, refinement lanes, decisions and dated checks) keep the old name.

Read this first. It is written for whoever picks Labs up next, with no other context. This repository is public, so it holds nothing confidential. The one private item, a security finding, was handed to the founder and the Phase II owner outside the repository; see "Open founder decisions".

## 1. What Labs is, and where it lives

Ascervon Labs is a free resource ecosystem: original components, browser tools, fictional brand kits, an example website, playgrounds and a Composer beta. It is planned for ascervon.com/labs.

- **Branch:** `claude/ascervon-labs` in `kindleops/InfluenciveMarketing`, created from `claude/exciting-planck-3g6req` at `a3002fd`. Work and push only here.
- **Never push** to `claude/exciting-planck-3g6req` (the Phase II branch), `claude/website-elite-redesign-ser92e` or `main`.
- **No pull request** unless the founder asks for one.
- **Labs is a local preview only.** Nothing is deployed, published or purchased.
- **Head at handoff:** `dd950b8`, 89 commits after `a3002fd`.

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
| Composer 0.2.0 | Experimental beta; technical review conditions met | `src/labs/composer`, doc 17 |
| Asset protection | Implemented and verified | doc 15 §5 |
| Infrastructure | Patches 01 to 09 proposed, not applied, measured in a copy | doc 16, `infra/` |
| Licensing, names, commercial, discovery, integration | Proposals | docs 18 to 23, `COUNSEL-BRIEF.md` |
| Dossier of 25 resources | Done | doc 24 |
| Reviews | Three rounds, with dispositions | `reviews/README.md` |

## 7. Open founder decisions

1. **A private-surface security fix.** It was found during the infrastructure work and reported privately to the founder and the Phase II owner. Its details are deliberately not in this repository. The founder decides whether to commit it now or hold it for a remediation workstream.
2. **History cleanup.** Should one sentence describing that issue be scrubbed from the history of commit `6bba061`, by force-pushing this branch? It was removed from the files but remains in history.
3. **Fictional practice name.** Decided 15 Dec: Fenholm, after preliminary name and visual-similarity research (doc 20 section 6). Not a clearance; the professional search is still open (`COUNSEL-BRIEF.md` C13).
4. **Composer.** Include it in the Founding Collection as an experimental beta? Recommended: yes.
5. **Infrastructure patches.** The Phase II owner applies them; recommended order in `infra/README.md`.
6. **D4 navigation placement.** The Phase II owner allows no new top-level item; recommended: a Labs group under Research (doc 23).
7. **Counsel.** The kit licence, and the IBM Plex Mono reserved font name (`COUNSEL-BRIEF.md`).
8. **Repository visibility.** This repository is public.
9. **Real-device testing.** Real devices, real Safari, real GPUs and screen readers are untested.

## 8. Coordination

- **Phase II owner:** works on `claude/exciting-planck-3g6req`.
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

1. Get the founder's answers to section 7.
2. After the founder's visual review of the review page, act on any creative notes, starting with the homepage frame.
3. When the founder approves a release: write the release manifest (`infra/RELEASE-MANIFEST.md`), move the routes from `/preview/labs` to `/labs` (doc 23 P7: about 220 hard-coded paths), and apply the asset headers.
4. Test on real devices, real Safari, two real GPUs and a screen reader, and record the results in doc 15.
5. Address the deferred low items in `reviews/review-technical-3.md` and doc 17 §9.
