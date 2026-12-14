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

## 4. Results: run of 2026-12-14 01:06 UTC

The run used the corrected harness: a hard reset to the baseline commit, and a check that the
app is clean before each run. The clean app is TypeScript **passed** and the production
build **passed**.

In the table:
- **Files** counts the new files written in a fresh app. Shared `lib/ascervon-*` files are
  counted only for the first item that adds them.
- **Browsers** gives each engine's result: clean, or the axe findings, console errors,
  overflow or running animations recorded for it.

| Item | Install | Idempotent | Files | Browsers (desktop, phone, reduced motion) |
|---|---|---|---|---|
| `agent-run-log` | ok | yes | 4 | chromium 158.0.8127.88: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) · firefox 142.0.1: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) · webkit 26.0: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) |
| `approval-gate` | ok | yes | 2 | chromium 158.0.8127.88: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) · firefox 142.0.1: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) · webkit 26.0: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) |
| `caustic-field` | ok | yes | 3 | chromium 158.0.8127.88: clean · firefox 142.0.1: clean · webkit 26.0: clean |
| `citation-answer` | ok | yes | 2 | chromium 158.0.8127.88: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) · firefox 142.0.1: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) · webkit 26.0: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) |
| `command-palette` | ok | yes | 2 | chromium 158.0.8127.88: clean · firefox 142.0.1: clean · webkit 26.0: clean |
| `mega-menu` | ok | yes | 2 | chromium 158.0.8127.88: clean · firefox 142.0.1: clean · webkit 26.0: clean |
| `optical-glass` | ok | yes | 3 | chromium 158.0.8127.88: clean · firefox 142.0.1: clean · webkit 26.0: clean |
| `trace-waterfall` | ok | yes | 2 | chromium 158.0.8127.88: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) · firefox 142.0.1: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) · webkit 26.0: desktop: axe heading-order (moderate); reduced: axe heading-order (moderate) |
| `width-axis-headline` | ok | yes | 2 | chromium 158.0.8127.88: clean · firefox 142.0.1: clean · webkit 26.0: clean |
| `wipe-comparator` | ok | yes | 2 | chromium 158.0.8127.88: clean · firefox 142.0.1: clean · webkit 26.0: clean |

**Heading order:** the moderate `heading-order` findings in this run came from the
verification examples. They put components at their default heading level (3) directly
under the page's `h1`. The examples now pass `headingLevel={2}`, which is the documented
use. The components were not at fault: each one takes `headingLevel`.

## 5. Other verification

**The Fenwright example website, packaged** (`scripts/labs-package-site.mjs`):
- `npm install`, `next typegen && tsc --noEmit` and `next build` (Turbopack) all pass;
- 11 static pages;
- the ZIP holds 58 files, with no `.env*`, `node_modules`, `.next` or manifests.

**Cloudflare build** (`npm run cf:build`) passes. In local workerd:
- `/preview/labs` returns 404, so the local-only gate holds in a production-like build;
- registry and preview files are served as static assets.

Doc 06 §7 has the timings; doc 16 has the infrastructure investigation.

**Self-tests:** `color.test.mjs` passes 19/19 and `easing.test.mjs` passes 13/13.

**Independent reviews:** creative, engineering and accessibility (see `reviews/README.md`).
