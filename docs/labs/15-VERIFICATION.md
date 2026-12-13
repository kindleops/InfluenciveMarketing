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

## 4. Results

See section 5, written from the final run.

## 5. Final run

(Filled in after the Founding Collection's final verification run.)
