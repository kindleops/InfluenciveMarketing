# 24 · Founding Collection resource dossier

Status: **record for founder review** (F-16D §6), 14 Dec 2026. One section per resource, for
all 25 resources: the 18 catalogue entries in `src/content/labs/catalog.generated.json` and the
seven supporting experiences that carry them. Nothing here is published, and nothing in this
document approves anything: the strategic direction of Labs is approved, individual creative
assets remain subject to founder visual review (F-16D preamble).

## Summary

| # | Resource | Classification | Version | Status | Top limitation |
|---|---|---|---|---|---|
| 1 | Mega-menu (U12) | Stable component | 0.2.0 | Founding Collection, local preview | Opens on click and keyboard only, never on hover |
| 2 | Approval gate (U16) | Stable component | 0.2.0 | Founding Collection, local preview | Holds the decision in the browser only; the server must make it final |
| 3 | Wipe comparator (U17) | Stable component | 0.2.0 | Founding Collection, local preview | On touch, a scroll that starts on the frame can move the divider (open engineering low) |
| 4 | Optical glass (U2) | Stable component | 0.2.0 | Founding Collection, local preview | Refraction only in Blink browsers; Firefox and Safari get the frost tier |
| 5 | Agent run log (U22) | Stable component | 0.2.0 | Founding Collection, local preview | Renders every step; long runs need paging by the host |
| 6 | Citation answer (U24) | Stable component | 0.2.0 | Founding Collection, local preview | Does not check that a passage supports the sentence that cites it |
| 7 | Trace waterfall (U27) | Stable component | 0.2.0 | Founding Collection, local preview | No virtualised list: thousands of spans need collapsing or paging |
| 8 | Caustic field (U3) | Stable component | 0.2.0 | Founding Collection, local preview | Needs WebGL 1 with highp; never seen on a real GPU |
| 9 | Command palette (U35) | Stable component | 0.2.1 | Founding Collection, local preview | Local in-memory matching only; Enter during IME composition still runs a command |
| 10 | Width-axis headline (U7) | Stable component | 0.3.0 | Founding Collection, local preview | Needs a variable font with a width axis |
| 11 | OKLCH palette (T1) | Tool | 0.3.0 (kit name in the hand-off, 15 Dec) | Local preview; redesign reviewed in a7862c7 | WCAG 2 contrast only, no APCA |
| 12 | Easing and spring editor (T3) | Tool | 0.2.0 | Local preview; redesign reviewed in a7862c7 | Browsers without `linear()` get a Bézier that cannot bounce |
| 13 | Share-ready head (T8) | Tool | 0.2.0 | Local preview; redesign reviewed in a7862c7 | Cannot read a live page; previews are generic approximations |
| 14 | Optical glass playground (P1) | Experiment | 0.2.0 | Founding Collection, local preview | Per-pixel glass needs WebGL; no limitations list on the page |
| 15 | Composer (P2) | Experimental product capability | 0.2.0, format v1 | Experimental beta; independent review not on record | Not a website builder: one section, five slots |
| 16 | Fenholm brand kit (K3) | Fictional brand showcase | 0.2.0 (renamed 15 Dec) | Founding Collection, local preview | Asset terms proposed, pending legal review; phone opens on copy, not the identity |
| 17 | Halvarre brand kit (K5) | Fictional brand showcase | 0.1.1 | Founding Collection, local preview | Fonts not in the download; live type in dielines needs them installed |
| 18 | Fenholm example website (W1) | Fictional brand showcase | 0.2.0 (renamed 15 Dec) | Founding Collection, local preview | Contact form is an example only; brand assets under proposed terms |
| 19 | Labs homepage | Supporting experience | none | Local preview | Ray-traced WebGL room never seen on a real GPU or phone |
| 20 | Explore (exhibition and index) | Supporting experience | none | Local preview | The playground plate leads Explore, Collections and the homepage routes |
| 21 | Collections | Supporting experience | none | Local preview | Phone cover crops the lead plate on both sides |
| 22 | Favourites | Supporting experience | none | Local preview | One browser only; clearing site data clears them |
| 23 | Releases | Supporting experience | none | Local preview | Nothing released yet; the RSS feed is proposed, not built |
| 24 | Site search (Ctrl K) | Supporting experience | none | Local preview | Phone dialog has no preview pane and a large empty area |
| 25 | Labs navigation and footer | Supporting experience | none | Local preview | Footer colophon names four font families; the pages now load seven |

**Not ready as they stand** (detail in each section and in the closing section):

- **Composer (15):** F-16D §4 admits it only after independent usability and engineering
  review. No written review is in `docs/labs/reviews/`, and doc 17 §9 still reads "awaiting
  independent re-review". It is nonetheless listed in Explore, Collections, Releases and the
  site search, where doc 17 §9 recommends Playgrounds only until the review passes.
- **The three tools (11 to 13):** the round-two redesign (about 3,000 changed lines across
  the three tools and the tool bench) exists only in commits titled "work-in-progress snapshot
  (unreviewed)". There is no reviewed lane L8 commit, and all three still read 0.1.0.
- **Command palette page (9):** the Experience stylesheet sets result hints to `#8a8c90` on
  `#fbfaf7`, 3.22:1, which axe flags at 390. The shipped component is not affected.

## 1. How to read this dossier

### 1.1 Sources

| Topic | Source |
|---|---|
| Install files and npm dependencies | `labs-static/r/<slug>.json` (registry items), `src/labs/**/item.json` |
| Bundle sizes | `src/content/labs/measurements.generated.json` (esbuild 0.28.2, ESM, minified, React external, gzip level 9, 14 Dec 2026) |
| Clean-app install and browser runs | `docs/labs/verification/latest.json`, run of 2026-12-14 17:52 UTC, summarised in doc 15 §4 |
| Reviews | `docs/labs/reviews/` (creative twice, engineering, accessibility), lane commit messages for round two |
| Licensing | doc 18, the ZIPs' own `LICENSE` files |
| My own look | Playwright Chromium 158 (SwiftShader WebGL), every resource at 1440 × 900 and 390 × 844, axe-core rules `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa` on each, console errors and horizontal overflow recorded. Screenshots in `/tmp/claude-0/s/331450893377/scratchpad/dossier/` (scratch storage, not durable). |

### 1.2 What "tested" means here

- **Tested headless:** Chromium 158, Firefox 142 and WebKit 26 under Playwright on Linux. For
  the ten components this is the clean-app run in `latest.json` (desktop 1280, phone 390 and
  reduced motion, per browser). For the other pages, three-engine checks are claimed in lane
  commit messages (L1 to L7, L9), with no stored report in `docs/`. My own pass today is
  Chromium only.
- **Not tested, for any resource:** Safari itself, any real phone or tablet, any real GPU
  (WebGL ran on SwiftShader; the Firefox build has no WebGL at all; the Linux Firefox and
  WebKit builds do not paint `backdrop-filter`), and any screen reader. A phone-width viewport
  in a desktop engine is emulation. Nothing in this dossier claims device compatibility.
- Several registry items say "current Chromium, Firefox and Safari" or "desktop and mobile" in
  their `meta.browsers` text. Read that wording as the design target, not as a verified result.

### 1.3 My axe and console pass (Chromium, 14 Dec 2026, about 18:00 UTC)

All 25 resources returned HTTP 200 at both widths, with **no horizontal overflow** and **no
console errors**. Axe found **one** violation in 50 page loads: the command palette Experience
at 390 (section 9). Also clean: the Labs phone menu open, the site search dialog open at both
widths, and the Explore mega-menu panel open at 1440. One console line in my run (a timed-out
click on the phone navigation) was my script targeting a desktop-only button, not a page
error.

### 1.4 Licensing, in one place

From doc 18 (a proposal for counsel; nothing published, no claim of enforceability):

- **Code** (components, shared runtime, registry JSON, tools, playgrounds, site source): MIT.
  Every shipped file carries the MIT header and `scripts/labs-registry.mjs` refuses a file
  without it.
- **Composer output:** MIT-0, stated in the generated file's header (verified in an export
  downloaded today).
- **Kit assets** (marks, artwork, layouts, guidelines, voice, site copy and drawings):
  **proposed terms, pending legal review**. Kit tokens and CSS: MIT. Fonts: SIL OFL 1.1.
- Since doc 18 §2 was written, the asset source files were split by file (option 1 of doc 18
  §6.3): `marks.ts`, `art.ts`, `botanicals.ts`, `campaign.ts`, `scenes.ts`, `voice.ts`
  (Halvarre), `kit.ts` (Fenholm kit), and `marks.ts`, `content.ts`,
  `drawing/examples.ts` (Fenholm site) now open with "Fictional demonstration brand assets.
  Not licensed under MIT". Doc 18 §2 item 3 still describes the earlier state.

### 1.5 Capture archive inventory (F-15D §11)

The capture archive at `/tmp/claude-0/s/331450893377/scratchpad/final/` (made 14 Dec 07:53
UTC, before the round-two lanes landed) holds **25 recording folders** (48 recordings) and
**23 screenshot folders** (138 screenshots: 1440, 768 and 390, first screen and full page).

- The two folders with recordings and no screenshots are `command-palette-site` and
  `mega-menu-site`. They are interactions with the Labs site chrome (search and navigation).
  That chrome appears in every page's screenshots, so they were deliberately recorded only.
- The archive's 25 folders and this dossier's 25 resources are not the same list. The archive
  has a folder for the **Tools directory** (`/preview/labs/tools`), which this dossier treats as
  a division page under Explore rather than a resource of its own. The dossier has
  **Favourites**, which **was not captured separately then**: it has no folder in the archive,
  neither screenshots nor a recording. It appears in the archive only as a link in the Explore
  and navigation captures.
- For this dossier, Favourites was captured at 1440 and 390 empty, and at 1440 with three
  favourites seeded (`favourites-seeded-1440.png`).

| Dossier resource | Archive folder |
|---|---|
| 1 to 10, components | `ui-<slug>` (screenshots and recordings) |
| 11 to 13, tools | `tool-<slug>` |
| 14, 15, playgrounds | `playground-optical-glass`, `playground-composer` |
| 16, 17, kits | `kit-fenholm`, `kit-halvarre` |
| 18, website | `site-fenholm` |
| 19 Homepage, 20 Explore, 21 Collections, 23 Releases | `home`, `explore`, `collections`, `releases` |
| 22 Favourites | **none** (not captured separately then) |
| 24 Site search | `command-palette-site` (recording only, by design) |
| 25 Navigation and footer | `mega-menu-site` (recording only, by design) |
| (division page, not a dossier resource) | `tools` |

---

## 2. Components

Common to all ten:

- **Install:** `npx shadcn@latest add https://ascervon.com/labs/r/<slug>.json`. That address is
  planned and unpublished, and the install tab says so; today the item installs from the local
  file. Files land in `components/ascervon/<slug>/`; items that use shared motion helpers also
  write `lib/ascervon-motion.ts`, and the caustic field writes `lib/ascervon-gpu.ts`. **Every
  item declares `"dependencies": []`**: no npm packages beyond React (18 or later) and a bundler
  with CSS Modules.
- **Clean-app verification** (`latest.json`, 17:52 UTC): install ok, second install changed
  nothing, `tsc` and `next build` passed in a fresh create-next-app plus shadcn app (Next
  16.5.1, React 19.3.1). Each example rendered in Chromium, Firefox and WebKit at desktop,
  phone and reduced motion: no console errors, no overflow, no axe violations at desktop and
  reduced motion. Axe was not run at phone width in that harness (`axe: null`); my Chromium pass
  covered 390.
- **Page:** Experience mode (the component in a designed application, full bleed) and Developer
  mode (live stage with controls, share link, `.tsx` and item downloads), then an overview with
  the install command, a **Technical limitations** list, and six documentation tabs: **Install,
  Tutorial, API, Accessibility, Performance, Source**. All ten have an Experience, a tutorial
  and a limitations list.
- **Licence:** MIT.

### 1 · Mega-menu (U12) · stable component · 0.2.0

- **Purpose and originality:** site navigation with section panels, a statement per section,
  typeset link columns and a decorative live preview of the focused link, becoming a
  full-height accordion sheet on narrow containers. Original code; the Experience is a full
  marketing site for Datumvale, a fictional building-survey company, with a drawing per link.
- **Visual quality (my look):** the open Platform panel at 1440 is composed like a real product
  site: statement, three link columns, a point-cloud preview with a survey mark. Calm, legible,
  not generic. The second creative review's point that most previews were nested rectangles
  has been answered by per-link drawings (lane L5).
- **Functional quality:** opens on click and keyboard; focus stays inside the phone sheet; menus
  close when focus leaves (accessibility review fix). The Labs header itself runs on this
  component (resource 25), which is the strongest functional test it has.
- **Install:** `MegaMenu.tsx`, `mega-menu.module.css`, `lib/ascervon-motion.ts`. No npm
  dependencies.
- **Performance:** JS 2,241 B gzip (5,812 B minified), CSS 1,409 B gzip; declared budget 4 KB
  JS, within it. No GPU.
- **Accessibility:** clean-app runs clean in three engines; my pass clean at 1440 and 390.
  Preview pane is `aria-hidden`, so link text must carry every fact.
- **Browsers:** three headless engines clean. Container queries required.
- **Mobile:** at 390 the Experience opens with the sheet showing the Platform section, its
  preview first, then links. The resource fills the first screen.
- **Documentation:** complete (Experience, Developer, six tabs, five limitations).
- **Download integrity:** not applicable (registry item; source on the page with checksums).
- **Licence:** MIT.
- **Known limitations:** no hover-to-open; one level of panels; phone sheet switches at 900 px
  of the navigation's own width, changed in CSS only; inside a transformed frame the sheet fills
  that frame. Open engineering lows: `focus()` inside a state updater (L8) and `utilities`
  rendered twice (L9).

### 2 · Approval gate (U16) · stable component · 0.2.0

- **Purpose and originality:** a confirmation control for consequential actions: arm, read the
  consequence, confirm by press or hold, then an undo window with a visible countdown. The
  Experience is a Datumvale release console where production needs two sign-offs; one story per
  page now, which answers review item N5 and S13 (the shared refund scenario is gone).
- **Visual quality:** a convincing release console: release queue, a five-stage pipeline, the
  second sign-off card, a diff summary, migrations and checks. Typography and density read as
  enterprise software, not a demo.
- **Functional quality:** engineering review H1 (a held key undoing the action just confirmed)
  and M1 (a confirmed action dropped on unmount or reset) are fixed. The demo now defaults
  `destructive` to false.
- **Install:** `ApprovalGate.tsx`, `approval-gate.module.css`, `lib/ascervon-motion.ts`. No npm
  dependencies.
- **Performance:** JS 2,977 B gzip (7,702 B minified), CSS 1,772 B gzip; budget 4 KB, within. No
  GPU.
- **Accessibility:** clean in three engines and in my pass. Open low: hover and announce timers
  not cleared on unmount (engineering L16).
- **Browsers:** three headless engines clean. Hold mode needs pointer events with pointer
  capture.
- **Mobile:** at 390 the release, pipeline and the decision card with "Review the deploy" are
  all in the first screen. Well composed.
- **Documentation:** complete (four limitations).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** browser-only decision state (the server must finalise in `onExpire`
  and decide what a closed tab means); one action at a time; roles and audit belong to the host;
  the light scheme is new in 0.2.0 and must be passed explicitly.

### 3 · Wipe comparator (U17) · stable component · 0.2.0

- **Purpose and originality:** before and after with a divider that is a real slider (drag,
  arrows, Page Up, Page Down, Home, End), horizontal or vertical, for images, video or live
  components. The Experience compares three drawn subjects in two states: Brinehall Baths at noon
  and after dark, a survey, and ground relief. All drawn in code for the page.
- **Visual quality:** the noon and after-dark pool hall is the strongest wipe subject so far:
  same framing both sides, real light change, so the comparison tells the truth. It answers the
  first review's "straw-man" finding.
- **Functional quality:** keyboard and pointer both work in the clean app. **Open:** engineering
  low L17 is still present in source. On touch, `pointerdown` on the frame commits a new
  position (without the glide) before the browser decides the gesture is a scroll, so a scroll
  that starts on the image moves the divider.
- **Install:** `WipeComparator.tsx`, `wipe-comparator.module.css`, `lib/ascervon-motion.ts`. No
  npm dependencies.
- **Performance:** JS 1,622 B gzip (3,418 B minified), CSS 1,264 B gzip; budget 3 KB, within. No
  GPU of its own; both sides always render, so two heavy media cost twice.
- **Accessibility:** clean in three engines and in my pass.
- **Browsers:** three headless engines clean. Needs container query units and the individual
  `translate` property.
- **Mobile:** at 390 the pool fills the first screen with the grip centred and the three subject
  tabs below. Good, subject to the touch-scroll issue above, which matters most on phones.
- **Documentation:** complete (five limitations).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** two states and one divider only; framing must match; with
  `dragFrom="frame"`, links inside the sides will not get clicks.

### 4 · Optical glass (U2) · stable component · 0.2.0

- **Purpose and originality:** a glass surface with refraction modelled from a bezel profile, a
  specular rim and five-wavelength edge dispersion, in honest tiers (refract, frost, solid),
  with text contrast enforced whatever is behind it. One of the three F-15D benchmarks. The
  Experience is an editorial dusk scene, drawn in SVG, with Editorial, Interface and Object modes
  and a tier label ("Refract tier: the backdrop bends through the bevel, in Blink").
- **Visual quality:** the lens over lit towers splits the furthest windows into a thin spectrum;
  the editorial card over the scene keeps its text readable. The hard colour bands of review N1
  are gone.
- **Functional quality:** the tier is chosen by capability and shown on screen. Open lows:
  every instance adds a window `pointermove` listener that measures on each event (L11), and the
  displacement map visits every pixel and encodes a PNG on resize (L12), not re-measured here.
- **Install:** `OpticalGlass.tsx`, `glass-optics.ts`, `optical-glass.module.css`,
  `lib/ascervon-motion.ts`. No npm dependencies.
- **Performance:** JS 3,960 B gzip (8,508 B minified), CSS 932 B gzip; budget 4 KB, within.
  **GPU:** no WebGL; an SVG displacement map inside `backdrop-filter`, composited by the
  browser. Cost on a real GPU or phone is unmeasured.
- **Accessibility:** clean in three engines and in my pass. Contrast is computed and enforced;
  `prefers-reduced-transparency` and forced colours drop to the solid tier.
- **Browsers:** refraction only in Blink. Firefox and Safari are designed to get frost. The Linux
  Firefox and WebKit builds used here paint no `backdrop-filter` at all, so **the frost tier's
  pixels have never been inspected**.
- **Mobile:** at 390 the lens sits top right and the editorial card covers the lower half of
  the scene. The work is in the first screen, though the card takes much of it.
- **Documentation:** complete (five limitations, including the software-rendering caveat).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** flat face (only a dome magnifies); dispersion can step at the outermost
  pixel over fine bright detail; the edge looks unbent for a moment while a panel resizes.

### 5 · Agent run log (U22) · stable component · 0.2.0

- **Purpose and originality:** a structured, streaming work log for an AI agent run: plan, tool
  calls with arguments and results, durations and status, citations, redactions, failures,
  retries and inline approvals. It announces finished sentences, not tokens. The Experience is a
  Larkspur & Vane operations investigation (returns of a fictional mug) with an evidence board of
  what the run has established.
- **Visual quality:** reads as operations software: investigations list, connected read-only
  records, the run log with typed JSON arguments and a redaction chip, and the evidence column.
  Clear hierarchy and real density.
- **Functional quality:** Pause updates freezes view and announcements; focus is restored after
  declining an approval (accessibility review fix). Open low L15: `JSON.stringify` on unusual
  values (functions, BigInt, cycles) can break the render.
- **Install:** `AgentRunLog.tsx`, `run-replay.ts`, `agent-run-log.module.css`,
  `lib/ascervon-motion.ts`. No npm dependencies.
- **Performance:** JS 4,683 B gzip (11,620 B minified), CSS 2,381 B gzip; budget 8 KB, within. No
  GPU.
- **Accessibility:** clean in three engines and in my pass. One polite live region; steps present
  at first render are not announced.
- **Browsers:** three headless engines clean.
- **Mobile:** at 390 the question, Replay, the first established fact and the log's filters are
  in the first screen; the steps start below it. Usable, with the log itself a scroll away.
- **Documentation:** complete (five limitations).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** renders what it is given (the replay hook is for demos); redaction is
  display only; every step renders; status words are English and fixed in this version.

### 6 · Citation answer (U24) · stable component · 0.2.0

- **Purpose and originality:** an answer with a real footnote apparatus: numbered marks, a
  sources list with publisher, date and quoted passage, back-links, in-place previews, and plain
  HTML before any script runs. The Experience is a Fenholm Library research answer on
  insulating solid brick, with a margin matrix of which paragraph cites which source.
- **Visual quality:** the most editorial of the intelligence pieces: condensed serif headline,
  drop cap, measured text, a citation matrix and a sources column. Strong information design.
- **Functional quality:** previews never cover the focused mark and Escape always closes them
  (accessibility review fix). Works with JavaScript disabled (clean-app note).
- **Install:** `CitationAnswer.tsx`, `citation-answer.module.css`, `lib/ascervon-motion.ts`. No
  npm dependencies.
- **Performance:** JS 2,713 B gzip (6,213 B minified), CSS 1,723 B gzip; budget 4 KB, within. No
  GPU.
- **Accessibility:** clean in three engines and in my pass. Open by decision: inline citation
  marks are small targets, exempt under WCAG 2.5.8; enlarging them would overlap neighbours.
- **Browsers:** three headless engines clean, including with JavaScript disabled.
- **Mobile:** at 390 the question and the first paragraphs with marks fill the first screen; the
  matrix and sources follow. Comfortable reading measure.
- **Documentation:** complete (five limitations).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** does not verify that a passage supports its sentence; answers are plain
  strings with `[id]` marks (no inline formatting); dates in English month names.

### 7 · Trace waterfall (U27) · stable component · 0.2.0

- **Purpose and originality:** request spans on one time axis with nesting, service colours,
  errors and retries, and a detail drawer: a keyboard tree grid on wide screens, an expanding
  span list on phones. The Experience is a Halden Press archive observability console with a
  latency heatmap and three exemplar traces.
- **Visual quality:** the most engineered of the set: heatmap with exemplar rings, self-time by
  service, the waterfall with a retry and an error, and a span drawer. Dark and light themes.
- **Functional quality:** selecting a heatmap exemplar changes the trace; the span drawer links
  parent and retry.
- **Install:** `TraceWaterfall.tsx`, `trace-waterfall.module.css`, `lib/ascervon-motion.ts`. No
  npm dependencies.
- **Performance:** JS 3,593 B gzip (9,444 B minified), CSS 2,364 B gzip; budget 9 KB, within. No
  GPU.
- **Accessibility:** clean in three engines and in my pass. Open from the accessibility review:
  selected and focused rows look alike in forced colours.
- **Browsers:** three headless engines clean.
- **Mobile:** at 390 the heatmap, exemplar switch and trace summary fill the first screen; the
  span list is below. A designed phone composition, not a shrunk desktop.
- **Documentation:** complete (five limitations).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** draws one trace passed in (no fetching); every span renders; times in
  milliseconds (convert OpenTelemetry nanoseconds first); service colours repeat after eight.

### 8 · Caustic field (U3) · stable component · 0.2.0

- **Purpose and originality:** a procedural WebGL background of pool-floor caustics, written from
  first principles (summed waves, light focused by the ray map's Jacobian), with seed, colour,
  focus and ripple controls and a CSS poster first. The Experience is Brinehall Baths, a
  fictional bath house, with Pool hall, Product and Wayfinding modes and a Pause control.
- **Visual quality:** the green-gold caustics behind "Three pools under north light" look like
  light on water rather than a noise texture. In the Developer stage the Stone palette is equally
  convincing.
- **Functional quality:** ripples follow touch and click on the container; pauses off screen and
  in hidden tabs (engineering review confirmed 0 draws off screen).
- **Install:** `CausticField.tsx`, `caustic-field.module.css`, `lib/ascervon-gpu.ts`. No npm
  dependencies.
- **Performance:** JS 4,014 B gzip (8,348 B minified), CSS 385 B gzip; budget 4.5 KB (raised from
  3.5 KB for ripples), within. **GPU: yes**, WebGL 1 with highp fragment precision, device pixel
  ratio capped at 1.5, a frame-rate cap (30 fps shown on the stage), one still frame under reduced
  motion. Open low L14: the wave table is recomputed on each render and about 15 arrays are
  allocated per frame.
- **Accessibility:** decorative and `aria-hidden`; clean in three engines and in my pass. Text over
  it must bring its own contrast (the page says so).
- **Browsers:** Chromium (SwiftShader) and WebKit drew WebGL; Playwright Firefox has no WebGL and
  showed the poster. **Never run on a real GPU.**
- **Mobile:** at 390 the brand, headline, today's pools card and the mode switch are all in the
  first screen over the moving water. Good.
- **Documentation:** complete (five limitations, including the software-rendering caveat).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** needs WebGL 1 highp (else the poster, also with Save-Data); computed from
  a wave model, not traced; at most four ripples at once.

### 9 · Command palette (U35) · stable component · 0.2.1

- **Purpose and originality:** search and run commands from the keyboard: a native dialog with the
  ARIA combobox pattern, local matching that prefers unbroken runs and word starts, grouped
  results, a preview pane and an in-place mode. The Experience is Datumvale Plan, a fictional
  drawing app, where each command changes the floor plan.
- **Visual quality:** at 1440 the palette over the plan, with a drawn preview of the matched room
  and its schedule, finally gives the palette its own look (second review S3 asked for this).
- **Functional quality:** 0.2.1 fixed a Firefox hydration mismatch on every Labs page
  (`autoCapitalize`). **Open:** engineering low L4 is still present: there is no `isComposing`
  check, so Enter during IME composition runs a command. L5 (highlight offsets for characters
  whose lower-case form is longer) is also still present in source.
- **Install:** `CommandPalette.tsx`, `command-palette.module.css`. No npm dependencies.
- **Performance:** JS 3,279 B gzip (7,328 B minified), CSS 1,703 B gzip; budget 4 KB, within. No
  GPU.
- **Accessibility:** the shipped component is clean in three engines. **My pass found one axe
  violation on the Labs page at 390:** the result hint ("Level 0") is `#8a8c90` on `#fbfaf7`,
  3.22:1 against 4.5:1 required. The colour is set in the Experience stylesheet
  (`src/app/preview/labs/ui/command-palette/experience.module.css`, `.palette [data-part="hint"]`),
  not in the component. The same rule applies at 1440, where axe did not flag it.
- **Browsers:** three headless engines clean for the component.
- **Mobile:** at 390 the palette opens as a full-screen sheet with Cancel; the preview pane is
  hidden and three results leave most of the screen empty. Functional, visually thin.
- **Documentation:** complete (five limitations).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** in-memory matching for hundreds of commands; letters only, no synonyms
  unless given as keywords; shortcut keycaps are display only; in place, it does not make the
  page inert.

### 10 · Width-axis headline (U7) · stable component · 0.3.0

- **Purpose and originality:** a headline that animates the typeface's own width and weight axes,
  letter by letter, with no layout shift and a designed reduced-motion state. The Experience is a
  design-space study: a width and weight pad, two sliders and a walk through the space.
- **Visual quality:** heavy Archivo across the screen with one line in vermilion; the grid,
  specimen line and the axis pad make it a typographic instrument rather than a text effect.
- **Functional quality:** 0.3.0 fixed a real defect found by verification: the wave kept running
  under reduced motion and looped with no pause (WCAG 2.2.2). The wave now rests after
  `waveRepeat` swells; a continuous wave is opt-in and needs a page-level pause.
- **Install:** `WidthAxisHeadline.tsx`, `width-axis-headline.module.css`,
  `lib/ascervon-motion.ts`. No npm dependencies.
- **Performance:** JS 1,749 B gzip (3,653 B minified), CSS 662 B gzip; budget 3 KB, within. No
  GPU; font-variation changes repaint text every frame. Open low L10: pointer mode interleaves
  layout reads and writes per glyph.
- **Accessibility:** clean in three engines; animations stop under reduced motion (the clean-app
  run shows 10 running animations at desktop and phone by design, 0 under reduced motion). My
  pass clean.
- **Browsers:** three headless engines clean. `linear()` easing needs Safari 17.2 or later; older
  browsers play the default curve.
- **Mobile:** at 390 the headline fills the first screen in six lines with the controls just
  below. Good.
- **Documentation:** complete (five limitations).
- **Download integrity:** not applicable.
- **Licence:** MIT.
- **Known limitations:** needs a variable font with a width axis; start settings wider than the
  final one overlap neighbours; long very large lines can drop frames on low-end phones
  (untested on any phone).

---

## 3. Tools

Common to the three tools:

- **Install:** none. Each runs in the browser ("Nothing is uploaded or stored"), with a share
  link for its settings. No third-party packages: Labs imports only React and Next.js.
- **Review status:** the round-two redesign (F-15D §7, lane L8) changed about 3,000 lines across
  the three tools, the directory and the shared tool bench, all in commits titled
  "work-in-progress snapshot of round-two lanes (unreviewed)". There is no reviewed L8 commit, no
  lane report in `docs/`, and the versions were not bumped from 0.1.0.
- **Performance:** not measured. `measurements.generated.json` covers registry components only.
  A dev-server figure would not represent a production build, and Labs routes are excluded from
  production builds unless `LABS_BUILD=on`.
- **Accessibility:** my Chromium pass clean at 1440 and 390. The accessibility review's tool
  items (invalid colour input with a linked error, a non-colour focus ring on easing handles,
  named download buttons) were fixed in round one.
- **Browsers:** not in the clean-app harness. Three-engine checks for the redesign are not on
  record.
- **Documentation:** each page has an export panel, "How it works" and a **Limitations** list.
- **Licence:** MIT for the tool source. Exported snippets are proposed MIT-0 (doc 18 §9); the
  pages do not yet say so.
- **Download integrity:** outputs are generated text (CSS, tokens, HTML) or, for the
  share-ready head, a PNG drawn in the browser. No archive to test.

### 11 · OKLCH palette (T1) · tool · 0.1.0

- **Purpose and originality:** perceptually even scales from seeds in OKLCH, gamut-mapped to sRGB
  with Display P3 steps marked, a full WCAG 2 contrast matrix, an interface preview and exports
  as CSS, Tailwind v4 or DTCG 2025.10. Hands a palette to either kit through `?import=`.
- **Visual quality:** reads as professional colour software: a dense 5 by 11 grid with hex values
  and P3 and seed badges, a seed panel and an inspector with L, C, h and a gamut plot.
- **Functional quality:** self-test `color.test.mjs` passes 19/19 (rerun today). Prototype keys in
  the URL are rejected (engineering L1, fixed).
- **GPU:** none (a small 2D canvas for the gamut plot).
- **Mobile:** at 390 the whole palette strip and the inspector are in the first screen; seeds
  follow. A designed compact layout.
- **Known limitations (from the page):** WCAG 2 only, no APCA (its reference code restricts
  commercial use); ratios use sRGB values; P3 shows only on capable displays; hue drift and chroma
  taper are simple curves; DTCG checked against Community Group reports, not a W3C
  Recommendation.

### 12 · Easing and spring editor (T3) · tool · 0.1.0

- **Purpose and originality:** one editor for cubic-bezier curves and simulated springs, previewed
  on a real menu, sheet and toast, exporting `cubic-bezier()`, a simplified `linear()`, a Web
  Animations snippet, a DTCG token and a reduced-motion alternative.
- **Visual quality:** curve editor with speed trace, an orders interface that plays the curve, and
  typed control-point fields. Professional and precise.
- **Functional quality:** self-test `easing.test.mjs` passes 13/13 (rerun today). Hand-off to the
  width-axis headline through `?ease=`.
- **GPU:** none.
- **Mobile:** at 390 the curve, its value and Copy are in the first screen, with the interface
  preview below. Good.
- **Known limitations (from the page):** browsers without `linear()` get a Bézier that cannot
  bounce; `linear()` strings trade smoothness for length; exported springs have a fixed duration;
  preview timing differs on slow devices; DTCG has no spring type (exported as the closest
  cubic-bezier with the exact curve in `$extensions`).

### 13 · Share-ready head (T8) · tool · 0.1.0

- **Purpose and originality:** title and description with length guidance, canonical and Open
  Graph tags with generic previews, a 1200 × 630 social card drawn and exported as PNG in the
  browser, and validated JSON-LD, exported as HTML or a Next.js metadata object.
- **Visual quality:** paper ground with a serif title, length rulers under each field, a search
  result and link card labelled "generic approximation". Clear and honest.
- **Functional quality:** example data uses Larkspur & Vane on the reserved `.example` domain,
  labelled fictional. The same fictional business and product appear in the agent run log; that
  is coherent but worth knowing.
- **GPU:** 2D canvases for the card (1200 × 630 and three thumbnails).
- **Mobile:** at 390 the search-result preview, with a Search result and Link card switch, comes
  before the form. Good.
- **Known limitations (from the page):** valid markup does not earn a rich result; FAQ rich results
  are no longer shown by Google (kept for other consumers); ratings must come from real reviews;
  cannot fetch a live page; apps cache link previews; the PNG uses whatever fonts were drawn when
  Download was pressed.

---

## 4. Playgrounds

### 14 · Optical glass playground (P1) · experiment · 0.2.0

- **Purpose and originality:** light through a glass object over type you set: a lens, pill or
  slab refracts a live typographic plate in WebGL, with index, bezel profile, seven-wavelength
  dispersion, frost and light, and exports to PNG, a share link or the matching component. One of
  the three F-15D benchmarks.
- **Visual quality:** the best single image in Labs: a loupe over "Light bends here" on a
  registration-marked plate, with width and weight specimens, resolution bars and a Siemens star
  to make the optics visible. The control panel is dense and well set.
- **Functional quality:** drag or arrow keys move the glass; momentum; the render loop pauses off
  screen (engineering fix). Without WebGL the plate is shown with the optical-glass component over
  it, using its CSS tiers, and PNG export saves the plate only, saying why.
- **Install:** none (not shipped as a component). Its "matching component" export points at
  Optical glass (U2).
- **Performance:** not measured in bytes. **GPU: yes**, WebGL, two canvases at 1080 × 839 on
  desktop. Never run on a real GPU.
- **Accessibility:** my pass clean at 1440 and 390. Keyboard movement of the glass.
- **Browsers:** lane L6 records three-engine checks in its commit; Firefox headless has no WebGL,
  so it showed the CSS-tier fallback.
- **Mobile:** at 390 the plate and lens fill the first screen; the controls follow below.
- **Documentation:** in-page notes and control hints. **No limitations list** on the page, unlike
  the components and tools.
- **Download integrity:** PNG export not byte-checked here.
- **Licence:** MIT.
- **Known limitations:** WebGL needed for the per-pixel glass; no stated list of limits on the
  page; software rendering only so far.

### 15 · Composer (P2) · experimental product capability (the Composer beta) · 0.2.0, format v1

- **Purpose and originality:** compose one hero section from four Labs components (caustic field
  or a drawn ground, mega-menu, width-axis headline, optical glass), five layouts, colour and type
  tokens; preview at desktop, tablet and phone; share a link; export one React file that installs
  with the shadcn CLI. **Not a website builder**, and the page says so ("What it is not").
- **Visual quality:** a real design workspace: compositions with drawn miniatures, a structure
  list, device and zoom controls, Select and Interact, undo and redo, guides, and an inspector with
  textures and a Checks list (contrast ratios, which glass tier this browser draws, whether GPU
  parts are present). The Broadsheet preset (condensed capitals on a column grid) is a different
  composition from the caustic look, as F-15D §6 asked.
- **Functional quality:** doc 17 §10 records 57 of 57 checks in each of Chromium, Firefox and
  WebKit (selection, layout, typography, colour, responsive, preview accuracy, export, dependency
  declarations, fresh-project builds, reset, share links, hostile and broken links, accessibility,
  reduced motion). I downloaded an export today: `ComposedHero.tsx`, 528 lines, with the beta
  label, the parts, install commands for exactly the three components used, the font note and the
  MIT-0 statement in its header.
- **Install (of the export):** `npx shadcn@latest add` for each component used (up to four),
  writing their files plus `lib/ascervon-motion.ts` and, with the caustic field,
  `lib/ascervon-gpu.ts`. `package.json` unchanged: no npm dependencies. Google-font exports need
  network at build; the system-font option builds offline (verified with the network blocked, doc
  17 §10). The export sheet's primary commands use the unpublished registry address; the sheet and
  the file header both explain the local-file alternative.
- **Performance:** only mounted parts run. **GPU:** a WebGL context only when the caustic ground
  is chosen; "All three" devices then runs three contexts.
- **Accessibility:** axe clean in three engines per doc 17 §10; my pass clean at 1440 and 390.
  Contrast over a moving WebGL field cannot be measured by axe; the veil behind the headline is a
  mitigation, not a measurement.
- **Browsers:** refraction only in Chromium-based browsers; Firefox and Safari show frost, whose
  pixels were not inspected (the Linux builds paint no backdrop filter). Export verified with
  Next.js 16.5 and React 19.3 only.
- **Mobile:** at 390 the phone device preview is in the first screen with Full screen and Export
  pinned at the bottom. The preview is small (scale 0.45) and the device control row slides under
  the pinned bar as you scroll.
- **Documentation:** doc 17 (architecture, security, beta readiness, verification), "What it is
  not" on the page, the export sheet's four steps.
- **Download integrity:** the export file is byte-identical to `exportSource` in Node for the same
  composition in all three engines (doc 17 §10). Not an archive.
- **Licence:** Composer source MIT; generated file MIT-0; imported components MIT; Archivo and
  Newsreader OFL.
- **Known limitations:** one section type, five slots, no pages, no free placement; no custom code,
  CSS or markup; fixed example navigation data; nothing saved except the link.
- **Readiness:** F-16D §4 makes inclusion conditional on independent usability and engineering
  review. Doc 17 §9 recommends "ready for independent usability and engineering review" and "do
  not list it outside Playgrounds until that review passes". Today it is listed in Explore (index
  and exhibition), Collections, Releases and the site search, labelled "experimental beta". No
  review report is in `docs/labs/reviews/`. **Not ready for the Founding Collection until that
  review is on record.**

---

## 5. Brand kits and the example website

Common to the three: every brand is fictional and labelled so on the page and in the download;
the names have had a general web search only, which is not a trademark clearance (doc 20 has the
research). No real people, clients or buildings.

### 16 · Fenholm brand kit (K3) · fictional brand showcase · 0.2.0

- **Purpose and originality:** a complete identity for a fictional architecture practice made
  from drawing conventions (section lines, north points, title blocks, hatching), presented as a
  launch: a construction sheet inked one revision at a time, then guidelines, a campaign
  (stationery, drawing-tube packaging, site signage, social posts, a live miniature of the
  website), DTCG tokens, printable guidelines and a ZIP. One of the three F-15D benchmarks.
  Accepts a palette from the OKLCH tool.
- **Visual quality:** the condensed Fenholm title, the honest fictional-brand panel and the
  construction sheet with its title block and revision table set a high bar. Distinctive, not
  generic Ascervon styling.
- **Functional quality:** customisation in the browser, contrast correction, palette import,
  print to PDF, and a ZIP written in the browser.
- **Install requirements:** none; download. SVG text is set in Archivo, so install the bundled
  fonts to see it as drawn.
- **Performance:** not measured. **GPU:** none (SVG and CSS, scroll-driven sequences).
- **Accessibility:** my pass clean at 1440 and 390. Lane L9 records axe clean in three engines in
  its commit.
- **Browsers:** three-engine checks claimed by lane L9; no stored report.
- **Mobile:** at 390 the first screen is the title, a paragraph, three buttons and the fictional
  notice. **The identity itself is not in the first screen**, which F-15D §8 asks for.
- **Documentation:** the guidelines are the documentation (on the page and at
  `/kits/fenholm/guidelines`), plus `README.txt` in the ZIP. No separate limitations list.
- **Download integrity:** `labs-static/kits/fenholm/fenholm-kit.zip`, regenerated after the
  15 Dec rename from the page's "Download everything" button: 1,401,945 bytes, SHA-256
  `c9674655…242cab94`. `unzip -t`: **no errors**. 29 files: `README.txt`, `LICENSE.txt`;
  `tokens/` (tokens JSON, CSS); `marks/` (mark, wordmark, lockup, light and dark: six SVG);
  `applications/` (business card front and back, A4 letterhead, compliments slip, drawing-tube
  wrap label and elevation, A3 drawing sheet, site hoarding, site board, square and portrait
  social posts: eleven SVG); `drawings/` (Four Yards ground plan, section A-A, south elevation,
  axonometric); `fonts/` (Archivo, Newsreader roman and italic as woff2, `OFL.txt`). The ZIP
  produced by the page's "Download everything" button today is **byte-identical** to the static
  file (same SHA-256), so the two ZIP writers agree for the default kit.
- **Licence:** brand assets under proposed terms, pending legal review; tokens and CSS MIT; fonts
  OFL 1.1. `LICENSE.txt` states this plainly and explains why no Creative Commons licence fits.
- **Known limitations:** asset terms unsettled; fonts bundled with a free kit (doc 18 §6.4 notes
  the OFL question if a kit is ever sold); two separate ZIP writers in the two kits (engineering
  L21).

### 17 · Halvarre brand kit (K5) · fictional brand showcase · 0.1.1

- **Purpose and originality:** a complete identity for a fictional small-batch skincare brand,
  launched over one winter morning from polar night to first light, in which the mark, the name and
  the label come up out of the dark; then an identity book (drawn wordmark and mark, contrast-tested
  palette, Newsreader and wide Archivo, a label grid that lists every ingredient, three botanical
  plates) and a campaign (dielines, stationery, signage, social, a product page). One of the three
  F-15D benchmarks.
- **Visual quality:** the hairline HALVARRE wordmark across the full width on deep green, the serif
  line "Cold light, few ingredients." and the construction frame with ring radius and tick read as
  luxury packaging work. The meta strip repeats "fictional brand · example by Ascervon Labs" twice
  in the first screen at 1440.
- **Functional quality:** five scroll frames with a time scrubber, a customiser with a palette
  import, contrast correction, pause control for continuous motion (accessibility fix), ZIP
  generated in the browser.
- **Install requirements:** none; download. Newsreader and Archivo must be installed to see labels,
  dielines and guidelines as drawn (the README says so); outline type before print.
- **Performance:** not measured. **GPU:** none (SVG and CSS).
- **Accessibility:** my pass clean at 1440 and 390. The page `h1` is an SVG wordmark with
  `role="img"` and `aria-label="Halvarre"`, which is fine; its text content is empty, so tools that
  read `textContent` see a blank heading.
- **Browsers:** three-engine checks claimed by lane L9; no stored report.
- **Mobile:** at 390 the wordmark, the line, the lede, the construction frame and the time scrubber
  are in the first screen, with the customiser pinned below. A designed phone composition.
- **Documentation:** the identity book, printable guidelines (`/kits/halvarre/guidelines`, and as
  HTML in the ZIP), `README.txt`.
- **Download integrity:** there is **no static Halvarre ZIP** in `labs-static/kits/`; the kit is
  generated in the browser. I downloaded it from the page today: `halvarre-kit.zip`, 577,047
  bytes, SHA-256 `b122c5bb…50ff83f`. `unzip -t`: **no errors**. 25 files: tokens JSON; CSS; six
  marks (wordmark on light and dark, small-cut wordmark, mark on light and dark, lockup); two
  dielines (label, 40 by 64 mm; carton, 40 by 40 by 120 mm); stationery (A4 letterhead, business
  card front and back); signage (A6 shelf card, shopfront and blade sign); social (square,
  portrait, link card); three botanical plates (Lingonberry, Birch, Spruce); printable guidelines
  (HTML); `settings.json`; `LICENSE.txt`; `README.txt`. Entry dates are the download time, so the
  archive is not byte-reproducible between downloads. **Fonts are not bundled** (stated on the page
  and in the README).
- **Licence:** kit artwork under proposed terms, pending review by counsel; tokens and CSS MIT.
  `LICENSE.txt` point 4 reads "Until the final wording is published, treat the terms in point 1 as
  the conditions on which the kit is shared". That makes proposed terms operative in practice; a
  question for counsel (doc 18, `COUNSEL-BRIEF.md`).
- **Known limitations:** fonts not in the download; asset terms unsettled; product facts, formulas
  and batch numbers are example data and not skincare claims (the page says so).

### 18 · Fenholm example website (W1) · fictional brand showcase · 0.2.0

- **Purpose and originality:** a complete example site for the Fenholm practice: home with an
  assembling axonometric and a movable section, projects register, three project pages with drawn
  plates and schedules, practice, a journal essay and an example contact form. Every drawing is
  generated from one building model in SVG.
- **Visual quality:** "Drawn to be built." beside an exploded axonometric of Four Yards, with a thin
  fictional-example strip above the header and a source download link. Restrained and credible.
- **Functional quality:** 11 static routes; the contact form is inert without JavaScript
  (engineering fix L18). Open from the first creative review: the Practice page sections share one
  head-plus-list layout.
- **Install requirements:** unzip, `npm install`, `npm run dev`. `package.json` dependencies:
  `next ^16.4.6`, `react ^19.3.0`, `react-dom ^19.3.0`; dev dependencies: `typescript ^5.9.3`,
  `@types/node`, `@types/react`, `@types/react-dom`. No other packages.
- **Performance:** not measured in bytes. One CSS animation (the axonometric settling), none under
  reduced motion. **GPU:** none.
- **Accessibility:** my pass clean at 1440 and 390.
- **Browsers:** three-engine checks claimed by lane L9; no stored report.
- **Mobile:** at 390 the headline, lede and both actions come first, then the drawing. The drawing
  is in the first screen, below the copy.
- **Documentation:** `README.md` in the package (tokens, fonts, content, adding a page; component
  inventory).
- **Download integrity:** `labs-static/sites/fenholm/fenholm-site.zip`, repackaged after the 15 Dec
  rename: 454,364 bytes, SHA-256 `8ba17b99…1a45b6fa` (the package passes `next typegen` and
  `tsc --noEmit`; `npm install` and `next build` were not re-run on it). `unzip -t`: **no errors**. 58 entries, of which **49 files** and 9 directories:
  root `README.md`, `LICENSE`, `package.json`, `tsconfig.json`, `next.config.ts`, `.gitignore`;
  `public/mark.svg`; `src/app/layout.tsx` and `src/app/[[...slug]]/page.ts`;
  `src/site/` with `SiteLayout.tsx`, `content.ts`, `marks.ts`, `tokens.ts`, `routes.ts`, `nav.ts`,
  `paths.ts`, `fonts.ts`, `README.md`, three CSS modules, eleven components, seven pages, five drawing
  modules with their stylesheet, and `fonts/` (three woff2 and `OFL.txt`). No `.env`, `node_modules` or `.next`. I compared
  the 40 files under `src/site/` with `src/labs/sites/fenholm/`: identical except `paths.ts`, where
  `BASE_PATH` is set to `""` for standalone use, as intended. The ZIP is dated 13:45; lane L9's log
  shows `npm install` and `next build` (exit 0) on that package at 13:46. Doc 15 §5 still says "58
  files", an older count.
- **Licence:** `LICENSE` puts the code under MIT and names the three asset files
  (`content.ts`, `drawing/examples.ts`, `marks.ts`) as outside it, under proposed terms pending
  legal review; fonts OFL. The doc 18 §8 finding about the brand name in `LICENSE` is fixed. The
  `package.json` description still begins with the full item title ("Fenholm: an architecture
  practice website: A complete…").
- **Known limitations:** example contact form only; brand assets under unsettled terms; Practice
  page layout repetition open.

---

## 6. Supporting experiences

Common to the seven: no registry item, no download, no version of their own (they are part of the
Founding Collection 0.1 preview). Code MIT. Performance not measured in bytes for the reason given in
section 3. All seven were clean in my Chromium axe, console and overflow pass at 1440 and 390. Lane
commits L1 (home) and L2 and L3 (exhibition, chrome, page framework) record their own checks; L3
records 62 functional tests passing.

### 19 · Labs homepage · supporting experience

- **Purpose and originality:** the front door as an installation (F-15D §2): Light room, seven solid
  glass columns before a window onto the sea under a low sun, ray traced live in WebGL and steered by
  pointer, tap, drag or keyboard; Morning, Noon and Dusk; Pause drift. Then three ways in (Explore,
  Index, Collections) and three named pieces. A four-stop route below replaces the repeated gallery
  (review N2).
- **Visual quality:** warm, architectural and clearly not the old wordmark over a blue caustic
  field. The columns show refraction and reflections on the floor. Copy is down to a name, one line
  and the routes.
- **Functional quality:** posters from the same shader hold the space until the first frame and for
  good without WebGL; no frames while idle (L1 commit).
- **GPU:** **yes**, raw WebGL; canvas 1037 × 604 at 1440 and 281 × 564 at 390 (internal resolution
  reduced). Never run on a real GPU or phone; how it holds up there is the biggest unknown on the
  page.
- **Accessibility:** my pass clean; a pause control for continuous motion (accessibility review fix).
- **Mobile:** at 390 the room, title, routes and the light controls fit the first screen. Good.
- **Documentation:** the Light room card explains what is drawn and how to steer it.
- **Known limitations:** software-rendered only so far; the archive capture of the hero predates
  this design.

### 20 · Explore (exhibition and index) · supporting experience

- **Purpose and originality:** the collection as an exhibition in five rooms (Light, Type in motion,
  Agents at work, Two fictional brands, A product's first week), with live pieces, beside an Index
  with search, kind and family facets, favourites-only, versions, licences and "pairs with" links
  (F-15D §5). Item codes are demoted (N3) and rows packed without voids (N6).
- **Visual quality:** large editorial headings ("The Founding *Collection*"), room numbers and live
  plates. The Index is a clean text list with a preview column, efficient as F-15D asked.
- **Functional quality:** view in the URL (`?view=index`), search, facets, a Random experiment
  button.
- **GPU:** live plates mount as they come into view (WebGL for the playground and caustic plates).
- **Mobile:** at 390 the title, Exhibition and Index switch, search and the room strip are in the
  first screen; the room strip scrolls sideways inside itself (no page overflow).
- **Documentation:** the Index lede explains the numbering gaps.
- **Known limitations:** the optical glass playground plate opens room 01, the Collections page and
  the homepage's "Or start with" route, so the same image leads three surfaces.

### 21 · Collections · supporting experience

- **Purpose and originality:** five curated reading orders (Light and glass, Interfaces for AI
  agents, Brand launch: Fenholm, Motion with purpose, Start a product), each with an editorial
  cover and a stated reason for every piece. Individual collection pages at
  `/collections/<slug>`.
- **Visual quality:** serif display title, a large cover plate, numbered contents. Calm and
  editorial.
- **Mobile:** at 390 the cover is cropped on both sides ("ight", "ends here"), then the title and
  contents. Acceptable, not composed for the phone.
- **Documentation:** each collection says why each piece is in it.
- **Known limitations:** the Composer is listed in a collection while its review is pending
  (section 15).

### 22 · Favourites · supporting experience

- **Purpose and originality:** the pieces a visitor marked, in order, kept in this browser only: no
  account, nothing sent, nothing counted (`localStorage` key `ascervon-labs:favorites`, validated,
  capped at 200, followed across tabs, in-memory fallback when storage is blocked).
- **Visual quality:** empty, a large "Your favourites" title and an italic "Nothing marked yet" with
  links into the collections; with three favourites seeded, a count, "Remove all from this device"
  and live plates.
- **Mobile:** at 390 the empty state reads well in one column.
- **Archive:** **Favourites was not captured separately in the F-15D capture archive.** It was
  captured for this dossier at 1440 and 390 (empty) and at 1440 with three favourites.
- **Known limitations:** one browser profile; clearing site data clears them; no sync by design.

### 23 · Releases · supporting experience

- **Purpose and originality:** release notes written from the catalogue itself: the Founding
  Collection version 0.1, its contents (ten components, two playgrounds, two brand kits, one
  example website, three tools), licence summary and the numbering note.
- **Visual quality:** large "Release notes" and "0.1" set in wide Archivo with a facts table.
  Clear.
- **Functional quality:** states "Local preview, not released" and "Nothing on this page has been
  published yet".
- **Mobile:** at 390 the version and facts table stack cleanly.
- **Known limitations:** nothing released; the RSS feed and opt-in email notices are described as
  future; it lists the Composer as experimental beta before its review (section 15).

### 24 · Site search (Ctrl K) · supporting experience

- **Purpose and originality:** Labs site search built on the shipped Command palette (resource 9):
  every component, tool, kit, website and collection, grouped, with a preview card. Wired once in
  the header (fixes a double Ctrl K); pages with their own palette keep Ctrl K.
- **Visual quality:** at 1440, "glass" returns grouped results with a captured preview of the
  Optical glass Experience and a one-line description. The opened dialog no longer looks the same
  as the command palette demo, because the demo now has its own Experience.
- **Functional quality:** arrow keys, Enter and Escape, with keycaps in the footer.
- **Mobile:** at 390 a full-screen sheet with Cancel; no preview card; most of the screen is empty
  for a short result list.
- **Archive:** recorded only (`command-palette-site`), by design.
- **Known limitations:** inherits the palette's IME and highlight lows (section 9); local matching
  over the catalogue only.

### 25 · Labs navigation and footer · supporting experience

- **Purpose and originality:** the Labs header is the shipped Mega-menu (resource 1) with Explore,
  UI, Brand Studio, Tools, Websites and Playgrounds panels, one line per link and a preview pane;
  the search trigger sits in its utilities. The footer is a colophon: divisions, discover links,
  fonts and licence, "Local preview. Nothing on these pages is published." Workspaces (Composer)
  use a compact footer.
- **Visual quality:** the Explore panel at 1440 is a quiet dark sheet with a statement, Ways in and
  Collections. The footer is well spaced and plain.
- **Functional quality:** phone menu is a full-height accordion with search pinned at the bottom;
  axe clean with it open.
- **Mobile:** at 390, Menu opens the accordion of six divisions in large type.
- **Archive:** recorded only (`mega-menu-site`), by design.
- **Known limitations:** the colophon says the pages are "Set in Archivo, Newsreader, Schibsted
  Grotesk and IBM Plex Mono", but five component Experiences now also load Inter, Instrument Serif
  and Geist Mono (doc 19, updated); the footer lists an "Academy" division that has no header
  panel.

---

## 7. What remains unverified

- **Real devices and browsers:** no resource has been opened in Safari, on a real phone or tablet,
  or on any real GPU. WebKit stands in for Safari; SwiftShader for a GPU; a 390-wide viewport for a
  phone. The WebGL pieces (homepage, caustic field, optical glass playground, Composer with the
  caustic ground) carry the most risk.
- **Glass in Firefox and Safari:** the frost tier of Optical glass, the Composer glass and the
  playground fallback have never been seen painted, because the Linux Firefox and WebKit builds
  paint no `backdrop-filter`.
- **Screen readers:** checked through the accessibility tree, axe and live-region text only.
- **Firefox and WebKit on the Labs pages themselves:** stored three-engine results exist only for
  the ten clean-app examples (`latest.json`) and the Composer (doc 17 §10). Other pages rely on lane
  commit messages; my pass today was Chromium only.
- **Tools:** the round-two redesign has no recorded independent review and no three-engine result.
- **Composer:** no recorded independent usability and engineering review (F-16D §4).
- **Round-two creative review:** `docs/labs/reviews/` ends with the second creative review (before
  round two). The lane commits say "reviewed", but no written independent review of the round-two
  pages is in `docs/` (F-15D §10: "passing tests is not approval").
- **Sizes beyond components:** no byte measurements for tools, playgrounds, kits, the site or the
  supporting pages; none can be taken from the dev server.
- **Downloads in other environments:** ZIPs tested with `unzip -t` on Linux only. The packaged site's
  build was last run by lane L9 (log in scratch storage, not in `docs/`).
- **Licensing:** every kit and site asset term is proposed, pending legal review; no name has a
  trademark clearance.
