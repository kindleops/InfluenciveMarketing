# Ascervon Labs: third technical review (engineering, accessibility, Composer beta)

Reviewer: independent senior front-end engineer and accessibility specialist. I built none of
this and changed no repository file other than this report. Reviewed on 14 Dec 2026 against
the shared dev server on http://localhost:3000, with builds in copies under
`/tmp/claude-0/s/331450893377/scratchpad/review3-tech/`.

The tree moved during the review. I started from commit 1a4a6c6 plus the working tree; commits
df89fc1, a7862c7, 745a417, 12637aa and a5fbd97 landed while I worked, plus uncommitted edits to
the home installation and the discovery pages. Line numbers are from the files as I last read
them. Every finding below was reproduced, and the Composer findings were re-checked against
the current tree after the Launch preset changed from Overlap to Centre.

Scripts: `.../review3-tech/scripts/`. Captures: `.../review3-tech/shots/`. Downloaded exports:
`.../review3-tech/exports/`. The fresh app with the exports: `.../review3-tech/clean/`.

## Summary

| Severity | Count |
|---|---|
| Critical | 0 |
| High | 0 |
| Medium | 4 |
| Low | 18 |

**Composer verdict: ready for an experimental beta in the Founding Collection, on two
conditions.** Fix M1 (headlines cut off with a misleading warning) and M2 (status messages
lost while a dialog is open) before it is listed. Neither touches security, data or the
build. Details are in "Composer verdict" below.

**Asset gate: sound.** No traversal or encoding trick read anything outside `labs-static/`.

## Mechanical checks

| Check | Result |
|---|---|
| `LABS_BUILD=on next typegen` then `tsc --noEmit` (copy of the repo) | pass |
| `eslint src/labs src/app/preview/labs` (copy) | pass, no output |
| `node scripts/labs-registry.mjs --check` | in sync: 10 items, 18 catalogue entries |
| axe-core (WCAG 2.0 A and AA, 2.1 AA, 2.2 AA) on 19 pages: home, explore, collections, favourites, UI index, releases, Composer, all ten component pages, two Developer-mode pages | 0 violations in Chromium, Firefox and WebKit at 1440; 0 in Chromium at 390 |
| Console on the same pages, three engines | no errors, no hydration warnings. Firefox headless cannot create WebGL contexts here, so it logs only that. |
| Horizontal overflow, same pages | none at 1440 or 390 |
| Reduced motion, 7 pages including Composer "All three" | 0 rAF calls in 3 s, 0 running animations, top and bottom of each page |

## Part A: engineering and accessibility

### Medium

**M4. Width-axis headline 0.3.0: pointer mode lights the wrong letters after the layout moves.**
`src/labs/ui/width-axis-headline/WidthAxisHeadline.tsx:152-166, 191-195`
- **What happens:** letter positions are measured once and re-measured only after the
  headline itself resizes, the page scrolls or a font loads. Anything else that moves the
  headline leaves stale positions:
  - an ancestor's transform or zoom;
  - content above it changing height (a late image, a banner, an accordion).
- **Reproduce:** in the Composer, pick Night desk (pointer motion). Point at the centre of
  letter 4: letter 4 is lit, as expected. Resize the window from 1440 to 1100 wide, which
  rescales the canvas but not the headline's own box, and point at letter 4 again. Letter 2
  is lit instead (`scripts/ptr.cjs`).
- **Impact:** on a real page, a layout shift above a pointer headline makes the swell trail
  the pointer by a fixed offset until the visitor scrolls.
- **Fix:** re-measure when the pointer first enters the reach box (the `lit` false-to-true
  edge). That is one read per entry, so the "never forces layout while moving" property
  holds. Alternatively observe `document.body` with the existing ResizeObserver.

### Low (Part A)

| # | Where | Problem and reproduction | Fix |
|---|---|---|---|
| L1 | `_site/stage/Modes.tsx:55-59, 158-160` with `_site/stage/fullscreen.ts:95` | Experience-mode Full screen announces "Full-screen view of … Press Escape or the full-screen button to return to the page." into a status region that `inertOutside` has just made inert, so assistive technology never hears it. Reproduced on /ui/optical-glass: the region holding that text is inside `[inert]` (`scripts/fslive.cjs`). Developer mode is fine, because its region is inside the stage. | Put the live region inside the full-screen frame, or announce from a region that is not a sibling of the frame. |
| L2 | `_site/stage/use-mode.ts:39-45`, `ui/approval-gate/Demo.tsx:19` | The page mode and the approval-gate demo share the URL key `mode`. Open `/ui/approval-gate?mode=click&undo=20`, switch to Experience and back to Developer. `undo=20` survives, but the demo comes back on "Hold or press twice": the "One press" choice is lost (`scripts/modekey.cjs`). | Rename one key, for example the demo's to `confirm`. |
| L3 | `_site/ComponentPage.tsx:460-468` | Client navigation from /releases to /ui/agent-run-log logs React's "Each child in a list should have a unique key prop. Check the render method of ComponentModes. It was passed a child from ComponentPage." (`scripts/key2.cjs`). It is a dev-only warning; I did not isolate which child. | Find the keyless array element passed into ComponentModes from this route. |
| L4 | `src/labs/lib/ascervon-gpu.ts:198-210`, `_site/home/light-room.ts:428` | `dispose` never releases the WebGL context (carried over from the first review, L13). Scrolling /explore 24 times past the caustic plate created 25 contexts and lost 0. Four rounds of client navigation between home, caustic field, optical glass, explore and Composer created 9 and lost 0. Chromium logged no "too many contexts" warning, so the garbage collector kept up here. But the gallery comment "holds no GPU context when scrolled away" is not literally true. | Call `WEBGL_lose_context.loseContext()` in `dispose` when the canvas is leaving the document (not on a Strict Mode remount). |
| L5 | `_site/home/LightRoom.tsx:61-66, 73-89, 181-199` | The sun slider's value and dot follow only the keyboard and the presets. Steering with the pointer to the far right leaves `aria-valuenow=-3`, "straight ahead". The next ArrowRight then jumps to 31 (`scripts/sun.cjs`). | Call `sync()`, throttled, after pointer steering and drift, or describe the slider as the keyboard position only. |
| L6 | `files/[...path]/route.labs.ts:135`, `layout.labs.tsx:24` | "Local only" means a development server, not the loopback interface. `next dev` listens on every interface, and `http://192.0.2.2:3000/preview/labs/files/r/registry.json` returned 200 from the network address. Anyone on the same network as a developer can read the unreleased pages and files. This is low only because the GitHub repository is public (doc 15 §5). | Run the dev server with `-H 127.0.0.1`, or refuse requests whose Host is not localhost, 127.0.0.1 or ::1. |
| L7 | `src/labs/ui/command-palette/CommandPalette.tsx:301, 369, 419` | Still open from earlier reviews: Enter runs a command during IME composition, and the "Nothing matches" message sits inside `role=listbox`. | `if (e.nativeEvent.isComposing) return;` and move the empty message out of the listbox. |
| L8 | `log2.txt`, `log3.txt`, `log4.txt` at the repository root (commit df89fc1) | Three stray logs were committed. Each holds a Node "Cannot find module …/cap.js" stack trace. | Remove them, and add `log*.txt` to `.gitignore`. |

### Asset gate (next.config.ts, route.labs.ts, static-path.ts): sound

I sent 25 requests to `http://localhost:3000/preview/labs/files/…`.
- **Traversal:**
  - literal `../`, and its URL-encoded forms (dot, slash and backslash encoded alone or together);
  - double encoding;
  - overlong UTF-8 dots;
  - an encoded NUL before an allowed extension;
  - a semicolon suffix.
- **Hidden and odd names:** dot-files, upper-case extensions, an empty path, a bare directory.

All of them returned 404 (or 400 for the overlong form), with an empty body from the handler.

Only exact files under `labs-static/` with an allowed extension are served. Responses carry
`no-store`, `nosniff` and `noindex`. The handler repeats both gates. The segment allowlist
`^[A-Za-z0-9._-]+$` with a leading-dot ban makes traversal impossible after Next has decoded
the parameters.

`r/./registry.json` returns the registry, because the URL is normalised before routing; it is
the same file, so this is harmless. No `page.*`, `layout.*` or `route.*` file under
`src/app/preview/labs` lacks the `.labs.` infix. No module outside Labs imports Labs code.

A production `next build` of a repo copy, without `LABS_BUILD`, is reported in "Production
build check" at the end.

### Checked and sound (Part A)

- **Shipped components at 0.2.x and 0.3.0:**
  - all new props are optional with defaults equal to the old behaviour (`modal`,
    `focusOnOpen`, `renderPreview`, controlled `query` and `className` on the palette;
    `defaultOpen`, `sheetPreview`, `lockScroll` and others on the mega-menu; `sheen` on the
    glass; `easing`, `peakWeight`, `pointerReach` and the `wave` props on the headline);
  - no prop was removed or renamed.
  - Behaviour changes in a 0.x minor are visible but documented: the frost tier now draws at
    least 0.6 sheen, the glass adds a `.bevel` span before its children, and the palette's Esc
    hint is now a Cancel button.
- **Earlier findings confirmed fixed:**
  - the approval gate ignores key repeat (`e.repeat`);
  - "/" is opt-in;
  - `useCommandPaletteShortcut` has a stable default;
  - the mega-menu closes on focus-out and traps Tab only while focus is in it;
  - `useUrlState` captures its defaults once and writes only on change.
- **Hydration:** no mismatch in any engine on any page tested. The Firefox `autoCapitalize`
  mismatch noted in doc 17 is gone.
- **The home Light room:**
  - pauses off screen and in hidden tabs, and stops after settling;
  - draws only for input on software renderers;
  - releases its program, buffer and shaders on dispose;
  - has a pause control.
- **Discovery live previews** mount only near the viewport and unmount animated ones when they leave.
- **Reduced motion** is honoured everywhere I measured.

## Part B: Composer beta readiness (F-16D §4)

### What I verified, and how

| Area | Method | Result |
|---|---|---|
| Component selection | Clicked parts on the canvas, structure tabs and arrows; tapped the headline at 390 | Works. On phones the selected panel is off screen (L10). |
| Layout construction | Five presets; removed navigation and glass; Centre layout; Split turns the glass on, with the side effect shown first | Works |
| Typography and colour | Headline text, size, case, leading and tracking; pair, accent preset and any hex accent; running face | All reach the preview and the export. A custom accent can export a failing button (M3). |
| Responsive behaviour | Desktop, tablet, phone and All three; the page itself at 1440 and 390 | No overflow. Long words are cut off inside the hero (M1). |
| Preview accuracy | Full screen at 1280 against the fresh-app render of the same file; phone frame at 1:1 against the fresh app at 390 | Near pixel-identical (`shots/prev-full-A-1280.png` against `shots/fresh-chromium-a-1280.png`; `shots/cmp-phone-C.png`) |
| Code export | Downloaded three files in Chromium, Firefox and WebKit | Byte-identical across engines, with the same share links |
| Dependency declarations | Read the four item files; installed them | `dependencies: []` in all four. The CLI wrote 9 component files and 2 lib files; `package.json` was unchanged. Matches the export sheet. |
| Fresh-project compatibility | Copy of the clean app reset to its baseline; `npx shadcn@latest add labs-static/r/<slug>.json -y` for caustic-field, mega-menu, optical-glass and width-axis-headline; three downloaded exports as pages; `next typegen`, `tsc --noEmit`, `eslint .`, `next build`; `next start` | All pass. Five static routes. Rendered at 1280 and 390, with and without reduced motion, in all three engines: 0 console errors, 0 axe violations, 0 overflow, 0 running animations under reduced motion. Archivo loaded for the Google variants and the system stack for the system variant. The exports reference nothing in Labs. |
| Reset, undo, redo | Changed preset, device, zoom, guides and text, then Reset, Undo and Ctrl+Shift+Z | Reset returns to Broadsheet and clears the URL. Undo restores the composition but not the view settings (L11). |
| Accessibility | axe at 1440 and 390: default, four presets, All three, the export dialog open, full screen, in all three engines | 0 violations everywhere. Focus returns to Export after Escape. Status messages are lost while a dialog is open (M2). |
| Hostile links | 12 crafted links: broken base64, truncated JSON, version 2, an oversized parameter, an array root, 2,200-deep nesting, a BOM, invalid UTF-8, markup and `javascript:` in every text field, prototype keys at three depths, protocol-relative and backslash links, plus `view=<script>`; three engines | No element injected, no prototype pollution, no console errors. Unusable links show a dismissible note. A link with a valid same-site path is kept; every other link falls back to `#start`. Partially bad links are repaired silently (L13). |
| Link size | Filled every text field to its maximum with 4-byte emoji and quotes | Share parameter of 1,423 characters, well under the 3,000 cap, and it reopens cleanly |

### Medium (Composer)

**M1. Headline words wider than the frame are cut off, and the check says it is only a phone problem.**
`src/app/preview/labs/playgrounds/composer/Composer.tsx:339, 360` with
`src/labs/composer/section-css.ts:29, 208-218`
- **What happens:** the section is `overflow: clip`, and the headline sizes from the container
  width with no wrapping inside words. The only guard is a count of letters (more than 14),
  and its warning reads "may overflow a phone". A long word is silently cut on both sides,
  on desktop too.
- **Reproduce:** pick Launch and type the headline "Transformational partnerships". On the
  Desktop frame, 147 px of the word is cut from each side, so "ransformation" shows. On the
  Phone frame, 52 px is cut from each side. "Rechtsanwaltskanzlei Müller" loses 276 px and
  457 px on desktop (`scripts/long.cjs`, `shots/ux-1440-launch-long.png`). The exported file
  renders exactly the same cut in a fresh app (`shots/fresh-chromium-a-1280.png`).
- **Impact:** a first-time user exports a hero whose main line is unreadable, and the warning
  told them it only affected phones. On a 1440 by 900 screen the Checks list is below the
  fold.
- **Fix:**
  - measure instead of counting: after layout, compare each live frame's `.ac-head`
    `scrollWidth` with its box, and warn per device ("cut off at desktop and phone width");
  - in the section stylesheet, let the size step down for long words (for example
    `--ac-head-k` from the longest word), or allow `overflow-wrap: anywhere` with
    `hyphens: auto`;
  - repeat any open warning in the export sheet.

**M2. Status messages are lost while the export sheet or full screen is open.**
`Composer.tsx:77-81, 268-287, 316, 323, 596`
- **What happens:** every confirmation goes to the one `role=status` region in the Inspector
  aside. While a modal `<dialog>` is open, the rest of the page is inert and leaves the
  accessibility tree. These messages are therefore never announced:
  - "Saved ComposedHero.tsx.";
  - "React source copied.";
  - "Install commands copied.";
  - "Share link copied.";
  - the clipboard-failure advice;
  - "Links in the preview stay put…".
- **Reproduce:** with the Inspector region shown, the Chromium accessibility tree has 2 status
  and live nodes. Open Export and press Download: the region's text is "Saved
  ComposedHero.tsx.", but the tree has 0 status or live nodes (`scripts/live.cjs`).
- **Impact:** a screen-reader user cannot tell whether the download or copy worked. When the
  clipboard is blocked, they are not told to select the text instead (WCAG 4.1.3).
- **Fix:** give each dialog its own polite status region and route `announce` to the one in
  the top layer while a dialog is open. The ExportSheet already has room beside its buttons.

**M3. A custom accent can export a button that fails contrast, with only a sidebar warning.**
`Composer.tsx:346-351`; `src/labs/composer/export.ts:204`;
`src/app/preview/labs/playgrounds/composer/ExportSheet.tsx`
- **What happens:** the accent field accepts any hex value. The Checks list then warns
  "Button label on accent 3.7:1, below 4.5:1", but:
  - the export sheet does not repeat the warning;
  - the file's header records "text on accent 3.7:1" as a plain fact;
  - nothing offers a correction.
- **Reproduce:** Launch, Colour and type, Any accent `#2a6f5e`. The exported "Reserve one"
  link draws `rgb(201,204,212)` on `rgb(42,111,94)`, which is 3.7:1. axe in the fresh app did
  not flag it, because the glass backdrop makes the background indeterminate.
- **Fix:** offer the same "Correct the contrast" action the kits have (nudge the accent's
  lightness until the better text colour clears 4.5:1). Show a failing check at the top of
  the export sheet, and in the file header write "fails WCAG AA" when it does.

### Low (Composer)

| # | Where | Problem and reproduction | Fix |
|---|---|---|---|
| L9 | `ExportSheet.tsx:124-134`, `export.ts:74-81` | The first commands shown, and the ones "Copy commands" copies, are `npx shadcn@latest add https://ascervon.com/labs/r/<slug>.json`. That address is not published, so they fail today. The working local form is only in a note. | Until the registry is published, show and copy the local form first. |
| L10 | `Composer.tsx:302-311` | On a phone, tapping a part selects its slot, but the inspector sits about 900 px lower (page 2,207 px tall, tab list at 1,127). The only feedback is an outline (`shots/ux-390-after-tap.png`). | On narrow layouts, scroll the panel into view or show an "Edit headline" chip by the preview. |
| L11 | `Composer.tsx:232-244` | Reset says "Undo brings yours back", but Undo restores only the composition. Device, zoom, fonts and guides stay reset (URL length 382 before, 370 after Undo). | Keep the view settings in the history entry, or say "Undo brings your composition back". |
| L12 | `Inspector.tsx:220` with `schema.ts:59-70` | On first load, the starting composition's Glass panel says "Custom: the optics below no longer match a material". Nothing has been changed yet. | Make Broadsheet's glass exactly "Etched", or word the note as "Broadsheet's own setting". |
| L13 | `schema.ts:195-247` | A link whose fields are invalid is repaired with no note. My hostile link had its pair, accent, width, face, layout, link and label replaced, and no notice appeared. | Collect a note whenever `coerceProp`, `coerceAccent` or the pair or face fallback replaces a value that was present. |
| L14 | `schema.ts:341-351` | Links omit props equal to the current defaults, so changing a default rewrites old links. Today's rename of the default brand from Fallowmere to Wrenmoor changed every link that kept it. That rename is intended; the mechanism will do the same to user text (for example the default headline) by accident. | Encode against a frozen table of format-v1 defaults, kept apart from the UI's starting values. |
| L15 | `export.ts:135`, `registry.ts:213`, `section-css.ts` | The export hard-codes `id="top"`, a brand link to `#top`, and global `.ac-*` class names in a `<style>` element. Two composed sections on one page, or a page with its own `#top`, collide. | Use `useId` for the anchor, and say in the header that the class names are global. |
| L16 | `controls.tsx:33-39` | Arrow keys in "Start from a composition" apply each preset as focus moves, replacing the composition at every step. Undo can recover it, but a keyboard user browsing the five presets overwrites their work four times. | Use manual activation for presets (arrows move, Enter or Space applies), as APG allows for radio-like lists with costly effects. |
| L17 | `controls.tsx:108` | Every slider value is an `<output>` (implicit `role=status`), so dragging announces the value twice, beside `aria-valuetext`. The accent's normalised hex is a status too, so each keystroke announces. | Make the outputs `aria-hidden`, or plain spans. |
| L18 | Export header and `installCommands` | The four items share `lib/ascervon-motion.ts`. The CLI skips an existing shared file ("files might be identical, use --overwrite"), so a later item that needs a newer runtime would compile against the old one. Harmless today, because all four ship the same file. | Version the lib in its file name, or add `--overwrite` to the documented commands. |

### Usability walkthrough (first-time user, desktop 1440 then phone 390)

I tried to make three different heroes and export one.

1. **A product launch** (from Launch). Changing the headline was immediate, and the
   width-axis entry replay is a delight. Points of confusion:
   - My first longer phrase was cut off at both edges, and the only hint said "may overflow
     a phone" (M1).
   - I chose a green accent from "Any accent". The button became hard to read; the warning
     was in the Checks list below the fold, with nothing to fix it (M3).
   - The navigation shows "Work, Studio, Journal" with studio copy ("Identity, type and
     launch sites") for a product brand, and I could not edit it. The note under the brand
     field explains this, but only once you open the Navigation tab.
   - The Headline tab has a "Part" control with a single choice, which looks broken.
2. **A spa page** (from Pool, system fonts; exported). The caustic field and glass look
   superb, and Full screen is convincing. Points of confusion:
   - The font choice lives only in the export sheet, yet it silently changes the canvas. I
     did not notice the preview had switched to the system face until I closed the sheet.
   - Export step 1's "Copy commands" gave me URLs that do not resolve (L9).
   - At 390 the components table drops its column labels, so "0.2.0" and "MIT" stand alone.

   The download itself was clear. The file worked first time in a fresh app.
3. **A studio landing** (from Elevation: no navigation, no glass, Centre layout, umber and
   linen). Turning parts off was clear, and the side effects are shown before you choose (Split
   says "Also turns on Optical glass"). Points of confusion:
   - The Structure list sits below the presets and is off screen at 1440 by 900, so at first
     clicking the canvas is the only obvious way in.
   - On the phone, a tap selected the headline but nothing visible happened (L10).
   - The very first Glass panel I opened said "Custom", although I had changed nothing (L12).

**Liked:**
- the honest "Experimental beta" badge and the "What it is not" list;
- the presets are genuinely different from each other;
- undo is everywhere;
- the export sheet's order (install, fonts, requirements, file, link);
- the preview matches the exported page almost to the pixel.

## Composer verdict

**Recommendation: ready for an experimental beta in the Founding Collection, once M1 and M2
are fixed.** M3 should follow in the first beta update.

**Why it is ready:**
- **Security:** the parser rejected every hostile link I tried in three engines.
- **The export:** byte-identical across engines, independent of Labs, and declares exactly
  what it needs. It installs, type-checks, lints, builds and renders cleanly in a fresh
  Next.js 16.5 app in three engines, with 0 axe violations.
- **Accessibility:** axe is clean in every state I could reach. Keyboard selection, tabs,
  dialogs and focus return work.
- **Preview accuracy:** excellent.
- **Scope:** the "not a website builder" limits are stated in the product and enforced by the
  registry.

**Why the two conditions:**
- **M1:** a beta user's most likely edit, their own headline, can silently produce an
  unreadable hero, with a warning that points the wrong way.
- **M2:** screen-reader users get no confirmation of the export's two main actions.

Both are contained changes (a measurement and a second live region) that do not touch the
format or the export.

## Untested environments

- **Real devices:** iPhone, iPad and Android phones. All touch checks were Playwright taps
  in Chromium; no real touch scrolling or pinch.
- **Safari:** Safari on macOS and iOS. WebKit 26 (Playwright build on Linux) stood in for it.
- **Real GPUs:** all WebGL ran on SwiftShader. On that renderer, the Light room switches to
  draw-on-input, so its 30 fps drift, the drift pause and its frame governor were reviewed in
  code but not observed.
- **WebGL in Firefox:** Firefox headless here cannot create WebGL contexts at all, so the
  caustic field, the Light room and the Composer's Pool preset were untested in Firefox.
- **Screen readers:** NVDA, JAWS, VoiceOver and TalkBack. Announcements were checked through
  the Chromium accessibility tree and live-region text only.
- **Forced colours** and Windows High Contrast; 200 and 400 zoom; RTL text; IME input. None
  was re-run this round.
- **Other versions:** the export only on Next.js 16.5.1 with React 19.3.1. React 18, other Next
  releases, non-Next React frameworks and Tailwind-less projects were not tried.
- **Offline builds:** the network-blocked build of the system-font export was not repeated.
  My Google-font build had network access.
- **Production builds:** the Cloudflare build (`npm run cf:build`) and `scripts/labs-verify.mjs`
  were not run, as instructed. A production build with `LABS_BUILD=on` was not run either.
- **Slow hardware:** CPU-throttled and low-memory devices. Performance was judged from rAF
  counts, not frame timing.

## Production build check

I ran a production `next build` of my copy of the repository without `LABS_BUILD`.
- **Turbopack:** refused to run, because the copy's `node_modules` is a symlink outside the
  project root. That is a limit of my setup, not of the project.
- **Webpack (`next build --webpack`):** compiled successfully, then stopped while prerendering
  the unrelated page `/approach` (an internal Next macro error in webpack mode).

I searched the compiled output in `.next` for:
- Halvarre, Fenwright and "Ascervon Labs";
- approval-gate and Composer;
- labs-static and preview/labs.

None of them appears in any file. `.next/server/app/preview` holds only the Stage 3 routes.

This supports the build-time exclusion. It does not replace the Cloudflare build check in
doc 15, which I was asked not to run.
