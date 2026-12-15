# Independent reviews of the Founding Collection (13–14 Dec 2026)

Three independent reviewers examined the Founding Collection: a creative director, a
senior front-end engineer and a WCAG 2.2 AA accessibility specialist. None of them built
any of it, and none edited files during the review. Their full reports are in this folder.
Fixes were made by the lead and a separate fixer, never by the original author signing off
their own work.

| Review | Verdict on arrival | File |
|---|---|---|
| Creative | "The individual pieces are strong, but the front door isn't a destination yet." Six must-fix items. | `review-creative.md` |
| Creative, second pass (after the refinement round) | Labs now reads as a destination; "what still stands between it and a public release is polish, not direction." Five of six earlier must-fix items resolved, one partly. New: one must-fix, eight should-fix, 14 minor. | `review-creative-2.md` |
| Engineering | No critical issues. Two high, eight medium and 23 low. | `review-engineering.md` |
| Accessibility | No blockers. Five serious, eight moderate, about 15 minor. | `review-a11y.md` |

## What was fixed

**Creative: all six must-fix items.**

- The homepage hero is now a working stage: a caustic field and a draggable optical-glass
  lens refracting the name, with a pause control.
- Featured spreads, the mega-menu preview pane and the index pane show real captures of
  each resource.
- Ctrl+K on the command-palette page opens the demo's own palette.
- The mega-menu demo opens with a panel showing, and fits phones.
- Kit licence labels state proposed terms honestly.
- Visual previews replace the item codes.

**Creative: should-fix items.**

- Division identities: Brand Studio on paper with Newsreader, Tools on graphite with
  Schibsted, Playgrounds on black.
- The component-page demo now sits above the fold.
- The wipe comparator compares a fair first draft against the refined version.
- The OKLCH palette opens on Ascervon's own colours.
- Fenwright:
  - versions corrected;
  - fictional marker no longer overlaps content;
  - brick hatching fixed;
  - drawings varied;
  - repeated lists on the homepage removed.

**Engineering: both high items.**

- **H1:** a held key could undo the action it had just confirmed in the approval gate.
- **H2:** the verification harness did not really reset the clean app. Results from before
  that fix were discarded and everything was verified again.

**Engineering: medium items.**

- The approval gate finalises a confirmed action on unmount or reset.
- URL state no longer writes history on every render.
- The local-only gate also requires a development server.
- The playground loop pauses off screen.
- The mega-menu phone sheet keeps focus inside.
- Fenwright guidelines hydration and back-link fixed.
- The registry build enforces import rules (the doc no longer claims a lint rule).
- The packager refuses unsafe output paths.

**Engineering: some low items.**

- Prototype keys from the URL are rejected.
- The hash is kept in URL state.
- Paths with spaces work in the scripts.
- The Labs header no longer remounts its links.
- The Fenwright contact form is inert without JavaScript.

**Accessibility: all five serious items.**

- The single-key "/" shortcut is now opt-in.
- Menus close when focus leaves them (Labs and Fenwright).
- Citation previews never cover the focused mark, and Escape always closes them.
- "Edit the enquiry" keeps the answers.

**Accessibility: moderate items.**

- Focus after declining in the run log.
- Pause controls for continuous motion (homepage, Halvarre).
- Reflow at 320 px.
- Forced-colours selected states and the citation card.
- Invalid colour input shows a linked error.
- Non-colour focus ring on easing handles.
- Named download buttons.

## Still open (for the next pass or the founder's call)

| Source | Item | Why it is open |
|---|---|---|
| Creative | The command palette demo, opened, looks the same as the Labs site search | Partly resolved: the resting stage now draws a ranking. The opened dialog needs its own look (second review, S3). |
| Creative | The three intelligence demos look alike; two share a refund scenario | Needs different scenarios, planned for collection C2 when the intelligence family grows |
| Creative | Fenwright Practice page sections share one head-plus-list layout | Composition pass |
| Accessibility | Trace waterfall selected and focused rows look alike in forced colours | Small CSS pass |
| Accessibility | Citation mark target size | Inline targets are exempt under WCAG 2.5.8. Enlarging them would overlap neighbouring marks. |
| Engineering | Lows not yet taken:<br>• IME Enter in the command palette<br>• layout cost in the width-axis headline's pointer mode<br>• WebGL resources not released on unmount in two places<br>• edge cases in the run log's JSON display<br>• touch scrolling that can move the wipe divider<br>• duplicate ZIP writers in the two kits | Each is listed with file and line in `review-engineering.md` |

## Second creative review: disposition

Resolved since the first review, confirmed on screen by the second reviewer: the front door
(M1 to M5), title before the work (S2), division identities (S1, mostly), the Halvarre
botanical plates (S10) and phone overflow (S12). Kit palettes that made the book
unreadable are now kept readable with a "Correct the contrast" control in both kits.

| Item | Severity | Disposition |
|---|---|---|
| N1 · The glass renders as hard colour bands in the hero and on the gallery tile | Must-fix | **Fixed** (optical glass 0.1.1). On a short or narrow glass the bezel offset sampled past the far side of the backdrop. Offsets are now clamped; dispersion is lowered in the hero and off on the small tile. Re-verified in the clean app in Chromium, Firefox and WebKit (doc 15 §4, run of 08:11 UTC). Real-GPU checks remain a launch task. |
| N2 · The same gallery is hung on the homepage, Explore and UI | Should-fix | Open. Give each its own job: the homepage a short excerpt, Explore the full hang, UI the family index. |
| N3 · Large item codes (U35, T8) imply an unseen catalogue | Should-fix | Open. Shrink them or explain the numbering. |
| N4 · Previews in menus and the index show page chrome | Should-fix | Partly addressed: previews were re-captured from the demo area with the dev indicator hidden. Cropped component posters remain to do. |
| N5 · The approval gate tells two stories | Should-fix | Open, with the first review's S13 (the three intelligence demos share one scenario). |
| N6 · Large voids in the gallery hang | Should-fix | Open. |
| N7 · Brand Studio menu is two paragraphs | Should-fix | Open. One line per kit. |
| N8 · The component toolbar is cut mid-word on phones | Should-fix | Open. |
| N9 · Composer's Night desk preset and its glass | Should-fix | Open. The Composer is a proof of concept and is not part of the Founding Collection release unless the founder decides otherwise. |
| Minor items (14) | Minor | Listed in `review-creative-2.md`; none block a release. |

## Not proven by these reviews

- **Assistive technology:** screen-reader behaviour was checked through the accessibility
  tree and live-region text, not with a real screen reader.
- **Browsers:** WebKit stands in for Safari; real Apple devices remain a launch task.
- **WebGL:** headless runs use software rendering, so GPU performance on real devices is
  untested.

## Round three: creative review 3 and technical review 3 (14 Dec)

**Creative review 3** (`review-creative-3.md`): N2 to N9, S4 and S13 resolved or close. New
must-fix R1 (home hero glass read as chrome with colour lines) was fixed by lane L1: tube
columns with one index, visible refraction of the window, sea and headlands, no hairlines,
floor-to-ceiling columns, re-rendered posters. The two items then left for the founder's eye
were polished on 15 Dec (`_site/home/`, posters re-rendered with
`node scripts/labs-previews.mjs --only home`):
- **Upper frame mostly dark.** Cause: the rooflight along the back wall gave the wall and
  ceiling almost no light, so above the window the frame was black wall. Now the rooflight is
  a visible slot of daylight at the top of the back wall; its light falls down the wall
  (board marks catch it) and lights the ceiling back, following the sky overhead (cooler and
  stronger at noon, dimmer at dusk). The columns refract it up to the ceiling, so their full
  height reads. A soft shade behind the heading keeps its text at 4.5:1 or better in all three
  times of day.
- **Edge artefacts.** Cause: aliasing, not a numerical fault. Near their walls the tubes squeeze
  a wide view into one pixel, so the thin mullions and the window's edges behind them were
  sampled as broken dashes (in the shipped posters too). Every ray now carries a pixel cone;
  through a column its angle comes from a ray differential, and mullions, the window and
  rooflight edges, formwork joints, the headlands and the sun's disc are filtered to it. The
  tube's exit roots are also clamped so grazing rays cannot escape to infinity.
- Kept: one index, visible refraction of window, sea and headlands, no hairlines,
  floor-to-ceiling columns, pause control, reduced-motion still, idle at zero frames.
  Software-rendering cost of a still frame is unchanged; a coarse moving frame costs a little
  more. Checked only on SwiftShader: a real-GPU check stays on the founder checklist.
- **Tuning pass after the polish review.** The rooflight made bright, cool, rounded caps on the
  column tops that read as domed chrome, and its band crossed the lede like an underline. The
  rooflight is now half as bright, with its wall wash shorter and softer, and its edges are a
  rounded concrete bevel rather than a knife edge, so the caps are soft and the band under the
  lede is faint; the upper frame still reads as lit. The wash takes the sky's colour mixed
  with the warm walls, so morning and dusk are warm and noon stays cool. The dashed line on
  the right silhouette of the rightmost column (in the shipped wide poster too) came from the
  last pixel of a column taking light straight through the glass at grazing incidence; that
  pixel now takes the glass's near-total grazing reflection instead, and the line is gone in
  all three times of day. The floor's reflection is slightly rough, so the window head it
  mirrors no longer draws a hard line. The shade behind the heading is unchanged: the lede's
  worst pixel is now at 7.3:1 or better at 1440, 1280, 768 and 390 in all three times of day.
  Still open: a faint, broken highlight inside the rightmost column's left edge at noon
  (the window jamb refracted to a sliver) remains, and everything was checked on SwiftShader
  only.

Should-fix R2 to R8 were fixed by lanes L2, L7 and L9 (whole-word posters,
phone posters from phone layouts, "Light bends here" limited to two places, three distinct
division layouts, opaque bars, Fenwright film holds each scene, Halvarre phone caption below
the product, Composer Launch no longer covers the headline).

**Technical review 3** (`review-technical-3.md`): 0 critical, 0 high, 4 medium, 18 low.
M1 (clipped long headline words), M2 (confirmations announced into an inert region) and M3
(failing custom accent) are fixed in the Composer; M4 (stale pointer positions) is fixed in
the width-axis headline 0.3.1. The dev server now listens on 127.0.0.1 only, and stray log
files were removed. Deferred lows are recorded in doc 17 §9.

**Composer disposition:** the technical review's conditions (M1 and M2) are met, so the
Composer is ready for inclusion as an **experimental beta** in the Founding Collection,
subject to the founder's decision. It stays labelled experimental, with its limits stated.
