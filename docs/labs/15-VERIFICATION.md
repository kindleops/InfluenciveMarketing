# 15 · Registry and browser verification

Status: method in place, run on 13 Dec 2026 (results in section 4). This answers
F-13D-LABS §07: the shadcn CLI installs from local registry item files, so installation can be
verified without publishing anything.

## 1. The clean application

An independent application outside this repository, created with the standard tools and
not otherwise modified:

```bash
npx create-next-app@latest clean --ts --app --tailwind --eslint --src-dir --import-alias "@/*" --use-npm --yes
cd clean && npx shadcn@latest init -d -y
git init && git add -A && git commit -m baseline   # the baseline every run resets to
```

The 13 Dec run used these versions: Next.js 16.5.1, React 19.3.1, Tailwind 4.3.3,
shadcn CLI 4.24.1 (style `base-nova`, Base UI primitives).

## 2. What `scripts/labs-verify.mjs` does

```bash
PLAYWRIGHT_EXTRA_BROWSERS=<path with firefox and webkit> node scripts/labs-verify.mjs --app <clean app>
```

| Step | Check |
|---|---|
| Reset | Resets the clean app to its baseline commit |
| Install | `npx shadcn@latest add <local item.json> -y --overwrite` for each item. It records the files written and the files modified, which feed the removal notes on each page. |
| Example | Copies each component's `example.tsx` into `src/app/labs-verify/<slug>/`, with imports rewritten to the installed paths |
| Upgrade | Installs every item again over itself. The second install must change nothing (idempotent). |
| Compile | `tsc --noEmit` and `next build` in the clean app |
| Runtime | `next start`, then every example page in **Chromium, Firefox and WebKit** at desktop 1280, at phone 390, and with reduced motion. For each, it records console errors, axe-core violations, horizontal overflow and running animations under reduced motion, and takes a screenshot. |
| Report | `docs/labs/verification/latest.json` (full) and `src/content/labs/verification.generated.json` (summary shown on each component page) |

Browsers in the 13 Dec run:
- Chromium 158 (preinstalled);
- Firefox 142 and WebKit 26, installed for the project's Playwright 1.56.1 into a separate
  scratch directory, with WebKit's system libraries installed through Playwright's
  `install-deps`.

WebKit is the engine behind Safari. It is not Safari itself, so final checks on real Apple
devices remain a launch task.

## 3. What this does and does not prove

- **Proves:**
  - the registry files install cleanly into an ordinary shadcn project;
  - they compile under that project's TypeScript and build settings;
  - a re-install is safe;
  - the example renders in three engines without errors, axe violations or overflow;
  - nothing keeps animating under reduced motion.
- **Does not prove:**
  - screen-reader experience (axe finds rule violations, not usability; reviews cover more);
  - behaviour on real devices and GPUs (WebGL runs on software rendering in headless
    browsers);
  - every interaction path (each component's own test notes on its page cover more).

## 4. Results: run of 2026-12-14 19:09 UTC (round two, F-15D and F-16D)

After the round-two redesign every component changed version (most to 0.2.0, with tokenised
colours, light schemes and new options, all backward compatible). The harness is unchanged:
a hard reset to the baseline commit, a clean check, install from the local registry files
(now in `labs-static/r/`), an idempotent second install, then `tsc` and `next build` in
the clean app (both **passed**) and three browsers.

Browsers: chromium 158.0.8127.88, firefox 142.0.1, webkit 26.0. Each browser cell covers desktop, phone and reduced motion: axe (WCAG 2
A and AA, 2.1 AA, 2.2 AA), console errors, horizontal overflow and infinite animations
still running.

| Item | Version | Install | Idempotent | Files | Chromium | Firefox | WebKit |
|---|---|---|---|---|---|---|---|
| `agent-run-log` | 0.2.0 | ok | yes | 4 | clean | clean | clean |
| `approval-gate` | 0.2.0 | ok | yes | 2 | clean | clean | clean |
| `caustic-field` | 0.2.0 | ok | yes | 3 | clean | clean | clean |
| `citation-answer` | 0.2.0 | ok | yes | 2 | clean | clean | clean |
| `command-palette` | 0.2.1 | ok | yes | 2 | clean | clean | clean |
| `mega-menu` | 0.2.0 | ok | yes | 2 | clean | clean | clean |
| `optical-glass` | 0.2.0 | ok | yes | 3 | clean | clean | clean |
| `trace-waterfall` | 0.2.0 | ok | yes | 2 | clean | clean | clean |
| `width-axis-headline` | 0.3.1 | ok | yes | 2 | clean | clean | clean |
| `wipe-comparator` | 0.2.0 | ok | yes | 2 | clean | clean | clean |

All 30 browser runs are clean. An earlier run the same day found one real defect: the
width-axis headline's new `wave` trigger kept running under reduced motion (a CSS
specificity bug) and looped indefinitely with no pause control (WCAG 2.2.2). Version 0.3.0
fixes both: the reduced-motion rule wins, and the wave runs `waveRepeat` swells (one by
default) and comes to rest; a continuous wave is opt-in and the page must offer a pause.

**What this does not cover:** real devices, real GPUs, Safari on Apple hardware and screen
readers. WebKit stands in for Safari; SwiftShader stands in for a GPU.

## 5. Other verification

**The Fenholm example website, packaged** (`scripts/labs-package-site.mjs`):
- `npm install`, `next typegen && tsc --noEmit` and `next build` (Turbopack) all pass;
- 11 static pages;
- the ZIP holds 50 files (plus 9 directory entries), with no `.env*`, `node_modules`, `.next` or manifests.

**Cloudflare build** (`npm run cf:build`) passes, re-run after the refinement round
(14 Dec, 08:30 UTC). In local workerd:
- every Labs page returns 404, including the new ones (`/preview/labs`, `/explore`,
  `/releases`, a component page, the Composer), so the local-only gate holds in a
  production-like build;
- registry JSON, preview images and the kit and site ZIPs under `public/labs` (3 MB) are
  served as static assets with status 200.

**Unapproved assets are now excluded at build time** (14 Dec, after F-15D):
- `public/labs` moved to `labs-static/` at the repository root, outside `public/`. In the
  local preview the files are served by `/preview/labs/files/[...path]`, which repeats both
  Labs gates (route handlers do not run layouts), accepts only plain file names with a known
  type, and refuses anything outside `labs-static/`.
- Labs route files are named `page.labs.tsx`, `layout.labs.tsx`, `route.labs.ts`.
  `next.config.ts` registers the `.labs.*` extensions only in `next dev` or when
  `LABS_BUILD=on`, so a production build contains no Labs routes, client chunks or server
  code. Production builds type-check with `tsconfig.build.json`, which leaves out the dev
  server's route types.
- Checked against a production-equivalent build (`npm run cf:build`, local workerd): the
  words Halvarre, Fenwright (the kit's name then; renamed Fenholm on 15 Dec), Northfold, Lingonberry, "Ascervon Labs", "approval-gate",
  "caustic" and "labs-static" appear in **no** file under `.open-next/assets` or
  `.open-next/server-functions` (before the change they were in 11 to 14 public client
  chunks). Direct requests to every former `/labs/...` file, `/preview/labs/...` page and
  `/preview/labs/files/...` return 404, while `/`, `/services`, `/about` and `/work` return
  200.
- **Not covered by a build:** the GitHub repository `kindleops/InfluenciveMarketing` is
  public, so everything committed on this branch (source, docs, `labs-static/`) is readable
  there. Making the repository private, or moving Labs to a private repository, is the
  founder's call.

Doc 06 §7 has the timings; doc 16 has the infrastructure investigation.

**Self-tests:** `color.test.mjs` passes 19/19 and `easing.test.mjs` passes 13/13.

**Independent reviews:** creative, engineering and accessibility (see `reviews/README.md`).
