# Ascervon Labs Founding Collection: senior front-end engineering review

Reviewer: independent (did not write this code). No repository files were edited.
Tree reviewed: branch `claude/ascervon-labs` at ee194fb plus the uncommitted working tree on 14 Dec 2026.
Other builders were still editing during the review (CommandPalette, MegaMenu, LabsHeader, Halvarre, Fenwright).
Line numbers refer to the files as they stood when I read them.

## Mechanical checks (all run)

| Check | Result |
|---|---|
| `npx tsc --noEmit -p .` | pass (exit 0) |
| `npx eslint src/labs src/app/preview/labs scripts` | 0 errors, 1 warning (scripts/db.mjs:14, unused import, outside Labs) |
| `node src/labs/tools/oklch-palette/color.test.mjs` | 19/19 pass |
| `node src/labs/tools/easing-editor/easing.test.mjs` | 13/13 pass |
| `node scripts/labs-registry.mjs --check` | in sync (10 items, 17 catalogue entries) |
| Licence header on every shipped file (10 components + 2 lib) | present |
| Shipped imports (React, `./sibling` listed in item.json, `@/labs/lib/*` only) | clean |
| Shipped CSS: site tokens (`--l-*`), `:global`, or unset vars without fallback | none (every unfallbacked var is set inline by its component) |
| Banned copy in src/labs and src/app/preview/labs | none found; the only per-cent signs are `100%` in mega-menu.module.css:13/87/242 |

Size: esbuild (bundle, minify, ESM, react external, CSS emptied) then gzip -9. All 10 are inside their declared budget. Some declarations are generous.

| Item | Declared | Measured |
|---|---|---|
| agent-run-log | 8 | 3.55 (run-replay.ts is separate, about 1 more) |
| approval-gate | 4 | 2.93 |
| caustic-field | 3.5 | 3.46 (tight) |
| citation-answer | 4 | 2.71 |
| command-palette | 4 | 2.41 |
| mega-menu | 4 | 1.99 |
| optical-glass | 4 | 3.80 (tight) |
| trace-waterfall | 9 | 3.50 |
| width-axis-headline | 3 | 1.52 |
| wipe-comparator | 3 | 1.80 |

## Critical

None found.

## High

**H1. Approval gate: holding Enter or Space to confirm undoes the action straight away.** (verified)
`src/labs/ui/approval-gate/ApprovalGate.tsx:191, 296-307, 413`
- **What happens:** in hold mode the keyboard path is "hold Enter or Space for `holdMs`". When the hold timer fires, `confirm()` moves focus to the Undo button (line 191) while the key is still down.
- **Why:** the operating system's key auto-repeat then sends keydown events to Undo, which activate it. For Space, the keyup on Undo activates it.
- **Reproduced in Chromium on `/preview/labs/ui/approval-gate?mode=hold`:** arm, focus Confirm, hold Enter with auto-repeat. The final state is `undone` and focus is on the "Refund cancelled…" message. Space gives the same result. The control run without auto-repeat ends `pending`, as it should.
- **Impact:** the main keyboard path of the component cannot confirm. The person sees "Confirmed" and then "Undone" a moment later.
- **Fix:** do not move focus until keyup, or ignore activation of Undo until a fresh keydown is seen. For example, set `t.current.keyHeld = true` in the hold keydown handler, clear it on any keyup, and make `undo` return early while it is set. Also ignore `e.repeat` on Undo.

**H2. `labs-verify.mjs` never resets the clean app to its baseline, so the verification evidence can be a false pass.** (verified)
`scripts/labs-verify.mjs:56-57, 74, 91-97`
- **What happens:** `git checkout -q .` restores the working tree from the index, not from HEAD. The previous run ended with `git add -A`, so last run's installed components and lib files are staged. They survive both `checkout .` and `git clean`. I reproduced this in a scratch repository.
- **Evidence in the current report** (`docs/labs/verification/latest.json`, 00:06 run):
  - `files: []` for all 10 items, because nothing is "new";
  - `modified` counts climb 1, 2, 4, 5 … 10, because `git diff --name-only` is cumulative across items (line 74).
  - The `files` and `modified` fields are meant to feed the removal notes.
- **Impact:**
  - A file that an item no longer ships, or that a shipped file imports without listing it, is still in the clean app from an earlier run. `tsc`, `next build` and the browser checks then pass for something a real user's fresh install would break on.
  - doc 15's claim "Resets the clean app to its baseline commit" is false today.
- **Fix:**
  - Reset with `git reset -q --hard HEAD && git clean -fdq -e node_modules -e .next`.
  - Compute each item's `files` and `modified` against a per-item snapshot (`git add -A` after each item, then diff the index), or install each item into a freshly reset app.
  - Re-run before quoting any results in doc 15 §5.

## Medium

**M0. Hovering the resource index calls `history.replaceState` on every render, and WebKit can throw.** (calls verified; the WebKit throw reproduced in 1 of 2 runs)
`src/app/preview/labs/_site/ResourceIndex.tsx:37` with `src/app/preview/labs/_site/url-state.ts:53`
- **What happens:**
  - `useUrlState({ kind: fixedKind ?? "all", family: "all", q: "" })` passes a new object on each render. `defaults` is in the write effect's dependencies.
  - So every render, including the hover state change at line 44, rewrites the URL.
- **Measured:** 243 `replaceState` calls in Chromium from hovering 11 links 12 times on `/preview/labs/ui`.
- **In WebKit (Safari's engine):**
  - Run 1 logged `SecurityError: Attempt to use history.replaceState() more than 100 times per 10 seconds` as uncaught page errors, thrown from inside a React effect.
  - Run 2 counted only 11 calls and logged no errors (hover delivery differs run to run).
  - No error page was seen in either run.
- **In Firefox:** 33 to 38 calls, plus an unexplained `pageerror: Object`. I have not tied that to this cause.
- **Impact:** wasted router work on every hover and keystroke. Uncaught errors in Safari when the throttle trips.
- **Fix:**
  - In `useUrlState`, keep `defaults` in a ref, or memoise it, and depend on `state` only.
  - Skip the write when the serialised query string has not changed.
  - Debounce writes for text fields.
  - Hoist the literal in ResourceIndex (and the inline literals in the command-palette and mega-menu demos).


**M1. Approval gate silently drops a confirmed action on unmount or reset.**
`ApprovalGate.tsx:147, 151-159`
- **What happens:** the header says "Do the irreversible work in onExpire". On unmount during the undo window, `clearTimers` cancels the undo timer, so neither `onExpire` nor `onUndo` ever fires. A `resetKey` change during `pending` does the same.
- **Scenario:** a person confirms "Send refund" and navigates within the app within 8 s. The refund is never sent, and the host gets no callback telling it so.
- **Fix:**
  - On unmount during `pending`, either call `onExpire` (commit, as "undo send" does) or add an explicit `onAbandon`, and document which.
  - Make `resetKey` call `onStatusChange("idle")`; today it uses `setStatusRaw` and skips it (line 157).

**M2. The local-only gate fails open on any host it does not recognise, and `public/labs` bypasses it entirely.**
`src/app/preview/labs/layout.tsx:19-20`, `src/server/platform.ts:38-47`
- **How the gate works:** `hostedEnv()` returns null (meaning "local") unless one of these is present: `VERCEL_ENV`, `DEPLOY_ENV`, or the Workers user agent. It does not check that the process is actually local.
- **Covered today:** Vercel and Cloudflare Workers, including `cf:preview`, fail closed.
- **Not covered:**
  - **Other hosts:** a Docker, Render, Fly or Netlify Node deployment with `STAGE3_PREVIEW=on` (which `testOnly` permits outside production) would serve every Labs page.
  - **Static files:** the layout cannot gate `public/`. On any deployment of this branch, `/labs/r/*.json` (full component source), `/labs/kits/fenwright/fenwright-kit.zip` and the fonts are public. That contradicts the layout comment "Nothing here is reachable once deployed".
- **Fix:**
  - Fail closed. Require `process.env.NODE_ENV === "development"` (or an explicit `LABS_LOCAL=1`), check that the request `Host` is `localhost` or `127.0.0.1` via `headers()`, and keep the existing host check.
  - Keep generated Labs static files out of `public/` until launch, or exclude `/labs/` from the deploy's assets.

**M3. Optical-glass playground: the idle drift loop draws WebGL at 60 fps while the canvas is off screen.** (verified)
`src/app/preview/labs/playgrounds/optical-glass/Playground.tsx:99, 192-211`
- **Measured:** at 390×844, scrolled to the bottom with the canvas at -1816..-1208 px, there were 120 `drawArrays` calls in 2 s.
- **Cause:** the playground uses its own `glass-gl.ts` rather than `@/labs/lib/ascervon-gpu`, so it has no IntersectionObserver or visibility pause. This breaks brief rule 6.
- **Comparison:** the caustic-field page correctly drew 0 frames in the same test.
- **Fix:** gate `drifting` on an IntersectionObserver (and `document.hidden`), or build it on `createGpuSurface`.
- **Also:** `glass-gl.ts:186-191` never deletes its shaders, and leaks them when linking fails.

**M4. Mega-menu phone sheet: focus escapes behind the full-height sheet.** (verified)
`src/labs/ui/mega-menu/MegaMenu.tsx:97-113, 242`
- **What happens:** the sheet is `position: fixed` over the page and locks scrolling, but it is a plain `hidden` div.
- **Scenario:** at 390 px, open Menu and press Tab. Focus leaves the sheet and lands on an `INPUT` in the page content, which the sheet covers (WCAG 2.4.11, focus not obscured).
- **Fix:**
  - Render the sheet as a modal `<dialog>` with `showModal()`, as the command palette already does, or make the rest of the page `inert` while it is open.
  - Return focus to the Menu button when it closes.

**M5. Fenwright kit guidelines: hydration mismatch, and the "Back to the kit" link loses the settings.** (verified)
`src/app/preview/labs/kits/fenwright/guidelines/Guidelines.tsx:69`
- **What happens:** the link renders `href` with `typeof window !== "undefined" ? window.location.search : ""`.
- **Reproduced:** loading `?accent=b5532c` logs React's "attributes … didn't match … won't be patched up" error. The DOM href stays `/preview/labs/kits/fenwright`, so open-in-new-tab and copy-link drop the customisation.
- **Fix:** read the query in an effect, or use `useSearchParams()`, then build the href from state.

**M6. Import rules are claimed but not enforced.**
doc 05 §2, `eslint.config.mjs`, `scripts/labs-registry.mjs:39-48`
- **Lint:** doc 05 says a `no-restricted-imports` lint rule enforces the import boundary. `eslint.config.mjs` has no Labs rule.
- **Registry build:** `FORBIDDEN` catches `@/` (other than lib), `../` and "stage3", but not:
  - bare npm imports (`from "motion/react"` passes, against brief rule 2);
  - `./sibling` imports missing from `item.json` `files`.
- **Licence check:** it accepts "MIT licence" anywhere in the file, not as the leading comment.
- **Combined with H2:** a missing file would not be caught by the clean-app run either.
- **Fix:**
  - Add the ESLint rule for `src/labs/{ui,lib,sites}`.
  - In `shippedSource`, reject any specifier that is not `react`, `react-dom`, `@/labs/lib/*`, or a `./` path listed in `files`.

**M7. `labs-package-site.mjs`: a destructive output path and a safety check that silently passes on macOS.**
`scripts/labs-package-site.mjs:28, 54-58`
- **Output path:** `rmSync(outDir, { recursive: true, force: true })` runs on an unchecked argument. `node scripts/labs-package-site.mjs fenwright .` deletes the repository working tree.
- **Leftover-reference check:** it runs `grep -rlP`, and the `catch` treats every failure as "no match". macOS's BSD grep has no `-P`, so it exits 2 and the check is skipped silently.
- **Fix:**
  - Refuse an `outDir` that is the repository root, an ancestor of it, or inside it, unless it is a dedicated output folder. Refuse a non-empty `outDir` without `--force`.
  - Only treat `e.status === 1` as clean, or do the scan in JavaScript.

## Low

| # | Where | Problem and scenario | Fix |
|---|---|---|---|
| L1 | `src/labs/tools/oklch-palette/palette.ts:111` (verified) | `role in ROLES` accepts prototype keys. `?seeds=Brand~constructor~0.6~0.12~250` is accepted; React logs "Functions are not valid as a React child", and the bad role is written back into the share link. | `Object.hasOwn(ROLES, role)` |
| L2 | `url-state.ts:52` (verified) | `replaceState(null, "", "?qs")` drops the fragment. `…?mode=click&undo=20#x` becomes `…?mode=click&undo=20`, so deep links to anchors lose their target. | Append `location.hash`. |
| L3 | `controls.tsx:20-60` (optical-glass demo) and `kits/halvarre/useKitConfig.ts` | Both re-implement the URL parser to work around a Strict Mode write-back bug in `useUrlState`. I could not reproduce that bug: the approval-gate demo keeps `?mode=click&undo=20` under Strict Mode. This is duplicated logic and can diverge. | Fix the root cause once in `useUrlState` (see M0), then remove both workarounds. |
| L4 | `CommandPalette.tsx:164` | Enter runs a command during IME composition, so CJK input picks a command mid-word. | `if (e.nativeEvent.isComposing) return;` |
| L5 | `CommandPalette.tsx:56-64, 92` | Match indices are UTF-16 code units after `toLowerCase()`, but `Marked` indexes code points (`Array.from`). Emoji, or characters whose lower-case form is longer (İ), mis-highlight. | Score and mark over the same `Array.from` array. |
| L6 | `CommandPalette.tsx` `useCommandPaletteShortcut` (new `when = () => true`) | The default creates a new function on each render. `[setOpen, when]` then re-subscribes the window listener on every render of the command-palette demo. | Hoist the default to module scope, or keep `when` in a ref. |
| L7 | `LabsHeader.tsx:82-86` | `linkAs` is an inline component, so its identity changes on every LabsHeader render. Each palette open or close unmounts and remounts every mega-menu link, and focus on a link is lost. | Define it at module scope. |
| L8 | `MegaMenu.tsx:73-78` | `focus()` is called inside a `setOpen` updater. Updaters must be pure; Strict Mode runs them twice. | Read the current value, focus, then `setOpen(null)`. |
| L9 | `MegaMenu.tsx` utilities | `utilities` is rendered twice (bar and sheet). Ids or stateful controls inside it are duplicated. | Render once, positioned by a container query, or document the constraint. |
| L10 | `WidthAxisHeadline.tsx:117-125` (home hero uses pointer mode) | `getBoundingClientRect()` and then `setProperty("--p")` per glyph, interleaved. Each write changes font-variation-settings on an inline glyph, so the next read forces a layout: N synchronous layouts per frame. | Read all rectangles first, then write. |
| L11 | `OpticalGlass.tsx:174-179` | Every instance adds a window `pointermove` listener that calls `getBoundingClientRect()` on every event, not once per frame. | Store the pointer and measure inside the rAF step. |
| L12 | `glass-optics.ts:58-121` | The displacement map visits all w×h pixels (only the bezel ring is needed) and runs a synchronous `toDataURL` PNG encode on resize. Expect a long task on a full-width panel; not measured. | Iterate the ring only; consider `toBlob` plus an object URL. |
| L13 | `ascervon-gpu.ts:82-95, 198-210` | On compile or link failure the shaders already created are not deleted. `dispose` does not release the context, so contexts pile up across SPA navigations until GC. Chrome caps them at about 16. | Delete `vs`/`fs` in the catch. For release, `loseContext()` only when the canvas is leaving the DOM (a Strict Mode remount reuses the same canvas). |
| L14 | `CausticField.tsx:150` | `useRef(waves(seed, scale))` recomputes the wave table on every render (the argument is evaluated each time). The `uniforms()` callback also allocates about 15 arrays per frame at 30 fps. | `useRef(null)` with lazy initialisation; reuse typed arrays. |
| L15 | `AgentRunLog.tsx:131` | `JSON.stringify` returns `undefined` for a function or symbol and throws on BigInt or cycles, so `args`/`result` (typed `unknown`) can crash the render. | Guard, and fall back to `String(value)`. |
| L16 | `CitationAnswer.tsx:189-197`, `ApprovalGate.tsx:124` | Hover and announce `setTimeout`s are not cleared on unmount. They are harmless in React 19 but leak closures. | Clear them in a cleanup. |
| L17 | `WipeComparator.tsx:116-127` | On touch, `pointerdown` on the frame commits a new position before the browser decides it is a vertical scroll. On phones every scroll that starts on the image moves the divider. | For touch, commit on the first horizontal `pointermove`, not on down. |
| L18 | `src/labs/sites/fenwright/components/ContactForm.tsx:53, 74` | Fields have `name` and the form has no `action`. Without JavaScript, or before hydration, submitting sends name, email and brief as a GET query string. That contradicts "Nothing you typed has left this page". | Drop the `name` attributes and read values via refs, or disable submit until hydrated. |
| L19 | `labs-verify.mjs:108, 144, 163` | With `--skip-build`, the summary records build "failed" and the runtime checks never run. With `--only`, a partial run overwrites the global `tsc`/`build` status. | Record "skipped"; merge the statuses. |
| L20 | `labs-registry.mjs:28`, `labs-package-site.mjs:22`, `labs-verify.mjs:31` | `new URL("..", import.meta.url).pathname` breaks when the path contains spaces (`%20`). | `fileURLToPath`. |
| L21 | Duplication | Two identical ZIP writers (`kits/fenwright/zip.ts`, `kits/halvarre/zip.ts`) and four Blob-download helpers (`bench-client.tsx:132`, `kits/fenwright/export.ts:55`, `kits/halvarre/KitBook.tsx:69`, `Playground.tsx:282`). | One `_site` helper (the kits may need their own copies if they ship standalone). |
| L22 | `HomeHero.tsx:12` | The search button opens the palette by dispatching a synthetic Ctrl+K on `window`. It is coupled to the shortcut's toggle semantics and the page-ownership check. | Lift `open` state, or expose an `openPalette` event. |
| L23 | `mega-menu.module.css:13, 87, 242` | `100%` in shipped CSS, which is shown on the page; the brief asks to avoid the per-cent sign where an alternative exists. | `inline-size: auto` / `inset-inline: 0`, `top: calc(…)`, etc. |

## Checked and sound

- **Shipped component SSR safety:** every `window`, `document` and `matchMedia` access is in an effect or event handler.
- **Reduced motion:** `usePrefersReducedMotion` uses the server snapshot "reduced", so there is no hydration mismatch.
- **WebGL pausing:** `ascervon-gpu` pauses off screen and in hidden tabs, and draws a single frame under reduced motion. Confirmed on the caustic-field page: 0 draws while off screen.
- **Agent run log:** the announcement logic (`told` map, pause/resume summary) is correct under Strict Mode.
- **RunReplay:** deterministic, with timers cleared on stop.
- **Trace waterfall:** the tree-grid keyboard model is correct. Parent cycles and missing parents do not loop (they are dropped, not shown).
- **Citation answer:** progressive enhancement (links first, then disclosure buttons) hydrates cleanly.
- **Untrusted URL state:**
  - `useUrlState` type-checks values and caps strings at 200 characters.
  - Every `accept` clamps or allow-lists, except ResourceIndex, where an unknown `family` simply filters to nothing.
  - Crafted values (`mode=<script>`, `undo=1e309`, `hold=-5`) fall back to the defaults.
  - Halvarre's `dangerouslySetInnerHTML` SVG only ever receives hex values validated by `normHex` and clamped numbers.
  - share-ready-head escapes attribute and text output, and `<`-escapes JSON-LD.
- **No server code, no network:** there are no Labs server actions or route handlers; `fetch` is same-origin only (kit fonts).
- **CSP:** the static policy is compatible: `data:` feImage, same-origin FontFace, `blob:` downloads, inline `<style>` allowed.
- **Registry layout:** import rewriting to `@/registry/ascervon/lib/*`, transitive lib bundling, and the `--check` staleness gate all work.
- **Next 16:** `params` is awaited as a Promise; `connection()` keeps the gate dynamic.

## Verification artefacts

The Playwright scripts are in `/tmp/claude-0/s/331450893377/scratchpad/rev-eng/`:
- `gate.cjs`, `gate2.cjs`, `gate3.cjs`: H1
- `rs.cjs`, `rs2.cjs`: M0
- `drift2.cjs`, `drift3.cjs`: M3
- `mega.cjs`: M4
- `hyd.cjs`: M5
- `oklch.cjs`: L1
- `url.cjs`: L2
- `gitt/`: the H2 reproduction
