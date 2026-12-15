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

## 6. Run of 15 Dec 2026 (F-17D)

Directive: "execute all available additional compatibility testing". Run in a Claude cloud container
(4 shared CPUs, no GPU) against the local preview (`next dev`, Next 16.4.6, React 19.3.0) at
`246df77` (after the Light room tuning), with the fixes listed in 6.7 applied as they were made.
Real devices are covered by the founder checklist, doc 35.

### 6.1 Registry verification (`labs-verify`): blocked, not run

The clean app could not be created as section 1 describes. `shadcn init` (4.24.1) fetches its
preset from ui.shadcn.com, and `shadcn add` fetches `ui.shadcn.com/r/colors/neutral.json` even for a
local item file; this container's network policy refuses ui.shadcn.com. A baseline was prepared with
create-next-app 16.5.1 (React 19.3.1, Tailwind 4.3.3) and shadcn's manual installation (the 14 Dec
`components.json`, `cn()` helper and init packages), but the first `add` failed on the same host, so
no install, compile or browser step ran and `latest.json` was not regenerated. The 14 Dec results
(section 4) stand. To re-run: allow ui.shadcn.com for the session (one host), recreate the app with
`shadcn init` as in section 1, then run `labs-verify`. No registry item changed in this run.

### 6.2 Engines and what stood in for what

| Engine | Version | How | Stands in for |
|---|---|---|---|
| Chromium | 158.0.8127.88 | Playwright 1.56.1, device emulation, SwiftShader WebGL | Chrome, Edge, Android Chrome (layout only) |
| WebKitGTK | 2.52.6 (MiniBrowser) | WebKitWebDriver (W3C WebDriver) under Xvfb, Mesa llvmpipe WebGL; Ubuntu package | Safari's engine family. Not Safari, not iOS. |
| Firefox | none | Playwright's Firefox and WebKit downloads are refused by the network policy (cdn.playwright.dev, playwright.download.prss.microsoft.com); Ubuntu's `firefox` package is a snap stub | **Not tested.** Doc 35 row 14. |

WebKitGTK limits: no device emulation (no touch, no mobile viewport rules); the phone width runs in a
toolbar-less window opened with `window.open` (Labs pages refuse framing); console errors are caught
from load onwards by the Next.js error badge and by a hook installed after load; no reduced-motion,
colour-scheme or forced-colours emulation through WebDriver.

### 6.3 Routes and profiles

**Routes (55 URLs):** home; UI index and the 10 components in both modes (`?mode=experience` and
`?mode=developer`); kits index, Fenholm and Halvarre kits and both printable guidelines; sites index
and the 9 Fenholm site pages; tools index and the 3 tools; playgrounds index, optical-glass
playground and Composer; Explore (gallery, `view=index`, `view=index&q=glass` for search); collections
index, the 5 collections and favourites; releases. Plus the 5 Fenwright redirects (6.6).

**Subset (14 URLs)** for the other profiles: home; caustic field, approval gate, mega-menu and
width-axis headline in both modes (one of each kind: WebGL, intelligence, navigation, type); Fenholm
kit; Fenholm site home; OKLCH palette; Composer; Explore.

**Checks on every page:** HTTP status; console errors and page errors; the Next.js dev error badge;
horizontal overflow (`scrollWidth > clientWidth + 1`); axe-core 4.11 (WCAG 2 A and AA, 2.1 AA,
2.2 AA), serious and critical counted; running infinite animations. Desktop profiles add the
keyboard check (first Tab reaches the skip link, Enter then Tab lands in `main`, focus visible).
Component pages and the home page add the smoke test: up to six controls in the active mode
activated (clicked, or tapped on touch profiles), Escape after each, a slider nudged, then errors
and page health re-checked. Touch profiles add tap-target measurement (6.5).

### 6.4 Results

Counts are pages with the problem. "Infinite animations" are expected outside reduced motion (each
has a pause control); under reduced motion the count must be 0.

| Profile | Engine | Pages | 200 | Errors | Overflow | axe serious/critical | Keyboard to main | Smoke pages, new errors |
|---|---|---|---|---|---|---|---|---|
| Desktop 1440, all routes | Chromium | 55 | 55 | 0 | 0 | 0 | 54 of 55 (a) | 20, 0 |
| iPhone 15 Pro, all routes | Chromium | 55 | 55 | 0 | 1 (b) | 0 | n/a | 20, 0 |
| iPad Pro 11 portrait, all routes | Chromium | 55 | 55 | 0 | 0 | 0 | n/a | 21, 0 |
| Desktop 1280, subset | Chromium | 14 | 14 | 0 | 0 | 0 | 14 of 14 | 8, 0 |
| Desktop 1920, subset | Chromium | 14 | 14 | 0 | 0 | 0 | 14 of 14 | 8, 0 |
| iPhone SE, subset | Chromium | 14 | 14 | 0 | 0 | 1 (c) | n/a | 8, 0 |
| Pixel 7, subset | Chromium | 14 | 14 | 0 | 0 | 0 | n/a | 9, 0 |
| Galaxy S9+, subset | Chromium | 14 | 14 | 0 | 0 | 0 | n/a | 9, 0 |
| iPad Pro 11 landscape, subset | Chromium | 14 | 14 | 0 | 0 | 0 | n/a | 9, 0 |
| Desktop 1440, all routes | WebKitGTK | 55 | n/a | 0 | 0 | 0 | 54 of 55 (a) | 21, 0 |
| Phone 390, all routes | WebKitGTK | 55 | n/a | 0 | 0 | 0 | n/a | 21, 0 |
| Tablet 834, all routes | WebKitGTK | 55 | n/a | 0 | 0 | 0 | 54 of 55 (a, d) | 21, 0 |
| Desktop 1280, subset | WebKitGTK | 14 | n/a | 0 | 0 | 0 | 14 of 14 | 9, 0 |

(a) Halvarre printable guidelines: its `main` holds no focusable content (two toolbar controls only),
so there is nothing to Tab to; not a defect. (b) Fenholm printable guidelines on the iPhone 15 Pro:
fixed (6.7, F1). (c) OKLCH palette chips at 320 px: fixed (6.7, F2). (d) Focus visibility could not
be measured in this run (the window had no system focus); the same pages pass at 1440 and 1280.

Chromium profiles use Playwright's device descriptors (iPhone 15 Pro 393 by 659 at density 3,
iPhone SE 320 by 568, Pixel 7 412 by 839, Galaxy S9+ 320 by 658, iPad Pro 11 834 by 1194), with
`isMobile` and `hasTouch`. Firefox was not available, so the note about Firefox not supporting
`isMobile` does not apply to this run.

**Emulations (Chromium, desktop 1440 unless stated):**

| Emulation | Pages | Result |
|---|---|---|
| `prefers-reduced-motion: reduce` | 14 | 0 errors, 0 overflow, 0 axe; **0 infinite animations running** |
| Dark colour scheme | 14 | 0 errors, 0 overflow, 0 axe |
| Light colour scheme | 14 | 0 errors, 0 overflow, 0 axe |
| Forced colours (`forced-colors: active`) | 14 + 8 | Before F3: the labels of selected tabs, segments and presets were blank on every component page and on kit and tool pages. After F3: readable in light and dark (screenshots). Keyboard 14 of 14. axe colour-contrast reports 9 to 671 nodes per page here, all false: axe reads the authored colours, not the forced ones (computed colour LinkText against axe's #eceae6). |
| Zoom: 1280 layout at double size (640 by 400 viewport, density 1) | 55 | 0 errors, 0 overflow; keyboard 54 of 55 (a) |
| Reflow at 320 by 640 | 55 | Before F4: 1 overflow (Halvarre guidelines). After: **0 of 55** |
| WebGL off (`--disable-webgl --disable-webgl2 --disable-3d-apis`; confirmed both contexts return null) | 14 + home on iPhone 15 Pro | 0 errors. Home keeps its poster; caustic field keeps its gradient; the optical-glass playground says WebGL is unavailable and shows the CSS tiers; Composer and the tools directory render. |

### 6.5 Touch targets (WCAG 2.2 SC 2.5.8, 24 by 24 CSS px)

Measured on the touch profiles: every visible link, button, form control and ARIA widget, the
outermost of nested targets, with a form control's label counted in its target, and the inline and
spacing exceptions applied. Re-run after F2.

| Profile | Pages | Pages with a failure | Failures |
|---|---|---|---|
| iPhone 15 Pro | 55 | 2 | 4 |
| iPad Pro 11 portrait | 55 | 2 | 4 |
| iPhone SE | 14 | 3 | 3 |
| Pixel 7 | 14 | 1 | 1 |
| Galaxy S9+ | 14 | 3 | 3 |
| iPad Pro 11 landscape | 14 | 3 | 3 |

The failures, by element:

| Element | Size (CSS px) | Where | Owner | Status |
|---|---|---|---|---|
| Mega-menu "All of Platform" overview link | 85 by 15, 91 by 18 | mega-menu, both modes, phones and tablets | shipped component `mega-menu` | Open: needs a versioned component change |
| "2.19 KB of JavaScript" fact link | 151 by 17 | mega-menu Developer facts, iPhone 15 Pro, Pixel 7 | site, `ComponentPage.tsx` | Open, low |
| Labelled checkbox rows in Developer stages | full width by 22 | command palette, mega-menu, caustic field, iPad | site demos | Open, low: 2 px short; a 24 px minimum height on the labels fixes it |
| "Shape a curve in the easing editor" link | 299 by 20 | width-axis Developer, iPad landscape | site demo | Open, low |
| Composer preview call to action | 57 by 13, 69 by 15 | Composer at 320 px | Composer | Open, low: 44 px tall by its own CSS; small only because the preview is scaled down |
| Easing editor handles | 6 by 6 (focusable circle) | easing editor | site tool | Not a failure: each has a 44 px pointer hit circle and four number fields as the equivalent |
| OKLCH palette chips | 18 by 26 | OKLCH palette at 320 px (55 chips) | site tool | **Fixed** (F2): 24.4 by 26 |

### 6.6 Fenwright to Fenholm redirects

All five answer 307 and land on the Fenholm path in Chromium with 0 errors; the site's `fw-` query
keys become `fh-` (`/sites/fenwright/projects/four-yards?fw-x=1` lands on
`/sites/fenholm/projects/four-yards?fh-x=1`), and other query strings are kept
(`/kits/fenwright?p=1&i=2`). 307 is temporary; if the name is final for search engines, 308
(`permanentRedirect`) would be the usual choice once the professional name search closes.

### 6.7 Failures found and fixed in this run (each re-checked, each its own commit)

| Id | Failure | Fix | Re-check |
|---|---|---|---|
| F1 | Fenholm printable guidelines stuck out on phones (393 px phone: 419 px page, sheet's left edge at -26 px and out of reach). The fit read `innerWidth`, which grows with overflowing content on mobile. | Fit reads `documentElement.clientWidth` | No overflow at 393, 320 and iPad; sheet 16 px from the edge |
| F2 | OKLCH palette chips 18 by 26 at 320 px (axe target-size, 55 nodes) | Below 380 px the scale name sits above its chips | Chips 24.4 by 26; no target failures there |
| F3 | Forced colours: selected controls' labels blank (HighlightText drawn over the browser's Canvas text backplate) on 18 rules across the component stages, the mode switch, kits, films and tools | `forced-color-adjust: none` on those rules, system colours kept | Screenshots, light and dark |
| F4 | Halvarre printable guidelines overflowed at 320 px (365 px page) | Zoom 0.36 at 400 px and below | 0 of 55 overflow at 320; no overflow on iPhone SE and iPhone 15 Pro |

### 6.8 Homepage re-run after the Light room tuning (`246df77`)

| Check | Profiles | Result |
|---|---|---|
| Console, page errors, dev badge | 22 runs. Chromium: desktop 1280, 1440, 1920, zoom, 320 reflow, iPhone 15 Pro, iPhone SE, Pixel 7, Galaxy S9+, iPad Pro 11 both orientations, plus dark, light, reduced (desktop and phone), forced, no WebGL (desktop and phone); WebKitGTK: desktop 1440, 1280, tablet 834, phone 390 | 0 on all 22 |
| Overflow | all 22 | 0 |
| axe serious and critical | all 22 | 0 (forced colours: the axe misreading above only) |
| Keyboard | desktop profiles, zoom, 320, forced, no WebGL | skip link then `main` in every run; focus visible (WebKitGTK tablet not measurable, (d)) |
| Smoke (Morning, Noon, Dusk, Pause drift) | 17 runs (the sun slider is a custom slider and was not moved) | 0 new errors |
| Tap targets | 6 touch profiles and no-WebGL phone | 0 failures |
| Reduced motion | desktop and iPhone 15 Pro | 0 running animations |
| Forced colours | desktop | Text readable. The sun slider shows only a faint track with no visible thumb, and the selected preset differs from the others only by its fill (finding below) |
| No WebGL | desktop and iPhone 15 Pro | the poster stays, 0 errors; the presets, slider and Pause are not shown (nothing to steer) |

**Emulated timings** (Chromium, Pixel 7 profile, cold cache, dev server, so bundles are unminified
and timings overstate production; "Slow 3G" is the DevTools preset: 2,000 ms round trip, 400 kbit/s
each way; the CPU was slowed four times). INP-like is the longest event duration of one tap after
load; TBT-like is the sum of long-task time over 50 ms.

| Page | Network and CPU | TTFB | FCP | LCP (element) | Load | TBT-like | INP-like (tap) | Transferred |
|---|---|---|---|---|---|---|---|---|
| Home | unthrottled | 140 ms | 292 ms | 292 ms (poster) | 555 ms | 7,121 ms | 96 ms (Morning) | 1.65 MB |
| Home | Slow 3G, CPU slowed four times | 2,002 ms | 5,024 ms | 5,208 ms (poster) | 43.1 s | 7,484 ms | 120 ms | 1.70 MB |
| Caustic field, Experience | unthrottled | 140 ms | 280 ms | 360 ms (headline) | 511 ms | 185 ms | 440 ms (Pool hall) | 1.69 MB |
| Caustic field, Experience | Slow 3G, CPU slowed four times | 2,002 ms | 5,076 ms | 10,704 ms (headline) | 43.2 s | 474 ms | 336 ms | 1.69 MB |
| Composer | unthrottled | 140 ms | 264 ms | 264 ms (lede) | 542 ms | 55 ms | not measured (e) | 1.54 MB |
| Composer | Slow 3G, CPU slowed four times | 2,002 ms | 5,060 ms | 5,060 ms (lede) | 40.4 s | 1,140 ms | not measured (e) | 1.54 MB |

(e) The first visible button in Composer's `main` did not accept a tap within 30 s in the Pixel 7
profile; not investigated further (it may be covered at that width).

**Homepage finding (for the Light room owner):** under software WebGL (SwiftShader) the main thread
is blocked twice after the poster shows: 1.4 s inside the shader compile status check
(`getShaderParameter`) and a 7.1 s task about 1.5 s later, as the first frames draw. With WebGL off
there is no such task. A real GPU compiles far faster, but devices that fall back to software
rendering (blocklisted GPUs, virtual machines, remote desktops) would freeze the page for seconds.
`KHR_parallel_shader_compile` was not offered under SwiftShader; detecting a software renderer
(`WEBGL_debug_renderer_info`) and keeping the poster there would avoid the freeze. Under software
rendering, screenshots 2 s after load also show stair-stepped edges on the column bases, which may
be frames drawn at the governor's reduced scale; doc 35 row 8 asks for a real-GPU look. In forced
colours the sun slider's thumb is not visible and the chosen preset is marked by fill alone; a
system-colour thumb and a border or check on the chosen preset would fix both.

### 6.9 Other findings (not fixed here)

| Severity | Finding | Where |
|---|---|---|
| Moderate | The command-palette Experience opens with its palette open and moves focus into its search field on load, so keyboard and screen-reader users start mid-page, past the title and site navigation (Shift+Tab or Escape returns) | `ui/command-palette` Experience |
| Moderate | Shipped `citation-answer`: an open mark uses HighlightText on Highlight without `forced-color-adjust: none`, the same defect as F3 | `src/labs/ui/citation-answer`, needs a version bump and a registry run |
| Moderate | Halvarre kit film under forced colours: labels drawn in black on the film's dark green artwork | `kits/halvarre` film |
| Low | Easing editor handle labels look double-struck in forced colours | `tools/easing-editor` |
| Low | The OKLCH palette's "Runs in this browser" note wraps one word per line beside the copy button at 320 px | tool bench header |
| Low | Tap targets in 6.5 marked open | as listed |

### 6.10 What was emulated rather than real, and known gaps

- **Emulated:** phones and tablets (Chromium device emulation: viewport, density, touch events,
  mobile viewport rules; not iOS or Android); GPU (SwiftShader in Chromium, llvmpipe in
  WebKitGTK); network and CPU (DevTools throttling); zoom (a smaller viewport at density 1, not
  browser zoom); forced colours (Chromium emulation, not a Windows contrast theme).
- **Not covered:** Safari itself (WebKitGTK is the same engine family, not Safari); Firefox (not
  installable here); real GPUs and frame rates; screen readers; real touch gestures and on-screen
  keyboards; the registry install in a clean app (6.1); production bundles (timings are from the
  dev server).
- Doc 35 lists what the founder can run on real hardware.
